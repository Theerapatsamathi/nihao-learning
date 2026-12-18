// Interactive Pinyin Chart Pronunciation Coach & 10-Question 3-Axis Speaking Exam UI
// Integrates seamlessly into #tab-chart (Full 405-Syllable Pinyin Chart)

import {
  PINYIN_EXAM_MODES,
  MINIMAL_PAIR_DECKS,
  TONE_SANDHI_DRILLS,
  formatMarkedPinyin,
  getArticulationHint,
  buildChartReadingsIndex,
  evaluatePinyinSyllableAttempt,
  buildPinyinChartExam,
  buildMinimalPairQuiz
} from '../modules/pinyin-exam.js';
import { startSmartVoiceCapture, playVoiceCompare, hasSpeechRecognition } from '../features/speak-studio/speech.js';
import { analyzePitchAgainstTones, buildDetailedPronunciationReport } from '../features/month1/tone-coach-logic.js';
import { evaluateSpeakingAudio } from '../modules/gcp-ai.js';
import { playComboChime } from '../features/month1/hanzi-controls.js';

let readingsIndexCache = null;
let activeRecCtrl = null;
let lastAudioUrl = '';

function stopActiveRec() {
  if (activeRecCtrl) {
    try { activeRecCtrl.stop(); } catch { /* ignore */ }
    activeRecCtrl = null;
  }
}

function revokeLastAudio() {
  if (lastAudioUrl) {
    try { URL.revokeObjectURL(lastAudioUrl); } catch { /* ignore */ }
    lastAudioUrl = '';
  }
}

function drawMiniPitchCanvas(canvas, idealCurve = [], userCurve = []) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(220, canvas.clientWidth || 300);
  const h = 76;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  const padX = 18;
  const padY = 10;
  const pw = w - padX * 2;
  const ph = h - padY * 2;

  ctx.strokeStyle = 'rgba(142, 142, 147, 0.2)';
  ctx.lineWidth = 1;
  for (let lv = 1; lv <= 5; lv += 2) {
    const y = padY + ph * (1 - (lv - 1) / 4);
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(w - padX, y);
    ctx.stroke();
  }

  if (idealCurve.length > 1) {
    ctx.save();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    idealCurve.forEach((v, i) => {
      const x = padX + (i / (idealCurve.length - 1)) * pw;
      const y = padY + (1 - (v - 1) / 4) * ph;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  }

  if (userCurve.length > 1) {
    ctx.save();
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    userCurve.forEach((v, i) => {
      const x = padX + (i / (userCurve.length - 1)) * pw;
      const y = padY + (1 - (v - 1) / 4) * ph;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.restore();
  }
}

export function initPinyinChartSpeakingLab(core) {
  if (!core || typeof document === 'undefined') return;
  const CHART = core.data?.CHART || window.PINYIN_CHART_DATA;
  if (!CHART) return;

  const getIndex = () => {
    if (!readingsIndexCache) {
      readingsIndexCache = buildChartReadingsIndex(CHART, core.lexicon || []);
    }
    return readingsIndexCache;
  };

  const getChartExt = () => {
    const ext = core.getExt('pinyin-chart-lab') || {};
    if (!ext.mastered || typeof ext.mastered !== 'object') ext.mastered = {};
    if (!Array.isArray(ext.weakKeys)) ext.weakKeys = [];
    if (!Number.isInteger(ext.examsPassed)) ext.examsPassed = 0;
    if (!Number.isInteger(ext.bestScore)) ext.bestScore = 0;
    return ext;
  };

  const recordAttemptOutcome = (key, tone, res) => {
    core.setExt('pinyin-chart-lab', (cur) => {
      if (!cur.mastered || typeof cur.mastered !== 'object') cur.mastered = {};
      if (!Array.isArray(cur.weakKeys)) cur.weakKeys = [];
      const rec = cur.mastered[key] || { tones: [], attempts: 0 };
      rec.attempts = (rec.attempts || 0) + 1;
      if (res.passed) {
        if (!rec.tones.includes(tone)) rec.tones.push(tone);
        cur.weakKeys = cur.weakKeys.filter((k) => k !== key);
      } else if (!cur.weakKeys.includes(key)) {
        cur.weakKeys.unshift(key);
        cur.weakKeys = cur.weakKeys.slice(0, 30);
      }
      cur.mastered[key] = rec;
      return cur;
    }, { save: res.passed, reason: res.passed ? `ออกเสียงพินอิน ${formatMarkedPinyin(key.replace('|', ''), tone)} แม่นเป๊ะ!` : '' });
    paintMatrixMasteryBadges();
  };

  const paintMatrixMasteryBadges = () => {
    const ext = getChartExt();
    const matrix = document.getElementById('pinyin-matrix');
    if (!matrix) return;
    matrix.querySelectorAll('.py-cell-btn').forEach((btn) => {
      const k = btn.dataset.ckey;
      const rec = ext.mastered?.[k];
      const tonesCount = Array.isArray(rec?.tones) ? rec.tones.length : 0;
      const isWeak = ext.weakKeys.includes(k);
      btn.classList.toggle('py-cell-mastered', tonesCount >= 1);
      btn.classList.toggle('py-cell-weak', isWeak && tonesCount === 0);
    });
  };

  const ui = {
    view: 'drill', // 'drill' | 'ear' | 'sandhi' | 'exam'
    selectedTone: 1,
    listening: false,
    interim: '',
    lastResult: null,
    lastPitch: null,
    audioBlob: null,
    aiCoaching: null,
    aiBusy: false,
    examMode: 'traps',
    examActive: false,
    examFinished: false,
    examQuestions: [],
    examIdx: 0,
    examResults: [],
    // Minimal-Pair Ear Trainer state
    earDeck: 'all',
    earQuestions: [],
    earIdx: 0,
    earPicked: null,
    earScore: 0,
    earCombo: 0,
    earBlitz: false,
    earTimeLeft: 60,
    earBlitzPoints: 0,
    // Tone Sandhi & 2-Syllable Linker state
    sandhiIdx: 0,
    sandhiReport: null,
    autoFlow: (() => {
      try {
        return localStorage.getItem('nihao.pinyin.autoflow.v1') !== '0';
      } catch {
        return true;
      }
    })(),
    autoMic: (() => {
      try {
        return localStorage.getItem('nihao.pinyin.automic.v1') === '1';
      } catch {
        return false;
      }
    })()
  };

  let autoAdvanceTimer = null;
  let autoMicTimer = null;
  let earBlitzInterval = null;
  const stopEarBlitzClock = () => {
    if (earBlitzInterval !== null) {
      clearInterval(earBlitzInterval);
      earBlitzInterval = null;
    }
  };
  const getPyBlitzBest = () => {
    try {
      return Number(localStorage.getItem('nihao.pinyin.blitz.best.v1')) || 0;
    } catch {
      return 0;
    }
  };
  const savePyBlitzBest = (pts) => {
    try {
      const best = Math.max(getPyBlitzBest(), pts);
      localStorage.setItem('nihao.pinyin.blitz.best.v1', String(best));
      return best;
    } catch {
      return pts;
    }
  };
  const clearAutoAdvance = () => {
    if (autoAdvanceTimer !== null) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
    if (autoMicTimer !== null) {
      clearTimeout(autoMicTimer);
      autoMicTimer = null;
    }
  };
  const setAutoFlow = (val) => {
    ui.autoFlow = Boolean(val);
    try {
      localStorage.setItem('nihao.pinyin.autoflow.v1', ui.autoFlow ? '1' : '0');
    } catch {}
  };
  const setAutoMic = (val) => {
    ui.autoMic = Boolean(val);
    try {
      localStorage.setItem('nihao.pinyin.automic.v1', ui.autoMic ? '1' : '0');
    } catch {}
  };

  function getSelectedCellTarget() {
    const key = core.state.selectedChartKey || 'zh|i';
    const entry = CHART.syllables[key] || CHART.syllables['b|a'];
    const [ini, fin] = key.split('|');
    let tone = ui.selectedTone;
    if (!entry.chars[tone - 1]) {
      const firstValidIdx = entry.chars.findIndex(Boolean);
      tone = firstValidIdx >= 0 ? firstValidIdx + 1 : 1;
      ui.selectedTone = tone;
    }
    const char = entry.chars[tone - 1] || entry.chars.find(Boolean) || '';
    return {
      key,
      py: entry.py,
      markedPy: formatMarkedPinyin(entry.py, tone),
      initial: ini,
      final: fin,
      tone,
      char,
      rule: entry.rule || '',
      chars: entry.chars
    };
  }

  function renderAxisPills(res) {
    if (!res) return '';
    const pill = (ok, label, sub) => `
      <div class="py-axis-pill ${ok ? 'is-ok' : 'is-err'}">
        <span class="py-axis-icon">${ok ? '✓' : '✗'}</span>
        <div>
          <b>${label}</b>
          <small>${sub}</small>
        </div>
      </div>
    `;
    return `
      <div class="py-axis-grid">
        ${pill(res.initialOk, '1. พยัญชนะต้น (声母)', res.initialOk ? 'ตำแหน่งลิ้น/พ่นลมถูกต้อง' : 'ตำแหน่งลิ้นหรือพ่นลมเพี้ยน')}
        ${pill(res.finalOk, '2. สระ (韵母)', res.finalOk ? 'รูปปากและตัวสะกดชัด' : 'สระหรือตัวสะกด -n/-ng/ü เพี้ยน')}
        ${pill(res.toneOk, '3. วรรณยุกต์ (声调)', res.toneOk ? 'ระดับเสียงตรงเป๊ะ' : 'ระดับเสียงสูง-ต่ำยังไม่ตรง')}
      </div>
    `;
  }

  function triggerMicAttempt(target, onGraded) {
    if (ui.listening) {
      stopActiveRec();
      ui.listening = false;
      renderLab();
      return;
    }
    stopActiveRec();
    core.stopSpeech?.();
    revokeLastAudio();
    ui.listening = true;
    ui.interim = '';
    ui.lastResult = null;
    ui.lastPitch = null;
    ui.audioBlob = null;
    ui.aiCoaching = null;
    renderLab();

    activeRecCtrl = startSmartVoiceCapture({
      lang: 'zh-CN',
      maxDurationMs: 5500,
      silenceStopMs: 950,
      onInterim: (txt) => {
        ui.interim = txt;
        const el = document.getElementById('py-lab-interim');
        if (el) el.textContent = txt;
      },
      onComplete: ({ transcript, alts, audioBlob, audioUrl, rawHz }) => {
        ui.listening = false;
        ui.audioBlob = audioBlob || null;
        if (audioUrl) lastAudioUrl = audioUrl;

        const pitchRes = analyzePitchAgainstTones(rawHz || [], [target.tone]);
        ui.lastPitch = pitchRes;

        const graded = evaluatePinyinSyllableAttempt({
          targetPy: target.py,
          targetInitial: target.initial,
          targetFinal: target.final,
          targetTone: target.tone,
          targetChar: target.char,
          rule: target.rule,
          transcript,
          alternatives: alts || [],
          readingsIndex: getIndex(),
          pitchContourScore: pitchRes.contourScore
        });
        ui.lastResult = graded;
        recordAttemptOutcome(target.key, target.tone, graded);
        if (graded.passed) {
          core.playChime?.('ok');
          core.addXp?.(4, `ออกเสียงพินอิน ${target.markedPy}`);
        } else {
          core.playChime?.('err');
        }
        onGraded?.(graded);
        renderLab();
      },
      onError: (msg) => {
        ui.listening = false;
        core.showToast?.(msg, 'MIC');
        renderLab();
      }
    });
  }

  function renderLab() {
    const host = document.getElementById('pinyin-pron-lab');
    if (!host) return;
    const esc = core.escapeHtml;
    const ext = getChartExt();
    const masteredSyllables = Object.values(ext.mastered || {}).filter((r) => Array.isArray(r?.tones) && r.tones.length > 0).length;
    const canMic = hasSpeechRecognition();

    const headerTabsHtml = `
      <div class="py-lab-header">
        <div>
          <div class="py-lab-title-row">
            <h2 class="section-subtitle" style="margin:0">🎙️ ห้องสอบออกเสียงพินอิน 3 มิติ (พยัญชนะ · สระ · วรรณยุกต์)</h2>
            <span class="nav-badge">ผ่านแล้ว ${masteredSyllables}/405 ช่อง · สถิติสอบ ${ext.bestScore}%</span>
          </div>
          <p class="section-subdesc" style="margin:2px 0 0">แยกตรวจทีละส่วนว่าเพี้ยนที่ <b>พยัญชนะต้น</b>, <b>สระ</b> หรือ <b>วรรณยุกต์</b> พร้อมวิธีวางลิ้นและรูปปากสำหรับคนไทย</p>
        </div>
        <div class="segmented-control" role="group" style="flex-wrap:wrap">
          <button type="button" class="${ui.view === 'drill' ? 'active' : ''}" data-pylab-view="drill">🎯 ฝึกพยางค์</button>
          <button type="button" class="${ui.view === 'ear' ? 'active' : ''}" data-pylab-view="ear">🎧 แยกคู่เสียง A↔B</button>
          <button type="button" class="${ui.view === 'sandhi' ? 'active' : ''}" data-pylab-view="sandhi">🔗 เชื่อมคำ & ผันเสียง</button>
          <button type="button" class="${ui.view === 'exam' ? 'active' : ''}" data-pylab-view="exam">🏆 สอบพูด 10 ข้อ</button>
        </div>
      </div>
    `;

    let bodyHtml = '';

    if (ui.view === 'drill') {
      const target = getSelectedCellTarget();
      const hint = getArticulationHint(target);
      const rec = ext.mastered?.[target.key];
      const passedTones = Array.isArray(rec?.tones) ? rec.tones : [];

      bodyHtml = `
        <div class="py-lab-drill-grid">
          <div class="py-lab-target-box">
            <div class="py-lab-tone-selector">
              ${[1, 2, 3, 4].map((t, i) => {
                const ch = target.chars[i];
                const mk = formatMarkedPinyin(target.py, t);
                const done = passedTones.includes(t);
                return `
                  <button type="button" class="py-tone-tab ${ui.selectedTone === t ? 'active' : ''} ${done ? 'done' : ''}" data-py-tone="${t}" ${ch ? '' : 'disabled'}>
                    <span>${mk}</span>
                    <small>${ch || '—'} ${done ? '✓' : `เสียง ${t}`}</small>
                  </button>
                `;
              }).join('')}
            </div>

            <div class="py-lab-big-stage">
              <div class="py-lab-big-py">${esc(target.markedPy)}</div>
              <div class="py-lab-big-hz hanzi-font">${esc(target.char)}</div>
              <div class="py-lab-formula">
                พยัญชนะ <b>${esc(target.initial || '∅')}</b> + สระ <b>${esc(target.final)}</b> + <b>วรรณยุกต์ ${target.tone}</b>
              </div>
            </div>

            <div class="py-lab-actions">
              <button type="button" class="btn-secondary" id="py-btn-listen">🔊 ฟังต้นฉบับ</button>
              <button type="button" class="btn-secondary" id="py-btn-slow">🐢 ฟังช้าชัดๆ 0.55x</button>
              ${canMic ? `
                <button type="button" class="mic-btn ${ui.listening ? 'listening' : ''}" id="py-btn-mic">
                  ${ui.listening ? '⏹️ กำลังฟัง... (พูดเลย)' : `🎙️ กดพูด "${esc(target.markedPy)}"`}
                </button>
              ` : ''}
              ${lastAudioUrl ? `<button type="button" class="btn-secondary" id="py-btn-compare">🔁 ฟังเทียบ ต้นฉบับ ↔ เสียงคุณ</button>` : ''}
            </div>

            ${ui.listening && ui.interim ? `<div class="py-lab-interim" id="py-lab-interim">${esc(ui.interim)}</div>` : `<div id="py-lab-interim" hidden></div>`}

            <form class="py-fallback-row" id="py-type-form">
              <input type="text" class="sys-input" id="py-type-input" placeholder="ไม่มีไมค์? พิมพ์พินอิน+เลขวรรณยุกต์เพื่อทดสอบ เช่น ${esc(target.py + target.tone)}" autocomplete="off">
              <button type="submit" class="btn-secondary">ตรวจตัวสะกด</button>
            </form>
          </div>

          <div class="py-lab-coach-box">
            <div class="py-mouth-tips">
              <div class="py-tip-line"><b>👄 พยัญชนะ (${esc(target.initial || '∅')}):</b> ${esc(hint.iniCoach)}</div>
              <div class="py-tip-line"><b>🔤 สระ (${esc(target.final)}):</b> ${esc(hint.finCoach)}</div>
              <div class="py-tip-line"><b>🎵 วรรณยุกต์ ${target.tone}:</b> ${esc(hint.toneCoach)}</div>
            </div>

            ${ui.lastResult ? `
              <div class="py-result-card ${ui.lastResult.passed ? 'is-pass' : 'is-fail'}">
                <div class="py-result-head">
                  <strong>${esc(ui.lastResult.diagnosis)}</strong>
                  <span class="tabular-nums">${ui.lastResult.score}%</span>
                </div>
                ${renderAxisPills(ui.lastResult)}
                ${ui.lastPitch ? `
                  <div class="py-pitch-wrap">
                    <div class="py-pitch-legend"><span><i style="background:#38bdf8"></i> เส้นเสียงมาตรฐาน</span><span><i style="background:#10b981"></i> เสียงของคุณ</span></div>
                    <canvas id="py-pitch-canvas" height="76"></canvas>
                  </div>
                ` : ''}
                ${ui.lastResult.tips.length ? `
                  <ul class="py-fix-list">
                    ${ui.lastResult.tips.map((t) => `<li>${esc(t)}</li>`).join('')}
                  </ul>
                ` : ''}
                ${ui.audioBlob ? `
                  <div style="margin-top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                    <button type="button" class="btn-secondary" id="py-btn-ai-coach" ${ui.aiBusy ? 'disabled' : ''} style="font-size:12px;padding:5px 10px">
                      ${ui.aiBusy ? '🤖 ครู AI กำลังฟังเสียงจริง...' : '✨ ให้ครู Gemini ฟังเสียงอัดละเอียด'}
                    </button>
                    ${ui.aiCoaching ? `<span style="font-size:12.5px;color:var(--sys-accent-text)"><b>ครู AI:</b> ${esc(ui.aiCoaching)}</span>` : ''}
                  </div>
                ` : ''}
              </div>
            ` : `
              <div class="py-empty-prompt">
                👈 คลิกเลือกช่องพยางค์ใดก็ได้ในตารางด้านล่าง หรือกด <b>🎙️ กดพูด "${esc(target.markedPy)}"</b> เพื่อตรวจแยก พยัญชนะ · สระ · วรรณยุกต์ ทันที!
              </div>
            `}
          </div>
        </div>
      `;
    } else if (ui.view === 'ear') {
      // Minimal-Pair Ear Trainer (A <-> B side-by-side comparison + blind ear test)
      if (!ui.earQuestions.length) {
        ui.earQuestions = buildMinimalPairQuiz(ui.earDeck, 8, Date.now());
        ui.earIdx = 0;
        ui.earPicked = null;
        ui.earScore = 0;
      }
      const isDone = ui.earIdx >= ui.earQuestions.length;
      const cur = ui.earQuestions[Math.min(ui.earIdx, ui.earQuestions.length - 1)];

      bodyHtml = `
        <div class="py-ear-wrap">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
            <button type="button" class="filter-pill ${ui.earDeck === 'all' ? 'active' : ''}" data-ear-deck="all">🎲 รวมทุกคู่ปราบเซียน</button>
            ${MINIMAL_PAIR_DECKS.map((d) => `
              <button type="button" class="filter-pill ${ui.earDeck === d.id ? 'active' : ''}" data-ear-deck="${esc(d.id)}">${esc(d.title)}</button>
            `).join('')}
          </div>

          ${isDone ? `
            <div class="py-exam-score-banner ${ui.earScore >= 6 ? 'is-pass' : 'is-fail'}">
              <div>
                <h3 style="margin:0 0 4px">🎧 สรุปผลซ้อมหูแยกคู่เสียง: ${ui.earScore} / ${ui.earQuestions.length} ข้อ</h3>
                <p style="margin:0;font-size:13px">${ui.earScore >= 6 ? 'หูทิพย์มาก! แยกพยัญชนะ สระ และวรรณยุกต์ใกล้เคียงได้แม่นยำ' : 'ลองกดฟังเทียบ A ↔ B อีกสักรอบ หูจะเริ่มจับความต่างได้ชัดขึ้นมากครับ'}</p>
              </div>
              <button type="button" class="btn-primary" id="py-ear-restart">🔄 สุ่มชุดใหม่ 8 ข้อ</button>
            </div>
          ` : `
            <div class="py-lab-drill-grid">
              <div class="py-lab-target-box" style="justify-content:center;align-items:center;text-align:center">
                <span class="nav-badge">ข้อ ${ui.earIdx + 1} / ${ui.earQuestions.length} · ถูกแล้ว ${ui.earScore}</span>
                <div style="font-size:13px;color:var(--sys-label-2);margin-top:4px">${esc(cur.deckTitle)}</div>
                <button type="button" class="btn-primary" id="py-ear-play-mystery" style="padding:12px 22px;font-size:15px;margin:8px 0">
                  🔊 กดฟังเสียงปริศนา (คือ A หรือ B?)
                </button>
                <button type="button" class="btn-secondary" id="py-ear-compare-ab" style="font-size:12.5px">
                  👂 ฟังเทียบ A ↔ B ติดกันชัดๆ ก่อนตอบ
                </button>
              </div>

              <div class="py-lab-coach-box">
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
                  ${['A', 'B'].map((side) => {
                    const item = side === 'A' ? cur.a : cur.b;
                    const answered = ui.earPicked !== null;
                    const isAns = cur.answerSide === side;
                    const isPicked = ui.earPicked === side;
                    let cls = 'py-mode-card';
                    if (answered && isAns) cls += ' active';
                    const borderStyle = answered
                      ? (isAns ? 'border-color:var(--sys-green);background:var(--sys-green-tint)' : (isPicked ? 'border-color:var(--sys-red);background:var(--sys-red-tint)' : ''))
                      : '';
                    return `
                      <div class="${cls}" style="${borderStyle};display:flex;flex-direction:column;gap:6px">
                        <div style="display:flex;justify-content:space-between;align-items:center">
                          <span class="nav-badge">ตัวเลือก ${side}</span>
                          <button type="button" class="btn-secondary" data-ear-sample="${esc(item.hz)}" style="padding:2px 8px;font-size:11.5px">🔊 ลองฟัง ${side}</button>
                        </div>
                        <div style="font-size:24px;font-weight:800;color:var(--sys-accent-text)">${esc(item.py)}</div>
                        <div class="hanzi-font" style="font-size:22px;font-weight:700">${esc(item.hz)} <span style="font-size:12.5px;font-weight:500;color:var(--sys-label-2)">${esc(item.th)}</span></div>
                        <button type="button" class="btn-primary" data-ear-pick="${side}" ${answered ? 'disabled' : ''} style="margin-top:4px">
                          ${answered ? (isAns ? '✓ คำตอบที่ถูก' : '—') : `เลือก ${side} (${esc(item.py)})`}
                        </button>
                      </div>
                    `;
                  }).join('')}
                </div>

                <div class="py-mouth-tips">
                  <b>💡 จุดสังเกตแยกเสียงคู่นี้:</b> ${esc(cur.cue)}
                </div>

                ${ui.earPicked !== null ? `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                    <strong style="color:${ui.earPicked === cur.answerSide ? 'var(--sys-green-text)' : 'var(--sys-red-text)'}">
                      ${ui.earPicked === cur.answerSide ? (ui.autoFlow ? '✓ หูแม่นมาก! กำลังไปข้อถัดไป…' : '✓ หูแม่นมาก! ตอบถูกต้อง') : `✗ เสียงที่ได้ยินคือฝั่ง ${cur.answerSide}: ${esc(cur.target.hz)} (${esc(cur.target.py)})`}
                    </strong>
                    <button type="button" class="btn-primary" id="py-ear-next">${ui.earIdx + 1 >= ui.earQuestions.length ? 'ดูสรุปคะแนน →' : 'ข้อถัดไป →'}</button>
                  </div>
                ` : ''}
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px">
                  <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                    <button type="button" class="btn-secondary" id="py-ear-autoflow" style="padding:4px 10px;font-size:12px;${ui.autoFlow ? 'border-color:#10b981;color:#047857;background:#ecfdf5;font-weight:700' : ''}">⚡ ไหลต่อเนื่อง${ui.autoFlow ? '' : ' (ปิด)'}</button>
                    <button type="button" class="btn-secondary" id="py-ear-blitz" style="padding:4px 10px;font-size:12px;${ui.earBlitz ? 'border-color:#f59e0b;color:#b45309;background:#fef3c7;font-weight:700' : ''}">${ui.earBlitz ? `⏱️ ${ui.earTimeLeft}s · ⭐ ${ui.earBlitzPoints}${ui.earCombo >= 2 ? ` · 🔥x${ui.earCombo}` : ''}` : `⚡ แข่ง 60 วิ${getPyBlitzBest() ? ` (สถิติ ${getPyBlitzBest()})` : ''}`}</button>
                  </div>
                  <span style="font-size:11.5px;color:var(--sys-label-2)">คีย์ลัด: 1/2 เลือก A/B · Space ฟังซ้ำ</span>
                </div>
              </div>
            </div>
          `}
        </div>
      `;
    } else if (ui.view === 'sandhi') {
      // 2-Syllable Linker & Tone Sandhi Auto-Morph Studio
      const item = TONE_SANDHI_DRILLS[ui.sandhiIdx % TONE_SANDHI_DRILLS.length];
      bodyHtml = `
        <div class="py-sandhi-wrap">
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px">
            ${TONE_SANDHI_DRILLS.map((d, idx) => `
              <button type="button" class="filter-pill ${idx === (ui.sandhiIdx % TONE_SANDHI_DRILLS.length) ? 'active' : ''}" data-sandhi-idx="${idx}">
                ${esc(d.hz)} · ${esc(d.spokenPy)}
              </button>
            `).join('')}
          </div>

          <div class="py-lab-drill-grid">
            <div class="py-lab-target-box" style="text-align:center">
              <div><span class="nav-badge">${esc(item.ruleTag)}</span></div>
              <div class="hanzi-font" style="font-size:40px;font-weight:800;margin-top:4px">${esc(item.hz)}</div>
              <div style="font-size:14px;color:var(--sys-label-2)">ความหมาย: <b>${esc(item.th)}</b></div>

              <div style="display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;background:var(--sys-surface);padding:10px 12px;border-radius:12px;border:1px solid var(--sys-separator)">
                <div>
                  <div style="font-size:11px;color:var(--sys-label-3)">รูปเขียนปกติ</div>
                  <b style="font-size:16px;color:var(--sys-label-2)">${esc(item.writtenPy)}</b>
                </div>
                <span style="font-size:18px;font-weight:800;color:var(--sys-orange-text)">➔ ออกเสียงจริง ➔</span>
                <div>
                  <div style="font-size:11px;color:var(--sys-green-text);font-weight:700">เสียงพูดเชื่อมคำ</div>
                  <b style="font-size:20px;color:var(--sys-accent-text)">${esc(item.spokenPy)}</b>
                </div>
              </div>

              <div class="py-lab-actions" style="margin-top:6px">
                <button type="button" class="btn-secondary" id="py-sandhi-listen">🔊 ฟังจังหวะเชื่อมคำ</button>
                <button type="button" class="btn-secondary" id="py-sandhi-slow">🐢 ฟังช้า 0.6x</button>
                ${canMic ? `
                  <button type="button" class="mic-btn ${ui.listening ? 'listening' : ''}" id="py-sandhi-mic">
                    ${ui.listening ? '⏹️ กำลังฟัง... พูดรวดเดียว!' : `🎙️ พูดเชื่อมคำ "${esc(item.hz)}"`}
                  </button>
                ` : ''}
              </div>
            </div>

            <div class="py-lab-coach-box">
              <div class="py-mouth-tips">
                <b>🔗 เทคนิคเชื่อมเสียงเหมือนเจ้าของภาษา:</b>
                <div>${esc(item.explain)}</div>
              </div>

              ${ui.sandhiReport ? `
                <div class="py-result-card ${ui.sandhiReport.overallScore >= 75 ? 'is-pass' : 'is-fail'}">
                  <div class="py-result-head">
                    <strong>${ui.sandhiReport.overallScore >= 75 ? '✓ เชื่อมเสียงและผันวรรณยุกต์ได้ลื่นไหลมาก!' : '💡 ลองปรับจังหวะเชื่อมคำตามกราฟด้านล่างอีกนิด'}</strong>
                    <span class="tabular-nums">${ui.sandhiReport.overallScore}%</span>
                  </div>
                  <div class="py-pitch-wrap">
                    <div class="py-pitch-legend"><span><i style="background:#38bdf8"></i> เส้นเสียงผันจริง (${esc(item.spokenPy)})</span><span><i style="background:#10b981"></i> เสียงของคุณ</span></div>
                    <canvas id="py-sandhi-canvas" height="76"></canvas>
                  </div>
                  ${ui.sandhiReport.tips.slice(0, 3).length ? `
                    <ul class="py-fix-list">
                      ${ui.sandhiReport.tips.slice(0, 3).map((t) => `<li><b>${esc(t.title)}:</b> ${esc(t.detail)}</li>`).join('')}
                    </ul>
                  ` : ''}
                </div>
              ` : `
                <div class="py-empty-prompt">
                  กด <b>🔊 ฟังจังหวะเชื่อมคำ</b> แล้วกดไมค์พูดรวดเดียว 2–3 พยางค์โดยไม่เว้นวรรค เพื่อตรวจเส้นกราฟการผันเสียงครับ!
                </div>
              `}
            </div>
          </div>
        </div>
      `;
    } else {
      // 10-Question Speaking Exam View
      if (!ui.examActive && !ui.examFinished) {
        bodyHtml = `
          <div class="py-exam-setup">
            <div class="py-mode-cards">
              ${PINYIN_EXAM_MODES.map((m) => `
                <button type="button" class="py-mode-card ${ui.examMode === m.id ? 'active' : ''}" data-py-emode="${esc(m.id)}">
                  <b>${esc(m.label)}</b>
                  <small>${esc(m.desc)}</small>
                </button>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px">
              <span style="font-size:13px;color:var(--sys-label-2)">
                ${ext.weakKeys.length > 0 ? `🎯 ระบบจะดึงพยางค์ที่คุณเคยพลาด (${ext.weakKeys.length} คำ) มาออกสอบซ้ำให้แม่นขึ้นอัตโนมัติ` : 'เกณฑ์สอบผ่าน ≥ 80% (8/10 พยางค์) รับโบนัส +45 XP'}
              </span>
              <button type="button" class="btn-primary" id="py-exam-start">▶ เริ่มสอบออกเสียง 10 ข้อ</button>
            </div>
          </div>
        `;
      } else if (ui.examFinished) {
        const total = ui.examQuestions.length;
        const passCount = ui.examResults.filter((r) => r?.passed).length;
        const iniOkCount = ui.examResults.filter((r) => r?.initialOk).length;
        const finOkCount = ui.examResults.filter((r) => r?.finalOk).length;
        const toneOkCount = ui.examResults.filter((r) => r?.toneOk).length;
        const avgPct = Math.round((passCount / Math.max(1, total)) * 100);
        const passedExam = avgPct >= 80;
        const missedCount = ui.examQuestions.filter((_, i) => !ui.examResults[i]?.passed).length;

        bodyHtml = `
          <div class="py-exam-summary">
            <div class="py-exam-score-banner ${passedExam ? 'is-pass' : 'is-fail'}">
              <div>
                <h3 style="margin:0 0 4px">${passedExam ? '🎉 ยอดเยี่ยม! ผ่านเกณฑ์การออกเสียงพินอิน' : '💪 เกือบได้แล้ว! มาดูจุดที่ต้องโฟกัสกัน'}</h3>
                <p style="margin:0;font-size:13px">ออกเสียงเป๊ะครบ 3 ส่วน <b>${passCount}/${total} พยางค์ (${avgPct}%)</b></p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                ${missedCount > 0 ? `<button type="button" class="btn-primary" id="py-exam-retry-missed">🔥 ซ่อม ${missedCount} ข้อที่พลาดทันที</button>` : ''}
                <button type="button" class="${missedCount > 0 ? 'btn-secondary' : 'btn-primary'}" id="py-exam-retry">🔄 สอบใหม่อีกรอบ</button>
                <button type="button" class="btn-secondary" id="py-exam-change-mode">เปลี่ยนโหมดสอบ</button>
              </div>
            </div>

            <div class="py-axis-grid" style="margin:12px 0">
              <div class="py-axis-pill ${iniOkCount >= 8 ? 'is-ok' : 'is-err'}">
                <span class="py-axis-icon">👄</span>
                <div><b>ความแม่นพยัญชนะต้น: ${iniOkCount}/${total}</b><small>${iniOkCount < 8 ? 'ควรซ้อมม้วนลิ้น/พ่นลมเพิ่ม' : 'พยัญชนะต้นแข็งแรงมาก!'}</small></div>
              </div>
              <div class="py-axis-pill ${finOkCount >= 8 ? 'is-ok' : 'is-err'}">
                <span class="py-axis-icon">🔤</span>
                <div><b>ความแม่นสระ: ${finOkCount}/${total}</b><small>${finOkCount < 8 ? 'ระวังสระ ü และท้าย -n/-ng' : 'รูปปากและสระชัดเจน!'}</small></div>
              </div>
              <div class="py-axis-pill ${toneOkCount >= 8 ? 'is-ok' : 'is-err'}">
                <span class="py-axis-icon">🎵</span>
                <div><b>ความแม่นวรรณยุกต์: ${toneOkCount}/${total}</b><small>${toneOkCount < 8 ? 'กดเสียง 3 ให้ลึก & สับเสียง 4 ให้ขาด' : 'คุมวรรณยุกต์ได้แม่นยำ!'}</small></div>
              </div>
            </div>

            <div class="py-exam-review-list">
              ${ui.examQuestions.map((q, i) => {
                const r = ui.examResults[i];
                return `
                  <button type="button" class="py-exam-review-chip ${r?.passed ? 'ok' : 'err'}" data-jump-cell="${esc(q.key)}" data-jump-tone="${q.tone}" title="คลิกเพื่อเปิดฝึกพยางค์นี้">
                    <b>${esc(q.markedPy)}</b>
                    <span class="hanzi-font">${esc(q.char)}</span>
                    <small>${r?.passed ? '✓ เป๊ะ' : `✗ ได้ ${r?.heardPinyin || '?'}`}</small>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        `;
      } else {
        const q = ui.examQuestions[ui.examIdx];
        const hint = getArticulationHint(q);
        const curRes = ui.examResults[ui.examIdx] || null;
        const pct = Math.round(((ui.examIdx + (curRes ? 1 : 0)) / ui.examQuestions.length) * 100);

        bodyHtml = `
          <div class="py-exam-runner">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <span class="tabular-nums" style="font-size:13px;font-weight:700">ข้อที่ ${ui.examIdx + 1} / ${ui.examQuestions.length} · โหมด ${esc(PINYIN_EXAM_MODES.find((m) => m.id === ui.examMode)?.label || '')}</span>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
                <button type="button" class="btn-secondary" id="py-exam-autoflow" style="padding:4px 10px;font-size:12px;${ui.autoFlow ? 'border-color:#10b981;color:#047857;background:#ecfdf5;font-weight:700' : ''}">⚡ ไหลต่อเนื่อง${ui.autoFlow ? '' : ' (ปิด)'}</button>
                ${canMic ? `<button type="button" class="btn-secondary" id="py-exam-automic" style="padding:4px 10px;font-size:12px;${ui.autoMic ? 'border-color:#0284c7;color:#0369a1;background:#e0f2fe;font-weight:700' : ''}">🎙️ ไมค์อัตโนมัติ${ui.autoMic ? '' : ' (ปิด)'}</button>` : ''}
                <button type="button" class="btn-secondary" id="py-exam-quit" style="padding:4px 10px;font-size:12px">✕ ออกจากการสอบ</button>
              </div>
            </div>
            <div class="progress-track" style="height:7px;margin-bottom:14px"><div class="progress-fill" style="width:${pct}%"></div></div>

            <div class="py-lab-drill-grid">
              <div class="py-lab-target-box">
                <div class="py-lab-big-stage">
                  <div class="py-lab-big-py">${esc(q.markedPy)}</div>
                  <div class="py-lab-big-hz hanzi-font">${esc(q.char)}</div>
                  <div class="py-lab-formula">พยัญชนะ <b>${esc(q.initial || '∅')}</b> + สระ <b>${esc(q.final)}</b> + <b>เสียง ${q.tone}</b></div>
                </div>
                <div class="py-lab-actions">
                  <button type="button" class="btn-secondary" id="py-exam-listen">🔊 ฟังเสียงตัวอย่าง</button>
                  ${canMic ? `
                    <button type="button" class="mic-btn ${ui.listening ? 'listening' : ''}" id="py-exam-mic">
                      ${ui.listening ? '⏹️ กำลังฟัง... พูดเลย!' : `🎙️ พูดคำว่า "${esc(q.markedPy)}"`}
                    </button>
                  ` : ''}
                  ${curRes ? `<button type="button" class="btn-primary" id="py-exam-next">${ui.examIdx + 1 >= ui.examQuestions.length ? 'ดูผลสรุปคะแนน →' : 'ข้อถัดไป →'}</button>` : ''}
                </div>
                <form class="py-fallback-row" id="py-exam-type-form">
                  <input type="text" class="sys-input" id="py-exam-type-input" placeholder="หรือพิมพ์พินอิน+เลขวรรณยุกต์ เช่น ${esc(q.py + q.tone)}" autocomplete="off">
                  <button type="submit" class="btn-secondary">ส่งคำตอบ</button>
                </form>
              </div>

              <div class="py-lab-coach-box">
                ${curRes ? `
                  <div class="py-result-card ${curRes.passed ? 'is-pass' : 'is-fail'}">
                    <div class="py-result-head">
                      <strong>${esc(curRes.diagnosis)}</strong>
                      <span class="tabular-nums">${curRes.score}%</span>
                    </div>
                    ${renderAxisPills(curRes)}
                    ${curRes.tips.length ? `<ul class="py-fix-list">${curRes.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
                    ${!curRes.passed ? `<div style="font-size:12px;color:var(--sys-label-2);margin-top:6px">💡 กดปุ่มไมค์พูดแก้ตัวใหม่ได้ไม่จำกัดจนกว่าจะเป๊ะ หรือกด "ข้อถัดไป" ได้เลย</div>` : ''}
                  </div>
                ` : `
                  <div class="py-mouth-tips">
                    <div style="font-weight:700;margin-bottom:4px;color:var(--sys-accent-text)">💡 ทริคเตรียมรูปปากก่อนพูดข้อนี้:</div>
                    <div class="py-tip-line"><b>👄 พยัญชนะ (${esc(q.initial || '∅')}):</b> ${esc(hint.iniCoach)}</div>
                    <div class="py-tip-line"><b>🔤 สระ (${esc(q.final)}):</b> ${esc(hint.finCoach)}</div>
                    <div class="py-tip-line"><b>🎵 วรรณยุกต์ ${q.tone}:</b> ${esc(hint.toneCoach)}</div>
                  </div>
                `}
              </div>
            </div>
          </div>
        `;
      }
    }

    host.innerHTML = headerTabsHtml + bodyHtml;

    if (ui.view === 'drill' && ui.lastPitch) {
      drawMiniPitchCanvas(
        document.getElementById('py-pitch-canvas'),
        ui.lastPitch.idealCurve,
        ui.lastPitch.userCurve
      );
    }
    if (ui.view === 'sandhi' && ui.sandhiReport?.pitch) {
      drawMiniPitchCanvas(
        document.getElementById('py-sandhi-canvas'),
        ui.sandhiReport.pitch.idealCurve,
        ui.sandhiReport.pitch.userCurve
      );
    }

    // Minimal-Pair Ear Trainer bindings
    host.querySelectorAll('[data-ear-deck]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.earDeck = b.dataset.earDeck;
        ui.earQuestions = buildMinimalPairQuiz(ui.earDeck, 8, Date.now());
        ui.earIdx = 0;
        ui.earPicked = null;
        ui.earScore = 0;
        core.preloadSpeech?.([ui.earQuestions[0]?.a?.hz, ui.earQuestions[0]?.b?.hz]);
        renderLab();
      });
    });
    document.getElementById('py-ear-restart')?.addEventListener('click', () => {
      ui.earQuestions = buildMinimalPairQuiz(ui.earDeck, 8, Date.now());
      ui.earIdx = 0;
      ui.earPicked = null;
      ui.earScore = 0;
      renderLab();
    });
    document.getElementById('py-ear-play-mystery')?.addEventListener('click', () => {
      const cur = ui.earQuestions[ui.earIdx];
      if (cur?.target?.hz) core.speak(cur.target.hz);
    });
    document.getElementById('py-ear-compare-ab')?.addEventListener('click', () => {
      const cur = ui.earQuestions[ui.earIdx];
      if (!cur) return;
      core.speak(cur.a.hz, () => {
        setTimeout(() => core.speak(cur.b.hz), 320);
      });
    });
    host.querySelectorAll('[data-ear-sample]').forEach((b) => {
      b.addEventListener('click', () => core.speak(b.dataset.earSample));
    });
    const advanceEarQuestion = () => {
      clearAutoAdvance();
      ui.earIdx += 1;
      ui.earPicked = null;
      if (ui.earBlitz && ui.earIdx + 2 >= ui.earQuestions.length) {
        ui.earQuestions.push(...buildMinimalPairQuiz(ui.earDeck, 8, Date.now() + ui.earIdx));
      }
      const nxt = ui.earQuestions[ui.earIdx];
      if (nxt) {
        core.preloadSpeech?.([nxt.a.hz, nxt.b.hz]);
        setTimeout(() => core.speak(nxt.target.hz), 100);
      }
      renderLab();
    };
    document.getElementById('py-ear-blitz')?.addEventListener('click', () => {
      clearAutoAdvance();
      stopEarBlitzClock();
      if (ui.earBlitz) {
        ui.earBlitz = false;
        renderLab();
        return;
      }
      ui.earBlitz = true;
      ui.earTimeLeft = 60;
      ui.earBlitzPoints = 0;
      ui.earCombo = 0;
      ui.earScore = 0;
      ui.earIdx = 0;
      ui.earPicked = null;
      ui.earQuestions = buildMinimalPairQuiz(ui.earDeck, 12, Date.now());
      renderLab();
      setTimeout(() => core.speak(ui.earQuestions[0]?.target?.hz), 120);
      earBlitzInterval = setInterval(() => {
        if (!ui.earBlitz || ui.view !== 'ear') {
          stopEarBlitzClock();
          return;
        }
        ui.earTimeLeft -= 1;
        const btnEl = document.getElementById('py-ear-blitz');
        if (btnEl) {
          btnEl.textContent = `⏱️ ${Math.max(0, ui.earTimeLeft)}s · ⭐ ${ui.earBlitzPoints}${ui.earCombo >= 2 ? ` · 🔥x${ui.earCombo}` : ''}`;
        }
        if (ui.earTimeLeft <= 0) {
          stopEarBlitzClock();
          ui.earBlitz = false;
          const prev = getPyBlitzBest();
          const best = savePyBlitzBest(ui.earBlitzPoints);
          const xp = Math.min(35, Math.max(5, Math.round(ui.earBlitzPoints / 15)));
          if (ui.earScore > 0) core.addXp?.(xp, `60s Pinyin Ear Blitz (${ui.earBlitzPoints} คะแนน)`);
          if (ui.earBlitzPoints > prev && ui.earBlitzPoints > 0) core.spawnConfetti?.(25);
          core.showToast?.(`⚡ หมดเวลา 60 วิ! ได้ ${ui.earBlitzPoints} คะแนน (สถิติสูงสุด ${best}) +${xp} XP`, `+${xp} XP`);
          renderLab();
        }
      }, 1000);
    });
    document.getElementById('py-ear-autoflow')?.addEventListener('click', () => {
      clearAutoAdvance();
      setAutoFlow(!ui.autoFlow);
      renderLab();
    });
    host.querySelectorAll('[data-ear-pick]').forEach((b) => {
      b.addEventListener('click', () => {
        const cur = ui.earQuestions[ui.earIdx];
        if (!cur || ui.earPicked !== null) return;
        clearAutoAdvance();
        ui.earPicked = b.dataset.earPick;
        const ok = ui.earPicked === cur.answerSide;
        if (ok) {
          ui.earScore += 1;
          ui.earCombo += 1;
          if (ui.earBlitz) {
            const mult = ui.earCombo >= 10 ? 5 : ui.earCombo >= 6 ? 3 : ui.earCombo >= 3 ? 2 : 1;
            ui.earBlitzPoints += 10 * mult;
          }
          playComboChime(ui.earCombo, true);
          core.addXp?.(3, 'ซ้อมหูแยกคู่เสียงพินอิน');
        } else {
          ui.earCombo = 0;
          playComboChime(1, false);
        }
        if (!ui.earBlitz) core.speak(cur.target.hz);
        renderLab();
        if (ui.earBlitz || (ok && ui.autoFlow)) {
          autoAdvanceTimer = setTimeout(() => {
            autoAdvanceTimer = null;
            if (ui.view === 'ear' && ui.earPicked !== null) advanceEarQuestion();
          }, ui.earBlitz ? (ok ? 200 : 520) : 680);
        }
      });
    });
    document.getElementById('py-ear-next')?.addEventListener('click', advanceEarQuestion);

    // Tone Sandhi & 2-Syllable Linker bindings
    host.querySelectorAll('[data-sandhi-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        stopActiveRec();
        ui.listening = false;
        ui.sandhiIdx = Number(b.dataset.sandhiIdx) || 0;
        ui.sandhiReport = null;
        const item = TONE_SANDHI_DRILLS[ui.sandhiIdx % TONE_SANDHI_DRILLS.length];
        if (item) core.speak(item.hz);
        renderLab();
      });
    });
    document.getElementById('py-sandhi-listen')?.addEventListener('click', () => {
      const item = TONE_SANDHI_DRILLS[ui.sandhiIdx % TONE_SANDHI_DRILLS.length];
      if (item) core.speak(item.hz);
    });
    document.getElementById('py-sandhi-slow')?.addEventListener('click', () => {
      const item = TONE_SANDHI_DRILLS[ui.sandhiIdx % TONE_SANDHI_DRILLS.length];
      if (!item) return;
      const prev = core.state.rate;
      core.state.rate = 0.6;
      core.speak(item.hz, () => { core.state.rate = prev; });
    });
    document.getElementById('py-sandhi-mic')?.addEventListener('click', () => {
      if (ui.listening) {
        stopActiveRec();
        ui.listening = false;
        renderLab();
        return;
      }
      const item = TONE_SANDHI_DRILLS[ui.sandhiIdx % TONE_SANDHI_DRILLS.length];
      if (!item) return;
      stopActiveRec();
      core.stopSpeech?.();
      ui.listening = true;
      ui.sandhiReport = null;
      renderLab();

      activeRecCtrl = startSmartVoiceCapture({
        lang: 'zh-CN',
        maxDurationMs: 6500,
        silenceStopMs: 1050,
        onComplete: ({ transcript, rawHz }) => {
          ui.listening = false;
          const report = buildDetailedPronunciationReport({
            targetHz: item.hz,
            targetPy: item.spokenPy,
            heardHz: transcript || '',
            rawHzList: rawHz || []
          });
          ui.sandhiReport = report;
          if (report.overallScore >= 75) {
            core.playChime?.('ok');
            core.addXp?.(6, `ซ้อมเชื่อมเสียง ${item.hz}`);
          } else {
            core.playChime?.('err');
          }
          renderLab();
        },
        onError: (msg) => {
          ui.listening = false;
          core.showToast?.(msg, 'MIC');
          renderLab();
        }
      });
    });

    // Bind events
    host.querySelectorAll('[data-pylab-view]').forEach((b) => {
      b.addEventListener('click', () => {
        stopActiveRec();
        ui.listening = false;
        ui.view = b.dataset.pylabView;
        renderLab();
      });
    });

    host.querySelectorAll('[data-py-tone]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.selectedTone = Number(b.dataset.pyTone) || 1;
        ui.lastResult = null;
        ui.lastPitch = null;
        ui.aiCoaching = null;
        const t = getSelectedCellTarget();
        if (t.char) core.speak(t.char);
        renderLab();
      });
    });

    document.getElementById('py-btn-listen')?.addEventListener('click', () => {
      const t = getSelectedCellTarget();
      if (t.char) core.speak(t.char);
    });
    document.getElementById('py-btn-slow')?.addEventListener('click', () => {
      const t = getSelectedCellTarget();
      if (!t.char) return;
      const prev = core.state.rate;
      core.state.rate = 0.55;
      core.speak(t.char, () => { core.state.rate = prev; });
    });
    document.getElementById('py-btn-mic')?.addEventListener('click', () => {
      triggerMicAttempt(getSelectedCellTarget());
    });
    document.getElementById('py-btn-compare')?.addEventListener('click', () => {
      const t = getSelectedCellTarget();
      if (t.char && lastAudioUrl) playVoiceCompare(core, t.char, lastAudioUrl);
    });
    document.getElementById('py-btn-ai-coach')?.addEventListener('click', async () => {
      if (!ui.audioBlob || ui.aiBusy) return;
      const t = getSelectedCellTarget();
      ui.aiBusy = true;
      renderLab();
      try {
        const res = await evaluateSpeakingAudio({
          audioBlob: ui.audioBlob,
          targetHz: t.char,
          targetPy: t.markedPy,
          targetTh: `พยางค์พินอิน ${t.markedPy} (พยัญชนะ ${t.initial || '∅'} + สระ ${t.final} + เสียง ${t.tone})`
        });
        const ev = res?.evaluation;
        ui.aiCoaching = ev ? `${ev.toneFeedback || ''} ${ev.tip || ''}`.trim() : 'ออกเสียงชัดเจนดีมาก!';
      } catch {
        ui.aiCoaching = 'ใช้ผลวิเคราะห์ 3 มิติและกราฟเสียงด้านบนฝึกต่อได้เลยครับ';
      } finally {
        ui.aiBusy = false;
        renderLab();
      }
    });

    document.getElementById('py-type-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = String(document.getElementById('py-type-input')?.value || '').trim();
      if (!val) return;
      const t = getSelectedCellTarget();
      const graded = evaluatePinyinSyllableAttempt({
        targetPy: t.py,
        targetInitial: t.initial,
        targetFinal: t.final,
        targetTone: t.tone,
        targetChar: t.char,
        rule: t.rule,
        transcript: val,
        readingsIndex: getIndex()
      });
      ui.lastResult = graded;
      recordAttemptOutcome(t.key, t.tone, graded);
      core.playChime?.(graded.passed ? 'ok' : 'err');
      renderLab();
    });

    // Exam events
    host.querySelectorAll('[data-py-emode]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.examMode = b.dataset.pyEmode;
        renderLab();
      });
    });

    const cueExamQuestion = (qObj, qIdx) => {
      if (!qObj?.char) return;
      const fireMicIfReady = () => {
        if (!ui.autoMic || !canMic || ui.view !== 'exam' || !ui.examActive || ui.examIdx !== qIdx || ui.listening) return;
        autoMicTimer = setTimeout(() => {
          autoMicTimer = null;
          if (ui.autoMic && ui.view === 'exam' && ui.examActive && ui.examIdx === qIdx && !ui.listening) {
            document.getElementById('py-exam-mic')?.click();
          }
        }, 320);
      };
      if (ui.autoFlow || ui.autoMic) {
        setTimeout(() => {
          if (ui.view === 'exam' && ui.examActive && ui.examIdx === qIdx) {
            core.speak(qObj.char, fireMicIfReady);
          }
        }, 160);
      }
    };

    const startExamWithQuestions = (questions) => {
      clearAutoAdvance();
      ui.examQuestions = questions;
      ui.examResults = new Array(ui.examQuestions.length).fill(null);
      ui.examIdx = 0;
      ui.examActive = true;
      ui.examFinished = false;
      core.preloadSpeech?.(ui.examQuestions.slice(0, 4).map((q) => q.char));
      renderLab();
      cueExamQuestion(ui.examQuestions[0], 0);
    };

    const startNewExam = () => {
      const extCur = getChartExt();
      startExamWithQuestions(buildPinyinChartExam(CHART, {
        mode: ui.examMode,
        count: 10,
        weakKeys: extCur.weakKeys || [],
        seed: Date.now()
      }));
    };

    const advanceExamQuestion = () => {
      clearAutoAdvance();
      if (ui.examIdx + 1 >= ui.examQuestions.length) {
        ui.examActive = false;
        ui.examFinished = true;
        const passCount = ui.examResults.filter((r) => r?.passed).length;
        const pct = Math.round((passCount / Math.max(1, ui.examQuestions.length)) * 100);
        core.setExt('pinyin-chart-lab', (cur) => {
          cur.bestScore = Math.max(Number(cur.bestScore) || 0, pct);
          if (pct >= 80) cur.examsPassed = (Number(cur.examsPassed) || 0) + 1;
          return cur;
        }, { save: false });
        if (pct >= 80) {
          core.addXp?.(45, `สอบผ่านตารางพินอิน ${pct}%`);
          core.spawnConfetti?.(30);
        }
      } else {
        ui.examIdx += 1;
        const nxtQ = ui.examQuestions[ui.examIdx];
        core.preloadSpeech?.([
          nxtQ?.char,
          ui.examQuestions[ui.examIdx + 1]?.char
        ]);
        cueExamQuestion(nxtQ, ui.examIdx);
      }
      renderLab();
    };

    document.getElementById('py-exam-start')?.addEventListener('click', startNewExam);
    document.getElementById('py-exam-retry')?.addEventListener('click', startNewExam);
    document.getElementById('py-exam-retry-missed')?.addEventListener('click', () => {
      const missedQs = ui.examQuestions.filter((_, i) => !ui.examResults[i]?.passed);
      if (missedQs.length) startExamWithQuestions(missedQs);
    });
    document.getElementById('py-exam-autoflow')?.addEventListener('click', () => {
      clearAutoAdvance();
      setAutoFlow(!ui.autoFlow);
      renderLab();
    });
    document.getElementById('py-exam-automic')?.addEventListener('click', () => {
      clearAutoAdvance();
      setAutoMic(!ui.autoMic);
      renderLab();
      if (ui.autoMic && ui.examActive && !ui.listening) {
        cueExamQuestion(ui.examQuestions[ui.examIdx], ui.examIdx);
      }
    });
    document.getElementById('py-exam-change-mode')?.addEventListener('click', () => {
      clearAutoAdvance();
      ui.examActive = false;
      ui.examFinished = false;
      renderLab();
    });
    document.getElementById('py-exam-quit')?.addEventListener('click', () => {
      clearAutoAdvance();
      stopActiveRec();
      ui.listening = false;
      ui.examActive = false;
      ui.examFinished = false;
      renderLab();
    });

    document.getElementById('py-exam-listen')?.addEventListener('click', () => {
      const q = ui.examQuestions[ui.examIdx];
      if (q?.char) core.speak(q.char);
    });
    document.getElementById('py-exam-mic')?.addEventListener('click', () => {
      const q = ui.examQuestions[ui.examIdx];
      if (!q) return;
      clearAutoAdvance();
      const idxAtStart = ui.examIdx;
      triggerMicAttempt(q, (graded) => {
        const prev = ui.examResults[idxAtStart];
        if (!prev || graded.score >= prev.score) {
          ui.examResults[idxAtStart] = graded;
        }
        if (graded.passed && ui.autoFlow && ui.examActive && ui.examIdx === idxAtStart) {
          autoAdvanceTimer = setTimeout(() => {
            autoAdvanceTimer = null;
            if (ui.view === 'exam' && ui.examActive && ui.examIdx === idxAtStart) advanceExamQuestion();
          }, 850);
        }
      });
    });
    document.getElementById('py-exam-type-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = String(document.getElementById('py-exam-type-input')?.value || '').trim();
      const q = ui.examQuestions[ui.examIdx];
      if (!val || !q) return;
      clearAutoAdvance();
      const idxAtStart = ui.examIdx;
      const graded = evaluatePinyinSyllableAttempt({
        targetPy: q.py,
        targetInitial: q.initial,
        targetFinal: q.final,
        targetTone: q.tone,
        targetChar: q.char,
        rule: q.rule,
        transcript: val,
        readingsIndex: getIndex()
      });
      ui.examResults[idxAtStart] = graded;
      recordAttemptOutcome(q.key, q.tone, graded);
      core.playChime?.(graded.passed ? 'ok' : 'err');
      renderLab();
      if (graded.passed && ui.autoFlow) {
        autoAdvanceTimer = setTimeout(() => {
          autoAdvanceTimer = null;
          if (ui.view === 'exam' && ui.examActive && ui.examIdx === idxAtStart) advanceExamQuestion();
        }, 800);
      }
    });
    document.getElementById('py-exam-next')?.addEventListener('click', advanceExamQuestion);

    host.querySelectorAll('[data-jump-cell]').forEach((chip) => {
      chip.addEventListener('click', () => {
        core.state.selectedChartKey = chip.dataset.jumpCell;
        ui.selectedTone = Number(chip.dataset.jumpTone) || 1;
        ui.view = 'drill';
        ui.lastResult = null;
        ui.lastPitch = null;
        const cellBtn = document.querySelector(`#pinyin-matrix [data-ckey="${CSS.escape(chip.dataset.jumpCell)}"]`);
        if (cellBtn) cellBtn.click();
        else renderLab();
      });
    });
  }

  // Sync whenever user clicks a cell in #pinyin-matrix or switches to #tab-chart
  document.addEventListener('click', (e) => {
    const cellBtn = e.target?.closest?.('#pinyin-matrix .py-cell-btn');
    if (cellBtn) {
      ui.view = 'drill';
      ui.lastResult = null;
      ui.lastPitch = null;
      ui.aiCoaching = null;
      setTimeout(() => {
        paintMatrixMasteryBadges();
        renderLab();
      }, 0);
      return;
    }
    const filterBtn = e.target?.closest?.('#chart-filter [data-cfilter]');
    if (filterBtn) {
      setTimeout(paintMatrixMasteryBadges, 0);
    }
  });

  // Keyboard shortcuts for Pinyin Ear Trainer & Speaking Exam
  document.addEventListener('keydown', (e) => {
    const tab = document.getElementById('tab-chart');
    if (!tab || !tab.classList.contains('active')) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.isComposing) return;
    if (ui.view === 'ear' && ui.earQuestions.length && ui.earIdx < ui.earQuestions.length) {
      if (ui.earPicked === null) {
        if (e.key === '1' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          document.querySelector('#pinyin-speaking-lab [data-ear-pick="A"]')?.click();
        } else if (e.key === '2' || e.key === 'b' || e.key === 'B') {
          e.preventDefault();
          document.querySelector('#pinyin-speaking-lab [data-ear-pick="B"]')?.click();
        } else if (e.key === ' ') {
          e.preventDefault();
          document.getElementById('py-ear-play')?.click();
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        document.getElementById('py-ear-next')?.click();
      }
    } else if (ui.view === 'exam' && ui.examActive) {
      if (e.key === ' ') {
        e.preventDefault();
        document.getElementById('py-exam-mic')?.click();
      } else if (e.key === 'Enter') {
        const nextBtn = document.getElementById('py-exam-next');
        if (nextBtn) {
          e.preventDefault();
          nextBtn.click();
        }
      }
    }
  });

  core.on?.('tab', ({ tabId }) => {
    if (tabId === 'chart') {
      paintMatrixMasteryBadges();
      renderLab();
    } else {
      stopActiveRec();
      ui.listening = false;
    }
  });

  // Initial mount
  paintMatrixMasteryBadges();
  renderLab();
}
