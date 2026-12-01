# TradeHQ SEO/GEO Batch 2 — 1 December 2026

This is one 15-route batch on `fix/seo-geo-batch-2`, from protected main `99f4d2fd5539422ada055f29e53e378336b45758`. A fresh authenticated Cloudflare API check confirmed active production deployment `0295d210-aefb-49f6-99fe-005633ec8f46`, successful exact SHA and www binding: [native baseline receipt](https://github.com/anugaweerasinghe1-del/trading101/actions/runs/46603380598). The three PR #585 routes are controls, not work to redo.

`LEDGER.md` contains every route's supplied page-level metrics, before/after title, description, H1, answer, next action, source or implementation evidence, limitations and test coverage. `expectations.json` is the independent exact-copy contract. `before.json` records 80 public browser snapshots; `http-before.json` records public HTTP status and indexability, including the added Invesco source link.

## Implementation and boundaries

The existing route-keyed module now supplies the targeted metadata, H1 and answer to prerender and React. Existing social fields are aligned. Visible answers replace the old intro and sit immediately below H1; publisher notes suppress only the newly moved summaries. Existing non-target fallbacks, canonicals, robots, status and sitemap behavior remain. ETH/SOL worksheets move upward, strategy context is retained without repeating the new answer, and the liquidation example avoids leverage-sizing instructions. There are no new schema types, FAQ entries, providers, ads/settings changes, schedules or spending. No ranking, auth, onboarding, bank, answer-key or progress logic changes.

## Verification

- `npm run build:cloudflare`: PASS, including existing ETH search-intent, publisher, content, schema, numerical and Cloudflare compatibility checks.
- `scripts/verify-seo-geo-batch2-data.ts`: PASS; actual local-day quick-scenario rotation and authored case/question counts.
- Batch matrix and guest flows: PASS, all 80 cases; actual QQQ one-unit preview with simulated fee (no order submitted), Daily choice/explanation, optional case and saved progress after reload. Results: `after-local.json`.
- Isolated auth-browser full suite: PASS locally, including asynchronous course restoration. Delayed-module check: updated the old “Learn Trading” substring to the exact approved Learn H1 while retaining the loading-state assertion. The first protected run exposed that obsolete expected copy; no auth logic changed. The catalog restoration check is scoped to the existing `#tracks` card so it does not select the new introductory course link; its 0%→20% assertions are unchanged.
- Existing publisher-browser phase 6: the local run passed article, source, contrast, navigation and chart checks before stopping at the removed catalog accent selector. The assertion now checks the replacement answer text at the same 4.5:1 threshold; its original ten width/theme states pass in the targeted rerun. All phases 0–6 rerun under required Cloudflare CI and must pass before merge.
- Fallback scope comparison: PASS, exactly the 15 targets differ across 358 manifest rows; every untargeted content-map entry matches protected main (`fallback-scope.json`).
- React/diff review: PASS. Shared leads are pure components, with no new hooks or fetches. Ranking, auth, onboarding, Daily bank/key/progress, simulator order logic, homepage and Bitcoin-specific source files are unchanged. Non-target fallbacks and #585 copy remain intact.

The matrix covers 15 targets (60 cases) and five controls (20 cases), at 320px and 1440px, with JavaScript off and on. It checks exact metadata/social presence and values, one H1/self-canonical, unchanged DOM indexability and schema types, visible unique leads, source/next-action links and anchors, and overflow. Native preview headers must remain noindex; canonical production headers must match baseline. Source URL HTTP is checked freshly on preview and production replays; isolated CI uses the recorded live-source baseline to avoid introducing a third-party network dependency.

Control initial HTML text is compared in full. The three #585 controls also compare hydrated main text in full. For hydrated `/` and `/trade/btc`, stable editorial paragraphs are compared; dynamic quotes, account figures and timestamps are outside that content comparison. Titles, descriptions/social metadata, H1s and canonicals are compared in every mode. The source files for `/` and the BTC-specific content object remain unchanged.

Disposable guest checks open the actual QQQ quantity/fee preview without confirming an order, then submit one fictional Daily choice, read its explanation, open the optional case and confirm question progress after reload. They require an unsigned browser and make no account writes.

The before-release source and local evidence are committed with this ledger. The one PR must pass required checks and an exact-candidate Cloudflare preview replay before merge. Its merged SHA then requires authenticated native Pages production success, www binding and the same public matrix/guest replay; native receipt and final counts are recorded on the PR and release handback.

## Search Console comparison baseline

User-supplied requested-finalized Google Web data, www property, 2–29 November 2026: `/` 376 clicks / 1,527 impressions, CTR 24.62%, average position 4.52; `/trade/btc` 179 / 1,386, CTR 12.91%, average position 5.81. The 15 target rows are recorded individually in the ledger and expectations file. Query-level evidence is missing for every target, including About, Start, Daily and Leaderboard; no branded/nonbranded assumption was made.

For a later comparison, use an equal 28-day complete, finalized window with the same property, Google Web filters, reporting timezone and route definitions; preserve the two controls and separate branded/nonbranded queries when data becomes available. This records a baseline only. It creates no schedule and makes no claim of CTR, ranking or AI-visibility gains from deployment.
