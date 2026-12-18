import crypto from 'node:crypto';
import {normalizeWindward,collectWindwardWord,windwardDay} from '../src/features/month1/windward-engine.js';
import {WINDWARD_WORDS,WINDWARD_REGIONS} from '../src/features/month1/windward-content.js';
import {getWindwardRpg,rpgStats,RPG_GEAR,startRpgBattle,selectRpgSkill,answerRpgBattle,rpgUtilityAction,continueRpgBattle,claimRpgBattle,leaveRpgBattle,equipRpgItem,rpgUpgradeCost} from '../src/features/month1/windward-rpg.js';

export class WindwardFault extends Error{constructor(status,code,message,profile){super(message);Object.assign(this,{status,code,profile});}}
const fail=(code,message,status=400)=>{throw new WindwardFault(status,code,message);};
export const ONLINE_REGIONS=[{id:'village',xp:0},{id:'forest',xp:40},{id:'market',xp:100}];
export const ONLINE_SHOP=[{id:'branch-blade',price:12},{id:'moss-charm',price:10}];
const clone=value=>JSON.parse(JSON.stringify(value));
export function newOnlineCharacter(name,now){
 const state=normalizeWindward({region:'village',mode:'story'});getWindwardRpg(state);
 return {schema:1,name,revision:0,createdAt:new Date(now).toISOString(),updatedAt:new Date(now).toISOString(),state,receipts:[],audit:[],rewardDay:{day:windwardDay(now),wins:0},rate:{start:now,count:0}};
}
function fields(payload,allowed){if(!payload||typeof payload!=='object'||Array.isArray(payload)||Object.keys(payload).some(key=>!allowed.includes(key)))fail('INVALID_PAYLOAD','ข้อมูลคำสั่งไม่ถูกต้อง');}
const free=state=>{if(state.rpg.battle)fail('BATTLE_ACTIVE','จบหรือถอยจากการต่อสู้ก่อน');};
export function applyOnlineCommand(profile,type,payload,now){
 const s=profile.state;getWindwardRpg(s);
 if(profile.rewardDay.day!==windwardDay(now))profile.rewardDay={day:windwardDay(now),wins:0};
 switch(type){
  case 'word.discover':{
   fields(payload,['wordId']);free(s);const word=WINDWARD_WORDS.find(w=>w.id===payload.wordId);
   if(!word||word.region!==s.region||!ONLINE_REGIONS.some(r=>r.id===word.region))fail('WORD_LOCKED','คำนี้ยังไม่อยู่ในพื้นที่ที่กำลังสำรวจ');
   if(!collectWindwardWord(s,word.id,now))fail('ALREADY_DISCOVERED','เก็บคำนี้แล้ว');s.rpg.xp+=2;break;
  }
  case 'region.travel':{
   fields(payload,['region']);free(s);const region=ONLINE_REGIONS.find(r=>r.id===payload.region);
   if(!region||s.rpg.xp<region.xp)fail('REGION_LOCKED','EXP ยังไม่ถึงเกณฑ์พื้นที่นี้');s.region=region.id;break;
  }
  case 'battle.start':{
   fields(payload,[]);free(s);
   if(!startRpgBattle(s,'training',now))fail('BATTLE_UNAVAILABLE','ยังเริ่มการต่อสู้ไม่ได้');break;
  }
  case 'battle.skill':{
   fields(payload,['skill']);if(!['vocabulary','listening','speaking'].includes(payload.skill))fail('SKILL_INVALID','สกิลยังไม่พร้อมในตัวละครออนไลน์รุ่นนี้');
   if(!selectRpgSkill(s,payload.skill))fail('SKILL_UNAVAILABLE','เลือกสกิลไม่ได้ในเทิร์นนี้');break;
  }
  case 'battle.answer':{
   fields(payload,['battleId','battleRevision','answer']);const battle=s.rpg.battle;
   if(typeof payload.answer!=='string'||!payload.answer.trim()||payload.answer.length>400)fail('ANSWER_INVALID','กรุณาส่งคำตอบ 1–400 ตัวอักษร');
   // The server chooses the evidence source. A browser may not assert voice,
   // correctness, damage, health, XP, inventory, or reward amounts.
   const source=battle?.skill==='speaking'?'typed':'choice';
   const result=answerRpgBattle(s,payload.answer,source,{id:payload.battleId,revision:payload.battleRevision,now});
   if(!result||result.ignored)fail('STALE_ANSWER','คำถามเปลี่ยนแล้ว กรุณาโหลดการต่อสู้ล่าสุด',409);break;
  }
  case 'battle.utility':fields(payload,['action']);if(!rpgUtilityAction(s,payload.action))fail('ACTION_UNAVAILABLE','ใช้คำสั่งนี้ในเทิร์นนี้ไม่ได้');break;
  case 'battle.next':fields(payload,[]);if(!s.rpg.battle?.feedback||!continueRpgBattle(s))fail('NO_FEEDBACK','ตอบคำถามก่อนเริ่มเทิร์นถัดไป');break;
  case 'battle.retreat':fields(payload,[]);if(!s.rpg.battle)fail('NO_BATTLE','ไม่มีการต่อสู้ค้างอยู่');leaveRpgBattle(s);break;
  case 'battle.claim':{
   fields(payload,[]);const b=s.rpg.battle;if(!b||b.status!=='won')fail('NOT_WON','ยังรับรางวัลไม่ได้');
   if(profile.rewardDay.wins>=20){s.rpg.battle=null;break;}
   const first=!s.rewards[`rpg-loot:${b.region}:training`];
   if(!claimRpgBattle(s,now))fail('NO_REWARD','ยังรับรางวัลไม่ได้');
   if(!first){s.rpg.xp+=12;s.coins+=4;s.rpg.materials++;}
   profile.rewardDay.wins++;break;
  }
  case 'gear.buy':{
   fields(payload,['itemId']);free(s);const item=ONLINE_SHOP.find(g=>g.id===payload.itemId);
   if(!item||s.rpg.owned.includes(item.id)||s.coins<item.price)fail('PURCHASE_UNAVAILABLE','เหรียญไม่พอหรือมีอุปกรณ์นี้แล้ว');
   s.coins-=item.price;s.rpg.owned.push(item.id);break;
  }
  case 'gear.equip':fields(payload,['itemId']);if(!equipRpgItem(s,payload.itemId))fail('EQUIP_UNAVAILABLE','เปลี่ยนอุปกรณ์ไม่ได้');break;
  case 'gear.upgrade':{
   fields(payload,['itemId']);free(s);const item=RPG_GEAR.find(g=>g.id===payload.itemId),cost=rpgUpgradeCost(s,payload.itemId);
   if(!item||item.id==='traveller-stick'||!s.rpg.owned.includes(item.id)||cost.rank>=2||s.coins<cost.coins||s.rpg.materials<cost.materials)fail('UPGRADE_UNAVAILABLE','วัตถุดิบไม่พอหรือเสริมพลังสูงสุดแล้ว');
   s.coins-=cost.coins;s.rpg.materials-=cost.materials;s.rpg.upgrades[item.id]=cost.rank+1;break;
  }
  default:fail('UNKNOWN_COMMAND','ไม่รองรับคำสั่งนี้');
 }
 for(const entry of Object.values(s.collection)){entry.attempts=(entry.attempts||[]).slice(-8).map(a=>({...a,heard:String(a.heard||'').slice(0,120)}));}
 const cutoff=windwardDay(now-35*86400000);for(const key of Object.keys(s.rewards))if(key.startsWith('practice:')&&key.slice(9,19)<cutoff)delete s.rewards[key];
 return profile;
}
export function publicOnlineProfile(profile){
 const copy=clone(profile);return {schema:1,name:copy.name,revision:copy.revision,updatedAt:copy.updatedAt,state:copy.state,stats:rpgStats(copy.state),
  regions:ONLINE_REGIONS.map(r=>({...r,name:WINDWARD_REGIONS.find(w=>w.id===r.id).name,open:copy.state.rpg.xp>=r.xp})),shop:ONLINE_SHOP,winsToday:copy.rewardDay.wins};
}
function validateCommand(command){
 if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).some(k=>!['id','owner','revision','type','payload'].includes(k))||typeof command.owner!=='string'||!/^[a-zA-Z0-9_-]{16,80}$/.test(command.id||'')||!Number.isSafeInteger(command.revision)||command.revision<0||typeof command.type!=='string'||JSON.stringify(command).length>6000)fail('INVALID_COMMAND','รูปแบบคำสั่งไม่ถูกต้อง');
}
export function createWindwardAuthority({store,now=Date.now}){
 return {
  async read(uid){const record=await store.read(uid);return record?publicOnlineProfile(record.profile):null;},
  async execute(uid,command){
   validateCommand(command);const hash=crypto.createHash('sha256').update(JSON.stringify(command)).digest('hex');
   if(command.owner!==uid)fail('ACCOUNT_CHANGED','บัญชีเปลี่ยนระหว่างเล่น กรุณาโหลดตัวละครใหม่',403);
   for(let attempt=0;attempt<3;attempt++){
    const record=await store.read(uid),old=record?.profile;
    const receipt=old?.receipts.find(r=>r.id===command.id);
    if(receipt){if(receipt.hash!==hash)fail('ID_REUSED','รหัสคำสั่งนี้ใช้กับข้อมูลอื่นไปแล้ว',409);return {profile:publicOnlineProfile(old),duplicate:true};}
    if(command.revision!==(old?.revision||0))throw new WindwardFault(409,'REVISION_CONFLICT','มีข้อมูลใหม่จากอุปกรณ์อื่น กรุณาใช้ข้อมูลล่าสุด',old?publicOnlineProfile(old):null);
    const time=now();let next;
    if(command.type==='character.create'){
     fields(command.payload,['name']);if(old)throw new WindwardFault(409,'CHARACTER_EXISTS','บัญชีนี้มีตัวละครแล้ว',publicOnlineProfile(old));
     if(typeof command.payload.name!=='string')fail('NAME_INVALID','กรุณาระบุชื่อตัวละคร');const name=command.payload.name.trim();if(!name||name.length>24)fail('NAME_INVALID','ชื่อตัวละครต้องมี 1–24 ตัวอักษร');next=newOnlineCharacter(name,time);
    }else{if(!old)fail('NO_CHARACTER','กรุณาสร้างตัวละครออนไลน์ก่อน',404);next=clone(old);applyOnlineCommand(next,command.type,command.payload,time);}
    if(time-next.rate.start>=60000)next.rate={start:time,count:0};
    if(next.rate.count>=120)fail('RATE_LIMITED','ส่งคำสั่งถี่เกินไป รอสักครู่แล้วลองใหม่',429);
    next.rate.count++;next.revision=(old?.revision||0)+1;next.updatedAt=new Date(time).toISOString();
    next.receipts=[...(next.receipts||[]),{id:command.id,hash,revision:next.revision}].slice(-64);
    next.audit=[...(next.audit||[]),{id:command.id,type:command.type,revision:next.revision,at:time}].slice(-40);
    if(JSON.stringify(next).length>700000)fail('PROFILE_LIMIT','ข้อมูลตัวละครเกินขนาดที่รองรับ',413);
    if(await store.compareAndSet(uid,record?.etag||null,next))return {profile:publicOnlineProfile(next),duplicate:false};
   }
   fail('WRITE_CONFLICT','มีคำสั่งพร้อมกัน กรุณาโหลดข้อมูลล่าสุด',409);
  }
 };
}
