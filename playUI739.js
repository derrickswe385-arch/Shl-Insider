// Final beta-only layer. All prior login, team selection, intro, forum and content adapters stay in place.
import {credits713} from './shortcutCards713.js';
import {prematchSeconds746} from './prematch746.js';
const css=String.raw`
.preMatch746{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 12px;align-items:center;margin:4px 0 9px;padding:10px 12px;border:1px solid #6ac2e2;border-radius:12px;background:linear-gradient(115deg,#102c45,#07556a);color:#fff;box-shadow:0 2px 6px #071b2b30}
.preMatch746[hidden]{display:none!important}
.preMatch746 small{display:block;color:#bcecff;font-weight:650;font-size:11px}
.preMatch746 .prePair746{display:block;overflow-wrap:anywhere;font-size:15px;line-height:1.28;margin-top:3px}
.preMatch746 .preClock746{font-size:clamp(23px,6vw,32px);font-weight:850;font-variant-numeric:tabular-nums;letter-spacing:.02em;line-height:1.1;color:#e3fbff}
.preMatch746 .preRoom746{grid-column:1/-1;width:100%;min-height:36px;border:1px solid #ffffff85;border-radius:8px;background:#ffffff16;color:#fff;font-size:13px;font-weight:750}

.liveArea738 .game739{position:relative;display:grid;gap:4px}
.game739 .match9{padding-top:27px}
.game739 .goalBell739{position:absolute;top:7px;right:9px;min-width:40px;min-height:40px;padding:5px;border:1px solid #ffffff70;background:#142a40;color:#fff;border-radius:20px;z-index:2;display:grid;place-items:center}
.goalBell739[aria-pressed=true]{background:#f7c74d;color:#10243a;border-color:#f7c74d}
.game739 .match9 .ours739{outline:2px solid #f7c74d;outline-offset:3px;border-radius:10px}
.events739{font-size:12px;padding:5px 8px;border:1px solid var(--line);border-radius:8px;background:var(--card,#fff)}
.events739 summary{cursor:pointer;font-weight:650;padding:4px 0}
.events739 .event739{display:grid;grid-template-columns:48px 1fr;gap:5px;border-top:1px solid var(--line);padding:5px 0}
.events739 .event739 small{font-weight:750;color:inherit}
.power739{font-size:12px;font-weight:750;display:flex;align-items:center;gap:5px;color:inherit;padding:5px 8px;border-radius:7px;border:1px solid var(--line)}
.power739.ours739{border-color:#e3a321;background:#f8cc4b28}
.liveArea738 .game739 .creditLine738{margin:0}
.noticeSettings748{display:grid;gap:8px;margin:6px 0 11px}
.noticeRow748{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px;border:1px solid var(--line);border-radius:11px;background:var(--card,#fff)}
.noticeRow748 div{min-width:0;flex:1}
.noticeRow748 b,.noticeRow748 small{display:block}
.noticeRow748 small{font-size:11px;margin-top:3px;line-height:1.3}
button.noticeSwitch748{position:relative;display:block;flex:0 0 94px;width:94px;height:40px;padding:0;border:1px solid #8e2738;border-radius:22px;background:#ae283d;color:#fff;box-shadow:inset 0 2px 3px #0002;touch-action:pan-y;user-select:none;-webkit-user-select:none;transition:background .16s}
button.noticeSwitch748[aria-checked=true]{background:#087447;border-color:#09633b}
button.noticeSwitch748 .noticeKnob748{position:absolute;left:4px;top:4px;width:30px;height:30px;background:#fff;border-radius:50%;box-shadow:0 1px 5px #0005;transition:transform .16s;pointer-events:none}
button.noticeSwitch748[aria-checked=true] .noticeKnob748{transform:translateX(54px)}
button.noticeSwitch748 .noticeValue748{position:absolute;right:13px;top:50%;transform:translateY(-50%);font-size:13px;font-weight:850;letter-spacing:.04em;pointer-events:none;color:#fff}
button.noticeSwitch748[aria-checked=true] .noticeValue748{left:13px;right:auto}
button.noticeSwitch748:focus-visible{outline:2px solid #469ced;outline-offset:3px}
button.noticeSwitch748:disabled{opacity:.68}
.noticeGuide751{margin:8px 0;padding:10px 12px;border:1px solid var(--line);border-radius:11px;background:var(--card,#fff);display:grid;gap:6px}.noticeGuide751[hidden]{display:none!important}.noticeGuide751 small{line-height:1.35}.noticeGuide751 .row{gap:6px;flex-wrap:wrap}.noticeGuide751 button{min-height:36px}
.noticeWatch748{width:100%;margin-bottom:5px;padding:5px 7px}
.noticeWatch748 .noticeSwitch748{height:36px;width:86px;flex-basis:86px}
.noticeWatch748 .noticeKnob748{width:26px;height:26px}
.noticeWatch748 .noticeSwitch748[aria-checked=true] .noticeKnob748{transform:translateX(50px)}
@media(prefers-reduced-motion:reduce){button.noticeSwitch748,button.noticeSwitch748 .noticeKnob748{transition:none}}

.hero.search61 .iceFoot .galleryCredit715{font-size:10px}
`;
const pushClient=String.raw`
let pushLast739='',pushTimer739=null,pushChain739=Promise.resolve();
function api(path,opts){if(opts||path==='games')return apiRequest739(path,opts);if(!reads739.has(path))reads739.set(path,apiRequest739(path).finally(()=>reads739.delete(path)));return reads739.get(path)}
function goals739(){return Array.isArray(s.goals739)?s.goals739.filter(x=>/^\d{7}$/.test(x)&&Number(s.goalExpires739?.[x])>Date.now()):[]}
function prefs739(){return {device:s.pushConsent739===true,goals:goals739(),watches:s.pushConsent739?s.watches.filter(w=>w.notify).map(w=>({q:w.q||'',team:w.team||null,days:+w.days})).slice(0,10):[]}}
function inAppNotices748(){return s.inAppNotices748!==false}
function switch748(parent,title,read,change){
 const b=E('button','',parent);b.type='button';b.className='noticeSwitch748';b.setAttribute('role','switch');b.setAttribute('aria-label',title);
 const value=E('span','',b);value.className='noticeValue748';value.setAttribute('aria-hidden','true');
 const knob=E('span','',b);knob.className='noticeKnob748';knob.setAttribute('aria-hidden','true');
 const paint=()=>{const on=!!read();b.setAttribute('aria-checked',String(on));value.textContent=on?'PÅ':'AV'};
 let start=null,skipClick=0;
 async function set(on){if(b.disabled||on===!!read())return;b.disabled=true;b.setAttribute('aria-busy','true');try{await change(on)}finally{paint();b.disabled=false;b.removeAttribute('aria-busy')}}
 b.onpointerdown=e=>{if(!b.disabled&&e.button===0){start={id:e.pointerId,x:e.clientX,y:e.clientY};b.setPointerCapture?.(e.pointerId)}};
 b.onpointercancel=()=>{start=null};
 b.onpointerup=e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>=12&&Math.abs(dx)>Math.abs(dy)){skipClick=performance.now()+500;return set(dx>0)}};
 b.onclick=e=>{if(e.detail!==0&&performance.now()<skipClick){skipClick=0;return}return set(!read())};
 b.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();return set(e.key==='ArrowRight')}};
 paint();return {b,paint};
}
function key739(v){return Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}
function supportsPush751(){return 'serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window&&window.isSecureContext}
function readyPush751(){return supportsPush751()&&Notification.permission==='granted'&&s.pushEnabled739===true&&pushLast739!==''}
function pushHelp751(){return !supportsPush751()?'Öppna Hockeysurr i Chrome eller installera en ny Android-version för mobilnotiser.':Notification.permission==='denied'?'Notiser blockeras. Öppna Inställningar → Aviseringar → Appaviseringar och tillåt Hockeysurr eller Chrome. Kontrollera även webbplatsens aviseringsbehörighet i Chrome.':Notification.permission==='default'?'Tryck på Tillåt mobilnotiser och godkänn mobilens fråga.':'Registrera den här enheten för push.'}
function testStatus751(d){if(!d.test)return 'Enheten är registrerad i push-tjänsten. Testa för att bekräfta mottagning.';if(d.test.receivedAt)return 'Testnotisen mottogs av enheten. Kontrollera att den också syns på skärmen.';return 'Testnotis: '+({queued:'köad',ok:'godkänd av push-tjänsten – inväntar bekräftelse från mobilen',retry:'försöker igen',gone:'enheten avregistrerad'}[d.test.result]||'okänd status')+'.'}
async function mobileConsent751(on){
 const before=!!s.pushConsent739,oldDevice=s.device14;
 try{if(on)await allowPush739();s.pushConsent739=on;s.device14=on;await enqueuePush739(true);if(on&&!readyPush751())throw Error(pushHelp751());save();return on?'Enheten är registrerad. Prova en testnotis.':'Mobilnotiser för bevakningar avstängda.'}
 catch(e){s.pushConsent739=before;s.device14=oldDevice;save();throw e}
 finally{refreshPushGuide751()}
}
function refreshPushGuide751(){
 for(const host of document.querySelectorAll('[data-push-guide751]')){
  const show=pushIntroDone751&&account712.signedIn&&!s.pushGuideDismissed751&&!readyPush751();host.hidden=!show;if(!show)continue;
  if(host.dataset.built==='1')continue;host.dataset.built='1';
  E('b','Vill du få mobilnotiser?',host);const hint=E('small',pushHelp751(),host);hint.role='status';
  const controls=row(host);const activate=btn(controls,'Tillåt mobilnotiser',async()=>{activate.disabled=true;try{hint.textContent=await mobileConsent751(true);nav22('Bevakningar')}catch(e){hint.textContent=e.message;activate.disabled=false}},true);
  btn(controls,'Inte nu',()=>{s.pushGuideDismissed751=true;save();refreshPushGuide751()});
 }
}
function pushGuide751(parent){const host=E('section','',parent);host.className='noticeGuide751';host.dataset.pushGuide751='1';host.hidden=true;refreshPushGuide751()}
async function syncPush739(interactive=false){
 const prefs=prefs739(),fingerprint=JSON.stringify(prefs);
 const needed=prefs.device||prefs.goals.length||prefs.watches.length;
 if(!interactive&&fingerprint===pushLast739&&(!needed||readyPush751()))return;
 if(!supportsPush751()){s.pushEnabled739=false;pushLast739='';return}
 if(!needed||Notification.permission!=='granted'){
  const reg=await navigator.serviceWorker.getRegistration('/'),sub=await reg?.pushManager.getSubscription();
  if(sub){let removed=false,err;try{await api('push739/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON()})});removed=true}catch(e){err=e}const unsubscribed=await sub.unsubscribe().catch(()=>false);if(!removed&&!unsubscribed)throw err}
  pushLast739=needed?'':fingerprint;s.pushEnabled739=false;return;
 }
 const {publicKey}=await api('push739/key');
 const reg=await navigator.serviceWorker.register('/notice14.js',{scope:'/'});if(interactive)await reg.update().catch(()=>{});
 const ready=reg.active?reg:await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Notistjänsten startade inte. Försök igen.')),10000))]);
 let sub=await ready.pushManager.getSubscription();
 if(sub&&(!sub.options?.applicationServerKey||key739(publicKey).join(',')!==new Uint8Array(sub.options.applicationServerKey).join(','))){await sub.unsubscribe();sub=null}
 if(!sub)sub=await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key739(publicKey)});
 await api('push739/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),...prefs})});
 const status=await pushAction747('status');if(!status.registered||prefs.device&&!status.device)throw Error('Registreringen kunde inte bekräftas. Försök igen.');
 pushLast739=fingerprint;s.pushEnabled739=true;
}
function enqueuePush739(interactive=false){const next=pushChain739.catch(()=>{}).then(()=>syncPush739(interactive));pushChain739=next;return next.then(v=>{refreshNotice748?.();refreshPushGuide751();return v}).catch(e=>{pushLast739='';s.pushEnabled739=false;refreshNotice748?.();refreshPushGuide751();throw e})}
async function pushAction747(action){
 const reg=await navigator.serviceWorker.getRegistration('/'),sub=await reg?.pushManager.getSubscription();
 if(!sub)throw Error('Aktivera mobilnotiser eller målnotiser först.');
 return api('push739/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON()})})
}
async function testPush747(feedback,b){
 b.disabled=true;try{if(Notification.permission!=='granted')await allowPush739();await enqueuePush739(true);if(!readyPush751())throw Error(pushHelp751());await pushAction747('test');feedback.textContent='Testnotis köad. Gå till hemskärmen eller lås mobilen nu – utskick om cirka 15 sekunder. Undvik att tvångsstoppa Chrome eller appen.'}
 catch(e){feedback.textContent=e.message}finally{b.disabled=false}
}
function schedulePush739(){if(!s.pushEnabled739&&!goals739().length&&!s.pushConsent739)return;if(!supportsPush751()||Notification.permission!=='granted')return;clearTimeout(pushTimer739);pushTimer739=setTimeout(()=>enqueuePush739().catch(()=>{s.pushEnabled739=false}),350)}
async function allowPush739(){
 if(!supportsPush751()||Notification.permission==='denied')throw Error(pushHelp751());
 const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
 if(permission!=='granted')throw Error(pushHelp751());
}
async function toggleGoal739(g,b,feedback){
 const before=goals739(),expiry={...(s.goalExpires739||{})},on=before.includes(g.matchId);b.disabled=true;
 try{if(!on)await allowPush739();s.goals739=on?before.filter(id=>id!==g.matchId):[...before,g.matchId];s.goalExpires739={...expiry,[g.matchId]:on?0:Date.now()+6*3600000};await enqueuePush739(true);if(!on&&!readyPush751())throw Error(pushHelp751());save();b.setAttribute('aria-pressed',String(!on));b.title=b.ariaLabel=on?'Aktivera målnotiser':'Stäng av målnotiser';feedback.textContent=on?'Målnotiser av':'Målnotiser registrerade · tillåt mobilnotiser'}
 catch(e){s.goals739=before;s.goalExpires739=expiry;feedback.textContent=e.message;save()}
 finally{b.disabled=false}
}
function bell739(parent,g,feedback){const b=E('button','',parent);b.type='button';b.className='goalBell739';b.setAttribute('aria-pressed',String(goals739().includes(g.matchId)));b.title=b.ariaLabel=goals739().includes(g.matchId)?'Stäng av målnotiser':'Aktivera målnotiser';b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';b.onclick=()=>toggleGoal739(g,b,feedback);return b}
function recheckPush751(){if(document.hidden)return;if(!supportsPush751()||Notification.permission!=='granted'){const wasRegistered=s.pushEnabled739;s.pushEnabled739=false;pushLast739='';refreshNotice748?.();refreshPushGuide751();if(wasRegistered&&supportsPush751())enqueuePush739().catch(()=>{});return}if(account712.signedIn&&(goals739().length||s.pushConsent739)){pushLast739='';s.pushEnabled739=false;refreshNotice748?.();enqueuePush739().then(()=>{save();render14?.()}).catch(()=>{})}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)recheckPush751()});window.addEventListener('online',recheckPush751);
if(navigator.permissions?.query)navigator.permissions.query({name:'notifications'}).then(p=>p.addEventListener('change',recheckPush751)).catch(()=>{});
async function disconnectPush739(){s.device14=false;s.pushConsent739=false;s.goals739=[];s.pushEnabled739=false;try{await enqueuePush739(true)}catch{}s.pushEnabled739=false;pushLast739='';save()}
`;
const liveClient=String.raw`
${prematchSeconds746.toString()}
function matchStatus738(g){
 if(g.phase==='playing')return 'LIVE · '+(g.period?'Period '+g.period:(g.clock?'Match':'Pågående'));
 if(g.phase==='stopped')return 'SPELAVBROTT';
 if(g.phase==='break')return 'PERIODPAUS'+(g.period?' · Period '+g.period:'');
 if(g.phase==='final')return 'SLUT';
 return g.hs!=null?'Senast rapporterade resultat':'Matchuppgifter uppdateras';
}
function liveCards738(host,candidates,team){
 // Keep the count separate from the live-result renderer, so one-second ticks
 // never recreate cards, request odds, or generate a new network request.
 const countdown=E('section','',host);countdown.className='preMatch746';countdown.hidden=true;
 const description=E('div','',countdown);E('small','Matchstart om',description);
 const pair=E('b','',description);pair.className='prePair746';
 const clock=E('strong','',countdown);clock.className='preClock746';clock.setAttribute('role','timer');clock.setAttribute('aria-live','off');
 let next746=null,offset746=0;
 const preRoom=btn(countdown,'🔥 Skitbraket · Försnack är öppet',()=>{
  if(next746&&prematchSeconds746(next746.date,Date.now()+offset746)){
   brakWanted79=String(next746.matchId);nav22('Skitbraket')
  }
 });preRoom.className='preRoom746';
 host=E('div','',host);
 function tick746(){
  const left=next746?prematchSeconds746(next746.date,Date.now()+offset746):0;
  countdown.hidden=!left;
  if(!left)return;
  pair.textContent=next746.home.name+' – '+next746.away.name;
  clock.textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
 }
 const now=Date.now();let fetched746=0,last=candidates.filter(g=>Date.parse(g.date)<=now&&now-Date.parse(g.date)<5*3600000&&g.hs==null),busy=false;
 const heading=E('h3','',host);heading.style.margin='4px 0';const deck=E('div','',host);const error=E('small','',host);error.className='creditLine738';
 const cards=new Map();
 function draw(games,failed=false){
  if(!host.isConnected)return;
  heading.hidden=!games.length;heading.textContent=games.every(g=>g.phase==='final')?'Senaste matchresultat':'Pågående matcher';
  const keep=new Set(games.map(g=>g.matchId));
  for(const [id,c] of cards)if(!keep.has(id)){c.wrap.remove();cards.delete(id)}
  for(const source of games){
   let c=cards.get(source.matchId);
   if(!c){
    const g={...source,liveStatus738:matchStatus738(source),liveActive738:source.phase==='playing'},wrap=E('div','',deck);wrap.className='game739';wrap.id='match739-'+g.matchId;
    match9(wrap,g);const score=wrap.querySelector('.match9 > strong'),status=wrap.querySelector('.liveStatus738');
    const time=E('small','',wrap);time.className='creditLine738';time.title='Senast rapporterad tid – inte kontinuerlig matchklocka.';
    const feedback=E('small','',wrap);feedback.role='status';feedback.className='creditLine738';
    const bell=bell739(wrap,g,feedback),power=E('div','',wrap);power.className='power739';
    const events=E('details','',wrap);events.className='events739';events.dataset.match=g.matchId;
    const summary=E('summary','',events),rows=E('div','',events);
    const room=btn(wrap,'Skitbraket',()=>{brakWanted79=String(g.matchId);nav22('Skitbraket')});room.className='liveRoom738';
    const credit=E('small','',wrap);credit.className='creditLine738 liveCredit738';
    const stamp=E('span','',credit);if(g.sourceUrl)link(credit,'Swehockey ↗',g.sourceUrl);
    c={g,wrap,score,status,time,bell,power,events,summary,rows,room,credit,stamp,fingerprint:''};cards.set(g.matchId,c);
   }
   const g=c.g;Object.assign(g,source);g.liveStatus738=matchStatus738(g);g.liveActive738=g.phase==='playing';
   c.score.textContent=g.hs!=null?g.hs+' – '+g.as:'mot';
   if(c.status.dataset.live!==String(g.liveActive738)||c.status.lastChild?.textContent!==g.liveStatus738){c.status.dataset.live=String(g.liveActive738);clear(c.status);E('i','',c.status).className='liveDot738';c.status.append(g.liveStatus738)}
   c.time.hidden=g.phase==='final'||!(g.clock||g.events?.[0]?.clock);
   c.time.textContent=(g.clock?'Senast rapporterad matchtid: ':'Senast registrerade händelse: ')+(g.clock||g.events?.[0]?.clock||'');
   c.bell.hidden=g.phase==='final';c.bell.style.display=g.phase==='final'?'none':'';
   const favored=g.advantage&&g.phase==='playing'?(g.advantage.penalized===g.home.id?g.away:g.home):null;
   c.power.hidden=!favored;c.power.style.display=favored?'':'none';
   c.power.textContent=favored?'Powerplay '+favored.name+' · utvisning till '+g.advantage.until:'';
   c.power.className='power739'+(favored?.name===team?' ours739':'');c.power.title='Senast rapporterat utvisningsintervall, inte en sekundtimer';
   const key=JSON.stringify(g.events||[]);c.events.hidden=!g.events?.length;
   if(key!==c.fingerprint){c.fingerprint=key;clear(c.rows);
    const label=e=>e.kind==='goal'?'Mål '+e.hs+'–'+e.as:e.kind==='penalty'?'Utvisning '+e.minutes+' min':'Spelavbrott';
    if(g.events?.length){const e=g.events[0];c.summary.textContent='Matchhändelser · '+e.clock+' '+label(e);
     for(const e of g.events.slice(0,15)){const row=E('div','',c.rows);row.className='event739';E('small',e.clock,row);E('span',label(e)+' · '+e.team+(e.player?' · '+e.player:''),row)}
    }
   }
   c.room.hidden=!(g.phase==='break'||g.phase==='final'&&Date.now()-Date.parse(g.reportedAt)<600000);c.room.textContent='Skitbraket · '+(g.phase==='break'?'Periodpaus':'Eftersnack');
   c.stamp.textContent=g.reportedAt?'Matchrapport '+date(g.reportedAt)+' · ':'';
  }
  const requested=new URLSearchParams(location.search).get('match');if(requested&&!host.dataset.jumped){const target=document.getElementById('match739-'+requested);if(target){host.dataset.jumped='1';target.scrollIntoView({block:'center'})}}
  error.textContent=failed?'Livekälla tillfälligt otillgänglig · sparade uppgifter är inte live':'';
 }
 draw(last);
 async function update(){
  if(!host.isConnected||busy||document.hidden)return;busy=true;fetched746=Date.now();
  try{
   const sent746=Date.now();
   const data=await api('match-live?team='+encodeURIComponent(team));if(!host.isConnected||s.team!==team)return;
   const received746=Date.now(),server746=Date.parse(data.checkedAt);
   offset746=Number.isFinite(server746)?server746-(sent746+received746)/2:0;
   next746=data.next&&/^\d{7}$/.test(data.next.matchId||'')&&data.next.hs==null&&data.next.as==null&&[data.next.home?.name,data.next.away?.name].includes(team)?data.next:null;
   tick746();
   const source=(data.games||[]).filter(g=>g.phase!=='final'||Date.now()-Date.parse(g.reportedAt)<600000);
   last=source;draw(last);
  }catch{next746=null;tick746();draw(last.map(g=>({...g,phase:'unknown',clock:null,advantage:null})),true)}finally{busy=false}
 }
 update();
 const timer=setInterval(()=>{if(!host.isConnected){clearInterval(timer);clearInterval(seconds746);return}if(Date.now()-fetched746>=(last.some(g=>g.phase!=='final')?10000:15000))update()},1000);
 const seconds746=setInterval(()=>{if(!host.isConnected){clearInterval(timer);clearInterval(seconds746);return}tick746()},1000);
}
`;
export function enhance739(h,dataApproved){
 const rep=(a,b)=>{if(!h.includes(a))throw Error('7.39: saknar markör '+a.slice(0,90));h=h.replace(a,b)};
 rep('</style><header>',css+'</style><header>');
 const i=h.indexOf('function matchStatus738(g){'),j=h.indexOf('function match9(p,g){',i);if(i<0||j<0)throw Error('7.39: liveclient saknas');
 h=h.slice(0,i)+pushClient+liveClient+h.slice(j);
 // Build the live pane immediately, independently of slow season-schedule fetching.
 rep("E('h2','Matchcenter',left);let match=E('div','',left);", "E('h2','Matchcenter',left);"+(dataApproved?"const live739=E('div','',left);live739.className='liveArea738';liveCards738(live739,[],s.team);":"")+"let match=E('div','',left);");
 rep("const live=E('div','',match);live.className='liveArea738';liveCards738(live,games,s.team);","");
 rep("function side(t){let el=E('div','',c);crest(el,t);", "function side(t){let el=E('div','',c);if(g.liveStatus738&&same(t.name,s.team))el.classList.add('ours739');crest(el,t);");
 rep("async function api(path,opts){","async function apiRequest739(path,opts){");
 rep("function save(){try{localStorage.setItem('shl51',JSON.stringify(s))}catch{}}","function save(){try{localStorage.setItem('shl51',JSON.stringify(s))}catch{}schedulePush739()}");
 // Save is called early by the base script; the push variables must be initialized before any save.
 rep("let pushLast739='',pushTimer739=null,pushChain739=Promise.resolve();","");
 rep("let s={team:defaultTeams[0]", "let pushLast739='',pushTimer739=null,pushChain739=Promise.resolve(),reads739=new Map(),refreshNotice748=null,pushIntroDone751=false;let s={team:defaultTeams[0]");
 rep("catch{};let page='Hem',rev=0","catch{};s.pushEnabled739=false;let page='Hem',rev=0");
 rep("homeShortcuts79(main)","homeShortcuts79(main);pushGuide751(main)");
 rep("const finish=()=>{if(!selected)teamChooser737(true)};","const finish=()=>{if(!selected)teamChooser737(true);else{pushIntroDone751=true;refreshPushGuide751()}};");
 rep("dialog.remove();trigger.focus({preventScroll:true})","dialog.remove();trigger.focus({preventScroll:true});pushIntroDone751=true;refreshPushGuide751()");
 rep("finally(()=>{accountBusy712=null});","finally(()=>{accountBusy712=null;refreshPushGuide751();recheckPush751()});");
 rep("if(data.signedIn){account712=data;draw()}","if(data.signedIn){account712=data;draw();recheckPush751()}");
 rep("E('h3','Du är inloggad',area);","E('h3','Du är inloggad',area);pushGuide751(area);");
 rep("if(updates.length&&w.notify){","if(updates.length&&w.notify&&inAppNotices748()){");
 rep("if(s.device14&&window.Notification?.permission==='granted')notify14(title,body,key)","// Mobilnotiser levereras separat av servern; ingen dubblerad lokal push.");
 rep("const n=s.inbox16.filter(a=>a.unread).length,b=$('watchTab')","const n=inAppNotices748()?s.inbox16.filter(a=>a.unread).length:0,b=$('watchTab')");
 rep("function count17(){status17.textContent=s.watches.length?s.watches.filter(w=>w.notify).length+' av '+s.watches.length+' bevakningar på':'Inga bevakningar'}","function count17(){status17.textContent='App: '+(inAppNotices748()?'på':'av')+' · Mobil: '+(s.pushConsent739&&readyPush751()?'på':'av')}");
 rep("for(const w of [...s.watches])if(force||w.notify)await check14(w,force)","const queue=[...s.watches].filter(w=>force||w.notify);for(let i=0;i<queue.length;i+=3)await Promise.allSettled(queue.slice(i,i+3).map(w=>check14(w,force)))");
 const start=h.indexOf("const n=btn(bar,'',async()=>{if(s.device14)"),end=h.indexOf(" render14=()=>{",start);
 if(start<0||end<0)throw Error('7.39: bevakningskontroller saknas');
 h=h.slice(0,start)+String.raw`}
 const controls748=E('div','',prefs);controls748.className='noticeSettings748';
 // Keep both master switches visible and independent. Existing individual
 // filters are retained, and old inbox messages are not erased on mute.
 prefs.open=true;
 const state739=E('small','',prefs);state739.role='status';
 function noticeRow748(label,description,read,run){
  const r=E('div','',controls748);r.className='noticeRow748';const copy=E('div','',r);E('b',label,copy);const hint=E('small',description,copy);
  const control=switch748(r,label,read,run);return {...control,hint}
 }
 const appSwitch748=noticeRow748('Notiser i appen','Nya träffar i inkorgen och notismärke.',inAppNotices748,async on=>{
  s.inAppNotices748=on;save();badge14();updateNotice748();render14?.();
 });
 const mobileSwitch748=noticeRow748('Mobilnotiser','Push även när appen är stängd.',()=>!!s.pushConsent739&&readyPush751(),async on=>{
  state739.textContent='';try{state739.textContent=await mobileConsent751(on)}catch(e){state739.textContent=e.message}finally{updateNotice748();render14?.()}
 });
 const disablePending751=btn(bar,'Stäng av väntande mobilnotiser',async()=>{try{state739.textContent=await mobileConsent751(false)}catch(e){state739.textContent=e.message}updateNotice748()});
 const test=btn(bar,'Testa mobilnotis',()=>testPush747(state739,test));
 const check=btn(bar,'Kontrollera notisstatus',async()=>{try{if(!readyPush751())await enqueuePush739(true);const d=await pushAction747('status');if(!d.registered)throw Error('Enheten är inte registrerad.');state739.textContent=testStatus751(d)}catch(e){s.pushEnabled739=false;pushLast739='';state739.textContent=e.message;updateNotice748()}});
 const supported=supportsPush751();
 function updateNotice748(){
  appSwitch748.paint();mobileSwitch748.paint();
  const count=s.watches.filter(w=>w.notify).length;
  appSwitch748.hint.textContent=inAppNotices748()?'Nya träffar i inkorgen och notismärke.':'Inga nya notiser i inkorgen.';
  mobileSwitch748.hint.textContent=!supported||Notification.permission!=='granted'?pushHelp751():!s.pushConsent739?'Inga mobilnotiser för bevakningar.':!readyPush751()?'Av · väntar på registrering.':!count?'Registrerad · testa gärna även utan bevakning.':'Registrerad i push-tjänsten · '+count+' bevakningar.';
  test.hidden=!supported||!readyPush751()||!s.pushConsent739&&!goals739().length;check.hidden=!supported||!s.pushConsent739&&!goals739().length;disablePending751.hidden=!s.pushConsent739||readyPush751();
  status17.textContent='App: '+(inAppNotices748()?'på':'av')+' · Mobil: '+(s.pushConsent739&&readyPush751()?'på':'av');
 }
 mobileSwitch748.b.disabled=!supported;refreshNotice748=()=>{if(controls748.isConnected)updateNotice748()};updateNotice748();
 text(prefs,'Mobilnotiser kräver verifierat betakonto och tillåtelse på enheten. Första kontrollen sparar ett utgångsläge. Målnotiser styrs separat via matchens klocka.')
 `+h.slice(end);
 rep("let bell=btn(actions,w.notify?'Notiser på':'Notiser av',()=>{w.notify=!w.notify;save();count17();bell.textContent=w.notify?'Notiser på':'Notiser av';bell.classList.toggle('active',w.notify);bell.setAttribute('aria-pressed',String(w.notify))},w.notify);bell.setAttribute('aria-pressed',String(w.notify))",String.raw`const watchSwitchRow=E('div','',actions);watchSwitchRow.className='noticeRow748 noticeWatch748';const copy=E('div','',watchSwitchRow);E('b','Avisera om bevakningen',copy);const state=E('small','',copy);
 const watchControl748=switch748(watchSwitchRow,'Avisera om '+(w.q||w.team||'bevakningen'),()=>!!w.notify,async on=>{const before=w.notify;try{w.notify=on;if(s.pushConsent739)await enqueuePush739(true);save();count17();updateNotice748();paintBell747()}catch(e){w.notify=before;save();paintBell747();state.textContent=e.message}});
 function paintBell747(){state.textContent='I appen: '+(w.notify&&inAppNotices748()?'på':'av')+' · Mobil: '+(!w.notify||!s.pushConsent739?'av':readyPush751()?'på':'väntar');watchControl748.paint()}paintBell747()`);
 rep("account712=await accountRequest712('logout');draw()","await disconnectPush739();account712=await accountRequest712('logout');draw()");
 // Already attributed, approved action photography. Do not fetch a new external asset on every slide.
 rep("keys=['hero','30','hockey','stats']","keys=['hero','30','hockey','goal','fire','forum']");
 const credits=Object.fromEntries(credits713.filter(x=>['hockey','goal','fire','forum'].includes(x.key)).map(x=>[x.key,x]));
 rep("function photoCredit(){clear(info);let a=srcs[keys[idx]];", "const actionCredits739="+JSON.stringify(credits)+";function photoCredit(){clear(info);let a=srcs[keys[idx]],x=actionCredits739[keys[idx]];if(x){link(info,x.title+' · '+x.author,x.page);text(info,' · Skalad/beskuren WebP · ');link(info,x.license,x.licenseUrl);link(info,'Bildfil (samma licens)','/shortcut/713/'+x.key+'.webp');return}");
 return h;
}
