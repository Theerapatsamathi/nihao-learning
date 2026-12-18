import {CREATURES,RESOURCE_NODES,RESOURCE_NAMES,RECIPES,WORLD_NPCS} from './windward-expansion-content.js';
import {WINDWARD_WORDS,WINDWARD_WORD_BY_ID} from './windward-content.js';
import {collectWindwardWord,isWindwardRegionOpen} from './windward-engine.js';
import {getExpansion,expansionBusy,acceptExpansion,expansionProgress,craftExpansionItem,plantExpansionCrop,worldWeather,currentWorldEvent,startPersonalQuest,personalQuestProgress,claimPersonalQuest,startExpansionChallenge,hintExpansionChallenge,answerExpansionChallenge,advanceExpansionChallenge,leaveExpansionChallenge,creatureEvolutionProgress,evolveCreature,selectCreature,giveNpcGift,claimExpansionChapter} from './windward-expansion.js';
import {requestWindwardNpcReply} from './windward-npc-ai.js';
import {wwEscape as esc} from './windward-panels.js';
import {windwardMonsterArt} from './windward-monster-art.js';

export function createWindwardExpansion({state,body,showPanel,save,refresh,travel,walk,close,back,listen,resumePrevious,npcProvider=requestWindwardNpcReply}){
 let tab='story',notice='',controller=null,epoch=0,timer=null,online=false;
 const persist=reward=>{save(reward||{xp:0,coins:0});refresh();};
 const cancel=()=>{epoch++;controller?.abort();controller=null;clearTimeout(timer);};
 const actionButton=(id,label,disabled=false)=>`<button type="button" data-p3-action="${id}" ${disabled?'disabled':''}>${label}</button>`;
 const tabs=[['story','การเดินทาง'],['creatures','เพื่อนร่วมทาง'],['people','ชาวบ้าน'],['craft','เวิร์กช็อป'],['garden','ชีวิตในสวน'],['library','สมุดภาคสนาม']];
 function open(next=tab){
  tab=next;const p=getExpansion(state),progress=expansionProgress(state),busy=expansionBusy(state)||Boolean(p.challenge);
  if(['library','creatures'].includes(tab)&&p.challenge&&!p.challenge.feedback){hintExpansionChallenge(state);persist();}
  let html='';
  if(tab==='story'){
   const weather=worldWeather(),personal=personalQuestProgress(state);
   const goals=[['ซ่อมเรือแคนู',Boolean(p.crafted.canoe)],['สำรวจเขตอนุรักษ์',p.visitedSanctuary],['ผูกมิตรกับมอน',progress.tamed>0],['วิวัฒนาการคู่หู',progress.evolved>0],['สร้างสายสัมพันธ์',progress.friends>0],['ช่วยเหตุการณ์',Object.keys(p.events).length>0],['โคมเรือนเพาะชำ',Boolean(p.crafted.beacon)],['เควสต์เฉพาะตัว',Boolean(p.personalQuest?.completed)]];
   html=`<div class="ww-p3-hero"><span>WINDWARD · WORLD EXPANSION</span><h4>บ้านของเพื่อนตัวน้อย</h4><p>หลังแสงกลับคืนสู่ตลาด ไคพบเรือเก่าที่พาไปยังเรือนเพาะชำร้าง เซจอยากให้ที่นั่นเป็นบ้านของสัตว์หลงทาง ลูมิชวนคุณเรียนรู้ภาษาใหม่ไปพร้อมเพื่อนร่วมทาง</p></div>${!p.accepted?`<p>จบบทคืนคำให้โคมไฟก่อน แล้วออกเดินทางต่อจากเซฟเดิมได้</p>${actionButton('accept','เริ่มบทบ้านของเพื่อนตัวน้อย',!state.phase2?.completed||busy)}`:`<p class="ww-p3-weather">${weather.period} · ${weather.weather} · ${weather.npcLine}</p><div class="ww-p2-milestones">${goals.map(([label,done])=>`<article class="${done?'is-earned':''}"><span>${label}</span><strong>${done?'สำเร็จ':'รอสำรวจ'}</strong></article>`).join('')}</div><p class="ww-p2-guidance">${p.completed?'เรือนเพาะชำกลับมามีชีวิตอีกครั้ง คู่หูและชาวบ้านจะจดจำการดูแลของคุณ':!p.crafted.canoe?'เริ่มที่ทะเลสาบ เก็บไม้ 3 และเส้นใย 2 แล้วซ่อมเรือในเวิร์กช็อป':!progress.tamed?'ทำขนมผูกมิตร แล้วพบสปริกที่ทะเลสาบ หรือเพื่อนตัวใหม่ในเขตอนุรักษ์':!progress.evolved?'ฝึกนึกคำของคู่หูครบ 3 คำและใช้ประโยค 2 คำ แล้วสร้างประกายวิวัฒนาการ':!progress.friends?'คุยกับไค เซจ หรือลิน แล้วช่วยภารกิจที่เขียนไว้เพื่อสร้างความไว้ใจ':!p.personalQuest?.completed?'รับเควสต์เฉพาะจุดอ่อน แล้วนำคำ 3 คำกลับมาใช้ด้วยตัวเอง':'ช่วยเหตุการณ์ประจำวันและสร้างโคมเรือนเพาะชำ เพื่อจบบท'}</p><div class="ww-p2-actions">${actionButton('travel:lake','ไปทะเลสาบ',busy)}${actionButton('travel:sanctuary','ไปเขตอนุรักษ์',busy||!isWindwardRegionOpen(state,'sanctuary'))}${actionButton('tab:craft','เตรียมของที่เวิร์กช็อป')}${actionButton('chapter',p.completed?'รับรางวัลบทแล้ว':'ส่งมอบบ้านให้คู่หู',busy||p.completed||!progress.ready)}</div><h4>เควสต์ที่ลูมิเลือกให้</h4>${personal?`<p>นึกคำที่เลือกหลังรับภารกิจ ${personal.count}/3 คำ · ${personal.quest.words.map(id=>esc(WINDWARD_WORD_BY_ID.get(id).th)).join(' · ')}</p><p>คำที่เคยทำได้แล้วต้องนึกผ่านอีกครั้งหลังรับภารกิจ ผลจากคำใบ้หรือเลือกตอบไม่เพิ่มความคืบหน้านี้</p>${actionButton('challenge:personal','ฝึกคำที่ลูมิเลือก',busy||personal.quest.completed)}${actionButton('personal-claim',personal.quest.completed?'ส่งเควสต์แล้ว':'ส่งเควสต์ · รับผลึก 2',busy||personal.count<3||personal.quest.completed)}`:actionButton('personal-start','รับเควสต์ตามจุดอ่อน',busy)}`}`;
  }else if(tab==='creatures'){
   html=`<h4>เพื่อนร่วมทางของคุณ</h4><p>ผูกมิตรด้วยขนมและภาษา ไม่มีการสุ่มจับหรือเสียเพื่อนเมื่อหยุดเล่น · ขนม ${p.items.treat} · ประกายวิวัฒนาการ ${p.items.spark}</p><div class="ww-p3-creature-grid">${CREATURES.map(c=>{const owned=p.creatures[c.id],e=creatureEvolutionProgress(state,c.id),here=state.region===c.region;return `<article class="ww-p3-creature ${owned?'is-earned':''}"><div class="ww-p3-portrait ${owned?.evolved?'is-evolved':''}">${windwardMonsterArt(c.art)}</div><small>${owned?.evolved?'วิวัฒนาการแล้ว':owned?'เป็นเพื่อนแล้ว':here?'พบได้ในพื้นที่นี้':'ยังไม่ได้พบ'}${p.activeCreature===c.id?' · ร่วมเดินทางอยู่':''}</small><h4>${owned?.evolved?c.evolved:c.name}</h4><p>${c.lore}</p><p>โบนัสเมื่อร่วมทาง: ${Object.entries(owned?.evolved?c.evolvedBonus:c.bonus).map(([key,n])=>`${({defense:'ป้องกัน',maxMp:'MP',maxHp:'HP'})[key]} +${n}`).join(' · ')}</p><p>คำประจำตัว: ${c.words.map(id=>esc(WINDWARD_WORD_BY_ID.get(id).script)).join(' · ')}</p>${!owned?actionButton(`challenge:tame:${c.id}`,'มอบขนมและผูกมิตร',!p.accepted||busy||!here||!p.items.treat):`<p>นึกเอง ${e.recall}/3 · ใช้ประโยค ${e.use}/2 · ฝึกด้วยกัน ${owned.trained} รอบ</p>${actionButton(`select:${c.id}`,p.activeCreature===c.id?'ร่วมทางอยู่':'ชวนร่วมทาง',busy||p.activeCreature===c.id)}${actionButton(`challenge:train-recall:${c.id}`,'ฝึกนึกคำ',busy||!here)}${actionButton(`challenge:train-sentence:${c.id}`,'ฝึกใช้ประโยค',busy||!here)}${actionButton(`evolve:${c.id}`,owned.evolved?'เติบโตเต็มที่แล้ว':'วิวัฒนาการ',busy||!e.ready)}`}${actionButton(`travel:${c.region}`,c.region==='lake'?'ไปทะเลสาบ':'ไปเขตอนุรักษ์',busy||!isWindwardRegionOpen(state,c.region))}</article>`;}).join('')}</div>`;
  }else if(tab==='people'){
   html=`<h4>คนที่เราพบระหว่างทาง</h4><p>ภารกิจที่เขียนไว้และของขวัญเพิ่มความไว้ใจ การคุยอิสระกับ AI ไม่ให้รางวัลหรือปลดล็อกความเชี่ยวชาญอัตโนมัติ</p><div class="ww-p2-tree">${WORLD_NPCS.map(n=>{const r=p.relationships[n.id],here=state.region===n.region;return `<article><div class="ww-p3-npc-icon">${windwardMonsterArt('npc')}</div><h4>${n.name}</h4><p>${n.role}</p><p>ความไว้ใจ ${r.trust}/10 · ${r.questDone?'ช่วยภารกิจแล้ว':'มีเรื่องอยากให้ช่วย'}</p>${actionButton(`chat:${n.id}`,'พูดคุย',!p.accepted||!here||busy)}${actionButton(`challenge:npc:${n.id}`,'ช่วยภารกิจ',!p.accepted||!here||busy||r.questDone)}${actionButton(`gift:${n.id}`,'มอบขนม · วันละ 1 ครั้ง',!p.accepted||!here||busy||!p.items.treat||r.trust>=10||r.giftDay===worldWeather().day)}${actionButton(`travel:${n.region}`,'ไปพบชาวบ้าน',busy||!isWindwardRegionOpen(state,n.region))}</article>`;}).join('')}</div>`;
  }else if(tab==='craft'){
   html=`<h4>เวิร์กช็อปริมทะเลสาบ</h4><div class="ww-p3-resource-bar">${Object.entries(RESOURCE_NAMES).map(([key,label])=>`<span>${label}<strong>${p.resources[key]}</strong></span>`).join('')}</div><p>เดินไปเก็บของจากจุดสำรวจ แต่ละจุดเก็บได้วันละครั้ง ของที่ปลูกไม่เหี่ยวเมื่อออกจากเกม</p><div class="ww-p2-tree">${RECIPES.map(r=>`<article><h4>${r.name}</h4><p>${r.description}${r.id==='beacon'?' · ติดตั้งได้ที่เขตอนุรักษ์เท่านั้น':''}</p><p>${Object.entries(r.cost).map(([key,n])=>`${RESOURCE_NAMES[key]} ${n}`).join(' · ')}</p><p>${r.once?(p.crafted[r.id]?'ทำสำเร็จแล้ว':'ทำได้ครั้งเดียว'):`ทำแล้ว ${p.crafted[r.id]} ชิ้น · มี ${p.items[r.id]} ชิ้น`}</p>${actionButton(`craft:${r.id}`,r.once&&p.crafted[r.id]?'ทำแล้ว':'ลงมือทำ',!p.accepted||busy||(r.id==='beacon'&&state.region!=='sanctuary')||(r.once&&p.crafted[r.id])||!Object.entries(r.cost).every(([key,n])=>p.resources[key]>=n))}</article>`).join('')}</div><h4>จุดเก็บวัตถุดิบ</h4><div class="ww-p2-actions">${RESOURCE_NODES.map(n=>actionButton(`walk:${n.id}`,`${n.label} · ${RESOURCE_NAMES[n.resource]}`,!p.accepted||busy||!['lake','sanctuary'].includes(state.region))).join('')}</div>${actionButton('travel:lake','ไปทะเลสาบ',busy)}`;
  }else if(tab==='garden'){
   const crop=p.farm.crop,word=crop&&WINDWARD_WORD_BY_ID.get(crop.wordId),wait=crop?Math.max(0,Math.ceil((crop.readyAt-Date.now())/1000)):0,event=currentWorldEvent();
   html=`<div class="ww-p3-hero is-garden"><span>GROW AT YOUR OWN PACE</span><h4>ชีวิตเล็ก ๆ ในสวน</h4><p>ปลูกสมุนไพรหนึ่งต้น แล้วกลับมาใช้คำภาษาอังกฤษตอนเก็บเกี่ยว พักเกมได้โดยไม่มีต้นไม้เหี่ยว</p></div>${crop?`<p>คำที่ปลูก: <strong lang="en">${esc(word.script)}</strong> · ${esc(word.th)}</p><p lang="en">${esc(word.example)}</p><p role="status">${wait?`ต้นอ่อนกำลังโต · อีก ${wait} วินาที`:'สมุนไพรพร้อมเก็บเกี่ยวแล้ว'}</p>${actionButton('challenge:harvest','เก็บเกี่ยวด้วยคำ',busy||wait>0||state.region!==crop.region)}${actionButton(`travel:${crop.region}`,'กลับไปที่แปลง',busy)}`:`<p>ใช้สมุนไพร 1 · รอ 30 วินาที · เก็บด้วยคำภาษา ได้สมุนไพร 3 และเส้นใย 1</p>${actionButton('plant','ปลูกสมุนไพร',!p.accepted||busy||!p.resources.herb||!['lake','sanctuary'].includes(state.region))}`}<h4>${event.title}</h4><p>${event.story}</p><p>${p.events[worldWeather().day]?'ช่วยเหตุการณ์วันนี้แล้ว พรุ่งนี้มีเรื่องใหม่ให้พบ':'ช่วยสถานการณ์ภาษา 2 ช่วง รับสมุนไพร 2 และผลึก 1'}</p>${actionButton('challenge:event','ช่วยเหตุการณ์วันนี้',!p.accepted||busy||Boolean(p.events[worldWeather().day])||!['lake','sanctuary'].includes(state.region))}`;
  }else{
   html=`<h4>สมุดภาคสนาม · เขตอนุรักษ์</h4><p>คำใหม่ 35 คำ พร้อมประโยคตัวอย่าง อ่านก่อนผูกมิตรหรือเก็บเกี่ยวได้ การเปิดสมุดระหว่างพักคำถามจะนับเป็นใช้คำช่วย</p><div class="ww-p2-fieldbook">${WINDWARD_WORDS.filter(w=>w.region==='sanctuary').map(w=>`<article><h4 lang="en">${esc(w.script)}</h4><p>${esc(w.th)}</p><p lang="en">${esc(w.example)}</p>${actionButton(`study:${w.id}`,state.collection[w.id]?'เก็บแล้ว':'เก็บคำ',!p.accepted||busy||Boolean(state.collection[w.id]))}${actionButton(`listen:${w.id}`,'ฟังตัวอย่าง',state.mode==='quiet')}</article>`).join('')}</div>`;
  }
  showPanel('โลกและคู่หู · Windward',`<div class="ww-phase2 ww-phase3"><nav class="ww-tab-row" aria-label="โลกและคู่หู">${tabs.map(([id,label])=>`<button type="button" data-p3-tab="${id}" aria-pressed="${tab===id}">${label}</button>`).join('')}</nav>${notice?`<p class="ww-p2-notice" role="status">${esc(notice)}</p>`:''}${html}<footer>${p.challenge?actionButton('resume','ต่อกิจกรรมที่พักไว้'):''}${expansionBusy(state)?actionButton('previous','ต่อกิจกรรมเดิมก่อน'):''}${actionButton('back','กลับแคมป์และทักษะ')}${actionButton('close','กลับไปสำรวจ')}</footer></div>`,'expansion');
  bind();
  if(tab==='garden'&&p.farm.crop&&p.farm.crop.readyAt>Date.now())timer=setTimeout(()=>{if(body.querySelector('.ww-phase3'))open('garden');},Math.min(30000,p.farm.crop.readyAt-Date.now()+100));
 }
 function challenge(){
  const run=getExpansion(state).challenge;if(!run){open();return;}
  const q=run.questions[run.index],word=WINDWARD_WORD_BY_ID.get(q.wordId),feedback=run.feedback;
  const title=run.mode==='tame'?'ค่อย ๆ ทำความรู้จัก':run.mode==='npc'?'คำขอของชาวบ้าน':run.mode==='harvest'?'คำที่เติบโตไปด้วยกัน':run.mode==='event'?'เรื่องเล่าระหว่างทาง':run.mode==='personal'?'คำที่ลูมิเลือกให้':'ฝึกภาษากับเพื่อนตัวน้อย';
  showPanel(title,`<div class="ww-phase2 ww-p3-challenge"><small>ช่วง ${run.index+1}/${run.questions.length} · ${q.skill==='sentence'?'ฝึกประโยคแบบมีตัวอย่าง':'พิมพ์ได้โดยไม่ต้องใช้ไมค์'}</small><h4>${esc(q.prompt)}</h4>${feedback?`<div class="ww-answer-feedback ${feedback.passed?'is-correct':''}" role="status"><h4>${feedback.passed?'เข้าใจกันแล้ว':'ค่อย ๆ ลองอีกครั้ง'}</h4><p lang="en">${esc(q.target)}</p><p>${esc(word.th)}</p><small>${feedback.hinted?'ใช้คำช่วย จึงไม่เพิ่มหลักฐานนึกคำเอง':'บันทึกหลักฐานตามทักษะแล้ว'} · พิมพ์ไม่เพิ่มผลการพูด</small>${actionButton('next',feedback.passed?run.index+1===run.questions.length?'จบกิจกรรม':'ช่วงถัดไป':'ลองอีกครั้ง')}</div>`:`${q.skill==='sentence'||run.revealed?`<p class="ww-p2-notice" lang="en">${esc(q.target)}</p>`:''}<form data-p3-answer-form><label>คำตอบภาษาอังกฤษ<input name="answer" aria-label="คำตอบกิจกรรมโลก" required autocomplete="off"></label><button type="submit">ส่งคำตอบ</button></form>${actionButton('hint','ดูคำช่วย')}`}${actionButton('pause','พักกิจกรรมนี้')}${actionButton('leave','ยุติกิจกรรมนี้')}</div>`,'expansion-challenge');
  const token={id:run.id,revision:run.revision};
  body.querySelector('[data-p3-answer-form]')?.addEventListener('submit',event=>{event.preventDefault();const feedback=answerExpansionChallenge(state,new FormData(event.currentTarget).get('answer'),'typed',token);if(feedback){persist(feedback.reward);challenge();}});bind();
 }
 function chat(id){
  const npc=WORLD_NPCS.find(n=>n.id===id),p=getExpansion(state);if(!npc||state.region!==npc.region||expansionBusy(state)||p.challenge){notice='เดินทางไปพบชาวบ้านก่อน';open('people');return;}
  const relationship=p.relationships[id];
  showPanel(`คุยกับ${npc.name}`,`<div class="ww-phase2 ww-p3-chat"><h4>${npc.name} · ความไว้ใจ ${relationship.trust}/10</h4><p lang="en">${npc.greeting}</p><p>${npc.translation}</p><div class="ww-p2-actions"><button type="button" data-p3-online aria-pressed="${online}">${online?'กลับไปใช้บทสนทนาฝึก':'เปลี่ยนเป็น AI (Gemini)'}</button></div><p>${online?'สนทนาอิสระผ่าน Gemini เดิมของแอป ใช้โควตา AI ของวันนี้':'โหมดฝึกใช้บทตอบที่เขียนไว้ ไม่ประเมินว่าระบบเข้าใจข้อความอิสระ'} · ภารกิจและรางวัลตัดสินจากกติกาเกมแยกกัน</p><div class="ww-p3-chat-log" aria-live="polite">${relationship.history.map(m=>`<article class="${m.role==='user'?'is-user':''}"><small>${m.role==='user'?'คุณ':npc.name}${m.provider==='gemini'?' · AI':m.role==='npc'?' · บทฝึก':''}</small><p lang="en">${esc(m.text)}</p>${m.translation?`<p>${esc(m.translation)}</p>`:''}${m.correction?`<small>${esc(m.correction)}</small>`:''}</article>`).join('')}</div><form data-p3-chat-form><label>ข้อความถึงชาวบ้าน<input name="message" maxlength="400" required autocomplete="off"></label><button type="submit">ส่งข้อความ</button></form><p data-p3-chat-status role="status"></p>${actionButton('tab:people','กลับสมุดชาวบ้าน')}</div>`,'expansion-chat');
  body.querySelector('[data-p3-online]').onclick=()=>{online=!online;chat(id);};
  body.querySelector('[data-p3-chat-form]').onsubmit=async event=>{
   event.preventDefault();if(controller)return;const text=String(new FormData(event.currentTarget).get('message')||'').trim();if(!text)return;
   controller=new AbortController();const token=epoch,status=body.querySelector('[data-p3-chat-status]'),button=event.currentTarget.querySelector('button');button.disabled=true;status.textContent=online?'กำลังคุยกับชาวบ้าน…':'กำลังเปิดบทสนทนาฝึก…';
   try{
    const reply=online?await npcProvider({npcId:id,message:text,history:getExpansion(state).relationships[id].history,signal:controller.signal}):{text:npc.offline,translation:npc.offlineTh,provider:'authored'};
    if(token!==epoch||!status.isConnected)return;
    const fresh=getExpansion(state).relationships[id];fresh.history=[...fresh.history,{role:'user',text},{role:'npc',text:reply.text,translation:reply.translation,correction:reply.correction||'',provider:reply.provider}].slice(-12);persist();chat(id);
   }catch(error){if(token===epoch&&status.isConnected){status.textContent=error.message||'AI ยังไม่พร้อม ใช้บทสนทนาฝึกแทนได้';button.disabled=false;}}
   finally{if(token===epoch)controller=null;}
  };bind();
 }
 function bind(){body.querySelectorAll('[data-p3-tab]').forEach(b=>b.onclick=()=>{notice='';open(b.dataset.p3Tab);});body.querySelectorAll('[data-p3-action]').forEach(b=>b.onclick=()=>action(b.dataset.p3Action));}
 function action(id){
  notice='';const [kind,value,target]=id.split(':');
  if(kind==='accept'){if(acceptExpansion(state)){persist();open('story');}return;}
  if(kind==='tab'){open(value);return;}
  if(kind==='travel'){if(travel(value))open();return;}
  if(kind==='walk'){const node=RESOURCE_NODES.find(n=>n.id===value);if(node){close();walk(node);}return;}
  if(kind==='craft'){if(craftExpansionItem(state,value)){persist();notice='ทำสำเร็จแล้ว วัตถุดิบถูกใช้ตามสูตร';open('craft');}return;}
  if(kind==='challenge'){if(startExpansionChallenge(state,value,target)){persist();challenge();}else{notice='ตรวจพื้นที่ วัตถุดิบ หรือกิจกรรมที่พักไว้ก่อนเริ่ม';open();}return;}
  if(kind==='select'){if(selectCreature(state,value)){persist();open('creatures');}return;}
  if(kind==='evolve'){if(evolveCreature(state,value)){persist();notice='คู่หูเติบโตจากสิ่งที่เรียนรู้ร่วมกันแล้ว!';open('creatures');}return;}
  if(kind==='gift'){if(giveNpcGift(state,value)){persist();notice='ชาวบ้านรับขนมแล้ว · ความไว้ใจ +1';open('people');}return;}
  if(kind==='chat'){chat(value);return;}
  if(kind==='plant'){if(plantExpansionCrop(state)){persist();open('garden');}return;}
  if(kind==='personal-start'){if(startPersonalQuest(state)){persist();open('story');}return;}
  if(kind==='personal-claim'){const reward=claimPersonalQuest(state);if(reward){persist(reward);notice='ส่งเควสต์แล้ว ได้ผลึก 2';open('story');}return;}
  if(kind==='chapter'){const reward=claimExpansionChapter(state);if(reward){persist(reward);notice='บ้านใหม่พร้อมแล้ว! ได้สวนขวดหิ่งห้อย 45 XP และ 30 เหรียญ';open('story');}return;}
  if(kind==='study'){const wordId=id.slice(6);if(!expansionBusy(state)&&!getExpansion(state).challenge&&collectWindwardWord(state,wordId)){persist();open('library');}return;}
  if(kind==='listen'){listen(WINDWARD_WORD_BY_ID.get(id.slice(7)).example);return;}
  if(kind==='hint'){if(hintExpansionChallenge(state)){persist();challenge();}return;}
  if(kind==='next'){const result=advanceExpansionChallenge(state);if(result){persist(result.reward);if(result.completed){notice=result.message;open();}else challenge();}return;}
  if(kind==='resume'){challenge();return;}
  if(kind==='pause'){persist();open();return;}
  if(kind==='leave'){leaveExpansionChallenge(state);persist();notice='เก็บผลฝึกไว้แล้ว ขนมที่มอบไปไม่คืนเมื่อยุติการผูกมิตร';open();return;}
  if(kind==='previous'){resumePrevious();return;}
  if(kind==='back'){back();return;}
  if(kind==='close')close();
 }
 return {open,challenge,chat,cancel};
}
