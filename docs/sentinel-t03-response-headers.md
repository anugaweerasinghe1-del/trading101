# SENTINEL-T-03 response headers

Scoped dependency review: 1 December 2026, baseline `ecf31eedecf2e6d5d864dc3149c3cb23ffd957c0`.

Eleven public route samples confirmed absent CSP/frame headers. Generated courses and the auth fallback also lacked the `nosniff` and explicit Referrer-Policy already seen on static responses. The static generator and Functions handlers emit independently: Cloudflare does not apply `_headers` to Functions responses. A shared header contract now covers both layers, with existing narrow `_routes.json` routing retained.

Same-origin framing is enforced with `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN`. No cross-origin embedding contract for the Cloudflare production/pages.dev hosts appears in the current implementation. The Lovable auth broker explicitly selects separate Lovable preview host zones; these Cloudflare-only response rules do not change that code or those hosts. No cross-origin framing exercise or exploit test is part of verification.

The resource policy is **report-only**. It does not enforce script, connection, image or style restrictions. There is no `report-uri`, `report-to`, collector, new service or external reporting destination. The staged header documents the candidate resource policy; automatic violation reporting is not configured. This staging is not a claim of a strict enforced resource CSP or complete XSS protection.

| Resource | Reviewed dependency and staged allowance |
| --- | --- |
| App scripts/styles | Same-origin Vite assets, existing inline theme/structured data and inline styles; no eval exception |
| Fonts | Google Fonts stylesheet and `fonts.gstatic.com` fonts from `index.html` |
| Public/auth/realtime API | Current Supabase project HTTPS and WebSocket origins from client config/SDK; no auth, key, RLS or database changes |
| Owner GitHub UI | `api.github.com` calls in the existing admin components; no real admin/account reads used for testing |
| Optional analytics | Existing consent-gated pinned `cdn.amplitude.com` script and US ingestion origin; consent/configuration unchanged |
| Platform beacon | Existing `static.cloudflareinsights.com` script and `cloudflareinsights.com` origin observed in public responses/resources; configuration unchanged |
| Contact challenge | Existing optional `challenges.cloudflare.com` script/frame; form activation and sending remain unchanged |
| Images and generated resources | HTTPS/data/blob images, same-origin/blob workers; broad image allowance remains staged for existing remote image/preview use |

The baseline browser observations covered eleven anonymous routes at 320/1440. They observed the local app, fonts and Cloudflare beacon. Optional consent, signed-in admin/realtime and an enabled contact challenge are inventoried from source, not claimed as live-account acceptance. Future project or dependency changes require a matching policy review before resource enforcement.

The header wrapper preserves response bytes, status, content type, cache, robots, redirects and other existing headers. Tests cover generated-course HTML, preview protection and handled response states. Existing full build, isolated authentication flow, exact Cloudflare preview, native production receipt and public functional/header checks are required for release. No content, metadata, SEO mode, advertising setting, external account or schedule changes are included.

References: [Cloudflare headers](https://developers.cloudflare.com/pages/configuration/headers/), [Pages middleware](https://developers.cloudflare.com/pages/functions/middleware/), [frame-ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/frame-ancestors), [report-only CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy-Report-Only). Supabase changelog reviewed; no SDK/API upgrade or Supabase feature change is made.
