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

  let activeSub = 'livecall';

  const SUB_TABS = [
    { id: 'livecall', label: '📞 โทรคุยสด AI' },
    { id: 'commute', label: '🎧 หูฟังไร้จอ' },
    { id: 'dubbing', label: '🎬 พากย์ซีรีส์ & เพลง' },
    { id: 'shadowing', label: '🔁 Shadowing' },
    { id: 'roleplay', label: '🎭 Roleplay' },
    { id: 'freetalk', label: '🗣️ Free Talk' },
    { id: 'teacher', label: '🙋 ถามครู' },
    { id: 'tone', label: '📈 วรรณยุกต์' },
    { id: 'review', label: '🧠 ทบทวนพูด' }
  ];

  function getDueCount() {
    const ext = core.getExt('speak-studio') || {};
    const queue = Array.isArray(ext.reviewQueue) ? ext.reviewQueue : [];
    return getDueReviewItems(queue, core.todayKey(0)).length;
  }

  function renderSpeakStudio(host) {
    if (window.__nihaoOpenSpeakSub) {
      activeSub = window.__nihaoOpenSpeakSub;
      window.__nihaoOpenSpeakSub = null;
    }
    const dueCount = getDueCount();

    host.innerHTML = `
      <div class="ss-wrap">
        <nav class="ss-subnav" role="tablist" aria-label="เมนู Speak Studio">
          ${SUB_TABS.map((t) => `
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

      if (activeSub === 'livecall') {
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
