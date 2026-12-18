import {WINDWARD_WORDS} from './windward-content.js';
import {collectWindwardWord,awardWindward,normalizeWindwardAnswer} from './windward-engine.js';

const word = script => WINDWARD_WORDS.find(item=>item.script===script);
export const MAIL_CHAPTER = {
  title:'จดหมายที่ปลิวไปกับสายลม',
  stops:[
    {id:'mail-trail',x:-4,z:3,label:'รอยกระดาษ',kind:'mail',stage:1,icon:'trail'},
    {id:'mail-bridge',x:3,z:5,label:'ริบบิ้นที่สะพาน',kind:'mail',stage:2,icon:'bridge'},
    {id:'mail-bag',x:7,z:6,label:'กระเป๋าบุรุษไปรษณีย์',kind:'mail',stage:3,icon:'bag'}
  ],
  objectives:['คลิกมีราหน้าโรงแรมเพื่อรับจดหมายขอความช่วยเหลือ','ตามรอยกระดาษไปทางตะวันตกของแปลงผัก','หาริบบิ้นสีฟ้าที่สะพานกลางหมู่บ้าน','ข้ามสะพานไปหากระเป๋าใต้ต้นไม้ฝั่งตะวันออก','นำจดหมายกลับไปให้มีราที่โรงแรม','ส่งจดหมายแล้ว · ลูมิพร้อมเดินทางไปกับคุณ'],
  scenes:{
    1:{title:'รอยกระดาษในสวน',text:'ลมพัดกลีบดอกไม้ผ่านแปลงผัก คุณพบเศษซองที่เขียนว่า “Follow the path.” มีราบอกว่าจดหมายฉบับนี้มาจากเพื่อนที่หายไปนาน ลองอ่านรอยทางก่อนเดินต่อ',questions:[
      {word:'letter',prompt:'มีรา: “ฉันทำจดหมายหาย ช่วยหาที” สิ่งที่เราตามหาคืออะไร?',options:['letter','carrot','window'],answer:'letter',hint:'letter = จดหมาย'},
      {word:'path',prompt:'บนเศษซองเขียนว่า “Follow the path.” เราควรตามอะไร?',options:['ทางเดิน','หน้าต่าง','ห้องพัก'],answer:'ทางเดิน',hint:'path = ทางเดิน'},
      {word:'friend',prompt:'ด้านหลังซองมีคำว่า friend ใครน่าจะเป็นคนส่ง?',options:['เพื่อนของมีรา','ร้านขายขนมปัง','คนส่งพัสดุที่เราไม่รู้จัก'],answer:'เพื่อนของมีรา',hint:'friend = เพื่อน'}]},
    2:{title:'ข้อความบนริบบิ้นสีฟ้า',text:'ริบบิ้นติดอยู่กับราวสะพาน มีลายมือเล็ก ๆ ว่า “Follow me across the bridge.” อีกฝั่งมีรอยเท้าและแสงสีทองอยู่ใต้ต้นไม้ ลองไขคำใบ้ให้ครบก่อนข้ามไป',questions:[
      {word:'bridge',prompt:'ข้อความบอกให้ข้าม bridge สิ่งนี้คืออะไร?',options:['สะพาน','สวน','บ้าน'],answer:'สะพาน',hint:'bridge = สะพาน'},
      {word:'follow',prompt:'คำว่า follow ใน “Follow me” หมายถึงอะไร?',options:['ตามฉันมา','รออยู่ที่นี่','ปิดประตู'],answer:'ตามฉันมา',hint:'follow = ตาม'},
      {word:'path',prompt:'จากเบาะแส ควรไปทางไหนเพื่อหากระเป๋า?',options:['ข้ามสะพานไปฝั่งตะวันออก','ย้อนกลับไปโรงแรมทันที','เดินลงแม่น้ำ'],answer:'ข้ามสะพานไปฝั่งตะวันออก',hint:'ใช้สะพาน ทางฝั่งตะวันออกอยู่ขวามือ'}]},
    3:{title:'กระเป๋าใต้ต้นไม้',text:'ในกระเป๋ามีจดหมายสามฉบับ ใบหนึ่งเขียน “For Mira, from your friend.” คุณเก็บซองที่ถูกต้องได้ แต่สัตว์ตัวเล็กที่เฝ้ากระเป๋ายังไม่ไว้ใจ ต้องอธิบายว่าเราจะนำจดหมายไปส่ง',questions:[
      {word:'letter',prompt:'ควรหยิบซองไหน?',options:['For Mira, from your friend.','For Rowan, from the market.','For Kai, from the lake.'],answer:'For Mira, from your friend.',hint:'หาเจ้าของชื่อ Mira และผู้ส่ง friend'},
      {word:'deliver',prompt:'“Please deliver this letter.” ขอให้เราทำอะไร?',options:['นำจดหมายไปส่ง','ซ่อนจดหมาย','เปิดอ่านทุกฉบับ'],answer:'นำจดหมายไปส่ง',hint:'deliver = ส่งของ'},
      {word:'letter',prompt:'ทวนคำที่เพิ่งเก็บ: จดหมาย ภาษาอังกฤษคือคำไหน?',options:['letter','bridge','garden'],answer:'letter',hint:'คำนี้อยู่บนซองตั้งแต่เบาะแสแรก'}]},
    4:{title:'ส่งจดหมายถึงมือมีรา',text:'มีรายิ้มเมื่อเห็นซองจดหมาย “เพื่อนของฉันจะกลับมาในคืนงานโคมไฟ!” ลองฝึกพูดสามประโยคเพื่อเล่าเรื่องที่พบ ลูมิ ผู้เฝ้ากระเป๋าตัวน้อย กำลังฟังอยู่ข้าง ๆ',questions:[
      {word:'letter',prompt:'มีรา: “What did you find?” — คุณเจออะไร?',answer:'I found your letter.',alternatives:['I found the letter','I have your letter'],hint:'พูดตามได้: I found your letter.',voice:true},
      {word:'deliver',prompt:'บอกมีราว่าคุณมาส่งจดหมาย',answer:'I am here to deliver this letter.',alternatives:["I'm here to deliver this letter",'I came to deliver your letter'],hint:'พูดตามได้: I am here to deliver this letter.',voice:true},
      {word:'friend',prompt:'มีรา: “Would you like to be our friend?” — ตอบรับเป็นเพื่อน',answer:'Yes, I would like to be your friend.',alternatives:['Yes I want to be your friend','Yes let us be friends','Yes we can be friends'],hint:'พูดตามได้: Yes, I would like to be your friend.',voice:true}]}
  }
};

export function getMailQuest(state){
  const raw=state.mailQuest&&typeof state.mailQuest==='object'?state.mailQuest:{};
  const stage=Number.isInteger(raw.stage)&&raw.stage>=0&&raw.stage<=5?raw.stage:0;
  const turn=Number.isInteger(raw.turn)&&raw.turn>=0&&raw.turn<3?raw.turn:0;
  return state.mailQuest={...raw,stage,turn,attempts:Array.isArray(raw.attempts)?raw.attempts.slice(-60):[],spokenTurns:Array.isArray(raw.spokenTurns)?[...new Set(raw.spokenTurns.filter(x=>[0,1,2].includes(x)))]:[]};
}
export function mailPlaces(state){const quest=getMailQuest(state);return state.region==='village'?MAIL_CHAPTER.stops.filter(stop=>stop.stage<=quest.stage&&quest.stage<5):[];}
export function acceptMailQuest(state){const quest=getMailQuest(state);if(quest.stage!==0)return false;quest.stage=1;quest.turn=0;return true;}
export function rehearseMailQuest(state){const quest=getMailQuest(state);if(quest.stage!==5)return false;quest.stage=4;quest.turn=0;return true;}
export function answerMailQuest(state,answer,source,{stage,turn,now=Date.now()}={}){
  const quest=getMailQuest(state),scene=MAIL_CHAPTER.scenes[quest.stage],question=scene?.questions[quest.turn];
  if(!question||stage!==quest.stage||turn!==quest.turn||!['choice','typed','voice'].includes(source)||Boolean(question.voice)===(source==='choice'))return null;
  const normalized=normalizeWindwardAnswer(answer);
  const passed=question.voice?[question.answer,...(question.alternatives||[])].some(value=>normalizeWindwardAnswer(value)===normalized):answer===question.answer;
  quest.attempts.push({stage,turn,source,passed,at:now});quest.attempts=quest.attempts.slice(-60);
  if(!passed)return {passed:false,hint:question.hint,reward:{xp:0,coins:0}};
  const entryWord=word(question.word);collectWindwardWord(state,entryWord.id,now);
  const entry=state.collection[entryWord.id];
  if(source==='voice'){entry.spoken=(Number(entry.spoken)||0)+1;quest.spokenTurns=[...new Set([...quest.spokenTurns,turn])];}
  else if(source==='choice')entry.meaning=(Number(entry.meaning)||0)+1;
  entry.updatedAt=now;
  const oldStage=quest.stage;
  quest.turn++;
  if(quest.turn===3){quest.turn=0;quest.stage++;}
  let reward={xp:0,coins:0};
  if(quest.stage!==oldStage)reward=awardWindward(state,`mail-chapter:stage:${oldStage}`,oldStage===4?50:8,oldStage===4?25:3);
  if(quest.stage===5){quest.completedAt ||= now;quest.companion='lumi';state.npcDone.village=true;}
  return {passed:true,advanced:quest.stage!==oldStage,completed:quest.stage===5,reward};
}

export function mailQuestionWord(question){return word(question.word);}
