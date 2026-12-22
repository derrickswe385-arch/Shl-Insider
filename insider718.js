// 7.18: release marker; no layout or navigation changes.
export function enhance718(html){
 if(!html.includes('Version 7.17'))throw Error('Insider 7.18: saknar versionsmarkör');
 return html.replace('Version 7.17','Version 7.18');
}
