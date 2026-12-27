# Bitcoin edition release while the manual platform build is retained

www.thetradehq.com is attached to the `tradehq-preview` Cloudflare Pages project. The active deployment was created manually from Christmas commit `03f9bb708b09f1c9c037ca6e65e4aa2b69f4c0c6`. The repository does not resolve that commit. The Pages project has automatic production deployments enabled, and three active Worker routes serve filenames used by the manual build. A standard Pages release from main can replace the underlying assets those routes depend on.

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
`*.tradehq-preview.pages.dev`. It currently has the existing human email allow
policy. Configure a dedicated preview CI service token and a Service Auth
policy including only that token, preserving the human policy. Store the
client ID and secret in the two repository Actions secrets named above.
The task's GitHub connection returned 403 for Actions secrets, so their
configuration must be completed by a repository administrator. Never record
their values in this file, issues, chat, command output or test receipts.
Rerun the exact-head workflow after configuration; local/unit checks are not
a substitute for the protected hosted probe or owner review of exact copy.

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
Local tests and the full Cloudflare build passed; exact-head remote validation
and independent desktop/mobile section checks are still required before any
section publication. The current Pages/manual platform remains unchanged.

Reuse the existing `tradehq-market-explained-nav` script for the narrow section
cutover, preserving its config. Back up its source/settings/current exact route;
add only the section wildcard with the existing fail-open policy. Never restore
a full main-based platform over the unavailable manual deployment. Keep the
private Bitcoin edition unpublished until the registered owner reviews and
approves its exact revision through the existing controls.
