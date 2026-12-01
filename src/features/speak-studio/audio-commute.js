// Hands-Free Audio Quiz Commute Mode (🎧 โหมดใส่หูฟังเรียนแบบ "ไม่ต้องมองจอ 100%")
// Eyes-free voice workout for walking, commuting, exercising, or driving:
// 1) Teacher Lin speaks Thai prompt via Cloud HD Thai TTS ("ถ้าจะพูดว่า 'ไม่ใส่ผักชี' พูดจีนว่ายังไงคะ?")
// 2) Plays gentle "Ding!" chime -> opens Smart Voice Capture automatically
// 3) Scores spoken Chinese -> Speaks Thai praise/coaching + replays native HD Chinese -> advances automatically!

import {
  startSmartVoiceCapture,
  getCharPinyinMap
} from './speech.js';
import { scorePronunciation } from './scoring.js';
import {
  getActiveWeakMemory,
  recordAiWeakItem,
  recordAiMasteredUtterance
} from '../../modules/ai-memory.js';

export const COMMUTE_PACKS = [
  {
    id: 'food-drink',
    title: '🧋 สั่งอาหาร & ชานมเอาตัวรอด',
    items: [
      { thPrompt: 'ขอชานมไข่มุกหนึ่งแก้ว พูดภาษาจีนว่ายังไงคะ?', hz: '我要一杯珍珠奶茶', py: 'Wǒ yào yì bēi zhēnzhū nǎichá', th: 'ขอชานมไข่มุก 1 แก้ว' },
      { thPrompt: 'ไม่ใส่ผักชี พูดสั้นๆ ว่ายังไงคะ?', hz: '不要香菜', py: 'Bú yào xiāngcài', th: 'ไม่ใส่ผักชี' },
      { thPrompt: 'เอาน้ำแข็งน้อย หวานครึ่งเดียว พูดว่ายังไงคะ?', hz: '少冰半糖', py: 'Shǎobīng bàntáng', th: 'น้ำแข็งน้อย หวานครึ่งเดียว' },
      { thPrompt: 'เผ็ดน้อยหน่อยนะคะ พูดว่ายังไงคะ?', hz: '微辣就好', py: 'Wēilà jiù hǎo', th: 'เผ็ดน้อยก็พอ' },
      { thPrompt: 'พนักงานคะ เช็กบิลด้วยค่ะ พูดว่ายังไงคะ?', hz: '服务员买单', py: 'Fúwùyuán mǎidān', th: 'พนักงาน เช็กบิลด้วย' }
    ]
  },
  {
    id: 'travel-taxi',
    title: '🚕 เดินทาง · เรียกรถ · ถามทาง',
    items: [
      { thPrompt: 'ขอถามหน่อย ห้องน้ำอยู่ที่ไหน พูดจีนว่ายังไงคะ?', hz: '请问洗手间在哪儿', py: 'Qǐngwèn xǐshǒujiān zài nǎr', th: 'ขอถามหน่อย ห้องน้ำอยู่ที่ไหน' },
      { thPrompt: 'คุณลุงคะ จอดข้างหน้าตรงนี้ได้เลย พูดว่ายังไงคะ?', hz: '师傅前面停这里', py: 'Shīfu qiánmiàn tíng zhèlǐ', th: 'คุณลุง จอดข้างหน้าตรงนี้เลย' },
      { thPrompt: 'ทั้งหมดราคาเท่าไหร่คะ พูดจีนว่ายังไง?', hz: '一共多少钱', py: 'Yígòng duōshao qián', th: 'ทั้งหมดราคาเท่าไหร่' },
      { thPrompt: 'สแกนจ่ายด้วย Alipay ได้ไหมคะ?', hz: '可以用支付宝吗', py: 'Kěyǐ yòng Zhīfùbǎo ma', th: 'ใช้ Alipay จ่ายได้ไหม' },
      { thPrompt: 'ฉันต้องการไปสนามบิน พูดว่ายังไงคะ?', hz: '我要去机场', py: 'Wǒ yào qù jīchǎng', th: 'ฉันต้องการไปสนามบิน' }
    ]
  },
  {
    id: 'daily-social',
    title: '💬 คุยเล่น & ชีวิตประจำวัน',
    items: [
      { thPrompt: 'ไม่ได้เจอกันนานเลย สบายดีไหม พูดจีนว่ายังไงคะ?', hz: '好久不见最近好吗', py: 'Hǎojiǔ bújiàn zuìjìn hǎo ma', th: 'ไม่ได้เจอกันนาน ช่วงนี้สบายดีไหม' },
      { thPrompt: 'ฉันกำลังเรียนภาษาจีนอยู่ พูดว่ายังไงคะ?', hz: '我在学中文', py: 'Wǒ zài xué Zhōngwén', th: 'ฉันกำลังเรียนภาษาจีน' },
      { thPrompt: 'ช่วยพูดช้าลงหน่อยได้ไหมคะ?', hz: '请说慢一点', py: 'Qǐng shuō màn yìdiǎn', th: 'ช่วยพูดช้าลงหน่อย' },
      { thPrompt: 'ไม่เป็นไรค่ะ ขอบคุณมาก พูดว่ายังไงคะ?', hz: '没关系非常感谢', py: 'Méi guānxi fēicháng gǎnxiè', th: 'ไม่เป็นไร ขอบคุณมากๆ' }
    ]
  }
];

const COMMUTE_CSS = `
  .cm-shell {
    border-radius: 24px;
    padding: 24px 20px;
    background: linear-gradient(160deg, #090d16, #0f172a 55%, #064e3b);
    color: #f8fafc;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    border: 1px solid rgba(52, 211, 153, 0.28);
  }
  .cm-giant-orb {
    width: 176px;
    height: 176px;
    border-radius: 50%;
    border: 4px solid rgba(110, 231, 183, 0.5);
    background: radial-gradient(circle at 30% 30%, #10b981, #047857);
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    box-shadow: 0 0 42px rgba(16, 185, 129, 0.35);
    transition: transform 0.18s ease, box-shadow 0.25s ease, background 0.25s ease;
  }
  .cm-giant-orb:active {
    transform: scale(0.94);
  }
  .cm-giant-orb.is-listening {
    background: radial-gradient(circle at 30% 30%, #ef4444, #b91c1c);
    border-color: #fca5a5;
    animation: cmOrbPulse 1.2s ease-in-out infinite;
  }
  .cm-giant-orb.is-speaking {
    background: radial-gradient(circle at 30% 30%, #3b82f6, #1d4ed8);
    border-color: #93c5fd;
  }
  @keyframes cmOrbPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55); }
    50% { box-shadow: 0 0 0 22px rgba(239, 68, 68, 0); }
  }
`;

function ensureCommuteCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-cm-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-cm-css';
  s.textContent = COMMUTE_CSS;
  document.head.appendChild(s);
}

export function createAudioCommuteController(core) {
  ensureCommuteCss();
  const esc = core?.escapeHtml || ((x) => String(x ?? ''));

  let packId = 'food-drink';
  let running = false;
  let phase = 'idle'; // 'idle' | 'speaking_prompt' | 'listening' | 'feedback' | 'done'
  let qIdx = 0;
  let passedCount = 0;
  let statusText = 'กดปุ่มวงกลมยักษ์ตรงกลางเพื่อเริ่มเรียนด้วยเสียงล้วน (ไม่ต้องมองจอ!)';
  let liveHeard = '';
  let lastEval = null; // { score, heard, targetHz, targetPy }

  let activeAudio = null;
  let recCtrl = null;
  let nextTimer = null;
  let wakeLockSentinel = null;
  let hostEl = null;

  async function acquireWakeLock() {
    try {
      if (navigator?.wakeLock?.request) {
        wakeLockSentinel = await navigator.wakeLock.request('screen');
      }
    } catch (_) {}
  }

  function releaseWakeLock() {
    if (wakeLockSentinel) {
      try { wakeLockSentinel.release(); } catch (_) {}
      wakeLockSentinel = null;
    }
  }

  function stopAudioAndMic() {
    if (nextTimer) {
      clearTimeout(nextTimer);
      nextTimer = null;
    }
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
      } catch (_) {}
      activeAudio = null;
    }
    if (recCtrl) {
      try { recCtrl.cancel ? recCtrl.cancel() : recCtrl.stop(); } catch (_) {}
      recCtrl = null;
    }
    try { window.speechSynthesis?.cancel?.(); } catch (_) {}
    core?.stopSpeech?.();
  }

  function stopAll() {
    running = false;
    phase = 'idle';
    stopAudioAndMic();
    releaseWakeLock();
  }

  function playReadyDing() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.14, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
      setTimeout(() => ctx.close().catch(() => {}), 400);
    } catch (_) {}
  }

  function speakCloudLine(text, lang = 'th-TH', rate = 1.0, onDone) {
    if (!running) return;
    const url = `/api/tts?lang=${encodeURIComponent(lang)}&voice=female&rate=${rate}&text=${encodeURIComponent(text)}`;
    const a = new Audio(url);
    activeAudio = a;
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      if (activeAudio === a) activeAudio = null;
      onDone?.();
    };
    a.onended = done;
    a.onerror = () => {
      if (activeAudio === a) activeAudio = null;
      if (lang.startsWith('zh') && core?.speak) {
        core.speak(text, done);
        return;
      }
      if (typeof SpeechSynthesisUtterance !== 'undefined' && window.speechSynthesis) {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = lang;
        u.rate = rate;
        u.onend = done;
        u.onerror = done;
        window.speechSynthesis.speak(u);
      } else {
        setTimeout(done, 900);
      }
    };
    a.play().catch(() => a.onerror?.());
  }

  function getActiveDeck() {
    if (packId === 'ai-memory') {
      const weak = getActiveWeakMemory(core, 8);
      if (weak.length > 0) {
        return weak.map((w) => ({
          thPrompt: w.th ? `พูดคำว่า ${w.th} เป็นภาษาจีนว่ายังไงคะ?` : `ลองออกเสียงคำว่า ${w.hz} ให้ชัดๆ อีกครั้งนะคะ`,
          hz: w.hz,
          py: w.py || '',
          th: w.th || w.hz
        }));
      }
    }
    const found = COMMUTE_PACKS.find((p) => p.id === packId) || COMMUTE_PACKS[0];
    return found.items;
  }

  function runCurrentQuestion() {
    if (!running) return;
    const deck = getActiveDeck();
    if (qIdx >= deck.length) {
      phase = 'done';
      running = false;
      releaseWakeLock();
      statusText = `🎉 จบเซ็ตโหมดหูฟังไร้จอแล้ว! ตอบผ่าน ${passedCount}/${deck.length} ข้อ`;
      render(hostEl);
      speakCloudLine(`เก่งมากเลยค่ะ จบครบทั้ง ${deck.length} ข้อแล้ว พักสายตาได้เลยนะคะ`, 'th-TH', 1.0);
      return;
    }

    const item = deck[qIdx];
    phase = 'speaking_prompt';
    liveHeard = '';
    statusText = `🔊 ข้อ ${qIdx + 1}/${deck.length}: ครูหลินกำลังถามโจทย์ภาษาไทย...`;
    render(hostEl);

    speakCloudLine(`ข้อที่ ${qIdx + 1}... ${item.thPrompt}`, 'th-TH', 1.02, () => {
      if (!running) return;
      playReadyDing();
      phase = 'listening';
      statusText = '🎙️ ติ๊ง! พูดตอบเป็นภาษาจีนได้เลย...';
      render(hostEl);

      recCtrl = startSmartVoiceCapture({
        lang: 'zh-CN',
        maxDurationMs: 8500,
        silenceStopMs: 1350,
        onInterim: (txt) => {
          liveHeard = txt;
          const el = hostEl?.querySelector?.('#cm-live-txt');
          if (el) el.textContent = txt;
        },
        onComplete: async ({ transcript }) => {
          recCtrl = null;
          if (!running) return;
          const map = await getCharPinyinMap(core);
          const pr = scorePronunciation(item.hz, item.py, transcript || '', map);
          handleAnswerResult(item, pr.score, transcript || '');
        },
        onError: () => {
          recCtrl = null;
          if (!running) return;
          handleAnswerResult(item, 0, '');
        }
      });
    });
  }

  function handleAnswerResult(item, score, heard) {
    if (!running) return;
    phase = 'feedback';
    lastEval = { score, heard, targetHz: item.hz, targetPy: item.py, targetTh: item.th };

    if (score >= 76) {
      passedCount++;
      core?.addXp?.(12, 'audio-commute-pass');
      core?.logActivity?.(1);
      recordAiMasteredUtterance(core, { hz: item.hz, score });
      statusText = `✅ ยอดเยี่ยม (${score}%)! ฟังต้นฉบับย้ำอีกทีแล้วไปข้อถัดไป...`;
      render(hostEl);

      speakCloudLine('เก่งมากค่ะ ออกเสียงชัดเลย ฟังสำเนียงต้นฉบับชัดๆ อีกครั้งนะคะ', 'th-TH', 1.05, () => {
        if (!running) return;
        speakCloudLine(item.hz, 'zh-CN', 0.92, () => {
          if (!running) return;
          nextTimer = setTimeout(() => {
            qIdx++;
            runCurrentQuestion();
          }, 900);
        });
      });
    } else {
      recordAiWeakItem(core, {
        hz: item.hz,
        py: item.py,
        th: item.th,
        score: score || 65,
        source: 'Audio Commute ไร้จอ'
      });
      statusText = `💡 เฉลย: ${item.hz} (${item.py}) — ฟังช้าๆ แล้วจำไว้รอบหน้านะ!`;
      render(hostEl);

      speakCloudLine('ไม่เป็นไรค่ะ ประโยคนี้พูดช้าๆ แบบนี้นะคะ', 'th-TH', 1.04, () => {
        if (!running) return;
        speakCloudLine(item.hz, 'zh-CN', 0.72, () => {
          if (!running) return;
          nextTimer = setTimeout(() => {
            speakCloudLine(item.hz, 'zh-CN', 0.96, () => {
              if (!running) return;
              nextTimer = setTimeout(() => {
                qIdx++;
                runCurrentQuestion();
              }, 1000);
            });
          }, 400);
        });
      });
    }
  }

  function toggleCommute() {
    if (running) {
      stopAll();
      statusText = '⏸️ หยุดพักโหมดไร้จอชั่วคราว — แตะปุ่มกลมเพื่อเล่นต่อ';
      render(hostEl);
      return;
    }
    if (phase === 'done') {
      qIdx = 0;
      passedCount = 0;
      lastEval = null;
    }
    running = true;
    acquireWakeLock();
    runCurrentQuestion();
  }

  function render(host) {
    if (!host) return;
    hostEl = host;
    const weakLen = getActiveWeakMemory(core, 8).length;
    const deck = getActiveDeck();

    host.innerHTML = `
      <div class="cm-shell">
        <div>
          <span class="ss-pill" style="background:rgba(16,185,129,0.2);color:#6ee7b7">🎧 Hands-Free Audio Quiz · เรียนแบบไม่ต้องมองจอ 100%</span>
          <h3 style="margin:8px 0 4px;font-size:21px">ใส่หูฟัง กดเริ่มปุ่มเดียว แล้วเก็บมือถือเข้ากระเป๋าได้เลย!</h3>
          <p style="margin:0;font-size:13.5px;color:#94a3b8;max-width:560px">ครูหลินจะถามโจทย์ภาษาไทย → ส่งเสียง "ติ๊ง" เปิดไมค์รับคำตอบคุณ → ตรวจสำเนียงและพูดเฉลยให้อัตโนมัติต่อเนื่องจนจบเซ็ต</p>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center">
          ${COMMUTE_PACKS.map((p) => `
            <button type="button" class="lv-sub-pill ${packId === p.id ? 'on' : ''}" data-cm-pack="${p.id}" ${running ? 'disabled' : ''}>
              ${esc(p.title)} (${p.items.length})
            </button>
          `).join('')}
          ${weakLen > 0 ? `
            <button type="button" class="lv-sub-pill ${packId === 'ai-memory' ? 'on' : ''}" data-cm-pack="ai-memory" ${running ? 'disabled' : ''}>
              🧠 สมุดจำจุดอ่อน AI (${weakLen})
            </button>
          ` : ''}
        </div>

        <button
          type="button"
          class="cm-giant-orb ${phase === 'listening' ? 'is-listening' : ''} ${phase === 'speaking_prompt' || phase === 'feedback' ? 'is-speaking' : ''}"
          id="cm-orb-btn"
        >
          <span style="font-size:46px">${running ? (phase === 'listening' ? '🎙️' : '⏸️') : '▶️'}</span>
          <span style="font-weight:900;font-size:16px">${running ? 'แตะเพื่อหยุดพัก' : 'เริ่มโหมดไร้จอ'}</span>
          <span style="font-size:12px;opacity:0.85">ข้อ ${Math.min(qIdx + 1, deck.length)}/${deck.length}</span>
        </button>

        <div style="font-size:15.5px;font-weight:700;color:#e2e8f0;max-width:520px">${esc(statusText)}</div>

        ${phase === 'listening' ? `
          <div style="font-size:18px;color:#6ee7b7;font-weight:800" class="hanzi-font" id="cm-live-txt">${esc(liveHeard || 'กำลังฟังเสียงคุณ...')}</div>
        ` : ''}

        ${lastEval ? `
          <div style="padding:12px 18px;border-radius:16px;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.14);max-width:460px;width:100%">
            <div style="font-size:12px;color:#94a3b8">ข้อล่าสุด (${lastEval.score}%)</div>
            <div class="hanzi-font" style="font-size:24px;font-weight:800;color:#fde047">${esc(lastEval.targetHz)}</div>
            <div style="font-size:13.5px;color:#93c5fd">${esc(lastEval.targetPy)} · ${esc(lastEval.targetTh)}</div>
          </div>
        ` : ''}
      </div>
    `;

    host.querySelectorAll('[data-cm-pack]').forEach((b) => {
      b.addEventListener('click', () => {
        if (running) return;
        packId = b.dataset.cmPack;
        qIdx = 0;
        passedCount = 0;
        lastEval = null;
        render(host);
      });
    });

    host.querySelector('#cm-orb-btn')?.addEventListener('click', toggleCommute);
  }

  return {
    render,
    stop: stopAll
  };
}
