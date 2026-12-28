import assert from "node:assert/strict";
import { colomboWeek, isScheduledDay, releaseFromHtml, evidenceFromApi, buildMarketDocument, validMarketDocument } from "../supabase/functions/_shared/marketExplained";
const monday=new Date("2026-12-06T23:30:00Z"),wednesday=new Date("2026-12-08T23:30:00Z"),saturday=new Date("2026-12-11T23:30:00Z");
for(const d of [monday,wednesday,saturday]){ assert.equal(colomboWeek(d),"2026-12-07");assert.ok(isScheduledDay(d));}
assert.equal(isScheduledDay(new Date("2026-12-09T23:30:00Z")),false);
assert.equal(colomboWeek(new Date("2026-12-13T23:30:00Z")),"2026-12-14");
const html="<pre>Transmission of material in this release is embargoed until USDL-26-1234 8:30 a.m. (ET) Friday, December 4, 2026 THE EMPLOYMENT SITUATION - NOVEMBER 2026</pre>";
const archive='<a href="/news.release/archives/empsit_12042026.pdf">archive</a>';
const event=releaseFromHtml("empsit",html,archive,monday);
assert.ok(event);
assert.equal(event.period,"2026-11");
assert.equal(releaseFromHtml("empsit",html,"",monday),null);
assert.equal(releaseFromHtml("empsit",html,archive,new Date("2026-12-04T12:00:00Z")),null);
assert.equal(releaseFromHtml("empsit",html,archive,new Date("2026-12-20T12:00:00Z")),null);
const response={status:"REQUEST_SUCCEEDED",Results:[{series:[{seriesID:"LNS14000000",data:[{year:"2026",period:"M11",value:"4.6"},{year:"2026",period:"M10",value:"4.2"}]}]}]};
const evidence=evidenceFromApi(event,response,monday);assert.ok(evidence);
const doc=buildMarketDocument(evidence);assert.ok(doc);assert.equal(doc.eventKey,"empsit:2026-11");
assert.equal(validMarketDocument(doc),true);
assert.equal(validMarketDocument({...doc,title:"<script>not approved</script>"}),false);
assert.equal(buildMarketDocument({...evidence,current:4.3}),null);
assert.equal(evidenceFromApi(event,{...response,status:"REQUEST_FAILED"},monday),null);
assert.equal(evidenceFromApi(event,{status:"REQUEST_SUCCEEDED",Results:{series:[{seriesID:"LNS14000000",data:[{year:"2026",period:"M10",value:"4.2"}]}]}},monday),null);
const cpi=buildMarketDocument({topic:"cpi",period:"2026-11",releasedOn:"2026-12-10",checkedOn:"2026-12-12",archiveUrl:"https://www.bls.gov/news.release/archives/cpi_12102026.pdf",current:103,previous:104,yearAgo:100,previousYearAgo:100});
assert.ok(cpi);assert.match(cpi.sections[2].paragraphs[0],/\$103\.00/);assert.equal(validMarketDocument(cpi),true);
const ppi=buildMarketDocument({topic:"ppi",period:"2026-11",releasedOn:"2026-12-15",checkedOn:"2026-12-16",archiveUrl:"https://www.bls.gov/news.release/archives/ppi_12152026.htm",current:101,previous:100});
assert.ok(ppi);assert.equal(validMarketDocument(ppi),true);
assert.equal(buildMarketDocument({...ppi.evidence,archiveUrl:"https://example.com"}),null);
console.log("PASS market explained: Colombo week, scheduled days, freshness, archive allowlist, API lag, significance, educational arithmetic and immutable documents");

import { readFileSync } from "node:fs";
import { validatePublications, renderMarketPage, marketMeta, marketSitemap } from "../src/lib/marketExplainedHtml";
import { onRequestGet as marketRoute } from "../functions/market-explained/[[path]]";
import { onRequestGet as marketSitemapRoute } from "../functions/market-explained-sitemap.xml";
import { isEligibleAdScreen } from "../src/lib/adInventory";
import { isClientFallbackRoute } from "../src/lib/clientFallbackRoutes";
const publication={slug:doc.slug,week_of:"2026-12-07",document:doc,reviewed_by:"Fixture reviewer (not published)",published_at:"2026-12-09T08:00:00Z"};
const older={slug:ppi.slug,week_of:"2026-12-14",document:ppi,reviewed_by:"Fixture reviewer",published_at:"2026-12-16T08:00:00Z"};
const rows=validatePublications([publication,older]);
assert.deepEqual(rows.map(x=>x.slug),[older.slug,publication.slug]);
assert.throws(()=>validatePublications([{...publication,document:{...doc,title:"tampered"}}]));
assert.throws(()=>validatePublications([publication,publication]));
assert.match(renderMarketPage([])!,/name="robots" content="noindex, follow"/);
assert.doesNotMatch(marketSitemap([]),/<loc>/);
assert.match(renderMarketPage(rows)!,/Latest edition/);
assert.match(renderMarketPage(rows)!,/Previous editions/);
assert.equal(marketMeta(rows)?.title,marketMeta([publication])?.title);
assert.match(renderMarketPage([publication])!,/Latest edition/);
const article=renderMarketPage(rows,doc.slug)!;
for(const [page,current] of [[renderMarketPage([])!,"page"],[article,"location"]] as const){
 const nav=page.match(/<nav aria-label="Main navigation">.*?<\/nav>/)?.[0];
 assert.ok(nav);
 assert.match(nav,/<details class="mobile-nav"><summary>Menu<\/summary>/);
 assert.match(nav,/<a class="brand" href="\/" aria-label="TradeHQ home">/);
 const appNav=readFileSync("src/components/Navigation.tsx","utf8");
 const primary=appNav.match(/const navItems = \[([\s\S]*?)\];/)?.[1]??"";
 const secondary=appNav.match(/const moreGroups = \[([\s\S]*?)\];/)?.[1]??"";
 const items=(source:string)=>[...source.matchAll(/to: "([^"]+)", label: "([^"]+)"/g)].map(([,path,label])=>[path,label]);
 const primaryItems=items(primary),secondaryItems=items(secondary);
 assert.ok(primaryItems.length && secondaryItems.length);
 const menus=[...nav.matchAll(/<div class="navlinks">(.*?)<\/div>/g)];
 assert.equal(menus.length,2);
 for(const [,menu] of menus){
  assert.deepEqual([...menu.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([,path,label])=>[path,label]),primaryItems);
 }
 assert.equal(nav.split('<details class="more-nav"><summary>More</summary>').length-1,2);
 for(const [path,label] of secondaryItems)assert.equal(nav.split('href="'+path+'">'+label+'</a>').length-1,2);
 assert.equal(nav.split('href="/auth"').length-1,2);
 for(const path of [...primaryItems,...secondaryItems].map(([path])=>path)){
  assert.equal(nav.split('href="'+path+'"').length-1,path==="/"?3:2,"path is present in desktop and mobile menus: "+path);
 }
 assert.equal(nav.split('href="/market-explained" aria-current="'+current+'"').length-1,2);
 assert.doesNotMatch(nav,/<script|role="menu"|aria-expanded=/);
}
assert.ok(article.includes(doc.sections[0].paragraphs[0]));
assert.ok(article.includes('rel="canonical" href="https://www.thetradehq.com/market-explained/'+doc.slug+'"'));
assert.ok(article.includes('<title>'+doc.title+' | TradeHQ</title>'));
assert.ok(article.includes(doc.sources[0].url));
assert.match(article,/Editorial approval recorded by Fixture reviewer/);
assert.doesNotMatch(article,/pagead2\.googlesyndication|adsbygoogle/);
assert.deepEqual([...article.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m=>m[1]),["/market-explained/navigation.js"]);
assert.ok(article.includes('href="/market-explained/navigation.css"'));
assert.equal(renderMarketPage(rows,"nonexistent"),null);
assert.match(renderMarketPage(rows,doc.slug,true)!,/name="robots" content="noindex, follow"/);
assert.match(renderMarketPage([{...publication,reviewed_by:"<img src=x onerror=alert(1)>"}],doc.slug)!,/&lt;img src=x onerror=alert\(1\)&gt;/);
const sitemap=marketSitemap(rows);
assert.ok(sitemap.includes('<loc>https://www.thetradehq.com/market-explained/'+doc.slug+'</loc>'));
assert.ok(sitemap.includes("<lastmod>2026-12-09</lastmod>"));
assert.equal(isEligibleAdScreen({pathname:"/market-explained/"+doc.slug,publishedPublisherContent:true,siteApproved:true}),false);
assert.ok(isClientFallbackRoute("/admin/market-explained"));
const originalFetch=globalThis.fetch;
try{
 globalThis.fetch=async(input,init)=>{assert.match(String(input),/\/rest\/v1\/market_explained_publications\?/);assert.ok(init?.headers);return Response.json(rows);};
 const hub=await marketRoute({request:new Request("https://www.thetradehq.com/market-explained")});
 assert.equal(hub.status,200);assert.match(await hub.text(),/Markets, explained/);
 const result=await marketRoute({request:new Request("https://www.thetradehq.com/market-explained/"+doc.slug)});
 assert.equal(result.status,200);assert.match(await result.text(),/Sources and evidence/);
 const unknown=await marketRoute({request:new Request("https://www.thetradehq.com/market-explained/missing")});
 assert.equal(unknown.status,404);assert.match(unknown.headers.get("X-Robots-Tag")??"",/noindex/);
 const slash=await marketRoute({request:new Request("https://www.thetradehq.com/market-explained/?a=1")});
 assert.equal(slash.status,308);assert.equal(slash.headers.get("Location"),"https://www.thetradehq.com/market-explained?a=1");
 const preview=await marketRoute({request:new Request("https://abc.tradehq-preview.pages.dev/market-explained")});
 assert.match(preview.headers.get("X-Robots-Tag")??"",/noindex/);
 const xml=await marketSitemapRoute({request:new Request("https://www.thetradehq.com/market-explained-sitemap.xml")});
 assert.equal(await xml.text(),sitemap);
 globalThis.fetch=async()=>Response.json([]);
 const empty=await marketRoute({request:new Request("https://www.thetradehq.com/market-explained")});
 assert.equal(empty.status,200);assert.match(empty.headers.get("X-Robots-Tag")??"",/noindex/);
 globalThis.fetch=async()=>new Response("fail",{status:503});
 assert.equal((await marketRoute({request:new Request("https://www.thetradehq.com/market-explained")})).status,503);
 assert.equal((await marketSitemapRoute({request:new Request("https://www.thetradehq.com/market-explained-sitemap.xml")})).status,503);
}finally{globalThis.fetch=originalFetch;}
const sql=readFileSync("docs/market-explained/schema.sql","utf8");
assert.match(sql,/week_of date primary key/);
assert.match(sql,/event_key text not null unique/);
assert.match(sql,/enable row level security/g);
assert.match(sql,/for update;/);
assert.match(sql,/e\.status<>'draft' or e\.revision<>p_revision/);
assert.match(sql,/revoke all on function public\.market_explained_approve/);
assert.match(readFileSync("docs/market-explained/schedule.sql","utf8"),/'30 23 \* \* 0,2,5'/);
const edge=readFileSync("supabase/functions/market-explained-editor/index.ts","utf8");
assert.match(edge,/if\(existing\)return await finish\("skipped"/);
assert.match(edge,/session\.data\.user\?\.id!==owner\.data/);
assert.match(edge,/body\.confirmed!==true/);
assert.match(readFileSync("src/components/Navigation.tsx","utf8"),/reloadDocument=\{item\.to === "\/market-explained"\}/);
assert.match(readFileSync("src/pages/AdminDashboard.tsx","utf8"),/to="\/admin\/market-explained"/);
assert.match(readFileSync("public/robots.txt","utf8"),/Sitemap: https:\/\/www\.thetradehq\.com\/market-explained-sitemap\.xml/);
console.log("PASS Market Explained approved-only HTML, stable hub metadata, archive canonical, actual dates, XSS escaping, empty and failure handling, dynamic sitemap, ad exclusion and owner/schedule boundary assertions");


import { discover } from "../supabase/functions/_shared/marketExplainedDiscovery";
const freshNow=new Date("2026-12-09T00:00:00Z");
const onlyJobs=new Set(["cpi","ppi"]);
const source=(api:unknown)=>async(url:string)=>url.includes("api.bls.gov")?JSON.stringify(api):url.includes(".nr0.htm")?html:archive;
const candidate=await discover(freshNow,new Set(),onlyJobs,source(response));
assert.equal(candidate.status,"candidate");assert.ok(candidate.document);
const quiet=await discover(new Date("2026-12-20T12:00:00Z"),new Set(),onlyJobs,source(response));
assert.equal(quiet.status,"skipped");assert.equal(quiet.document,null);
const failed=await discover(freshNow,new Set(),onlyJobs,async()=>{throw Error("offline fixture");});
assert.equal(failed.status,"failed");assert.equal(failed.document,null);
const lag=await discover(freshNow,new Set(),onlyJobs,source({status:"REQUEST_SUCCEEDED",Results:{series:[]}}));
assert.equal(lag.status,"failed");assert.match(lag.detail,/not yet current/);
const modest=structuredClone(response);modest.Results[0].series[0].data[0].value="4.3";
assert.equal((await discover(freshNow,new Set(),onlyJobs,source(modest))).status,"skipped");
assert.equal((await discover(freshNow,new Set(["empsit:2026-11"]),onlyJobs,source(response))).status,"skipped");
let requested=0;
assert.equal((await discover(freshNow,new Set(),new Set(["cpi","ppi","empsit"]),async()=>{requested++;throw Error("must not fetch");})).status,"skipped");
assert.equal(requested,0);
const partial=await discover(freshNow,new Set(),new Set(["ppi"]),async url=>{if(url.includes("cpi"))throw Error("one source unavailable");return source(response)(url);});
assert.equal(partial.status,"candidate");assert.match(partial.detail,/other source pairs/);
globalThis.fetch=async()=>{throw Error("Preview must not read production records");};
try{
 assert.equal((await marketRoute({request:new Request("https://branch.tradehq-preview.pages.dev/market-explained")})).status,200);
 assert.equal((await marketRoute({request:new Request("https://branch.tradehq-preview.pages.dev/market-explained/"+doc.slug)})).status,404);
}finally{globalThis.fetch=originalFetch;}
console.log("PASS injectable discovery: real candidate, stale/repeated/insignificant skip, upstream failure, API lag, cooldown and isolated previews");


// BLS explicitly could not publish most October 2025 CPI indexes. A November
// release may have its own year-ago index but no preceding annual comparator.
// Official notice: https://www.bls.gov/cpi/notices/2026/12m-changes-202610.htm
const cpiNovember="<pre>Transmission of material in this release is embargoed until 8:30 a.m. (ET) Thursday, December 10, 2026 CONSUMER PRICE INDEX - NOVEMBER 2026</pre>";
const cpiArchive='<a href="/news.release/archives/cpi_12102026.htm">archive</a>';
const cpiMissing={status:"REQUEST_SUCCEEDED",Results:{series:[{seriesID:"CUUR0000SA0",data:[
 {year:"2026",period:"M11",value:"103"},{year:"2026",period:"M10",value:"104"},{year:"2025",period:"M11",value:"100"}
]}]}};
const comparisonGap=await discover(new Date("2026-12-12T00:00:00Z"),new Set(),new Set(["empsit","ppi"]),async url=>url.includes("api.bls.gov")?JSON.stringify(cpiMissing):url.includes(".nr0.htm")?cpiNovember:cpiArchive);
assert.equal(comparisonGap.document,null);assert.equal(comparisonGap.status,"failed");
assert.match(comparisonGap.detail,/year-ago comparison data is missing/);
assert.doesNotMatch(comparisonGap.detail,/significance threshold/);
console.log("PASS CPI unavailable historical comparison remains an explicit evidence gap, not inferred inflation or low significance");


import { readMarketPublications } from "../functions/_shared/marketExplainedPublic";
let publicReadOptions:RequestInit|undefined;
assert.deepEqual(await readMarketPublications(async(_input,init)=>{publicReadOptions=init;return Response.json([]);}),[]);
assert.equal(publicReadOptions?.redirect,"manual");
await assert.rejects(()=>readMarketPublications(async()=>new Response(null,{status:302,headers:{Location:"https://example.com"}})),/Public store unavailable/);
await assert.rejects(()=>readMarketPublications(async()=>new Response("failure",{status:503})),/Public store unavailable/);
console.log("PASS public-store fetch uses compatible manual redirects and fails closed on redirects/upstream errors");

import { bitcoinMarketDocument as bitcoin } from "../supabase/functions/_shared/marketExplainedBitcoin";
import marketWorker from "../cloudflare/market-explained";
import { BROWSER_SECURITY_HEADERS } from "./browser-security-headers.mjs";
const bitcoinPublication={
 slug:bitcoin.slug,week_of:"2026-12-21",document:bitcoin,reviewed_by:"Fixture reviewer",
 published_at:"2026-12-21T12:00:00Z",
};
const bitcoinUrl="https://www.thetradehq.com/market-explained/"+bitcoin.slug;
assert.ok(validMarketDocument(bitcoin));
assert.equal(validMarketDocument({...bitcoin,faq:[]}),false);
assert.throws(()=>validatePublications([{...bitcoinPublication,reviewed_by:""}]));
assert.equal(renderMarketPage(rows,bitcoin.slug),null);
assert.doesNotMatch(marketSitemap(rows),new RegExp(bitcoin.slug));
const mixed=validatePublications([...rows,bitcoinPublication]);
assert.match(renderMarketPage(mixed)!,new RegExp(bitcoin.slug));
assert.match(renderMarketPage(mixed,doc.slug)!,/What rising unemployment can tell investors|What rising U.S. unemployment can tell investors/);
const bitcoinArticle=renderMarketPage(mixed,bitcoin.slug)!;
assert.match(bitcoinArticle,/<article>/);
assert.match(bitcoinArticle,/<table><caption>Hypothetical bids/);
assert.match(bitcoinArticle,/\$59,068/);
assert.equal(bitcoinArticle.split('href="/trade/btc"').length,2);
assert.ok(bitcoinArticle.includes('rel="canonical" href="'+bitcoinUrl+'"'));
assert.match(bitcoinArticle,/<meta property="og:type" content="article">/);
assert.match(bitcoinArticle,/Published and last updated <time/);
const bitcoinSchema=JSON.parse(bitcoinArticle.match(/<script type="application\/ld\+json">(.*?)<\/script>/)![1]);
assert.deepEqual(bitcoinSchema.map((item:{"@type":string})=>item["@type"]),["Article","BreadcrumbList"]);
assert.equal(bitcoinSchema[0].mainEntityOfPage,bitcoinUrl);
assert.equal(bitcoinSchema[0].datePublished,bitcoinPublication.published_at);
assert.ok(marketSitemap(mixed).includes("<loc>"+bitcoinUrl+"</loc>"));

try{
 globalThis.fetch=async input=>String(input).includes("/rest/v1/")?Response.json(mixed):new Response("unmodified upstream");
 const articleResponse=await marketWorker.fetch(new Request(bitcoinUrl));
 assert.match(await articleResponse.text(),/<article>/);
 for(const [name,value] of Object.entries(BROWSER_SECURITY_HEADERS))assert.equal(articleResponse.headers.get(name),value);
 const head=await marketWorker.fetch(new Request(bitcoinUrl,{method:"HEAD"}));
 assert.equal(head.status,200);
 assert.equal(await head.text(),"");
 const previewBitcoin=await marketWorker.fetch(new Request("https://editorial.tradehq-preview.pages.dev/market-explained/"+bitcoin.slug));
 assert.equal(previewBitcoin.status,404);
 for(const path of ["/","/christmas","/assets/Christmas-J-LuT6gD.js","/auth","/portfolio","/trade/btc","/admin/market-explained","/sitemap.xml"]){
  assert.equal(await (await marketWorker.fetch(new Request("https://www.thetradehq.com"+path))).text(),"unmodified upstream");
 }
}finally{globalThis.fetch=originalFetch;}
assert.ok(edge.indexOf('session.data.user?.id!==owner.data')<edge.indexOf('action==="stage-bitcoin-edition"'));
assert.match(edge,/document:bitcoinMarketDocument,status:"draft"/);
console.log("PASS Bitcoin edition exact-copy validation, weekly draft gate, approved HTML, metadata, sitemap and Worker scope");
