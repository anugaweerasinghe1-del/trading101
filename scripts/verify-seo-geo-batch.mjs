import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const audit = "docs/audits/seo-geo-batch-2026-12-01/";
const expected = JSON.parse(readFileSync(audit + "expectations.json", "utf8"));
const baseline = JSON.parse(readFileSync(audit + "before.json", "utf8")).frames;
const heading = (path, js, old) => path === "/wiki/rsi-divergence" ? (js ? "What is RSI Divergence?" : "RSI Divergence — Trading Wiki")
  : path === "/compare/tesla-vs-nvidia" ? "Tesla vs NVIDIA"
  : path === "/how-to-trade/nvda" ? "Learn NVIDIA — Virtual Practice" : old;

/** Exact approved copy plus per-mode control snapshots; public content only. */
export async function verifySeoGeoBatch({ send, evaluate, waitUntil, origin, fetchTarget = fetch }) {
  let count = 0; const verified = [];
  try {
    for (const before of baseline) {
      const { path, js, width } = before, contract = expected[path];
      await send("Page.navigate", { url: "about:blank" });
      await waitUntil(`location.href==='about:blank'&&document.readyState==='complete'`, "Fresh SEO/GEO render context");
      await send("Emulation.setScriptExecutionDisabled", { value: !js });
      await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 });
      await send("Page.navigate", { url: origin + path });
      await waitUntil(`location.pathname===${JSON.stringify(path)}&&document.readyState==='complete'&&document.querySelector('main h1')?.textContent===${JSON.stringify(heading(path, js, before.h1))}${js ? "&&!!document.querySelector('meta[data-rh]')&&!document.querySelector('meta[data-static-head]')&&!document.querySelector('#prerender-seo')" : ""}`, "SEO/GEO page ready: " + path);
      if (contract) await waitUntil(`(()=>{const p=document.querySelector('main [data-route-answer]');if(!p||!p.getClientRects().length)return false;for(let e=p;e;e=e.parentElement){const s=getComputedStyle(e);if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)<0.99)return false;}return true;})()`, "Answer is visible " + path);
      const actual = await evaluate(`(()=>{const h=document.querySelector('main h1'),main=document.querySelector('main'),keys=['description','og:title','og:description','twitter:title','twitter:description'];return {title:document.title,h1:h.textContent,canonical:[...document.querySelectorAll('link[rel=canonical]')].map(e=>e.href),meta:Object.fromEntries(keys.map(k=>[k,[...document.querySelectorAll('meta[name="'+k+'"],meta[property="'+k+'"]')].map(e=>e.content)])),next:{tag:h.nextElementSibling?.tagName,text:h.nextElementSibling?.textContent,marked:h.nextElementSibling?.hasAttribute('data-route-answer')},answers:main.querySelectorAll('[data-route-answer]').length,text:main.textContent.replace(/\\s+/g,' ').trim(),links:[...main.querySelectorAll('a')].map(e=>({href:e.getAttribute('href'),label:e.textContent.trim(),visible:!!e.getClientRects().length})),schemaTypes:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(e=>{try{const d=JSON.parse(e.textContent);return (Array.isArray(d)?d:[d]).flatMap(v=>v['@type']||[])}catch{return []}}).sort(),overflow:document.documentElement.scrollWidth>innerWidth};})()`);
      assert.deepEqual(actual.canonical, ["https://www.thetradehq.com" + path], path + " one self-canonical");
      assert.deepEqual(actual.schemaTypes, before.schemaTypes, path + " existing schema types");
      assert.equal(actual.overflow, false, path + " width " + width);
      if (contract) {
        assert.equal(actual.title, contract.title); assert.deepEqual(actual.meta.description, [contract.description]);
        for (const key of ["og:title", "twitter:title"]) if (actual.meta[key].length) assert.deepEqual(actual.meta[key], [contract.title]);
        for (const key of ["og:description", "twitter:description"]) if (actual.meta[key].length) assert.deepEqual(actual.meta[key], [contract.description]);
        assert.equal(actual.answers, 1, path + " one visible answer");
        assert.deepEqual(actual.next, { tag: "P", text: contract.answer, marked: true }, path + " exact answer directly below H1");
        assert.equal(actual.text.split(contract.answer).length - 1, 1, path + " answer not duplicated");
        for (const text of contract.retained) assert.ok(actual.text.includes(text), path + " retained exercise/caveat: " + text);
        for (const href of contract.sources) assert.ok(actual.links.some(link => link.href === href && link.visible), path + " visible source " + href);
        if (contract.link) {
          const links = actual.links.filter(link => link.label === contract.link.label && link.visible);
          assert.equal(links.length, 1, path + " one requested cross-link"); assert.equal(links[0].href, contract.link.href);
          const response = await fetchTarget(origin + contract.link.href, { redirect: "manual" });
          assert.equal(response.status, 200, "Live link target " + contract.link.href);
          const html = await response.text();
          assert.ok(html.includes('rel="canonical" href="https://www.thetradehq.com' + contract.link.href + '"'), "Link target self-canonical");
          await evaluate(`Array.from(document.querySelectorAll('main a')).find(e=>e.textContent.trim()===${JSON.stringify(contract.link.label)}).click()`);
          await waitUntil(`location.pathname===${JSON.stringify(contract.link.href)}&&document.title===${JSON.stringify(expected[contract.link.href].title)}&&document.querySelector('main h1')?.nextElementSibling?.textContent===${JSON.stringify(expected[contract.link.href].answer)}`, "Cross-link navigation " + contract.link.href);
        }
      } else {
        // Asset consistency repair: the NVDA control now keeps its published
        // initial-HTML identity after hydration. Preserve the historical
        // observations and all control content/schema/canonical assertions.
        const head = path === '/trade/nvda' && js
          ? baseline.find(row => row.path === path && row.width === width && !row.js)
          : before;
        assert.equal(actual.title, head.title); assert.deepEqual(actual.meta, head.meta);
        assert.equal(actual.h1, before.h1); assert.deepEqual(actual.canonical, before.canonical);
      }
      verified.push({ path, js, width, title: actual.title, h1: actual.h1, canonical: actual.canonical, meta: actual.meta, schemaTypes: actual.schemaTypes, answer: contract ? actual.next.text : null, link: contract?.link ?? null });
      count++;
    }
  } finally { await send("Emulation.setScriptExecutionDisabled", { value: false }); }
  console.log(`PASS approved SEO/GEO batch: ${count} mobile/desktop initial/hydrated contracts, exact metadata/answers/sources, reciprocal links and unchanged controls/schema types.`);
  return verified;
}
