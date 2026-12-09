import { HUB } from "../../supabase/functions/_shared/marketExplained";
import { renderMarketPage } from "../../src/lib/marketExplainedHtml";
import { readMarketPublications } from "../_shared/marketExplainedPublic";
const unavailable=(message:string,status:number)=>new Response(message,{status,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, follow",...(status===503?{"Retry-After":"60"}:{})}});
export async function onRequestGet({request}:{request:Request}):Promise<Response>{
 const url=new URL(request.url),path=url.pathname.replace(/\/+$/,"");
 if(path!==url.pathname){url.pathname=path;return Response.redirect(url.href,308);}
 const tail=path===HUB?"":path.startsWith(HUB+"/")?path.slice(HUB.length+1):"/";
 if(tail&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tail)||tail.length>80)return unavailable("Edition not found.",404);
 try{
  const preview=url.hostname!=="www.thetradehq.com";
  // Preview deployments never depend on or display production editorial records.
  const rows=preview?[]:await readMarketPublications();
  const html=renderMarketPage(rows,tail||undefined,preview);
  if(!html)return unavailable("Edition not found.",404);
  return new Response(html,{headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"public, max-age=0, s-maxage=60",...(preview||!rows.length?{"X-Robots-Tag":"noindex, follow"}:{})}});
 }catch{return unavailable("Market Explained is temporarily unavailable. Please retry.",503);}
}
