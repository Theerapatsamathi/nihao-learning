import {CREATURES,RESOURCE_NODES,RECIPES,WORLD_NPCS,WORLD_EVENTS} from './windward-expansion-content.js';
import {WINDWARD_WORD_BY_ID,WINDWARD_WORDS} from './windward-content.js';
import {collectWindwardWord,submitWindwardAnswer,awardWindward,windwardDay} from './windward-engine.js';
import {adaptiveWord} from './windward-learning.js';

const integer=value=>Number.isFinite(Number(value))?Math.max(0,Math.floor(Number(value))):0;
const object=value=>value&&typeof value==='object'&&!Array.isArray(value)?value:{};
const hourFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Bangkok',hour:'2-digit',hour12:false});
export function getExpansion(state){
 const p=object(state.phase3);
 p.accepted=p.accepted===true;p.completed=p.completed===true;p.serial=integer(p.serial);
 p.resources=Object.fromEntries(['wood','fiber','herb','crystal'].map(id=>[id,integer(p.resources?.[id])]));
 p.crafted=Object.fromEntries(RECIPES.map(r=>[r.id,integer(p.crafted?.[r.id])]));
 p.visitedSanctuary=p.visitedSanctuary===true||Boolean(p.accepted&&p.crafted.canoe&&state.region==='sanctuary');
 p.items=Object.fromEntries(['treat','spark'].map(id=>[id,integer(p.items?.[id])]));
 p.creatures=Object.fromEntries(Object.entries(object(p.creatures)).filter(([id])=>CREATURES.some(c=>c.id===id)).map(([id,c])=>[id,{...object(c),evolved:c?.evolved===true,trained:integer(c?.trained)}]));
 p.activeCreature=p.creatures[p.activeCreature]?p.activeCreature:null;
 p.relationships=Object.fromEntries(WORLD_NPCS.map(n=>{const r=object(p.relationships?.[n.id]);return[n.id,{...r,trust:Math.min(10,integer(r.trust)),questDone:r.questDone===true,history:(Array.isArray(r.history)?r.history:[]).filter(m=>m&&['user','npc'].includes(m.role)&&typeof m.text==='string').slice(-12).map(m=>({...m,text:m.text.slice(0,700)}))}];}));
 p.gathered=object(p.gathered);p.events=object(p.events);p.farm=object(p.farm);p.farm.serial=integer(p.farm.serial);
 if(p.farm.crop&&(!Number.isFinite(p.farm.crop.readyAt)||!WINDWARD_WORD_BY_ID.has(p.farm.crop.wordId)))p.farm.crop=null;
 const challenge=p.challenge;
 if(challenge&&(!['tame','train-recall','train-sentence','npc','event','harvest','personal'].includes(challenge.mode)||typeof challenge.id!=='string'||!Number.isInteger(challenge.revision)||!Array.isArray(challenge.questions)||!challenge.questions.length||!challenge.questions.every(q=>q&&WINDWARD_WORD_BY_ID.has(q.wordId)&&['recall','sentence','roleplay'].includes(q.skill)&&typeof q.target==='string')||!Number.isInteger(challenge.index)||challenge.index<0||challenge.index>=challenge.questions.length))p.challenge=null;
 return state.phase3=p;
}
export const expansionBusy=state=>Boolean(state.run||state.rpg?.battle||state.phase2?.practice);
export function acceptExpansion(state){const p=getExpansion(state);if(p.accepted||!state.phase2?.completed||expansionBusy(state))return false;p.accepted=true;return true;}
export function expansionPlaces(state){
 if(!state.phase3?.accepted)return [];
 const places=[];
 if(['lake','sanctuary'].includes(state.region))places.push(...RESOURCE_NODES, {id:'p3-garden',x:-2,z:2,label:'แปลงเพาะสมุนไพร',kind:'farm'}, {id:'p3-event',x:-5,z:4,label:'เรื่องราวประจำวัน',kind:'event'});
 for(const c of CREATURES.filter(c=>c.region===state.region))places.push({id:`p3-creature:${c.id}`,x:c.id==='sprig'?-3:c.id==='glimmer'?6:-4,z:c.id==='sprig'?6:c.id==='glimmer'?6:8,label:c.name,kind:'monster',monster:c.art});
 return places;
}
export function gatherExpansionResource(state,nodeId,now=Date.now()){
 const p=getExpansion(state),node=RESOURCE_NODES.find(n=>n.id===nodeId),key=`${windwardDay(now)}:${state.region}:${nodeId}`;
 if(!p.accepted||expansionBusy(state)||p.challenge||!['lake','sanctuary'].includes(state.region)||!node||Math.hypot((state.x??0)-node.x,(state.z??0)-node.z)>1.2||p.gathered[key])return null;
 p.gathered[key]=true;p.resources[node.resource]++;
 const oldest=windwardDay(now-35*86400000);for(const old of Object.keys(p.gathered))if(old.slice(0,10)<oldest)delete p.gathered[old];
 return {resource:node.resource,amount:1};
}
export function craftExpansionItem(state,id){
 const p=getExpansion(state),recipe=RECIPES.find(r=>r.id===id);
 if(!p.accepted||expansionBusy(state)||p.challenge||!recipe||(id==='beacon'&&state.region!=='sanctuary')||(recipe.once&&p.crafted[id])||!Object.entries(recipe.cost).every(([key,n])=>p.resources[key]>=n))return false;
 for(const [key,n]of Object.entries(recipe.cost))p.resources[key]-=n;
 p.crafted[id]++;if(id in p.items)p.items[id]++;return true;
}
export function plantExpansionCrop(state,now=Date.now()){
 const p=getExpansion(state);
 if(!p.accepted||expansionBusy(state)||p.challenge||p.farm.crop||!['lake','sanctuary'].includes(state.region)||p.resources.herb<1)return null;
 p.resources.herb--;p.farm.serial++;
 const bank=WINDWARD_WORDS.filter(w=>w.region==='sanctuary'),word=bank[(p.farm.serial-1)%bank.length];collectWindwardWord(state,word.id,now);
 p.farm.crop={id:p.farm.serial,region:state.region,wordId:word.id,plantedAt:now,readyAt:now+30000};return p.farm.crop;
}
export function worldWeather(now=Date.now()){
 const day=windwardDay(now),hour=Number(hourFormatter.format(now));
 const seed=[...day].reduce((sum,c)=>sum+c.charCodeAt(0),0);
 return {day,period:hour<12?'เช้า':hour<18?'บ่าย':'ค่ำ',weather:['ลมอ่อน','หมอกบาง','แสงหิ่งห้อย'][seed%3],npcLine:hour<12?'ชาวบ้านกำลังเตรียมสวน':hour<18?'ชาวบ้านพักพูดคุยใต้ร่มไม้':'ชาวบ้านกำลังจัดโคมไฟ'};
}
export function currentWorldEvent(now=Date.now()){const key=windwardDay(now);return WORLD_EVENTS[[...key].reduce((sum,c)=>sum+c.charCodeAt(0),0)%WORLD_EVENTS.length];}
export function expansionProgress(state){
 const p=getExpansion(state),creatures=Object.values(p.creatures),friends=Object.values(p.relationships).filter(r=>r.trust>=2).length;
 return {accepted:p.accepted,completed:p.completed,tamed:creatures.length,evolved:creatures.filter(c=>c.evolved).length,friends,
  ready:Boolean(p.accepted&&p.visitedSanctuary&&p.crafted.canoe&&p.crafted.beacon&&creatures.length&&creatures.some(c=>c.evolved)&&friends&&Object.keys(p.events).length&&p.personalQuest?.completed)};
}
export function startPersonalQuest(state,now=Date.now()){
 const p=getExpansion(state);if(!p.accepted||p.personalQuest||expansionBusy(state)||p.challenge)return null;
 let bank=Object.keys(state.collection).map(id=>WINDWARD_WORD_BY_ID.get(id)).filter(Boolean);
 if(bank.length<3){for(const w of WINDWARD_WORDS.filter(w=>w.region==='sanctuary').slice(0,3))collectWindwardWord(state,w.id,now);bank=Object.keys(state.collection).map(id=>WINDWARD_WORD_BY_ID.get(id)).filter(Boolean);}
 const words=[];while(words.length<3){const w=adaptiveWord(state,bank.filter(w=>!words.includes(w.id)),{skill:'recall',now});if(!w)break;words.push(w.id);}
 p.personalQuest={words,baseline:Object.fromEntries(words.map(id=>[id,integer(state.collection[id].recall)])),startedAt:now,completed:false};return p.personalQuest;
}
export function personalQuestProgress(state){const quest=getExpansion(state).personalQuest;return quest?{quest,count:quest.words.filter(id=>integer(state.collection[id]?.recall)>quest.baseline[id]).length}:null;}
export function claimPersonalQuest(state){const p=getExpansion(state),progress=personalQuestProgress(state);if(!progress||progress.count<3||p.personalQuest.completed)return null;p.personalQuest.completed=true;p.resources.crystal+=2;return awardWindward(state,'phase3:personal',12,8);}
const phrase=index=>`en:windward:phrase:sanctuary:${index}`;
export function startExpansionChallenge(state,mode,targetId,now=Date.now()){
 const p=getExpansion(state);if(!p.accepted||p.challenge||expansionBusy(state))return null;
 let ids=[],skill='recall',extra={};
 if(['tame','train-recall','train-sentence'].includes(mode)){
  const c=CREATURES.find(c=>c.id===targetId);if(!c||state.region!==c.region)return null;
  if(mode==='tame'){if(p.creatures[c.id]||p.items.treat<1)return null;p.items.treat--;}
  else if(!p.creatures[c.id])return null;
  ids=c.words;skill=mode==='train-sentence'?'sentence':'recall';
 }else if(mode==='npc'){
  const npc=WORLD_NPCS.find(n=>n.id===targetId);if(!npc||npc.region!==state.region||p.relationships[npc.id].questDone)return null;
  ids=npc.questWords.map(phrase);skill='roleplay';
 }else if(mode==='event'){
  const event=currentWorldEvent(now),key=windwardDay(now);
  if(!['lake','sanctuary'].includes(state.region)||p.events[key])return null;
  ids=event.phrases.map(phrase);skill='roleplay';targetId=event.id;extra.eventDay=key;
 }else if(mode==='harvest'){
  const crop=p.farm.crop;if(!crop||now<crop.readyAt||state.region!==crop.region)return null;
  ids=[crop.wordId];extra.cropId=crop.id;
 }else if(mode==='personal'){
  const progress=personalQuestProgress(state);if(!progress||progress.quest.completed)return null;ids=progress.quest.words;
 }else return null;
 const questions=ids.map(id=>{const w=WINDWARD_WORD_BY_ID.get(id);collectWindwardWord(state,id,now);
  return {wordId:id,skill,target:skill==='sentence'?w.example:w.script,alternatives:skill==='roleplay'?w.alternatives||[]:[],prompt:skill==='roleplay'?w.prompt:w.th,quiet:false};});
 p.serial++;
 return p.challenge={id:`expansion-${p.serial}`,mode,targetId,index:0,revision:0,questions,feedback:null,hinted:skill==='sentence',revealed:false,...extra};
}
export function hintExpansionChallenge(state){const run=getExpansion(state).challenge;if(!run||run.feedback||expansionBusy(state))return false;run.hinted=true;run.revealed=true;run.revision++;return true;}
export function answerExpansionChallenge(state,answer,source='typed',{id,revision,now=Date.now()}={}){
 const p=getExpansion(state),run=p.challenge;
 if(!run||run.feedback||expansionBusy(state)||run.id!==id||run.revision!==revision||!['typed','voice'].includes(source)||(source==='voice'&&state.mode==='quiet'))return null;
 const isolated={...state,run};const result=submitWindwardAnswer(isolated,answer,source,{now});if(!result||result.ignored)return null;
 state.coins=isolated.coins;state.companionXp=isolated.companionXp;return result;
}
export function advanceExpansionChallenge(state,now=Date.now()){
 const p=getExpansion(state),run=p.challenge;if(!run?.feedback||expansionBusy(state))return null;
 if(!run.feedback.passed){run.feedback=null;run.hinted=true;run.revealed=true;run.revision++;return {retry:true};}
 run.index++;run.revision++;run.feedback=null;run.revealed=false;
 if(run.index<run.questions.length){run.hinted=run.questions[run.index].skill==='sentence';return {next:true};}
 let reward={xp:0,coins:0},message='บันทึกผลฝึกแล้ว';
 if(run.mode==='tame'){
  p.creatures[run.targetId] ||= {tamedAt:now,evolved:false,trained:0};p.activeCreature ||= run.targetId;
  reward=awardWindward(state,`phase3:tame:${run.targetId}`,15,6);message='ได้เพื่อนร่วมทางใหม่แล้ว';
 }else if(run.mode.startsWith('train-')){p.creatures[run.targetId].trained++;message='คู่หูจดจำช่วงเวลาที่ฝึกด้วยกันแล้ว';}
 else if(run.mode==='npc'){const r=p.relationships[run.targetId];r.questDone=true;r.trust=Math.min(10,r.trust+2);reward=awardWindward(state,`phase3:npc:${run.targetId}`,12,8);message='ช่วยชาวบ้านสำเร็จ · สายสัมพันธ์ +2';}
 else if(run.mode==='event'){
  if(!p.events[run.eventDay]){p.events[run.eventDay]=run.targetId;p.resources.herb+=2;p.resources.crystal++;}
  reward=awardWindward(state,`phase3:event:${run.eventDay}`,8,4);message='ช่วยเหตุการณ์สำเร็จ · ได้สมุนไพร 2 และผลึก 1';
 }else if(run.mode==='harvest'&&p.farm.crop?.id===run.cropId){p.farm.crop=null;p.resources.herb+=3;p.resources.fiber++;message='เก็บเกี่ยวสมุนไพร 3 และเส้นใย 1';}
 p.challenge=null;return {completed:true,reward,message};
}
export function leaveExpansionChallenge(state){const p=getExpansion(state);if(!p.challenge)return false;p.challenge=null;return true;}
export function creatureEvolutionProgress(state,id){
 const p=getExpansion(state),c=CREATURES.find(c=>c.id===id),owned=p.creatures[id];
 const recall=c?c.words.filter(id=>state.collection[id]?.recall>0).length:0,use=c?c.words.filter(id=>state.collection[id]?.use>0).length:0;
 return {recall,use,ready:Boolean(owned&&!owned.evolved&&owned.trained>0&&recall===3&&use>=2&&p.items.spark>0)};
}
export function evolveCreature(state,id,now=Date.now()){
 const p=getExpansion(state);if(expansionBusy(state)||p.challenge||!creatureEvolutionProgress(state,id).ready)return false;
 p.items.spark--;p.creatures[id].evolved=true;p.creatures[id].evolvedAt=now;return true;
}
export function selectCreature(state,id){const p=getExpansion(state);if(expansionBusy(state)||p.challenge||!p.creatures[id])return false;p.activeCreature=id;return true;}
export function expansionCompanionBonus(state){const p=getExpansion(state),c=CREATURES.find(c=>c.id===p.activeCreature);return c?(p.creatures[c.id].evolved?c.evolvedBonus:c.bonus):{};}
export function giveNpcGift(state,id,now=Date.now()){
 const p=getExpansion(state),npc=WORLD_NPCS.find(n=>n.id===id),r=p.relationships[id],day=windwardDay(now);
 if(!p.accepted||expansionBusy(state)||p.challenge||!npc||state.region!==npc.region||p.items.treat<1||r.giftDay===day||r.trust>=10)return false;
 p.items.treat--;r.giftDay=day;r.trust++;return true;
}
export function claimExpansionChapter(state,now=Date.now()){
 const p=getExpansion(state);if(p.completed||!expansionProgress(state).ready||expansionBusy(state)||p.challenge)return null;
 p.completed=true;p.completedAt=now;if(!state.decor.includes('terrarium'))state.decor.push('terrarium');
 return awardWindward(state,'phase3:chapter',45,30);
}
