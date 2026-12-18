import {WORD_FISHING_SPOTS,getWordFishing,castWordLine,fishingPhase,reelWordLine,fishingQuestion,answerWordFishing} from './windward-fishing.js';
import {wwEscape as esc} from './windward-panels.js';
import {WINDWARD_WORD_BY_ID} from './windward-content.js';

export function createWordFishing({state,body,showPanel,close,save,listen,refresh,celebrate}){
 let timer=0,spotId='fishing-bank';
 const cancel=()=>{clearTimeout(timer);timer=0;};
 const bindExit=()=>{body.querySelector('[data-fish-exit]').onclick=close;body.querySelector('[data-fish-book]')?.addEventListener('click',book);};
 function book(){
  const fishing=getWordFishing(state),entries=Object.entries(fishing.catches);
  showPanel('สมุดปลาคำศัพท์',`<div class="ww-fish-book"><p>ตกสำเร็จ ${entries.reduce((sum,[,n])=>sum+n,0)} ครั้ง · สะสม ${entries.length} คำและประโยค</p>${entries.length?entries.map(([id,n])=>{const word=WINDWARD_WORD_BY_ID.get(id);return `<article><strong>${esc(word.script)}</strong><span>${esc(word.th)}</span><small>ตกได้ ${n} ครั้ง</small></article>`;}).join(''):'<p>ยังไม่มีคำที่ตกได้ ลองเหวี่ยงเบ็ดที่ท่าน้ำได้เลย</p>'}<button type="button" data-fish-return>กลับไปตกคำศัพท์</button></div>`,'fishing');
  body.querySelector('[data-fish-return]').onclick=()=>open(spotId);
 }
 function open(id=spotId){
  if(WORD_FISHING_SPOTS.some(spot=>spot.id===id))spotId=id;
  const fishing=getWordFishing(state),phase=fishingPhase(state),spot=WORD_FISHING_SPOTS.find(s=>s.id===spotId);
  if(phase==='question'){question();return;}
  showPanel(spot.label,`<div class="ww-fishing"><p>${spot.golden?'บ่อนี้มีประโยคสีทองให้ตก ลองฝึกความหมายทั้งประโยค':'เหวี่ยงเบ็ด รอทุ่นขยับ แล้วเลือกความหมายของคำที่ตกได้'}</p><div class="ww-fishing-water ${phase==='bite'?'is-biting':''}" aria-hidden="true"><i class="ww-fishing-line"></i><span class="ww-fishing-bobber">◒</span><span class="ww-fishing-shadow">⌁</span><span class="ww-fishing-ripple"></span></div><p data-fish-status role="status">${phase==='idle'?'เลือกเหวี่ยงเบ็ดเพื่อเริ่ม ไม่มีค่าใช้จ่าย':phase==='waiting'?'กำลังรอคำติดเบ็ด…':'คำติดเบ็ดแล้ว! คลิกดึงเบ็ดได้เลย'}</p><button type="button" data-fish-action ${phase==='waiting'?'disabled':''}>${phase==='idle'?'เหวี่ยงเบ็ด':phase==='waiting'?'รอทุ่นขยับ…':'ดึงเบ็ด!'}</button><button type="button" data-fish-book>สมุดปลาคำศัพท์ (${Object.keys(fishing.catches).length})</button><button type="button" data-fish-exit>กลับไปสำรวจ</button><small>ไม่มีเวลาหมดตอนคำติดเบ็ด · ออกจากบ่อแล้วกลับมาต่อได้ · เลือกตอบเพิ่มผลความหมาย ไม่เพิ่มผลพูด</small></div>`,'fishing');
  bindExit();
  const action=body.querySelector('[data-fish-action]');
  action.onclick=()=>{
   if(fishingPhase(state)==='idle'){castWordLine(state,spotId);save({xp:0,coins:0});open(spotId);}
   else if(reelWordLine(state,state.wordFishing.pending.id)){save({xp:0,coins:0});question();}
  };
  const tick=()=>{
   if(!action.isConnected)return;
   if(fishingPhase(state)==='bite'){
    action.disabled=false;action.textContent='ดึงเบ็ด!';body.querySelector('[data-fish-status]').textContent='คำติดเบ็ดแล้ว! คลิกดึงเบ็ดได้เลย';body.querySelector('.ww-fishing-water').classList.add('is-biting');
   }else if(fishingPhase(state)==='waiting')timer=setTimeout(tick,200);
  };
  if(phase==='waiting')timer=setTimeout(tick,100);
 }
 function question(){
  const q=fishingQuestion(state);if(!q){open(spotId);return;}
  showPanel(q.golden?'ติดเบ็ดเป็นประโยคสีทอง!':'คำศัพท์ติดเบ็ดแล้ว',`<div class="ww-fishing"><div class="ww-fish-catch ${q.golden?'is-golden':''}">◀<strong>${esc(q.word.script)}</strong><span>◉</span></div><button type="button" data-fish-listen>ฟังคำที่ตกได้</button><h4>คำที่ตกได้หมายถึงอะไร?</h4><div class="ww-mail-choices">${q.choices.map(word=>`<button type="button" data-fish-answer="${word.id}">${esc(word.th)}</button>`).join('')}</div><p data-fish-feedback role="status"></p><button type="button" data-fish-exit>พักไว้แล้วกลับไปสำรวจ</button></div>`,'fishing');
  bindExit();body.querySelector('[data-fish-listen]').onclick=()=>listen(q.word.script);
  body.querySelectorAll('[data-fish-answer]').forEach(button=>button.onclick=()=>{
   const result=answerWordFishing(state,q.castId,button.dataset.fishAnswer);if(!result)return;
   save(result.reward);refresh();
   body.querySelectorAll('[data-fish-answer]').forEach(item=>item.disabled=true);
   const feedback=body.querySelector('[data-fish-feedback]');
   feedback.innerHTML=`<strong>${result.passed?'ตกสำเร็จ! เก็บลงคลังคำแล้ว':'คำหลุดจากเบ็ด แต่จำเบาะแสไว้ลองใหม่ได้'}</strong><p>${esc(result.word.script)} = ${esc(result.word.th)}</p><p>${esc(result.word.example||'')}</p><small>${result.reward.xp?`+${result.reward.xp} XP · +${result.reward.coins} เหรียญ`:result.passed?'ทวนคำสำเร็จ · รางวัลคำนี้ได้รับแล้ว':'คำนี้จะกลับมาให้ทวนอีกครั้ง'}</small><p><button type="button" data-fish-again>ตกคำต่อ</button><button type="button" data-fish-book>ดูสมุดปลาคำศัพท์</button></p>`;
   feedback.querySelector('[data-fish-again]').onclick=()=>open(spotId);feedback.querySelector('[data-fish-book]').onclick=book;
   if(result.passed)celebrate('ตกได้ '+result.word.script);
  });
 }
 return {open,cancel};
}
