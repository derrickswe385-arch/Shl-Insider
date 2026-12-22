// 7.10: visual polish and an inline forum composer. No changes to forum storage.
const css = String.raw`
header{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,auto);align-items:center;gap:14px;padding-top:14px;padding-bottom:14px}
header .brand710{display:flex;align-items:center;gap:13px;min-width:0}
header .brand710>img{flex:none;margin:0;width:51px;height:51px}
header .brand710>div{flex:1;min-width:0}
header h1,.intro-wrap .wordmark710{display:flex;align-items:center;gap:.32em;white-space:nowrap;line-height:1.13;font-weight:950;letter-spacing:-.7px;color:white}
header h1{font-size:clamp(19px,4.7vw,29px);margin:0}
header h1 .insiderText710,.intro-wrap .wordmark710 .insiderText710{display:inline-flex;align-items:center;gap:.12em}
header .brand710 small{display:block;color:#c5d5e5;margin-top:3px;font-size:11px;letter-spacing:.035em}
.inside79,.intro-wrap .inside79{display:inline-grid;place-items:center;box-sizing:border-box;width:1em;height:1em;border:1.7px solid currentColor;border-radius:50%;font-size:.77em;line-height:1;font-family:inherit;font-weight:950;font-style:italic;letter-spacing:0;color:var(--trim,#e7c56d);margin:0;-webkit-text-stroke:0}
.intro-wrap .wordmark710{justify-content:center;letter-spacing:-1px;gap:.3em;text-shadow:0 2px 6px #0008}
.intro-wrap .inside79{color:#e7c56d;border-width:2px}
header .toolbar710{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;min-width:0}
header .toolbar710 .pick9{margin:0;max-width:none;min-width:0}
header .toolbar710 select,header .toolbar710 button{box-sizing:border-box;height:40px;min-height:40px;margin:0;border-radius:9px;white-space:nowrap;float:none;font-size:13px}
header .toolbar710 #team{width:100%;max-width:none;padding:7px 10px;background:#102039}
header .toolbar710 #theme79{width:auto;max-width:none;min-width:67px;padding:5px 7px;background:#19394b;color:#fff;border:1px solid #8da7b7}
header .toolbar710 #share61{color:#fff;background:#102b40;border:1px solid #a8bccc;padding:5px 10px;font-weight:700}
header .toolbar710 #theme79:focus-visible,header .toolbar710 #share61:focus-visible{outline:2px solid var(--trim);outline-offset:3px}
.shortcuts79{gap:7px;margin:12px 0}
.shortcuts79 button{min-height:76px;padding:7px 3px 8px;gap:3px;border-radius:11px;background:linear-gradient(180deg,#fff,#f8fbfd);box-shadow:0 2px 4px #172b4210;font-weight:750}
.shortcuts79 .symbol710{width:35px;height:35px;display:block;object-fit:contain;filter:drop-shadow(0 2px 2px #1a304026);flex:none}
.shortcuts79 button>span{display:block;line-height:1.15;text-align:center;overflow-wrap:normal}
:root[data-theme79=dark] .shortcuts79 button{background:linear-gradient(160deg,#2c4056,#203044);border-color:#45617b}
:root[data-theme79=dark] .shortcuts79 .symbol710{filter:drop-shadow(0 2px 2px #0006)}
.composer710{display:block;background:var(--surface79,#fff);border:1px solid var(--line);border-radius:11px;margin:12px 0 0;padding:13px;box-shadow:0 1px 5px #152b4114;scroll-margin:12px 0 94px}
.composer710[hidden],.composer710 [hidden]{display:none!important}
.composer710 h3{margin:0 0 4px;font-size:16px}
.composer710 .hint710{display:block;margin-bottom:9px;color:var(--muted)}
.composer710 form{display:grid;gap:8px}
.composer710 .fields710{display:grid;gap:7px;grid-template-columns:repeat(2,minmax(0,1fr))}
.composer710 .fields710>*{min-width:0;width:100%;font-size:14px;padding:8px}
.composer710 .fields710 .headline710{grid-column:1/-1}
.composer710 textarea{display:block;width:100%;min-height:92px;resize:vertical;font:inherit;line-height:1.5;padding:11px;color:var(--ink);background:var(--surface79,#fff);border:1px solid #aebdcb;border-radius:8px}
.composer710 textarea:focus{outline:2px solid color-mix(in srgb,var(--club) 58%,#689db9);outline-offset:1px}
.composer710 .foot710{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between}
.composer710 .foot710 button,.composer710 .join710{background:#193854;color:white;border:1px solid #193854;border-radius:8px;padding:9px 13px;min-height:41px;font-size:14px;font-weight:750}
.composer710 button:disabled{opacity:.55;cursor:not-allowed}
.composer710 .feedback710{display:block;overflow-wrap:anywhere;font-size:13px;margin:0}
:root[data-theme79=dark] .composer710{background:#192737;border-color:#40546c}
:root[data-theme79=dark] .composer710 textarea{background:#213447;border-color:#53697f;color:#edf4fc}
:root[data-theme79=dark] .composer710 .foot710 button,:root[data-theme79=dark] .composer710 .join710{background:#315c7b;border-color:#84b1cf;color:#fff}
@media(max-width:650px){
 header{grid-template-columns:minmax(0,1fr);gap:12px;padding:13px 15px 12px}
 header .brand710>img{width:44px;height:44px}
 header .toolbar710{width:100%;gap:8px}
 header .toolbar710 select,header .toolbar710 button{height:39px;min-height:39px}
 header .toolbar710 #team{padding:6px 7px}
 header .toolbar710 #share61{padding:5px 9px}
 .shortcuts79{gap:6px}
 .shortcuts79 button{min-height:69px;padding:6px 2px;gap:3px;font-size:11px}
 .shortcuts79 .symbol710{width:32px;height:32px}
 .composer710{padding:11px}
 .composer710 .fields710{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
}
@media(max-width:350px){header .toolbar710{gap:5px}header .toolbar710 #theme79{min-width:60px;font-size:12px}header .toolbar710 #share61{padding:5px 7px;font-size:12px}.shortcuts79 button{font-size:10px}.shortcuts79 .symbol710{width:29px;height:29px}}
`;

const composer = String.raw`
 const composer710=E('section','',main);composer710.className='composer710';composer710.hidden=true;
 const composerTitle710=E('h3','Skriv inlägg',composer710),hint710=E('small','',composer710);hint710.className='hint710';
 const join710=btn(composer710,'Gå med i gruppen',()=>{});join710.className='join710';join710.hidden=true;
 const form710=E('form','',composer710);form710.noValidate=true;
 const fields710=E('div','',form710);fields710.className='fields710';
 const nick710=E('input','',fields710);nick710.ariaLabel=nick710.placeholder='Smeknamn';nick710.maxLength=20;nick710.autocomplete='nickname';
 const club710=E('select','',fields710);club710.ariaLabel='Klubbtråd';options(club710,teams,fav);
 const topic710=E('select','',fields710);topic710.ariaLabel='Kategori';for(const t of topics25)E('option',t,topic710).value=t;
 const headline710=E('input','',fields710);headline710.className='headline710';headline710.ariaLabel=headline710.placeholder='Rubrik (valfri)';headline710.maxLength=85;
 const body710=E('textarea','',form710);body710.ariaLabel='Ditt inlägg';body710.placeholder='Skriv ditt inlägg här…';body710.maxLength=400;
 const foot710=E('div','',form710);foot710.className='foot710';
 const length710=E('small','0 / 400',foot710),submit710=E('button','Publicera inlägg',foot710);submit710.type='submit';submit710.className='active';
 const err710=E('p','',composer710);err710.className='feedback710';err710.role='status';
 let context710='',target710=null,active710=false,pending710=false;
 try{nick710.value=localStorage.fanName||''}catch{}
 body710.oninput=()=>{length710.textContent=body710.value.length+' / 400';err710.textContent=''};
 function drawComposer710(current,club,members){
  const show710=!board&&scope!=='mine'&&section25!=='Grupper'&&(!scope.includes('|')||!!current);
  composer710.hidden=!show710;active710=show710;if(!show710)return;
  const view=JSON.stringify([scope,section25,current?.key||'']);
  if(view!==context710){
   context710=view;body710.value=headline710.value='';length710.textContent='0 / 400';err710.textContent='';
   club710.value=club?scope:fav;topic710.value=topics25.includes(section25)?section25:'Allmänt';
  }
  target710=current||null;
  if(memberName)nick710.value=memberName;
  nick710.readOnly=!!memberName;
  club710.hidden=!!current||club;topic710.hidden=!!current||topics25.includes(section25);headline710.hidden=!!current;
  composerTitle710.textContent=members?'Skriv i gruppen':current?'Svara i tråden':'Skriv ett inlägg';
  hint710.textContent=members&&!current.joined?'Gå med för att kunna skriva i gruppen.':current?'Skriv under diskussionen.':club?'Starta en ny diskussion i '+scope+'.':'Starta en ny diskussion.';
  body710.placeholder=current?'Vad tycker du? Skriv här…':'Skriv ditt inlägg här…';
  submit710.textContent=current?'Skicka svar':'Publicera inlägg';
  join710.hidden=!(members&&!current.joined);
  join710.onclick=async()=>{if(!current||pending710)return;join710.disabled=true;await send(current.team,{action:'join',id:current.id},()=>{draw();if(!body710.disabled)body710.focus()},err710);join710.disabled=false};
  body710.disabled=submit710.disabled=!!(members&&!current.joined)||pending710;
  for(const field of fields710.children)field.disabled=!!(members&&!current.joined)||pending710;
 }
 function focusComposer710(){
  if(!active710||composer710.hidden)return compose(false);
  composer710.scrollIntoView({block:'end',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  if(!join710.hidden)join710.focus({preventScroll:true});else (nick710.value.trim()?body710:nick710).focus({preventScroll:true});
 }
 form710.onsubmit=async ev=>{
  ev.preventDefault();if(!active710||pending710||body710.disabled)return;
  if(!nick710.value.trim()||!body710.value.trim()){err710.textContent='Fyll i smeknamn och inlägg.';(nick710.value.trim()?body710:nick710).focus();return}
  if(sending){err710.textContent='Vänta tills föregående åtgärd är klar.';return}
  const view=context710,root=target710,team=root?.team||(teams.includes(scope)?scope:club710.value),nick=nick710.value.trim();
  const payload={action:'post',id:root?.id||0,newGroup:false,topic:topic710.value,headline:root?'':headline710.value.trim(),nick,body:body710.value};
  pending710=true;submit710.disabled=true;body710.disabled=true;for(const f of fields710.children)f.disabled=true;
  await send(team,payload,()=>{
   try{localStorage.fanName=nick}catch{}
   if(context710===view){body710.value=headline710.value='';length710.textContent='0 / 400';mode='Senaste';sort.value='standard';search.value='';limit=30}
   draw();
   if(context710===view&&!composer710.hidden)err710.textContent='Inlägget har publicerats.';
  },err710);
  pending710=false;if(top.isConnected)drawComposer710(roots.get(scope),teams.includes(scope),roots.get(scope)?.isGroup);
 };
`;

export function enhance710(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.10: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css+'</style>');
 const start=html.indexOf('<header>'),end=html.indexOf('</header>',start);
 if(start<0||end<0)throw Error('Insider 7.10: sidhuvud saknas');
 const brand='SHL <span class="insiderText710"><i class="inside79" aria-hidden="true">I</i>NSIDER</span>';
 html=html.slice(0,start)+'<header><div class="brand710"><img src="/icon.png?v=54" alt="SHL Insider"><div><h1 aria-label="SHL Insider">'+brand+'</h1><small>Version 7.10</small></div></div><div class="toolbar710"><div class="pick9"><select id="team" aria-label="Favoritlag"></select></div><select id="theme79" aria-label="Färgtema" title="Färgtema"><option value="auto">Auto</option><option value="dark">Mörkt</option><option value="light">Ljust</option></select><button id="share61" aria-label="Dela SHL Insider">Dela ↗</button></div></header>'+html.slice(end+9);
 replace("E('h2','SHL INSIDER',wrap);","let brand710=E('h2','',wrap);brand710.className='wordmark710';brand710.ariaLabel='SHL Insider';brand710.innerHTML="+JSON.stringify(brand)+";");
 replace("'Biljetter','Skitbraket','Outsider'].find","'Biljetter','Skitbraket','Outsider','Ikväll'].find");
 replace('Outsider:outsider79}[p])()', 'Outsider:outsider79,Ikväll:tonight710}[p])()');
 replace("===location.hash)||'Hem'","===location.hash||'#'+encodeURIComponent(t.toLowerCase())===location.hash)||'Hem'");
 replace("'/#'+t.toLowerCase()","'/#'+encodeURIComponent(t.toLowerCase())");
 replace("['🏒','Ikväll',()=>scroll79('today79')]","['hockey','Ikväll',()=>nav22('Ikväll')]");
 for(const [old,key] of [['📰','news'],['👕','shirt'],['📊','stats'],['🎧','media'],['💬','forum'],['🔔','bell'],['🎟','ticket'],['🔥','fire'],['🌍','globe'],['🥅','goal']])replace("['"+old+"',","['"+key+"',");
 replace("E('span',icon,b).className='symbol79';E('span',name,b)}\n const today=", "const pic=E('img','',b);pic.src='/shortcut/710/'+icon+'.webp';pic.alt='';pic.className='symbol710';pic.width=35;pic.height=35;E('span',name,b)}\n}\nfunction tonight710(){\n const p=main;btn(p,'← Hem',()=>nav22('Hem'));\n const today=");
 replace('if(!loading&&r===rev)todayDraw79?.(d);','');
 replace("let todayDraw79=null;","");
 replace("todayDraw79=draw;schedule()", "schedule()");
 replace("const more=btn(main,'Visa fler inlägg',()=>{limit+=30;draw()})","const more=btn(main,'Visa fler inlägg',()=>{limit+=30;draw()})\n"+composer);
 replace("clear(list);clear(context);count.textContent='';prefs.hidden=tools.hidden=more.hidden=category.hidden=filters.hidden=intro.hidden=true","clear(list);clear(context);count.textContent='';composer710.hidden=true;active710=false;prefs.hidden=tools.hidden=more.hidden=category.hidden=filters.hidden=intro.hidden=true");
 replace("if(board){title.textContent='Forum';clear(context);more.hidden=true;boardView25();return}","drawComposer710(current,club,members);\n  if(board){title.textContent='Forum';clear(context);more.hidden=true;boardView25();return}");
 replace("write.onclick=()=>members&&!current.joined?send(current.team,{action:'join',id:current.id}):compose(false)","write.onclick=()=>members&&!current.joined?send(current.team,{action:'join',id:current.id}):focusComposer710()");
 replace("()=>r.isGroup&&!r.joined?go(x.root):compose(false,r)","()=>r.isGroup&&!r.joined?go(x.root):current?.key===r.key?focusComposer710():compose(false,r)");
 // Existing image credits are accessible from the settings page.
 replace("E('small','Appikon: Avicii Arena","E('small','Snabbvalsikoner: Microsoft Fluent Emoji (MIT).',cr);link(cr,'Fluent Emoji – licens','https://github.com/microsoft/fluentui-emoji/blob/main/LICENSE');E('small','Appikon: Avicii Arena");
 return html;
}
