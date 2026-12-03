import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';

// React's card commit can precede Helmet's async head commit. Return the same
// coherent snapshot we checked, rather than waiting and asserting an old read.
export async function settledCourseSnapshot(read,{timeout=12000,pause=()=>delay(25)}={}) {
  const deadline=Date.now()+timeout;
  let last;
  do {
    last=await read();
    try {
      const paths=urls=>urls.map(url=>new URL(url).pathname).sort();
      if(last.courseCardUrls.length>=4 && new Set(last.courseCardUrls).size===last.courseCardUrls.length &&
        JSON.stringify(paths(last.courseSchemaUrls))===JSON.stringify(paths(last.courseCardUrls)) &&
        JSON.stringify(paths(last.itemListUrls))===JSON.stringify(paths(last.courseCardUrls))) return last;
    } catch { /* The unchanged assertions still reject a persistently invalid head. */ }
    await pause();
  } while(Date.now()<deadline);
  assert.fail('Course cards and async Course/ItemList head did not settle into the same inventory: '+JSON.stringify({cards:last?.courseCardUrls,courses:last?.courseSchemaUrls,items:last?.itemListUrls}));
}
