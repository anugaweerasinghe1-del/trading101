import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { markLessonCompleted, parseCourseProgress, type CourseProgressState } from "../src/lib/courseProgress";
import { chooseLearningActivation } from "../src/lib/learningActivation";
import { QUICK_READ_TRACK, TRADE_REVIEW_LESSON, TRADE_RECALL_LESSON, TRADE_REVIEW_TRACK, quickReadKey, suggestedQuickRead, tradeReviewStage } from "../src/lib/retentionLearning";
import type { BeginnerJourneyProgress } from "../src/lib/beginnerJourney";

const NOW = Date.parse("2026-11-21T12:00:00Z");
const HOUR = 60 * 60 * 1000;
const fresh: CourseProgressState = { v: 1, tracks: {}, updatedAt: "2026-11-21T00:00:00Z" };
const journey: BeginnerJourneyProgress = { version: 1, lessonCompleted: false, tradeId: null, portfolioExplained: false, reflection: "", completedAt: null, updatedAt: "2026-11-21T00:00:00Z" };
const course = [{ slug: "published", title: "Published", level: "Beginner" as const, lessons: [{ slug: "one", title: "Intro", readingMinutes: 5 }] }];
const mastery = { href: "/daily", label: "Open Daily", reason: "General practice" };
const choose = (c: CourseProgressState, j = journey, hasTrade = false) =>
  chooseLearningActivation(course, c, j, mastery, { hasPracticeTrade: hasTrade, now: NOW });

assert.equal(suggestedQuickRead(fresh, NOW), null);
assert.equal(tradeReviewStage(fresh, NOW), "first");
assert.equal(choose(fresh).href, "/start");
assert.deepEqual([choose(fresh, journey, true).state, choose(fresh, journey, true).href], ["trade", "/learn/trade-review"],
  "Recorded practice users should learn from the existing transaction rather than be told to place their first trade");

const withRead = parseCourseProgress(JSON.stringify({
  ...fresh, tracks: { [QUICK_READ_TRACK]: { lessons: { [quickReadKey(1)]: { status: "in-progress", scrolledPct: 50 } } } },
  lastLesson: { track: QUICK_READ_TRACK, lesson: quickReadKey(1), at: fresh.updatedAt },
}));
assert.deepEqual(suggestedQuickRead(withRead, NOW), { id: 1, state: "resume" });
assert.equal(choose(withRead, journey, true).href, "/learn/1", "Unfinished learning is more important than a new prompt");
withRead.tracks[QUICK_READ_TRACK].lessons[quickReadKey(1)] = { status: "completed", score: 3, completedAt: new Date(NOW - 25 * HOUR).toISOString() };
assert.deepEqual(suggestedQuickRead(withRead, NOW), { id: 1, state: "recall" });
assert.equal(choose(withRead).state, "recall", "Review must be spaced rather than demanded on every visit");
withRead.tracks[QUICK_READ_TRACK].lessons[quickReadKey(1)].completedAt = new Date(NOW - HOUR).toISOString();
assert.equal(suggestedQuickRead(withRead, NOW), null, "No immediate prompt after a fresh completed quiz");

const withTrade = parseCourseProgress(JSON.stringify({
  ...fresh, tracks: { [TRADE_REVIEW_TRACK]: { lessons: { [TRADE_REVIEW_LESSON]: { status: "completed", score: 100, completedAt: new Date(NOW - 25 * HOUR).toISOString() } } } },
}));
assert.equal(tradeReviewStage(withTrade, NOW), "recall");
assert.deepEqual([choose(withTrade, journey, true).state, choose(withTrade, journey, true).href],
  ["recall", "/learn/trade-review?review=1"]);
withTrade.tracks[TRADE_REVIEW_TRACK].lessons[TRADE_RECALL_LESSON] = {
  status: "completed", score: 0, completedAt: new Date(NOW - 2 * HOUR).toISOString(),
};
assert.equal(tradeReviewStage(withTrade, NOW), "recent", "Recall is never represented as mastery or required daily");
assert.equal(choose(withTrade, journey, true).href, "/courses/published/one", "A reviewing trader must never restart first-trade onboarding");
withTrade.tracks[TRADE_REVIEW_TRACK].lessons[TRADE_RECALL_LESSON].completedAt = new Date(NOW - 74 * HOUR).toISOString();
assert.equal(tradeReviewStage(withTrade, NOW), "recall", "Offer a later optional retrieval review");

const begun = { ...journey, lessonCompleted: true };
assert.equal(choose(fresh, begun, true).href, "/start", "Do not interrupt a begun five-step journey");
const traded = { ...begun, tradeId: "verified-simulated-order" };
assert.deepEqual([choose(fresh, traded, true).href, choose(fresh, traded, true).heading,
  choose(fresh, traded, true).buttonLabel], ["/start", "Understand your recorded virtual trade", "Review my practice trade"],
  "Saved first-trade users must resume the educational review, not be sent to trade again");
assert.match(choose(fresh, traded, true).description, /No new order is needed/,
  "Return card must not pressure visitors to trade again");
const explained = { ...traded, portfolioExplained: true };
assert.deepEqual([choose(fresh, explained, true).href, choose(fresh, explained, true).heading],
  ["/start", "Finish your optional trade reflection"],
  "After reviewing cash and fees, returning users should see the optional reflection step");
assert.equal(choose(fresh, explained, true).state, "journey");
const inCourse = { ...fresh, tracks: { published: { lessons: { one: { status: "in-progress" as const } } } } };
assert.equal(choose(inCourse, journey, true).href, "/courses/published/one", "Existing structured courses stay higher priority");

const oldWindow = (globalThis as { window?: unknown }).window;
const oldStorage = (globalThis as { localStorage?: unknown }).localStorage;
const memory = new Map<string, string>();
(globalThis as { window?: unknown }).window = { dispatchEvent: () => {} };
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: (key: string, value: string) => { memory.set(key, value); },
};
assert.equal(markLessonCompleted(QUICK_READ_TRACK, quickReadKey(2), 3), true);
assert.equal(parseCourseProgress(memory.get("tradehq_course_progress_v1") ?? null).tracks[QUICK_READ_TRACK]?.lessons[quickReadKey(2)]?.status, "completed",
  "Quick reads share the existing versioned, account-synced private learning record");
(globalThis as { localStorage?: unknown }).localStorage = {
  getItem: (key: string) => memory.get(key) ?? null,
  setItem: () => { throw new Error("quota exceeded"); },
};
assert.equal(markLessonCompleted(QUICK_READ_TRACK, quickReadKey(3), 3), false, "Never claim persistence after a failed save");
(globalThis as { window?: unknown }).window = oldWindow;
(globalThis as { localStorage?: unknown }).localStorage = oldStorage;

const read = (file: string) => readFileSync(file, "utf8");
const detail = read("src/pages/LessonDetail.tsx");
const quiz = read("src/components/Quiz.tsx");
const reviewPage = read("src/pages/TradeLearningReview.tsx");
const trade = read("src/pages/Trade.tsx");
const assetTrade = read("src/pages/TradeAsset.tsx");
const portfolio = read("src/pages/Portfolio.tsx");
const app = read("src/App.tsx");
assert.match(detail, /saveLessonPosition\(QUICK_READ_TRACK/, "Subtopic progress must persist");
assert.match(detail, /Math\.round\(\(row\?\.scrolledPct/, "Rounded saved progress must restore the correct subtopic");
assert.match(detail, /markLessonCompleted\(QUICK_READ_TRACK/, "Quiz result must persist");
assert.match(quiz, /setResultSaved\(onResult\(score\)\)/, "Save on result, not only when leaving quiz");
assert.match(quiz, /Retry saving/, "Unsuccessful storage never gives a false saved message");
assert.match(app, /path="\/learn\/trade-review"/, "A public non-indexed review route must be registered");
// The Cloudflare custom domain serves only built static files or explicitly
// allowed function fallbacks. A React Router entry alone can still be a live 404.
const reviewDoc = ["dist/learn/trade-review/index.html", "dist/learn/trade-review.html"].find(existsSync);
assert.ok(reviewDoc, "Contextual learning review must have a direct-entry HTML build artifact");
const reviewHtml = read(reviewDoc);
assert.match(reviewHtml, /<meta[^>]+name="robots"[^>]+content="noindex, follow"/,
  "A private trade-specific review cannot be indexed");
assert.match(reviewHtml, /<link rel="canonical" href="https:\/\/www\.thetradehq\.com\/learn\/trade-review"/,
  "The direct-entry document should have its own canonical URL");
assert.doesNotMatch(read("public/sitemap.xml"), /<loc>https:\/\/www\.thetradehq\.com\/learn\/trade-review<\/loc>/,
  "Personal practice reflections must not enter the published sitemap");
assert.match(reviewPage, /getAccountPortfolio/, "Signed-in reviews must use the account's confirmed portfolio");
assert.match(reviewPage, /ownerPortfolio = user \? account\?\.portfolio : portfolio/, "Do not render another account's cached trade");
assert.match(reviewPage, /useExample \|\| accountPending \? undefined/, "Do not show any saved trade until owner resolution");
assert.match(reviewPage, /ownerPortfolio\?\.trades\.find\(\(order\) => order\.id === requestedTradeId\)/, "Explicit review links resolve only against the active owner's orders");
assert.match(reviewPage, /getPortfolio/, "Trade review must use the user's owner-safe existing cache");
assert.match(reviewPage, /markLessonCompleted/, "Reviews must store private learning, not mutate a portfolio");
assert.doesNotMatch(reviewPage, /executeTrade|record_practice_trade|sendEmail|sendNotification|localStorage\.setItem/, "Review does not place orders or force messaging");
assert.match(trade, /<RecordedOrderReview[\s\S]*?journey/);
assert.match(assetTrade, /setPostTradeLesson/, "Successful asset-specific orders must offer contextual learning");
assert.match(assetTrade, /<RecordedOrderReview/, "Asset-specific terminal uses the shared exact-order review");
assert.match(read("src/components/trading/RecordedOrderReview.tsx"), /"\/learn\/trade-review"/, "Shared review retains the learning destination");
assert.match(portfolio, /portfolio\.trades\.length > 0/, "Existing traders can find the lesson from their portfolio");
assert.match(portfolio, /tradeReview !== "recent"/, "Do not repeatedly push a completed review on portfolio visits");
assert.match(read("src/components/LearningJourneyDashboard.tsx"), /suggested\.state === "trade"/);
assert.match(read("src/components/LearningJourneyDashboard.tsx"), /quickReadsFinished/, "Learning hub must display saved quick-read completions");
const beginner = read("src/pages/BeginnerJourney.tsx");
assert.match(beginner, /getAccountPortfolio/, "Guided trade reflection must use account-confirmed portfolio");
assert.match(beginner, /useSyncExternalStore/, "Guided account portfolio should update on authoritative snapshots");
assert.match(beginner, /user \? \(account\?\.portfolio \?\? null\) : guestPortfolio/, "Signed-in learners must never see a stale guest trade or balance");
assert.match(beginner, /trade = portfolio\?\.trades/, "Saved guided trade must be resolved from the owner-safe portfolio");
assert.match(beginner, /disabled=\{!trade\}/, "Do not allow unverified reflection completion");
assert.match(read("src/pages/Learn.tsx"), /Follow the five-step first virtual trade guide/, "Learning hub must link first-time visitors to the existing guide");
assert.match(read("src/pages/Learn.tsx"), /try a free hypothetical Daily Practice exercise/, "The learning hub must keep Daily Practice discoverable");
console.log("PASS contextual learning loop: durable quick reads, existing-trade review, voluntary spaced recall, no-order guardrails");
