import assert from 'node:assert/strict';
import {contrastRatio} from './verify-wiki-share-contrast.mjs';

function composite(layers) {
  let background=[255,255,255];
  for(const layer of layers.toReversed()) {
    const values=layer.match(/[\d.]+/g).map(Number),alpha=values[3]??1;
    background=values.slice(0,3).map((value,index)=>value*alpha+background[index]*(1-alpha));
  }
  return `rgb(${background.join(',')})`;
}

/** Original T-04 disclaimer and transient chart labels, in their actual rendered backgrounds. */
export async function verifySentinelContrast({send,evaluate,waitUntil,origin,delay}) {
  let count=0;
  for(const theme of ['light','dark'])for(const [width,height] of [[320,800],[1440,900]]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});
    await send('Page.navigate',{url:origin+'/challenge'});
    await waitUntil(`location.pathname==='/challenge'&&!!document.querySelector('main h1')&&!document.querySelector('#prerender-seo')`,'Challenge hydrates');
    await waitUntil(`[...document.querySelectorAll('button[aria-label*=theme]')].some(b=>b.getClientRects().length)`,'Challenge theme control mounts');
    await evaluate(`(()=>{if(document.documentElement.classList.contains('light')!==${theme==='light'})[...document.querySelectorAll('button[aria-label*=theme]')].find(b=>b.getClientRects().length).click();return true;})()`);
    await delay(250);
    const notice=await evaluate(`(()=>{const e=[...document.querySelectorAll('main p')].find(p=>p.textContent.trim()==='(Educational simulation only — not financial advice.)'),layers=[];for(let p=e;p;p=p.parentElement)layers.push(getComputedStyle(p).backgroundColor);return {color:getComputedStyle(e).color,layers};})()`);
    assert.ok(contrastRatio(composite([notice.color,...notice.layers]),composite(notice.layers))>=4.5,'Challenge notice contrast '+theme+'/'+width);
    count++;
    const registration=await send('Page.addScriptToEvaluateOnNewDocument',{source:`
      window.__sentinelSkeletonContrast=[];
      new MutationObserver(()=>{
        if(document.documentElement.classList.contains('light')!==${theme==='light'})return;
        for(const e of document.querySelectorAll('[class~="bg-secondary/30"] .text-xs')) {
          const text=e.textContent.trim();
          if(!['O','H','L','C','Vol'].includes(text)||!e.getBoundingClientRect().width)continue;
          const layers=[];for(let p=e;p;p=p.parentElement)layers.push(getComputedStyle(p).backgroundColor);
          if(!window.__sentinelSkeletonContrast.some(row=>row.text===text))window.__sentinelSkeletonContrast.push({text,color:getComputedStyle(e).color,layers});
        }
      }).observe(document,{subtree:true,childList:true,attributes:true});
    `});
    try {
      for(const path of ['/trade','/trade/eth']) {
        await send('Page.navigate',{url:origin+path});
        await waitUntil(`location.pathname===${JSON.stringify(path)}&&window.__sentinelSkeletonContrast?.length===5`,'Capture ordinary chart-loading labels '+path);
        const labels=await evaluate('window.__sentinelSkeletonContrast');
        for(const label of labels) {
          assert.ok(contrastRatio(composite([label.color,...label.layers]),composite(label.layers))>=4.5,'Chart loading '+label.text+' contrast '+path+'/'+theme+'/'+width);
          count++;
        }
      }
    } finally {await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:registration.identifier});}
  }
  assert.equal(count,44);
  console.log('PASS original T-04 Challenge and chart-loading labels: 44 computed contrast checks in both themes and widths');
}
