import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {onRequestGet} from "../functions/[[path]]";

for(const origin of ['https://www.thetradehq.com','https://preview.tradehq-preview.pages.dev']) {
  for(const [path,target] of [['/trade/BTC','/trade/btc'],['/trade/xau','/trade/gold'],['/learn/market-orders-vs-limit-orders','/learn/article/market-orders-vs-limit-orders']]) {
    for(const suffix of ['', '/', '?ref=history&lesson=fees', '/?ref=history&lesson=fees']) {
      const response=await onRequestGet({request:new Request(origin+path+suffix),env:{ASSETS:{fetch:async()=>{throw Error('Historical redirect must not fetch an asset or shell');}}}});
      assert.equal(response.status,301);
      assert.equal(response.headers.get('Location'),origin+target+(suffix.includes('?')?'?ref=history&lesson=fees':''));
    }
  }
}
const fetches:string[]=[];
const response=await onRequestGet({request:new Request('https://www.thetradehq.com/trade/not-a-real-asset'),env:{ASSETS:{fetch:async input=>{
  fetches.push(input.url);
  return new Response('Noindex fallback',{status:input.url.endsWith('/app-shell')?200:404,headers:{'Content-Type':'text/html'}});
}}}});
assert.equal(response.status,404);assert.match(response.headers.get('X-Robots-Tag')||'',/noindex/);
assert.equal(fetches.length,2,'Unknown route keeps existing static-then-shell behavior');
const redirects=readFileSync('public/_redirects','utf8');
assert.match(redirects,/^\/trade\/xau \/trade\/gold 301$/m,'HEAD falls through to static routing and needs the same alias');
assert.equal(redirects.split('\n').filter(row=>row.startsWith('/wiki/Fibonacci-retracement ')).length,1);
assert.match(redirects,/^\/wiki\/Fibonacci-retracement \/wiki\/fibonacci-retracement 301$/m);
assert.equal(redirects.split('\n').filter(row=>row.startsWith('/learn/market-orders-vs-limit-orders ')).length,1);
assert.match(redirects,/^\/learn\/market-orders-vs-limit-orders \/learn\/article\/market-orders-vs-limit-orders 301$/m);
assert.equal(redirects.split('\n').filter(row=>row.startsWith('/learn/market-orders-vs-limit-orders/ ')).length,1);
assert.match(redirects,/^\/learn\/market-orders-vs-limit-orders\/ \/learn\/article\/market-orders-vs-limit-orders 301$/m,'Hosted Pages static routing requires an explicit slash variant');
console.log('PASS 24 alias redirects preserve origin/query and avoid asset reads; unknown route remains404/noindex; static historical aliases are exact (including educational slash variant).');
