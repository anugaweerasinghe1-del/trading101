# Signal release acceptance — December 9, 2026

Scope: continue existing PR #631, not a replacement feature. Existing production data and owner approval remain untouched.

## Changes
- Preview hub and sitemap both use isolated empty content, never production records.
- Source discovery is injectable and tested. An unavailable release source or lagging/invalid data is a failed attempt, not a quiet-news success. A significant verified candidate may survive another source's failure, with that limitation recorded.
- Jobs and producer-price lessons now include a concrete comprehension question and answer. Existing CPI explanation retains the rate-versus-level distinction.
- The admin desk explains failed discovery separately from a legitimate skipped edition and preserves publication controls.

## Verified locally
- `node --import tsx scripts/verify-market-explained.ts` passed: Colombo dates/week boundaries; archive, release embargo/freshness and data lag; fictional educational arithmetic; exact immutable documents; public-only projection; empty/error/unknown routes; canonical/robots and sitemap; ad exclusion; source candidate, stale/repeated/cooldown/insignificant skips; failed/partial source and API lag outcomes; preview isolation.
- `npx tsc -p tsconfig.app.json --noEmit` passed.
- `npm run build:cloudflare` passed the full repository build, typecheck, regression suite and 358 served route fixtures, including original MP4 hash/range checks. Local output is `docs/market-explained/evidence/build.log` (ignored build evidence, not application content).

## Release gates still required
Independent production backend deployment and scheduler configuration, protected PR checks and merge, exact Cloudflare canonical deployment, live public/admin route checks. No synthetic article is to be published to prove the final approval path. Owner login and genuine first eligible release remain live acceptance limitations until actually observed.

No financial advice, market reaction claim, AI generation, new advertising, external outreach or monetary spend is introduced. All educational arithmetic is fictional and labeled.


## Post-merge CPI source exception

Official BLS notice https://www.bls.gov/cpi/notices/2026/12m-changes-202610.htm states that most October 2025 indexes were not published, preventing the corresponding October 2026 annual calculation. This makes the November 2026 preceding annual comparator unavailable even when that November's own year-ago observation exists. Added an explicit failed/evidence-gap discovery outcome and realistic missing-row fixture; no interpolation, substituted comparator or invented annual-rate direction. Scheduler must stay paused until this correction's release is verified. No publication approval has been supplied.


## Production Cloudflare fetch correction

Independent production verification found 503 on the hub and sitemap despite public PostgREST returning an empty approved projection. The runtime uses compatibility date 2026-10-10 with no flags. Cloudflare documents that `redirect: "error"` needs `fetch_redirect_error` (default only from 2026-12-22). Scoped public-store fetch now uses `manual` and still rejects all non-2xx responses including redirects; no site-wide compatibility change or fake empty fallback. Added acceptance tests for manual mode, 302 and 503. Source: https://developers.cloudflare.com/workers/runtime-apis/request/ .
