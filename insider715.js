// 7.15: small spacing refinement and tactile, reduced-motion-aware shortcuts.
const css715=String.raw`
main:has(>.hero.search61){padding-top:27px}
#main:has(>.hero.search61){padding-top:39px}
main>.hero.search61{margin-top:0;margin-bottom:25px}
main>.hero.search61+.shortcuts79{margin-top:0}
main>.shortcuts79{margin-bottom:4px}
#main>.shortcutCredits713{margin-bottom:0}
#main>.shortcutCredits713>summary{margin:0;padding:3px 0}
#main>.odds9>summary{margin:0;padding:7px 0}
main>.center9>h2{margin:8px 0 10px}
.hero .askBox h2{margin-bottom:8px}
.hero .iceFoot .galleryCredit715{margin-right:auto;min-width:0}
#main .galleryCredit715>summary{display:inline-flex;align-items:center;min-height:32px;margin:0;padding:0 6px;list-style:none;border-radius:6px;color:#eef6fa;font-size:10px;font-weight:600;line-height:1;background:#07172c66;text-shadow:0 1px 3px #000;cursor:pointer}
.galleryCredit715>summary::-webkit-details-marker{display:none}
.galleryCredit715>summary:focus-visible{outline:2px solid #fff;outline-offset:2px}
.hero .iceFoot .galleryCredit715 .galleryCreditPanel715{position:absolute;z-index:3;left:0;bottom:calc(100% + 6px);width:min(285px,100%);box-sizing:border-box;padding:10px 12px;border-radius:9px;border:1px solid #ffffff60;background:#07172cf5;color:white;box-shadow:0 3px 12px #0005;text-shadow:none;overflow-wrap:anywhere}
.hero .iceFoot .galleryCreditPanel715 b,.hero .iceFoot .galleryCreditPanel715 a{font-size:12px;line-height:1.4}
.hero .iceFoot .galleryCreditPanel715 a{margin-top:5px;text-decoration:underline}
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
@media(min-width:850px){main:has(>.hero.search61){padding-top:32px}#main:has(>.hero.search61){padding-top:44px}main>.hero.search61{margin-bottom:29px}}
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
 replace("const info=E('div','',foot),caption=E('b','',info),credit=link(info,'',file)","const galleryCredit=E('details','',foot);galleryCredit.className='galleryCredit715';E('summary','© Foto',galleryCredit);const info=E('div','',galleryCredit);info.className='galleryCreditPanel715';const caption=E('b','',info),credit=link(info,'',file)");
 replace("if(document.hidden||hero.querySelector('input:focus,textarea:focus'))sync()","if(document.hidden||galleryCredit.open||hero.querySelector('input:focus,textarea:focus'))sync()");
 replace("const next=btn(foot,'›',()=>advance());next.ariaLabel='Nästa matchbild'","const next=btn(foot,'›',()=>{galleryCredit.open=false;advance()});next.ariaLabel='Nästa matchbild'");
 replace('function homeShortcuts79(p){',tap715+'function homeShortcuts79(p){');
 replace("const b=btn(grid,'',action);b.className='photo711';b.ariaLabel=name;","const b=btn(grid,'',()=>tapShortcut715(b,action));b.className='photo711';b.ariaLabel=name;");
 return html
}
