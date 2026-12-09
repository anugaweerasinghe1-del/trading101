import { marketSitemap } from "../src/lib/marketExplainedHtml";
import { readMarketPublications } from "./_shared/marketExplainedPublic";
export async function onRequestGet({request}:{request:Request}):Promise<Response>{
 try{
  const preview=new URL(request.url).hostname!=="www.thetradehq.com";
  return new Response(marketSitemap(preview?[]:await readMarketPublications()),{headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=0, s-maxage=60",...(preview?{"X-Robots-Tag":"noindex"}:{})}});
 }catch{return new Response("Market Explained sitemap temporarily unavailable",{status:503,headers:{"Cache-Control":"no-store","Retry-After":"60"}});}
}
