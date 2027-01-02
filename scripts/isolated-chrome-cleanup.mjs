/** Stop a Chromium process group created by an isolated POSIX test fixture. */
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {rm} from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';

const running = child => child.exitCode === null && child.signalCode === null;

export async function stopIsolatedChrome(child) {
  if (!child?.pid) return; // spawn failed before allocating a PID
  assert.ok(process.platform !== 'win32' && Number.isSafeInteger(child.pid) && child.pid > 0,
    'Expected a dedicated POSIX Chromium process group');
  const signal = name => {
    try { process.kill(-child.pid, name); }
    catch (error) { if (error.code !== 'ESRCH') throw error; }
  };
  const exited = running(child) ? once(child, 'exit') : Promise.resolve();
  signal('SIGTERM');
  await Promise.race([exited, delay(3000)]);
  // Chromium can terminate its launcher before renderer/profile writers exit.
  // Only signal the dedicated group, never unrelated Chromium processes.
  signal('SIGKILL');
  await Promise.race([exited, delay(3000)]);
  assert.ok(!running(child), 'Isolated Chromium launcher did not terminate');
}

export async function removeIsolatedChromeProfile(profile) {
  let lastError;
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      await rm(profile, {recursive:true, force:true, maxRetries:2, retryDelay:150});
      return;
    } catch (error) {
      if (!['ENOTEMPTY','EBUSY','EPERM'].includes(error.code)) throw error;
      lastError = error;
      if (attempt < 11) await delay(250);
    }
  }
  throw new Error('Isolated Chromium profile cleanup did not finish', {cause:lastError});
}
