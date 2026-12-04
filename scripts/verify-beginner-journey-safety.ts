import { peekPendingPath, setPendingPath, takePendingPath } from "../src/lib/pendingRedirect.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BACKUP_FORMAT, exportPracticeBackup, parsePracticeBackup, parsePracticePortfolio, readRecoveryPortfolio, writeRecoveryPortfolio } from "../src/lib/portfolioRecovery.ts";
import { JOURNEY_KEY, journeyStage, readJourney, saveJourney, markJourneyTrade } from "../src/lib/beginnerJourney.ts";
import { chooseMasteryNextAction } from "../src/lib/masteryNextAction.ts";
import { awardBadge, getTrackProgress, markLessonCompleted } from "../src/lib/courseProgress.ts";
import { STATIC_COPY } from "./staticCopy";

const memory = new Map<string,string>();
Object.defineProperty(globalThis, "localStorage", { configurable:true, value:{
  getItem:(k:string)=>memory.get(k) ?? null,
  setItem:(k:string,v:string)=>{memory.set(k,v);},
  removeItem:(k:string)=>{memory.delete(k);}
}});
Object.defineProperty(globalThis, "window", { configurable:true, value:{ dispatchEvent:() => true } });
const portfolio = {
 cash: 99749.75, totalValue: 99999.75,
 positions:[{asset:{id:"aapl",symbol:"AAPL",name:"Apple",type:"stock",price:250,change:0,changePercent:0},quantity:1,avgPrice:250,currentValue:250,profitLoss:0,profitLossPercent:0}],
 trades:[{id:"test-trade-1",assetId:"aapl",symbol:"AAPL",type:"buy",quantity:1,price:250,total:250.25,timestamp:new Date("2026-10-31T08:00:00Z"),journal:{notes:"private",emotions:[],reasoning:"learn"}}],
} as const;
const backup = exportPracticeBackup(portfolio as any);
assert.equal(JSON.parse(backup).format, BACKUP_FORMAT);
const restored = parsePracticeBackup(backup);
assert.equal(restored.trades[0].timestamp instanceof Date,true);
assert.equal(restored.trades[0].journal?.notes,"private");
assert.deepEqual(restored.cash,portfolio.cash);
assert.equal(writeRecoveryPortfolio(restored),true);
assert.equal(readRecoveryPortfolio()?.trades.length,1);
assert.equal(parsePracticePortfolio({cash:"invalid",totalValue:1,positions:[],trades:[]}),null);
assert.throws(()=>parsePracticeBackup('{"format":"foreign","version":1}'),/not a TradeHQ/);
assert.throws(()=>parsePracticeBackup('{"format":'),/valid JSON/);

assert.equal(chooseMasteryNextAction(false,true).href,"/daily","New daily scenario comes first after course completion");
assert.equal(chooseMasteryNextAction(true,false).href,"/trade","Scenario completed but no simulated trade suggests safe virtual practice");
assert.equal(chooseMasteryNextAction(true,true).href,"/portfolio","After practice and a trade, reflect instead of repeating lessons");
const empty = readJourney();
assert.equal(journeyStage(empty),0);
markJourneyTrade(restored.trades[0]);
assert.equal(readJourney().tradeId,null,"No order marks the journey before lesson completion");
saveJourney({ lessonCompleted:true });
assert.equal(journeyStage(readJourney()),1);
markJourneyTrade(restored.trades[0]);
assert.equal(journeyStage(readJourney()),2);
saveJourney({ portfolioExplained:true });
assert.equal(journeyStage(readJourney()),3);
saveJourney({ reflection:"I learned that virtual order fees affect my cash and that price isn't guaranteed." });
assert.equal(journeyStage(readJourney()),3,"A saved reflection draft stays editable until explicit completion");
assert.ok(localStorage.getItem(JOURNEY_KEY));
const before = readJourney();
saveJourney({ completedAt:new Date().toISOString() });
assert.equal(journeyStage(readJourney()),4);
assert.equal(readJourney().tradeId,before.tradeId);
assert.equal(readJourney().reflection,before.reflection);

const read=(path:string)=>readFileSync(path,"utf8");
const app=read("src/App.tsx"), trade=read("src/pages/Trade.tsx");
const start=read("src/pages/BeginnerJourney.tsx"), nav=read("src/components/Navigation.tsx");
const portfolioCode=read("src/lib/portfolio.ts");
const panel=read("src/components/portfolio/PortfolioRecoveryPanel.tsx");
const publicTrader=read("src/pages/PublicTrader.tsx");
const board=read("src/pages/Leaderboard.tsx");
const migration=read("supabase/migrations/20261031185000_public_practice_trade_history_opt_in.sql");
const privacy=read("src/lib/privacyCopy.ts");

assert.match(app,/path="\/start"/);
assert.match(nav,/to: "\/start", label: "Start Here"/);
assert.match(start,/saveJourney/);
assert.match(start,/useCourseCatalog\(\)/);
assert.match(start,/buildLearningOverview\(tracks, courseProgress, progress\)/);
assert.match(start,/COURSE_PROGRESS_EVENT/);
assert.match(start,/to="\/daily"/);
assert.match(start,/hasPlayedToday\(\)/, "Both quick and full Daily Practice count before the guided lesson");
assert.match(start,/Your next step/, "Completed first-trade pathway has one primary action");
assert.match(start,/Other activities \(optional\)/, "Secondary activities are progressively disclosed");
assert.doesNotMatch(start,/Next lesson: risk/, "No competing hard-coded risk lesson after completing the guided trade");
const dailyPage=read("src/pages/Daily.tsx");
assert.match(dailyPage,/guidedStage < 4/, "Daily completion guides learners by their saved journey stage");
assert.match(dailyPage,/guidedStage === 1 \? "\/trade\?journey=1" : "\/start"/, "Only first-order stage may target the guided virtual terminal");
assert.match(dailyPage,/Continue guided learning/, "The Daily next-step CTA is obvious");
assert.doesNotMatch(dailyPage,/Practice This Trade Now/, "Daily no longer offers conflicting trade-first CTA");
const lessonPage=read("src/pages/CourseLesson.tsx");
assert.match(lessonPage,/Continue to next lesson/, "Completed quizzes expose a prominent onward lesson action");
const badgeTrack="t09-fixture", badgeLessons=["first","second"];
assert.equal(markLessonCompleted(badgeTrack,badgeLessons[0],2),true);
assert.equal(awardBadge(badgeTrack,badgeLessons),"not-eligible","An incomplete course must not award a badge");
assert.equal(markLessonCompleted(badgeTrack,badgeLessons[1],3),true);
assert.equal(awardBadge(badgeTrack,badgeLessons),"earned");
const originalBadge=getTrackProgress(badgeTrack).badgeEarnedAt;
assert.ok(originalBadge,"The new award is persisted");
assert.equal(markLessonCompleted(badgeTrack,badgeLessons[1],3),true);
const beforeRepeatAward=[...memory];
assert.equal(awardBadge(badgeTrack,badgeLessons),"already-earned","Repeating a completed quiz must not reissue the course badge");
assert.equal(getTrackProgress(badgeTrack).badgeEarnedAt,originalBadge);
assert.deepEqual([...memory],beforeRepeatAward,"An already-issued badge should not write to storage");
assert.match(lessonPage,/if \(result === "earned"\) \{\s*toast\.success\(`🏆 Badge earned:/u,"Only a newly saved badge triggers a celebration");
const appPage=read("src/App.tsx");
assert.doesNotMatch(appPage,/<PushNotificationPrompt\s*\/>/, "No unsolicited permission popup for currently unavailable scheduled alerts");

assert.match(start,/to="\/trade\?journey=1"/);
assert.match(start,/investor\.gov/);
assert.doesNotMatch(start,/executeTrade\(/,"Journey must never execute an order directly");
assert.match(trade,/if \(guidedPractice && journeyTrade\)/);
assert.match(trade,/markJourneyTrade/);
assert.match(portfolioCode,/readRecoveryPortfolio\(/);
assert.match(portfolioCode,/UNREADABLE_KEY/);
assert.match(portfolioCode,/writeRecoveryPortfolio\(portfolio\)/);
assert.match(panel,/window\.confirm/);
assert.match(panel,/authLoading/);
assert.match(panel,/signedIn/);
assert.match(board,/Community Practice Board/);
assert.match(board,/Learning members · not yet ranked/);
assert.match(board,/Sim\. return/);
assert.match(publicTrader,/get_public_practice_trades/);
assert.match(publicTrader,/p\.show_public_trades/);
assert.match(publicTrader,/not a prediction/);
assert.match(migration,/show_public_trades boolean NOT NULL DEFAULT false/);
assert.match(migration,/pf\.is_public IS TRUE/);
assert.match(migration,/pf\.show_public_trades IS TRUE/);
assert.match(migration,/t\.cycle_id = pp\.cycle_id/);
assert.match(migration,/LIMIT GREATEST\(1, LEAST\(COALESCE\(p_limit, 20\), 20\)\)/);
assert.doesNotMatch(migration,/t\\.journal|t\\.notes/i,"Private notes must not be projected into public trade RPC");
assert.match(privacy,/off by default/i);
const startNotes = STATIC_COPY["/start"].sections.flatMap(section => section.p ?? []).join(" ");
assert.match(startNotes, /Begin with the required quote-and-fee lesson/);
assert.match(startNotes, /New reflection text stays in the browser even when signed in/);
assert.doesNotMatch(startNotes, /signed-in journey reflections may sync/);
console.log("PASS portable guest recovery, resilient journey progress, voluntary orders, daily habit and private-by-default public history");


assert.match(start, /A quote is the price shown before an order/);
assert.match(start, /Current holding value/);
assert.match(start, /15 more|15 - reflection.trim\(\).length/);
assert.match(start, /stepRef.current\?\.focus/);
assert.ok(start.indexOf('to="/trade?journey=1"') < start.indexOf('aria-label="Optional fictional warm-up'));
assert.match(trade, /result.portfolio.trades.find\(trade => trade.id === result.tradeId\)/);
assert.match(trade, /guided-mobile-order-panel/);
assert.match(trade, /confirmation=\{orderConfirmation\} keepOpenOnConfirmation/);
assert.match(read("src/components/Navigation.tsx"), /rememberJourneyReturn/);
assert.match(read("src/pages/Auth.tsx"), /Continue the guide as a guest/);
console.log("PASS beginner definitions, required-action order, reflection guidance, exact confirmed order and return path");

const pendingMemory = new Map<string, string>();
Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
  getItem: (key: string) => pendingMemory.get(key) ?? null,
  setItem: (key: string, value: string) => pendingMemory.set(key, value),
  removeItem: (key: string) => pendingMemory.delete(key),
} });
for (const path of ["/start", "/start#first-practice-lesson", "/trade?journey=1"]) {
  setPendingPath(path);
  assert.equal(peekPendingPath(), path);
  assert.equal(peekPendingPath(), path, "Reading the auth return hint must not consume it");
  assert.equal(takePendingPath(), path);
  assert.equal(peekPendingPath(), null);
}
for (const invalid of ["//outside.example", "https://outside.example", "/auth", "/reset-password"]) {
  setPendingPath(invalid);
  assert.equal(peekPendingPath(), null);
}
console.log("PASS safe optional sign-in return paths without progress mutation");

assert.match(start, /role="region" aria-label=\{`Step/, "The focused step must have a named accessible region");
