// Unified Today Dashboard (`today` tab) — Focus-First Single Primary Action + Clean Segmented Hub
import { hasActiveWindward } from './windward-session.js';

import {
  DAILY_MASTERY_PASS_PCT,
  WEEKLY_BOSS_DAYS,
  normalizeIntensity,
  getIntensityConfig,
  calcMonth1Stats,
  calc90DayStats,
  getTodayBlueprintDay,
  getDayMasteryRecord,
  getDueMonth1FsrsCards,
  getDecayedDays,
  getPendingWeeklyBoss,
  isWeeklyBossPassed
} from './logic.js';
import { renderGuidedRunner, toggleBeginnerMode } from './guided-session.js';
import {
  renderFsrsQuizGate,
  renderDecayReverifyRunner,
  renderReflexSpeakingRunner,
  renderWeaknessGrinder,
  renderWeeklyBossRunner
} from './mastery-drills.js';
import {
  renderUnscriptedSpeakingRunner,
  renderStreetListeningRunner,
  renderPatternWorkshopRunner,
  renderBlindDictationRunner
} from './realworld-drills.js';
import { realWorldProgress } from './realworld-logic.js';
import { openQuickDict } from './quick-dict.js';
import { isLargeHanziEnabled, setLargeHanziEnabled } from './ux-utils.js';
import { renderToneCoachRunner } from './tone-coach.js';
import { renderLiveVoiceCallRunner } from './live-voice-call.js';
import { renderShadowing3RoundRunner, renderAudioLoopRunner, renderBedtime3MinRunner } from './immersion-tools.js';
import { getActiveWeakMemory, dismissAiWeakItem } from '../../modules/ai-memory.js';
import { buildCourseDay, evaluateCourseMastery, computeCourseWeaknesses, getCourseMissionPack } from '../../core/course-parity.js';
import { getCourseExamPlan } from '../../core/learning-os.js';
import './today-world.css';
import { airportDue, scenarioDue, getEnglishScenario, getEnglishReviewMission, openEnglishReviewMission, openEnglishDialogue, openAirportDialogue } from './airport-dialogue.js';
import { showStartLevel, getEffectiveStartState, syncAutoAdvanceForCourse, START_ROUTES, applyStartLevelSelection } from './start-level.js';

let activeHubSection = 'practice'; // 'practice' | 'realworld' | 'tools'

function getCourseParityState(core, courseId) {
  const ext = core.getExt('month1') || {};
  const slot = ext.courseProgress?.[courseId] || {};
  return {
    ext,
    slot,
    day: Math.max(1, Math.min(90, Number(slot.day) || 1)),
    attempts: Array.isArray(slot.attempts) ? slot.attempts : []
  };
}

function renderCourseParityPanel(core, courseId, pack) {
  const { slot, day, attempts } = getCourseParityState(core, courseId);
  const plan = buildCourseDay({ course: courseId, pack, day });
  const weaknesses = computeCourseWeaknesses(attempts, plan.skills);
  const missions = getCourseMissionPack(courseId, pack, day);
  const examPlan = getCourseExamPlan({ course: courseId, pack, day });
  const dueCount = typeof core.getDueVocabSrsCount === 'function' ? Number(core.getDueVocabSrsCount()) || 0 : 0;
  const last = slot.lastMastery || {};
  const lastPct = Number.isFinite(Number(last.pct)) ? Number(last.pct) : null;
  const progressPct = Math.round((day / 90) * 100);
  const skillLabel = (skill) => ({ kana: 'คานะ', vocabulary: 'คำศัพท์', listening: 'การฟัง', speaking: 'การพูด', grammar: 'ไวยากรณ์', writing: 'การเขียน' }[skill] || skill);
  return `
    <section class="cp-parity-panel" aria-label="Course parity progression">
      <div class="cp-parity-head">
        <div>
          <div class="m1-tag">${courseId === 'ja' ? '🇯🇵 JLPT Course Parity' : '🇬🇧 CEFR Course Parity'} · 30/90-Day Path</div>
          <h3 class="cp-title">Day ${plan.day} / 90 · ${core.escapeHtml(plan.phase.th)}</h3>
          <p class="m1-muted cp-subtitle">${core.escapeHtml(plan.phase.focus)} · วันนี้: <strong>${core.escapeHtml(plan.objective)}</strong></p>
        </div>
        <div class="cp-score-card">
          <strong>${lastPct === null ? '—' : `${lastPct}%`}</strong>
          <span>${lastPct === null ? 'ยังไม่มีผลสอบ' : (last.passed ? 'ผ่าน · ปลดล็อกวันถัดไป' : 'ยังไม่ผ่าน · ลองใหม่ได้')}</span>
          <small>FSRS due ${dueCount} ใบ · ${courseId.toUpperCase()}</small>
        </div>
      </div>
      <div class="cp-progress-track" role="progressbar" aria-label="90 day progress" aria-valuenow="${day}" aria-valuemin="1" aria-valuemax="90"><span style="width:${progressPct}%"></span></div>
      <div class="cp-progress-meta"><span>เส้นทาง 30 วันแรก → ต่อยอด 60 วัน → ใช้งานจริง 90 วัน</span><b>${progressPct}%</b></div>

      <div class="cp-step-grid">
        ${plan.steps.map((step, index) => `<div class="cp-step-card ${index === 0 ? 'is-current' : ''}"><span class="cp-step-no">${index + 1}</span><div><strong>${core.escapeHtml(step.th)}</strong><small>${core.escapeHtml(step.label)} · ${step.minutes} นาที</small></div></div>`).join('')}
      </div>

      <div class="cp-section-head"><div><h4>🎯 Mission Cards · ใช้ภาษาในโลกจริง</h4><p class="m1-muted">เลือก 1 ใบต่อวัน แล้วกลับมาทำ Mastery check ให้ได้อย่างน้อย 95%</p></div><button type="button" class="btn-secondary m1-mini-btn" data-cp-go="mock">🧪 ${core.escapeHtml(examPlan.title)} · ${examPlan.questionCount} ข้อ</button></div>
      <div class="cp-mission-grid">
        ${missions.map((mission, index) => `<article class="cp-mission-card"><div class="cp-mission-icon">${mission.kind === 'roleplay' ? '🗣️' : mission.kind === 'writing' ? '✍️' : '🧭'}</div><div><span class="cp-mission-kind">${mission.kind === 'roleplay' ? 'ROLEPLAY' : mission.kind === 'writing' ? 'WRITING' : 'LESSON'}</span><h5>${core.escapeHtml(mission.title || 'Mission')}</h5><p>${core.escapeHtml(mission.description || '')}</p><button type="button" class="btn-secondary m1-mini-btn" data-cp-go="${core.escapeHtml(mission.route || 'lesson-path')}">${core.escapeHtml(mission.cta || 'เริ่มภารกิจ')}</button></div></article>`).join('')}
      </div>

      <div class="cp-insight-row">
        <div class="cp-weakness-box"><div class="cp-section-head"><h4>ทักษะที่ควรทบทวน</h4></div><div class="cp-chip-row">${weaknesses.skills.map((item) => `<span class="cp-skill-chip ${weaknesses.weakest.includes(item.skill) ? 'is-weak' : ''}">${core.escapeHtml(skillLabel(item.skill))} <b>${item.total ? `${item.score}%` : 'รอผลฝึก'}</b></span>`).join('')}</div><p class="m1-muted cp-reco">${weaknesses.weakest.length ? `โฟกัสถัดไป: ${weaknesses.weakest.map(skillLabel).join(' · ')}` : 'เริ่มทำ session แรกเพื่อสร้าง baseline รายทักษะ'}</p></div>
        <div class="cp-gate-box"><div class="cp-section-head"><h4>เกณฑ์ผ่านบทเรียน</h4><span class="cp-gate-score">≥95%</span></div><p class="m1-muted">ผ่านข้อสอบของวันนี้ก่อนจึงเลื่อนไป Day ${Math.min(90, day + 1)} ข้อมูลของ ${courseId === 'ja' ? 'ญี่ปุ่น' : 'อังกฤษ'} แยกจากภาษาจีนและคอร์สอื่น</p><button type="button" class="btn-primary m1-mini-btn" data-cp-go="${courseId === 'ja' ? 'mock' : 'mock'}">ทำแบบทดสอบวันนี้</button></div>
      </div>
    </section>
  `;
}

function renderCourseSmartSessionRunner(core, host, courseId, onExit, explicitUnitIdx = null) {
  const isJa = courseId === 'ja';
  const pack = core.getActiveCourseData?.(courseId) || {};
  const saved = core.getExt('month1') || {};
  const day = saved.courseProgress?.[courseId]?.day || 1;
  const startState = getEffectiveStartState(core, courseId);
  const resolvedUnitIdx = Number.isInteger(explicitUnitIdx)
    ? explicitUnitIdx
    : Number.isInteger(startState?.route?.unitIdx)
      ? startState.route.unitIdx
      : (day - 1) % Math.max(1, (pack.units || []).length);
  const unit = Array.isArray(pack.units) && pack.units.length ? pack.units[resolvedUnitIdx % pack.units.length] : null;
  const vocabPool = unit?.words?.length ? unit.words : pack.vocab || [];
  const phrasePool = unit?.sentences?.length ? unit.sentences.map(s => ({id: s.hz, script: s.hz, th: s.th})) : pack.phrases || [];

  const steps = [
    ...vocabPool.slice(0, 4).map((w, idx) => {
      const others = (pack.vocab || []).filter((x) => x.id !== w.id).slice(idx, idx + 3);
      const opts = [w.th || w.en, ...others.map((o) => o.th || o.en || 'ตัวเลือกอื่น')].sort((a, b) => a.localeCompare(b));
      return {
        kind: 'vocab',
        skill: isJa ? 'kana' : 'vocabulary',
        prompt: w.script,
        reading: w.reading || '',
        answer: w.th || w.en,
        options: opts,
        explain: `${w.script} ${w.reading ? `(${w.reading})` : ''} = ${w.th || w.en}`
      };
    }),
    ...phrasePool.slice(0, 3).map((p, idx) => {
      const others = (pack.phrases || []).filter((x) => x.id !== p.id).slice(idx, idx + 3);
      const opts = [p.script, ...others.map((o) => o.script || 'Option')].sort((a, b) => a.localeCompare(b));
      return {
        kind: 'phrase',
        skill: 'speaking',
        prompt: p.th || p.en,
        reading: p.category || '',
        answer: p.script,
        audio: p.script,
        options: opts,
        explain: `${p.script} ${p.reading ? `(${p.reading})` : ''} — ${p.th || p.en}`
      };
    })
  ];

  const draft = saved.sessionDraft;
  const resume = draft?.day === day && (draft.unitIdx ?? resolvedUnitIdx) === resolvedUnitIdx &&
    Number.isInteger(draft.idx) && draft.idx <= steps.length && draft.idx > 0 && Array.isArray(draft.attempts);
  let idx = resume ? draft.idx : 0;
  let correct = resume ? draft.correct : 0;
  let picked = null;
  const attempts = resume ? [...draft.attempts] : [];

  const paint = () => {
    if (idx >= steps.length) {
      const pct = Math.round((correct / Math.max(1, steps.length)) * 100);
      const prevExt = core.getExt('month1') || {};
      const prevSlot = prevExt.courseProgress?.[courseId] || {};
      const courseDay = Math.max(1, Math.min(90, Number(prevSlot.day) || 1));
      const mastery = evaluateCourseMastery({ scores: attempts, passPct: 95, minItems: steps.length });
      const nextDay = mastery.passed ? Math.min(90, courseDay + 1) : courseDay;
      const courseProgress = {
        ...(prevExt.courseProgress || {}),
        [courseId]: {
          ...prevSlot,
          day: nextDay,
          attempts: [...(Array.isArray(prevSlot.attempts) ? prevSlot.attempts : []), ...attempts].slice(-120),
          lastMastery: { day: courseDay, pct, passed: mastery.passed, completedAt: Date.now() }
        }
      };
      core.setExt('month1', {
        englishMinutes: isJa ? prevExt.englishMinutes : Math.min(15, Number(prevExt.englishMinutes || 0) + 15),
        japaneseMinutes: isJa ? Math.min(15, Number(prevExt.japaneseMinutes || 0) + 15) : prevExt.japaneseMinutes,
        sessionDraft: null,
        lastSessionPct: pct,
        courseProgress
      }, { reason: `${courseId}-daily-session-done` });
      core.addXp?.(35, `${courseId}-smart-session`);
      core.spawnConfetti?.(28);

      host.innerHTML = `
        <div class="card-panel" style="max-width:680px;margin:0 auto;text-align:center;padding:28px 20px">
          <div style="font-size:48px">🎉</div>
          <h2 style="margin:8px 0 4px">จบภารกิจ 15 นาทีประจำวันแล้ว! (${pct}%)</h2>
          <p class="m1-muted">ตอบถูก ${correct} / ${steps.length} ข้อ · ${mastery.passed ? `ผ่านเกณฑ์ ≥95% และปลดล็อก Day ${nextDay}` : 'ยังไม่ถึง 95% ลองซ้ำเพื่อปลดล็อกวันถัดไป'}</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px">
            <button type="button" class="btn-primary ux-primary-cta" id="cs-go-next-unit">▶ ไปขั้นถัดไป: เข้าบทเรียน ${unit ? `${isJa ? 'บทที่' : 'Unit'} ${unit.num} (${core.escapeHtml(unit.title)})` : 'ถัดไป'}</button>
            <button type="button" class="btn-secondary" id="cs-back-hub">กลับหน้าแรกวันนี้</button>
          </div>
        </div>
      `;
      host.querySelector('#cs-go-next-unit')?.addEventListener('click', () => launchCourseUnitLesson(core, courseId, resolvedUnitIdx));
      host.querySelector('#cs-back-hub')?.addEventListener('click', onExit);
      return;
    }

    const cur = steps[idx];
    host.innerHTML = `
      <div class="card-panel" style="max-width:720px;margin:0 auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <span class="m1-tag">${isJa ? '🇯🇵 Daily Nihongo Session' : '🇬🇧 Daily English Smart Session'} · ข้อ ${idx + 1}/${steps.length}</span>
          <button type="button" class="btn-secondary m1-mini-btn" id="cs-exit">✕ ออก</button>
        </div>
        <div style="text-align:center;padding:18px 12px;border-radius:14px;background:var(--sys-surface-2,rgba(0,0,0,.03));margin-bottom:14px">
          <div style="font-size:12.5px;color:var(--sys-label-2)">${cur.kind === 'vocab' ? 'เลือกความหมายที่ถูกต้องของคำนี้:' : 'เลือกประโยคที่ตรงกับสถานการณ์:'}</div>
          <div class="${isJa ? 'jp-font' : 'latin-font'}" style="font-size:26px;font-weight:700;margin-top:6px">${core.escapeHtml(cur.prompt)}</div>
          ${cur.reading ? `<div style="font-size:14px;color:var(--sys-accent-text);margin-top:2px">${core.escapeHtml(cur.reading)}</div>` : ''}
          <button type="button" class="btn-secondary m1-mini-btn" style="margin-top:8px" id="cs-listen">🔊 ฟังเสียง</button>
        </div>
        <div class="drill-options" style="grid-template-columns:1fr">
          ${cur.options.map((opt) => {
            let cls = 'drill-opt';
            if (picked !== null) {
              if (opt === cur.answer) cls += ' correct';
              else if (opt === picked) cls += ' wrong';
            }
            return `<button type="button" class="${cls}" style="text-align:left" data-cs-opt="${core.escapeHtml(opt)}" ${picked !== null ? 'disabled' : ''}>${core.escapeHtml(opt)}</button>`;
          }).join('')}
        </div>
        ${picked !== null ? `
          <div class="info-box" style="margin-top:12px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div><b>${picked === cur.answer ? '✅ ถูกต้อง!' : '💡 เฉลย:'}</b> ${core.escapeHtml(cur.explain)}</div>
            <button type="button" class="btn-primary" id="cs-next">ข้อถัดไป →</button>
          </div>
        ` : ''}
      </div>
    `;

    host.querySelector('#cs-exit')?.addEventListener('click', onExit);
    host.querySelector('#cs-listen')?.addEventListener('click', () => core.speak(cur.audio || cur.prompt));
    host.querySelectorAll('[data-cs-opt]').forEach((btn) => btn.addEventListener('click', () => {
      picked = btn.dataset.csOpt;
      attempts.push({ skill: cur.skill || 'vocabulary', itemId: cur.prompt, correct: picked === cur.answer, score: picked === cur.answer ? 100 : 0, recent: true });
      if (picked === cur.answer) {
        correct++;
        core.playChime?.('ok');
      } else {
        core.playChime?.('err');
      }
      core.speak(cur.audio || (cur.kind === 'vocab' ? cur.prompt : cur.answer));
      core.setExt('month1', { sessionDraft: { day, unitIdx: resolvedUnitIdx, idx: idx + 1, correct, attempts: [...attempts] } });
      paint();
    }));
    host.querySelector('#cs-next')?.addEventListener('click', () => {
      idx++;
      picked = null;
      paint();
    });
  };
  paint();
}

async function launchCourseUnitLesson(core, courseId, unitIdx) {
  await import('../lesson-path/index.js');
  if (courseId !== 'zh' && typeof core.ensureCoursePackLoaded === 'function') {
    await core.ensureCoursePackLoaded(courseId);
  }
  if (core.activeCourse === courseId) {
    core.emit('start-level:lesson', { index: Math.max(0, Number(unitIdx) || 0) });
  }
}

function renderEnglishTodayDashboard(core, host) {
  if (hasActiveWindward(core, host)) return;
  const pack = core.getActiveCourseData?.('en') || {};
  if (!(pack.vocab || []).length && typeof core.ensureCoursePackLoaded === 'function') {
    host.innerHTML = `<div class="card-panel">กำลังโหลดชุดบทเรียนภาษาอังกฤษ...</div>`;
    core.ensureCoursePackLoaded('en').then(() => renderEnglishTodayDashboard(core, host));
    return;
  }
  const pillars = core.langAdapter?.skillPillars || [];
  syncAutoAdvanceForCourse(core, 'en', pack.units);
  const progress = core.getExt('month1') || {};
  const day = progress.courseProgress?.en?.day || 1;
  const startState = getEffectiveStartState(core, 'en');
  const activeRoute = startState.route;
  const activeUnitIdx = Number.isInteger(activeRoute.unitIdx) ? activeRoute.unitIdx : 0;
  const unit = (pack.units || [])[activeUnitIdx] || pack.units?.[0] || { num: 1, level: 'A1', title: 'Everyday Foundations', subtitle: 'แนะนำตัวและกิจวัตร' };
  const scenarioId = activeRoute.scenarioId || 'intro';
  const scenarioMeta = getEnglishScenario(scenarioId);
  const airportCleared = Boolean(progress.dialogueDone?.airport);
  const marketCleared = airportCleared && Boolean(progress.dialogueDone?.market);
  const marketTurn = Math.max(0, Math.min(2, Number(progress.marketTurn) || 0));
  const airportTurn = Math.max(0, Math.min(2, Number(progress.airportTurn) || 0));
  const resumeScenario = progress.dialogueResume && getEnglishScenario(progress.dialogueResume);
  const resumeTurn = resumeScenario && Number(progress[resumeScenario.turnKey]);
  const activeTurn = Number(progress[scenarioMeta.turnKey] || 0);
  const dialogueFinished = Boolean(progress.dialogueDone?.[scenarioId]);
  const dueItems = scenarioDue(core, scenarioId);
  const missionCount = getEnglishReviewMission(core).length;
  const airportDueItems = scenarioId !== 'airport' ? airportDue(core) : [];
  const traps = pack.raw?.traps || [];
  const parityHtml = renderCourseParityPanel(core, 'en', pack);

  const dialogueBtnLabel =
    scenarioId === 'intro'
      ? activeTurn
        ? '▶ ฝึกแนะนำตัว “Hi, I’m ...” ต่อ'
        : dialogueFinished
          ? '🗣️ ซ้อมพูด “Hi, I’m ...” อีกครั้ง'
          : '▶ เริ่มฝึกพูด “Hi, I’m ...” (3 รอบ)'
      : scenarioId === 'airport'
        ? activeTurn
          ? '▶ ฝึกบทสนทนาสนามบินต่อ'
          : dialogueFinished
            ? '🗣️ ซ้อมเช็กอินสนามบินอีกครั้ง'
            : '▶ เริ่มฝึกเช็กอินสนามบิน (3 รอบ)'
        : activeTurn
          ? '▶ ฝึกสนทนาในที่ประชุมต่อ'
          : dialogueFinished
            ? '🗣️ ซ้อมสนทนาที่ทำงานอีกครั้ง'
            : '▶ เริ่มฝึกสนทนาที่ทำงาน (3 รอบ)';

  host.innerHTML = `
    <section class="card-panel m1-city-map" aria-labelledby="m1-city-title">
      <header>
        <small>แผนที่ผจญภัย · อังกฤษ</small>
        <h2 id="m1-city-title">เมืองประตูสายลม</h2>
        <p>${marketCleared ? 'ร้านของมีราเปิดไฟต้อนรับคุณแล้ว' : 'ผ่านจุดตรวจสนามบิน แล้วตามแสงโคมไปพบมีราที่ตลาดกลางคืน'}</p>
      </header>
      <ol class="m1-city-stops" aria-label="สถานที่ในเมือง">
        <li>
          <strong>✈ สนามบิน</strong>
          <small>${airportCleared ? 'ผ่านจุดตรวจแล้ว' : 'ทางเข้าเมือง'}</small>
          <button type="button" class="${airportCleared ? 'btn-secondary' : 'btn-primary'}" data-city-airport>${airportCleared ? 'กลับสนามบิน' : airportTurn ? 'ผจญภัยต่อ' : 'เริ่มผจญภัย'}</button>
        </li>
        <li data-market-state="${marketCleared ? 'complete' : airportCleared ? 'open' : 'locked'}">
          <strong>🏮 ตลาดกลางคืน</strong>
          <small>${marketCleared ? 'เปิดไฟแล้ว · ได้โปสการ์ด' : airportCleared ? 'มีรารอคุณอยู่ที่ร้าน' : 'ปลดล็อกเมื่อผ่านสนามบิน'}</small>
          ${airportCleared ? `<button type="button" class="btn-primary" data-city-market>${marketCleared ? 'กลับไปหามีรา' : marketTurn ? `ผจญภัยต่อ · ${marketTurn + 1}/3` : 'เข้าตลาดกลางคืน'}</button>` : ''}
        </li>
      </ol>
      <button type="button" class="btn-primary" data-windward-adventure>เล่น Windward · ล่าคำศัพท์และฝึกพูด</button>
    </section>
    <section class="card-panel m1-airport-map" aria-labelledby="m1-airport-map-title">
      <small>แผนที่ภารกิจ · อังกฤษ</small>
      <h2 id="m1-airport-map-title">เช็กอินที่สนามบิน</h2>
      <p>คุยกับเจ้าหน้าที่ให้ครบ 3 ช่วง แล้วรับตราประทับสนามบิน</p>
      <ol class="m1-airport-route" aria-label="เส้นทางเช็กอิน">
        ${['ยื่นบอร์ดดิ้งพาส', 'บอกจุดหมาย', 'แจ้งกระเป๋า'].map((label, index) => {
          const done = airportCleared || index < airportTurn;
          return `<li${!done && index === airportTurn ? ' aria-current="step"' : ''}>
            <span aria-hidden="true">${done ? '✓' : index + 1}</span>
            <span>${label}${done ? '<small>ผ่านแล้ว</small>' : ''}</span>
          </li>`;
        }).join('')}
      </ol>
      <div class="m1-airport-map-actions">
        <button type="button" class="btn-primary" data-open-airport-map>${airportCleared ? 'เล่นด่านสนามบินอีกครั้ง' : airportTurn ? `เล่นต่อ · ช่วง ${airportTurn + 1}/3` : 'เริ่มด่านสนามบิน'}</button>
        ${airportCleared ? '<span class="m1-airport-stamp">✈ ตราประทับสนามบิน</span>' : ''}
      </div>
    </section>
    ${missionCount ? `<section class="card-panel m1-review-mission">
      <div><small>ภารกิจวันนี้</small><h2>ทวนวลีที่ยังติด</h2>
        <p>ลองใช้วลีในอีกสถานการณ์ · ${missionCount} ข้อ · ประมาณ 2 นาที</p></div>
      <button type="button" class="btn-primary" data-start-review-mission>เริ่มภารกิจ · สูงสุด ${missionCount * 5} XP</button>
    </section>` : ''}
    <div class="card-panel m1-hero ux-focus-hero" style="background:linear-gradient(135deg,rgba(37,99,235,.13),rgba(16,185,129,.10));border-color:rgba(37,99,235,.3)">
      <div class="m1-hero-left">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="m1-tag">🇬🇧 อังกฤษ · ${core.escapeHtml(activeRoute.levelBadge)} (${core.escapeHtml(activeRoute.frameworkTag)})</span>
          <span class="m1-sl-framework-chip">บทที่กำลังเรียน: Unit ${unit.num} · ${core.escapeHtml(unit.title)}</span>
          ${dialogueFinished ? '<span class="m1-status-pill pass">✓ ผ่านบทสนทนาแล้ว · พร้อมลุยบทเรียน</span>' : ''}
        </div>
        <h2 style="margin:10px 0 6px">${core.escapeHtml(dialogueFinished ? `ก้าวถัดไป: เข้าบทเรียน Unit ${unit.num} (${unit.title})` : activeRoute.heroTitle)}</h2>
        <p class="m1-muted" style="margin:0 0 12px">${core.escapeHtml(dialogueFinished ? `คุณผ่านบทสนทนา ${scenarioMeta.eyebrow} แล้ว! เก็บบทเรียนของ Unit ${unit.num} ให้ครบเพื่อเลื่อนสู่บทถัดไปอัตโนมัติ` : activeRoute.heroDesc)}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          ${
            dialogueFinished
              ? `<button type="button" class="btn-primary ux-primary-cta" data-en-unit-lesson>▶ ไปขั้นถัดไป: เข้าบทเรียน Unit ${unit.num}</button>
                 <button type="button" class="btn-secondary" data-en-primary-dialogue>${core.escapeHtml(dialogueBtnLabel)}</button>`
              : `<button type="button" class="btn-primary ux-primary-cta" data-en-primary-dialogue>${core.escapeHtml(dialogueBtnLabel)}</button>
                 <button type="button" class="btn-secondary" data-en-unit-lesson>🗺️ เข้าบทเรียน Unit ${unit.num}</button>`
          }
          ${resumeTurn > 0 && resumeTurn < resumeScenario.turns.length ? `<button type="button" class="btn-secondary" data-en-resume>เรียนต่อ · ${core.escapeHtml(resumeScenario.eyebrow)} · ข้อ ${resumeTurn + 1}/${resumeScenario.turns.length}</button>` : ''}
          <button type="button" class="btn-secondary" data-en-quick>มีแค่ 90 วิ · ลองตอบ 1 ข้อ</button>
          <button type="button" class="btn-secondary" data-en-start>${progress.sessionDraft?.day === day && (progress.sessionDraft.unitIdx ?? activeUnitIdx) === activeUnitIdx ? 'เรียนต่อจากข้อที่บันทึกไว้' : 'ฝึกคำและประโยค'} · ${core.escapeHtml(unit.subtitle)}</button>
          ${dueItems.length ? `<button type="button" class="btn-secondary" data-review-active>🔁 ทวนวลีที่ถึงกำหนด (${dueItems.length})</button>` : ''}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px;align-items:center">
          <span class="m1-muted" style="font-size:12px">สลับซ้อมสถานการณ์อื่น:</span>
          ${scenarioId !== 'intro' ? `<button type="button" class="m1-chip" data-open-scenario="intro">👋 แนะนำตัว “Hi, I’m ...” (A1)</button>` : ''}
          ${scenarioId !== 'airport' ? `<button type="button" class="m1-chip" data-open-scenario="airport">✈️ เช็กอินที่สนามบิน (A1 ท่องเที่ยว)</button>` : ''}
          ${airportDueItems.length ? `<button type="button" class="m1-chip" data-review-airport>🔁 ทวนวลีสนามบิน (${airportDueItems.length})</button>` : ''}
          ${scenarioId !== 'meeting' ? `<button type="button" class="m1-chip" data-open-scenario="meeting">💼 ประชุมงาน (A2 ทำงาน)</button>` : ''}
        </div>
      </div>
    </div>

    ${parityHtml}

    <div class="card-panel" style="margin-top:12px">
      <h3 style="margin:0 0 10px">เลือกทักษะที่อยากฝึก</h3>
      <div class="m1-chip-row">
        ${pillars.map((p) => `<button type="button" class="m1-chip" data-en-pillar="${core.escapeHtml(p.id)}">${p.emoji} ${core.escapeHtml(p.name?.th || p.name?.en || p.id)}</button>`).join('')}
      </div>
    </div>

    ${traps.length ? `
      <div class="card-panel" style="margin-top:12px">
        <h3 style="margin:0 0 8px">🎧 จุดออกเสียงและคำเชื่อมที่คนไทยมักฟังพลาด (แตะเพื่อฟังเทียบเสียง)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px">
          ${traps.map((t) => `
            <div class="card-panel" style="padding:10px">
              <strong style="font-size:13.5px">${core.escapeHtml(t.title)}</strong>
              <div class="m1-muted" style="font-size:12px;margin:3px 0 6px">${core.escapeHtml(t.note)}</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap">
                ${(t.examples || []).map((ex) => `<button type="button" class="btn-secondary m1-tiny-btn latin-font" data-en-say="${core.escapeHtml(ex)}">🔊 ${core.escapeHtml(ex)}</button>`).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <div class="card-panel" style="margin-top:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <h3 style="margin:0">🗺️ เส้นทางบทเรียนตามระดับ CEFR A1 → B1</h3>
        <span class="m1-muted" style="font-size:12px">สำหรับผู้ที่คุ้นเคยระดับ CEFR สามารถกดเริ่มยูนิตที่ต้องการได้ทันที</span>
      </div>
      ${(pack.units || []).map((u, uIdx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--sys-border,#e5e7eb);flex-wrap:wrap">
          <div>
            <strong>${u.emoji} Unit ${u.num}: ${core.escapeHtml(u.title)}</strong>
            ${uIdx === activeUnitIdx ? '<span class="m1-status-pill pass" style="margin-left:6px">บทที่กำลังเรียน</span>' : ''}
            <div class="m1-muted" style="font-size:12px">${core.escapeHtml(u.subtitle)}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <span class="m1-tag">CEFR ${core.escapeHtml(u.level)}</span>
            <button type="button" class="btn-secondary m1-mini-btn" data-en-jump-unit="${uIdx}">${uIdx === activeUnitIdx ? '▶ เรียนต่อ' : 'เปิดบทนี้'}</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  const back = () => renderEnglishTodayDashboard(core, host);
  const onAdvanceUnit = (uIdx) => launchCourseUnitLesson(core, 'en', uIdx);
  host.querySelector('[data-windward-adventure]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      const { openWindwardAdventure } = await import('./windward-adventure.js');
      if (button.isConnected && core.activeCourse === 'en') openWindwardAdventure(core, host, back);
    } catch {
      button.disabled = false;
      core.showToast?.('เปิดเขตผจญภัยไม่ได้ ลองอีกครั้งเมื่อเชื่อมต่ออินเทอร์เน็ต');
    }
  });
  const focusQuest = () => {
    const heading = host.querySelector('.airport-session h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus();
  };
  host.querySelectorAll('[data-open-airport-map], [data-city-airport]').forEach((button) => {
    button.addEventListener('click', () => {
      openAirportDialogue(core, host, back, false, onAdvanceUnit);
      focusQuest();
    });
  });
  host.querySelector('[data-city-market]')?.addEventListener('click', () => {
    openEnglishDialogue(core, host, back, { scenarioId: 'market' });
    focusQuest();
  });
  host.querySelector('[data-start-review-mission]')?.addEventListener('click', () => openEnglishReviewMission(core, host, back));
  host.querySelector('[data-en-resume]')?.addEventListener('click', () => {
    openEnglishDialogue(core, host, back, { scenarioId: resumeScenario.id, onAdvanceUnit });
  });
  host.querySelector('[data-en-quick]')?.addEventListener('click', () => {
    openEnglishDialogue(core, host, back, { scenarioId, quick: true });
  });
  host.querySelector('[data-en-primary-dialogue]')?.addEventListener('click', () => {
    openEnglishDialogue(core, host, back, { scenarioId, review: false, onAdvanceUnit });
  });
  host.querySelector('[data-review-active]')?.addEventListener('click', () => {
    openEnglishDialogue(core, host, back, { scenarioId, review: true, onAdvanceUnit });
  });
  host.querySelector('[data-review-airport]')?.addEventListener('click', () => {
    openAirportDialogue(core, host, back, true, onAdvanceUnit);
  });
  host.querySelectorAll('[data-open-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const sid = btn.dataset.openScenario;
      if (sid === 'airport') openAirportDialogue(core, host, back, false, onAdvanceUnit);
      else openEnglishDialogue(core, host, back, { scenarioId: sid, review: false, onAdvanceUnit });
    });
  });
  host.querySelector('[data-en-unit-lesson]')?.addEventListener('click', () => {
    launchCourseUnitLesson(core, 'en', activeUnitIdx);
  });
  host.querySelectorAll('[data-en-jump-unit]').forEach((btn) => {
    btn.addEventListener('click', () => launchCourseUnitLesson(core, 'en', Number(btn.dataset.enJumpUnit)));
  });
  host.querySelector('[data-en-start]')?.addEventListener('click', () => {
    renderCourseSmartSessionRunner(core, host, 'en', () => renderEnglishTodayDashboard(core, host), activeUnitIdx);
  });
  host.querySelectorAll('[data-en-go]').forEach((b) => b.addEventListener('click', () => core.switchTab(b.dataset.enGo)));
  host.querySelectorAll('[data-en-say]').forEach((b) => b.addEventListener('click', () => core.speak(b.dataset.enSay)));
  host.querySelectorAll('[data-en-pillar]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.enPillar;
    if (id === 'vocabulary' || id === 'phrases') core.switchTab('vocab');
    else if (id === 'writing') core.switchTab('speak-studio');
    else if (id === 'speaking') core.switchTab('speak-studio');
    else if (id === 'grammar') core.switchTab('lesson-path');
    else if (id === 'listening') core.switchTab('games-reading');
    else core.switchTab('mock');
  }));
  host.querySelectorAll('[data-cp-go]').forEach((btn) => btn.addEventListener('click', () => core.switchTab(btn.dataset.cpGo)));
}

function renderJapaneseTodayDashboard(core, host) {
  const pack = core.getActiveCourseData?.('ja') || {};
  const kanaList = pack.raw?.kana || [];
  const ext = core.getExt('month1') || {};
  const learnedKana = new Set(Array.isArray(ext.kanaMastered) ? ext.kanaMastered : []);
  let kanaTab = ext.kanaTab || 'hira'; // 'hira' | 'kata'

  const draw = (autoStartKana = false, rowMilestoneBanner = '') => {
    syncAutoAdvanceForCourse(core, 'ja', pack.units);
    const startState = getEffectiveStartState(core, 'ja');
    const activeRoute = startState.route;
    const isKanaFocus = activeRoute.unitIdx === null;
    const activeUnitIdx = Number.isInteger(activeRoute.unitIdx) ? activeRoute.unitIdx : 0;
    const activeUnit = (pack.units || [])[activeUnitIdx] || pack.units?.[0];
    const current = core.getExt('month1') || {};
    const draft = current.sessionDraft;
    const resumeSmart = draft?.day === (current.courseProgress?.ja?.day || 1) &&
      (draft.unitIdx ?? activeUnitIdx) === activeUnitIdx;
    const first = kanaList.findIndex(k => !learnedKana.has(k.romaji));
    const start = first < 0 ? 0 : Math.floor(first / 5) * 5;
    const group = first < 0 ? [] : kanaList.slice(start, start + 5);
    const parityHtml = renderCourseParityPanel(core, 'ja', pack);

    const heroHtml = isKanaFocus && group.length
      ? `
      <div class="card-panel m1-hero ux-focus-hero" style="background:linear-gradient(135deg,rgba(236,72,153,.13),rgba(59,130,246,.10));border-color:rgba(236,72,153,.3)">
        <div class="m1-hero-left">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="m1-tag">🇯🇵 ญี่ปุ่น · ${core.escapeHtml(activeRoute.levelBadge)} (${core.escapeHtml(activeRoute.frameworkTag)})</span>
            <span class="m1-sl-framework-chip">จำคานะได้แล้ว ${learnedKana.size}/46 เสียง</span>
          </div>
          ${rowMilestoneBanner ? `<div class="m1-status-pill pass" style="margin-top:8px">${core.escapeHtml(rowMilestoneBanner)}</div>` : ''}
          <h2 lang="ja" style="margin:10px 0 6px">${group.map(k => k[kanaTab]).join('　')}</h2>
          <p class="m1-muted" style="margin:0 0 12px">${core.escapeHtml(activeRoute.heroDesc)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn-primary ux-primary-cta" data-kana-drill>🔊 ฟังแล้วเลือกตัวอักษร (${group.map(k => k.romaji).join('·')})</button>
            <button type="button" class="btn-secondary" id="ja-start-smart">${resumeSmart ? 'เรียนต่อจากข้อที่บันทึกไว้' : 'ฝึกคำศัพท์พื้นฐาน'}</button>
            ${learnedKana.size >= 15 ? `<button type="button" class="btn-secondary" data-ja-promote-n5>🚀 จำคานะหลักคล่องแล้ว · ขึ้นบท 1 คำช่วย は เลย</button>` : ''}
          </div>
          <div data-kana-question aria-live="polite" style="margin-top:10px"></div>
        </div>
      </div>
      `
      : `
      <div class="card-panel m1-hero ux-focus-hero" style="background:linear-gradient(135deg,rgba(236,72,153,.13),rgba(59,130,246,.10));border-color:rgba(236,72,153,.3)">
        <div class="m1-hero-left">
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <span class="m1-tag">🇯🇵 ญี่ปุ่น · ${core.escapeHtml(activeRoute.levelBadge)} (${core.escapeHtml(activeRoute.frameworkTag)})</span>
            ${activeUnit ? `<span class="m1-sl-framework-chip">บทที่กำลังเรียน: บทที่ ${activeUnit.num} · ${core.escapeHtml(activeUnit.title)}</span>` : ''}
          </div>
          <h2 style="margin:10px 0 6px">${core.escapeHtml(activeRoute.heroTitle)}</h2>
          <p class="m1-muted" style="margin:0 0 12px">${core.escapeHtml(activeRoute.heroDesc)}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn-primary ux-primary-cta" data-ja-unit-lesson>▶ เริ่มเรียน${activeUnit ? `บทที่ ${activeUnit.num}` : 'บทนี้'}เลย</button>
            <button type="button" class="btn-secondary" id="ja-start-smart">${resumeSmart ? 'เรียนต่อจากข้อที่บันทึกไว้' : 'ฝึกคำและประโยค · 15 นาที'}</button>
            ${group.length ? `<button type="button" class="btn-secondary" data-kana-drill>🌸 ทวนเสียงคานะ (${learnedKana.size}/46)</button>` : ''}
          </div>
          <div data-kana-question aria-live="polite" style="margin-top:10px"></div>
        </div>
      </div>
      `;

    host.innerHTML = `
      ${heroHtml}

      <details class="card-panel" ${activeRoute.kanaStage === 'partial' ? 'open' : ''}><summary>ดูตารางคานะทั้งหมด · จำได้ ${learnedKana.size}/46 เสียง ${activeRoute.kanaStage === 'partial' ? '· ติ๊กตัวที่คุณจำได้แล้วเพื่อข้ามไปชุดถัดไป' : ''}</summary>
      <div class="card-panel" style="margin-top:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
          <div>
            <h3 style="margin:0">🌸 ตาราง 46 เสียงพื้นฐาน + ภาพจำไทย (แตะฟังเสียง & ติ๊กจำได้แล้ว)</h3>
            <p class="m1-muted" style="margin:2px 0 0;font-size:12.5px">สลับดู Hiragana (คำญี่ปุ่นแท้/คำช่วย) และ Katakana (คำทับศัพท์ เช่น ラーメン, ホテル)</p>
          </div>
          <div class="segmented-control" role="group">
            <button type="button" class="${kanaTab === 'hira' ? 'active' : ''}" data-ja-ktab="hira">あ Hiragana (46)</button>
            <button type="button" class="${kanaTab === 'kata' ? 'active' : ''}" data-ja-ktab="kata">ア Katakana (46)</button>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px">
          ${kanaList.map((k) => {
            const ch = kanaTab === 'kata' ? k.kata : k.hira;
            const pair = kanaTab === 'kata' ? k.hira : k.kata;
            const done = learnedKana.has(k.romaji);
            return `
              <div class="card-panel" style="padding:10px;border:${done ? '1.5px solid #10b981' : '1px solid var(--sys-border,#e5e7eb)'};background:${done ? 'rgba(16,185,129,.06)' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:baseline">
                  <button type="button" class="jp-font" style="font-size:28px;font-weight:700;background:none;border:none;cursor:pointer;padding:0;color:var(--sys-label)" data-ja-say="${core.escapeHtml(k.hira)}">${core.escapeHtml(ch)}</button>
                  <span style="font-size:13px;color:var(--sys-accent-text);font-weight:700">${core.escapeHtml(k.romaji)} · ${core.escapeHtml(pair)}</span>
                </div>
                <div style="font-size:12px;font-weight:600;margin-top:2px">${core.escapeHtml(k.th)}</div>
                <div class="m1-muted" style="font-size:11px;line-height:1.35;margin-top:3px">💡 ${core.escapeHtml(k.mnemonic)}</div>
                <div style="display:flex;justify-content:space-between;margin-top:6px">
                  <button type="button" class="btn-secondary m1-tiny-btn" data-ja-say="${core.escapeHtml(k.hira)}">🔊</button>
                  <button type="button" class="btn-secondary m1-tiny-btn" data-ja-done="${core.escapeHtml(k.romaji)}">${done ? '✓ จำได้' : '+ จำแล้ว'}</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      </details>
      ${parityHtml}
      <div class="card-panel" style="margin-top:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
          <h3 style="margin:0">🗺️ เส้นทางบทเรียนตามระดับ JLPT N5 → N4 (6 ยูนิตหลัก)</h3>
          <span class="m1-muted" style="font-size:12px">เลือกเริ่มตามยูนิต JLPT ที่คุ้นเคยได้ทันที</span>
        </div>
        ${(pack.units || []).map((u, uIdx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--sys-border,#e5e7eb);flex-wrap:wrap">
            <div>
              <strong>${u.emoji} บทที่ ${u.num}: ${core.escapeHtml(u.title)}</strong>
              ${!isKanaFocus && uIdx === activeUnitIdx ? '<span class="m1-status-pill pass" style="margin-left:6px">บทที่กำลังเรียน</span>' : ''}
              <div class="m1-muted" style="font-size:12px">${core.escapeHtml(u.subtitle)}</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              <span class="m1-tag">${core.escapeHtml(u.level)}</span>
              <button type="button" class="btn-secondary m1-mini-btn" data-ja-jump-unit="${uIdx}">${!isKanaFocus && uIdx === activeUnitIdx ? '▶ เรียนต่อ' : 'เปิดบทนี้'}</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    const openKanaPrompt = () => {
      const curIdx = kanaList.findIndex(k => !learnedKana.has(k.romaji));
      if (curIdx < 0) return;
      const curStart = Math.floor(curIdx / 5) * 5;
      const curGroup = kanaList.slice(curStart, curStart + 5);
      const target = kanaList[curIdx];
      const doneInRow = curGroup.filter(k => learnedKana.has(k.romaji)).length;
      core.speak(target[kanaTab]);
      const question = host.querySelector('[data-kana-question]');
      if (!question) return;
      question.innerHTML =
        `<p style="margin:6px 0">ได้ยินเสียงตัวไหน? (${doneInRow + 1}/${curGroup.length} ของชุดนี้)</p>` +
        `<div style="display:flex;gap:8px;flex-wrap:wrap">` +
        curGroup.map(k => '<button type="button" class="btn-secondary jp-font" style="font-size:20px" data-choice="' + k.romaji + '">' + k[kanaTab] + '</button>').join('') +
        `</div><p role="status" style="margin:6px 0 0"></p>`;
      question.querySelectorAll('[data-choice]').forEach(button => button.onclick = () => {
        if (button.dataset.choice !== target.romaji) {
          question.querySelector('[role=status]').textContent = 'ลองฟังอีกครั้ง';
          core.speak(target[kanaTab]);
          return;
        }
        learnedKana.add(target.romaji);
        core.addXp?.(3, `kana-${target.romaji}`);
        core.setExt('month1', { kanaMastered: [...learnedKana] });
        const rowCompleted = curGroup.every(k => learnedKana.has(k.romaji));
        const promo = syncAutoAdvanceForCourse(core, 'ja', pack.units);
        core.showToast?.('ถูกต้อง · ' + target[kanaTab] + ' (' + target.romaji + ')', '+3 XP');
        if (promo?.nextRoute?.id === 'ja-kana-ok' || learnedKana.size >= kanaList.length) {
          draw(false, '🎉 จำคานะครบ 46 เสียงแล้ว! เลื่อนสู่บท 1 แนะนำตัว & คำช่วย は อัตโนมัติ');
          return;
        }
        if (rowCompleted) {
          draw(true, `🎉 ผ่านชุด ${curGroup.map(k => k[kanaTab]).join('・')} ครบแล้ว! กำลังเปิดชุดถัดไปให้อัตโนมัติ`);
          return;
        }
        openKanaPrompt();
      });
    };

    host.querySelector('[data-kana-drill]')?.addEventListener('click', openKanaPrompt);
    host.querySelector('[data-ja-promote-n5]')?.addEventListener('click', () => {
      const n5Route = START_ROUTES.ja.find((r) => r.id === 'ja-kana-ok');
      if (n5Route) {
        applyStartLevelSelection(core, 'ja', n5Route, 'คุณจำคานะหลักได้คล่องแล้ว เลื่อนขึ้นสู่บท 1 แนะนำตัวและฝึกคำช่วย は', 'auto-advance');
        launchCourseUnitLesson(core, 'ja', 0);
      }
    });
    if (autoStartKana) {
      setTimeout(() => openKanaPrompt(), 80);
    }
    host.querySelector('[data-ja-unit-lesson]')?.addEventListener('click', () => {
      launchCourseUnitLesson(core, 'ja', activeUnitIdx);
    });
    host.querySelectorAll('[data-ja-jump-unit]').forEach((btn) => {
      btn.addEventListener('click', () => launchCourseUnitLesson(core, 'ja', Number(btn.dataset.jaJumpUnit)));
    });
    host.querySelector('#ja-start-smart')?.addEventListener('click', () => {
      renderCourseSmartSessionRunner(core, host, 'ja', () => renderJapaneseTodayDashboard(core, host), isKanaFocus ? 0 : activeUnitIdx);
    });
    host.querySelectorAll('[data-ja-go]').forEach((b) => b.addEventListener('click', () => core.switchTab(b.dataset.jaGo)));
    host.querySelectorAll('[data-ja-ktab]').forEach((b) => b.addEventListener('click', () => {
      kanaTab = b.dataset.jaKtab;
      core.setExt('month1', { kanaTab }, { save: false, reason: 'ja-kana-tab' });
      draw();
    }));
    host.querySelectorAll('[data-ja-say]').forEach((b) => b.addEventListener('click', () => core.speak(b.dataset.jaSay)));
    host.querySelectorAll('[data-ja-done]').forEach((b) => b.addEventListener('click', () => {
      const rm = b.dataset.jaDone;
      if (learnedKana.has(rm)) learnedKana.delete(rm);
      else { learnedKana.add(rm); core.addXp?.(3, `kana-${rm}`); }
      core.setExt('month1', { kanaMastered: Array.from(learnedKana) }, { reason: 'ja-kana-mastered' });
      draw();
    }));
    host.querySelectorAll('[data-cp-go]').forEach((b) => b.addEventListener('click', () => core.switchTab(b.dataset.cpGo)));
  };

  if (!kanaList.length && typeof core.ensureCoursePackLoaded === 'function') {
    host.innerHTML = `<div class="card-panel">กำลังโหลดชุดบทเรียนภาษาญี่ปุ่น...</div>`;
    core.ensureCoursePackLoaded('ja').then(() => renderJapaneseTodayDashboard(core, host));
    return;
  }
  draw();
}

let activeTodaySyncUnsub = null;

export function renderTodayDashboard(core, root) {
  if (!root) return;
  if (hasActiveWindward(core, root)) return;
  activeTodaySyncUnsub?.();
  root.replaceChildren();
  const course = core.activeCourse || 'zh';
  root.classList.add('m1-today');
  core.emit?.('today:practice', { phase: 'view' });
  const banner = document.createElement('section');
  banner.className = 'm1-world';
  banner.setAttribute('aria-label', 'ความคืบหน้าระดับผู้เรียน');
  const worlds = [
    { level: 15, id: 'skyline', name: 'เมืองยามค่ำ' },
    { level: 10, id: 'lantern', name: 'เมืองโคมไฟ' },
    { level: 5, id: 'garden', name: 'สวนริมทะเลสาบ' },
    { level: 1, id: 'study', name: 'ห้องเรียนแรก' }
  ];
  const updateWorld = () => {
    const { level, lvPct } = core.computeGameStats();
    const index = worlds.findIndex((world) => level >= world.level);
    const world = worlds[index] || worlds.at(-1);
    const next = index > 0 ? worlds[index - 1] : null;
    banner.dataset.world = world.id;
    document.documentElement.dataset.learningWorld = world.id;
    banner.innerHTML = `<p>ระดับผู้เรียน ${level} · ${world.name}</p>
      <h2>เรียนวันนี้</h2>
      <progress max="100" value="${lvPct}" aria-label="ความคืบหน้าสู่ระดับถัดไป"></progress>
      ${course === 'en' && core.getExt('month1', 'en')?.dialogueDone?.airport ? '<span class="m1-airport-stamp">✈ ตราประทับสนามบิน</span>' : ''}
      ${course === 'en' && core.getExt('month1', 'en')?.dialogueDone?.market ? '<span class="m1-market-postcard">🏮 โปสการ์ดตลาดกลางคืน</span>' : ''}
      <button type="button" class="btn-primary m1-world-play" data-world-play>${course === 'en' ? 'เล่น Windward · ล่าคำศัพท์และฝึกพูด' : 'เล่นเกมผจญภัย · คอร์สอังกฤษ'}</button>
      ${course === 'en' ? '<small>7 พื้นที่ · ผจญภัย คู่หู และทวนคำสะสม</small>' : next ? `<small>ปลดล็อกฉาก${next.name}ที่ระดับ ${next.level}</small>` : ''}`;
  };
  banner.addEventListener('click', async (event) => {
    if (!event.target.closest('[data-world-play]')) return;
    if (course !== 'en') {
      document.querySelector('[data-ui-course="en"]')?.click();
      return;
    }
    const existing = root.querySelector('.windward-game');
    if (existing) { existing.focus(); return; }
    if (root.dataset.windwardOpening) return;
    root.dataset.windwardOpening = 'true';
    try {
      await core.ensureCoursePackLoaded?.('en');
      const { openWindwardAdventure } = await import('./windward-adventure.js');
      // Startup can replace the Today content while its course pack is loading.
      // Resolve the current host after awaiting, so the first click opens the game.
      const currentHost = root.querySelector('[data-today-content]');
      if (root.isConnected && currentHost && core.activeCourse === 'en' && root.closest('.tab-panel')?.classList.contains('active')) {
        if (!currentHost.querySelector('.windward-game')) openWindwardAdventure(core, currentHost, () => renderDailyContent(core, currentHost));
        else currentHost.querySelector('.windward-game').focus();
      }
    } catch { core.showToast?.('เปิดเกมยังไม่สำเร็จ ลองกดอีกครั้งได้ครับ'); }
    finally { delete root.dataset.windwardOpening; }
  });
  updateWorld();
  root.append(banner);
  const unsubscribeWorld = core.on?.('progress', updateWorld);
  const host = document.createElement('div');
  host.dataset.todayContent = 'true';
  const unsubscribeStartLevel = showStartLevel(core, root, async (route) => {
    if (course === 'ja' && route.unitIdx === null) {
      const button = host.querySelector('[data-kana-drill], #ja-start-smart');
      button?.scrollIntoView({ block: 'center' });
      button?.click();
      return;
    }
    if (course === 'zh' && route.unitIdx === null) {
      core.switchTab('initials');
      return;
    }
    if (course === 'en' && route.scenarioId) {
      const dialogueBtn = host.querySelector('[data-en-primary-dialogue]');
      if (dialogueBtn) {
        dialogueBtn.scrollIntoView({ block: 'center' });
        dialogueBtn.click();
        return;
      }
    }
    if (Number.isInteger(route.unitIdx)) {
      await launchCourseUnitLesson(core, course, route.unitIdx);
    }
  });
  root.append(host);
  renderDailyContent(core, host);

  const onStartChanged = (ev) => {
    const changedCourse = ev?.detail?.course || ev?.course;
    if (host.isConnected && (!changedCourse || changedCourse === (core.activeCourse || 'zh'))) {
      renderDailyContent(core, host);
    }
  };
  const unsubscribeToday = core.on?.('start-level:changed', onStartChanged);
  activeTodaySyncUnsub = () => {
    unsubscribeStartLevel?.();
    unsubscribeToday?.();
    unsubscribeWorld?.();
  };
}

function renderDailyContent(core, host) {
  if (!host) return;
  if (hasActiveWindward(core, host)) return;
  if (core.activeCourse === 'en') return renderEnglishTodayDashboard(core, host);
  if (core.activeCourse === 'ja') return renderJapaneseTodayDashboard(core, host);
  const ext = core.getExt('month1') || {};
  const tk = core.todayKey();
  const m1Stats = calcMonth1Stats(core.state.progress, ext);
  const stats90 = calc90DayStats(core.state.progress, ext);
  const todayDay = getTodayBlueprintDay(core.state.progress, ext);
  const dayRec = getDayMasteryRecord(todayDay, ext);
  const dueM1Fsrs = getDueMonth1FsrsCards(ext.fsrsDeck || {}, tk);
  const decayedDays = getDecayedDays(ext, tk);
  const pendingBoss = getPendingWeeklyBoss(core.state.progress, ext);
  const g = core.computeGameStats();
  const dueVocabSrs = typeof core.getDueVocabSrsCount === 'function' ? core.getDueVocabSrsCount() : 0;
  const totalDueCards = dueM1Fsrs.length + dueVocabSrs;
  const beginnerOn = Boolean(ext.beginnerMode);
  const intensityLv = normalizeIntensity(ext.intensity || 1);
  const intensityCfg = getIntensityConfig(intensityLv);
  const largeHanziOn = isLargeHanziEnabled();
  const rwp = realWorldProgress(ext.realWorld);
  const weakMemoryList = getActiveWeakMemory(core, 5);

  // Single Primary Action priority:
  // 1) Pending Weekly Boss -> 2) Morning FSRS Gate -> 3) Memory Decay Check -> 4) Today's Daily Lesson & >=95% Exam
  let heroActionType = 'lesson';
  let statusBadgeHtml = `<span class="m1-status-pill pending">🎯 เกณฑ์ผ่านประจำวัน ≥ ${DAILY_MASTERY_PASS_PCT}%</span>`;
  const month1Day = Math.min(30, todayDay);
  const beyondMonth1 = todayDay > 30;
  let heroTitle = beyondMonth1
    ? `จบ Month 1 แล้ว · ทบทวน HSK 1 ให้แน่น`
    : `เป้าหมายวันนี้: พิชิต Day ${month1Day} / 30 (HSK 1)`;
  let heroSub = `เรียนฝึกครบ 3 ขั้น → สอบรายวัน ≥ ${DAILY_MASTERY_PASS_PCT}% เพื่อปลดล็อกวันถัดไป`;
  let primaryBtnLabel = beyondMonth1 ? '🔁 ทบทวน HSK 1 วันนี้' : `▶ เริ่มเรียน & สอบ Day ${month1Day}`;

  if (pendingBoss) {
    heroActionType = 'boss';
    const wNum = Math.ceil(pendingBoss / 7);
    statusBadgeHtml = `<span class="m1-status-pill fail">🐉 ด่านบอสสะสม W${wNum} (ต้องผ่าน ≥ ${DAILY_MASTERY_PASS_PCT}%)</span>`;
    heroTitle = `ถึงคิวสอบใหญ่! พิชิตบอสสะสม สัปดาห์ที่ ${wNum} (Day 1–${pendingBoss})`;
    heroSub = `ต้องสอบผ่าน ≥ ${DAILY_MASTERY_PASS_PCT}% ก่อนปลดล็อกสัปดาห์ถัดไป หากไม่ผ่านระบบจะชี้เป้าวันที่ต้องซ่อม`;
    primaryBtnLabel = `🐉 เข้าสอบบอสสะสม W${wNum} ตอนนี้`;
  } else if (dueM1Fsrs.length > 0 && !dayRec.passed) {
    heroActionType = 'fsrs';
    statusBadgeHtml = `<span class="m1-status-pill pending">🧠 Morning Gate · รอทวน ${dueM1Fsrs.length} คำ</span>`;
    heroTitle = `ทวนศัพท์ FSRS ${dueM1Fsrs.length} คำก่อนเริ่ม Day ${todayDay}`;
    heroSub = `เคลียร์การ์ดความจำที่ถึงกำหนดวันนี้ให้ครบก่อน เพื่อล็อกความจำระยะยาวแล้วลุยบทใหม่`;
    primaryBtnLabel = `🧠 เริ่มทวน FSRS (${dueM1Fsrs.length} คำ) →`;
  } else if (decayedDays.length > 0) {
    heroActionType = 'decay';
    const firstDecay = decayedDays[0];
    statusBadgeHtml = `<span class="m1-status-pill pending">🔔 เช็กความจำ 7/21 วัน (${decayedDays.length} วัน)</span>`;
    heroTitle = `เช็กความจำด่วน 5 ข้อ: Day ${firstDecay.day}`;
    heroSub = `ผ่านมานานแล้ว มาทดสอบสั้นๆ 5 ข้อเพื่อยืนยันว่ายังจำได้ ≥ ${DAILY_MASTERY_PASS_PCT}%`;
    primaryBtnLabel = `🔔 ทำควิซเช็กความจำ Day ${firstDecay.day} (5 ข้อ)`;
  } else if (dayRec.passed) {
    statusBadgeHtml = `<span class="m1-status-pill pass">✅ สอบผ่าน Day ${todayDay} แล้ว (${dayRec.bestPct}%)</span>`;
    heroTitle = `เยี่ยมมาก! คุณสอบผ่าน Day ${todayDay} ครบเกณฑ์แล้ว`;
    heroSub = `สามารถทบทวนซ้ำ หรือเลือกฝึกโหมดพูดไว/สถานการณ์จริงด้านล่างได้เลย`;
    primaryBtnLabel = `🔄 ทบทวน & สอบซ้ำ Day ${todayDay}`;
  } else if (dayRec.attempts > 0) {
    statusBadgeHtml = `<span class="m1-status-pill fail">⏳ ล่าสุด ${dayRec.lastPct}% (ต้องถึง ${DAILY_MASTERY_PASS_PCT}%)</span>`;
    heroTitle = `ซ่อมจุดพลาด & สอบแก้ตัว Day ${todayDay}`;
    heroSub = `สูงสุด ${dayRec.bestPct}% — ระบบเก็บคำที่ผิดไว้ให้ทบทวนแล้ว สอบรอบนี้ให้ผ่าน ≥ ${DAILY_MASTERY_PASS_PCT}%!`;
    primaryBtnLabel = `📖 เรียนทบทวน & สอบแก้ตัว Day ${todayDay}`;
  }
  if (heroActionType === 'lesson' && ext.guidedDraft?.day === todayDay && !dayRec.passed) {
    primaryBtnLabel = `เรียนต่อ · Day ${todayDay} ขั้นที่ ${ext.guidedDraft.step + 1}/4`;
  }

  host.innerHTML = `
    <!-- Focus-First Single Primary Action Hero -->
    <div class="card-panel m1-hero ux-focus-hero" style="background:linear-gradient(135deg, rgba(0,122,255,0.10), rgba(124,58,237,0.08));border-color:rgba(0,122,255,0.28)">
      <div class="m1-hero-left">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <div class="m1-tag">🏠 วันนี้ · LV.${g.level} (${core.escapeHtml(g.rank?.th || 'ผู้เรียน')})</div>
          ${statusBadgeHtml}
        </div>
        <h2 style="margin:10px 0 6px">${core.escapeHtml(heroTitle)}</h2>
        <p class="m1-muted" style="margin:0 0 14px">${core.escapeHtml(heroSub)}</p>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
          <button type="button" class="btn-primary ux-primary-cta" id="td-start-15m">${core.escapeHtml(primaryBtnLabel)}</button>
          <button type="button" class="btn-primary" id="td-smart-flow" style="background:linear-gradient(135deg,#059669,#0d9488)">⚡ Smart Flow 15 นาที (ครบ 4 ทักษะ)</button>
          <button type="button" class="btn-secondary m1-ai-btn" id="td-go-live-call">📞 โทรคุยสด AI</button>
          <button type="button" class="btn-secondary" id="td-go-commute">🎧 หูฟังไร้จอ</button>
          <button type="button" class="btn-secondary" id="td-go-superapp">📱 แอปจีนจำลอง</button>
          <button type="button" class="btn-secondary" id="td-go-xhs">📕 เสี่ยวหงชู & ผ่าตัวจีน</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;align-items:center">
          <div class="m1-chip-row" role="group" aria-label="ระดับความเข้มข้น">
            <button type="button" class="m1-chip ${intensityLv === 1 ? 'active' : ''}" data-set-intensity="1">1x ปกติ</button>
            <button type="button" class="m1-chip ${intensityLv === 5 ? 'active' : ''}" data-set-intensity="5">🔥 5x เข้มข้น</button>
            <button type="button" class="m1-chip ${intensityLv === 10 ? 'active' : ''}" data-set-intensity="10">💀 10x โหดจัด</button>
          </div>
          <label class="m1-toggle-chip">
            <input type="checkbox" id="td-beginner-chk" ${beginnerOn ? 'checked' : ''}>
            <span>โหมดโฟกัสมือใหม่</span>
          </label>
          <label class="m1-toggle-chip">
            <input type="checkbox" id="td-large-hanzi-chk" ${largeHanziOn ? 'checked' : ''}>
            <span>ตัวจีนใหญ่พิเศษ</span>
          </label>
        </div>
      </div>
      <div class="m1-kpi-mini">
        <div><strong>🔥 ${g.streak || 0}</strong><span>Streak</span></div>
        <div><strong>${Math.min(30, stats90.total90Done)}/30</strong><span>ผ่าน ≥95% ใน Month 1</span></div>
        <div><strong>${totalDueCards}</strong><span>รอทวน</span></div>
      </div>
    </div>

    ${decayedDays.length > 0 && heroActionType !== 'decay' ? `
      <div class="card-panel" style="margin-top:12px;border-color:rgba(245,158,11,0.5);background:rgba(245,158,11,0.08)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <strong>🔔 เช็กความจำเสื่อมตามเวลา (${decayedDays.length} วัน)</strong>
            <div class="m1-muted" style="font-size:12.5px">ทำควิซด่วน 5 ข้อเพื่อยืนยันว่ายังจำได้ ≥ ${DAILY_MASTERY_PASS_PCT}%</div>
          </div>
          <div class="m1-chip-row">
            ${decayedDays.map(dd => `
              <button type="button" class="btn-primary m1-mini-btn" data-decay-day="${dd.day}" title="${core.escapeHtml(dd.reason)}">
                🔔 Day ${dd.day} (5 ข้อ)
              </button>
            `).join('')}
          </div>
        </div>
      </div>
    ` : ''}

    ${weakMemoryList.length > 0 ? `
      <div class="card-panel" style="margin-top:12px;border-color:rgba(139,92,246,0.42);background:rgba(139,92,246,0.06)">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <strong>🧠 สมุดจำจุดอ่อน AI (Closed-Loop Memory · ${weakMemoryList.length} รายการ)</strong>
            <div class="m1-muted" style="font-size:12.5px">คำที่คุณเคยออกเสียงเพี้ยนหรือกดดูโพยจากสายโทร/Shadowing — พูดให้ได้ ≥86% เพื่อปลดล็อก!</div>
          </div>
          <button type="button" class="btn-primary m1-mini-btn" id="td-mem-call" style="background:linear-gradient(135deg,#7c3aed,#059669)">📞 โทรซ้อมแก้จุดอ่อนกับครูหลิน</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
          ${weakMemoryList.map((w) => `
            <div style="display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:12px;background:var(--sys-surface,rgba(255,255,255,0.85));border:1px solid rgba(139,92,246,0.28);font-size:13px">
              <strong class="hanzi-font">${core.escapeHtml(w.hz)}</strong>
              <span style="opacity:0.75;font-size:11.5px">${w.lastScore || 70}%</span>
              <button type="button" class="m1-chip" style="padding:2px 6px;font-size:11px" data-mem-speak="${core.escapeHtml(w.hz)}" title="ฟังเสียง">🔊</button>
              <button type="button" class="m1-chip" style="padding:2px 6px;font-size:11px" data-mem-done="${core.escapeHtml(w.id || w.hz)}" title="จำได้แล้ว">✓</button>
            </div>
          `).join('')}
        </div>
      </div>
    ` : ''}

    <!-- Clean Segmented Hub Switcher (reduces visual clutter) -->
    <div class="ux-hub-tabs" role="tablist">
      <button type="button" class="m1-pill ${activeHubSection === 'practice' ? 'active' : ''}" data-hub-sec="practice">🔥 ฝึกทวน & สอบบอส</button>
      <button type="button" class="m1-pill ${activeHubSection === 'realworld' ? 'active' : ''}" data-hub-sec="realworld">🌏 ด่านโลกจริง ${rwp.certified ? '🏅' : ''}</button>
      <button type="button" class="m1-pill ${activeHubSection === 'tools' ? 'active' : ''}" data-hub-sec="tools">✨ เครื่องมือ AI & Arena</button>
    </div>

    ${activeHubSection === 'practice' ? `
      <div class="card-panel">
        <div class="m1-days-grid" style="grid-template-columns:repeat(auto-fit, minmax(220px, 1fr))">
          <div class="m1-day-card">
            <span class="m1-tag">🀄 Hanzi Bootcamp · 80 ตัว</span>
            <div style="font-weight:700;margin:6px 0 4px">ฝึกจำตัวอักษรจีนแบบเน้นๆ</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">เรียนทีละ 5 ตัวพร้อมภาพจำ ลากขีดจำมือ ควิซวนซ้ำตัวผิด แฟลชการ์ด FSRS และแยกตัวคล้าย</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-go-hanzi-master">🀄 เริ่มจำอักษรจีนเน้นๆ →</button>
          </div>

          <div class="m1-day-card">
            <span class="m1-tag">📈 Tone Pitch Coach</span>
            <div style="font-weight:700;margin:6px 0 4px">กราฟวรรณยุกต์สด + โค้ชแก้สำเนียง</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">วาดเส้นเสียงทับเจ้าของภาษา พร้อมแนะนำตำแหน่งลิ้น พ่นลม และกฎผันเสียงละเอียด</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-go-tone-coach-card">📈 เปิดโค้ชตรวจเสียง →</button>
          </div>

          <div class="m1-day-card">
            <span class="m1-tag">🔁 Shadowing 3 รอบ</span>
            <div style="font-weight:700;margin:6px 0 4px">ฟัง → พูดทับเสียง → ปิดตาพูดเอง</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">ฝึกครบ 3 รอบต่อประโยคให้ปากจำจังหวะภาษาจีนอัตโนมัติ</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-go-shadow3">🔁 เริ่ม Shadowing 3 รอบ →</button>
          </div>

          <div class="m1-day-card">
            <span class="m1-tag">🎧 Hands-Free Loop</span>
            <div style="font-weight:700;margin:6px 0 4px">ฟังวนตอนเดินทาง / อาบน้ำ</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">เล่นวนอัตโนมัติ: จีนปกติ → เว้น 3 วิพูดตาม → จีนช้า 0.75x</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-go-audioloop">🎧 เปิดเครื่องเล่นฟังวน →</button>
          </div>

          <div class="m1-day-card">
            <span class="m1-tag">⚡ Reflex 4s</span>
            <div style="font-weight:700;margin:6px 0 4px">พูดสวนกลับไวใน 4 วินาที</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">ฝึกสมองสั่งปากพูดภาษาจีนทันทีก่อนหมดเวลา แก้อาการคิดช้าอ้ำอึ้ง</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-go-reflex">⚡ เริ่มซ้อมพูดไว 4 วิ →</button>
          </div>

          <div class="m1-day-card">
            <span class="m1-tag">💪 Endless Drill</span>
            <div style="font-weight:700;margin:6px 0 4px">สนามซ้อมขยี้จุดอ่อน 4 ท่า</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">ดึงคำที่เคยผิดมาวนยำ: ฟังเร็ว · พิมพ์พินอิน · พูดไมค์ · แปลไว</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-go-weakness">💪 ลุยขยี้จุดอ่อน →</button>
          </div>

          <div class="m1-day-card">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="m1-tag">🧠 Quiz-FSRS</span>
              <strong>${totalDueCards > 0 ? `${totalDueCards} รอทวน` : 'เคลียร์ครบ ✨'}</strong>
            </div>
            <div style="font-weight:700;margin:6px 0 4px">ทวนคำสะสมแบบสอบจริงก่อนเฉลย</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">คำจากบทเรียนที่สอบผ่านจะถูกป้อนเข้า FSRS อัตโนมัติ</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${dueM1Fsrs.length > 0 ? `<button type="button" class="btn-primary m1-mini-btn" id="td-go-m1fsrs">🧠 ทวนบทเรียน (${dueM1Fsrs.length})</button>` : ''}
              <button type="button" class="btn-secondary m1-mini-btn" id="td-go-srs">🔄 คลัง FSRS (${dueVocabSrs})</button>
              <button type="button" class="btn-secondary m1-mini-btn" id="td-go-bedtime">🌙 ก่อนนอน 3 นาที</button>
            </div>
          </div>

          <div class="m1-day-card">
            <span class="m1-tag">🐉 12 Weekly Bosses ≥95%</span>
            <div style="font-weight:700;margin:6px 0 4px">สอบใหญ่บอสสะสมทุกสัปดาห์</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:8px">ยำรวมข้อสอบสะสมพร้อมชี้เป้าวันที่ลืม</div>
            <div class="m1-chip-row">
              ${WEEKLY_BOSS_DAYS.map(cp => {
                const ok = isWeeklyBossPassed(cp, ext);
                const unlocked = todayDay >= cp || ok || pendingBoss === cp;
                return `<button type="button" class="m1-chip ${ok ? 'active' : ''}" data-boss-cp="${cp}" ${unlocked ? '' : 'disabled title="สอบผ่านให้ถึง Day ' + cp + ' ก่อน"'}>${ok ? '✅' : '🐉'} W${Math.ceil(cp / 7)}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    ` : activeHubSection === 'realworld' ? `
      <div class="card-panel">
        <div style="margin-bottom:10px">
          <h3 style="margin:0">🌏 ด่านโลกจริง: ใช้ได้นอกตำรา ${rwp.certified ? '<span class="m1-status-pill pass">🏅 Real-World Certified</span>' : ''}</h3>
          <div class="m1-muted" style="font-size:12.5px">ไม่มีสคริปต์ · ความเร็วคนจีนจริง · พลิกแพลงประโยค · เขียนจากความจำล้วน</div>
        </div>
        <div class="m1-days-grid" style="grid-template-columns:repeat(auto-fit, minmax(220px, 1fr))">
          <div class="m1-day-card ${rwp.unscripted ? 'done' : ''}">
            <span class="m1-tag">🗣️ พูดสดไร้สคริปต์</span>
            <div style="font-weight:700;margin:6px 0 4px">พูดตามสถานการณ์ ไม่มีตัวจีนให้ดู</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">สั่งชานม ถามราคา ถามทาง — ต้องสื่อใจความครบ ≥ 95%</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-rw-unscripted">${rwp.unscripted ? '✅ ' : ''}🗣️ เริ่มพูดสด →</button>
          </div>
          <div class="m1-day-card ${rwp.street === 3 ? 'done' : ''}">
            <span class="m1-tag">🎧 ฟังคนจีนพูดจริง · ${rwp.street}/3 ระดับ</span>
            <div style="font-weight:700;margin:6px 0 4px">เร็ว 1.2x + เสียงคาเฟ่/รถไฟใต้ดิน</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">3 ระดับความสมจริง ผ่านต้อง ≥ 90% (9/10 ข้อ)</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-rw-street">🎧 เลือกระดับฟัง →</button>
          </div>
          <div class="m1-day-card ${rwp.patterns >= 3 ? 'done' : ''}">
            <span class="m1-tag">🧩 พลิกแพลงประโยค · ${rwp.patterns}/${rwp.patternTotal}</span>
            <div style="font-weight:700;margin:6px 0 4px">โครงสร้างเดียว เปลี่ยนโจทย์รัวๆ 5 ข้อ</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">是/不是 · 有/没有 · 想/要/会 · 在 · 疑问词 · 很/太…了</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-rw-pattern">🧩 เข้าโรงฝึก →</button>
          </div>
          <div class="m1-day-card ${rwp.blindChars >= 10 ? 'done' : ''}">
            <span class="m1-tag">✍️ เขียนไร้รอยประ · ${rwp.blindChars} ตัว</span>
            <div style="font-weight:700;margin:6px 0 4px">เขียนตามคำบอก ไม่มีเส้นร่าง ไม่มีขีดใบ้</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">ลากขีดจากความจำ พลาดได้ไม่เกิน 1 ครั้งต่อตัว</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-rw-blind">✍️ เริ่มเขียนล้วน →</button>
          </div>
        </div>
      </div>
    ` : `
      <div class="card-panel">
        <div class="m1-days-grid" style="grid-template-columns:repeat(auto-fit, minmax(230px, 1fr))">
          <div class="m1-day-card">
            <span class="m1-tag">✨ Gemini Vision</span>
            <div style="font-weight:700;margin:6px 0 4px">สมุดคัดลายมือ + ครู AI ตรวจสัดส่วน</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">คัดตัวจีนด้วยนิ้ว/ปากกา/เมาส์ ส่งครู AI ให้เกรด S/A/B/C</div>
            <button type="button" class="btn-primary m1-mini-btn m1-ai-btn" id="td-go-copybook">✍️ เปิดสมุดคัดลายมือ →</button>
          </div>
          <div class="m1-day-card">
            <span class="m1-tag">🎵 C-Pop & Camera</span>
            <div style="font-weight:700;margin:6px 0 4px">แกะเพลงจีน & ถ่ายรูปแปลเมนูอาหาร</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">วางเนื้อเพลงแตะแปลทุกคำ หรือถ่ายรูปเมนูร้านจีน</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn-primary m1-mini-btn" id="td-go-lyrics">🎵 แกะเพลง</button>
              <button type="button" class="btn-secondary m1-mini-btn" id="td-go-snap">📸 ถ่ายรูปเมนู</button>
            </div>
          </div>
          <div class="m1-day-card">
            <span class="m1-tag">⚔️ Live Social</span>
            <div style="font-weight:700;margin:6px 0 4px">ห้องดวล 6 หลัก & ตีบอสมังกร</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">แข่งกับเพื่อนหรือรวมพลังตีบอสประจำสัปดาห์</div>
            <button type="button" class="btn-primary m1-mini-btn" id="td-go-arena">⚔️ เข้าสู่ Arena →</button>
          </div>
          <div class="m1-day-card">
            <span class="m1-tag">🗺️ ทางลัดเรียนเสริม</span>
            <div style="font-weight:700;margin:6px 0 4px">Skill Tree & Speak Studio AI</div>
            <div class="m1-muted" style="font-size:12px;margin-bottom:10px">20 คู่เสียง (${m1Stats.tonePairsDone}/20) · 64 ภาพจำ (${m1Stats.mnemonicsDone}/64)</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button type="button" class="btn-secondary m1-mini-btn" id="td-go-path">🗺️ Skill Tree</button>
              <button type="button" class="btn-secondary m1-mini-btn" id="td-go-speak">🎙️ Speak Studio</button>
            </div>
          </div>
        </div>
      </div>
    `}
  `;

  const redrawSelf = () => renderDailyContent(core, host);

  host.querySelectorAll('[data-hub-sec]').forEach(b => b.addEventListener('click', () => {
    activeHubSection = b.dataset.hubSec || 'practice';
    redrawSelf();
  }));

  host.querySelector('#td-start-15m')?.addEventListener('click', () => {
    if (heroActionType === 'boss' && pendingBoss) {
      renderWeeklyBossRunner(core, host, pendingBoss, {
        onPass: redrawSelf,
        onRepairDay: (dNum) => renderGuidedRunner(core, host, redrawSelf, { targetDay: dNum, bypassBossGate: true, skipFsrsGate: true }),
        onExit: redrawSelf
      });
      return;
    }
    if (heroActionType === 'fsrs') {
      renderFsrsQuizGate(core, host, { onCleared: redrawSelf, onExit: redrawSelf });
      return;
    }
    if (heroActionType === 'decay' && decayedDays.length > 0) {
      renderDecayReverifyRunner(core, host, decayedDays[0].day, redrawSelf);
      return;
    }
    renderGuidedRunner(core, host, redrawSelf, { targetDay: todayDay });
  });

  host.querySelectorAll('[data-decay-day]').forEach(b => b.addEventListener('click', () => {
    renderDecayReverifyRunner(core, host, Number(b.dataset.decayDay), redrawSelf);
  }));
  host.querySelector('#td-rw-unscripted')?.addEventListener('click', () => renderUnscriptedSpeakingRunner(core, host, redrawSelf));
  host.querySelector('#td-rw-street')?.addEventListener('click', () => renderStreetListeningRunner(core, host, redrawSelf));
  host.querySelector('#td-rw-pattern')?.addEventListener('click', () => renderPatternWorkshopRunner(core, host, redrawSelf));
  host.querySelector('#td-rw-blind')?.addEventListener('click', () => renderBlindDictationRunner(core, host, redrawSelf));
  host.querySelector('#td-smart-flow')?.addEventListener('click', async () => {
    const { renderSmartDailyFlowRunner } = await import('../platform/smart-daily-flow.js');
    renderSmartDailyFlowRunner(core, host, redrawSelf);
  });
  host.querySelector('#td-go-superapp')?.addEventListener('click', () => {
    core.switchTab('china-superapp');
  });
  host.querySelector('#td-go-commute')?.addEventListener('click', () => {
    window.__nihaoOpenSpeakSub = 'commute';
    core.switchTab('speak-studio');
  });
  host.querySelector('#td-go-xhs')?.addEventListener('click', () => {
    core.switchTab('china-immersive-hub');
  });
  host.querySelector('#td-mem-call')?.addEventListener('click', () => {
    renderLiveVoiceCallRunner(core, host, redrawSelf, {
      initialRoleId: 'tutor',
      missionNote: 'ครูหลินจะชวนคุยทบทวนคำที่คุณเคยติดในสมุดจำจุดอ่อน AI!'
    });
  });
  host.querySelectorAll('[data-mem-speak]').forEach((b) => {
    b.addEventListener('click', () => core.speak(b.dataset.memSpeak));
  });
  host.querySelectorAll('[data-mem-done]').forEach((b) => {
    b.addEventListener('click', () => {
      dismissAiWeakItem(core, b.dataset.memDone);
      redrawSelf();
    });
  });
  host.querySelector('#td-go-live-call')?.addEventListener('click', () => renderLiveVoiceCallRunner(core, host, redrawSelf));
  host.querySelector('#td-go-tone-coach')?.addEventListener('click', () => renderToneCoachRunner(core, host, redrawSelf));
  host.querySelector('#td-go-tone-coach-card')?.addEventListener('click', () => renderToneCoachRunner(core, host, redrawSelf));
  host.querySelector('#td-go-shadow3')?.addEventListener('click', () => renderShadowing3RoundRunner(core, host, redrawSelf));
  host.querySelector('#td-go-audioloop')?.addEventListener('click', () => renderAudioLoopRunner(core, host, redrawSelf));
  host.querySelector('#td-go-reflex')?.addEventListener('click', () => renderReflexSpeakingRunner(core, host, redrawSelf));
  host.querySelector('#td-go-weakness')?.addEventListener('click', () => renderWeaknessGrinder(core, host, redrawSelf));
  host.querySelectorAll('[data-boss-cp]').forEach(b => b.addEventListener('click', () => {
    const cp = Number(b.dataset.bossCp);
    renderWeeklyBossRunner(core, host, cp, {
      onPass: redrawSelf,
      onRepairDay: (dNum) => renderGuidedRunner(core, host, redrawSelf, { targetDay: dNum, bypassBossGate: true, skipFsrsGate: true }),
      onExit: redrawSelf
    });
  }));
  host.querySelector('#td-go-m1fsrs')?.addEventListener('click', () => {
    renderFsrsQuizGate(core, host, { onCleared: redrawSelf, onExit: redrawSelf });
  });
  host.querySelectorAll('[data-set-intensity]').forEach(b => b.addEventListener('click', () => {
    const lv = normalizeIntensity(b.dataset.setIntensity);
    core.setExt('month1', { intensity: lv }, { save: true });
    core.showToast(`ตั้งความเข้มข้นเป็น ${getIntensityConfig(lv).label} แล้ว!`);
    redrawSelf();
  }));
  host.querySelector('#td-open-dict')?.addEventListener('click', () => openQuickDict(core));
  host.querySelector('#td-beginner-chk')?.addEventListener('change', (e) => {
    toggleBeginnerMode(core, e.target.checked);
  });
  host.querySelector('#td-large-hanzi-chk')?.addEventListener('change', (e) => {
    setLargeHanziEnabled(e.target.checked);
    core.showToast(e.target.checked ? '🔍 เปิดโหมดตัวจีนใหญ่พิเศษแล้ว' : 'กลับสู่ขนาดตัวอักษรปกติแล้ว');
  });
  host.querySelector('#td-go-srs')?.addEventListener('click', () => {
    core.state.vocabMode = 'srs';
    core.switchTab('vocab');
  });
  host.querySelector('#td-go-bedtime')?.addEventListener('click', () => {
    renderBedtime3MinRunner(core, host, redrawSelf);
  });
  host.querySelector('#td-go-hanzi-master')?.addEventListener('click', () => core.switchTab('hanzi-master'));
  host.querySelector('#td-go-copybook')?.addEventListener('click', () => core.switchTab('copybook'));
  host.querySelector('#td-go-lyrics')?.addEventListener('click', () => {
    window.__nihaoOpenReadingSub = 'importer';
    core.switchTab('games-reading');
  });
  host.querySelector('#td-go-snap')?.addEventListener('click', () => {
    window.__nihaoOpenReadingSub = 'snap';
    core.switchTab('games-reading');
  });
  host.querySelector('#td-go-arena')?.addEventListener('click', () => core.switchTab('arena'));
  host.querySelector('#td-go-month1')?.addEventListener('click', () => core.switchTab('month1'));
  host.querySelector('#td-go-path')?.addEventListener('click', () => core.switchTab('lesson-path'));
  host.querySelector('#td-go-speak')?.addEventListener('click', () => core.switchTab('speak-studio'));
}
