// 7.12: compact photograph navigation, compact matchcenter, won/lost table, Outsider and account UI.
const css712=String.raw`
header .toolbar710 .theme711 span{text-align:center!important;padding-left:0}
header .toolbar710 .theme711{justify-items:center}
header .toolbar710 .theme711 span{width:100%;text-align:center}
.shortcuts79{grid-template-columns:repeat(6,minmax(0,1fr));gap:7px;margin:10px 0 12px}
.shortcuts79 .photo711{aspect-ratio:1.75;border-radius:8px;min-height:51px}
.shortcuts79 .photo711 .label711{inset:auto 5px 5px;line-height:1.13;font-size:clamp(10px,2.7vw,14px);gap:2px;letter-spacing:-.025em}
.shortcuts79 .photo711 .chevron711{font-size:15px}
.hero.search61{min-height:clamp(188px,25vw,272px);padding:10px 0 48px}
.hero.search61 .askBox{width:min(92%,525px);padding:5px 0 1px}
.hero .askBox h2{font-size:clamp(16px,3.8vw,23px);margin:2px 0 6px}
.hero .askBox form{padding:3px}
.hero .askBox input{font-size:14px;padding:8px 7px 8px 10px}
.hero .askBox form button{font-size:13px;padding:8px 10px;min-width:60px}
.hero .quick{gap:4px;margin-top:8px}
.hero .quick button{padding:5px 8px;font-size:11px;min-height:29px}
.hero .iceFoot{bottom:7px;gap:4px}
.hero .iceFoot b{font-size:11px;line-height:1.2}
.hero .iceFoot a{font-size:9.5px}
.hero .iceFoot button{width:32px;height:32px;font-size:14px;flex:none}
.hero .iceFoot button:last-child{font-size:22px}
.hero.search61:has(.reply:not([hidden])){min-height:240px;padding-bottom:58px}
.center9 .fixture12{padding:8px 5px}
.center9 .fixture12 small{font-size:11px}
.center9 .fixture12 .side13{font-size:13px}
.trip712{border:1px solid var(--line);border-radius:8px;margin:8px 0 11px;background:var(--surface79,#fff);padding:9px 10px}
.trip712 summary{font-size:13px;cursor:pointer;font-weight:700;color:var(--ink)}
.trip712 .trip{margin-bottom:0}
.league th:nth-child(4),.league th:nth-child(5),.league td:nth-child(4),.league td:nth-child(5){white-space:nowrap;font-variant-numeric:tabular-nums}
.league td:nth-child(4){color:#087542;font-weight:750}.league td:nth-child(5){color:#ac3439;font-weight:750}.league td:nth-child(6){font-weight:850}
.league tr.favorite td:nth-child(4),.league tr.favorite td:nth-child(5){color:inherit}
:root[data-theme79=dark] .league td:nth-child(4){color:#95e4b7}
:root[data-theme79=dark] .league td:nth-child(5){color:#ffb1b1}
.outside712 .outsideHero712{position:relative;overflow:hidden;isolation:isolate;min-height:208px;display:flex;flex-direction:column;justify-content:flex-end;color:#fff;padding:19px;border-radius:15px;background:#102840;margin:4px 0 12px}
.outside712 .outsideHero712 img{position:absolute;inset:0;z-index:-2;width:100%;height:100%;object-fit:cover;object-position:center 42%}
.outside712 .outsideHero712:after{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#07162715,#07162742 35%,#061524ef 100%)}
.outside712 .outsideHero712 h2{font-size:clamp(35px,8vw,52px);font-weight:950;letter-spacing:.03em;line-height:1;margin:0;color:white;text-shadow:0 2px 5px #000b}
.outside712 .outsideHero712 p{margin:4px 0 0;font-size:14px;color:#e3edf6}
.outside712 .leagueGrid712{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.outside712 .leagueGroup712{border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--surface79,#fff);min-width:0}
.outside712 .leagueGroup712 h3{margin:0 0 7px;font-size:15px}
.outside712 .leagueGroup712 a{display:flex;align-items:center;justify-content:space-between;font-size:13px;min-height:42px;padding:7px 4px;border-top:1px solid var(--line);text-decoration:none;gap:4px}
.outside712 .player79{align-items:center}.outside712 .player79 small{display:block;color:var(--muted)}
.outside712 .player79 span{font-size:12px}
dialog.profile722{box-sizing:border-box;width:min(92vw,420px);max-width:420px;padding:18px}
.profile722 .profileHeader722{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px}
.profile722 .profileHeader722 h2{margin:0;font-size:21px}
.profile722 label{display:block;font-weight:700;margin:14px 0 4px}
.profile722 input{width:100%;min-height:44px;font-size:16px;box-sizing:border-box}
.profile722 .profileActions722{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.profile722 .profileStatus722{min-height:20px;margin-top:10px}
.account712 .acctHero712{position:relative;isolation:isolate;overflow:hidden;background:#182f42;color:#fff;border-radius:13px;padding:22px 16px;min-height:135px}
.account712 .acctHero712 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 54%;z-index:-2}
.account712 .acctHero712:before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#091c2cde,#091c2c30);z-index:-1}
.account712 .acctHero712 h2{color:#fff;font-size:28px;margin:0 0 8px}
.account712 .acctHero712 p{margin:0;max-width:290px;color:#e4edf7;font-size:14px}
.account712 form{display:grid;gap:8px}
.account712 label{display:block;padding:0;font-size:13px;font-weight:750}
.account712 input{display:block;width:100%;margin-top:5px;min-height:44px;font-size:16px}
.account712 .acctBtns712{display:flex;flex-wrap:wrap;gap:7px;margin:8px 0}
.account712 .acctStatus712{display:block;min-height:16px}
.account712 .acctTabs712{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}
.account712 .accountDelete712{color:#ab302f;border-color:#bc6868}
:root[data-theme79=dark] .account712 .accountDelete712{color:#ffb1b1}
@media(max-width:650px){.shortcuts79{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}.shortcuts79 .photo711{aspect-ratio:1.52;border-radius:7px;min-height:50px}.shortcuts79 .photo711 .label711{font-size:clamp(9.8px,2.75vw,12px);inset:auto 4px 4px}.shortcuts79 .photo711 .chevron711{display:none}.hero.search61{min-height:188px}.league td,.league th{padding:9px 4px}.league td:nth-child(2){min-width:69px}.outside712 .outsideHero712{min-height:190px}}
@media(max-width:350px){.shortcuts79 .photo711 .label711{font-size:9.4px}.hero .askBox input{font-size:13px}.league td,.league th{padding-inline:3px}}
`;
const shortcuts712=String.raw`function homeShortcuts79(p){
 const grid=E('section','',p);grid.className='shortcuts79';grid.ariaLabel='Snabbval';
 for(const [icon,name,action] of [
 ['hockey','Ikväll',()=>nav22('Ikväll')],['news','Nyheter',()=>nav22('Nyheter')],['shirt','Laget',()=>nav22('Laget')],['stats','Statistik',()=>nav22('Statistik')],
 ['media','Media',()=>nav22('Media')],['forum','Forum',()=>nav22('Forum')],['bell','Bevakningar',()=>nav22('Bevakningar')],['ticket','Biljett & shop',()=>nav22('Biljetter')],
 ['fire','Skitbraket',()=>nav22('Skitbraket')],['globe','Outsider',()=>nav22('Outsider')],['goal','Hockeyspel',()=>scroll79('shoot79')]
 ]){
  const b=btn(grid,'',action);b.className='photo711';b.ariaLabel=name;
  const pic=E('img','',b);pic.src='/shortcut/'+(['hockey','ticket','fire','globe'].includes(icon)?'711':'712')+'/'+icon+'.webp';pic.alt='';pic.className='image711';pic.decoding='async';
  const label=E('span','',b);label.className='label711';E('span',name,label);const chevron=E('span','›',label);chevron.className='chevron711';chevron.ariaHidden='true';
 }
}
`;
const outsider712=String.raw`function outsider79(){
 const host=E('section','',main);host.className='outside79 outside712';
 const hero=E('section','',host);hero.className='outsideHero712';
 const image=E('img','',hero);image.src='/shortcut/712/outsider.webp';image.alt='';
 E('h2','OUTSIDER',hero);text(hero,'Svenska hockeyspelare ute i världen.');
 wire21(host);
 const c=card(host);E('h3','Tre Kronor · utlandsproffs',c);E('small','Urval ur uttagningen till SWISS Hockey Games 10–13 december 2026. Inte en fullständig eller aktuell spelarlista.',c);
 for(const [name,club] of [['Olle Lycksell','HC Lugano'],['Adam Boqvist','Genève-Servette HC'],['Erik Brännström','Lausanne HC']]){
  const item=E('div','',c);item.className='player79';const desc=E('div','',item);E('b',name,desc);E('small',club,desc);E('span','Schweiz · NL',item)
 }
 link(c,'Se hela truppen hos förbundet ↗','https://www.swehockey.se/landslag/vaara-landslag/tre-kronor-herr/saesongen-20262027/swiss-hockey-games-december/').className='action79';
 const leagues=card(host);E('h3','Följ resultaten i världen',leagues);const grid=E('div','',leagues);grid.className='leagueGrid712';
 for(const [region,rows] of [['Nordamerika',[['NHL · nyheter','https://www.nhl.com/sv/'],['NHL · statistik','https://www.nhl.com/stats/'],['AHL','https://theahl.com/']]],['Europa',[['Schweiz · NL','https://www.nationalleague.ch/'],['Finland · Liiga','https://liiga.fi/'],['Tjeckien · Extraliga','https://www.hokej.cz/']]]]){
  const group=E('div','',grid);group.className='leagueGroup712';E('h3',region,group);
  for(const [name,url] of rows){const a=link(group,name,url);E('span','↗',a)}
 }
 E('small','Länkar till ligornas egna sidor. En löpande individuell svensk poängliga kräver en licensierad datakälla.',leagues)
}
`;
const accountClient712=String.raw`
let account712={available:false,signedIn:false},accountBusy712=null,lastAccount712=0,accountError712='',accountRevision712=0;
// A stale session response can set HttpOnly cookies even when its UI state is ignored.
// Serialize account requests, also across tabs when the browser supports Web Locks.
let accountQueue712=Promise.resolve();
function accountRequest712(action,fields={}){
 if(action!=='session')accountRevision712++;
 const send=async()=>{
  let res,data;
  try{res=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields}),signal:AbortSignal.timeout(20000)});data=await res.json()}
  catch{throw Error('Inloggningstjänsten svarar inte just nu. Försök igen.')}
  if(!res.ok)throw Error(data.error||'Kontot kunde inte uppdateras.');
  if(typeof data.available!=='boolean'||typeof data.signedIn!=='boolean')throw Error('Inloggningstjänsten gav ett oväntat svar. Försök igen.');
  if(action!=='session'){accountRevision712++;lastAccount712=Date.now();accountError712=''}
  return data
 };
 const task=accountQueue712.then(()=>typeof navigator!=='undefined'&&typeof navigator.locks?.request==='function'?navigator.locks.request('hockeysurr-account-session',send):send());
 accountQueue712=task.then(()=>{},()=>{});
 return task;
}
async function syncAccount712(){
 if(accountBusy712)return accountBusy712;
 const revision=accountRevision712;
 accountBusy712=accountRequest712('session').then(d=>{if(revision===accountRevision712){account712=d;lastAccount712=Date.now();accountError712=''}return account712}).catch(e=>{if(revision===accountRevision712)accountError712=e.message;return account712}).finally(()=>{accountBusy712=null});
 return accountBusy712;
}
function openForumProfile722(){
 const existing=document.querySelector('dialog.profile722');if(existing?.open)return;
 const d=E('dialog','',document.body);d.className='comments16 forum9 write18 profile722';
 d.setAttribute('aria-labelledby','profileTitle722');d.onclose=()=>d.remove();
 const header=row(d);header.className='profileHeader722';const title=E('h2','Min forumprofil',header);title.id='profileTitle722';btn(header,'Stäng ×',()=>d.close());
 const content=E('div','',d);
 const owner=account712.email;
 async function check722(fields={}){
  const session=await syncAccount712();
  if(accountError712)throw Error(accountError712);
  if(!session.signedIn||session.email!==owner)throw Error('Din session har ändrats. Stäng och logga in igen.');
  const result=await accountRequest712('forumProfile',{expectedEmail:owner,...fields});
  if(!result.signedIn||result.email!==owner||typeof result.nick!=='string')throw Error('Din session har ändrats. Stäng och logga in igen.');
  return result.nick
 }
 function render722(nick){
  clear(content);E('strong',nick?'Forumprofil · '+nick:'Skapa din forumprofil',content);
  text(content,'Ditt forumsnamn visas för andra supportrar. Profilen är kopplad till ditt verifierade konto och fungerar på andra enheter.');
  const form=E('form','',content),label=E('label','Visningsnamn i forumet',form);
  const name=E('input','',label);name.value=nick;name.placeholder='Välj smeknamn';name.required=true;name.minLength=2;name.maxLength=20;name.autocomplete='nickname';
  E('small','2–20 tecken. Använd inte din e-postadress.',form);
  const actions=E('div','',form);actions.className='profileActions722';
  const save=E('button',nick?'Spara profil':'Skapa profil',actions);save.type='submit';save.className='active';
  const status=E('p','',form);status.className='profileStatus722';status.role='status';
  form.onsubmit=async ev=>{
   ev.preventDefault();if(!form.reportValidity()||save.disabled)return;
   const payload=rulesPayload717({action:'register25',nick:name.value});if(!payload){status.textContent='Godkänn forumreglerna innan du sparar profil.';return}
   save.disabled=true;name.disabled=true;status.textContent='Sparar…';
   try{const saved=await check722({nick:payload.nick,rulesVersion:payload.rulesVersion});if(!d.isConnected)return;if(saved){try{localStorage.fanName=saved}catch{}render722(saved);content.querySelector('.profileStatus722').textContent='Forumprofilen är sparad.'}}
   catch(e){status.textContent=e.message||'Kunde inte spara. Försök igen.'}
   finally{save.disabled=false;name.disabled=false}
  };
 }
 async function load722(){
  clear(content);const loading=E('p','Hämtar din forumprofil…',content);loading.role='status';
  try{const nick=await check722();if(d.isConnected)render722(nick)}
  catch(e){if(!d.isConnected)return;loading.textContent=e.message||'Kunde inte hämta forumprofilen.';btn(content,'Försök igen',load722,true)}
 }
 d.showModal();load722()
}
function accountPage712(){
 const host=E('section','',main);host.className='account712';
 const hero=E('section','',host);hero.className='acctHero712';const img=E('img','',hero);img.src='/shortcut/712/member.webp';img.alt='';
 E('h2','Mitt konto',hero);text(hero,'Ditt medlemskap i Insider.');
 const area=card(host);
 function draw(){
  clear(area);
  if(accountError712){E('h3','Kontot är tillfälligt otillgängligt',area);const status=E('p',accountError712,area);status.role='alert';btn(area,'Försök igen',load,true);btn(area,'Öppna forumet',()=>nav22('Forum'));return}
  if(!account712.available){E('h3','Medlemskap',area);text(area,'Medlemskap är inte öppet just nu. Du kan fortsätta som gäst och välja en lokal forumprofil.');btn(area,'Försök igen',load);btn(area,'Öppna forumet',()=>nav22('Forum'),true);return}
  if(account712.signedIn){
   if(account712.pilot)E('small','Medlemskap är i ett slutet testläge.',area);E('h3','Du är inloggad',area);E('p',account712.email,area);E('small','Kontot är verifierat. Din forumprofil, inlägg, grupper och annonser hör till samma konto på alla enheter. Äldre gästinlägg flyttas inte automatiskt.',area);
   const actions=E('div','',area);actions.className='acctBtns712';
   btn(actions,'Min forumprofil',openForumProfile722,true);
   if(account712.moderator){const admin=E('a','Moderering',actions);admin.href='/moderator';admin.target='_self';admin.className='rules717'}
   btn(actions,'Byt lösenord',async()=>{if(!confirm('Skicka ett mejl för lösenordsbyte till din verifierade e-postadress?'))return;try{const result=await accountRequest712('reset',{email:account712.email});status.textContent=result.message||'Kontrollera din e-post.'}catch(e){status.textContent=e.message}});
   btn(actions,'Logga ut',async()=>{try{account712=await accountRequest712('logout');draw()}catch(e){status.textContent=e.message}});
   const status=E('p','',area);status.role='status';status.className='acctStatus712';
   const del=E('details','',area);E('summary','Radera mitt konto',del);text(del,'Ditt konto, din forumprofil, ditt spelrekord och dina egna inlägg och annonser raderas. Trådar du startat och svaren i dem kan också tas bort. Åtgärden går inte att ångra.');
   const pw=E('input','',del);pw.type='password';pw.autocomplete='current-password';pw.placeholder='Bekräfta ditt lösenord';pw.ariaLabel='Bekräfta ditt lösenord';
   const b=btn(del,'Radera konto permanent',async()=>{if(!pw.value||!confirm('Vill du verkligen radera ditt konto och forumdata permanent?'))return;b.disabled=true;const password=pw.value;pw.value='';try{account712=await accountRequest712('delete',{password,expectedEmail:account712.email});draw()}catch(e){status.textContent=e.message}finally{b.disabled=false}});b.className='accountDelete712';return
  }
  let mode='login',emailDraft='',submitting=false;
  function form(){
   clear(area);if(account712.pilot){E('h3','Medlemskap · testläge',area);text(area,'Registrering är ännu inte öppen för allmänheten. Endast en godkänd testadress kan skapa konto. Du kan fortsätta som gäst.')}const tabs=E('div','',area);tabs.className='acctTabs712';
   for(const [v,label] of [['login','Logga in'],['signup','Skapa konto']])btn(tabs,label,()=>{if(!submitting){mode=v;form()}},mode===v);
   if(mode==='reset')E('h3','Återställ lösenord',area);
   if(mode==='resend')E('h3','Skicka verifieringsmejl igen',area);
   const f=E('form','',area),emailLabel=E('label','E-postadress',f),email=E('input','',emailLabel);email.type='email';email.autocomplete='email';email.required=true;email.maxLength=254;email.value=emailDraft;email.oninput=()=>{emailDraft=email.value};
   const passwordLabel=E('label','Lösenord',f),password=E('input','',passwordLabel);password.type='password';password.required=mode!=='reset';password.autocomplete=mode==='signup'?'new-password':'current-password';password.minLength=mode==='signup'?8:1;password.maxLength=128;passwordLabel.hidden=mode==='reset';
   if(mode==='signup')E('small','Minst åtta tecken. Bekräfta e-postadressen via mejlet innan du loggar in. Ditt lösenord hanteras av Firebase Authentication, inte av forumet.',f);
   const submit=E('button',mode==='signup'?'Skapa konto':mode==='reset'?'Skicka återställningsmejl':mode==='resend'?'Skicka verifieringsmejl':'Logga in',f);submit.type='submit';submit.className='active';
   const status=E('p','',f);status.role='status';status.className='acctStatus712';
   f.onsubmit=async ev=>{ev.preventDefault();if(submitting||!f.reportValidity())return;submitting=true;emailDraft=email.value.trim();const fields={email:emailDraft,...(mode==='reset'?{}:{password:password.value})};password.value='';
    const controls=[...area.querySelectorAll('button,input')];for(const el of controls)el.disabled=true;status.textContent='Vänta…';
    try{const data=await accountRequest712(mode,fields);if(!host.isConnected)return;if(data.signedIn){account712=data;draw()}else if(data.verificationPending){mode='login';form();area.querySelector('.acctStatus712').textContent=data.message}else status.textContent=data.message||'Kontrollera din e-post.'}
    catch(e){status.textContent=e.message}finally{submitting=false;for(const el of controls)el.disabled=false}
   };
   const actions=E('div','',area);actions.className='acctBtns712';btn(actions,'Glömt lösenord?',()=>{if(!submitting){mode='reset';form()}});btn(actions,'Skicka verifieringsmejl igen',()=>{if(!submitting){mode='resend';form()}});
   E('small','Du behöver inte skapa ett konto för att läsa nyheter eller matcher. Du kan också fortsätta som gäst.',area)
  }
  form()
 }
 function load(){clear(area);const status=E('p','Kontrollerar medlemskap…',area);status.role='status';syncAccount712().then(()=>{if(host.isConnected)draw()})}
 load()
}
`;
export function enhance712(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.12: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css712+'</style>');
 replace('Version 7.11','Version 7.12');
 let st=html.indexOf('function homeShortcuts79('),end=html.indexOf('function tonight710(',st);if(st<0||end<0)throw Error('Snabbval 7.12 saknas');html=html.slice(0,st)+shortcuts712+html.slice(end);
 st=html.indexOf('function outsider79(');end=html.indexOf('function brak79(',st);if(st<0||end<0)throw Error('Outsider 7.12 saknas');html=html.slice(0,st)+outsider712+html.slice(end);
 replace("['Plats','Lag','Matcher','Poäng','Gjorda mål','Insläppta','Målskillnad']","['Plats','Lag','M','V','F','Poäng','Gjorda mål','Insläppta','Målskillnad']");
 replace("if(i===4||i===5)x.className='extra'","if(i===6||i===7)x.className='extra'");
 replace("[i+1,x.name,x.gp,x.p,x.gf,x.ga,x.gf==null||x.ga==null?null:x.gf-x.ga]","[i+1,x.name,x.gp,x.wins,x.losses,x.p,x.gf,x.ga,x.gf==null||x.ga==null?null:x.gf-x.ga]");
 replace("if(j===4||j===5)td.className='extra'","if(j===6||j===7)td.className='extra'");
 replace("Målskillnad = gjorda minus insläppta mål.","M = matcher · V = vinster · F = förluster (inkl. förlängning och straffar). Målskillnad = gjorda minus insläppta mål.");
 replace("let mode12='future',limit12=5","let mode12='future',limit12=3");
 replace("mode12=mode;limit12=5;draw()","mode12=mode;limit12=3;draw()");
 replace("if(future.length){E('small','NÄSTA MATCH',match);match9(match,future[0]);nextGame(future[0],match)}","if(future.length){E('small','NÄSTA MATCH',match);match9(match,future[0]);const trip=E('details','',match);trip.className='trip712';E('summary','Biljetter, arena, väder och resa',trip);trip.ontoggle=()=>{if(trip.open&&trip.children.length===1)nextGame(future[0],trip)}}");
 replace("const ahead=mode12==='future',items=ahead?future:past","const ahead=mode12==='future',items=ahead?future.slice(1):past");
 replace("Inga kommande matcher i spelschemat.","Inga fler kommande matcher i spelschemat.");
 replace("limit12+=8;draw()","limit12+=5;draw()");
 replace("if(limit12>5)btn(actions,'Visa färre',()=>{limit12=5;draw();","if(limit12>3)btn(actions,'Visa färre',()=>{limit12=3;draw();");
 replace("if(location.hash==='#forum-biljetter')return 'Forum';","if(location.hash==='#forum-biljetter')return 'Forum';if(location.hash==='#konto')return 'Konto';");
 replace("Ikväll:tonight710}[p])()","Ikväll:tonight710,Konto:accountPage712}[p])()");
 replace("const memberBtn=btn(tools,'Bli medlem',profileDialog25)","const accountBtn712=btn(tools,account712.signedIn?'Mitt konto':'Logga in / Skapa konto',()=>nav22('Konto'));const memberBtn=btn(tools,account712.signedIn?'Välj forumsnamn':'Gästprofil',profileDialog25)");
 replace("memberBtn.hidden=!!deep","memberBtn.hidden=accountBtn712.hidden=!!deep");
 replace("memberBtn.textContent=memberName?'Profil · '+memberName:'Bli medlem'","memberBtn.textContent=memberName?'Profil · '+memberName:account712.signedIn?'Välj forumsnamn':'Gästprofil'");
 replace("memberBtn.hidden=!!deep||inner","memberBtn.hidden=accountBtn712.hidden=!!deep||inner");
 replace("memberName?'Min profil':'Bli medlem'","memberName?'Min profil':account712.signedIn?'Välj forumsnamn':'Gästprofil'");
 replace("Du kan skriva som gäst. Som medlem får du ett eget smeknamn och en medlemsmarkering på nya inlägg.","'+(account712.signedIn?'Välj ett forumsnamn för ditt verifierade konto.':'Du kan välja ett lokalt forumsnamn utan att skapa konto. Gästprofilen fungerar bara på den här enheten.')+'");
 replace("Profilen gäller i 180 dagar i den här webbläsaren. Rensar du kakor förlorar du åtkomsten. Spara igen för att förnya. Tidigare inlägg ligger kvar om du avslutar.","'+(account712.signedIn?'Forumprofilen är kopplad till ditt verifierade konto och fungerar på andra enheter.':'Gästprofilen gäller i 180 dagar i den här webbläsaren. Rensar du kakor förlorar du åtkomsten. Spara igen för att förnya.')+' Tidigare inlägg ligger kvar om du avslutar profilen.");
 // Replace the startup call with one account session check before navigating to the forum.
 replace("theme79();\n\nmatchBand();show(route22());","theme79();\n"+accountClient712+"\nmatchBand();if(route22()==='Forum'){syncAccount712().finally(()=>{if(route22()==='Forum')show('Forum')})}else{show(route22());syncAccount712()}\nsetInterval(()=>{if(!document.hidden&&account712.signedIn)syncAccount712()},35*60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastAccount712>35*60000)syncAccount712()});");
 return html;
}
