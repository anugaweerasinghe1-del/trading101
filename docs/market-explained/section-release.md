# Bitcoin edition release while the manual platform build is retained

www.thetradehq.com is attached to the `tradehq-preview` Cloudflare Pages project. The active deployment was created manually from Christmas commit `03f9bb708b09f1c9c037ca6e65e4aa2b69f4c0c6`. The repository does not resolve that commit. The Pages project has automatic production deployments enabled, and narrow Worker routes serve presentation resources used by the manual build. A standard Pages release from main can replace the underlying assets those routes depend on.

## Section-only deployment

The exact-revision CI probe needs a preview-only Cloudflare Access Service Auth policy. Store the dedicated token's ID and secret as GitHub Actions secrets `CLOUDFLARE_PREVIEW_ACCESS_CLIENT_ID` and `CLOUDFLARE_PREVIEW_ACCESS_CLIENT_SECRET`. Keep the existing human Access policy. The probe sends the credentials only to the verified immutable Preview URL. [Cloudflare service token instructions](https://developers.cloudflare.com/cloudflare-one/access-controls/service-credentials/service-tokens/)

1. Review the PR and verify its Cloudflare preview and checks. Record the current Pages deployment ID and the zone’s Worker routes. Keep the Pages production alias on the active Christmas deployment during the seasonal release. Pause automatic Pages production deployment before any approved merge to main, leaving previews enabled. Verify the project’s source settings and active Pages alias after the change.
2. Build the section Worker from the exact merged main revision using the existing locked dependency tree.

   ```bash
   npm ci
   npx --no-install esbuild cloudflare/market-explained.ts --bundle --platform=browser --format=esm --outfile=.build/market-explained.mjs
   ```

   Upload the bundle as a Worker version, record its Git SHA and Cloudflare version ID, and check its preview behavior. Its entry point delegates only the Market Explained hub, articles and section sitemap to the same handlers used by Pages. Add a `www.thetradehq.com/market-explained*` zone route for the Worker so query strings are routed consistently. The Worker passes unrelated paths through. Repoint the more specific existing `www.thetradehq.com/market-explained` Worker route to the same script and record its original script name for rollback. Smoke test the production reader with existing published records and verify the Christmas deployment ID and all three Christmas Worker routes.
3. Apply the additive Supabase constraint migration and deploy the exact revision of `market-explained-editor` only after the public reader can handle the version 2 document. The old production desk can keep reading compatible editions. For this one release the registered owner can sign in to the desk on a verified Cloudflare Pages preview of the exact merged commit. Create a preview branch at that SHA if the merge produced a new SHA. Sign in using the existing owner account and admin key. Confirm that preview sign-in works with the existing production Supabase project before using it for approval.
4. Have the registered owner stage the private Bitcoin draft in the current empty weekly slot. Review the full draft and explicitly approve that revision. An occupied weekly slot is a conflict and retains its edition. Verify the production article, its self-canonical and indexing directives, the hub link, section sitemap, simulator destination and the unchanged simulator SEO. Record the article’s status in Search Console separately. Use the same owner controls to withdraw the edition if needed.
5. If the section reader itself needs rollback after publication, withdraw the version 2 edition and confirm it is absent from the public projection before restoring the previous Worker routes. The previous public reader cannot validate version 2. Retain the recorded Christmas Pages deployment and asset routes throughout.

The section Worker version can match GitHub main during the seasonal hold. The Pages application continues serving the recorded manual Christmas deployment. A full-site Pages main parity check remains outstanding until the seasonal release can safely be replaced.

## December 27 retirement and pending release

Christmas presentation was independently retired through the existing narrow
Worker; this does not establish parity between GitHub main and the manual
Pages build. The recorded Pages production revision is still unchanged.
Retain the production-preservation procedure above and all required preview
checks. Existing Christmas routes now serve retired/unused presentation;
do not restore seasonal UI as part of this edition release.

The preview Access app is `cbe3e614-0d73-46cb-9d7d-28159aeb0de6`, domain
`*.tradehq-preview.pages.dev`. The user configured the dedicated token and
repository secrets. The task attached the existing token-only Service Auth
policy to that app, preserving the existing human policy and every other
setting. Secret values were never read or printed. The required exact-head
hosted probe now passes; the prior Access blocker is resolved.

## Integrated release candidate — December 27

`release/pending-market-section` integrates the existing #638 navigation,
#640 producer-price selection and #647 compatible Bitcoin edition support.
The two source conflicts were resolved by retaining the PPI evidence/parser
and the discriminated legacy/Bitcoin document type together, plus the verified
settled browser controls. Public branding is unconditional original TradeHQ;
the section must not consult the retired Christmas flag.

A read-only production function download showed version 3 already has a
bounded request reader absent from main. Its helper and 12,000-byte guard are
preserved in this candidate. The other four shared live dependencies match
main apart from trailing newlines. Preserve existing `verify_jwt: false` and
all handler-level master-key/registered-owner checks; no auth configuration,
record, schedule, approval or subscription change is authorized by the tests.

Catalog inspection confirmed the topic check currently accepts only cpi,
empsit and ppi. The existing additive Bitcoin-topic migration remains necessary
after compatible readers are live. Approval/withdrawal RPCs retain their
current-week, exact-revision, state and review-name gates; they were read only.
The public projection currently contains zero publications, so no nonempty
live-publication rendering is claimed. Legacy/PPI/Bitcoin compatibility is
verified with explicit isolated fixtures, never synthetic production approvals.

The actual section Worker regression covers mixed fixtures, original logo,
canonical/indexing/security headers, GET/HEAD, sitemap, preview isolation,
redirects, bad data/upstream failure and unmodified unrelated/private methods.
Its generator and workerd check are part of the required Cloudflare workflow.
Local tests, the full Cloudflare build, exact-head required remote validation
and independent desktop/mobile section checks passed, as recorded below.
The current Pages/manual platform remains unchanged.

Reuse the existing `tradehq-market-explained-nav` script for the narrow section
cutover, preserving its config. Back up its source/settings/current exact route;
add only the section wildcard with the existing fail-open policy. Never restore
a full main-based platform over the unavailable manual deployment. Keep the
private Bitcoin edition unpublished until the registered owner reviews and
approves its exact revision through the existing controls.

## Published section and publisher receipt — December 27

Deployed code: `6acfe64991c4fd16c272e0052fe1b6a61c3a2690` from #651.
Required CI run `52087595283` passed, including the actual section runtime,
isolated auth/browser checks and authenticated immutable preview probe.
The verified preview was `https://7f2ce5cc.tradehq-preview.pages.dev`.
This release used the reviewed exact candidate while source/main remains held;
it did not perform step 1's main merge or replace the Pages application.

The existing `tradehq-market-explained-nav` script was updated at
`2026-12-27T09:35:48.119187Z`, deployment
`02ca498886b04089b50df6a3325cd0a8`, etag
`c6559083f36ae20056838188a3208a78fd3ca6207c1766152019e68e77bfc684`.
The 44,410-character bundle SHA-256 is
`7821fdb4c0d9dd8c4295ec0c217a890cf9af9e6c745538f71906799f6e9beae4`.
Cloudflare downloaded source matched the uploaded bundle exactly. Existing
compatibility date `2026-12-14`, empty bindings and all settings were preserved.
Only route `b15950084e60479898c453ad1aa4b236` was added:
`www.thetradehq.com/market-explained*`, explicitly fail-open. All previous nine
routes were unchanged; all ten remain fail-open.

Normal public GET bodies for the hub and section sitemap matched the tested
empty-publication output exactly. The public projection has zero records;
legacy/PPI/Bitcoin article rendering is fixture evidence, not a claim of a
published edition. Chromium replay passed all 30 combinations of five pages,
320/390/1280px and light/dark. No-JavaScript checks passed the empty hub and
Bitcoin fixture at 320/1280px. Native shared Chrome independently verified the
actual public original SVG, empty hub, canonical/noindex, no seasonal links,
500px mobile Menu/More and 1414 CSS-pixel desktop More navigation (90% zoom;
zoom restored afterwards). No overflow, login, order or media playback.

Only after the compatible public reader was live, the additive topic check
migration was applied as `20261227093727_market_explained_bitcoin_edition`.
The source filename now matches actual migration history; it replaces the
unapplied candidate filename `20261221160600_market_explained_bitcoin_edition`.
The SQL content is unchanged. Do not apply the old filename a second time.
The topic check now accepts cpi/empsit/ppi/bitcoin; no edition or publication
row was changed (both counts remained zero).

Existing `market-explained-editor` became version 4, eszip SHA-256
`e538dc46d1f1c6be38b9c6489f3a85b39aa904f1e8bad2008935ab676e641d1c`.
Its seven downloaded source files exactly matched the deployment. The live
bounded-body helper and both rate-limit dependencies were preserved byte for
byte. Existing `verify_jwt: false` and all handler master-key/registered-owner
checks were retained. Offline actual-handler tests passed missing/wrong owner,
private staging, duplicate weekly slot conflict, old-client filtering, byte
limit, and current-week/exact-revision/confirmation approval gates using fake
stores only. Live GET returned 405 and OPTIONS 200 without editorial writes.
No scheduler, settings, credentials or approval RPC was changed or invoked.

Pages canonical deployment remains `2813a058-b294-4560-a4ce-b4d226682fbe`,
manual revision `03f9bb708b09f1c9c037ca6e65e4aa2b69f4c0c6`. Main remains
`013a614309010d7370650e50f79b6ad5e1113c6b`. Automatic production deployment is
still enabled, so keep the source merge hold. The root JavaScript (including
YouTube/retirement), Bitcoin module and Bitcoin HTML were byte-identical to
the previously verified expected outputs after this section release. No paid
resource, database record, authentication or trading behavior was changed.

Rollback: retain the saved pre-upload script/settings/routes and version-3
publisher source. Before restoring the old reader, ensure no version-2 edition
is published; owner withdrawal must precede a reader rollback. Restore the
old section script and remove only the new wildcard route. Existing nine
routes and Pages remain. The additive topic check may remain during rollback;
do not narrow it while any Bitcoin draft exists. Never synthesize owner
approval or publish the private article with a service-role shortcut.

Remaining release holds: the Bitcoin article needs registered-owner exact-copy
review/staging/approval through the existing controls; #646 is still a private
prototype awaiting review; old audit/fixture/broad PRs are not automatic
production releases. Full-source reconciliation to the unavailable manual
platform remains unresolved. No wholesale merge or deployment is claimed.
