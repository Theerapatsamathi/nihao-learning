import {createWindwardOnlineClient} from './windward-online-client.js';
import {WINDWARD_WORDS,WINDWARD_WORD_BY_ID} from './windward-content.js';
import {RPG_GEAR,RPG_SKILLS} from './windward-rpg.js';
import {wwEscape as esc} from './windward-panels.js';
import {windwardMonsterArt} from './windward-monster-art.js';

export function createWindwardOnlinePanel({body,showPanel,back,close,login,listen,core,client=createWindwardOnlineClient()}){
 let notice='',section='world',working=false,epoch=0,disposed=false;
 const active=()=>Boolean(!disposed&&body.querySelector('.ww-online'));
 const button=(command,label,payload={},disabled=false)=>`<button type="button" data-online-command="${command}" data-online-payload="${esc(JSON.stringify(payload))}" ${disabled||working||client.pending?'disabled':''}>${label}</button>`;
 async function open(){const token=++epoch;working=true;notice='';render();try{await client.load();}catch(error){notice=error.message;}finally{working=false;if(token===epoch&&active())render();}}
 async function run(type,payload){if(working)return;working=true;notice='กำลังยืนยันและบันทึกคำสั่ง…';render();try{await client.command(type,payload);notice='บันทึกตัวละครแล้ว';}catch(error){notice=error.code==='REVISION_CONFLICT'?'มีความคืบหน้าจากอีกอุปกรณ์ โหลดล่าสุดแล้ว กรุณาลองคำสั่งใหม่':error.message;}finally{working=false;if(active())render();}}
 function render(){
  if(disposed)return;const p=client.profile,s=p?.state,battle=s?.rpg.battle;let content='';
  if(!client.owner){content=`<div class="ww-p3-hero"><span>WINDWARD ONLINE · เริ่มต้น</span><h4>นักเดินทางของบัญชีคุณ</h4><p>เล่นต่อจากอีกเครื่องได้ เงิน ของ และผลต่อสู้บันทึกตามกติกาบนเซิร์ฟเวอร์ เซฟฝึกเดิมของคุณยังอยู่ครบ</p></div><p>เข้าสู่ระบบ Google หรืออีเมลผ่าน Firebase แล้วโหลดตัวละครของบัญชีนี้</p><button type="button" data-online-login ${working?'disabled':''}>เข้าสู่ระบบ</button>`;}
  else if(!p){content=`<h4>เริ่มตัวละครออนไลน์</h4><p>ตัวละครนี้เริ่มการเดินทางใหม่บนบัญชีของคุณ เซฟฝึก Phase 1–3 ยังเล่นต่อได้จากแคมป์เดิม</p><form data-online-create><label>ชื่อนักเดินทาง<input name="name" maxlength="24" required autocomplete="off"></label><button type="submit" ${working||client.pending?'disabled':''}>สร้างตัวละครออนไลน์</button></form>`;}
  else{
   content=`<div class="ww-p3-hero"><span>ตัวละครออนไลน์ · บันทึกตามบัญชี</span><h4>${esc(p.name)} · Lv.${p.stats.level}</h4><p>EXP ${p.stats.xp} · เหรียญ ${s.coins} · ใบแสง ${s.rpg.materials}</p><p>HP ${p.stats.maxHp} · MP ${p.stats.maxMp} · โจมตี ${p.stats.attack} · ป้องกัน ${p.stats.defense}</p></div><nav class="ww-tab-row" aria-label="ตัวละครออนไลน์">${[['world','สำรวจ'],['battle','ต่อสู้'],['gear','อุปกรณ์']].map(([id,label])=>`<button type="button" data-online-tab="${id}" aria-pressed="${section===id}" ${working?'disabled':''}>${label}</button>`).join('')}</nav>`;
   if(section==='world')content+=`<p>สำรวจคำใหม่รับ 2 EXP ต่อคำ · หมู่บ้านเริ่มต้น → ป่าที่ 40 EXP → ตลาดที่ 100 EXP</p><div class="ww-p2-actions">${p.regions.map(r=>button('region.travel',`${esc(r.name)}${r.open?'':` · ${r.xp} EXP`}`,{region:r.id},!r.open||Boolean(battle)||s.region===r.id)).join('')}</div><div class="ww-p2-fieldbook">${WINDWARD_WORDS.filter(w=>w.region===s.region).map(w=>`<article><h4 lang="en">${esc(w.script)}</h4><p>${esc(w.th)}</p><p lang="en">${esc(w.example)}</p>${button('word.discover',s.collection[w.id]?'สำรวจแล้ว':'สำรวจ · 2 EXP',{wordId:w.id},Boolean(s.collection[w.id])||Boolean(battle))}</article>`).join('')}</div>`;
   if(section==='battle'){
    content+=`<p>รางวัลต่อสู้วันนี้ ${p.winsToday}/20 รอบ หลังครบแล้วยังฝึกต่อได้ · ไมค์ยังไม่ใช้เป็นหลักฐานเสียงในตัวละครออนไลน์รุ่นนี้</p>`;
    if(!battle)content+=`${button('battle.start','เริ่มฝึกต่อสู้')}<p>ตอบคำศัพท์ ฟัง หรือพิมพ์ตามตัวอย่าง จบแล้วรับ EXP เหรียญ และใบแสงเพื่อเตรียมอุปกรณ์</p>`;
    else{
     const q=battle.question,word=q&&WINDWARD_WORD_BY_ID.get(q.wordId);
     content+=`<div class="ww-battle-scene"><span class="ww-battle-monster">${windwardMonsterArt('echo')}</span><div><h4>สไลม์ฝึกยุทธ์</h4><p>HP มอน ${battle.enemyHp}/48 · เทิร์น ${battle.round+1}</p><p>HP คุณ ${battle.hp}/${battle.stats.maxHp} · MP ${battle.mp}/${battle.stats.maxMp}</p></div></div>`;
     if(battle.status==='won')content+=`<p class="ww-p2-notice">ชนะแล้ว! รับผลต่อสู้เพื่อบันทึกของรางวัล</p>${button('battle.claim',p.winsToday>=20?'จบการฝึก · รางวัลวันนี้ครบแล้ว':'รับผลการต่อสู้และรางวัล')}`;
     else if(battle.status==='lost')content+=`<p>พักแล้วลองใหม่ได้ ของที่สะสมไว้ไม่หาย</p>${button('battle.retreat','กลับไปตั้งหลัก')}`;
     else if(battle.feedback)content+=`<p class="ww-p2-notice">${battle.feedback.passed?'ทำได้แล้ว':'ค่อย ๆ ฝึกอีกครั้ง'} · โจมตี ${battle.feedback.damage} HP · ได้รับความเสียหาย ${battle.feedback.taken} HP</p>${button('battle.next','เทิร์นต่อไป')}`;
     else if(q){
      content+=`<h4>${battle.skill==='listening'?'ฟังแล้วเลือกความหมาย':battle.skill==='speaking'?'พิมพ์ตามตัวอย่างภาษาอังกฤษ':'เลือกความหมายของคำ'}</h4>${battle.skill!=='listening'?`<p class="ww-target" lang="en">${esc(word.script)}</p>`:''}<button type="button" data-online-listen ${working?'disabled':''}>ฟังคำนี้</button>`;
      content+=battle.skill==='speaking'?`<p>${esc(word.th)} · พิมพ์ไม่เพิ่มผลพูด</p><form data-online-answer><label>คำตอบภาษาอังกฤษ<input name="answer" maxlength="400" required autocomplete="off"></label><button type="submit" ${working||client.pending?'disabled':''}>ส่งคำตอบ</button></form>`:`<div class="ww-choice-grid">${q.choices.map(c=>button('battle.answer',esc(c.label),{battleId:battle.id,battleRevision:battle.revision,answer:c.id})).join('')}</div>`;
     }else content+=`<div class="ww-p2-actions">${Object.entries(RPG_SKILLS).filter(([id])=>id!=='recall').map(([id,skill])=>button('battle.skill',`${id==='speaking'?'ฝึกพิมพ์ตามตัวอย่าง':skill.name} · ${skill.cost} MP`,{skill:id},battle.mp<skill.cost)).join('')}${button('battle.utility','ป้องกัน · ฟื้น MP',{action:'guard'})}${button('battle.utility',`ฟื้น HP · เสบียง ${battle.potions}`,{action:'heal'},!battle.potions||battle.hp>=battle.stats.maxHp)}</div>`;
     content+=button('battle.retreat','ถอยจากรอบนี้');
    }
   }
   if(section==='gear')content+=`<p>ซื้อและเสริมพลังด้วยเหรียญกับใบแสงที่ได้รับในตัวละครออนไลน์</p><div class="ww-p2-tree">${RPG_GEAR.filter(g=>s.rpg.owned.includes(g.id)||p.shop.some(x=>x.id===g.id)).map(g=>{const owned=s.rpg.owned.includes(g.id),equipped=Object.values(s.rpg.equipped).includes(g.id),rank=s.rpg.upgrades[g.id]||0,shop=p.shop.find(x=>x.id===g.id),coins=12+rank*12,materials=2+rank*2;return `<article><h4>${esc(g.name)}${owned?` +${rank}`:''}</h4><p>โจมตี +${g.attack} · ป้องกัน +${g.defense}</p>${owned?`${button('gear.equip',equipped?'สวมใส่อยู่':'สวมใส่',{itemId:g.id},equipped||Boolean(battle))}${g.id!=='traveller-stick'?`<p>ขั้นถัดไป: ${coins} เหรียญ · ใบแสง ${materials}</p>${button('gear.upgrade',rank>=2?'เสริมพลังสูงสุดแล้ว':'เสริมพลัง',{itemId:g.id},rank>=2||Boolean(battle)||s.coins<coins||s.rpg.materials<materials)}`:''}`:button('gear.buy',`ซื้อ · ${shop.price} เหรียญ`,{itemId:g.id},Boolean(battle)||s.coins<shop.price)}</article>`;}).join('')}</div>`;
   content+=`<p><small>บันทึกล่าสุด ${esc(new Date(p.updatedAt).toLocaleString('th-TH',{timeZone:'Asia/Bangkok'}))}</small></p>`;
  }
  showPanel('ตัวละครออนไลน์ · Windward',`<div class="ww-phase2 ww-online" aria-busy="${working}">${content}${notice?`<p class="ww-p2-notice" role="status">${esc(notice)}</p>`:''}${client.pending?`<p>มีคำสั่งที่ยังไม่ทราบผล ตรวจคำสั่งเดิมก่อนทำรายการต่อไปเพื่อป้องกันรับของซ้ำ</p><button type="button" data-online-retry ${working?'disabled':''}>ตรวจคำสั่งที่ค้าง</button>`:''}<footer><button type="button" data-online-refresh ${working?'disabled':''}>โหลดจากบัญชีอีกครั้ง</button><button type="button" data-online-back>กลับแคมป์ฝึก</button><button type="button" data-online-close>ปิด</button></footer></div>`,'online');
  body.querySelector('[data-online-login]')?.addEventListener('click',login);
  body.querySelectorAll('[data-online-tab]').forEach(b=>b.onclick=()=>{section=b.dataset.onlineTab;render();});
  body.querySelectorAll('[data-online-command]').forEach(b=>b.onclick=()=>run(b.dataset.onlineCommand,JSON.parse(b.dataset.onlinePayload)));
  body.querySelector('[data-online-create]')?.addEventListener('submit',e=>{e.preventDefault();run('character.create',{name:String(new FormData(e.currentTarget).get('name')).trim()});});
  body.querySelector('[data-online-answer]')?.addEventListener('submit',e=>{e.preventDefault();run('battle.answer',{battleId:battle.id,battleRevision:battle.revision,answer:String(new FormData(e.currentTarget).get('answer'))});});
  body.querySelector('[data-online-listen]')?.addEventListener('click',()=>listen(battle.question.target));
  body.querySelector('[data-online-refresh]').onclick=open;body.querySelector('[data-online-back]').onclick=back;body.querySelector('[data-online-close]').onclick=close;
  body.querySelector('[data-online-retry]')?.addEventListener('click',async()=>{working=true;render();try{await client.retry();notice='ตรวจและบันทึกคำสั่งเดิมแล้ว';}catch(e){notice=e.message;}finally{working=false;if(active())render();}});
 }
 const unsubscribe=core?.on?.('auth-state',()=>{epoch++;client.reset();notice='บัญชีเปลี่ยน กรุณาโหลดตัวละครของบัญชีล่าสุด';if(active()){if(!working)open();else render();}});
 return {open,destroy(){disposed=true;epoch++;unsubscribe?.();}};
}
