# Shared Market Explained navigation

The public hub and articles mount the existing Navigation and MobileBottomNav
components, with the existing theme toggle and original BrandMark. The article
body, publication approvals, metadata and sitemap remain server-rendered.
Native navigation remains available when JavaScript is unavailable.

The small navigation entry reads the existing same-origin account session. It
does not mount trading, portfolio, learning-progress or analytics providers.
Links perform full document navigation because the article is not the app root.

Build with `npm run build:cloudflare`. The two generated navigation resources
are copied into the Pages output and excluded individually from Functions
routing. The production compatibility entry is
`cloudflare/market-navigation.ts`, which wraps the existing editorial desk and
public section adapters. Both resources use no-store caching.

Release only the existing `tradehq-market-explained-nav` Worker after the
exact-head preview and required checks pass. Preserve its settings and all
existing routes; the resources already fall under the section route. Preserve
the Pages production deployment hold and the original platform deployment.
Do not deploy the full GitHub build over the unrecovered production platform.

Before release, retain the current Worker source, settings and route inventory.
Rollback restores that Worker module only, with its original settings and
unchanged routes. No database, authentication configuration or publication
state change is part of this release.

Verification includes isolated Chrome at 390/1440 widths, both themes, menus,
Escape/focus return, full destination loads, unchanged article text and storage,
and the JavaScript-disabled fallback. Worker tests compare exact resource bytes
and check existing section/editorial behavior and unrelated request pass-through.
The public release also requires independent desktop/mobile visual checks and
comparison of article content, metadata and sitemap against the pre-release copy.
