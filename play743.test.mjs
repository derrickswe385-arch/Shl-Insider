import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import app from './play725.js';
import {ICE_DURATION743,icePath743,icePhase743,icePlacement743,iceClient743} from './playIce743.js';
import {SLAP_SPRITE_PATH746} from './slapSprite746.js';
import {SLAP_SPRITE_PATH745} from './slapSprite745.js';
import {ICE_SPRITE_PATH743} from './iceSprite743.js';

test('7.39.6: the ice trace follows one closed name-field perimeter, starting leftwards from the bottom right',()=>{
 assert.equal(icePath743(200,48,11),'M 187 46 H 13 A 11 11 0 0 1 2 35 V 13 A 11 11 0 0 1 13 2 H 187 A 11 11 0 0 1 198 13 V 35 A 11 11 0 0 1 187 46 Z');
 assert.equal((icePath743(170,48,100).match(/ A /g)||[]).length,4);
 assert.match(icePath743(170,48,100),/ A 22 22 /);
});
test('7.39.6: 10-frame photo-style slapshot, delayed release on frame 6, one lap, then fade',()=>{
 assert.equal(ICE_DURATION743,3000);
 assert.equal(icePhase743(0).frame,0);assert.equal(icePhase743(0).opacity,0);
 assert.equal(icePhase743(550).frame,5);assert.equal(icePhase743(599).puck,false);
 assert.equal(icePhase743(599).progress,0);
 assert.equal(icePhase743(600).frame,6);assert.equal(icePhase743(600).puck,true);assert.equal(icePhase743(600).progress,0);
 assert.equal(icePhase743(1535).progress,.5);
 assert.equal(icePhase743(2470).progress,1);
 assert.equal(icePhase743(1800).skaterOpacity,0);
 assert.ok(icePhase743(2800).opacity<1);
 assert.equal(icePhase743(3000).opacity,0);assert.equal(icePhase743(3000).done,true);
 assert.equal(icePhase743(8000).frame,9);assert.equal(icePhase743(8000).done,true);
});
test('7.39.6: projected blade contact stays aligned with the stationary puck, even on narrow screens',()=>{
 for(const b of [{left:50,top:60,width:170,height:40},{left:50,top:60,width:225,height:40},{left:50,top:50,width:225,height:48}]){
  const viewport=b.width===170?390:300,p=icePlacement743(b,viewport);
  assert.ok(Math.abs((p.left+.267*p.width+4)-p.startX)<.001);
  assert.ok(Math.abs((p.top+.99*p.height)-(b.height+2))<.001);
  assert.ok(b.left+p.left+p.width<=viewport);assert.ok(b.top+p.top>=0);
  assert.match(icePath743(b.width+8,b.height+8,11,p.startX),new RegExp('^M '+String(p.startX).replaceAll('.','\\.')+' '));
 }
 const shifted=icePath743(200,48,11,150);assert.match(shifted,/187 46 H 150 Z$/);assert.match(shifted,/^M 150 46 H 13/);
});
test('7.39.6: same-origin 10-frame transparent atlas is small, valid and has a fresh immutable URL',async()=>{
 const r=await app.fetch(new Request('https://test.example'+SLAP_SPRITE_PATH746));
 assert.equal(r.status,200);assert.equal(r.headers.get('content-type'),'image/webp');assert.match(r.headers.get('cache-control'),/immutable/);
 const b=Buffer.from(await r.arrayBuffer());assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<70000);
 assert.equal(b.toString('ascii',12,16),'VP8X');assert.equal(1+b.readUIntLE(24,3),800);assert.equal(1+b.readUIntLE(27,3),320);
 const head=await app.fetch(new Request('https://test.example'+SLAP_SPRITE_PATH746,{method:'HEAD'}));assert.equal(head.status,200);assert.equal((await head.arrayBuffer()).byteLength,0);
 // Previously cached clients can still request the original image, unchanged.
 assert.equal((await app.fetch(new Request('https://test.example'+ICE_SPRITE_PATH743))).status,200);
 assert.equal((await app.fetch(new Request('https://test.example'+SLAP_SPRITE_PATH745))).status,200);
});
test('7.39.6: rendered UI preloads artwork without third-party permissions; only one shot after intro or first choice',async()=>{
 const r=await app.fetch(new Request('https://test.example/'));assert.equal(r.status,200);
 const h=await r.text();assert.match(h,/Version 7\.39\.6/);
 assert.match(h,/rel="preload" as="image" media="\(prefers-reduced-motion: no-preference\)" href="\/art\/slapshot746\.webp"/);
 assert.match(h,/iceAthlete743\{[^}]*pointer-events:none/);assert.match(h,/iceTrack743\{[^}]*pointer-events:none/);
 assert.match(h,/icePlayed743\|\|matchMedia/);assert.match(h,/chooser\.addEventListener\('close',\(\)=>requestAnimationFrame\(startIce743\),\{once:true\}\)/);
 assert.match(h,/document\.addEventListener\('pointerdown',stop/);assert.match(h,/timer=setTimeout\(stop,3200\)/);
 assert.match(h,/stroke:i>=4\?'#ebfbff':'#8edbff'/);assert.doesNotMatch(h,/teamLap740|teamOrbit740/);
 assert.match(r.headers.get('content-security-policy'),/img-src 'self' data:/);
 assert.doesNotMatch(iceClient743,/__name\(/);
 // Exercise the emitted client, not only the original server helper functions.
 const context=vm.createContext({});
 new vm.Script(iceClient743).runInContext(context);
 assert.equal(vm.runInContext('icePhase743(1535).progress',context),.5);
 assert.equal(vm.runInContext('icePhase743(3000).opacity',context),0);
 assert.equal(vm.runInContext('icePath743(200,48,11)',context),icePath743(200,48,11));
 assert.equal(vm.runInContext('icePlacement743({left:50,width:170,height:40},390).startX',context),165);
 assert.match(h,/data-released/);assert.match(h,/background-size:500% 200%/);
});
