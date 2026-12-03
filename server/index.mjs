import http from 'node:http';import {readFile,stat} from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';import {normalizeConfig,selectMarket,parseFeed} from './domain.mjs';
const root=fileURLToPath(new URL('../public/',import.meta.url)),port=Number(process.env.PORT||3000),cache=new Map(),pending=new Map();const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.webm':'video/webm'};
async function config(){const c=JSON.parse(await readFile(path.join(root,'config/token.json'),'utf8'));if(process.env.TOKEN_CA)c.contractAddress=process.env.TOKEN_CA;if(process.env.TOKEN_TICKER)c.ticker=process.env.TOKEN_TICKER;if(process.env.TOKEN_LAUNCHED!==undefined)c.launched=process.env.TOKEN_LAUNCHED==='true';for(const [k,v] of [['twitter','SOCIAL_X'],['telegram','SOCIAL_TELEGRAM'],['discord','SOCIAL_DISCORD']])if(process.env[v]!==undefined)c.socials[k]=process.env[v];return normalizeConfig(c)}
// Shared cache coalesces concurrent upstream requests and preserves stale data honestly.
async function cached(key,ttl,fn){const old=cache.get(key);if(old&&Date.now()<old.until)return old.data;if(pending.has(key))return pending.get(key);const task=Promise.resolve().then(fn).then(data=>{cache.set(key,{data,until:Date.now()+ttl});return data}).catch(()=>{const data=old?{...old.data,status:'stale'}:{status:'unavailable'};cache.set(key,{data,until:Date.now()+20000});return data}).finally(()=>pending.delete(key));pending.set(key,task);return task}
async function fetchBounded(url,json=false){const r=await fetch(url,{signal:AbortSignal.timeout(6000),headers:{'User-Agent':'PostQuantumInu/0.1','Accept':json?'application/json':'application/rss+xml, application/xml, text/xml'}});if(!r.ok)throw Error('Upstream '+r.status);const reader=r.body.getReader(),chunks=[];let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2000000)throw Error('Response too large');chunks.push(Buffer.from(value))}}finally{await reader.cancel().catch(()=>{})}const raw=Buffer.concat(chunks).toString('utf8');return json?JSON.parse(raw):raw}
// Query independent providers concurrently to support young Pump.fun tokens
// and avoid exceeding the browser's request timeout on upstream failure.
function marketNumber(v){
  if(v==null || (typeof v!=='number' && typeof v!=='string') || String(v).trim()==='')return null;
  const n=Number(v);return Number.isFinite(n)&&n>=0?n:null;
}
async function market(c){
  if(!c.launched)return {status:'prelaunch',data:null};
  return cached('market:'+c.contractAddress,30000,async()=>{
    const mint=c.contractAddress, id=encodeURIComponent(mint);
    const providers=[
      ['DexScreener', 'https://api.dexscreener.com/token-pairs/v1/solana/'+id, raw=>selectMarket(raw,mint)],
      ['DexScreener alternate', 'https://api.dexscreener.com/tokens/v1/solana/'+id, raw=>selectMarket(raw,mint)],
      ['GeckoTerminal', 'https://api.geckoterminal.com/api/v2/networks/solana/tokens/'+id, raw=>{
        const a=raw?.data?.attributes;
        if(!a || a.address!==mint)return null;
        return {price:marketNumber(a.price_usd),liquidity:marketNumber(a.total_reserve_in_usd),
          volume:marketNumber(a.volume_usd?.h24),marketCap:marketNumber(a.market_cap_usd),
          url:'https://www.geckoterminal.com/solana/tokens/'+id,source:'GeckoTerminal'};
      }],
      ['Pump.fun', 'https://frontend-api-v3.pump.fun/coins-v2/'+id, raw=>{
        if(raw?.mint!==mint || raw.complete!==false)return null;
        const marketCap=marketNumber(raw.usd_market_cap);
        // Pump.fun mint supply is reported in raw six-decimal units.
        const rawSupply=marketNumber(raw.total_supply);
        const price=marketCap!==null && rawSupply>0 ? marketCap/(rawSupply/1e6):null;
        return {price,marketCap,liquidity:null,volume:null,
          url:'https://pump.fun/coin/'+id,source:'Pump.fun (bonding curve)'};
      }]
    ];
    const results=await Promise.allSettled(providers.map(async([name,url,parse])=>{
      try{return parse(await fetchBounded(url,true))}
      catch(e){console.warn('Market provider '+name+': '+e.message);throw e}
    }));
    const keys=['price','liquidity','volume','marketCap'];
    const valid=results.flatMap(r=>r.status==='fulfilled'&&r.value?[r.value]:[])
      .filter(d=>keys.some(k=>marketNumber(d[k])!==null));
    // Keep each snapshot coherent; choose the source with the most known
    // metrics, preserving the preferred provider on ties. Never fabricate zeros.
    const count=d=>keys.filter(k=>marketNumber(d[k])!==null).length;
    valid.sort((a,b)=>count(b)-count(a));
    const data=valid[0];
    if(!data){
      // A failure in even one provider means absence of a market is unconfirmed.
      // Throw to preserve the last good snapshot through the shared cache.
      if(results.some(r=>r.status==='rejected'))throw Error('Market providers unavailable or not indexed');
      return {status:'no-pair',data:null,updatedAt:new Date().toISOString()};
    }
    return {status:count(data)===keys.length?'live':'partial',data,updatedAt:new Date().toISOString()};
  });
}
const feeds=[['Cloudflare','https://blog.cloudflare.com/rss/'],['NIST','https://www.nist.gov/news-events/news/rss.xml']];async function news(){return cached('news',300000,async()=>{const r=await Promise.allSettled(feeds.map(async([s,u])=>parseFeed(await fetchBounded(u),s)));const good=r.filter(x=>x.status==='fulfilled');if(!good.length)throw Error('Unavailable');const seen=new Set(),items=good.flatMap(x=>x.value).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).filter(x=>!seen.has(x.url)&&seen.add(x.url)).slice(0,12);return {status:good.length===feeds.length?'live':'partial',items,updatedAt:new Date().toISOString()}})}
function json(res,code,body){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
await config();http.createServer(async(req,res)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; media-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");try{if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'Method not allowed'});const p=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(p==='/api/health')return json(res,200,{status:'ok'});if(p==='/api/token/config')return json(res,200,await config());if(p==='/api/token/market')return json(res,200,await market(await config()));if(p==='/api/news')return json(res,200,await news());if(p.startsWith('/api/'))return json(res,404,{error:'Not found'});const file=path.resolve(root,'.'+(p==='/'?'/index.html':p));if(!file.startsWith(root)||!mime[path.extname(file)])return json(res,404,{error:'Not found'});const info=await stat(file).catch(()=>null);if(!info?.isFile())return json(res,404,{error:'Not found'});const body=req.method==='HEAD'?undefined:await readFile(file);res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Content-Length':info.size,'Cache-Control':p.startsWith('/art/')?'public, max-age=3600':'no-cache'});res.end(body)}catch(e){if(!res.headersSent)json(res,500,{error:'Service temporarily unavailable'});else res.end();console.error(e.message)}}).listen(port,'0.0.0.0',()=>console.log('Post Quantum Inu running on port '+port));
