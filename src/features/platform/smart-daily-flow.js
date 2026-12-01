// Smart Daily Flow 15-Minute Workout (▶️ เริ่มเรียนวันนี้ 15 นาที · ครบ 4 ทักษะปุ่มเดียวจบ)
// Stage 1: 🧠 ทวนจุดอ่อน AI Memory & คำศัพท์ FSRS (รองรับปัดการ์ดซ้าย/ขวา)
// Stage 2: 🧩 เรียงประโยคใช้จริงประจำวัน
// Stage 3: 🎙️ พูดตาม Shadowing 2.0 (ไมค์จริง + เทียบเสียง + บันทึก AI Memory)
// Stage 4: 📞 โทรคุยสดกับตัวละคร AI 2 ประโยคปิดท้ายภารกิจ (+60 XP & Streak!)

import {
  getActiveWeakMemory,
  recordAiWeakItem,
  recordAiMasteredUtterance
} from '../../modules/ai-memory.js';
import {
  startSmartVoiceCapture,
  speakSlow,
  playVoiceCompare,
  getCharPinyinMap
} from '../speak-studio/speech.js';
import { scorePronunciation } from '../speak-studio/scoring.js';
import { renderLiveVoiceCallRunner } from '../month1/live-voice-call.js';

const DAILY_FLOW_PACKS = [
  {
    id: 'milktea',
    theme: '🧋 สั่งชานม & จ่ายเงินที่จีน',
    callRoleId: 'cafe',
    missionNote: 'ทักทายพนักงานและสั่งชานม 1 แก้ว (พูดโต้ตอบอย่างน้อย 2 รอบ)',
    vocab: [
      { hz: '珍珠奶茶', py: 'zhēnzhū nǎichá', th: 'ชานมไข่มุก' },
      { hz: '少冰半糖', py: 'shǎobīng bàntáng', th: 'น้ำแข็งน้อย หวาน 50%' },
      { hz: '大杯', py: 'dàbēi', th: 'แก้วใหญ่' },
      { hz: '扫码支付', py: 'sǎomǎ zhīfù', th: 'สแกนจ่ายเงิน' }
    ],
    sentences: [
      { th: 'ขอชานมไข่มุกแก้วใหญ่ 1 แก้ว', py: 'Wǒ yào yì bēi dàbēi zhēnzhū nǎichá', tiles: ['我要', '一杯', '大杯', '珍珠奶茶'] },
      { th: 'เอาน้ำแข็งน้อยและหวานครึ่งเดียว', py: 'Yào shǎobīng hé bàntáng', tiles: ['要', '少冰', '和', '半糖'] },
      { th: 'จ่ายด้วย Alipay ได้ไหม?', py: 'Kěyǐ yòng Zhīfùbǎo ma?', tiles: ['可以', '用', '支付宝', '吗？'] }
    ],
    shadowing: [
      { hz: '我要一杯珍珠奶茶，少冰半糖。', py: 'Wǒ yào yì bēi zhēnzhū nǎichá, shǎobīng bàntáng.', th: 'ขอชานมไข่มุก 1 แก้ว น้ำแข็งน้อย หวาน 50%' },
      { hz: '请问一共多少钱？我扫你吧。', py: 'Qǐngwèn yígòng duōshao qián? Wǒ sǎo nǐ ba.', th: 'ทั้งหมดราคาเท่าไหร่คะ/ครับ? เดี๋ยวฉันสแกนคุณนะ' }
    ]
  },
  {
    id: 'taxi',
    theme: '🚕 เรียกรถ Didi & บอกทางลุงคนขับ',
    callRoleId: 'taxi',
    missionNote: 'บอกจุดหมายปลายทางกับลุงหวังคนขับแท็กซี่ (พูดโต้ตอบอย่างน้อย 2 รอบ)',
    vocab: [
      { hz: '师傅', py: 'shīfu', th: 'คุณลุงคนขับ / ช่างฝีมือ' },
      { hz: '堵车', py: 'dǔchē', th: 'รถติด' },
      { hz: '故宫', py: 'Gùgōng', th: 'พระราชวังต้องห้าม' },
      { hz: '停这里', py: 'tíng zhèlǐ', th: 'จอดตรงนี้' }
    ],
    sentences: [
      { th: 'คุณลุงครับ ช่วยพาฉันไปสนามบินหน่อย', py: 'Shīfu, qǐng dài wǒ qù jīchǎng', tiles: ['师傅，', '请带我', '去', '机场'] },
      { th: 'ตอนนี้บนถนนรถติดไหม?', py: 'Xiànzài lùshang dǔchē ma?', tiles: ['现在', '路上', '堵车', '吗？'] },
      { th: 'จอดข้างหน้าตรงนี้ได้เลย ขอบคุณครับ', py: 'Qiánmiàn tíng zhèlǐ ba, xièxie', tiles: ['前面', '停这里', '吧，', '谢谢'] }
    ],
    shadowing: [
      { hz: '师傅您好，请带我去故宫东门。', py: 'Shīfu nín hǎo, qǐng dài wǒ qù Gùgōng dōngmén.', th: 'สวัสดีครับคุณลุง ช่วยพาไปประตูตะวันออกพระราชวังต้องห้ามหน่อย' },
      { hz: '就在前面停吧，谢谢您！', py: 'Jiù zài qiánmiàn tíng ba, xièxie nín!', th: 'จอดข้างหน้าตรงนี้เลยครับ ขอบคุณมากครับ!' }
    ]
  },
  {
    id: 'hotpot',
    theme: '🍲 กินหม้อไฟหมาล่ากับเพื่อน',
    callRoleId: 'hotpot',
    missionNote: 'สั่งซุปหม้อไฟ 2 ช่องและเนื้อสัตว์กับเถ้าแก่จาง (พูดโต้ตอบ 2 รอบ)',
    vocab: [
      { hz: '鸳鸯锅', py: 'yuānyāngguō', th: 'หม้อไฟ 2 ช่อง (เผ็ด+จืด)' },
      { hz: '微辣', py: 'wēilà', th: 'เผ็ดน้อย' },
      { hz: '肥牛', py: 'féiniú', th: 'เนื้อวัวสไลด์ติดมัน' },
      { hz: '服务员', py: 'fúwùyuán', th: 'พนักงานเสิร์ฟ' }
    ],
    sentences: [
      { th: 'พวกเราขอหม้อไฟ 2 ช่อง เผ็ดน้อยนะ', py: 'Wǒmen yào yuānyāngguō, wēilà', tiles: ['我们要', '鸳鸯锅，', '微辣'] },
      { th: 'ขอเนื้อวัวสไลด์เพิ่มอีก 1 จาน', py: 'Zài lái yì pán féiniú', tiles: ['再来', '一盘', '肥牛'] },
      { th: 'พนักงานครับ เช็กบิลด้วยครับ', py: 'Fúwùyuán, mǎidān!', tiles: ['服务员，', '买单！'] }
    ],
    shadowing: [
      { hz: '老板，我们要一个鸳鸯锅，微辣就好！', py: 'Lǎobǎn, wǒmen yào yí gè yuānyāngguō, wēilà jiù hǎo!', th: 'เถ้าแก่ ขอหม้อสองช่องหม้อหนึ่ง เอาเผ็ดน้อยพอนะ!' },
      { hz: '再来一盘肥牛和两瓶冰可乐。', py: 'Zài lái yì pán féiniú hé liǎng píng bīng kělè.', th: 'ขอเนื้อสไลด์เพิ่มอีกจาน กับโค้กเย็น 2 ขวด' }
    ]
  }
];

const FLOW_CSS = `
  .sdf-shell {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .sdf-stepper {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
  }
  @media (max-width: 640px) {
    .sdf-stepper { grid-template-columns: repeat(2, 1fr); }
  }
  .sdf-step-pill {
    padding: 10px 12px;
    border-radius: 14px;
    border: 1px solid var(--sys-border, rgba(148,163,184,0.25));
    background: var(--sys-surface-2, rgba(148,163,184,0.08));
    font-size: 12.5px;
    font-weight: 700;
    display: flex;
    align-items: center;
    gap: 8px;
    opacity: 0.65;
    transition: all 0.2s ease;
  }
  .sdf-step-pill.active {
    opacity: 1;
    border-color: #10b981;
    background: rgba(16, 185, 129, 0.14);
    box-shadow: 0 4px 14px rgba(16, 185, 129, 0.16);
  }
  .sdf-step-pill.done {
    opacity: 0.92;
    border-color: rgba(16, 185, 129, 0.45);
    color: #059669;
  }
  .sdf-swipe-card {
    position: relative;
    max-width: 480px;
    margin: 6px auto;
    padding: 28px 22px;
    border-radius: 22px;
    background: linear-gradient(155deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.94));
    color: #f8fafc;
    text-align: center;
    box-shadow: 0 18px 40px rgba(15, 23, 42, 0.24);
    border: 1px solid rgba(110, 231, 183, 0.28);
    user-select: none;
    touch-action: pan-y;
    cursor: grab;
    transition: transform 0.22s ease, box-shadow 0.22s ease;
  }
  .sdf-swipe-card:active { cursor: grabbing; }
  .sdf-swipe-hint-row {
    display: flex;
    justify-content: space-between;
    font-size: 11.5px;
    color: #94a3b8;
    margin-bottom: 12px;
  }
  .sdf-tile-bank, .sdf-tile-answer {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    min-height: 54px;
    padding: 12px;
    border-radius: 14px;
    border: 1.5px dashed rgba(148, 163, 184, 0.38);
    align-items: center;
  }
  .sdf-tile-btn {
    padding: 9px 15px;
    border-radius: 12px;
    border: 1px solid rgba(16, 185, 129, 0.38);
    background: var(--sys-surface, #fff);
    color: var(--sys-text, #0f172a);
    font-size: 17px;
    font-weight: 700;
    cursor: pointer;
  }
`;

function ensureFlowCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-sdf-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-sdf-css';
  s.textContent = FLOW_CSS;
  document.head.appendChild(s);
}

export function getDailyFlowPackForToday(todayStr = '') {
  let hash = 0;
  const s = String(todayStr || new Date().toISOString().slice(0, 10));
  for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  return DAILY_FLOW_PACKS[hash % DAILY_FLOW_PACKS.length];
}

export function renderSmartDailyFlowRunner(core, host, onExit) {
  ensureFlowCss();
  const esc = core?.escapeHtml || ((x) => String(x ?? ''));
  const todayKey = core?.todayKey?.() || new Date().toISOString().slice(0, 10);
  const pack = getDailyFlowPackForToday(todayKey);

  // Build Stage 1 deck: Closed-Loop AI Memory weak items first + pack vocab
  const weakItems = getActiveWeakMemory(core, 3).map((w) => ({
    hz: w.hz,
    py: w.py || '',
    th: w.th || 'คำที่เคยติดจากสายสนทนา/การพูด',
    fromMemory: true,
    lastScore: w.lastScore
  }));
  const seenHz = new Set(weakItems.map((w) => w.hz));
  const stage1Deck = [
    ...weakItems,
    ...pack.vocab.filter((v) => !seenHz.has(v.hz)).map((v) => ({ ...v, fromMemory: false }))
  ].slice(0, 5);

  let stage = 1; // 1 | 2 | 3 | 4 | 5 (complete)
  let cardIdx = 0;
  let cardRevealed = false;

  let sentIdx = 0;
  let chosenTiles = [];
  let shuffledBank = [];
  let sentChecked = null; // null | 'ok' | 'err'

  let shIdx = 0;
  let shListening = false;
  let shInterim = '';
  let shResult = null;
  let shAudioUrl = null;
  let shCtrl = null;

  let callHandle = null;

  function cleanupActive() {
    if (shCtrl) {
      try { shCtrl.cancel ? shCtrl.cancel() : shCtrl.stop(); } catch (_) {}
      shCtrl = null;
    }
    if (callHandle) {
      try { callHandle.stop?.(); } catch (_) {}
      callHandle = null;
    }
    if (shAudioUrl) {
      try { URL.revokeObjectURL(shAudioUrl); } catch (_) {}
      shAudioUrl = null;
    }
    core?.stopSpeech?.();
  }

  function prepareSentence(idx) {
    sentIdx = idx;
    chosenTiles = [];
    sentChecked = null;
    const item = pack.sentences[sentIdx];
    shuffledBank = item.tiles
      .map((t, i) => ({ id: i, text: t, sort: Math.sin(idx * 17 + i * 31) }))
      .sort((a, b) => a.sort - b.sort);
  }

  prepareSentence(0);

  function bindCardSwipe(cardEl, onLeft, onRight) {
    if (!cardEl) return;
    let startX = 0;
    let deltaX = 0;
    let dragging = false;

    cardEl.addEventListener('pointerdown', (e) => {
      if (e.target?.closest?.('button')) return;
      dragging = true;
      startX = e.clientX;
      deltaX = 0;
      cardEl.style.transition = 'none';
    });

    cardEl.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      deltaX = e.clientX - startX;
      const rot = Math.max(-12, Math.min(12, deltaX * 0.06));
      cardEl.style.transform = `translateX(${deltaX}px) rotate(${rot}deg)`;
    });

    const finishDrag = () => {
      if (!dragging) return;
      dragging = false;
      cardEl.style.transition = 'transform 0.22s ease';
      if (deltaX > 75) {
        cardEl.style.transform = 'translateX(260px) rotate(14deg)';
        setTimeout(onRight, 150);
      } else if (deltaX < -75) {
        cardEl.style.transform = 'translateX(-260px) rotate(-14deg)';
        setTimeout(onLeft, 150);
      } else {
        cardEl.style.transform = '';
      }
    };

    cardEl.addEventListener('pointerup', finishDrag);
    cardEl.addEventListener('pointercancel', finishDrag);
    cardEl.addEventListener('pointerleave', finishDrag);
  }

  function renderStepperHtml() {
    const steps = [
      { n: 1, label: '1. ทวนศัพท์ & AI Memory' },
      { n: 2, label: '2. แต่งประโยคใช้จริง' },
      { n: 3, label: '3. พูดตาม Shadowing' },
      { n: 4, label: '4. โทรคุยสด AI 2 รอบ' }
    ];
    return `
      <div class="sdf-stepper">
        ${steps.map((s) => `
          <div class="sdf-step-pill ${stage === s.n ? 'active' : ''} ${stage > s.n ? 'done' : ''}">
            <span>${stage > s.n ? '✅' : (stage === s.n ? '▶️' : '⏳')}</span>
            <span>${esc(s.label)}</span>
          </div>
        `).join('')}
      </div>
    `;
  }

  function advanceCard(remembered) {
    const cur = stage1Deck[cardIdx];
    if (!remembered && cur) {
      recordAiWeakItem(core, {
        hz: cur.hz,
        py: cur.py,
        th: cur.th,
        score: 68,
        source: 'Daily Flow · การ์ดศัพท์',
        tip: 'ปัดซ้ายทวนซ้ำใน Smart Daily Flow'
      });
    } else if (remembered) {
      core?.addXp?.(5, 'daily-flow-card');
    }
    if (cardIdx + 1 < stage1Deck.length) {
      cardIdx++;
      cardRevealed = false;
      render();
      core?.speak?.(stage1Deck[cardIdx].hz);
    } else {
      stage = 2;
      prepareSentence(0);
      render();
    }
  }

  function render() {
    if (stage === 5) {
      host.innerHTML = `
        <div class="card-panel sdf-shell" style="text-align:center;padding:32px 20px">
          <div style="font-size:56px">🏆🎉</div>
          <h2 style="margin:4px 0">สุดยอด! จบภารกิจ Smart Daily Flow วันนี้ครบ 4 ทักษะแล้ว!</h2>
          <p class="m1-muted">ธีมวันนี้: <strong>${esc(pack.theme)}</strong> · ได้ทั้งคำศัพท์ แต่งประโยค พูดออกเสียง และโทรคุยสดกับคนจีน AI</p>
          <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;margin-top:12px">
            <button type="button" class="btn-primary" id="sdf-finish-home">🏠 กลับหน้าแรกวันนี้</button>
            <button type="button" class="btn-secondary" id="sdf-go-superapp">📱 ลองฝึกกดแอปจีนต่อ →</button>
          </div>
        </div>
      `;
      host.querySelector('#sdf-finish-home')?.addEventListener('click', () => {
        cleanupActive();
        onExit?.();
      });
      host.querySelector('#sdf-go-superapp')?.addEventListener('click', () => {
        cleanupActive();
        core?.switchTab?.('china-superapp');
      });
      return;
    }

    if (stage === 1) {
      const card = stage1Deck[cardIdx];
      host.innerHTML = `
        <div class="card-panel sdf-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div>
              <span class="m1-tag">⚡ Smart Daily Flow 15 นาที · ${esc(pack.theme)}</span>
              <h3 style="margin:6px 0 0">ขั้นที่ 1/4: ทวนศัพท์สำคัญ & จุดอ่อน AI (${cardIdx + 1}/${stage1Deck.length})</h3>
            </div>
            <button type="button" class="btn-secondary" id="sdf-exit">✕ ออก</button>
          </div>
          ${renderStepperHtml()}

          <div class="sdf-swipe-card" id="sdf-flashcard">
            <div class="sdf-swipe-hint-row">
              <span>👈 ปัดซ้าย: ยังไม่แม่น</span>
              ${card.fromMemory ? `<span style="color:#c4b5fd;font-weight:700">🧠 จากสมุดจำจุดอ่อน AI (${card.lastScore || 72}%)</span>` : `<span>การ์ดวันนี้</span>`}
              <span>ปัดขวา: จำแม่น! 👉</span>
            </div>
            <div class="hanzi-font" style="font-size:46px;font-weight:800;margin:10px 0">${esc(card.hz)}</div>
            ${cardRevealed ? `
              <div style="font-size:19px;color:#6ee7b7;font-weight:700;margin-bottom:6px">${esc(card.py)}</div>
              <div style="font-size:17px;color:#f1f5f9">${esc(card.th)}</div>
            ` : `
              <button type="button" class="btn-secondary" id="sdf-reveal" style="margin-top:8px">👁️ แตะดูพินอิน & คำแปล</button>
            `}
            <div style="margin-top:16px">
              <button type="button" class="btn-secondary" id="sdf-card-speak">🔊 ฟังเสียง HD</button>
            </div>
          </div>

          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
            <button type="button" class="btn-secondary" id="sdf-card-again">🔁 ทวนซ้ำ (ปัดซ้าย)</button>
            <button type="button" class="btn-primary" id="sdf-card-good">✅ จำแม่นแล้ว! (ปัดขวา)</button>
          </div>
        </div>
      `;

      host.querySelector('#sdf-exit')?.addEventListener('click', () => { cleanupActive(); onExit?.(); });
      host.querySelector('#sdf-reveal')?.addEventListener('click', () => {
        cardRevealed = true;
        core?.speak?.(card.hz);
        render();
      });
      host.querySelector('#sdf-card-speak')?.addEventListener('click', () => core?.speak?.(card.hz));
      host.querySelector('#sdf-card-again')?.addEventListener('click', () => advanceCard(false));
      host.querySelector('#sdf-card-good')?.addEventListener('click', () => advanceCard(true));
      bindCardSwipe(host.querySelector('#sdf-flashcard'), () => advanceCard(false), () => advanceCard(true));
      return;
    }

    if (stage === 2) {
      const sItem = pack.sentences[sentIdx];
      const available = shuffledBank.filter((b) => !chosenTiles.some((c) => c.id === b.id));
      host.innerHTML = `
        <div class="card-panel sdf-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div>
              <span class="m1-tag">🧩 ขั้นที่ 2/4 · ประกอบประโยคใช้จริง (${sentIdx + 1}/${pack.sentences.length})</span>
              <h3 style="margin:6px 0 0">เรียงเป็นภาษาจีน: "${esc(sItem.th)}"</h3>
            </div>
            <button type="button" class="btn-secondary" id="sdf-exit">✕ ออก</button>
          </div>
          ${renderStepperHtml()}

          <div style="display:flex;gap:8px;align-items:center">
            <button type="button" class="btn-secondary" id="sdf-sent-listen">🔊 ฟังเสียงใบ้</button>
            <span class="m1-muted" style="font-size:13px">${esc(sItem.py)}</span>
          </div>

          <div>
            <div style="font-size:12.5px;font-weight:700;margin-bottom:6px">คำตอบของคุณ (แตะคำเพื่อเอาออก):</div>
            <div class="sdf-tile-answer">
              ${chosenTiles.length === 0 ? `<span class="m1-muted">แตะคำด้านล่างมาเรียงตรงนี้...</span>` : chosenTiles.map((t, idx) => `
                <button type="button" class="sdf-tile-btn hanzi-font" data-rem-idx="${idx}">${esc(t.text)}</button>
              `).join('')}
            </div>
          </div>

          <div>
            <div style="font-size:12.5px;font-weight:700;margin-bottom:6px">คลังคำศัพท์:</div>
            <div class="sdf-tile-bank">
              ${available.map((t) => `
                <button type="button" class="sdf-tile-btn hanzi-font" data-add-id="${t.id}">${esc(t.text)}</button>
              `).join('')}
            </div>
          </div>

          ${sentChecked === 'ok' ? `
            <div class="ss-pron-box" style="border-color:#10b981;background:rgba(16,185,129,0.1)">
              ✅ <strong>ถูกต้องเป๊ะ!</strong> <span class="hanzi-font">${esc(sItem.tiles.join(''))}</span> (${esc(sItem.py)})
            </div>
          ` : sentChecked === 'err' ? `
            <div class="ss-pron-box" style="border-color:#f59e0b;background:rgba(245,158,11,0.1)">
              💡 ลำดับยังไม่ตรง ลองเรียงเป็น: <strong class="hanzi-font">${esc(sItem.tiles.join(' '))}</strong>
            </div>
          ` : ''}

          <div style="display:flex;gap:10px;flex-wrap:wrap">
            ${sentChecked === 'ok' ? `
              <button type="button" class="btn-primary" id="sdf-sent-next">ประโยคถัดไป →</button>
            ` : `
              <button type="button" class="btn-primary" id="sdf-sent-check" ${chosenTiles.length === 0 ? 'disabled' : ''}>ตรวจคำตอบ</button>
              <button type="button" class="btn-secondary" id="sdf-sent-reset">ล้างใหม่</button>
            `}
          </div>
        </div>
      `;

      host.querySelector('#sdf-exit')?.addEventListener('click', () => { cleanupActive(); onExit?.(); });
      host.querySelector('#sdf-sent-listen')?.addEventListener('click', () => core?.speak?.(sItem.tiles.join('')));
      host.querySelectorAll('[data-add-id]').forEach((b) => {
        b.addEventListener('click', () => {
          const hit = shuffledBank.find((x) => x.id === Number(b.dataset.addId));
          if (hit) {
            chosenTiles.push(hit);
            sentChecked = null;
            core?.speak?.(hit.text);
            render();
          }
        });
      });
      host.querySelectorAll('[data-rem-idx]').forEach((b) => {
        b.addEventListener('click', () => {
          chosenTiles.splice(Number(b.dataset.remIdx), 1);
          sentChecked = null;
          render();
        });
      });
      host.querySelector('#sdf-sent-reset')?.addEventListener('click', () => {
        chosenTiles = [];
        sentChecked = null;
        render();
      });
      host.querySelector('#sdf-sent-check')?.addEventListener('click', () => {
        const ans = chosenTiles.map((t) => t.text).join('');
        const target = sItem.tiles.join('');
        if (ans === target) {
          sentChecked = 'ok';
          core?.playChime?.('ok');
          core?.addXp?.(8, 'daily-flow-sentence');
          core?.speak?.(target);
        } else {
          sentChecked = 'err';
          core?.playChime?.('err');
        }
        render();
      });
      host.querySelector('#sdf-sent-next')?.addEventListener('click', () => {
        if (sentIdx + 1 < pack.sentences.length) {
          prepareSentence(sentIdx + 1);
          render();
        } else {
          stage = 3;
          shIdx = 0;
          shResult = null;
          render();
        }
      });
      return;
    }

    if (stage === 3) {
      const shItem = pack.shadowing[shIdx];
      host.innerHTML = `
        <div class="card-panel sdf-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div>
              <span class="m1-tag">🎙️ ขั้นที่ 3/4 · พูดตาม Shadowing (${shIdx + 1}/${pack.shadowing.length})</span>
              <h3 style="margin:6px 0 0">ฟังสำเนียง HD แล้วออกเสียงพูดตาม</h3>
            </div>
            <button type="button" class="btn-secondary" id="sdf-exit">✕ ออก</button>
          </div>
          ${renderStepperHtml()}

          <div class="ss-card" style="text-align:center;padding:22px 16px">
            <div class="hanzi-font" style="font-size:28px;font-weight:800">${esc(shItem.hz)}</div>
            <div style="font-size:16px;color:#059669;font-weight:600;margin:6px 0">${esc(shItem.py)}</div>
            <div class="m1-muted">${esc(shItem.th)}</div>

            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:14px">
              <button type="button" class="btn-secondary" id="sdf-sh-play">🔊 ฟังต้นฉบับ</button>
              <button type="button" class="btn-secondary" id="sdf-sh-slow">🐢 ฟังช้า 0.68x</button>
              <button type="button" class="btn-primary" id="sdf-sh-rec">
                ${shListening ? '⏹️ กำลังฟัง... แตะเพื่อหยุด' : '🎙️ กดพูดตาม'}
              </button>
              ${shAudioUrl ? `<button type="button" class="btn-secondary" id="sdf-sh-ab">🔄 เทียบเสียง ต้นฉบับ → คุณ</button>` : ''}
            </div>

            ${shListening ? `<div style="margin-top:10px;color:#10b981;font-weight:700">🎙️ ได้ยินสด: ${esc(shInterim || '...')}</div>` : ''}

            ${shResult ? `
              <div class="ss-pron-box" style="margin-top:14px;text-align:left">
                <strong>คะแนนออกเสียง: ${shResult.score}%</strong> · ได้ยินว่า: <span class="hanzi-font">${esc(shResult.heard)}</span>
              </div>
            ` : ''}
          </div>

          <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn-secondary" id="sdf-sh-skip">🔇 ไม่สะดวกใช้ไมค์ · ข้ามไปขั้นต่อไป</button>
            ${shResult ? `<button type="button" class="btn-primary" id="sdf-sh-next">ไปต่อ →</button>` : ''}
          </div>
        </div>
      `;

      host.querySelector('#sdf-exit')?.addEventListener('click', () => { cleanupActive(); onExit?.(); });
      host.querySelector('#sdf-sh-play')?.addEventListener('click', () => core?.speak?.(shItem.hz));
      host.querySelector('#sdf-sh-slow')?.addEventListener('click', () => speakSlow(core, shItem.hz, 0.68));
      host.querySelector('#sdf-sh-ab')?.addEventListener('click', () => {
        if (shAudioUrl) playVoiceCompare(core, shItem.hz, shAudioUrl);
      });
      host.querySelector('#sdf-sh-rec')?.addEventListener('click', () => {
        if (shListening) {
          shCtrl?.stop();
          return;
        }
        shInterim = '';
        shCtrl = startSmartVoiceCapture({
          lang: 'zh-CN',
          onStart: () => { shListening = true; render(); },
          onInterim: (t) => { shInterim = t; render(); },
          onComplete: async ({ transcript, audioUrl }) => {
            shListening = false;
            shCtrl = null;
            if (shAudioUrl) URL.revokeObjectURL(shAudioUrl);
            shAudioUrl = audioUrl;
            const map = await getCharPinyinMap(core);
            const pr = scorePronunciation(shItem.hz, shItem.py, transcript || '', map);
            shResult = { score: pr.score, heard: transcript || '' };
            if (pr.score >= 78) {
              core?.addXp?.(12, 'daily-flow-shadow');
              recordAiMasteredUtterance(core, { hz: shItem.hz, score: pr.score });
            } else {
              recordAiWeakItem(core, {
                hz: shItem.hz,
                py: shItem.py,
                th: shItem.th,
                score: pr.score,
                source: 'Daily Flow · Shadowing'
              });
            }
            render();
          },
          onError: (msg) => {
            shListening = false;
            shCtrl = null;
            core?.showToast?.(msg);
            render();
          }
        });
      });

      const goNextShadow = () => {
        if (shAudioUrl) {
          URL.revokeObjectURL(shAudioUrl);
          shAudioUrl = null;
        }
        shResult = null;
        if (shIdx + 1 < pack.shadowing.length) {
          shIdx++;
          render();
        } else {
          stage = 4;
          render();
        }
      };
      host.querySelector('#sdf-sh-next')?.addEventListener('click', goNextShadow);
      host.querySelector('#sdf-sh-skip')?.addEventListener('click', () => {
        stage = 4;
        render();
      });
      return;
    }

    if (stage === 4) {
      host.innerHTML = `
        <div class="card-panel sdf-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <div>
              <span class="m1-tag">📞 ขั้นที่ 4/4 · ปิดท้ายด้วยโทรคุยสดกับคนจีน AI</span>
              <h3 style="margin:6px 0 0">${esc(pack.missionNote)}</h3>
            </div>
            <button type="button" class="btn-primary" id="sdf-claim-win">🏆 จบภารกิจวันนี้ & รับ +60 XP</button>
          </div>
          ${renderStepperHtml()}
          <div id="sdf-call-mount"></div>
        </div>
      `;

      const claimWin = () => {
        cleanupActive();
        core?.addXp?.(60, 'smart-daily-flow-complete');
        core?.logActivity?.(3);
        window.NihaoConfetti?.();
        stage = 5;
        render();
      };

      host.querySelector('#sdf-claim-win')?.addEventListener('click', claimWin);
      const mount = host.querySelector('#sdf-call-mount');
      callHandle = renderLiveVoiceCallRunner(core, mount, claimWin, {
        initialRoleId: pack.callRoleId,
        maxUserTurns: 2,
        missionNote: pack.missionNote
      });
    }
  }

  render();
  return { stop: cleanupActive };
}
