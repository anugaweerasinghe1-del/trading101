# Market Explained mobile logo retirement

The `tradehq-market-explained-nav` Worker previously injected a Christmas logo
into the mobile menu at `www.thetradehq.com/market-explained`. Its desktop mark
was already non-seasonal. This Worker is independent of the Pages deployment,
so the main application flag did not retire its mobile artwork.

`scripts/retire-market-nav-logo.mjs` prepares a local candidate from the reviewed
Worker source. It requires the exact source SHA-256
`53819a7e065bc554eaf06f4d3f0e6cb83750ea0072ab86ed22050c2e96039f52`
and replaces exactly one image with the original `BrandMark` SVG at 24×24.
The command performs no network request or deployment:

```sh
node scripts/retire-market-nav-logo.mjs ORIGINAL.mjs CANDIDATE.mjs
```

The candidate preserves every other source byte. Offline response comparisons
passed for the target page, other hosts and paths, methods, upstream errors,
headers and published content. Independent Chromium checks of the captured
public page passed at 1440×900 and 390×844, including the opened mobile menu and
absence of Christmas artwork requests.

Any upload must preserve the existing Worker settings and exact route. This
does not authorize replacing the Pages production build, altering account or
achievement records, changing preview authentication, or disabling release
checks. Full Christmas retirement remains subject to the separate Pages
production-source and automated-preview blockers recorded on PR #648.

The logo-only Worker update was published on December 26, 2026. Downloaded
deployed source exactly matched the tested candidate, SHA-256
`e2c04170da84365423f6135acd22cb3201c330c64a08f4f4a738cd361e3933a0`.
The existing route and settings were verified unchanged. The live HTML matched
the previously captured page with exactly the one logo replacement, and the
opened live mobile menu was visually checked. No Pages deployment was promoted.
