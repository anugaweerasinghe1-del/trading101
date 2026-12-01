import { getRouteMetadataOverride } from "../src/lib/routeMetadataOverrides";
/**
 * Content integrity gate for the 18 October 2026 AdSense editorial audit.
 * This prevents known copy-template leakage and misleading claims from
 * silently returning to the crawler-visible and interactive pages.
 * Passing it is necessary, not sufficient, for AdSense approval.
 */
import assert from "node:assert/strict";
import { GUEST_LEARNING_IMPORT_DISCLOSURE, PRIVACY_SECTIONS } from "../src/lib/privacyCopy";
import { EXTRA_SECTIONS } from "./staticCopyExtra";
import { assetPickerLabel, pickerQuoteOriginLabel } from "../src/lib/assetPickerPresentation";
import { courseMetaDescription, coursePracticeScope } from "../src/lib/courseOverviewPresentation";
import { readFileSync } from "node:fs";
import { loadSiteData } from "./loadData";
import { uniqueRoutes } from "./routes";
import { buildContentMap } from "./content";

const { HOWTO_ASSETS, STRATEGIES, courseTracks, LEARN_ARTICLES, tradingGlossary } = await loadSiteData();
const routes = uniqueRoutes();

// AdSense editorial cleanup: unrelated courses must not inherit derivatives
// metadata. Initial HTML and hydrated meta text use one shared description.
for (const track of courseTracks) {
  const route = routes.find(item => item.path === `/courses/${track.slug}`);
  assert.ok(route, `Missing publisher overview: ${track.slug}`);
  assert.equal(route.description, courseMetaDescription(track), `${track.slug}: metadata must match hydrated page`);
  assert.ok(route.description.length <= 158, `${track.slug}: avoid truncated metadata`);
  assert.ok(route.summary.includes(coursePracticeScope(track.slug)), `${track.slug}: preserve accurate practice scope`);
  if (!["options-trading-fundamentals", "futures-and-derivatives"].includes(track.slug)) {
    assert.doesNotMatch(route.description + " " + route.summary, /derivatives|options and futures contract mechanics/i,
      `${track.slug}: irrelevant derivatives disclaimer reintroduced`);
  }
}

const map = await buildContentMap();

// E-12: one paired observation is illustrative, not a sample correlation.
const bnbChecklist = map.get("/trade/bnb")?.sections.find(section => section.h === "A practice checklist for BNB")?.list;
assert.ok(bnbChecklist, "BNB needs its own practice checklist");
assert.ok(bnbChecklist.some(item =>
  /BNB’s and BTC’s percentage price changes for the same week as an illustration/.test(item)
  && /cannot give you a sample correlation or tell you whether they move independently over time/.test(item)),
  "BNB's one-week comparison must not imply a correlation estimate or lasting independence",
);
assert.ok(bnbChecklist.every(item => !item.includes("see how independent it really is")));

// Prevent search-visible learning notes from repeating the same introductory
// summary as a second paragraph. Hydrated LearnArticle already displays one
// natural introduction; all substantive teaching sections remain untouched.
for (const article of LEARN_ARTICLES) {
  const publisher = map.get(`/learn/article/${article.slug}`);
  assert.ok(publisher?.sections.length, article.slug + ": publisher sections missing");
  assert.equal(
    publisher.sections.filter(section => section.h === "Summary" && section.p?.includes(article.summary)).length,
    0,
    article.slug + ": duplicate introductory summary must not return"
  );
  assert.ok(publisher.sections.some(section => section.h === "Publisher and editorial transparency"),
    article.slug + ": editorial transparency must remain");
  assert.ok(publisher.sections.some(section => section.h === "Practise what you just read"),
    article.slug + ": practice guidance must remain");
}
console.log("PASS learning articles: no duplicate SSR summary; authored sections and disclosures retained");

// A production URL-by-URL sweep on 20 October found these two initial HTML
// descriptions too short to explain the page. Preserve meaningful previews.
for (const [path, expectedTopic] of [
  ["/wiki/circuit-breaker", "circuit breakers"],
  ["/courses/futures-and-derivatives/hedging-with-futures", "futures hedges"],
] as const) {
  const description = routes.find((route) => route.path === path)?.description ?? "";
  assert.ok(description.length >= 85 && description.length <= 158,
    path + ": initial HTML meta description should be informative and concise");
  assert.ok(description.toLowerCase().includes(expectedTopic), path + ": topic must be clear in metadata");
}


// Prevent an internal SEO report from claiming certification based on guessed,
// hard-coded titles rather than reading real response HTML.
const seoAudit = readFileSync("src/pages/SEOAudit.tsx", "utf8");
assert.ok(seoAudit.includes("fetch(route,") &&
  seoAudit.includes("new DOMParser().parseFromString(html,") &&
  seoAudit.includes("response.status"),
  "Internal metadata check must use actual HTML fetch responses");
for (const falseCertification of ["Certified {", "System Stable v2.0", "verification passes", "TOTAL_PASSES", "All expected metadata by route"]) {
  assert.ok(!seoAudit.includes(falseCertification), "Fake SEO audit evidence must not return: " + falseCertification);
}
const prerenderHome = routes.find(route => route.path === "/");
assert.ok(prerenderHome?.description.includes("Rule-based learning mentor") &&
  !/AI mentor|personalized market predictions|live advice/i.test(prerenderHome.description),
  "Crawler-visible homepage description must describe the rule-based mentor accurately");

const homepageHtml = readFileSync("index.html", "utf8");
const homepageClient = readFileSync("src/pages/Index.tsx", "utf8");
assert.ok(homepageHtml.includes("Rule-based educational mentor") &&
  homepageClient.includes("Rule-based learning mentor"),
  "Homepage meta copy must identify the actual authored rule-based educational feature");

// Privacy copy must track the live optional account learning-sync feature.
// Contradicting the storage model would mislead learners and site reviewers.
const privacyCopy = readFileSync("src/lib/privacyCopy.ts", "utf8");
const crawlerCopy = readFileSync("scripts/staticCopyExtra.ts", "utf8");
const contactCopy = readFileSync("src/pages/Contact.tsx", "utf8");
assert.match(contactCopy, /signed-in lesson completion/);
assert.match(contactCopy, /synced privately between devices/);
assert.ok(!contactCopy.includes("badges and lesson progress remain browser-held"), "Contact page must not contradict signed-in learning sync");
assert.match(GUEST_LEARNING_IMPORT_DISCLOSURE, /copied once into that account/);
assert.match(GUEST_LEARNING_IMPORT_DISCLOSURE, /has not already imported guest progress and has no saved learning history for the account/);
assert.ok(PRIVACY_SECTIONS.some(section => section.content.includes(GUEST_LEARNING_IMPORT_DISCLOSURE)), "Privacy explains the conditional first guest-learning import");
assert.ok(EXTRA_SECTIONS["/roadmap"].some(section => section.p?.some(paragraph => paragraph.includes(GUEST_LEARNING_IMPORT_DISCLOSURE))), "Roadmap and Privacy share the same import disclosure");
assert.match(privacyCopy, /stored privately in Supabase/);
assert.ok(!privacyCopy.includes("Journals and course progress remain browser-held."),
  "Outdated browser-only course retention statement must not reappear");
assert.ok(!crawlerCopy.includes("course progress and streaks remain browser-held"),
  "Crawler text must disclose signed-in private learning sync");

const wikiClientSource = readFileSync("src/pages/WikiTerm.tsx", "utf8");
assert.ok(
  wikiClientSource.includes("<title>{title}</title>") && wikiClientSource.includes("metadata?.title ?? `${term.term} — Explanation & Learning Exercise | TradeHQ Wiki`"),
  "Hydrated glossary title template differs from the initial HTML title"
);
for (const term of tradingGlossary) {
  const path = "/wiki/" + term.slug;
  const route = routes.find((r) => r.path === path);
  assert.equal(route?.title, getRouteMetadataOverride(path)?.title ?? `${term.term} — Explanation & Learning Exercise | TradeHQ Wiki`, path + ": misleading or inconsistent glossary title");
  assert.ok(map.get(path)?.sections.some((section) => section.h === "Worked exercise and its limits"), path + ": promised exercise missing");
  assert.ok(!map.get(path)?.sections.some((section) => section.h === `What ${term.term} means`),
    path + ": first definition must not be duplicated in crawler notes");
}

// Each comparison should add its own specific worksheet, not the shared
// search-facing closing paragraph previously repeated on every pair.
const compareNotes = Array.from(map.entries())
  .filter(([path]) => path.startsWith("/compare/"));
assert.equal(compareNotes.length, 8, "All eight authored comparison worksheets must remain");
const worksheetCopies = compareNotes.map(([path, page]) => {
  const worksheet = page.sections.find(section => section.h === "How to compare a practice worksheet");
  assert.ok(worksheet && worksheet.p?.length === 1 && typeof worksheet.p[0] === "string" && worksheet.p[0].length > 200,
    path + ": require one substantive, pair-specific worksheet, not filler");
  assert.ok(!worksheet.p[0].startsWith("Equal dollar values do not establish equal risk."),
    path + ": generic repeat should not replace the worksheet");
  assert.ok(page.sections.some(section => section.h === "Common mistakes with this comparison"),
    path + ": pair-specific limitations must remain");
  return worksheet.p[0];
});
assert.equal(new Set(worksheetCopies).size, compareNotes.length,
  "Every named pair requires a distinct exercise");
console.log("PASS all comparison pages retain unique teaching exercises without duplicate boilerplate");

const audited = [
  "/how-to-trade/sol",
  "/strategy/dca-dollar-cost-averaging",
  "/strategy",
  "/courses",
  "/courses/trading-psychology-mastery",
  "/courses/trading-psychology-mastery/the-trading-journal",
  "/courses/trading-psychology-mastery/discipline-and-daily-rituals",
  "/courses/trading-psychology-mastery/handling-drawdowns",
];

for (const route of audited) {
  const manifest = routes.find((r) => r.path === route);
  assert.ok(manifest, "Missing audit route: " + route);
  assert.equal(manifest.noindex, undefined, "Audited important route unexpectedly noindex: " + route);
  assert.ok(map.get(route)?.sections.length, "Missing crawler-visible page: " + route);
}

const copy = audited.map((route) => JSON.stringify(map.get(route))).join("\n");
for (const fragment of [
  "converting the empty response to zero would fabricate",
  "Stop and target levels are conceptual assumptions",
  "Take at least thirty trades before drawing any conclusion",
  "single highest-leverage tool",
  "You are literally trading blind",
  "Consistent P&L comes from consistent process",
  "sleep 8 hours",
  "what a realistic first account size is",
  "The Professional's Routine",
  "How Pros Stay Sane",
]) assert.ok(!copy.includes(fragment), "Audit regression: " + fragment);

const sol = HOWTO_ASSETS.find((x) => x.symbol === "sol");
assert.ok(sol?.sources?.some((source) => source.href.startsWith("https://solana.com/docs/")));
assert.ok(sol?.firstTrade.includes("40 × $125"));
assert.ok(!sol?.mistakes.some((value) => /timeout|provider|fallback/i.test(value)));

for (const asset of HOWTO_ASSETS) {
  assert.ok(asset.sources?.length, asset.symbol + ": missing primary sources");
  assert.ok(map.get("/how-to-trade/" + asset.symbol)?.links.some((link) =>
    asset.sources!.some((source) => source.href === link.href)), asset.symbol + ": sources missing from prerender");
  // A summary step should not reproduce an entire full review paragraph.
  assert.ok(asset.steps.every((step) => step !== asset.review), asset.symbol + ": duplicate review step");
}
// Distinct indexed how-to pages must offer an instrument-specific worked activity,
// not the same generic instruction on every route.
const specificHowtos = ["btc", "eth", "tsla", "nvda", "spy", "sol"];
for (const symbol of specificHowtos) {
  const asset = HOWTO_ASSETS.find(x => x.symbol === symbol);
  assert.ok(asset, "Missing individual how-to guide: " + symbol);
  assert.ok(asset.steps.every(s => !s.includes("Choose hypothetical quantity and price assumptions")),
    symbol + ": template-only order-size step returned");
  assert.ok(asset.steps.every(s => !s.includes("Record the reason for the exercise and any intended manual exit")),
    symbol + ": template-only review step returned");
  assert.ok(asset.steps.some(s => s.includes("$") || s.includes("0.05 BTC") || s.includes("0.5 ETH") || s.includes("SOL unit price")),
    symbol + ": no instrument-specific numerical worksheet");
}
const learnCopy = JSON.stringify(map.get("/learn"));
assert.match(learnCopy, /For a concrete self-check, write down a quote price/);
assert.doesNotMatch(learnCopy, /A learning timeline varies by topic and prior experience/);

const dca = STRATEGIES.find((x) => x.slug === "dca-dollar-cost-averaging");
assert.ok(dca?.sources?.some((x) => x.href.includes("investor.gov")));
assert.ok(/30\.833/.test(dca?.example || ""));
assert.ok(!/stop and target|removes the hardest variable/i.test(JSON.stringify(dca)));

const track = courseTracks.find((x) => x.slug === "trading-psychology-mastery");
assert.ok(track);
for (const slug of ["the-trading-journal", "discipline-and-daily-rituals", "handling-drawdowns"]) {
  const lesson = track.lessons.find((x) => x.slug === slug);
  assert.ok(lesson, "Missing psychology lesson: " + slug);
  assert.equal(lesson.quiz.length, 4, "Expected four revised quiz questions: " + slug);
  assert.ok(lesson.sources.some((source) => /^https:\/\/www\.(investor\.gov|finra\.org)/.test(source.url)));
}
const coursesPage = readFileSync("src/pages/Courses.tsx", "utf8");
assert.ok(!coursesPage.includes("Every claim sourced"), "Cannot claim every course statement is source-backed");
// Published article titles and introductions must promise only the scope
// delivered by their educational exercises, not real-order execution or forecasts.
const riskArticle = LEARN_ARTICLES.find(article => article.slug === "risk-management-in-trading")!;
assert.equal(riskArticle.title, "Risk Management for Paper Trading: Risk Budgets and Exits");
const cryptoStocks = LEARN_ARTICLES.find(article => article.slug === "crypto-vs-stocks")!;
assert.match(JSON.stringify(cryptoStocks.sections), /availability can be interrupted by outages/);
assert.doesNotMatch(JSON.stringify(cryptoStocks.sections), /Crypto markets never close/);
assert.match(cryptoStocks.summary, /rather than assuming either is the right starting point/);
const indicatorArticle = LEARN_ARTICLES.find(article => article.slug === "technical-indicators-rsi-macd-moving-averages")!;
assert.doesNotMatch(indicatorArticle.metaDescription, /trend confirmation|future returns guaranteed/);
assert.match(indicatorArticle.metaDescription, /cannot guarantee future returns/);
assert.doesNotMatch(LEARN_ARTICLES.find(article => article.slug === "trading-strategies-for-beginners")!.summary, /before risking real capital/);

const paper = LEARN_ARTICLES.find(article => article.slug === "what-is-paper-trading")!;
const charts = LEARN_ARTICLES.find(article => article.slug === "how-to-read-stock-charts")!;
const orderTypes = LEARN_ARTICLES.find(article => article.slug === "market-orders-vs-limit-orders")!;
assert.ok(paper && charts && orderTypes);
assert.doesNotMatch(paper.metaDescription, /no risk|no downside/i, "paper practice still has educational limits");
assert.match(paper.metaDescription, /real-market costs/i);
assert.doesNotMatch(charts.metaDescription, /like a pro|smarter trades/i);
assert.match(JSON.stringify(charts.sections), /not evidence that a reversal is imminent/);
assert.match(orderTypes.metaDescription, /market orders only/i);
assert.doesNotMatch(orderTypes.metaDescription, /fill guarantees/i);
assert.ok(orderTypes.relatedLinks.some(link => link.href === "/trade/nvda" && /simulated market order/.test(link.label)));
assert.match(JSON.stringify(orderTypes.sections), /highest acceptable price/);

// Review named content families without claiming that an automated test can judge
// all financial statements or Google's qualitative originality assessment.
const publisherSource = readFileSync("scripts/content.ts", "utf8");
const supportingSource = readFileSync("scripts/staticCopyExtra.ts", "utf8");
for (const unsupported of [
  "Volatility is several times that of a large-cap equity",
  "timing beats analysis in this market",
  "fund positions reward a longer review cycle",
  "the single most predictable source of a large move",
  "Forced liquidations of leveraged positions cause a large share",
  "real returns will lag the simulated ones",
  "Size crypto positions smaller than equity positions",
  "give the position a wider stop",
]) {
  assert.ok(!publisherSource.includes(unsupported), "Unsupported asset-family claim returned: " + unsupported);
}
for (const unsupported of [
  "There are no signals, price targets or recommendations anywhere",
  "Answering those honestly over a few months does more for results than any indicator",
  "Because TradeHQ handles no money and executes no trades, disputes about market outcomes cannot arise",
  "usually the worst risk-reward entry available",
]) {
  assert.ok(!supportingSource.includes(unsupported), "Unsupported hub-wide claim returned: " + unsupported);
}
for (const path of ["/trade/btc", "/trade/aapl", "/trade/spy", "/trade/eurusd", "/trade/gold"]) {
  const page = map.get(path);
  assert.ok(page?.sections.length, path + ": asset class must have visible learning content");
}
const indexArticle = LEARN_ARTICLES.find(a => a.slug === "stock-market-index-etfs")!;
const portfolioArticle = LEARN_ARTICLES.find(a => a.slug === "how-to-build-a-portfolio")!;
assert.match(JSON.stringify(indexArticle.sections), /ETF shareholder owns shares of that fund/);
assert.match(JSON.stringify(portfolioArticle.sections), /\$7,500 loss before costs/);
assert.equal(0.25 * 100000 * 0.30, 7500, "Diversification example arithmetic");
for (const [slug, expected] of [
  ["limit-order-vs-market-order", /simplified virtual market orders only/],
  ["dark-pool", /not by itself prove it took place in a dark pool/],
  ["market-maker", /quoted spread is not guaranteed profit/],
  ["wyckoff-method", /not records proving institutional intentions/],
  ["paper-trading", /No number of successful virtual transactions proves/],
  ["elliott-wave-theory", /hindsight bias/],
] as const) {
  const term = tradingGlossary.find(t => t.slug === slug)!;
  assert.ok(term && expected.test(term.definition + " " + term.expertDefinition), slug + ": glossary qualification missing");
  assert.ok(map.get("/wiki/" + slug)?.sections.length, slug + ": glossary has no authored page");
}
console.log("PASS scoped source-fit regression: five asset classes, core hubs, portfolio articles and six glossary topics; no AdSense approval implied");

// A higher RSI is a ratio observation, not proof of smaller absolute losses.
const rsiFromAverages = (gain: number, loss: number) => 100 - 100 / (1 + gain / loss);
assert.equal(rsiFromAverages(1, 3), 25);
assert.ok(Math.abs(rsiFromAverages(48 / 17, 6) - 32) < 1e-10);
const doubleBottom = tradingGlossary.find(term => term.slug === "double-bottom")!;
assert.doesNotMatch(doubleBottom.expertDefinition, /records a smaller decline/);
assert.match(doubleBottom.expertDefinition, /reading is higher than at the earlier low/);

for (const route of ["/learn", "/challenge", "/about", "/trade"]) {
  assert.ok(map.get(route)?.sections.length, route + ": public support content required");
}
const learnHub = JSON.stringify(map.get("/learn"));
const challengeHub = JSON.stringify(map.get("/challenge"));
const aboutHub = JSON.stringify(map.get("/about"));
assert.match(learnHub, /Study the options and futures lessons as conceptual examples/);
assert.doesNotMatch(learnHub, /Only then take options or futures|complete beginner guide end to end|avoid predictions entirely/);
assert.match(challengeHub, /no prize pool and no real money/);
assert.doesNotMatch(challengeHub, /coin-flip on leverage|Judge the winner/);
assert.doesNotMatch(aboutHub, /never handles money at all|Nothing on the site forecasts prices/);
assert.ok(!readFileSync("scripts/staticCopy.ts", "utf8").includes('label: "Complete beginner guide"'));
console.log("PASS published hubs: simulator-only derivatives, qualified editorial scope and virtual-only challenges");

console.log("PASS editorial audit: eight critical pages, six how-to sources, DCA and psychology consistency");

// Keep public feature descriptions consistent with the actual local mentor and
// server-scored duel implementation. This does not alter either feature.
const mentorHub = JSON.stringify(map.get("/ai-mentor"));
assert.match(mentorHub, /Chat does not call an AI provider/);
assert.doesNotMatch(mentorHub, /requests AI responses|AI responses depend|mentor will decline/);
assert.match(challengeHub, /final scores are frozen/);
assert.doesNotMatch(challengeHub, /are not frozen|very likely lose to them over a year/);
assert.doesNotMatch(JSON.stringify(map.get("/")), /Most beginners lose money not because/);
assert.doesNotMatch(JSON.stringify(map.get("/trade")), /see how the equity curve smooths out/);
assert.doesNotMatch(JSON.stringify(map.get("/reviews")), /product with no negative reviews is a product that removes/);
assert.match(aboutHub, /AI-assisted drafting/);
const aboutClient = readFileSync("src/pages/About.tsx", "utf8");
assert.match(aboutClient, /AI-assisted drafting/);
assert.doesNotMatch(aboutClient, /do not sell user data or run behavioural ads/);
assert.doesNotMatch(readFileSync("src/pages/Challenge.tsx", "utf8"), /figures originate in client-held simulator state/);
console.log("PASS public mentor, duel, publisher and hub claim consistency");

// All indexable glossary summaries must be consistent with their detailed qualifications.
for (const [slug, expected, prohibited] of [
  ["golden-cross", /historical averages and does not establish/, /bullish technical signal/],
  ["death-cross", /lagging price calculation/, /signaling deteriorating momentum/],
  ["rsi-divergence", /Neither guarantees a reversal\./, /signaling weakening momentum/],
  ["macd", /not reliable reversal predictions/, /reveal trend direction/],
  ["backtesting", /does not validate future performance/, /Essential for validation/],
  ["drawdown", /including an unfinished decline/, /before a new peak/],
  ["slippage", /favorable or adverse/, /Occurs during high volatility/],
  ["impermanent-loss", /pool design and relative prices/, /Occurs when token prices diverge/],
  ["volume-profile", /highest-volume bin in that sample/, /Reveals where most activity/],
  ["ichimoku-cloud", /not observations of future prices/, /comprehensive Japanese indicator system/],
] as const) {
  const term = tradingGlossary.find(item => item.slug === slug);
  assert.ok(term, "Missing source-qualified term: " + slug);
  assert.match(term.definition, expected, slug + ": misleading summary");
  assert.doesNotMatch(term.definition, prohibited, slug + ": previous misleading claim returned");
}

const glossaryCopy = JSON.stringify(tradingGlossary);
assert.doesNotMatch(glossaryCopy, /DCA removes these emotional obstacles|Liquidation occurs when losses exceed your margin deposit|Private exchanges for anonymous institutional block trading|Third, impermanent loss|Growing bars = accelerating momentum/);
assert.match(JSON.stringify(map.get("/daily")), /ten linked questions/);
assert.doesNotMatch(JSON.stringify(map.get("/daily")), /three checkable questions|three linked questions/);
assert.doesNotMatch(JSON.stringify(map.get("/how-to-trade")), /Copy the suggested first practice trade exactly|when during the day or week it is worth trading/);
assert.doesNotMatch(JSON.stringify(map.get("/wiki")), /same concept on a live chart in the simulator/);
assert.doesNotMatch(JSON.stringify(map.get("/leaderboard")), /habit that actually improves results/);
const fomcLesson = courseTracks.flatMap(track => track.lessons).find(lesson => lesson.slug === "the-fed-and-fomc-cycle")!;
assert.doesNotMatch(JSON.stringify(fomcLesson), /Each FOMC member.s rate forecast/);
assert.match(JSON.stringify(fomcLesson.quiz), /participant/);
const shellSource = readFileSync("index.html", "utf8");
const { ASSETS } = await loadSiteData();
const renderedHome = readFileSync("dist/index.html", "utf8");
const renderedApplication = renderedHome.match(/<script type="application\/ld\+json" data-static-head="homepage-application">([\s\S]*?)<\/script>/);
assert.ok(renderedApplication, "Prerendered homepage application structured data must exist");
const { featureList } = JSON.parse(renderedApplication[1]);
assert.ok(Array.isArray(featureList) && featureList.some(feature => typeof feature === "string" && feature.startsWith(`${ASSETS.length} simulated practice assets`)),
  "Homepage application structured data must agree with actual catalogue count");
assert.doesNotMatch(shellSource, /149 assets|149 simulated practice assets/);
assert.doesNotMatch(renderedApplication[1], /149 assets|149 simulated practice assets/);

// Recalculate explicit published teaching examples rather than assume passing
// string checks establish numerical accuracy. No order-engine logic is changed.
const close = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.00001, `${a} != ${b}`);
// Gross targets can be net losses under the simulator's stated 0.1% fee.
close(95210 * 0.999 - 95120 * 1.001, -100.33);
close(95080 * 0.999 - 95120 * 1.001, -230.20);
close((95120 * 1.001 / 0.999) * 0.999 - 95120 * 1.001, 0);
// A loss budget based only on price distance omits transaction costs.
close(200 * (100 * 1.001 - 95 * 0.999), 1039);
const feeAwareUnitLoss = 100 * 1.001 - 95 * 0.999;
assert.equal(Math.floor(1000 / feeAwareUnitLoss), 192);
close(192 * feeAwareUnitLoss, 997.44);
assert.ok(193 * feeAwareUnitLoss > 1000);
close(0.52 * 1.5 - 0.48, 0.30); close(0.30 * 500 * 5, 750);
close(0.47 * 2 - 0.53, 0.41); close(0.43 * 2.5 - 0.57, 0.505);
close(0.57 * 1.2 - 0.43, 0.254); close(0.32 * 1.2 - 0.68, -0.296);
close((5 * 50 + 5.2 * 30 + 4.8 * 20) / 100, 5.02);
close((10 * 100 + 13 * 200) / 300, 12);
close(40 * 130 * 0.999 - 40 * 125 * 1.001, 189.8);
close(100000 - 5000 * 1.001 + 4900, 99895);
close((2000 + 8000 * 0.1) / 10000, 0.28);
close(5000 * 50, 250000); close(5000 * 5, 25000); close(0.25 * 5, 1.25);
close(2500 / 13000 * 100, 19.23076923076923);
for (const [price, gross] of [[175, -200], [182, 0], [190, 300]]) {
  const payoff = (Math.max(price - 180, 0) - Math.max(price - 185, 0)) * 100 - 200;
  close(payoff, gross); close(payoff - 8, gross - 8);
}
console.log("PASS residual glossary/hub/quiz claims, catalogue schema and independent strategy/payoff/fee arithmetic");


// Strict Trade quality-risk regressions: visual copy and catalogue provenance
// are distinguished from a hypothetical Google policy violation.
const legacyBlock = ASSETS.find(asset => asset.id === "sq");
const legacyMatic = ASSETS.find(asset => asset.id === "matic");
const currentPol = ASSETS.find(asset => asset.id === "pol");
assert.ok(legacyBlock && legacyMatic && currentPol, "Historical symbols and current POL must remain in the simulator");
assert.equal(legacyBlock.symbol, "SQ", "Do not change historical portfolio identifier");
assert.equal(legacyMatic.symbol, "MATIC", "Do not mutate legacy POL migration holdings");
assert.equal(currentPol.symbol, "POL");
assert.match(assetPickerLabel(legacyBlock), /legacy SQ \(current ticker XYZ\)/);
assert.match(assetPickerLabel(legacyMatic), /legacy MATIC \(current Polygon token POL\)/);
assert.equal(assetPickerLabel(currentPol), currentPol.name);
for (const [origin, label] of [["fixed", "Fixed practice"], ["saved", "Saved quote"], ["provider", "Provider snapshot"], ["simulated", "Simulated quote"]] as const) {
  assert.equal(pickerQuoteOriginLabel(origin), label);
}
const tradePicker = readFileSync("src/components/trading/AssetSearchDropdown.tsx", "utf8");
assert.match(tradePicker, /data-quote-origin=\{quoteOrigins\[asset\.id\]/);
assert.match(tradePicker, /assetPickerLabel\(asset\)/);
for (const file of ["src/pages/Trade.tsx", "src/pages/TradeAsset.tsx"]) {
  assert.match(readFileSync(file, "utf8"), /quoteOrigins=\{quoteOrigins\}/, file + ": per-row provenance wiring required");
}
console.log("PASS legacy SQ/MATIC labels, current POL, unchanged portfolio IDs, quote labels and both Trade picker routes");
