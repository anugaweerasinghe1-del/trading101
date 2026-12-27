# Bitcoin teaching-copy release against the retained platform

Prepared from the existing scope of PR #642 (two BTC FAQs) and #643 (the
hypothetical drawdown lesson and three existing learning links). This changes
no order calculations, handlers, providers, storage, account code or exports.
Published and independently verified on 2026-12-27; receipt below.

The existing Worker `tradehq-christmas-scene-tracks` already applies the verified
retirement and shared YouTube link. Its handler now also recognizes two exact
public resources, with byte-length, SHA-256, content-type and single-match
anchor checks. Unexpected source passes through unchanged. The original root
asset edits and retired event/audio responses are retained.

| Resource | Original bytes | Original SHA-256 |
| --- | ---: | --- |
| `/assets/TradeAsset-BAUOHMOv.js` | 113109 | `2007081ba764471211fa57a8c1c59f607a454dc5e8385988d42cda26a04648a0` |
| `/trade/btc` | 17007 | `a11dbaf65f716f87bb0d0d30a158f7d4f1ab55c721b726459c88e48117bd4e4e` |

The module changes only the BTC FAQ entries and adds the lesson before the
existing FAQ renderer. All original module bytes are recoverable by inverting
the two single-match insertions. Ordinary same-site anchors are used for the
new lesson links. The HTML adds the same text to the existing static fallback
and reference list. Title, H1, canonical, indexing directives and scripts are
unchanged. No client module URL is rewritten or duplicated.

## Isolated verification

- `verify-production-bitcoin-copy.mjs` passed in actual workerd/Miniflare using
  captured public files and a stub origin: exact output for all three resources,
  complete original-byte recovery, GET/HEAD, validators, source/type mismatch
  fallback, concurrency and unchanged private/account/trading requests.
- The existing retirement workerd regression passed after the handler change.
- Independent Chromium replay of the retained frontend passed at 1440×900 and
  390×844, dark and light: exact three-paragraph lesson, three destinations,
  two working FAQ accordions with exact answers, unchanged H1/canonical, no
  lesson overflow, original mark and no seasonal DOM/resources.
- At 390 and 1440 pixels with JavaScript disabled, static HTML contains both
  new questions/answers and all lesson text, with one H1 and the same canonical.
- The actual three learning destinations return HTTP 200 to public HEAD checks.
- This replay fetches no audio and contacts no production account or order API.
  It is not a hosted-capacity or entire-platform verification claim.
- The separate PR #643 source repair passed its full Cloudflare build, the
  targeted 80-case SEO/GEO browser matrix, full isolated auth browser regression,
  and remote required CI including the authenticated immutable hosted probe.
  PR #642's exact-head required CI also passed before publication.

```sh
node scripts/verify-production-bitcoin-copy.mjs ORIGINAL_ROOT.js ORIGINAL_BTC.js ORIGINAL_BTC.html
node scripts/verify-christmas-retirement-worker.mjs ORIGINAL_ROOT.js
```

## Release procedure

1. Require the current #642 and #643 exact-head checks to pass. Read back the
   live Worker/settings/routes and capture a rollback source. Confirm that the
   existing deployed source is the already verified retirement/YouTube version.
2. Re-fetch the public BTC module and HTML. Require their exact digests above.
3. Bundle the existing Worker with the two reviewed pure edit libraries. Upload
   only this existing script, preserving its compatibility date and empty
   bindings/settings. Preserve every existing route.
4. Add `www.thetradehq.com/assets/TradeAsset-BAUOHMOv.js*` and
   `www.thetradehq.com/trade/btc*` with `request_limit_fail_open: true`. The
   handler itself recognizes only the exact two paths and GET/HEAD; all other
   matching paths/methods pass through unchanged.
5. Read back source/config/routes; verify exact public output and fresh public
   desktop/mobile lesson and FAQ behavior. Record actual observations and
   deployment IDs. Keep Pages at the retained manual revision. Never clear
   storage, submit real orders or alter records to test this presentation.
6. On failure remove only the two new route IDs and restore the saved script.
   That rollback retains the previously verified retirement and YouTube fix.

Transformed responses use no-store. Already cached/open tabs can keep their
previous module until refresh/revalidation. A later full Pages release changes
asset paths/digests and must be separately reviewed; these guards must not be
relaxed to patch an unknown platform. This edge release does not merge #642,
#643 or authorize replacing the current platform with main.

## Publication receipt

Published at `2026-12-27T09:01:06.521867Z` through the existing Worker.
Its 13,396-byte bundled source was read back exactly; etag
`ac1a277a5a46860d556905a37bef571b8e4ac3488321f14a03239d376889202e`.
Settings and bindings are unchanged. The two new route IDs are:

- BTC module: `a6759cad52f74675adeb3714828e361c`
- BTC HTML: `45e015e5bded4c519cff26784bc0a456`

All nine zone routes were read back fail-open. The original seven routes are
unchanged. Pages remains at `03f9bb708b09f1c9c037ca6e65e4aa2b69f4c0c6`.
The first normal asset request still returned the original while the new route
was becoming active; later normal, unparameterized requests matched both
expected files exactly. Both now return no-store, without stale validators.
No claim was made from the initial mismatched result.

Shared Chrome independently verified the actual public page at 1180px and
500px: exact three-paragraph lesson and links, both working FAQ answers,
original mark and canonical, no lesson overflow or seasonal elements. Optional
analytics were rejected; no orders, sign-in, music or account controls were used.
Public no-JS HTML was fetched and compared exactly against the tested candidate.
Required exact-head CI passed for #642 (`f84143e`) and #643 (`28788d9`) before
upload. Their respective Actions runs are `52083535798` and `52056663212`.
No additional plan, binding or paid feature was introduced; no user records,
trading implementation or authentication configuration was changed.
