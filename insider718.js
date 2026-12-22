// 7.19: release marker; no layout or navigation changes.
export function enhance718(html){
 if(!html.includes('Version 7.17'))throw Error('Insider 7.19: saknar versionsmarkör');
 return html.replace('Version 7.17','Version 7.19');
}
