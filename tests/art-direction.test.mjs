import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateArtConfig} from '../public/js/art-direction.js';
import {letterGeometry} from '../public/js/wordmark.js';
import {createOptics} from '../public/js/optics.js';
import {readFile} from 'node:fs/promises';
test('original display lettering covers every reference heading',()=>{for(const t of ['POST QUANTUM INU','THE SURVIVOR','QUANTUM WARNING','QUANTUM EVOLUTION','QUANTUM RADAR','TOKEN TERMINAL','JOIN THE QUANTUM NETWORK']){const g=letterGeometry(t);assert.ok(g.width>0);assert.equal(g.paths.length,t.replaceAll(' ','').length);assert.ok(g.paths.every(p=>p.d.startsWith('M')));}assert.equal(letterGeometry('123'),null);});
test('cinematic asset configuration is restricted to local art paths',async()=>{const c=JSON.parse(await readFile('public/config/art.json','utf8'));assert.equal(validateArtConfig(c).mode,'performance');assert.equal(validateArtConfig({...c,hero:{...c.hero,character:'/art/../other.webp'}}),null);const good={mode:'cinematic',hero:{desktop:'/art/approved-desktop.webp',mobile:'/art/approved-mobile.webp',desktopVideo:'/art/hero.webm'}};assert.equal(validateArtConfig(good).hero.desktopVideo,'/art/hero.webm');assert.equal(validateArtConfig({...good,hero:{...good.hero,desktop:'https://example.com/hero.webp'}}),null);assert.equal(validateArtConfig({...good,hero:{...good.hero,desktopVideo:'/art/../private.webm'}}),null);});
test('optical renderer does not require framebuffers in offline exporter',()=>assert.equal(createOptics({},{}),null));

test('PQ-001 breathes, looks around, blinks and moves its ears without input', async () => {
  const {createPerformance} = await import('../public/js/survivor-performance.js');
  const pose = createPerformance(() => .72);
  const frames = Array.from({length: 300}, (_, i) => pose(i / 30));
  assert.ok(frames.every(frame => Object.values(frame).every(Number.isFinite)));
  assert.ok(frames.some(frame => frame.blink > .95));
  assert.ok(frames.some(frame => Math.abs(frame.ear) > .5));
  assert.ok(frames.some(frame => Math.abs(frame.look) > .3));
  assert.ok(Math.max(...frames.map(frame => frame.breath)) > .8);
});
