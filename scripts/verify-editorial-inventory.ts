import { getRouteMetadataOverride } from "../src/lib/routeMetadataOverrides";
import assert from "node:assert/strict";
import { loadSiteData } from "./loadData";
import { uniqueRoutes } from "./routes";
import { buildContentMap } from "./content";
import { ASSET_REFERENCES } from "../src/lib/assetReferences";
import { LEARN_ARTICLES } from "../src/lib/learnArticles";
import { ARTICLE_REFERENCES } from "../src/lib/articleReferences";
import { GLOSSARY_WORKSHEETS } from "../src/lib/glossaryWorksheets";
const data = await loadSiteData();
const routes = uniqueRoutes();
const content = await buildContentMap();
for (const track of data.courseTracks) for (const lesson of track.lessons) {
  const path = `/courses/${track.slug}/${lesson.slug}`;
  assert.ok(routes.some(route => route.path === path && !route.noindex), `Published lesson missing from manifest: ${path}`);
  assert.ok(content.get(path)?.sections.length, path);
  assert.equal(lesson.quiz.length, 4, `${path}: preserve complete quiz`);
  for (const quiz of lesson.quiz) assert.ok(quiz.correctAnswer >= 0 && quiz.correctAnswer < quiz.options.length);
  assert.ok(Array.isArray(lesson.sources) && lesson.sources.length >= 2,
    `${path}: lessons must provide at least two reference entries`);
  assert.ok(lesson.sources.some(source => /^https:\/\/[^\s]+$/.test(source.url)),
    `${path}: lesson must provide an external source with an HTTPS URL`);
}
for (const article of LEARN_ARTICLES) {
  assert.ok(article.sourceCheck && /^2026-\d{2}-\d{2}$/.test(article.sourceCheck.date),
    `${article.slug}: source-check date must reflect a documented actual check`);
  assert.ok(article.sourceCheck.scope.length >= 50 &&
    !/fully verified|independently certified|complete professional review/i.test(article.sourceCheck.scope),
    `${article.slug}: describe actual source-check scope without false certification`);
  assert.ok((ARTICLE_REFERENCES[article.slug] || []).some(reference => /^https:\/\//.test(reference.href)),
    `${article.slug}: published article must retain a real external HTTPS source`);
}
for (const article of LEARN_ARTICLES) {
  const page = content.get(`/learn/article/${article.slug}`);
  const editorial = page?.sections.find(section => section.h === "Publisher and editorial transparency");
  if (article.slug === "ai-bubble-vs-dot-com-bubble") {
    assert.equal(page?.author, "Troy Swetnam");
    assert.deepEqual(editorial?.p, ["Published by TradeHQ. Sources checked Dec 3, 2026."]);
    assert.equal(page?.sections.at(-1), editorial, "Keep the note by the references");
    assert.ok(!page?.sections.some(section => section.h === "Source-check scope"));
    continue;
  }
  assert.ok(editorial?.p?.some(paragraph =>
    paragraph.includes(`limited source check dated ${article.sourceCheck!.date}`) &&
    paragraph.includes("no independent professional review is claimed") &&
    !paragraph.includes("no recorded editorial review date")),
    `${article.slug}: show limited dated source check accurately in crawler-visible note`);
}
console.log("PASS all static article source checks are scoped and references retained");
for (const route of routes.filter(route => route.path.startsWith("/trade/") && !route.noindex)) {
  const id = route.path.split("/").pop()!;
  const reference = ASSET_REFERENCES[id];
  assert.ok(reference, `${id}: indexable asset requires an explicit reference and distinct exercise`);
  assert.ok(content.get(route.path)?.links.some(link => link.href === reference.href));
  assert.ok(content.get(route.path)?.sections.some(section => section.p?.includes(reference.exercise)));
}
assert.equal(new Set(Object.values(ASSET_REFERENCES).map(reference => reference.exercise)).size, Object.keys(ASSET_REFERENCES).length);
for (const country of data.COUNTRY_GUIDES) assert.ok(country.sources.length && country.sourceCheck.scope.includes("no verification"));
// DeepSeek's two named "empty sources" examples must stay visibly source-backed.
const fomo = GLOSSARY_WORKSHEETS.fomo;
assert.ok(fomo?.references.length > 0, "FOMO worksheet must have an actual citation");
assert.ok(fomo.references.every(reference => /^https:\/\//.test(reference.href)), "FOMO references must have HTTPS URLs");
const paperSources = ARTICLE_REFERENCES["what-is-paper-trading"];
assert.ok(paperSources?.length > 0, "Paper-trading article must have real source links");
assert.ok(paperSources.every(source => /^https:\/\//.test(source.href)), "Paper-trading references must have HTTPS URLs");
console.log("PASS curated FOMO and paper trading references are non-empty and HTTPS");
// Every published glossary entry must retain a substantive exercise and a
// visible, labelled external HTTPS reference. Prevent future empty-source pages.
for (const term of data.tradingGlossary) {
  const path = `/wiki/${term.slug}`;
  const worksheet = GLOSSARY_WORKSHEETS[term.slug];
  assert.ok(worksheet?.exercise?.length >= 80,
    `${path}: missing substantive authored exercise`);
  assert.ok(worksheet.references.length > 0,
    `${path}: no external reference entries`);
  for (const source of worksheet.references) {
    assert.ok(/^https:\/\/[^\s]+$/.test(source.href) && source.label?.trim(),
      `${path}: missing labelled HTTPS reference`);
    assert.ok(content.get(path)?.links.some(link => link.href === source.href),
      `${path}: source not visible in publisher content`);
  }
}
console.log("PASS all glossary exercises and visible HTTPS references");
for (const [slug, expectedDate] of [["short-squeeze", "2026-12-05"], ["rsi-divergence", "2026-11-01"]]) {
  const note = GLOSSARY_WORKSHEETS[slug]?.sourceCheck;
  assert.equal(note?.date, expectedDate, `${slug}: expected real, scoped check date`);
  assert.ok(note.scope.length > 130 && /no |not /i.test(note.scope),
    `${slug}: source-check limitations missing`);
  const published = content.get(`/wiki/${slug}`)?.sections.find(section => section.h === "Publisher and editorial transparency");
  assert.ok(published?.p?.some(p => p.includes(expectedDate) && p.includes("not independent professional review")),
    `${slug}: limited check not visible to crawlers`);
}
console.log("PASS narrow, truthful dated glossary checks");
console.log("PASS complete published course manifest/quizzes, individual asset references/worksheets and scoped country sourcing");


const countryPageSource = (await import("node:fs/promises")).readFile;
const countryPageCopy = await countryPageSource("src/pages/CountryGuide.tsx", "utf8");
assert.doesNotMatch(countryPageCopy, /no geo lock|accessible from \$\{locationName\} with no required signup/);
assert.match(countryPageCopy, /availability can depend on location, network and service conditions/);
for (const country of data.COUNTRY_GUIDES) {
  assert.doesNotMatch(JSON.stringify(country), /no geo-restriction|100% free and simulated/);
  for (const reference of country.sources) {
    assert.ok(content.get(`/learn/country/${country.slug}`)?.links.some(link => link.href === reference.href), `${country.slug}: missing public reference`);
  }
}


const reviewedOptionsTrack = data.courseTracks.find(track => track.slug === "options-trading-fundamentals");
assert.ok(reviewedOptionsTrack);
assert.match(reviewedOptionsTrack.prerequisites, /No prior trade or minimum practice time is required/);
const reviewedOptionsLessons = reviewedOptionsTrack.lessons;
assert.equal(reviewedOptionsLessons.length, 5);
assert.ok(reviewedOptionsLessons.every(lesson => lesson.quiz.length === 4));
const reviewedIntro = reviewedOptionsLessons.find(lesson => lesson.slug === "what-is-an-option");
assert.ok(reviewedIntro);
assert.match(reviewedIntro.body.join(" "), /total premium can rise or fall/);
assert.match(reviewedIntro.body.join(" "), /gross break-even/);
const reviewedIV = reviewedOptionsLessons.find(lesson => lesson.slug === "implied-volatility-and-earnings");
assert.ok(reviewedIV);
assert.match(reviewedIV.body.join(" "), /usual calculation is undefined/);
assert.equal(reviewedIV.quiz[0].correctAnswer, 1);
assert.match(reviewedIV.quiz[0].options[1], /observed range/);
const reviewedGreeks = reviewedOptionsLessons.find(lesson => lesson.slug === "the-greeks-delta-gamma-theta-vega");
assert.ok(reviewedGreeks);
assert.equal(reviewedGreeks.quiz[2].correctAnswer, 1);
assert.match(reviewedGreeks.quiz[2].explanation, /not inevitable/);


const reviewedMacroTrack = data.courseTracks.find(track => track.slug === "macro-reading-for-traders");
assert.ok(reviewedMacroTrack);
assert.equal(reviewedMacroTrack.lessons.length, 5);
assert.ok(reviewedMacroTrack.lessons.every(lesson => lesson.quiz.length === 4));
const checkedMacroCpi = reviewedMacroTrack.lessons.find(lesson => lesson.slug === "reading-cpi-and-inflation");
assert.ok(checkedMacroCpi);
assert.match(checkedMacroCpi.body.join(" "), /sampled prices and expenditure weights/);
assert.ok(checkedMacroCpi.sources.some(source => source.url === "https://www.bls.gov/schedule/news_release/cpi.htm"));
const checkedMacroFed = reviewedMacroTrack.lessons.find(lesson => lesson.slug === "the-fed-and-fomc-cycle");
assert.ok(checkedMacroFed);
assert.match(checkedMacroFed.body.join(" "), /strategy-only meeting/);
assert.match(checkedMacroFed.body.join(" "), /November 12, 2026/);
assert.ok(checkedMacroFed.sources.some(source => source.url.endsWith("monetary20261112a.htm")));
const checkedMacroCurve = reviewedMacroTrack.lessons.find(lesson => lesson.slug === "the-yield-curve-and-recession");
assert.ok(checkedMacroCurve);
assert.match(checkedMacroCurve.body.join(" "), /one month through thirty years/);
assert.match(checkedMacroCurve.body.join(" "), /twelve months ahead/);
assert.match(checkedMacroCurve.body.join(" "), /official Federal Reserve forecasts/);


const reviewedBehaviourTrack = data.courseTracks.find(track => track.slug === "trading-psychology-mastery");
assert.ok(reviewedBehaviourTrack);
assert.equal(reviewedBehaviourTrack.lessons.length, 5);
const reviewedReminder = reviewedBehaviourTrack.lessons.find(lesson => lesson.slug === "revenge-trading-and-tilt");
assert.ok(reviewedReminder);
assert.match(reviewedReminder.summary, /does not reveal someone's emotional state/);
assert.equal(reviewedReminder.quiz[0].correctAnswer, 1);
const reviewedFuturesTrack = data.courseTracks.find(track => track.slug === "futures-and-derivatives");
assert.ok(reviewedFuturesTrack);
assert.equal(reviewedFuturesTrack.lessons.length, 5);
for (const lesson of reviewedFuturesTrack.lessons) {
  assert.equal(lesson.quiz.length, 4);
  assert.equal(new Set(lesson.sources.map(s => s.url)).size, lesson.sources.length);
}
const reviewedMicro = reviewedFuturesTrack.lessons.find(lesson => lesson.slug === "micro-futures-for-beginners");
assert.ok(reviewedMicro);
assert.match(reviewedMicro.keyTakeaways.join(" "), /not a complete product catalogue/);
assert.doesNotMatch(reviewedMicro.keyTakeaways.join(" "), /let beginners scale/);


const assetGuideRoutes = routes.filter(route => route.path.startsWith("/how-to-trade/"));
assert.equal(assetGuideRoutes.length, 6);
for (const route of assetGuideRoutes) {
  const metadata = getRouteMetadataOverride(route.path);
  if (metadata) {
    assert.equal(route.title, metadata.title);
    assert.equal(route.description, metadata.description);
  } else {
    assert.match(route.title, /Virtual Practice Guide/);
    assert.match(route.description, /No real-money transactions/i);
  }
  assert.ok(content.get(route.path)?.sections.some(section => section.h === "Worked hypothetical accounting example"));
}
assert.match(routes.find(route => route.path === "/how-to-trade")!.summary, /No transaction is required/);


const strategyRoutes = routes.filter(route => route.path.startsWith("/strategy/"));
assert.equal(strategyRoutes.length, 6);
for (const route of strategyRoutes) {
  const notes = content.get(route.path);
  const example = notes?.sections.find(section => section.h === "Worked example")?.p?.join(" ") ?? "";
  assert.ok(example.length > 80);
  assert.doesNotMatch(example, /VWAP reclaim|bullish engulfing — buy|MACD crosses up at|after a pullback, stop/i);
  assert.match(notes?.sections.find(section => section.h === "Scope and source limitations")?.p?.join(" ") ?? "", /Educational simulation only/i);
}

const reviewedAssetIds = ["btc","eth","sol","bnb","xrp","aapl","msft","googl","amzn","nvda","tsla","meta","spy","qqq","eurusd","gbpusd","gold","oil"];
for (const id of reviewedAssetIds) {
  const page = content.get(`/trade/${id}`);
  assert.ok(page, `${id}: reviewed asset exists`);
  const serialized = JSON.stringify(page.sections);
  assert.doesNotMatch(serialized, /fills at the displayed practice price|Students anywhere can practice|free for students in Sri Lanka and worldwide/i, `${id}: avoid unsupported execution or availability guarantee`);
}
console.log("PASS asset education copy guards");

const finalUtilityPaths = ["/", "/trade", "/markets", "/portfolio", "/start", "/learn", "/learn-trading-guide", "/leaderboard", "/ai-mentor", "/daily", "/practice", "/newsletter", "/reviews", "/challenge"];
for (const path of finalUtilityPaths) {
  assert.ok(routes.some(route => route.path === path && !route.noindex), path + ": publisher route retained");
  assert.ok(content.get(path)?.sections.length, path + ": publisher notes retained");
}
const publicBoardCopy = JSON.stringify(content.get("/leaderboard"));
assert.match(publicBoardCopy, /up to 500/);
assert.match(publicBoardCopy, /country if supplied/);
assert.match(publicBoardCopy, /new leaderboard requests/);
assert.match(JSON.stringify(content.get("/portfolio")), /server-recorded transactions can restore/);
assert.match(JSON.stringify(content.get("/markets")), /generated practice price/);
assert.match(JSON.stringify(content.get("/daily")), /target schedule is not a publication guarantee/);
console.log("PASS application publisher disclosure scope");
