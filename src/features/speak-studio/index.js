// Speak Studio feature group entry
import './style.css';
import { getDueReviewItems } from './scoring.js';
import { createRoleplayController } from './roleplay.js';
import { createFreeTalkController, createAskTeacherController } from './freetalk-teacher.js';
import {
  createShadowingController,
  createToneGraphController,
  createSmartReviewController
} from './shadowing-tone.js';
import { renderLiveVoiceCallRunner } from '../month1/live-voice-call.js';
import { createCdramaDubbingController } from './cdrama-dubbing.js';
import { createAudioCommuteController } from './audio-commute.js';

const core = window.NihaoCore;

if (core && typeof core.registerTab === 'function') {
  const roleplayCtrl = createRoleplayController(core);
  const freeTalkCtrl = createFreeTalkController(core);
  const askTeacherCtrl = createAskTeacherController(core);
  const shadowingCtrl = createShadowingController(core);
  const toneGraphCtrl = createToneGraphController(core);
  const smartReviewCtrl = createSmartReviewController(core);
  const dubbingCtrl = createCdramaDubbingController(core);
  const commuteCtrl = createAudioCommuteController(core);
  let activeLiveCallHandle = null;

  let activeSub = core.activeCourse === 'en' ? 'writing' : core.activeCourse === 'ja' ? 'shadowing' : 'livecall';

  const ZH_SUB_TABS = [
    { id: 'livecall', label: '📞 โทรคุยสด AI' },
    { id: 'commute', label: '🎧 หูฟังไร้จอ' },
    { id: 'dubbing', label: '🎬 พากย์ซีรีส์ & เพลง' },
    { id: 'shadowing', label: '🔁 Shadowing' },
    { id: 'roleplay', label: '🎭 Roleplay' },
    { id: 'freetalk', label: '🗣️ Free Talk' },
    { id: 'teacher', label: '🙋 ถามครู' },
    { id: 'tone', label: '📈 วรรณยุกต์' },
    { id: 'review', label: '🧠 ทบทวนพูด' },
  ];

  const EN_SUB_TABS = [
    { id: 'writing', label: '✍️ Writing Coach' },
    { id: 'shadowing', label: '🔁 Stress Shadowing' },
    { id: 'roleplay', label: '🎭 AI Roleplay' },
    { id: 'teacher', label: '🙋 Ask AI Coach' }
  ];

  const JA_SUB_TABS = [
    { id: 'shadowing', label: '🔁 Pitch Shadowing' },
    { id: 'roleplay', label: '🎭 AI Roleplay' },
    { id: 'writing', label: '✍️ แต่งประโยคญี่ปุ่น' },
    { id: 'teacher', label: '🙋 ถามเซนเซ AI' }
  ];

  function getActiveSubTabs() {
    if (core.activeCourse === 'en') return EN_SUB_TABS;
    if (core.activeCourse === 'ja') return JA_SUB_TABS;
    return ZH_SUB_TABS;
  }

  function renderCourseWritingCoach(stage) {
    const course = core.activeCourse || 'en';
    const isJa = course === 'ja';
    const pack = core.getActiveCourseData?.(course) || {};
    const prompts = pack.raw?.writingPrompts || pack.writingTargets || [];
    let idx = 0;
    const draw = () => {
      const p = prompts[idx % Math.max(1, prompts.length)] || (
        isJa
          ? { prompt: 'แนะนำตัวและบอกอาหารญี่ปุ่นที่ชอบ 1 ประโยค', targetPhrases: ['はじめまして', 'すきです'], modelAnswer: 'はじめまして。わたしはすしがすきです。' }
          : { prompt: 'Write one useful sentence.', targetPhrases: ['Could you', 'please'], modelAnswer: 'I would like to confirm the details.' }
      );
      const tagTitle = isJa ? '✍️ Japanese Sentence & Kana/Kanji Coach' : '✍️ English Writing & Phrase Coach';
      stage.innerHTML = `
        <div class="card-panel">
          <div class="m1-tag">${tagTitle}</div>
          <h3 style="margin:10px 0 6px">${core.escapeHtml(p.prompt)}</h3>
          ${Array.isArray(p.targetPhrases) && p.targetPhrases.length ? `
            <div style="font-size:13px;color:var(--sys-label-2);margin-bottom:8px">
              💡 คำ/วลีแนะนำ: ${p.targetPhrases.map((tp) => `<code style="margin-right:6px">${core.escapeHtml(tp)}</code>`).join('')}
            </div>
          ` : ''}
          <textarea id="ss-en-writing" class="vb-search" rows="5" style="width:100%;font-size:16px" placeholder="${isJa ? 'พิมพ์ประโยคภาษาญี่ปุ่น (ฮิรางานะ / คันจิ / โรมันจิ)...' : 'เขียนคำตอบภาษาอังกฤษที่นี่...'}"></textarea>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button type="button" class="btn-primary" id="ss-en-grade">✅ ตรวจคำตอบ (Offline + AI)</button>
            <button type="button" class="btn-secondary" id="ss-en-speak-model">🔊 ฟังประโยคตัวอย่าง</button>
            <button type="button" class="btn-secondary" id="ss-en-next">โจทย์ถัดไป →</button>
          </div>
          <div id="ss-en-feedback" style="margin-top:12px"></div>
        </div>
      `;
      stage.querySelector('#ss-en-speak-model')?.addEventListener('click', () => core.speak(p.modelAnswer));
      stage.querySelector('#ss-en-grade')?.addEventListener('click', async () => {
        const text = (stage.querySelector('#ss-en-writing')?.value || '').trim();
        const fbEl = stage.querySelector('#ss-en-feedback');
        if (!text) {
          fbEl.innerHTML = `<div class="info-box">กรุณาพิมพ์ประโยคคำตอบก่อนกดตรวจครับ</div>`;
          return;
        }
        let offlineScore = 0;
        if (core.langAdapter?.evaluateWriting) {
          offlineScore = core.langAdapter.evaluateWriting(text, [p.modelAnswer, ...(p.targetPhrases || [])]).score;
        } else {
          const hits = (p.targetPhrases || []).filter((tp) => text.includes(tp) || core.langAdapter?.isReadingMatch?.(text, tp)).length;
          offlineScore = Math.min(100, Math.max(45, hits * 35 + Math.min(40, text.length * 2)));
        }
        fbEl.innerHTML = `
          <div class="card-panel" style="background:rgba(16,185,129,.08)">
            <strong>คะแนนประเมินเบื้องต้น: ${offlineScore}/100</strong>
            <div style="margin-top:6px">📌 ตัวอย่างคำตอบธรรมชาติ: <b>${core.escapeHtml(p.modelAnswer)}</b></div>
            <div id="ss-en-ai-upgrade" style="margin-top:8px;font-size:13px;color:var(--sys-label-2)">🤖 กำลังขอคำแนะนำเกลาประโยคจาก AI Coach...</div>
          </div>
        `;
        if (offlineScore >= 60) core.addXp?.(12, `${course}-writing-coach`);
        const aiBox = fbEl.querySelector('#ss-en-ai-upgrade');
        const res = await core.api('/api/ai/speak', { mode: 'writing', prompt: p.prompt, text });
        if (res.ok && res.data?.report && aiBox) {
          const r = res.data.report;
          aiBox.innerHTML = `
            <div style="padding-top:8px;border-top:1px solid var(--sys-border,#e5e7eb);color:var(--sys-label)">
              <div>✨ <b>AI Score:</b> ${r.overallScore}/100 (Grammar ${r.grammarScore} · Vocab ${r.vocabPhraseScore})</div>
              <div style="margin-top:4px">✅ <b>ประโยคที่แก้ไข:</b> ${core.escapeHtml(r.correctedText)}</div>
              <div style="margin-top:4px">🚀 <b>อัปเกรดให้เหมือนเจ้าของภาษา:</b> ${core.escapeHtml(r.naturalUpgrade)}</div>
              <div style="margin-top:4px;color:var(--sys-label-2)">${core.escapeHtml(r.summary)}</div>
            </div>
          `;
        } else if (aiBox) {
          aiBox.textContent = '💡 โหมดออฟไลน์พร้อมใช้งาน — เปรียบเทียบกับประโยคตัวอย่างด้านบนได้เลย';
        }
      });
      stage.querySelector('#ss-en-next')?.addEventListener('click', () => { idx++; draw(); });
    };
    draw();
  }

  function renderCourseShadowing(stage) {
    const course = core.activeCourse || 'en';
    const pack = core.getActiveCourseData?.(course) || {};
    const list = pack.raw?.shadowing || [];
    let idx = 0;
    let lastTranscript = '';
    let lastScore = null;
    const draw = () => {
      const item = list[idx % Math.max(1, list.length)] || { script: 'Nice to meet you.', reading: '', th: 'ยินดีที่ได้รู้จัก' };
      const text = item.script || item.hz || '';
      stage.innerHTML = `
        <div class="card-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="m1-tag">🔁 ${course === 'ja' ? 'Japanese Pitch Accent Shadowing' : 'English Stress & Rhythm Shadowing'}</span>
            <span class="ss-muted">ประโยคที่ ${(idx % Math.max(1, list.length)) + 1} / ${Math.max(1, list.length)}</span>
          </div>
          <div style="margin:14px 0;padding:16px;border-radius:14px;background:var(--sys-surface-2,rgba(0,0,0,.03));text-align:center">
            <div style="font-size:22px;font-weight:700">${core.escapeHtml(text)}</div>
            ${item.reading || item.py ? `<div style="font-size:14px;color:var(--sys-accent-text);margin-top:4px">${core.escapeHtml(item.reading || item.py)}</div>` : ''}
            <div style="font-size:13.5px;color:var(--sys-label-2);margin-top:4px">${core.escapeHtml(item.th || '')}</div>
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
            <button type="button" class="btn-secondary" id="ss-csh-listen">🔊 ฟังต้นฉบับ</button>
            <button type="button" class="btn-primary" id="ss-csh-mic">🎙️ พูดตามเพื่อวัดคะแนน</button>
            <button type="button" class="btn-secondary" id="ss-csh-next">ประโยคถัดไป →</button>
          </div>
          ${lastScore !== null ? `
            <div class="card-panel" style="margin-top:12px;background:rgba(16,185,129,.08)">
              <strong>ความแม่นยำการออกเสียง: ${lastScore}%</strong>
              ${lastTranscript ? `<div style="font-size:13px;margin-top:4px">เสียงที่ได้ยิน: "${core.escapeHtml(lastTranscript)}"</div>` : ''}
            </div>
          ` : ''}
        </div>
      `;
      stage.querySelector('#ss-csh-listen')?.addEventListener('click', () => core.speak(text));
      stage.querySelector('#ss-csh-next')?.addEventListener('click', () => { idx++; lastScore = null; lastTranscript = ''; draw(); });
      stage.querySelector('#ss-csh-mic')?.addEventListener('click', () => {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          core.showToast?.('เบราว์เซอร์ไม่รองรับ SpeechRecognition — กดฟังแล้วฝึกพูดตามได้เลยครับ');
          return;
        }
        const rec = new SR();
        rec.lang = core.langAdapter?.bcp47 || (course === 'ja' ? 'ja-JP' : 'en-US');
        rec.interimResults = false;
        rec.onresult = (ev) => {
          const heard = ev.results?.[0]?.[0]?.transcript || '';
          lastTranscript = heard;
          const res = core.ui?.scoreVoiceTranscript
            ? core.ui.scoreVoiceTranscript(heard, text, course)
            : { score: heard ? 80 : 0 };
          lastScore = res.score;
          if (lastScore >= 70) core.addXp?.(10, `${course}-shadowing`);
          draw();
        };
        rec.onerror = () => core.showToast?.('ไม่ได้ยินเสียงพูด ลองกดพูดใหม่อีกครั้งครับ');
        rec.start();
      });
    };
    draw();
  }

  function renderCourseRoleplay(stage) {
    const course = core.activeCourse || 'en';
    const pack = core.getActiveCourseData?.(course) || {};
    const scenarios = pack.roleplays || [];
    let scIdx = 0;
    let history = [];
    let goalsDone = new Set();

    const draw = () => {
      const sc = scenarios[scIdx % Math.max(1, scenarios.length)] || {
        id: 'default-rp',
        title: course === 'ja' ? 'สั่งราเม็งที่โตเกียว' : 'Specialty Coffee Shop',
        goals: ['ทักทายและสั่งเมนู', 'บอกรายละเอียดเพิ่มเติม', 'ขอบคุณพนักงาน'],
        hints: ['ใช้วลีสุภาพสั้นๆ', 'ถามราคาหรือขนาด']
      };
      stage.innerHTML = `
        <div class="card-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <div>
              <span class="m1-tag">🎭 AI Roleplay (${course.toUpperCase()})</span>
              <h3 style="margin:6px 0 2px">${core.escapeHtml(sc.title)}</h3>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${scenarios.map((s, i) => `<button type="button" class="filter-pill ${i === scIdx ? 'active' : ''}" data-rp-sc="${i}">${core.escapeHtml(s.title)}</button>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
            ${(sc.goals || []).map((g, gi) => `<span class="m1-tag" style="${goalsDone.has(gi) ? 'background:rgba(16,185,129,.18);color:#065f46' : ''}">${goalsDone.has(gi) ? '✅' : '○'} ${core.escapeHtml(g)}</span>`).join('')}
          </div>
          <div id="ss-crp-log" style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow:auto;padding:10px;border-radius:12px;background:var(--sys-surface-2,rgba(0,0,0,.03));margin-bottom:10px">
            ${history.length ? history.map((m) => `
              <div style="align-self:${m.role === 'user' ? 'flex-end' : 'flex-start'};max-width:85%;padding:8px 12px;border-radius:12px;background:${m.role === 'user' ? 'var(--sys-accent,#2563eb)' : 'var(--sys-surface,#fff)'};color:${m.role === 'user' ? '#fff' : 'var(--sys-label)'}">
                <div><b>${core.escapeHtml(m.text)}</b></div>
                ${m.py ? `<div style="font-size:12px;opacity:.85">${core.escapeHtml(m.py)}</div>` : ''}
                ${m.th ? `<div style="font-size:12px;opacity:.8">${core.escapeHtml(m.th)}</div>` : ''}
              </div>
            `).join('') : `<div class="ss-muted">พิมพ์หรือพูดประโยคแรกเพื่อเริ่มสถานการณ์ "${core.escapeHtml(sc.title)}" ได้เลย! (คำใบ้: ${core.escapeHtml((sc.hints || [])[0] || '')})</div>`}
          </div>
          <form id="ss-crp-form" style="display:flex;gap:8px">
            <input type="text" id="ss-crp-input" class="vb-search" style="flex:1" placeholder="${course === 'ja' ? 'พิมพ์ญี่ปุ่นหรือโรมันจิ...' : 'Type your reply in English...'}" autocomplete="off">
            <button type="submit" class="btn-primary">ส่งข้อความ</button>
          </form>
        </div>
      `;
      stage.querySelectorAll('[data-rp-sc]').forEach((b) => b.addEventListener('click', () => {
        scIdx = Number(b.dataset.rpSc) || 0;
        history = [];
        goalsDone = new Set();
        draw();
      }));
      stage.querySelector('#ss-crp-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const val = (stage.querySelector('#ss-crp-input')?.value || '').trim();
        if (!val) return;
        history.push({ role: 'user', text: val });
        goalsDone.add(Math.min((sc.goals?.length || 1) - 1, goalsDone.size));
        draw();
        const res = await core.api('/api/ai/speak', { mode: 'roleplay', scenario: sc, message: val });
        if (res.ok && res.data?.reply) {
          const r = res.data.reply;
          (r.goalsCompleted || []).forEach((gi) => goalsDone.add(gi));
          history.push({ role: 'ai', text: r.hz, py: r.py, th: r.th });
          core.speak(r.hz);
        } else {
          const fallback = course === 'ja'
            ? { text: 'かしこまりました！ほかにごちゅうもんはありますか？', py: 'Kashikomarimashita! Hoka ni gochuumon wa arimasu ka?', th: 'รับทราบครับ! รับอะไรเพิ่มไหมครับ?' }
            : { text: 'Got it! Anything else I can help you with today?', py: '', th: 'รับทราบครับ มีอะไรให้ช่วยเพิ่มเติมไหมครับ?' };
          history.push({ role: 'ai', ...fallback });
          core.speak(fallback.text);
        }
        core.addXp?.(8, `${course}-roleplay`);
        draw();
      });
    };
    draw();
  }

  function getDueCount() {
    const ext = core.getExt('speak-studio') || {};
    const queue = Array.isArray(ext.reviewQueue) ? ext.reviewQueue : [];
    return getDueReviewItems(queue, core.todayKey(0)).length;
  }

  function renderSpeakStudio(host) {
    const tabs = getActiveSubTabs();
    if (!tabs.some((t) => t.id === activeSub)) {
      activeSub = tabs[0].id;
    }
    if (window.__nihaoOpenSpeakSub && tabs.some((t) => t.id === window.__nihaoOpenSpeakSub)) {
      activeSub = window.__nihaoOpenSpeakSub;
      window.__nihaoOpenSpeakSub = null;
    }
    const dueCount = getDueCount();

    host.innerHTML = `
      <div class="ss-wrap">
        <nav class="ss-subnav" role="tablist" aria-label="เมนู Speak Studio">
          ${tabs.map((t) => `
            <button
              type="button"
              role="tab"
              aria-selected="${t.id === activeSub}"
              class="ss-subnav-btn ${t.id === activeSub ? 'active' : ''}"
              data-sub="${t.id}"
            >
              <span>${t.label}</span>
              ${t.id === 'review' && dueCount > 0 ? `<span class="ss-badge">${dueCount}</span>` : ''}
            </button>
          `).join('')}
        </nav>
        <div id="ss-stage"></div>
      </div>
    `;

    const stage = host.querySelector('#ss-stage');
    const renderActive = () => {
      if (activeLiveCallHandle) {
        activeLiveCallHandle.stop?.();
        activeLiveCallHandle = null;
      }
      if (activeSub !== 'tone') toneGraphCtrl.stop?.();
      if (activeSub !== 'shadowing') shadowingCtrl.stop?.();
      if (activeSub !== 'review') smartReviewCtrl.stop?.();
      if (activeSub !== 'dubbing') dubbingCtrl.stop?.();
      if (activeSub !== 'commute') commuteCtrl.stop?.();

      const nonZh = core.activeCourse !== 'zh';
      if (activeSub === 'writing') {
        renderCourseWritingCoach(stage);
      } else if (nonZh && activeSub === 'shadowing') {
        renderCourseShadowing(stage);
      } else if (nonZh && activeSub === 'roleplay') {
        renderCourseRoleplay(stage);
      } else if (activeSub === 'livecall') {
        activeLiveCallHandle = renderLiveVoiceCallRunner(core, stage, null);
      } else if (activeSub === 'commute') {
        commuteCtrl.render(stage);
      } else if (activeSub === 'dubbing') {
        dubbingCtrl.render(stage);
      } else if (activeSub === 'roleplay') {
        roleplayCtrl.render(stage);
      } else if (activeSub === 'freetalk') {
        freeTalkCtrl.render(stage);
      } else if (activeSub === 'shadowing') {
        shadowingCtrl.render(stage);
      } else if (activeSub === 'teacher') {
        askTeacherCtrl.render(stage);
      } else if (activeSub === 'tone') {
        toneGraphCtrl.render(stage);
      } else if (activeSub === 'review') {
        smartReviewCtrl.render(stage);
      }
    };

    host.querySelectorAll('.ss-subnav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeSub = btn.dataset.sub;
        renderSpeakStudio(host);
      });
    });

    renderActive();
  }

  core.registerTab({
    id: 'speak-studio',
    label: 'Speak Studio 🎙️',
    title: 'Speak Studio 🎙️',
    desc: 'ฝึกพูดภาษาจีนแบบลงมือจริง: โทรคุยสดกับคนจีน AI, Shadowing 2.0, Roleplay 10 สถานการณ์, Free Talk, ถามครู และกราฟวรรณยุกต์',
    emoji: '🎙️',
    section: 'speak',
    sectionTitle: '🎙️ Speaking First',
    render: renderSpeakStudio
  });
}
