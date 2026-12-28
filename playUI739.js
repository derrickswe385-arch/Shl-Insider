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
.hero.search61 .iceFoot .galleryCredit715{font-size:10px}
`;
const pushClient=String.raw`
let pushLast739='',pushTimer739=null,pushChain739=Promise.resolve();
function api(path,opts){if(opts||path==='games')return apiRequest739(path,opts);if(!reads739.has(path))reads739.set(path,apiRequest739(path).finally(()=>reads739.delete(path)));return reads739.get(path)}
function goals739(){return Array.isArray(s.goals739)?s.goals739.filter(x=>/^\d{7}$/.test(x)&&Number(s.goalExpires739?.[x])>Date.now()):[]}
function prefs739(){return {goals:goals739(),watches:s.pushConsent739?s.watches.filter(w=>w.notify).map(w=>({q:w.q||'',team:w.team||null,days:+w.days})).slice(0,10):[]}}
function key739(v){return Uint8Array.from(atob(v.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))}
async function syncPush739(interactive=false){
 const prefs=prefs739(),fingerprint=JSON.stringify(prefs);
 if(!interactive&&fingerprint===pushLast739&&(!prefs.goals.length&&!prefs.watches.length||s.pushEnabled739))return;
 if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window))throw Error('Bakgrundsnotiser stöds inte på den här enheten.');
 if(!prefs.goals.length&&!prefs.watches.length){
  const reg=await navigator.serviceWorker.getRegistration('/'),sub=await reg?.pushManager.getSubscription();
  if(sub){try{await api('push739/remove',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON()})})}finally{await sub.unsubscribe()}}
  pushLast739=fingerprint;s.pushEnabled739=false;return;
 }
 if(Notification.permission!=='granted')throw Error('Tillåt notiser i mobilens inställningar först.');
 const {publicKey}=await api('push739/key');
 const reg=await navigator.serviceWorker.register('/notice14.js',{scope:'/'});
 const ready=reg.active?reg:await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Notistjänsten startade inte. Försök igen.')),10000))]);
 let sub=await ready.pushManager.getSubscription();
 if(sub&&(!sub.options?.applicationServerKey||key739(publicKey).join(',')!==new Uint8Array(sub.options.applicationServerKey).join(','))){await sub.unsubscribe();sub=null}
 if(!sub)sub=await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key739(publicKey)});
 await api('push739/sync',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON(),...prefs})});
 pushLast739=fingerprint;s.pushEnabled739=true;
}
function enqueuePush739(interactive=false){const next=pushChain739.catch(()=>{}).then(()=>syncPush739(interactive));pushChain739=next;return next.catch(e=>{pushLast739='';s.pushEnabled739=false;throw e})}
async function pushAction747(action){
 const reg=await navigator.serviceWorker.getRegistration('/'),sub=await reg?.pushManager.getSubscription();
 if(!sub)throw Error('Aktivera mobilnotiser eller målnotiser först.');
 return api('push739/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sub:sub.toJSON()})})
}
async function testPush747(feedback,b){
 b.disabled=true;try{await enqueuePush739(true);await pushAction747('test');feedback.textContent='Testnotis köad. Stäng eller minimera appen nu – utskick om cirka 15 sekunder.'}
 catch(e){feedback.textContent=e.message}finally{b.disabled=false}
}
function schedulePush739(){if(!s.pushEnabled739&&!goals739().length&&!s.pushConsent739)return;clearTimeout(pushTimer739);pushTimer739=setTimeout(()=>enqueuePush739().catch(()=>{s.pushEnabled739=false}),350)}
async function allowPush739(){
 if(!('Notification'in window)||!('PushManager'in window))throw Error('Den här enheten stöder inte bakgrundsnotiser.');
 const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
 if(permission!=='granted')throw Error('Notiser är inte tillåtna.');
}
async function toggleGoal739(g,b,feedback){
 const before=goals739(),expiry={...(s.goalExpires739||{})},on=before.includes(g.matchId);b.disabled=true;
 try{if(!on)await allowPush739();s.goals739=on?before.filter(id=>id!==g.matchId):[...before,g.matchId];s.goalExpires739={...expiry,[g.matchId]:on?0:Date.now()+6*3600000};await enqueuePush739(true);save();b.setAttribute('aria-pressed',String(!on));b.title=b.ariaLabel=on?'Aktivera målnotiser':'Stäng av målnotiser';feedback.textContent=on?'Målnotiser av':'Målnotiser registrerade · tillåt mobilnotiser'}
 catch(e){s.goals739=before;s.goalExpires739=expiry;feedback.textContent=e.message;save()}
 finally{b.disabled=false}
}
function bell739(parent,g,feedback){const b=E('button','',parent);b.type='button';b.className='goalBell739';b.setAttribute('aria-pressed',String(goals739().includes(g.matchId)));b.title=b.ariaLabel=goals739().includes(g.matchId)?'Stäng av målnotiser':'Aktivera målnotiser';b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>';b.onclick=()=>toggleGoal739(g,b,feedback);return b}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(goals739().length||s.pushConsent739)){pushLast739='';enqueuePush739().then(()=>{save();render14?.()}).catch(()=>{})}});
async function disconnectPush739(){s.device14=false;s.pushConsent739=false;s.goals739=[];try{await enqueuePush739(true)}catch{}s.pushEnabled739=false;save()}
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
 rep("let s={team:defaultTeams[0]", "let pushLast739='',pushTimer739=null,pushChain739=Promise.resolve(),reads739=new Map();let s={team:defaultTeams[0]");
 rep("if(s.device14&&window.Notification?.permission==='granted')notify14(title,body,key)","if(s.device14&&!(s.pushConsent739&&s.pushEnabled739)&&window.Notification?.permission==='granted')notify14(title,body,key)");
 rep("for(const w of [...s.watches])if(force||w.notify)await check14(w,force)","const queue=[...s.watches].filter(w=>force||w.notify);for(let i=0;i<queue.length;i+=3)await Promise.allSettled(queue.slice(i,i+3).map(w=>check14(w,force)))");
 const start=h.indexOf("const n=btn(bar,'',async()=>{if(s.device14)"),end=h.indexOf(" render14=()=>{",start);
 if(start<0||end<0)throw Error('7.39: bevakningskontroller saknas');
 h=h.slice(0,start)+String.raw`const state739=E('small','',prefs);state739.role='status';
 const n=btn(bar,'',async()=>{n.disabled=true;const before=!!s.pushConsent739,oldDevice=s.device14;try{if(!before){if(!s.watches.some(w=>w.notify))throw Error('Skapa eller aktivera en bevakning först.');await allowPush739()}s.pushConsent739=!before;s.device14=!before;await enqueuePush739(true);save();state739.textContent=s.pushConsent739?'Mobilnotiser registrerade. Testa med appen stängd.':'Mobilnotiser för bevakningar avstängda.'}catch(e){s.pushConsent739=before;s.device14=oldDevice;state739.textContent=e.message;save()}finally{n.disabled=false;label()}});
 const test=btn(bar,'Testa mobilnotis',()=>testPush747(state739,test));
 const check=btn(bar,'Kontrollera notisstatus',async()=>{try{const d=await pushAction747('status');state739.textContent=d.test?'Testnotis: '+({queued:'köad',ok:'godkänd av push-tjänsten',retry:'försöker igen',gone:'enheten avregistrerad'}[d.test.result]||d.test.result)+'. Kontrollera att mobilen visar den.':'Enheten är registrerad.'}catch(e){state739.textContent=e.message}});
 function label(){n.textContent=s.pushConsent739?'Stäng av mobilnotiser':'Aktivera mobilnotiser';n.setAttribute('aria-pressed',String(!!s.pushConsent739));render14?.()}label()
 }
 text(prefs,'Mobilnotiser kräver verifierat betakonto och tillåtelse på enheten. Nya publicerade artiklar kan ge en notis även när appen är stängd. Första kontrollen sparar ett utgångsläge. Din notisprenumeration och val sparas på servern i högst 30 dagar utan förnyelse. Du kan stänga av dem här eller logga ut.')
 `+h.slice(end);
 rep("let bell=btn(actions,w.notify?'Notiser på':'Notiser av',()=>{w.notify=!w.notify;save();count17();bell.textContent=w.notify?'Notiser på':'Notiser av';bell.classList.toggle('active',w.notify);bell.setAttribute('aria-pressed',String(w.notify))},w.notify);bell.setAttribute('aria-pressed',String(w.notify))",String.raw`const state=E('small','',actions);
 const bell=btn(actions,'',async()=>{const before=w.notify;bell.disabled=true;try{w.notify=!before;if(s.pushConsent739)await enqueuePush739(true);save();count17()}catch(e){w.notify=before;save();state.textContent=e.message}finally{bell.disabled=false;paintBell747()}});
 function paintBell747(){bell.textContent=w.notify?'Bevakning på':'Bevakning av';bell.classList.toggle('active',!!w.notify);bell.setAttribute('aria-pressed',String(!!w.notify));if(!w.notify)state.textContent='Notiser av';else if(!s.pushConsent739)state.textContent='Mobilnotiser av';else state.textContent=s.pushEnabled739?'Mobilnotiser registrerade':'Mobilnotiser väntar på anslutning'}paintBell747()`);
 rep("account712=await accountRequest712('logout');draw()","await disconnectPush739();account712=await accountRequest712('logout');draw()");
 // Already attributed, approved action photography. Do not fetch a new external asset on every slide.
 rep("keys=['hero','30','hockey','stats']","keys=['hero','30','hockey','goal','fire','forum']");
 const credits=Object.fromEntries(credits713.filter(x=>['hockey','goal','fire','forum'].includes(x.key)).map(x=>[x.key,x]));
 rep("function photoCredit(){clear(info);let a=srcs[keys[idx]];", "const actionCredits739="+JSON.stringify(credits)+";function photoCredit(){clear(info);let a=srcs[keys[idx]],x=actionCredits739[keys[idx]];if(x){link(info,x.title+' · '+x.author,x.page);text(info,' · Skalad/beskuren WebP · ');link(info,x.license,x.licenseUrl);link(info,'Bildfil (samma licens)','/shortcut/713/'+x.key+'.webp');return}");
 return h;
}
