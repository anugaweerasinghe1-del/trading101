import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {settledCourseSnapshot} from './settled-course-snapshot.mjs';
const audit='docs/audits/seo-geo-batch-2-2026-12-01/';
const contracts=JSON.parse(readFileSync(audit+'expectations.json','utf8'));
const baseline=JSON.parse(readFileSync(audit+'before.json','utf8'));
const httpBefore=JSON.parse(readFileSync(audit+'http-before.json','utf8'));
const normalize=text=>text.replace(/\s+/g,' ').trim();

// Isolated editorial delta; retain the historical snapshot and every other assertion.
const educationExampleCopy = {
 before: 'Good material shows losing examples; bad material only shows winners.',
 after: 'Check whether examples include unfavorable outcomes and explain how they were selected.',
};

// Independent expectations for the two approved BTC additions. Do not derive
// these from the production FAQ catalogue or modify the historical snapshots.
const btcAddedFaqs=[
 {question:'Can I use a Bitcoin simulator with fake money?',answer:'Yes. TradeHQ lets you practice Bitcoin (BTC) orders with virtual cash instead of buying actual Bitcoin. No deposit or account is required for core guest practice. Virtual balances cannot be withdrawn as real money.'},
 {question:'What happens in a Bitcoin simulation when the price falls?',answer:'A falling practice price reduces the simulated value of an existing BTC holding, all else equal. Compare quantity multiplied by price before and after the change, and account for simulated fees. This exercise illustrates volatility rather than predicting future prices.'},
];
const btcStaticFaqAnchor='How to practice Bitcoin trading in Colombo as a student? — ';
const btcStaticFaqInsertion=btcAddedFaqs.map(({question,answer})=>question+' — '+answer+' ').join('');
// Independent copy contract for PR #643; historical snapshots stay unchanged.
const btcLesson = {
 heading: 'Bitcoin price drops: a virtual-money practice example',
 paragraphs: [
  'Suppose a fictional Bitcoin price falls from $50,000 to $40,000. A virtual holding of 0.02 BTC falls in value from $1,000 to $800: a $200 loss, or 20%, before fees.',
  'A return from $40,000 to $50,000 requires a 25% rise, not 20%. Percentage losses and recoveries have different starting values.',
  'Use the Bitcoin simulator to inspect quantity, practice price, fees and portfolio value. The figures above are invented for learning, not live quotes or a prediction. You can complete the calculation without placing any order.',
 ],
 links: [
  {href:'/wiki/drawdown',label:'Understand drawdown and recovery'},
  {href:'/wiki/paper-trading',label:'Learn how paper trading works'},
  {href:'/start',label:'Follow the free beginner journey'},
 ],
};

/** Independent approved-copy contract, public content only; no account or order submissions. */
export async function verifySeoGeoBatch2({send,evaluate,waitUntil,origin,fetchTarget=fetch}) {
 const http=new Map(),frames=[];
 const get=async url=>{
  if(!http.has(url)) {
   const r=await fetchTarget(url,{redirect:'manual'}),body=await r.text();
   assert.equal(r.status,200,'HTTP target '+url);
   http.set(url,{status:r.status,body,xRobotsTag:r.headers.get('x-robots-tag')||''});
  }
  return http.get(url);
 };
 try {
  for(const before of baseline.frames) {
   const {path,js,width}=before,c=contracts[path],canonical='https://www.thetradehq.com'+path;
   const response=await get(origin+path),oldHttp=httpBefore.find(r=>r.path===path);
   if(origin==='https://www.thetradehq.com')assert.equal(response.xRobotsTag,oldHttp.xRobotsTag||'',path+' unchanged production indexability');
   if(origin.endsWith('.pages.dev'))assert.match(response.xRobotsTag,/noindex/i,'Preview remains noindex');
   await send('Page.navigate',{url:'about:blank'});
   await waitUntil(`location.href==='about:blank'&&document.readyState==='complete'`,'Fresh Batch 2 render context');
   await send('Emulation.setScriptExecutionDisabled',{value:!js});
   await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});
   await send('Page.navigate',{url:origin+path});
   await waitUntil(`location.pathname===${JSON.stringify(path)}&&document.readyState==='complete'&&document.querySelector('main h1')?.textContent===${JSON.stringify(c?.h1??before.h1)}${js?"&&!!document.querySelector('meta[data-rh]')&&!document.querySelector('meta[data-static-head]')&&!document.querySelector('#prerender-seo')":""}`,'Batch 2 page ready '+path);
   if(c)await waitUntil(`(()=>{const p=document.querySelector('main [data-route-answer]');if(!p?.getClientRects().length)return false;for(let e=p;e;e=e.parentElement){const s=getComputedStyle(e);if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)<0.99)return false;}return true;})()`,'Visible Batch 2 answer '+path);
   const dynamicParagraphSelectors=before.dynamicParagraphSelectors??[];
   const readSnapshot=()=>evaluate(`(()=>{const dynamicParagraphSelectors=${JSON.stringify(dynamicParagraphSelectors)};const h=document.querySelector('main h1'),main=document.querySelector('main'),p=main.querySelector('[data-route-answer]'),keys=['description','og:title','og:description','twitter:title','twitter:description','robots'];return {title:document.title,h1:h.textContent,h1s:main.querySelectorAll('h1').length,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(e=>e.href),meta:Object.fromEntries(keys.map(k=>[k,[...document.querySelectorAll('meta[name="'+k+'"],meta[property="'+k+'"]')].map(e=>e.content)])),answer:{count:main.querySelectorAll('[data-route-answer]').length,next:h.nextElementSibling?.textContent,tag:h.nextElementSibling?.tagName,top:p?.getBoundingClientRect().top,bottom:p?.getBoundingClientRect().bottom},example:main.querySelector('[data-route-example]')?.textContent,bodyText:document.body.innerText,text:main.innerText,dynamicParagraphs:dynamicParagraphSelectors.flatMap(selector=>[...main.querySelectorAll(selector)].map(e=>e.textContent)),paragraphs:[...main.querySelectorAll('p')].filter(e=>!e.closest('[data-tradehq-video]')&&!dynamicParagraphSelectors.some(selector=>e.matches(selector))).map(e=>e.textContent),links:[...main.querySelectorAll('[data-route-next-actions] a')].map(e=>({href:e.getAttribute('href'),label:e.textContent.trim(),visible:!!e.getClientRects().length})),ids:[...main.querySelectorAll('[id]')].map(e=>e.id),schemaTypes:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(e=>{try{const d=JSON.parse(e.textContent);return (Array.isArray(d)?d:[d]).flatMap(v=>Array.isArray(v['@type'])?v['@type']:v['@type']?[v['@type']]:[])}catch{return []}}).sort(),courseSchemaUrls:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(e=>{try{const d=JSON.parse(e.textContent);return (Array.isArray(d)?d:[d]).filter(v=>v['@type']==='Course'||(Array.isArray(v['@type'])&&v['@type'].includes('Course'))).map(v=>v.url).filter(Boolean)}catch{return []}}).map(u=>new URL(u,location.origin).href).sort(),courseCardUrls:[...main.querySelectorAll('#tracks a[href^="/courses/"]')].map(e=>new URL(e.getAttribute('href'),location.origin).href).sort(),itemListUrls:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(e=>{try{const d=JSON.parse(e.textContent);return (Array.isArray(d)?d:[d]).filter(v=>v['@type']==='ItemList').flatMap(v=>(v.itemListElement||[]).map(i=>i.url).filter(Boolean))}catch{return []}}).map(u=>new URL(u,location.origin).href).sort(),learningActivation:(()=>{const card=main.querySelector('[data-testid="learning-activation-card"]');if(!card)return null;const description=card.querySelector('p.text-sm.leading-relaxed.text-muted-foreground'),link=card.querySelector('a[href]');return {state:card.getAttribute('data-activation-state'),heading:card.querySelector('h2')?.textContent?.trim()??'',description:description?.textContent?.trim()??'',href:link?.getAttribute('href')??'',button:link?.textContent?.trim()??''};})(),overflow:document.documentElement.scrollWidth>innerWidth};})()`);
   const a=path==='/courses'&&js ? await settledCourseSnapshot(readSnapshot) : await readSnapshot();
   assert.equal(a.h1s,1,path+' one H1');assert.equal(a.overflow,false,path+' '+width+' no overflow');
   assert.deepEqual(a.canonical,[canonical],path+' one self-canonical');
   assert.deepEqual(a.meta.robots,before.meta.robots,path+' unchanged DOM indexability');
   if(path!=='/courses'||!js) {
    assert.deepEqual(a.schemaTypes,before.schemaTypes,path+' existing schema types, no added FAQ');
   }
   if(path==='/courses') {
    if(js) {
     const stableTypes=types=>types.filter(type=>type!=='Course');
     assert.deepEqual(stableTypes(a.schemaTypes),stableTypes(before.schemaTypes),path+' stable schema types; approved Course inventory is data-driven');
     assert.equal(a.schemaTypes.filter(type=>type==='Course').length,a.courseSchemaUrls.length,'/courses every Course schema has a URL');
     // Hydrated React renders the interactive card grid and data-driven Course/ItemList JSON-LD.
     await waitUntil(`document.querySelectorAll('main #tracks a[href^="/courses/"]').length>=4`,'/courses hydrated approved track cards');
     assert.ok(a.courseCardUrls.length>=4,'/courses visible approved track cards');
     assert.equal(new Set(a.courseCardUrls).size,a.courseCardUrls.length,'/courses unique visible track URLs');
     const paths=urls=>urls.map(url=>new URL(url).pathname).sort();
     assert.ok(a.courseSchemaUrls.every(url=>new URL(url).origin==='https://www.thetradehq.com'),'/courses Course schema uses canonical publisher URLs');
     assert.ok(a.itemListUrls.every(url=>new URL(url).origin==='https://www.thetradehq.com'),'/courses ItemList uses canonical publisher URLs');
     assert.deepEqual(paths(a.courseSchemaUrls),paths(a.courseCardUrls),'/courses Course schema paths match visible approved track cards');
     assert.deepEqual(paths(a.itemListUrls),paths(a.courseCardUrls),'/courses ItemList paths match visible approved track cards');
    } else {
     // The no-JS prerender is a publisher-readable course catalogue, not the hydrated React card grid.
     for (const title of ['Options Trading Fundamentals','Futures & Derivatives','Macro Reading for Traders','Trading Decisions and Behaviour']) {
      assert.ok(a.bodyText.includes(title),`/courses no-JS publisher notes include ${title}`);
     }
    }
   }
   if(c) {
    assert.equal(a.title,c.title,path);assert.deepEqual(a.meta.description,[c.description],path);
    for(const key of ['og:title','twitter:title']) {assert.equal(a.meta[key].length,before.meta[key].length,path+' preserve social presence');if(a.meta[key].length)assert.deepEqual(a.meta[key],[c.title],path+' '+key);}
    for(const key of ['og:description','twitter:description']) {assert.equal(a.meta[key].length,before.meta[key].length,path+' preserve social presence');if(a.meta[key].length)assert.deepEqual(a.meta[key],[c.description],path+' '+key);}
    assert.equal(a.answer.count,1,path+' one marked answer');assert.equal(a.answer.tag,'P');assert.equal(a.answer.next,c.answer,path+' exact answer directly below H1');
    assert.ok(a.answer.top>=0&&a.answer.bottom<=900,path+' complete answer is on first screen');
    assert.equal(normalize(a.bodyText).split(c.answer).length-1,1,path+' no duplicated intro anywhere visible');
    if(c.example){assert.equal(a.example,c.example);assert.equal(normalize(a.bodyText).split(c.example).length-1,1,path+' example moved once');}
    // Keep the historical audit snapshot intact. The approved beginner entry
    // replaces only the catalogue lead action; all SEO and listing checks remain.
    const nextLinks=path==='/courses'
      ? [{href:'/start',label:'Start Here: Your First Practice Trade'}]
      : c.links;
    for(const link of nextLinks) {
     assert.ok(a.links.some(l=>l.href===link.href&&l.label===link.label&&l.visible),path+' next action '+link.label);
     const dest=new URL(link.href,origin);if(dest.hash){assert.equal(dest.pathname,path,'Same-page anchor');assert.ok(a.ids.includes(decodeURIComponent(dest.hash.slice(1))),path+' resolved anchor '+dest.hash);}
     dest.hash='';
     if(dest.origin!==origin&&origin.startsWith('http://127.0.0.1')) {
      assert.equal(httpBefore.find(row=>row.path===dest.href)?.status,200,'External source has a separately recorded live baseline');continue;
     }
     const r=await get(dest.href);
     if(dest.origin===origin)assert.ok(r.body.includes('rel="canonical" href="https://www.thetradehq.com'+dest.pathname+'"'),'Internal link canonical '+dest.pathname);
    }
   } else {
    assert.equal(a.title,before.title,path+' control title');assert.deepEqual(a.meta,before.meta,path+' control metadata');assert.equal(a.h1,before.h1);
    if(dynamicParagraphSelectors.length) {
     assert.equal(a.dynamicParagraphs.length,before.dynamicParagraphCount??dynamicParagraphSelectors.length,path+' date-selected dynamic paragraph count');
     assert.ok(a.dynamicParagraphs.every(p=>normalize(p).length>20),path+' date-selected dynamic paragraph remains present');
     assert.ok(a.text.includes('Hypothetical exercise — figures, quotes and events are invented assumptions, not current market news.'),path+' rotating practice context remains explicitly labelled hypothetical');
     if(path==='/' && js) {
      const lead=a.learningActivation;
      assert.ok(lead,'/ learning activation card remains visible');
      assert.match(lead.state,/^(start|journey|lesson|mastery|quick-read|trade|recall)$/,'/ learning activation state is recognized');
      assert.ok(lead.heading.length>0&&lead.description.length>20,'/ learning activation has a useful state-specific heading and explanation');
      assert.match(lead.href,/^\/(?!\/)/,'/ learning activation action stays on-site');
      assert.ok(lead.button.length>0,'/ learning activation action has a visible label');
     }
    }
    // The approved beginner-path release adds only these homepage fallback words.
    const beginnerCopy = "Choose Start Trading Free to begin a free quote-and-fee lesson. Then decide whether to place a virtual trade using the $100,000 practice portfolio. No signup is required.";
    let expectedContent = before.content;
    const expectedParagraphs = [...before.editorialParagraphs];
    if(path==='/learn') {
     assert.equal(expectedContent.split(educationExampleCopy.before).length,2,'One historical education-example bullet');
     expectedContent=expectedContent.replace(educationExampleCopy.before,educationExampleCopy.after);
    }
    if (path === '/' && !js) {
     expectedContent = expectedContent
      .replace('TradeHQ — Free Paper Trading Simulator Learning notes:', 'TradeHQ — Free Paper Trading Simulator Start Trading Free Launch Simulator Explore lessons Begin with a free quote-and-fee lesson. No real money. Learning notes:')
      .replace('Ways to begin learning Open the markets', 'Ways to begin learning '+beginnerCopy+' Open the markets');
     expectedParagraphs.splice(6, 0, beginnerCopy);
    }
    // The sitewide practice release adds these order-panel instructions only.
    // Preserve the independent exact comparison for every existing editorial paragraph.
    if (path === '/trade/btc' && js) expectedParagraphs.splice(3, 0,
      "Amount is the number of units, for example 1. Buy adds a holding; Sell removes units you already hold. Use this panel's price and 0.1% fee to check the cash estimate; chart inputs can differ. The final Buy or Sell button records your virtual order.",
      "If enabled, write a reason before submitting your virtual order.");
    if(path==='/trade/btc'&&!js) {
     // Prerender emits the FAQ as list items, not editorial paragraphs.
     assert.equal(expectedContent?.split(btcStaticFaqAnchor).length,2,path+' one historical FAQ insertion point');
     expectedContent=expectedContent.replace(btcStaticFaqAnchor,btcStaticFaqInsertion+btcStaticFaqAnchor);
    }
    if (path === '/trade/btc') {
     if (js) {
      const index=expectedParagraphs.findIndex(p=>p.startsWith('Use TradeHQ to practise BTC cryptocurrency trading'));
      assert.ok(index>=0,'One historical student-use paragraph anchor');
      expectedParagraphs.splice(index,0,...btcLesson.paragraphs);
      assert.deepEqual(await evaluate(`(()=>{const s=document.querySelector('section[aria-labelledby="btc-drawdown-lesson"]');return s?{heading:s.querySelector('h2')?.textContent,paragraphs:[...s.querySelectorAll('p')].map(p=>p.textContent),links:[...s.querySelectorAll('a')].map(a=>({href:a.getAttribute('href'),label:a.textContent})),count:document.querySelectorAll('#btc-drawdown-lesson').length}:null;})()`),{...btcLesson,count:1},'One exact hydrated Bitcoin lesson and learning links');
     } else {
      const contentAnchor='Asset-specific worksheet (hypothetical) ';
      assert.equal(expectedContent.split(contentAnchor).length,2,'One historical worksheet heading');
      expectedContent=expectedContent.replace(contentAnchor,[btcLesson.heading,...btcLesson.paragraphs].join(' ')+' '+contentAnchor);
      const linkAnchor='Bitcoin project FAQ ';
      assert.equal(expectedContent.split(linkAnchor).length,2,'One historical primary-reference link');
      expectedContent=expectedContent.replace(linkAnchor,linkAnchor+btcLesson.links.map(l=>l.label).join(' ')+' ');
      expectedParagraphs.splice(4,0,...btcLesson.paragraphs);
     }
    }
    if(expectedContent!==null)assert.equal(normalize(a.text),expectedContent,path+' exact control content with approved beginner copy');
    assert.deepEqual(a.paragraphs.map(normalize).filter(p=>p.length>60),expectedParagraphs,path+' exact editorial paragraphs');
    if(path==='/trade/btc'&&js) {
     // Hydrated answers are accordion panels. Keep the original, collapsed
     // paragraph assertion above and validate only the approved new answers.
     for(const {question,answer} of btcAddedFaqs) {
      const findButton=`Array.from(document.querySelectorAll('main section[aria-label="Frequently Asked Questions"] button')).filter(b=>b.textContent.trim()===${JSON.stringify(question)})`;
      assert.equal(await evaluate(`${findButton}.length`),1,path+' exactly one FAQ question '+question);
      assert.equal(await evaluate(`(()=>{const b=${findButton}[0];if(!b.getClientRects().length||b.getAttribute('aria-expanded')!=='false')return false;b.click();return true;})()`),true,path+' visible collapsed FAQ '+question);
      await waitUntil(`(()=>{const b=${findButton}[0],panel=document.getElementById(b.getAttribute('aria-controls')),p=panel?.querySelector('p');return b.getAttribute('aria-expanded')==='true'&&!!p?.getClientRects().length&&p.textContent.trim()===${JSON.stringify(answer)};})()`,path+' exact visible FAQ answer '+question);
      await evaluate(`${findButton}[0].click()`);
     }
    }
   }
   frames.push({path,js,width,status:response.status,title:a.title,h1:a.h1,canonical:a.canonical,meta:a.meta,answer:c?a.answer.next:null,answerTop:c?a.answer.top:null,answerBottom:c?a.answer.bottom:null,example:a.example??null,links:c?a.links:[],schemaTypes:a.schemaTypes,dynamicParagraphs:a.dynamicParagraphs??[],learningActivation:a.learningActivation??null,result:'PASS'});
  }
 } finally {await send('Emulation.setScriptExecutionDisabled',{value:false});}
 console.log(`PASS SEO/GEO Batch 2: ${frames.length} cases, 15 targets + 5 controls × mobile/desktop × JS off/on; status, exact head, one canonical/H1, indexability, visible unique leads, verified links, schema types and layout.`);
 return {frames,links:[...http].map(([url,r])=>({url,status:r.status,xRobotsTag:r.xRobotsTag})),result:'PASS'};
}

/** Disposable guest browser only. Opens an order preview; never confirms an order. */
export async function verifySeoGeoBatch2GuestFlow({send,evaluate,waitUntil,origin}) {
 await send('Emulation.setScriptExecutionDisabled',{value:false});
 await send('Emulation.setDeviceMetricsOverride',{width:320,height:900,deviceScaleFactor:1,mobile:true});
 await send('Page.navigate',{url:origin+'/trade/qqq'});
 await waitUntil(`document.querySelector('button[aria-label="Practice QQQ (virtual): open order panel"]')?.getClientRects().length&&!document.querySelector('#prerender-seo')`,'QQQ guest launcher');
 assert.deepEqual(await evaluate(`Object.keys(localStorage).filter(k=>k.includes('auth-token'))`),[],'Fresh guest, no signed-in account');
 await evaluate(`document.querySelector('button[aria-label="Practice QQQ (virtual): open order panel"]').click()`);
 await waitUntil(`!!document.querySelector('[role="dialog"] input[aria-label="Amount in QQQ"]')`,'QQQ amount input');
 await waitUntil(`(()=>{const r=document.querySelector('[role="dialog"] input[aria-label="Amount in QQQ"]').getBoundingClientRect();return r.height>0&&r.width>0&&r.top>=0&&r.bottom<900;})()`,'QQQ drawer is visible');
 await new Promise(resolve=>setTimeout(resolve,350));
 await evaluate(`document.querySelector('[role="dialog"] input[aria-label="Amount in QQQ"]').focus()`);
 await send('Input.insertText',{text:'1'});
 await waitUntil(`[...document.querySelector('[role="dialog"] input[aria-label="Amount in QQQ"]').closest('[role="dialog"]').querySelectorAll('button')].some(b=>b.textContent.trim()==='Buy QQQ'&&!b.disabled)`,'QQQ one-unit guest preview');
 const qqq=await evaluate(`document.querySelector('[role="dialog"] input[aria-label="Amount in QQQ"]').closest('[role="dialog"]').innerText`);
 assert.match(qqq,/QQQ/);assert.match(qqq,/Virtual execution input/);
 const price=Number(qqq.match(/\$([\d,.]+) USD\/unit/)[1].replaceAll(',',''));
 const total=Number(qqq.match(/Estimated cash used\s*\$([\d,.]+)/)[1].replaceAll(',',''));
 assert.ok(price>0&&Math.abs(total-price*1.001)<=0.03,'One-unit preview includes the 0.1% simulated fee, allowing displayed-price rounding');
 await evaluate(`document.querySelector('button[aria-label="Close order panel"]').click()`);
 await send('Page.navigate',{url:origin+'/daily'});
 await waitUntil(`!!document.querySelector('#daily-scenario button')&&!document.querySelector('#prerender-seo')`,'Daily guest scenario');
 // Only disposable local guest progress is reset; no authentication or remote write.
 await evaluate(`window.__batch2BeforeReload=true;localStorage.removeItem('tradehq:daily-streak');localStorage.removeItem('tradehq:deeper-practice:v1')`);
 await send('Page.reload');
 await waitUntil(`!window.__batch2BeforeReload&&document.readyState==='complete'&&!document.querySelector('#prerender-seo')&&!!document.querySelector('#daily-scenario button:not(:disabled)')`,'Fresh daily choice');
 await evaluate(`document.querySelector('#daily-scenario button:not(:disabled)').click()`);
 await waitUntil(`document.querySelector('main').textContent.includes('Decision Review')&&!!localStorage.getItem('tradehq:daily-streak')`,'Daily choice explanation and saved guest progress');
 await waitUntil(`!!document.querySelector('button[aria-controls="case-study-content"]')`,'Optional longer case action');
 await evaluate(`document.querySelector('button[aria-controls="case-study-content"]').click()`);
 await waitUntil(`!!document.querySelector('#case-study-content input[type="radio"]')`,'Daily longer case opens');
 // The initial bank query intentionally reconciles progress and clears a pick.
 // Wait for that existing effect before testing answer selection/persistence.
 await waitUntil(`document.querySelector('#deeper-practice')?.dataset.practiceBankState==='settled'`,'Daily bank query settles');
 await evaluate(`window.__batch2DailyInputReady=false;requestAnimationFrame(()=>requestAnimationFrame(()=>{window.__batch2DailyInputReady=true}));true`);
 await waitUntil(`window.__batch2DailyInputReady===true`,'Daily bank reconciliation reaches the rendered frame');
 assert.match(await evaluate(`document.querySelector('#case-study-content').innerText`),/Question 1 of 10/);
 await evaluate(`document.querySelector('#case-study-content input[type="radio"]').click()`);
 try {
  await waitUntil(`[...document.querySelectorAll('#case-study-content button')].some(b=>b.textContent.startsWith('Check answer')&&!b.disabled)`,'Daily answer selection enables check');
 } catch(error) {
  console.error('DAILY_SELECTION_STATE',JSON.stringify(await evaluate(`({bank:document.querySelector('#deeper-practice')?.dataset.practiceBankState,radios:[...document.querySelectorAll('#case-study-content input[type=radio]')].map(e=>({checked:e.checked,disabled:e.disabled})),buttons:[...document.querySelectorAll('#case-study-content button')].map(e=>({label:e.textContent,disabled:e.disabled}))})`)));
  throw error;
 }
 await evaluate(`[...document.querySelectorAll('#case-study-content button')].find(b=>b.textContent.startsWith('Check answer')).click()`);
 await waitUntil(`!!document.querySelector('#case-study-content [role="status"]')`,'Daily worked explanation');
 await evaluate(`[...document.querySelectorAll('#case-study-content button')].find(b=>b.textContent.trim()==='Next question').click()`);
 await waitUntil(`document.querySelector('#case-study-content').innerText.includes('Question 2 of 10')`,'Daily next question');
 await evaluate(`window.__batch2BeforeReload=true`);
 await send('Page.reload');
 await waitUntil(`!window.__batch2BeforeReload&&document.readyState==='complete'&&!document.querySelector('#prerender-seo')&&!!document.querySelector('button[aria-controls="case-study-content"]')`,'Reloaded Daily');
 await evaluate(`document.querySelector('button[aria-controls="case-study-content"]').click()`);
 await waitUntil(`document.querySelector('#case-study-content')?.innerText.includes('Question 2 of 10')`,'Daily guest progress retained across reload');
 assert.deepEqual(await evaluate(`Object.keys(localStorage).filter(k=>k.includes('auth-token'))`),[],'Still guest, no signed-in account');
 console.log('PASS Batch 2 guest flows: QQQ quantity/fee preview (no order submitted); Daily choice/explanation, optional case and saved question progress after reload; no account writes.');
 return {qqq:'PASS: guest quantity and 0.1% fee preview; no order submitted',daily:'PASS: scenario choice/explanation, optional ten-question case, next question and reload persistence',accountWrites:0};
}
