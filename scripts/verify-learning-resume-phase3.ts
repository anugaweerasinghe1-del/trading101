import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { COURSE_PROGRESS_KEY, parseCourseProgress, loadProgress, markLessonStarted, saveLessonDraft, saveLessonPosition, markLessonCompleted, readLessonDraft } from "../src/lib/courseProgress.ts";
const values = new Map<string,string>();
let events=0;
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v);},removeItem:(k:string)=>values.delete(k)}});
Object.defineProperty(globalThis,"window",{configurable:true,value:{dispatchEvent:()=>{events++;}}});
Object.defineProperty(globalThis,"Event",{configurable:true,value:class{constructor(public name:string){}}});
const prior={v:1,tracks:{intro:{lessons:{older:{status:"completed",score:3,completedAt:"2026-10-30T10:00:00Z"}}}},updatedAt:"2026-10-30T10:00:00Z"};
values.set(COURSE_PROGRESS_KEY,JSON.stringify(prior));
markLessonStarted("intro","unfinished");
saveLessonDraft("intro","unfinished",{0:1,1:2});
saveLessonPosition("intro","unfinished",48.5);
let saved=loadProgress();
assert.equal(saved.tracks.intro.lessons.older.status,"completed","old lessons must survive new writes");
assert.equal(saved.tracks.intro.lessons.unfinished.scrolledPct,49);
assert.equal(saved.tracks.intro.lessons.unfinished.quizAnswers?.["1"],2);
assert.equal(readLessonDraft("intro","unfinished").answers["0"],1);
assert.equal(saved.lastLesson?.lesson,"unfinished");
assert.ok(events>=2,"cross-component progress events must be emitted");
saveLessonPosition("intro","unfinished",Infinity);
assert.equal(readLessonDraft("intro","unfinished").scrolledPct,49);
markLessonCompleted("intro","unfinished",2);
saved=loadProgress();
assert.equal(saved.tracks.intro.lessons.unfinished.status,"completed");
assert.equal(saved.tracks.intro.lessons.unfinished.quizAnswers,undefined);
saveLessonDraft("intro","unfinished",{0:9});
saveLessonPosition("intro","unfinished",12);
assert.equal(loadProgress().tracks.intro.lessons.unfinished.status,"completed","reading must never reopen completed lessons");
assert.equal(readLessonDraft("intro","unfinished").scrolledPct,100);
const polluted=parseCourseProgress(JSON.stringify({v:1,tracks:{intro:{lessons:{draft:{status:"in-progress",quizAnswers:{"0":2,"3":999,"oops":4},scrolledPct:12}}}},updatedAt:"bad"}));
assert.deepEqual({...polluted.tracks.intro.lessons.draft.quizAnswers},{"0":2});
assert.equal(polluted.tracks.intro.lessons.draft.scrolledPct,12);
const lesson=readFileSync("src/pages/CourseLesson.tsx","utf8");
assert.match(lesson,/saveLessonDraft\(track.slug, lesson.slug, updated\)/);
assert.match(lesson,/saveLessonPosition\(track.slug, lesson.slug/);
assert.match(lesson,/Resume reading near/);
console.log("PASS legacy migration, partial quizzes, reading position, completion safety and resumable browser learning");

// A published lesson can lose a question or option while a browser retains a draft.
// Rendering must not count invisible answers or leave a fully answered quiz blocked.
const { currentQuizAnswers, isQuizAnswered } = await import("../src/lib/courseQuizDraft.ts");
const quiz = [
  { question: "First", options: ["A", "B"], correctAnswer: 0, explanation: "First explanation" },
  { question: "Second", options: ["A", "B", "C"], correctAnswer: 1, explanation: "Second explanation" },
];
const staleDraft = { 0: 1, 1: 2, 2: 0 };
assert.deepEqual(currentQuizAnswers(quiz, staleDraft), { 0: 1, 1: 2 });
assert.deepEqual(staleDraft, { 0: 1, 1: 2, 2: 0 }, "restoring a draft must not mutate stored history");
assert.ok(isQuizAnswered(quiz, currentQuizAnswers(quiz, staleDraft)));
for (const invalid of [-1, 2, 1.5, NaN, Infinity]) {
  const filtered = currentQuizAnswers(quiz, { 0: invalid, 1: 1 });
  assert.deepEqual(filtered, { 1: 1 });
  assert.equal(isQuizAnswered(quiz, filtered), false);
  assert.equal(isQuizAnswered(quiz, { 0: invalid, 1: 1 }), false);
}
assert.equal(isQuizAnswered(quiz, { 0: 0, 2: 1 }), false);
assert.equal(isQuizAnswered([], {}), false);
assert.match(lesson, /currentQuizAnswers\(lesson.quiz, readLessonDraft/);
assert.match(lesson, /if \(!isQuizAnswered\(lesson.quiz, answers\) \|\| progressSaved\) return/);
assert.match(lesson, /disabled=\{!isQuizAnswered\(lesson.quiz, answers\)\}/);
console.log("PASS current quiz draft recovery: removed questions, removed options, complete visible answers and preserved history");

const catalog = readFileSync("src/pages/Courses.tsx", "utf8");
assert.match(catalog, /catalogError && <div role="status"/);
assert.match(catalog, /onClick=\{\(\) => void handleCatalogRetry\(\)\}/);
assert.match(catalog, /Retry loading courses/);
console.log("PASS partial course catalog explicitly reports failure and offers a retry");

const { LEARNING_PATH_KEY, readLearningPathProgress, saveLearningPathProgress } = await import("../src/lib/learningPathProgress.ts");
const originalStorage = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
let failGuideRead = false, failGuideWrite = false, guideWrites = 0;
const earlierGuide = JSON.stringify([{ id: "basics", completed: true, locked: false }, { id: "markets", completed: false, locked: false }]);
values.set(LEARNING_PATH_KEY, earlierGuide);
Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
  getItem: (key: string) => { if (key === LEARNING_PATH_KEY && failGuideRead) throw Error("isolated read failure"); return values.get(key) ?? null; },
  setItem: (key: string, value: string) => { if (key === LEARNING_PATH_KEY) { guideWrites++; if (failGuideWrite) throw Error("isolated write failure"); } values.set(key, value); },
}});
try {
  assert.deepEqual(readLearningPathProgress(), { available: true, progress: JSON.parse(earlierGuide) });
  assert.equal(guideWrites, 0, "reading must not rewrite existing module progress");
  failGuideRead = true;
  assert.deepEqual(readLearningPathProgress(), { available: false });
  assert.equal(values.get(LEARNING_PATH_KEY), earlierGuide);
  failGuideRead = false;
  const updated = [{ id: "basics", completed: true, locked: false }, { id: "markets", completed: true, locked: false }];
  failGuideWrite = true;
  assert.equal(saveLearningPathProgress(updated), false);
  assert.equal(values.get(LEARNING_PATH_KEY), earlierGuide, "a failed save must preserve the prior record");
  failGuideWrite = false;
  assert.equal(saveLearningPathProgress(updated), true);
  assert.deepEqual(readLearningPathProgress(), { available: true, progress: updated });
  values.set(LEARNING_PATH_KEY, "{unfinished");
  assert.deepEqual(readLearningPathProgress(), { available: false });
  assert.equal(values.get(LEARNING_PATH_KEY), "{unfinished", "unreadable content must not be cleared");
  values.delete(LEARNING_PATH_KEY);
  assert.deepEqual(readLearningPathProgress(), { available: true, progress: null });
} finally { if (originalStorage) Object.defineProperty(globalThis, "localStorage", originalStorage); }
const quickRead = readFileSync("src/pages/LessonDetail.tsx", "utf8");
assert.match(quickRead, /ref=\{topicHeading\} tabIndex=\{-1\}/);
assert.match(quickRead, /topicHeading.current\?\.scrollIntoView\(\{ block: "start" \}\)/);
const guide = readFileSync("src/components/LearningProgressTracker.tsx", "utf8");
assert.match(guide, /Retry loading progress/);
assert.match(guide, /Retry saving progress/);
assert.doesNotMatch(guide, /localStorage\.setItem/);
console.log("PASS linked-guide read/write failure recovery, preserved old records, explicit saves and keyboard topic handoffs");

assert.match(lesson, /const quizForDraft = useRef\(lesson.quiz\)/);
assert.match(lesson, /currentQuizAnswers\(quizForDraft.current, readLessonDraft/);
assert.doesNotMatch(lesson, /\[track.slug, lesson.slug, lesson.quiz\]/, "a bootstrap/query reference refresh must not reset submitted feedback");
assert.match(quickRead, /pt-24 pb-28 md:pb-12/);
console.log("PASS active published quiz feedback survives document identity refresh; mobile quiz clears navigation");

assert.match(guide, /const target = storageStatus === "write-failed" \? storageFeedbackRef.current/);
assert.match(guide, /nextModuleButton.current \?\? storageFeedbackRef.current/);
console.log("PASS explicit guide completion keeps focus on the next control or visible save failure");
