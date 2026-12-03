import './style.css';
import { LEARNING_OS_WAVES, validateCourseStudioPack, buildLearningOsSnapshot, gradePronunciationAttempt, makeLearningEvent } from '../../core/learning-os-v3.js';

const core = window.NihaoCore;

function renderLearningOs(host) {
  const course = core.activeCourse || 'zh';
  const pack = core.getActiveCourseData?.(course) || {};
  if (course !== 'zh' && !(pack.vocab || []).length && typeof core.ensureCoursePackLoaded === 'function') {
    host.innerHTML = `<div class="card-panel">กำลังโหลด Learning OS ของคอร์ส...</div>`;
    core.ensureCoursePackLoaded(course).then(() => renderLearningOs(host));
    return;
  }
  const slot = core.getCourseProgress?.(course) || {};
  const ext = slot.ext?.['learning-os'] || {};
  const report = validateCourseStudioPack(pack);
  const snapshot = buildLearningOsSnapshot({ course, pack, slot, online: typeof navigator === 'undefined' ? true : navigator.onLine });
  const rawWord = (pack.vocab || [])[0] || {};
  const currentWord = { script: rawWord.script || rawWord.hz || rawWord.word || (course === 'ja' ? 'こんにちは' : course === 'zh' ? '你好' : 'hello'), reading: rawWord.reading || rawWord.py || (course === 'ja' ? 'konnichiwa' : course === 'zh' ? 'nǐ hǎo' : 'həˈləʊ'), th: rawWord.th || rawWord.en || (course === 'ja' ? 'สวัสดี' : 'สวัสดี') };
  const pronunciation = gradePronunciationAttempt({ course, transcript: currentWord.script, target: currentWord.script });
  const waveStatus = (wave) => {
    if (wave.id === 'course-studio') return report.ok ? 'ready' : 'repair';
    if (wave.id === 'skill-graph') return snapshot.graph.some((x) => x.evidence) ? 'active' : 'baseline';
    if (wave.id === 'adaptive-fsrs') return snapshot.offline.cached ? 'offline ready' : 'active';
    if (wave.id === 'exam-certification') return snapshot.certification.passed ? 'earned' : 'in progress';
    return 'ready';
  };
  const statusClass = (status) => /repair|warning/i.test(status) ? 'warn' : '';

  host.innerHTML = `
    <div class="los-wrap">
      <section class="card-panel los-hero">
        <div class="m1-hero-left"><div class="m1-tag">🚀 Learning Platform 3.0 · ${course.toUpperCase()} Campus</div><h2>Learning OS Hub</h2><p class="m1-muted">รวมทุกเวฟของระบบไว้ในหน้าเดียว: หลักสูตร, skill graph, adaptive review, AI coach, missions, exam, classroom, offline และ release health</p><div class="los-actions"><button type="button" class="btn-primary" data-los-go="today">▶ ทำภารกิจวันนี้</button><button type="button" class="btn-secondary" data-los-go="lesson-path">เปิด Course Studio</button><button type="button" class="btn-secondary" data-los-go="mock">เปิด Exam Center</button></div></div>
        <div class="los-kpis"><div class="los-kpi"><strong>Day ${snapshot.day}/90</strong><span>Progress</span></div><div class="los-kpi"><strong>${snapshot.graph.filter((x) => x.status === 'mastered').length}/${snapshot.graph.length}</strong><span>Skills mastered</span></div><div class="los-kpi"><strong>${snapshot.weakness.weakest.slice(0, 1).map((x) => x.toUpperCase()).join('') || '—'}</strong><span>Focus next</span></div><div class="los-kpi"><strong>${snapshot.certification.score}%</strong><span>Latest gate</span></div></div>
      </section>

      <section class="card-panel"><div class="los-card-head"><div><h3>🧭 All Waves Control Center</h3><p class="m1-muted">ทุกการ์ดกดไปยัง feature ที่ทำงานจริงได้</p></div><span class="m1-tag">${LEARNING_OS_WAVES.length} waves</span></div><div class="los-wave-grid">${LEARNING_OS_WAVES.map((wave) => `<button type="button" class="los-wave" data-los-go="${core.escapeHtml(wave.route)}"><span class="los-wave-head"><span class="los-wave-emoji">${wave.emoji}</span><span class="los-wave-status ${statusClass(waveStatus(wave))}">${core.escapeHtml(waveStatus(wave))}</span></span><strong>${core.escapeHtml(wave.label)}</strong><small>เปิด ${core.escapeHtml(wave.route)}</small></button>`).join('')}</div></section>

      <div class="los-two-col"><section class="card-panel"><div class="los-card-head"><div><h3>🧱 Course Studio Contract</h3><p class="m1-muted">ตรวจความพร้อมของ CoursePack และหลักสูตร 90 วัน</p></div><span class="cp-gate-score">${report.ok ? 'READY' : 'REPAIR'}</span></div><div class="los-health">${Object.entries(report.metrics).map(([key, value]) => `<span class="los-health-chip">${key}: ${value}</span>`).join('')}</div>${report.issues.length ? `<div class="vq-warn" style="margin-top:12px">${report.issues.map((issue) => `⚠️ ${core.escapeHtml(issue)}`).join('<br>')}</div>` : '<div class="info-box" style="margin-top:12px">✅ schema, IDs, lessons และ 90-day curriculum ผ่านการตรวจ</div>'}</section><section class="card-panel"><div class="los-card-head"><div><h3>📦 Offline / Sync / Release</h3><p class="m1-muted">สุขภาพการใช้งานและ release contract</p></div></div><div class="los-health"><span class="los-health-chip ${snapshot.offline.online ? '' : 'warn'}">${snapshot.offline.online ? '● online' : '○ offline'}</span><span class="los-health-chip">cache v48+</span><span class="los-health-chip">${snapshot.offline.cached ? 'course pack cached' : 'cache not primed'}</span></div><div class="los-actions"><button type="button" class="btn-secondary m1-mini-btn" data-los-go="settings-plus">จัดการ Offline</button><button type="button" class="btn-secondary m1-mini-btn" data-los-sync>🔄 บันทึก event</button></div></section></div>

      <section class="card-panel"><div class="los-card-head"><div><h3>🕸️ Skill Graph & Adaptive FSRS 2.0</h3><p class="m1-muted">ระบบจะขยับ review ตาม evidence ของคอร์ส ${course.toUpperCase()}</p></div><button type="button" class="btn-secondary m1-mini-btn" data-los-go="vocab">เปิด Review</button></div><div class="los-skill-grid">${snapshot.graph.map((skill) => `<article class="los-skill"><div class="los-skill-top"><span>${skill.emoji}</span><span class="los-score">${skill.evidence ? `${skill.score}%` : '—'}</span></div><strong>${core.escapeHtml(skill.label)}</strong><small>${skill.evidence} evidence · ${core.escapeHtml(skill.next)}</small><div class="los-bar"><i style="width:${skill.score}%"></i></div></article>`).join('')}</div></section>

      <div class="los-two-col"><section class="card-panel"><div class="los-card-head"><div><h3>🌍 Immersive Mission World</h3><p class="m1-muted">${snapshot.world.regions.length} regions · current mission Day ${snapshot.world.currentDay}</p></div><button type="button" class="btn-primary m1-mini-btn" data-los-go="speak-studio">เริ่ม Mission</button></div><div class="los-mission" style="margin-top:12px"><div class="los-mission-icon">${snapshot.world.currentMission?.kind === 'roleplay' ? '🗣️' : '🎯'}</div><div><h4>${core.escapeHtml(snapshot.world.currentMission?.title || 'เลือกภารกิจจาก Today Hub')}</h4><p>${core.escapeHtml(snapshot.world.currentMission?.description || 'ทำ mission แล้วส่ง evidence เข้า mastery')}</p></div></div><div class="los-region-grid">${snapshot.world.regions.map((region) => `<div class="los-region"><strong>${region.emoji} ${core.escapeHtml(region.title)}</strong><small>${region.missions.map((item) => core.escapeHtml(item)).join(' · ')}</small></div>`).join('')}</div></section><section class="card-panel"><div class="los-card-head"><div><h3>🎙️ Pronunciation Lab</h3><p class="m1-muted">${core.escapeHtml(pronunciation.focus || 'course-specific speaking focus')}</p></div><span class="cp-gate-score">${pronunciation.score}%</span></div><div class="los-mission" style="margin-top:12px"><div class="los-mission-icon">🔊</div><div><h4>${core.escapeHtml(currentWord.script)}</h4><p>${core.escapeHtml(currentWord.reading || '')} · ${core.escapeHtml(currentWord.th || currentWord.en || '')}</p><button type="button" class="btn-secondary m1-mini-btn" data-los-speak>ฟังตัวอย่าง</button></div></div></section></div>

      <section class="card-panel"><div class="los-card-head"><div><h3>🎓 Exam & Certification</h3><p class="m1-muted">${core.escapeHtml(snapshot.certification.title)} · gate ≥${snapshot.certification.passPct}%</p></div><button type="button" class="btn-primary m1-mini-btn" data-los-go="mock">เปิด Exam Center</button></div><div class="los-cert" style="margin-top:12px"><div><strong>${snapshot.certification.passed ? '🏆 Certificate earned' : '🧪 Checkpoint in progress'}</strong><span>${snapshot.certification.passed ? 'ผ่าน mastery gate แล้ว' : 'ทำข้อสอบและเก็บ evidence ให้ถึงเกณฑ์'}</span></div><strong>${snapshot.certification.score}%</strong></div><div class="los-actions"><button type="button" class="btn-secondary m1-mini-btn" data-los-go="classroom">ส่งงานให้ Classroom</button><button type="button" class="btn-secondary m1-mini-btn" data-los-go="arena">เข้าร่วม Social challenge</button></div></section>
    </div>
  `;

  host.querySelectorAll('[data-los-go]').forEach((button) => button.addEventListener('click', () => core.switchTab(button.dataset.losGo)));
  host.querySelector('[data-los-speak]')?.addEventListener('click', () => core.speak(currentWord.script));
  host.querySelector('[data-los-sync]')?.addEventListener('click', () => {
    const event = makeLearningEvent({ course, type: 'learning-os-hub-opened', payload: { day: snapshot.day, waves: LEARNING_OS_WAVES.length } });
    if (typeof core.recordLearningEvent === 'function') core.recordLearningEvent(event);
    else core.setExt?.('learning-os', { lastEvent: event }, { save: false, reason: 'learning-os-event' });
    core.showToast?.('บันทึก event ของ Learning OS แล้ว', '', false);
  });
  if (ext.lastEvent?.type === 'learning-os-hub-opened') host.querySelector('[data-los-sync]')?.setAttribute('title', 'มี event ล่าสุดแล้ว');
}

if (core?.registerTab) {
  core.registerTab({
    id: 'learning-os', label: '🚀 Learning OS 3.0', title: '🚀 Learning OS 3.0 · Language Campus', desc: 'ศูนย์ควบคุม Course Studio, Skill Graph, Adaptive FSRS, AI Coach, Missions, Exam, Classroom, Offline และ Release Health', emoji: '🚀', iconClass: 'icon-purple', badge: '3.0', section: 'home', sectionTitle: '🏠 เริ่มเรียนวันนี้', render: renderLearningOs
  });
  core.on?.('course', () => { const host = document.getElementById('feature-host-learning-os'); if (host && core.state?.activeTab === 'learning-os') renderLearningOs(host); });
}

export { renderLearningOs };
