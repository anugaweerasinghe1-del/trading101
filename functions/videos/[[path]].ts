/** Byte-preserving ranges for the two release MP4s; Pages static ranges vary by host. */
import manifest from "../../public/videos/video-manifest.json";

type Context = {
  request: Request;
  env: { ASSETS: { fetch(request: Request): Promise<Response> } };
  next: () => Promise<Response>;
};

// Stream only the requested interval, with bounded chunk memory and cancellation.
function interval(body: ReadableStream<Uint8Array>, start: number, end: number) {
  const reader = body.getReader();
  let offset = 0;
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) { controller.error(new Error("Truncated video asset")); return; }
          const next = offset + value.byteLength;
          if (next > start) controller.enqueue(value.subarray(Math.max(0, start - offset), Math.min(value.byteLength, end + 1 - offset)));
          offset = next;
          if (offset > end) { controller.close(); await reader.cancel(); return; }
          if (next > start) return;
        }
      } catch (error) { controller.error(error); }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}

export async function onRequest({ request, env, next }: Context): Promise<Response> {
  const url = new URL(request.url);
  const video = manifest.find(item => '/' + item.path.replace(/^public\//, '') === url.pathname);
  if (!video) return next();
  const headers = new Headers({
    "Content-Type": "video/mp4", "Content-Length": String(video.bytes),
    "Accept-Ranges": "bytes", "ETag": `"${video.sha256}"`,
    "Cache-Control": "public, max-age=0, must-revalidate",
  });
  if (url.hostname.endsWith('.pages.dev')) headers.set('X-Robots-Tag', 'noindex');
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  }
  if (request.method === 'HEAD') return new Response(null, { headers });
  let range = request.headers.get('Range');
  // A stale If-Range validator asks for the complete current representation.
  if (request.headers.has('If-Range') && request.headers.get('If-Range') !== headers.get('ETag')) range = null;
  let start = 0, end = video.bytes - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || (!match[1] && !match[2])) range = null; // Ignore unsupported/multipart ranges.
    else {
      if (match[1]) { start = Number(match[1]); end = match[2] ? Math.min(Number(match[2]), end) : end; }
      else start = Math.max(0, video.bytes - Number(match[2]));
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= video.bytes) {
        headers.set('Content-Range', `bytes */${video.bytes}`); headers.set('Content-Length', '0');
        return new Response(null, { status: 416, headers });
      }
    }
  }
  const asset = await env.ASSETS.fetch(new Request(url, { method: 'GET' }));
  if (asset.status !== 200 || !asset.body) return asset;
  if (!range) return new Response(asset.body, { headers });
  headers.set('Content-Range', `bytes ${start}-${end}/${video.bytes}`);
  headers.set('Content-Length', String(end - start + 1));
  return new Response(interval(asset.body, start, end), { status: 206, headers });
}
