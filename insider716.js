// 7.16: compact odds footer, more emphasis on the fixture itself.
const css716=String.raw`
.band .fixture{padding:3px 4px;line-height:1.12}
.band .fixture>small{font-size:11px;line-height:1.15}
.band .fixture .row{gap:4px;font-size:12px;min-height:23px}
.band .fixture .row strong{font-size:15px}
.band .fixture .row img{width:22px;height:22px}
.band .miniOdds:not([hidden]){width:calc(100% - 6px);max-width:170px;align-self:center;gap:2px;padding:0 1px 1px;margin:0 auto 1px;grid-template-columns:repeat(3,minmax(min-content,1fr))}
.band .miniOdds:has(button:nth-of-type(2):last-child){max-width:116px;grid-template-columns:repeat(2,minmax(min-content,1fr))}
.band .miniOdds .book12{font-size:9px;line-height:1;padding:0}
.band .miniOdds button{grid-template-columns:12px auto;justify-content:center;gap:3px;padding:1px 2px;min-height:19px;border-radius:4px}
.band .miniOdds button small{width:12px;min-height:13px;font-size:9px;border-radius:2px}
.band .miniOdds button span{font-size:10.5px;font-weight:700}
@media(max-width:350px){.band .fixture .row{gap:3px;font-size:11px}.band .fixture .row strong{font-size:14px}.band .fixture .row img{width:20px;height:20px}.band .miniOdds button{gap:2px;padding-inline:1px}.band .miniOdds button span{font-size:10px}}
`;
export function enhance716(html){
 const replace=(from,to)=>{if(!html.includes(from))throw Error('Insider 7.16: saknar markör '+from);html=html.replace(from,to)};
 replace('</style>',css716+'</style>');
 replace('Version 7.15','Version 7.16');
 return html
}
