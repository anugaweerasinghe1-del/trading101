import assert from 'node:assert/strict';

export async function verifyDrawdownCalculator({send,evaluate,waitUntil,origin}) {
  const path='/wiki/drawdown';
  let cases=0;
  await send('Emulation.setScriptExecutionDisabled',{value:false});
  for(const width of [320,1440]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width===320});
    await send('Page.navigate',{url:origin+path});
    await waitUntil(`location.pathname==='${path}'&&!!document.querySelector('[data-drawdown-calculator]')&&!document.querySelector('#prerender-seo')`,'Drawdown calculator hydrated');
    const head=await evaluate(`({title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href})`);
    const change=async(selector,value)=>{
      await evaluate(`(()=>{const input=document.querySelector(${JSON.stringify(selector)});input.focus();input.select();})()`);
      if(value==='')await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8});
      else await send('Input.insertText',{text:value});
    };
    const output=async(expected)=>{
      await waitUntil(`document.querySelector('[data-drawdown-result]').textContent.includes(${JSON.stringify(expected)})`,'Drawdown feedback '+expected);
      cases++;
    };
    await output('Growth needed to regain the peak: 25%');
    await change('[data-drawdown-peak]','100');
    await change('[data-drawdown-remaining]','50');
    await output('Growth needed to regain the peak: 100%');
    await change('[data-drawdown-remaining]','0');
    await output('No finite recovery percentage is defined.');
    await change('[data-drawdown-remaining]','101');
    await output('The remaining balance must be no higher than the previous peak.');
    await change('[data-drawdown-remaining]','50');
    await change('[data-drawdown-peak]','');
    await output('Enter a peak above zero');
    await change('[data-drawdown-peak]','100');
    await output('Growth needed to regain the peak: 100%');
    await change('[data-drawdown-remaining]','100');
    await output('Growth needed to regain the peak: 0%');
    const a=await evaluate(`(()=>{const card=document.querySelector('[data-drawdown-calculator]');return {labels:[...card.querySelectorAll('input')].map(e=>({labels:[...e.labels].map(l=>l.textContent),height:e.getBoundingClientRect().height})),status:card.querySelector('[role=status]')?.getAttribute('aria-live'),overflow:document.documentElement.scrollWidth>innerWidth+1,h1s:document.querySelectorAll('main h1').length,head:{title:document.title,description:document.querySelector('meta[name=description]')?.content,canonical:document.querySelector('link[rel=canonical]')?.href},text:card.textContent};})()`);
    assert.equal(a.labels.length,2);assert.ok(a.labels.every(e=>e.labels.length===1&&e.height>=44));
    assert.equal(a.status,'polite');assert.equal(a.overflow,false);assert.equal(a.h1s,1);
    assert.deepEqual(a.head,head,'Calculator interaction must preserve head identity');
    assert.match(a.text,/no deposits or withdrawals/);assert.match(a.text,/not a forecast/);
  }
  console.log(`PASS ${cases} drawdown calculator keyboard-input/feedback cases across mobile/desktop, accessible labels/status, invalid recovery and unchanged metadata.`);
}
