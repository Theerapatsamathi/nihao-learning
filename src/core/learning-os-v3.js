import { computeNextFsrs } from '../modules/srs-sm2.js';
import { getPronunciationCoach } from './pronunciation-coach.js';
import { build90DayCurriculum, getCourseExamPlan } from './learning-os.js';
import { computeCourseWeaknesses } from './course-parity.js';

export const LEARNING_OS_WAVES = [
  { id: 'course-studio', label: 'Course Studio', emoji: '🧱', route: 'lesson-path' },
  { id: 'skill-graph', label: 'Skill Graph', emoji: '🕸️', route: 'analytics' },
  { id: 'adaptive-fsrs', label: 'Adaptive FSRS 2.0', emoji: '🧠', route: 'vocab' },
  { id: 'ai-coach', label: 'AI Coach', emoji: '✨', route: 'speak-studio' },
  { id: 'pronunciation-lab', label: 'Pronunciation Lab', emoji: '🎙️', route: 'speak-studio' },
  { id: 'mission-world', label: 'Immersive Missions', emoji: '🌍', route: 'today' },
  { id: 'exam-certification', label: 'Exam & Certification', emoji: '🎓', route: 'mock' },
  { id: 'classroom-social', label: 'Classroom & Social', emoji: '👥', route: 'classroom' },
  { id: 'offline-sync', label: 'Offline & Sync', emoji: '📦', route: 'settings-plus' },
  { id: 'analytics-release', label: 'Analytics & Release', emoji: '📈', route: 'analytics' }
];

const labels = {
  kana: 'คานะ', vocabulary: 'คำศัพท์', listening: 'การฟัง', speaking: 'การพูด', grammar: 'ไวยากรณ์', writing: 'การเขียน'
};

const arr = (value) => Array.isArray(value) ? value.filter(Boolean) : [];

export function validateCourseStudioPack(pack = {}) {
  const issues = [];
  const warnings = [];
  const legacyZh = pack.course === 'zh' || (!pack.course && pack.raw?.DATA);
  const units = arr(pack.units);
  const lessons = units.flatMap((unit) => arr(unit.lessons));
  const vocab = arr(pack.vocab);
  const phrases = arr(pack.phrases);
  const grammar = arr(pack.grammar);
  const roleplays = arr(pack.roleplays);
  if (!pack.course && !legacyZh) issues.push('missing course id');
  if (units.length < 3 && !legacyZh) issues.push('need at least 3 units');
  if (lessons.length < 10 && !legacyZh) issues.push('need at least 10 lessons');
  if (!vocab.length) issues.push('missing vocabulary');
  if (!phrases.length) warnings.push('no phrase bank');
  if (!grammar.length) warnings.push('no grammar bank');
  if (roleplays.length < 3) warnings.push('mission bank is thin');
  if (legacyZh && !units.length) warnings.push('using legacy Mandarin curriculum adapter');
  const ids = new Set();
  for (const item of [...units, ...lessons, ...vocab, ...phrases, ...grammar, ...roleplays]) {
    if (!item?.id) issues.push('content item missing id');
    else if (ids.has(item.id)) issues.push(`duplicate id: ${item.id}`);
    else ids.add(item.id);
  }
  const effectiveCourse = pack.course || (legacyZh ? 'zh' : 'unknown');
  const curriculum = build90DayCurriculum({ course: effectiveCourse, pack });
  if (curriculum.length !== 90 || curriculum.some((day) => !day.objective)) issues.push('90-day curriculum incomplete');
  return {
    ok: issues.length === 0,
    course: effectiveCourse,
    issues: [...new Set(issues)],
    warnings: [...new Set(warnings)],
    metrics: { units: units.length, lessons: lessons.length, vocab: vocab.length, phrases: phrases.length, grammar: grammar.length, missions: roleplays.length, days: curriculum.length }
  };
}

export function buildSkillGraph({ course = 'en', pack = {}, attempts = [] } = {}) {
  const isJa = course === 'ja';
  const skills = isJa ? ['kana', 'vocabulary', 'grammar', 'listening', 'speaking'] : ['vocabulary', 'listening', 'speaking', 'grammar', 'writing'];
  const buckets = Object.fromEntries(skills.map((skill) => [skill, { total: 0, correct: 0 }]));
  for (const attempt of arr(attempts)) {
    const skill = String(attempt.skill || '').toLowerCase();
    if (!buckets[skill]) continue;
    buckets[skill].total += 1;
    if (attempt.correct || Number(attempt.score) >= 95) buckets[skill].correct += 1;
  }
  return skills.map((skill, index) => {
    const b = buckets[skill];
    const evidenceScore = b.total ? Math.round((b.correct / b.total) * 100) : 0;
    return {
      id: skill,
      label: labels[skill] || skill,
      emoji: ['📚', '🎧', '🗣️', '🧩', '✍️'][index] || '🔹',
      score: evidenceScore,
      evidence: b.total,
      status: b.total === 0 ? 'baseline' : evidenceScore >= 95 ? 'mastered' : evidenceScore >= 70 ? 'building' : 'repair',
      next: b.total === 0 ? 'เก็บ baseline' : evidenceScore >= 95 ? 'เพิ่มความยาก' : 'ทำ remedial drill'
    };
  });
}

export function scheduleAdaptiveFsrs({ entry = {}, rate = 'good', todayKey = '2026-01-01', course = 'en', skill = 'vocabulary' } = {}) {
  return { course, skill, ...computeNextFsrs(entry, rate, todayKey), scheduler: 'fsrs-2.0' };
}

export function gradePronunciationAttempt({ course = 'en', transcript = '', target = '' } = {}) {
  const coach = getPronunciationCoach(course);
  const base = coach.grade(transcript, target);
  const transcriptLength = String(transcript || '').trim().length;
  const targetLength = String(target || '').trim().length;
  const completeness = targetLength ? Math.min(1, transcriptLength / targetLength) : 0;
  return {
    ...base,
    score: Math.round((Number(base.score) * 0.8) + (completeness * 20)),
    focus: coach.focus,
    feedback: base.passed ? 'เสียงและคำตอบอยู่ในเกณฑ์ดี ลองเพิ่มความเป็นธรรมชาติ' : `โฟกัส: ${coach.focus || 'พูดให้ครบและชัดขึ้น'}`
  };
}

export function buildMissionWorld({ course = 'en', pack = {}, day = 1 } = {}) {
  const isJa = course === 'ja';
  const isZh = course === 'zh';
  const regions = isJa
    ? [{ id: 'tokyo', title: 'Tokyo Survival', emoji: '🗼', missions: ['Konbini', 'JR Station', 'Restaurant'] }, { id: 'work', title: 'Japanese Workplace', emoji: '🏢', missions: ['Self-introduction', 'Request politely', 'Schedule'] }]
    : isZh
      ? [{ id: 'beijing', title: 'Beijing Survival', emoji: '🏮', missions: ['Immigration', 'Didi', 'Restaurant'] }, { id: 'china-work', title: 'Chinese Workplace', emoji: '🏢', missions: ['WeChat', 'Meeting', 'Negotiation'] }]
      : [{ id: 'travel', title: 'Global Travel', emoji: '✈️', missions: ['Airport', 'Hotel', 'Restaurant'] }, { id: 'work', title: 'Workplace English', emoji: '💼', missions: ['Meeting', 'Follow-up', 'Present'] }];
  const curriculum = build90DayCurriculum({ course, pack });
  const current = curriculum[Math.max(0, Math.min(89, Number(day) - 1))] || curriculum[0];
  return { course, regions, currentDay: current?.day || 1, currentMission: current?.mission || null, unlockedRegions: regions.slice(0, current?.day > 30 ? regions.length : 1).map((r) => r.id) };
}

export function buildCertification({ course = 'en', pack = {}, day = 1, mastery = {} } = {}) {
  const exam = getCourseExamPlan({ course, pack, day });
  const passed = Boolean(mastery.passed && Number(mastery.pct) >= exam.passPct);
  return { id: `${course}-${exam.sourceId}-day-${day}`, course, title: exam.title, score: Number(mastery.pct) || 0, passPct: exam.passPct, passed, status: passed ? 'earned' : 'in-progress', issuedAt: passed ? (mastery.completedAt || new Date().toISOString()) : null };
}

export function buildLearningOsSnapshot({ course = 'en', pack = {}, slot = {}, online = true } = {}) {
  const parity = slot.ext?.month1?.courseProgress?.[course] || {};
  const attempts = arr(parity.attempts);
  const day = Math.max(1, Math.min(90, Number(parity.day) || 1));
  const graph = buildSkillGraph({ course, pack, attempts });
  const weakness = computeCourseWeaknesses(attempts, graph.map((item) => item.id));
  const world = buildMissionWorld({ course, pack, day });
  const certification = buildCertification({ course, pack, day, mastery: parity.lastMastery || {} });
  return {
    course, day, graph, weakness, world, certification,
    offline: { online: Boolean(online), pendingSync: Number(slot.pendingSync || 0), cached: Boolean(slot.offlinePackReady) },
    release: { cacheContract: 'nihao-cache-v48+', contentContract: 'course-pack-v3', tests: 'required' }
  };
}

export function makeLearningEvent({ course = 'en', type = 'unknown', payload = {}, at = Date.now() } = {}) {
  return { id: `${course}-${type}-${at}-${Math.random().toString(36).slice(2, 7)}`, course, type, payload, at };
}
