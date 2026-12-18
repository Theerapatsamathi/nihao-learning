import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeWindward} from '../src/features/month1/windward-engine.js';
import {MAIL_CHAPTER,getMailQuest,acceptMailQuest,rehearseMailQuest,answerMailQuest,mailPlaces,mailQuestionWord} from '../src/features/month1/windward-mail.js';
import {findWindwardPath} from '../src/features/month1/windward-navigation.js';

function answer(state,source){const q=getMailQuest(state),question=MAIL_CHAPTER.scenes[q.stage].questions[q.turn];return answerMailQuest(state,question.answer,question.voice?source:'choice',{stage:q.stage,turn:q.turn,now:1000+q.stage*10+q.turn});}

test('Mail chapter survives saving after every question, has reachable clues, and pays its companion and rewards once',()=>{
 let state=normalizeWindward(),xp=0;
 assert.equal(getMailQuest(state).stage,0);assert.equal(mailPlaces(state).length,0);
 assert.ok(acceptMailQuest(state));assert.equal(acceptMailQuest(state),false);
 for(let i=0;i<12;i++){
  const q=getMailQuest(state);
  if(q.stage<4){const stop=MAIL_CHAPTER.stops.find(s=>s.stage===q.stage);assert.ok(mailPlaces(state).some(s=>s.id===stop.id));assert.ok(findWindwardPath({x:0,z:-1},stop).length);}
  const result=answer(state,'typed');assert.ok(result.passed);xp+=result.reward.xp;
  state=normalizeWindward(JSON.parse(JSON.stringify(state)));
 }
 assert.equal(getMailQuest(state).stage,5);assert.equal(state.mailQuest.companion,'lumi');assert.equal(state.npcDone.village,true);
 assert.equal(xp,74);assert.equal(state.coins,34);assert.equal(state.mailQuest.spokenTurns.length,0);assert.equal(Object.keys(state.collection).length,6);
 assert.equal(mailPlaces(state).length,0);assert.equal(answerMailQuest(state,'letter','choice',{stage:1,turn:0}),null);assert.equal(state.coins,34);
 const completedAt=state.mailQuest.completedAt;
 assert.ok(rehearseMailQuest(state));assert.equal(rehearseMailQuest(state),false);
 for(let i=0;i<3;i++)assert.equal(answer(state,'voice').reward.xp,0);
 assert.equal(state.coins,34);assert.deepEqual(state.mailQuest.spokenTurns,[0,1,2]);assert.equal(state.mailQuest.completedAt,completedAt);
});

test('Wrong answers and stale callbacks cannot advance mail progress; typed practice grants no spoken evidence',()=>{
 const state=normalizeWindward();acceptMailQuest(state);
 assert.equal(answerMailQuest(state,'carrot','choice',{stage:1,turn:0}).passed,false);
 assert.equal(getMailQuest(state).turn,0);assert.equal(Object.keys(state.collection).length,0);
 assert.equal(answerMailQuest(state,'letter','typed',{stage:1,turn:0}),null);
 answer(state,'typed');assert.equal(answerMailQuest(state,'letter','choice',{stage:1,turn:0}),null);
 while(getMailQuest(state).stage<4)answer(state,'typed');
 assert.equal(answerMailQuest(state,'I did not find your letter','voice',{stage:4,turn:0}).passed,false);
 assert.equal(answerMailQuest(state,'','voice',{stage:4,turn:0}).passed,false);
 const first=MAIL_CHAPTER.scenes[4].questions[0];
 assert.equal(answerMailQuest(state,first.answer,'choice',{stage:4,turn:0}),null);
 answer(state,'typed');assert.equal(state.collection[mailQuestionWord(first).id].spoken,undefined);
 const next=MAIL_CHAPTER.scenes[4].questions[1];answer(state,'voice');assert.equal(state.collection[mailQuestionWord(next).id].spoken,1);
 assert.deepEqual(state.mailQuest.spokenTurns,[1]);
 assert.equal(answerMailQuest(state,next.answer,'voice',{stage:4,turn:1}),null);
 assert.equal(state.collection[mailQuestionWord(next).id].spoken,1);
});

test('Every authored mail challenge has valid vocabulary and speech alternatives match without punctuation sensitivity',()=>{
 const state=normalizeWindward();acceptMailQuest(state);
 for(const scene of Object.values(MAIL_CHAPTER.scenes))for(const question of scene.questions){assert.ok(mailQuestionWord(question));assert.ok(question.voice||question.options.includes(question.answer));}
 while(getMailQuest(state).stage<4)answer(state,'voice');
 for(let i=0;i<3;i++){
  const question=MAIL_CHAPTER.scenes[4].questions[i];
  assert.ok(answerMailQuest(state,question.alternatives[0].toUpperCase()+'!','voice',{stage:4,turn:i}).passed);
 }
 assert.deepEqual(state.mailQuest.spokenTurns,[0,1,2]);
 assert.equal(getMailQuest(normalizeWindward({mailQuest:{stage:100,turn:-1,attempts:'invalid'}})).stage,0);
});
