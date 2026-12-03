const COURSE_SKILLS = {
  en: ['vocabulary', 'listening', 'speaking', 'grammar', 'writing'],
  ja: ['kana', 'vocabulary', 'grammar', 'listening', 'speaking']
};

const PHASES = [
  { id: 'foundation', min: 1, max: 30, th: 'Foundation · ปูพื้นฐาน', en: 'Foundation', focus: 'สร้างคลังคำและประโยคใช้จริง' },
  { id: 'build', min: 31, max: 60, th: 'Build · ต่อยอด', en: 'Build', focus: 'เชื่อมทักษะให้คล่องขึ้น' },
  { id: 'mastery', min: 61, max: 90, th: 'Mastery · ใช้งานจริง', en: 'Mastery', focus: 'ดึงความรู้ไปใช้ในสถานการณ์จริง' }
];

const clampDay = (day) => Math.max(1, Math.min(90, Math.round(Number(day) || 1)));
const asArray = (value) => Array.isArray(value) ? value.filter(Boolean) : [];

function getLessons(pack = {}) {
  const direct = asArray(pack.dayPlan30 || pack.raw?.dayPlan30);
  if (direct.length) return direct;
  return asArray(pack.units).flatMap((unit) => asArray(unit.lessons).map((lesson) => ({ ...lesson, unitId: unit.id, unitTitle: unit.title })));
}

function getUnit(pack = {}, day) {
  const units = asArray(pack.units);
  if (!units.length) return {};
  const phaseIndex = Math.min(2, Math.floor((day - 1) / 30));
  const start = Math.floor((phaseIndex * units.length) / 3);
  return units[Math.min(units.length - 1, start + ((day - 1) % Math.max(1, Math.ceil(units.length / 3))))] || units[0];
}

export function buildCourseDay({ course = 'en', pack = {}, day = 1 } = {}) {
  const cid = String(course || pack.course || 'en').toLowerCase();
  const normalizedDay = clampDay(day);
  const phase = PHASES.find((item) => normalizedDay >= item.min && normalizedDay <= item.max) || PHASES[0];
  const lessons = getLessons(pack);
  const lesson = lessons.length ? lessons[(normalizedDay - 1) % lessons.length] : {};
  const unit = getUnit(pack, normalizedDay);
  const skills = COURSE_SKILLS[cid] || COURSE_SKILLS.en;
  const isJa = cid === 'ja';
  const objective = lesson.title || unit.subtitle || (isJa ? 'คานะ คำศัพท์ และประโยคญี่ปุ่น' : 'คำศัพท์ ประโยค และการสื่อสารภาษาอังกฤษ');
  const steps = [
    { id: 'review', label: 'Review', th: 'ทบทวนของเก่า', skill: skills[0], minutes: 5 },
    { id: 'lesson', label: 'New lesson', th: 'บทเรียนใหม่', skill: lesson.focus || skills[1], minutes: 8 },
    { id: 'mission', label: 'Real-world mission', th: 'ภารกิจใช้จริง', skill: 'speaking', minutes: 5 },
    { id: 'gate', label: 'Mastery check', th: 'สอบผ่านประจำวัน', skill: 'grammar', minutes: 2 }
  ];
  return {
    course: cid,
    day: normalizedDay,
    phase: { ...phase },
    unit: { id: unit.id || '', num: unit.num || null, title: unit.title || '', level: unit.level || '' },
    lesson: { id: lesson.id || `day-${normalizedDay}`, title: lesson.title || objective, focus: lesson.focus || skills[0] },
    objective,
    skills,
    steps,
    gate: { passPct: 95, label: '≥95%', strict: true },
    progress: { completedDays: normalizedDay - 1, totalDays: 90, phaseDays: normalizedDay - phase.min + 1 }
  };
}

export function evaluateCourseMastery({ scores = [], passPct = 95, minItems = 1 } = {}) {
  const values = asArray(scores).map((value) => typeof value === 'object' ? (value.correct ? 100 : Number(value.score) || 0) : Number(value)).filter(Number.isFinite);
  const total = values.length;
  const correct = values.filter((value) => value >= 100).length;
  const pct = total ? Math.round(values.reduce((sum, value) => sum + Math.max(0, Math.min(100, value)), 0) / total) : 0;
  const passed = total >= Math.max(1, Number(minItems) || 1) && pct >= Number(passPct || 95);
  return { attempted: total, correct, total, pct, passPct: Number(passPct || 95), passed, nextUnlocked: passed };
}

export function computeCourseWeaknesses(attempts = [], skills = COURSE_SKILLS.en) {
  const safeSkills = asArray(skills).length ? asArray(skills) : COURSE_SKILLS.en;
  const buckets = Object.fromEntries(safeSkills.map((skill) => [skill, { skill, total: 0, correct: 0, score: 0 }]));
  for (const attempt of asArray(attempts)) {
    const skill = String(attempt?.skill || '').toLowerCase();
    if (!buckets[skill]) continue;
    const score = attempt?.correct ? 100 : Number(attempt?.score) || 0;
    buckets[skill].total += 1;
    buckets[skill].correct += score >= 100 ? 1 : 0;
    buckets[skill].score = Math.round(((buckets[skill].score * (buckets[skill].total - 1)) + Math.max(0, Math.min(100, score))) / buckets[skill].total);
  }
  const ranked = Object.values(buckets).sort((a, b) => ((a.total ? 0 : 1) - (b.total ? 0 : 1)) || (a.score - b.score) || (a.total - b.total) || a.skill.localeCompare(b.skill));
  const weakest = ranked.slice(0, 2).map((item) => item.skill);
  return { skills: ranked, weakest, strongest: ranked.slice(-2).reverse().map((item) => item.skill), recommendations: weakest.map((skill) => ({ skill, minutes: 8, reason: buckets[skill].total ? 'ทบทวนจากข้อที่พลาดล่าสุด' : 'เริ่มเก็บ baseline ของทักษะนี้' })) };
}

export function getCourseMissionPack(course = 'en', pack = {}, day = 1) {
  const cid = String(course || pack.course || 'en').toLowerCase();
  const roleplays = asArray(pack.roleplays);
  const prompts = asArray(pack.writingPrompts || pack.writingTargets || pack.raw?.writingPrompts || pack.raw?.writingTargets);
  const units = asArray(pack.units);
  const pool = [
    ...roleplays.map((item) => ({ id: item.id, kind: 'roleplay', title: item.title, description: asArray(item.goals).slice(0, 2).join(' · ') || 'ฝึกบทสนทนาในสถานการณ์จริง', route: 'speak-studio', cta: 'เปิดบทสนทนา' })),
    ...prompts.map((item) => ({ id: item.id, kind: 'writing', title: item.prompt, description: asArray(item.targetPhrases).slice(0, 3).join(' · ') || 'เขียนคำตอบสั้น ๆ แล้วตรวจจุดพลาด', route: 'speak-studio', cta: 'เปิด Writing Lab' })),
    ...units.map((item) => ({ id: item.id, kind: 'lesson', title: item.title, description: item.subtitle || 'ทบทวนบทเรียนของยูนิตนี้', route: 'lesson-path', cta: 'เปิดบทเรียน' }))
  ];
  const fallback = cid === 'ja' ? 'พูดประโยคญี่ปุ่นให้ครบ 3 ประโยคในสถานการณ์เดียวกัน' : 'พูดประโยคภาษาอังกฤษให้ครบ 3 ประโยคในสถานการณ์เดียวกัน';
  const start = pool.length ? (clampDay(day) - 1) % pool.length : 0;
  return Array.from({ length: Math.min(3, Math.max(1, pool.length || 1)) }, (_, index) => pool.length ? pool[(start + index) % pool.length] : ({ id: `${cid}-mission-${index + 1}`, kind: 'speaking', title: fallback, description: 'อัดเสียงหรือพิมพ์คำตอบเพื่อเก็บ mastery evidence', route: 'speak-studio', cta: 'เริ่มภารกิจ' }));
}

export { COURSE_SKILLS, PHASES };
