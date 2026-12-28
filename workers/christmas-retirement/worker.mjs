import {
  LIVE_ASSET, LIVE_SHA256, LIVE_BYTES, applyPresentationEdits,
} from "../../scripts/lib/production-christmas-presentation.mjs";

import { BITCOIN_TARGETS } from "../../scripts/lib/production-bitcoin-teaching-copy.mjs";
import { LEARNING_COPY_TARGETS } from "../../scripts/lib/production-learning-example-copy.mjs";

const HOST = "www.thetradehq.com";
const MAX_BYTES = 2 * 1024 * 1024;
const RETIRED_PATHS = new Set([
  "/christmas", "/christmas-leaders",
  "/christmas-media/logo.webp", "/christmas-media/gift.webp", "/christmas-media/market.webp",
]);
const AUDIO_PREFIX = "/api/christmas/media/audio/";
const CONDITIONAL = ["if-match", "if-none-match", "if-modified-since", "if-unmodified-since", "if-range", "range"];
const STALE_HEADERS = ["content-length", "content-encoding", "etag", "last-modified", "content-md5", "digest", "content-digest", "accept-ranges", "expires", "cdn-cache-control", "cloudflare-cdn-cache-control", "age"];

function retiredResponse(request, audio) {
  const body = audio ? "This media is no longer available.\n" :
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Page no longer available — TradeHQ</title><main><h1>This page is no longer available</h1><p><a href="/">TradeHQ home</a></p></main></html>';
  return new Response(request.method === "HEAD" ? null : body, {
    status: 410,
    headers: {
      "content-type": audio ? "text/plain; charset=utf-8" : "text/html; charset=utf-8",
      "cache-control": "no-store", "x-robots-tag": "noindex, follow",
      "x-content-type-options": "nosniff", "x-frame-options": "SAMEORIGIN",
      "content-security-policy": "default-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'none'",
      "referrer-policy": "strict-origin-when-cross-origin",
    },
  });
}

async function boundedBytes(response, ctx) {
  const reader = response.body?.getReader();
  if (!reader) return null;
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      ctx.waitUntil(reader.cancel().catch(() => {}));
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return bytes;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.protocol !== "https:" || url.hostname !== HOST || !["GET", "HEAD"].includes(request.method)) {
      return fetch(request);
    }
    const path = url.pathname.replace(/\/+$/, "");
    if (RETIRED_PATHS.has(path) || path.startsWith(AUDIO_PREFIX)) {
      return retiredResponse(request, path.startsWith(AUDIO_PREFIX));
    }
    const target = url.pathname === LIVE_ASSET
      ? { bytes: LIVE_BYTES, sha: LIVE_SHA256, type: /^(?:application|text)\/javascript(?:\s*;|$)/i, edit: applyPresentationEdits }
      : BITCOIN_TARGETS[url.pathname] || LEARNING_COPY_TARGETS[url.pathname];
    if (!target) return fetch(request);

    const requestHeaders = new Headers(request.headers);
    for (const name of CONDITIONAL) requestHeaders.delete(name);
    requestHeaders.set("accept-encoding", "identity");
    const original = await fetch(new Request(request, { method: "GET", headers: requestHeaders, redirect: "manual" }));
    if (original.status !== 200 || !target.type.test(original.headers.get("content-type") || "")) {
      return request.method === "HEAD" ? new Response(null, original) : original;
    }
    try {
      const length = original.headers.get("content-length");
      if (length !== null && (!/^\d+$/.test(length) || Number(length) > MAX_BYTES)) throw new Error("Unexpected asset size");
      const bytes = await boundedBytes(original.clone(), ctx);
      if (!bytes || bytes.byteLength !== target.bytes) throw new Error("Unexpected decoded asset bytes");
      const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map(x => x.toString(16).padStart(2, "0")).join("");
      if (digest !== target.sha) throw new Error("Unexpected asset digest");
      const changed = target.edit(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
      const headers = new Headers(original.headers);
      for (const name of STALE_HEADERS) headers.delete(name);
      headers.set("cache-control", "no-store");
      return new Response(request.method === "HEAD" ? null : changed, { status: 200, statusText: original.statusText, headers });
    } catch (error) {
      console.error(JSON.stringify({ event: "christmas_retirement_source_mismatch", reason: error instanceof Error ? error.message.slice(0, 160) : "Unknown source error" }));
      return request.method === "HEAD" ? new Response(null, original) : original;
    }
  },
};
