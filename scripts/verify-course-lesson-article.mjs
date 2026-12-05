import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {loadSiteData} from './loadData.ts';

/** Preserve lesson text, public answer notes and navigation without duplicate articles. */
export async function verifyCourseLessonArticle({send,evaluate,waitUntil,origin,delay,dist}) {
  const {courseTracks}=await loadSiteData();
  const normalize=text=>text.replace(/\s+/g,' ').trim().toLowerCase();
  let count=0;
  for(const track of courseTracks)for(const lesson of track.lessons)for(const [width,height] of [[360,800],[390,844],[768,1024],[1280,800],[1920,1080]]) {
    const path='/courses/'+track.slug+'/'+lesson.slug,page=JSON.parse(readFileSync(join(dist,'publisher-notes',path,'index.json'),'utf8'));
    const lessonHeading=path==='/courses/options-trading-fundamentals/what-is-an-option' ? 'What Is an Option Contract? Calls and Puts' : lesson.title;
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<500});
    await send('Page.navigate',{url:'about:blank'});
    await waitUntil(`location.href==='about:blank'&&document.readyState==='complete'`,'Fresh lesson document');
    await send('Page.navigate',{url:origin+path});
    await waitUntil(`document.querySelector('main h1')?.textContent===${JSON.stringify(lessonHeading)}&&!document.querySelector('#prerender-seo')`,'Lesson hydrates');
    await delay(100);
    const row=await evaluate(`(()=>{const main=document.querySelector('main');return {path:location.pathname,text:main.textContent.replace(/\\s+/g,' ').trim().toLowerCase(),mainPath:main.getAttribute('data-publisher-notes'),articles:[...document.querySelectorAll('[data-publisher-notes]')].map(e=>e.tagName),links:[...main.querySelectorAll('a')].map(a=>a.href),quizButtons:main.querySelectorAll('[data-lesson-quiz] button').length,submitDisabled:[...main.querySelectorAll('button')].find(b=>b.textContent.trim()==='Submit & complete lesson')?.disabled,overflow:document.documentElement.scrollWidth>innerWidth+1};})()`);
    assert.deepEqual(row.articles,['MAIN'],'One complete lesson before footer '+path+' at '+width);
    assert.equal(row.mainPath,path);
    assert.ok(row.text.includes(normalize(lesson.summary)),'Keep lesson summary');
    for(const section of page.sections) {
      // Source URLs remain the actual anchor destinations, rather than repeated literal URLs.
      if(section.h==='Sources')continue;
      for(const text of [...(section.p||[]),...(section.list||[])].filter(Boolean))assert.ok(row.text.includes(normalize(text.replace(/^> /,''))),'Preserve '+section.h+' '+path);
    }
    for(const source of lesson.sources)assert.ok(row.text.includes(normalize(source.label))&&row.links.includes(new URL(source.url,origin).href),'Preserve source label and destination');
    for(const para of lesson.body.filter(p=>!p.startsWith('## ')&&!p.startsWith('> ')))assert.equal(row.text.split(normalize(para)).length-1,1,'Do not repeat body paragraph '+path);
    for(const link of page.links)assert.ok(row.links.includes(new URL(link.href,origin).href),'Preserve destination '+link.href);
    assert.equal(row.quizButtons,lesson.quiz.reduce((sum,q)=>sum+q.options.length,0),'Keep all unselected quiz controls');
    assert.equal(row.submitDisabled,true,'Completion still requires all answers');
    assert.ok(row.text.includes('published by tradehq')&&row.text.includes('no independent professional review is claimed'),'Keep publisher disclosure');
    assert.ok(row.text.includes('quotes may be delayed, cached, unavailable or fixed simulator values')&&row.text.includes('practice results do not predict investment outcomes'),'Keep simulator scope');
    assert.equal(row.overflow,false,'Lesson fits viewport');
    if (width === 360 && count === 0) {
      await evaluate(`document.querySelector('[data-lesson-quiz] button').focus()`);
      await send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});
      await send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32});
      const selection=await evaluate(`(()=>{const group=document.querySelector('[data-lesson-quiz] [role="group"]');return {name:group?.getAttribute('aria-label'),pressed:group?.querySelectorAll('[aria-pressed="true"]').length,text:group?.querySelector('[aria-pressed="true"]')?.textContent};})()`);
      assert.ok(selection.name?.includes(lesson.quiz[0].question),'Question names the answer group');
      assert.equal(selection.pressed,1,'Keyboard choice exposes exactly one selected answer');
      assert.ok(selection.text.includes('Selected'),'Selection has a visible non-color cue');
      const originalProgress=await evaluate(`localStorage.getItem('tradehq_course_progress_v1')`);
      for (const savedScore of [3,0,undefined]) {
        const savedLesson={status:'completed',completedAt:'2026-10-01T00:00:00.000Z',...(savedScore===undefined?{}:{score:savedScore})};
        const seed={v:1,tracks:{[track.slug]:{lessons:{[lesson.slug]:savedLesson}}},updatedAt:'2026-10-01T00:00:00.000Z'};
        await evaluate(`localStorage.setItem('tradehq_course_progress_v1',${JSON.stringify(JSON.stringify(seed))})`);
        await send('Page.reload');
        await waitUntil(`!!document.querySelector('[aria-label="Saved lesson completion"]')`,'Saved completion survives reload');
        const review=await evaluate(`document.querySelector('[aria-label="Saved lesson completion"]').textContent`);
        assert.ok(review.includes(savedScore===undefined?'No saved score is available.':'Saved score: '+savedScore+' correct.'),'Saved score handles zero and legacy omissions');
        assert.equal(await evaluate(`document.querySelectorAll('[data-lesson-quiz] button').length`),0,'Prior choices are not reconstructed');
        assert.ok(await evaluate(`!!document.querySelector('[aria-label="Next learning step"] a')`),'Saved completion keeps a next step');
        await evaluate(`document.querySelector('[aria-label="Saved lesson completion"] button').click()`);
        await waitUntil(`!!document.querySelector('[data-lesson-quiz] button')`,'Explicit retake opens quiz');
        assert.equal(await evaluate(`document.activeElement===document.querySelector('[data-lesson-quiz] button')`),true,'Retake restores keyboard focus');
        assert.deepEqual(await evaluate(`JSON.parse(localStorage.getItem('tradehq_course_progress_v1')).tracks[${JSON.stringify(track.slug)}].lessons[${JSON.stringify(lesson.slug)}]`),savedLesson,'Starting a retake preserves the saved completion and timestamp');
      }
      await evaluate(`localStorage.setItem('tradehq_course_progress_v1',${JSON.stringify(originalProgress)})`);

    }

    count++;
  }
  assert.equal(count,100);
  console.log('PASS100lesson-width states: all body/takeaway/source-check/answer explanations/practice scope/references preserved; quizzes unsubmitted');
}
