import assert from 'node:assert/strict';
import {getTodayChallenge,getChallengeCount} from '../src/lib/dailyChallenge';
import {starterPracticeBank} from '../src/lib/dailyPracticeBank';
import {getRouteMetadataOverride} from '../src/lib/routeMetadataOverrides';

// Claims about the existing inventory and local-calendar rotation, with fixed observations.
assert.equal(getChallengeCount(),30);
assert.equal(getTodayChallenge(new Date(2026,11,1,0,1)).id,29);
assert.equal(getTodayChallenge(new Date(2026,11,1,23,59)).id,29);
assert.equal(getTodayChallenge(new Date(2026,11,2,0,1)).id,30);
assert.equal(starterPracticeBank.exercises.length,50);
assert.ok(starterPracticeBank.exercises.every(exercise=>exercise.questions.length===10));
assert.match(getRouteMetadataOverride('/daily')!.description,/10-question case study from 50 reviewed cases/);
console.log('PASS Batch 2 Daily claims: 30 quick scenarios, local-day stability/rotation, 50 cases × 10 questions; no bank/key/streak edits.');
