/** Actual workerd checks against three captured public files; no live service requests. */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {dirname,join,delimiter,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {BITCOIN_TARGETS,BITCOIN_MODULE_EDITS,BITCOIN_HTML_EDITS} from './lib/production-bitcoin-teaching-copy.mjs';
import {LIVE_ASSET,retireProductionChristmas} from './prepare-production-christmas-retirement.mjs';
const args=process.argv.slice(2);
if(args[0]!=='--runtime'){
 assert.equal(args.length,3,'Pass original root JS, Bitcoin JS and Bitcoin HTML captures.');
 execFileSync('npx',['--yes','--package=wrangler@4','--','node',fileURLToPath(import.meta.url),'--runtime',...args.map(p=>resolve(p))],{stdio:'inherit'});
}else{
 assert.equal(args.length,4);
 const paths=[LIVE_ASSET,...Object.keys(BITCOIN_TARGETS)];
 const originals=new Map(paths.map((p,i)=>[p,readFileSync(args[i+1],'utf8')]));
 const expected=new Map([[LIVE_ASSET,retireProductionChristmas(originals.get(LIVE_ASSET))]]);
 for(const [path,target] of Object.entries(BITCOIN_TARGETS)){
  const original=originals.get(path);
  assert.equal(Buffer.byteLength(original),target.bytes);
  assert.equal(createHash('sha256').update(original).digest('hex'),target.sha);
  let edited=target.edit(original);expected.set(path,edited);
  // Inverting the complete, single-match approved insertions must recover every
  // original byte, including imports, exports and all order/account code.
  const edits=path.endsWith('.js')?BITCOIN_MODULE_EDITS:BITCOIN_HTML_EDITS;
  for(const [,before,after] of [...edits].reverse()){
   assert.equal(edited.split(after).length,2);edited=edited.replace(after,before);
  }
  assert.equal(edited,original);
  assert.throws(()=>target.edit(original.replace(edits[0][1],'')),/anchor/);
 }
 const packageRoot=process.env.TRADEHQ_MINIFLARE_ROOT||process.env.PATH.split(delimiter).map(p=>join(dirname(p),'miniflare')).find(p=>existsSync(join(p,'package.json')));
 assert.ok(packageRoot,'Actual Workers runtime required.');
 const pkg=JSON.parse(readFileSync(join(packageRoot,'package.json')));
 const {Miniflare,convertV4MiniflareOptions}=await import(pathToFileURL(join(packageRoot,pkg.main)));
 const root=resolve('workers/christmas-retirement');
 const source=readFileSync(join(root,'worker.mjs'),'utf8').replace('../../scripts/lib/production-christmas-presentation.mjs','./patch.mjs').replace('../../scripts/lib/production-bitcoin-teaching-copy.mjs','./bitcoin.mjs')
    .replace('../../scripts/lib/production-learning-example-copy.mjs', './learning.mjs');
 const options={modulesRoot:root,compatibilityDate:'2026-12-15',modules:[
  {type:'ESModule',path:join(root,'worker.mjs'),contents:source},
  {type:'ESModule',path:join(root,'patch.mjs'),contents:readFileSync('scripts/lib/production-christmas-presentation.mjs','utf8')},
  {type:'ESModule',path:join(root,'bitcoin.mjs'),contents:readFileSync('scripts/lib/production-bitcoin-teaching-copy.mjs','utf8')},
      { type: 'ESModule', path: join(root, 'learning.mjs'), contents: readFileSync('scripts/lib/production-learning-example-copy.mjs', 'utf8') },
 ],outboundService:async request=>{
  const url=new URL(request.url),original=originals.get(url.pathname);
  if(original!==undefined&&request.method==='GET'){
   for(const h of ['range','if-range','if-none-match','if-modified-since'])assert.equal(request.headers.get(h),null);
   return new Response(url.searchParams.has('changed')?original.slice(0,-1)+' ':original,{headers:{'content-type':url.searchParams.has('bad-type')?'text/plain':url.pathname.endsWith('.js')?'text/javascript':'text/html','etag':'old','cache-control':'public, max-age=14400','x-origin-fixture':'preserved'}});
  }
  return Response.json({path:url.pathname,method:request.method,cookie:request.headers.get('cookie'),authorization:request.headers.get('authorization'),body:!['GET','HEAD'].includes(request.method)?await request.text():null},{headers:{'x-origin-fixture':'untouched'}});
 }};
 const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
 try{
  for(const path of paths){
   for(const method of ['GET','HEAD']){
    const r=await mf.dispatchFetch('https://www.thetradehq.com'+path,{method,headers:{range:'bytes=0-50','if-none-match':'old'}});
    assert.equal(r.status,200);assert.equal(r.headers.get('cache-control'),'no-store');assert.equal(r.headers.get('etag'),null);assert.equal(r.headers.get('x-robots-tag'),null);assert.equal(r.headers.get('x-origin-fixture'),'preserved');assert.equal(await r.text(),method==='HEAD'?'':expected.get(path));
   }
   for(const suffix of ['?changed=1','?bad-type=1']){
    const r=await mf.dispatchFetch('https://www.thetradehq.com'+path+suffix);
    assert.equal(await r.text(),suffix.includes('changed')?originals.get(path).slice(0,-1)+' ':originals.get(path));assert.equal(r.headers.get('etag'),'old');
   }
  }
  for(const [path,method] of [['/trade/btc','POST'],['/trade/eth','GET'],['/api/account','POST'],['/api/christmas/certificate','GET'],['/auth','GET']]){
   const r=await mf.dispatchFetch('https://www.thetradehq.com'+path,{method,headers:{cookie:'fixture=kept',authorization:'PRIVATE_FIXTURE'},...(method==='POST'?{body:'original body'}:{})});
   assert.equal(r.headers.get('x-origin-fixture'),'untouched');assert.deepEqual(await r.json(),{path,method,cookie:'fixture=kept',authorization:'PRIVATE_FIXTURE',body:method==='POST'?'original body':null});
  }
  await Promise.all(Array.from({length:6},async(_,i)=>{const path=paths[i%paths.length];assert.equal(await (await mf.dispatchFetch('https://www.thetradehq.com'+path)).text(),expected.get(path));}));
  assert.equal((await mf.dispatchFetch('https://www.thetradehq.com/christmas')).status,410);
  console.log('PASS actual Workers runtime: root retirement unchanged, exact Bitcoin HTML/module inserts, complete original-byte recovery, GET/HEAD, validators, non-indexing untouched, mismatched-source/type fallback, concurrent requests and unchanged private/trading methods. Loopback fixtures only.');
 }finally{await mf.dispose();}
}
