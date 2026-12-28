import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import app from './play725.js';
import {navigation740} from './playUI740.js';

function setup(tab='Nyheter'){
 const log=[],listeners={};let cursor=0,pending=0;const entries=[{state:null,url:'https://test.example/#'+tab.toLowerCase()}],location=new URL(entries[0].url);
 const visit=url=>{location.href=new URL(url,location.href).href};
 const history={get state(){return entries[cursor].state},pushState(state,_,url){entries.splice(cursor+1);entries.push({state,url:new URL(url||location.href,location.href).href});cursor++;visit(entries[cursor].url)},replaceState(state,_,url){entries[cursor]={state,url:new URL(url||location.href,location.href).href};visit(entries[cursor].url)},back(){pending++}};
 const ctx=vm.createContext({history,location,document:{addEventListener:(type,fn)=>listeners[type]=fn},window:{scrollY:0,scrollTo(){}},page:tab,rev:0,requestAnimationFrame:fn=>fn(),performance,confirm:()=>true,show:p=>{ctx.page=p;log.push(['show',p])},playRead:a=>log.push(['read',a.title]),forumHistory733:null,setTimeout,Event});
 vm.runInContext(navigation740,ctx);const run=code=>vm.runInContext(code,ctx);
 function back(){assert.ok(cursor>0);cursor--;visit(entries[cursor].url);return run('back740()')}
 function flush(){assert.ok(pending>0);pending--;return back()}
 return {ctx,run,history,back,flush,log,listeners,get cursor(){return cursor},get pending(){return pending}}
}
test('7.39.2: final Play UI ring uses red normalized SVG path, a single lap and team name only; intro is retained',async()=>{
 const h=await (await app.fetch(new Request('https://test.example/'))).text();
 assert.match(h,/Version 7\.39\.2/);const ring=h.slice(h.indexOf('function highlight9(){'),h.indexOf('function focusGame9(){'));
 assert.match(ring,/\$\('teamButton737'\)/);assert.doesNotMatch(ring,/teamIcon738|orbit738/);
 assert.match(ring,/pathLength:100/);assert.match(h,/stroke:#ff2946/);assert.match(h,/teamLap740 1\.65s linear 1/);assert.match(h,/stroke-dashoffset:-100/);
 assert.match(h,/overlay\.remove\(\);highlight9\(\);onFinish/);assert.match(ring,/prefers-reduced-motion/);
 assert.equal((h.match(/\.showModal\(\)/g)||[]).length,1);assert.equal((h.match(/openDialog740\((?:d|dialog)\)/g)||[]).length,8);
});
test('7.39.2: article Back and explicit Back both return to the exact origin tab',()=>{
 for(const tab of ['Nyheter','Bevakningar','Hem','Forum','Media']){
  const t=setup(tab);t.run("openReader740({title:'Test'})");assert.equal(t.cursor,1);assert.ok(t.history.state.hsUi740);
  assert.equal(t.back(),true);assert.deepEqual(t.log,[['read','Test'],['show',tab]]);assert.equal(t.cursor,0);
  t.run("openReader740({title:'Andra'});closeLayer740()");assert.equal(t.flush(),true);assert.deepEqual(t.log.at(-1),['show',tab]);assert.equal(t.cursor,0)
 }
});
test('7.39.2: nested dialog/view closes the top layer before the article, not the originating tab',()=>{
 const t=setup('Nyheter');t.run("openReader740({title:'Artikel'});pushLayer740('dialog',()=>show('Nyheter'))");
 assert.equal(t.cursor,2);assert.equal(t.back(),true);assert.equal(t.run('active740.kind'),'reader');assert.equal(t.cursor,1);
 assert.equal(t.back(),true);assert.equal(t.run('active740'),null);assert.equal(t.cursor,0);assert.equal(t.ctx.page,'Nyheter');
});
test('7.39.2: cancel Back with unsaved text restores the history entry and leaves the layer open',()=>{
 const t=setup('Bevakningar');let discarded=0;t.ctx.undo=()=>discarded++;t.ctx.confirm=()=>false;
 t.run("pushLayer740('dialog',undo,{canClose:()=>confirm()})");const id=t.history.state.hsUi740;
 assert.equal(t.back(),true);assert.equal(discarded,0);assert.equal(t.history.state.hsUi740,id);assert.equal(t.cursor,1);
 t.ctx.confirm=()=>true;assert.equal(t.back(),true);assert.equal(discarded,1);assert.equal(t.cursor,0);
});
test('7.39.2: programmatic close asks only once and consumes the temporary entry',()=>{
 const t=setup();let asks=0,closed=0;t.ctx.confirm=()=>{asks++;return true};t.ctx.undo=()=>closed++;
 t.run("pushLayer740('dialog',undo,{canClose:()=>confirm()});closeLayer740()");assert.equal(t.pending,1);assert.equal(t.flush(),true);assert.equal(asks,1);assert.equal(closed,1);assert.equal(t.cursor,0);
});
test('7.39.2: a clicked-outside disclosure consumes its own entry without invoking another tab',()=>{
 const t=setup('Forum');let closed=0;t.ctx.undo=()=>closed++;t.ctx.node={isConnected:true,contains:()=>false};t.ctx.trigger={contains:()=>false};t.run("menuLayer740(node,trigger,undo)");
 let blocked=0;const event={target:{closest:()=>null},preventDefault:()=>blocked++,stopImmediatePropagation:()=>blocked++};t.listeners.click(event);
 assert.equal(blocked,2);assert.equal(t.flush(),true);assert.equal(closed,1);assert.equal(t.ctx.page,'Forum');assert.equal(t.cursor,0);
});
test('7.39.2: lineup player view consumes its detail entry and explicit tab navigation can replace it',()=>{
 const t=setup('Laget');let closed=0;t.ctx.undo=()=>closed++;
 t.run('openView740(undo)');assert.equal(t.back(),true);assert.equal(closed,1);assert.equal(t.ctx.page,'Laget');
 t.run('openView740(undo)');assert.equal(t.run('leave740()'),true);t.history.replaceState(null,'','/#media');assert.equal(t.history.state,null);assert.equal(t.cursor,1);assert.equal(t.back(),false);
});
test('7.39.2: browser reload/forward strips stale popup marker and falls back to actual tab route',()=>{
 const t=setup('Forum');t.history.replaceState({hsUi740:'old',forum733:{scope:'Färjestad BK'}},'','');
 assert.equal(t.run('back740()'),false);assert.equal(t.history.state.hsUi740,undefined);assert.equal(t.history.state.forum733.scope,'Färjestad BK');
});
test('7.39.2: create-watch form and watch-editor save are integrated into the same local popup history',async()=>{
 const h=await (await app.fetch(new Request('https://test.example/'))).text();
 assert.match(h,/menuLayer740\(box,open,\(\)=>\{box\.hidden=true/);
 assert.match(h,/if\(page==='Bevakningar'\)\{if\(active740\?\.kind==='disclosure'\)closeLayer740\(\);show\('Bevakningar'\)\}else nav22\('Bevakningar'\)/);
 assert.match(h,/if\(active740\?\.node===edit\)closeLayer740\(\);show\(page\)/);
});
