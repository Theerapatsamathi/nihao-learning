import { preferences, saveFlow, playComboChime, upgradeSelects } from './hanzi-controls.js';
import { lines, trainingDay } from './hanzi-memory.js';
import {
  exercise,
  modal,
  guide,
  path,
  svg,
  shape,
  shuffle,
  dashboard,
  bindDashboard,
  mountSheet,
  quiz,
  puzzle,
  contrast,
} from './hanzi-lab.js';
import './hanzi-master.css';
import {
  HANZI_BOOTCAMP_DECKS,
  ALL_BOOTCAMP_CHARS,
  BOOTCAMP_CHAR_MAP,
  CONFUSABLE_GROUPS,
} from './hanzi-master-data.js';
import {
  getTodayDateKey,
  normalizeCharRecord,
  recordCharAttempt,
  getDueHanziList,
  getWeakHanziList,
  getDeckStats,
  selectFocusBatch,
  buildDrillSession,
  advanceDrillSession,
  buildSrsFlashcardQueue,
  advanceFlashcardQueue,
} from './hanzi-master-logic.js';
import { buildPictureBookSvg, getPictureBookMeta } from './hanzi-picture-art.js';
import { computeNextFsrs } from '../../modules/srs-sm2.js';

const uiState = {
  mode: 'foundation', // 'overview' | 'flashcard' | 'focus' | 'copy' | 'drill' | 'confusables'
  selectedDeckId: 'numbers-core',
  // Focus Learn (Picture-Book) state
  focusBatch: [],
  focusIdx: 0,
  focusPhase: 'study', // 'study' | 'check' | 'done'
  focusCheckSession: null,
  focusAnswered: null,
  // Heavy Copybook state
  copyDeckId: 'numbers-core',
  copyChar: '一',
  copyInkColor: '#111827',
  learned: [],
  // SRS Flashcard state
  fcDeckFilter: 'all',
  fcShowVisualHint: true,
  fcQueue: [],
  fcIdx: 0,
  fcFlipped: false,
  fcDoneCount: 0,
  fcRequeuedCount: 0,
  // Drill state
  drillDeckFilter: 'numbers-core',
  drillCount: 12,
  drillSession: null,
  drillAnswered: null,
  // Confusables state
  confGroupId: CONFUSABLE_GROUPS[0].id,
  // Keyboard listener cleanup
  keyHandler: null,
};

function getStore(core) {
  return core.getExt('hanziMaster') || { chars: {}, totalDrills: 0 };
}

function saveAttempt(core, hz, opts) {
  const prev = getStore(core);
  const next = recordCharAttempt(prev, hz, opts);
  if (opts.skill) {
    next.training = trainingDay(prev.training, opts.todayKey, hz, opts.skill, opts.correct);
    next.training.best = Math.max(next.training.best || 0, next.training.chain || 0);
    if (next.training.writing >= 6) next.inkDays = { ...prev.inkDays, [opts.todayKey]: true };
  }
  core.setExt('hanziMaster', next, { reason: 'hanzi-master-attempt' });
  return next;
}

function speakSlow(core, text) {
  const prevRate = core.state?.rate;
  if (core.state) core.state.rate = 0.55;
  core.speak(text, () => {
    if (core.state && prevRate !== undefined) core.state.rate = prevRate;
  });
}

function detachKeyHandler() {
  if (uiState.keyHandler && typeof window !== 'undefined') {
    window.removeEventListener('keydown', uiState.keyHandler);
    uiState.keyHandler = null;
  }
}

function startFocusBatch(core, deckId, singleChar = null) {
  const store = getStore(core);
  uiState.selectedDeckId = deckId || uiState.selectedDeckId;
  if (singleChar) {
    const found = BOOTCAMP_CHAR_MAP.get(singleChar);
    const batch = selectFocusBatch(store, found?.deckId || uiState.selectedDeckId, 5);
    uiState.focusBatch = found ? [found, ...batch.filter((c) => c.hz !== found.hz)].slice(0, 5) : batch;
  } else {
    uiState.focusBatch = selectFocusBatch(store, uiState.selectedDeckId, 5);
  }
  uiState.learned = [];
  uiState.focusIdx = 0;
  uiState.focusPhase = 'study';
  uiState.focusCheckSession = null;
  uiState.focusAnswered = null;
  uiState.mode = 'focus';
}

function startHeavyCopy(deckId, charHz = null) {
  const deck = HANZI_BOOTCAMP_DECKS.find((d) => d.id === deckId) || HANZI_BOOTCAMP_DECKS[0];
  uiState.copyDeckId = deck.id;
  uiState.copyChar = charHz && BOOTCAMP_CHAR_MAP.has(charHz) ? charHz : deck.chars[0].hz;

  uiState.mode = 'copy';
}

function startFlashcards(core, deckId = 'all') {
  const store = getStore(core);
  const todayKey = getTodayDateKey();
  uiState.fcDeckFilter = deckId || 'all';
  let queue = buildSrsFlashcardQueue(store, {
    deckId: uiState.fcDeckFilter,
    limit: 15,
    includeNew: true,
    todayKey,
  });
  if (queue.length === 0) {
    // All mastered / none due: pull a refresher batch from deck
    const pool =
      uiState.fcDeckFilter === 'all'
        ? ALL_BOOTCAMP_CHARS.slice(0, 15)
        : ALL_BOOTCAMP_CHARS.filter((c) => c.deckId === uiState.fcDeckFilter);
    queue = pool.slice(0, 12).map((c) => ({
      ...c,
      record: normalizeCharRecord(store.chars?.[c.hz], todayKey),
      retrievability: 1,
      queueTag: 'review',
      requeued: 0,
    }));
  }
  uiState.fcQueue = queue;
  uiState.fcIdx = 0;
  uiState.fcFlipped = false;
  uiState.fcDoneCount = 0;
  uiState.fcRequeuedCount = 0;
  uiState.mode = 'flashcard';
}

function startDrill(core, { deckId = null, chars = null, count = 12 } = {}) {
  const store = getStore(core);
  let targetPool = chars;
  if (!targetPool) {
    if (deckId === 'weak') {
      const weak = getWeakHanziList(store, 'all', 15);
      targetPool = weak.length >= 4 ? weak : ALL_BOOTCAMP_CHARS.slice(0, 10);
    } else if (deckId === 'due') {
      const due = getDueHanziList(store, getTodayDateKey(), 'all');
      targetPool = due.length >= 4 ? due : ALL_BOOTCAMP_CHARS.slice(0, 10);
    } else if (deckId && deckId !== 'all') {
      const deck = HANZI_BOOTCAMP_DECKS.find((d) => d.id === deckId);
      targetPool = deck
        ? deck.chars.map((c) => ({ ...c, deckId: deck.id }))
        : ALL_BOOTCAMP_CHARS.slice(0, 10);
    } else {
      targetPool = ALL_BOOTCAMP_CHARS;
    }
  }
  uiState.drillDeckFilter = deckId || 'all';
  uiState.drillCount = count;
  uiState.drillSession = buildDrillSession(targetPool, { count });
  uiState.drillAnswered = null;
  uiState.mode = 'drill';
}

function renderHeroHeader(core, store, todayKey) {
  const stats = getDeckStats(store, 'all', todayKey);
  const dueCount = stats.dueCount;
  const totalTraces = Object.values(store.chars || {}).reduce(
    (sum, r) => sum + (Number(r?.traceCount) || 0),
    0,
  );

  return `
    <div class="hm-hero">
      <div class="hm-hero-top" ${uiState.mode === 'foundation' ? 'style="display:none"' : ''}>
        <div class="hm-hero-progress-col">
          <div class="hm-hero-meta">
            <span>ความคืบหน้าชุดพื้นฐาน (${stats.startedCount}/${stats.total} ตัวที่เริ่มแล้ว)</span>
            <strong>${stats.pct}%</strong>
          </div>
          <div class="hm-progress-bar" role="progressbar" aria-valuenow="${stats.pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="hm-progress-fill" style="width:${stats.pct}%"></div>
          </div>
        </div>
        <div class="hm-stat-pills">
          <div class="hm-stat-pill is-mastered">
            <strong>${stats.masteredCount}/${stats.total}</strong>
            <span>จำแม่นแล้ว</span>
          </div>
          <div class="hm-stat-pill is-due">
            <strong>${dueCount}</strong>
            <span>รอทวน SRS</span>
          </div>
          <div class="hm-stat-pill is-learning">
            <strong>${totalTraces}</strong>
            <span>รอบที่คัดแล้ว</span>
          </div>
        </div>
      </div>

      <div class="hm-mode-tabs" role="tablist">
        <button type="button" class="hm-mode-btn ${uiState.mode === 'foundation' ? 'active' : ''}" data-hm-mode="foundation">🌱 ปูพื้นฐานจากศูนย์</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'academy' ? 'active' : ''}" data-hm-mode="academy">🧠 3,000 ตัว · ฝึกวันนี้ · เกม</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'memory' ? 'active' : ''}" data-hm-mode="memory">🎧 เขียนตามคำบอก · จุดอ่อน ${ALL_BOOTCAMP_CHARS.filter((c) => store.chars?.[c.hz]?.writeDue <= todayKey).length || ''}</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'overview' ? 'active' : ''}" data-hm-mode="overview">🗂️ ชุดสมุดภาพ 8 ด่าน</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'flashcard' ? 'active' : ''}" data-hm-mode="flashcard">🃏 แฟลชการ์ด SRS ${dueCount > 0 ? `(${dueCount})` : ''}</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'focus' ? 'active' : ''}" data-hm-mode="focus">📖 สมุดภาพทีละ 5 ตัว</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'copy' ? 'active' : ''}" data-hm-mode="copy">✍️ คัดเยอะๆ (6–30 ช่อง)</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'drill' ? 'active' : ''}" data-hm-mode="drill">⚡ ควิซทวนจำ</button>
        <button type="button" class="hm-mode-btn ${uiState.mode === 'confusables' ? 'active' : ''}" data-hm-mode="confusables">🔍 แยกตัวคล้าย</button>
      </div>
    </div>
  `;
}

function renderOverviewBody(core, store, todayKey) {
  const esc = core.escapeHtml;
  const dueList = getDueHanziList(store, todayKey, 'all');
  const recommendedDeck =
    HANZI_BOOTCAMP_DECKS.find((d) => getDeckStats(store, d.id, todayKey).pct < 100) ||
    HANZI_BOOTCAMP_DECKS[0];

  const cardsHtml = HANZI_BOOTCAMP_DECKS.map((deck) => {
    const st = getDeckStats(store, deck.id, todayKey);
    const chips = deck.chars
      .map((c) => {
        const rec = normalizeCharRecord(store.chars?.[c.hz], todayKey);
        return `<button type="button" class="hm-char-chip st-${rec.status}" data-hm-pick-char="${esc(c.hz)}" data-hm-pick-deck="${esc(deck.id)}" title="${esc(c.hz)} (${esc(c.py)}) — ${esc(c.th)}">${esc(c.hz)}</button>`;
      })
      .join('');

    return `
      <article class="hm-deck-card" style="--deck-accent:${deck.color}">
        <div class="hm-deck-head">
          <div>
            <h3 class="hm-deck-title">${deck.emoji} ${esc(deck.title)}</h3>
            <p class="hm-deck-sub">${esc(deck.subtitle)}</p>
          </div>
          <span class="hm-deck-pct">${st.pct}%</span>
        </div>
        <div class="hm-progress-bar" style="height:6px">
          <div class="hm-progress-fill" style="width:${st.pct}%;background:${deck.color}"></div>
        </div>
        <div class="hm-char-grid-5">${chips}</div>
        <div class="hm-deck-actions">
          <button type="button" class="btn-primary m1-mini-btn" data-hm-start-fc="${esc(deck.id)}">🃏 แฟลชการ์ด SRS</button>
          <div class="hm-deck-actions-sub">
            <button type="button" class="btn-secondary m1-mini-btn" data-hm-start-focus="${esc(deck.id)}">📖 สมุดภาพ</button>
            <button type="button" class="btn-secondary m1-mini-btn" data-hm-start-copy="${esc(deck.id)}">✍️ คัด 6–30 ช่อง</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  return `
    <div class="hm-spotlight">
      <div>
        <h3 class="hm-spotlight-title">🌟 แนะนำเริ่มวันนี้: ${esc(recommendedDeck.title)}</h3>
        <p class="hm-spotlight-sub">ดูภาพนิทานให้ติดตา → พลิกแฟลชการ์ด SRS ทบทวน → คัดมือรัวๆ 6–30 ช่องจนจำขึ้นใจ</p>
      </div>
      <div class="hm-spotlight-actions">
        <button type="button" class="btn-primary" id="hm-quick-fc">🃏 เปิดแฟลชการ์ด SRS ${dueList.length > 0 ? `(${dueList.length})` : '→'}</button>
        <button type="button" class="btn-secondary" id="hm-quick-focus" data-deck="${esc(recommendedDeck.id)}">📖 อ่านสมุดภาพ 5 ตัว</button>
        <button type="button" class="btn-secondary" id="hm-quick-copy" data-deck="${esc(recommendedDeck.id)}">✍️ คัดรัวๆ 6–30 ช่อง</button>
      </div>
    </div>

    <div class="hm-legend-row">
      <span><i class="hm-legend-dot" style="background:var(--sys-surface-3);border:1px solid var(--sys-separator-strong)"></i>ยังไม่เริ่ม</span>
      <span><i class="hm-legend-dot" style="background:var(--sys-orange)"></i>กำลังจำ</span>
      <span><i class="hm-legend-dot" style="background:var(--sys-accent)"></i>ทบทวน SRS</span>
      <span><i class="hm-legend-dot" style="background:var(--sys-green)"></i>จำแม่นแล้ว</span>
      <span>· แตะที่ตัวอักษรใดก็ได้เพื่อเปิดหน้าสมุดภาพของตัวนั้น</span>
    </div>

    <div class="hm-deck-grid">${cardsHtml}</div>
  `;
}

function renderFlashcardBody(core, store, todayKey) {
  const esc = core.escapeHtml;
  const deckOptions = [
    `<option value="all" ${uiState.fcDeckFilter === 'all' ? 'selected' : ''}>รวมทุกชุด (เน้นตัวถึงกำหนด SRS)</option>`,
    ...HANZI_BOOTCAMP_DECKS.map(
      (d) =>
        `<option value="${esc(d.id)}" ${uiState.fcDeckFilter === d.id ? 'selected' : ''}>${d.emoji} ${esc(d.title)}</option>`,
    ),
  ].join('');

  const toolbar = `
    <div class="hm-copy-toolbar">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <label style="font-size:0.84rem;font-weight:700">ชุดแฟลชการ์ด:</label>
        <select id="hm-fc-deck-sel" class="vb-search" style="max-width:250px">${deckOptions}</select>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <button type="button" class="m1-chip ${uiState.fcShowVisualHint ? 'active' : ''}" id="hm-fc-toggle-hint">
          ${uiState.fcShowVisualHint ? '📖 โหมดสมุดภาพ (มีคำใบ้ภาพ)' : '🧠 โหมดปิดคำใบ้ (SRS จริง)'}
        </button>
      </div>
    </div>
  `;

  const queue = uiState.fcQueue;
  if (!queue.length || uiState.fcIdx >= queue.length) {
    return `
      ${toolbar}
      <div class="hm-pb-card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px">
        <div style="font-size:3.2rem">🎉🃏✨</div>
        <h3 style="margin:0">ทบทวนแฟลชการ์ด SRS ครบชุดแล้ว!</h3>
        <p class="m1-muted" style="margin:0">
          ทบทวนสำเร็จ <strong>${uiState.fcDoneCount}</strong> รอบ
          ${uiState.fcRequeuedCount > 0 ? `· วนซ้ำตัวที่ลืม <strong>${uiState.fcRequeuedCount}</strong> ครั้งจนจำได้!` : '· จำได้แม่นทุกรอบ!'}
        </p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
          <button type="button" class="btn-primary" id="hm-fc-more">🃏 ทบทวนรอบถัดไป (15 การ์ด)</button>
          <button type="button" class="btn-secondary" id="hm-fc-to-copy">✍️ ไปคัดลายมือย้ำความจำ</button>
          <button type="button" class="btn-secondary" id="hm-back-overview">กลับหน้าชุดสมุดภาพ</button>
        </div>
      </div>
    `;
  }

  const card = queue[uiState.fcIdx];
  const rec = normalizeCharRecord(store.chars?.[card.hz], todayKey);
  const meta = getPictureBookMeta(card);
  const svgHtml = buildPictureBookSvg(card);
  const progressPct = Math.round((uiState.fcIdx / queue.length) * 100);

  const tagMap = {
    due: { cls: 'tag-due', text: '⏰ ถึงกำหนดทวน SRS' },
    again: { cls: 'tag-again', text: '🔁 วนกลับมาทวนซ้ำ!' },
    learning: { cls: 'tag-learning', text: '🌱 กำลังฝึกจำ' },
    new: { cls: 'tag-new', text: '✨ การ์ดใหม่' },
    review: { cls: 'tag-learning', text: '🔄 ทวนเสริมความแม่น' },
  };
  const tag = tagMap[card.queueTag] || tagMap.new;
  const retPct = card.retrievability > 0 ? Math.round(card.retrievability * 100) : null;

  const previewInt = (rate) => {
    if (rate === 'again') return 'วนซ้ำในรอบนี้';
    const next = computeNextFsrs(rec.fsrs || {}, rate, todayKey);
    return next.interval <= 0 ? 'ทวนวันนี้' : `+${next.interval} วัน`;
  };

  return `
    ${toolbar}
    <div class="hm-focus-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.85rem">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <strong>การ์ดที่ ${uiState.fcIdx + 1} / ${queue.length}</strong>
          <span class="hm-srs-pill ${tag.cls}">${tag.text}</span>
          ${retPct !== null ? `<span class="m1-muted">ความจำคงเหลือ ~${retPct}%</span>` : ''}
        </div>
        <span class="m1-muted">Space พลิกการ์ด · 1–4 ให้คะแนน · R ฟังเสียง</span>
      </div>

      <div class="hm-progress-bar" style="height:7px">
        <div class="hm-progress-fill" style="width:${progressPct}%"></div>
      </div>

      <div class="hm-fc-scene">
        <div class="hm-fc-3d ${uiState.fcFlipped ? 'is-flipped' : ''}" id="hm-fc-card" role="button" tabindex="0">
          <div class="hm-fc-face hm-fc-face-front">
            <span class="m1-tag">${esc(meta.label)} · ${card.strokes} ขีด</span>
            <div class="hm-drill-hanzi" style="font-size:6.8rem;margin:4px 0">${esc(card.hz)}</div>
            ${uiState.fcShowVisualHint ? `<div class="hm-pb-cue">${meta.icon} ${esc(meta.visualCue)}</div>` : ''}
            <div class="m1-muted" style="font-size:0.9rem;margin-top:4px">นึกเสียงอ่าน + ความหมายในใจ แล้วแตะการ์ดเพื่อพลิกดูสมุดภาพ 👆</div>
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-fc-say-front">🔊 ฟังเสียงใบ้</button>
          </div>

          <div class="hm-fc-face hm-fc-face-back">
            <div class="hm-fc-back-grid">
              <div class="hm-pb-art-box">
                ${svgHtml}
                <div style="font-family:'Noto Sans SC',serif;font-size:2.4rem;font-weight:700;line-height:1">${esc(card.hz)}</div>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px">
                <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap">
                  <span style="font-size:1.6rem;font-weight:800;color:#2563eb">${esc(card.py)}</span>
                  <span style="font-size:1.35rem;font-weight:800">${esc(card.th)}</span>
                </div>
                <div class="hm-pb-cue" style="align-self:flex-start">${meta.icon} ${esc(meta.visualCue)}</div>
                <div class="hm-mnemonic-box" style="margin:0">
                  <div><strong>📖 นิทานจำง่าย:</strong> ${esc(card.story)}</div>
                  <div style="margin-top:4px"><strong>📌 ตัวอย่างใช้จริง:</strong> ${esc(card.ex)}</div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <button type="button" class="btn-secondary m1-mini-btn" id="hm-fc-say-back">🔊 ฟังเสียง</button>
                  <button type="button" class="btn-secondary m1-mini-btn" id="hm-fc-copy-this">✍️ คัดตัวนี้ 6–30 ช่อง</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      ${
        uiState.fcFlipped
          ? `
        <div class="hm-rate-grid">
          <button type="button" class="hm-rate-btn r-again" data-hm-fc-rate="again"><span>1 · ลืมเลย</span><small>${previewInt('again')}</small></button>
          <button type="button" class="hm-rate-btn r-hard" data-hm-fc-rate="hard"><span>2 · เกือบได้</span><small>${previewInt('hard')}</small></button>
          <button type="button" class="hm-rate-btn r-good" data-hm-fc-rate="good"><span>3 · จำได้</span><small>${previewInt('good')}</small></button>
          <button type="button" class="hm-rate-btn r-easy" data-hm-fc-rate="easy"><span>4 · แม่นมาก</span><small>${previewInt('easy')}</small></button>
        </div>
      `
          : `
        <button type="button" class="btn-primary" id="hm-fc-reveal" style="width:100%;max-width:640px;margin:0 auto">👁️ พลิกดูภาพนิทานและเฉลย (Space)</button>
      `
      }
    </div>
  `;
}

function renderFocusBody(core) {
  const esc = core.escapeHtml;
  const batch = uiState.focusBatch;
  if (!batch.length) {
    startFocusBatch(core, uiState.selectedDeckId);
  }
  const deck =
    HANZI_BOOTCAMP_DECKS.find((d) => d.id === uiState.selectedDeckId) || HANZI_BOOTCAMP_DECKS[0];

  if (uiState.focusPhase === 'check') {
    return renderDrillCardHtml(core, uiState.focusCheckSession, uiState.focusAnswered, {
      title: `✅ เช็กความจำสมุดภาพรอบนี้ (${batch.map((c) => c.hz).join(' · ')})`,
      isFocusCheck: true,
    });
  }

  if (uiState.focusPhase === 'done') {
    const s = uiState.focusCheckSession || { correct: 0, wrong: 0, bestCombo: 0 };
    const totalAns = s.correct + s.wrong;
    const acc = totalAns > 0 ? Math.round((s.correct / totalAns) * 100) : 100;
    return `
      <div class="hm-pb-card" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px">
        <div style="font-size:3rem">🎉📖</div>
        <h3 style="margin:0">จบการฝึก 5 ตัวแล้ว!</h3>
        <div class="hm-char-strip" style="justify-content:center">
          ${batch.map((c) => `<span class="hm-char-chip st-review" style="width:46px;height:46px;font-size:1.5rem">${esc(c.hz)}</span>`).join('')}
        </div>
        <p class="m1-muted" style="margin:0">ความแม่นยำ <strong>${acc}%</strong> · คอมโบสูงสุด <strong>x${s.bestCombo}</strong> · ส่งเข้าคิวทบทวน SRS แล้ว</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">
          <button type="button" class="btn-primary" id="hm-focus-next-batch">📖 อ่านสมุดภาพ 5 ตัวถัดไป →</button>
          <button type="button" class="btn-secondary" id="hm-focus-to-copy">✍️ ไปคัดเยอะๆ 6–30 ช่องต่อ</button>
          <button type="button" class="btn-secondary" id="hm-back-overview">กลับหน้าชุดอักษร</button>
        </div>
      </div>
    `;
  }

  const cur = batch[uiState.focusIdx] || batch[0];
  const meta = getPictureBookMeta(cur);
  const svgHtml = buildPictureBookSvg(cur);
  const confHtml = (cur.confusables || [])
    .map((hz) => BOOTCAMP_CHAR_MAP.get(hz))
    .filter(Boolean)
    .map((c) => `<span class="hm-confusable-pill">${esc(c.hz)} (${esc(c.py)}: ${esc(c.th)})</span>`)
    .join('');

  return `
    <div class="hm-pb-card" style="display:flex;flex-direction:column;gap:16px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div>
          <span class="m1-tag">${deck.emoji} ${esc(deck.title)}</span>
          <strong style="margin-left:8px">หน้าสมุดภาพที่ ${uiState.focusIdx + 1} / ${batch.length}</strong>
        </div>
        <div style="display:flex;gap:6px">
          ${batch.map((c, idx) => `<button type="button" class="hm-char-chip ${idx === uiState.focusIdx ? 'st-review' : ''}" data-hm-focus-jump="${idx}">${esc(c.hz)}</button>`).join('')}
        </div>
      </div>

      <div class="hm-focus-grid">
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px">
          ${svgHtml}
          <div class="hm-hanzi-stage" id="hm-focus-stage" style="width:180px;height:180px">
            <div class="hm-hanzi-big" id="hm-focus-static-char" style="font-size:6.4rem">${esc(cur.hz)}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center">
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-focus-anim">▶️ ลำดับขีด</button>
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-focus-trace">✍️ ลากขีดเช็ก</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">
            <span style="font-size:1.75rem;font-weight:800;color:#2563eb">${esc(cur.py)}</span>
            <span style="font-size:1.45rem;font-weight:800">${esc(cur.th)}</span>
            <span class="m1-muted" style="font-size:0.84rem">(${cur.strokes} ขีด)</span>
          </div>

          <div class="hm-pb-cue" style="align-self:flex-start">${meta.icon} ภาพจำ: ${esc(meta.visualCue)}</div>

          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn-primary m1-mini-btn" id="hm-focus-say">🔊 ฟังเสียงอ่าน</button>
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-focus-slow">🐢 ฟังช้าชัดๆ</button>
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-focus-ex-say">💬 ฟังคำตัวอย่าง</button>
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-focus-open-heavy">✍️ คัดตัวนี้ 6–30 ช่อง</button>
          </div>

          <div class="hm-mnemonic-box">
            <div><strong>📖 นิทานจำง่าย:</strong> ${esc(cur.story)}</div>
            <div style="margin-top:4px"><strong>🧩 โครงสร้าง:</strong> ${esc(cur.parts)}</div>
            <div style="margin-top:4px"><strong>📌 ตัวอย่างใช้จริง:</strong> ${esc(cur.ex)}</div>
          </div>

          ${confHtml ? `<div class="hm-confusable-row"><span class="m1-muted">⚠️ ระวังจำสลับกับ:</span> ${confHtml}</div>` : ''}
          <div id="hm-trace-status" class="m1-muted" style="font-size:0.84rem"></div>

          <div class="hlab-puzzle"></div>
          <div class="hlab-sheet"></div>
        </div>
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;border-top:1px solid var(--border-subtle, rgba(148,163,184,0.22));padding-top:12px">
        <button type="button" class="btn-secondary" id="hm-focus-prev" ${uiState.focusIdx === 0 ? 'disabled' : ''}>← ตัวก่อนหน้า</button>
        ${
          uiState.focusIdx < batch.length - 1
            ? `<button type="button" class="btn-primary" id="hm-focus-next">เรียนต่อ → ตัวถัดไป</button>`
            : `<button type="button" class="btn-primary" id="hm-focus-start-check">สอบเขียนและทวน 5 ตัว →</button>`
        }
      </div>
    </div>
  `;
}

function renderHeavyCopyBody(core, store) {
  const esc = core.escapeHtml;
  const deck = HANZI_BOOTCAMP_DECKS.find((d) => d.id === uiState.copyDeckId) || HANZI_BOOTCAMP_DECKS[0];
  const cur = BOOTCAMP_CHAR_MAP.get(uiState.copyChar) || deck.chars[0];
  const meta = getPictureBookMeta(cur);
  const svgHtml = buildPictureBookSvg(cur);
  const rec = normalizeCharRecord(store.chars?.[cur.hz]);
  const inkColors = [
    { id: '#111827', label: 'หมึกดำ' },
    { id: '#1d4ed8', label: 'หมึกน้ำเงิน' },
    { id: '#dc2626', label: 'หมึกแดงครู' },
  ];

  return `
    <div class="hm-pb-card" style="display:flex;flex-direction:column;gap:14px">
      <div class="hm-copy-toolbar">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <label style="font-size:0.84rem;font-weight:700">เลือกชุดคัด:</label>
          <select id="hm-copy-deck-sel" class="vb-search" style="max-width:230px">
            ${HANZI_BOOTCAMP_DECKS.map((d) => `<option value="${esc(d.id)}" ${d.id === deck.id ? 'selected' : ''}>${d.emoji} ${esc(d.title)}</option>`).join('')}
          </select>
        </div>

        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
          <span class="m1-muted" style="font-size:0.8rem;margin-left:6px">สีหมึก:</span>
          ${inkColors.map((ink) => `<button type="button" class="hm-ink-dot ${uiState.copyInkColor === ink.id ? 'active' : ''}" style="background:${ink.id}" data-hm-copy-ink="${ink.id}" title="${ink.label}" aria-label="${ink.label}"></button>`).join('')}
        </div>
      </div>

      <div class="hm-char-strip">
        ${deck.chars
          .map((c) => {
            const isCur = c.hz === cur.hz;
            const r = normalizeCharRecord(store.chars?.[c.hz]);
            return `<button type="button" class="hm-char-chip ${isCur ? 'st-review' : `st-${r.status}`}" style="${isCur ? 'border-width:2.5px;transform:scale(1.08)' : ''}" data-hm-copy-char="${esc(c.hz)}">${esc(c.hz)}</button>`;
          })
          .join('')}
      </div>

      <div class="hm-copy-header">
        <div class="hm-pb-art-box">
          ${svgHtml}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;align-items:baseline;gap:12px;flex-wrap:wrap">
            <span style="font-family:'Noto Sans SC',serif;font-size:2.8rem;font-weight:700;line-height:1">${esc(cur.hz)}</span>
            <span style="font-size:1.5rem;font-weight:800;color:#2563eb">${esc(cur.py)}</span>
            <span style="font-size:1.3rem;font-weight:700">${esc(cur.th)}</span>
            <span class="m1-muted" style="font-size:0.82rem">(${cur.strokes} ขีด · เคยคัดแล้ว ${rec.traceCount} ครั้ง)</span>
          </div>
          <div class="hm-pb-cue" style="align-self:flex-start">${meta.icon} ${esc(meta.visualCue)}</div>
          <div style="font-size:0.88rem;line-height:1.45"><strong>📖 นิทานจำง่าย:</strong> ${esc(cur.story)} · <strong>ตัวอย่าง:</strong> ${esc(cur.ex)}</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-copy-say">🔊 ฟังเสียง</button>
            <button type="button" class="btn-secondary m1-mini-btn" id="hm-copy-anim-btn">▶️ ดูลำดับขีด</button>
          </div>
          <div id="hm-copy-anim-host" hidden style="margin-top:4px"></div>
        </div>
      </div>

      <div class="hlab-sheet"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--border-subtle, rgba(148,163,184,0.22))">
        <button type="button" class="btn-secondary" id="hm-copy-prev-char">← ตัวก่อนหน้า</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn-primary" id="hm-copy-save-next">ตัวถัดไป →</button>
        </div>
      </div>
    </div>
  `;
}

function renderDrillCardHtml(
  core,
  session,
  answered,
  { title = '⚡ ควิซขยี้ความจำ (Active Recall)', isFocusCheck = false } = {},
) {
  const esc = core.escapeHtml;
  if (!session || session.done) {
    const total = (session?.correct || 0) + (session?.wrong || 0);
    const acc = total > 0 ? Math.round(((session?.correct || 0) / total) * 100) : 100;
    const missed = session?.missedChars || [];
    return `
      <div class="hm-focus-card" style="text-align:center;align-items:center">
        <div style="font-size:3rem">${acc >= 90 ? '🏆' : acc >= 75 ? '🌟' : '💪'}</div>
        <h3 style="margin:0">จบควิซขยี้ความจำแล้ว!</h3>
        <p class="m1-muted" style="margin:0">
          ตอบถูก <strong>${session?.correct || 0}/${total}</strong> (${acc}%) · คอมโบสูงสุด <strong>x${session?.bestCombo || 0}</strong>
          ${session?.requeuedCount ? `· วนซ้ำตัวผิด <strong>${session.requeuedCount}</strong> รอบ` : ''}
        </p>
        ${
          missed.length > 0
            ? `
          <div style="width:100%;max-width:480px">
            <div class="m1-muted" style="font-size:0.84rem;margin-bottom:6px">ตัวที่ควรย้ำอีกรอบ:</div>
            <div class="hm-char-strip" style="justify-content:center">
              ${missed
                .map((hz) => {
                  const c = BOOTCAMP_CHAR_MAP.get(hz);
                  return `<span class="hm-char-chip st-learning" style="width:auto;padding:0 10px;height:36px;font-size:1rem">${esc(hz)} <small style="margin-left:4px;font-size:0.75rem">${esc(c?.th || '')}</small></span>`;
                })
                .join('')}
            </div>
          </div>
        `
            : '<div class="m1-status-pill pass">✨ แม่นเป๊ะทุกตัว ไม่มีพลาดเลย!</div>'
        }
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
          ${missed.length > 0 ? `<button type="button" class="btn-primary" id="hm-drill-retry-missed">💪 ซ้อมซ้ำเฉพาะ ${missed.length} ตัวที่ผิด</button>` : ''}
          <button type="button" class="btn-primary" id="hm-drill-again">🔄 เล่นอีกรอบ</button>
          <button type="button" class="btn-secondary" id="hm-back-overview">กลับหน้าชุดสมุดภาพ</button>
        </div>
      </div>
    `;
  }

  const q = session.queue[session.index];
  const progressPct = Math.round((session.index / session.queue.length) * 100);
  const modeLabel =
    q.mode === 'hz-to-th'
      ? 'เห็นตัวจีน → ทายความหมายไทย'
      : q.mode === 'hz-to-py'
        ? 'เห็นตัวจีน → ทายพินอิน'
        : 'เห็นความหมาย + ฟังเสียง → เลือกตัวจีนให้ถูก';

  const promptHtml =
    q.mode === 'th-to-hz'
      ? `
      <div class="m1-muted" style="font-size:0.84rem">${modeLabel} ${q.retries > 0 ? '· 🔁 วนกลับมาเช็กซ้ำ!' : ''}</div>
      <div class="hm-drill-meaning">${esc(q.item.th)}</div>
      <div class="m1-muted" style="font-size:0.95rem;margin-bottom:8px">(${esc(q.item.py)})</div>
      <button type="button" class="btn-secondary m1-mini-btn" id="hm-drill-say">🔊 ฟังเสียงใบ้</button>
    `
      : `
      <div class="m1-muted" style="font-size:0.84rem">${modeLabel} ${q.retries > 0 ? '· 🔁 วนกลับมาเช็กซ้ำ!' : ''}</div>
      <div class="hm-drill-hanzi">${esc(q.item.hz)}</div>
      <button type="button" class="btn-secondary m1-mini-btn" id="hm-drill-say">🔊 ฟังเสียง</button>
    `;

  const optionsHtml = q.options
    .map((opt, i) => {
      let cls = 'hm-opt-btn';
      if (q.mode === 'th-to-hz') cls += ' is-hanzi-opt';
      if (answered) {
        if (opt.isCorrect) cls += ' is-correct';
        else if (answered.chosenIdx === i) cls += ' is-wrong';
      }
      const label =
        q.mode === 'hz-to-th' ? esc(opt.th) : q.mode === 'hz-to-py' ? esc(opt.py) : esc(opt.hz);
      const sub =
        answered && q.mode !== 'th-to-hz'
          ? `<small class="m1-muted" style="font-size:0.74rem">${esc(opt.hz)} · ${esc(opt.py)}</small>`
          : answered && q.mode === 'th-to-hz'
            ? `<small class="m1-muted" style="font-size:0.74rem">${esc(opt.py)} · ${esc(opt.th)}</small>`
            : '';
      return `<button type="button" class="${cls}" data-hm-opt="${i}" ${answered ? 'disabled' : ''}>${label}${sub}</button>`;
    })
    .join('');

  const meta = getPictureBookMeta(q.item);
  const flowOn = preferences().flow !== false;

  return `
    <div class="hm-focus-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <strong>${esc(title)}</strong>
        <div style="display:flex;gap:8px;align-items:center;font-size:0.86rem;flex-wrap:wrap">
          <button type="button" class="btn-secondary m1-mini-btn hc-flow-toggle" id="hm-drill-autoflow" aria-pressed="${flowOn}">⚡ ไหลต่อเนื่อง${flowOn ? '' : ' (ปิด)'}</button>
          <span>ข้อ <strong>${session.index + 1}/${session.queue.length}</strong></span>
          ${session.combo >= 2 ? `<span class="m1-status-pill pass">🔥 คอมโบ x${session.combo}</span>` : ''}
        </div>
      </div>

      <div class="hm-progress-bar" style="height:7px">
        <div class="hm-progress-fill" style="width:${progressPct}%"></div>
      </div>

      <div class="hm-drill-prompt">${promptHtml}</div>

      <div class="hm-options-grid">${optionsHtml}</div>

      ${
        answered
          ? `
        <div class="hm-mnemonic-box ${answered.isCorrect ? '' : 'is-warn'}">
          <div><strong>${answered.isCorrect ? (flowOn ? '✅ ถูกต้อง! กำลังไปข้อถัดไป…' : '✅ ถูกต้อง!') : '❌ ยังไม่ใช่ — จำภาพนิทานนี้ไว้:'}</strong> ${meta.icon} ${esc(q.item.hz)} (${esc(q.item.py)}) = ${esc(q.item.th)}</div>
          <div style="margin-top:4px">📖 ${esc(q.item.story)} · ตัวอย่าง: ${esc(q.item.ex)}</div>
          ${!answered.isCorrect && (q.retries || 0) < 2 ? `<div style="margin-top:4px;font-weight:600;color:#d97706">🔁 ระบบจะวนตัวนี้กลับมาถามอีกครั้งในอีก 2 ข้อเพื่อย้ำความจำ!</div>` : ''}
        </div>
        <div style="display:flex;justify-content:flex-end">
          <button type="button" class="btn-primary" id="hm-drill-next">${isFocusCheck ? 'ข้อถัดไป →' : 'ไปต่อ →'}</button>
        </div>
      `
          : ''
      }
    </div>
  `;
}

function renderDrillSetupAndBody(core, store) {
  const esc = core.escapeHtml;
  const weakCount = getWeakHanziList(store, 'all', 20).length;
  const deckOptions = [
    `<option value="all" ${uiState.drillDeckFilter === 'all' ? 'selected' : ''}>รวมทุกชุด (80 ตัว)</option>`,
    weakCount > 0
      ? `<option value="weak" ${uiState.drillDeckFilter === 'weak' ? 'selected' : ''}>💪 เฉพาะตัวที่ยังไม่แม่น (${weakCount})</option>`
      : '',
    ...HANZI_BOOTCAMP_DECKS.map(
      (d) =>
        `<option value="${esc(d.id)}" ${uiState.drillDeckFilter === d.id ? 'selected' : ''}>${d.emoji} ${esc(d.title)}</option>`,
    ),
  ].join('');

  return `
    <div class="card-panel" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">
      <label style="font-size:0.85rem;font-weight:600">เลือกชุดฝึก:</label>
      <select id="hm-drill-deck-sel" class="vb-search" style="max-width:260px">${deckOptions}</select>
      <select id="hm-drill-count-sel" class="vb-search" style="max-width:120px">
        <option value="10" ${uiState.drillCount === 10 ? 'selected' : ''}>10 ข้อ</option>
        <option value="12" ${uiState.drillCount === 12 ? 'selected' : ''}>12 ข้อ</option>
        <option value="20" ${uiState.drillCount === 20 ? 'selected' : ''}>20 ข้อ</option>
      </select>
      <button type="button" class="btn-primary m1-mini-btn" id="hm-drill-restart">⚡ เริ่มชุดใหม่</button>
    </div>
    ${renderDrillCardHtml(core, uiState.drillSession, uiState.drillAnswered)}
  `;
}

function renderConfusablesBody(core) {
  const esc = core.escapeHtml;
  const activeGroup =
    CONFUSABLE_GROUPS.find((g) => g.id === uiState.confGroupId) || CONFUSABLE_GROUPS[0];
  const groupItems = activeGroup.chars.map((hz) => BOOTCAMP_CHAR_MAP.get(hz)).filter(Boolean);

  return `
    <div class="hm-pb-card" style="display:flex;flex-direction:column;gap:14px">
      <div>
        <h3 style="margin:0 0 4px">🔍 แยกแยะตัวอักษรหน้าตาคล้าย (จุดตายที่คนไทยจำสลับบ่อย)</h3>
        <p class="m1-muted" style="margin:0;font-size:0.86rem">เปรียบเทียบภาพนิทานและความต่างทีละขีดแบบเคียงข้างกัน แล้วกดทดสอบทันที</p>
      </div>

      <div class="m1-chip-row">
        ${CONFUSABLE_GROUPS.map(
          (g) => `
          <button type="button" class="m1-chip ${g.id === activeGroup.id ? 'active' : ''}" data-hm-conf-group="${esc(g.id)}">
            ${esc(g.chars.join(' · '))}
          </button>
        `,
        ).join('')}
      </div>

      <div class="hm-mnemonic-box is-warn">
        <strong>🎯 เคล็ดลับแยกความต่าง (${esc(activeGroup.title)}):</strong>
        <div style="margin-top:4px">${esc(activeGroup.tip)}</div>
      </div>

      <div class="hlab-contrast"></div>
      <div class="hm-compare-grid">
        ${groupItems
          .map((c) => {
            const meta = getPictureBookMeta(c);
            return `
            <div class="hm-compare-card">
              <div style="font-size:1.5rem">${meta.icon}</div>
              <div class="hm-compare-hz">${esc(c.hz)}</div>
              <div style="font-weight:700;color:#2563eb">${esc(c.py)}</div>
              <div style="font-weight:700;font-size:1.05rem">${esc(c.th)}</div>
              <div class="m1-muted" style="font-size:0.78rem">${c.strokes} ขีด · ${esc(c.parts)}</div>
              <div style="font-size:0.8rem;line-height:1.4;margin:4px 0">${esc(c.story)}</div>
              <button type="button" class="btn-secondary m1-mini-btn" data-hm-conf-say="${esc(c.hz)}">🔊 ฟังเสียง</button>
            </div>
          `;
          })
          .join('')}
      </div>

      <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;padding-top:6px">
        <button type="button" class="btn-primary" id="hm-conf-quiz">⚡ ทดสอบแยกแยะกลุ่ม ${esc(activeGroup.chars.join(' / '))} (10 ข้อ) →</button>
      </div>
    </div>
  `;
}

function mountStrokeWidget(stageEl, h, statusEl, animate = true) {
  if (!stageEl) return;
  const { style } = preferences(),
    refs = lines(h, style);
  const holder = document.createElement('div');
  holder.style.width = '100%';
  stageEl.replaceChildren(holder);
  function frame(i) {
    if (!holder.isConnected) return;
    const paint = (j) => (j < i ? '#162945' : '#c7d1db');
    holder.innerHTML =
      style === 'brush' ? shape(h, paint) : svg(refs.map((p, j) => path(p, paint(j), 48)).join(''));
    if (i < refs.length) {
      holder.firstChild.insertAdjacentHTML('beforeend', guide(refs, i));
      if (statusEl) statusEl.textContent = 'ขีดที่ ' + (i + 1) + ' จาก ' + refs.length;
      setTimeout(() => frame(i + 1), 1100);
    } else if (statusEl) statusEl.textContent = animate ? 'ครบทุกขีดแล้ว ลองเขียนตามได้เลย' : '';
  }
  frame(animate ? 0 : refs.length);
}
export function renderHanziMasterTab(core, host) {
  if (!host) return;
  detachKeyHandler();
  const store = getStore(core);
  const todayKey = getTodayDateKey();

  const redraw = () => renderHanziMasterTab(core, host);

  const save = (hz, skill, correct) => {
    saveAttempt(core, hz, { skill, correct, todayKey: getTodayDateKey() });
    if (correct) core.addXp?.(skill === 'trace' ? 1 : 3);
  };
  const memory = uiState.mode === 'memory' ? dashboard(store, todayKey) : null;
  let bodyHtml =
    uiState.mode === 'academy' ? '<section class="hm-pb-card hm3-root"></section>' : memory?.html || '';
  if (uiState.mode === 'foundation')
    bodyHtml = '<section class="hm-pb-card hf-root">กำลังเปิดบทเรียน…</section>';
  else if (uiState.mode === 'overview') {
    bodyHtml = renderOverviewBody(core, store, todayKey);
  } else if (uiState.mode === 'flashcard') {
    bodyHtml = renderFlashcardBody(core, store, todayKey);
  } else if (uiState.mode === 'focus') {
    bodyHtml = renderFocusBody(core);
  } else if (uiState.mode === 'copy') {
    bodyHtml = renderHeavyCopyBody(core, store);
  } else if (uiState.mode === 'drill') {
    if (!uiState.drillSession) {
      startDrill(core, { deckId: uiState.drillDeckFilter, count: uiState.drillCount });
    }
    bodyHtml = renderDrillSetupAndBody(core, store);
  } else if (uiState.mode === 'confusables') {
    bodyHtml = renderConfusablesBody(core);
  }

  host.innerHTML = `
    <div class="hm-wrap">
      ${renderHeroHeader(core, store, todayKey)}
      ${bodyHtml}
    </div>
  `;

  if (uiState.mode === 'foundation') {
    const root = host.querySelector('.hf-root');
    import('./hanzi-foundation.js')
      .then((m) => {
        if (root.isConnected)
          m.foundation(core, root, save, (mode) => {
            uiState.mode = mode;
            redraw();
          });
      })
      .catch((error) => {
        console.error(error);
        root.textContent = 'เปิดบทเรียนไม่ได้ กรุณาเลือกเมนูอีกครั้ง';
      });
  }
  if (uiState.mode === 'academy') {
    const root = host.querySelector('.hm3-root');
    import('./hanzi-academy.js')
      .then((m) => m.academy(core, root, save))
      .catch((e) => {
        console.error(e);
        root.textContent = 'เปิดคลังไม่ได้ กรุณาเลือกเมนูอีกครั้ง';
      });
  }
  if (memory)
    bindDashboard(core, host, save, memory, redraw, (chars) => {
      startDrill(core, { deckId: 'all', chars, count: chars.length * 3 });
      redraw();
    });
  if (uiState.mode === 'confusables') contrast(core, host, save);
  upgradeSelects(host);
  // Top mode navigation
  host.querySelectorAll('[data-hm-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const m = btn.dataset.hmMode;
      if (m === 'focus' && !uiState.focusBatch.length) {
        startFocusBatch(core, uiState.selectedDeckId);
      } else if (
        m === 'flashcard' &&
        (!uiState.fcQueue.length || uiState.fcIdx >= uiState.fcQueue.length)
      ) {
        startFlashcards(core, uiState.fcDeckFilter);
      } else if (m === 'copy') {
        startHeavyCopy(uiState.copyDeckId, uiState.copyChar);
      } else if (m === 'drill' && !uiState.drillSession) {
        startDrill(core, { deckId: uiState.drillDeckFilter, count: uiState.drillCount });
      } else {
        uiState.mode = m;
      }
      redraw();
    });
  });

  host.querySelector('#hm-back-overview')?.addEventListener('click', () => {
    uiState.mode = 'overview';
    redraw();
  });

  // Overview bindings
  host.querySelector('#hm-quick-fc')?.addEventListener('click', () => {
    startFlashcards(core, 'all');
    redraw();
  });
  host.querySelector('#hm-quick-focus')?.addEventListener('click', (e) => {
    startFocusBatch(core, e.currentTarget.dataset.deck);
    redraw();
  });
  host.querySelector('#hm-quick-copy')?.addEventListener('click', (e) => {
    startHeavyCopy(e.currentTarget.dataset.deck);
    redraw();
  });
  host.querySelectorAll('[data-hm-start-fc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startFlashcards(core, btn.dataset.hmStartFc);
      redraw();
    });
  });
  host.querySelectorAll('[data-hm-start-focus]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startFocusBatch(core, btn.dataset.hmStartFocus);
      redraw();
    });
  });
  host.querySelectorAll('[data-hm-start-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startHeavyCopy(btn.dataset.hmStartCopy);
      redraw();
    });
  });
  host.querySelectorAll('[data-hm-pick-char]').forEach((btn) => {
    btn.addEventListener('click', () => {
      startFocusBatch(core, btn.dataset.hmPickDeck, btn.dataset.hmPickChar);
      redraw();
    });
  });

  // SRS 3D Flashcard bindings
  if (uiState.mode === 'flashcard') {
    host.querySelector('#hm-fc-deck-sel')?.addEventListener('change', (e) => {
      startFlashcards(core, e.target.value);
      redraw();
    });
    host.querySelector('#hm-fc-toggle-hint')?.addEventListener('click', () => {
      uiState.fcShowVisualHint = !uiState.fcShowVisualHint;
      redraw();
    });

    const card = uiState.fcQueue[uiState.fcIdx];
    const flipCard = () => {
      if (!card || uiState.fcFlipped) return;
      uiState.fcFlipped = true;
      core.speak(card.hz);
      redraw();
    };
    const rateCard = (rate) => {
      if (!card) return;
      saveAttempt(core, card.hz, { rate, correct: rate !== 'again', todayKey });
      if (rate !== 'again') core.addXp?.(5, `ทบทวน SRS ตัว ${card.hz} สำเร็จ!`);
      const res = advanceFlashcardQueue(uiState.fcQueue, uiState.fcIdx, rate);
      uiState.fcQueue = res.queue;
      uiState.fcIdx = res.nextIdx;
      uiState.fcFlipped = false;
      uiState.fcDoneCount++;
      if (res.requeued) uiState.fcRequeuedCount++;
      redraw();
    };

    host.querySelector('#hm-fc-card')?.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      if (!uiState.fcFlipped) flipCard();
      else {
        uiState.fcFlipped = false;
        redraw();
      }
    });
    host.querySelector('#hm-fc-reveal')?.addEventListener('click', flipCard);
    host.querySelector('#hm-fc-say-front')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (card) core.speak(card.hz);
    });
    host.querySelector('#hm-fc-say-back')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (card) core.speak(card.hz);
    });
    host.querySelector('#hm-fc-copy-this')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (card) {
        startHeavyCopy(card.deckId, card.hz);
        redraw();
      }
    });
    host.querySelectorAll('[data-hm-fc-rate]').forEach((btn) => {
      btn.addEventListener('click', () => rateCard(btn.dataset.hmFcRate));
    });
    host.querySelector('#hm-fc-more')?.addEventListener('click', () => {
      startFlashcards(core, uiState.fcDeckFilter);
      redraw();
    });
    host.querySelector('#hm-fc-to-copy')?.addEventListener('click', () => {
      startHeavyCopy(uiState.fcDeckFilter === 'all' ? 'numbers-core' : uiState.fcDeckFilter);
      redraw();
    });

    if (card && typeof window !== 'undefined') {
      uiState.keyHandler = (e) => {
        if (host.querySelector('dialog[open]') || e.target.closest?.('.hc-select')) return;
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
        if (e.code === 'Space') {
          e.preventDefault();
          flipCard();
        } else if (e.key === 'r' || e.key === 'R') {
          core.speak(card.hz);
        } else if (uiState.fcFlipped) {
          if (e.key === '1') rateCard('again');
          else if (e.key === '2') rateCard('hard');
          else if (e.key === '3') rateCard('good');
          else if (e.key === '4') rateCard('easy');
        }
      };
      window.addEventListener('keydown', uiState.keyHandler);
    }
  }

  // Focus Picture-Book bindings
  if (uiState.mode === 'focus' && uiState.focusPhase === 'study') {
    const cur = uiState.focusBatch[uiState.focusIdx];
    const stageEl = host.querySelector('#hm-focus-stage');
    const statusEl = host.querySelector('#hm-trace-status');

    puzzle(host.querySelector('.hlab-puzzle'), cur.hz);
    mountSheet(core, host, cur, save, redraw);
    const refreshExample = () => mountStrokeWidget(stageEl, cur.hz, statusEl, false);
    refreshExample();
    host
      .querySelectorAll('[data-choice=style]')
      .forEach((b) => b.addEventListener('click', refreshExample));
    host.querySelector('#hm-focus-say')?.addEventListener('click', () => core.speak(cur.hz));
    host.querySelector('#hm-focus-slow')?.addEventListener('click', () => speakSlow(core, cur.hz));
    host.querySelector('#hm-focus-ex-say')?.addEventListener('click', () => {
      const exHz = String(cur.ex || '')
        .split('(')[0]
        .trim();
      core.speak(exHz || cur.hz);
    });
    host.querySelector('#hm-focus-open-heavy')?.addEventListener('click', () => {
      startHeavyCopy(cur.deckId, cur.hz);
      redraw();
    });
    host.querySelector('#hm-focus-anim')?.addEventListener('click', () => {
      mountStrokeWidget(stageEl, cur.hz, statusEl);
    });
    host.querySelector('#hm-focus-trace')?.addEventListener('click', () => {
      exercise(core, modal(host), save, [{ c: cur, stage: 0, m: 1 }], 'ลากขีดเช็ก', redraw);
    });
    host.querySelectorAll('[data-hm-focus-jump]').forEach((b) => {
      b.addEventListener('click', () => {
        uiState.focusIdx = Number(b.dataset.hmFocusJump) || 0;
        redraw();
      });
    });
    host.querySelector('#hm-focus-prev')?.addEventListener('click', () => {
      if (uiState.focusIdx > 0) {
        uiState.focusIdx--;
        redraw();
      }
    });
    host.querySelector('#hm-focus-next')?.addEventListener('click', () => {
      if (uiState.focusIdx < uiState.focusBatch.length - 1) {
        const first = !uiState.learned.includes(cur.hz);
        if (first) uiState.learned.push(cur.hz);
        const advance = () => {
          uiState.focusIdx++;
          redraw();
        };
        const prev = BOOTCAMP_CHAR_MAP.get(uiState.learned.at(-3));
        if (first && prev) quiz(core, host, save, [prev], 'ทวนหลังเรียนอีก 2 ตัว', advance);
        else advance();
      }
    });
    host.querySelector('#hm-focus-start-check')?.addEventListener('click', () => {
      const batch = uiState.focusBatch;
      const review = shuffle(batch);
      if (!uiState.learned.includes(cur.hz) && uiState.learned.length >= 2)
        review.unshift(
          ...review.splice(
            review.findIndex((c) => c.hz === uiState.learned.at(-2)),
            1,
          ),
        );
      quiz(core, host, save, review, 'สอบเขียนท้ายชุด', () => {
        const meaning = buildDrillSession(batch, { count: batch.length, modes: ['hz-to-th'] });
        const reading = buildDrillSession(batch, { count: batch.length, modes: ['hz-to-py'] });
        uiState.focusCheckSession = {
          ...meaning,
          totalInitial: batch.length * 2,
          queue: [...meaning.queue, ...reading.queue],
        };
        uiState.focusAnswered = null;
        uiState.focusPhase = 'check';
        redraw();
      });
    });
  }

  if (uiState.mode === 'focus' && uiState.focusPhase === 'done') {
    host.querySelector('#hm-focus-next-batch')?.addEventListener('click', () => {
      startFocusBatch(core, uiState.selectedDeckId);
      redraw();
    });
    host.querySelector('#hm-focus-to-copy')?.addEventListener('click', () => {
      startHeavyCopy(uiState.selectedDeckId, uiState.focusBatch[0]?.hz);
      redraw();
    });
  }

  // Heavy Copybook bindings
  if (uiState.mode === 'copy') {
    const deck =
      HANZI_BOOTCAMP_DECKS.find((d) => d.id === uiState.copyDeckId) || HANZI_BOOTCAMP_DECKS[0];
    const cur = BOOTCAMP_CHAR_MAP.get(uiState.copyChar) || deck.chars[0];
    mountSheet(core, host, cur, save, redraw, uiState.copyInkColor);
    host.querySelector('#hm-copy-deck-sel')?.addEventListener('change', (e) => {
      startHeavyCopy(e.target.value);
      redraw();
    });
    host.querySelectorAll('[data-hm-copy-ink]').forEach((b) => {
      b.addEventListener('click', () => {
        uiState.copyInkColor = b.dataset.hmCopyInk || '#111827';
        redraw();
      });
    });
    host.querySelectorAll('[data-hm-copy-char]').forEach((b) => {
      b.addEventListener('click', () => {
        uiState.copyChar = b.dataset.hmCopyChar;

        redraw();
      });
    });
    host.querySelector('#hm-copy-say')?.addEventListener('click', () => core.speak(cur.hz));
    host.querySelector('#hm-copy-anim-btn')?.addEventListener('click', () => {
      const animHost = host.querySelector('#hm-copy-anim-host');
      if (!animHost) return;
      animHost.hidden = false;
      animHost.style.width = '140px';
      animHost.style.height = '140px';
      mountStrokeWidget(animHost, cur.hz, null);
    });

    const curIdx = deck.chars.findIndex((c) => c.hz === cur.hz);
    host.querySelector('#hm-copy-prev-char')?.addEventListener('click', () => {
      const prevIdx = (curIdx - 1 + deck.chars.length) % deck.chars.length;
      uiState.copyChar = deck.chars[prevIdx].hz;

      redraw();
    });
    host.querySelector('#hm-copy-save-next')?.addEventListener('click', () => {
      const nextIdx = (curIdx + 1) % deck.chars.length;
      uiState.copyChar = deck.chars[nextIdx].hz;

      redraw();
    });
  }

  // Drill & Focus-Check shared bindings
  const activeSession =
    uiState.mode === 'focus' && uiState.focusPhase === 'check'
      ? uiState.focusCheckSession
      : uiState.mode === 'drill'
        ? uiState.drillSession
        : null;

  if (activeSession) {
    const isFocusCheck = uiState.mode === 'focus';
    const currentQ = !activeSession.done ? activeSession.queue[activeSession.index] : null;
    const clearDrillAuto = () => {
      if (uiState.drillAutoTimer) {
        clearTimeout(uiState.drillAutoTimer);
        uiState.drillAutoTimer = null;
      }
    };
    const advanceActiveDrill = () => {
      clearDrillAuto();
      const answered = isFocusCheck ? uiState.focusAnswered : uiState.drillAnswered;
      const nextSession = advanceDrillSession(activeSession, Boolean(answered?.isCorrect));
      if (isFocusCheck) {
        uiState.focusCheckSession = nextSession;
        uiState.focusAnswered = null;
        if (nextSession.done) {
          uiState.focusPhase = 'done';
          core.addXp?.(25, 'จบชุด 5 ตัวอักษรจีน!');
        }
      } else {
        uiState.drillSession = nextSession;
        uiState.drillAnswered = null;
        if (nextSession.done) {
          core.addXp?.(20, 'จบควิซขยี้ความจำอักษรจีน!');
        }
      }
      redraw();
    };

    host.querySelector('#hm-drill-autoflow')?.addEventListener('click', () => {
      clearDrillAuto();
      saveFlow(!(preferences().flow !== false));
      redraw();
    });

    host.querySelector('#hm-drill-say')?.addEventListener('click', () => {
      if (currentQ) core.speak(currentQ.item.hz);
    });

    host.querySelectorAll('[data-hm-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!currentQ) return;
        clearDrillAuto();
        const chosenIdx = Number(btn.dataset.hmOpt);
        const opt = currentQ.options[chosenIdx];
        const isCorrect = Boolean(opt?.isCorrect);
        saveAttempt(core, currentQ.item.hz, {
          correct: isCorrect,
          skill: currentQ.mode === 'hz-to-py' ? 'read' : 'meaning',
          todayKey,
        });
        core.speak(currentQ.item.hz);
        if (isCorrect) {
          playComboChime((activeSession.combo || 0) + 1, true);
          core.addXp?.(5);
        } else {
          playComboChime(1, false);
        }
        const answerPayload = { chosenIdx, isCorrect };
        if (isFocusCheck) uiState.focusAnswered = answerPayload;
        else uiState.drillAnswered = answerPayload;
        redraw();
        if (isCorrect && preferences().flow !== false) {
          uiState.drillAutoTimer = setTimeout(() => {
            uiState.drillAutoTimer = null;
            if (!host.isConnected) return;
            const curAnswered = isFocusCheck ? uiState.focusAnswered : uiState.drillAnswered;
            if (curAnswered?.isCorrect) host.querySelector('#hm-drill-next')?.click();
          }, 720);
        }
      });
    });

    host.querySelector('#hm-drill-next')?.addEventListener('click', advanceActiveDrill);

    host.querySelector('#hm-drill-restart')?.addEventListener('click', () => {
      clearDrillAuto();
      const deckSel = host.querySelector('#hm-drill-deck-sel')?.value || 'all';
      const countSel = Number(host.querySelector('#hm-drill-count-sel')?.value) || 12;
      startDrill(core, { deckId: deckSel, count: countSel });
      redraw();
    });

    host.querySelector('#hm-drill-again')?.addEventListener('click', () => {
      clearDrillAuto();
      startDrill(core, { deckId: uiState.drillDeckFilter, count: uiState.drillCount });
      redraw();
    });

    host.querySelector('#hm-drill-retry-missed')?.addEventListener('click', () => {
      const missedItems = (activeSession.missedChars || [])
        .map((hz) => BOOTCAMP_CHAR_MAP.get(hz))
        .filter(Boolean);
      if (missedItems.length) {
        startDrill(core, {
          deckId: uiState.drillDeckFilter,
          chars: missedItems,
          count: Math.max(6, missedItems.length * 2),
        });
        redraw();
      }
    });
  }

  // Confusables bindings
  if (uiState.mode === 'confusables') {
    host.querySelectorAll('[data-hm-conf-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        uiState.confGroupId = btn.dataset.hmConfGroup;
        redraw();
      });
    });
    host.querySelectorAll('[data-hm-conf-say]').forEach((btn) => {
      btn.addEventListener('click', () => core.speak(btn.dataset.hmConfSay));
    });
    host.querySelector('#hm-conf-quiz')?.addEventListener('click', () => {
      const grp = CONFUSABLE_GROUPS.find((g) => g.id === uiState.confGroupId) || CONFUSABLE_GROUPS[0];
      const items = grp.chars.map((hz) => BOOTCAMP_CHAR_MAP.get(hz)).filter(Boolean);
      startDrill(core, { deckId: 'all', chars: items, count: 10 });
      redraw();
    });
  }
}
