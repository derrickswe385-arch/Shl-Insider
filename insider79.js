// Additive 7.9 UI. Existing 7.8 pages and API calls are kept intact.
const css = String.raw`
header{position:relative;align-items:flex-start;padding-top:12px;padding-bottom:12px}
header img{margin-top:4px;width:55px;height:55px}
header h1{display:inline-flex;align-items:center;gap:6px;max-width:100%;font-size:clamp(20px,4.7vw,29px);font-weight:950;letter-spacing:-.7px;line-height:1.15;text-shadow:0 2px 3px #0008;-webkit-text-stroke:.35px #ffffff90}
header h1 span{display:inline-flex;align-items:center;gap:1px}
header h1 .inside79{display:inline-grid;place-items:center;box-sizing:border-box;width:1em;height:1em;border:1.6px solid currentColor;border-radius:50%;font-size:.76em;line-height:1;letter-spacing:0;margin-right:2px;color:var(--trim)!important;-webkit-text-stroke:0}
header .pick9{margin-top:4px}
#theme79{width:auto;max-width:90px;background:#ffffff16;color:white;border:1px solid #ffffff80;font-size:12px;min-height:36px;padding:4px 7px;float:right;margin:0 0 0 5px}
#share61{font-size:12px}
nav button{background:#dce6ef;border:1px solid #becbd9}
nav button.active{border-color:transparent}
.tabs12 button:not(.active),.squadTabs button:not(.active),.units62 button[aria-pressed=false]{border:1px solid #aebed0;background:#e6edf5;color:#172a43}
.shortcuts79{margin:10px 0 12px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.shortcuts79 button{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;min-width:0;padding:8px 3px;font-size:12px;line-height:1.15;min-height:57px;background:#fff;border:1px solid #b9c9d8;box-shadow:0 1px 3px #18283a12}
.shortcuts79 button:hover,.shortcuts79 button:focus-visible{border-color:var(--club);box-shadow:inset 0 -3px var(--trim)}
.shortcuts79 .symbol79{font-size:19px;line-height:1.15}
.today79{scroll-margin:12px;background:var(--surface79,#fff);padding:11px 12px;border:1px solid var(--line);border-radius:11px;margin:10px 0}
.today79 h2{margin:0;font-size:18px}
.today79 .row{justify-content:space-between}
.today79 .games79{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:8px}
.today79 .games79 button{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:3px;padding:6px 5px;max-width:none;min-width:0;background:var(--surface79,#fff);font-size:11px}
.today79 .games79 button>span{display:flex;align-items:center;justify-content:center;gap:4px}
.today79 .games79 img{width:20px;height:20px;object-fit:contain}
.today79 .games79 small{grid-column:1/-1;color:var(--muted)}
.action79{display:inline-flex;border:1px solid var(--line);border-radius:8px;align-items:center;justify-content:center;text-decoration:none;padding:10px 12px;background:var(--surface79,#fff);min-height:43px}
.action79.primary79{color:white;background:#163553;border-color:#163553}
.shop79 .row,.extra79 .row{margin:8px 0}
.shop79 h3,.extra79 h3{margin:8px 0}
.shop79 .shopGrid79{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.shop79 .shopGrid79 .card{margin:0}
.shop79 select{max-width:100%;width:100%}
.extra79{border-top:1px solid var(--line);padding-top:12px;margin-top:12px}
.extra79 .row span{flex:1}
.brak79{border-top:3px solid #c15227}
.brak79 h3{display:inline}
.brak79 textarea{font:inherit;width:100%;min-height:64px;resize:vertical;border:1px solid var(--line);border-radius:8px;padding:9px;color:inherit;background:var(--surface79,#fff)}
.brak79 input{max-width:100%;width:100%;margin:8px 0}
.brak79 .post79{border-top:1px solid var(--line);padding:9px 0}
.brak79 .post79 p{margin:4px 0;white-space:pre-wrap}
.brak79 .post79 button{font-size:11px;padding:4px 8px;min-height:30px}
.brak79 .clock79{font-size:24px;font-weight:850;font-variant-numeric:tabular-nums}
.outside79 .player79{padding:9px 0;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.outside79 .player79:last-child{border:0}
.outside79 .outsideLinks79{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
@media(max-width:600px){
 header{gap:9px}header img{width:46px;height:46px}header h1{font-size:clamp(17px,4.6vw,23px)}
 #theme79{padding:3px 6px;font-size:11px}
 .shortcuts79{grid-template-columns:repeat(4,minmax(0,1fr));gap:5px}
 .shortcuts79 button{font-size:11px;min-height:53px;padding:5px 2px}
 .today79 .games79{grid-template-columns:1fr 1fr}
 .today79 .games79 button{font-size:10px}
 .shop79 .shopGrid79{grid-template-columns:1fr}
}
/* Dark mode is opt-in/auto and leaves ice, club badges and artwork intact. */
:root[data-theme79=dark]{color-scheme:dark;--ink:#e4edf7;--muted:#aabed2;--line:#34465a;--blue:#8dc8ff;--navy:#132943;--surface79:#192737}
:root[data-theme79=dark] body{background:#101a26;color:var(--ink)}
:root[data-theme79=dark] header{background:linear-gradient(112deg,#07101c 0%,color-mix(in srgb,var(--club) 58%,#0a1422) 100%)}
:root[data-theme79=dark] nav,:root[data-theme79=dark] .band{background:#131f2d;border-color:#34465a}
:root[data-theme79=dark] button:not(.active),:root[data-theme79=dark] input,:root[data-theme79=dark] select,:root[data-theme79=dark] textarea{background:#223448;color:#edf4fc;border-color:#42566e}
:root[data-theme79=dark] button.active,:root[data-theme79=dark] .primary{color:white;background:#254b6a;border-color:#77a7c7}
:root[data-theme79=dark] nav button:not(.active){background:#233449;color:#edf4fc;border-color:#40546c}
:root[data-theme79=dark] nav button.active{background:#36536e;color:white}
:root[data-theme79=dark] .card,:root[data-theme79=dark] .card .card,:root[data-theme79=dark] dialog,:root[data-theme79=dark] .fixture12,:root[data-theme79=dark] .fixtures12,:root[data-theme79=dark] .wire21,:root[data-theme79=dark] .mast,:root[data-theme79=dark] .odds9,:root[data-theme79=dark] .today79,:root[data-theme79=dark] .marketBox,:root[data-theme79=dark] .market,:root[data-theme79=dark] .paper,:root[data-theme79=dark] .article,:root[data-theme79=dark] .trip,:root[data-theme79=dark] .playerHero{background:#192737;color:var(--ink);border-color:var(--line)}
:root[data-theme79=dark] .card .card,:root[data-theme79=dark] tbody tr:nth-child(even),:root[data-theme79=dark] .fixture12:nth-child(even){background:#223448}
:root[data-theme79=dark] th{background:#263a4d;color:#d4e4f4}
:root[data-theme79=dark] tbody tr.favorite,:root[data-theme79=dark] .fixture.mine{background:#284352;color:#f5fbff}
:root[data-theme79=dark] a,:root[data-theme79=dark] .tag,:root[data-theme79=dark] .wire21 a,:root[data-theme79=dark] .mast h2{color:#9ed2ff}
:root[data-theme79=dark] small,:root[data-theme79=dark] .muted,:root[data-theme79=dark] .fixture12 small{color:#aabed2}
:root[data-theme79=dark] .ice62{color:#152a42;color-scheme:light}
:root[data-theme79=dark] .ice62 small{color:#334e68}
:root[data-theme79=dark] header img,:root[data-theme79=dark] .medallion{background:white}
:root[data-theme79=dark] .brak79{border-top-color:#e98c58}
:root[data-theme79=dark] .action79.primary79{color:white;background:#254b6a}
:root[data-theme79=dark] :is(.numbers div,.leader,.meter11,.bench11 .skater62,.card.trip .weather,.threads14,.week16,.inbox16,.inbox16 .prefs15,.comments16,.comments16>.row,.posts18,.board25 section,.board25 section>button,.board25 .clubs19 button,.posts18 article .by18,.posts18.threads21 button,.threads21 em,.pile16 .hit16,.hero .reply,.hero .reply .bubble10,.center9 .trip,.center9 .match9,.match9,.medalInfo,.find10,.watchTop15){background:#192737;color:var(--ink);border-color:var(--line)}
:root[data-theme79=dark] :is(.board25 section>button:nth-child(odd),.posts18.threads21 button:nth-child(odd),.pile16 .hit16.unread16,.hit16.unread16,.threads14 button:hover,.posts18.threads21 button:hover,.board25 section>button:hover){background:#263b50;color:var(--ink)}
:root[data-theme79=dark] :is(.board25 section small,.board25 section span,.posts18 article .by18 strong,.posts18 .reference18,.posts18 .safety15,.league td:first-child,.fixture12 small){color:#b4cde4;border-color:#34465a}
:root[data-theme79=dark] :is(.marketBox button.price,.price){background:#dbb95f;color:#14243a}
:root[data-theme79=dark] :is(.marketBox button.price.down,.price.down){background:#e8a39c;color:#14243a}
:root[data-theme79=dark] .marketBox button.price.up{background:#a4d7b1;color:#14243a}
:root[data-theme79=dark] .marketBox button.price small{color:#24364a}
:root[data-theme79=dark] .hero .reply :is(h3,p,b,strong){color:inherit}
:root[data-theme79=dark] .hero .reply .bubble10{background:#283b4f}
:root[data-theme79=dark] .hero .askBox input{background:#e5edf5;color:#142942}
:root[data-theme79=dark] .hero .askBox input::placeholder{color:#566a7f}
:root[data-theme79=dark] .ice62 :is(button,.skater62){color:#152a42;background:#def1fa}
:root[data-theme79=dark] .ice62 .shirt62{color:#fff}

`;

const client = String.raw`
let todayDraw79=null;
const shops79={FBK:'https://shop.farjestadbk.se/',BIF:'https://www.intersport.se/supporterklubbar/brynas-if','FRÖ':'https://www.frolundahockey.com/butik',LHF:'https://shop.luleahockey.se/',SKE:'https://www.intersport.se/supporterklubbar/skelleftea-aik',RBK:'https://1932store.roglebk.se/','VÄX':'https://teamstore.vaxjolakers.se/','ÖHK':'https://shop.orebrohockey.se/',TIK:'https://clubshopen.timraik.se/',MIF:'https://redhawksshop.com/',LHC:'https://live.day/1976storelhc',HV71:'https://www.intersport.se/supporterklubbar/hv71',DIF:'https://www.difhockey.se/souvenirer/dif-butiken-globen-shopping',IFB:'https://bjorklovenshopen.se/'};
function theme79(){
 const media=matchMedia('(prefers-color-scheme: dark)'),select=document.getElementById('theme79');
 let pref='auto';try{pref=localStorage.getItem('theme79')||'auto'}catch{}
 select.value=['auto','dark','light'].includes(pref)?pref:'auto';
 function apply(){let dark=select.value==='dark'||select.value==='auto'&&media.matches;document.documentElement.dataset.theme79=dark?'dark':'light';document.querySelector('meta[name=theme-color]').content=dark?'#101a26':'#132943'}
 select.onchange=()=>{try{localStorage.setItem('theme79',select.value)}catch{}apply()};media.addEventListener('change',apply);apply();
}
function stockDate79(d){return new Date(d).toLocaleDateString('sv-SE',{timeZone:'Europe/Stockholm'})}
function scroll79(id){const el=document.getElementById(id);if(el)el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
function homeShortcuts79(p){
 const grid=E('section','',p);grid.className='shortcuts79';grid.ariaLabel='Appens funktioner';
 for(const [icon,name,action] of [
 ['🏒','Ikväll',()=>scroll79('today79')],['📰','Nyheter',()=>nav22('Nyheter')],['👕','Laget',()=>nav22('Laget')],['📊','Statistik',()=>nav22('Statistik')],['🎧','Media',()=>nav22('Media')],['💬','Forum',()=>nav22('Forum')],['🔔','Bevakningar',()=>nav22('Bevakningar')],['🎟','Biljett & shop',()=>nav22('Biljetter')],['🔥','Skitbraket',()=>nav22('Skitbraket')],['🌍','Outsider',()=>nav22('Outsider')],['🥅','Hockeyspel',()=>scroll79('shoot79')]
 ]){let b=btn(grid,'',action);E('span',icon,b).className='symbol79';E('span',name,b)}
 const today=E('section','',p);today.className='today79';today.id='today79';
 const head=row(today);E('h2','Ikväll i SHL',head);link(head,'Spelschema ↗','https://www.shl.se/game-schedule');const list=E('div','Hämtar dagens matcher…',today);
 function draw(d){if(!today.isConnected)return;clear(list);const games=d.games.filter(g=>stockDate79(g.date)===stockDate79(Date.now())).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
 if(!games.length){text(list,'Inga SHL-matcher idag.');const next=d.games.filter(g=>Date.parse(g.date)>Date.now()).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))[0];if(next)E('small','Nästa matchdag: '+stockDate79(next.date),list);return}
 const board=E('div','',list);board.className='games79';for(const g of games){const b=btn(board,'',()=>modal(g));b.ariaLabel=g.home.name+' – '+g.away.name;
 for(const t of [g.home,g.away]){if(t===g.away)E('b',g.hs!=null?g.hs+'–'+g.as:'–',b);const side=E('span','',b);crest(side,t)}
 E('small',new Date(g.date).toLocaleTimeString('sv-SE',{timeZone:'Europe/Stockholm',hour:'2-digit',minute:'2-digit'}),b)}
 if(d.stale)E('small','Sparat schema · '+date(d.updatedAt),list);else E('small','Swehockey · Resultat kan vara fördröjda',list)}
 todayDraw79=draw;schedule().then(draw).catch(()=>{list.textContent='Spelschemat kunde inte hämtas.';btn(list,'Försök igen',()=>{list.textContent='Hämtar…';schedule().then(draw).catch(()=>list.textContent='Spelschemat är tillfälligt otillgängligt.')})});
}
function shopAction79(p,team){
 const url=shops79[CLUBS[team][0]];const a=link(p,url?'Supportershop ↗':'Klubbens webbplats · hitta shoppen ↗',url||'https://www.'+CLUBS[team][1]+'/');a.className='action79';
}
function tickets79(){
 teamHero62(s.team);let host=E('section','',main);host.className='shop79';E('h2','Biljetter & merch',host);
 const label=E('label','Välj klubb',host),sel=E('select','',label);options(sel,defaultTeams,s.team);
 const output=E('div','',host);function draw(){clear(output);const t=sel.value,id=CLUBS[t][0],url=TEAMS[id][6],grid=E('div','',output);grid.className='shopGrid79';
 const buy=card(grid);E('h3','Matchbiljetter',buy);text(buy,TEAMS[id][3]);link(buy,'Köp hos biljettleverantören ↗',url).className='action79 primary79';
 const shop=card(grid);E('h3','Supportermerch',shop);text(shop,'Matchtröjor, halsdukar och supporterprylar.');shopAction79(shop,t);
 const sell=card(output);E('h3','Sälj eller överlåt en biljett',sell);
 if(url.includes('tickster.com')){text(sell,'Öppna MyTickster och välj Resale eller Överför biljett om arrangören har aktiverat funktionen.');link(sell,'Öppna MyTickster ↗','https://my.tickster.com/sv/account/login').className='action79 primary79';link(sell,'Villkor och hjälp ↗','https://ticketsupport.tickster.com/hc/sv').className='action79'}
 else{ text(sell,'Kontrollera din order hos den officiella biljettleverantören. Om överlåtelse eller vidareförsäljning är tillgänglig visas alternativet där.');link(sell,'Öppna biljettleverantören ↗',url).className='action79 primary79'}
 E('small','Tillgång, priser och regler bestäms av arrangören. Köp och försäljning sker hos leverantören, inte i Insider.',sell);
 }sel.onchange=draw;draw();
}
let brakWanted79='';
function matchExtra79(d,g){
 const c=E('section','',d);c.className='extra79';E('h3','Matchinfo',c);const form=E('div','Hämtar senaste matcherna…',c);
 schedule().then(data=>{if(!c.isConnected)return;clear(form);for(const team of [g.home,g.away]){const past=data.games.filter(x=>x.hs!=null&&Date.parse(x.date)<Math.min(Date.now(),Date.parse(g.date))&&[x.home.name,x.away.name].includes(team.name)).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,5);
 const line=row(form);E('b',team.id,line);for(const x of past){const own=x.home.name===team.name?x.hs:x.as,opp=x.home.name===team.name?x.as:x.hs;const badge=E('span',own>opp?'V':own<opp?'F':'O',line);badge.title=x.home.name+' – '+x.away.name+' '+x.hs+'–'+x.as;badge.style.cssText='text-align:center;flex:0 0 24px;padding:4px;border-radius:5px;color:white;background:'+(own>opp?'#17664d':own<opp?'#9b3346':'#566579')}
 if(!past.length)E('small','Ingen tidigare matchdata',line)}
 E('small','Form · upp till fem senaste resultat före matchen',form);
 const h2h=data.games.filter(x=>x.hs!=null&&Date.parse(x.date)<Math.min(Date.now(),Date.parse(g.date))&&[x.home.name,x.away.name].includes(g.home.name)&&[x.home.name,x.away.name].includes(g.away.name)).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date)).slice(0,3);
 if(h2h.length){E('h3','Inbördes möten',form);for(const x of h2h)text(form,date(x.date)+' · '+x.home.id+' '+x.hs+'–'+x.as+' '+x.away.id)}}).catch(()=>form.textContent='Formstatistik är tillfälligt otillgänglig.');
 const stats=E('div','Hämtar säsongsstatistik…',c);api('table').then(data=>{if(!stats.isConnected)return;clear(stats);const a=data.rows.find(x=>x.name===g.home.name),b=data.rows.find(x=>x.name===g.away.name);if(!a||!b)return text(stats,'Lagstatistik saknas.');tableOf(stats,['Säsong',a.id,b.id],[['Placering',a.rank,b.rank],['Poäng',a.p,b.p],['Powerplay %',a.pp,b.pp],['Boxplay %',a.pk,b.pk],['Räddningar %',a.sv,b.sv]]);E('small',data.source+' · '+date(data.updatedAt),stats)}).catch(()=>stats.textContent='Lagstatistik kunde inte hämtas.');
 const links=row(c);link(links,'Officiell matchstatistik ↗',g.matchId?'https://stats.swehockey.se/Game/Events/'+g.matchId:'https://stats.swehockey.se/').className='action79';link(links,'TV4 Play ↗','https://www.tv4play.se/').className='action79';
 if(Date.parse(g.date)>Date.now())shopAction79(links,g.home.name);if(g.matchId&&Date.parse(g.date)<=Date.now())btn(c,'Skitbraket · eftersnack',()=>{brakWanted79=String(g.matchId);d.close();nav22('Skitbraket')});
}
function outsider79(){
 const host=E('section','',main);host.className='outside79';E('h2','Outsider · Svenskar utomlands',host);wire21(host);
 const c=card(host);E('h3','Utlandsproffs i Tre Kronor',c);E('small','Urval ur uttagningen till SWISS Hockey Games 10–13 december 2026 · inte en komplett eller aktuell spelarlista',c);
 for(const [name,club] of [['Olle Lycksell','HC Lugano'],['Adam Boqvist','Genève-Servette HC'],['Erik Brännström','Lausanne HC']]){const line=E('div','',c);line.className='player79';E('b',name,line);E('span',club+' · Schweiz',line)}
 link(c,'Se förbundets trupp och uppdateringar ↗','https://www.swehockey.se/landslag/vaara-landslag/tre-kronor-herr/saesongen-20262027/swiss-hockey-games-december/').className='action79';
 const leagues=card(host);E('h3','Följ resultaten i ligorna',leagues);const grid=E('div','',leagues);grid.className='outsideLinks79';
 for(const [name,url] of [['NHL · svensk nyhetssida','https://www.nhl.com/sv/'],['NHL · statistik','https://www.nhl.com/stats/'],['AHL','https://theahl.com/'],['Schweiz · National League','https://www.nationalleague.ch/'],['Finland · Liiga','https://liiga.fi/'],['Tjeckien · Extraliga','https://www.hokej.cz/']])link(grid,name+' ↗',url).className='action79';
 E('small','Personlig live-poängliga för alla svenskar kräver en verifierad och licensierad datakälla. Här länkar vi tills vidare till ligornas egna sidor.',leagues)
}
function brak79(){
 E('h2','Skitbraket',main);const c=card(main);c.className+=' brak79';text(c,'Skriv av dig efter slutsignalen – håll det sportsligt. Rummet öppnar i upp till tio minuter när det officiella slutresultatet publicerats.');
 const m=E('select','',c);m.id='brakMatch79';m.ariaLabel='Välj match';m.style.width='100%';const out=E('div','Hämtar matcher…',c);
 let ticket=0,selected='',timer;
 const updateList=async()=>{try{const d=await schedule();if(!c.isConnected)return;const now=Date.now();const list=d.games.filter(g=>g.matchId&&Date.parse(g.date)<=now&&Date.parse(g.date)>=now-48*3600000).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));clear(m);if(!list.length){m.hidden=true;out.textContent='Inga färska matchrum. Återkom när nästa SHL-match spelas.';return}
 m.hidden=false;for(const g of list)E('option',date(g.date)+' · '+g.home.id+' – '+g.away.id,m).value=g.matchId;
 if(list.some(x=>String(x.matchId)===brakWanted79)){m.value=brakWanted79;brakWanted79=''}else if(list.some(x=>String(x.matchId)===selected))m.value=selected;else m.value=list.find(g=>[g.home.name,g.away.name].includes(s.team))?.matchId||list[0].matchId;
 if(selected!==m.value)choose();}catch{out.textContent='Kunde inte hämta matcher. Försök igen.'}};
 function choose(){clearInterval(timer);selected=m.value;const gen=++ticket;clear(out);const status=E('p','Kontrollerar slutresultatet…',out);status.role='status';const form=E('div','',out),nick=E('input','',form);nick.placeholder='Smeknamn';nick.ariaLabel='Smeknamn';nick.maxLength=20;try{nick.value=sessionStorage.getItem('brakNick79')||''}catch{}
 const msg=E('textarea','',form);msg.maxLength=400;msg.placeholder='Vad tycker du om matchen?';msg.ariaLabel='Kommentar';const feedback=E('small','',form);feedback.role='status';const send=btn(form,'Skicka',()=>write(),true);form.hidden=true;
 const heading=E('h3','Matchsnack',out),posts=E('div','',out);let home='',closeAt=0,offset=0,busy=false;
 const tick=()=>{let left=Math.max(0,Math.ceil((closeAt-Date.now()-offset)/1000));if(closeAt){status.textContent=left?'Öppet · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' kvar':'Stängt för nya kommentarer';status.className='clock79';form.hidden=!left}};
 async function refresh(){if(!c.isConnected||gen!==ticket||busy)return;busy=true;try{const data=await api('after-match?match='+selected);if(gen!==ticket||!c.isConnected)return;home=data.team;offset=data.serverNow-Date.now();closeAt=data.closeAt||0;if(closeAt)tick();else{status.textContent='Väntar på bekräftat slutresultat.';form.hidden=true}
 clear(posts);if(!data.posts?.length)text(posts,'Inga kommentarer ännu.');
 for(const item of data.posts||[]){const node=E('div','',posts);node.className='post79';E('b',item.nick+(item.member25?' · Medlem':''),node);text(node,item.body);E('small',date(item.ts),node);const actions=row(node);for(const [action,label] of item.mine?[['delete','Ta bort']]:[['flag','Rapportera'],['block','Blockera']])btn(actions,label,async()=>{if(action==='delete'&&!confirm('Ta bort din kommentar?'))return;try{await api('forum?team='+encodeURIComponent(home),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id:item.id,reason:'Skitbraket'})});await refresh()}catch(e){feedback.textContent=e.message;status.textContent=e.message}})}
 }catch(e){status.textContent=e.message;form.hidden=true}finally{busy=false}}
 async function write(){if(!msg.value.trim()||!nick.value.trim()){feedback.textContent='Ange smeknamn och kommentar.';return}send.disabled=true;try{await api('after-match?match='+selected,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'post',nick:nick.value,body:msg.value})});try{sessionStorage.setItem('brakNick79',nick.value)}catch{}msg.value='';feedback.textContent='Kommentar skickad.';await refresh()}catch(e){feedback.textContent=e.message}finally{send.disabled=false}}
 refresh();let last=Date.now();timer=setInterval(()=>{if(!c.isConnected||gen!==ticket){clearInterval(timer);return}tick();if(Date.now()-last>=(closeAt&&Date.now()+offset>=closeAt?30000:8000)&&!document.hidden){last=Date.now();refresh()}},1000);
 }m.onchange=choose;updateList();const poll=setInterval(()=>{if(!c.isConnected){clearInterval(poll);clearInterval(timer)}else if(!document.hidden){scheduled=null;updateList()}},60000);
}
theme79();
`;

export function enhance79(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.9: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css+'</style>');
 replace('<h1>SHL <span style="color:#ffad84">INSIDER</span></h1>','<select id="theme79" aria-label="Färgtema"><option value="auto">Auto</option><option value="dark">Mörkt</option><option value="light">Ljust</option></select><h1 aria-label="SHL Insider">SHL <span><i class="inside79" aria-hidden="true">I</i>NSIDER</span></h1>');
 replace('Version 7.8','Version 7.9');
 replace("['Forum','Nyheter','Laget','Media','Statistik','Bevakningar'].find", "['Forum','Nyheter','Laget','Media','Statistik','Bevakningar','Biljetter','Skitbraket','Outsider'].find");
 replace('Bevakningar:settings}[p])()', 'Bevakningar:settings,Biljetter:tickets79,Skitbraket:brak79,Outsider:outsider79}[p])()');
 replace("hero.className='hero';iceGallery(hero)", "hero.className='hero';iceGallery(hero);homeShortcuts79(main)");
 replace('function renderMatches(d,loading){','function renderMatches(d,loading){if(!loading&&r===rev)todayDraw79?.(d);');
 replace("stand.className='shoot21';shoot21", "stand.id='shoot79';stand.className='shoot21';shoot21");
 replace("E('strong',s.team,mast);wire21(main)", "E('strong',s.team,mast);wire21(main);btn(main,'Outsider · svenskar utomlands ↗',()=>nav22('Outsider'))");
 replace("if(g.matchId){let p=E('div','',d);drawLines", "matchExtra79(d,g);if(g.matchId){let p=E('div','',d);drawLines");
 replace('matchBand();show(route22());',client+'\nmatchBand();show(route22());');
 return html;
}
