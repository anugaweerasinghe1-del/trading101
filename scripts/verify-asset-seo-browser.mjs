import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const published=JSON.parse(readFileSync('scripts/fixtures/asset-seo-published.json','utf8'));

/** Real document head assertions; do not infer hydration from shared function calls. */
export async function verifyAssetSeoBrowser({send,evaluate,waitUntil,origin}) {
  const frames=[];
  for(const width of [320,1440]) for(const js of [false,true]) {
    // Leave the running application before disabling its script callbacks.
    // Disabling an active document can make queued native callbacks unrunnable.
    await send('Page.navigate',{url:'about:blank'});
    await waitUntil(`location.href==='about:blank'&&document.readyState==='complete'`,'Fresh asset metadata context');
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===320});
    await send('Emulation.setScriptExecutionDisabled',{value:!js});
    for(const id of ['btc','gold','sol','eth','qqq','crm']) {
      const path='/trade/'+id,expected=published.find(r=>r.path===path).metadata;
      await send('Page.navigate',{url:origin+path});
      await waitUntil(`location.pathname===${JSON.stringify(path)} && document.readyState==='complete' ${js?"&& !!document.querySelector('meta[data-rh]') && !document.querySelector('meta[data-static-head]') && !document.querySelector('#prerender-seo')":""}`,path+' document/hydration ready');
      const actual=await evaluate(`({title:document.title,descriptions:[...document.querySelectorAll('meta[name="description"]')].map(e=>e.content),canonical:[...document.querySelectorAll('link[rel="canonical"]')].map(e=>e.href),og:[...document.querySelectorAll('meta[property="og:title"]')].map(e=>e.content),twitter:[...document.querySelectorAll('meta[name="twitter:title"]')].map(e=>e.content)})`);
      assert.equal(actual.title,expected.title,path+' title');
      assert.deepEqual(actual.descriptions,[expected.description],path+' one description');
      assert.deepEqual(actual.canonical,['https://www.thetradehq.com'+path],path+' canonical');
      for(const key of ['og','twitter']) if(actual[key].length) assert.deepEqual(actual[key],[expected.title],path+' '+key);
      frames.push({path,width,js,...actual,result:'PASS'});
    }
  }
  console.log(`PASS ${frames.length} asset metadata browser frames, including protected BTC/Gold, an override and a fallback.`);
  return frames;
}
