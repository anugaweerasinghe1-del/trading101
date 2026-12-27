/** Actual Workers runtime, generated public fixtures only. Never reads live drafts or accounts. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {dirname,join,delimiter,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const args=process.argv.slice(2);
if(args[0]!=='--runtime'){
 assert.equal(args.length,2,'Pass bundled section Worker and generated fixture JSON.');
 execFileSync('npx',['--yes','--package=wrangler@4','--','node',fileURLToPath(import.meta.url),'--runtime',...args.map(x=>resolve(x))],{stdio:'inherit'});
}else{
 const rows=JSON.parse(readFileSync(args[2],'utf8'));
 assert.equal(rows.length,3);assert.equal(rows.filter(r=>r.document.version===2).length,1);
 const packageRoot=process.env.TRADEHQ_MINIFLARE_ROOT||process.env.PATH.split(delimiter).map(p=>join(dirname(p),'miniflare')).find(p=>existsSync(join(p,'package.json')));assert.ok(packageRoot);
 const pkg=JSON.parse(readFileSync(join(packageRoot,'package.json')));const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(join(packageRoot,pkg.main)));
 let mode='valid',reads=0;
 const options={modules:true,script:readFileSync(args[1],'utf8'),compatibilityDate:'2026-12-14',outboundService:async request=>{
  const url=new URL(request.url);
  if(url.hostname==='cbdktpjgczhthflspqjb.supabase.co'){
   reads++;assert.equal(url.pathname,'/rest/v1/market_explained_publications');assert.equal(url.searchParams.get('limit'),'1000');assert.equal(request.method,'GET');assert.equal(request.headers.get('cookie'),null);assert.equal(request.headers.get('authorization'),null);assert.ok(request.headers.get('apikey').startsWith('sb_publishable_'));
   return mode==='failure'?new Response('unavailable',{status:503}):Response.json(mode==='invalid'?[{document:{version:999}}]:mode==='empty'?[]:rows);
  }
  return Response.json({path:url.pathname,method:request.method,cookie:request.headers.get('cookie'),authorization:request.headers.get('authorization'),body:['GET','HEAD'].includes(request.method)?null:await request.text()},{headers:{'x-origin-fixture':'untouched'}});
 }};
 const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
 try{
  const base='https://www.thetradehq.com',hub=await mf.dispatchFetch(base+'/market-explained',{headers:{cookie:'PRIVATE_FIXTURE',authorization:'PRIVATE_FIXTURE'}});assert.equal(hub.status,200);const html=await hub.text();
  for(const row of rows)assert.ok(html.includes(row.slug));assert.ok(html.includes('<svg'));assert.ok(!html.includes('/christmas-media/'));assert.equal(hub.headers.get('x-robots-tag'),null);assert.equal(hub.headers.get('x-content-type-options'),'nosniff');
  for(const row of rows){
   const path='/market-explained/'+row.slug,r=await mf.dispatchFetch(base+path);assert.equal(r.status,200);const article=await r.text();assert.match(article,/<(?:article|main)\b/);assert.ok(article.includes('rel="canonical" href="'+base+path+'"'));assert.ok(article.includes(row.document.title));assert.ok(!article.includes('/christmas-media/'));assert.ok(article.includes('Isolated test fixture'));
   const head=await mf.dispatchFetch(base+path,{method:'HEAD'});assert.equal(head.status,200);assert.equal(await head.text(),'');
  }
  const sitemap=await mf.dispatchFetch(base+'/market-explained-sitemap.xml');assert.equal(sitemap.status,200);for(const row of rows)assert.ok((await sitemap.clone().text()).includes('/'+row.slug));
  const beforePreview=reads;const preview=await mf.dispatchFetch('https://test.tradehq-preview.pages.dev/market-explained');assert.equal(preview.status,200);assert.match(preview.headers.get('x-robots-tag'),/noindex/);assert.equal(reads,beforePreview);
  const absent=await mf.dispatchFetch('https://test.tradehq-preview.pages.dev/market-explained/'+rows[2].slug);assert.equal(absent.status,404);assert.equal(reads,beforePreview);
  const malformed=await mf.dispatchFetch(base+'/market-explained/bad%3Cscript');assert.equal(malformed.status,404);assert.equal(reads,beforePreview);
  const redirected=await mf.dispatchFetch(base+'/market-explained/?fixture=1',{redirect:'manual'});assert.equal(redirected.status,308);assert.equal(redirected.headers.get('location'),base+'/market-explained?fixture=1');
  for(const [path,method] of [['/','GET'],['/trade/btc','GET'],['/api/account','POST'],['/market-explained','POST'],['/christmas','GET'],['/certificate/verify','GET']]){
   const r=await mf.dispatchFetch(base+path,{method,headers:{cookie:'PRIVATE_FIXTURE',authorization:'PRIVATE_FIXTURE'},...(method==='POST'?{body:'unchanged'}:{})});assert.equal(r.headers.get('x-origin-fixture'),'untouched');assert.deepEqual(await r.json(),{path,method,cookie:'PRIVATE_FIXTURE',authorization:'PRIVATE_FIXTURE',body:method==='POST'?'unchanged':null});
  }
  for(const m of ['invalid','failure']){mode=m;const r=await mf.dispatchFetch(base+'/market-explained');assert.equal(r.status,503);assert.match(r.headers.get('x-robots-tag'),/noindex/);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('retry-after'),'60');}
  mode='empty';const empty=await mf.dispatchFetch(base+'/market-explained');assert.equal(empty.status,200);assert.match(empty.headers.get('x-robots-tag'),/noindex/);
  console.log('PASS actual section Worker: compatible legacy/PPI/Bitcoin fixtures, original mark, metadata, GET/HEAD, sitemap, preview isolation, redirects, malformed/unavailable store denial and unchanged unrelated/private methods. No live data or publication.');
 }finally{await mf.dispose();}
}
