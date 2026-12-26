# Market Explained mobile logo retirement

The active `tradehq-market-explained-nav` Worker injects a Christmas logo into
the mobile menu at `www.thetradehq.com/market-explained`. Its desktop mark is
already non-seasonal. This Worker is independent of the Pages deployment, so
the main application flag and PR #648 do not retire its mobile artwork.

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
