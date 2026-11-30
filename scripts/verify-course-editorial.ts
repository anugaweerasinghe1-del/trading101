import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { applyCourseEditorialCorrections } from "../src/lib/courseEditorialCorrections";
import { renderApprovedCourse, escapeCourseHtml } from "../src/lib/courseHtml";
import { COURSE_SOCIAL_IMAGE, courseMetaDescription, coursePageTitle } from "../src/lib/courseOverviewPresentation";
import { validateCourseDocument, type CourseDocument } from "../supabase/functions/_shared/courseDocument";
const rows = JSON.parse(readFileSync("scripts/fixtures/published-course-editorial.json", "utf8")) as {slug: string; document: CourseDocument}[];
// The historical two-course fixtures predate the current Bitcoin publication.
// Exercise the already-public snapshot so a shifted heading cannot make an
// exact-text correction silently disappear while the legacy fixtures pass.
const currentRows = JSON.parse(readFileSync("docs/audits/adsense-2026-11-22-exhaustive/approved-public-course-source-2026-11-22.json", "utf8")).docs as {slug: string; document: CourseDocument}[];
for (const row of currentRows) {
  const original = JSON.stringify(row.document);
  const corrected = applyCourseEditorialCorrections(row.document);
  assert.equal(JSON.stringify(row.document), original, "Published source must remain unchanged");
  assert.deepEqual(applyCourseEditorialCorrections(corrected), corrected);
  if (row.slug === "bitcoin-simulator-practice-trading") {
    assert.doesNotMatch(corrected.lessons[0].body[1], /ensures you treat/);
    assert.doesNotMatch(corrected.lessons[0].body[10], /creates a reliable historical record|transforms casual experimentation/);
    const lesson = corrected.lessons[1];
    assert.equal(lesson.body[6], "## Executing Market Sell Orders", "Preserve the heading beside the corrected sale paragraph");
    assert.match(lesson.body[7], /Guest and signed-in pricing paths differ/);
    assert.match(lesson.body[10], /server-selected eligible quote/);
    assert.doesNotMatch(lesson.body.join(" "), /uses its displayed practice input|market orders use a displayed practice input/);
    assert.deepEqual(lesson.quiz, row.document.lessons[1].quiz, "Pricing disclosure must not change quiz answers");
    const html = renderApprovedCourse('<html><head></head><body><div id="root"></div></body></html>', row.document, lesson.slug)!;
    const bootstrap = JSON.parse(html.match(/id="approved-course-bootstrap" type="application\/json">([\s\S]*?)<\/script>/)![1]);
    assert.deepEqual(bootstrap, corrected, "Native HTML and hydrated course must receive identical corrections");
    assert.match(html, /server-selected eligible quote/);
    const later = structuredClone(row.document);
    later.lessons[1].body[7] = "A later owner-authored sale description.";
    assert.equal(applyCourseEditorialCorrections(later).lessons[1].body[7], later.lessons[1].body[7]);
  }
  if (row.slug === "cryptocurrency-price-feeds-and-valuation") {
    const cashQuiz = corrected.lessons[2].quiz[2];
    assert.match(cashQuiz.explanation, /TradeHQ’s cash-funded simulator/);
    assert.doesNotMatch(cashQuiz.explanation, /^Spot-only systems require/);
    assert.equal(cashQuiz.question, row.document.lessons[2].quiz[2].question);
    assert.deepEqual(cashQuiz.options, row.document.lessons[2].quiz[2].options);
    assert.equal(cashQuiz.correctAnswer, 2);
    const laterExplanation = structuredClone(row.document);
    laterExplanation.lessons[2].quiz[2].explanation = "A later owner-authored cash-rule explanation.";
    assert.equal(applyCourseEditorialCorrections(laterExplanation).lessons[2].quiz[2].explanation, laterExplanation.lessons[2].quiz[2].explanation);
    assert.doesNotMatch(corrected.lessons[1].body[11], /prevents you from making hasty/);
    assert.match(corrected.lessons[1].body[11], /one thousand one hundred fifty dollars/);
    assert.match(corrected.lessons[1].body[11], /one thousand two hundred dollars/);
  }
  if (row.slug === "diversification-and-position-sizing") {
    const prompt = corrected.lessons[2].body[10];
    assert.match(prompt, /hypothetical equity sale notional/);
    assert.match(prompt, /unchanged prices.*0\.1% sale fee.*ignoring unit rounding/);
    assert.doesNotMatch(prompt, /exact market order you must place/);
    const laterPrompt = structuredClone(row.document);
    laterPrompt.lessons[2].body[10] = "A later owner-authored worksheet prompt.";
    assert.equal(applyCourseEditorialCorrections(laterPrompt).lessons[2].body[10], laterPrompt.lessons[2].body[10]);
    assert.match(corrected.lessons[0].body[8], /server-selected eligible quotes/);
    assert.match(corrected.lessons[0].quiz[3].explanation, /Guest and signed-in/);
    assert.deepEqual(corrected.lessons[0].quiz[3].options, row.document.lessons[0].quiz[3].options);
  }
}
const socialShell = '<html><head><title>Old homepage</title><meta name="description" content="Old homepage"><meta property="og:type" content="website"><meta property="og:image" content="old-home-image"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="Old homepage"><meta name="twitter:description" content="Old homepage"><meta name="twitter:image" content="old-home-image"></head><body><div id="root"></div></body></html>';
let socialPages = 0;
for (const row of currentRows) {
  const candidate = applyCourseEditorialCorrections(row.document);
  for (const lesson of [undefined, ...candidate.lessons]) {
    const html = renderApprovedCourse(socialShell, row.document, lesson?.slug)!;
    const title = (lesson?.title ?? candidate.title) + " | TradeHQ";
    const description = lesson?.summary ?? candidate.description;
    const url = "https://www.thetradehq.com/courses/" + candidate.slug + (lesson ? "/" + lesson.slug : "");
    const metadata = [
      ["name", "description", description],
      ["name", "robots", "index, follow"],
      ["property", "og:title", title],
      ["property", "og:description", description],
      ["property", "og:url", url],
      ["property", "og:type", lesson ? "article" : "website"],
      ["property", "og:image", COURSE_SOCIAL_IMAGE],
      ["name", "twitter:card", "summary_large_image"],
      ["name", "twitter:title", title],
      ["name", "twitter:description", description],
      ["name", "twitter:image", COURSE_SOCIAL_IMAGE],
    ];
    for (const [attribute, key, value] of metadata) {
      assert.ok(html.includes(attribute + '="' + key + '" content="' + escapeCourseHtml(value) + '"'), candidate.slug + ": complete scoped " + key);
      assert.equal((html.match(new RegExp(attribute + '="' + key + '"', "g")) ?? []).length, 1, candidate.slug + ": one " + key);
    }
    assert.ok(html.includes('rel="canonical" href="' + url + '"'));
    assert.doesNotMatch(html, /Old homepage|old-home-image/);
    const bootstrap = JSON.parse(html.match(/id="approved-course-bootstrap" type="application\/json">([\s\S]*?)<\/script>/)![1]);
    assert.deepEqual(bootstrap, candidate, "Social metadata cannot modify approved course content");
    socialPages++;
  }
  const quoted = structuredClone(row.document);
  quoted.description += ' A "quoted" example & a complete final word.';
  const quotedHtml = renderApprovedCourse(socialShell, quoted)!;
  assert.ok(quotedHtml.includes('name="description" content="' + escapeCourseHtml(quoted.description) + '"'), "Long approved metadata stays complete and escaped");
}
assert.equal(socialPages, 12);
console.log("PASS twelve approved course heads: full descriptions, scoped Open Graph/Twitter fields, escaped text, unique tags and intact publication bootstrap");

for (const row of rows) {
  const original = JSON.stringify(row.document);
  const candidate = applyCourseEditorialCorrections(row.document);
  assert.equal(JSON.stringify(row.document), original, "Must not mutate publication data");
  assert.deepEqual(validateCourseDocument(candidate, true), [], row.slug + ": preserve document validity");
  assert.deepEqual(applyCourseEditorialCorrections(candidate), candidate, "Correction must be idempotent");
  if (candidate.slug === 'diversification-and-position-sizing') {
    assert.doesNotMatch(candidate.lessons[0].body[4], /prices fluctuate continuously/);
    assert.match(candidate.lessons[0].body[4], /fixed simulator prices/);
    assert.match(candidate.lessons[0].quiz[3].explanation, /fixed simulator values/);
    assert.doesNotMatch(candidate.lessons[1].body[4], /will quickly distort/);
  }
  for (const lesson of candidate.lessons) {
    const html = renderApprovedCourse('<html><head></head><body><div id="root"></div></body></html>', row.document, lesson.slug)!;
    const bootstrap = JSON.parse(html.match(/id="approved-course-bootstrap" type="application\/json">([\s\S]*?)<\/script>/)![1]);
    assert.deepEqual(bootstrap, candidate, "SSR and interactive bootstrap must share corrected copy");
    assert.equal((html.match(/rel="canonical"/g) || []).length, 1);
    assert.match(html, /rel="canonical"[^>]*data-static-head/, "Initial native canonical must be retired when Helmet paints");
    assert.ok(!/establish your target weight perfectly|achieving your target allocation perfectly|distribution perfectly/.test(html), lesson.slug);
    for (const question of lesson.quiz) assert.ok(!question.options[question.correctAnswer].includes("undervalued"), lesson.slug + ": underweight is not undervalued");
  }
  // Approved publication must inherit the same disabled serving boundary as
  // static pages, including when the dynamic renderer uses the shared SPA shell.
  if (existsSync("dist/app-shell.html")) {
    for (const lessonSlug of [undefined, ...candidate.lessons.map(lesson => lesson.slug)]) {
      const publishedHtml = renderApprovedCourse(readFileSync("dist/app-shell.html", "utf8"), candidate, lessonSlug)!;
      assert.doesNotMatch(publishedHtml, /<script\b[^>]*src=["'][^"']*(?:googlesyndication|doubleclick)/i,
        candidate.slug + ": publication must not enable ad serving");
    }
  }
  const newer = structuredClone(row.document);
  newer.tagline = "A later owner edit to the course tagline";
  assert.equal(applyCourseEditorialCorrections(newer).tagline, newer.tagline, "Preserve later owner edits");
}
const equities = 70000 - 10000;
const cash = 30000 + 10000 * (1 - 0.001);
assert.equal(cash, 39990);
assert.ok(Math.abs(equities / (equities + cash) * 100 - 60.006) < 0.0001);
const combinedCash = 20000 + 10000 * (1 - 0.001) - 10000 * (1 + 0.001);
assert.equal(combinedCash, 19980);
console.log("PASS both published course fixtures, six lesson render/bootstrap pairs, idempotence, later-edit preservation, fee-aware examples and corrected quiz wording; no database writes");

// Independent accounting checks for the newly completed exact-weight examples.
const fee = 0.001;
const sellToTarget = (equity: number, total: number, target: number) => (equity - target * total) / (1 - target * fee);
for (const [equity, cashBefore, target] of [[70000, 30000, 0.6], [60000, 40000, 0.5]]) {
  const sale = sellToTarget(equity, equity + cashBefore, target);
  const held = equity - sale, afterCash = cashBefore + sale * (1 - fee);
  assert.ok(Math.abs(held / (held + afterCash) - target) < 1e-12, "Fee-aware sale must restore the selected worksheet fraction");
}
const exactBuy = 25000 / 1.00025;
assert.ok(Math.abs(exactBuy / (100000 - exactBuy * fee) - 0.25) < 1e-12);
const sold = 10008, bought = 9992;
const finalEquity = 50000 - sold, finalBonds = 30000 + bought;
const finalCash = 20000 + sold * (1 - fee) - bought * (1 + fee);
assert.ok(Math.abs(finalCash - 19996) < 1e-8);
assert.equal(finalEquity / 99980, 0.4); assert.equal(finalBonds / 99980, 0.4);
for (const row of rows) {
  const candidate = applyCourseEditorialCorrections(row.document);
  const trackHtml = renderApprovedCourse('<html><head></head><body><div id="root"></div></body></html>', row.document)!;
  assert.ok(trackHtml.includes("<title>" + escapeCourseHtml(coursePageTitle(candidate)) + "</title>"),
    candidate.slug + ": initial and hydrated titles must agree");
  assert.ok(trackHtml.includes('name="description" content="' + escapeCourseHtml(courseMetaDescription(candidate)) + '"'),
    candidate.slug + ": original published description must survive hydration");
  assert.ok(!courseMetaDescription(candidate).includes("Futures contracts are worksheet-only."),
    candidate.slug + ": do not add derivative boilerplate to unrelated approved courses");
  assert.match(trackHtml, /Who this course is not for/);
  assert.doesNotMatch(trackHtml, /<h2>Scope<\/h2>/);
  if (row.slug === "diversification-and-position-sizing") {
    assert.match(candidate.lessons[0].body.join(" "), /25,000\/1.00025/);
    assert.match(candidate.lessons[2].body.join(" "), /10,000\/0.9994/);
  } else {
    assert.match(candidate.lessons[2].body.join(" "), /10,000\/0.9995/);
    assert.doesNotMatch(candidate.lessons[0].body[4], /In the hypothetical two-venue worksheet/);
  }
  const later = structuredClone(row.document);
  later.lessons[0].body[2] = "Later owner-authored replacement in an inspected paragraph.";
  assert.equal(applyCourseEditorialCorrections(later).lessons[0].body[2], later.lessons[0].body[2]);
}
console.log("PASS exact fee-aware targets, explicit course exclusion heading and preservation of later paragraph edits");

// Independent audit: both legacy source fixtures must retain accurate completion
// labels and purely hypothetical mathematical meaning after display correction.
for (const row of rows) {
  const doc = applyCourseEditorialCorrections(row.document);
  assert.match(doc.badge.name, /Course Completion$/);
  assert.match(doc.badge.description, /Records completion/);
  if (doc.slug === "cryptocurrency-price-feeds-and-valuation") {
    assert.match(doc.lessons[1].body[4], /all marked holdings and remaining cash/);
    assert.match(doc.lessons[1].body[5], /does not necessarily determine the recorded practice execution price/);
  }
  if (doc.slug === "diversification-and-position-sizing") {
    assert.match(doc.lessons[0].body[5], /two marked holdings and a virtual cash balance/);
    assert.match(doc.lessons[2].quiz[0].explanation, /does not by itself require a transaction/);
    assert.match(doc.lessons[2].quiz[3].explanation, /exercise assumption/);
  }
}
assert.doesNotMatch(readFileSync("src/pages/Courses.tsx", "utf8"), /free forever/i);
console.log("PASS independent course accuracy and completion-only badge regressions");
