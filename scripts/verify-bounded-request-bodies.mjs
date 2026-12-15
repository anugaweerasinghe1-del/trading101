import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHmac, webcrypto } from "node:crypto";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import { readBoundedBody, readBoundedText } from "../supabase/functions/_shared/requestBody.ts";

const url = "https://fixture.invalid";
const req = (body, headers) => new Request(url, { method: "POST", headers, body, duplex: "half" });
const encode = text => new TextEncoder().encode(text);
function asStream(text, onCancel = () => {}) {
  const bytes = encode(text);
  let offset = 0;
  return new ReadableStream({
    pull(c) { offset < bytes.length ? c.enqueue(bytes.subarray(offset, ++offset)) : c.close(); },
    cancel: onCancel,
  });
}
const phrase = "a€雪";
const size = encode(phrase).byteLength;
assert.equal(await readBoundedText(req(asStream(phrase)), size), phrase);
assert.equal(await readBoundedText(req(asStream(phrase), { "content-length": String(size - 1) }), size - 1), null);
let canceled = false;
assert.equal(await readBoundedText(req(asStream(phrase + "ok", () => { canceled = true; })), size - 1), null);
assert.equal(canceled, true);
assert.equal(await readBoundedText(req(phrase, { "content-length": String(size + 1) }), size), null);
assert.equal(await readBoundedText(req(null), 1), "");
assert.deepEqual(await readBoundedBody(req("  ö"), 6), encode("  ö"));

function loadHandler(name, { environment, ...sandbox }, expectedImports) {
  const source = readFileSync("supabase/functions/" + name + "/index.ts", "utf8");
  assert.equal(source.match(/^import .*;$/gm)?.length, expectedImports);
  const code = ts.transpileModule(source.replace(/^import .*;\r?\n/gm, ""), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
  }).outputText;
  let handler;
  runInNewContext(code, { ...sandbox, Response, TextEncoder, TextDecoder,
    atob, btoa, crypto: webcrypto, readBoundedText, readBoundedBody,
    Deno: { env: { get: key => environment[key] }, serve: fn => { handler = fn; } },
    fetch: () => { throw Error("Network forbidden"); },
  }, { timeout: 1000 });
  assert.equal(typeof handler, "function");
  return handler;
}

const eventsKey = "independent-isolated-webhook-key";
const webhook = loadHandler("newsletter-provider-events", {
  environment: { RESEND_WEBHOOK_SECRET: "whsec_" + Buffer.from(eventsKey).toString("base64") },
  createClient: () => ({ from: () => { throw Error("No rows should be accessed"); } }),
}, 2);
const timestamp = String(Math.floor(Date.now() / 1000));
const event = '\uFEFF{"type":"fixture.ignore","data":{"note":"français"}}';
const digest = createHmac("sha256", eventsKey)
  .update("fixture-message." + timestamp + ".").update(event).digest("base64");
const headers = { "svix-id": "fixture-message", "svix-timestamp": timestamp, "svix-signature": "v1," + digest };
assert.equal((await webhook(req(asStream(event), headers))).status, 200);
assert.equal((await webhook(req(asStream(event + " "), headers))).status, 401);

const quotas = [];
const schedulerToken = "s".repeat(64);
const editor = loadHandler("newsletter-editor", {
  environment: { ADMIN_MASTER_KEY: "fixture-editor-key", NEWSLETTER_SCHEDULER_TOKEN: "fixture-cron-key" },
  createClient: () => ({
    rpc: async (name, args) => {
      assert.equal(name, "newsletter_scheduler_authorized");
      return { data: args.p_token === schedulerToken, error: null };
    },
    from: () => ({ select: () => ({ eq: async () => ({ count: 1, error: null }) }) }),
  }),
  allow: async (_subject, bucket) => { quotas.push(bucket); return bucket !== "newsletter-editor-attempt-global"; },
  clientIp: () => "fixture-client",
}, 4);
const summary = '{"action":"list","summary":true,"countDrafts":true}';
assert.equal((await editor(req(summary))).status, 429);
assert.equal((await editor(req(summary, { "x-admin-key": "fixture-editor-key" }))).status, 200);
assert.equal((await editor(req(summary, { "x-newsletter-scheduler": "fixture-cron-key" }))).status, 403);
assert.equal((await editor(req(summary, { "x-newsletter-scheduler": schedulerToken }))).status, 403);
assert.deepEqual(quotas, ["newsletter-editor-attempt-global", "newsletter-editor-verified-global",
  "newsletter-editor-verified-ip", "newsletter-scheduler-verified-global", "newsletter-scheduler-lookup",
  "newsletter-scheduler-verified-global"]);
console.log("PASS streaming byte limits, unchanged signed webhook bytes, and isolated editor and scheduler budgets");
