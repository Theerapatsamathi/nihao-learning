import {expansionCompanionBonus} from './windward-expansion.js';
import {WINDWARD_WORDS,WINDWARD_ADVANCED_WORDS,WINDWARD_WORD_BY_ID} from './windward-content.js';
import {makeWindwardQuestion,submitWindwardAnswer,awardWindward} from './windward-engine.js';
import {adaptiveWord,languageBonuses,nemesisWords} from './windward-learning.js';
import {getPhase2,phase2Progress} from './windward-phase2.js';

export const RPG_GEAR=[
 {id:'traveller-stick',slot:'weapon',name:'กิ่งไม้นักเดินทาง',attack:0,defense:0,description:'อาวุธเริ่มต้น'},
 {id:'branch-blade',slot:'weapon',name:'ดาบกิ่งไม้',attack:3,defense:0,description:'โจมตี +3 · จากเห็ดเฝ้าป่า'},
 {id:'moss-charm',slot:'charm',name:'เครื่องรางมอส',attack:0,defense:2,description:'ป้องกัน +2 · จากค้างคาวทางแยก'},
 {id:'echo-blade',slot:'weapon',name:'ดาบเสียงสะท้อน',attack:5,defense:0,description:'โจมตี +5 · รางวัลผู้พิทักษ์ป่า'},
 {id:'root-charm',slot:'charm',name:'เครื่องรางรากความจำ',attack:1,defense:3,description:'โจมตี +1 · ป้องกัน +3 · ห้องสมุดรากไม้'},
 {id:'lantern-blade',slot:'weapon',name:'ดาบประกายโคมไฟ',attack:8,defense:1,description:'โจมตี +8 · ป้องกัน +1 · รางวัลผู้กลืนแสง'}
];
export const RPG_ENCOUNTERS={
 training:{name:'สไลม์ฝึกยุทธ์',art:'echo',hp:48,attack:9,weakness:'vocabulary',xp:12},
 'rpg-scout-a':{name:'เห็ดเฝ้าป่า',art:'memory',hp:56,attack:11,weakness:'vocabulary',xp:20,drop:'branch-blade'},
 'rpg-scout-b':{name:'ค้างคาวทางแยก',art:'bat',hp:62,attack:12,weakness:'listening',xp:20,drop:'moss-charm'},
 'rpg-warden':{name:'ผู้พิทักษ์เสียงหลงทาง',art:'boss',hp:150,attack:16,xp:60,drop:'echo-blade',boss:true},
 'rpg-nemesis':{name:'เงาคำที่หลงลืม',art:'shadow',hp:92,attack:11,xp:30,weakness:'recall',phase:2},
 'rpg-lantern':{name:'ผู้กลืนแสงโคมไฟ',art:'boss',hp:190,attack:13,xp:80,drop:'lantern-blade',boss:true,phase:2}
};
export const RPG_PLACES=[
 {id:'rpg-scout-a',x:-3,z:4,label:'เห็ดเฝ้าป่า',kind:'monster',monster:'memory'},
 {id:'rpg-scout-b',x:6,z:6,label:'ค้างคาวทางแยก',kind:'monster',monster:'bat'}
];
export const RPG_SKILLS={vocabulary:{name:'ฟันด้วยคำศัพท์',cost:0},listening:{name:'คลื่นเสียง',cost:4},speaking:{name:'วาจาประกาย',cost:6},recall:{name:'ประกายคำที่จำได้',cost:0,phase:2}};

export function getWindwardRpg(state){
 const raw=state.rpg&&typeof state.rpg==='object'?state.rpg:{};
 const chapter=raw.chapter&&typeof raw.chapter==='object'?raw.chapter:{};
 const owned=[...new Set(['traveller-stick',...(Array.isArray(raw.owned)?raw.owned:[])].filter(id=>RPG_GEAR.some(item=>item.id===id)))];
 const equipped={weapon:'traveller-stick',charm:null};
 for(const slot of ['weapon','charm'])if(owned.includes(raw.equipped?.[slot])&&RPG_GEAR.some(item=>item.id===raw.equipped[slot]&&item.slot===slot))equipped[slot]=raw.equipped[slot];
 const battle=raw.battle&&RPG_ENCOUNTERS[raw.battle.encounter]&&['active','won','lost'].includes(raw.battle.status)&&Number.isFinite(raw.battle.hp)&&Number.isFinite(raw.battle.enemyHp)?raw.battle:null;
 const upgrades=Object.fromEntries(owned.map(id=>[id,Math.min(2,Math.max(0,Math.floor(Number(raw.upgrades?.[id])||0)))]));
 return state.rpg=Object.assign(raw,{xp:Math.max(0,Number(raw.xp)||0),serial:Math.max(0,Math.floor(Number(raw.serial)||0)),owned,equipped,upgrades,battle,chapter:{...chapter,accepted:chapter.accepted===true,completed:chapter.completed===true,scouts:[...new Set((Array.isArray(chapter.scouts)?chapter.scouts:[]).filter(id=>['rpg-scout-a','rpg-scout-b'].includes(id)))]},materials:Math.max(0,Math.floor(Number(raw.materials)||0))});
}
export function rpgStats(state){
 const rpg=getWindwardRpg(state),level=Math.min(50,1+Math.floor(rpg.xp/40));
 const gear=RPG_GEAR.filter(item=>Object.values(rpg.equipped).includes(item.id));
 const learned=languageBonuses(state),companion=expansionCompanionBonus(state),bonus=Object.fromEntries(Object.entries(learned).map(([key,n])=>[key,n+(companion[key]||0)]));
 return {level,maxHp:80+(level-1)*10+bonus.maxHp,maxMp:28+(level-1)*2+bonus.maxMp,attack:18+level*2+bonus.attack+gear.reduce((sum,item)=>sum+item.attack+(item.slot==='weapon'?rpg.upgrades[item.id]*2:0),0),defense:bonus.defense+gear.reduce((sum,item)=>sum+item.defense+(item.slot==='charm'?rpg.upgrades[item.id]:0),0),xp:rpg.xp,nextLevel:level*40};
}
export function rpgUpgradeCost(state,id){const rpg=getWindwardRpg(state),rank=rpg.upgrades[id]||0;return {rank,materials:2+rank*2,coins:12+rank*12};}
export function upgradeRpgItem(state,id){
 const rpg=getWindwardRpg(state),item=RPG_GEAR.find(g=>g.id===id),cost=rpgUpgradeCost(state,id);
 if(!getPhase2(state).accepted||state.run||rpg.battle||!item||id==='traveller-stick'||!rpg.owned.includes(id)||cost.rank>=2||rpg.materials<cost.materials||state.coins<cost.coins)return false;
 rpg.materials-=cost.materials;state.coins-=cost.coins;rpg.upgrades[id]=cost.rank+1;return true;
}
export function forestChapterProgress(state){
 const rpg=getWindwardRpg(state),found=WINDWARD_WORDS.filter(w=>w.region==='forest'&&state.collection[w.id]).length;
 return {accepted:rpg.chapter.accepted,completed:rpg.chapter.completed,found,scouts:rpg.chapter.scouts.length,bossReady:rpg.chapter.accepted&&found>=3&&rpg.chapter.scouts.length===2};
}
export function acceptForestChapter(state){
 const rpg=getWindwardRpg(state);if(rpg.chapter.accepted||!state.mailQuest?.completedAt)return false;
 rpg.chapter.accepted=true;return true;
}
export function equipRpgItem(state,id){
 const rpg=getWindwardRpg(state),item=RPG_GEAR.find(item=>item.id===id);
 if(rpg.battle||!item||!rpg.owned.includes(id))return false;
 rpg.equipped[item.slot]=id;return true;
}
export function rpgWeakness(battle){
 const monster=RPG_ENCOUNTERS[battle.encounter];
 if(monster.phase===2&&monster.boss)return battle.enemyHp>monster.hp*2/3?'vocabulary':battle.enemyHp>monster.hp/3?'listening':'recall';
 return monster.boss?(battle.enemyHp>100?'vocabulary':battle.enemyHp>50?'listening':'speaking'):monster.weakness;
}
export function rpgIntent(battle){return battle.round%3===2?'charged':'normal';}
export function startRpgBattle(state,encounter,now=Date.now()){
 const rpg=getWindwardRpg(state),monster=RPG_ENCOUNTERS[encounter];
 if(rpg.battle)return rpg.battle;
 if(!monster||state.run||state.phase3?.challenge)return null;
 const phase2=phase2Progress(state);
 if(monster.phase===2){
  if(state.region!=='market'||!phase2.accepted||(encounter==='rpg-nemesis'&&!phase2.nemesisReady)||(monster.boss&&!phase2.bossReady))return null;
 }else{
  if(encounter!=='training'&&(state.region!=='forest'||!forestChapterProgress(state).accepted))return null;
  if(monster.boss&&!forestChapterProgress(state).bossReady)return null;
 }
 const stats=rpgStats(state);rpg.serial++;
 return rpg.battle={id:`rpg-${now}-${rpg.serial}`,encounter,region:state.region,status:'active',hp:stats.maxHp,mp:stats.maxMp,enemyHp:monster.hp,round:0,revision:0,potions:2,combo:0,question:null,feedback:null,stats,wordHistory:[],nemesis:encounter==='rpg-nemesis'?nemesisWords(state,6,now):[]};
}
export function selectRpgSkill(state,skill){
 const battle=getWindwardRpg(state).battle,definition=RPG_SKILLS[skill];
 if(!battle||battle.status!=='active'||battle.feedback||!definition||battle.mp<definition.cost)return null;
 if(definition.phase===2&&!getPhase2(state).accepted)return null;
 const targeted=battle.nemesis?.map(id=>WINDWARD_WORD_BY_ID.get(id)).filter(Boolean)||[];
 const bank=targeted.length?targeted:[...WINDWARD_WORDS.filter(word=>word.region===battle.region),...(getPhase2(state).accepted?WINDWARD_ADVANCED_WORDS.filter(w=>w.region===battle.region&&state.collection[w.id]):[])];
 const word=adaptiveWord(state,bank,{skill,turn:battle.round+Number(battle.id.split('-').at(-1)),history:battle.wordHistory||[]});
 const q=makeWindwardQuestion(word.id,skill==='vocabulary'?'echo':skill==='listening'?'listen':skill==='recall'?'recall':'echo',skill==='vocabulary'||(skill==='listening'&&state.mode==='quiet'),battle.region,battle.round);
 battle.exposedWords ||= [];
 battle.hinted=skill==='recall'&&battle.exposedWords.includes(word.id);
 if(['vocabulary','speaking'].includes(skill)&&!battle.exposedWords.includes(word.id))battle.exposedWords.push(word.id);
 battle.revision++;battle.skill=skill;battle.question=q;
 return q;
}
function counter(battle,guard=false){
 const monster=RPG_ENCOUNTERS[battle.encounter],raw=monster.attack+(rpgIntent(battle)==='charged'?8:0)-battle.stats.defense;
 const damage=Math.max(1,Math.round(raw*(guard?.3:1)));
 battle.hp=Math.max(0,battle.hp-damage);if(!battle.hp)battle.status='lost';return damage;
}
function finishRound(battle,feedback){battle.round++;battle.revision++;battle.question=null;battle.feedback=feedback;return feedback;}
export function rpgUtilityAction(state,action){
 const battle=getWindwardRpg(state).battle;if(!battle||battle.status!=='active'||battle.feedback||!['guard','heal'].includes(action))return null;
 if(action==='heal'&&(battle.potions<=0||battle.hp>=battle.stats.maxHp))return null;
 battle.question=null;
 let healed=0;
 if(action==='guard')battle.mp=Math.min(battle.stats.maxMp,battle.mp+10);
 else {battle.potions--;healed=Math.min(34,battle.stats.maxHp-battle.hp);battle.hp+=healed;}
 const taken=counter(battle,action==='guard');battle.combo=0;
 return finishRound(battle,{action,healed,taken,damage:0,passed:true});
}
export function answerRpgBattle(state,answer,source,{id,revision,now=Date.now()}={}){
 const rpg=getWindwardRpg(state),battle=rpg.battle;
 if(!battle||battle.status!=='active'||battle.feedback||!battle.question||battle.id!==id||battle.revision!==revision)return null;
 const q=battle.question,skill=battle.skill,definition=RPG_SKILLS[skill];
 if(!definition||battle.mp<definition.cost||((skill==='vocabulary'||skill==='listening')&&source!=='choice')||(['speaking','recall'].includes(skill)&&!['voice','typed'].includes(source)))return null;
  if(source==='choice'&&!q.choices.some(choice=>choice.id===answer))return null;
 // Reuse the learning engine with an isolated run. A paused legacy battle is
 // never replaced; XP, mastery and SRS continue to use the shared vocabulary.
 const practice={...state,run:{id:battle.id,index:0,revision:battle.revision,questions:[q],hinted:skill==='speaking'||battle.hinted===true,feedback:null}};
 const feedback=submitWindwardAnswer(practice,answer,source,{now});
 if(!feedback||feedback.ignored)return null;
 state.coins=practice.coins;state.companionXp=practice.companionXp;
 battle.wordHistory=[...(battle.wordHistory||[]),q.wordId].slice(-6);battle.hinted=false;
 battle.mp-=definition.cost;
 let damage=0;
 const weakness=rpgWeakness(battle),weakHit=skill===weakness;
 if(feedback.passed){
  battle.combo++;
  damage=battle.stats.attack+(weakHit?10:0)+Math.min(6,(battle.combo-1)*2);
  if(RPG_ENCOUNTERS[battle.encounter].boss&&!weakHit)damage=Math.max(5,Math.floor(damage*.4));
  battle.enemyHp=Math.max(0,battle.enemyHp-damage);
 }else battle.combo=0;
 let taken=0;
 if(!battle.enemyHp)battle.status='won';else taken=counter(battle);
 const result={...feedback,action:'attack',skill,damage,taken,weakHit:feedback.passed&&weakHit,healed:0};
 finishRound(battle,result);return result;
}
export function continueRpgBattle(state){const battle=getWindwardRpg(state).battle;if(!battle||battle.status!=='active')return false;battle.feedback=null;battle.question=null;battle.hinted=false;return true;}
export function claimRpgBattle(state,now=Date.now()){
 const rpg=getWindwardRpg(state),battle=rpg.battle;if(!battle||battle.status!=='won')return null;
 const monster=RPG_ENCOUNTERS[battle.encounter],key=`rpg-loot:${battle.region}:${battle.encounter}`;
 const first=!state.rewards[key],reward=awardWindward(state,key,monster.xp,monster.boss?25:6);
 if(first){rpg.xp+=monster.xp;rpg.materials+=monster.boss?3:1;if(monster.drop&&!rpg.owned.includes(monster.drop))rpg.owned.push(monster.drop);}
 if(['rpg-scout-a','rpg-scout-b'].includes(battle.encounter))rpg.chapter.scouts=[...new Set([...rpg.chapter.scouts,battle.encounter])];
 if(battle.encounter==='rpg-warden'){rpg.chapter.completed=true;rpg.chapter.completedAt ||= now;state.regionCleared.forest=true;state.npcDone.forest=true;}
 if(battle.encounter==='rpg-nemesis')getPhase2(state).nemesisWon=true;
 if(battle.encounter==='rpg-lantern'){const p=getPhase2(state);p.completed=true;p.completedAt ||= now;state.regionCleared.market=true;state.npcDone.market=true;}
 state.wins[battle.region]=(Number(state.wins[battle.region])||0)+1;
 const result={reward,drop:first?monster.drop:null,materials:first?(monster.boss?3:1):0,completed:monster.boss,phase:monster.phase||1,level:rpgStats(state).level};
 rpg.battle=null;return result;
}
export function leaveRpgBattle(state){const rpg=getWindwardRpg(state);rpg.battle=null;}
