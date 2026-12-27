# Published retirement that preserves the live build

This is an alternative to replacing the unavailable Christmas production
worktree with GitHub main. It changes the exact observed public JavaScript
asset while leaving the Pages deployment, other client modules and server
implementation in place. Published and independently verified on 2026-12-27.

The reviewed asset is `/assets/index-BJJJAq_N.js`, 1,385,403 bytes, SHA-256
`62e3391f80f30e76c5074ac4163ddf22b4ef57117a04371f64625e21398f5c63`.
The four single-match edits restore the original Apex mark, remove the two
Christmas client routes, remove snow and the invitation, and stop passing
seasonal music selection into the existing optional audio component. All other
source bytes, exports and module URLs are preserved.

```sh
node scripts/prepare-production-christmas-retirement.mjs ORIGINAL.js CANDIDATE.js
node scripts/verify-christmas-retirement-worker.mjs ORIGINAL.js
```

The first command only writes a local candidate. The second uses the project's
existing Wrangler 4 workerd test method with a captured asset and a loopback
origin. It makes no production account, trading, certificate or audio requests.

`workers/christmas-retirement/worker.mjs` applies the same reviewed edits only
after checking the asset's size, digest and anchors. Input buffering is capped
at 2 MiB. Unexpected assets pass through unchanged with a diagnostic; partial
and conditional requests cannot expose a stale fragment of the reviewed file.
The handler returns noindex 410 responses for the two event pages, the three
known decorative images and public Christmas audio media. Other requests pass
through unchanged, including certificate, authentication and trading APIs.

The intended existing Worker is `tradehq-christmas-scene-tracks`. Its observed
settings are compatibility date `2026-12-15`, no flags or bindings, standard
usage, no tags/tail consumers and logpush disabled. No new Worker, binding or
paid feature is required. Published route patterns, all with the existing
fail-open policy, are:

- `www.thetradehq.com/assets/index-BJJJAq_N.js*`
- `www.thetradehq.com/christmas*`
- `www.thetradehq.com/api/christmas/media/audio/*`

The owner confirmed Workers Free and authorized deployment under the strict
$0 additional expenditure constraint. After reconnecting the existing Cloudflare
connection with script and route write permissions, the existing Worker was
published at `2026-12-27T03:54:24.802867Z`, etag
`5a15e854c422583df3324d434d5430c8ac18cddbd3547f3cc7b5c1689f289b13`.
The read-back module exactly matches the tested 7,172-byte bundled module.
Settings and bindings remain unchanged. The original four routes are retained.

New routes:

| Pattern above | Route ID |
| --- | --- |
| Main JavaScript | `242286b528bf4af0a624adc9f9db69ae` |
| Event pages and decorations | `b5e52c99ea5f46cb99cf8c680460568b` |
| Seasonal audio | `cb60a2d06c104443af5dcd27af79fa68` |

All seven routes were read back with `request_limit_fail_open: true`. The first
three creation attempts defaulted to false and were immediately removed;
recreating with the explicit true field returned the required setting. No plan,
subscription, database, credential or unrelated service was changed. The Pages
production revision remains `03f9bb708b09f1c9c037ca6e65e4aa2b69f4c0c6`.
Rollback source/settings/routes are retained in the task's isolated evidence
workspace; remove only the three IDs above and restore the saved original
scene Worker if rollback is required.

Live verification:

- Fresh public main-asset GET exactly equals the independently generated
  candidate, with `Cache-Control: no-store`.
- Shared Chrome visibly verified desktop (1,316px viewport) and mobile layout
  (500px viewport), original Apex marks in the header and opened mobile menu,
  no seasonal elements or links, and the ordinary dark/light styling.
- The actual public `/christmas` page visibly shows the retired-page response.
  The legacy `/christmas-leaders` edge redirect still points to `/christmas`,
  whose final response is 410; no event UI is reachable there.
- Public HEAD checks cover the event pages, decorative logo and a fake seasonal
  audio filename; no actual music was downloaded or played.
- Direct headless live checks were attempted but failed on the environment
  proxy certificate; they are not reported as passed. Shared Chrome supplied
  the independent actual-live visual checks instead.

The existing live Market Explained logo-only fix was already independently
verified and is preserved.

Independent local Chromium checks of the captured live frontend passed at
1440×900 and 390×844 in both themes, including the original logo, opened mobile
menu, absent seasonal elements/resources and retired client route. Actual
workerd checks passed for exact output, GET/HEAD, compressed HTTP origin
fixtures, validators/ranges, 410s without fetching audio, unchanged private
request headers/bodies, source mismatch and concurrent requests. These are
isolated checks, not a hosted-capacity or complete live-release claim.

The original asset advertised a four-hour browser cache lifetime.
Already cached or open pages can retain the previous presentation until
refresh/revalidation. Do not clear storage or sign users out to address this.
The published Worker sends `Cache-Control: no-store` for transformed responses.

Keep the main-based PR draft: future Pages deployments require the source
cleanup and normal required checks. A changed asset filename is intentionally
outside this pinned candidate's scope and must be reviewed before any later
release, so it cannot silently patch an unknown platform revision.
