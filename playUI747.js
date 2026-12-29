// Match detail only: independent, stable scoreboard and compact team-coloured lineups.
// A report timestamp is never extrapolated into an official running match clock.
const css=String.raw`
.matchLineup747 .ice62{padding:7px 4px 5px;border-radius:22px;margin-bottom:5px}
.matchLineup747 .lane62{margin:0 auto 4px}
.matchLineup747 .shirt62{width:37px;height:33px;font-size:13px;color:var(--shirtText747,#fff)}
.matchLineup747 .skater62{gap:2px;min-width:0;padding:1px}
.matchLineup747 .skater62 span{font-size:11px;line-height:1.15;overflow-wrap:anywhere}
.matchLineup747 .skater62 small{font-size:10px}
.matchLineup747 .bench11{gap:5px;grid-template-columns:repeat(3,minmax(0,1fr))}
.matchLineup747 .units62{gap:4px;margin:5px 0}
.matchLineup747 .units62 button,.matchLineup747 .teamTabs747 button{min-height:33px;padding:4px 8px;font-size:12px}
.matchLineup747 h3{margin:7px 0 4px;font-size:14px}
.matchLineup747 .teamTabs747{display:flex;gap:5px;margin:4px 0 7px}
.matchLineup747 .teamTabs747 button{flex:1}
.matchLineup747 .kitNote748{display:block;font-size:11px;margin:2px 0 6px}
.matchScore747{position:relative;padding:10px;border:1px solid var(--line);border-radius:11px;margin:8px 0}
.matchScore747 h3{font-size:clamp(25px,7vw,35px);margin:5px 0;font-variant-numeric:tabular-nums}
.matchScore747 small{display:block;margin:3px 0}
.matchScore747 .goalBell739{position:absolute;right:9px;top:8px;min-width:40px;min-height:40px;border-radius:20px}
.matchScore747 .power739[hidden],.matchScore747 .goalBell739[hidden],.game739 [hidden]{display:none!important}
`;
const matchUI=String.raw`
function matchLineup747(d,g){
 const p=E('section','',d);p.className='matchLineup747';E('h3','Matchens laguppställningar',p);
 const tabs=E('div','',p);tabs.className='teamTabs747';
 const panel=E('div','',p);let selected=g.home.name,rosters=null,kits={},sameColor=false,loading=false;
 const buttons=new Map();
 function draw(){
  for(const [name,b] of buttons){b.classList.toggle('active',name===selected);b.setAttribute('aria-pressed',String(name===selected))}
  clear(panel);
  const own=TEAMS[CLUBS[selected]?.[0]],kit=kits[selected];
  // Use only match protocol's colour if available; otherwise use labelled club colours.
  const base=kit?.hex||'#'+(own?.[0]||'172e45');
  const trim='#'+(own?.[1]||'9babbb');
  const rgb=base.slice(1).match(/../g).map(x=>parseInt(x,16));
  const light=(rgb[0]*299+rgb[1]*587+rgb[2]*114)/1000>155;
  panel.style.setProperty('--club',base);panel.style.setProperty('--trim',trim);
  panel.style.setProperty('--shirtText747',light?'#162438':'#fff');
  const color=E('small',kit?'Matchprotokoll: '+kit.label+(sameColor?' · båda lagen har samma angivna färg':''):'Lagfärg · matchställ ej angivet',panel);
  color.className='kitNote748';color.title=kit?'Färg enligt Swehockeys laguppställning. Exakt design och eventuellt tröjbyte kan avvika.':'Visar lagets grundfärg, inte ett verifierat matchställ.';
  if(!rosters){text(panel,loading?'Hämtar uppställning…':'Uppställningen kunde inte hämtas.');return}
  if(!rosters[selected]){text(panel,'Ingen publicerad uppställning för '+selected+'.');return}
  formation62(panel,rosters[selected],selected);
  if(panel.lastElementChild?.tagName==='SMALL')panel.lastElementChild.remove();
  link(panel,'Officiell uppställning ↗','https://stats.swehockey.se/Game/Reports/OfficialLineup/'+g.matchId)
 }
 for(const team of [g.home,g.away]){const b=btn(tabs,team.name,()=>{selected=team.name;draw()});buttons.set(team.name,b)}
 loading=true;draw();
 api('match-lineup?id='+g.matchId).then(v=>{if(!p.isConnected)return;if(v.matchId!==String(g.matchId)||v.home!==g.home.name||v.away!==g.away.name)throw Error('Fel match');rosters=v.teams;kits=v.kits||{};sameColor=!!v.sameColor;loading=false;draw()}).catch(async()=>{if(!p.isConnected)return;try{rosters=await api('lines?id='+g.matchId)}catch{}if(!p.isConnected)return;loading=false;draw()})
}
function modal(g){
 const initial={...g},starts=Date.parse(g.date);let timer=null,busy=false,done=false;
 let d=E('dialog','',document.body);d.onclose=()=>{clearInterval(timer);d.remove()};btn(d,'Stäng ×',()=>d.close());openDialog740(d);
 E('small',date(g.date),d);E('h2',g.home.name+' – '+g.away.name,d);
 const live=E('section','',d);live.className='matchScore747';
 const status=E('small','',live),score=E('h3','',live),clock=E('small','',live),power=E('div','',live);power.className='power739';
 const feedback=E('small','',live);feedback.role='status';
 const bell=g.matchId?bell739(live,initial,feedback):null;
 if(bell)bell.hidden=true;
 const stamp=E('small','',live);const events=E('details','',live);events.className='events739';const summary=E('summary','Matchhändelser',events),rows=E('div','',events);events.hidden=true;
 let eventKey='';
 function paint(v,failed=false){
  const phase=v.phase||(v.hs!=null?'unknown':starts>Date.now()?'scheduled':'unknown');
  score.textContent=v.hs!=null?v.hs+' – '+v.as:'–';
  status.textContent=phase==='scheduled'?'Kommande match':matchStatus738(v);
  clock.textContent=v.clock?'Senast rapporterad matchtid: '+v.clock:v.events?.[0]?.clock?'Senaste registrerade händelse: '+v.events[0].clock:'';
  power.hidden=!(v.advantage&&phase==='playing');if(!power.hidden){const team=v.advantage.penalized===v.home.id?v.away:v.home;power.textContent='Powerplay '+team.name+' · utvisning till '+v.advantage.until}
  if(bell)bell.hidden=phase==='final'||!/^\d{7}$/.test(v.matchId)||starts-Date.now()>6*3600000||Date.now()-starts>5*3600000;
  stamp.textContent=failed?'Matchkälla otillgänglig · senaste sparade uppgifter':v.reportedAt?'Matchrapport '+date(v.reportedAt)+' · Swehockey':'';
  if(failed){status.textContent='Senast sparade matchuppgifter';power.hidden=true}
  const key=JSON.stringify(v.events||[]);events.hidden=!v.events?.length;
  if(key!==eventKey){eventKey=key;clear(rows);for(const e of (v.events||[]).slice(0,15)){const r=E('div','',rows);r.className='event739';E('small',e.clock,r);E('span',(e.kind==='goal'?'Mål '+e.hs+'–'+e.as:e.kind==='penalty'?'Utvisning '+e.minutes+' min':'Spelavbrott')+' · '+e.team+(e.player?' · '+e.player:''),r)}}
  if(phase==='final')done=true;
 }
 paint(initial);
 if(starts>Date.now())nextGame(g,d);
 if(g.matchId){matchLineup747(d,g);matchExtra79(d,g)}
 else if(g.sourceUrl)link(d,'Fler matchuppgifter ↗',g.sourceUrl);
 async function refresh(){
  if(!d.isConnected||!d.open||document.hidden||busy||done||!/^\d{7}$/.test(g.matchId)||Date.now()-starts>5*3600000||starts-Date.now()>6*3600000)return;
  busy=true;
  try{const data=await api('match-live?match='+encodeURIComponent(g.matchId));if(!d.isConnected)return;
   if(data.game){const v=data.game;if(v.hs===null&&initial.hs!=null&&v.phase!=='scheduled'){paint(initial,true)}else{Object.assign(initial,v);paint(initial)}}
  }catch{if(d.isConnected)paint(initial,true)}finally{busy=false}
 }
 if(DATA_APPROVED747){refresh();timer=setInterval(()=>{if(!d.isConnected){clearInterval(timer);return}refresh()},10000)}
}
`;
export function enhance747(h,dataApproved){
 const a=h.indexOf('function modal(g){'),b=h.indexOf('async function matchBand(){',a);
 if(a<0||b<0)throw Error('7.39.7: matchvy saknas');
 return (h.slice(0,a)+matchUI.replace('DATA_APPROVED747',String(dataApproved))+h.slice(b)).replace('</style><header>',css+'</style><header>');
}
