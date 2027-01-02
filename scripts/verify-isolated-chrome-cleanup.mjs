import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {existsSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {setTimeout as delay} from 'node:timers/promises';
import {stopIsolatedChrome,removeIsolatedChromeProfile} from './isolated-chrome-cleanup.mjs';

const wait = async (predicate, name) => {
  for (let i=0;i<200;i++) { if (predicate()) return; await delay(50); }
  throw new Error('Timed out waiting for '+name);
};
const profile=mkdtempSync(join(tmpdir(),'cleanup-regression-'));
const writerCode="const fs=require('node:fs');const p=process.argv[1];process.on('SIGTERM',()=>{});fs.writeFileSync(p+'/writer-ready','ready');setInterval(()=>{try{fs.writeFileSync(p+'/writer-'+Date.now(),'fixture')}catch{}},10)";
const launcherCode="require('node:child_process').spawn(process.execPath,['-e',process.argv[1],process.argv[2]],{stdio:'ignore'});setInterval(()=>{},1000)";
const launcher=spawn(process.execPath,['-e',launcherCode,writerCode,profile],{stdio:'ignore',detached:true});
const unrelated=spawn(process.execPath,['-e','setInterval(()=>{},1000)'],{stdio:'ignore',detached:true});
let launcherStopped=false;
try {
 await wait(()=>existsSync(join(profile,'writer-ready')), 'descendant profile writer');
 await stopIsolatedChrome(launcher);
 launcherStopped=true;
 assert.equal(unrelated.exitCode,null,'unrelated process must remain running');
 assert.equal(unrelated.signalCode,null,'unrelated process must not receive a signal');
 await removeIsolatedChromeProfile(profile);
 assert.equal(existsSync(profile),false,'profile must be fully removed');
 await delay(100);
 assert.equal(existsSync(profile),false,'descendant must not recreate the profile');
 console.log('PASS isolated group termination, surviving unrelated process, and profile removal');
} finally {
 if(!launcherStopped)await stopIsolatedChrome(launcher);
 await stopIsolatedChrome(unrelated);
 await removeIsolatedChromeProfile(profile);
}
