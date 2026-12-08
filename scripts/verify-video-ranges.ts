import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { onRequest } from '../functions/videos/[[path]]';
import manifest from '../public/videos/video-manifest.json';
for (const video of manifest) {
  const bytes = readFileSync(video.path);
  assert.equal(bytes.length, video.bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), video.sha256);
  const pathname = '/' + video.path.replace(/^public\//, '');
  let fetches = 0;
  const env = { ASSETS: { async fetch(request: Request) {
    fetches++; assert.equal(request.headers.get('Range'), null);
    let offset = 0;
    return new Response(new ReadableStream({ pull(controller) {
      if (offset >= bytes.length) { controller.close(); return; }
      controller.enqueue(bytes.subarray(offset, offset + 8191)); offset += 8191;
    } }), { headers: { 'Content-Type': 'video/mp4' } });
  } } };
  const call = (headers = {}, method = 'GET', path = pathname) => onRequest({ request: new Request('https://preview.tradehq-preview.pages.dev' + path, { method, headers }), env, next: async () => new Response('unchanged', { status: 404 }) });
  for (const [range, start, end] of [['bytes=0-1', 0, 1], ['bytes=8190-16385', 8190, 16385], ['bytes=-1000', bytes.length - 1000, bytes.length - 1], [`bytes=${bytes.length - 40}-`, bytes.length - 40, bytes.length - 1], [`bytes=${bytes.length - 10}-${bytes.length + 99}`, bytes.length - 10, bytes.length - 1]] as const) {
    const r = await call({ Range: range }); assert.equal(r.status, 206);
    assert.equal(r.headers.get('Content-Range'), `bytes ${start}-${end}/${bytes.length}`);
    assert.equal(r.headers.get('Content-Length'), String(end - start + 1));
    assert.deepEqual(Buffer.from(await r.arrayBuffer()), bytes.subarray(start, end + 1));
    assert.equal(r.headers.get('Accept-Ranges'), 'bytes'); assert.equal(r.headers.get('X-Robots-Tag'), 'noindex');
  }
  for (const range of [`bytes=${bytes.length}-`, 'bytes=9-1', 'bytes=-0']) {
    const r = await call({ Range: range }); assert.equal(r.status, 416); assert.equal((await r.arrayBuffer()).byteLength, 0);
  }
  for (const headers of [{}, { Range: 'bytes=0-1', 'If-Range': '"stale"' }, { Range: 'bytes=0-1,4-5' }]) {
    const r = await call(headers); assert.equal(r.status, 200); assert.deepEqual(Buffer.from(await r.arrayBuffer()), bytes);
  }
  const valid = await call({ Range: 'bytes=0-1', 'If-Range': `"${video.sha256}"` }); assert.equal(valid.status, 206); await valid.arrayBuffer();
  const before = fetches; const head = await call({}, 'HEAD'); assert.equal(head.status, 200); assert.equal(head.headers.get('Content-Length'), String(bytes.length)); assert.equal(fetches, before); assert.equal(await head.text(), '');
  assert.equal((await call({}, 'POST')).status, 405); assert.equal((await call({}, 'GET', '/videos/unrelated.mp4')).status, 404);
}
const routes = JSON.parse(readFileSync('dist/_routes.json', 'utf8'));
for (const video of manifest) assert(routes.include.includes('/' + video.path.replace(/^public\//, '')));
assert(!routes.include.includes('/videos/*'));
console.log('PASS original MP4 hashes, bounded streaming ranges, suffix/open/clamped intervals, 416, HEAD, If-Range, method and exact-route isolation');
