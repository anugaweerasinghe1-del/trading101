import platformSection from './editorial-owner-desk';
import {navigationSource,navigationCss} from '../.build/market-navigation-source';
import {withBrowserSecurityHeaders} from '../scripts/browser-security-headers.mjs';
export default {
 async fetch(request:Request):Promise<Response>{
  const url=new URL(request.url);
  if(['GET','HEAD'].includes(request.method)&&(url.hostname==='www.thetradehq.com'||url.hostname.endsWith('.tradehq-preview.pages.dev'))){
   const kind=url.pathname==='/market-explained/navigation.js'?'js':url.pathname==='/market-explained/navigation.css'?'css':null;
   if(kind)return withBrowserSecurityHeaders(new Response(request.method==='HEAD'?null:kind==='js'?navigationSource:navigationCss,{headers:{'content-type':kind==='js'?'application/javascript; charset=utf-8':'text/css; charset=utf-8','cache-control':'no-store','x-robots-tag':'noindex, nofollow'}}));
  }
  return platformSection.fetch(request);
 }
};
