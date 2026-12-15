import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BROWSER_SECURITY_HEADERS, RESOURCE_CSP_REPORT_ONLY } from "./browser-security-headers.mjs";
import { onRequest as middleware } from "../functions/_middleware";
import { onRequestGet as course } from "../functions/courses/[[path]]";

assert.equal(BROWSER_SECURITY_HEADERS["Content-Security-Policy"], "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
  "Enforce framing, base URLs and plugin objects only; leave other resource rules staged");
assert.equal(BROWSER_SECURITY_HEADERS["X-Frame-Options"], "SAMEORIGIN");
assert.equal(BROWSER_SECURITY_HEADERS["X-Content-Type-Options"], "nosniff");
assert.equal(BROWSER_SECURITY_HEADERS["Referrer-Policy"], "strict-origin-when-cross-origin");
assert.doesNotMatch(RESOURCE_CSP_REPORT_ONLY, /report-uri|report-to|unsafe-eval/,
  "No report collection destination or eval exception is introduced");
for (const source of ["https://fonts.googleapis.com", "https://fonts.gstatic.com",
  "https://cbdktpjgczhthflspqjb.supabase.co", "wss://cbdktpjgczhthflspqjb.supabase.co",
  "https://api.github.com", "https://cdn.amplitude.com", "https://api2.amplitude.com",
  "https://challenges.cloudflare.com", "https://static.cloudflareinsights.com", "https://cloudflareinsights.com"])
  assert.ok(RESOURCE_CSP_REPORT_ONLY.includes(source), "Retain inventoried dependency: " + source);

const staticHeaders = readFileSync("dist/_headers", "utf8");
assert.ok(staticHeaders.startsWith("/*\n"), "Use one unambiguous global static rule");
const globalLines = staticHeaders.split("\n").slice(1);
const nextRule = globalLines.findIndex(line => line && !line.startsWith("  "));
const globalRule = globalLines.slice(0, nextRule < 0 ? undefined : nextRule);
for (const [name, value] of Object.entries(BROWSER_SECURITY_HEADERS))
  assert.ok(globalRule.includes("  " + name + ": " + value), "Static global header parity: " + name);
for (const line of globalRule) assert.ok(Buffer.byteLength(line) < 2000, "Pages header line bound");
assert.equal((staticHeaders.match(/\n  Content-Security-Policy:/g) || []).length, 1);
assert.equal((staticHeaders.match(/\n  Content-Security-Policy-Report-Only:/g) || []).length, 1);

// Immutable redirect headers and handled error responses must survive wrapping.
for (const status of [200, 204, 304, 404, 503]) {
  const body = status === 204 || status === 304 ? null : "Unchanged response bytes — " + status;
  const upstream = new Response(body, { status, headers: {
    "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, follow", "Retry-After": "60", "Vary": "Accept-Encoding",
  } });
  const response = await middleware({ next: async () => upstream });
  assert.equal(response.status, status); assert.equal(response.statusText, upstream.statusText);
  assert.equal(await response.text(), body || "");
  for (const [name, value] of Object.entries(BROWSER_SECURITY_HEADERS)) assert.equal(response.headers.get(name), value);
  for (const name of ["Content-Type", "Cache-Control", "X-Robots-Tag", "Retry-After", "Vary"])
    assert.equal(response.headers.get(name), upstream.headers.get(name), "Preserve " + name);
  assert.equal(upstream.headers.get("Content-Security-Policy"), null, "Do not mutate upstream headers");
}
const redirect = await middleware({ next: async () => Response.redirect("https://www.thetradehq.com/courses?ref=fixture", 308) });
assert.equal(redirect.status, 308); assert.equal(redirect.headers.get("Location"), "https://www.thetradehq.com/courses?ref=fixture");
assert.equal(redirect.headers.get("Content-Security-Policy"), "frame-ancestors 'self'; base-uri 'self'; object-src 'none'");

// Real generated-course handler with an anonymous public-document fixture, no network.
const doc = JSON.parse(readFileSync("scripts/fixtures/published-course-editorial.json", "utf8"))[0].document;
const request = new Request("https://preview.tradehq-preview.pages.dev/courses/" + doc.slug + "/" + doc.lessons[0].slug);
const context = { request, env: { ASSETS: { fetch: async (input: Request) =>
  new URL(input.url).pathname === "/app-shell"
    ? new Response(readFileSync("dist/app-shell.html", "utf8"), { headers: { "Content-Type": "text/html" } })
    : new Response("Missing static asset", { status: 404 }) } } };
const savedFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => Response.json([{ document: doc }]);
  const unwrapped = await course(context), expectedBody = await unwrapped.text();
  const wrapped = await middleware({ next: () => course(context) });
  assert.equal(wrapped.status, 200); assert.equal(await wrapped.text(), expectedBody);
  assert.equal(wrapped.headers.get("Content-Type"), "text/html; charset=utf-8");
  assert.equal(wrapped.headers.get("Cache-Control"), "public, max-age=0, s-maxage=60");
  assert.equal(wrapped.headers.get("X-Robots-Tag"), "noindex");
  for (const [name, value] of Object.entries(BROWSER_SECURITY_HEADERS)) assert.equal(wrapped.headers.get(name), value);
} finally { globalThis.fetch = savedFetch; }
console.log("PASS shared static/Functions browser headers, report-only resource staging, generated-course parity and preserved bodies/status/cache/robots/redirects.");
