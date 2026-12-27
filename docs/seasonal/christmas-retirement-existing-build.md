# Retirement candidate that preserves the live build

This is an alternative to replacing the unavailable Christmas production
worktree with GitHub main. It changes the exact observed public JavaScript
asset while leaving the Pages deployment, other client modules and server
implementation in place. It is a prepared candidate, not a published release.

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
paid feature is required. Proposed route patterns, all with the existing
fail-open policy, are:

- `www.thetradehq.com/assets/index-BJJJAq_N.js*`
- `www.thetradehq.com/christmas*`
- `www.thetradehq.com/api/christmas/media/audio/*`

These routes have **not** been created. The owner confirmed Workers Free and
approved deployment under the strict $0 additional expenditure constraint.
The upload was attempted after preserving a rollback copy, but Cloudflare
returned HTTP 403 because the current connection lacks Worker script write
scope. A read-back confirmed that the script and routes remained unchanged.
Deployment now requires reconnecting with Workers Scripts Write and Workers
Routes Write permissions. Preserve the script/settings/route backup and
recheck the live digest before retrying. The existing live Market Explained
logo-only fix is separate and already verified.

Independent local Chromium checks of the captured live frontend passed at
1440×900 and 390×844 in both themes, including the original logo, opened mobile
menu, absent seasonal elements/resources and retired client route. Actual
workerd checks passed for exact output, GET/HEAD, compressed HTTP origin
fixtures, validators/ranges, 410s without fetching audio, unchanged private
request headers/bodies, source mismatch and concurrent requests. These are
isolated checks, not a hosted-capacity or complete live-release claim.

The currently served asset advertises a four-hour browser cache lifetime.
Already cached or open pages can retain the previous presentation until
refresh/revalidation. Do not clear storage or sign users out to address this.
The candidate sends `Cache-Control: no-store` for transformed responses.

Keep the main-based PR draft: future Pages deployments require the source
cleanup and normal required checks. A changed asset filename is intentionally
outside this pinned candidate's scope and must be reviewed before any later
release, so it cannot silently patch an unknown platform revision.
