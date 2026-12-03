import { buildCourseDay, computeCourseWeaknesses, getCourseMissionPack } from './course-parity.js';

const asArray = (value) => Array.isArray(value) ? value.filter(Boolean) : [];
const clampDay = (day) => Math.max(1, Math.min(90, Math.round(Number(day) || 1)));

function contentPool(pack = {}) {
  return [
    ...asArray(pack.vocab).map((item) => ({ id: item.id, type: 'vocabulary', label: item.script || item.word || item.id })),
    ...asArray(pack.phrases).map((item) => ({ id: item.id, type: 'phrase', label: item.script || item.id })),
    ...asArray(pack.grammar).map((item) => ({ id: item.id, type: 'grammar', label: item.title || item.id })),
    ...asArray(pack.shadowing || pack.raw?.shadowing).map((item) => ({ id: item.id, type: 'shadowing', label: item.script || item.title || item.id }))
  ];
}

export function build90DayCurriculum({ course = 'en', pack = {} } = {}) {
  const pool = contentPool(pack);
  return Array.from({ length: 90 }, (_, index) => {
    const day = index + 1;
    const plan = buildCourseDay({ course, pack, day });
    const windowSize = day <= 30 ? 4 : day <= 60 ? 6 : 8;
    const content = pool.length
      ? Array.from({ length: Math.min(windowSize, pool.length) }, (_, offset) => pool[(index * 2 + offset) % pool.length])
      : [];
    return {
      ...plan,
      checkpoint: day % 7 === 0 || day === 30 || day === 60 || day === 90,
      reviewMinutes: day <= 30 ? 5 : day <= 60 ? 8 : 10,
      content,
      mission: getCourseMissionPack(course, pack, day)[0] || null
    };
  });
}

export function summarizeCourseLearning({ course = 'en', pack = {}, slot = {} } = {}) {
  const day = clampDay(slot?.courseProgress?.[course]?.day || slot?.day || 1);
  const parity = slot?.courseProgress?.[course] || slot || {};
  const attempts = asArray(parity.attempts);
  const plan = buildCourseDay({ course, pack, day });
  const weakness = computeCourseWeaknesses(attempts, plan.skills);
  const passed = attempts.filter((item) => item?.correct || Number(item?.score) >= 95).length;
  const accuracy = attempts.length ? Math.round((attempts.filter((item) => item?.correct || Number(item?.score) >= 100).length / attempts.length) * 100) : 0;
  return {
    course,
    day,
    phase: plan.phase,
    objective: plan.objective,
    attempts: attempts.length,
    passedAttempts: passed,
    accuracy,
    weakness,
    dueCount: Number(parity.dueCount || 0),
    lastMastery: parity.lastMastery || null,
    completedPct: Math.round(((day - 1) / 90) * 100)
  };
}

export function getCourseExamPlan({ course = 'en', pack = {}, day = 1 } = {}) {
  const cid = String(course || 'en').toLowerCase();
  const exams = pack.exams || pack.raw?.exams || {};
  const examKeys = Object.keys(exams);
  const selected = cid === 'ja' ? (day <= 45 ? exams.n5 : exams.n4) : null;
  return {
    course: cid,
    title: selected?.title || (cid === 'en' ? (day <= 45 ? 'CEFR A1/A2 Checkpoint' : 'CEFR B1 Checkpoint') : 'HSK Checkpoint'),
    sourceId: selected?.id || examKeys[0] || `${cid}-checkpoint`,
    passPct: 95,
    questionCount: selected?.questions?.length || Math.min(10, Math.max(5, day <= 30 ? 5 : 10)),
    route: 'mock'
  };
}

export { clampDay };
