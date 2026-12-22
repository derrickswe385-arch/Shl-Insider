// 7.11: four original photographic shortcuts, a wide wordmark and a ticket forum.
const css711=String.raw`
header{grid-template-columns:minmax(0,1fr);gap:10px;padding-top:12px;padding-bottom:13px}
header .brand710{display:block;width:100%;text-align:center}
header .brand710 h1{width:100%;justify-content:center;gap:.22em;font-size:clamp(30px,14vw,70px);font-weight:950;letter-spacing:-.045em;line-height:1.04}
header .brand710 h1 .insiderText710{gap:.06em}
header .brand710 h1 .inside79{border-width:.09em;margin-right:.035em}
header .brand710 small{font-size:10px;letter-spacing:.055em;text-align:center;margin-top:3px}
header .toolbar710{width:100%;grid-template-columns:minmax(0,1fr) max-content max-content;gap:8px;align-items:end}
header .toolbar710 .pick9{display:flex;align-items:center;gap:8px;min-width:0}
header .toolbar710 .pick9 img{width:36px;height:36px;margin:0;padding:4px;border-radius:8px;box-shadow:0 0 0 2px var(--trim);flex:none}
header .toolbar710 .pick9 select{flex:1;min-width:0;max-width:none;padding-left:9px}
header .toolbar710 .theme711{display:grid;grid-template-columns:minmax(0,1fr);gap:2px;color:#e3edf6;padding:0;margin:0;min-width:0}
header .toolbar710 .theme711 span{font-size:11px;font-weight:750;line-height:1.1;letter-spacing:.015em;text-align:left;padding-left:2px}
header .toolbar710 #theme79{width:100%;min-width:81px;background:#1a3e50}
header .toolbar710 #share61{height:40px;border-radius:9px}
.intro-wrap .wordmark710{font-size:clamp(32px,11vw,57px);letter-spacing:-.05em;gap:.22em}
.shortcuts79{grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin:12px 0 14px}
.shortcuts79 .photo711{position:relative;display:block;isolation:isolate;overflow:hidden;padding:0;min-width:0;min-height:0;aspect-ratio:1.88;background:#142d44;border:1px solid #6b8190;border-radius:12px;box-shadow:0 3px 8px #11243b25;text-align:left;color:#fff;transition:box-shadow .16s,transform .16s}
.shortcuts79 .photo711>.image711{width:100%;height:100%;position:absolute;inset:0;object-fit:cover;object-position:center center;z-index:-2}
.shortcuts79 .photo711:before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#07152500 38%,#07152536 53%,#061420c4 100%);z-index:-1}
.shortcuts79 .photo711 .label711{position:absolute;inset:auto 10px 9px;display:flex;align-items:center;justify-content:space-between;gap:5px;text-align:left;font-size:clamp(13px,3.8vw,19px);font-weight:900;color:#fff;letter-spacing:-.025em;text-shadow:0 2px 4px #000b}
.shortcuts79 .photo711 .chevron711{font-size:22px;line-height:1;font-weight:500;flex:none;color:#f3d683}
.shortcuts79 .photo711:hover,.shortcuts79 .photo711:focus-visible{border-color:var(--trim);box-shadow:0 0 0 2px var(--trim),0 4px 10px #10223940}
.shortcuts79 .photo711:active{transform:scale(.97)}
:root[data-theme79=dark] .shortcuts79 .photo711{background:#10263b;border-color:#516b85}
:root[data-theme79=dark] .odds9 summary{color:#c1def2}
nav#nav{gap:3px;padding:8px 4px max(10px,env(safe-area-inset-bottom))}
nav#nav button{min-height:62px;padding:11px 3px;font-size:14px;line-height:1.15;font-weight:750;border-radius:9px;flex:1 1 0;white-space:normal;overflow-wrap:normal;word-break:normal}
nav#nav button.statsNav{flex:1.23 1 0}
nav#nav #watchTab{flex:1.36 1 0}
nav#nav button.active{box-shadow:inset 0 -4px var(--trim)}
main{padding-bottom:126px}
.composer710{scroll-margin-bottom:112px}
.forum9 .ticketTab711,.shop79 .ticketForum711{border:1px solid #487a83;border-radius:8px;color:#0b4a50;background:#e8f4f3;font-weight:800}
.forum9 .ticketNotice711{border:1px solid #90b4b1;border-left:4px solid #267061;border-radius:9px;background:#eaf5f3;color:#173c3d;padding:11px 12px;margin:10px 0;font-size:13px}
.forum9 .ticketNotice711 strong{display:block;margin-bottom:4px;font-size:14px}
.forum9 .ticketNotice711 small{display:block;line-height:1.45;color:inherit}
.forum9 .ticketTab711[aria-pressed=true]{background:#145c53;color:white}
.shop79 .ticketForum711{display:block;width:100%;margin-top:11px;min-height:45px}
:root[data-theme79=dark] .forum9 .ticketTab711,:root[data-theme79=dark] .shop79 .ticketForum711{color:#d8f8f2;background:#214843;border-color:#6eae9d}
:root[data-theme79=dark] .forum9 .ticketNotice711{background:#203a3b;border-color:#4b7772;color:#deeeeb}
@media(min-width:850px){header{grid-template-columns:minmax(0,1fr) minmax(0,auto);align-items:center}header .brand710 h1{font-size:clamp(36px,5.4vw,60px);justify-content:flex-start}header .brand710 small{text-align:left}header .toolbar710{min-width:368px}}
@media(max-width:650px){header{padding:10px 14px 12px;gap:8px}.shortcuts79{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}.shortcuts79 .photo711{aspect-ratio:1.94;border-radius:10px}.shortcuts79 .photo711 .label711{font-size:clamp(13px,3.8vw,18px)}
 nav#nav{display:grid;grid-template-columns:minmax(0,.84fr) minmax(0,1.08fr) minmax(0,.85fr) minmax(0,1.18fr) minmax(0,.85fr) minmax(0,.9fr) minmax(0,1.65fr)}
 nav#nav button{width:100%;max-width:none;min-height:60px;font-size:12px;padding:11px 1px}
 nav#nav #watchTab{font-size:11.2px}
 header .toolbar710 .pick9 img{width:33px;height:33px}
 header .toolbar710 select,header .toolbar710 button{height:40px;min-height:40px}
}
@media(max-width:360px){header{padding-inline:11px}header .toolbar710{gap:5px}header .toolbar710 .pick9{gap:5px}header .toolbar710 .pick9 img{width:30px;height:30px}header .toolbar710 #team{font-size:11px;padding-left:5px}header .toolbar710 #theme79{min-width:74px;font-size:11px}header .toolbar710 #share61{font-size:11px;padding-inline:7px}nav#nav button{font-size:10.5px;min-height:59px}nav#nav #watchTab{font-size:10px}}
`;

const shortcuts711=String.raw`function homeShortcuts79(p){
 const grid=E('section','',p);grid.className='shortcuts79';grid.ariaLabel='Snabbval';
 for(const [icon,name,action] of [
 ['hockey','Ikväll',()=>nav22('Ikväll')],['ticket','Biljett & shop',()=>nav22('Biljetter')],['fire','Skitbraket',()=>nav22('Skitbraket')],['globe','Outsider',()=>nav22('Outsider')]
 ]){
  const b=btn(grid,'',action);b.className='photo711';b.ariaLabel=name;
  const pic=E('img','',b);pic.src='/shortcut/711/'+icon+'.webp';pic.alt='';pic.className='image711';pic.width=540;pic.height=360;pic.decoding='async';
  const label=E('span','',b);label.className='label711';E('span',name,label);const chevron=E('span','›',label);chevron.className='chevron711';chevron.ariaHidden='true';
 }
}
`;
const route711=String.raw`function ticketForumRoute711(){return location.hash==='#forum-biljetter'}
function openTicketForum711(){
 const url='/#forum-biljetter';
 if(location.pathname+location.search+location.hash!==url)history.pushState(null,'',url);
 show('Forum');
}
`;

export function enhance711(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.11: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css711+'</style>');
 replace('Version 7.10','Version 7.11');
 replace('<div class="brand710"><img src="/icon.png?v=54" alt="SHL Insider"><div>','<div class="brand710"><div>');
 replace('<div class="pick9"><select id="team" aria-label="Favoritlag"></select></div><select id="theme79" aria-label="Färgtema" title="Färgtema">','<div class="pick9"><img src="/icon.png?v=54" alt=""><select id="team" aria-label="Favoritlag"></select></div><label class="theme711"><span>Färgtema</span><select id="theme79" aria-label="Färgtema" title="Välj ljust, mörkt eller automatiskt färgtema">');
 replace('<option value="light">Ljust</option></select><button id="share61"','<option value="light">Ljust</option></select></label><button id="share61"');
 let start=html.indexOf('function homeShortcuts79('),end=html.indexOf('function tonight710(',start);
 if(start<0||end<0)throw Error('Insider 7.11: snabbval saknas');
 html=html.slice(0,start)+shortcuts711+html.slice(end);
 replace('function route22(){',''+route711+'function route22(){\n if(location.hash===\'#forum-biljetter\')return \'Forum\';');
 replace("const deep=groupRoute22()\n let board=!deep,section25='',memberName=''","const deep=groupRoute22(),ticketEntry711=ticketForumRoute711()\n let board=!deep&&!ticketEntry711,section25=ticketEntry711?'Biljetter':'',memberName=''");
 replace("const topics25=['Allmänt','Matchsnack','Silly season','Spelare','Taktik']","const topics25=['Allmänt','Matchsnack','Silly season','Spelare','Taktik','Biljetter']");
 replace("let scope=deep,mode='Senaste'","let scope=deep||section25,mode='Senaste'");
 replace("btn(shortcuts,'Mina grupper',()=>go('mine'))","btn(shortcuts,'Mina grupper',()=>go('mine'));const ticketsTab711=btn(shortcuts,'Biljetter',()=>go('Biljetter'));ticketsTab711.className='ticketTab711'");
 replace("topics25.forEach((v,i)=>chat(","topics25.filter(t=>t!=='Biljetter').forEach((v,i)=>chat(");
 replace("const groups25=block25('Supportrar')","const tickets711=block25('Biljetter');tickets711('Köp och sälj biljetter','Sälj en egen biljett eller hitta en plats.',r=>!r.isGroup&&topic25(r)==='Biljetter',()=>go('Biljetter'));\n  const groups25=block25('Supportrar')");
 replace("const context=E('div','',main);context.className='context18'","const context=E('div','',main);context.className='context18';\n const ticketNotice711=E('aside','',main);ticketNotice711.className='ticketNotice711';ticketNotice711.hidden=true;E('strong','Biljetter · köp & sälj',ticketNotice711);E('small','Ange match, datum, antal, sektion och pris. Dela aldrig QR-kod, biljettnummer eller kontaktuppgifter offentligt. Använd arrangörens officiella överlåtelse eller vidareförsäljning. Insider verifierar inte biljetterna och hanterar inga betalningar.',ticketNotice711)");
 replace("function go(next,overview=false){\n  if(!deep)","function go(next,overview=false){\n  if(!deep&&ticketForumRoute711()&&next!=='Biljetter')history.replaceState(null,'','/#forum');\n  if(!deep)");
 replace("boardEl.hidden=shortcuts.hidden=!board","boardEl.hidden=shortcuts.hidden=!board;const isTicket711=section25==='Biljetter'||current?.topic==='Biljetter';ticketNotice711.hidden=board||!isTicket711;ticketsTab711.setAttribute('aria-pressed',String(isTicket711))");
 replace("write.textContent=members&&!current.joined?'Gå med i gruppen':members?'+ Skriv i gruppen':current?'+ Svara':'+ Skriv inlägg'","write.textContent=members&&!current.joined?'Gå med i gruppen':members?'+ Skriv i gruppen':current?'+ Svara':section25==='Biljetter'?'+ Lägg ut biljett':'+ Skriv inlägg'");
 replace("composerTitle710.textContent=members?'Skriv i gruppen':current?'Svara i tråden':'Skriv ett inlägg';","const ticket711=section25==='Biljetter'||current?.topic==='Biljetter'||(!current&&topic710.value==='Biljetter');\n  composerTitle710.textContent=members?'Skriv i gruppen':current?'Svara i tråden':ticket711?'Lägg ut din biljett':'Skriv ett inlägg';");
 replace("body710.placeholder=current?'Vad tycker du? Skriv här…':'Skriv ditt inlägg här…';","if(ticket711)hint710.textContent=current?'Svara här, utan att dela personliga uppgifter eller biljettdetaljer.':'Beskriv biljetten. Överlåtelse och betalning görs via arrangörens officiella tjänst, om den finns.';\n  headline710.placeholder=ticket711?'Match och datum (rubrik)':'Rubrik (valfri)';\n  body710.placeholder=ticket711&&!current?'Antal biljetter, sektion, pris och övrigt…':current?'Vad tycker du? Skriv här…':'Skriv ditt inlägg här…';");
 replace("submit710.textContent=current?'Skicka svar':'Publicera inlägg';","submit710.textContent=current?'Skicka svar':ticket711?'Publicera biljettannons':'Publicera inlägg';");
 replace("body710.oninput=()=>{length710.textContent=body710.value.length+' / 400';err710.textContent=''};","body710.oninput=()=>{length710.textContent=body710.value.length+' / 400';err710.textContent=''};\n topic710.onchange=()=>drawComposer710(roots.get(scope),teams.includes(scope),roots.get(scope)?.isGroup);");
 replace("E('small','Tillgång, priser och regler bestäms av arrangören. Köp och försäljning sker hos leverantören, inte i Insider.',sell);","E('small','Tillgång, priser och regler bestäms av arrangören. Köp och försäljning sker hos leverantören, inte i Insider.',sell);\n btn(sell,'Sälj din biljett i forumet →',openTicketForum711).className='ticketForum711';");
 return html;
}
