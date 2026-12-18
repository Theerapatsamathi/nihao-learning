import test from 'node:test';
import assert from 'node:assert/strict';
import { WINDWARD_REGIONS, WINDWARD_WORDS, WINDWARD_ADVANCED_WORDS, WINDWARD_PHRASES, WINDWARD_WORD_BY_ID, WINDWARD_MONSTERS, getWindwardNodes, getWindwardPlaces } from '../src/features/month1/windward-content.js';
import { canWalkWindward } from '../src/features/month1/windward-map.js';
import { normalizeWindward, collectWindwardWord, startWindwardBattle, submitWindwardAnswer, advanceWindwardBattle, windwardMastery, selectWindwardReview, isWindwardRegionOpen, getWindwardProgress, buildWindwardSharedVocabulary, claimWindwardDaily, getWindwardDaily, purchaseWindwardDecor, windwardDay, windwardWeek } from '../src/features/month1/windward-engine.js';
import { startWindwardVoice } from '../src/features/month1/windward-voice.js';

const now = Date.parse('2026-12-03T06:00:00Z');
const setup = () => { const state = normalizeWindward(); WINDWARD_WORDS.slice(0,10).forEach(word => collectWindwardWord(state,word.id,now)); return state; };
function finish(state, kind, scope = 'monster', source = 'typed') {
  const run = startWindwardBattle(state,kind,{scope,now}); assert.ok(run);
  let result;
  while(state.run) {
    const q = state.run.questions[state.run.index];
    collectWindwardWord(state,q.wordId,now);
    const useChoice = q.quiet || q.skill === 'listen';
    const outcome=submitWindwardAnswer(state,useChoice?q.correct:q.target,useChoice?'choice':source,{now});
    assert.equal(outcome.passed,true);
    result=advanceWindwardBattle(state,now);
  }
  return result;
}

test('Campaign contains 245 unique authored words, 70 roleplays and seven reachable regions', () => {
  assert.equal(WINDWARD_WORDS.length,245);assert.equal(WINDWARD_PHRASES.length,70);assert.equal(WINDWARD_ADVANCED_WORDS.length,24);assert.equal(WINDWARD_WORD_BY_ID.size,339);assert.equal(WINDWARD_MONSTERS.length,7);
  for(const word of WINDWARD_WORD_BY_ID.values())assert.ok(word.script&&word.th&&word.example);
  const seen=new Set(['0,0']), queue=[[0,0]];
  for(let i=0;i<queue.length;i++){const[x,z]=queue[i];for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=z+dz,k=`${a},${b}`;if(!seen.has(k)&&canWalkWindward(a,b)){seen.add(k);queue.push([a,b]);}}}
  for(const region of WINDWARD_REGIONS){
    const nodes=getWindwardNodes(region.id);assert.equal(nodes.flatMap(node=>node.wordIds).length,35);
    for(const node of [...nodes,...getWindwardPlaces(region.id)])assert.ok(seen.has(`${node.x},${node.z}`),`${region.id}:${node.id}`);
  }
});

test('Legacy saves retain room, planted crops, five discoveries and already-paid inn rewards',()=>{
  const old={x:0,z:1,room:true,carrots:2,plantedAt:123,discoveries:['bloom','breeze','bridge','wander','shelter']};
  const state=normalizeWindward({},old);assert.equal(Object.keys(state.collection).length,5);assert.equal(state.room,true);assert.equal(state.plantedAt,123);assert.equal(state.rewards['legacy-inn'],true);
});

test('Quiet and typed practice cannot grant spoken mastery; hints cannot grant independent recall',()=>{
  const state=setup();state.mode='quiet';startWindwardBattle(state,'memory',{now});
  let q=state.run.questions[0];assert.equal(submitWindwardAnswer(state,q.target,'voice',{now}),null);
  submitWindwardAnswer(state,q.correct,'choice',{now});assert.equal(windwardMastery(state.collection[q.wordId]).spoken,false);assert.equal(windwardMastery(state.collection[q.wordId]).recall,false);
  state.run=null;state.mode='story';startWindwardBattle(state,'memory',{now});q=state.run.questions[0];state.run.hinted=true;
  submitWindwardAnswer(state,q.target,'typed',{now});assert.equal(state.collection[q.wordId].recall||0,0);assert.equal(state.collection[q.wordId].spoken||0,0);
});

test('Final voice evidence grants speech, empty audio grants no attempt and stale callbacks cannot answer next turn',()=>{
  const state=setup();startWindwardBattle(state,'echo',{now});const run=state.run,q=run.questions[0];
  const token={expectedRun:run.id,expectedIndex:0,expectedRevision:0,now};
  const before=state.collection[q.wordId].attempts.length;
  assert.equal(submitWindwardAnswer(state,'','voice',token).ignored,true);assert.equal(state.collection[q.wordId].attempts.length,before);
  assert.equal(submitWindwardAnswer(state,q.target,'voice',token).passed,true);assert.equal(state.collection[q.wordId].spoken,1);assert.equal(state.collection[q.wordId].recall||0,0);
  assert.equal(submitWindwardAnswer(state,q.target,'voice',token),null);advanceWindwardBattle(state,now);
  assert.equal(submitWindwardAnswer(state,q.target,'voice',token),null);
});

test('Incorrect answers return to the review queue, successful recall recovers without same-day interval inflation',()=>{
  const state=setup();startWindwardBattle(state,'memory',{now});const q=state.run.questions[0];
  submitWindwardAnswer(state,'not the answer','typed',{now});assert.equal(state.collection[q.wordId].failures,1);
  assert.equal(selectWindwardReview(state,1,now)[0],q.wordId);advanceWindwardBattle(state,now);
  submitWindwardAnswer(state,q.target,'typed',{now});const interval=state.collection[q.wordId].srs.interval;assert.ok(interval>=1);
  state.run=null;state.runCounter=0;startWindwardBattle(state,'memory',{now});submitWindwardAnswer(state,state.run.questions[0].target,'typed',{now});
  assert.equal(state.collection[q.wordId].srs.interval,interval);
});

test('All seven story regions unlock through discovery, monsters, NPC and boss; rewards cannot repeat',()=>{
  let state=setup();state.mode='quiet';
  for(const region of WINDWARD_REGIONS){
    assert.equal(isWindwardRegionOpen(state,region.id),true);state.region=region.id;
    WINDWARD_WORDS.filter(word=>word.region===region.id).slice(0,8).forEach(word=>collectWindwardWord(state,word.id,now));
    assert.equal(startWindwardBattle(state,'boss',{scope:'boss',now}),null);
    finish(state,'echo');finish(state,'memory');finish(state,'bat');finish(state,'fox','npc');
    assert.equal(getWindwardProgress(state).bossReady,true);
    const first=finish(state,'boss','boss');assert.equal(first.reward.xp,40);assert.ok(state.decor.includes(first.decoration));
    const second=finish(state,'boss','boss');assert.equal(second.reward.xp,0);
    state=normalizeWindward(JSON.parse(JSON.stringify(state)));assert.equal(state.regionCleared[region.id],true);
  }
  assert.equal(Object.keys(state.regionCleared).length,7);assert.equal(state.decor.length,7);
});

test('Paused battle survives serialization with its exact question and hint state',()=>{
  const state=setup();startWindwardBattle(state,'memory',{now});state.run.hinted=true;
  const restored=normalizeWindward(JSON.parse(JSON.stringify(state)));
  assert.equal(restored.run.id,state.run.id);assert.deepEqual(restored.run.questions,state.run.questions);assert.equal(restored.run.hinted,true);
});

test('Secret passages and rotating events use their own clues and one-time reward keys',()=>{
  const state=setup();state.mode='quiet';
  const secret=finish(state,'bat','secret');assert.equal(secret.reward.xp,5);assert.equal(state.rewards['secret:village'],true);
  assert.equal(finish(state,'bat','secret').reward.xp,0);
  assert.equal(finish(state,'fox','event').reward.xp,8);assert.equal(finish(state,'fox','event').reward.xp,0);
});

test('Roleplay accepts authored alternatives and rejects negated or unrelated answers',()=>{
  const state=setup();startWindwardBattle(state,'fox',{scope:'npc',now});
  const q=state.run.questions[0];collectWindwardWord(state,q.wordId,now);
  assert.equal(submitWindwardAnswer(state,'I am not Lin','typed',{now}).passed,false);advanceWindwardBattle(state,now);
  assert.equal(submitWindwardAnswer(state,'I’m Lin.','typed',{now}).passed,true);
});

test('Shared vocabulary links game words to existing course IDs and keeps course evidence separate',()=>{
  const state=setup();const word=WINDWARD_WORDS[0];state.collection[word.id].meaning=1;
  const shared=buildWindwardSharedVocabulary(state,[{id:'existing-en-hello',script:'hello'}],{learned:['existing-other'],reviewState:{untouched:{nextDue:'2027-01-01'}}});
  assert.ok(shared.learned.includes('existing-en-hello'));assert.ok(shared.learned.includes('existing-other'));assert.equal(shared.reviewState['existing-en-hello'].windwardId,word.id);assert.ok(shared.reviewState.untouched);assert.ok(!shared.learned.includes(WINDWARD_WORDS[1].id));
});

test('Daily, chest, weekly and decoration economy retain one-time rewards through reload',()=>{
  let state=setup();state.mode='quiet';
  assert.equal(claimWindwardDaily(state,'found',now).xp,8);assert.equal(claimWindwardDaily(state,'found',now).xp,0);
  assert.equal(finish(state,'bat','chest').reward.xp,10);assert.equal(finish(state,'bat','chest').reward.xp,0);
  assert.equal(finish(state,'boss','weekly').reward.xp,30);
  state=normalizeWindward(JSON.parse(JSON.stringify(state)));
  assert.equal(finish(state,'boss','weekly').reward.xp,0);
  const coins=state.coins;assert.equal(purchaseWindwardDecor(state,'books'),true);assert.equal(state.coins,coins-20);assert.equal(purchaseWindwardDecor(state,'books'),false);
  assert.equal(windwardDay(Date.parse('2026-12-02T18:00:00Z')),'2026-12-03');assert.equal(windwardWeek(now),'2026-11-30');
  assert.ok(getWindwardDaily(state,now).find(task=>task.id==='uses'));
});

test('Voice adapter delivers final English speech and releases canceled sessions',async()=>{
  let active,received,aborted=false;
  class SpeechRecognition{constructor(){active=this;}start(){}abort(){aborted=true;}stop(){this.onend?.();}}
  const session=startWindwardVoice({env:{SpeechRecognition},onResult:r=>{received=r;},duration:100000});
  await Promise.resolve();assert.equal(active.lang,'en-US');
  active.onresult({results:[Object.assign([{transcript:'hello'}],{isFinal:false})]});assert.equal(received,undefined);
  active.onresult({results:[Object.assign([{transcript:'hello'}],{isFinal:true})]});active.onend();await Promise.resolve();assert.equal(received.transcript,'hello');
  const second=startWindwardVoice({env:{SpeechRecognition},onResult:()=>assert.fail('canceled session must not deliver')});await Promise.resolve();second.cancel();assert.equal(aborted,true);
  active.onresult({results:[Object.assign([{transcript:'hello'}],{isFinal:true})]});active.onend();session.cancel();
});

test('Interim-only recognition and microphone permission errors do not deliver success',async()=>{
  let active,error='';class SR{constructor(){active=this;}start(){}abort(){}}
  startWindwardVoice({env:{SpeechRecognition:SR},onResult:()=>assert.fail('interim is not final evidence'),onError:text=>{error=text;}});
  await Promise.resolve();active.onresult({results:[Object.assign([{transcript:'hello'}],{isFinal:false})]});await active.onend();assert.match(error,/ยังไม่ได้ยิน/);
  startWindwardVoice({env:{SpeechRecognition:SR},onError:text=>{error=text;}});await Promise.resolve();active.onerror({error:'not-allowed'});assert.match(error,/อนุญาต/);
});

test('Recorder fallback uses en-US and stops its audio tracks before returning a transcript',async()=>{
  let stopped=0,received,language;
  class Recorder{static isTypeSupported(){return true;}constructor(){this.state='inactive';this.mimeType='audio/webm';}start(){this.state='recording';}stop(){this.state='inactive';this.ondataavailable({data:new Blob(['fixture'])});queueMicrotask(()=>this.onstop?.());}}
  const session=startWindwardVoice({env:{navigator:{mediaDevices:{getUserMedia:async()=>({getTracks:()=>[{stop(){stopped++;}}]})}},MediaRecorder:Recorder},transcribe:async(blob,lang)=>{assert.ok(blob.size);language=lang;return{transcript:'hello'};},onResult:r=>{received=r;}});
  await new Promise(resolve=>setImmediate(resolve));session.stop();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(language,'en-US');assert.equal(received.transcript,'hello');assert.equal(stopped,1);
});
