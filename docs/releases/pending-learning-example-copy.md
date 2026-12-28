# Narrow learning-example copy correction

Most of the older #523 proposals are already represented by newer main/live
wording. The existing privacy policy discloses duel visibility and review
submission data, including the non-public IP-derived identifier. Read-only
catalog/function inspection corroborated those descriptions; no records or
live duel-score RPCs were invoked. The policy, its date, profile controls,
review handling and duel behavior are unchanged by this release.

The remaining correction changes one `/learn` bullet from a categorical claim
about good/bad material to a check of unfavorable examples and their selection.
The independent browser contract retains the historical snapshot and permits
only this exact copy substitution. Existing metadata and other assertions stay.

The retained manual platform is updated through the existing presentation
Worker, recognizing only two exact public resources and GET/HEAD. Byte length,
SHA-256, type and expected occurrence counts pin the original source; mismatch
passes through unchanged. All non-copy bytes are recoverable by inversion.

| Resource | Original bytes | Original SHA-256 |
| --- | ---: | --- |
| `/learn` | 16450 | `a10c436d4efb2d79043e57a40d3e73bd26e19ec117ff9603425458b4e394ed8b` |
| `/publisher-notes/learn/index.json` | 3673 | `75d5b833d808652d4fac0715a288a24baba9f37bac027ce7b308ae8ba126a273` |

The HTML changes the visible fallback and initial hydration data; the JSON
changes client-navigation notes. No JavaScript module URL or application code
is rewritten. The frozen compressed fixtures contain public text only, not
account data or media. Actual workerd tests verify matching compiled frontend
copy, structured/visible consistency, complete byte recovery, GET/HEAD,
validators, unavailable/mismatched-origin pass-through, concurrency and
untouched private/trading/certificate methods.

Before publication, pass required exact-head hosted checks and the combined
build; run this runtime check and the existing retirement/Bitcoin regressions:

```sh
node scripts/verify-production-learning-example-copy.mjs
node scripts/verify-christmas-retirement-worker.mjs ORIGINAL_ROOT.js
node scripts/verify-production-bitcoin-copy.mjs ORIGINAL_ROOT.js ORIGINAL_BTC.js ORIGINAL_BTC.html
```

Re-read the live resources and Worker/config/routes before uploading only the
existing `tradehq-christmas-scene-tracks` script. Preserve compatibility date,
bindings and all ten existing routes. If needed, add only fail-open patterns
`www.thetradehq.com/learn*` and
`www.thetradehq.com/publisher-notes/learn/index.json*`; the handler passes all
other paths and methods through unchanged. Keep automatic Pages production
deployment paused and retain the same canonical manual platform. Verify exact
normal public output, desktop/mobile initial display and client navigation.
Record actual release identifiers and test outcomes before calling it live.

Rollback restores the saved pre-upload script and removes only these new
routes, retaining the previously verified retirement, YouTube, Bitcoin and
Market Explained releases. No database, auth, account, analytics, trading,
subscription, paid service, private article publication or full-platform
replacement belongs to this change. The Bitcoin article remains deferred in
issue #654. This release does not certify or close historical audit #430.
