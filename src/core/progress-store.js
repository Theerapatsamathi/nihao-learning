import { SUPPORTED_COURSES, normalizeCourseId } from './lexeme.js';

export function defaultCourseProgress() {
  return {
    initials: [],
    finals: [],
    writing: [],
    dayScores: {},
    dayChecks: {},
    drillCorrect: 0,
    bestQuiz: null,
    bonusXp: 0,
    mistakes: [],
    srs: {},
    speedBest: 0,
    rainBest: 0,
    vocabLearned: {},
    vocabGoal: 100,
    vocabMilestones: {},
    vocabMistakes: [],
    vocabQuizCount: 0,
    vocabSrs: {},
    vocabMatchBest: 0,
    vocabRainBest: 0,
    vocabStarred: [],
    vocabNotes: {},
    ext: {}
  };
}

export function normalizeCourseProgress(raw = {}) {
  const c = defaultCourseProgress();
  if (!raw || typeof raw !== 'object') return c;
  c.initials = Array.isArray(raw.initials) ? raw.initials : c.initials;
  c.finals = Array.isArray(raw.finals) ? raw.finals : c.finals;
  c.writing = Array.isArray(raw.writing) ? raw.writing : c.writing;
  c.dayScores = raw.dayScores && typeof raw.dayScores === 'object' ? raw.dayScores : c.dayScores;
  c.dayChecks = raw.dayChecks && typeof raw.dayChecks === 'object' ? raw.dayChecks : c.dayChecks;
  c.drillCorrect = Number.isInteger(raw.drillCorrect) ? raw.drillCorrect : c.drillCorrect;
  c.bestQuiz = Number.isInteger(raw.bestQuiz) ? raw.bestQuiz : c.bestQuiz;
  c.bonusXp = Number.isInteger(raw.bonusXp) ? raw.bonusXp : c.bonusXp;
  c.mistakes = Array.isArray(raw.mistakes) ? raw.mistakes : c.mistakes;
  c.srs = raw.srs && typeof raw.srs === 'object' ? raw.srs : c.srs;
  c.speedBest = Number.isInteger(raw.speedBest) ? raw.speedBest : c.speedBest;
  c.rainBest = Number.isInteger(raw.rainBest) ? raw.rainBest : c.rainBest;
  c.vocabLearned = raw.vocabLearned && typeof raw.vocabLearned === 'object' ? raw.vocabLearned : c.vocabLearned;
  c.vocabGoal = Number.isInteger(raw.vocabGoal) && raw.vocabGoal >= 10 ? raw.vocabGoal : c.vocabGoal;
  c.vocabMilestones = raw.vocabMilestones && typeof raw.vocabMilestones === 'object' ? raw.vocabMilestones : c.vocabMilestones;
  c.vocabMistakes = Array.isArray(raw.vocabMistakes) ? raw.vocabMistakes : c.vocabMistakes;
  c.vocabQuizCount = Number.isInteger(raw.vocabQuizCount) ? raw.vocabQuizCount : c.vocabQuizCount;
  c.vocabSrs = raw.vocabSrs && typeof raw.vocabSrs === 'object' ? raw.vocabSrs : c.vocabSrs;
  c.vocabMatchBest = Number.isInteger(raw.vocabMatchBest) ? raw.vocabMatchBest : c.vocabMatchBest;
  c.vocabRainBest = Number.isInteger(raw.vocabRainBest) ? raw.vocabRainBest : c.vocabRainBest;
  c.vocabStarred = Array.isArray(raw.vocabStarred) ? raw.vocabStarred : c.vocabStarred;
  c.vocabNotes = raw.vocabNotes && typeof raw.vocabNotes === 'object' ? raw.vocabNotes : c.vocabNotes;
  c.ext = raw.ext && typeof raw.ext === 'object' && !Array.isArray(raw.ext) ? raw.ext : c.ext;
  return c;
}

function defaultProgress() {
  return {
    ...defaultCourseProgress(),
    activity: {},
    daily: null,
    ownedItems: [],
    equipped: {},
    spentCoins: 0,
    streakFreezes: 0,
    frozenDays: [],
    activeCourse: 'zh',
    courses: {
      zh: defaultCourseProgress(),
      en: defaultCourseProgress(),
      ja: defaultCourseProgress()
    }
  };
}

function normalize(raw = {}) {
  const p = defaultProgress();
  if (!raw || typeof raw !== 'object') return p;

  // Normalize root fields (legacy Mandarin root + global shared stats)
  const rootCourse = normalizeCourseProgress(raw);
  Object.assign(p, rootCourse);

  p.activity = raw.activity && typeof raw.activity === 'object' ? raw.activity : p.activity;
  p.daily = raw.daily && typeof raw.daily === 'object' ? raw.daily : p.daily;
  p.ownedItems = Array.isArray(raw.ownedItems) ? raw.ownedItems : p.ownedItems;
  p.equipped = raw.equipped && typeof raw.equipped === 'object' ? raw.equipped : p.equipped;
  p.spentCoins = Number.isInteger(raw.spentCoins) ? raw.spentCoins : p.spentCoins;
  p.streakFreezes = Number.isInteger(raw.streakFreezes) && raw.streakFreezes >= 0 ? raw.streakFreezes : p.streakFreezes;
  p.frozenDays = Array.isArray(raw.frozenDays) ? raw.frozenDays : p.frozenDays;
  p.activeCourse = normalizeCourseId(raw.activeCourse || 'zh');

  // Auto-migrate existing Mandarin root state into `courses.zh` seamlessly if `courses.zh` wasn't initialized yet
  const rawCourses = raw.courses && typeof raw.courses === 'object' ? raw.courses : {};
  p.courses = {};
  for (const cid of SUPPORTED_COURSES) {
    if (cid === 'zh') {
      const hasExplicitZh = rawCourses.zh && typeof rawCourses.zh === 'object';
      p.courses.zh = hasExplicitZh ? normalizeCourseProgress({ ...rootCourse, ...rawCourses.zh }) : normalizeCourseProgress(rootCourse);
    } else {
      p.courses[cid] = normalizeCourseProgress(rawCourses[cid] || {});
    }
  }
  return p;
}

const COURSE_SCOPED_KEYS = Object.keys(defaultCourseProgress());

/**
 * Snapshots the active course's root-mirrored fields into `progress.courses[courseId]`
 * and optionally hydrates another course onto root or returns its scoped state.
 */
export function syncRootToCourseSlot(progress, courseId = progress?.activeCourse || 'zh') {
  if (!progress || typeof progress !== 'object') return;
  const cid = normalizeCourseId(courseId);
  if (!progress.courses || typeof progress.courses !== 'object') progress.courses = {};
  if (cid === 'zh') {
    const snap = {};
    for (const k of COURSE_SCOPED_KEYS) snap[k] = progress[k];
    progress.courses.zh = normalizeCourseProgress(snap);
  } else if (!progress.courses[cid]) {
    progress.courses[cid] = defaultCourseProgress();
  }
}

export function getCourseProgress(progress, courseId = progress?.activeCourse || 'zh') {
  if (!progress || typeof progress !== 'object') return defaultCourseProgress();
  const cid = normalizeCourseId(courseId);
  if (!progress.courses || typeof progress.courses !== 'object') {
    progress.courses = { zh: normalizeCourseProgress(progress), en: defaultCourseProgress(), ja: defaultCourseProgress() };
  }
  if (!progress.courses[cid]) {
    progress.courses[cid] = cid === 'zh' ? normalizeCourseProgress(progress) : defaultCourseProgress();
  }
  // Keep `zh` course slot live-linked with root fields so legacy code mutating `state.progress.*` stays in sync
  if (cid === 'zh') {
    progress.courses.zh.ext = progress.ext;
    progress.courses.zh.vocabSrs = progress.vocabSrs;
    progress.courses.zh.vocabLearned = progress.vocabLearned;
    progress.courses.zh.dayScores = progress.dayScores;
    progress.courses.zh.dayChecks = progress.dayChecks;
    progress.courses.zh.mistakes = progress.mistakes;
  }
  return progress.courses[cid];
}

export function createProgressStore({ storageKey, todayKey }) {
  const ensureTodayDaily = (progress) => {
    const tk = todayKey();
    if (!progress.daily || progress.daily.date !== tk) {
      progress.daily = { date: tk, drills: 0, writes: 0, srs: 0, claimed: [] };
    }
    return progress.daily;
  };
  const load = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || localStorage.getItem('nihao-level1-v1') || '{}');
      const p = normalize(raw);
      ensureTodayDaily(p);
      return p;
    } catch {
      const p = defaultProgress();
      ensureTodayDaily(p);
      return p;
    }
  };
  const persist = (progress) => {
    try {
      syncRootToCourseSlot(progress, 'zh');
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {
      /* storage errors are non-fatal */
    }
  };
  return { load, persist, ensureTodayDaily, normalize };
}
