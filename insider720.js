import {HOCKEY_ENGINE_SOURCE720} from './hockeyEngineSource720.js';
const css720=String.raw`
.shoot21 .hockey720-header{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px 12px 8px}
.shoot21 .hockey720-header b{color:#ffda8b;font-size:13px;letter-spacing:.08em}
.shoot21 .hockey720-header button{border:1px solid #ffffff36;min-width:55px}
.shoot21 .hockey720-score{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:0 10px 8px}
.hockey720-score>div{background:#ffffff0b;border:1px solid #ffffff1a;border-radius:8px;padding:5px 3px;text-align:center}
.hockey720-score strong{display:block;color:white;font-size:19px;font-variant-numeric:tabular-nums;line-height:1.15}
.hockey720-score small{display:block;color:#b5c9da;font-size:10px;font-weight:650}
.shoot21 .hockey720-controls{display:flex;gap:7px;flex-wrap:wrap;padding:9px 10px 5px}
.shoot21 .hockey720-controls button{flex:1;min-width:110px;padding:10px 8px;border:1px solid #ffffff26;font-weight:750}
.shoot21 .hockey720-controls button:first-child{color:#102338;background:#ffda8b;border-color:#ffda8b}
.shoot21 .hockey720-controls button:disabled{opacity:.55}
.shoot21 .hockey720-help{padding:7px 10px 2px;color:#d4e4ee;line-height:1.4;font-size:11.5px;text-align:center;min-height:33px}
.shoot21 .hockey720-record{margin:5px 10px 9px;padding:8px 10px;border:1px solid #ffffff23;border-radius:8px;background:#ffffff09;color:#d7e6f4;font-size:12px;line-height:1.4;text-align:left!important}
.shoot21 .hockey720-record[data-win=true]{border-color:#ffda8b;background:#ffda8b20;color:#ffdf9a}
.shoot21 .hockey720-record button{margin:5px 4px 0 0;border:1px solid #ffffff36}
.shoot21 .hockey720-board{margin:0 10px 12px;border:1px solid #ffffff23;border-radius:8px;padding:0 8px}
.hockey720-board summary{padding:9px 2px;color:#f7d88e;font-size:13px;cursor:pointer}
.hockey720-table{width:100%;border-collapse:collapse;font-size:12px;table-layout:auto}
.hockey720-table th,.hockey720-table td{padding:6px 4px;color:#e5f1fb;text-align:left;border-bottom:1px solid #ffffff18;overflow-wrap:anywhere}
.hockey720-table th{color:#b5c9da;font-size:10px}
.hockey720-table td:nth-child(3),.hockey720-table td:nth-child(4),.hockey720-table th:nth-child(3),.hockey720-table th:nth-child(4){text-align:right;font-variant-numeric:tabular-nums}
.hockey720-board p{font-size:11.5px;color:#b5c9da;margin:6px 0 9px}
.shoot21 .hockey720-inner[hidden]{display:none!important}
`;
const client720=String.raw`
function shoot21(host,code){
 if(host.dataset.team===code)return;
 clear(host);host.dataset.team=code;
 const [base,trim]=TEAMS[code],jersey='#'+base,edge='#'+trim,nums=['17','91','26'];
 const header=E('div','',host);header.className='hockey720-header';E('b','Straffjakten · '+code,header);
 const inner=E('div','',host);inner.className='hockey720-inner';
 const fold=btn(header,'Dölj',()=>{inner.hidden=!inner.hidden;fold.textContent=inner.hidden?'Spela':'Dölj';if(!inner.hidden){last=0;frame(performance.now())}});
 const scores=E('div','',inner);scores.className='hockey720-score';const values={};
 for(const [key,name] of [['goals','Mål'],['misses','Missar'],['assists','Assist'],['level','Nivå']]){
  const cell=E('div','',scores);values[key]=E('strong','0',cell);E('small',name,cell);
 }
 const canvas=E('canvas','',inner),c=canvas.getContext('2d');canvas.width=1080;canvas.height=672;canvas.tabIndex=0;
 canvas.ariaLabel='Straffjakten. Svep pucken mot mål eller tryck i mål. Passa med 1, 2 eller 3. Piltangenter siktar, skift och pilar flyttar pucken. Mellanslag skjuter, S skjuter slagskott.';
 c.scale(3,3);
 const control=E('div','',inner);control.className='hockey720-controls';
 const startBtn=btn(control,'Starta · topplista',()=>start(true));
 const practiceBtn=btn(control,'Träna',()=>start(false));
 const help=E('div','Tre missar avslutar omgången. Passa genom att trycka på en medspelare.',inner);help.className='hockey720-help';help.role='status';
 const rec=E('div','',inner);rec.className='hockey720-record';rec.role='status';
 const recordText=E('div','Personligt rekord: –',rec),saveText=E('div','Spela med gästprofil för att spara ditt smeknamn och rekord på den offentliga topplistan.',rec);
 const profileBtn=btn(rec,'Forum · gästprofil',()=>nav22('Forum'));const retryBtn=btn(rec,'Försök spara igen',()=>saveScore());retryBtn.hidden=true;
 const board=E('details','',inner);board.className='hockey720-board';const summary=E('summary','Topplista · alla lag',board),list=E('div','',board);
 E('p','Topp 10 · mål först, assist vid lika mål. Ditt forumsnamn visas offentligt.',board);
 let engine=createHockey720(1),active=false,ranked=false,runId='',moves=[],personal=null,practiceBest=0,last=0,handle=0,lag=0,drag=null,aim=180,busy=false,saving=false,needSave=false,gen=0,recordShown='',boardLoaded=false;
 try{practiceBest=Math.max(0,Number(localStorage.hockey720Practice)||0)}catch{}
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const round=n=>Math.round(n);const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*360/r.width,(e.clientY-r.top)*224/r.height]};
 const words=(t,x,y,size,color)=>{c.font='900 '+size+'px system-ui';c.textAlign='center';c.fillStyle=color;c.fillText(t,x,y)};
 function box(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function oval(x,y,w,h,color){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()}
 const ice=c.createLinearGradient(0,0,0,224);ice.addColorStop(0,'#bfd7e2');ice.addColorStop(1,'#f6fcff');
 async function request(op,fields={}){
  const res=await fetch('/api/hockey-score',op?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,...fields}),signal:AbortSignal.timeout(10000)}:{signal:AbortSignal.timeout(10000)});
  const d=await res.json();if(!res.ok)throw Error(d.error||'Topplistan svarar inte.');return d;
 }
 function status(){
  const g=engine.g,d=engine.difficulty();
  values.goals.textContent=g.goals;values.misses.textContent=g.misses+'/3';values.assists.textContent=g.assists;values.level.textContent=d.level;
  const text=!active?'Tre missar avslutar omgången. Tryck Starta eller Träna.':g.phase==='over'?'Omgången är slut · '+g.goals+' mål, '+g.assists+' assist. Spela igen!':g.message||'Tryck på en medspelare för passning · Svep pucken eller tryck i mål.';
  if(help.textContent!==text&&!drag)help.textContent=text;
 }
 function display(data){
  const leaders=data.leaders||[];
  personal=data.personal||null;
  if(data.profile){profileBtn.hidden=true;recordText.textContent='Personligt rekord · '+(personal?.goals||0)+' mål'+(personal?' · '+personal.assists+' assist':'')+' · '+data.profile}
  else {profileBtn.hidden=false;recordText.textContent='Träningsrekord på enheten · '+practiceBest+' mål'}
  summary.textContent='Topplista · '+(leaders.length?leaders[0].goals+' mål i topp':'inga rekord ännu');
  clear(list);
  if(!leaders.length){E('p','Bli först att sätta ett rekord!',list);return}
  const table=E('table','',list);table.className='hockey720-table';
  const head=E('tr','',E('thead','',table));for(const n of ['#','Spelare','Mål','Assist'])E('th',n,head);
  const body=E('tbody','',table);
  for(const [i,x] of leaders.entries()){
   const row=E('tr','',body);E('td',String(i+1),row);E('td',x.nick+' · '+x.team,row);E('td',String(x.goals),row);E('td',String(x.assists),row);
  }
 }
 async function refresh(){const version=gen;try{const data=await request();if(host.isConnected&&version===gen)display(data)}catch(e){if(!list.childNodes.length)E('p',e.message,list)}}
 board.ontoggle=()=>{if(board.open)refresh()};
 const newBest=()=>engine.g.goals>(personal?.goals||0)||engine.g.goals>0&&engine.g.goals===(personal?.goals||0)&&engine.g.assists>(personal?.assists||0);
 async function saveScore(){
  if(!ranked||!runId||!newBest())return;
  if(saving){needSave=true;return}
  saving=true;needSave=false;retryBtn.hidden=true;
  const thisGen=gen,tick=engine.g.tick,log=moves.filter(x=>x[0]<tick).map(x=>x.slice()),id=runId;
  saveText.textContent='Verifierar och sparar rekord…';
  try{
   const data=await request('save',{run:id,tick,moves:log});
   if(thisGen!==gen)return;
   display(data);
   if(data.newHighscore||data.newPersonal){rec.dataset.win='true';recordShown=data.newHighscore?'NY HIGHSCORE!':'NYTT PERSONLIGT REKORD!';saveText.textContent=recordShown+' · '+data.goals+' mål.'}
   else saveText.textContent='Rekordet är sparat.';
  }catch(e){if(thisGen===gen){saveText.textContent='Rekordet kunde inte sparas: '+e.message;retryBtn.hidden=false;needSave=false}}
  finally{if(thisGen===gen){saving=false;if(needSave){needSave=false;saveScore()}}}
 }
 async function start(wantsRanked){
  if(busy||saving)return;
  if(active&&engine.g.phase!=='over'&&engine.g.goals>0&&!confirm('Starta en ny omgång? Sparade rekord ligger kvar.'))return;
  busy=true;startBtn.disabled=practiceBtn.disabled=true;const thisGen=++gen;
  let seed=(Math.random()*4294967296)>>>0,data=null;
  try{
   if(wantsRanked){
    saveText.textContent='Ansluter till topplistan…';
    try{data=await request('start',{team:code});if(!host.isConnected||thisGen!==gen)return;display(data)}catch(e){saveText.textContent=e.message+' Träna utan topplista eller försök igen.';return}
    if(!data.ranked){saveText.textContent='Skapa en gästprofil i forumet för topplistan. Du kan träna utan profil.';profileBtn.hidden=false;return}
    seed=data.seed;
   }
   ranked=!!data?.ranked;runId=data?.run||'';moves=[];engine=createHockey720(seed);active=true;drag=null;aim=180;lag=0;recordShown='';rec.dataset.win='false';retryBtn.hidden=true;
   saveText.textContent=ranked?'Rekord sparas automatiskt när du slår ditt tidigare resultat.':'Träning · rekord sparas på denna enhet, inte på topplistan.';
   if(!ranked)recordText.textContent='Träningsrekord på enheten · '+practiceBest+' mål';
   startBtn.textContent='Ny omgång · topplista';practiceBtn.textContent='Träna';status();canvas.focus({preventScroll:true});
  }finally{if(thisGen===gen){busy=false;startBtn.disabled=practiceBtn.disabled=false}}
 }
 function input(kind,a,b){
  if(!active||busy||engine.g.phase==='over')return false;
  a=round(a);if(b!==undefined)b=round(b);if(!engine.action(kind,a,b))return false;
  status();
  if(ranked){
   const log=b===undefined?[engine.g.tick,kind,a]:[engine.g.tick,kind,a,b],prev=moves[moves.length-1];
   if(kind==='m'&&prev?.[0]===log[0]&&prev[1]==='m')moves[moves.length-1]=log;else moves.push(log);
  }
  return true;
 }
 function teammateAt(x,y){const g=engine.g;return g.players.findIndex((p,j)=>j!==g.carrier&&Math.hypot(x-p.x,y-(p.y+25))<30)}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||!active||busy)return;
  const g=engine.g,[x,y]=point(e);
  if(g.phase==='pass'||g.phase==='rush'){if(y<79){input('s',clamp(x,15,345),735);return}const j=teammateAt(x,y);if(j>=0)input('p',j);return}
  if(g.phase!=='ready')return;
  const j=teammateAt(x,y);if(j>=0&&Math.hypot(x-g.puck.x,y-g.puck.y)>21){input('p',j);return}
  if(y<79){input('s',clamp(x,15,345),590);return}
  if(Math.hypot(x-g.puck.x,y-g.puck.y)>38)return;
  drag={x,y,offset:x-g.puck.x,held:performance.now(),t:performance.now(),id:e.pointerId};canvas.setPointerCapture(e.pointerId);
 };
 function target(e){
  const [x,y]=point(e),dy=drag.y-y;
  if(dy<11&&Math.abs(x-drag.x)>3){input('m',clamp(x-drag.offset,32,328));drag.x=x;drag.t=performance.now();aim=clamp(x,100,260)}
  else if(dy>=11)aim=clamp(engine.g.puck.x+(x-drag.x)*103/Math.max(28,dy),15,345);
  return dy;
 }
 canvas.onpointermove=e=>{if(drag?.id===e.pointerId)target(e)};
 canvas.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;const dy=target(e),dt=performance.now()-drag.t,power=performance.now()-drag.held>=500;drag=null;
  if(dy>12)input('s',aim,power?850:clamp(dy*950/Math.max(50,dt),230,610));status();
 };
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId){drag=null;status()}};
 canvas.onkeydown=e=>{
  if(!active)return;
  const phase=engine.g.phase;
  if(['1','2','3'].includes(e.key)){e.preventDefault();input('p',Number(e.key)-1);return}
  if(e.key.toLowerCase()==='s'&&!e.repeat){e.preventDefault();input('s',aim,850);return}
  if(!['ArrowLeft','ArrowRight',' ','Enter'].includes(e.key))return;e.preventDefault();
  if((phase==='pass'||phase==='rush')&&e.key.startsWith('Arrow')){input('s',e.key==='ArrowLeft'?112:248,735);return}
  if(e.shiftKey&&e.key.startsWith('Arrow'))input('m',clamp(engine.g.targetX+(e.key==='ArrowLeft'?-16:16),32,328));
  else if(e.key.startsWith('Arrow'))aim=clamp(aim+(e.key==='ArrowLeft'?-10:10),15,345);
  else if(!e.repeat)input('s',aim,590);
 };
 function frame(t){
  cancelAnimationFrame(handle);
  if(!canvas.isConnected||inner.hidden)return;
  handle=requestAnimationFrame(frame);
  if(document.hidden||host.hidden||canvas.getBoundingClientRect().bottom<0||canvas.getBoundingClientRect().top>innerHeight){last=0;return}
  if(!boardLoaded){boardLoaded=true;refresh()}
  if(last&&t-last<16)return;
  const elapsed=last?Math.min(.10,(t-last)/1000):0;last=t;const g=engine.g,oldGoals=g.goals,oldPhase=g.phase;
  if(active&&!busy){lag+=elapsed;while(lag>=1/60&&g.phase!=='over'){engine.step();lag-=1/60}if(g.phase==='over')lag=0}
  if(g.goals>oldGoals){
   if(ranked)saveScore();else if(g.goals>practiceBest){practiceBest=g.goals;try{localStorage.hockey720Practice=String(practiceBest)}catch{};recordText.textContent='Träningsrekord på enheten · '+practiceBest+' mål';saveText.textContent='NYTT TRÄNINGSREKORD!';rec.dataset.win='true'}
  }
  if(g.phase==='over'&&oldPhase!=='over'&&ranked&&newBest())saveScore();
  if(g.phase!==oldPhase||g.goals!==oldGoals||last===0)status();
  draw(t);
 }
 function draw(t){
  const g=engine.g,diff=engine.difficulty(),sim=g.tick/60,shot=g.shot,celebrating=g.phase==='result'&&(g.message==='MÅL!'||g.message==='ASSIST!'),helmetProgress=(g.tick-g.helmetAt)/86,helmet=helmetProgress>=0&&helmetProgress<1;
  box(0,0,360,224,ice);box(0,214,360,4,'#98bcd9');
  for(let i=0;i<80;i++){c.strokeStyle='#4b86aa13';c.lineWidth=.6;c.beginPath();c.moveTo(i*71%360,i*53%224);c.lineTo(i*71%360+31,i*53%224+12*Math.sin(i));c.stroke()}
  box(0,0,360,18,'#18324a');box(0,18,360,3,'#ecb854');for(let i=0;i<32;i++)box(i*12,4,8,2,'#b1e6ff');
  oval(180,45,95,32,'#94cee5');box(0,43,360,2,'#ca4356');
  for(let x of [3,357]){oval(x,129,64,42,'#e59296');oval(x,129,62,40,'#e6f4fb');oval(x,129,9,5,'#ce6067')}
  box(98,8,164,37,'#d42d39',6);box(102,12,156,32,celebrating?'#ffbf52':'#526e83',3);
  for(let x=107;x<258;x+=6)box(x,12,1,31,'#eefaff88');for(let y=15;y<44;y+=5)box(102,y,156,1,'#eefaff88');
  words(code,180,112,26,'#16364c20');
  c.save();const save=shot?clamp((shot.fromY-g.puck.y)/Math.max(1,shot.fromY-43),0,1):0;
  c.translate(g.keeper,36+save*4);c.rotate(save*clamp((shot?.aim-g.keeper||0)*.003,-.2,.2));c.scale(diff.goalieRadius/30+save*.06,1-save*.15);
  oval(0,17,34,6,'#18314739');
  for(let j of [-1,1]){c.save();c.scale(j,1);c.rotate(-.23-save*.32);box(4,4,14,24,'#243444',3);box(5,5,12,21,'white',2);for(let i=0;i<3;i++)box(6,9+i*5,10,2,'#e75245');box(10,-6,19,12,'#25384f',4);box(20,-6,3,12,'#e75245');oval(29,0,6,8,'#1b2c42');c.restore()}
  box(-14,-14,28,26,'#25384f',6);box(-13,6,26,4,'#e75245');words('35',0,4,11,'white');oval(0,-16,10,11,'white');box(-8,-20,16,10,'#152438',4);for(let i=-5;i<8;i+=5)box(i,-19,1,9,'#bcd3de');box(-7,-15,14,1,'white');c.restore();
  for(const [index,b] of g.defenders.entries()){
   c.save();c.translate(b.x,b.y);c.rotate(.12*Math.cos(sim*5+index));const scale=.87+diff.backRadius*.012;c.scale(scale,scale);
   oval(0,14,24,5,'#12284135');
   for(const j of [-1,1]){c.save();c.scale(j,1);c.rotate(-.43);box(1,1,7,17,'#19324b',3);box(0,9,10,5,'#fff');box(2,15,12,4,'#102134',2);box(6,-9,12,9,'#bc3136',4);oval(16,-3,4,5,'#1d283a');c.restore()}
   box(-10,-13,20,20,'#ac2436',5);box(-10,3,20,3,'white');words(String([4,8,6,44][index]),0,1,11,'white');
   if(index===0&&helmet){oval(0,-15,8,8,'#e7b888');box(-7,-19,14,5,'#75472f',3);c.save();c.rotate(-.8);box(9,-20,10,8,'#bc3136',3);c.restore()}
   else{oval(0,-15,8,8,'#1c344b');box(-7,-16,14,4,'#a9d8e6',2)}
   c.strokeStyle='#203448';c.lineWidth=3;c.beginPath();c.moveTo(12,-10);c.lineTo(22,11);c.lineTo(13,13);c.stroke();c.restore();
  }
  for(const j of [0,1,2].sort((a,b)=>Number(a===g.carrier)-Number(b===g.carrier))){
   const p=g.players[j],activePlayer=j===g.carrier,receiver=g.pass?.receiver===j,phase=sim*7+j*2;
   const py=p.y+26+Math.cos(phase)*1.5;
   c.save();c.translate(p.x,py);oval(0,17,21,5,'#12284124');
   if(!activePlayer&&['ready','rush'].includes(g.phase)&&active){oval(0,0,22,22,'#ffffffaa');words('PASS',0,33,8,'#285579')}
   if(receiver)oval(0,0,23,23,'#ffe184a0');
   c.rotate(Math.sin(phase)*.07);
   for(const side of [-1,1]){c.save();c.scale(side,1);c.rotate(-.23+side*Math.sin(phase)*.19);box(1,3,8,15,'#152c41',3);box(1,10,8,5,jersey);box(1,12,8,2,edge);box(1,16,13,4,'#102236',2);box(3,20,10,1,'#7898ab');box(6,-10,11,10,jersey,4);box(12,-10,3,10,edge);oval(16,-5,4,5,'#14283d');c.restore()}
   box(-12,-12,24,21,jersey,5);box(-12,5,24,3,edge);words(nums[j],0,3,10,'white');oval(0,-14,10,9,'#112439');oval(0,-16,8,6,jersey);box(-1,-22,2,12,edge);
   const lift=activePlayer&&shot?-.45:activePlayer&&drag?clamp((t-drag.held)/500,0,1)*1.35:0;
   c.save();c.translate(15,-5);c.rotate(lift);c.strokeStyle='#27394a';c.lineWidth=3;c.beginPath();c.moveTo(-2,4);c.lineTo(-5,-21);c.lineTo(-15,-21);c.stroke();c.restore();c.restore();
  }
  if(celebrating){const progress=clamp(1-(g.resultUntil-g.tick)/(helmet?86:46),0,1);for(let j=0;j<20;j++)oval(180+Math.cos(j*2.4)*progress*155,36+Math.sin(j*2.4)*progress*72+98*progress*progress,2,3,j%2?edge:jersey)}
  if(helmet){const k=helmetProgress,hx=g.helmetX+100*k,hy=g.helmetY-15-160*k*(1-k);
   c.save();c.translate(hx,hy);c.rotate(k*Math.PI*4);oval(0,0,10,8,'#132b41');box(-8,-1,16,4,'#a9d8e6',2);c.restore();if(k>.63)words('5 MÅL!',180,75,18,'#a73b20')}
  if(['pass','rush'].includes(g.phase)){for(const x of [112,248]){oval(x,28,12,12,'#ffffffaa');oval(x,28,8,8,'#156c53');oval(x,28,4,4,'#fff')}}
  if(active&&g.phase==='ready'&&(drag||document.activeElement===canvas)){c.setLineDash([3,5]);c.strokeStyle='#1b617b';c.lineWidth=2;c.beginPath();c.moveTo(g.puck.x,g.puck.y);c.lineTo(aim,43);c.stroke();c.setLineDash([])}
  const {x,y}=g.puck,r=['pass','shot','rush'].includes(g.phase)?6:9;
  if(g.phase==='ready'){oval(x,y,20,20,jersey+'28');oval(x,y,15,15,'white')}
  if(drag){const charge=clamp((t-drag.held)/500,0,1);c.beginPath();c.arc(x,y,21,-Math.PI/2,charge*2*Math.PI-Math.PI/2);c.strokeStyle=charge===1?'#ee5020':'#eea30c';c.lineWidth=4;c.stroke()}
  oval(x,y+3,r+1,r*.78,'#06131e');oval(x,y,r,r*.75,'#344657');oval(x,y,r*.55,r*.42,'#182630');
  if(!active||g.phase==='over'){box(77,81,206,49,'#0e223bee',10);words(!active?'STRAFFJAKTEN':'OMGÅNGEN SLUT',180,99,15,'white');words(!active?'Spela tills du missat tre gånger':g.goals+' mål  ·  '+g.assists+' assist',180,116,10,'#ffda8b')}
  else if(g.phase==='result'){box(117,184,126,24,'#0e223bee',8);words(g.message,180,201,14,'white')}
 }
 status();draw(performance.now());frame(performance.now());
}
`;
export function enhance720(html){
 const start=html.indexOf('function shoot21('),end=html.indexOf('function rulesPayload717(',start);
 if(start<0||end<0||!html.includes('Version 7.19'))throw Error('Insider 7.20: spelmarkör saknas');
 html=(html.slice(0,start)+HOCKEY_ENGINE_SOURCE720+'\n'+client720+'\n'+html.slice(end)).replace('</style>',css720+'</style>').replace('Version 7.19','Version 7.20').replace('Avsluta medlemskapet och frigöra namnet?','Avsluta medlemskapet och frigöra namnet? Ditt spelrekord på topplistan tas också bort.');
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.20 driftfix: saknar markör '+from);html=html.replace(from,to)};
 // Defer Home-only schedule and odds fetching when the app opens directly on another tab.
 replace("wrap.className='band';","wrap.className='band';wrap.hidden=route22()!=='Hem';");
 replace("if(!band.hidden)requestAnimationFrame(focusGame9)","if(!band.hidden){band.refresh721?.();requestAnimationFrame(focusGame9)}");
 replace("update();prices9();let checked=Date.now();setInterval(()=>{if(!wrap.hidden&&!document.hidden)update()},180000);setInterval(()=>{let fast=quotes9?.games?.some(g=>Math.abs(Date.parse(g.commence_time)-Date.now()+5400000)<6300000);if(!wrap.hidden&&!document.hidden&&Date.now()-checked>=(fast?60000:300000)){checked=Date.now();prices9(!!fast)}},10000)","let checked=0,scheduledAt=0;wrap.refresh721=()=>{if(wrap.hidden||document.hidden)return;let now=Date.now(),fast=quotes9?.games?.some(g=>Math.abs(Date.parse(g.commence_time)-now+5400000)<6300000);if(!scheduledAt||now-scheduledAt>=180000){scheduledAt=now;update()}if(!checked||now-checked>=(fast?60000:300000)){checked=now;prices9(!!fast)}};wrap.refresh721();setInterval(wrap.refresh721,10000);document.addEventListener('visibilitychange',wrap.refresh721)");
 replace("pic.src='/shortcut/713/'+icon+'.webp';","pic.loading='lazy';pic.src='/shortcut/713/'+icon+'.webp';");
 return html;
}
