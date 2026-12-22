// 7.14: restore news in deployed bundles, keep data visible on errors,
// clarify outcomes vs decimal odds, and space the home sections.
const css714=String.raw`
.band{padding-inline:max(1px,calc((100vw - 1120px)/2))}
.band>button{padding:0 3px;min-width:22px;flex:0 0 22px}
.band .game9{width:195px;flex:0 0 195px}
.band .miniOdds:not([hidden]){gap:3px;padding:1px 3px 3px;margin:0 1px 1px}
.band .miniOdds .book12{font-size:10px;line-height:1.15;padding:0 0 1px}
.band .miniOdds button{display:grid;grid-template-columns:15px minmax(0,1fr);align-items:center;justify-content:stretch;gap:3px;padding:2px 3px 2px 2px;min-height:23px;border:1px solid #344d66;border-radius:5px;background:#172d47;color:#ffe397;line-height:1}
.band .miniOdds button small{display:grid;place-items:center;width:15px;min-height:17px;padding-right:0;border:1px solid #ffffff32;border-radius:3px;background:#2c4b65;color:#f5faff;font-size:10px;line-height:1;font-weight:650}
.band .miniOdds button span{font-size:11px;font-variant-numeric:tabular-nums;font-weight:750;line-height:1;text-align:center;white-space:nowrap;letter-spacing:0}
main:has(>.hero.search61){padding-top:20px}
main>.hero.search61{margin-top:0;margin-bottom:18px}
main>.hero.search61+.shortcuts79{margin-top:0}
.newsStatus714{display:block;color:var(--muted);padding:10px 0;font-size:13px;line-height:1.45}
@media(min-width:850px){main:has(>.hero.search61){padding-top:25px}main>.hero.search61{margin-bottom:22px}}
@media(max-width:650px){.band .game9{width:50%;flex:0 0 50%;min-width:157px;max-width:225px}}
@media(max-width:350px){.band .miniOdds button{grid-template-columns:12px minmax(0,1fr);gap:2px;padding-inline:1px}.band .miniOdds button small{width:12px;font-size:9px}.band .miniOdds button span{font-size:10px}}
`;
const safeGrouping714=String.raw`
// A grouping problem must never hide available articles. Fall back to the
// original conservative URL/title deduplication, not to an empty list.
function safeGroupNews714(items,team,q,clubs){
 try{return clusterNews713(items,team,q,clubs)}
 catch(error){
  console.warn('Nyhetsgruppering kunde inte genomföras. Visar nyheter med grundfilter.',error);
  const seen=new Set(),out=[];
  for(const a of [...items].sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))){
   const url=String(a.url||'').split('#')[0],title=words(a.title);
   if(!title||!url||seen.has('u:'+url)||seen.has('t:'+title))continue;
   seen.add('u:'+url);seen.add('t:'+title);out.push(a)
  }
  return out
 }
}
`;
const load714=String.raw`async function loadNews(p,q='',limit=35,days=Number(s.days)||7,scope='team',fresh=false){
 const id=String(Date.now())+Math.random(),team=s.team,sign=JSON.stringify([q,team,scope,days]);
 if(p.dataset.sign!==sign)p.dataset.sheet=0;
 p.dataset.sign=sign;p.dataset.req=id;clear(p);text(p,'Hämtar nyheter…');
 let finished=false;
 const active=()=>p.isConnected&&p.dataset.req===id;
 function warn(error){
  if(!active())return;
  console.warn('Nyheter kunde inte ritas:',error);
  const prior=p.querySelector('.news-status');
  const message='Nyhetsvisningen kunde inte uppdateras helt. Tryck på uppdatera för att försöka igen.';
  if(prior)prior.textContent=message;
  else if(p.querySelector('.article-title'))E('small',message,p).className='newsStatus714';
  else{clear(p);text(p,message)}
 }
 function render(d){
  if(!active())return;
  try{
   // Build the next view before replacing the old one. If anything fails,
   // successfully rendered articles remain visible instead of a blank pane.
   const items=selectNews(d.results,team,q,days,scope),stage=document.createDocumentFragment();
   if(q)E('h3',items.length+' träffar · '+q+' · '+(scope==='team'?team:'Hela SHL')+' · senaste '+days+' dagar',stage);
   if(topicQuery(q))E('small','Ämnesfilter: stöd i rubrik, utdrag eller kontrollerad artikeltext. Matchkommentarer märks separat.',stage);
   if(transferIntent(q))E('small','Här visas övergångsnyheter. Uppgifter och rykten märks separat; inga vanliga matchreferat.',stage);
   if(!items.length)text(stage,d.pending?'Letar i fler källor…':d.errors.length===d.total?'Nyhetskällorna svarar inte. Försök igen.':'Inga verifierade träffar i de källor som svarade för '+(q?'”'+q+'”':'valt lag')+'. Prova en längre period eller annan sökning.');
   if(p.classList.contains('paper'))pages(stage,items);else for(const a of items.slice(0,limit))articleCard(stage,a);
   E('small',d.pending?'Hämtar fler källor…':(d.total-d.errors.length)+' av '+d.total+' källor svarade · kontrollerat '+date(new Date())+(d.errors.length?' · ej tillgängliga: '+d.errors.join(', '):''),stage).className='news-status';
   if(!active())return;p.replaceChildren(stage);finished=d.pending===0;
  }catch(error){warn(error)}
 }
 try{const final=await collectNews(team,fresh,render,scope,q,days);if(!finished&&active())render(final)}catch(error){warn(error)}
}
`;
export function enhance714(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.14: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css714+'</style>');
 replace('Version 7.13','Version 7.14');
 replace('function selectNews(items,team,q,days,scope=',safeGrouping714+'function selectNews(items,team,q,days,scope=');
 replace('return clusterNews713(selected,team,q,CLUBS).map(', 'return safeGroupNews714(selected,team,q,CLUBS).map(');
 const a=html.indexOf('async function loadNews(p,'),b=html.indexOf('let aiAccess=',a);if(a<0||b<0)throw Error('Nyhetsvisning saknas');
 return html.slice(0,a)+load714+html.slice(b);
}
