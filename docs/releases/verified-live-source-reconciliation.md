# Reconcile verified live updates without replacing the platform

The public retirement, official YouTube destination, Bitcoin teaching copy and
Market Explained reader/publisher have already been narrowly released and
independently verified. Their receipts live alongside this document. GitHub
main still points to `013a614309010d7370650e50f79b6ad5e1113c6b`, while Pages
serves unavailable manual revision `03f9bb708b09f1c9c037ca6e65e4aa2b69f4c0c6`.
These sources are not assumed equivalent.

`release/reconcile-verified-live-updates` combines the six release PRs #638,
#640, #642, #643, #644 and #647, the retirement #648, and the narrow live
release/receipt PRs #649–#651. It preserves the live publisher body limit and
the applied migration timestamp. Conflicts retain both independent Bitcoin FAQ
and lesson contracts, and exclude imports of deleted seasonal components.
No existing copy, metadata, auth, account, trading or publisher validation is
waived to resolve an integration conflict.

The product wording from older #537 and #539 already exists in main and
production. Their merges add only missing regression assertions. Read-only
production checks found the corrected portfolio FAQ in
`/assets/Portfolio-yrWGkQTr.js` (SHA-256
`92fcf1e8755fbcf994bc6e6f61cb8bcd29e9ecaa8e555d652cbae7602c5a3e85`)
and the commodity-only bullet in initial `/markets` HTML. No duplicate public
fix or replacement platform is necessary for either. Their tests retain all
existing account-exposure and asset-description checks.

An added-line comparison also found substantial older editorial work already
in main. This is a triage aid, not proof of an entire PR, live verification,
audit completion or permission to replay old branches. Older audit/proposal
fixtures, the private #646 prototype, #523 privacy/editorial wording and broad
#1/#3/#7/#23 work remain outside this candidate. No analytics addition, owner
approval, historical database migration or unrelated service is included.

## Required sequence

1. Pass the complete required checks and authenticated immutable Pages preview
   for this combined exact head. Run the combined Bitcoin browser contract;
   two individually green source branches do not prove their merged behavior.
2. Snapshot Cloudflare source settings, canonical deployment and all ten Worker
   routes. Pause only `production_deployments_enabled` on `tradehq-preview`.
   Preserve preview deployments, GitHub integration, build settings and all
   routes. Read back the settings and confirm the same canonical production
   deployment `2813a058-b294-4560-a4ce-b4d226682fbe` and manual revision.
3. Use a normal protected PR merge with the exact reviewed head. Do not use an
   admin/force bypass, weaken protection, or forge a required check. Record the
   merge SHA and verify the main workflow separately from production delivery.
4. Verify Pages still serves the same canonical manual deployment and Worker
   resources. Re-read the retired root asset, Bitcoin teaching resources,
   section hub/sitemap and route configuration against the verified receipts.
   A source merge is not a full Pages release or proof of source/live parity.
5. Record the original PRs as superseded only after their intended source
   deltas are present in the protected merge. Retain the private article's
   registered-owner exact-copy review/staging/approval requirement. Do not
   stage, approve or publish an edition as part of source reconciliation.

Keep automatic production deployment paused until a separately verified
full-platform source cutover preserves the unavailable manual platform's
unrelated improvements. Do not re-enable it merely because a source merge or
preview passes. No new paid resource or plan is required by this procedure.
