// Hanzi Mahjong Tile Fusion (🀄 เกมไพ่นกกระจอกผสมคำจีน · 麻将组词)
// Match 2 ivory-and-jade 3D Mahjong tiles in order to form real 2-syllable Chinese words!
// Features authentic bamboo tile clack Web Audio SFX, Combo x8 streaks, Hint, Shuffle, and HD TTS!

import { recordAiWeakItem } from '../../modules/ai-memory.js';

export const MAHJONG_DECKS = [
  {
    id: 'hsk1-core',
    title: '🀄 โต๊ะที่ 1: คำประสม HSK 1 พื้นฐาน',
    words: [
      { c1: '电', c2: '脑', hz: '电脑', py: 'diànnǎo', th: 'คอมพิวเตอร์' },
      { c1: '飞', c2: '机', hz: '飞机', py: 'fēijī', th: 'เครื่องบิน' },
      { c1: '火', c2: '车', hz: '火车', py: 'huǒchē', th: 'รถไฟ' },
      { c1: '学', c2: '校', hz: '学校', py: 'xuéxiào', th: 'โรงเรียน' },
      { c1: '医', c2: '院', hz: '医院', py: 'yīyuàn', th: 'โรงพยาบาล' },
      { c1: '朋', c2: '友', hz: '朋友', py: 'péngyou', th: 'เพื่อน' },
      { c1: '喜', c2: '欢', hz: '喜欢', py: 'xǐhuan', th: 'ชอบ' },
      { c1: '谢', c2: '谢', hz: '谢谢', py: 'xièxie', th: 'ขอบคุณ' }
    ]
  },
  {
    id: 'china-travel',
    title: '🧋 โต๊ะที่ 2: เที่ยวจีน & ของกินสุดฮิต',
    words: [
      { c1: '奶', c2: '茶', hz: '奶茶', py: 'nǎichá', th: 'ชานม' },
      { c1: '火', c2: '锅', hz: '火锅', py: 'huǒguō', th: 'หม้อไฟ' },
      { c1: '地', c2: '铁', hz: '地铁', py: 'dìtiě', th: 'รถไฟใต้ดิน' },
      { c1: '护', c2: '照', hz: '护照', py: 'hùzhào', th: 'พาสปอร์ต' },
      { c1: '扫', c2: '码', hz: '扫码', py: 'sǎomǎ', th: 'สแกน QR' },
      { c1: '门', c2: '票', hz: '门票', py: 'ménpiào', th: 'ตั๋วเข้าชม' },
      { c1: '外', c2: '卖', hz: '外卖', py: 'wàimài', th: 'สั่งเดลิเวอรี' },
      { c1: '烤', c2: '鸭', hz: '烤鸭', py: 'kǎoyā', th: 'เป็ดย่าง/เป็ดปักกิ่ง' }
    ]
  },
  {
    id: 'hsk2-life',
    title: '🐉 โต๊ะที่ 3: ชีวิตประจำวัน HSK 2–3',
    words: [
      { c1: '手', c2: '机', hz: '手机', py: 'shǒujī', th: 'โทรศัพท์มือถือ' },
      { c1: '周', c2: '末', hz: '周末', py: 'zhōumò', th: 'วันหยุดสุดสัปดาห์' },
      { c1: '咖', c2: '啡', hz: '咖啡', py: 'kāfēi', th: 'กาแฟ' },
      { c1: '超', c2: '市', hz: '超市', py: 'chāoshì', th: 'ซูเปอร์มาร์เก็ต' },
      { c1: '运', c2: '动', hz: '运动', py: 'yùndòng', th: 'ออกกำลังกาย' },
      { c1: '准', c2: '备', hz: '准备', py: 'zhǔnbèi', th: 'เตรียมตัว' },
      { c1: '休', c2: '息', hz: '休息', py: 'xiūxi', th: 'พักผ่อน' },
      { c1: '旅', c2: '游', hz: '旅游', py: 'lǚyóu', th: 'ท่องเที่ยว' }
    ]
  }
];

function playMahjongSfx(kind = 'tap') {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const t = ctx.currentTime;

    const triggerWoodClick = (delaySec, pitchHz, vol = 0.22) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitchHz, t + delaySec);
      osc.frequency.exponentialRampToValueAtTime(pitchHz * 0.42, t + delaySec + 0.055);
      gain.gain.setValueAtTime(vol, t + delaySec);
      gain.gain.exponentialRampToValueAtTime(0.001, t + delaySec + 0.065);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t + delaySec);
      osc.stop(t + delaySec + 0.07);
    };

    if (kind === 'tap') {
      triggerWoodClick(0, 740, 0.2);
    } else if (kind === 'match') {
      triggerWoodClick(0, 820, 0.26);
      triggerWoodClick(0.07, 1120, 0.28);
    } else if (kind === 'wrong') {
      triggerWoodClick(0, 290, 0.22);
    } else if (kind === 'win') {
      [523, 659, 784, 1046].forEach((f, i) => triggerWoodClick(i * 0.09, f, 0.24));
    }

    setTimeout(() => ctx.close().catch(() => {}), 650);
  } catch (_) {}
}

const MAHJONG_CSS = `
  .mj-table {
    border-radius: 24px;
    padding: 22px 18px;
    background: radial-gradient(circle at 50% 35%, #065f46, #064e3b 65%, #022c22);
    border: 5px solid #78350f;
    box-shadow: inset 0 0 42px rgba(0, 0, 0, 0.42), 0 16px 36px rgba(15, 23, 42, 0.22);
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .mj-board {
    display: grid;
    grid-template-columns: repeat(4, minmax(64px, 94px));
    gap: 12px;
    justify-content: center;
    margin: 6px auto;
  }
  @media (max-width: 440px) {
    .mj-board { gap: 9px; grid-template-columns: repeat(4, 1fr); }
  }
  .mj-tile {
    position: relative;
    height: 92px;
    border-radius: 12px;
    border: 1.5px solid #fde68a;
    background: linear-gradient(180deg, #fffbeb 0%, #fef3c7 82%, #d97706 100%);
    box-shadow: 0 7px 0 #047857, 0 11px 18px rgba(0, 0, 0, 0.38);
    color: #1e293b;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    user-select: none;
    transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.14s ease;
  }
  .mj-tile:hover:not(:disabled) {
    transform: translateY(-4px);
    box-shadow: 0 11px 0 #047857, 0 15px 22px rgba(0, 0, 0, 0.44);
  }
  .mj-tile.selected {
    transform: translateY(-7px) scale(1.04);
    border-color: #ef4444;
    background: linear-gradient(180deg, #ffffff 0%, #fee2e2 85%, #ef4444 100%);
    box-shadow: 0 10px 0 #b91c1c, 0 0 22px rgba(251, 191, 36, 0.75);
  }
  .mj-tile.hinted {
    box-shadow: 0 7px 0 #047857, 0 0 20px #fde047;
    border-color: #fde047;
  }
  .mj-tile.cleared {
    visibility: hidden;
    pointer-events: none;
  }
  .mj-tile-hz {
    font-size: 34px;
    font-weight: 900;
    color: #0f172a;
    line-height: 1.1;
  }
  .mj-tile-corner {
    position: absolute;
    top: 5px;
    left: 7px;
    font-size: 10px;
    color: #b45309;
    font-weight: 800;
  }
`;

function ensureMahjongCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-mj-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-mj-css';
  s.textContent = MAHJONG_CSS;
  document.head.appendChild(s);
}

export function buildShuffledMahjongTiles(words = []) {
  const raw = [];
  words.forEach((w, wi) => {
    raw.push({ id: `t_${wi}_1`, ch: w.c1, wordHz: w.hz, cleared: false });
    raw.push({ id: `t_${wi}_2`, ch: w.c2, wordHz: w.hz, cleared: false });
  });
  for (let i = raw.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [raw[i], raw[j]] = [raw[j], raw[i]];
  }
  return raw;
}

export function renderHanziMahjongGame(core, host) {
  ensureMahjongCss();
  const esc = core?.escapeHtml || ((x) => String(x ?? ''));

  let deckIdx = 0;
  let tiles = [];
  let remainingWords = [];
  let solvedWords = [];
  let selectedTileId = null;
  let hintedIds = new Set();
  let combo = 0;
  let maxCombo = 0;
  let seconds = 0;
  let timerId = null;
  let lastBanner = 'แตะไพ่ใบแรก (พยางค์หน้า) ตามด้วยไพ่ใบที่สอง (พยางค์หลัง) เพื่อผสมเป็นคำศัพท์จีน!';

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function startNewBoard(idx = deckIdx) {
    stopTimer();
    deckIdx = idx;
    const deck = MAHJONG_DECKS[deckIdx];
    remainingWords = [...deck.words];
    solvedWords = [];
    tiles = buildShuffledMahjongTiles(deck.words);
    selectedTileId = null;
    hintedIds.clear();
    combo = 0;
    maxCombo = 0;
    seconds = 0;
    lastBanner = '🀄 เริ่มกระดานใหม่! จับคู่ไพ่ตัวหน้า + ตัวหลังให้เป็นคำที่มีความหมาย';

    timerId = setInterval(() => {
      seconds++;
      const el = host?.querySelector?.('#mj-timer');
      if (el) el.textContent = `${seconds}s`;
    }, 1000);
    render();
  }

  function shuffleRemaining() {
    const uncleared = tiles.filter((t) => !t.cleared);
    for (let i = uncleared.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmpCh = uncleared[i].ch;
      uncleared[i].ch = uncleared[j].ch;
      uncleared[j].ch = tmpCh;
    }
    selectedTileId = null;
    hintedIds.clear();
    playMahjongSfx('tap');
    render();
  }

  function showPairHint() {
    if (remainingWords.length === 0) return;
    const target = remainingWords[0];
    const t1 = tiles.find((t) => !t.cleared && t.ch === target.c1);
    const t2 = tiles.find((t) => !t.cleared && t.id !== t1?.id && t.ch === target.c2);
    hintedIds = new Set([t1?.id, t2?.id].filter(Boolean));
    lastBanner = `💡 ใบ้ให้: หาคำที่แปลว่า "${target.th}" (${target.py})`;
    render();
  }

  function onTileClick(tileId) {
    const clicked = tiles.find((t) => t.id === tileId);
    if (!clicked || clicked.cleared) return;

    if (!selectedTileId) {
      selectedTileId = tileId;
      playMahjongSfx('tap');
      render();
      return;
    }

    if (selectedTileId === tileId) {
      selectedTileId = null;
      playMahjongSfx('tap');
      render();
      return;
    }

    const first = tiles.find((t) => t.id === selectedTileId);
    if (!first) {
      selectedTileId = tileId;
      render();
      return;
    }

    // Check if first.ch + clicked.ch (or reverse!) matches any remaining compound word!
    const forwardIdx = remainingWords.findIndex((w) => w.c1 === first.ch && w.c2 === clicked.ch);
    const reverseIdx = forwardIdx >= 0 ? -1 : remainingWords.findIndex((w) => w.c1 === clicked.ch && w.c2 === first.ch);
    const hitIdx = forwardIdx >= 0 ? forwardIdx : reverseIdx;

    if (hitIdx >= 0) {
      const matchedWord = remainingWords.splice(hitIdx, 1)[0];
      first.cleared = true;
      clicked.cleared = true;
      selectedTileId = null;
      hintedIds.clear();
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      solvedWords.unshift(matchedWord);

      playMahjongSfx('match');
      core?.speak?.(matchedWord.hz);
      lastBanner = `🀄 ผสมสำเร็จ! ${matchedWord.hz} (${matchedWord.py}) = ${matchedWord.th} ${combo >= 2 ? `🔥 Combo x${combo}!` : ''}`;

      if (remainingWords.length === 0) {
        stopTimer();
        playMahjongSfx('win');
        const bonusXp = 25 + maxCombo * 3;
        core?.addXp?.(bonusXp, 'mahjong-clear');
        core?.logActivity?.(2);
        window.NihaoConfetti?.();
        lastBanner = `🏆 เคลียร์กระดานใน ${seconds} วินาที! Max Combo x${maxCombo} · รับ +${bonusXp} XP!`;
      }
      render();
    } else {
      combo = 0;
      selectedTileId = null;
      playMahjongSfx('wrong');
      lastBanner = `❌ "${first.ch}${clicked.ch}" ยังไม่ใช่คำประสมในกระดานนี้ ลองจับคู่ใหม่นะ!`;
      // If first char belongs to a remaining word, log gentle hint in memory if repeated
      const intended = remainingWords.find((w) => w.c1 === first.ch);
      if (intended) {
        recordAiWeakItem(core, {
          hz: intended.hz,
          py: intended.py,
          th: intended.th,
          score: 74,
          source: 'ไพ่นกกระจอกผสมคำ'
        });
      }
      render();
    }
  }

  function render() {
    const isCleared = remainingWords.length === 0 && solvedWords.length > 0;

    host.innerHTML = `
      <div class="card-panel" style="display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <span class="m1-tag">🀄 Hanzi Mahjong Tile Fusion · ไพ่นกกระจอกผสมคำจีน</span>
            <h2 style="margin:6px 0 2px">จับคู่ไพ่ 2 ใบ ผสมเป็นคำศัพท์จีนให้ครบกระดาน!</h2>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${MAHJONG_DECKS.map((d, i) => `
              <button type="button" class="m1-pill ${deckIdx === i ? 'active' : ''}" data-mj-deck="${i}">${esc(d.title)}</button>
            `).join('')}
          </div>
        </div>

        <div class="mj-table">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div style="display:flex;gap:12px;align-items:center;font-weight:800">
              <span>⏱️ <span id="mj-timer">${seconds}s</span></span>
              <span style="color:#fde047">🔥 Combo x${combo}</span>
              <span style="color:#6ee7b7">🀄 เหลือ ${remainingWords.length} คู่</span>
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="lv-sub-pill" id="mj-hint">💡 ใบ้คู่คำ</button>
              <button type="button" class="lv-sub-pill" id="mj-shuffle">🔀 สับไพ่</button>
              <button type="button" class="lv-sub-pill on" id="mj-restart">🔄 กระดานใหม่</button>
            </div>
          </div>

          <div style="text-align:center;font-size:14.5px;font-weight:700;color:#fef3c7;padding:6px 10px;border-radius:10px;background:rgba(0,0,0,0.24)">
            ${esc(lastBanner)}
          </div>

          ${isCleared ? `
            <div style="text-align:center;padding:24px 12px">
              <div style="font-size:52px">🀄🏆🎉</div>
              <h3 style="margin:8px 0;color:#fde047">สุดยอดเซียนไพ่นกกระจอก! เคลียร์หมดกระดานใน ${seconds} วินาที!</h3>
              <button type="button" class="btn-primary" id="mj-next-table" style="margin-top:8px">ลุยโต๊ะถัดไป →</button>
            </div>
          ` : `
            <div class="mj-board">
              ${tiles.map((t, idx) => `
                <button
                  type="button"
                  class="mj-tile ${t.cleared ? 'cleared' : ''} ${selectedTileId === t.id ? 'selected' : ''} ${hintedIds.has(t.id) ? 'hinted' : ''}"
                  data-mj-tile="${t.id}"
                  ${t.cleared ? 'disabled' : ''}
                >
                  <span class="mj-tile-corner">${idx + 1}</span>
                  <span class="mj-tile-hz hanzi-font">${esc(t.ch)}</span>
                </button>
              `).join('')}
            </div>
          `}

          ${solvedWords.length > 0 ? `
            <div style="border-top:1px solid rgba(255,255,255,0.16);padding-top:10px">
              <div style="font-size:12px;color:#a7f3d0;margin-bottom:6px;font-weight:700">✨ คำประสมที่ผสมสำเร็จแล้ว (แตะเพื่อฟังเสียงซ้ำ):</div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${solvedWords.map((w) => `
                  <button type="button" class="lv-sub-pill on" data-mj-speak="${esc(w.hz)}">
                    <strong class="hanzi-font">${esc(w.hz)}</strong> · ${esc(w.py)} (${esc(w.th)}) 🔊
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    host.querySelectorAll('[data-mj-deck]').forEach((b) => {
      b.addEventListener('click', () => startNewBoard(Number(b.dataset.mjDeck) || 0));
    });
    host.querySelectorAll('[data-mj-tile]').forEach((b) => {
      b.addEventListener('click', () => onTileClick(b.dataset.mjTile));
    });
    host.querySelector('#mj-hint')?.addEventListener('click', showPairHint);
    host.querySelector('#mj-shuffle')?.addEventListener('click', shuffleRemaining);
    host.querySelector('#mj-restart')?.addEventListener('click', () => startNewBoard(deckIdx));
    host.querySelector('#mj-next-table')?.addEventListener('click', () => startNewBoard((deckIdx + 1) % MAHJONG_DECKS.length));
    host.querySelectorAll('[data-mj-speak]').forEach((b) => {
      b.addEventListener('click', () => core?.speak?.(b.dataset.mjSpeak));
    });
  }

  startNewBoard(0);
  return { stop: stopTimer };
}
