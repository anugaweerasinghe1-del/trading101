/** Actual Workers runtime with frozen public text; never calls live account or media APIs. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {dirname,join,delimiter,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {LEARNING_COPY_ENTRIES,LEARNING_COPY_TARGETS,LEARNING_EXAMPLE_COPY} from './lib/production-learning-example-copy.mjs';
if(!process.argv.includes('--runtime')){
 execFileSync('npx',['--yes','--package=wrangler@4','--','node',fileURLToPath(import.meta.url),'--runtime'],{stdio:'inherit'});
}else{
 const captures=JSON.parse(readFileSync('scripts/fixtures/learning-example-public-origin.json')).resources;
 assert.equal(captures.length,2);assert.equal(LEARNING_COPY_ENTRIES.length,2);
 const originals=new Map(captures.map(row=>[row.path,gunzipSync(Buffer.from(row.gzip,'base64')).toString('utf8')]));
 const expected=new Map();
 for(const row of LEARNING_COPY_ENTRIES){
  const original=originals.get(row.path);assert.equal(Buffer.byteLength(original),row.bytes);
  assert.equal(createHash('sha256').update(original).digest('hex'),row.sha);
  const changed=LEARNING_COPY_TARGETS[row.path].edit(original);expected.set(row.path,changed);
  assert.equal(changed.split(LEARNING_EXAMPLE_COPY.before).length,1);
  assert.equal(changed.split(LEARNING_EXAMPLE_COPY.after).length-1,row.count);
  assert.equal(changed.split(LEARNING_EXAMPLE_COPY.after).join(LEARNING_EXAMPLE_COPY.before),original,'Every non-copy byte is recoverable');
  assert.throws(()=>LEARNING_COPY_TARGETS[row.path].edit(original.replace(LEARNING_EXAMPLE_COPY.before,'')),/anchor/);
 }
 const jsonPath='/publisher-notes/learn/index.json';
 const canonical=JSON.parse(readFileSync('dist/publisher-notes/learn/index.json'));
 const canonicalList=canonical.sections.find(s=>s.h==='How to tell good trading education from bad').list;
 assert.equal(canonicalList[1],LEARNING_EXAMPLE_COPY.after,'Matches independently compiled frontend copy');
 const wanted=JSON.parse(originals.get(jsonPath));
 const section=wanted.sections.find(s=>s.h==='How to tell good trading education from bad');
 assert.equal(section.list[1],LEARNING_EXAMPLE_COPY.before);section.list[1]=canonicalList[1];
 assert.deepEqual(JSON.parse(expected.get(jsonPath)),wanted,'Only one structured bullet changes');
 const html=expected.get('/learn'),script=html.match(/<script id="publisher-notes-data" type="application\/json">([\s\S]*?)<\/script>/);
 assert.ok(script);assert.deepEqual(JSON.parse(script[1]),wanted,'Initial hydration and client navigation agree');
 const visible=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
 assert.equal(visible.split(LEARNING_EXAMPLE_COPY.after).length,2,'One visible new bullet');
 assert.equal(html.split('</head>')[0],originals.get('/learn').split('</head>')[0],'Complete head and module URLs are unchanged');
 const packageRoot=process.env.TRADEHQ_MINIFLARE_ROOT||process.env.PATH.split(delimiter).map(p=>join(dirname(p),'miniflare')).find(p=>existsSync(join(p,'package.json')));
 assert.ok(packageRoot,'Actual Workers runtime is required.');
 const pkg=JSON.parse(readFileSync(join(packageRoot,'package.json')));
 const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(join(packageRoot,pkg.main)));
 const root=resolve('workers/christmas-retirement');
 const source=readFileSync(join(root,'worker.mjs'),'utf8')
  .replace('../../scripts/lib/production-christmas-presentation.mjs','./patch.mjs')
  .replace('../../scripts/lib/production-bitcoin-teaching-copy.mjs','./bitcoin.mjs')
  .replace('../../scripts/lib/production-learning-example-copy.mjs','./learning.mjs');
 const modules=[{type:'ESModule',path:join(root,'worker.mjs'),contents:source},
  ...[['patch.mjs','production-christmas-presentation.mjs'],['bitcoin.mjs','production-bitcoin-teaching-copy.mjs'],['learning.mjs','production-learning-example-copy.mjs']].map(([path,file])=>({type:'ESModule',path:join(root,path),contents:readFileSync('scripts/lib/'+file,'utf8')}))];
 const options={modulesRoot:root,compatibilityDate:'2026-12-15',modules,outboundService:async request=>{
  const url=new URL(request.url),row=captures.find(r=>r.path===url.pathname);
  if(row&&request.method==='GET'){
   if(url.hostname==='www.thetradehq.com')for(const header of ['range','if-range','if-none-match','if-modified-since'])assert.equal(request.headers.get(header),null);
   const original=originals.get(row.path),body=url.searchParams.has('changed')?original.slice(0,-1)+' ':original;
   return new Response(body,{status:url.searchParams.has('unavailable')?503:200,headers:{'content-type':url.searchParams.has('bad-type')?'text/plain':row.contentType,'etag':'old','last-modified':'Sat, 26 Dec 2026 00:00:00 GMT','cache-control':'public, max-age=14400','content-length':String(Buffer.byteLength(body)),'x-origin-fixture':'preserved'}});
  }
  return Response.json({path:url.pathname,method:request.method,cookie:request.headers.get('cookie'),authorization:request.headers.get('authorization'),body:['GET','HEAD'].includes(request.method)?null:await request.text()},{headers:{'x-origin-fixture':'untouched'}});
 }};
 const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
 try{
  for(const path of originals.keys()){
   for(const method of ['GET','HEAD']){
    const r=await mf.dispatchFetch('https://www.thetradehq.com'+path,{method,headers:{range:'bytes=0-50','if-none-match':'old'}});
    assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');
    for(const h of ['etag','last-modified'])assert.equal(r.headers.get(h),null);
    const length=r.headers.get('content-length');
    if(length!==null)assert.equal(Number(length),Buffer.byteLength(expected.get(path)),'Runtime may synthesize the correct new length; never retain a stale length');
    assert.equal(r.headers.get('x-origin-fixture'),'preserved');assert.equal(r.headers.get('x-robots-tag'),null);
    assert.equal(await r.text(),method==='HEAD'?'':expected.get(path));
   }
   for(const suffix of ['?changed=1','?bad-type=1','?unavailable=1']){
    const r=await mf.dispatchFetch('https://www.thetradehq.com'+path+suffix);
    assert.equal(await r.text(),suffix.includes('changed')?originals.get(path).slice(0,-1)+' ':originals.get(path));
    assert.equal(r.headers.get('etag'),'old');if(suffix.includes('unavailable'))assert.equal(r.status,503);
   }
   const otherHost=await mf.dispatchFetch('https://fixture.invalid'+path);assert.equal(await otherHost.text(),originals.get(path));
  }
  for(const [path,method] of [['/learn','POST'],['/learn/country/india','GET'],['/privacy','GET'],['/api/account','POST'],['/api/certificates','GET'],['/api/trade','POST'],['/auth','GET']]){
   const r=await mf.dispatchFetch('https://www.thetradehq.com'+path,{method,headers:{cookie:'PRIVATE_FIXTURE',authorization:'PRIVATE_FIXTURE'},...(method==='POST'?{body:'untouched body'}:{})});
   assert.equal(r.headers.get('x-origin-fixture'),'untouched');assert.deepEqual(await r.json(),{path,method,cookie:'PRIVATE_FIXTURE',authorization:'PRIVATE_FIXTURE',body:method==='POST'?'untouched body':null});
  }
  await Promise.all(Array.from({length:6},async(_,i)=>{const path=[...originals.keys()][i%2];assert.equal(await(await mf.dispatchFetch('https://www.thetradehq.com'+path)).text(),expected.get(path));}));
  assert.equal((await mf.dispatchFetch('https://www.thetradehq.com/christmas')).status,410);
  console.log('PASS actual Workers runtime: one visible learning bullet, matching hydration/navigation JSON, original-byte recovery, unchanged head/modules, GET/HEAD, validators, mismatch/type/upstream fallback, concurrency and unchanged private/trading/certificate methods. Frozen public text only.');
 }finally{await mf.dispose();}
}
