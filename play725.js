// Independent Play candidate. Original 7.24 remains archived; never route Play traffic to it.
import original,{HockeyForum} from './stability724.js';
import {PlayNewsDigest,latestDigest,refreshDigest,filterDigest,attribution} from './playNews.js';
import {shortcutCard713} from './shortcutCards713.js';
export {HockeyForum,PlayNewsDigest};
const shortcutPhotoKeys=new Set(['hockey','news','shirt','stats','media','forum','bell','ticket','fire','globe','goal']);
export const PACKAGE='se.hockeyinsider.app';
export const VERSION='7.25';
const clubs={'Färjestad BK':['FBK','farjestadbk.se','fbk1_fbk'],'Brynäs IF':['BIF','brynas.se','bif1_bif'],'Frölunda HC':['FRÖ','frolundahockey.com','fhc1_fhc'],'Luleå HF':['LHF','luleahockey.se','lhf1_lhf'],'Skellefteå AIK':['SKE','skellefteaaik.se','saik1_saik'],'Rögle BK':['RBK','roglebk.se','rbk1_rbk'],'Växjö Lakers HC':['VÄX','vaxjolakers.se','vlh1_vlh'],'Örebro HK':['ÖHK','orebrohockey.se','ohk1_ohk'],'Timrå IK':['TIK','timraik.se','tik1_tik'],'IF Malmö Redhawks':['MIF','malmoredhawks.com','mif1_mif'],'Linköping HC':['LHC','lhc.eu','lhc1_lhc'],'HV 71':['HV71','hv71.se','hv711_hv71'],'Djurgårdens IF':['DIF','difhockey.se','dif1_dif'],'IF Björklöven':['IFB','bjorkloven.com','ifb1_ifb']};
const sources={shl:['SHL','shl.se'],hockeynews:['HockeyNews','hockeynews.se'],hockeysverige:['Hockeysverige','hockeysverige.se'],bladet:['Hockeybladet','hockeybladet.nu'],resultat:['Hockeyresultat','hockeyresultat.se'],vf:['Värmlands Folkblad','vf.se'],nwt:['NWT','nwt.se'],svt:['SVT Sport','svt.se'],radio:['Sveriges Radio','sverigesradio.se'],sportbladet:['Sportbladet','aftonbladet.se']};
const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function svg(body){return new Response('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">'+body+'</svg>',{headers:{'Content-Type':'image/svg+xml','Cache-Control':'public,max-age=3600','X-Content-Type-Options':'nosniff'}})}
function badge(id){const club=Object.values(clubs).find(c=>c[2]===id);if(!club)return json({error:'Okänd lagkod'},404);return svg('<rect x="5" y="5" width="86" height="86" rx="25" fill="#263a50" stroke="#b6cadd" stroke-width="3"/><text x="48" y="55" text-anchor="middle" font-family="Arial,sans-serif" font-size="24" font-weight="700" fill="#fff">'+esc(club[0])+'</text>')}
function icon(){return svg('<rect width="96" height="96" rx="20" fill="#142a40"/><path d="M24 24h7v21h19V24h7v48h-7V52H31v20h-7zM65 24h7v48h-7z" fill="#eaf4fb"/><ellipse cx="48" cy="79" rx="20" ry="4" fill="#45bfcb"/>')}
function sourceList(team){return [...(clubs[team]?[[team,clubs[team][1]]]:[]),...Object.values(sources)];}
export function safeURL(value,domain){try{let u=new URL(String(value));if(u.protocol!=='https:'||u.username||u.password||u.port||!(u.hostname===domain||u.hostname.endsWith('.'+domain)))return null;u.hash='';return u.href}catch{return null}}
function unxml(s){return String(s||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/<[^>]*>/g,'').replace(/&(?:amp|lt|gt|quot|apos|#39);/g,m=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'"}[m])).trim()}
const terms=[['Kontraktsbesked',/kontrakt|förläng|avtal/i],['Värvningar',/värv|nyförvärv|övergång|silly/i],['Skadeläge',/skad|frånvaro/i],['Intervju',/intervju|presskonferens|berättar/i],['Matchnytt',/match|seger|vann|förlust|resultat/i],['Statistik',/statistik|poängliga|skott/i]];
// Article cards retain no publisher headlines or excerpts. Classification makes no assertion about an event.
export function linkItems(xml,{name,domain,team='',days=7,query=''}){
 const cutoff=Date.now()-days*864e5, out=[];
 for(const m of String(xml).matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)){
  const field=k=>unxml(m[1].match(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','i'))?.[1]);
  const title=field('title'),url=safeURL(field('link'),domain),date=Date.parse(field('pubDate')||field('date'));
  if(!title||!url||!Number.isFinite(date)||date<cutoff||date>Date.now()+864e5)continue;
  const kind=terms.find(([,re])=>re.test(title))?.[0]||'Hockeynytt';
  if(query&&!title.toLocaleLowerCase('sv-SE').includes(query.toLocaleLowerCase('sv-SE'))&&!kind.toLocaleLowerCase('sv-SE').includes(query.toLocaleLowerCase('sv-SE')))continue;
  // Use only non-protectable league/club labels and our own category; no copied expression.
  const club=Object.keys(clubs).find(t=>title.toLocaleLowerCase('sv-SE').includes(t.split(' ')[0].toLocaleLowerCase('sv-SE')))||((clubs[name])?name:'');
  if(team&&club!==team)continue;
  out.push({title:(club?club+' · ':'')+kind,source:name,url,date:new Date(date).toISOString(),kind,summary:'Öppna originalet hos '+name+'.',mode:'link'});
 }
 return out;
}
function allowed(env){return new Set(String(env.PLAY_LINK_SOURCES||'').split(',').map(s=>s.trim()).filter(k=>k==='club'||Object.hasOwn(sources,k)))}
// Reviewed editorial material only. This static, server-side register is deliberately empty until a documented grant exists.
// A licensed item must be individually validated and placed here (including source, credit, URL and permissions).
export const LICENSED_ARTICLES=[];
function ownItems(team,days,q){let cutoff=Date.now()-days*864e5;return LICENSED_ARTICLES.filter(a=>a.permission==='fulltext'&&a.grant&&a.credit&&safeURL(a.url,a.domain)&&Date.parse(a.date)>=cutoff&&(!team||a.team===team)&&(!q||(a.title+' '+a.summary).toLowerCase().includes(q.toLowerCase()))).map(({grant,domain,permission,team:_,...a})=>({...a,mode:'fulltext'}))}
async function magazine(req,env){
 const u=new URL(req.url),t=u.searchParams.get('team')||'',team=Object.hasOwn(clubs,t)?t:'',days=Math.min(90,Math.max(1,Number(u.searchParams.get('days'))||7)),q=(u.searchParams.get('q')||'').trim().slice(0,100),scope=u.searchParams.get('scope')==='all'?'all':'team';
 const filterTeam=scope==='team'?team:'', approved=allowed(env);let tasks=[];
 for(const key of approved){if(key==='club'){let teams=filterTeam?[filterTeam]:Object.keys(clubs);for(const team of teams){const domain=clubs[team][1];tasks.push({key,team,name:team,domain})}}else{let [name,domain]=sources[key];tasks.push({key,team:'',name,domain})}}
 // Bound fan-out and never read article pages, descriptions, media, or paywalls.
 const entries=await Promise.allSettled(tasks.slice(0,20).map(async s=>{const url=new URL('/api/news',u.origin);url.searchParams.set('feed',s.key);if(s.team)url.searchParams.set('team',s.team);const r=await original.fetch(new Request(url),env);if(!r.ok)throw Error('Källa ej tillgänglig');return linkItems(await r.text(),{...s,team:filterTeam||s.team,days,query:q})}));
 const digest=await latestDigest(env);
 let items=[...ownItems(filterTeam,days,q),...filterDigest(digest.items,{team:filterTeam,days,query:q}),...entries.flatMap(r=>r.status==='fulfilled'?r.value:[])];items.sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));items=items.filter((x,i,all)=>all.findIndex(y=>y.url===x.url)===i).slice(0,100);
 return json({items,links:sourceList(team).map(([name,domain])=>({name,url:'https://'+domain+'/'})),updatedAt:digest.updatedAt,discovery:attribution,autoEnabled:!!env.PLAY_NEWS,approved:approved.size,failed:entries.filter(r=>r.status==='rejected').length,mode:'play'});
}
const client=String.raw`
const playSources=[['HockeyNews','https://hockeynews.se/'],['Hockeysverige','https://hockeysverige.se/'],['Hockeybladet','https://hockeybladet.nu/'],['SVT Sport','https://www.svt.se/sport/ishockey'],['Sportbladet','https://www.aftonbladet.se/sportbladet'],['Värmlands Folkblad','https://www.vf.se/'],['NWT','https://www.nwt.se/'],['SHL','https://www.shl.se/']];
function playSourceLinks(p){let c=card(p);E('h3','Hockeykällor',c);for(let [n,u] of [[s.team,'https://'+CLUBS[s.team][1]+'/'],...playSources]){let item=row(c);link(item,n+' ↗',u)}}
function playSearch(p,q){let term=(q||'').trim()||s.team+' hockey';link(p,'Sök hos Google Nyheter ↗','https://news.google.com/search?q='+encodeURIComponent(term)+'&hl=sv&gl=SE&ceid=SE%3Asv').className='tag'}
function news(){
 let mast=E('div','',main);mast.className='mast';E('small',new Date().toLocaleDateString('sv-SE',{dateStyle:'full'}),mast);E('h2','Hockeymagasinet',mast);E('strong',s.team,mast);E('small','Egna AI-notiser från källrubriker · läs alltid originalet',mast);
 let box=E('div','',main);box.className='find10';let line=row(box),q=E('input','',line);q.type='search';q.placeholder='Spelare eller ämne…';q.ariaLabel='Sök i nyheter';q.value=activeQuery||'';
 let filters=row(box),topic=E('select','',filters);topic.ariaLabel='Ämne';for(const t of ['Alla ämnen','Kontraktsbesked','Värvningar','Skadeläge','Intervju','Matchnytt','Statistik'])E('option',t,topic).value=t==='Alla ämnen'?'':t;
 let days=E('select','',filters);days.ariaLabel='Period';for(let [v,t] of [['1','24 timmar'],['7','7 dagar'],['30','30 dagar'],['90','90 dagar']])E('option',t,days).value=v;days.value=s.days||'7';let scope=E('select','',filters);scope.ariaLabel='Lag';for(let [v,t] of [['team','Mitt lag'],['all','Hela SHL']])E('option',t,scope).value=v;scope.value=activeScope||'team';
 let out=E('div','',main);out.className='paper';let serial=0;
 function run(){let id=++serial;clear(out);text(out,'Hämtar nyheter…');activeQuery=q.value.trim();activeScope=scope.value;s.days=days.value;save();let params=new URLSearchParams({team:s.team,q:activeQuery||topic.value,scope:scope.value,days:days.value});
 api('magazine?'+params).then(d=>{if(id!==serial||!out.isConnected)return;clear(out);let list=d.items||[],sheet=0;function draw(){clear(out);if(d.updatedAt)E('small','Nyhetsindex uppdaterat '+new Date(d.updatedAt).toLocaleString('sv-SE'),out);if(d.demo)E('small','Förhandsvisning · fiktiva exempelnotiser, inte riktiga nyheter',out);if(!list.length){text(out,d.autoEnabled?'Inga nyheter matchar ännu. Indexet uppdateras varje timme.':d.approved?'Inga artikellänkar matchar sökningen.':'Automatiskt nyhetsindex är inte anslutet ännu. Läs hos respektive utgivare under tiden.');if(d.discovery)link(out,'Nyhetsindex: GDELT Project',d.discovery.url);playSearch(out,activeQuery||topic.value||s.team);playSourceLinks(out);return}for(let a of list.slice(sheet*8,sheet*8+8)){let c=card(out);E('small',a.source+' · '+(a.dateType==='indexed'?'Indexerat ':'')+articleDate(a),c);if(a.mode==='ai-metadata')E('small','AI-notis · baserad på källrubriken',c);let b=btn(c,a.title,()=>read(a));b.className='article-title';if(a.summary)text(c,a.summary);btn(c,a.mode==='fulltext'?'Läs hela artikeln':'Läs hos källan ↗',()=>read(a)).className='tag';actions16(c,a)}let nav=row(out);let prev=btn(nav,'← Föregående',()=>{sheet--;draw();out.scrollIntoView({block:'start'})});prev.disabled=sheet===0;E('span','Sida '+(sheet+1)+' av '+Math.ceil(list.length/8),nav);let next=btn(nav,'Nästa →',()=>{sheet++;draw();out.scrollIntoView({block:'start'})});next.disabled=(sheet+1)*8>=list.length;if(d.discovery)link(out,'Nyhetsindex: GDELT Project',d.discovery.url);playSearch(out,activeQuery||s.team)}draw()}).catch(()=>{if(id===serial&&out.isConnected){clear(out);text(out,'Nyhetsflödet kunde inte hämtas.');playSourceLinks(out);playSearch(out,q.value)}})}
 btn(line,'Sök',run,true);btn(line,'Uppdatera',run);q.onkeydown=e=>{if(e.key==='Enter')run()};topic.onchange=()=>{q.value='';run()};days.onchange=scope.onchange=run;run();refreshView=run;
}
function read(a){reading=true;rev++;clear(main);btn(main,'← Tillbaka',()=>show('Nyheter'));let c=card(main);E('small',a.source+' · '+articleDate(a),c);E('h2',a.title,c);if(a.mode==='ai-metadata')E('small','AI-notis baserad enbart på källrubriken. Hela artikeln finns hos utgivaren.',c);if(a.discovery==='GDELT')link(c,'Nyhetsindex: GDELT Project','https://www.gdeltproject.org/');if(a.summary)text(c,a.summary);if(a.mode==='fulltext'&&a.credit){for(const p of String(a.fullText||'').split(/\n+/).filter(Boolean))text(c,p);E('small',a.credit,c)}link(c,'Öppna originalartikeln ↗',a.url).className='tag';actions16(c,a)}
`;
function replaceBlock(h,a,b,next){let start=h.indexOf(a),end=h.indexOf(b,start+a.length);if(start<0||end<0)throw Error('7.24-kompatibilitet: '+a+' saknas');return h.slice(0,start)+next+'\n'+h.slice(end)}
function requireReplace(h,a,b){if(!h.includes(a))throw Error('7.24-kompatibilitet: '+a+' saknas');return h.replace(a,b)}
export function enhancePlay(h,dataApproved=false){
 h=h.replace(/<meta property="og:image"[^>]*>/g,'').replace(/<meta property="og:url"[^>]*>/g,'').replace('Se matcher, jämför odds och fråga om ditt favoritlag i SHL.','Nyheter och hockey för ditt favoritlag. Fristående hockeyapp.');
 h=h.replaceAll('SHL Insider','Hockey Insider').replaceAll('SHL <span','HOCKEY <span').replaceAll('Version 7.24','Version 7.25 · Play').replaceAll('https://sportality.cdn.s8y.se/team-logos/','/team/').replaceAll('/icon.png','/icon.svg');
 h=requireReplace(h,'</style><header>',`.playNote{font-size:.77rem;line-height:1.35;color:#62768b;margin:4px 0}.playHero{padding:24px 18px;background:linear-gradient(145deg,#19374b,#14263a);color:white;border-radius:20px}.playHero input{width:100%;margin-bottom:7px}.playTile{min-height:84px;display:grid;place-items:center;gap:6px;border-radius:14px;background:linear-gradient(150deg,#2c4760,#192e43);color:#fff;font-weight:700}.playTile span:first-child{font-size:25px}.miniOdds,.odds9{display:none!important}.playRights{padding:12px;color:inherit} </style><header>`);
 h=requireReplace(h,'<small>Version 7.25 · Play</small>','<small>Version 7.25 · Play</small><p class="playNote">Fristående hockeyapp · inte officiell</p>');
 h=replaceBlock(h,'function news(){','async function stats(){',client);
 h=replaceBlock(h,'function iceGallery(hero){','async function home(){',`function iceGallery(hero){hero.className='playHero';E('h2','Snacka hockey · '+s.team,hero);E('p','Sök efter aktuella nyheter från flera hockeykällor.',hero);let q=E('input','',hero);q.type='search';q.placeholder='Fråga eller sök efter nyheter…';q.ariaLabel='Sök efter hockeynyheter';let open=()=>{activeQuery=q.value.trim();nav22('Nyheter')};btn(hero,'Sök nyheter',open,true);q.onkeydown=e=>{if(e.key==='Enter')open()}}`);
 // Preserve the original photo-based shortcut bar and its Creative Commons credits.
 h=requireReplace(h,"E('summary','Fotokällor',credit);","E('summary','Fotokällor',credit);E('p','Arkivbilder för navigering. Ingen officiell anknytning eller rekommendation från avbildade personer, klubbar eller medier.',credit);");
 h=requireReplace(h,"r.append(document.createTextNode(' · beskuren/skalad till WebP.'));","r.append(document.createTextNode(' · beskuren/skalad till WebP. '));if(a.key!=='outsider')link(r,'Bildfil (samma licens)','/shortcut/713/'+a.key+'.webp');");
 h=replaceBlock(h,'function fans(){','function watchKey14(w)',`function fans(){E('h2',s.team+' · Media',main);let c=card(main);E('h3','Video och poddar',c);text(c,'Spelas hos den ursprungliga plattformen.');link(c,'YouTube ↗','https://www.youtube.com/results?search_query='+encodeURIComponent(s.team+' ishockey'));link(c,'Podcasts på Spotify ↗','https://open.spotify.com/search/'+encodeURIComponent(s.team+' hockey'));playSourceLinks(main)}`);
 h=replaceBlock(h,'function outsider79(){','function brak79(){',`function outsider79(){E('h2','Outsider · svensk hockey i världen',main);let c=card(main);for(let [n,u] of [['NHL','https://www.nhl.com/sv/'],['IIHF','https://www.iihf.com/'],['SHL','https://www.shl.se/']]){link(c,n+' ↗',u)}playSearch(main,'svenska hockeyspelare utomlands')}`);
 h=replaceBlock(h,'function settings(){','function intro(){',`function settings(){E('h2','Bevakningar',main);let c=card(main);text(c,'Lägg till ett ämne. Dina val sparas på denna enhet.');let q=E('input','',c);q.placeholder='Spelare, lag eller ämne';q.ariaLabel='Ämne för bevakning';let list=E('div','',main),values=[];try{values=JSON.parse(localStorage.getItem('play-watches')||'[]')}catch{};if(!Array.isArray(values))values=[];function draw(){clear(list);for(const x of values){let r=card(list);btn(r,x,()=>{activeQuery=x;nav22('Nyheter')});btn(r,'Ta bort',()=>{values=values.filter(y=>y!==x);localStorage.setItem('play-watches',JSON.stringify(values));draw()})}}btn(c,'Spara',()=>{let x=q.value.trim().slice(0,100);if(x&&!values.includes(x)){values.push(x);localStorage.setItem('play-watches',JSON.stringify(values));q.value='';draw()}});draw()}`);
 h=requireReplace(h,"let odds=E('details','',main);odds.className='odds9';E('summary','Jämför matchodds',odds);odds.ontoggle=()=>{if(odds.open&&odds.children.length===1){let od=E('section','',odds);od.className='marketBox';board61(od,r)}}",'');
 h=requireReplace(h,'if(!checked||now-checked>=(fast?60000:300000)){checked=now;prices9(!!fast)}','');
 h=requireReplace(h,'setTimeout(()=>scan14(),3500);','');
 // The separate candidate can be tested before a sport-data agreement; no live data is fetched in default mode.
 if(!dataApproved){
  h=requireReplace(h,'matchBand();if(route22()',"if(route22()");
  h=replaceBlock(h,'async function stats(){','function leagueTable(p,rs)',`async function stats(){E('h2','Statistik och tabell',main);let c=card(main);text(c,'Öppna den officiella statistiken. Automatisk statistikvisning väntar på rättighetskontroll.');link(c,'Svenska Ishockeyförbundets statistik ↗','https://stats.swehockey.se/');link(c,'SHL:s tabell ↗','https://www.shl.se/standings')}`);
  h=replaceBlock(h,'function squadPage(){','function pages(p,items)',`function squadPage(){E('h2',s.team+' · Laget',main);let c=card(main);text(c,'Spelare och laguppställning finns hos klubben.');link(c,'Klubbens webbplats ↗','https://'+CLUBS[s.team][1]+'/')}`);
  h=replaceBlock(h,'function tonight710(){','function shopAction79(',`function tonight710(){E('h2','Matchkväll',main);let c=card(main);link(c,'Matchschema hos SHL ↗','https://www.shl.se/game-schedule');link(c,'Resultat hos förbundet ↗','https://stats.swehockey.se/')}`);
  // Only replace the match-refresh call, preserving the original game and layout.
  h=requireReplace(h,'refreshMatches();refreshView=refreshMatches','');
  h=requireReplace(h,"text(match,'Hämtar spelschema…');","text(match,'Matcher och resultat hos de officiella källorna.');link(match,'Öppna spelschema ↗','https://www.shl.se/game-schedule');");
  // API guard rejects data even if a dormant button attempts to fetch it.
  h=h.replaceAll('api(\'games\').then(d=>renderMatches(d,false)).catch(e=>{if(r===rev)fail(match,e)})','');
 }
 // The original shortcut images are the only photo routes that are restored.
 return h;
}
const paused=new Set(['/api/odds','/api/ask','/api/ai-search','/api/digest','/api/news','/api/search','/api/club-archive','/api/podcasts','/api/social','/api/instagram','/api/facebook','/api/telegram','/api/supporters']);
const sport=new Set(['/api/table','/api/games','/api/player-stats','/api/squad','/api/lines','/api/after-match']);
const csp="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src 'none'; media-src 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
export default {async scheduled(controller,env,ctx){ctx.waitUntil(refreshDigest(env))},async fetch(req,env={},ctx){
 const u=new URL(req.url),p=u.pathname,dataApproved=env.PLAY_SPORT_DATA_APPROVED==='true';
 if(p==='/api/magazine'&&req.method==='GET')return magazine(req,env);
 if(p==='/api/health')return json({version:VERSION,edition:'play',fullText:LICENSED_ARTICLES.some(a=>a.permission==='fulltext'&&a.grant),odds:false,sportData:dataApproved,linkSources:[...allowed(env)],automaticNews:!!env.PLAY_NEWS});
 if(paused.has(p)||(sport.has(p)&&!dataApproved))return json({error:'Funktionen väntar på rättighetskontroll i denna butiksversion.'},403);
 if(p==='/icon.svg'||p==='/icon.png')return icon();
 if(/^\/team\/[a-z0-9_]+\.svg$/i.test(p))return badge(p.slice(6,-4));
 if(/^\/play-art\//.test(p))return icon();
 const shortcut=p.match(/^\/shortcut\/713\/([a-z]+)\.webp$/);if(shortcut&&shortcutPhotoKeys.has(shortcut[1]))return shortcutCard713(shortcut[1]);
 if(/^\/(?:ice19\/|shortcut\/|hero\.webp)/.test(p))return json({error:'Grafiken väntar på rättighetskontroll.'},404);
 if(p==='/manifest.webmanifest')return json({name:'Hockey Insider',short_name:'Hockey Insider',start_url:'/',display:'standalone',background_color:'#f0f3f7',theme_color:'#132943',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml'}]});
 if(p==='/.well-known/assetlinks.json'){let fp=String(env.ANDROID_RELEASE_CERT_SHA256||'').trim().toUpperCase();return /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fp)?json([{relation:['delegate_permission/common.handle_all_urls'],target:{namespace:'android_app',package_name:PACKAGE,sha256_cert_fingerprints:[fp]}}]):json([],404)}
 const r=await original.fetch(req,env,ctx);if(req.method!=='GET'||!r.ok||!r.headers.get('Content-Type')?.includes('text/html'))return r;
 const headers=new Headers(r.headers);headers.delete('Content-Length');headers.delete('ETag');headers.set('Cache-Control','no-store');headers.set('Content-Security-Policy',csp);
 const html=await r.text();try{return new Response(p==='/'?enhancePlay(html,dataApproved):html.replaceAll('SHL Insider','Hockey Insider'),{status:r.status,headers})}catch(e){return new Response('Butiksversionens innehåll behöver kontrolleras. '+esc(e.message),{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})}
}};
