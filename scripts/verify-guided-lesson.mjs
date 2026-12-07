import assert from 'node:assert/strict';
import { lessonData } from '../src/lib/lessonData.ts';
import { getTodayChallenge } from '../src/lib/dailyChallenge.ts';
import { loadSiteData } from './loadData.ts';

/** Isolated progress fixtures exercise layout without touching real learners. */
export async function verifyGuidedLesson({send,evaluate,waitUntil,origin,delay,publishedTracks}) {
  const {courseTracks}=await loadSiteData();
  const key='tradehq_course_progress_v1',at='2026-10-24T00:00:00.000Z';
  const journeyKey='tradehq:beginner-journey:v1',dailyKey='tradehq:daily-streak';
  const longest=courseTracks.flatMap(track=>track.lessons.map(lesson=>({track,lesson}))).sort((a,b)=>b.lesson.title.length-a.lesson.title.length)[0];
  const track=courseTracks[0];
  const completed=Object.fromEntries([...courseTracks,...publishedTracks].map(t=>[t.slug,{
    lessons:Object.fromEntries(t.lessons.map(l=>[l.slug,{status:'completed'}])),
  }]));
  const cases=[
    {name:'new learner',state:{v:1,tracks:{},updatedAt:at},href:'/start',title:'Start your learning journey',cta:'Start your learning journey'},
    {name:'resume long lesson',state:{v:1,tracks:{},updatedAt:at,lastLesson:{track:longest.track.slug,lesson:longest.lesson.slug,at}},...longest,cta:'Resume your saved lesson'},
    {name:'next lesson',state:{v:1,tracks:{[track.slug]:{lessons:{[track.lessons[0].slug]:{status:'completed'}}}},updatedAt:at},track,lesson:track.lessons[1],cta:'Continue to your next lesson'},
    {name:'courses complete',state:{v:1,tracks:completed,updatedAt:at},href:'/daily',title:"Try today's Daily Practice",cta:"Try today's Daily Practice"},
  ];
  await send('Page.navigate',{url:origin+'/learn'});
  await waitUntil(`!!document.querySelector('main h3')&&!document.querySelector('#prerender-seo')`,'Learn hydrates');
  const previous=await evaluate(`localStorage.getItem(${JSON.stringify(key)})`);
  const previousDaily=await evaluate(`localStorage.getItem(${JSON.stringify(dailyKey)})`);
  const previousJourney=await evaluate(`localStorage.getItem(${JSON.stringify(journeyKey)})`);
  try {
    await evaluate(`localStorage.removeItem(${JSON.stringify(journeyKey)});localStorage.removeItem(${JSON.stringify(dailyKey)});true`);
    for(const c of cases)for(const [width,height] of [[360,800],[390,844],[768,1024],[1280,800],[1920,1080]]) {
      await evaluate(`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(JSON.stringify(c.state))});true`);
      await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});
      await send('Page.navigate',{url:'about:blank'});
      await waitUntil(`location.href==='about:blank'&&document.readyState==='complete'`,'Fresh guided context');
      await send('Page.navigate',{url:origin+'/learn'});
      const link=c.href??`/courses/${c.track.slug}/${c.lesson.slug}`;
      const selector='[data-testid="learning-primary-next-step"]';
      await waitUntil(`document.querySelector('${selector} a')?.getAttribute('href')===${JSON.stringify(link)}&&!document.querySelector('#prerender-seo')`,'Primary learning action mounts for '+c.name);
      await evaluate(`window.__guidedFontsReady=false;document.fonts.ready.then(()=>window.__guidedFontsReady=true);true`);
      await waitUntil(`window.__guidedFontsReady===true`,'Guided fonts settle');await delay(600);
      const row=await evaluate(`(()=>{const section=document.querySelector('${selector}'),a=section.querySelector('a'),h=section.querySelector('h3'),r=h.getBoundingClientRect(),b=a.getBoundingClientRect(),card=section.getBoundingClientRect();return {actions:section.querySelectorAll('a').length,title:h.textContent,clipped:h.scrollWidth>h.clientWidth+1,linkText:a.textContent.trim(),contained:r.left>=card.left-1&&r.right<=card.right+1&&b.left>=card.left-1&&b.right<=card.right+1,overlap:r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top,overflow:document.documentElement.scrollWidth>innerWidth+1};})()`);
      assert.equal(row.actions,1,'One primary action for '+c.name);
      assert.equal(row.title,c.title??c.lesson.title,'Retain recommendation for '+c.name);
      assert.equal(row.linkText,c.cta,'Retain action for '+c.name);
      assert.equal(row.clipped,false,'Complete guided title visible for '+c.name+' at '+width);
      assert.ok(row.contained&&!row.overlap&&!row.overflow,'Readable contained guided card at '+width);
    }
    // A saved course stays primary without hiding an unfinished Beginner Journey.
    const beforeCourses=await evaluate(`Object.fromEntries(Object.keys(localStorage).map(key=>[key,localStorage.getItem(key)]))`);
    try {
      const savedCourse={v:1,tracks:{[track.slug]:{lessons:{[track.lessons[0].slug]:{status:'in-progress',scrolledPct:42,quizAnswers:{'0':0}}}}},lastLesson:{track:track.slug,lesson:track.lessons[0].slug,at},updatedAt:at};
      const journeyBase={version:1,lessonCompleted:false,tradeId:null,portfolioExplained:false,reflection:'',completedAt:null,updatedAt:at};
      for(const scenario of [
        {name:'fresh',course:{v:1,tracks:{},updatedAt:at},journey:journeyBase,start:'primary',resume:false},
        {name:'saved course, unfinished journey',course:savedCourse,journey:journeyBase,start:'secondary',resume:true},
        {name:'saved course, completed journey',course:savedCourse,journey:{...journeyBase,lessonCompleted:true,tradeId:'fixture-order',portfolioExplained:true,completedAt:at},start:null,resume:true},
      ]) for(const [width,height] of [[1440,900],[390,844]]) {
        await evaluate(`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(JSON.stringify(scenario.course))});localStorage.setItem(${JSON.stringify(journeyKey)},${JSON.stringify(JSON.stringify(scenario.journey))});true`);
        const before=await evaluate(`JSON.stringify([localStorage.getItem(${JSON.stringify(key)}),localStorage.getItem(${JSON.stringify(journeyKey)})])`);
        await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});
        await send('Page.navigate',{url:'about:blank'});
        await waitUntil(`location.href==='about:blank'`,'Fresh Courses fixture context');
        await send('Page.navigate',{url:origin+'/courses'});
        const ready=`!document.querySelector('#prerender-seo')&&!!document.querySelector('main header a[href="#tracks"]')`;
        await waitUntil(ready,'Courses state hydrates: '+scenario.name);
        const check=async()=>{
          const state=await evaluate(`(()=>{const links=[...document.querySelectorAll('main header a[href="/start"]')],resume=[...document.querySelectorAll('main a')].find(a=>a.textContent.trim()==='Resume lesson');return {starts:links.map(a=>({text:a.textContent.trim(),secondary:a.className.includes('bg-white/[0.04]'),primary:a.className.includes('bg-emerald-500'),visible:!!a.getClientRects().length})),resume:resume?.getAttribute('href')??null};})()`);
          assert.equal(state.starts.length,scenario.start?1:0,'Journey link visibility: '+scenario.name);
          if(scenario.start) assert.ok(state.starts[0].visible&&state.starts[0][scenario.start],'Correct Start Here emphasis: '+scenario.name);
          if(scenario.start==='secondary') assert.equal(state.starts[0].text,'Start Here');
          assert.equal(state.resume,scenario.resume?`/courses/${track.slug}/${track.lessons[0].slug}`:null,'Resume destination stays intact');
          assert.equal(await evaluate(`JSON.stringify([localStorage.getItem(${JSON.stringify(key)}),localStorage.getItem(${JSON.stringify(journeyKey)})])`),before,'Courses only reads saved progress');
        };
        await check();
        await send('Page.navigate',{url:'about:blank'});
        await waitUntil(`location.href==='about:blank'`,'Unload Courses before reload-equivalent revisit');
        await send('Page.navigate',{url:origin+'/courses'});
        await waitUntil(ready,'Courses return visit hydrates');
        await check();
      }
    } finally {
      await evaluate(`(()=>{const before=${JSON.stringify(beforeCourses)};for(const key of Object.keys(localStorage))if(!(key in before))localStorage.removeItem(key);for(const [key,value] of Object.entries(before))localStorage.setItem(key,value);})()`);
      await send('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
    }
    const draft='I checked the simulated fill and fees before reviewing my practice order.';
    const unfinished={version:1,lessonCompleted:true,tradeId:'fixture-order',portfolioExplained:true,reflection:'',completedAt:null,updatedAt:at};
    await evaluate(`localStorage.setItem(${JSON.stringify(journeyKey)},${JSON.stringify(JSON.stringify(unfinished))});true`);
    await send('Page.navigate',{url:origin+'/start'});
    await waitUntil(`!!document.querySelector('#journey-reflection')`,'Reflection field renders for an unfinished journey');
    await evaluate(`(()=>{const field=document.querySelector('#journey-reflection');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(field,${JSON.stringify(draft)});field.dispatchEvent(new Event('input',{bubbles:true}));return true;})()`);
    await waitUntil(`document.querySelector('#journey-reflection')?.value===${JSON.stringify(draft)} && JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)})).reflection===${JSON.stringify(draft)}`,'A full reflection remains editable after autosave');
    await evaluate(`window.__reflectionFixtureReload=true;true`);
    await send('Page.reload');
    await waitUntil(`!window.__reflectionFixtureReload&&document.querySelector('#journey-reflection')?.value===${JSON.stringify(draft)}&&!document.querySelector('#prerender-seo')`,'Draft resumes after reload');
    await evaluate(`[...document.querySelectorAll('main button')].find(button=>button.textContent.trim()==='Complete my first journey').click();true`);
    await waitUntil(`!document.querySelector('#journey-reflection') && document.querySelector('main')?.textContent.includes('5 of 5 steps completed')`,'Only explicit completion advances to the next step');
    await send('Page.navigate',{url:origin+'/achievements#course-certificates'});
    await waitUntil(`document.activeElement?.id==='foundations-programme-title'`,'Achievement deep link focuses its heading');
    await send('Input.dispatchMouseEvent',{type:'mousePressed',x:5,y:300,button:'left',clickCount:1});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:5,y:300,button:'left',clickCount:1});
    await evaluate(`window.scrollTo({top:0,behavior:'instant'});true`);
    await delay(1000);
    assert.equal(await evaluate(`window.scrollY`),0,'Delayed anchor retries must respect an explicit later interaction');
    const quick = lessonData[0];
    await send('Page.navigate',{url:origin+'/learn/'+quick.id});
    await waitUntil(`document.querySelector('main h1')?.textContent===${JSON.stringify(quick.title)}`,'Quick read opens');
    for (let index=0; index<quick.subtopics.length; index++) {
      const label=index===quick.subtopics.length-1?'Take Quiz':'Continue';
      await waitUntil(`!document.querySelector('#prerender-seo') && !![...document.querySelectorAll('main h2')].find(h=>h.textContent===${JSON.stringify(quick.subtopics[index].title)}) && !![...document.querySelectorAll('main button')].find(b=>b.textContent.trim()===${JSON.stringify(label)}&&!b.disabled)`,'Current quick-read subtopic is interactive');
      await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()===${JSON.stringify(label)}).click();true`);
    }
    for (const [index, question] of quick.quiz.entries()) {
      await waitUntil(`document.activeElement?.textContent===${JSON.stringify(question.question)}`,'Quick-read question receives keyboard focus');
      await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()===${JSON.stringify(question.options[question.correctAnswer])}).click();true`);
      await waitUntil(`!![...document.querySelectorAll('main button')].find(b=>b.textContent.trim()==='Submit Answer'&&!b.disabled)`,'Quiz choice is ready to submit');
      await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()==='Submit Answer').click();true`);
      const label=index===quick.quiz.length-1?'See Results':'Next Question';
      await waitUntil(`!![...document.querySelectorAll('main button')].find(b=>b.textContent.trim()===${JSON.stringify(label)})`,'Quiz result gives a next action');
      await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()===${JSON.stringify(label)}).click();true`);
    }
    await waitUntil(`document.activeElement?.textContent==='Quiz Complete!'`,'Quick-read summary receives keyboard focus');
    assert.equal(await evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)})).tracks['quick-reads'].lessons['read-'+${quick.id}].status`),'completed','Explicit result completion still saves normally');
    const daily = getTodayChallenge();
    await send('Page.navigate',{url:origin+'/daily'});
    await waitUntil(`!![...document.querySelectorAll('main button')].find(b=>b.textContent.trim()===${JSON.stringify(daily.options[0].label)}&&!b.disabled)`,'Fresh quick Daily choice');
    await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()===${JSON.stringify(daily.options[0].label)}).click();true`);
    await waitUntil(`document.querySelector('main')?.textContent.includes(${JSON.stringify('Your stated reasoning: '+daily.options[0].rationale)})`,'Quick Daily reasoning is recorded');
    const recordedDaily = await evaluate(`localStorage.getItem(${JSON.stringify(dailyKey)})`);
    await send('Page.reload');
    await waitUntil(`!![...document.querySelectorAll('main button[aria-pressed=true]')].find(b=>b.textContent.includes(${JSON.stringify(daily.options[0].label)})&&b.disabled)`,'Reload restores the selected Daily choice');
    assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(dailyKey)})`),recordedDaily,'Displaying the saved Daily choice never records another completion');
    // A blocked local write must never look like a durable completed step.
    await evaluate(`localStorage.removeItem(${JSON.stringify(journeyKey)});true`);
    await send('Page.navigate',{url:origin+'/start'});
    await waitUntil(`!![...document.querySelectorAll('main button')].find(b=>b.textContent.trim()==='The execution price can differ; fees also change the cash used.')&&!document.querySelector('#prerender-seo')`,'Fresh required quote lesson');
    await evaluate(`window.__originalJourneySet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===${JSON.stringify(journeyKey)})throw new DOMException('Isolated denied write','QuotaExceededError');return window.__originalJourneySet.call(this,k,v)};[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()==='The execution price can differ; fees also change the cash used.').click();true`);
    try {
      await waitUntil(`!![...document.querySelectorAll('main button')].find(b=>b.textContent.includes('Continue to practice')&&!b.disabled)`,'Correct quote answer enables next action');
      await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent.includes('Continue to practice')).click();true`);
      await waitUntil(`document.activeElement?.getAttribute('role')==='alert'&&document.activeElement.textContent.includes('could not be saved')`,'Denied save announces and focuses recovery');
      assert.equal(await evaluate(`localStorage.getItem(${JSON.stringify(journeyKey)})`),null,'Denied writes do not manufacture saved progress');
      assert.equal(await evaluate(`!![...document.querySelectorAll('main h2')].find(h=>h.textContent==='Understand the displayed price and the fee.')`),true,'Required step stays available');
    } finally { await evaluate(`Storage.prototype.setItem=window.__originalJourneySet;true`); }
    await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent==='Retry saving this step').click();true`);
    await waitUntil(`!![...document.querySelectorAll('main h2')].find(h=>h.textContent==='Place one virtual order yourself.')`,'Retry advances only after durable save');
    await evaluate(`window.__guideRetryReload=true;true`);
    await send('Page.reload');
    await waitUntil(`!window.__guideRetryReload&&document.readyState==='complete'&&!document.querySelector('#prerender-seo')&&!![...document.querySelectorAll('main h2')].find(h=>h.textContent==='Place one virtual order yourself.')`,'Retried lesson survives a new document reload');
    const beforeRecoveryStorage = await evaluate(`Object.fromEntries(Object.keys(localStorage).map(key=>[key,localStorage.getItem(key)]))`);
    try {
      await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
      await waitUntil(`!!document.querySelector('a[href="/trade?journey=1"]')`,'Reloaded required simulator action is mounted');
      await evaluate(`document.querySelector('a[href="/trade?journey=1"]').click();true`);
      await waitUntil(`!!document.querySelector('input[aria-label="Amount in AAPL"]')`,'Guided AAPL order panel');
      await waitUntil(`document.querySelector('main h1')?.textContent.includes('Your first virtual order')&&document.getElementById('trade-terminal-details')?.hidden`,'Guided order is first and terminal details start collapsed');
      await evaluate(`document.querySelector('button[aria-controls="trade-terminal-details"]').click();true`);
      await waitUntil(`document.querySelector('button[aria-controls="trade-terminal-details"]')?.getAttribute('aria-expanded')==='true'&&!document.getElementById('trade-terminal-details')?.hidden`,'Full terminal remains available');
      await evaluate(`document.querySelector('button[aria-controls="trade-terminal-details"]').click();true`);
      const priorOrderCount=await evaluate(`JSON.parse(localStorage.getItem('tradehq_portfolio')||'{"trades":[]}').trades.length`);
      await evaluate(`window.__originalJourneySet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===${JSON.stringify(journeyKey)})throw new DOMException('Isolated reference write denied','QuotaExceededError');return window.__originalJourneySet.call(this,k,v)};(()=>{const input=document.querySelector('input[aria-label="Amount in AAPL"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'1');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      try {
        await waitUntil(`!![...document.querySelectorAll('main button')].find(b=>b.textContent.trim()==='Buy AAPL'&&!b.disabled)`,'Voluntary one-unit order is enabled');
        await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent.trim()==='Buy AAPL').click();true`);
        await waitUntil(`JSON.parse(localStorage.getItem('tradehq_portfolio')||'{"trades":[]}').trades.length===${priorOrderCount+1}&&!!document.querySelector('a[aria-label="Review cash and holding"]')`,'Order saves although guide reference is denied');
        await evaluate(`document.querySelector('a[aria-label="Review cash and holding"]').click();true`);
        await waitUntil(`!!document.querySelector('section[aria-label="Recover your recorded practice order"] button')`,'Missing reference offers existing-order recovery');
        assert.equal(await evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)})).tradeId`),null,'Failed reference is not invented');
      } finally { await evaluate(`Storage.prototype.setItem=window.__originalJourneySet;true`); }
      const recordedPortfolio=await evaluate(`localStorage.getItem('tradehq_portfolio')`);
      await evaluate(`document.querySelector('section[aria-label="Recover your recorded practice order"] button').click();true`);
      await waitUntil(`document.querySelector('main').textContent.includes('Where did your virtual money go?')`,'Explicit recovery reaches the existing order review');
      await waitUntil(`!!document.querySelector('input[name="recorded-fee-check"][value="price"]')`,'Recovered order has its own fee check');
      const checkFeeAnswer=async(value) => {
        const selector=`input[name="recorded-fee-check"][value="${value}"]`;
        await evaluate(`document.querySelector(${JSON.stringify(selector)}).click();true`);
        await waitUntil(`document.querySelector(${JSON.stringify(selector)})?.checked&&[...document.querySelectorAll('main button')].some(b=>b.textContent==='Check my answer'&&!b.disabled)`,'Selected fee answer enables submit');
        await evaluate(`[...document.querySelectorAll('main button')].find(b=>b.textContent==='Check my answer').click();true`);
      };
      await checkFeeAnswer('price');
      await waitUntil(`[...document.querySelectorAll('[role="status"]')].some(node=>node.textContent.includes('Compare the amount before fees'))`,'Incorrect fee answer invites a retry');
      await checkFeeAnswer('fee');
      await waitUntil(`[...document.querySelectorAll('[role="status"]')].some(node=>node.textContent.includes('increased what you paid'))`,'Recorded fee answer gives the buy explanation');
      assert.equal(await evaluate(`localStorage.getItem('tradehq_portfolio')`),recordedPortfolio,'Recovery never adds or changes an order');
      assert.equal(await evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(journeyKey)})).tradeId`),JSON.parse(recordedPortfolio).trades[0].id,'Recovery names the active guest exact recorded order');
      for(const side of ['buy','sell']) {
        const fixture=JSON.parse(recordedPortfolio);
        const order=fixture.trades[0];
        Object.assign(order,{type:side,price:255.25,quantity:.004,total:side==='buy'?1.022021:1.019979});
        const savedFixture=JSON.stringify(fixture);
        await evaluate(`localStorage.setItem('tradehq_portfolio',${JSON.stringify(savedFixture)});true`);
        await evaluate(`window.__fractionalFixtureReload=true;true`);
        await send('Page.reload');
        await waitUntil(`!window.__fractionalFixtureReload&&!document.querySelector('#prerender-seo')&&document.querySelector('legend')?.textContent.includes('Both amounts round to $1.02')`,'Rounded fractional '+side+' explains why cash figures match');
        assert.equal(await evaluate(`document.querySelector('main').textContent.includes('Calculated fee: less than one cent (rounds to $0.00)')`),true);
        await checkFeeAnswer('fee');
        const explanation=side==='buy'?'increased what you paid before rounding':'reduced what you received before rounding';
        await waitUntil(`[...document.querySelectorAll('[role="status"]')].some(node=>node.textContent.includes(${JSON.stringify(explanation)}))`,'Rounded fractional '+side+' explains fee direction');
        assert.equal(await evaluate(`localStorage.getItem('tradehq_portfolio')`),savedFixture,'Fractional-order questions leave the simulated record unchanged');
      }
    } finally {
      // A real guest order also records local history and milestone state.
      // Restore exactly this isolated test's prior storage, including absent keys.
      await evaluate(`(()=>{const before=${JSON.stringify(beforeRecoveryStorage)};for(const key of Object.keys(localStorage))if(!(key in before))localStorage.removeItem(key);for(const [key,value] of Object.entries(before))localStorage.setItem(key,value);})()`);
      assert.deepEqual(await evaluate(`Object.fromEntries(Object.keys(localStorage).map(key=>[key,localStorage.getItem(key)]))`),beforeRecoveryStorage,'Recorded-order fixture leaves every pre-existing local key intact and no new history');
    }
    await send('Page.navigate',{url:origin+'/ai-mentor'});
    await waitUntil(`!!document.querySelector('[role=log]')&&!document.querySelector('#prerender-seo')`,'Mentor conversation mounts');
    for(let i=0;i<7;i++) {
      await evaluate(`(()=>{const input=document.querySelector('input[aria-label="Trading concept question"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'What is drawdown?');input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
      await waitUntil(`!document.querySelector('button[aria-label="Send concept question"]').disabled`,'Mentor question ready');
      await evaluate(`document.querySelector('button[aria-label="Send concept question"]').click();true`);
      await waitUntil(`document.querySelectorAll('[role=log] p').length===${1+(i+1)*2}`,'Authored reply appears');
    }
    assert.equal(await evaluate(`(()=>{const v=document.querySelector('[data-radix-scroll-area-viewport]');return v.clientHeight<650&&v.scrollTop>0&&v.scrollHeight-v.scrollTop-v.clientHeight<3})()`),true,'Mentor scrolls the bounded conversation viewport to the latest answer');
    assert.equal(await evaluate(`document.querySelector('main').textContent.includes('Messages clear when you leave or reload this page.')`),true,'Message lifetime is explicit');
  } finally {
    await evaluate(previousDaily===null?`localStorage.removeItem(${JSON.stringify(dailyKey)});true`:`localStorage.setItem(${JSON.stringify(dailyKey)},${JSON.stringify(previousDaily)});true`);
    await evaluate(previous===null?`localStorage.removeItem(${JSON.stringify(key)});true`:`localStorage.setItem(${JSON.stringify(key)},${JSON.stringify(previous)});true`);
    await evaluate(previousJourney===null?`localStorage.removeItem(${JSON.stringify(journeyKey)});true`:`localStorage.setItem(${JSON.stringify(journeyKey)},${JSON.stringify(previousJourney)});true`);
  }
  console.log('PASS one accessible next action across 20 isolated learning progress/width states');
}
