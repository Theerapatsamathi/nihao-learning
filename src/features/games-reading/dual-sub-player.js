/**
 * Dual-Subtitle Media & Vlog Player (`src/features/games-reading/dual-sub-player.js`)
 * Language-Reactor-style interactive subtitle player for Mandarin (`zh`), English (`en`), and Japanese (`ja`):
 * - Synchronized dual-subtitle stage with A-B Loop, speed control (0.75x / 1.0x / 1.25x), and blurrable reading/translation
 * - Interactive Cloze / Listening Fill-in-the-Blank mode on every cue
 * - One-tap word lookup + save to SRS + custom SRT/Transcript importer
 */

import { esc, toggleStarWord } from './utils.js';
import { openWordPopover } from './word-popover.js';
import { buildChineseLookupMap, segmentChineseText } from './smart-importer.js';

export const DUAL_SUB_EPISODES = {
  zh: [
    {
      id: 'zh-vlog-shanghai',
      emoji: '🌃',
      badge: 'Vlog · HSK 2–3',
      title: '1 วันในเซี่ยงไฮ้: กาแฟเช้า & เดินเล่นไว่ทาน',
      sceneBg: 'linear-gradient(135deg,#0f172a,#1e3a8a,#312e81)',
      cues: [
        { speaker: '小美', script: '大家早上好！欢迎来看我的上海周末Vlog。', reading: 'Dàjiā zǎoshang hǎo! Huānyíng lái kàn wǒ de Shànghǎi zhōumò Vlog.', th: 'อรุณสวัสดิ์ทุกคน! ยินดีต้อนรับสู่ Vlog สุดสัปดาห์ในเซี่ยงไฮ้ของฉัน', cloze: '欢迎', options: ['欢迎', '再见', '便宜', '马上'] },
        { speaker: '小美', script: '我们先去街角那家咖啡馆买一杯冰美式。', reading: 'Wǒmen xiān qù jiējiǎo nà jiā kāfēiguǎn mǎi yì bēi bīng měishì.', th: 'พวกเราแวะไปร้านกาแฟหัวมุมถนนซื้ออเมริกาโน่เย็นกันก่อนแก้วหนึ่ง', cloze: '咖啡馆', options: ['咖啡馆', '图书馆', '火车站', '洗手间'] },
        { speaker: '店员', script: '您好！请问需要打包还是在这儿喝？', reading: 'Nínhǎo! Qǐngwèn xūyào dǎbāo háishì zài zhèr hē?', th: 'สวัสดีครับ! รับกลับบ้านหรือดื่มที่นี่ดีครับ?', cloze: '打包', options: ['打包', '打折', '打球', '打算'] },
        { speaker: '小美', script: '打包带走，不加糖，谢谢！', reading: 'Dǎbāo dài zǒu, bù jiā táng, xièxie!', th: 'ห่อกลับบ้าน ไม่ใส่น้ำตาล ขอบคุณค่ะ!', cloze: '带走', options: ['带走', '迟到', '起床', '休息'] },
        { speaker: '小美', script: '傍晚的外滩夜景真的太浪漫了，推荐大家一定要来看看！', reading: 'Bàngwǎn de Wàitān yèjǐng zhēn de tài làngmàn le, tuījiàn dàjiā yídìng yào lái kànkan!', th: 'วิวกลางคืนแถวหาดไว่ทานตอนพลบค่ำโรแมนติกมาก แนะนำทุกคนต้องแวะมาดูให้ได้เลย!', cloze: '推荐', options: ['推荐', '推迟', '忘记', '担心'] }
      ]
    },
    {
      id: 'zh-drama-interview',
      emoji: '🎬',
      badge: 'C-Drama · HSK 3–4',
      title: 'ฉากซีรีส์: วันสัมภาษณ์งานบริษัทเทคในปักกิ่ง',
      sceneBg: 'linear-gradient(135deg,#1f2937,#065f46,#0f766e)',
      cues: [
        { speaker: '面试官', script: '请坐，先用两分钟简单介绍一下你自己吧。', reading: 'Qǐng zuò, xiān yòng liǎng fēnzhōng jiǎndān jièshào yíxià nǐ zìjǐ ba.', th: 'เชิญนั่งครับ ลองใช้เวลา 2 นาทีแนะนำตัวเองสั้นๆ ก่อนเลย', cloze: '介绍', options: ['介绍', '借书', '结束', '解决'] },
        { speaker: '林浩', script: '虽然我刚毕业，但是我在互联网公司实习过半年。', reading: 'Suīrán wǒ gāng bìyè, dànshì wǒ zài hùliánwǎng gōngsī shíxí guo bàn nián.', th: 'แม้ผมเพิ่งเรียนจบ แต่ผมเคยฝึกงานในบริษัทอินเทอร์เน็ตมาครึ่งปีครับ', cloze: '实习', options: ['实习', '实在', '实现', '习惯'] },
        { speaker: '面试官', script: '遇到压力很大的项目时，你通常怎么解决？', reading: 'Yùdào yālì hěn dà de xiàngmù shí, nǐ tōngcháng zěnme jiějué?', th: 'เวลาเจอโปรเจกต์ที่กดดันสูงมาก ปกติคุณรับมือแก้ไขอย่างไร?', cloze: '压力', options: ['压力', '能力', '努力', '力气'] },
        { speaker: '林浩', script: '我会先把任务分成小步骤，再跟团队及时沟通。', reading: 'Wǒ huì xiān bǎ rènwu fēnchéng xiǎo bùzhòu, zài gēn tuánduì jíshí gōutōng.', th: 'ผมจะแบ่งงานออกเป็นขั้นตอนย่อยๆ ก่อน แล้วค่อยสื่อสารกับทีมให้ทันท่วงทีครับ', cloze: '沟通', options: ['沟通', '购物', '通过', '通知'] }
      ]
    }
  ],
  en: [
    {
      id: 'en-vlog-standup',
      emoji: '💼',
      badge: 'Tech Vlog · CEFR B1',
      title: 'Product Team Sync & Remote Work Routine',
      sceneBg: 'linear-gradient(135deg,#1e293b,#1d4ed8,#0284c7)',
      cues: [
        { speaker: 'Maya', script: 'Good morning team! Let us quickly go over our top priorities for this week.', reading: 'ɡʊd ˈmɔːnɪŋ tiːm · go over priorities', th: 'อรุณสวัสดิ์ทุกคน! มาไล่ดูลำดับความสำคัญหลักของสัปดาห์นี้กันสั้นๆ', cloze: 'priorities', options: ['priorities', 'vacations', 'groceries', 'tickets'] },
        { speaker: 'Liam', script: 'The mobile redesign is on track, and we will roll out the beta on Thursday.', reading: 'ɒn træk · roll out the beta', th: 'การออกแบบแอปมือถือเป็นไปตามแผน และเราจะปล่อยเวอร์ชันทดสอบวันพฤหัสบดีนี้', cloze: 'roll out', options: ['roll out', 'give up', 'turn down', 'run away'] },
        { speaker: 'Maya', script: 'Awesome! Could you follow up with the QA team before noon?', reading: 'follow up with QA', th: 'เยี่ยมเลย! ช่วยติดตามผลกับทีม QA ก่อนเที่ยงให้หน่อยได้ไหม?', cloze: 'follow up', options: ['follow up', 'break down', 'put off', 'look out'] },
        { speaker: 'Liam', script: 'Sure thing. If any blocker comes up, I will ping you right away.', reading: 'blocker comes up · ping right away', th: 'ได้เลย ถ้ามีปัญหาติดขัดอะไรโผล่มา ผมจะทักแจ้งคุณทันที', cloze: 'comes up', options: ['comes up', 'goes down', 'sleeps in', 'walks out'] }
      ]
    }
  ],
  ja: [
    {
      id: 'ja-vlog-tokyo',
      emoji: '🗼',
      badge: 'Tokyo Vlog · JLPT N5–N4',
      title: 'เดินเที่ยวอาซากุสะ & แวะคาเฟ่มัทฉะโตเกียว',
      sceneBg: 'linear-gradient(135deg,#3b0764,#be185d,#e11d48)',
      cues: [
        { speaker: 'さくら', script: 'みなさん、こんにちは！きょうはあさくさへきました。', reading: 'Minasan, konnichiwa! Kyou wa Asakusa e kimashita.', th: 'สวัสดีค่ะทุกคน! วันนี้เดินทางมาที่ย่านอาซากุสะค่ะ', cloze: 'こんにちは', options: ['こんにちは', 'さようなら', 'すみません', 'おやすみ'] },
        { speaker: 'さくら', script: 'てんきがいいですから、とてもにぎやかですね。', reading: 'Tenki ga ii desu kara, totemo nigiyaka desu ne.', th: 'เพราะอากาศดี บรรยากาศเลยคึกคักมากเลยนะคะ', cloze: 'てんき', options: ['てんき', 'でんしゃ', 'きっぷ', 'かぞく'] },
        { speaker: '店員', script: 'いらっしゃいませ！ご注文はお決まりですか。', reading: 'Irasshaimase! Gochuumon wa okimari desu ka?', th: 'ยินดีต้อนรับครับ! เลือกเมนูที่จะสั่งได้หรือยังครับ?', cloze: 'いらっしゃいませ', options: ['いらっしゃいませ', 'いただきます', 'ごちそうさま', 'ただいま'] },
        { speaker: 'さくら', script: 'すみません、まっちゃラテをひとつください。', reading: 'Sumimasen, matcha rate o hitotsu kudasai.', th: 'ขอโทษนะคะ ขอมัทฉะลาเต้ 1 แก้วค่ะ', cloze: 'ください', options: ['ください', 'いきます', 'たべます', 'みます'] }
      ]
    }
  ]
};

/**
 * Parses custom SRT or plain multi-line script into dual-sub cues.
 */
export function parseCustomTranscriptToCues(rawText = '') {
  const cleaned = String(rawText || '')
    .replace(/\r/g, '')
    .replace(/^\d+\s*\n\d{2}:\d{2}:\d{2}[,.:]\d{3}\s*-->\s*\d{2}:\d{2}:\d{2}[,.:]\d{3}\s*\n/gm, '')
    .trim();
  if (!cleaned) return [];
  const lines = cleaned.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 24);
  return lines.map((line, idx) => {
    // Support optional "script | translation" format
    const parts = line.split(/\s*\|\s*/);
    const script = parts[0] || line;
    const th = parts[1] || '';
    const words = script.split(/\s+/).filter(Boolean);
    const cloze = words.length > 2 ? words[Math.floor(words.length / 2)].replace(/[.,!?]/g, '') : script.slice(0, Math.min(2, script.length));
    return {
      speaker: `#${idx + 1}`,
      script,
      reading: '',
      th,
      cloze,
      options: [cloze, '...', '—', '？']
    };
  });
}

/**
 * Pure helper to compute next cue index respecting A-B loop boundaries.
 */
export function computeNextCueIndex(currentIdx, totalCues, loopA = null, loopB = null) {
  if (totalCues <= 0) return 0;
  if (loopA !== null && loopB !== null) {
    const start = Math.max(0, Math.min(loopA, loopB));
    const end = Math.min(totalCues - 1, Math.max(loopA, loopB));
    if (currentIdx >= end || currentIdx < start) return start;
    return currentIdx + 1;
  }
  return currentIdx + 1 < totalCues ? currentIdx + 1 : -1;
}

export function renderDualSubPlayerSection(core, host) {
  const course = core?.activeCourse || 'zh';
  const episodes = DUAL_SUB_EPISODES[course] || DUAL_SUB_EPISODES.zh;

  const state = {
    epId: episodes[0].id,
    customCues: null,
    cueIdx: 0,
    playing: false,
    speed: 1.0,
    showReading: true,
    showTh: true,
    clozeMode: false,
    clozeSolved: {},
    loopA: null,
    loopB: null,
    showCustomModal: false
  };

  let stopped = false;
  let stepTimer = null;

  const stopPlayback = () => {
    state.playing = false;
    if (stepTimer) { clearTimeout(stepTimer); stepTimer = null; }
    core?.stopSpeech?.();
  };

  const getActiveEpisode = () => {
    if (state.customCues && state.customCues.length) {
      return {
        id: 'custom',
        emoji: '📝',
        badge: 'Custom SRT',
        title: 'สคริปต์วิดีโอ/พอดแคสต์ที่คุณนำเข้าเอง',
        sceneBg: 'linear-gradient(135deg,#111827,#374151)',
        cues: state.customCues
      };
    }
    return episodes.find((e) => e.id === state.epId) || episodes[0];
  };

  const playCurrentAndAdvance = () => {
    if (stopped || !state.playing) return;
    const ep = getActiveEpisode();
    const cue = ep.cues[state.cueIdx];
    if (!cue) {
      stopPlayback();
      draw();
      return;
    }
    draw();
    const prevRate = core.state?.rate ?? 0.85;
    if (core.state) core.state.rate = state.speed;
    core.speak(cue.script, () => {
      if (core.state) core.state.rate = prevRate;
      if (stopped || !state.playing) return;
      const nextIdx = computeNextCueIndex(state.cueIdx, ep.cues.length, state.loopA, state.loopB);
      if (nextIdx === -1) {
        state.playing = false;
        core.addXp?.(18, 'dual-sub-complete');
        draw();
      } else {
        state.cueIdx = nextIdx;
        stepTimer = setTimeout(playCurrentAndAdvance, 280);
      }
    });
  };

  function renderCueLineHtml(cue, isCurrent) {
    if (state.clozeMode && isCurrent && cue.cloze && !state.clozeSolved[state.cueIdx]) {
      const masked = cue.script.replace(cue.cloze, ' [ ______ ] ');
      return `<div style="font-size:22px;font-weight:700;color:#fff">${esc(core, masked)}</div>`;
    }
    if (course === 'zh') {
      const lookup = buildChineseLookupMap(core);
      const segLines = segmentChineseText(cue.script, lookup);
      const toks = segLines[0]?.tokens || [{ zh: cue.script, punct: true }];
      return `
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:4px">
          ${toks.map((t, ti) => t.punct
            ? `<span style="color:#e2e8f0;font-size:22px">${esc(core, t.zh)}</span>`
            : `<button type="button" class="ds-word-chip" data-ds-tok="${ti}" style="background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:8px;padding:3px 7px;color:#fff;cursor:pointer">
                ${state.showReading && t.py ? `<div style="font-size:11px;color:#93c5fd">${esc(core, t.py)}</div>` : ''}
                <div class="hanzi-font" style="font-size:21px;font-weight:700">${esc(core, t.zh)}</div>
              </button>`
          ).join('')}
        </div>
      `;
    }
    return `<div style="font-size:22px;font-weight:700;color:#fff">${esc(core, cue.script)}</div>`;
  }

  function draw() {
    if (stopped) return;
    const ep = getActiveEpisode();
    const cues = ep.cues || [];
    const cue = cues[state.cueIdx] || cues[0];
    const lookup = course === 'zh' ? buildChineseLookupMap(core) : null;
    const zhTokens = course === 'zh' && cue ? (segmentChineseText(cue.script, lookup)[0]?.tokens || []) : [];

    host.innerHTML = `
      <div class="gr-card">
        <div class="gr-between">
          <div>
            <h3 class="gr-title">🎬 Dual-Subtitle Player · เรียนจากคลิป & ซับ 2 ภาษา (A–B Loop + Cloze)</h3>
            <p class="gr-sub">ซับวิ่งตามเสียงพูด กดวนซ้ำ A–B ประโยคที่ฟังไม่ทัน เปิดโหมดซ่อนคำ Cloze หรือแตะคำศัพท์เพื่อแปลและเก็บเข้า SRS</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            ${episodes.map((e) => `<button type="button" class="btn-secondary ${!state.customCues && state.epId === e.id ? 'active' : ''}" data-ds-ep="${e.id}">${e.emoji} ${esc(core, e.badge)}</button>`).join('')}
            <button type="button" class="btn-secondary" id="ds-toggle-import">📋 วางซับ SRT เอง</button>
          </div>
        </div>

        ${state.showCustomModal ? `
          <div style="margin-top:10px;padding:12px;border-radius:12px;background:var(--sys-surface-2,rgba(0,0,0,.04))">
            <textarea id="ds-srt-input" class="vb-search" rows="3" style="width:100%" placeholder="วางไฟล์ .SRT หรือสคริปต์บรรทัดละประโยค (คั่นคำแปลด้วย | ได้ เช่น 你好吗 | สบายดีไหม)"></textarea>
            <div style="display:flex;gap:8px;margin-top:8px">
              <button type="button" class="btn-primary" id="ds-apply-srt">✨ โหลดเข้าเครื่องเล่นทันที</button>
              ${state.customCues ? `<button type="button" class="btn-secondary" id="ds-reset-srt">กลับไปใช้คลิปตัวอย่าง</button>` : ''}
            </div>
          </div>
        ` : ''}

        <!-- Cinema Video / Subtitle Stage -->
        <div style="margin-top:12px;border-radius:18px;padding:24px 20px;background:${ep.sceneBg};color:#fff;box-shadow:0 12px 28px rgba(15,23,42,.24)">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:rgba(255,255,255,.78);margin-bottom:14px">
            <span>${ep.emoji} <b>${esc(core, ep.title)}</b> · ผู้พูด: ${esc(core, cue?.speaker || '-')}</span>
            <span>ประโยค ${state.cueIdx + 1} / ${cues.length} ${state.loopA !== null && state.loopB !== null ? `· 🔁 Loop [${Math.min(state.loopA, state.loopB) + 1}–${Math.max(state.loopA, state.loopB) + 1}]` : ''}</span>
          </div>

          <div style="min-height:110px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:8px">
            ${cue ? renderCueLineHtml(cue, true) : ''}
            ${cue && state.showReading && cue.reading && course !== 'zh' ? `<div style="font-size:14px;color:#93c5fd">${esc(core, cue.reading)}</div>` : ''}
            ${cue && state.showTh && cue.th ? `<div style="font-size:15px;color:#fde68a;font-weight:500">${esc(core, cue.th)}</div>` : ''}
          </div>

          ${state.clozeMode && cue?.cloze && !state.clozeSolved[state.cueIdx] ? `
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px">
              ${(cue.options || [cue.cloze]).map((opt) => `
                <button type="button" class="btn-secondary" style="background:rgba(255,255,255,.92);color:#0f172a;font-weight:700" data-ds-cloze="${esc(core, opt)}">${esc(core, opt)}</button>
              `).join('')}
            </div>
          ` : ''}

          <!-- Transport & Loop Controls -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.16)">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn-primary" id="ds-play-btn">${state.playing ? '⏸ หยุดชั่วคราว' : '▶ เล่นซับต่อเนื่อง'}</button>
              <button type="button" class="btn-secondary" id="ds-replay-one">🔊 ฟังซ้ำประโยคนี้</button>
              <button type="button" class="btn-secondary" id="ds-set-a">${state.loopA !== null ? `🅰️ A=${state.loopA + 1}` : '🅰️ ตั้งจุด A'}</button>
              <button type="button" class="btn-secondary" id="ds-set-b">${state.loopB !== null ? `🅱️ B=${state.loopB + 1}` : '🅱️ ตั้งจุด B'}</button>
              ${state.loopA !== null || state.loopB !== null ? `<button type="button" class="btn-secondary" id="ds-clear-loop">✕ ล้าง Loop</button>` : ''}
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${[0.75, 1.0, 1.25].map((spd) => `<button type="button" class="filter-pill ${state.speed === spd ? 'active' : ''}" data-ds-spd="${spd}">${spd}x</button>`).join('')}
              <button type="button" class="filter-pill ${state.showReading ? 'active' : ''}" id="ds-tog-py">คำอ่าน</button>
              <button type="button" class="filter-pill ${state.showTh ? 'active' : ''}" id="ds-tog-th">ซับไทย</button>
              <button type="button" class="filter-pill ${state.clozeMode ? 'active' : ''}" id="ds-tog-cloze">🧩 โหมดเติมคำ Cloze</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Interactive Transcript List -->
      <div class="gr-card" style="margin-top:12px">
        <strong>📜 สคริปต์ทั้งหมดในคลิป (คลิกบรรทัดไหนก็ได้เพื่อกระโดดไปฟังทันที)</strong>
        <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">
          ${cues.map((c, idx) => {
            const inLoop = state.loopA !== null && state.loopB !== null &&
              idx >= Math.min(state.loopA, state.loopB) && idx <= Math.max(state.loopA, state.loopB);
            return `
              <div class="gr-story-sent ${idx === state.cueIdx ? 'is-active' : ''}" data-ds-jump="${idx}" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:10px;${inLoop ? 'border-left:4px solid #3b82f6' : ''}">
                <div>
                  <div style="font-weight:700">${esc(core, c.speaker)}: <span class="hanzi-font">${esc(core, c.script)}</span></div>
                  ${state.showReading && c.reading ? `<div style="font-size:12.5px;color:var(--sys-accent-text)">${esc(core, c.reading)}</div>` : ''}
                  ${state.showTh && c.th ? `<div class="m1-muted" style="font-size:12.5px">${esc(core, c.th)}</div>` : ''}
                </div>
                <button type="button" class="btn-secondary m1-mini-btn" data-ds-save="${idx}" title="บันทึกคำสำคัญเข้าทบทวน">⭐</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    host.querySelectorAll('[data-ds-ep]').forEach((b) => b.addEventListener('click', () => {
      stopPlayback();
      state.customCues = null;
      state.epId = b.dataset.dsEp;
      state.cueIdx = 0;
      state.loopA = null;
      state.loopB = null;
      draw();
    }));

    host.querySelector('#ds-toggle-import')?.addEventListener('click', () => {
      state.showCustomModal = !state.showCustomModal;
      draw();
    });
    host.querySelector('#ds-apply-srt')?.addEventListener('click', () => {
      const raw = host.querySelector('#ds-srt-input')?.value || '';
      const parsed = parseCustomTranscriptToCues(raw);
      if (!parsed.length) return core.showToast?.('กรุณาวางข้อความอย่างน้อย 1 บรรทัดครับ');
      stopPlayback();
      state.customCues = parsed;
      state.cueIdx = 0;
      state.showCustomModal = false;
      draw();
    });
    host.querySelector('#ds-reset-srt')?.addEventListener('click', () => {
      stopPlayback();
      state.customCues = null;
      state.cueIdx = 0;
      draw();
    });

    host.querySelector('#ds-play-btn')?.addEventListener('click', () => {
      if (state.playing) {
        stopPlayback();
        draw();
      } else {
        state.playing = true;
        playCurrentAndAdvance();
      }
    });
    host.querySelector('#ds-replay-one')?.addEventListener('click', () => {
      stopPlayback();
      if (cue) core.speak(cue.script);
    });
    host.querySelector('#ds-set-a')?.addEventListener('click', () => {
      state.loopA = state.cueIdx;
      if (state.loopB === null) state.loopB = state.cueIdx;
      draw();
    });
    host.querySelector('#ds-set-b')?.addEventListener('click', () => {
      state.loopB = state.cueIdx;
      if (state.loopA === null) state.loopA = 0;
      draw();
    });
    host.querySelector('#ds-clear-loop')?.addEventListener('click', () => {
      state.loopA = null;
      state.loopB = null;
      draw();
    });

    host.querySelectorAll('[data-ds-spd]').forEach((b) => b.addEventListener('click', () => {
      state.speed = Number(b.dataset.dsSpd) || 1.0;
      draw();
    }));
    host.querySelector('#ds-tog-py')?.addEventListener('click', () => { state.showReading = !state.showReading; draw(); });
    host.querySelector('#ds-tog-th')?.addEventListener('click', () => { state.showTh = !state.showTh; draw(); });
    host.querySelector('#ds-tog-cloze')?.addEventListener('click', () => { state.clozeMode = !state.clozeMode; draw(); });

    host.querySelectorAll('[data-ds-cloze]').forEach((b) => b.addEventListener('click', () => {
      const picked = b.dataset.dsCloze;
      if (picked === cue.cloze) {
        state.clozeSolved[state.cueIdx] = true;
        core.playChime?.('ok');
        core.addXp?.(8, 'dual-sub-cloze');
        core.speak(cue.script);
        draw();
      } else {
        core.playChime?.('err');
        core.showToast?.('ลองฟังซ้ำประโยคนี้อีกครั้งแล้วเลือกคำที่ได้ยินครับ 🎧');
      }
    }));

    host.querySelectorAll('[data-ds-tok]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const tok = zhTokens[Number(btn.dataset.dsTok)];
      if (tok) {
        core.speak(tok.zh);
        openWordPopover(core, btn, tok);
      }
    }));

    host.querySelectorAll('[data-ds-jump]').forEach((row) => row.addEventListener('click', (e) => {
      if (e.target?.closest?.('[data-ds-save]')) return;
      stopPlayback();
      state.cueIdx = Number(row.dataset.dsJump) || 0;
      const target = cues[state.cueIdx];
      draw();
      if (target) core.speak(target.script);
    }));

    host.querySelectorAll('[data-ds-save]').forEach((btn) => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const target = cues[Number(btn.dataset.dsSave)];
      if (!target) return;
      toggleStarWord(core, target.cloze || target.script);
      core.showToast?.(`บันทึก "${target.cloze || target.script}" เข้าคลังทบทวนแล้ว ⭐`);
    }));
  }

  draw();
  return () => {
    stopped = true;
    stopPlayback();
  };
}
