/**
 * Multi-Language Voice Recorder & Pronunciation Evaluator (`src/ui/voice-recorder.js`)
 * Reuses Web Speech API + Cloud Chirp 2 STT fallback (`speak-studio/speech.js`) and Gemini Audio Coach,
 * adapting language codes (`zh-CN`, `en-US`/`en-GB`, `ja-JP`) and scoring matchers automatically via `LanguageAdapter`.
 */

import { normalizeLexeme, getScript, getReading, getMeaning } from '../core/lexeme.js';
import { getLanguageAdapter } from '../languages/registry.js';
import { startSpeechRecognition, hasSpeechRecognition } from '../features/speak-studio/speech.js';
import { evaluateSpeakingAudio } from '../modules/gcp-ai.js';
import { escapeHtmlSafe } from './ruby-text.js';

/**
 * Pure, testable multi-language transcript matcher for instant local speech feedback
 * before or without cloud AI evaluation.
 */
export function gradeSpokenTranscript(transcript, rawTarget, course = 'zh') {
  const lex = normalizeLexeme(rawTarget, course || rawTarget?.course || 'zh');
  const adapter = getLanguageAdapter(lex.course);
  const heardRaw = String(transcript || '').trim();
  if (!heardRaw) {
    return { score: 0, passed: false, status: 'empty', heard: '' };
  }

  const normHeard = adapter.normalizeScript(heardRaw);
  const normTarget = adapter.normalizeScript(getScript(lex));

  // Direct script match or reading match (e.g. Kana vs Kanji or English contractions)
  if ((normHeard && normTarget && normHeard === normTarget) || adapter.isReadingMatch(heardRaw, getReading(lex) || getScript(lex))) {
    return { score: 100, passed: true, status: 'exact', heard: heardRaw };
  }

  // Character / word overlap scoring
  if (adapter.id === 'en') {
    const res = adapter.evaluateWriting(heardRaw, [getScript(lex)]);
    return {
      score: res.score,
      passed: res.score >= 75,
      status: res.score >= 75 ? 'good' : 'retry',
      heard: heardRaw
    };
  }

  const targetUnits = [...normTarget];
  const heardSet = new Set([...normHeard]);
  if (targetUnits.length === 0) {
    return { score: 0, passed: false, status: 'retry', heard: heardRaw };
  }
  const hits = targetUnits.filter((u) => heardSet.has(u)).length;
  const pct = Math.round((hits / targetUnits.length) * 95);
  return {
    score: pct,
    passed: pct >= 75,
    status: pct >= 75 ? 'good' : 'retry',
    heard: heardRaw
  };
}

export function renderVoiceRecorderHtml({ id = 'ui-mic', course = 'zh', uiLang = 'th', accentToggle = false, currentAccent = 'en-US' } = {}) {
  const adapter = getLanguageAdapter(course);
  const supported = hasSpeechRecognition();
  const speakLbl = uiLang === 'en' ? `🎙️ Tap to Speak (${adapter.shortName.en})` : `🎙️ แตะเพื่อพูด (${adapter.shortName.th})`;

  return `
    <div class="ui-voice-box" id="${escapeHtmlSafe(id)}" data-course="${adapter.id}">
      <div class="ui-voice-controls">
        <button type="button" class="btn-primary ui-voice-mic-btn" data-ui-mic-trigger ${supported ? '' : 'disabled'}>
          <span>${escapeHtmlSafe(speakLbl)}</span>
        </button>
        ${adapter.id === 'en' && accentToggle ? `
          <div class="segmented-control ui-accent-switch" role="group" aria-label="English Accent">
            <button type="button" class="${currentAccent === 'en-US' ? 'active' : ''}" data-ui-accent="en-US">🇺🇸 US</button>
            <button type="button" class="${currentAccent === 'en-GB' ? 'active' : ''}" data-ui-accent="en-GB">🇬🇧 UK</button>
          </div>
        ` : ''}
      </div>
      <div class="ui-voice-status" data-ui-mic-status aria-live="polite"></div>
    </div>
  `;
}

/**
 * Mounts interactive recording + instant grading + optional Gemini Audio Coach onto a `renderVoiceRecorderHtml` container.
 */
export function mountVoiceRecorder(host, { core, targetItem, course, onGraded, enableAiCoach = false } = {}) {
  if (!host) return { destroy() {} };
  const lex = normalizeLexeme(targetItem, course || targetItem?.course || core?.activeCourse || 'zh');
  const adapter = getLanguageAdapter(lex.course);
  let selectedLang = adapter.bcp47;
  let activeSession = null;
  let mediaStream = null;
  let mediaRecorder = null;
  let audioChunks = [];

  const btn = host.querySelector('[data-ui-mic-trigger]');
  const statusEl = host.querySelector('[data-ui-mic-status]');

  host.querySelectorAll('[data-ui-accent]').forEach((ab) => {
    ab.addEventListener('click', () => {
      selectedLang = ab.getAttribute('data-ui-accent') || 'en-US';
      host.querySelectorAll('[data-ui-accent]').forEach((b) => b.classList.toggle('active', b === ab));
    });
  });

  const stopAll = () => {
    if (activeSession) {
      try { activeSession.stop(); } catch { /* ignore */ }
      activeSession = null;
    }
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      try { mediaRecorder.stop(); } catch { /* ignore */ }
    }
    if (mediaStream) {
      mediaStream.getTracks().forEach((t) => t.stop());
      mediaStream = null;
    }
    btn?.classList.remove('is-recording');
  };

  btn?.addEventListener('click', async () => {
    if (activeSession) {
      stopAll();
      return;
    }
    btn.classList.add('is-recording');
    if (statusEl) statusEl.textContent = '🎧 กำลังฟังเสียงของคุณ...';
    audioChunks = [];

    if (enableAiCoach && navigator?.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(mediaStream);
        mediaRecorder.ondataavailable = (ev) => { if (ev.data?.size > 0) audioChunks.push(ev.data); };
        mediaRecorder.start();
      } catch {
        mediaRecorder = null;
      }
    }

    activeSession = startSpeechRecognition({
      lang: selectedLang,
      onInterim(txt) {
        if (statusEl && txt) statusEl.textContent = `🗣️ "${txt}..."`;
      },
      async onResult(finalTxt) {
        const localGrade = gradeSpokenTranscript(finalTxt, lex, lex.course);
        if (statusEl) {
          statusEl.innerHTML = `${localGrade.passed ? '✅' : '💡'} ได้ยินว่า: <strong>${escapeHtmlSafe(finalTxt)}</strong> (${localGrade.score}%)`;
        }
        core?.playChime?.(localGrade.passed ? 'ok' : 'err');
        onGraded?.(localGrade);

        if (enableAiCoach && audioChunks.length > 0 && core?.aiStatus?.configured) {
          try {
            const blob = new Blob(audioChunks, { type: mediaRecorder?.mimeType || 'audio/webm' });
            const uiLang = (typeof document !== 'undefined' && document.documentElement.dataset.lang) || 'th';
            const aiRes = await evaluateSpeakingAudio({
              audioBlob: blob,
              targetHz: getScript(lex),
              targetPy: getReading(lex),
              targetTh: getMeaning(lex, uiLang),
              lang: uiLang,
              course: lex.course
            });
            if (aiRes?.evaluation && statusEl) {
              statusEl.innerHTML += `<div class="ui-voice-tip">🤖 ${escapeHtmlSafe(aiRes.evaluation.tip || '')}</div>`;
            }
          } catch {
            /* graceful fallback to localGrade */
          }
        }
      },
      onError(msg) {
        if (statusEl) statusEl.textContent = `⚠️ ${msg}`;
      },
      onEnd() {
        stopAll();
      }
    });
  });

  return { destroy: stopAll };
}
