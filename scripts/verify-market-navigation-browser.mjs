/** Actual shared navigation bundle in isolated Chrome; no live accounts, trades or media. */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createServer} from 'node:http';
import {spawn,spawnSync,execFileSync} from 'node:child_process';
import {mkdtempSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {waitForChromePort} from './isolated-chrome-startup.mjs';
import {stopIsolatedChrome,removeIsolatedChromeProfile} from './isolated-chrome-cleanup.mjs';
execFileSync('node',['--import','tsx','scripts/prepare-market-navigation-fixture.ts']);
const js=readFileSync('.build/market-navigation.js','utf8'),css=readFileSync('.build/market-navigation.css','utf8');
const hub=readFileSync('.build/market-nav-hub.html','utf8'),article=readFileSync('.build/market-nav-article.html','utf8');
const articlePath='/market-explained/why-bitcoin-prices-differ-across-exchanges';
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'none';");
 if(path==='/market-explained/navigation.js'){res.setHeader('content-type','application/javascript');res.end(js);return;}
 if(path==='/market-explained/navigation.css'){res.setHeader('content-type','text/css');res.end(css);return;}
 if(path==='/market-explained'||path===articlePath){res.setHeader('content-type','text/html');res.end(path===articlePath?article:hub);return;}
 res.setHeader('content-type','text/html');res.end('<!doctype html><h1>Full destination fixture</h1>');
});
const chrome=['chromium','google-chrome','google-chrome-stable','chromium-browser'].find(c=>spawnSync('which',[c]).status===0);assert.ok(chrome,'Real Chromium is required');
const temp=mkdtempSync(join(tmpdir(),'editorial-owner-'));
let browser,ws,launchError;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const port=server.address().port;
 browser=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+temp,'about:blank'],{stdio:'ignore',detached:true});browser.on('error',e=>{launchError=e});
 const devPort=await waitForChromePort({readPort:()=>existsSync(join(temp,'DevToolsActivePort'))?readFileSync(join(temp,'DevToolsActivePort'),'utf8').split('\n')[0]:null,processState:()=>({exitCode:browser.exitCode,signalCode:browser.signalCode}),launchError:()=>launchError,delay});
 const tabs=await (await fetch('http://127.0.0.1:'+devPort+'/json/list')).json();ws=new WebSocket(tabs.find(x=>x.type==='page').webSocketDebuggerUrl);await once(ws,'open');
 const pending=new Map();let id=0;ws.addEventListener('message',e=>{const r=JSON.parse(e.data);if(pending.has(r.id)){const p=pending.get(r.id);pending.delete(r.id);clearTimeout(p.t);r.error?p.reject(Error(r.error.message)):p.resolve(r.result)}});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const t=setTimeout(()=>reject(Error('CDP timeout '+method)),10000);pending.set(n,{resolve,reject,t});ws.send(JSON.stringify({id:n,method,params}))});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});assert.ok(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value};
 const wait=async expression=>{for(let i=0;i<120;i++){if(await evaluate("Boolean("+expression+")"))return;await delay(50)}console.log(await evaluate(`({text:document.body?.innerText.slice(0,400),scripts:Array.from(document.scripts).map(s=>s.src),errors:window.fixtureErrors,keyEvents:window.fixtureKeyEvents,active:document.activeElement?.outerHTML.slice(0,300),bodyPointerEvents:getComputedStyle(document.body).pointerEvents,menus:Array.from(document.querySelectorAll('[role="menu"]')).map(e=>({state:e.getAttribute('data-state'),pointerEvents:getComputedStyle(e).pointerEvents}))})`));throw Error('Browser condition timed out: '+expression)};
 await send('Page.enable');await send('Runtime.enable');ws.addEventListener('message',e=>{const r=JSON.parse(e.data);if(r.method==='Runtime.exceptionThrown')console.log('Browser exception:',r.params.exceptionDetails.exception?.description||r.params.exceptionDetails.text)});

 const visible=`e=>getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0`;
 const click=async selector=>{
  const point=`(()=>{const e=[...document.querySelectorAll(${JSON.stringify(selector)})].find(${visible});if(!e)return null;e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return getComputedStyle(e).pointerEvents!=='none'&&e.contains(document.elementFromPoint(x,y))?{x,y}:null})()`;
  // Wait for overlays and menu exit animations to release the actual hit target.
  await wait(point);const coordinates=await evaluate(point);assert.ok(coordinates,'Control must receive pointer input');
  await send('Input.dispatchMouseEvent',{type:'mousePressed',...coordinates,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...coordinates,button:'left',clickCount:1});
 };
 // The fixture uses Escape only. Supply the non-printable key's physical/virtual metadata
 // and record trusted browser-delivered events without altering their propagation.
 const key=async name=>{
  assert.equal(name,'Escape','Only the supported non-printable fixture key may be sent');
  await evaluate(`(()=>{window.fixtureKeyEvents=[];for(const type of ['keydown','keyup'])document.addEventListener(type,e=>window.fixtureKeyEvents.push({type:e.type,key:e.key,code:e.code,keyCode:e.keyCode,trusted:e.isTrusted,targetRole:e.target?.getAttribute?.('role')??null}),{capture:true,once:true});return true})()`);
  const payload={key:name,code:name,windowsVirtualKeyCode:27};
  await send('Input.dispatchKeyEvent',{type:'rawKeyDown',...payload});
  await send('Input.dispatchKeyEvent',{type:'keyUp',...payload});
  await wait(`window.fixtureKeyEvents?.some(e=>e.type==='keydown'&&e.key==='Escape'&&e.trusted)&&window.fixtureKeyEvents?.some(e=>e.type==='keyup'&&e.key==='Escape'&&e.trusted)`);
 };
 for(const width of [390,1440])for(const path of ['/market-explained',articlePath])for(const theme of ['dark','light']){
  const seed=await send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem('theme',${JSON.stringify(theme)});localStorage.setItem('unrelated-progress-fixture','preserve-this-record');`});
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+path});
  await wait(`document.documentElement?.classList.contains('market-nav-ready') && document.querySelector('#market-navigation-host nav') && document.querySelector('#market-navigation-host a[title]')`);
  const original=await evaluate(`document.querySelector('main').innerText`);
  assert.equal(await evaluate(`document.documentElement.classList.contains('light')`),theme==='light');
  assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),true);
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.market-nav-fallback')).display`),'none');
  const root='#market-navigation-host';
  assert.equal(await evaluate(`(()=>{const e=document.querySelector('#market-navigation-host a[href="/auth"]');return getComputedStyle(e).color===getComputedStyle(e.parentElement).color})()`),true,'Reader link styles must not recolor the shared account control');
  if(width<500){
   assert.equal(await evaluate(`getComputedStyle(document.querySelector('[aria-label="Mobile navigation"]')).display!=='none'`),true);
   assert.deepEqual(await evaluate(`Array.from(document.querySelectorAll('[aria-label="Mobile navigation"] a')).map(a=>a.getAttribute('href'))`),['/','/trade','/markets','/portfolio','/learn']);
   await click(root+' button[aria-label="Open menu"]');
   await wait(`document.querySelector('#site-menu')?.closest('[aria-hidden]')?.getAttribute('aria-hidden')==='false'`);
   await click('#site-menu button[aria-controls="mobile-more-pages"]');
   await wait(`document.querySelector('#mobile-more-pages a[href="/privacy"]')`);
   await key('Escape');
   await wait(`document.querySelector('#site-menu')?.closest('[aria-hidden]')?.getAttribute('aria-hidden')==='true'`);
   assert.equal(await evaluate(`document.activeElement?.getAttribute('aria-label')`),'Open menu');
  }else{
   await click(root+' button[aria-label="More site pages"]');
   // Radix may mount the portal before its focus scope is ready. Wait for real menu focus before sending Escape.
   await wait(`(()=>{const menu=document.querySelector('[role="menu"]');return menu?.querySelector('a[href="/privacy"]')&&menu.contains(document.activeElement)})()`);
   await key('Escape');
   // Require a genuine keyboard dismissal and restored focus, rather than forcing pointer events or clicking through an overlay.
   await wait(`(()=>{const trigger=document.querySelector('#market-navigation-host button[aria-label="More site pages"]');return trigger?.getAttribute('aria-expanded')==='false'&&document.activeElement===trigger&&!document.querySelector('[role="menu"]')})()`);
  }
  await click(root+' button[aria-label^="Switch to "]');
  await wait(`document.documentElement.classList.contains('light')===${theme!=='light'}`);
  assert.equal(await evaluate(`localStorage.getItem('theme')`),theme==='light'?'dark':'light');
  assert.equal(await evaluate(`localStorage.getItem('unrelated-progress-fixture')`),'preserve-this-record');
  assert.equal(await evaluate(`document.querySelector('main').innerText`),original);
  if(width<500)await click(root+' button[aria-label="Open menu"]');
  await click((width<500?'#site-menu':root)+' a[href="/learn"]');
  await wait(`document.querySelector('h1')?.textContent==='Full destination fixture'`);
  assert.equal(await evaluate(`location.pathname`),'/learn');
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:seed.identifier});
  console.log('PASS shared nav',width,path,theme,'menus/theme/full navigation/article and progress preserved');
 }
 await send('Emulation.setScriptExecutionDisabled',{value:true});
 await send('Page.navigate',{url:'http://127.0.0.1:'+port+articlePath});
 await wait(`document.querySelector('main h1')?.textContent==='Why do Bitcoin prices differ across exchanges?'`);
 assert.equal(await evaluate(`document.documentElement.classList.contains('market-nav-ready')`),false);
 assert.notEqual(await evaluate(`getComputedStyle(document.querySelector('.market-nav-fallback')).display`),'none');
 console.log('PASS article and native navigation fallback remain available without JavaScript.');
} finally {
 try {
  if(ws)ws.close();
  await stopIsolatedChrome(browser);
 } finally {
  try {
   if(server.listening)await new Promise(resolve=>server.close(resolve));
  } finally {
   await removeIsolatedChromeProfile(temp);
  }
 }
}
