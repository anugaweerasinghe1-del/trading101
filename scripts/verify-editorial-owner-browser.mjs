/** Credential-free real browser checks of the exact preserved-platform desk bundle. */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {createServer} from 'node:http';
import {spawn,spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {waitForChromePort} from './isolated-chrome-startup.mjs';
const desk=readFileSync('.build/editorial-owner-desk.js','utf8');
const deskPath=JSON.parse(readFileSync('.build/editorial-owner-desk-meta.json')).path;
const root=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import * as React from 'react'; import * as runtime from 'react/jsx-runtime';
import {createRoot} from 'react-dom/client'; import {BrowserRouter,Link} from 'react-router-dom';
import {Helmet,HelmetProvider} from 'react-helmet-async';
export {React as r,runtime as j,Link as L,Helmet as H};
export const n=({children,variant,...props})=><button {...props}>{children}</button>;
const mode=new URL(location.href).searchParams.get('mode');
const session=mode==='signed-out'?null:{access_token:'isolated-fixture-token'};
window.fixtureCalls=[];
export const s={auth:{
 getSession:()=>mode==='event-race'?new Promise(resolve=>setTimeout(()=>resolve({data:{session:null},error:null}),150)):Promise.resolve({data:{session},error:null}),
 onAuthStateChange:callback=>{const timer=mode==='event-race'?setTimeout(()=>callback('SIGNED_IN',session),20):null;return {data:{subscription:{unsubscribe(){clearTimeout(timer)}}}}}
},functions:{invoke:async(name,request)=>{
 window.fixtureCalls.push(request);
 if(request.body.action==='list')return {data:{data:{editions:[],attempts:[],enabled:false,currentWeek:'2026-12-28'}},error:null};
 return {data:null,error:{context:{status:403}}};
}}};
export function mount(Desk){createRoot(document.getElementById('root')).render(<HelmetProvider><BrowserRouter><Desk/></BrowserRouter></HelmetProvider>)}
`},bundle:true,write:false,format:'esm',platform:'browser',external:['./AdminMarketExplained-4L5duiNn.js']});
const rootJs=root.outputFiles[0].text;
const input=`import {r as React} from './index-BJJJAq_N.js';export const I=React.forwardRef((p,ref)=>React.createElement('input',{...p,ref}));`;
const helper=`import {r as React} from './index-BJJJAq_N.js'; export function u(){const ref=React.useRef({invalidate(){},capture(){return {assert(){},current(){return true}}}});return ref.current} export const i=()=>false;`;
const server=createServer((req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 const files={'/assets/index-BJJJAq_N.js':rootJs,'/assets/AdminMarketExplained-4L5duiNn.js':'throw Error("Old cached desk must not execute")',[deskPath]:desk,'/assets/input-y2iHzpDq.js':input,'/assets/useAdminRefresh-BMmfyv_0.js':helper};
 if(files[path]){res.writeHead(200,{'content-type':'application/javascript'});res.end(files[path]);return;}
 if(path==='/favicon.ico'){res.writeHead(204);res.end();return;}
 if(path!=='/admin/market-explained'&&path!=='/auth'){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'content-type':'text/html'});res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="importmap">'+JSON.stringify({imports:{'/assets/AdminMarketExplained-4L5duiNn.js':deskPath}})+'</script><script type="module">import {mount} from "/assets/index-BJJJAq_N.js";const {default:Desk}=await import("/assets/AdminMarketExplained-4L5duiNn.js");mount(Desk);</script>');
});
const chrome=['chromium','google-chrome','google-chrome-stable','chromium-browser'].find(c=>spawnSync('which',[c]).status===0);assert.ok(chrome,'Real Chromium is required');
const temp=mkdtempSync(join(tmpdir(),'editorial-owner-'));
let browser,ws,launchError;
try{
 server.listen(0,'127.0.0.1');await once(server,'listening');const port=server.address().port;
 browser=spawn(chrome,['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+temp,'about:blank'],{stdio:'ignore'});browser.on('error',e=>{launchError=e});
 const devPort=await waitForChromePort({readPort:()=>existsSync(join(temp,'DevToolsActivePort'))?readFileSync(join(temp,'DevToolsActivePort'),'utf8').split('\n')[0]:null,processState:()=>({exitCode:browser.exitCode,signalCode:browser.signalCode}),launchError:()=>launchError,delay});
 const tabs=await (await fetch('http://127.0.0.1:'+devPort+'/json/list')).json();ws=new WebSocket(tabs.find(x=>x.type==='page').webSocketDebuggerUrl);await once(ws,'open');
 const pending=new Map();let id=0;ws.addEventListener('message',e=>{const r=JSON.parse(e.data);if(pending.has(r.id)){const p=pending.get(r.id);pending.delete(r.id);clearTimeout(p.t);r.error?p.reject(Error(r.error.message)):p.resolve(r.result)}});
 const send=(method,params={})=>new Promise((resolve,reject)=>{const n=++id;const t=setTimeout(()=>reject(Error('CDP timeout '+method)),10000);pending.set(n,{resolve,reject,t});ws.send(JSON.stringify({id:n,method,params}))});
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});assert.ok(!r.exceptionDetails,JSON.stringify(r.exceptionDetails));return r.result.value};
 const wait=async expression=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await delay(50)}throw Error('Browser condition timed out: '+expression)};
 await send('Page.enable');
 for(const width of [390,1280])for(const mode of ['signed-out','signed-in','event-race']){
  await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<500});
  await send('Page.navigate',{url:'http://127.0.0.1:'+port+'/admin/market-explained?mode='+mode});
  await wait(`document.querySelector('#market-admin-key') && document.body.innerText.includes(${JSON.stringify(mode==='signed-out'?'No TradeHQ account is signed in on this site.':'A TradeHQ account is signed in on this site.')})`);
  if(mode==='event-race'){await delay(200);assert.equal(await evaluate(`document.body.innerText.includes('A TradeHQ account is signed in on this site.')`),true);}
  await evaluate(`(()=>{const e=document.querySelector('#market-admin-key');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'isolated-test-key');e.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('form').requestSubmit()})()`);
  await wait(`document.body.innerText.includes('Stage private draft')`);
  await evaluate(`[...document.querySelectorAll('button')].find(e=>e.textContent==='Stage private draft').click()`);
  if(mode==='signed-in'){
   await wait(`document.body.innerText.includes('not accepted as the registered TradeHQ owner')`);
   assert.deepEqual(await evaluate(`window.fixtureCalls.map(x=>x.body.action)`),['list','stage-bitcoin-edition']);
   assert.equal(await evaluate(`window.fixtureCalls[1].headers.authorization==='Bearer isolated-fixture-token'`),true);
  }else{
   await wait(`document.body.innerText.includes('No TradeHQ account session was found on this site.')`);
   assert.deepEqual(await evaluate(`window.fixtureCalls.map(x=>x.body.action)`),['list']);
   if(mode==='signed-out'){
    assert.equal(await evaluate(`document.querySelector('a[href="/auth"]').textContent`),'Sign in on this site');
    await evaluate(`document.querySelector('a[href="/auth"]').click()`);
    assert.equal(await evaluate(`sessionStorage.getItem('tradehq_pending_path')`),'/admin/market-explained');
   }
  }
  assert.equal(await evaluate(`window.fixtureCalls.some(x=>x.body.action==='approve')`),false);
  console.log('PASS exact release desk browser',width,mode);
 }
 console.log('PASS separate website-session guidance, same-origin return link, fresh session gate, wrong-owner rejection and no synthetic publication. All data are isolated fixtures.');
}finally{
 // Let this disposable browser flush its profile before deleting it.
 // The assertions above and any terminal cleanup failure still fail the job.
 if(browser){
  const running=()=>browser.exitCode===null&&browser.signalCode===null;
  if(running()&&ws?.readyState===WebSocket.OPEN){
   ws.send(JSON.stringify({id:2147483647,method:'Browser.close'}));
   await Promise.race([once(browser,'exit'),delay(5000)]);
  }
  if(running()){
   browser.kill('SIGTERM');
   await Promise.race([once(browser,'exit'),delay(3000)]);
  }
  if(running()){
   browser.kill('SIGKILL');
   await Promise.race([once(browser,'exit'),delay(3000)]);
  }
  assert.ok(!running(),'Disposable Chromium did not exit');
 }
 if(ws)ws.close();
 await new Promise(resolve=>server.close(resolve));
 // Child processes may still briefly release profile files after browser exit.
 // Retry only transient removal races, and fail if cleanup cannot complete.
 for(let attempt=0;;attempt++){
  try{rmSync(temp,{recursive:true,force:true});break;}
  catch(error){
   if(!['ENOTEMPTY','EBUSY','EPERM'].includes(error.code)||attempt>=39)throw error;
   await delay(250);
  }
 }
}
