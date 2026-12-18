import { WINDWARD_REGIONS, WINDWARD_WORDS, WINDWARD_LEXICON, WINDWARD_MONSTERS, WINDWARD_DECOR } from './windward-content.js';
import { windwardMastery, getWindwardProgress, isWindwardRegionOpen, getWindwardDaily, windwardDue, windwardWeek } from './windward-engine.js';
import { windwardMonsterArt } from './windward-monster-art.js';

export const wwEscape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const esc = wwEscape;
export function windwardWorldHtml(state) {
  return `<p>ผ่านภารกิจพื้นที่: พบ 8 คำ · ชนะมอน 3 ครั้ง · ช่วย NPC แล้วจึงท้าผู้พิทักษ์เพื่อเปิดพื้นที่ถัดไป</p><div class="ww-world-grid">${WINDWARD_REGIONS.map((region, index) => {
    const open = isWindwardRegionOpen(state, region.id), progress = getWindwardProgress(state, region.id);
    return `<article class="ww-region-card ${open ? '' : 'is-locked'}" style="--region-color:${region.colors[0]}"><small>บทที่ ${index + 1}</small><h4>${region.name}</h4><p>${region.subtitle}</p><p>${region.mission}</p><span>${progress.found}/35 คำ · มอน ${Math.min(3, progress.wins)}/3 · NPC ${progress.npc ? '✓' : 'รอช่วย'}</span>
      <button type="button" data-travel="${region.id}" ${open ? '' : 'disabled'}>${state.region === region.id ? 'อยู่ที่นี่' : open ? 'เดินทาง' : region.id==='sanctuary'?'ซ่อมเรือในโลกและคู่หูก่อน':`ผ่าน${WINDWARD_REGIONS[index - 1]?.name}ก่อน`}</button>${progress.cleared ? '<strong>✦ ผ่านผู้พิทักษ์แล้ว</strong>' : ''}</article>`;
  }).join('')}</div>`;
}

export function windwardJournalHtml(state, tab = 'words', query = '') {
  const tabs = [['words', 'คำศัพท์'], ['quests', 'ภารกิจ'], ['monsters', 'สมุดมอน'], ['companion', 'คู่หู']];
  const nav = `<div class="ww-tab-row" role="group" aria-label="หน้าสมุด">${tabs.map(([id, label]) => `<button type="button" data-jtab="${id}" aria-pressed="${tab === id}">${label}</button>`).join('')}</div>`;
  if (tab === 'words') {
    const found = WINDWARD_LEXICON.filter(word => state.collection[word.id]);
    const filtered = found.filter(word => `${word.script} ${word.th}`.toLowerCase().includes(query.toLowerCase()));
    return nav + `<p>สะสม ${found.length}/${WINDWARD_LEXICON.length} รายการ · ถึงเวลาทวน ${windwardDue(state).length} คำ<br>ป้ายแต่ละทักษะแสดงหลักฐานแยกกัน ผลเลือกตอบไม่เพิ่มป้ายพูดได้</p>
      <label class="ww-search-label">ค้นหาคำศัพท์<input data-word-search type="search" value="${esc(query)}" placeholder="ค้นหาคำอังกฤษหรือคำแปล"></label><div class="ww-word-list">${filtered.map(word => {
        const entry = state.collection[word.id], skills = windwardMastery(entry);
        return `<article class="windward-journal-card is-found"><div><small>${WINDWARD_REGIONS.find(region => region.id === word.region).name}</small><h4 lang="en">${esc(word.script)}</h4><p>${esc(word.th)}</p><p lang="en">${esc(word.example)}</p>
          <div class="ww-skill-row">${[['seen', 'พบแล้ว'], ['meaning', 'จำความหมาย'], ['recall', 'นึกเองได้'], ['spoken', 'พูดได้'], ['use', 'ใช้ประโยค']].map(([key, label]) => `<span class="${skills[key] ? 'is-earned' : ''}">${skills[key] ? '✓' : '○'} ${label}</span>`).join('')}</div>
          <small>ทวนครั้งถัดไป: ${esc(entry.nextDue || 'วันนี้')}${entry.failures ? ` · รอแก้ตัว ${entry.failures} ครั้ง` : ''}</small></div><button type="button" data-listen="${esc(word.script)}" aria-label="ฟัง ${esc(word.script)}">ฟัง</button></article>`;
      }).join('') || '<p>ยังไม่มีคำที่ตรงกัน ลองเดินไปยังจุดแสงดาวเพื่อเก็บคำแรก</p>'}</div>`;
  }
  if (tab === 'quests') return nav + `<h4>ภารกิจวันนี้</h4>${getWindwardDaily(state).map(task => `<article class="ww-task"><div><strong>${task.label}</strong><p>${Math.min(task.count, task.target)}/${task.target}</p></div><button type="button" data-daily="${task.id}" ${task.claimed || task.count < task.target ? 'disabled' : ''}>${task.claimed ? 'รับแล้ว' : 'รับ 8 XP + 5 เหรียญ'}</button></article>`).join('')}
    <h4>เส้นทางเนื้อเรื่อง</h4>${WINDWARD_REGIONS.map(region => { const p = getWindwardProgress(state, region.id); return `<article class="ww-task"><div><strong>${region.name}</strong><p>${region.mission}</p><p>คำ ${Math.min(p.found, 8)}/8 · มอน ${Math.min(p.wins, 3)}/3 · NPC ${p.npc ? 'สำเร็จ' : 'รอช่วย'} · บอส ${p.cleared ? 'สำเร็จ' : p.bossReady ? 'พร้อมท้าทาย' : 'รอภารกิจ'}</p></div></article>`; }).join('')}
    <h4>บอสรายสัปดาห์</h4><p>สัปดาห์เริ่ม ${windwardWeek()} · ${state.rewards[`weekly:${windwardWeek()}`] ? 'รับรางวัลแล้ว กลับไปฝึกได้' : 'รับ 30 XP และ 20 เหรียญเมื่อผ่านครั้งแรก'}</p><button type="button" data-weekly>ท้าบอสรายสัปดาห์</button>`;
  if (tab === 'monsters') return nav + WINDWARD_MONSTERS.map(monster => `<article class="ww-task"><span class="ww-monster-icon">${windwardMonsterArt(monster.id)}</span><div><h4>${monster.name}</h4><p>${monster.description}</p><p>ผ่านแล้ว ${state.bestiary[monster.id] || 0} ครั้ง</p></div><button type="button" data-train="${monster.id}">${monster.id === 'boss' ? 'ฝึกบอส' : 'ฝึกทักษะนี้'}</button></article>`).join('');
  const level = Math.floor(state.companionXp / 100) + 1;
  const speech = Object.values(state.collection).filter(entry => entry.spoken).length;
  return nav + `<div class="ww-companion"><span aria-hidden="true">${speech >= 15 ? '🦉' : Object.keys(state.collection).length >= 7 ? '🐥' : '🥚'}</span><h4>คู่หู “ลูมิ” · ระดับ ${level}</h4><p>สะสม ${Object.keys(state.collection).length} รายการ · พูดผ่านแล้ว ${speech} รายการ</p><progress max="100" value="${state.companionXp % 100}" aria-label="ประสบการณ์คู่หู"></progress><p>พบ 7 คำเพื่อฟักไข่ · พูดผ่าน 15 คำเพื่อเติบโตเป็นนกฮูก</p><p>ลูมิช่วยชี้ทางและเปิดคำใบ้ให้ แต่รอบที่เปิดคำใบ้จะไม่เพิ่มหลักฐานว่านึกคำเองได้</p></div>`;
}

export function windwardRoomHtml(state, postcardAvailable = false) {
  return `<div class="ww-room-scene"><h4>ห้องพักของนักเดินทาง</h4><div class="ww-room-items">${state.equipped.map(id => { const item = WINDWARD_DECOR.find(decor => decor.id === id); return `<span title="${item.name}">${item.icon}</span>`; }).join('') || '<p>เลือกของตกแต่งด้านล่างเพื่อจัดห้องของคุณ</p>'}${state.postcard ? '<span title="โปสการ์ดตลาดกลางคืน">🖼️</span>' : ''}</div></div><p>กระเป๋ามี ${state.coins} เหรียญ · ของตกแต่งได้รับจากบอสหรือซื้อด้วยเหรียญในเกม</p><div class="ww-world-grid">${WINDWARD_DECOR.map(item => {
    const owned = state.decor.includes(item.id), equipped = state.equipped.includes(item.id);
    return `<article class="ww-task"><span class="ww-monster-icon">${item.icon}</span><div><strong>${item.name}</strong><p>${owned ? 'เป็นเจ้าของแล้ว' : `${item.price} เหรียญ`}</p><button type="button" ${owned ? `data-equip="${item.id}" aria-pressed="${equipped}"` : `data-buy="${item.id}" ${state.coins < item.price ? 'disabled' : ''}`}>${owned ? equipped ? 'เก็บเข้ากระเป๋า' : 'วางในห้อง' : 'ซื้อของตกแต่ง'}</button></div></article>`;
  }).join('')}</div>${postcardAvailable ? `<button type="button" data-postcard>${state.postcard ? 'เก็บโปสการ์ดตลาดกลางคืน' : 'ติดโปสการ์ดตลาดกลางคืน'}</button>` : '<p>จบเควสต์ตลาดกลางคืนในบทเรียนเพื่อรับโปสการ์ดมาแต่งห้อง</p>'}`;
}
