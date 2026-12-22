// Fixed 60 Hz simulation. No browser APIs, network, randomness, or wall clock.
// The exact same function runs in the browser and when a ranked run is replayed.
export function createHockey720(seed){
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)),move=(x,to,step)=>x+clamp(to-x,-step,step);
 const dt=1/60,phase=(Number(seed)>>>0)/4294967296*Math.PI*2;
 const g={tick:0,goals:0,misses:0,assists:0,shots:0,phase:'ready',message:'',keeper:180,defenders:[],players:[],carrier:1,puck:{x:180,y:146},targetX:180,pass:null,shot:null,queued:null,rushTicks:0,passes:0,resultUntil:0,helmetAt:-1000,helmetX:180,helmetY:102};
 const MAX_TICKS=43200; // Twelve minutes of active play, no wall-clock idle-time score.
 function difficulty(){
  const n=g.goals;
  return {level:1+Math.floor(n/2),backs:n===0?0:n<3?1:n<6?2:n<10?3:4,
   goalieSpeed:Math.min(305,112+n*13),goalieRadius:Math.min(43,30+n*1.05),backSpeed:Math.min(160,48+n*6),backRadius:Math.min(20,12+n*.65)};
 }
 function ready(){
  g.phase='ready';g.message='';g.carrier=1;g.puck={x:180,y:146};g.targetX=180;g.players=[{x:64,y:131},{x:180,y:146},{x:296,y:131}];g.passes=0;g.pass=null;g.shot=null;g.queued=null;g.rushTicks=0;
 }
 ready();
 function finish(message,goal){
  if(g.phase==='result'||g.phase==='over')return;
  g.message=message;
  if(goal){g.goals++;if(g.passes)g.assists++;
   if(g.goals===5){const back=g.defenders[0];g.helmetAt=g.tick;g.helmetX=back?.x??180;g.helmetY=back?.y??93;}
  }else g.misses++;
  g.phase='result';g.resultUntil=g.tick+(g.goals===5&&g.helmetAt===g.tick?86:46);g.pass=null;g.shot=null;g.queued=null;
 }
 function fire(x,speed){
  if(!['ready','rush'].includes(g.phase))return false;
  const fromX=g.puck.x,fromY=g.puck.y;
  g.shots++;g.phase='shot';g.message=speed>=650?'Slagskott!':'';
  g.shot={fromX,fromY,aim:x,vx:(x-fromX)/Math.max(1,fromY-43)*speed,vy:-speed,power:speed>=650};
  return true;
 }
 function action(kind,a,b){
  if(g.phase==='over'||g.phase==='result'||!Number.isInteger(a))return false;
  if(kind==='m'){
   if(g.phase!=='ready'||a<32||a>328)return false;
   g.targetX=a;return true;
  }
  if(kind==='p'){
   if(!['ready','rush'].includes(g.phase)||a<0||a>2||a===g.carrier||g.passes>=8)return false;
   g.pass={fromX:g.puck.x,fromY:g.puck.y,receiver:a,ticks:0};g.phase='pass';g.message='Passning!';g.queued=null;return true;
  }
  if(kind==='s'){
   if(a<15||a>345||!Number.isInteger(b)||b<230||b>850)return false;
   if(g.phase==='pass'){g.queued={aim:a,speed:b};return true}
   return fire(a,b);
  }
  return false;
 }
 function hits(x0,y0,x1,y1,radius){
  for(const d of g.defenders){
   const dx=x1-x0,dy=y1-y0,len=dx*dx+dy*dy;
   const k=len?clamp(((d.x-x0)*dx+(d.y-y0)*dy)/len,0,1):0;
   if(Math.hypot(x0+dx*k-d.x,y0+dy*k-d.y)<radius)return d;
  }
  return null;
 }
 function step(){
  if(g.phase==='over')return;
  g.tick++;
  if(g.tick>=MAX_TICKS){g.phase='over';g.message='Tiden är slut!';return}
  const t=g.tick*dt,d=difficulty();
  if(g.phase==='result'){
   if(g.tick>=g.resultUntil){if(g.misses>=3){g.phase='over';g.message='Omgången är slut!'}else ready()}
   return;
  }
  // Opponents cover separate lanes, but track passes and the carrier within each lane.
  while(g.defenders.length<d.backs){
   const j=g.defenders.length;g.defenders.push({x:[180,70,290,180][j],y:[91,106,106,74][j]});
  }
  for(const [j,back] of g.defenders.entries()){
   const anchors=[180,68,292,180],ranges=[[77,283],[38,147],[213,322],[105,255]],anchor=anchors[j];
   const lead=g.phase==='shot'?g.puck.x:g.phase==='pass'?g.players[g.pass.receiver].x:g.puck.x;
   const dest=clamp(anchor+(lead-anchor)*(j===0?.85:.56)+18*Math.sin(t*(1.9+j*.31)+phase+j),...ranges[j]);
   back.x=move(back.x,dest,d.backSpeed*dt*(j===3?.82:1));
  }
  // Attackers skate to distinct open lanes and time runs toward the net, avoiding defenders.
  if(g.phase!=='shot'){
   const near=g.puck.x<120?0:g.puck.x>240?2:1,lanes=[65,180,295].filter((_,j)=>j!==near);
   const team=[0,1,2].filter(j=>j!==g.carrier).sort((a,b)=>a-b);
   for(const [i,j] of team.entries()){
    if(g.phase==='pass'&&g.pass.receiver===j)continue;
    const p=g.players[j],anchor=lanes[i],wave=Math.sin(t*(1.6+i*.22)+phase+j*1.8);
    let tx=clamp(anchor+wave*25,39,321),ty=clamp(134-24*Math.max(0,Math.sin(t*1.4+j*2+phase)),108,151);
    for(const back of g.defenders)if(Math.abs(back.x-tx)<37&&Math.abs(back.y-ty)<48){
     const dir=tx<back.x?-1:1;tx=clamp(tx+dir*25,34,326);ty=Math.max(ty,back.y+25);
    }
    p.x=move(p.x,tx,85*dt);p.y=move(p.y,ty,46*dt);
   }
  }
  if(g.phase!=='shot'){
   const k=180+42*Math.sin(t*(2.25+Math.min(g.goals,15)*.055)+phase)+8*Math.sin(t*3.1+phase)+(g.puck.x-180)*.09;
   g.keeper=move(g.keeper,clamp(k,112,248),d.goalieSpeed*dt);
  }
  if(g.phase==='ready'){
   g.puck.x=move(g.puck.x,g.targetX,265*dt);g.puck.y=146;
   Object.assign(g.players[g.carrier],g.puck);
  }else if(g.phase==='pass'){
   const q=g.pass,dest=g.players[q.receiver],x0=g.puck.x,y0=g.puck.y,dx=dest.x-x0,dy=dest.y-y0,dist=Math.hypot(dx,dy),delta=450*dt,k=dist?Math.min(1,delta/dist):1;
   g.puck.x+=dx*k;g.puck.y+=dy*k;q.ticks++;
   if(hits(x0,y0,g.puck.x,g.puck.y,d.backRadius*.88)){g.shots++;finish('Bruten pass!',false);}
   else if(k===1){g.carrier=q.receiver;g.passes++;g.phase='rush';g.rushTicks=0;g.pass=null;g.message='Peka i mål eller passa vidare!';if(g.queued){const next=g.queued;g.queued=null;fire(next.aim,next.speed)}}
   else if(q.ticks>90){g.shots++;finish('Bruten pass!',false)}
  }else if(g.phase==='rush'){
   g.rushTicks++;
   const p=g.players[g.carrier],x0=g.puck.x,y0=g.puck.y;
   let tx=g.puck.x;
   for(const back of g.defenders)if(Math.abs(back.x-g.puck.x)<34&&Math.abs(back.y-g.puck.y)<43)tx+=g.puck.x<back.x?-30:30;
   g.puck.x=move(g.puck.x,clamp(tx,55,305),92*dt);
   g.puck.y=Math.max(83,g.puck.y-37*dt);Object.assign(p,g.puck);
   if(hits(x0,y0,g.puck.x,g.puck.y,d.backRadius*.9)){g.shots++;finish('Pucken stulen!',false)}
   else if(g.rushTicks>=66)fire(g.keeper>180?112:248,735);
  }else if(g.phase==='shot'){
   const q=g.shot,x0=g.puck.x,y0=g.puck.y;
   const k=Math.min(dt,(y0-43)/(-q.vy));
   g.keeper=move(g.keeper,clamp(q.aim,111,249),d.goalieSpeed*k*(q.power?.65:1));
   g.puck.x+=q.vx*k;g.puck.y+=q.vy*k;
   if(hits(x0,y0,g.puck.x,g.puck.y,d.backRadius)){finish('Blockerat!',false)}
   else if(g.puck.y<=43.00001){
    const x=q.aim;g.puck.x=x;g.puck.y=43;
    if(Math.abs(x-180)>83)finish('Utanför!',false);
    else if(Math.abs(x-180)>74)finish('Stolpe!',false);
    else if(Math.abs(g.keeper-x)<d.goalieRadius)finish('Räddning!',false);
    else{g.puck.y=27;finish(g.passes?'ASSIST!':'MÅL!',true)}
   }
  }
 }
 return {g,difficulty,action,step,MAX_TICKS};
}
