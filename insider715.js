// 7.15: small spacing refinement and tactile, reduced-motion-aware shortcuts.
const css715=String.raw`
main:has(>.hero.search61){padding-top:27px}
#main:has(>.hero.search61){padding-top:39px}
main>.hero.search61{margin-top:0;margin-bottom:25px}
main>.hero.search61+.shortcuts79{margin-top:0}
/* En kompakt ishockeyrink bakom de befintliga fotogenvägarna. */
main>.shortcuts79{
 margin-bottom:4px;padding:9px;border:3px solid #fcfdff;border-radius:22px;
 --rink-red:#c34d5a99;--rink-blue:#4785b9a6;--rink-ice1:#f6fcff;--rink-ice2:#dcebf2;
 background:
  radial-gradient(circle at 50% 50%,var(--rink-red) 0 2px,transparent 3px 25px,var(--rink-red) 26px 27px,transparent 28px),
  radial-gradient(circle at 15% 23%,var(--rink-red) 0 2px,transparent 3px 16px,var(--rink-red) 17px 18px,transparent 19px),
  radial-gradient(circle at 15% 77%,var(--rink-red) 0 2px,transparent 3px 16px,var(--rink-red) 17px 18px,transparent 19px),
  radial-gradient(circle at 85% 23%,var(--rink-red) 0 2px,transparent 3px 16px,var(--rink-red) 17px 18px,transparent 19px),
  radial-gradient(circle at 85% 77%,var(--rink-red) 0 2px,transparent 3px 16px,var(--rink-red) 17px 18px,transparent 19px),
  linear-gradient(90deg,transparent 7%,var(--rink-red) 7% calc(7% + 1px),transparent calc(7% + 1px) calc(33.333% - 1px),var(--rink-blue) calc(33.333% - 1px) calc(33.333% + 1px),transparent calc(33.333% + 1px) calc(50% - 1px),var(--rink-red) calc(50% - 1px) calc(50% + 1px),transparent calc(50% + 1px) calc(66.667% - 1px),var(--rink-blue) calc(66.667% - 1px) calc(66.667% + 1px),transparent calc(66.667% + 1px) 93%,var(--rink-red) 93% calc(93% + 1px),transparent calc(93% + 1px)),
  linear-gradient(150deg,var(--rink-ice1),var(--rink-ice2));
 box-shadow:0 0 0 1px #9caebb,inset 0 0 0 2px #e4c675,0 3px 9px #132a4418;
}
:root[data-theme79=dark] main>.shortcuts79{
 --rink-red:#e479858f;--rink-blue:#75b9ed9e;--rink-ice1:#243e53;--rink-ice2:#1b3042;
 border-color:#879daf;box-shadow:0 0 0 1px #4c6176,inset 0 0 0 2px #b89a56,0 3px 9px #0005;
}
@media(max-width:650px){main>.shortcuts79{padding:6px;border-width:2px;border-radius:17px}}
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
