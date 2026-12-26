// Final, Play-only presentation layer. The splash and account flow are retained.
const css738=String.raw`
header .toolbar710 .teamIcon738{position:relative;display:grid;place-items:center;flex:none;width:auto;height:auto;min-width:0;min-height:0;padding:0;border:0;border-radius:10px;background:transparent;overflow:visible}
header .toolbar710 .teamIcon738 img{display:block;position:relative;z-index:1;pointer-events:none}
.teamIcon738.orbit738::after{content:'';position:absolute;inset:-4px;border-radius:12px;padding:3px;pointer-events:none;z-index:2;background:conic-gradient(from var(--orbit9),transparent 0 56%,#f0a00050 65%,#ffd248 82%,#fff 92%,transparent);-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:orbit9 1.65s linear 1}
.teamIcon738.orbit738{filter:drop-shadow(0 0 4px #f7c74d80)}
.teamChooser737 .teamClose737{position:absolute;right:9px;top:7px;width:36px;min-height:36px;margin:0;padding:0;border-radius:50%;font-size:23px}
.teamChooser737 h2{padding-right:33px}
#main>.hero.search61{min-height:clamp(155px,21vw,225px);padding:8px 0 39px;margin-bottom:20px}
#main>.hero.search61:has(.reply:not([hidden])){min-height:240px;padding-bottom:50px}
.hero.search61 .askBox{width:min(90%,490px);padding:0}
.hero.search61 .askBox h2{font-size:clamp(15px,3.5vw,20px);margin:0 0 5px}
.hero.search61 .askBox form{padding:2px;min-height:0}
.hero.search61 .askBox input{font-size:13px;padding:7px 7px 7px 10px;min-height:0}
.hero.search61 .askBox form button{font-size:12px;padding:7px 10px;min-height:36px}
.hero.search61 .quick{margin-top:5px}
.hero.search61 .quick button{font-size:11px;padding:4px 7px}
#main>.shortcutCredits713>summary,.galleryCredit715>summary,.bandSource,.compactData729,.source738,.creditLine738,.news-status,.mediaFresh737{font-size:11px!important;line-height:1.35!important;font-weight:450!important;color:var(--muted)}
.galleryCredit715>summary{color:white;opacity:.85}
#main>.shortcutCredits713>summary{padding:2px 0}
#main>.shortcutCredits713{margin-bottom:3px}
.source738>summary{font-size:11px;font-weight:500;cursor:pointer}
.source738[open]{font-size:12px}
.creditLine738{display:block;margin:4px 0}
.creditLine738 a{font-size:inherit;color:inherit;text-decoration:underline}
.liveArea738{display:grid;gap:7px;margin-bottom:10px}
.liveArea738:empty{display:none}
.match9 .liveStatus738{grid-column:1/-1;display:flex;justify-content:center;align-items:center;gap:7px;font-size:12px;font-weight:750;color:inherit;margin:0 0 1px}
.liveStatus738 .liveDot738{width:7px;height:7px;border-radius:50%;background:#fd5e60;box-shadow:0 0 0 3px #fd5e6030}
.match9 .liveStatus738:not([data-live=true]) .liveDot738{display:none}
.center9 .nextLabel738{display:block;font-size:12px;font-weight:750;letter-spacing:.04em;margin:12px 0 6px}
.liveArea738 .match9{margin-bottom:0}
.liveArea738 .liveRoom738{justify-self:end;padding:7px 11px;font-size:12px}
.liveArea738 .liveCredit738{justify-self:end}
@media(prefers-reduced-motion:reduce){.teamIcon738.orbit738::after{animation:none}}
`;
const client738=String.raw`
function matchStatus738(g){
 if(g.phase==='playing')return 'LIVE'+(g.period?' · Period '+g.period:'')+(g.clock?' · '+g.clock:'');
 if(g.phase==='break')return 'PERIODPAUS'+(g.period?' · Period '+g.period:'');
 if(g.phase==='final')return 'SLUT';
 return g.hs!=null?'Senast rapporterade resultat':'Matchuppgifter uppdateras';
}
function liveCards738(host,candidates,team){
 const now=Date.now(),recent=candidates.filter(g=>Date.parse(g.date)<=now&&now-Date.parse(g.date)<5*3600000);
 if(!recent.length)return;
 let last=recent.filter(g=>g.hs==null),fingerprint='',busy=false;
 function draw(games,failed=false){
  if(!host.isConnected)return;
  const key=JSON.stringify([games.map(g=>[g.matchId,g.id,g.hs,g.as,g.phase,g.period,g.clock,g.reportedAt]),failed]);
  if(key===fingerprint)return;fingerprint=key;clear(host);
  for(const g of games){
   match9(host,{...g,liveStatus738:matchStatus738(g),liveActive738:g.phase==='playing'});
   if(g.phase==='break'||g.phase==='final'&&Date.now()-Date.parse(g.reportedAt)<600000){
    const room=btn(host,'Skitbraket · '+(g.phase==='break'?'Periodpaus':'Eftersnack'),()=>{brakWanted79=String(g.matchId);nav22('Skitbraket')});room.className='liveRoom738'
   }
   if(g.sourceUrl){const credit=E('small','',host);credit.className='creditLine738 liveCredit738';if(g.reportedAt)credit.append(date(g.reportedAt)+' · ');link(credit,'Swehockey ↗',g.sourceUrl)}
  }
  if(failed&&games.length)E('small','Livekälla tillfälligt otillgänglig',host).className='creditLine738';
 }
 draw(last);
 async function update(){
  if(!host.isConnected||busy||document.hidden)return;
  busy=true;
  try{
   const data=await api('match-live?team='+encodeURIComponent(team));if(!host.isConnected||s.team!==team)return;
   const source=data.games||[],byDate=new Map(source.map(g=>[g.date+'|'+g.home.name+'|'+g.away.name,g]));
   const next=recent.flatMap(g=>{
    const report=byDate.get(g.date+'|'+g.home.name+'|'+g.away.name);
    if(!report||report.phase==='unknown'&&g.hs!=null)return g.hs==null?[g]:[];
    if(report.phase==='final'&&g.hs!=null&&Date.now()-Date.parse(report.reportedAt)>600000)return [];
    return [{...g,...report}];
   });
   last=next;draw(last);
  }catch{draw(last.map(g=>({...g,phase:'unknown',clock:null})),true)}finally{busy=false}
 }
 update();
 const timer=setInterval(()=>{if(!host.isConnected)return clearInterval(timer);update()},25000);
}
`;
export function enhance738(h,telegramEnabled){
 const replace=(a,b)=>{if(!h.includes(a))throw Error('7.38: saknar markör '+a.slice(0,100));h=h.replace(a,b)};
 replace('</style><header>',css738+'</style><header>');
 // Put a physically separate ring around the crest. It runs once after the intro.
 replace("let wrap=$('team').parentElement;clearTimeout(glowTimer713);wrap.classList.remove('glow9');void wrap.offsetWidth;wrap.classList.add('glow9');glowTimer713=setTimeout(()=>wrap.classList.remove('glow9'),1650)","let wrap=document.querySelector('.teamIcon738');if(!wrap)return;clearTimeout(glowTimer713);wrap.classList.remove('orbit738');void wrap.offsetWidth;wrap.classList.add('orbit738');glowTimer713=setTimeout(()=>wrap.classList.remove('orbit738'),1650)");
 replace('<div class="pick9"><img src="/icon.svg?v=730" alt="">','<div class="pick9"><button class="teamIcon738" type="button" aria-label="Byt lag via klubbmärket"><img src="/icon.svg?v=730" alt=""></button>');
 replace("trigger.onclick=()=>teamChooser737();select.addEventListener","trigger.onclick=()=>teamChooser737();const icon738=select.parentElement.querySelector?.('.teamIcon738');if(icon738)icon738.onclick=()=>teamChooser737();select.addEventListener");
 replace("const close=E('button',first?'Behåll '+s.team:'Stäng',dialog);close.type='button';close.className='teamClose737';close.onclick=()=>{remember();dialog.close()};","const close=E('button','×',dialog);close.type='button';close.className='teamClose737';close.ariaLabel='Behåll valt lag';close.onclick=()=>{remember();dialog.close()};\n dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom){remember();dialog.close()}});");
 // Separate the live area from the next-game label; don't treat schedule times as live confirmation.
 replace('function match9(p,g){',client738+'\nfunction match9(p,g){');
 replace("E('small',date(g.date),c)\n function side(t)","E('small',date(g.date),c);if(g.liveStatus738){const status=E('small','',c);status.className='liveStatus738';status.dataset.live=String(!!g.liveActive738);E('i','',status).className='liveDot738';status.append(g.liveStatus738)}\n function side(t)");
 replace("for(const g of games.filter(g=>Date.parse(g.date)<=now&&g.hs==null)){match9(match,g);E('small','Inväntar resultat',match)}","const live=E('div','',match);live.className='liveArea738';liveCards738(live,games,s.team);");
 replace("if(future.length){E('small','NÄSTA MATCH',match);","if(future.length){E('small','NÄSTA MATCH',match).className='nextLabel738';");
 replace("E('h3',g.hs==null?'Väntar på resultat':g.hs+' – '+g.as,d)","E('h3',g.hs==null?'Matchuppgifter':g.hs+' – '+g.as,d);if(g.liveStatus738)E('small',g.liveStatus738,d)");
 // Keep source links readable and available, but compact.
 replace("E('small',d.source+' · '+date(d.updatedAt)+(d.editorial?' · Inte live':' · Resultat kan vara fördröjda'),match);if(d.sourceUrl)link(match,'Data: '+d.source,d.sourceUrl);if(d.partial)E('small','Begränsat tidsfönster: senaste och närmaste matchdagar.',match)","const credit=E('small',d.source+' · '+date(d.updatedAt)+(d.editorial?' · Inte live':' · Kan vara fördröjt'),match);credit.className='creditLine738';if(d.sourceUrl){credit.append(' · ');link(credit,'Källa ↗',d.sourceUrl)}if(d.partial)E('small','Begränsat tidsfönster.',match).className='creditLine738'");
 h=h.replaceAll("E('summary','Källor ('+d.sources.length+')',more)","more.classList.add('source738');E('summary','Källor ('+d.sources.length+')',more)");
 h=h.replaceAll("E('summary','Källor & nyhetsflöden',src)","src.classList.add('source738');E('summary','Källor & nyhetsflöden',src)");
 if(telegramEnabled){
  replace("!seen.has(x.url)&&seen.add(x.url));clear(meta);","!seen.has(x.url)&&seen.add(x.url)).sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)||a.url.localeCompare(b.url));clear(meta);");
  replace("const prior=rows()[i]?.url,d=base.value||{};","const prior=i===0?null:rows()[i]?.url,d=base.value||{};");
 }
 // Keep the existing posts, identities, moderation and room selection, but merge IDs
 // from the daily source that are available before the official result.
 replace("Skriv av dig efter slutsignalen – håll det sportsligt. Rummet öppnar i upp till tio minuter när det officiella slutresultatet publicerats.","Snacka hockey under periodpauserna och i upp till tio minuter efter slutsignalen.");
 replace("const d=await schedule();if(!c.isConnected)return;const now=Date.now();const list=d.games.filter(g=>g.matchId","const [season,day]=await Promise.allSettled([schedule(),api('match-live')]);if(season.status==='rejected'&&day.status==='rejected')throw Error('Kunde inte hämta matcher');if(!c.isConnected)return;const now=Date.now();const all=[...new Map([...(season.value?.games||[]),...(day.value?.games||[])].filter(g=>g.matchId).map(g=>[String(g.matchId),g])).values()];const list=all.filter(g=>g.matchId");
 replace("Kontrollerar slutresultatet…","Kontrollerar matchstatus…");
 replace("let home='',closeAt=0,offset=0,busy=false;","let home='',closeAt=0,offset=0,busy=false,phase738=null;");
 replace("status.textContent=left?'Öppet · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' kvar':'Stängt för nya kommentarer';","status.textContent=left?(phase738==='break'?'Periodpaus · chatten är öppen':'Eftersnack · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')+' kvar'):'Stängt för nya kommentarer';");
 replace("closeAt=data.closeAt||0;if(closeAt)tick();else{status.textContent='Väntar på bekräftat slutresultat.';form.hidden=true}","closeAt=data.closeAt||0;phase738=data.phase;if(closeAt)tick();else{status.textContent=phase738==='playing'?'Matchen pågår · chatten öppnar i periodpausen':'Chatten öppnar vid bekräftad periodpaus eller slutsignal.';form.hidden=true}");
 replace("}catch(e){status.textContent=e.message;form.hidden=true}finally{busy=false}}","}catch(e){closeAt=0;phase738=null;status.textContent=e.message;form.hidden=true}finally{busy=false}}");
 return h;
}
