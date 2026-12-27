# Outstanding PR reconciliation — 2026-12-27

GitHub had 33 open PRs at inspection. This is an inventory, not a claim that
all changes are ready or all historical fixes are absent from production.
Main is `013a614309010d7370650e50f79b6ad5e1113c6b`; the active Pages production
source remains unavailable revision `03f9bb708b09f1c9c037ca6e65e4aa2b69f4c0c6`.
No whole-platform replacement or automatic merge was performed.

The six recent release PRs are #638, #640, #642, #643, #644 and #647.
No Prisma application dependency, Prisma schema or Prisma issue was found;
`bun.lock` only names Prisma as an unrelated optional peer. The demonstrated
shared CI blocker is preview Access authentication, not Prisma.

Initial blocker (now resolved; see Verified continuation): the preview Access app is `cbe3e614-0d73-46cb-9d7d-28159aeb0de6`,
covering `*.tradehq-preview.pages.dev`, with one existing human allow policy.
GitHub Actions secrets listing returned 403 Resource not accessible by
integration. Preserve the human policy. CI needs a dedicated Service Auth
token limited to this preview app and the two repository secrets named in
PR #647: `CLOUDFLARE_PREVIEW_ACCESS_CLIENT_ID` and
`CLOUDFLARE_PREVIEW_ACCESS_CLIENT_SECRET`. Never print their values or weaken
preview protection. That code must reach each exact revision being checked.
Production auto-deployment is still enabled: even a green merge to main can
replace the current unavailable platform build. Coordinate the production
hold and verified release before merging; the Christmas visuals being retired
does not establish full source parity.

| PR | Scope | Disposition |
| --- | --- | --- |
| [#648](https://github.com/anugaweerasinghe1-del/trading101/pull/648) | Retire Christmas presentation and preserve the current live platform | Christmas public presentation retired; source cleanup remains draft. |
| [#646](https://github.com/anugaweerasinghe1-del/trading101/pull/646) | Draft: Company in Context historical investment case prototype | Private prototype; reviewer approval outstanding; no production release. |
| [#647](https://github.com/anugaweerasinghe1-del/trading101/pull/647) | Explain why Bitcoin prices differ across exchanges | Compatible reader/publisher released through #651 with green CI. Private article remains unpublished pending owner review. |
| [#642](https://github.com/anugaweerasinghe1-del/trading101/pull/642) | Improve Bitcoin simulator search-intent coverage | Required exact-head CI now green; two FAQ entries released and independently verified through #650. |
| [#644](https://github.com/anugaweerasinghe1-del/trading101/pull/644) | Use the official TradeHQ YouTube subscription link | Shared homepage/footer subscription destination released through the existing pinned Worker; source merge still held. |
| [#643](https://github.com/anugaweerasinghe1-del/trading101/pull/643) | Expand Bitcoin educational search coverage and learning pathways | Browser contract repaired; required exact-head CI green. Lesson/learning links released and independently verified through #650. |
| [#640](https://github.com/anugaweerasinghe1-del/trading101/pull/640) | Deepen Market Explained with verified producer-price splits | Required exact-head CI green; publisher and compatible section reader released together through #651. |
| [#638](https://github.com/anugaweerasinghe1-del/trading101/pull/638) | Fix outdated Market Explained navigation | Required exact-head CI green; combined section reader/navigation released and independently verified through #651. |
| [#539](https://github.com/anugaweerasinghe1-del/trading101/pull/539) | Clarify the portfolio insight summary | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#537](https://github.com/anugaweerasinghe1-del/trading101/pull/537) | Keep the Markets commodities explanation on-topic | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#533](https://github.com/anugaweerasinghe1-del/trading101/pull/533) | Reconcile historical 480 URLs against fresh privacy-minimised responses | Audit/tooling evidence; no public feature release. Verify exact revision and current checks before merging. |
| [#527](https://github.com/anugaweerasinghe1-del/trading101/pull/527) | Document second-pass review coverage for all 163 publisher routes | Audit evidence only; no public product deployment. Do not infer audit completion. |
| [#524](https://github.com/anugaweerasinghe1-del/trading101/pull/524) | Audit: reconcile second publisher-body reading of all 163 URLs | Audit evidence only; no public product deployment. Do not infer audit completion. |
| [#523](https://github.com/anugaweerasinghe1-del/trading101/pull/523) | Correct review and community privacy disclosures and utility claims | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#522](https://github.com/anugaweerasinghe1-del/trading101/pull/522) | Record applied review moderation privacy migration | Migration receipt says production was already applied; independently reconcile before any rerun. |
| [#521](https://github.com/anugaweerasinghe1-del/trading101/pull/521) | Second-pass editorial precision and moderation sampling disclosures | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#517](https://github.com/anugaweerasinghe1-del/trading101/pull/517) | fix(editorial): reconcile final application-page disclosures | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#515](https://github.com/anugaweerasinghe1-del/trading101/pull/515) | fix(editorial): align asset and strategy guides with educational worksheet scope | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#514](https://github.com/anugaweerasinghe1-del/trading101/pull/514) | fix(editorial): clarify all bundled course definitions and educational scope | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#516](https://github.com/anugaweerasinghe1-del/trading101/pull/516) | Clarify educational asset page claims and execution disclosures | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#513](https://github.com/anugaweerasinghe1-del/trading101/pull/513) | fix(editorial): narrow country-guide availability and regulatory claims | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#512](https://github.com/anugaweerasinghe1-del/trading101/pull/512) | fix(publisher): clarify newsletter confirmation, review privacy and contact retention | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#510](https://github.com/anugaweerasinghe1-del/trading101/pull/510) | fix(editorial): tighten nine Learning Center articles and simulator disclosures | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#509](https://github.com/anugaweerasinghe1-del/trading101/pull/509) | fix(editorial): tighten reference scope and educational disclosures | Editorial/application correction; exact current/live delta and fresh required checks not yet verified. |
| [#487](https://github.com/anugaweerasinghe1-del/trading101/pull/487) | docs(audit): record full Daily bank text review and six verified fixes | Audit evidence only; no public product deployment. Do not infer audit completion. |
| [#95](https://github.com/anugaweerasinghe1-del/trading101/pull/95) | AI proposal: responsive About heading — owner approval evidence test | Explicit test/proposal fixture; retain without production deployment. |
| [#104](https://github.com/anugaweerasinghe1-del/trading101/pull/104) | [Fixture] Synthetic styling review — NOT a production repair | Explicit test/proposal fixture; retain without production deployment. |
| [#97](https://github.com/anugaweerasinghe1-del/trading101/pull/97) | docs: verify October 11 operations and design safe control prerequisites | Audit evidence only; no public product deployment. Do not infer audit completion. |
| [#72](https://github.com/anugaweerasinghe1-del/trading101/pull/72) | AI smoke-test proposal: mobile spacing on About page | Explicit test/proposal fixture; retain without production deployment. |
| [#23](https://github.com/anugaweerasinghe1-del/trading101/pull/23) | Verified L04, L05 and L06 cleanup | Old broad remediation; compare against current source and live behavior before selecting any outstanding delta. |
| [#7](https://github.com/anugaweerasinghe1-del/trading101/pull/7) | Phase 3 High severity remediation — validation | Old broad remediation; compare against current source and live behavior before selecting any outstanding delta. |
| [#3](https://github.com/anugaweerasinghe1-del/trading101/pull/3) | Second-pass site audit: routing, privacy, content trust and security fixes | Old broad remediation; compare against current source and live behavior before selecting any outstanding delta. |
| [#1](https://github.com/anugaweerasinghe1-del/trading101/pull/1) | Enable Vercel Web Analytics in your project | Old analytics addition; reconcile with current consent implementation; do not add duplicate analytics. |

## Narrow YouTube release

The shared destination from #644 was published through the existing
`tradehq-christmas-scene-tracks` Worker at `2026-12-27T04:09:40.947447Z`, etag
`056c5cf84a07ba529110ec4d2933cad911c6974b3b139c4401dbb31a335c43d7`.
The source adds exactly one single-match destination substitution to the
previously verified retirement; no route/config/binding changes. The tested
bundle is 7,339 bytes and the Cloudflare read-back matches exactly. Public
main JavaScript exactly equals the generated expected output. Shared Chrome
read both homepage/footer anchors at mobile 500px and desktop 1180px: both
point to `https://www.youtube.com/@thetradehq?sub_confirmation=1`, retain
`_blank` with `noopener noreferrer`, and there are no seasonal DOM links or
resources. Worker settings and all seven fail-open routes are unchanged;
Pages remains at the same manual source revision. No records, trading,
authentication or subscription settings were changed; no added expenditure.

Validation: existing sitewide UX verification and actual workerd regression
passed; the only public-bundle difference from the retired asset is the one
shared YouTube string. Full Pages CI/merge is still held. Rollback uses the
saved pre-upload script; keep the already retired presentation and routes.

## Verified continuation

The user configured the dedicated preview token and GitHub secrets. The
reusable Service Auth policy initially existed without an application link;
the task attached it only to the existing preview app and read back both the
human and token policies. Every other app setting stayed unchanged. Secret
values were neither requested nor printed.

The six recent PRs now pass required exact-head CI, including the hosted probe:
#638 `8d73aa4` / run `52083503534`; #640 `95d731a` / `52083522903`;
#642 `f84143e` / `52083535798`; #643 `28788d9` / `52056663212`;
#644 `8f1f30d` / `52083552831`; #647 `6a2f87c` / `52083565624`.
The repaired consent test waits for the actual saved/enabled controls before
attempting withdrawal; the entire isolated auth browser regression passed.
It changes no production consent or account behavior.

The public changes in #642/#643 were narrowly released and verified, recorded
in `docs/releases/pending-bitcoin-existing-build.md` and stacked release #650.
The YouTube destination from #644 is already live through #649. Full source
merges still require a production hold and verified source cutover. Green PR
checks do not establish equivalence to the unavailable manual platform source.
The combined Market Explained reader and existing publisher were released
through #651 from tested `6acfe64991c4fd16c272e0052fe1b6a61c3a2690`, required
run `52087595283` green. The actual section HTML and source read-backs matched;
desktop/mobile menus and original logo were independently checked. The
additive topic constraint is applied as migration `20261227093727`; publisher
version 4 preserves the live body limit, rate limits and owner checks. Both
edition/publication counts remain zero. No private edition was staged,
approved or published, and no old fixture PR was deployed. See #651 and
`docs/market-explained/section-release.md` on its branch for identifiers and
rollback. Main/Pages and all prior retirement/YouTube/Bitcoin outputs remain
unchanged. No reconnection or additional expenditure is required.
