import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeWindward,collectWindwardWord,isWindwardRegionOpen} from '../src/features/month1/windward-engine.js';
import {WINDWARD_WORDS} from '../src/features/month1/windward-content.js';
import {getWindwardRpg,rpgStats,acceptForestChapter,forestChapterProgress,equipRpgItem,startRpgBattle,selectRpgSkill,rpgWeakness,rpgUtilityAction,answerRpgBattle,continueRpgBattle,claimRpgBattle,leaveRpgBattle} from '../src/features/month1/windward-rpg.js';
const setup=()=>{const state=normalizeWindward({mailQuest:{stage:5,completedAt:1000}});getWindwardRpg(state);acceptForestChapter(state);state.region='forest';return state;};
function correct(state,skill=rpgWeakness(state.rpg.battle),source='typed'){
 const q=selectRpgSkill(state,skill),b=state.rpg.battle;assert.ok(q);
 return answerRpgBattle(state,skill==='speaking'?q.target:q.correct,skill==='speaking'?source:'choice',{id:b.id,revision:b.revision});
}
function win(state,id){
 const battle=startRpgBattle(state,id,2000);assert.ok(battle);
 for(let turn=0;turn<30&&battle.status==='active';turn++){
  if(battle.feedback)continueRpgBattle(state);
  if(battle.hp<35&&battle.potions>0)rpgUtilityAction(state,'heal');
  else if(battle.mp<6)rpgUtilityAction(state,'guard');else correct(state);
 }
 assert.equal(battle.status,'won');return claimRpgBattle(state,3000);
}

test('Forest chapter unlocks from the letter quest, requires both distinct scouts and vocabulary, and completes with gear and a new region',()=>{
 const blank=normalizeWindward();assert.equal(acceptForestChapter(blank),false);assert.equal(isWindwardRegionOpen(blank,'forest'),false);
 const state=setup();assert.equal(isWindwardRegionOpen(state,'forest'),true);assert.equal(startRpgBattle(state,'rpg-warden'),null);
 assert.equal(win(state,'rpg-scout-a').drop,'branch-blade');assert.ok(equipRpgItem(state,'branch-blade'));
 assert.equal(win(state,'rpg-scout-b').drop,'moss-charm');assert.ok(equipRpgItem(state,'moss-charm'));
 for(const word of WINDWARD_WORDS.filter(w=>w.region==='forest').slice(0,3))collectWindwardWord(state,word.id);
 assert.ok(forestChapterProgress(state).bossReady);assert.equal(rpgStats(state).level,2);assert.equal(rpgStats(state).defense,2);
 const result=win(state,'rpg-warden');assert.ok(result.completed);assert.equal(result.drop,'echo-blade');assert.ok(state.rpg.chapter.completed);
 assert.ok(isWindwardRegionOpen(state,'market'));assert.ok(equipRpgItem(state,'echo-blade'));assert.equal(state.rpg.materials,5);
 const coins=state.coins,xp=state.rpg.xp;
 assert.equal(win(state,'rpg-warden').drop,null);assert.equal(state.rpg.xp,xp);assert.ok(state.coins>=coins);assert.equal(state.rpg.materials,5);
 assert.equal(claimRpgBattle(state),null);
});

test('HP, MP, telegraphed attacks, guard and finite healing supplies affect actual turn outcomes',()=>{
 const state=setup();startRpgBattle(state,'training');const b=state.rpg.battle;
 b.mp=0;b.round=2;const hp=b.hp;const guard=rpgUtilityAction(state,'guard');assert.ok(guard.taken<10);assert.equal(b.mp,10);assert.equal(b.hp,hp-guard.taken);
 assert.equal(rpgUtilityAction(state,'guard'),null);continueRpgBattle(state);
 b.hp=20;const heal=rpgUtilityAction(state,'heal');assert.equal(heal.healed,34);assert.equal(b.potions,1);
 continueRpgBattle(state);rpgUtilityAction(state,'heal');continueRpgBattle(state);assert.equal(rpgUtilityAction(state,'heal'),null);
 b.mp=0;assert.equal(selectRpgSkill(state,'speaking'),null);assert.ok(selectRpgSkill(state,'vocabulary'));
 const unchangedHp=b.hp;assert.equal(answerRpgBattle(state,'invalid-choice','choice',{id:b.id,revision:b.revision}),null);assert.equal(b.hp,unchangedHp);
 assert.equal(equipRpgItem(state,'traveller-stick'),false);
});

test('Paused skill and HP survive serialization; empty input and stale callbacks cannot spend resources or award evidence',()=>{
 let state=setup();startRpgBattle(state,'training',1000);selectRpgSkill(state,'speaking');
 const before=JSON.stringify(state.rpg.battle);state=normalizeWindward(JSON.parse(JSON.stringify(state)));getWindwardRpg(state);assert.equal(JSON.stringify(state.rpg.battle),before);
 let b=state.rpg.battle;const hp=b.hp,mp=b.mp,revision=b.revision;
 assert.equal(answerRpgBattle(state,'','voice',{id:b.id,revision}),null);assert.equal(b.hp,hp);assert.equal(b.mp,mp);
 const q=selectRpgSkill(state,'speaking');assert.equal(answerRpgBattle(state,q.target,'voice',{id:b.id,revision}),null);
 const result=answerRpgBattle(state,q.target,'typed',{id:b.id,revision:b.revision});assert.ok(result.passed);assert.equal(state.collection[q.wordId].spoken,undefined);
 assert.equal(state.collection[q.wordId].recall,undefined);assert.equal(answerRpgBattle(state,q.target,'voice',{id:b.id,revision:b.revision}),null);
 continueRpgBattle(state);const spoken=selectRpgSkill(state,'speaking');b=state.rpg.battle;answerRpgBattle(state,spoken.target,'voice',{id:b.id,revision:b.revision});assert.equal(state.collection[spoken.wordId].spoken,1);
});

test('Boss armor changes across all three skills and blocks off-weakness damage; defeat retains words and allows a fresh retry',()=>{
 const state=setup();state.rpg.chapter.scouts=['rpg-scout-a','rpg-scout-b'];for(const word of WINDWARD_WORDS.filter(w=>w.region==='forest').slice(0,3))collectWindwardWord(state,word.id);
 startRpgBattle(state,'rpg-warden');const b=state.rpg.battle;assert.equal(rpgWeakness(b),'vocabulary');
 const shield=correct(state,'speaking');assert.ok(shield.damage<15);continueRpgBattle(state);
 b.enemyHp=90;assert.equal(rpgWeakness(b),'listening');b.enemyHp=40;assert.equal(rpgWeakness(b),'speaking');
 b.hp=1;const q=selectRpgSkill(state,'vocabulary');const wrong=q.choices.find(c=>c.id!==q.correct).id;
 answerRpgBattle(state,wrong,'choice',{id:b.id,revision:b.revision});assert.equal(b.status,'lost');assert.equal(claimRpgBattle(state),null);
 const count=Object.keys(state.collection).length;leaveRpgBattle(state);startRpgBattle(state,'rpg-warden');assert.equal(state.rpg.battle.hp,state.rpg.battle.stats.maxHp);assert.equal(Object.keys(state.collection).length,count);
});

test('A legacy battle is preserved and prevents starting a concurrent RPG encounter',()=>{
 const state=setup();state.run={id:'existing-run'};assert.equal(startRpgBattle(state,'training'),null);assert.equal(state.run.id,'existing-run');assert.equal(state.rpg.battle,null);
});
