import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeWindward,isWindwardRegionOpen,collectWindwardWord,startWindwardBattle} from '../src/features/month1/windward-engine.js';
import {WINDWARD_WORDS,WINDWARD_WORD_BY_ID} from '../src/features/month1/windward-content.js';
import {CREATURES,RESOURCE_NODES} from '../src/features/month1/windward-expansion-content.js';
import {getExpansion,acceptExpansion,expansionPlaces,gatherExpansionResource,craftExpansionItem,plantExpansionCrop,worldWeather,currentWorldEvent,expansionProgress,startPersonalQuest,personalQuestProgress,claimPersonalQuest,startExpansionChallenge,hintExpansionChallenge,answerExpansionChallenge,advanceExpansionChallenge,leaveExpansionChallenge,creatureEvolutionProgress,evolveCreature,selectCreature,giveNpcGift,claimExpansionChapter} from '../src/features/month1/windward-expansion.js';
import {getWindwardRpg,rpgStats,startRpgBattle} from '../src/features/month1/windward-rpg.js';
import {findWindwardPath} from '../src/features/month1/windward-navigation.js';
import {requestWindwardNpcReply} from '../src/features/month1/windward-npc-ai.js';

const now=Date.parse('2026-12-04T06:00:00Z');
function setup(){const state=normalizeWindward({region:'lake',phase2:{accepted:true,completed:true},regionCleared:{forest:true,market:true},rpg:{xp:180,chapter:{accepted:true,completed:true}}});getWindwardRpg(state);assert.ok(acceptExpansion(state));return state;}
function reload(state){const s=normalizeWindward(JSON.parse(JSON.stringify(state)));getWindwardRpg(s);getExpansion(s);return s;}
function gatherAll(s,time=now){for(const node of RESOURCE_NODES){Object.assign(s,{x:node.x,z:node.z});assert.ok(gatherExpansionResource(s,node.id,time));}}
function finish(s,mode,target,time=now){assert.ok(startExpansionChallenge(s,mode,target,time));let result;while(s.phase3.challenge){const run=s.phase3.challenge,q=run.questions[run.index];assert.ok(answerExpansionChallenge(s,q.target,'typed',{id:run.id,revision:run.revision,now:time}).passed);result=advanceExpansionChallenge(s,time);}return result;}

test('Expansion migrates Phase 2 saves, preserves old progress, and keeps all new map points reachable',()=>{
 const blank=normalizeWindward();getWindwardRpg(blank);assert.equal(acceptExpansion(blank),false);
 const s=setup();s.phase3.resources.wood=2;s.collection[WINDWARD_WORDS[0].id]={seen:true,spoken:2};const restored=reload(s);
 assert.equal(restored.phase3.resources.wood,2);assert.equal(restored.collection[WINDWARD_WORDS[0].id].spoken,2);assert.ok(restored.phase2.completed);
 for(const region of ['lake','sanctuary']){s.region=region;for(const point of expansionPlaces(s))assert.ok(findWindwardPath({x:0,z:-1},point).length,point.id);}
 assert.equal(isWindwardRegionOpen(restored,'sanctuary'),false);
 restored.phase3.challenge={questions:[],mode:'unknown'};assert.equal(getExpansion(restored).challenge,null);assert.equal(restored.phase3.resources.wood,2);
});

test('Gathering requires proximity, pays once per Bangkok day and feeds real recipes without negative or duplicate spending',()=>{
 let s=setup();assert.equal(gatherExpansionResource(s,RESOURCE_NODES[0].id,now),null);gatherAll(s);assert.deepEqual(s.phase3.resources,{wood:3,fiber:2,herb:2,crystal:2});
 assert.equal(craftExpansionItem(s,'beacon'),false);assert.equal(s.phase3.resources.wood,3);
 s=reload(s);assert.equal(gatherExpansionResource(s,RESOURCE_NODES.at(-1).id,now),null);
 assert.ok(craftExpansionItem(s,'canoe'));assert.ok(isWindwardRegionOpen(s,'sanctuary'));assert.equal(craftExpansionItem(s,'canoe'),false);assert.equal(craftExpansionItem(s,'treat'),false);
 s.region='sanctuary';gatherAll(s);assert.ok(craftExpansionItem(s,'treat'));assert.equal(s.phase3.items.treat,1);assert.equal(s.phase3.resources.herb,2);assert.equal(s.phase3.resources.fiber,1);
});

test('Taming debits one treat, rejects empty and stale answers, retains exact paused questions and cannot overlap combat',()=>{
 let s=setup();s.phase3.items.treat=1;const run=startExpansionChallenge(s,'tame','sprig',now);assert.ok(run);assert.equal(s.phase3.items.treat,0);
 assert.equal(startExpansionChallenge(s,'tame','sprig',now),null);assert.equal(startRpgBattle(s,'training',now),null);assert.equal(startWindwardBattle(s,'echo',{now}),null);
 const token={id:run.id,revision:run.revision,now},q=run.questions[0];assert.equal(answerExpansionChallenge(s,'','typed',token),null);
 assert.ok(hintExpansionChallenge(s));assert.equal(answerExpansionChallenge(s,q.target,'typed',token),null);s=reload(s);
 assert.equal(s.phase3.challenge.questions[0].wordId,q.wordId);assert.ok(s.phase3.challenge.hinted);
 const fresh={id:run.id,revision:s.phase3.challenge.revision,now};assert.ok(answerExpansionChallenge(s,q.target,'typed',fresh).passed);assert.equal(s.collection[q.wordId].recall,undefined);
 assert.equal(answerExpansionChallenge(s,q.target,'typed',fresh),null);advanceExpansionChallenge(s,now);
 while(s.phase3.challenge){const r=s.phase3.challenge,q=r.questions[r.index];answerExpansionChallenge(s,q.target,'typed',{id:r.id,revision:r.revision,now});advanceExpansionChallenge(s,now);}
 assert.ok(s.phase3.creatures.sprig);assert.equal(s.phase3.activeCreature,'sprig');assert.equal(startExpansionChallenge(s,'tame','sprig',now),null);
 assert.equal(s.collection[q.wordId].spoken,undefined);
});

test('A wrong response cannot advance or complete a capture, and leaving does not erase learning or refund a used treat',()=>{
 const s=setup();s.phase3.items.treat=1;const r=startExpansionChallenge(s,'tame','sprig',now);
 const wrong=answerExpansionChallenge(s,'unrelated','typed',{id:r.id,revision:r.revision,now});assert.equal(wrong.passed,false);assert.ok(advanceExpansionChallenge(s,now).retry);assert.equal(r.index,0);assert.equal(s.phase3.creatures.sprig,undefined);
 assert.ok(r.hinted);assert.ok(answerExpansionChallenge(s,r.questions[0].target,'typed',{id:r.id,revision:r.revision,now}).passed);assert.equal(s.collection[r.questions[0].wordId].recall,undefined);
 const id=r.questions[0].wordId;assert.equal(s.collection[id].failures,1);assert.ok(leaveExpansionChallenge(s));assert.equal(s.phase3.items.treat,0);assert.equal(s.collection[id].failures,1);
});

test('Evolution requires the creature words, supported sentences, training and a crafted spark; active bonuses affect RPG stats',()=>{
 const s=setup();s.phase3.items.treat=1;const base=rpgStats(s);finish(s,'tame','sprig');assert.equal(rpgStats(s).defense,base.defense+1);assert.equal(evolveCreature(s,'sprig',now),false);
 finish(s,'train-sentence','sprig');assert.equal(creatureEvolutionProgress(s,'sprig').use,3);assert.equal(creatureEvolutionProgress(s,'sprig').recall,3);
 s.phase3.resources.crystal=2;s.phase3.resources.herb=1;assert.ok(craftExpansionItem(s,'spark'));assert.ok(evolveCreature(s,'sprig',now));assert.equal(rpgStats(s).defense,base.defense+3);assert.equal(s.phase3.items.spark,0);assert.equal(evolveCreature(s,'sprig',now),false);
 startRpgBattle(s,'training',now);assert.equal(selectCreature(s,'sprig'),false);
});

test('Crops survive an arbitrarily long absence, cannot harvest early, and pay exactly once after the language challenge',()=>{
 let s=setup();s.phase3.resources.herb=1;const crop=plantExpansionCrop(s,now);assert.ok(crop);assert.equal(plantExpansionCrop(s,now),null);assert.equal(startExpansionChallenge(s,'harvest',null,now+29999),null);
 s=reload(s);finish(s,'harvest',null,now+365*86400000);assert.equal(s.phase3.farm.crop,null);assert.equal(s.phase3.resources.herb,3);assert.equal(s.phase3.resources.fiber,1);assert.equal(startExpansionChallenge(s,'harvest',null,now+365*86400000),null);
});

test('NPC authored missions and gifts change trust once; daily event preserves its original reward date over midnight',()=>{
 let s=setup();finish(s,'npc','kai');assert.equal(s.phase3.relationships.kai.trust,2);assert.equal(startExpansionChallenge(s,'npc','kai',now),null);
 s.phase3.items.treat=2;assert.ok(giveNpcGift(s,'kai',now));assert.equal(giveNpcGift(s,'kai',now),false);assert.equal(s.phase3.items.treat,1);
 const late=Date.parse('2026-12-04T16:59:00Z');startExpansionChallenge(s,'event',null,late);const date=s.phase3.challenge.eventDay;s=reload(s);
 while(s.phase3.challenge){const r=s.phase3.challenge,q=r.questions[r.index];answerExpansionChallenge(s,q.target,'typed',{id:r.id,revision:r.revision,now:late+120000});advanceExpansionChallenge(s,late+120000);}
 assert.equal(date,'2026-12-04');assert.ok(s.phase3.events[date]);assert.ok(startExpansionChallenge(s,'event',null,late+120000));
 assert.ok(['เช้า','บ่าย','ค่ำ'].includes(worldWeather(now).period));assert.ok(currentWorldEvent(now).phrases.length);
});

test('Personal quests need fresh independent recall and the full chapter requires all world systems before one-time completion',()=>{
 let s=setup();gatherAll(s);craftExpansionItem(s,'canoe');s.region='sanctuary';gatherAll(s);craftExpansionItem(s,'treat');craftExpansionItem(s,'beacon');craftExpansionItem(s,'spark');s.region='lake';
 finish(s,'tame','sprig');finish(s,'train-sentence','sprig');assert.ok(evolveCreature(s,'sprig',now));finish(s,'npc','kai');finish(s,'event');assert.equal(claimExpansionChapter(s,now),null);
 const quest=startPersonalQuest(s,now);assert.ok(quest);assert.equal(personalQuestProgress(s).count,0);assert.equal(claimPersonalQuest(s),null);
 finish(s,'personal');assert.equal(personalQuestProgress(s).count,3);assert.ok(claimPersonalQuest(s).xp);assert.equal(claimPersonalQuest(s),null);
 assert.ok(expansionProgress(s).ready);const reward=claimExpansionChapter(s,now);assert.equal(reward.xp,45);assert.ok(s.decor.includes('terrarium'));s=reload(s);assert.equal(claimExpansionChapter(s,now),null);
});

test('NPC AI adapter uses the existing English Gemini endpoint and returns only display fields even if the model invents rewards',async()=>{
 const result=await requestWindwardNpcReply({npcId:'kai',message:'How can I help?',history:Array.from({length:4},(_,i)=>({role:i%2?'npc':'user',text:'A'.repeat(100)})),fetchImpl:async(url,options)=>{
  assert.equal(url,'/api/ai/speak');assert.equal(options.headers['X-Nihao-Course'],'en');const body=JSON.parse(options.body);assert.equal(body.course,'en');assert.ok(body.scenario.history.length<=4);assert.ok(JSON.stringify(body.scenario).length<=580);
  assert.equal(body.inventory,undefined);return {ok:true,json:async()=>({ok:true,reply:{hz:'We can repair the boat together.',th:'เราช่วยกันซ่อมเรือได้',correction:'',gold:999999,questComplete:true,goalsCompleted:[0,1]}})};
 }});assert.deepEqual(Object.keys(result).sort(),['correction','provider','text','translation']);assert.equal(result.provider,'gemini');
});

test('NPC AI failure, invalid output and cancellation do not produce a successful conversation',async()=>{
 await assert.rejects(requestWindwardNpcReply({npcId:'kai',message:'Hello',fetchImpl:async()=>({ok:false,status:429,json:async()=>({ok:false})})}),/โควตา/);
 await assert.rejects(requestWindwardNpcReply({npcId:'kai',message:'Hello',fetchImpl:async()=>({ok:true,json:async()=>({ok:true,reply:{hz:{gold:100},th:'bad'}})})}),/ไม่สมบูรณ์/);
 const c=new AbortController();c.abort();await assert.rejects(requestWindwardNpcReply({npcId:'kai',message:'Hello',signal:c.signal,fetchImpl:()=>assert.fail('must not send an aborted turn')}),/ยกเลิก/);
});
