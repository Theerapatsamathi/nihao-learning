import { WINDWARD_ADVANCED_WORDS, WINDWARD_WORD_BY_ID } from './windward-content.js';
import { awardWindward, collectWindwardWord, submitWindwardAnswer } from './windward-engine.js';
import { adaptiveWord } from './windward-learning.js';

export const ROOT_LIBRARY_CLUES = [
  {wordId:'en:windward:advanced:remember',prompt:'ประตูชั้นแรก: “จดจำ” ภาษาอังกฤษคืออะไร?'},
  {wordId:'en:windward:advanced:protect',prompt:'ประตูชั้นที่สอง: “ปกป้อง” ภาษาอังกฤษคืออะไร?'},
  {wordId:'en:windward:advanced:restore',prompt:'ประตูชั้นสุดท้าย: “ฟื้นฟู” ภาษาอังกฤษคืออะไร?'}
];
export const PHASE2_PLACES = [
  {id:'rpg-nemesis',x:-3,z:4,label:'เงาคำที่หลงลืม',kind:'monster',monster:'shadow'},
  {id:'rpg-lantern',x:0,z:10,label:'ผู้กลืนแสงโคมไฟ',kind:'monster',monster:'boss'}
];
export function getPhase2(state) {
  const raw=state.phase2&&typeof state.phase2==='object'?state.phase2:{};
  const practice=raw.practice;
  if(practice&&(!['meaning','recall','listening','sentence'].includes(practice.kind)||!Array.isArray(practice.questions)||practice.questions.length!==1||!WINDWARD_WORD_BY_ID.has(practice.questions[0]?.wordId)||!Array.isArray(practice.questions[0]?.choices)))raw.practice=null;
  raw.recent=(Array.isArray(raw.recent)?raw.recent:[]).filter(id=>WINDWARD_WORD_BY_ID.has(id)).slice(-3);
  return state.phase2=Object.assign(raw,{accepted:raw.accepted===true,nemesisWon:raw.nemesisWon===true,completed:raw.completed===true,
    secretStep:Math.min(3,Math.max(0,Math.floor(Number(raw.secretStep)||0))),secretRevision:Math.max(0,Math.floor(Number(raw.secretRevision)||0)),practiceSerial:Math.max(0,Math.floor(Number(raw.practiceSerial)||0))});
}
export function acceptPhase2(state) {
  const p=getPhase2(state);
  if(!state.rpg?.chapter?.completed||p.accepted||state.run||state.rpg?.battle)return false;
  p.accepted=true;return true;
}
export function phase2Progress(state) {
  const p=getPhase2(state),entries=WINDWARD_ADVANCED_WORDS.map(w=>state.collection[w.id]).filter(Boolean);
  const meaning=entries.filter(e=>e.meaning>0).length,recall=entries.filter(e=>e.recall>0).length,listening=entries.filter(e=>e.listening>0).length,use=entries.filter(e=>e.use>0).length;
  const quiet=state.mode==='quiet',languageReady=quiet?recall>=6&&use>=3:recall>=3&&listening>=3;
  return {...p,found:entries.length,meaning,recall,listening,use,quiet,languageReady,
    nemesisReady:p.accepted&&entries.length>=6&&meaning>=4,
    secretReady:p.accepted&&p.nemesisWon,
    bossReady:p.accepted&&p.nemesisWon&&p.secretStep===3&&languageReady};
}
export function studyPhase2Word(state,id,now=Date.now()) {
  if(!getPhase2(state).accepted||state.run||state.rpg?.battle||!WINDWARD_ADVANCED_WORDS.some(w=>w.id===id))return false;
  return collectWindwardWord(state,id,now);
}
export function startPhase2Practice(state,skill='recall',now=Date.now(),{scope='advanced'}={}) {
  const p=getPhase2(state);
  if(!p.accepted||!['meaning','recall','listening','sentence'].includes(skill)||(state.mode==='quiet'&&skill==='listening')||state.run||state.rpg?.battle||p.practice)return null;
  const bank=(scope==='all'?[...WINDWARD_WORD_BY_ID.values()]:WINDWARD_ADVANCED_WORDS).filter(w=>state.collection[w.id]);
  const word=adaptiveWord(state,bank,{skill:skill==='meaning'?'vocabulary':skill,turn:p.practiceSerial,history:p.recent||[],now});
  if(!word)return null;
  p.practiceSerial++;
  // Preserve the exact question across reload. Generated once, never at render.
  const others=WINDWARD_ADVANCED_WORDS.filter(w=>w.id!==word.id).slice(0,3);
  const choices=[word,...others].map(w=>({id:w.id,label:w.th}));
  choices.push(...choices.splice(0,p.practiceSerial%choices.length));
  const question={wordId:word.id,skill:skill==='meaning'?'echo':skill==='listening'?'listen':skill,target:skill==='sentence'?word.example:word.script,
    choices,correct:word.id,quiet:skill==='meaning',alternatives:[]};
  p.practice={id:`p2-${p.practiceSerial}`,index:0,revision:0,questions:[question],hinted:skill==='meaning'||skill==='sentence',feedback:null,kind:skill,scope};
  return p.practice;
}
export function phase2PracticeHint(state) {
  const run=getPhase2(state).practice;
  if(!run||run.feedback||state.run||state.rpg?.battle)return false;
  run.hinted=true;run.revealed=true;run.revision++;return true;
}
export function answerPhase2Practice(state,answer,{id,revision,now=Date.now()}={}) {
  const p=getPhase2(state),run=p.practice;
  if(!run||run.feedback||run.id!==id||run.revision!==revision||state.run||state.rpg?.battle)return null;
  const source=['meaning','listening'].includes(run.kind)?'choice':'typed';
  if(source==='choice'&&!run.questions[0].choices.some(c=>c.id===answer))return null;
  const isolated={...state,run};
  const result=submitWindwardAnswer(isolated,answer,source,{now});
  if(!result||result.ignored)return null;
  state.coins=isolated.coins;state.companionXp=isolated.companionXp;
  return result;
}
export function finishPhase2Practice(state) {
  const p=getPhase2(state),run=p.practice;
  if(!run?.feedback)return false;
  p.recent=[...(p.recent||[]),run.questions[0].wordId].slice(-3);p.practice=null;return true;
}
export function answerRootLibrary(state,answer,{revision,now=Date.now()}={}) {
  const p=getPhase2(state),progress=phase2Progress(state);
  if(!progress.secretReady||state.region!=='forest'||p.secretStep>=3||p.secretRevision!==revision||state.run||state.rpg?.battle||p.practice||!String(answer||'').trim())return null;
  const clue=ROOT_LIBRARY_CLUES[p.secretStep],word=WINDWARD_WORD_BY_ID.get(clue.wordId);
  collectWindwardWord(state,word.id,now);
  const run={id:`library-${revision}`,index:0,revision,questions:[{wordId:word.id,skill:'recall',target:word.script,alternatives:[],quiet:false}],hinted:false,feedback:null};
  const isolated={...state,run};
  const feedback=submitWindwardAnswer(isolated,answer,'typed',{now});
  state.coins=isolated.coins;state.companionXp=isolated.companionXp;p.secretRevision++;
  if(feedback.passed)p.secretStep++;
  let reward={xp:0,coins:0};
  if(p.secretStep===3){p.secretOpenedAt=now;reward=awardWindward(state,'phase2:root-library',15,12);
    if(!state.rpg.owned.includes('root-charm'))state.rpg.owned.push('root-charm');}
  return {...feedback,opened:p.secretStep===3,reward:{xp:feedback.reward.xp+reward.xp,coins:feedback.reward.coins+reward.coins}};
}
export function phase2QuestReward(state,now=Date.now()) {
  const p=getPhase2(state);
  if(!p.completed)return null;
  const reward=awardWindward(state,'phase2:quest',30,20);
  p.claimedAt ||= now;return reward;
}
