// Unified Smart Voice Capture, SpeechRecognition (Web Speech + Cloud Chirp 2 STT fallback),
// Cloud HD Slow TTS, Instant A/B Voice Compare, and Zero-Key Vertex Gemini Audio Pronunciation Coach.
import { buildCharPinyinMap, detectPitchYIN } from './scoring.js';
import { transcribeAudioWithChirp2, evaluateSpeakingAudio } from '../../modules/gcp-ai.js';

let cachedCharPyMap = null;
let activeCompareAudio = null;

export function hasSpeechRecognition() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.SpeechRecognition ||
    window.webkitSpeechRecognition ||
    (navigator?.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined')
  );
}

function pickSupportedRecorderMime() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return '';
  }
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus'
  ];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
}

function startCloudChirpStt({ lang = 'zh-CN', onResult, onError, onEnd, onStart } = {}) {
  const gcpLang = String(lang).toLowerCase().startsWith('th') ? 'th-TH' : 'cmn-Hans-CN';
  let stream = null;
  let recorder = null;
  let stopped = false;
  const chunks = [];

  const cleanup = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
  };

  navigator.mediaDevices.getUserMedia({ audio: true }).then((s) => {
    if (stopped) {
      s.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = s;
    const mime = pickSupportedRecorderMime();
    recorder = mime ? new MediaRecorder(s, { mimeType: mime }) : new MediaRecorder(s);
    recorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
    recorder.onstop = async () => {
      cleanup();
      try {
        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        const res = await transcribeAudioWithChirp2(blob, gcpLang);
        if (res?.transcript) {
          onResult?.(res.transcript.trim(), res);
        } else {
          onError?.('ไม่ได้ยินเสียงพูด กรุณาลองกดพูดใหม่อีกครั้ง');
        }
      } catch {
        onError?.('ไม่สามารถถอดเสียงผ่าน Cloud Chirp 2 ได้ในขณะนี้');
      } finally {
        onEnd?.();
      }
    };
    recorder.start();
    onStart?.();
    setTimeout(() => {
      if (recorder && recorder.state === 'recording') {
        try { recorder.stop(); } catch (_) {}
      }
    }, 8000);
  }).catch(() => {
    onError?.('กรุณาอนุญาตการใช้ไมโครโฟนในเบราว์เซอร์');
    onEnd?.();
  });

  return {
    stop() {
      stopped = true;
      if (recorder && recorder.state === 'recording') {
        try { recorder.stop(); } catch (_) {}
      } else {
        cleanup();
      }
    }
  };
}

/**
 * Start one-shot SpeechRecognition (zh-CN or th-TH) with live interim transcript support
 * and automatic Cloud Chirp 2 fallback on network/browser failure.
 */
export function startSpeechRecognition({ lang = 'zh-CN', preferCloud = false, onInterim, onResult, onError, onEnd, onStart } = {}) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (preferCloud || !SR) {
    if (navigator?.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      return startCloudChirpStt({ lang, onResult, onError, onEnd, onStart });
    }
    onError?.('เบราว์เซอร์นี้ไม่รองรับการรับเสียง (แนะนำ Chrome / Edge หรือพิมพ์ข้อความแทน)');
    return { stop() {} };
  }
  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.continuous = false;

  let finished = false;
  let latestTranscript = '';
  let delivered = false;

  rec.onstart = () => onStart?.();
  rec.onresult = (ev) => {
    let interim = '';
    let finalTxt = '';
    for (let i = 0; i < ev.results.length; i++) {
      const r = ev.results[i];
      const txt = r?.[0]?.transcript || '';
      if (r.isFinal) finalTxt += txt;
      else interim += txt;
    }
    const combined = (finalTxt || interim).trim();
    if (combined) {
      latestTranscript = combined;
      onInterim?.(combined);
    }
    if (finalTxt.trim() && !delivered) {
      delivered = true;
      onResult?.(finalTxt.trim());
    }
  };
  rec.onerror = (ev) => {
    if (finished) return;
    const code = ev?.error || 'unknown';
    if (code === 'network' && navigator?.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      finished = true;
      startCloudChirpStt({ lang, onResult, onError, onEnd });
      return;
    }
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      onError?.('กรุณาอนุญาตการใช้ไมโครโฟนในเบราว์เซอร์');
    } else if (code === 'no-speech') {
      onError?.('ไม่ได้ยินเสียงพูด ลองขยับใกล้ไมโครโฟนอีกนิดแล้วพูดใหม่นะ');
    } else if (code !== 'aborted') {
      onError?.(`ไม่สามารถรับเสียงได้ (${code})`);
    }
  };
  rec.onend = () => {
    if (finished) return;
    finished = true;
    if (!delivered && latestTranscript) {
      delivered = true;
      onResult?.(latestTranscript);
    }
    onEnd?.();
  };

  try {
    rec.start();
  } catch (_) {
    onError?.('ไม่สามารถเปิดไมโครโฟนได้ในขณะนี้');
  }

  return {
    stop() {
      try { rec.stop(); } catch (_) {}
    }
  };
}

/**
 * Unified Smart Voice Recorder:
 * - Captures clean audio Blob + ObjectURL for instant self-playback & A/B compare
 * - Computes live 16-bar waveform levels + RMS + YIN pitch contour at 60fps
 * - Streams live interim Chinese transcript via SpeechRecognition
 * - Smart Silence Auto-Stop (waits for user to speak, then auto-stops after 1.25s of silence)
 * - Automatic Cloud Chirp 2 STT fallback when browser SpeechRecognition yields empty
 */
export function startSmartVoiceCapture({
  lang = 'zh-CN',
  maxDurationMs = 9500,
  silenceStopMs = 1250,
  autoStopOnSilence = true,
  onStart,
  onMeter,
  onInterim,
  onProcessing,
  onComplete,
  onError
} = {}) {
  const gcpLang = String(lang).toLowerCase().startsWith('th') ? 'th-TH' : 'cmn-Hans-CN';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  // Fallback for environments with SpeechRecognition mock but no getUserMedia
  if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    if (SR) {
      return startSpeechRecognition({
        lang,
        onStart,
        onInterim,
        onResult: (transcript) => onComplete?.({ transcript, alts: [transcript], audioBlob: null, audioUrl: null, rawHz: [], engine: 'web-speech' }),
        onError
      });
    }
    onError?.('เบราว์เซอร์นี้ไม่รองรับการอัดเสียงไมโครโฟน');
    return { stop() {} };
  }

  let stream = null;
  let audioCtx = null;
  let recorder = null;
  let sr = null;
  let rafId = null;
  let stopping = false;
  let cancelled = false;

  const chunks = [];
  const rawHz = [];
  let srFinal = '';
  let srInterim = '';
  let srAlts = [];
  let maxRms = 0;
  let hasSpoken = false;
  let startedAt = 0;
  let lastVoiceAt = 0;
  let voiceFrames = 0;

  const cleanupMedia = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (sr) {
      try { sr.onend = null; sr.onerror = null; sr.stop(); } catch (_) {}
      sr = null;
    }
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  const finishRecording = () => {
    if (stopping) return;
    stopping = true;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (sr) {
      try { sr.stop(); } catch (_) {}
    }
    if (recorder && recorder.state === 'recording') {
      try { recorder.stop(); } catch (_) { cleanupMedia(); }
    } else {
      cleanupMedia();
    }
  };

  navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  }).then((s) => {
    if (cancelled) {
      s.getTracks().forEach((t) => t.stop());
      return;
    }
    stream = s;
    startedAt = performance.now();
    lastVoiceAt = startedAt;

    // 1) Start MediaRecorder for instant playback & AI tone analysis
    const mime = pickSupportedRecorderMime();
    recorder = mime ? new MediaRecorder(s, { mimeType: mime }) : new MediaRecorder(s);
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = async () => {
      const recMime = recorder?.mimeType || mime || 'audio/webm';
      // Give Web Speech 160ms grace window to flush its final result
      if (SR && !srFinal && srInterim) {
        await new Promise((r) => setTimeout(r, 140));
      }
      cleanupMedia();
      if (cancelled) return;

      const audioBlob = chunks.length > 0 ? new Blob(chunks, { type: recMime }) : null;
      const audioUrl = audioBlob ? URL.createObjectURL(audioBlob) : null;
      let transcript = (srFinal || srInterim).trim();
      let engine = 'web-speech';

      // 2) Automatic Cloud Chirp 2 STT fallback if Web Speech missed it
      if (!transcript && audioBlob && audioBlob.size > 400 && (hasSpoken || maxRms > 0.018)) {
        try {
          onProcessing?.('กำลังถอดเสียงความแม่นยำสูง (Cloud Chirp 2)...');
          const cloudRes = await transcribeAudioWithChirp2(audioBlob, gcpLang);
          if (cloudRes?.transcript) {
            transcript = cloudRes.transcript.trim();
            engine = 'chirp-2';
          }
        } catch (_) {
          // Keep audioBlob/audioUrl so user can still listen back or ask AI coach
        }
      }

      if (!transcript && maxRms < 0.015) {
        onError?.('ไม่ได้ยินเสียงพูด ลองพูดใกล้ไมค์ขึ้นอีกนิดแล้วกดพูดใหม่นะ', { audioBlob, audioUrl, rawHz });
        return;
      }

      const alts = srAlts.length ? srAlts : (transcript ? [transcript] : []);
      onComplete?.({
        transcript,
        alts,
        audioBlob,
        audioUrl,
        rawHz,
        engine
      });
    };

    recorder.start(150);

    // 2) Start Web Audio live waveform + YIN pitch detector
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      audioCtx = new AC();
      const source = audioCtx.createMediaStreamSource(s);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.72;
      source.connect(analyser);

      const timeBuf = new Float32Array(analyser.fftSize);
      const freqBuf = new Uint8Array(analyser.frequencyBinCount);

      const meterLoop = () => {
        if (stopping || cancelled || !audioCtx) return;
        analyser.getFloatTimeDomainData(timeBuf);
        analyser.getByteFrequencyData(freqBuf);

        let sumSq = 0;
        for (let i = 0; i < timeBuf.length; i++) sumSq += timeBuf[i] * timeBuf[i];
        const rms = Math.sqrt(sumSq / timeBuf.length);
        if (rms > maxRms) maxRms = rms;

        const now = performance.now();
        if (rms > 0.026) {
          voiceFrames++;
          lastVoiceAt = now;
          if (voiceFrames >= 5) hasSpoken = true;
        } else {
          voiceFrames = Math.max(0, voiceFrames - 1);
        }

        const hz = rms > 0.016 ? detectPitchYIN(timeBuf, audioCtx.sampleRate) : 0;
        if (hz >= 70 && hz <= 560) {
          rawHz.push(hz);
        }

        // Compute 16 visual equalizer bars covering human speech band (80Hz - 3800Hz)
        const levels = [];
        const binStep = 3;
        for (let b = 0; b < 16; b++) {
          const startBin = 2 + b * binStep;
          let sum = 0;
          for (let k = 0; k < binStep; k++) sum += freqBuf[startBin + k] || 0;
          const v = Math.min(1, (sum / (binStep * 255)) * 1.85);
          levels.push(Math.max(0.1, v));
        }

        const elapsedMs = now - startedAt;
        onMeter?.({ rms, levels, pitchHz: hz, rawHz, elapsedMs, hasSpoken });

        if (elapsedMs >= maxDurationMs) {
          finishRecording();
          return;
        }
        if (autoStopOnSilence && hasSpoken && elapsedMs >= 950 && now - lastVoiceAt >= silenceStopMs) {
          finishRecording();
          return;
        }

        rafId = requestAnimationFrame(meterLoop);
      };
      rafId = requestAnimationFrame(meterLoop);
    }

    // 3) Start parallel live interim SpeechRecognition if supported
    if (SR) {
      try {
        sr = new SR();
        sr.lang = lang;
        sr.interimResults = true;
        sr.continuous = true;
        sr.maxAlternatives = 3;
        sr.onresult = (ev) => {
          let fin = '';
          let inter = '';
          const altSet = new Set();
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            const topTxt = res?.[0]?.transcript || '';
            if (res.isFinal) {
              fin += topTxt;
              for (let a = 0; a < res.length; a++) {
                if (res[a]?.transcript) altSet.add(res[a].transcript.trim());
              }
            } else {
              inter += topTxt;
            }
          }
          if (fin.trim()) srFinal = fin.trim();
          srInterim = inter.trim();
          if (altSet.size) srAlts = [...altSet];
          const liveText = ( `${srFinal} ${srInterim}` ).trim();
          if (liveText) {
            hasSpoken = true;
            lastVoiceAt = performance.now();
            onInterim?.(liveText);
          }
        };
        sr.onerror = () => {
          // Ignore Web Speech hiccups — MediaRecorder + Cloud Chirp 2 fallback handles it seamlessly
        };
        sr.start();
      } catch (_) {
        sr = null;
      }
    }

    onStart?.();
  }).catch(() => {
    cleanupMedia();
    onError?.('กรุณาอนุญาตการใช้ไมโครโฟนในเบราว์เซอร์');
  });

  return {
    stop() {
      finishRecording();
    },
    cancel() {
      cancelled = true;
      cleanupMedia();
      if (recorder && recorder.state === 'recording') {
        try { recorder.stop(); } catch (_) {}
      }
    }
  };
}

/**
 * Speak Chinese at slow speed (default 0.68x) using core.speak (Cloud Chirp 3 HD Voice with pitch preservation!).
 */
export function speakSlow(core, zh, rate = 0.68, onEnd) {
  if (!zh) {
    onEnd?.();
    return;
  }
  if (core?.speak && core?.state) {
    const prevRate = core.state.rate || 0.85;
    core.state.rate = rate;
    let restored = false;
    const restore = () => {
      if (restored) return;
      restored = true;
      core.state.rate = prevRate;
      onEnd?.();
    };
    core.speak(zh, restore);
    setTimeout(() => { if (!restored) core.state.rate = prevRate; }, 9000);
    return;
  }
  core?.speak?.(zh, onEnd);
}

/**
 * Play Native HD TTS followed immediately by the learner's own recorded audio for instant A/B ear comparison.
 */
export function playVoiceCompare(core, targetHz, userAudioUrl, { slow = false, onDone } = {}) {
  if (activeCompareAudio) {
    try { activeCompareAudio.pause(); } catch (_) {}
    activeCompareAudio = null;
  }
  if (!userAudioUrl) {
    core?.speak?.(targetHz, onDone);
    return;
  }
  const playUser = () => {
    setTimeout(() => {
      const a = new Audio(userAudioUrl);
      activeCompareAudio = a;
      a.onended = () => { activeCompareAudio = null; onDone?.(); };
      a.onerror = () => { activeCompareAudio = null; onDone?.(); };
      a.play().catch(() => onDone?.());
    }, 260);
  };
  if (slow) speakSlow(core, targetHz, 0.68, playUser);
  else if (core?.speak) core.speak(targetHz, playUser);
  else playUser();
}

/**
 * Send recorded audioBlob directly to Cloud Run Vertex Gemini Multimodal Audio Coach (`/api/ai/speak-audio`).
 * Requires ZERO user API key configuration!
 */
export async function requestAiPronunciationCoach({ audioBlob, targetHz = '', targetPy = '', targetTh = '', context = 'Shadowing & Pronunciation Practice', mode = 'coach' } = {}) {
  if (!audioBlob) throw new Error('ยังไม่มีเสียงที่อัดไว้ กรุณากดพูดก่อนครับ');
  const res = await evaluateSpeakingAudio({
    audioBlob,
    targetHz,
    targetPy,
    targetTh,
    context,
    mode,
    lang: 'th'
  });
  return res.evaluation;
}

/**
 * Render rich AI Multimodal Tone & Pronunciation Coach feedback card.
 */
export function renderAiCoachCardHtml(core, ev) {
  if (!ev) return '';
  const esc = core?.escapeHtml || ((s) => String(s ?? ''));
  const badgeCls = ev.overallScore >= 80 ? 'ok' : ev.overallScore >= 60 ? 'mid' : 'low';
  return `
    <div class="ss-ai-coach-card">
      <div class="ss-ai-coach-top">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="ss-score-pill ${badgeCls}">🤖 ครู AI ฟังเสียงจริง · ${ev.overallScore}%</span>
          ${ev.heardHz ? `<span class="ss-muted" style="font-size:12.5px">ได้ยินว่า: <strong class="hanzi-font" style="color:var(--sys-label)">${esc(ev.heardHz)}</strong> (${esc(ev.heardPy || '')})</span>` : ''}
        </div>
        <div class="ss-ai-subscores">
          <span>วรรณยุกต์ <b>${ev.tonesScore}%</b></span>
          <span>ความลื่นไหล <b>${ev.fluencyScore}%</b></span>
          <span>ธรรมชาติ <b>${ev.naturalnessScore}%</b></span>
        </div>
      </div>
      <div class="ss-ai-coach-body">
        <div><strong>🎵 วรรณยุกต์ & การออกเสียง:</strong> ${esc(ev.toneFeedback || '')}</div>
        <div><strong>💡 ทริคฝึกให้เป๊ะทันที:</strong> ${esc(ev.tip || '')}</div>
        ${ev.naturalAlternative ? `<div style="opacity:0.9"><strong>✨ สำนวนธรรมชาติเจ้าของภาษา:</strong> <span class="hanzi-font">${esc(ev.naturalAlternative)}</span></div>` : ''}
      </div>
    </div>
  `;
}

/**
 * Lazily build and cache char -> pinyin map from core.lexicon.
 */
export async function getCharPinyinMap(core) {
  if (cachedCharPyMap) return cachedCharPyMap;
  try {
    const lex = await core.ensureLexiconLoaded?.();
    cachedCharPyMap = buildCharPinyinMap(lex || core.lexicon || []);
  } catch (_) {
    cachedCharPyMap = buildCharPinyinMap(core.lexicon || []);
  }
  return cachedCharPyMap;
}

/**
 * Persist an item into ext['speak-studio'].reviewQueue (deduplicated by hz).
 */
export function addToReviewQueue(core, item, { immediate = false } = {}) {
  const hz = String(item?.hz || '').trim();
  if (!hz) return false;
  const ext = core.getExt('speak-studio') || {};
  const queue = Array.isArray(ext.reviewQueue) ? [...ext.reviewQueue] : [];
  const existingIdx = queue.findIndex((q) => q.hz === hz);
  const dueDate = immediate ? core.todayKey(0) : core.todayKey(1);

  const record = {
    id: item.id || `rv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    hz,
    py: String(item.py || '').trim(),
    th: String(item.th || '').trim(),
    source: item.source || 'Speak Studio',
    addedAt: core.todayKey(0),
    dueDate,
    streak: 0
  };

  if (existingIdx >= 0) {
    queue[existingIdx] = { ...queue[existingIdx], ...record, dueDate };
  } else {
    queue.unshift(record);
  }

  core.setExt('speak-studio', { reviewQueue: queue.slice(0, 100) }, { save: true, reason: 'speak-review-add' });
  return true;
}

/**
 * Handle AI API errors (401 auth prompt, 429 rate limit).
 */
export function handleAiError(core, res) {
  if (!res) return 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ AI ได้';
  if (res.status === 401 || res.data?.code === 'AUTH_REQUIRED') {
    core.showToast('กรุณาเข้าสู่ระบบเพื่อใช้งานครู AI (หรือใช้โหมดออฟไลน์)', 'AUTH');
    core.openAuthModal?.();
    return 'กรุณาเข้าสู่ระบบเพื่อใช้งานครู AI';
  }
  if (res.status === 429 || res.data?.code === 'RATE_LIMITED') {
    core.showToast('โควตา AI วันนี้เต็มแล้ว สลับไปใช้โหมดออฟไลน์ให้ทันที', 'LIMIT');
    return 'โควตา AI วันนี้เต็มแล้ว';
  }
  return res.data?.error || 'AI ไม่พร้อมใช้งานชั่วคราว';
}

/**
 * Render reusable per-syllable pronunciation scoring breakdown (#11).
 */
export function renderPronunciationBreakdownHtml(core, result) {
  if (!result || !Array.isArray(result.syllables) || result.syllables.length === 0) return '';
  const esc = core.escapeHtml;
  const chips = result.syllables.map((s) => `
    <span class="ss-syl ss-syl-${s.status}" title="${esc(s.reason)}">
      <span class="ss-syl-hz hanzi-font">${esc(s.char)}</span>
      <span class="ss-syl-py">${esc(s.expectedPy || '·')}</span>
    </span>
  `).join('');

  const issues = result.syllables
    .filter((s) => s.status !== 'green')
    .slice(0, 4)
    .map((s) => `<li><strong>${esc(s.char)}</strong> (${esc(s.expectedPy || '-')}) — ${esc(s.reason)}</li>`)
    .join('');

  return `
    <div class="ss-pron-box">
      <div class="ss-pron-head">
        <span class="ss-score-pill ${result.score >= 80 ? 'ok' : result.score >= 55 ? 'mid' : 'low'}">
          ความแม่นพยางค์ ${result.score}%
        </span>
        <span class="ss-pron-summary">${esc(result.summary)}</span>
      </div>
      <div class="ss-syl-row">${chips}</div>
      ${issues ? `<ul class="ss-pron-issues">${issues}</ul>` : ''}
    </div>
  `;
}

// Expose global bridge so core Practice / Vocab tabs in app.js can use the Unified Smart Mic
if (typeof window !== 'undefined') {
  window.NihaoSmartMic = {
    startSmartVoiceCapture,
    speakSlow,
    playVoiceCompare,
    requestAiPronunciationCoach,
    renderAiCoachCardHtml,
    renderPronunciationBreakdownHtml,
    getCharPinyinMap
  };
}
