/** Runs the candidate in workerd with a captured public JS asset and stub origin. */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, delimiter, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
import { gzipSync, brotliCompressSync, constants as zlibConstants } from "node:zlib";
import { createServer } from "node:http";
import { once } from "node:events";
import { LIVE_ASSET, LIVE_SHA256, retireProductionChristmas } from "./prepare-production-christmas-retirement.mjs";

const args = process.argv.slice(2);
if (!args.includes("--runtime")) {
  assert.equal(args.length, 1, "Pass the captured original production JavaScript file.");
  execFileSync("npx", ["--yes", "--package=wrangler@4", "--", "node", fileURLToPath(import.meta.url), "--runtime", resolve(args[0])], { stdio: "inherit" });
} else {
  const original = readFileSync(args[args.indexOf("--runtime") + 1], "utf8");
  assert.equal(createHash("sha256").update(original).digest("hex"), LIVE_SHA256);
  const expected = retireProductionChristmas(original);
  assert.equal(expected.split('"https://www.youtube.com/@thetradehq?sub_confirmation=1"').length, 2, "One shared official subscription destination");
  assert.ok(!expected.includes('"https://www.youtube.com/channel/UClpr71a-gKsKFM4aoH5YALQ"'), "Old channel destination removed");
  assert.throws(() => retireProductionChristmas(original + "\n"), /bundle changed/);
  const packageRoot = process.env.TRADEHQ_MINIFLARE_ROOT || process.env.PATH.split(delimiter).map(p => join(dirname(p), "miniflare"))
    .find(p => existsSync(join(p, "package.json")));
  assert.ok(packageRoot, "Workers runtime unavailable; cannot claim runtime validation.");
  const pkg = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));
  const { Miniflare, convertV4MiniflareOptions } = await import(pathToFileURL(join(packageRoot, pkg.main)));
  const root = resolve("workers/christmas-retirement");
  const source = readFileSync(join(root, "worker.mjs"), "utf8")
    .replace('../../scripts/lib/production-christmas-presentation.mjs', './patch.mjs')
    .replace('../../scripts/lib/production-bitcoin-teaching-copy.mjs', './bitcoin.mjs')
    .replace('../../scripts/lib/production-learning-example-copy.mjs', './learning.mjs');
  const assetHeaders = {
    "content-type": "text/javascript; charset=utf-8", "cache-control": "public, max-age=14400",
    "etag": "old-validator", "last-modified": "Sat, 26 Dec 2026 00:00:00 GMT",
    "accept-ranges": "bytes", "x-origin-fixture": "preserved", "access-control-allow-origin": "*",
  };
  const encodedBodies = {
    gzip: gzipSync(original),
    br: brotliCompressSync(original, { params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 4 } }),
  };
  const compressedOrigin = createServer((req, res) => {
    const encoding = req.url.slice(1);
    assert.ok(encodedBodies[encoding]);
    res.writeHead(200, { ...assetHeaders, "content-encoding": encoding });
    res.end(encodedBodies[encoding]);
  });
  compressedOrigin.listen(0, "127.0.0.1");
  await once(compressedOrigin, "listening");
  const originURL = "http://127.0.0.1:" + compressedOrigin.address().port;
  let originCalls = 0;
  const options = {
    modules: [
      { type: "ESModule", path: join(root, "worker.mjs"), contents: source },
      { type: "ESModule", path: join(root, "patch.mjs"), contents: readFileSync("scripts/lib/production-christmas-presentation.mjs", "utf8") },
      { type: "ESModule", path: join(root, "bitcoin.mjs"), contents: readFileSync("scripts/lib/production-bitcoin-teaching-copy.mjs", "utf8") },
      { type: "ESModule", path: join(root, "learning.mjs"), contents: readFileSync("scripts/lib/production-learning-example-copy.mjs", "utf8") },
    ],
    modulesRoot: root,
    compatibilityDate: "2026-12-15",
    outboundService: async request => {
      originCalls++;
      const url = new URL(request.url);
      if (url.pathname === LIVE_ASSET) {
        assert.equal(request.method, "GET");
        for (const h of ["if-none-match", "if-modified-since", "if-match", "if-unmodified-since", "range", "if-range"]) {
          assert.equal(request.headers.get(h), null, h + " must not expose stale or partial code");
        }
        const content = url.searchParams.has("changed") ? original.slice(0, -1) + " " : original;
        const encoding = url.searchParams.get("encoding");
        // Miniflare's custom outbound service receives decoded HTTP bodies.
        // Use an actual loopback HTTP response so gzip/br transport decoding
        // happens before the response crosses that service boundary.
        if (["gzip", "br"].includes(encoding)) return fetch(originURL + "/" + encoding);
        return new Response(content, { headers: assetHeaders });
      }
      return Response.json({ path: url.pathname, method: request.method,
        authorization: request.headers.get("authorization"), cookie: request.headers.get("cookie"),
        body: ["GET", "HEAD"].includes(request.method) ? null : await request.text() },
      { headers: { "x-origin-fixture": "untouched" } });
    },
  };
  const mf = new Miniflare(convertV4MiniflareOptions ? convertV4MiniflareOptions(options) : options);
  try {
    for (const method of ["GET", "HEAD"]) {
      const r = await mf.dispatchFetch("https://www.thetradehq.com" + LIVE_ASSET, { method,
        headers: { "if-none-match": "old-validator", "range": "bytes=0-30", "if-range": "old-validator" } });
      if (r.status !== 200) console.error((await r.clone().text()).slice(0, 1800));
      assert.equal(r.status, 200);
      assert.equal(r.headers.get("cache-control"), "no-store");
      assert.equal(r.headers.get("etag"), null);
      assert.equal(r.headers.get("accept-ranges"), null);
      assert.equal(r.headers.get("x-origin-fixture"), "preserved");
      assert.equal(r.headers.get("access-control-allow-origin"), "*");
      assert.ok((await r.text()) === (method === "HEAD" ? "" : expected), method + " exact edited bytes");
    }
    // workerd normalizes Accept-Encoding; prove decoded-byte matching instead.
    for (const encoding of ["gzip", "br"]) {
      const r = await mf.dispatchFetch("https://www.thetradehq.com" + LIVE_ASSET + "?encoding=" + encoding);
      assert.equal(r.status, 200);
      assert.ok((await r.text()) === expected, encoding + " origin decoding");
    }
    const beforeRetired = originCalls;
    for (const path of ["/christmas", "/christmas/", "/christmas-leaders", "/christmas-media/logo.webp", "/api/christmas/media/audio/fixture.m4a"]) {
      for (const method of ["GET", "HEAD"]) {
        const r = await mf.dispatchFetch("https://www.thetradehq.com" + path, { method });
        assert.equal(r.status, 410);
        assert.match(r.headers.get("x-robots-tag"), /noindex/);
        assert.equal(r.headers.get("cache-control"), "no-store");
        const body = await r.text();
        if (method === "HEAD") assert.equal(body, "");
        else assert.ok(body.includes("no longer available"));
      }
    }
    assert.equal(originCalls, beforeRetired, "Retired pages/media must not fetch origin or audio.");
    for (const [host, path, method] of [
      ["www.thetradehq.com", "/api/account", "POST"],
      ["www.thetradehq.com", "/api/christmas/certificate", "GET"],
      ["www.thetradehq.com", "/auth", "GET"],
      ["www.thetradehq.com", "/trade", "GET"],
      ["www.thetradehq.com", "/certificate/verify", "GET"],
      ["www.thetradehq.com", "/christmas", "POST"],
      ["other.invalid", "/christmas", "GET"],
    ]) {
      const r = await mf.dispatchFetch("https://" + host + path, { method,
        headers: { authorization: "PRIVATE_FIXTURE", cookie: "fixture=kept" },
        ...(method === "POST" ? { body: "original body" } : {}) });
      assert.equal(r.headers.get("x-origin-fixture"), "untouched");
      assert.deepEqual(await r.json(), { path, method, authorization: "PRIVATE_FIXTURE", cookie: "fixture=kept",
        body: method === "POST" ? "original body" : null });
    }
    const changed = await mf.dispatchFetch("https://www.thetradehq.com" + LIVE_ASSET + "?changed=1");
    assert.ok((await changed.text()) === original.slice(0, -1) + " ", "Unexpected bytes must pass through unchanged.");
    const parallel = await Promise.all(Array.from({ length: 4 }, async () => {
      const r = await mf.dispatchFetch("https://www.thetradehq.com" + LIVE_ASSET);
      assert.ok((await r.text()) === expected, "Concurrent exact edited bytes");
    }));
    assert.equal(parallel.length, 4);
    console.log("PASS actual Workers runtime: exact public-asset edits, GET/HEAD, stale/range validators, 410 without audio fetches, preserved auth/account/certificate/trading requests, source mismatch and concurrent requests. Stub origin only; no hosted-capacity claim.");
  } finally { await mf.dispose(); compressedOrigin.closeAllConnections(); compressedOrigin.close(); }
}
