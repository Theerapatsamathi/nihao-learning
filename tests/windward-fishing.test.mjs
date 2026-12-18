import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeWindward} from '../src/features/month1/windward-engine.js';
import {getWindwardNodes,WINDWARD_WORDS} from '../src/features/month1/windward-content.js';
import {getWordFishing,castWordLine,fishingPhase,reelWordLine,fishingQuestion,answerWordFishing,wordHuntProgress,WORD_FISHING_SPOTS} from '../src/features/month1/windward-fishing.js';
import {findWindwardPath} from '../src/features/month1/windward-navigation.js';

test('Fishing keeps its exact word and wait time through reload, cannot reel early, and has no reaction deadline',()=>{
 let state=normalizeWindward(),cast=castWordLine(state,'fishing-bank',1000);
 assert.ok(cast);assert.equal(fishingPhase(state,1001),'waiting');assert.equal(reelWordLine(state,cast.id,1001),false);
 assert.equal(castWordLine(state,'fishing-bank',1500),null);
 state=normalizeWindward(JSON.parse(JSON.stringify(state)));
 assert.equal(getWordFishing(state).pending.wordId,cast.wordId);
 assert.equal(fishingPhase(state,100000),'bite');assert.equal(reelWordLine(state,cast.id+1,100000),false);
 assert.ok(reelWordLine(state,cast.id,100000));assert.equal(fishingPhase(state,100001),'question');
 const q=fishingQuestion(state);assert.equal(q.word.id,cast.wordId);assert.equal(q.choices.length,4);assert.equal(new Set(q.choices.map(w=>w.th)).size,4);
});

test('Correct catches enter the shared collection with meaning evidence, preserve catches, and cannot repeat a cast reward',()=>{
 let state=normalizeWindward();const cast=castWordLine(state,'fishing-bank',1000);reelWordLine(state,cast.id,10000);
 assert.equal(answerWordFishing(state,cast.id+1,cast.wordId,11000),null);
 assert.equal(answerWordFishing(state,cast.id,'unknown',11000),null);
 const result=answerWordFishing(state,cast.id,cast.wordId,11000);assert.ok(result.passed);assert.equal(result.reward.xp,4);
 assert.equal(state.wordFishing.catches[cast.wordId],1);assert.equal(state.collection[cast.wordId].meaning,1);assert.equal(state.collection[cast.wordId].spoken,undefined);
 assert.equal(answerWordFishing(state,cast.id,cast.wordId,12000),null);
 state=normalizeWindward(JSON.parse(JSON.stringify(state)));assert.equal(getWordFishing(state).catches[cast.wordId],1);
 assert.deepEqual(wordHuntProgress(state,'village'),{found:1,total:45,caught:1});
 // Restore an already caught word as a later legitimate cast: review is allowed,
 // while the permanent first-catch ledger prevents farming XP or coins.
 state.wordFishing.pending={...cast,id:99,phase:'question'};
 const repeat=answerWordFishing(state,99,cast.wordId,13000);assert.deepEqual(repeat.reward,{xp:0,coins:0});assert.equal(state.wordFishing.catches[cast.wordId],2);
});

test('Incorrect catches retain a review target, golden pools contain phrases, and map nodes and fishing piers are reachable',()=>{
 const state=normalizeWindward(),cast=castWordLine(state,'fishing-bank',1000);reelWordLine(state,cast.id,10000);
 const wrong=fishingQuestion(state).choices.find(w=>w.id!==cast.wordId);
 assert.equal(answerWordFishing(state,cast.id,wrong.id).passed,false);assert.ok(state.wordFishing.review.includes(cast.wordId));assert.equal(state.collection[cast.wordId],undefined);
 const golden=castWordLine(state,'fishing-pier',20000);assert.ok(golden.wordId.includes(':phrase:'));reelWordLine(state,golden.id,30000);
 assert.equal(answerWordFishing(state,golden.id,golden.wordId).reward.xp,8);
 for(const target of [...getWindwardNodes('village'),...WORD_FISHING_SPOTS])assert.ok(findWindwardPath({x:0,z:-1},target).length,target.id);
 assert.equal(castWordLine(state,'invalid'),null);
 assert.equal(wordHuntProgress(state,'forest').found,0);
 const all=new Set(getWindwardNodes('village').flatMap(n=>n.wordIds));assert.equal(all.size,WINDWARD_WORDS.filter(w=>w.region==='village').length);
});
