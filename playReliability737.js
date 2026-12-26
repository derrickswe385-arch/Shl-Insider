// Play-only presentation and bounded media caching. The original Worker and account API are unchanged.
const quarter=15*60*1000, cooldown=3*60*1000, maxAge=24*60*60*1000;
const memo=new Map(), pending=new Map();
export async function mediaSnapshot737(kind,team,fetchData,now=Date.now(),cache=globalThis.caches?.default){
 const id=kind+'/'+encodeURIComponent(team),key=new Request('https://hockey-insider-play.derrickswe385.workers.dev/_internal/cache/737/'+id);
 let record=memo.get(id);
 if(!record&&cache){try{const hit=await cache.match(key);if(hit)record=await hit.json()}catch{}}
 if(record&&now-record.checkedAt<(record.data.partial||record.data.stale?cooldown:quarter))return record.data;
 if(!pending.has(id))pending.set(id,(async()=>{
  let next;try{next=await fetchData();if(!Array.isArray(next.items))throw Error('Ogiltigt flöde')}catch{next={items:[],partial:true}}
  const old=record?.data;
  if(kind==='social'){
   const feeds=(next.sources||[]).map(source=>{
    const prior=(old?.sources||[]).find(x=>x.label===source.label);
    const saved=source.configured==null&&prior?.updatedAt&&now-Date.parse(prior.updatedAt)<maxAge;
    const items=saved?(old.items||[]).filter(x=>x.source===source.label):next.items.filter(x=>x.source===source.label);
    return {...source,items,count:items.length,stale:!!saved,updatedAt:saved?prior.updatedAt:source.configured===true?new Date(now).toISOString():null}
   });
   if(feeds.length){next={...next,items:feeds.flatMap(x=>x.items),sources:feeds.map(({items,...s})=>s),partial:feeds.some(x=>x.configured==null),stale:feeds.some(x=>x.stale)}}
  }
  // Recover only known, dated public items. Never turn a configuration failure into a successful connection.
  if(!next.items.length&&next.partial&&old?.items?.length&&old.updatedAt&&now-Date.parse(old.updatedAt)<maxAge&&(kind!=='social'||!next.sources?.length)){
   next={...next,items:old.items,updatedAt:old.updatedAt,stale:true};
  }else if(!next.partial||next.items.length){
   next.updatedAt=next.stale?old?.updatedAt||new Date(now).toISOString():new Date(now).toISOString();
  }
  next.checkedAt=new Date(now).toISOString();const value={checkedAt:now,data:next};
  memo.set(id,value);if(cache)try{await cache.put(key,new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json','Cache-Control':'public,max-age=86400'}}))}catch{}
  return next;
 })().finally(()=>pending.delete(id)));
 return pending.get(id);
}
const styles737=String.raw`
header .toolbar710 #team[hidden]{display:none}
header .toolbar710 #teamButton737{display:flex;align-items:center;justify-content:space-between;gap:6px;min-width:0;width:100%;max-width:none;padding:6px 9px;background:#102039;color:white;border:1px solid #8da7b7;text-align:left;font-size:clamp(11px,3vw,14px)}
#teamButton737 span:first-child{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#teamButton737 span:last-child{flex:none;color:#b8cadd}
dialog.teamChooser737{width:min(94vw,480px);max-width:480px;max-height:calc(100dvh - 24px);margin:auto;padding:16px;border:1px solid var(--line);border-radius:18px;background:#f1f5f9;color:#172a43;box-shadow:0 12px 50px #08172766;overflow:auto;text-align:left}
dialog.teamChooser737::backdrop{background:#071526b8;backdrop-filter:blur(3px)}
.teamChooser737 h2{margin:0;font-size:23px;color:inherit;line-height:1.15}
.teamChooser737 p{margin:4px 0 12px;font-size:13px;color:#52647a}
.teamChooser737 .teamGrid737{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
.teamChooser737 .teamOption737{display:flex;align-items:center;gap:7px;min-width:0;min-height:44px;padding:5px 7px;text-align:left;font-size:12px;line-height:1.15;background:#fff;color:#172a43;border:1px solid #cbd6e2;border-radius:9px;font-weight:700;touch-action:manipulation}
.teamChooser737 .teamOption737 img,.teamChooser737 .teamFallback737{width:28px;height:28px;object-fit:contain;flex:none}
.teamFallback737{display:grid;place-items:center;font-size:10px;font-weight:850}
.teamOption737 span:last-child{overflow-wrap:anywhere}
.teamChooser737 .teamOption737[aria-pressed=true]{border:2px solid #2079a8;background:#e4f2fc;padding:4px 6px}
.teamChooser737 .teamClose737{width:100%;min-height:44px;padding:7px;margin-top:8px;font-size:12px;background:transparent;color:inherit;border:0}
:root[data-theme79=dark] dialog.teamChooser737{background:#14263a;color:#ecf3fa}
:root[data-theme79=dark] .teamChooser737 p{color:#b4c6d9}
:root[data-theme79=dark] .teamChooser737 .teamOption737{background:#233b52;color:#eaf3fb;border-color:#58728a}
:root[data-theme79=dark] .teamChooser737 .teamOption737[aria-pressed=true]{background:#214b68;border-color:#92cef4}
.account712 .passwordRow737{display:flex;align-items:center;gap:6px;margin-top:5px}
.account712 .passwordRow737 input{margin:0;flex:1;min-width:0}
.account712 .passwordRow737 button{width:auto;min-width:67px;min-height:44px;flex:none;padding:7px 10px;font-size:13px}
.account712 label[hidden]{display:none}
.mediaFresh737{display:block;color:var(--muted);font-size:11px;margin:6px 0}
@media(min-width:540px){.teamChooser737 .teamOption737{font-size:13px;min-height:48px}}
@media(max-height:500px) and (orientation:landscape){.teamChooser737{width:min(94vw,680px)!important;max-width:680px!important}.teamChooser737 .teamGrid737{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;
const chooser737=String.raw`
function teamChooser737(first=false){
 if(document.querySelector('.teamChooser737'))return;
 const select=$('team'),trigger=$('teamButton737');
 const dialog=E('dialog','',document.body);dialog.className='teamChooser737';dialog.setAttribute('aria-labelledby','teamHeading737');
 const title=E('h2','Välj ditt favoritlag',dialog);title.id='teamHeading737';
 E('p','Tryck på ett lag så öppnas det direkt.',dialog);
 const grid=E('div','',dialog);grid.className='teamGrid737';
 const remember=()=>{try{localStorage.setItem('hockeysurrTeamChosen737','1')}catch{}};
 for(const name of defaultTeams){
  const data=CLUBS[name],option=E('button','',grid);option.type='button';option.className='teamOption737';option.setAttribute('aria-pressed',String(name===s.team));
  const img=E('img','',option);img.alt='';img.src='/team/'+data[2]+'.svg';img.onerror=()=>{const fallback=E('span',data[0],option);fallback.className='teamFallback737';img.replaceWith(fallback)};
  E('span',name,option);
  option.onclick=()=>{remember();dialog.close();if(select.value!==name){options(select,defaultTeams,name);select.dispatchEvent(new Event('change',{bubbles:true}))}trigger.querySelector('span').textContent=s.team};
 }
 const close=E('button',first?'Behåll '+s.team:'Stäng',dialog);close.type='button';close.className='teamClose737';close.onclick=()=>{remember();dialog.close()};
 dialog.addEventListener('cancel',remember);
 dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true})},{once:true});
 dialog.showModal();
}
function initTeam737(){
 const select=$('team');select.hidden=true;select.tabIndex=-1;
 const trigger=E('button','',select.parentElement);trigger.id='teamButton737';trigger.type='button';trigger.setAttribute('aria-label','Välj favoritlag');trigger.setAttribute('aria-haspopup','dialog');E('span',s.team,trigger);E('span','⌄',trigger).ariaHidden='true';
 trigger.onclick=()=>teamChooser737();select.addEventListener('change',()=>trigger.querySelector('span').textContent=s.team);
 let selected=false;try{selected=localStorage.getItem('hockeysurrTeamChosen737')==='1'}catch{}
 const finish=()=>{if(!selected)teamChooser737(true)};
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish();else intro(finish);
}
`;
const password737=String.raw`
function passwordToggle737(password){
 const parent=password.parentElement,row=E('div','',parent);row.className='passwordRow737';if(parent.tagName==='LABEL'){password.id='accountPassword737';parent.htmlFor=password.id;parent.after(row)}row.append(password);
 const toggle=E('button','Visa',row);toggle.type='button';toggle.setAttribute('aria-label','Visa lösenord');toggle.setAttribute('aria-pressed','false');
 password.spellcheck=false;password.autocapitalize='none';
 toggle.onclick=()=>{const visible=password.type==='password';password.type=visible?'text':'password';toggle.textContent=visible?'Dölj':'Visa';toggle.setAttribute('aria-label',visible?'Dölj lösenord':'Visa lösenord');toggle.setAttribute('aria-pressed',String(visible))};
 return ()=>{password.type='password';toggle.textContent='Visa';toggle.setAttribute('aria-label','Visa lösenord');toggle.setAttribute('aria-pressed','false')};
}
`;
export function enhance737(h){
 const replace=(from,to)=>{if(!h.includes(from))throw Error('7.37: saknar markör '+from);h=h.replace(from,to)};
 replace('</style><header>',styles737+'</style><header>');
 replace('function intro(){',chooser737+'\nfunction intro(onFinish){');
 replace('if(overlay.isConnected){overlay.remove();highlight9()}','if(overlay.isConnected){overlay.remove();highlight9();onFinish?.()}');
 replace("if(!matchMedia('(prefers-reduced-motion: reduce)').matches)intro();",'initTeam737();');
 replace('let account712={',password737+'\nlet account712={');
 replace("passwordLabel.hidden=mode==='reset';","passwordLabel.hidden=mode==='reset';const hidePassword737=mode==='reset'?()=>{}:passwordToggle737(password);");
 replace("password:password.value})};password.value='';","password:password.value})};password.value='';hidePassword737();");
 replace("pw.ariaLabel='Bekräfta ditt lösenord';","pw.ariaLabel='Bekräfta ditt lösenord';const hideDelete737=passwordToggle737(pw);");
 replace("const password=pw.value;pw.value='';","const password=pw.value;pw.value='';hideDelete737();");
 // Keep first load, distinguish a missing source from an empty feed and retry without interrupting playback.
 replace("const controls=row(drawer),list=E('div','',drawer),state=E('small','',panel);state.role='status'","const controls=row(drawer),list=E('div','',drawer),state=E('small','',panel);state.role='status';let last737=0,loading737=false;const freshness737=E('small','',panel);freshness737.className='mediaFresh737';btn(title,'↻',()=>load()).ariaLabel='Uppdatera poddar'");
 replace("async function load(){\n  clear(list);controls.hidden=true;audio.hidden=true;state.textContent='';h.textContent='Hämtar avsnitt…';meta.textContent=''","async function load(){\n  if(loading737||(!audio.paused||audio.currentTime>0))return;loading737=true;last737=Date.now();if(!audio.src)h.textContent='Hämtar avsnitt…';");
 replace("const {items,partial}=await api('podcasts?team='+encodeURIComponent(team))","const {items,partial,stale,updatedAt}=await api('podcasts?team='+encodeURIComponent(team))");
 replace("if(partial)state.textContent='Några poddkällor svarade inte.'","freshness737.textContent=(stale?'Sparade avsnitt':'Kontrollerad')+(updatedAt?' · '+date(updatedAt):'')+(partial?' · Några poddkällor svarade inte.':'');clear(list);for(const n of drawer.querySelectorAll('.podExtra737'))n.remove();state.textContent='';");
 replace("more.textContent=open?'Visa färre':'Visa fler avsnitt'})}","more.textContent=open?'Visa färre':'Visa fler avsnitt'});more.classList.add('podExtra737')}");
 replace("const choices=row(drawer);drawer.insertBefore(choices,controls)","const choices=row(drawer);choices.classList.add('podExtra737');drawer.insertBefore(choices,controls)");
 replace("}catch{h.textContent='Inga avsnitt kunde hämtas';btn(list,'Försök igen',load)}\n }\n load()","}catch{freshness737.textContent='Poddflödet svarar inte just nu. Försöker igen automatiskt.';if(!audio.src){h.textContent='Inga avsnitt kunde hämtas';clear(list);btn(list,'Försök igen',load)}}finally{loading737=false}\n }\n load();const timer737=setInterval(()=>{if(!panel.isConnected)return clearInterval(timer737);if(!document.hidden&&!drawer.open&&audio.paused&&!audio.currentTime&&Date.now()-last737>=15*60000)load()},60000)");
 replace("let top=row(host);top.className='playerTitle729';E('h2','Spelarstatistik',top);btn(top,'← Hem',()=>nav22('Hem'));","let top=row(host);top.className='playerTitle729';E('h2','Spelarstatistik',top);btn(top,'Uppdatera',()=>show('Spelarstatistik'));btn(top,'← Hem',()=>nav22('Hem'));");
 replace("let r=rev;E('h2','SHL-tabell',main);let t=card(main)","let r=rev;const title737=row(main);E('h2','SHL-tabell',title737);btn(title737,'Uppdatera',()=>show('Statistik'));let t=card(main)");
 replace("' · '+date(d.updatedAt),p);src.className='compactData729'","' · '+date(d.updatedAt)+(d.stale?' · Sparad tabell':''),p);src.className='compactData729'");
 // Add periodic YouTube refresh without tearing down an active player.
 replace("let run=async(fresh=false)=>{clear(content);text(content,'Hämtar offentliga videoinlägg…');","let lastVideo737=0,busyVideo737=false;let run=async(fresh=false)=>{if(busyVideo737||content.querySelector('iframe'))return;busyVideo737=true;lastVideo737=Date.now();if(!content.childNodes.length)text(content,'Hämtar offentliga videoinlägg…');");
 replace("if(!content.isConnected||content.dataset.req!==id||pending&&all.length===0)return;","if(!content.isConnected||content.dataset.req!==id||pending>0)return;if(failed===types.length&&content.querySelector('.video-card')){if(!content.querySelector('.mediaFresh737'))E('small','Videokällorna svarar inte just nu. Visar senast hämtade klipp.',content).className='mediaFresh737';return;}");
 replace("finally{pending--;render()}}))};btn(controls,'Uppdatera',()=>run(true));run();refreshView=null}","finally{pending--;render()}}));busyVideo737=false};btn(controls,'Uppdatera',()=>run(true));run();refreshView=()=>{if(Date.now()-lastVideo737>=15*60000)run(false)}}");
 replace("setInterval(()=>{if(!document.hidden&&!reading){if(refreshView)refreshView()}},180000);","window.addEventListener('online',()=>{if(!document.hidden&&!reading&&refreshView)refreshView()});setInterval(()=>{if(!document.hidden&&!reading){if(refreshView)refreshView()}},180000);");
 return h;
}
