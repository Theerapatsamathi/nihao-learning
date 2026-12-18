import {WINDWARD_WORDS,WINDWARD_PHRASES,WINDWARD_WORD_BY_ID,WINDWARD_REGIONS} from './windward-content.js';
import {collectWindwardWord,awardWindward,windwardDay} from './windward-engine.js';

export const WORD_FISHING_SPOTS=[{id:'fishing-bank',x:3,z:1,label:'ท่าตกคำศัพท์',kind:'fishing'},{id:'fishing-pier',x:5,z:8,label:'บ่อตกคำสีทอง',kind:'fishing',golden:true}];
export function getWordFishing(state){
 const raw=state.wordFishing&&typeof state.wordFishing==='object'?state.wordFishing:{};
 const catches=Object.fromEntries(Object.entries(raw.catches||{}).filter(([id,n])=>WINDWARD_WORD_BY_ID.has(id)&&Number.isFinite(n)&&n>0));
 const pending=raw.pending&&WINDWARD_WORD_BY_ID.has(raw.pending.wordId)&&WINDWARD_REGIONS.some(r=>r.id===raw.pending.region)&&['waiting','question'].includes(raw.pending.phase)&&Number.isFinite(raw.pending.biteAt)?raw.pending:null;
 return state.wordFishing=Object.assign(raw,{casts:Number.isSafeInteger(raw.casts)&&raw.casts>=0?raw.casts:0,catches,pending,review:(Array.isArray(raw.review)?raw.review:[]).filter(id=>WINDWARD_WORD_BY_ID.has(id)).slice(-40)});
}
export function castWordLine(state,spotId,now=Date.now()){
 const fishing=getWordFishing(state),spot=WORD_FISHING_SPOTS.find(s=>s.id===spotId);
 if(!spot||fishing.pending)return null;
 const pool=spot.golden?WINDWARD_PHRASES.filter(w=>w.region===state.region):WINDWARD_WORDS.filter(w=>w.region===state.region);
 const review=pool.filter(w=>fishing.review.includes(w.id)||(state.collection[w.id]&&(state.collection[w.id].failures||state.collection[w.id].nextDue<=windwardDay(now))));
 const fresh=pool.filter(w=>!state.collection[w.id]);
 const choices=fishing.casts%3===2&&review.length?review:fresh.length?fresh:pool;
 const word=choices[fishing.casts%choices.length];
 fishing.casts++;
 fishing.pending={id:fishing.casts,wordId:word.id,region:state.region,spotId,phase:'waiting',biteAt:now+1600+(fishing.casts%4)*400,golden:Boolean(spot.golden)};
 return fishing.pending;
}
export function fishingPhase(state,now=Date.now()){
 const pending=getWordFishing(state).pending;
 if(!pending)return 'idle';
 return pending.phase==='question'?'question':now<pending.biteAt?'waiting':'bite';
}
export function reelWordLine(state,id,now=Date.now()){
 const fishing=getWordFishing(state),pending=fishing.pending;
 if(!pending||pending.id!==id||fishingPhase(state,now)!=='bite')return false;
 pending.phase='question';return true;
}
export function fishingQuestion(state){
 const pending=getWordFishing(state).pending;if(!pending||pending.phase!=='question')return null;
 const word=WINDWARD_WORD_BY_ID.get(pending.wordId),bank=[...WINDWARD_WORDS,...WINDWARD_PHRASES].filter(w=>w.region===pending.region&&w.id!==word.id&&w.th!==word.th);
 const others=[];for(const item of bank){if(!others.some(w=>w.th===item.th))others.push(item);if(others.length===3)break;}
 const choices=[word,...others],offset=pending.id%choices.length;
 return {word,choices:[...choices.slice(offset),...choices.slice(0,offset)],castId:pending.id,golden:pending.golden};
}
export function answerWordFishing(state,castId,answerId,now=Date.now()){
 const fishing=getWordFishing(state),pending=fishing.pending;
 if(!pending||pending.id!==castId||pending.phase!=='question')return null;
 const question=fishingQuestion(state);
 if(!question.choices.some(word=>word.id===answerId))return null;
 const passed=answerId===pending.wordId,word=question.word;
 let reward={xp:0,coins:0};
 if(passed){
  collectWindwardWord(state,word.id,now);const entry=state.collection[word.id];
  entry.meaning=(Number(entry.meaning)||0)+1;entry.updatedAt=now;
  entry.attempts=[...(entry.attempts||[]),{source:'choice',skill:'meaning',passed:true,at:now,context:'word-fishing'}].slice(-30);
  fishing.catches[word.id]=(fishing.catches[word.id]||0)+1;fishing.review=fishing.review.filter(id=>id!==word.id);
  reward=awardWindward(state,`fishing:first:${word.id}`,pending.golden?8:4,pending.golden?4:2);
 }else{
  fishing.review=[...new Set([...fishing.review,word.id])].slice(-40);
  if(state.collection[word.id]){state.collection[word.id].failures=(Number(state.collection[word.id].failures)||0)+1;state.collection[word.id].nextDue=windwardDay(now);state.collection[word.id].updatedAt=now;}
 }
 fishing.pending=null;
 return {passed,word,golden:pending.golden,reward,count:fishing.catches[word.id]||0};
}

export function wordHuntProgress(state,regionId){
 const bank=[...WINDWARD_WORDS,...WINDWARD_PHRASES].filter(w=>w.region===regionId);
 return {found:bank.filter(w=>state.collection[w.id]).length,total:bank.length,caught:bank.filter(w=>state.wordFishing?.catches?.[w.id]).length};
}
