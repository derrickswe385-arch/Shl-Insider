// 7.15: small spacing refinement and tactile, reduced-motion-aware shortcuts.
const css715=String.raw`
main:has(>.hero.search61){padding-top:27px}
main>.hero.search61{margin-top:0;margin-bottom:25px}
main>.hero.search61+.shortcuts79{margin-top:0}
.hero .askBox h2{margin-bottom:8px}
.hero .quick{margin-top:10px;gap:6px}
.shortcuts79{row-gap:9px;column-gap:8px}
.shortcuts79 .photo711{touch-action:manipulation;transform-origin:50% 50%}
@keyframes shortcutTap715{
 0%{transform:scale(1) rotate(0)}
 35%{transform:scale(.965) rotate(-.8deg)}
 67%{transform:scale(1.012) rotate(.6deg)}
 100%{transform:scale(1) rotate(0)}
}
.shortcuts79 .photo711.tap715{animation:shortcutTap715 .19s ease-out both}
@media(min-width:850px){main:has(>.hero.search61){padding-top:32px}main>.hero.search61{margin-bottom:29px}}
@media(max-width:650px){.shortcuts79{row-gap:8px;column-gap:7px}}
@media(prefers-reduced-motion:reduce){.shortcuts79 .photo711.tap715{animation:none}.shortcuts79 .photo711:active{transform:none}}
`;
const tap715=String.raw`function tapShortcut715(button,action){
 if(button.classList.contains('tap715'))return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){action();return}
 button.classList.add('tap715');
 setTimeout(()=>{
  button.classList.remove('tap715');
  if(button.isConnected)action()
 },190)
}
`;
export function enhance715(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.15: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css715+'</style>');
 replace('Version 7.14','Version 7.15');
 replace('function homeShortcuts79(p){',tap715+'function homeShortcuts79(p){');
 replace("const b=btn(grid,'',action);b.className='photo711';b.ariaLabel=name;","const b=btn(grid,'',()=>tapShortcut715(b,action));b.className='photo711';b.ariaLabel=name;");
 return html
}
