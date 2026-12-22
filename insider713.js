// 7.13: smaller top area, single orbit, authentic photographed shortcuts,
// and conservative news-story grouping. No additional news/AI requests.
const css713=String.raw`
header .brand710 h1{font-size:clamp(28px,11.8vw,60px)}
header .brand710 small{margin-top:2px}
header .toolbar710{gap:6px}
.band{padding:1px max(2px,calc((100vw - 1100px)/2));align-items:stretch}
.band .rail{scrollbar-width:none;align-items:flex-start}
.band .rail::-webkit-scrollbar{display:none}
.band>button{padding:0 6px;font-size:21px;min-width:24px;line-height:1;background:transparent}
.band .game9{width:172px;justify-content:flex-start;border-right:1px solid var(--line);align-self:stretch}
.band .fixture{padding:2px 4px;line-height:1.04;min-height:0}
.band .fixture>small{font-size:10px;display:block;white-space:nowrap;line-height:1.12}
.band .fixture .row{margin:0;gap:3px;font-size:11px;min-height:18px;align-items:center}
.band .fixture .row strong{font-size:14px;line-height:1}
.band .fixture .row img{width:18px;height:18px;flex:none}
.band .fixture.mine{box-shadow:inset 0 -2px var(--club)}
.band .miniOdds:not([hidden]){display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;padding:0 3px 1px;margin:0 2px 1px}
.band .miniOdds:has(button:nth-of-type(2):last-child){grid-template-columns:repeat(2,minmax(0,1fr))}
.band .miniOdds .book12{grid-column:1/-1;font-size:9px;line-height:1;white-space:nowrap;padding:0}
.band .miniOdds button{display:flex;flex-direction:row;align-items:center;justify-content:center;gap:2px;font-size:10px;line-height:1;padding:3px 1px;min-height:18px;border-radius:4px}
.band .miniOdds button small{font-size:9px;line-height:1}
.glow9:before{animation:orbit9 1.65s linear 1}
.shortcuts79 .photo711:before{background:linear-gradient(180deg,transparent 36%,#06142030 56%,#061420db 100%)}
.shortcuts79 .photo711 .label711{text-shadow:0 1px 3px #000,0 1px 5px #000}
.shortcutCredits713{margin:0 0 5px;text-align:right;font-size:10px;line-height:1;min-height:0;border:0;padding:0;background:transparent}
.shortcutCredits713 summary{display:inline-block;cursor:pointer;font-size:10px;color:var(--muted);padding:3px 0}
.shortcutCredits713 summary:hover{text-decoration:underline}
.shortcutCredits713[open]{text-align:left;border:1px solid var(--line);padding:8px;border-radius:8px;background:var(--surface79,#fff)}
.shortcutCredits713 .credit713{font-size:11px;padding:6px 0;border-top:1px solid var(--line);overflow-wrap:anywhere;line-height:1.4}
.shortcutCredits713 a{font-size:inherit;color:var(--blue)}
.related713{margin-top:9px;padding:0 9px;border:1px solid var(--line);border-radius:8px;background:var(--surface79,#fff)}
.related713 summary{font-size:13px;font-weight:700;color:var(--club);padding:8px 0;cursor:pointer}
.related713 .src713{padding:7px 0;border-top:1px solid var(--line);font-size:13px}
.related713 .src713 a{display:block;color:var(--ink);font-weight:650;line-height:1.3}
.related713 .src713 small{display:block;margin-bottom:3px;font-size:11px}
:root[data-theme79=dark] .related713,:root[data-theme79=dark] .shortcutCredits713[open]{background:#172737;color:var(--ink)}
:root[data-theme79=dark] .related713 summary,:root[data-theme79=dark] .shortcutCredits713 a{color:#c6e7fa}
:root[data-theme79=dark] .band .miniOdds .book12{color:#b4cde4}
@media(min-width:850px){header .brand710 h1{font-size:clamp(32px,4.7vw,54px)}}
@media(max-width:650px){header{padding-top:8px;padding-bottom:9px;gap:6px}.band .game9{width:159px}}
`;

// Group only articles with a strong same-event signal. A date window, names,
// action, and (where known) teams prevent a player becoming a single permanent topic.
// Keep browser code as a raw string. Cloudflare/esbuild may insert __name helpers
// when bundling executable functions, so serializing Function.toString() is unsafe.
export const clusterNewsSource713=String.raw`function clusterNews713(items,team,query,clubMap){
 const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
 const hours=36e5;
 const stop=new Set('a av de det den ett en och i pa till for fran om med ar som har hade ska skall att mot efter innan vid hur nu sa sin sitt sina blev blir bara upp via igen mycket nytt nya ny laget klubben spelaren coachen tranaren forwarden backen malvakten uppgifter bekraftat klart officiellt besked shl nhl hockey ishockey artikel las gar kvar sager sedan darfor'.split(' '));
 const actions=[
  ['followup',/\b(kommenterar|reagerar|kritiserar|darfor|analys|kronika|efter beskedet|om beskedet|intervju med|berattar om|svarar pa)\b/],
  ['departure',/\b(lamnar|sparkas|far sparken|avskedas|bryter kontraktet|sager upp kontraktet|avslutar kontraktet|tvingas bort|sparkad|tvingas lamna)\b/],
  ['return',/\b(gor comeback|tillbaka fran skada|tillbaka i spel|aterkomst|ater i spel|redo for spel)\b/],
  ['extension',/\b(forlanger|forlangt|forlangd|forlangning|forlanga|fornyar kontraktet|nytt kontrakt|nytt avtal|kontraktet forlangs|avtalet forlangs|skriver pa for ytterligare|stannar kvar|blir kvar|fortsatter som|stannar i|fortsatter i)\b/],
  ['injury',/\b(skada[dn]?|skadade|skadebesked|skadekris|hjarnskakning|opereras|missar resten|tvingas kliva av)\b/],
  ['signing',/\b(varvar|varvning|klar for|ansluter|nyforvarv|skriver pa|presenterar ny|rekryterar|ny huvudtranare|tar over som)\b/],
  ['suspension',/\b(stangs av|avstangd|avstangning|boter|disciplinbesked)\b/]
 ];
 const allClubs=Object.entries(clubMap||{}).map(([name,value])=>[name,[name,...String(value[3]||'').split('|')].map(norm).filter(x=>x.length>1)]);
 const clubWords=new Set(allClubs.flatMap(([n,v])=>v.flatMap(x=>x.split(' '))));
 const nonNames=new Set([...stop,...clubWords,'campeon','team','sverige','sweden','ahl','nl','sportbladet','hockeynews','swehockey','hockeysverige','google','nyheter','svt','tv','radiosporten','radio','frolunda','farjestad','hv71','manga','vilken','vilket','silly','season','kontrakt','kontraktet','forlanger','trupp','nya','laget','klara','uppdaterat','officiellt','forlangt','elite','league','cup','match','matchen']);
 const urlKey=url=>{
  try{const u=new URL(url);u.hash='';u.hostname=u.hostname.replace(/^www\./,'');u.protocol='https:';for(const k of [...u.searchParams.keys()])if(/^(utm_.*|fbclid|gclid|mc_cid|mc_eid|yclid|ref_src)$/i.test(k))u.searchParams.delete(k);u.searchParams.sort();return u.href.replace(/\/$/,'')}catch{return String(url||'')}
 };
 const semantic=a=>{
  const title=norm(a.title),description=String(a.description||'').slice(0,280),desc=norm(description);
  const titleType=actions.find(([k,re])=>re.test(title))?.[0]||'';
  // A vague contract headline is not an extension unless retention appears in
  // the headline/excerpt. "nytt kontrakt" can also denote a different signing.
  let type=titleType||actions.find(([k,re])=>re.test(desc))?.[0]||'';
  if(type==='extension'&&/\b(nytt kontrakt|nytt avtal)\b/.test(title)&&!/(forlang|forny|stannar|kvar|fortsatter|ytterligare)/.test(title+' '+desc))type='';
  if(type==='extension'&&/\b(nytt kontrakt|nytt avtal)\b/.test(title)&&/\b(klar for|varvar|ansluter|lamnar for)\b/.test(title))type='signing';
  // Focus on human names; never use club names as person anchors.
  const persons=new Map();
  function findNames(text,fromTitle){
   const toks=String(text||'').match(/[\p{L}\p{M}][\p{L}\p{M}'’.-]*/gu)||[];
   for(let i=0;i<toks.length-1;i++){
    const a=toks[i],b=toks[i+1],x=norm(a),y=norm(b);
    if(!/^\p{Lu}\p{Ll}/u.test(a)||!/^\p{Lu}\p{Ll}/u.test(b)||x.length<2||y.length<3||nonNames.has(x)||nonNames.has(y))continue;
    const full=x+' '+y;if(!persons.has(full)||fromTitle)persons.set(full,{full,surname:y,fromTitle});
   }
  }
  findNames(a.title,true);findNames(description,false);
  const people=[...persons.values()],titlePeople=people.filter(p=>p.fromTitle);
  const clubs=new Set(allClubs.filter(([name,aliases])=>a.club===name||aliases.some(x=>(' '+title+' ').includes(' '+x+' ')||(' '+title+' ').includes(' '+x+'s '))).map(([name])=>name));
  const terms=new Set(title.split(' ').filter(x=>x.length>=3&&!stop.has(x)));
  const years=new Set(title.match(/\b20\d\d\b/g)||[]);
  return {a,title,desc,type,terms,clubs,years,people:titlePeople.length?titlePeople:people,all:people,date:Date.parse(a.date),url:urlKey(a.url)}
 };
 const records=items.map(semantic);
 const clash=(a,b)=>a.size&&b.size&&![...a].some(x=>b.has(x));
 const contains=(s,w)=>(' '+s+' ').includes(' '+w+' ');
 const anchor=(x,y)=>{
  for(const a of x.people)for(const b of y.people)if(a.full===b.full)return true;
  // Surname-only headlines can match a full name in the other article, but
  // not two visibly distinct first names with the same surname.
  if(x.people.some(a=>y.people.some(b=>a.surname===b.surname&&a.full!==b.full)))return false;
  return x.people.some(a=>a.surname.length>=4&&contains(y.title,a.surname))||y.people.some(a=>a.surname.length>=4&&contains(x.title,a.surname));
 };
 const near=(a,b)=>{
  if(a.url&&a.url===b.url)return true;
  const time=Math.abs(a.date-b.date);if(!Number.isFinite(time)||clash(a.clubs,b.clubs)||clash(a.years,b.years))return false;
  if(a.title===b.title&&time<=36*hours&&a.title.length>12)return true;
  if(time>72*hours)return false;
  if(a.type&&b.type&&a.type!==b.type)return false;
  if(a.type&&a.type===b.type&&a.type!=='followup'&&anchor(a,b))return true;
  let common=0;for(const t of a.terms)if(b.terms.has(t))common++;
  const min=Math.min(a.terms.size,b.terms.size),union=a.terms.size+b.terms.size-common;
  // Very similar non-event headlines within 36 hours, without merging
  // multiple reports just because they share a player's or team's name.
  return time<=36*hours&&min>=4&&common>=4&&common/union>=.74&&common/min>=.85&&(anchor(a,b)||common>=5);
 };
 const rank=x=>(x.a.verifiedTopic?35:0)+(x.a.club&&(!team||x.a.club===team)?25:0)+(x.a.direct?12:0)+(x.a.type==='archive'?-10:0)+(x.a.description?3:0)+(/\b(uppgifter|rykte|kan|enligt uppgifter)\b/.test(x.title)?-8:0);
 const groups=[];
 records.sort((a,b)=>Number(b.years.size>0)-Number(a.years.size>0)||rank(b)-rank(a)||b.date-a.date||a.url.localeCompare(b.url));
 for(const a of records){
  // Require a direct match with the group's anchor, not a chain of vaguely related articles.
  let g=groups.find(g=>g.rows.some(x=>x.url&&x.url===a.url)||near(g.key,a)&&g.rows.every(x=>!clash(x.years,a.years)&&!clash(x.clubs,a.clubs)));
  if(!g){g={key:a,rows:[]};groups.push(g)}
  g.rows.push(a);
 }
 return groups.map(g=>{
  const sorted=g.rows.slice().sort((x,y)=>rank(y)-rank(x)||y.date-x.date||x.url.localeCompare(y.url));
  const chosen=sorted[0],others=[],seen=new Set([chosen.url]);
  for(const x of sorted.slice(1))if(x.url&&!seen.has(x.url)){seen.add(x.url);others.push({title:String(x.a.title||'').trim(),url:x.a.url,source:x.a.source||'Nyhetskälla',date:x.a.date,description:x.a.description,facts:x.a.facts})}
  return {...chosen.a,...(others.length?{related713:others}:{}),storyDate713:Math.max(...g.rows.map(x=>x.date))};
 }).sort((a,b)=>b.storyDate713-a.storyDate713);
}`;
const related713=String.raw`
function showRelated713(parent,article){
 const other=article.related713||[];if(!other.length)return;
 const box=E('details','',parent);box.className='related713';
 E('summary','Fler källor ('+other.length+')',box);
 for(const a of other){
  let target;try{target=new URL(a.url);if(target.protocol!=='https:')continue}catch{continue}
  const item=E('div','',box);item.className='src713';
  E('small',a.source+' · '+articleDate(a),item);link(item,a.title,target.href)
 }
}
`;
const diff713=String.raw`function diff14(old,items){
 const seen={...old},updates=[];
 for(const a of items){
  const key=a.url,stamp=JSON.stringify([a.title,a.description,a.facts]),related=a.related713||[];
  const known=Object.hasOwn(old||{},key)||related.some(x=>Object.hasOwn(old||{},x.url));
  if(old&&(!known||Object.hasOwn(old,key)&&old[key]!==stamp))updates.push(a);
  seen[key]=stamp;
  for(const x of related)seen[x.url]=JSON.stringify([x.title,x.description,x.facts]);
 }
 return {updates,seen:Object.fromEntries(Object.entries(seen).slice(-200))}
}
`;
export function enhance713(html,credits){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.13: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css713+'</style>');
 replace('Version 7.12','Version 7.13');
 replace("function highlight9(){let wrap=$('team').parentElement;wrap.classList.add('glow9');setTimeout(()=>wrap.classList.remove('glow9'),5200)}","let glowTimer713;function highlight9(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let wrap=$('team').parentElement;clearTimeout(glowTimer713);wrap.classList.remove('glow9');void wrap.offsetWidth;wrap.classList.add('glow9');glowTimer713=setTimeout(()=>wrap.classList.remove('glow9'),1650)}");
 replace("pic.src='/shortcut/'+(['hockey','ticket','fire','globe'].includes(icon)?'711':'712')+'/'+icon+'.webp'","pic.src='/shortcut/713/'+icon+'.webp'");
 replace("pic.className='image711';pic.decoding='async';","pic.className='image711';pic.decoding='async';");
 const s=html.indexOf('function homeShortcuts79('),e=html.indexOf('function tonight710(',s);if(s<0||e<0)throw Error('Snabbval saknas');
 const cards=html.slice(s,e),end=cards.lastIndexOf('}');html=html.slice(0,s)+cards.slice(0,end)+
 ` const credit=E('details','',p);credit.className='shortcutCredits713';E('summary','Fotokällor',credit);
 for(const a of ${JSON.stringify(credits)}){
  const r=E('div','',credit);r.className='credit713';E('b',a.label+' · ',r);link(r,a.title,a.page);r.append(document.createTextNode(' – '+a.author+' · '));if(a.licenseUrl)link(r,a.license,a.licenseUrl);else E('span',a.license,r);r.append(document.createTextNode(' · beskuren/skalad till WebP.'));
 }
`+cards.slice(end)+html.slice(e);
 // Reuse the same genuine player photo for Outsider's header instead of an AI image.
 replace("image.src='/shortcut/712/outsider.webp'","image.src='/shortcut/713/outsider.webp'");
 replace("E('h2','OUTSIDER',hero);text(hero,'Svenska hockeyspelare ute i världen.');","E('h2','OUTSIDER',hero);text(hero,'Svenska hockeyspelare ute i världen.');");
 const outsider=credits.find(x=>x.key==='outsider');
 if(outsider)replace("wire21(host);\n const c=card(host);E('h3','Tre Kronor · utlandsproffs',c);",`const photoCredit=E('small','',host);photoCredit.style.display='block';photoCredit.style.margin='0 0 8px';link(photoCredit,${JSON.stringify('Arkivfoto: Mika Zibanejad, '+outsider.author+' · '+outsider.license)},${JSON.stringify(outsider.page)});photoCredit.append(document.createTextNode(' · '));link(photoCredit,'Licens',${JSON.stringify(outsider.licenseUrl||outsider.page)});\n wire21(host);\n const c=card(host);E('h3','Tre Kronor · utlandsproffs',c);`);
 const start=html.indexOf('function selectNews('),stop=html.indexOf('function archiveTerms(',start);if(start<0||stop<0)throw Error('Nyhetsurval saknas');
 const original=html.slice(start,stop),anchor=original.indexOf('return selected.sort(');
 if(anchor<0)throw Error('Nyhetssortering saknas');
 const mapped=original.slice(original.indexOf('.map(a=>transferIntent(q)?',anchor));
 html=html.slice(0,start)+clusterNewsSource713+'\n'+original.slice(0,anchor)+'return clusterNews713(selected,team,q,CLUBS)'+mapped+html.slice(stop);
 replace("function articleCard(p,a){",related713+"function articleCard(p,a){");
 replace("btn(c,'Läs i appen →',()=>read(a)).className='tag';actions16(c,a)","btn(c,'Läs i appen →',()=>read(a)).className='tag';showRelated713(c,a);actions16(c,a)");
 replace("E('h2',a.title,c);actions16(c,a);","E('h2',a.title,c);showRelated713(c,a);actions16(c,a);");
 replace("link(node,'Öppna originalet ↗',a.url)","link(node,'Öppna originalet ↗',a.url);showRelated713(node,a)");
 const begin=html.indexOf('function diff14('),last=html.indexOf('const cache14=',begin);if(begin<0||last<0)throw Error('Bevakningar saknas');html=html.slice(0,begin)+diff713+html.slice(last);
 return html;
}
