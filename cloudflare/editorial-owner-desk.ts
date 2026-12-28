import section from './market-explained';
import {deskSource,deskPath} from '../.build/editorial-owner-desk-source';
import {withBrowserSecurityHeaders} from '../scripts/browser-security-headers.mjs';
const oldDesk='/assets/AdminMarketExplained-4L5duiNn.js';
const admin='/admin/market-explained';
export default {
 async fetch(request:Request):Promise<Response>{
  const url=new URL(request.url);
  if(url.hostname!=='www.thetradehq.com'||!['GET','HEAD'].includes(request.method))return section.fetch(request);
  if(url.pathname===oldDesk||url.pathname===deskPath){
   return withBrowserSecurityHeaders(new Response(request.method==='HEAD'?null:deskSource,{headers:{'content-type':'application/javascript; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow'}}));
  }
  if(url.pathname===admin||url.pathname===admin+'/'){
   // Keep the actual platform shell and auth client. Only this desk's lazy module is remapped.
   const headers=new Headers(request.headers);
   for(const h of ['range','if-range','if-none-match','if-modified-since'])headers.delete(h);
   const original=await fetch(new Request(request,{method:'GET',headers}));
   if(original.status!==200||!/^text\/html(?:\s*;|$)/i.test(original.headers.get('content-type')??''))return request.method==='HEAD'?new Response(null,original):original;
   const fallback=original.clone();
   const source=await original.text();
   if(!source.includes('src="/assets/index-BJJJAq_N.js"')||source.split('<head>').length!==2||source.split('</head>').length!==2||source.includes('type="importmap"'))return request.method==='HEAD'?new Response(null,fallback):fallback;
   const map=JSON.stringify({imports:{[oldDesk]:deskPath}});
   const changed=source.replace('<head>','<head><script type="importmap">'+map+'</script>');
   const responseHeaders=new Headers(original.headers);
   for(const h of ['etag','last-modified','content-length','content-encoding'])responseHeaders.delete(h);
   responseHeaders.set('cache-control','no-store');
   responseHeaders.set('x-robots-tag','noindex, nofollow');
   return withBrowserSecurityHeaders(new Response(request.method==='HEAD'?null:changed,{status:original.status,headers:responseHeaders}));
  }
  return section.fetch(request);
 }
};
