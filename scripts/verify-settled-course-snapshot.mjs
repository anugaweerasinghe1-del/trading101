import assert from 'node:assert/strict';
import {settledCourseSnapshot} from './settled-course-snapshot.mjs';
const urls=n=>Array.from({length:n},(_,i)=>'https://www.thetradehq.com/courses/course-'+i);
const row=(cards,courses=cards,items=cards)=>({courseCardUrls:urls(cards),courseSchemaUrls:urls(courses),itemListUrls:urls(items)});
let reads=0;
const final=row(6);
assert.equal(await settledCourseSnapshot(async()=>++reads===1?row(6,4):final,{pause:async()=>{}}),final);
assert.equal(reads,2,'Return the fresh coherent read, not the stale four-course snapshot');
for(const invalid of [row(6,4),row(4,5),row(4,4,3),{...row(4),courseSchemaUrls:urls(4).map(u=>u+'-unexpected')},{...row(4),courseCardUrls:[...urls(3),urls(3)[0]]}]) {
 await assert.rejects(settledCourseSnapshot(async()=>invalid,{timeout:1,pause:async()=>{}}),/did not settle/);
}
console.log('PASS async Course head settlement and negative controls for missing/extra/wrong-path/duplicate inventories.');
