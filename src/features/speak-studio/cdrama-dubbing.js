// C-Drama Dubbing & C-Pop Karaoke Studio (🎬 ห้องพากย์ซีรีส์จีน & คาราโอเกะเพลงจีน)
// - 5 Curated Iconic Scenes (Modern Romance, Xianxia Fantasy, CEO Drama, Friends Hotpot, Guofeng C-Pop)
// - 3-Line Synchronized Word-by-Word Karaoke Highlighting + Tap-to-Save Word Lookup
// - Loop Single Line + Actor Dubbing Recorder + "🎬 เล่นฉากพากย์เสียงคุณ" (Partner HD + Your Dub!)

import {
  startSmartVoiceCapture,
  speakSlow,
  getCharPinyinMap,
  addToReviewQueue
} from './speech.js';
import { scorePronunciation } from './scoring.js';
import { recordAiWeakItem, recordAiMasteredUtterance } from '../../modules/ai-memory.js';

export const CDRAMA_SCENES = [
  {
    id: 'romance-rain',
    category: '💕 ซีรีส์โรแมนติก',
    title: 'ร่มคันเดียวในคืนฝนตกเซี่ยงไฮ้',
    vibe: 'อบอุ่น โรแมนติก พูดจังหวะนุ่มนวล',
    lines: [
      {
        speaker: 'พระเอก (顾言)',
        voice: 'male',
        hz: '外面下雨了，你没带伞吗？',
        py: 'Wàimiàn xiàyǔ le, nǐ méi dài sǎn ma?',
        th: 'ข้างนอกฝนตกแล้ว เธอไม่ได้พกร่มมาเหรอ?',
        words: [
          { hz: '外面', py: 'wàimiàn', th: 'ข้างนอก' },
          { hz: '下雨', py: 'xiàyǔ', th: 'ฝนตก' },
          { hz: '带伞', py: 'dài sǎn', th: 'พกร่ม' }
        ]
      },
      {
        speaker: 'นางเอก (林星) · บทพากย์แนะนำ',
        voice: 'female',
        dubRecommended: true,
        hz: '我忘了看天气预报，今天真的好冷啊。',
        py: 'Wǒ wàng le kàn tiānqì yùbào, jīntiān zhēnde hǎo lěng a.',
        th: 'ฉันลืมดูพยากรณ์อากาศน่ะ วันนี้หนาวจริงๆ เลย',
        words: [
          { hz: '忘了', py: 'wàng le', th: 'ลืมไปแล้ว' },
          { hz: '天气预报', py: 'tiānqì yùbào', th: 'พยากรณ์อากาศ' },
          { hz: '好冷', py: 'hǎo lěng', th: 'หนาวจังเลย' }
        ]
      },
      {
        speaker: 'พระเอก (顾言)',
        voice: 'male',
        hz: '没关系，走吧，我送你回家。',
        py: 'Méi guānxi, zǒu ba, wǒ sòng nǐ huíjiā.',
        th: 'ไม่เป็นไร ไปกันเถอะ เดี๋ยวฉันไปส่งเธอกลับบ้านเอง',
        words: [
          { hz: '没关系', py: 'méi guānxi', th: 'ไม่เป็นไร' },
          { hz: '送你', py: 'sòng nǐ', th: 'ไปส่งเธอ' },
          { hz: '回家', py: 'huíjiā', th: 'กลับบ้าน' }
        ]
      }
    ]
  },
  {
    id: 'xianxia-oath',
    category: '⚔️ เทพเซียนย้อนยุค',
    title: 'คำมั่นสัญญาบนยอดเขาเมฆา',
    vibe: 'อินเนอร์เข้มข้น จังหวะชัดถ้อยชัดคำแบบหนังจีนกำลังภายใน',
    lines: [
      {
        speaker: 'ศิษย์พี่ (白辰)',
        voice: 'male',
        hz: '这条路很危险，你真的不怕吗？',
        py: 'Zhè tiáo lù hěn wēixiǎn, nǐ zhēnde bú pà ma?',
        th: 'เส้นทางนี้อันตรายมาก เจ้าไม่กลัวจริงๆ หรือ?',
        words: [
          { hz: '这条路', py: 'zhè tiáo lù', th: 'เส้นทางสายนี้' },
          { hz: '危险', py: 'wēixiǎn', th: 'อันตราย' },
          { hz: '不怕', py: 'bú pà', th: 'ไม่กลัว' }
        ]
      },
      {
        speaker: 'จอมยุทธ์หญิง · บทพากย์แนะนำ',
        voice: 'female',
        dubRecommended: true,
        hz: '只要有你在，我什么都不怕！',
        py: 'Zhǐyào yǒu nǐ zài, wǒ shénme dōu bú pà!',
        th: 'ขอเพียงมีท่านอยู่ ข้าไม่กลัวอะไรทั้งนั้น!',
        words: [
          { hz: '只要', py: 'zhǐyào', th: 'ขอเพียงแค่' },
          { hz: '有你在', py: 'yǒu nǐ zài', th: 'มีเธอ/ท่านอยู่' },
          { hz: '什么都不怕', py: 'shénme dōu bú pà', th: 'ไม่กลัวอะไรเลย' }
        ]
      }
    ]
  },
  {
    id: 'ceo-office',
    category: '💼 ดราม่าออฟฟิศปักกิ่ง',
    title: 'ประชุมด่วนกับท่านประธาน',
    vibe: 'กระฉับกระเฉง มั่นใจ ใช้ศัพท์ที่ทำงานจริง',
    lines: [
      {
        speaker: 'ท่านประธาน (陆总)',
        voice: 'male',
        hz: '这份报告写得不错，是谁做的？',
        py: 'Zhè fèn bàogào xiě de búcuò, shì shéi zuò de?',
        th: 'รายงานฉบับนี้เขียนได้ดีไม่เลวเลย ใครเป็นคนทำ?',
        words: [
          { hz: '这份报告', py: 'zhè fèn bàogào', th: 'รายงานฉบับนี้' },
          { hz: '不错', py: 'búcuò', th: 'ดีไม่เลวเลย' },
          { hz: '谁做的', py: 'shéi zuò de', th: 'ใครเป็นคนทำ' }
        ]
      },
      {
        speaker: 'เลขาใหม่ · บทพากย์แนะนำ',
        voice: 'female',
        dubRecommended: true,
        hz: '陆总，这是我们团队一起完成的！',
        py: 'Lù zǒng, zhè shì wǒmen tuánduì yìqǐ wánchéng de!',
        th: 'คุณลู่คะ นี่เป็นงานที่ทีมของพวกเราทำสำเร็จร่วมกันค่ะ!',
        words: [
          { hz: '团队', py: 'tuánduì', th: 'ทีมงาน' },
          { hz: '一起', py: 'yìqǐ', th: 'ด้วยกัน' },
          { hz: '完成', py: 'wánchéng', th: 'ทำสำเร็จเสร็จสิ้น' }
        ]
      }
    ]
  },
  {
    id: 'guofeng-song',
    category: '🎵 คาราโอเกะเพลงจีน Guofeng',
    title: 'ท่อนฮุกเพลงจีนละมุน (สายลมและแสงจันทร์)',
    vibe: 'ฝึกจังหวะคล้องจอง จำคำศัพท์ธรรมชาติและอารมณ์กวีจีน',
    lines: [
      {
        speaker: 'ท่อนที่ 1 · ฟังและร้อง/พูดตามจังหวะ',
        voice: 'female',
        dubRecommended: true,
        hz: '春风吹过江南，月光落在你身边。',
        py: 'Chūnfēng chuī guò Jiāngnán, yuèguāng luò zài nǐ shēnbiān.',
        th: 'สายลมฤดูใบไม้ผลิพัดผ่านเจียงหนาน แสงจันทร์ตกลงเคียงข้างเธอ',
        words: [
          { hz: '春风', py: 'chūnfēng', th: 'ลมฤดูใบไม้ผลิ' },
          { hz: '月光', py: 'yuèguāng', th: 'แสงจันทร์' },
          { hz: '身边', py: 'shēnbiān', th: 'ข้างกาย' }
        ]
      },
      {
        speaker: 'ท่อนที่ 2 · ท่อนจบสุดซึ้ง',
        voice: 'female',
        dubRecommended: true,
        hz: '不管世界多大，我都会记得这一天。',
        py: 'Bùguǎn shìjiè duō dà, wǒ dōu huì jìde zhè yì tiān.',
        th: 'ไม่ว่าโลกจะกว้างใหญ่เพียงใด ฉันก็จะจดจำวันนี้ไว้เสมอ',
        words: [
          { hz: '不管', py: 'bùguǎn', th: 'ไม่ว่า...' },
          { hz: '世界', py: 'shìjiè', th: 'โลก' },
          { hz: '记得', py: 'jìde', th: 'จดจำได้' }
        ]
      }
    ]
  }
];

const DUB_CSS = `
  .cd-scene-tabs {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
  }
  .cd-stage-box {
    border-radius: 20px;
    padding: 18px;
    background: linear-gradient(150deg, #0f172a, #1e1b4b 60%, #111827);
    color: #f8fafc;
    border: 1px solid rgba(167, 139, 250, 0.28);
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .cd-line-card {
    padding: 14px 16px;
    border-radius: 16px;
    background: rgba(30, 41, 59, 0.72);
    border: 1.5px solid rgba(148, 163, 184, 0.2);
    transition: all 0.2s ease;
  }
  .cd-line-card.is-playing {
    border-color: #34d399;
    background: rgba(6, 78, 59, 0.42);
    box-shadow: 0 0 24px rgba(16, 185, 129, 0.22);
  }
  .cd-char-span {
    display: inline-block;
    transition: color 0.14s ease, transform 0.14s ease;
  }
  .cd-char-span.lit {
    color: #fde047;
    transform: translateY(-2px) scale(1.06);
    text-shadow: 0 0 10px rgba(253, 224, 71, 0.45);
  }
  .cd-word-chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.09);
    border: 1px solid rgba(255, 255, 255, 0.16);
    color: #e2e8f0;
    font-size: 12px;
    cursor: pointer;
  }
  .cd-word-chip:hover {
    background: rgba(16, 185, 129, 0.25);
    border-color: #6ee7b7;
  }
`;

function ensureDubCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-cd-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-cd-css';
  s.textContent = DUB_CSS;
  document.head.appendChild(s);
}

export function createCdramaDubbingController(core) {
  ensureDubCss();
  const esc = core?.escapeHtml || ((x) => String(x ?? ''));

  let sceneIdx = 0;
  let playingLineIdx = -1;
  let litCharIdx = -1;
  let loopLineIdx = -1;
  let recordingLineIdx = -1;
  let interimTxt = '';
  let selectedWord = null;

  // Map key `${sceneId}_${lineIdx}` -> { audioUrl, score, heard }
  const userDubs = new Map();

  let activeAudio = null;
  let karaokeTimer = null;
  let recCtrl = null;
  let hostEl = null;

  function stopPlayback() {
    playingLineIdx = -1;
    litCharIdx = -1;
    if (karaokeTimer) {
      clearInterval(karaokeTimer);
      karaokeTimer = null;
    }
    if (activeAudio) {
      try {
        activeAudio.onended = null;
        activeAudio.onerror = null;
        activeAudio.pause();
      } catch (_) {}
      activeAudio = null;
    }
    core?.stopSpeech?.();
  }

  function stopAll() {
    loopLineIdx = -1;
    stopPlayback();
    if (recCtrl) {
      try { recCtrl.cancel ? recCtrl.cancel() : recCtrl.stop(); } catch (_) {}
      recCtrl = null;
    }
    recordingLineIdx = -1;
  }

  function playLineOriginal(lineIdx, { onDone } = {}) {
    stopPlayback();
    const scene = CDRAMA_SCENES[sceneIdx];
    const line = scene.lines[lineIdx];
    if (!line) return;

    playingLineIdx = lineIdx;
    litCharIdx = 0;
    render(hostEl);

    const chars = [...line.hz];
    const stepMs = Math.max(150, Math.round(2800 / Math.max(1, chars.length)));
    karaokeTimer = setInterval(() => {
      litCharIdx++;
      const spans = hostEl?.querySelectorAll?.(`[data-cd-line="${lineIdx}"] .cd-char-span`);
      if (spans) {
        spans.forEach((sp, i) => sp.classList.toggle('lit', i <= litCharIdx));
      }
    }, stepMs);

    const finish = () => {
      if (karaokeTimer) { clearInterval(karaokeTimer); karaokeTimer = null; }
      playingLineIdx = -1;
      litCharIdx = -1;
      if (loopLineIdx === lineIdx) {
        setTimeout(() => {
          if (loopLineIdx === lineIdx) playLineOriginal(lineIdx);
        }, 550);
        return;
      }
      render(hostEl);
      onDone?.();
    };

    const url = `/api/tts?lang=zh-CN&voice=${encodeURIComponent(line.voice || 'female')}&rate=0.92&text=${encodeURIComponent(line.hz)}`;
    const a = new Audio(url);
    activeAudio = a;
    a.onended = finish;
    a.onerror = () => {
      activeAudio = null;
      if (core?.speak) core.speak(line.hz, finish);
      else finish();
    };
    a.play().catch(() => a.onerror?.());
  }

  function playFullDubbedScene() {
    loopLineIdx = -1;
    stopPlayback();
    const scene = CDRAMA_SCENES[sceneIdx];
    let i = 0;

    const nextStep = () => {
      if (i >= scene.lines.length) {
        playingLineIdx = -1;
        render(hostEl);
        core?.showToast?.('🎬 เล่นจบฉากพากย์แล้ว!');
        return;
      }
      const idx = i++;
      const dub = userDubs.get(`${scene.id}_${idx}`);
      if (dub?.audioUrl) {
        playingLineIdx = idx;
        render(hostEl);
        const a = new Audio(dub.audioUrl);
        activeAudio = a;
        a.onended = () => setTimeout(nextStep, 300);
        a.onerror = () => setTimeout(nextStep, 300);
        a.play().catch(() => nextStep());
      } else {
        playLineOriginal(idx, { onDone: () => setTimeout(nextStep, 300) });
      }
    };

    nextStep();
  }

  function startDubRecording(lineIdx) {
    if (recordingLineIdx === lineIdx) {
      recCtrl?.stop();
      return;
    }
    loopLineIdx = -1;
    stopPlayback();
    const scene = CDRAMA_SCENES[sceneIdx];
    const line = scene.lines[lineIdx];
    interimTxt = '';

    recCtrl = startSmartVoiceCapture({
      lang: 'zh-CN',
      onStart: () => {
        recordingLineIdx = lineIdx;
        render(hostEl);
      },
      onInterim: (t) => {
        interimTxt = t;
        const el = hostEl?.querySelector?.('#cd-live-interim');
        if (el) el.textContent = t;
      },
      onComplete: async ({ transcript, audioUrl }) => {
        recordingLineIdx = -1;
        recCtrl = null;
        const map = await getCharPinyinMap(core);
        const pr = scorePronunciation(line.hz, line.py, transcript || '', map);
        const key = `${scene.id}_${lineIdx}`;
        const prev = userDubs.get(key);
        if (prev?.audioUrl) {
          try { URL.revokeObjectURL(prev.audioUrl); } catch (_) {}
        }
        userDubs.set(key, {
          audioUrl,
          score: pr.score,
          heard: transcript || ''
        });
        if (pr.score >= 78) {
          core?.playChime?.('ok');
          core?.addXp?.(15, 'cdrama-dubbing');
          core?.logActivity?.(1);
          recordAiMasteredUtterance(core, { hz: line.hz, score: pr.score });
        } else {
          recordAiWeakItem(core, {
            hz: line.hz,
            py: line.py,
            th: line.th,
            score: pr.score,
            source: `พากย์ซีรีส์ · ${scene.title}`
          });
        }
        render(hostEl);
      },
      onError: (msg) => {
        recordingLineIdx = -1;
        recCtrl = null;
        core?.showToast?.(msg);
        render(hostEl);
      }
    });
  }

  function render(host) {
    if (!host) return;
    hostEl = host;
    const scene = CDRAMA_SCENES[sceneIdx];
    const hasAnyDub = scene.lines.some((_, idx) => userDubs.has(`${scene.id}_${idx}`));

    host.innerHTML = `
      <div class="ss-card">
        <div class="ss-card-top">
          <div>
            <span class="ss-pill">🎬 C-Drama Dubbing & C-Pop Karaoke Studio</span>
            <h3 class="ss-title" style="margin-top:6px">พากย์เสียงซีรีส์จีน & คาราโอเกะ 3 บรรทัด</h3>
            <p class="ss-muted">ซับวิ่งไฮไลต์ตามจังหวะเสียงจริง · แตะคำศัพท์เก็บเข้าคลังได้ทันที · อัดเสียงพากย์ทับตัวละครแล้วกดเล่นฉากรวมเสียงคุณ!</p>
          </div>
          <button type="button" class="btn-primary" id="cd-play-scene">
            🎬 ${hasAnyDub ? 'เล่นฉากรวมเสียงพากย์คุณ!' : 'เล่นทั้งฉากต่อเนื่อง'}
          </button>
        </div>

        <div class="cd-scene-tabs">
          ${CDRAMA_SCENES.map((sc, i) => `
            <button type="button" class="ss-chip ${sceneIdx === i ? 'active' : ''}" data-cd-scene="${i}">
              ${esc(sc.category)} · ${esc(sc.title)}
            </button>
          `).join('')}
        </div>

        <div class="cd-stage-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <div>
              <div style="font-size:12px;color:#c4b5fd;font-weight:700">${esc(scene.category)}</div>
              <div style="font-size:18px;font-weight:800">${esc(scene.title)}</div>
              <div style="font-size:12.5px;color:#94a3b8">🎭 อารมณ์ฉาก: ${esc(scene.vibe)}</div>
            </div>
          </div>

          ${selectedWord ? `
            <div style="padding:10px 14px;border-radius:12px;background:rgba(16,185,129,0.16);border:1px solid rgba(110,231,183,0.4);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
              <div>
                <strong class="hanzi-font" style="font-size:19px;color:#6ee7b7">${esc(selectedWord.hz)}</strong>
                <span style="margin-left:8px;color:#bae6fd">${esc(selectedWord.py)}</span>
                <span style="margin-left:8px;color:#f8fafc">— ${esc(selectedWord.th)}</span>
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="lv-sub-pill" id="cd-w-speak">🔊 ฟังคำนี้</button>
                <button type="button" class="lv-sub-pill on" id="cd-w-save">➕ เก็บเข้าคลังทบทวน</button>
              </div>
            </div>
          ` : ''}

          ${scene.lines.map((ln, idx) => {
            const dub = userDubs.get(`${scene.id}_${idx}`);
            const isPlaying = playingLineIdx === idx;
            const isLoop = loopLineIdx === idx;
            const isRec = recordingLineIdx === idx;
            return `
              <div class="cd-line-card ${isPlaying ? 'is-playing' : ''}" data-cd-line="${idx}">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
                  <span style="font-size:12px;font-weight:700;color:${ln.dubRecommended ? '#fde047' : '#93c5fd'}">
                    ${ln.voice === 'male' ? '🎙️ เสียงชาย' : '🎙️ เสียงหญิง'} · ${esc(ln.speaker)}
                  </span>
                  ${dub ? `<span style="font-size:12px;color:#6ee7b7;font-weight:800">✅ พากย์แล้ว (${dub.score}%)</span>` : ''}
                </div>

                <div class="hanzi-font" style="font-size:24px;font-weight:800;line-height:1.45">
                  ${[...ln.hz].map((ch, ci) => `<span class="cd-char-span ${isPlaying && ci <= litCharIdx ? 'lit' : ''}">${esc(ch)}</span>`).join('')}
                </div>
                <div style="font-size:14px;color:#93c5fd;margin-top:4px">${esc(ln.py)}</div>
                <div style="font-size:13.5px;color:#cbd5e1;margin-top:2px">${esc(ln.th)}</div>

                <!-- Tap-to-lookup vocabulary chips -->
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
                  ${(ln.words || []).map((w, wi) => `
                    <button type="button" class="cd-word-chip" data-cd-word="${idx}:${wi}">
                      <span class="hanzi-font">${esc(w.hz)}</span>
                      <span style="opacity:0.7">🔍</span>
                    </button>
                  `).join('')}
                </div>

                <!-- Line Action Controls -->
                <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">
                  <button type="button" class="lv-sub-pill" data-cd-play="${idx}">🔊 ฟังต้นฉบับ</button>
                  <button type="button" class="lv-sub-pill" data-cd-slow="${idx}">🐢 ช้า 0.68x</button>
                  <button type="button" class="lv-sub-pill ${isLoop ? 'on' : ''}" data-cd-loop="${idx}">🔁 ${isLoop ? 'กำลังวนซ้ำ' : 'วนประโยคนี้'}</button>
                  <button type="button" class="lv-sub-pill on" data-cd-dub="${idx}" style="${isRec ? 'background:#dc2626;border-color:#f87171' : ''}">
                    ${isRec ? '⏹️ หยุดอัดเสียงพากย์' : '🎙️ พากย์ทับบทนี้'}
                  </button>
                  ${dub?.audioUrl ? `<button type="button" class="lv-sub-pill" data-cd-mydub="${idx}">▶️ ฟังเสียงพากย์คุณ</button>` : ''}
                </div>

                ${isRec ? `<div style="margin-top:8px;font-size:12.5px;color:#6ee7b7">🎙️ กำลังพากย์: <span id="cd-live-interim">${esc(interimTxt || '...')}</span></div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    host.querySelectorAll('[data-cd-scene]').forEach((b) => {
      b.addEventListener('click', () => {
        stopAll();
        sceneIdx = Number(b.dataset.cdScene) || 0;
        selectedWord = null;
        render(host);
      });
    });

    host.querySelector('#cd-play-scene')?.addEventListener('click', playFullDubbedScene);

    host.querySelectorAll('[data-cd-play]').forEach((b) => {
      b.addEventListener('click', () => {
        loopLineIdx = -1;
        playLineOriginal(Number(b.dataset.cdPlay));
      });
    });

    host.querySelectorAll('[data-cd-slow]').forEach((b) => {
      b.addEventListener('click', () => {
        loopLineIdx = -1;
        stopPlayback();
        const ln = scene.lines[Number(b.dataset.cdSlow)];
        if (ln) speakSlow(core, ln.hz, 0.68);
      });
    });

    host.querySelectorAll('[data-cd-loop]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.cdLoop);
        if (loopLineIdx === idx) {
          loopLineIdx = -1;
          stopPlayback();
          render(host);
        } else {
          loopLineIdx = idx;
          playLineOriginal(idx);
        }
      });
    });

    host.querySelectorAll('[data-cd-dub]').forEach((b) => {
      b.addEventListener('click', () => startDubRecording(Number(b.dataset.cdDub)));
    });

    host.querySelectorAll('[data-cd-mydub]').forEach((b) => {
      b.addEventListener('click', () => {
        stopPlayback();
        const dub = userDubs.get(`${scene.id}_${Number(b.dataset.cdMydub)}`);
        if (dub?.audioUrl) new Audio(dub.audioUrl).play().catch(() => {});
      });
    });

    host.querySelectorAll('[data-cd-word]').forEach((b) => {
      b.addEventListener('click', () => {
        const [li, wi] = b.dataset.cdWord.split(':').map(Number);
        const w = scene.lines[li]?.words?.[wi];
        if (w) {
          selectedWord = w;
          core?.speak?.(w.hz);
          render(host);
        }
      });
    });

    host.querySelector('#cd-w-speak')?.addEventListener('click', () => {
      if (selectedWord) core?.speak?.(selectedWord.hz);
    });

    host.querySelector('#cd-w-save')?.addEventListener('click', (e) => {
      if (!selectedWord) return;
      addToReviewQueue(core, {
        hz: selectedWord.hz,
        py: selectedWord.py,
        th: selectedWord.th,
        source: `ซีรีส์จีน · ${scene.title}`
      });
      e.currentTarget.textContent = '✓ เก็บแล้ว';
      core?.showToast?.(`เก็บคำว่า "${selectedWord.hz}" เข้าคลังทบทวนแล้ว!`);
    });
  }

  return {
    render,
    stop: stopAll
  };
}
