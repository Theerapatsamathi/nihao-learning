import {RPG_GEAR,RPG_ENCOUNTERS,RPG_SKILLS,getWindwardRpg,rpgStats,forestChapterProgress,acceptForestChapter,equipRpgItem,startRpgBattle,selectRpgSkill,rpgWeakness,rpgIntent,rpgUtilityAction,answerRpgBattle,continueRpgBattle,claimRpgBattle,leaveRpgBattle} from './windward-rpg.js';
import {WINDWARD_WORD_BY_ID} from './windward-content.js';
import {wwEscape as esc} from './windward-panels.js';
import {windwardMonsterArt} from './windward-monster-art.js';
import {startWindwardVoice,windwardVoiceSupported} from './windward-voice.js';

export function createWindwardRpg({state,body,showPanel,close,save,refresh,listen,stopSpeech,travelForest,openMap,openMail,resumeLegacy,openPhase2,celebrate}){
 let voice=null,epoch=0;
 const cancelVoice=()=>{epoch++;voice?.cancel();voice=null;};
 const saved=reward=>{save(reward||{xp:0,coins:0});refresh();};
 function camp(){
  const rpg=getWindwardRpg(state),stats=rpgStats(state),p=forestChapterProgress(state);
  showPanel('ลูมิกับเสียงที่หายไปในป่า',`<div class="ww-rpg-camp"><button type="button" data-rpg-phase2>เส้นทางทักษะและบทคืนคำให้โคมไฟ</button><small>บทผจญภัยถัดจากจดหมายหาย · เล่นต่อจากเดิมได้</small><h4>${p.completed?'เสียงของป่ากลับมาแล้ว':p.accepted?'ช่วยลูมิตามหาเสียงของป่า':'ลูมิได้ยินเสียงขอความช่วยเหลือ'}</h4><p>${p.completed?'มีราจำได้ว่าคุณช่วยลูมิไว้ ผู้พิทักษ์มอบดาบเสียงสะท้อน และเส้นทางสู่ตลาดโคมไฟเปิดแล้ว':p.accepted?'รอยอักษรในป่ากำลังเลือนหาย ช่วยสำรวจคำศัพท์ เอาชนะผู้เฝ้าทางทั้งสอง แล้วไปหาผู้พิทักษ์ทางเหนือ':'มีรา: “ลูมิตามเธอมาจากป่ากระซิบ มันบอกว่ามีใครบางคนขโมยเสียงของป่า ช่วยพามันกลับไปตามหาต้นตอได้ไหม?”'}</p><div class="ww-rpg-milestones"><span>คำในป่า ${Math.min(3,p.found)}/3</span><span>ผู้เฝ้าทาง ${p.scouts}/2</span><span>ผู้พิทักษ์ ${p.completed?'✓':p.bossReady?'พร้อมท้าทาย':'รอเบาะแส'}</span></div>${!p.accepted?`<button type="button" data-rpg-accept ${state.mailQuest?.completedAt?'':'disabled'}>รับภารกิจเสียงจากป่า</button>${!state.mailQuest?.completedAt?'<p>ส่งจดหมายให้มีราและรับลูมิเป็นคู่หูก่อน</p>':''}`:`<button type="button" data-rpg-forest>${state.region==='forest'?'ดูจุดสำรวจและมอนในป่า':'เดินทางเข้าป่ากระซิบ'}</button>`}<section class="ww-rpg-pack"><h4>นักเดินทาง Lv.${stats.level}</h4><p>EXP ตัวละคร ${stats.xp} · ระดับถัดไป ${stats.nextLevel} EXP · HP ${stats.maxHp} · MP ${stats.maxMp}</p><p>โจมตี ${stats.attack} · ป้องกัน ${stats.defense} · วัตถุดิบใบแสง ${rpg.materials}</p><small>เลเวลและอุปกรณ์เป็นความก้าวหน้าในเกม ผลภาษายังคงแยกตามทักษะ</small>${RPG_GEAR.filter(item=>rpg.owned.includes(item.id)).map(item=>`<article><div><strong>${esc(item.name)}</strong><small>${esc(item.description)}</small></div><button type="button" data-rpg-equip="${item.id}" ${rpg.battle||Object.values(rpg.equipped).includes(item.id)?'disabled':''}>${Object.values(rpg.equipped).includes(item.id)?'สวมใส่อยู่':'สวมใส่'}</button></article>`).join('')}</section>${rpg.battle?'<button type="button" data-rpg-resume>ต่อการต่อสู้ที่ค้าง</button>':''}${state.run?'<button type="button" data-rpg-legacy>ต่อการต่อสู้เดิมก่อน</button>':''}<button type="button" data-rpg-mail>คุยเรื่องจดหมายกับมีรา</button><button type="button" data-rpg-close>กลับไปสำรวจ</button></div>`,'rpg');
  body.querySelector('[data-rpg-phase2]')?.addEventListener('click',openPhase2);
  body.querySelector('[data-rpg-close]').onclick=close;
  body.querySelector('[data-rpg-mail]').onclick=openMail;
  body.querySelector('[data-rpg-accept]')?.addEventListener('click',()=>{if(acceptForestChapter(state)){saved();camp();}});
  body.querySelector('[data-rpg-forest]')?.addEventListener('click',()=>{if(state.region==='forest')openMap();else{close();travelForest();}});
  body.querySelectorAll('[data-rpg-equip]').forEach(button=>button.onclick=()=>{if(equipRpgItem(state,button.dataset.rpgEquip)){saved();camp();}});
  body.querySelector('[data-rpg-resume]')?.addEventListener('click',render);
  body.querySelector('[data-rpg-legacy]')?.addEventListener('click',resumeLegacy);
 }
 function encounter(id){
  const battle=startRpgBattle(state,id);
  if(battle){saved();render();return;}
  camp();
 }
 function render(){
  const battle=getWindwardRpg(state).battle;if(!battle){camp();return;}
  const monster=RPG_ENCOUNTERS[battle.encounter],weakness=rpgWeakness(battle),question=battle.question,feedback=battle.feedback;
  const word=question&&WINDWARD_WORD_BY_ID.get(question.wordId),intent=rpgIntent(battle);
  const status=battle.status;
  const stats=`<div class="ww-rpg-bars"><label>${esc(monster.name)} · HP ${battle.enemyHp}/${monster.hp}<progress max="${monster.hp}" value="${battle.enemyHp}" aria-label="HP มอนสเตอร์"></progress></label><label>นักเดินทาง · HP ${battle.hp}/${battle.stats.maxHp}<progress max="${battle.stats.maxHp}" value="${battle.hp}" aria-label="HP นักเดินทาง"></progress></label><label>MP ${battle.mp}/${battle.stats.maxMp}<progress max="${battle.stats.maxMp}" value="${battle.mp}" aria-label="MP นักเดินทาง"></progress></label></div>`;
  let controls='';
  if(status==='won')controls='<div class="ww-answer-feedback is-correct"><h4>เอาชนะได้แล้ว!</h4><p>คำที่ฝึกบันทึกไว้แล้ว รับของรางวัลแล้วเลือกสวมใส่ที่แคมป์กับมีราได้</p><button type="button" data-rpg-claim>รับของรางวัล</button></div>';
  else if(status==='lost')controls='<div class="ww-answer-feedback"><h4>ถอยไปตั้งหลักก่อน</h4><p>เก็บคำและผลฝึกไว้ครบ ไม่มีอุปกรณ์หรือเหรียญหาย กลับมาลองใหม่ด้วย HP และ MP เต็มได้</p><button type="button" data-rpg-retreat>กลับไปพักกับลูมิ</button></div>';
  else if(feedback)controls=`<div class="ww-answer-feedback ${feedback.passed?'is-correct':''}" role="status"><strong>${feedback.action==='guard'?'ตั้งรับ · ฟื้น MP':feedback.action==='heal'?`ใช้เสบียงฟื้น ${feedback.healed} HP`:feedback.passed?`โจมตี ${feedback.damage} HP${feedback.weakHit?' · โดนจุดอ่อน!':''}`:'คำตอบยังไม่ตรง ลองใช้คำใบ้ในรอบต่อไป'}</strong><p>ได้รับความเสียหาย ${feedback.taken} HP</p>${feedback.action==='attack'?`<p>${esc(WINDWARD_WORD_BY_ID.get(feedback.wordId)?.script||'')} ${esc(feedback.meaning||'')}</p><small>${feedback.source==='voice'?'บันทึกข้อความจากเสียง · ยังไม่ใช่คะแนนสำเนียง':'ผลเลือกตอบหรือพิมพ์ไม่เพิ่มหลักฐานการพูด'}</small>`:''}<p><button type="button" data-rpg-next>เทิร์นต่อไป</button></p></div>`;
  else if(question){
   const speaking=battle.skill==='speaking',recall=battle.skill==='recall',listening=battle.skill==='listening'&&!question.quiet;
   controls=`<div class="ww-rpg-question"><h4>${listening?'ฟังแล้วเลือกความหมาย':speaking?'พูดตามคำนี้เพื่อร่ายสกิล':recall?'นึกคำภาษาอังกฤษจากความหมาย':'เลือกความหมายเพื่อโจมตี'}</h4>${!listening?`<p class="ww-target">${esc(recall?word.th:word.script)}</p>`:''}${!recall&&state.mode!=='quiet'?`<button type="button" data-rpg-listen>${listening?'ฟังคำโจมตี':'ฟังตัวอย่าง'}</button>`:''}${speaking||recall?`${speaking?`<p>${esc(word.th)}</p>`:''}<button type="button" data-rpg-mic ${windwardVoiceSupported()&&state.mode!=='quiet'?'':'disabled'}>🎙 พูดคำตอบ</button><p data-rpg-mic-status role="status">ไมค์ขัดข้องลองใหม่ได้โดยไม่เสีย HP หรือ MP · พิมพ์ฝึกแทนได้</p><form data-rpg-form><label>คำตอบภาษาอังกฤษ<input name="answer" aria-label="คำตอบสกิลภาษา" required autocomplete="off"></label><button type="submit">ตอบแบบพิมพ์</button></form>${recall?`<button type="button" data-rpg-hint>เปิดคำช่วย</button>${battle.hinted?`<p>${esc(word.script)} · ใช้คำช่วย ไม่นับเป็นนึกเอง</p>`:''}`:''}`:`<div class="ww-choice-grid">${question.choices.map(choice=>`<button type="button" data-rpg-answer="${esc(choice.id)}">${esc(choice.label)}</button>`).join('')}</div>`}<button type="button" data-rpg-change>เปลี่ยนสกิลก่อนตอบ</button></div>`;
  }else controls=`<div class="ww-rpg-skills">${Object.entries(RPG_SKILLS).filter(([,s])=>!s.phase||state.phase2?.accepted).map(([id,skill])=>`<button type="button" data-rpg-skill="${id}" ${battle.mp<skill.cost?'disabled':''}><strong>${skill.name}</strong><small>${skill.cost} MP ${id==='listening'&&state.mode==='quiet'?'· อ่านแทนฟัง ':''}${id===weakness?'· โดนจุดอ่อน':''}</small></button>`).join('')}<button type="button" data-rpg-guard>ป้องกัน · ฟื้น 10 MP</button><button type="button" data-rpg-heal ${battle.potions<=0||battle.hp>=battle.stats.maxHp?'disabled':''}>ฟื้นพลัง · เสบียง ${battle.potions}/2</button></div>`;
  showPanel(monster.name,`<div class="ww-rpg-battle"><div class="ww-battle-scene ${feedback?.damage?'is-hit':''}"><span class="ww-battle-monster">${windwardMonsterArt(monster.art)}</span><div>${battle.encounter==='rpg-nemesis'?'<p>เงานี้เลือกคำตามจุดอ่อนและรอบทบทวนของคุณ ไม่ใช้คะแนนเลเวลมาตัดสินความจำ</p>':''}<small>เทิร์น ${battle.round+1} · Lv.${battle.stats.level} · คอมโบ ${battle.combo}</small><p>${monster.boss?'เกราะเปลี่ยนตาม HP · ':''}จุดอ่อน: ${RPG_SKILLS[weakness].name}</p><strong>${intent==='charged'?'กำลังชาร์จโจมตีแรง · ลองป้องกันหรือฟื้นพลัง':'เตรียมโจมตีปกติ'}</strong></div></div>${stats}${controls}${status==='active'?'<button type="button" data-rpg-pause>พักและเก็บการต่อสู้ไว้</button><button type="button" data-rpg-retreat>ถอยจากรอบนี้</button>':''}</div>`,'rpg');
  const token={id:battle.id,revision:battle.revision};
  body.querySelector('[data-rpg-hint]')?.addEventListener('click',()=>{cancelVoice();battle.hinted=true;battle.exposedWords ||= [];if(!battle.exposedWords.includes(battle.question.wordId))battle.exposedWords.push(battle.question.wordId);battle.revision++;saved();render();});
  const answer=(value,source)=>{cancelVoice();const result=answerRpgBattle(state,value,source,token);if(!result)return;result.wordId=question.wordId;result.meaning=word.th;saved(result.reward);if(result.damage)celebrate('⚔ '+result.damage);render();};
  body.querySelectorAll('[data-rpg-skill]').forEach(button=>button.onclick=()=>{if(selectRpgSkill(state,button.dataset.rpgSkill)){saved();render();}});
  body.querySelector('[data-rpg-change]')?.addEventListener('click',()=>{cancelVoice();battle.question=null;battle.hinted=false;battle.revision++;saved();render();});
  body.querySelectorAll('[data-rpg-answer]').forEach(button=>button.onclick=()=>answer(button.dataset.rpgAnswer,'choice'));
  body.querySelector('[data-rpg-listen]')?.addEventListener('click',()=>{cancelVoice();listen(question.target);});
  body.querySelector('[data-rpg-form]')?.addEventListener('submit',event=>{event.preventDefault();answer(new FormData(event.currentTarget).get('answer'),'typed');});
  body.querySelector('[data-rpg-mic]')?.addEventListener('click',()=>{
   if(voice){voice.stop();return;}cancelVoice();stopSpeech?.();const current=epoch;const micStatus=body.querySelector('[data-rpg-mic-status]');
   voice=startWindwardVoice({onStatus(text){if(current===epoch&&micStatus.isConnected)micStatus.textContent=text;},onError(text){if(current!==epoch)return;voice=null;if(micStatus.isConnected)micStatus.textContent=text;},onResult({transcript}){if(current!==epoch||!micStatus.isConnected)return;voice=null;answer(transcript,'voice');}});
  });
  for(const [key,action] of [['guard','guard'],['heal','heal']])body.querySelector(`[data-rpg-${key}]`)?.addEventListener('click',()=>{if(rpgUtilityAction(state,action)){saved();render();}});
  body.querySelector('[data-rpg-next]')?.addEventListener('click',()=>{continueRpgBattle(state);saved();render();});
  body.querySelector('[data-rpg-pause]')?.addEventListener('click',()=>{cancelVoice();saved();close();});
  body.querySelector('[data-rpg-retreat]')?.addEventListener('click',()=>{cancelVoice();leaveRpgBattle(state);saved();close();});
  body.querySelector('[data-rpg-claim]')?.addEventListener('click',()=>{
   const result=claimRpgBattle(state);if(!result)return;saved(result.reward);
   showPanel(result.completed?(result.phase===2?'คืนคำให้โคมไฟสำเร็จ':'บทเสียงจากป่าสำเร็จ'):'ได้รับของจากการต่อสู้',`<div class="ww-victory"><span>✦</span><h4>${result.completed?(result.phase===2?'แสงโคมไฟกลับคืนสู่ตลาด':'ลูมิได้ยินเสียงป่าอีกครั้ง'):'ผู้เฝ้าทางเปิดทางให้แล้ว'}</h4><p>+${result.reward.xp} EXP ตัวละคร · +${result.reward.coins} เหรียญ · ใบแสง ${result.materials}</p>${result.drop?`<p>ได้รับ ${esc(RPG_GEAR.find(item=>item.id===result.drop).name)}</p>`:'<p>รางวัลครั้งแรกได้รับแล้ว · เก็บผลฝึกภาษาเพิ่มให้แล้ว</p>'}<p>เลเวลตัวละคร ${result.level}${result.completed?(result.phase===2?' · เปิดเส้นทางทะเลสาบหมอกแล้ว':' · เปิดพื้นที่ตลาดโคมไฟแล้ว'):''}</p><button type="button" data-rpg-camp>ดูอุปกรณ์และภารกิจ</button><button type="button" data-rpg-close>กลับไปสำรวจ</button></div>`,'rpg');
   body.querySelector('[data-rpg-camp]').onclick=result.phase===2?openPhase2:camp;body.querySelector('[data-rpg-close]').onclick=close;
  });
 }
 return {camp,encounter,render,cancelVoice};
}
