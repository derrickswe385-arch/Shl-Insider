import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import app from './play725.js';
import {ICE_DURATION743,icePath743,icePhase743,icePlacement743,iceClient743} from './playIce743.js';
import {ICE_SPRITE_PATH743} from './iceSprite743.js';

test('7.39.4: the ice trace follows one closed name-field perimeter, starting leftwards from the bottom right',()=>{
 assert.equal(icePath743(200,48,11),'M 187 46 H 13 A 11 11 0 0 1 2 35 V 13 A 11 11 0 0 1 13 2 H 187 A 11 11 0 0 1 198 13 V 35 A 11 11 0 0 1 187 46 Z');
 assert.equal((icePath743(170,48,100).match(/ A /g)||[]).length,4);
 assert.match(icePath743(170,48,100),/ A 22 22 /);
});
test('7.39.4: compact 3-pose shot, one timed lap, then fade and stop',()=>{
 assert.equal(ICE_DURATION743,2700);
 assert.equal(icePhase743(0).frame,0);assert.equal(icePhase743(0).opacity,0);
 assert.equal(icePhase743(230).frame,1);assert.equal(icePhase743(429).puck,false);
 assert.equal(icePhase743(430).frame,2);assert.equal(icePhase743(430).progress,0);
 assert.equal(icePhase743(1300).progress,.5);
 assert.equal(icePhase743(2170).progress,1);
 assert.ok(icePhase743(2400).opacity<1);
 assert.equal(icePhase743(2700).opacity,0);assert.equal(icePhase743(2700).done,true);
 assert.equal(icePhase743(8000).progress,1);assert.equal(icePhase743(8000).done,true);
});
test('7.39.4: the miniature is 17% higher than a normal field, stays to its right when possible, and clamps to a small viewport',()=>{
 const b={left:50,width:170,height:40},wide=icePlacement743(b,390);
 assert.ok(Math.abs(wide.height-46.8)<.001);assert.equal(wide.left,173);assert.ok(wide.top<0);
 const tight=icePlacement743({left:50,width:225,height:40},300);
 assert.ok(50+tight.left+tight.width<=296);assert.ok(tight.top<wide.top);
 assert.ok(icePlacement743({left:40,width:120,height:60},350).height<=54);
});
test('7.39.4: same-origin optimized transparent sprite has a real WebP payload and HEAD support',async()=>{
 const r=await app.fetch(new Request('https://test.example'+ICE_SPRITE_PATH743));
 assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.match(r.headers.get('cache-control'),/immutable/);
 const b=Buffer.from(await r.arrayBuffer());assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<30000);
 const head=await app.fetch(new Request('https://test.example'+ICE_SPRITE_PATH743,{method:'HEAD'}));assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
});
test('7.39.4: rendered UI preloads artwork without third-party permissions; only one shot after intro or first choice',async()=>{
 const r=await app.fetch(new Request('https://test.example/'));assert.equal(r.status,200);
 const h=await r.text();assert.match(h,/Version 7\.39\.4/);
 assert.match(h,/rel="preload" as="image" media="\(prefers-reduced-motion: no-preference\)" href="\/art\/issurr743\.webp"/);
 assert.match(h,/iceAthlete743\{[^}]*pointer-events:none/);assert.match(h,/iceTrack743\{[^}]*pointer-events:none/);
 assert.match(h,/icePlayed743\|\|matchMedia/);assert.match(h,/chooser\.addEventListener\('close',\(\)=>requestAnimationFrame\(startIce743\),\{once:true\}\)/);
 assert.match(h,/document\.addEventListener\('pointerdown',stop/);assert.match(h,/timer=setTimeout\(stop,2900\)/);
 assert.match(h,/stroke:i>=4\?'#ebfbff':'#8edbff'/);assert.doesNotMatch(h,/teamLap740|teamOrbit740/);
 assert.match(r.headers.get('content-security-policy'),/img-src 'self' data:/);
 assert.doesNotMatch(iceClient743,/__name\(/);
 // Exercise the emitted client, not only the original server helper functions.
 const context=vm.createContext({});
 new vm.Script(iceClient743).runInContext(context);
 assert.equal(vm.runInContext('icePhase743(1300).progress',context),.5);
 assert.equal(vm.runInContext('icePhase743(2700).opacity',context),0);
 assert.equal(vm.runInContext('icePath743(200,48,11)',context),icePath743(200,48,11));
 assert.equal(vm.runInContext('icePlacement743({left:50,width:170,height:40},390).left',context),173);
});
