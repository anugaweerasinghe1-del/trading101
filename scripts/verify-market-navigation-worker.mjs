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
 const js=readFileSync('.build/market-navigation.js','utf8'),css=readFileSync('.build/market-navigation.css','utf8');
 const meta=JSON.parse(readFileSync('.build/market-navigation-meta.json'));
 for(const path of ['src/components/Navigation.tsx','src/components/MobileBottomNav.tsx','src/components/ThemeToggle.tsx','src/components/brand/BrandMark.tsx'])assert.ok(meta.inputs[path],path);
 for(const path of ['src/hooks/useAuth.tsx','src/lib/cloudPortfolio.ts','src/lib/portfolio.ts'])assert.ok(!meta.inputs[path],path);
 const options={modules:true,script:readFileSync(args[1],'utf8'),compatibilityDate:'2026-12-14',outboundService:async request=>Response.json({path:new URL(request.url).pathname,method:request.method,authorization:request.headers.get('authorization'),body:['GET','HEAD'].includes(request.method)?null:await request.text()},{headers:{'x-fixture':'untouched'}})};
 const mf=new Miniflare(convertV4MiniflareOptions?convertV4MiniflareOptions(options):options);
 try{
  for(const host of ['www.thetradehq.com','verified.tradehq-preview.pages.dev'])for(const [path,expected,type] of [['/market-explained/navigation.js',js,'javascript'],['/market-explained/navigation.css',css,'css']])for(const method of ['GET','HEAD']){
   const r=await mf.dispatchFetch('https://'+host+path,{method,headers:{authorization:'isolated-only'}});assert.equal(r.status,200);assert.ok(r.headers.get('content-type').includes(type));assert.equal(r.headers.get('cache-control'),'no-store');assert.match(r.headers.get('x-robots-tag'),/noindex/);assert.equal(await r.text(),method==='GET'?expected:'');
  }
  for(const path of ['/auth','/trade/btc','/certificate/verify','/market-explained/navigation.js']){
   const r=await mf.dispatchFetch('https://www.thetradehq.com'+path,{method:'POST',headers:{authorization:'isolated-only'},body:'original'});assert.equal(r.headers.get('x-fixture'),'untouched');assert.deepEqual(await r.json(),{path,method:'POST',authorization:'isolated-only',body:'original'});
  }
  console.log('PASS shared navigation runtime: exact JS/CSS GET/HEAD, cache/preview headers, true shared component inputs, no portfolio/application providers and untouched non-GET/auth/trade/certificate routes.');
 }finally{await mf.dispose();}
}
