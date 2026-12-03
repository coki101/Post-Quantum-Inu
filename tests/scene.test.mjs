import test from 'node:test';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
const frame=t=>JSON.parse(execFileSync(process.execPath,['scripts/export-scene.mjs','hero','1280','400',String(t)],{maxBuffer:32*1024*1024}));
test('procedural geometry is valid and changes between animation frames',()=>{const a=frame(0),b=frame(2);assert.ok(a.draws.length>100);assert.equal(a.draws.length,b.draws.length);assert.ok(Object.values(a.meshes).every(v=>v.length%18===0&&v.every(Number.isFinite)));assert.ok(a.draws.every(x=>x.model.length===16&&x.nm.length===9&&x.vp.every(Number.isFinite)));assert.ok(a.draws.some((x,i)=>x.model.some((v,j)=>v!==b.draws[i].model[j])));});

test('sculpted head, bevels and coat contain finite 3D geometry', async()=>{
 const {sculptMesh}=await import('../public/js/survivor-geometry.js');
 for (const kind of ['head','coat','bevel']) {const m=sculptMesh(kind);assert.ok(m instanceof Float32Array);assert.ok(m.length>1000);assert.equal(m.length%18,0);assert.ok(m.every(Number.isFinite));}
 assert.equal(sculptMesh('sphere'),null);
});
