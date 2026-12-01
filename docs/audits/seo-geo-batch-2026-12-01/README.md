# Approved three-route SEO/GEO batch — 1 December 2026

Scope: `/wiki/rsi-divergence`, `/compare/tesla-vs-nvidia`, `/how-to-trade/nvda` only. This replaces the earlier Sentinel queue request. Search Console is unavailable through the connected tools; implementation and functional verification continue without search-performance claims.

## Before and implementation

`before.json` records the public main baseline `d694c1d725e6011eb52daa0df55bf8362c92f722`: nine routes at 320px and 1440px, JavaScript off and on (36 frames). Target pages previously used generic template metadata, NVIDIA capitalization varied, and the NVDA position calculation appeared farther down the guide. The exact approved copy and preservation assertions are in `expectations.json`.

The route-keyed metadata override supplies the exact approved titles and descriptions to initial HTML and React, including existing social fields. Existing data rows supply one answer immediately below each H1 in both versions. The RSI exercise, both follow-up paths, Fidelity reference and RSI-style display caveat remain. The comparison retains its investor-relations sources and matching-period worksheet. The NVDA guide moves the five-share calculation to its answer, retains the $0.60 fee extension, ETF overlap exercise and risk caveats, and adds the requested reciprocal link. Canonicals, robots policies, schema types and non-target fallbacks are retained. `/trade/nvda` has no source changes.

## Regression contract

`scripts/verify-seo-geo-batch.mjs`, integrated into the existing publisher-browser phase 6, independently asserts the exact approved copy rather than deriving expectations from the override. It checks one self-canonical, existing social metadata where emitted, one visible answer directly after H1 without duplication, sources and exercise/caveat text, schema types, overflow and reciprocal links (HTTP 200, canonical and actual navigation). Both 320px mobile and 1440px desktop are tested before JavaScript and after hydration.

Controls are `/`, `/trade/btc`, `/wiki/macd-histogram`, `/compare/bitcoin-vs-gold`, `/how-to-trade/tsla` and `/trade/nvda`. Their title, description/social metadata, H1 and canonical must equal the public pre-change snapshot in each rendering mode. Mode-specific pre-existing H1 differences are preserved.

## Local validation

- `npm run build:cloudflare`: PASS, including the repository's content, SEO and Cloudflare compatibility assertions.
- Exact batch matrix: PASS, 36 frames; `after-local.json` records the resulting metadata, H1s, canonicals, answers and schema types.
- Existing publisher-browser phase 6: PASS in full, retaining all original interaction, article, source, contrast and navigation assertions. Other phases run in the required protected Cloudflare compatibility job.
- Immutable Cloudflare preview `6cf25d9e-b0ac-4b7a-a4ad-311c8e6da073` for application commit `05db9b8451d8a3fbe59871d4ccbc51696da9703a`: SUCCESS; the same 36-frame batch contract passed against `https://6cf25d9e.tradehq-preview.pages.dev`. Native check identity is recorded in `preview-native.json`.
- Independent diff review: targeted row edits, shared metadata and rendering changes only; no hooks added, no new schema type, no external account/settings changes. The glossary worksheet file is unchanged.

Older assertions for the generic NVDA/glossary titles and former RSI summary were updated narrowly to the approved target metadata and reversal caveat; other-route guards remain. The shared publisher-content assertion accounts for the target summary moving directly below H1. An initial phase-6 run passed the new matrix but missed a transient chart-loading state after new checks had warmed trading pages; the new checks now run last to preserve existing test order and initial state. No application change or relaxed assertion was used for that test isolation adjustment.

## Release evidence

Protected checks and immutable preview verification must pass before merge. The native `TradeHQ Cloudflare Production Verified` workflow must identify the production SUCCESS deployment for the exact merged SHA, canonical project and bound custom domain. Then the same batch matrix runs against the canonical public origin. Native receipt and preview/live results will be recorded on the PR/release handback; this document and local before/after evidence are committed before release.
