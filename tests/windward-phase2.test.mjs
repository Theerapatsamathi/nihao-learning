import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeWindward,collectWindwardWord,submitWindwardAnswer,isWindwardRegionOpen,buildWindwardSharedVocabulary} from '../src/features/month1/windward-engine.js';
import {WINDWARD_ADVANCED_WORDS,WINDWARD_WORDS,WINDWARD_WORD_BY_ID} from '../src/features/month1/windward-content.js';
import {adaptiveWord,languageDashboard,unlockLanguageNode,languageNodeStatus} from '../src/features/month1/windward-learning.js';
import {getPhase2,acceptPhase2,studyPhase2Word,startPhase2Practice,answerPhase2Practice,phase2PracticeHint,finishPhase2Practice,phase2Progress,answerRootLibrary,ROOT_LIBRARY_CLUES,phase2QuestReward,PHASE2_PLACES} from '../src/features/month1/windward-phase2.js';
import {getWindwardRpg,rpgStats,startRpgBattle,selectRpgSkill,answerRpgBattle,rpgWeakness,continueRpgBattle,claimRpgBattle,rpgUtilityAction,upgradeRpgItem,equipRpgItem,RPG_ENCOUNTERS} from '../src/features/month1/windward-rpg.js';
import {findWindwardPath} from '../src/features/month1/windward-navigation.js';

const now=Date.parse('2026-12-04T06:00:00Z');
const clone=s=>normalizeWindward(JSON.parse(JSON.stringify(s)));
function setup(){const s=normalizeWindward({region:'market',regionCleared:{forest:true},coins:80,rpg:{xp:100,materials:5,owned:['echo-blade','moss-charm'],equipped:{weapon:'echo-blade',charm:'moss-charm'},chapter:{accepted:true,completed:true}}});getWindwardRpg(s);assert.ok(acceptPhase2(s));return s;}
function practice(s,skill,{correct=true,hint=false}={}){const run=startPhase2Practice(s,skill,now);assert.ok(run);if(hint)phase2PracticeHint(s);const q=run.questions[0];const token={id:run.id,revision:run.revision,now};const answer=['meaning','listening'].includes(skill)?correct?q.correct:q.choices.find(c=>c.id!==q.correct).id:correct?q.target:'unrelated';const result=answerPhase2Practice(s,answer,token);assert.ok(result);finishPhase2Practice(s);return {result,q};}
function win(s,id){assert.ok(startRpgBattle(s,id,now));for(let n=0;n<40&&s.rpg.battle.status==='active';n++){let b=s.rpg.battle;if(b.feedback)continueRpgBattle(s);if(b.hp<30&&b.potions)rpgUtilityAction(s,'heal');else if(b.mp<4)rpgUtilityAction(s,'guard');else{const skill=rpgWeakness(b),q=selectRpgSkill(s,skill);assert.ok(q);const feedback=answerRpgBattle(s,skill==='recall'||skill==='speaking'?q.target:q.correct,skill==='recall'||skill==='speaking'?'typed':'choice',{id:b.id,revision:b.revision,now});assert.ok(feedback);}}
assert.equal(s.rpg.battle.status,'won');return claimRpgBattle(s,now);}

test('Phase 2 upgrades a Phase 1 save without replacing existing progress and cannot skip forest completion',()=>{
  const blank=normalizeWindward();getWindwardRpg(blank);assert.equal(acceptPhase2(blank),false);
  const s=setup();s.collection[WINDWARD_WORDS[0].id]={seen:true,spoken:2};const roundtrip=clone(s);getWindwardRpg(roundtrip);getPhase2(roundtrip);
  assert.ok(roundtrip.rpg.chapter.completed);assert.equal(roundtrip.collection[WINDWARD_WORDS[0].id].spoken,2);assert.ok(roundtrip.phase2.accepted);assert.equal(acceptPhase2(roundtrip),false);
  assert.equal(studyPhase2Word(s,'unknown'),false);assert.equal(startRpgBattle(s,'rpg-lantern',now),null);
  for(const place of PHASE2_PLACES)assert.ok(findWindwardPath({x:0,z:-1},place).length);
});

test('Adaptive battle selection and Nemesis prioritize unresolved mistakes and preserve their snapshot on reload',()=>{
  const s=setup(),bank=WINDWARD_ADVANCED_WORDS.slice(0,6);bank.forEach(w=>studyPhase2Word(s,w.id,now));
  for(const w of bank)s.collection[w.id].meaning=1;
  s.collection[bank[4].id].failures=3;s.collection[bank[4].id].nextDue='2099-01-01';
  assert.equal(adaptiveWord(s,bank,{skill:'recall',now}).id,bank[4].id);
  assert.notEqual(adaptiveWord(s,bank,{skill:'recall',now,history:[bank[4].id]}).id,bank[4].id);
  startRpgBattle(s,'rpg-nemesis',now);assert.equal(s.rpg.battle.nemesis[0],bank[4].id);
  const q=selectRpgSkill(s,'recall');assert.equal(q.wordId,bank[4].id);
  const restored=clone(s);getWindwardRpg(restored);assert.deepEqual(restored.rpg.battle,s.rpg.battle);
});

test('Practice guards stale input and preserves exact questions; hints and sentence tiles do not grant independent recall or speech',()=>{
  let s=setup();WINDWARD_ADVANCED_WORDS.slice(0,6).forEach(w=>studyPhase2Word(s,w.id,now));
  const run=startPhase2Practice(s,'recall',now),q=run.questions[0],token={id:run.id,revision:run.revision,now};
  s=clone(s);getWindwardRpg(s);assert.deepEqual(getPhase2(s).practice,run);
  assert.equal(answerPhase2Practice(s,'',token),null);assert.equal(s.collection[q.wordId].attempts.length,0);
  assert.ok(phase2PracticeHint(s));assert.equal(answerPhase2Practice(s,q.target,token),null);
  const fresh={...token,revision:s.phase2.practice.revision};assert.ok(answerPhase2Practice(s,q.target,fresh).passed);
  assert.equal(s.collection[q.wordId].recall,undefined);assert.equal(s.collection[q.wordId].spoken,undefined);
  const coins=s.coins;assert.equal(answerPhase2Practice(s,q.target,fresh),null);assert.equal(s.coins,coins);finishPhase2Practice(s);
  const sentence=practice(s,'sentence');assert.equal(s.collection[sentence.q.wordId].use,1);assert.equal(s.collection[sentence.q.wordId].recall,undefined);
  const recalled=practice(s,'recall');assert.equal(s.collection[recalled.q.wordId].recall,1);assert.ok(s.collection[recalled.q.wordId].srs);
});

test('Language tree uses distinct evidence instead of character EXP and locks combat state changes',()=>{
  const s=setup();s.rpg.xp=100000;assert.equal(unlockLanguageNode(s,'wordcraft'),false);
  WINDWARD_WORDS.slice(0,8).forEach(w=>{collectWindwardWord(s,w.id,now);s.collection[w.id].meaning=1;});
  assert.equal(languageNodeStatus(s,'wordcraft').points,2);const before=rpgStats(s).attack;
  assert.ok(unlockLanguageNode(s,'wordcraft'));assert.equal(rpgStats(s).attack,before+2);assert.equal(unlockLanguageNode(s,'wordcraft'),false);
  for(const e of Object.values(s.collection))e.listening=1;
  startRpgBattle(s,'training',now);assert.equal(unlockLanguageNode(s,'listener'),false);assert.equal(equipRpgItem(s,'echo-blade'),false);
});

test('Full Phase 2 quest completes through vocabulary, personalized Nemesis, secret recall, listening and boss; rewards are one-time',()=>{
  let s=setup();WINDWARD_ADVANCED_WORDS.slice(0,8).forEach(w=>studyPhase2Word(s,w.id,now));
  for(let i=0;i<4;i++)practice(s,'meaning');assert.ok(phase2Progress(s).nemesisReady);
  assert.ok(win(s,'rpg-nemesis'));assert.ok(phase2Progress(s).secretReady);
  s.region='forest';
  assert.equal(answerRootLibrary(s,'',{revision:0,now}),null);
  const wrong=answerRootLibrary(s,'incorrect',{revision:0,now});assert.equal(wrong.passed,false);assert.equal(s.phase2.secretStep,0);
  assert.equal(answerRootLibrary(s,'remember',{revision:0,now}),null);
  for(const clue of ROOT_LIBRARY_CLUES){const result=answerRootLibrary(s,WINDWARD_WORD_BY_ID.get(clue.wordId).script,{revision:s.phase2.secretRevision,now});assert.ok(result.passed);s=clone(s);getWindwardRpg(s);getPhase2(s);}
  assert.ok(s.rpg.owned.includes('root-charm'));assert.ok(phase2Progress(s).recall>=3);
  assert.equal(answerRootLibrary(s,'restore',{revision:s.phase2.secretRevision,now}),null);
  for(let i=0;i<3;i++)practice(s,'listening');assert.ok(phase2Progress(s).bossReady);
  assert.equal(languageDashboard(s,now).skills.spoken,0);s.region='market';
  const result=win(s,'rpg-lantern');assert.equal(result.phase,2);assert.ok(s.phase2.completed);assert.ok(isWindwardRegionOpen(s,'lake'));
  assert.ok(s.rpg.owned.includes('lantern-blade'));assert.ok(phase2QuestReward(s,now).xp);const coins=s.coins,xp=s.rpg.xp;
  assert.equal(phase2QuestReward(s,now).xp,0);assert.equal(s.coins,coins);assert.equal(win(s,'rpg-lantern').drop,null);assert.equal(s.rpg.xp,xp);
  const shared=buildWindwardSharedVocabulary(s);assert.ok(shared.gameWords.some(w=>w.id.startsWith('en:windward:advanced:')));
});

test('Equipment upgrades debit once, survive reload, affect actual stats and cannot run during combat',()=>{
  let s=setup();const base=rpgStats(s).attack;assert.ok(upgradeRpgItem(s,'echo-blade'));assert.equal(rpgStats(s).attack,base+2);assert.equal(s.rpg.materials,3);assert.equal(s.coins,68);
  s=clone(s);getWindwardRpg(s);assert.equal(s.rpg.upgrades['echo-blade'],1);assert.equal(upgradeRpgItem(s,'echo-blade'),false);
  s.rpg.materials=10;assert.ok(upgradeRpgItem(s,'echo-blade'));assert.equal(upgradeRpgItem(s,'echo-blade'),false);const before=s.coins;
  startRpgBattle(s,'training',now);assert.equal(upgradeRpgItem(s,'moss-charm'),false);assert.equal(s.coins,before);
});

test('Switching from a revealed word to recall cannot manufacture independent mastery',()=>{
 const s=setup();startRpgBattle(s,'training',now);const shown=selectRpgSkill(s,'vocabulary');const q=selectRpgSkill(s,'recall');
 assert.equal(q.wordId,shown.wordId);assert.ok(s.rpg.battle.hinted);
 const b=s.rpg.battle;assert.ok(answerRpgBattle(s,q.target,'typed',{id:b.id,revision:b.revision,now}));assert.equal(s.collection[q.wordId].recall,undefined);
});

test('Dashboard separates listening from silent choice, speech and recall and uses Bangkok date boundaries',()=>{
 const s=normalizeWindward(),word=WINDWARD_WORDS[0];collectWindwardWord(s,word.id,now);
 const answer=(quiet)=>{s.run={id:'demo',index:0,revision:0,hinted:false,questions:[{wordId:word.id,skill:'listen',quiet,target:word.script,correct:word.id}]};submitWindwardAnswer(s,word.id,'choice',{now});s.run=null;};
 answer(true);assert.equal(languageDashboard(s,now).skills.listening,0);answer(false);assert.equal(languageDashboard(s,now).skills.listening,1);
 const d=languageDashboard(s,Date.parse('2026-12-04T18:00:00Z'));assert.equal(d.days.at(-1).date,'2026-12-05');assert.equal(d.skills.spoken,0);assert.equal(d.skills.recall,0);
});

test('Review includes older course words, restores malformed practice safely and counts exactly seven Bangkok calendar days',()=>{
 const s=setup(),old=WINDWARD_WORDS[0];collectWindwardWord(s,old.id,now);s.collection[old.id].failures=4;
 studyPhase2Word(s,WINDWARD_ADVANCED_WORDS[0].id,now);
 const run=startPhase2Practice(s,'recall',now,{scope:'all'});assert.equal(run.questions[0].wordId,old.id);assert.equal(run.scope,'all');
 s.phase2.practice={kind:'recall',questions:[]};assert.equal(getPhase2(s).practice,null);assert.ok(s.phase2.accepted);
 s.collection[old.id].attempts=[{at:Date.parse('2026-11-27T16:00:00Z'),passed:true},{at:Date.parse('2026-11-28T23:00:00Z'),passed:true}];
 const dashboard=languageDashboard(s,now);assert.equal(dashboard.attempts,1);assert.equal(dashboard.days.reduce((sum,d)=>sum+d.total,0),1);
});

test('Silent route completes the same chapter using recall and supported sentences without fabricating listening or speech',()=>{
 const s=setup();s.mode='quiet';WINDWARD_ADVANCED_WORDS.slice(0,12).forEach(w=>studyPhase2Word(s,w.id,now));
 assert.equal(startPhase2Practice(s,'listening',now),null);
 for(let i=0;i<4;i++)practice(s,'meaning');win(s,'rpg-nemesis');
 assert.equal(answerRootLibrary(s,'remember',{revision:0,now}),null);s.region='forest';
 for(const clue of ROOT_LIBRARY_CLUES)answerRootLibrary(s,WINDWARD_WORD_BY_ID.get(clue.wordId).script,{revision:s.phase2.secretRevision,now});
 for(let i=0;i<12&&phase2Progress(s).recall<6;i++)practice(s,'recall');
 assert.equal(phase2Progress(s).bossReady,false);for(let i=0;i<3;i++)practice(s,'sentence');
 assert.ok(phase2Progress(s).bossReady);s.region='market';win(s,'rpg-lantern');assert.ok(s.phase2.completed);
 const dashboard=languageDashboard(s,now);assert.equal(dashboard.skills.listening,0);assert.equal(dashboard.skills.spoken,0);assert.ok(dashboard.skills.recall>=6);assert.ok(dashboard.skills.use>=3);
});
