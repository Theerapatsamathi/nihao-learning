// Shadowing 2.0 (Smart Mic + Auto-Flow Trainer + Instant A/B Voice Compare + Mini Pitch Contour + Zero-Key AI Coach),
// Tone Graph 2.0 (#12), and Smart Review 2.0 (#7).
import { SHADOWING_SETS, TONE_DRILLS } from './data.js';
import {
  scorePronunciation,
  idealToneContour,
  splitPinyinSyllables,
  extractToneNumber,
  getDueReviewItems,
  updateReviewItem
} from './scoring.js';
import {
  startSmartVoiceCapture,
  hasSpeechRecognition,
  speakSlow,
  playVoiceCompare,
  requestAiPronunciationCoach,
  renderAiCoachCardHtml,
  getCharPinyinMap,
  addToReviewQueue,
  renderPronunciationBreakdownHtml
} from './speech.js';

function normalizeRawHzToUnit(rawHz) {
  if (!Array.isArray(rawHz) || rawHz.length < 2) return [];
  const logs = rawHz.map((f) => Math.log2(f));
  const minL = Math.min(...logs);
  const maxL = Math.max(...logs);
  const span = Math.max(0.42, maxL - minL);
  return logs.map((l) => Math.min(0.95, Math.max(0.08, 0.14 + ((l - minL) / span) * 0.74)));
}

function drawToneComparisonCanvas(canvas, tones, pitchPoints, heightPx = 200) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(260, rect.width || 460);
  const h = heightPx;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, w, h);
  const padX = 28;
  const padY = 16;
  const plotW = w - padX * 2;
  const plotH = h - padY * 2;

  ctx.strokeStyle = 'rgba(142, 142, 147, 0.24)';
  ctx.lineWidth = 1;
  ctx.font = '10.5px sans-serif';
  ctx.fillStyle = '#8e8e93';
  for (let lvl = 1; lvl <= 5; lvl++) {
    const y = padY + plotH * (1 - (lvl - 1) / 4);
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(w - padX, y);
    ctx.stroke();
    ctx.fillText(String(lvl), 8, y + 3.5);
  }

  const safeTones = Array.isArray(tones) && tones.length ? tones : [1];
  const ideal = idealToneContour(safeTones, 18);
  ctx.save();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ideal.forEach((val, idx) => {
    const x = padX + (idx / Math.max(1, ideal.length - 1)) * plotW;
    const y = padY + (1 - val) * plotH;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  if (Array.isArray(pitchPoints) && pitchPoints.length > 1) {
    ctx.save();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pitchPoints.forEach((val, idx) => {
      const x = padX + (idx / Math.max(1, pitchPoints.length - 1)) * plotW;
      const y = padY + (1 - val) * plotH;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  }
}

import {
  recordAiWeakItem,
  recordAiMasteredUtterance
} from '../../modules/ai-memory.js';

function renderEqualizerBarsHtml() {
  return `
    <div class="ss-live-eq" aria-hidden="true">
      ${Array.from({ length: 16 }, () => '<span class="ss-live-eq-bar"></span>').join('')}
    </div>
  `;
}

function updateEqualizerDom(host, levels = []) {
  const bars = host?.querySelectorAll?.('.ss-live-eq-bar');
  if (!bars || !bars.length) return;
  bars.forEach((bar, idx) => {
    const lv = levels[idx] ?? 0.12;
    bar.style.height = `${Math.round(5 + lv * 24)}px`;
  });
}

/**
 * Shadowing 2.0 — Smart Voice Recorder + Auto-Flow Trainer + A/B Compare + Zero-Key AI Coach
 */
export function createShadowingController(core) {
  const topics = ['ทั้งหมด', ...new Set(SHADOWING_SETS.map((s) => s.topic))];
  const state = {
    topic: 'ทั้งหมด',
    idx: 0,
    listening: false,
    speakingTts: false,
    processingMsg: '',
    interimText: '',
    recCtrl: null,
    heard: '',
    pronResult: null,
    audioBlob: null,
    audioUrl: null,
    pitchPoints: [],
    aiEval: null,
    aiLoading: false,
    autoAi: false,
    autoFlow: false,
    autoSpeed: 'normal', // 'normal' | 'slow'
    autoStatus: '',
    autoTimer: null,
    hostEl: null
  };

  function clearAutoTimer() {
    if (state.autoTimer) {
      clearTimeout(state.autoTimer);
      state.autoTimer = null;
    }
  }

  function revokeOldAudio() {
    if (state.audioUrl) {
      try { URL.revokeObjectURL(state.audioUrl); } catch (_) {}
      state.audioUrl = null;
    }
    state.audioBlob = null;
  }

  function stopAll() {
    clearAutoTimer();
    state.autoFlow = false;
    state.autoStatus = '';
    state.speakingTts = false;
    state.listening = false;
    state.processingMsg = '';
    if (state.recCtrl) {
      try { state.recCtrl.cancel ? state.recCtrl.cancel() : state.recCtrl.stop(); } catch (_) {}
      state.recCtrl = null;
    }
    core?.stopSpeech?.();
  }

  function getFiltered() {
    return state.topic === 'ทั้งหมด'
      ? SHADOWING_SETS
      : SHADOWING_SETS.filter((s) => s.topic === state.topic);
  }

  function getCurrentItem() {
    const list = getFiltered();
    return list[state.idx % list.length] || SHADOWING_SETS[0];
  }

  function runAutoFlowStep(host) {
    if (!state.autoFlow) return;
    clearAutoTimer();
    const item = getCurrentItem();
    state.speakingTts = true;
    state.autoStatus = '🔊 ฟังต้นฉบับก่อนนะ... จบแล้วไมค์จะเปิดรับเสียงคุณอัตโนมัติ';
    render(host);

    const afterTts = () => {
      if (!state.autoFlow) return;
      state.speakingTts = false;
      state.autoStatus = '🎙️ ตาคุณพูดเลย! พูดจบเว้นจังหวะนิดเดียว ระบบตรวจให้ทันที';
      state.autoTimer = setTimeout(() => {
        if (!state.autoFlow) return;
        beginVoiceCapture(host, { fromAutoFlow: true });
      }, 280);
    };

    if (state.autoSpeed === 'slow') speakSlow(core, item.hz, 0.68, afterTts);
    else core.speak(item.hz, afterTts);
  }

  async function runAiCoach(host, item) {
    if (!state.audioBlob || state.aiLoading) return;
    state.aiLoading = true;
    render(host);
    try {
      state.aiEval = await requestAiPronunciationCoach({
        audioBlob: state.audioBlob,
        targetHz: item.hz,
        targetPy: item.py,
        targetTh: item.th,
        context: `Shadowing topic: ${item.topic}`
      });
    } catch (err) {
      core.showToast(err?.message || 'ครู AI ไม่พร้อมใช้งานชั่วคราว (ใช้ผลตรวจรายพยางค์ด้านบนได้ตามปกติ)', 'AI');
    } finally {
      state.aiLoading = false;
      render(host);
    }
  }

  function beginVoiceCapture(host, { fromAutoFlow = false } = {}) {
    if (state.listening) {
      state.recCtrl?.stop();
      return;
    }
    clearAutoTimer();
    core?.stopSpeech?.();
    state.speakingTts = false;
    const item = getCurrentItem();
    const itemTones = splitPinyinSyllables(item.py).map((s) => extractToneNumber(s));

    revokeOldAudio();
    state.heard = '';
    state.interimText = '';
    state.processingMsg = '';
    state.pronResult = null;
    state.pitchPoints = [];
    state.aiEval = null;

    state.recCtrl = startSmartVoiceCapture({
      lang: 'zh-CN',
      onStart: () => {
        state.listening = true;
        render(host);
      },
      onMeter: ({ levels, rawHz }) => {
        updateEqualizerDom(host, levels);
        if (rawHz.length >= 3) {
          state.pitchPoints = normalizeRawHzToUnit(rawHz);
          drawToneComparisonCanvas(host.querySelector('#ss-sh-contour'), itemTones, state.pitchPoints, 92);
        }
      },
      onInterim: (liveTxt) => {
        state.interimText = liveTxt;
        const interimEl = host.querySelector('#ss-sh-interim');
        if (interimEl) interimEl.textContent = liveTxt;
      },
      onProcessing: (msg) => {
        state.listening = false;
        state.processingMsg = msg;
        render(host);
      },
      onComplete: async ({ transcript, audioBlob, audioUrl, rawHz }) => {
        state.listening = false;
        state.processingMsg = '';
        state.audioBlob = audioBlob;
        state.audioUrl = audioUrl;
        state.pitchPoints = normalizeRawHzToUnit(rawHz);
        state.heard = transcript || '';

        if (state.heard) {
          const map = await getCharPinyinMap(core);
          state.pronResult = scorePronunciation(item.hz, item.py, state.heard, map);
          if (state.pronResult.score >= 78) {
            core.playChime?.('ok');
            core.addXp(10, 'speak-shadowing-pass');
            core.logActivity?.(1);
            const redeemed = recordAiMasteredUtterance(core, { hz: item.hz, score: state.pronResult.score });
            if (redeemed.length > 0) {
              core.showToast?.(`🎉 แก้มือสำเร็จ! ปลดล็อก "${redeemed[0].hz}" ออกจากสมุดจุดอ่อน AI แล้ว!`);
            }
          } else {
            core.playChime?.('err');
            addToReviewQueue(core, { hz: item.hz, py: item.py, th: item.th, source: 'Shadowing (ฝึกซ้ำ)' });
            recordAiWeakItem(core, {
              hz: item.hz,
              py: item.py,
              th: item.th,
              score: state.pronResult.score,
              source: `Shadowing · ${item.topic}`,
              tip: 'วรรณยุกต์หรือพยางค์ยังไม่ครบ ระบบเก็บไว้ให้ครู AI ชวนทวนต่ออัตโนมัติ'
            });
          }
        }

        if (state.autoAi && audioBlob) {
          runAiCoach(host, item);
        }

        if (fromAutoFlow && state.autoFlow) {
          const passed = (state.pronResult?.score || 0) >= 78;
          if (passed) {
            state.autoStatus = `🎉 ยอดเยี่ยม (${state.pronResult.score}%)! กำลังไปประโยคถัดไปอัตโนมัติ...`;
            render(host);
            state.autoTimer = setTimeout(() => {
              if (!state.autoFlow) return;
              const list = getFiltered();
              state.idx = (state.idx + 1) % list.length;
              revokeOldAudio();
              state.heard = '';
              state.pronResult = null;
              state.pitchPoints = [];
              state.aiEval = null;
              runAutoFlowStep(host);
            }, 2100);
            return;
          }
          state.autoStatus = '🐢 ยังไม่ครบทุกพยางค์ — ลองฟังช้าๆ อีกรอบแล้วพูดตามใหม่นะ!';
          render(host);
          state.autoTimer = setTimeout(() => {
            if (!state.autoFlow) return;
            speakSlow(core, item.hz, 0.68, () => {
              if (!state.autoFlow) return;
              state.autoTimer = setTimeout(() => {
                if (state.autoFlow) beginVoiceCapture(host, { fromAutoFlow: true });
              }, 300);
            });
          }, 1100);
          return;
        }

        render(host);
      },
      onError: (msg, partial) => {
        state.listening = false;
        state.processingMsg = '';
        if (partial?.audioBlob) {
          state.audioBlob = partial.audioBlob;
          state.audioUrl = partial.audioUrl;
        }
        if (state.autoFlow) {
          state.autoFlow = false;
          state.autoStatus = '';
        }
        core.showToast(msg, 'MIC');
        render(host);
      }
    });
  }

  // Spacebar shortcut to start/stop speaking effortlessly while Shadowing is mounted
  if (typeof window !== 'undefined' && !window._nihaoShadowSpaceBound) {
    window._nihaoShadowSpaceBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space' || e.repeat) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      const micBtn = document.getElementById('ss-sh-mic');
      if (!micBtn || !micBtn.offsetParent) return;
      e.preventDefault();
      micBtn.click();
    });
  }

  function render(host) {
    state.hostEl = host;
    const esc = core.escapeHtml;
    const list = getFiltered();
    const item = list[state.idx % list.length] || SHADOWING_SETS[0];
    core.preloadSpeech?.([
      item?.hz,
      list[(state.idx + 1) % list.length]?.hz,
      list[(state.idx + 2) % list.length]?.hz
    ]);
    const itemTones = splitPinyinSyllables(item.py).map((s) => extractToneNumber(s));
    const canMic = hasSpeechRecognition();

    host.innerHTML = `
      <div class="ss-card">
        <div class="ss-card-top">
          <div>
            <h3 class="ss-title">🔁 Shadowing 2.0 — ฝึกพูดตามอัจฉริยะ</h3>
            <p class="ss-muted">พูดครั้งเดียวได้ครบทั้งตรวจพยางค์ วาดกราฟวรรณยุกต์ ฟังเทียบเสียงตัวเอง และให้ครู AI วิเคราะห์เสียงจริง</p>
          </div>
          <span class="ss-pill">${(state.idx % list.length) + 1} / ${list.length} · ${esc(item.level)}</span>
        </div>

        <!-- Auto-Flow Hands-Free Trainer Bar -->
        <div class="ss-autoflow-bar">
          <div class="ss-autoflow-status">
            <span>⚡</span>
            <span>${state.autoFlow ? esc(state.autoStatus || 'โหมดไหลต่อเนื่องกำลังทำงาน...') : 'โหมดไหลต่อเนื่อง (Auto-Flow): ฟัง → เปิดไมค์พูด → ตรวจผ่านแล้วเลื่อนข้อถัดไปให้อัตโนมัติ'}</span>
          </div>
          <div class="ss-actions">
            <select id="ss-sh-autospeed" class="ss-chip" aria-label="ความเร็วเสียงต้นฉบับในโหมดไหลต่อเนื่อง">
              <option value="normal" ${state.autoSpeed === 'normal' ? 'selected' : ''}>🔊 ต้นฉบับปกติ</option>
              <option value="slow" ${state.autoSpeed === 'slow' ? 'selected' : ''}>🐢 ต้นฉบับช้า 0.68x</option>
            </select>
            <label class="ss-chip" style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">
              <input type="checkbox" id="ss-sh-autoai" ${state.autoAi ? 'checked' : ''} style="accent-color:#10b981" />
              <span>🤖 AI ตรวจอัตโนมัติ</span>
            </label>
            ${canMic ? `
              <button type="button" class="${state.autoFlow ? 'btn-secondary' : 'btn-primary'}" id="ss-sh-autoflow-btn">
                ${state.autoFlow ? '⏹️ หยุด Auto-Flow' : '▶️ เริ่มไหลต่อเนื่อง'}
              </button>
            ` : ''}
          </div>
        </div>

        <div class="ss-chip-row">
          ${topics.map((t) => `
            <button type="button" class="ss-chip ${t === state.topic ? 'active' : ''}" data-topic="${esc(t)}">${esc(t)}</button>
          `).join('')}
        </div>

        <!-- Main Interactive Speaking Stage -->
        <div class="ss-voice-stage ${state.listening ? 'is-recording' : ''} ${state.speakingTts ? 'is-speaking-tts' : ''}">
          <div class="ss-hz hanzi-font" style="font-size:30px;letter-spacing:1px">${esc(item.hz)}</div>
          <div class="ss-py" style="font-size:16.5px;font-weight:600">${esc(item.py)}</div>
          <div class="ss-th" style="font-size:14px">${esc(item.th)}</div>

          <div class="ss-actions" style="justify-content:center;margin-top:4px">
            <button type="button" class="btn-secondary" id="ss-sh-play">🔊 ฟังต้นฉบับ HD</button>
            <button type="button" class="btn-secondary" id="ss-sh-slow">🐢 ฟังช้าชัดๆ (0.68x)</button>
          </div>

          ${canMic ? `
            <button type="button" class="ss-smart-mic-btn ${state.listening ? 'is-recording' : ''}" id="ss-sh-mic">
              <span>${state.listening ? '⏹️' : '🎙️'}</span>
              <span>${state.listening ? 'กำลังฟัง... (พูดจบหยุดให้อัตโนมัติ หรือแตะเพื่อจบ)' : 'แตะพูดตาม (หรือกด Spacebar)'}</span>
            </button>
          ` : `<span class="ss-muted">เบราว์เซอร์ไม่รองรับไมโครโฟน</span>`}

          ${state.listening ? `
            ${renderEqualizerBarsHtml()}
            <div class="ss-interim-pill">
              <span style="color:#10b981">●</span>
              <span id="ss-sh-interim" class="hanzi-font">${esc(state.interimText || 'เริ่มออกเสียงภาษาจีนได้เลย...')}</span>
            </div>
          ` : ''}

          ${state.processingMsg ? `<div class="ss-interim-pill">⏳ ${esc(state.processingMsg)}</div>` : ''}

          ${(state.listening || state.pitchPoints.length > 1) ? `
            <div style="width:100%;display:flex;flex-direction:column;align-items:center;gap:4px">
              <canvas id="ss-sh-contour" class="ss-mini-contour" aria-label="กราฟเส้นระดับเสียงวรรณยุกต์"></canvas>
              <span class="ss-muted" style="font-size:11.5px">เส้นประสีฟ้า = วรรณยุกต์มาตรฐาน · เส้นสีเขียว = ระดับเสียงจริงของคุณ</span>
            </div>
          ` : ''}

          ${state.audioUrl && !state.listening ? `
            <div class="ss-compare-strip">
              <button type="button" class="btn-secondary" id="ss-sh-play-me">▶️ ฟังเสียงคุณ</button>
              <button type="button" class="btn-primary" id="ss-sh-compare">🔀 เทียบ ต้นฉบับ → เสียงคุณ</button>
              <button type="button" class="btn-secondary" id="ss-sh-ai-btn" style="border-color:rgba(124,58,237,0.45)" ${state.aiLoading ? 'disabled' : ''}>
                ${state.aiLoading ? '⏳ ครู AI กำลังฟัง...' : '🤖 ให้ครู AI วิเคราะห์วรรณยุกต์จริง'}
              </button>
            </div>
          ` : ''}
        </div>

        ${state.heard ? `<div class="ss-muted">🎤 ระบบถอดเสียงได้: <strong class="hanzi-font" style="color:var(--sys-label);font-size:16px">${esc(state.heard)}</strong></div>` : ''}
        ${renderPronunciationBreakdownHtml(core, state.pronResult)}
        ${renderAiCoachCardHtml(core, state.aiEval)}

        <div class="ss-actions" style="justify-content:space-between">
          <button type="button" class="btn-secondary" id="ss-sh-prev">← ประโยคก่อนหน้า</button>
          <button type="button" class="btn-secondary" id="ss-sh-save">➕ เก็บไว้ทบทวน</button>
          <button type="button" class="btn-primary" id="ss-sh-next">ประโยคถัดไป →</button>
        </div>
      </div>
    `;

    if (state.listening || state.pitchPoints.length > 1) {
      drawToneComparisonCanvas(host.querySelector('#ss-sh-contour'), itemTones, state.pitchPoints, 92);
    }

    host.querySelectorAll('.ss-chip[data-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopAll();
        revokeOldAudio();
        state.topic = btn.dataset.topic;
        state.idx = 0;
        state.heard = '';
        state.pronResult = null;
        state.pitchPoints = [];
        state.aiEval = null;
        render(host);
      });
    });

    host.querySelector('#ss-sh-autospeed')?.addEventListener('change', (e) => {
      state.autoSpeed = e.target.value;
    });
    host.querySelector('#ss-sh-autoai')?.addEventListener('change', (e) => {
      state.autoAi = Boolean(e.target.checked);
    });
    host.querySelector('#ss-sh-autoflow-btn')?.addEventListener('click', () => {
      if (state.autoFlow) {
        stopAll();
        render(host);
      } else {
        state.autoFlow = true;
        runAutoFlowStep(host);
      }
    });

    host.querySelector('#ss-sh-play')?.addEventListener('click', () => core.speak(item.hz));
    host.querySelector('#ss-sh-slow')?.addEventListener('click', () => speakSlow(core, item.hz, 0.68));
    host.querySelector('#ss-sh-play-me')?.addEventListener('click', () => {
      if (state.audioUrl) new Audio(state.audioUrl).play().catch(() => {});
    });
    host.querySelector('#ss-sh-compare')?.addEventListener('click', () => {
      playVoiceCompare(core, item.hz, state.audioUrl, { slow: state.autoSpeed === 'slow' });
    });
    host.querySelector('#ss-sh-ai-btn')?.addEventListener('click', () => runAiCoach(host, item));

    host.querySelector('#ss-sh-prev')?.addEventListener('click', () => {
      stopAll();
      revokeOldAudio();
      state.idx = (state.idx - 1 + list.length) % list.length;
      state.heard = '';
      state.pronResult = null;
      state.pitchPoints = [];
      state.aiEval = null;
      render(host);
    });
    host.querySelector('#ss-sh-next')?.addEventListener('click', () => {
      stopAll();
      revokeOldAudio();
      state.idx = (state.idx + 1) % list.length;
      state.heard = '';
      state.pronResult = null;
      state.pitchPoints = [];
      state.aiEval = null;
      render(host);
    });
    host.querySelector('#ss-sh-save')?.addEventListener('click', (e) => {
      addToReviewQueue(core, { hz: item.hz, py: item.py, th: item.th, source: `Shadowing: ${item.topic}` });
      e.currentTarget.disabled = true;
      e.currentTarget.textContent = '✓ เพิ่มแล้ว';
      core.showToast('เพิ่มเข้าคิวทบทวนพรุ่งนี้แล้ว', 'SAVED');
    });

    host.querySelector('#ss-sh-mic')?.addEventListener('click', () => {
      if (state.autoFlow && !state.listening) {
        state.autoFlow = false;
        clearAutoTimer();
      }
      beginVoiceCapture(host, { fromAutoFlow: false });
    });
  }

  return { render, stop: stopAll };
}

/**
 * Tone Graph 2.0 (#12) — Smart Silence Detection + Playback Compare + Zero-Key AI Coach
 */
export function createToneGraphController(core) {
  const state = {
    drillIdx: 0,
    recording: false,
    recCtrl: null,
    pitchPoints: [],
    audioBlob: null,
    audioUrl: null,
    aiEval: null,
    aiLoading: false,
    statusMsg: 'กดปุ่มไมค์แล้วออกเสียงคำด้านบน ระบบจะวาดเส้นเสียงสดและหยุดให้อัตโนมัติเมื่อพูดจบ'
  };

  function stopCapture() {
    state.recording = false;
    if (state.recCtrl) {
      try { state.recCtrl.cancel ? state.recCtrl.cancel() : state.recCtrl.stop(); } catch (_) {}
      state.recCtrl = null;
    }
  }

  function render(host) {
    const esc = core.escapeHtml;
    const drill = TONE_DRILLS[state.drillIdx % TONE_DRILLS.length];
    const toneLabels = drill.tones.map((t) => (t === 5 ? 'เบา' : `เสียง ${t}`)).join(' + ');

    host.innerHTML = `
      <div class="ss-card">
        <div class="ss-card-top">
          <div>
            <h3 class="ss-title">📈 กราฟวรรณยุกต์ 2.0 (Tone Pitch Studio)</h3>
            <p class="ss-muted">เส้นประสีฟ้า = มาตรฐานเจ้าของภาษา · เส้นสีเขียว = ระดับเสียงจริงของคุณ พร้อมฟังเทียบและให้ครู AI ตรวจ</p>
          </div>
          <span class="ss-pill">${esc(toneLabels)}</span>
        </div>

        <div class="ss-chip-row">
          ${TONE_DRILLS.map((d, i) => `
            <button type="button" class="ss-chip ${i === state.drillIdx ? 'active' : ''}" data-idx="${i}">
              ${esc(d.hz)} (${esc(d.py)})
            </button>
          `).join('')}
        </div>

        <div class="ss-voice-stage ${state.recording ? 'is-recording' : ''}">
          <div class="ss-hz hanzi-font" style="font-size:34px">${esc(drill.hz)}</div>
          <div class="ss-py" style="font-size:17px;font-weight:600">${esc(drill.py)}</div>
          <div class="ss-th">${esc(drill.th)}</div>

          <div class="ss-actions" style="justify-content:center">
            <button type="button" class="btn-secondary" id="ss-tg-play">🔊 ฟังต้นฉบับ HD</button>
            <button type="button" class="btn-secondary" id="ss-tg-slow">🐢 ฟังช้า 0.68x</button>
          </div>

          <button type="button" class="ss-smart-mic-btn ${state.recording ? 'is-recording' : ''}" id="ss-tg-rec">
            <span>${state.recording ? '⏹️' : '🎙️'}</span>
            <span>${state.recording ? 'กำลังวาดกราฟเสียง... (แตะเพื่อหยุด)' : 'แตะออกเสียงวาดกราฟ'}</span>
          </button>

          ${state.recording ? renderEqualizerBarsHtml() : ''}

          ${state.audioUrl && !state.recording ? `
            <div class="ss-compare-strip">
              <button type="button" class="btn-secondary" id="ss-tg-me">▶️ ฟังเสียงคุณ</button>
              <button type="button" class="btn-primary" id="ss-tg-compare">🔀 เทียบ ต้นฉบับ → เสียงคุณ</button>
              <button type="button" class="btn-secondary" id="ss-tg-ai" ${state.aiLoading ? 'disabled' : ''}>
                ${state.aiLoading ? '⏳ ครู AI กำลังฟัง...' : '🤖 ให้ครู AI วิเคราะห์วรรณยุกต์'}
              </button>
            </div>
          ` : ''}
        </div>

        <div class="ss-canvas-wrap">
          <canvas id="ss-tg-canvas" class="ss-canvas" aria-label="กราฟเปรียบเทียบระดับเสียงวรรณยุกต์"></canvas>
        </div>
        <p class="ss-muted">${esc(state.statusMsg)}</p>
        ${renderAiCoachCardHtml(core, state.aiEval)}
      </div>
    `;

    drawToneComparisonCanvas(host.querySelector('#ss-tg-canvas'), drill.tones, state.pitchPoints, 220);

    host.querySelectorAll('.ss-chip[data-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopCapture();
        if (state.audioUrl) { try { URL.revokeObjectURL(state.audioUrl); } catch (_) {} state.audioUrl = null; }
        state.audioBlob = null;
        state.aiEval = null;
        state.drillIdx = Number(btn.dataset.idx);
        state.pitchPoints = [];
        state.statusMsg = 'กดปุ่มไมค์แล้วลองออกเสียงเทียบกับเส้นประสีฟ้าได้เลย';
        render(host);
      });
    });

    host.querySelector('#ss-tg-play')?.addEventListener('click', () => core.speak(drill.hz));
    host.querySelector('#ss-tg-slow')?.addEventListener('click', () => speakSlow(core, drill.hz, 0.68));
    host.querySelector('#ss-tg-me')?.addEventListener('click', () => {
      if (state.audioUrl) new Audio(state.audioUrl).play().catch(() => {});
    });
    host.querySelector('#ss-tg-compare')?.addEventListener('click', () => {
      playVoiceCompare(core, drill.hz, state.audioUrl);
    });
    host.querySelector('#ss-tg-ai')?.addEventListener('click', async () => {
      if (!state.audioBlob || state.aiLoading) return;
      state.aiLoading = true;
      render(host);
      try {
        state.aiEval = await requestAiPronunciationCoach({
          audioBlob: state.audioBlob,
          targetHz: drill.hz,
          targetPy: drill.py,
          targetTh: drill.th,
          context: 'Mandarin Tone Contour Drill'
        });
      } catch (err) {
        core.showToast(err?.message || 'ครู AI ไม่พร้อมใช้งานชั่วคราว', 'AI');
      } finally {
        state.aiLoading = false;
        render(host);
      }
    });

    host.querySelector('#ss-tg-rec')?.addEventListener('click', () => {
      if (state.recording) {
        state.recCtrl?.stop();
        return;
      }
      if (state.audioUrl) { try { URL.revokeObjectURL(state.audioUrl); } catch (_) {} state.audioUrl = null; }
      state.audioBlob = null;
      state.aiEval = null;
      state.pitchPoints = [];
      state.statusMsg = 'กำลังจับระดับเสียงวรรณยุกต์... ออกเสียงได้เลย!';

      state.recCtrl = startSmartVoiceCapture({
        lang: 'zh-CN',
        maxDurationMs: 4500,
        silenceStopMs: 950,
        onStart: () => {
          state.recording = true;
          render(host);
        },
        onMeter: ({ levels, rawHz }) => {
          updateEqualizerDom(host, levels);
          if (rawHz.length >= 2) {
            state.pitchPoints = normalizeRawHzToUnit(rawHz);
            drawToneComparisonCanvas(host.querySelector('#ss-tg-canvas'), drill.tones, state.pitchPoints, 220);
          }
        },
        onComplete: ({ audioBlob, audioUrl, rawHz }) => {
          state.recording = false;
          state.audioBlob = audioBlob;
          state.audioUrl = audioUrl;
          state.pitchPoints = normalizeRawHzToUnit(rawHz);
          state.statusMsg = rawHz.length >= 4
            ? `จับระดับเสียงได้ ${rawHz.length} จุด — กด "เทียบ ต้นฉบับ → เสียงคุณ" หรือให้ครู AI วิเคราะห์วรรณยุกต์ได้เลย!`
            : 'เสียงค่อนข้างสั้นหรือเบา ลองออกเสียงลากยาวขึ้นเล็กน้อยแล้วลองใหม่นะ';
          if (rawHz.length >= 4) core.addXp(5, 'speak-tone-graph');
          render(host);
        },
        onError: (msg) => {
          state.recording = false;
          state.statusMsg = msg;
          render(host);
        }
      });
    });
  }

  return { render, stop: stopCapture };
}

/**
 * Smart Review Queue 2.0 (#7) — Speak-it exercises with live equalizer & A/B compare
 */
export function createSmartReviewController(core) {
  const state = {
    idx: 0,
    listening: false,
    interimText: '',
    recCtrl: null,
    pronResult: null,
    heard: '',
    audioBlob: null,
    audioUrl: null,
    aiEval: null,
    aiLoading: false
  };

  function stopReviewMic() {
    state.listening = false;
    if (state.recCtrl) {
      try { state.recCtrl.cancel ? state.recCtrl.cancel() : state.recCtrl.stop(); } catch (_) {}
      state.recCtrl = null;
    }
  }

  function getQueue() {
    const ext = core.getExt('speak-studio') || {};
    return Array.isArray(ext.reviewQueue) ? ext.reviewQueue : [];
  }

  function saveQueue(nextQueue) {
    core.setExt('speak-studio', { reviewQueue: nextQueue }, { save: true, reason: 'speak-review-update' });
  }

  function render(host) {
    const esc = core.escapeHtml;
    const today = core.todayKey(0);
    const queue = getQueue();
    const due = getDueReviewItems(queue, today);
    const canMic = hasSpeechRecognition();

    if (queue.length === 0) {
      host.innerHTML = `
        <div class="ss-card" style="text-align:center;padding:28px 16px">
          <div style="font-size:36px">🎉</div>
          <h3 class="ss-title">ยังไม่มีประโยคในคิวทบทวน</h3>
          <p class="ss-muted">เมื่อคุณกด "เก็บไว้ทบทวน" หรือพูด Shadowing ได้ต่ำกว่าเกณฑ์ ประโยคจะถูกเก็บไว้ฝึกซ้ำที่นี่อัตโนมัติ</p>
        </div>
      `;
      return;
    }

    const activeList = due.length > 0 ? due : queue;
    const item = activeList[state.idx % activeList.length];

    host.innerHTML = `
      <div class="ss-card">
        <div class="ss-card-top">
          <div>
            <h3 class="ss-title">🧠 ทบทวนพูดอัจฉริยะ (Smart Review)</h3>
            <p class="ss-muted">ครบกำหนดวันนี้ ${due.length} ประโยค · ทั้งหมดในคิว ${queue.length} ประโยค</p>
          </div>
          <span class="ss-pill">${due.length > 0 ? 'ถึงเวลาทบทวน' : 'ฝึกซ้ำล่วงหน้า'}</span>
        </div>

        <div class="ss-voice-stage ${state.listening ? 'is-recording' : ''}">
          <span class="ss-muted" style="font-size:12px">ที่มา: ${esc(item.source || 'Speak Studio')} · ผ่านต่อเนื่อง ${item.streak || 0} ครั้ง</span>
          <div class="ss-hz hanzi-font" style="font-size:28px">${esc(item.hz)}</div>
          ${item.py ? `<div class="ss-py" style="font-size:16px;font-weight:600">${esc(item.py)}</div>` : ''}
          ${item.th ? `<div class="ss-th">${esc(item.th)}</div>` : ''}

          <div class="ss-actions" style="justify-content:center">
            <button type="button" class="btn-secondary" id="ss-rv-play">🔊 ฟังต้นฉบับ</button>
            <button type="button" class="btn-secondary" id="ss-rv-slow">🐢 0.68x</button>
            <button type="button" class="btn-secondary" id="ss-rv-pass">✓ จำแม่นแล้ว (ข้ามไปพรุ่งนี้)</button>
          </div>

          ${canMic ? `
            <button type="button" class="ss-smart-mic-btn ${state.listening ? 'is-recording' : ''}" id="ss-rv-mic">
              <span>${state.listening ? '⏹️' : '🎙️'}</span>
              <span>${state.listening ? 'กำลังฟัง... (พูดจบหยุดให้อัตโนมัติ)' : 'แตะพูดทบทวน'}</span>
            </button>
          ` : ''}

          ${state.listening ? `
            ${renderEqualizerBarsHtml()}
            <div class="ss-interim-pill"><span id="ss-rv-interim" class="hanzi-font">${esc(state.interimText || 'พูดประโยคด้านบนได้เลย...')}</span></div>
          ` : ''}

          ${state.audioUrl && !state.listening ? `
            <div class="ss-compare-strip">
              <button type="button" class="btn-secondary" id="ss-rv-me">▶️ ฟังเสียงคุณ</button>
              <button type="button" class="btn-primary" id="ss-rv-compare">🔀 เทียบ ต้นฉบับ → เสียงคุณ</button>
              <button type="button" class="btn-secondary" id="ss-rv-ai" ${state.aiLoading ? 'disabled' : ''}>
                ${state.aiLoading ? '⏳ ครู AI กำลังฟัง...' : '🤖 ครู AI ตรวจวรรณยุกต์'}
              </button>
            </div>
          ` : ''}
        </div>

        ${state.heard ? `<div class="ss-muted">🎤 ระบบได้ยินว่า: <strong class="hanzi-font">${esc(state.heard)}</strong></div>` : ''}
        ${renderPronunciationBreakdownHtml(core, state.pronResult)}
        ${renderAiCoachCardHtml(core, state.aiEval)}

        <div class="ss-actions" style="justify-content:space-between">
          <button type="button" class="btn-secondary" id="ss-rv-remove">🗑️ ลบออกจากคิว</button>
          <button type="button" class="btn-secondary" id="ss-rv-next">ประโยคถัดไป →</button>
        </div>
      </div>
    `;

    const clearAudio = () => {
      if (state.audioUrl) { try { URL.revokeObjectURL(state.audioUrl); } catch (_) {} state.audioUrl = null; }
      state.audioBlob = null;
      state.aiEval = null;
    };

    const markResult = (passed) => {
      const nextDay = core.todayKey(passed ? Math.min(7, (item.streak || 0) + 1) : 0);
      const updated = queue.map((q) => (q.id === item.id ? updateReviewItem(q, passed, nextDay, today) : q));
      saveQueue(updated);
      if (passed) {
        core.playChime?.('ok');
        core.addXp(10, 'speak-review-pass');
        core.showToast('ทบทวนผ่านแล้ว! นัดทบทวนรอบถัดไปเรียบร้อย', '+10 XP');
      }
      clearAudio();
      state.idx += 1;
      state.heard = '';
      state.pronResult = null;
      render(host);
    };

    host.querySelector('#ss-rv-play')?.addEventListener('click', () => core.speak(item.hz));
    host.querySelector('#ss-rv-slow')?.addEventListener('click', () => speakSlow(core, item.hz, 0.68));
    host.querySelector('#ss-rv-pass')?.addEventListener('click', () => markResult(true));
    host.querySelector('#ss-rv-me')?.addEventListener('click', () => {
      if (state.audioUrl) new Audio(state.audioUrl).play().catch(() => {});
    });
    host.querySelector('#ss-rv-compare')?.addEventListener('click', () => {
      playVoiceCompare(core, item.hz, state.audioUrl);
    });
    host.querySelector('#ss-rv-ai')?.addEventListener('click', async () => {
      if (!state.audioBlob || state.aiLoading) return;
      state.aiLoading = true;
      render(host);
      try {
        state.aiEval = await requestAiPronunciationCoach({
          audioBlob: state.audioBlob,
          targetHz: item.hz,
          targetPy: item.py,
          targetTh: item.th,
          context: 'Smart Review Speaking Queue'
        });
      } catch (err) {
        core.showToast(err?.message || 'ครู AI ไม่พร้อมใช้งานชั่วคราว', 'AI');
      } finally {
        state.aiLoading = false;
        render(host);
      }
    });
    host.querySelector('#ss-rv-next')?.addEventListener('click', () => {
      stopReviewMic();
      clearAudio();
      state.idx += 1;
      state.heard = '';
      state.pronResult = null;
      render(host);
    });
    host.querySelector('#ss-rv-remove')?.addEventListener('click', () => {
      stopReviewMic();
      clearAudio();
      saveQueue(queue.filter((q) => q.id !== item.id));
      state.heard = '';
      state.pronResult = null;
      render(host);
    });

    host.querySelector('#ss-rv-mic')?.addEventListener('click', () => {
      if (state.listening) { state.recCtrl?.stop(); return; }
      clearAudio();
      state.interimText = '';
      state.recCtrl = startSmartVoiceCapture({
        lang: 'zh-CN',
        onStart: () => { state.listening = true; render(host); },
        onMeter: ({ levels }) => updateEqualizerDom(host, levels),
        onInterim: (txt) => {
          state.interimText = txt;
          const el = host.querySelector('#ss-rv-interim');
          if (el) el.textContent = txt;
        },
        onComplete: async ({ transcript, audioBlob, audioUrl }) => {
          state.listening = false;
          state.audioBlob = audioBlob;
          state.audioUrl = audioUrl;
          state.heard = transcript || '';
          if (state.heard) {
            const map = await getCharPinyinMap(core);
            state.pronResult = scorePronunciation(item.hz, item.py, state.heard, map);
            if (state.pronResult.score >= 78) {
              markResult(true);
              return;
            }
          }
          core.playChime?.('err');
          render(host);
        },
        onError: (msg) => { state.listening = false; core.showToast(msg, 'MIC'); render(host); }
      });
    });
  }

  return { render, stop: stopReviewMic };
}
