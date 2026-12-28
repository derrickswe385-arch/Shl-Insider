// Final beta-only UI patch: one red lap around the team name and a consistent view history.
const css=String.raw`
#teamButton737{position:relative;overflow:visible}
#teamButton737 .teamOrbit740{position:absolute;inset:-3px;width:calc(100% + 6px);height:calc(100% + 6px);pointer-events:none;overflow:visible;z-index:3}
.teamOrbit740 rect{fill:none;stroke:#ff2946;stroke-width:3;stroke-linecap:round;filter:drop-shadow(0 0 3px #ff2946);stroke-dasharray:13 87;animation:teamLap740 1.65s linear 1 forwards}
@keyframes teamLap740{from{stroke-dashoffset:0}to{stroke-dashoffset:-100}}
@media(prefers-reduced-motion:reduce){.teamOrbit740{display:none!important}}
`;
export const navigation740=String.raw`
let active740=null,sequence740=0,closing740=false;
const session740=Date.now().toString(36)+Math.random().toString(36).slice(2);
const url740=()=>location.pathname+location.search+location.hash;
const mark740=()=>history.state?.hsUi740||null;
const cleanState740=()=>{const state={...history.state};delete state.hsUi740;return state};
function restoreScroll740(y){
 if(!y)return;const start=performance.now(),view=rev;
 function restore(){if(view!==rev)return;window.scrollTo(0,y);if(window.scrollY+2<y&&performance.now()-start<1800)setTimeout(restore,80)}
 requestAnimationFrame(restore)
}
function pushLayer740(kind,undo,opts={}){
 const layer={id:session740+'-'+(++sequence740),kind,undo,parent:active740,page,url:url740(),baseState:cleanState740(),...opts};
 history.pushState({...history.state,hsUi740:layer.id},'',location.href);active740=layer;return layer
}
function closeLayer740(layer=active740){
 if(!layer||layer!==active740||closing740)return;
 if(layer.canClose&&!layer.canClose())return;
 layer.accepted=true;
 // A single history entry for each screen or popup; Back never consumes a different tab.
 if(mark740()===layer.id){closing740=true;history.back()}else{active740=layer.parent;layer.undo()}
}
function back740(){
 const target=mark740(),layer=active740;
 closing740=false;
 if(!layer){
  // A forward navigation or reload cannot recreate an already dismissed ephemeral popup.
  if(target)history.replaceState(cleanState740(),'',location.href);
  return false
 }
 let next=layer;const leaving=[];
 while(next&&next.id!==target){leaving.push(next);next=next.parent}
 const sameRoute=layer.url===url740()&&layer.page===page;
 if(!sameRoute){
  for(const entry of leaving)if(entry.kind!=='reader'&&entry.kind!=='view')entry.undo();
  active740=null;if(target)history.replaceState(cleanState740(),'',location.href);return false
 }
 for(const entry of leaving){
  if(entry.canClose&&!entry.accepted&&!entry.canClose()){
   // The user chose to keep unsaved text. Restore the popup's history entry, not another tab.
   history.pushState({...entry.baseState,hsUi740:entry.id},'',entry.url);active740=entry;return true
  }
  active740=entry.parent;entry.undo()
 }
 if(target&&!next)history.replaceState(cleanState740(),'',location.href);
 return true
}
function leave740(){
 // Navigating directly to another tab replaces the temporary top entry. Its parent tab remains in history.
 const had=!!active740&&mark740()===active740.id;
 for(let entry=active740;entry;entry=entry.parent)if(entry.kind!=='reader'&&entry.kind!=='view')entry.undo();
 active740=null;closing740=false;
 return had
}
function openDialog740(dialog){
 dialog.showModal();
 // Keep the existing behavior for the team chooser, including its own first-run bookkeeping.
 const isTeam=dialog.classList.contains('teamChooser737'),values=new WeakMap();
 const control=x=>x?.matches?.('input:not([type=hidden]):not([type=button]):not([type=submit]),textarea,select')&&x;
 const value=x=>x.type==='checkbox'||x.type==='radio'?x.checked:x.value;
 function capture(x){if(control(x)&&!values.has(x))values.set(x,value(x))}
 dialog.querySelectorAll('input,textarea,select').forEach(capture);
 dialog.addEventListener('focusin',e=>capture(e.target));
 const dirty=()=>[...dialog.querySelectorAll('input,textarea,select')].some(x=>values.has(x)&&values.get(x)!==value(x));
 const layer=pushLayer740('dialog',()=>{
  if(dialog.open){
   // The chooser remembers dismissal via its existing cancel listener.
   if(isTeam)dialog.dispatchEvent(new Event('cancel'));
   dialog.close()
  }
 },{node:dialog,canClose:()=>!dialog.open||!dirty()||confirm('Du har osparade ändringar. Vill du stänga fältet utan att spara?')});
 let outsideStart=false;
 function outside(e){const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)}
 if(!isTeam){
  dialog.addEventListener('pointerdown',e=>{outsideStart=outside(e)});
  dialog.addEventListener('click',e=>{if(outsideStart&&outside(e))closeLayer740(layer);outsideStart=false});
 }
 dialog.addEventListener('cancel',e=>{if(!e.defaultPrevented){e.preventDefault();closeLayer740(layer)}});
 dialog.addEventListener('close',()=>{if(active740===layer&&mark740()===layer.id&&!closing740){closing740=true;history.back()}},{once:true})
}
function openReader740(a){
 if(page==='Forum')forumHistory733?.save();
 const origin=page,y=window.scrollY,previous=active740;
 const layer=pushLayer740('reader',()=>{
  if(previous?.kind==='reader'&&previous.article){playRead(previous.article);restoreScroll740(y)}
  else{show(origin);restoreScroll740(y)}
 },{article:a,origin});
 playRead(a)
}
function openView740(undo){return pushLayer740('view',undo)}
function menuLayer740(node,trigger,close){
 return pushLayer740('disclosure',close,{node,trigger})
}
function closeMenu740(node){
 if(active740?.kind==='disclosure'&&active740.node===node)closeLayer740(active740)
}
// Inline details are only treated as popups when *the user* opens them. Default-open statistics remain unchanged.
document.addEventListener('click',event=>{
 const target=event.target;
 if(!target?.closest)return;
 const layer=active740;
 if(layer?.kind==='disclosure'&&layer.node.isConnected&&!layer.node.contains(target)&&!layer.trigger?.contains(target)){
  // An outside tap dismisses the current field only. Do not accidentally activate a covered button.
  event.preventDefault();event.stopImmediatePropagation();closeLayer740(layer);return
 }
 const summary=target.closest('summary');
 if(!summary||summary.parentElement?.tagName!=='DETAILS'||summary!==summary.parentElement.querySelector(':scope > summary'))return;
 const details=summary.parentElement;
 if(layer?.kind==='disclosure'&&layer.node===details){
  event.preventDefault();closeLayer740(layer);return
 }
 if(details.open)return;
 // Default toggling occurs after the event. Only record a real, user-opened field.
 setTimeout(()=>{if(details.open&&details.isConnected)menuLayer740(details,summary,()=>{details.open=false})},0)
},true);
`;
const ring=String.raw`
function highlight9(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const button=$('teamButton737');if(!button)return;
 clearTimeout(glowTimer713);button.querySelector('.teamOrbit740')?.remove();
 const b=button.getBoundingClientRect(),width=b.width+6,height=b.height+6;
 if(width<12||height<12)return;
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),rect=document.createElementNS(ns,'rect');
 svg.setAttribute('class','teamOrbit740');svg.setAttribute('viewBox','0 0 '+width+' '+height);svg.setAttribute('aria-hidden','true');
 const radius=parseFloat(getComputedStyle(button).borderTopLeftRadius)||12;
 for(const [key,val] of Object.entries({x:1.5,y:1.5,width:width-3,height:height-3,rx:radius+1.5,pathLength:100}))rect.setAttribute(key,val);
 svg.append(rect);button.append(svg);
 glowTimer713=setTimeout(()=>svg.remove(),1650)
}
`;
export function enhance740(h){
 const rep=(a,b)=>{if(!h.includes(a))throw Error('7.39.2: saknar markör '+a.slice(0,100));h=h.replace(a,b)};
 rep('</style><header>',css+'</style><header>');
 const start=h.indexOf('function highlight9(){'),end=h.indexOf('function focusGame9(){',start);
 if(start<0||end<0)throw Error('7.39.2: ljusslinga saknas');
 h=h.slice(0,start)+ring+h.slice(end);
 rep('function nav22(t){',navigation740+'\nfunction nav22(t){');
 rep("if(location.pathname+location.search+location.hash!==url)history.pushState(null,'',url)\n show(t)","if(active740&&url740()===url){closeLayer740();return}\n const replace=leave740();if(url740()!==url){if(replace)history.replaceState(null,'',url);else history.pushState(null,'',url)}\n show(t)");
 rep("window.addEventListener('popstate',()=>{\n const route=route22()", "window.addEventListener('popstate',()=>{\n if(back740())return;\n const route=route22()");
 // Every real HTML dialog, without modifying intrinsic/system dialogs or the intro.
 h=h.replace(/\b(d|dialog)\.showModal\(\)/g,(m,name)=>m==='dialog.showModal()'? 'openDialog740(dialog)':'openDialog740(d)');
 // Our own implementation is the only direct showModal call.
 rep('function openDialog740(dialog){\n openDialog740(dialog);','function openDialog740(dialog){\n dialog.showModal();');
 rep("function read(a){playRead(a)}","function read(a){openReader740(a)}");
 rep("btn(main,'← Tillbaka till nyheterna',()=>show('Nyheter'))","btn(main,'← Tillbaka',()=>closeLayer740())");
 rep("function openOddsSettings(){show('Bevakningar')","function openOddsSettings(){nav22('Bevakningar')");
 // Retain the club menu's existing selection and aria behavior, but dismiss it on outside tap or Back.
 rep("const toggle=btn(switches,'Klubbar ▾',()=>expand(menu.hidden))","const toggle=btn(switches,'Klubbar ▾',()=>{if(menu.hidden){forumHistory733?.save();expand(true);menuLayer740(menu,toggle,()=>expand(false))}else closeMenu740(menu)})");
 // A club selection is already a history transition. Replace the popup entry by that selection.
 rep("const before=view733(),oldUrl=location.pathname+location.search+location.hash;","const before=view733(),oldUrl=location.pathname+location.search+location.hash;const popup=active740?.node===menu?active740:null;if(popup){active740=popup.parent;history.replaceState(popup.baseState,'',location.href);}");
 rep("history.pushState({fromForum:true},'','/?grupp='+encodeURIComponent(next))","(popup?history.replaceState({fromForum:true},'','/?grupp='+encodeURIComponent(next)):history.pushState({fromForum:true},'','/?grupp='+encodeURIComponent(next)))");
 rep("history.pushState({forum733:after},'',nextUrl);forumHistory733.url=nextUrl","if(popup)history.replaceState({forum733:after},'',nextUrl);else history.pushState({forum733:after},'',nextUrl);forumHistory733.url=nextUrl");
 rep('else save733()\n }\n function reset()', 'else if(popup)history.back();else save733()\n }\n function reset()');
 // The watch-creation form is an inline popup, not a native dialog. Its inputs stay intact on dismissal.
 rep("const open=btn(top,'+ Ny bevakning',()=>{box.hidden=!box.hidden;open.setAttribute('aria-expanded',String(!box.hidden));open.textContent=box.hidden?'+ Ny bevakning':'Stäng';if(!box.hidden)input.q.focus()},true)","const open=btn(top,'+ Ny bevakning',()=>{if(box.hidden){box.hidden=false;open.setAttribute('aria-expanded','true');open.textContent='Stäng';menuLayer740(box,open,()=>{box.hidden=true;open.setAttribute('aria-expanded','false');open.textContent='+ Ny bevakning'});input.q.focus()}else closeMenu740(box)},true)");
 rep("show('Bevakningar')\n}\nfunction record16","if(page==='Bevakningar'){if(active740?.kind==='disclosure')closeLayer740();show('Bevakningar')}else nav22('Bevakningar')\n}\nfunction record16");
 // Saving an expanded watch editor must also consume its temporary detail history.
 rep("save();show(page)})\n  btn(f.r,'Ta bort'","save();if(active740?.node===edit)closeLayer740();show(page)})\n  btn(f.r,'Ta bort'");
 rep("forget16(key);save();show(page)}})","forget16(key);save();if(active740?.node===edit)closeLayer740();show(page)}})");
 // A player opened from a match lineup is a detail within Laget, not a new tab.
 rep("sel.onchange=()=>drawLines(p,rows[sel.value],team,(no,name)=>change('Spelare',{no,name}));sel.onchange();return}","if(pick?.match!=null)sel.value=pick.match;sel.onchange=()=>drawLines(p,rows[sel.value],team,(no,name)=>{const match=sel.value,y=window.scrollY;openView740(()=>{if(out.isConnected){change('Uppställning',{match});restoreScroll740(y)}else show('Laget')});change('Spelare',{no,name})});sel.onchange();return}");
 return h
}
