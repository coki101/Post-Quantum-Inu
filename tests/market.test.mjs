import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';

const mint='So11111111111111111111111111111111111111112';

// Run the real HTTP server with controlled provider responses. This verifies
// fallback behaviour without relying on third-party availability in CI.
async function withMarket(t,port,scenario){
  const preload=`
    globalThis.fetch=async url=>{
      const u=String(url), mint=${JSON.stringify(mint)}, scenario=${JSON.stringify(scenario)};
      if(u.includes('dexscreener.com'))return Response.json([]);
      if(u.includes('geckoterminal.com') && scenario==='gecko')return Response.json({data:{attributes:{address:mint,price_usd:'0.00005',total_reserve_in_usd:'5000',volume_usd:{h24:'1500'},market_cap_usd:'50000'}}});
      if(u.includes('pump.fun') && scenario==='pump')return Response.json({mint,complete:false,usd_market_cap:5000,total_supply:'1000000000000000'});
      return new Response('',{status:503});
    };
  `;
  const proc=spawn(process.execPath,['--import','data:text/javascript;base64,'+Buffer.from(preload).toString('base64'),'server/index.mjs'],{env:{...process.env,PORT:String(port),TOKEN_CA:mint,TOKEN_LAUNCHED:'true',TOKEN_TICKER:'PQINU'},stdio:['ignore','ignore','pipe']});
  let stderr='';proc.stderr.on('data',d=>stderr+=d);
  t.after(async()=>{if(proc.exitCode===null){proc.kill();await once(proc,'exit')}});
  const base='http://127.0.0.1:'+port;
  let ready=false;
  for(let i=0;i<80;i++){try{ready=(await fetch(base+'/api/health')).ok;if(ready)break}catch{}await delay(50)}
  assert.ok(ready,stderr);
  const response=await fetch(base+'/api/token/market');
  assert.equal(response.status,200);
  return response.json();
}
test('market uses GeckoTerminal when DexScreener has no pair',async t=>{
  const r=await withMarket(t,18744,'gecko');
  assert.equal(r.status,'live');assert.equal(r.data.source,'GeckoTerminal');
  assert.equal(r.data.price,0.00005);assert.equal(r.data.liquidity,5000);
  assert.equal(r.data.volume,1500);assert.equal(r.data.marketCap,50000);
});
test('bonding curve fallback never fabricates missing liquidity or volume',async t=>{
  const r=await withMarket(t,18745,'pump');
  assert.equal(r.status,'partial');assert.equal(r.data.source,'Pump.fun (bonding curve)');
  assert.equal(r.data.marketCap,5000);assert.equal(r.data.price,0.000005);
  assert.equal(r.data.liquidity,null);assert.equal(r.data.volume,null);
});
test('market outage is not misrepresented as a zero-valued market',async t=>{
  const r=await withMarket(t,18746,'outage');
  assert.equal(r.status,'unavailable');assert.equal(r.data,undefined);
});
