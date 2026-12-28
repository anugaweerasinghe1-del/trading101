/** Actual Worker runtime: only the editorial shell/module change. No real auth or publication. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {dirname,join,delimiter,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const args=process.argv.slice(2);
if(args[0]!=='--runtime')execFileSync('npx',['--yes','--package=wrangler@4','--','node',fileURLToPath(import.meta.url),'--runtime',resolve(args[0])],{stdio:'inherit'});
else{
 const packageRoot=process.env.TRADEHQ_MINIFLARE_ROOT||process.env.PATH.split(delimiter).map(p=>join(dirname(p),'miniflare')).find(p=>existsSync(join(p,'package.json')));assert.ok(packageRoot);
 const pkg=JSON.parse(readFileSync(join(packageRoot,'package.json')));const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(join(packageRoot,pkg.main)));
 const source=readFileSync('.build/editorial-owner-desk.js','utf8'),meta=JSON.parse(readFileSync('.build/editorial-owner-desk-meta.json'));
 const shell='<!doctype html><html><head><title>Original shell</title><script type="module" src="/assets/index-BJJJAq_N.js"></script></head><body><div id="root"></div></body></html>';
 let upstream=0;
 const options={modules:true,script:readFileSync(args[1],'utf8'),compatibilityDate:'2026-12-14',outboundService:async request=>{
  upstream++;const url=new URL(request.url);
  if(url.hostname==='www.thetradehq.com'&&/^\/admin\/market-explained\/?$/.test(url.pathname)&&request.method==='GET'){
   assert.equal(request.headers.get('if-none-match'),null);assert.equal(request.headers.get('range'),null);
   const body=url.searchParams.has('drift')?shell.replace('index-BJJJAq_N','different-root'):shell;
   return new Response(body,{status:url.searchParams.has('failure')?503:200,headers:{'content-type':url.searchParams.has('type')?'text/plain':'text/html','cache-control':'public,max-age=14400','etag':'old','x-original':'preserved'}});
  }
  return Response.json({host:url.hostname,path:url.pathname,method:request.method,cookie:request.headers.get('cookie'),authorization:request.headers.get('authorization'),body:['GET','HEAD'].includes(request.method)?null:await request.text()},{headers:{'x-original':'untouched'}});
 }};
 const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
 try{
  const base='https://www.thetradehq.com';
  for(const path of ['/assets/AdminMarketExplained-4L5duiNn.js',meta.path])for(const method of ['GET','HEAD']){
   const n=upstream,r=await mf.dispatchFetch(base+path,{method});assert.equal(r.status,200);assert.equal(upstream,n);assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('content-type'),/javascript/);assert.equal(await r.text(),method==='GET'?source:'');
  }
  for(const path of ['/admin/market-explained','/admin/market-explained/'])for(const method of ['GET','HEAD']){
   const r=await mf.dispatchFetch(base+path,{method,headers:{'if-none-match':'old',range:'bytes=0-1'}});assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('etag'),null);assert.equal(r.headers.get('x-original'),'preserved');assert.match(r.headers.get('x-robots-tag'),/noindex/);
   const html=await r.text();if(method==='HEAD'){assert.equal(html,'');continue;}
   const map=html.match(/<script type="importmap">(.*?)<\/script>/);assert.ok(map);assert.deepEqual(JSON.parse(map[1]),{imports:{'/assets/AdminMarketExplained-4L5duiNn.js':meta.path}});assert.equal(html.replace(map[0],''),shell);
  }
  for(const query of ['drift','failure','type']){
   const r=await mf.dispatchFetch(base+'/admin/market-explained?'+query);assert.equal(r.status,query==='failure'?503:200);assert.ok(!(await r.text()).includes('type="importmap"'));
  }
  for(const [host,path,method] of [['www.thetradehq.com','/auth','GET'],['www.thetradehq.com','/admin/other','GET'],['www.thetradehq.com','/admin/market-explained','POST'],['www.thetradehq.com','/assets/AdminMarketExplained-other.js','GET'],['other.example','/admin/market-explained','GET']]){
   const r=await mf.dispatchFetch('https://'+host+path,{method,headers:{cookie:'isolated-cookie',authorization:'isolated-auth'},...(method==='POST'?{body:'unaltered'}:{})});assert.equal(r.headers.get('x-original'),'untouched');assert.deepEqual(await r.json(),{host,path,method,cookie:'isolated-cookie',authorization:'isolated-auth',body:method==='POST'?'unaltered':null});
  }
  console.log('PASS actual editorial Worker: exact module GET/HEAD, shell-only import map/cache refresh, upstream drift/failure fallback and untouched auth/private/other routes.');
 }finally{await mf.dispose();}
}
