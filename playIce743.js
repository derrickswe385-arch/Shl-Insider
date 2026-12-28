// A small, self-contained, one-shot Hockeysurr animation. No changes to the selector layout.
import {SLAP_SPRITE_PATH745} from './slapSprite745.js';
export const ICE_DURATION743=3000;
export function icePath743(width,height,corner,startX){
 const left=2,top=2,right=width-2,bottom=height-2;
 const r=Math.max(2,Math.min(corner,(right-left)/2,(bottom-top)/2));
 const start=Math.max(left+r,Math.min(right-r,startX??right-r));
 // A bottom-right release lets the stick send the puck leftwards along the nearest rail.
 // The path then completes exactly one rounded rectangular lap of the name field.
 return 'M '+start+' '+bottom+' H '+(left+r)+' A '+r+' '+r+' 0 0 1 '+left+' '+(bottom-r)
  +' V '+(top+r)+' A '+r+' '+r+' 0 0 1 '+(left+r)+' '+top
  +' H '+(right-r)+' A '+r+' '+r+' 0 0 1 '+right+' '+(top+r)
  +' V '+(bottom-r)+' A '+r+' '+r+' 0 0 1 '+(right-r)+' '+bottom+(start===right-r?'':' H '+start)+' Z';
}
export function icePhase743(elapsed){
 // This function is serialized into the browser script. Avoid named nested
 // functions/closures which a Worker bundler can wrap in server-only helpers.
 const t=Math.max(0,elapsed);
 return {frame:Math.min(24,Math.floor(t/50)),puck:t>=750,progress:Math.max(0,Math.min(1,(t-750)/1720)),opacity:Math.max(0,Math.min(1,t/120))*Math.max(0,Math.min(1,(3000-t)/530)),skaterOpacity:Math.max(0,Math.min(1,t/120))*Math.max(0,Math.min(1,(2100-t)/600)),done:t>=3000};
}
export function icePlacement743(button,viewport,corner=11){
 // The 3D-rendered contact point was projected into the fixed camera frame.
 // Keep the puck directly at the blade toe; move the release point along the
 // lower rail if the screen is too narrow to fit the backswing on the right.
 const contactX=.275660485,contactY=.901176043;
 const size=Math.min(88,Math.max(58,button.height*2),Math.max(42,viewport-8),Number.isFinite(button.top)?Math.max(40,(button.top+button.height)/contactY):88);
 const r=Math.max(2,Math.min(corner,(button.width+4)/2,(button.height+4)/2));
 const startX=Math.max(2+r,Math.min(button.width+6-r,viewport-button.left-(1-contactX)*size));
 return {width:size,height:size,startX,left:startX-4-contactX*size,top:button.height+2-contactY*size};
}
export const iceCss743=String.raw`
#teamButton737{position:relative;overflow:visible}
#teamButton737>span:nth-child(2){flex:none;color:#b8cadd}
#teamButton737>.iceTrack743{position:absolute;inset:-4px;width:calc(100% + 8px);height:calc(100% + 8px);overflow:visible;pointer-events:none;z-index:5}
#teamButton737>.iceAthlete743{position:absolute;display:block;margin:0;padding:0;pointer-events:none;z-index:6;will-change:opacity;filter:drop-shadow(0 1px 1.5px #071622a0)}
.iceAthlete743>.icePose743{position:absolute;inset:0;display:block;pointer-events:none;background-image:url('${SLAP_SPRITE_PATH745}');background-size:500% 500%;background-repeat:no-repeat}
.iceTrack743 .iceWake743{fill:none;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 1.8px #8cd9ff)}
.iceTrack743 .iceCrystal743{fill:#e2f8ff;stroke:none}
@media(prefers-reduced-motion:reduce){.iceTrack743,.iceAthlete743{display:none!important}}
`;
export const iceClient743=String.raw`
${icePath743.toString()}
${icePhase743.toString()}
${icePlacement743.toString()}
let icePlayed743=false;
function highlight9(){
 if(icePlayed743||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 icePlayed743=true;
 // A first-run team chooser opens just after the intro. Wait for that existing chooser
 // to close rather than running the effect hidden underneath it.
 requestAnimationFrame(()=>{
  const chooser=document.querySelector('.teamChooser737[open]');
  if(chooser)chooser.addEventListener('close',()=>requestAnimationFrame(startIce743),{once:true});
  else startIce743()
 })
}
function startIce743(){
 const button=$('teamButton737');
 if(!button||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const b=button.getBoundingClientRect(),width=b.width+8,height=b.height+8;
 if(width<24||height<20||b.bottom<0||b.top>innerHeight)return;
 const ns='http://www.w3.org/2000/svg';
 function el(tag,attrs={},parent){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(parent)parent.append(e);return e}
 const svg=el('svg',{class:'iceTrack743',viewBox:'0 0 '+width+' '+height,'aria-hidden':'true',focusable:'false'});
 const radius=(parseFloat(getComputedStyle(button).borderTopLeftRadius)||9)+2;
 const spot=icePlacement743(b,document.documentElement.clientWidth||innerWidth,radius);
 const guide=el('path',{d:icePath743(width,height,radius,spot.startX),fill:'none',stroke:'none'},svg);
 // Six successively brighter short trail segments and a few very fine icy crystals.
 const wake=el('g',{},svg),paths=Array.from({length:6},(_,i)=>el('path',{class:'iceWake743',stroke:i>=4?'#ebfbff':'#8edbff','stroke-width':(.7+i*.22).toFixed(2),opacity:((i+1)/7).toFixed(2)},wake));
 const crystals=Array.from({length:16},(_,i)=>el('circle',{class:'iceCrystal743',r:(.5+(i%3)*.25).toFixed(2),opacity:0},svg));
 const puck=el('g',{class:'icePuck743',opacity:0},svg);
 el('ellipse',{cx:0,cy:1.2,rx:4.7,ry:2.55,fill:'#07111c',stroke:'#9aabb8','stroke-width':'.5'},puck);
 el('ellipse',{cx:0,cy:-.3,rx:4.35,ry:2.15,fill:'#27343d',stroke:'#d7e8ee','stroke-width':'.55'},puck);
 el('path',{d:'M -2 -1 Q 0 -2 2 -1',stroke:'#b9c9d1','stroke-width':'.6',fill:'none',opacity:'.7'},puck);
 const athlete=document.createElement('i');athlete.className='iceAthlete743';athlete.setAttribute('aria-hidden','true');
 Object.assign(athlete.style,{width:spot.width+'px',height:spot.height+'px',left:spot.left+'px',top:spot.top+'px',opacity:'0'});
 const pose=document.createElement('i');pose.className='icePose743';pose.style.backgroundPosition='0% 0%';athlete.append(pose);
 svg.style.opacity='0';button.append(svg,athlete);
 const samples=180,points=[];let total;
 try{total=guide.getTotalLength();if(!Number.isFinite(total)||total<=0)throw Error('Invalid path');for(let i=0;i<=samples;i++)points.push(guide.getPointAtLength(total*i/samples))}catch{svg.remove();athlete.remove();return}
 function point(u){const v=Math.max(0,Math.min(1,u))*samples,i=Math.floor(v),a=points[i],c=points[Math.min(samples,i+1)],f=v-i;return {x:a.x+(c.x-a.x)*f,y:a.y+(c.y-a.y)*f}}
 function line(a,c){
  if(c<=a)return '';
  const count=Math.max(2,Math.ceil((c-a)*samples)),ps=[];
  for(let i=0;i<=count;i++){const p=point(a+(c-a)*i/count);ps.push(p.x.toFixed(2)+' '+p.y.toFixed(2))}
  return 'M '+ps.join(' L ')
 }
 const tail=Math.min(.22,Math.max(.055,62/total));
 let raf=0,timer=0,stopped=false,frame=-1;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 function stop(){
  if(stopped)return;stopped=true;cancelAnimationFrame(raf);clearTimeout(timer);svg.remove();athlete.remove();
  document.removeEventListener('pointerdown',stop,true);document.removeEventListener('keydown',stop,true);document.removeEventListener('visibilitychange',hidden);
  window.removeEventListener('resize',stop);window.removeEventListener('scroll',stop);motion.removeEventListener?.('change',motionChanged)
 }
 function hidden(){if(document.hidden)stop()}
 function motionChanged(){if(motion.matches)stop()}
 document.addEventListener('pointerdown',stop,{capture:true,passive:true});
 document.addEventListener('keydown',stop,{capture:true});
 document.addEventListener('visibilitychange',hidden);
 window.addEventListener('resize',stop,{passive:true});window.addEventListener('scroll',stop,{passive:true});motion.addEventListener?.('change',motionChanged);
 const start=performance.now();
 function tick(now){
  if(stopped||!button.isConnected){stop();return}
  const elapsed=now-start,phase=icePhase743(elapsed);
  if(phase.done){stop();return}
  if(frame!==phase.frame){frame=phase.frame;pose.style.backgroundPosition=((frame%5)*25)+'% '+(Math.floor(frame/5)*25)+'%';athlete.setAttribute('data-shot-frame',String(frame))}
  athlete.style.opacity=String(phase.skaterOpacity);svg.style.opacity=String(phase.opacity);
  // Puck stays on the ice at the stick contact point until the rendered impact (frame 15).
  const u=phase.progress,p=point(u);
  puck.setAttribute('transform','translate('+p.x.toFixed(2)+' '+p.y.toFixed(2)+')');puck.setAttribute('opacity','1');puck.setAttribute('data-released',phase.puck?'true':'false');
  if(phase.puck){
   for(let i=0;i<paths.length;i++){
    const a=Math.max(0,u-tail+(i/paths.length)*tail),c=Math.max(0,u-tail+((i+1)/paths.length)*tail);
    paths[i].setAttribute('d',line(a,c))
   }
   for(let i=0;i<crystals.length;i++){
    const behind=tail*(.07+.88*i/crystals.length),at=u-behind,star=crystals[i];
    if(at<=0){star.setAttribute('opacity','0');continue}
    const s=point(at),n=point(Math.min(1,at+.008)),angle=Math.atan2(n.y-s.y,n.x-s.x);
    const drift=Math.sin(i*2.7+elapsed*.010)*(1.2+(i%4)*.85)+((i%2)?1:-1)*1.3;
    star.setAttribute('cx',(s.x-Math.sin(angle)*drift).toFixed(2));star.setAttribute('cy',(s.y+Math.cos(angle)*drift).toFixed(2));
    star.setAttribute('opacity',((1-i/crystals.length)*(.38+.45*Math.abs(Math.sin(i+elapsed*.013)))).toFixed(2))
   }
  }
  raf=requestAnimationFrame(tick)
 }
 // Safety cleanup also covers a suspended frame loop.
 timer=setTimeout(stop,3200);raf=requestAnimationFrame(tick)
}
`;
