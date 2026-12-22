// Digital Asset Links is disabled until the final package and release certificate have been verified.
export const ANDROID_PACKAGE723='se.shlinsider.app';
export function androidAssetLinks723(env){
 const fingerprint=typeof env?.ANDROID_RELEASE_CERT_SHA256==='string'?env.ANDROID_RELEASE_CERT_SHA256.trim().toUpperCase():'';
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'public, max-age=300','X-Content-Type-Options':'nosniff'};
 // A placeholder, debug cert or malformed string must never establish trust. The configured
 // release SHA-256 must come from the Play app-signing certificate, not the upload certificate.
 if(!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(fingerprint))return new Response('[]',{status:404,headers});
 return new Response(JSON.stringify([{relation:['delegate_permission/common.handle_all_urls'],target:{namespace:'android_app',package_name:ANDROID_PACKAGE723,sha256_cert_fingerprints:[fingerprint]}}]),{headers});
}
