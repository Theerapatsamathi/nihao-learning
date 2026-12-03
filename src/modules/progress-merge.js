/**
 * Pure cloud progress merging utilities with per-item timestamp resolution
 * and multi-course (`courses.zh`, `courses.en`, `courses.ja`) isolated state merging.
 */

import { SUPPORTED_COURSES, normalizeCourseId } from '../core/lexeme.js';

export function mergeTimestampedMap(localMap, cloudMap, fallbackScore) {
  const out = {};
  const keys = new Set([
    ...Object.keys(localMap || {}),
    ...Object.keys(cloudMap || {})
  ]);
  for (const k of keys) {
    const a = localMap ? localMap[k] : null;
    const b = cloudMap ? cloudMap[k] : null;
    if (!a) { out[k] = b; continue; }
    if (!b) { out[k] = a; continue; }
    const tsA = Number(a.updatedAt || 0);
    const tsB = Number(b.updatedAt || 0);
    if (tsA !== tsB) {
      out[k] = tsA > tsB ? a : b;
    } else {
      out[k] = fallbackScore(a) >= fallbackScore(b) ? a : b;
    }
  }
  return out;
}

export function mergeMaxNumMap(localMap, cloudMap) {
  const out = {};
  const keys = new Set([
    ...Object.keys(localMap || {}),
    ...Object.keys(cloudMap || {})
  ]);
  for (const k of keys) {
    out[k] = Math.max(Number(localMap?.[k] || 0), Number(cloudMap?.[k] || 0));
  }
  return out;
}

const uniqArr = (a, b) => [...new Set([...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])])];

function mergeCourseParityProgress(local = {}, cloud = {}) {
  const out = { ...local, ...cloud };
  out.day = Math.max(Number(local.day) || 1, Number(cloud.day) || 1);
  const attempts = [...(Array.isArray(local.attempts) ? local.attempts : []), ...(Array.isArray(cloud.attempts) ? cloud.attempts : [])];
  const seen = new Map();
  attempts.forEach((item, index) => {
    if (!item || typeof item !== 'object') return;
    const key = item.id || `${item.itemId || item.skill || 'attempt'}-${item.createdAt || index}`;
    seen.set(key, item);
  });
  out.attempts = Array.from(seen.values()).slice(-120);
  const a = local.lastMastery || {};
  const b = cloud.lastMastery || {};
  out.lastMastery = (Number(b.completedAt) || 0) >= (Number(a.completedAt) || 0) ? { ...a, ...b } : { ...b, ...a };
  return out;
}

function mergeExtObject(localExt = {}, cloudExt = {}) {
  const mergedExt = mergeTimestampedMap(localExt, cloudExt, () => 0);
  if (localExt?.month1 || cloudExt?.month1) {
    const mLocal = localExt?.month1 || {};
    const mCloud = cloudExt?.month1 || {};
    const mergedM1 = { ...(mergedExt.month1 || {}) };
    mergedM1.doneDays = uniqArr(mLocal.doneDays, mCloud.doneDays);
    mergedM1.tonePairsDone = uniqArr(mLocal.tonePairsDone, mCloud.tonePairsDone);
    mergedM1.mnemonicsDone = uniqArr(mLocal.mnemonicsDone, mCloud.mnemonicsDone);
    mergedM1.survivalDone = uniqArr(mLocal.survivalDone, mCloud.survivalDone);
    if (mLocal.dayMastery || mCloud.dayMastery) {
      const dm = {};
      const allDays = new Set([
        ...Object.keys(mLocal.dayMastery || {}),
        ...Object.keys(mCloud.dayMastery || {})
      ]);
      for (const k of allDays) {
        const a = mLocal.dayMastery?.[k] || {};
        const b = mCloud.dayMastery?.[k] || {};
        const newer = (Number(b.updatedAt) || 0) >= (Number(a.updatedAt) || 0) ? b : a;
        const bestPct = Math.max(Number(a.bestPct) || 0, Number(b.bestPct) || 0);
        dm[k] = {
          ...a,
          ...b,
          ...newer,
          bestPct,
          attempts: Math.max(Number(a.attempts) || 0, Number(b.attempts) || 0),
          verifyTier: Math.max(Number(a.verifyTier) || 0, Number(b.verifyTier) || 0),
          passed: Boolean(a.passed || b.passed) && bestPct >= 95
        };
      }
      mergedM1.dayMastery = dm;
    }
    if (mLocal.weeklyBoss || mCloud.weeklyBoss) {
      const wb = {};
      const bossKeys = new Set([
        ...Object.keys(mLocal.weeklyBoss || {}),
        ...Object.keys(mCloud.weeklyBoss || {})
      ]);
      for (const k of bossKeys) {
        const a = mLocal.weeklyBoss?.[k] || {};
        const b = mCloud.weeklyBoss?.[k] || {};
        const bestPct = Math.max(Number(a.bestPct) || 0, Number(b.bestPct) || 0);
        wb[k] = {
          ...a,
          ...b,
          bestPct,
          attempts: Math.max(Number(a.attempts) || 0, Number(b.attempts) || 0),
          passed: Boolean(a.passed || b.passed) && bestPct >= 95
        };
      }
      mergedM1.weeklyBoss = wb;
    }
    if (mLocal.fsrsDeck || mCloud.fsrsDeck) {
      mergedM1.fsrsDeck = mergeTimestampedMap(
        mLocal.fsrsDeck || {},
        mCloud.fsrsDeck || {},
        (x) => (x?.srs?.reviews || 0) * 10 + (x?.srs?.step || 0)
      );
    }
    if (mLocal.realWorld || mCloud.realWorld) {
      const a = mLocal.realWorld || {};
      const b = mCloud.realWorld || {};
      const rw = { blindChars: uniqArr(a.blindChars, b.blindChars) };
      for (const kind of ['unscripted', 'street', 'pattern', 'blind']) {
        const ka = a[kind] || {};
        const kb = b[kind] || {};
        const out = {};
        for (const key of new Set([...Object.keys(ka), ...Object.keys(kb)])) {
          const ra = ka[key] || {};
          const rb = kb[key] || {};
          const newer = (Number(rb.updatedAt) || 0) >= (Number(ra.updatedAt) || 0) ? rb : ra;
          out[key] = {
            ...ra,
            ...rb,
            ...newer,
            bestPct: Math.max(Number(ra.bestPct) || 0, Number(rb.bestPct) || 0),
            attempts: Math.max(Number(ra.attempts) || 0, Number(rb.attempts) || 0),
            passed: Boolean(ra.passed || rb.passed)
          };
        }
        rw[kind] = out;
      }
      mergedM1.realWorld = rw;
    }
    if (mLocal.courseProgress || mCloud.courseProgress) {
      const parity = {};
      for (const cid of new Set([...Object.keys(mLocal.courseProgress || {}), ...Object.keys(mCloud.courseProgress || {})])) {
        parity[cid] = mergeCourseParityProgress(mLocal.courseProgress?.[cid] || {}, mCloud.courseProgress?.[cid] || {});
      }
      mergedM1.courseProgress = parity;
    }
    mergedExt.month1 = mergedM1;
  }
  if (localExt?.['lesson-path'] || cloudExt?.['lesson-path']) {
    const lpL = localExt?.['lesson-path'] || {};
    const lpC = cloudExt?.['lesson-path'] || {};
    const newerLp = (Number(lpC.updatedAt) || 0) >= (Number(lpL.updatedAt) || 0) ? lpC : lpL;
    const lessonStars = {};
    for (const k of new Set([...Object.keys(lpL.lessonStars || {}), ...Object.keys(lpC.lessonStars || {})])) {
      lessonStars[k] = Math.max(Number(lpL.lessonStars?.[k]) || 0, Number(lpC.lessonStars?.[k]) || 0);
    }
    const checkpoints = {};
    for (const k of new Set([...Object.keys(lpL.checkpoints || {}), ...Object.keys(lpC.checkpoints || {})])) {
      const ca = lpL.checkpoints?.[k] || {};
      const cb = lpC.checkpoints?.[k] || {};
      checkpoints[k] = {
        passed: Boolean(ca.passed || cb.passed),
        pct: Math.max(Number(ca.pct) || 0, Number(cb.pct) || 0)
      };
    }
    mergedExt['lesson-path'] = {
      ...lpL,
      ...lpC,
      ...newerLp,
      unlockedUpTo: Math.max(Number(lpL.unlockedUpTo) || 0, Number(lpC.unlockedUpTo) || 0),
      lessonStars,
      checkpoints
    };
  }
  if (localExt?.['start-level'] || cloudExt?.['start-level']) {
    const slL = localExt?.['start-level'] || {};
    const slC = cloudExt?.['start-level'] || {};
    const newerSl = (Number(slC.updatedAt) || 0) >= (Number(slL.updatedAt) || 0) ? slC : slL;
    const combinedHistory = [...(Array.isArray(slL.history) ? slL.history : []), ...(Array.isArray(slC.history) ? slC.history : [])]
      .slice(-10);
    mergedExt['start-level'] = {
      ...slL,
      ...slC,
      ...newerSl,
      history: combinedHistory
    };
  }
  return mergedExt;
}

/**
 * Merges two per-course progress records (`zh`, `en`, or `ja`).
 */
export function mergeCourseProgressData(localC = {}, cloudC = {}) {
  const merged = { ...localC, ...cloudC };
  merged.initials = uniqArr(localC.initials, cloudC.initials);
  merged.finals = uniqArr(localC.finals, cloudC.finals);
  merged.writing = uniqArr(localC.writing, cloudC.writing);
  merged.vocabStarred = uniqArr(localC.vocabStarred, cloudC.vocabStarred);

  const learnedOut = { ...(localC.vocabLearned || {}) };
  for (const [k, v] of Object.entries(cloudC.vocabLearned || {})) {
    if (!learnedOut[k] || (v && v < learnedOut[k])) learnedOut[k] = v;
  }
  merged.vocabLearned = learnedOut;

  merged.vocabSrs = mergeTimestampedMap(
    localC.vocabSrs,
    cloudC.vocabSrs,
    (x) => (Number(x.reviews || 0) * 10) + Number(x.step || 0)
  );
  merged.srs = mergeTimestampedMap(
    localC.srs,
    cloudC.srs,
    (x) => (Number(x.reps || 0) * 10) + Number(x.interval || 0)
  );

  merged.vocabNotes = { ...(localC.vocabNotes || {}) };
  for (const [k, v] of Object.entries(cloudC.vocabNotes || {})) {
    if (!merged.vocabNotes[k] || (v && String(v).trim().length > String(merged.vocabNotes[k]).trim().length)) {
      merged.vocabNotes[k] = v;
    }
  }

  const mergedDayChecks = { ...(localC.dayChecks || {}) };
  for (const [day, arr] of Object.entries(cloudC.dayChecks || {})) {
    const localArr = Array.isArray(mergedDayChecks[day]) ? mergedDayChecks[day] : [];
    const cloudArr = Array.isArray(arr) ? arr : [];
    mergedDayChecks[day] = uniqArr(localArr, cloudArr);
  }
  merged.dayChecks = mergedDayChecks;

  const mergeMistakes = (listA, listB) => {
    const map = new Map();
    for (const m of (Array.isArray(listA) ? listA : [])) {
      if (m?.id) map.set(m.id, { ...m });
    }
    for (const m of (Array.isArray(listB) ? listB : [])) {
      if (m?.id) {
        const prev = map.get(m.id);
        if (prev) {
          prev.misses = Math.max(prev.misses || 1, m.misses || 1);
        } else {
          map.set(m.id, { ...m });
        }
      }
    }
    return Array.from(map.values()).slice(-40);
  };
  merged.mistakes = mergeMistakes(localC.mistakes, cloudC.mistakes);
  merged.vocabMistakes = mergeMistakes(localC.vocabMistakes, cloudC.vocabMistakes);

  merged.vocabGoal = Math.max(localC.vocabGoal || 100, cloudC.vocabGoal || 100);
  merged.vocabMilestones = { ...(localC.vocabMilestones || {}), ...(cloudC.vocabMilestones || {}) };
  merged.dayScores = mergeMaxNumMap(localC.dayScores, cloudC.dayScores);
  merged.bonusXp = Math.max(localC.bonusXp || 0, cloudC.bonusXp || 0);
  merged.drillCorrect = Math.max(localC.drillCorrect || 0, cloudC.drillCorrect || 0);
  merged.bestQuiz = Math.max(localC.bestQuiz || 0, cloudC.bestQuiz || 0) || null;
  merged.speedBest = Math.max(localC.speedBest || 0, cloudC.speedBest || 0);
  merged.rainBest = Math.max(localC.rainBest || 0, cloudC.rainBest || 0);
  merged.vocabMatchBest = Math.max(localC.vocabMatchBest || 0, cloudC.vocabMatchBest || 0);
  merged.vocabRainBest = Math.max(localC.vocabRainBest || 0, cloudC.vocabRainBest || 0);
  merged.vocabQuizCount = Math.max(localC.vocabQuizCount || 0, cloudC.vocabQuizCount || 0);
  merged.ext = mergeExtObject(localC.ext || {}, cloudC.ext || {});
  return merged;
}

export function mergeCloudProgressData(localP, cloudP) {
  if (!cloudP || typeof cloudP !== 'object') return localP;
  const merged = mergeCourseProgressData(localP || {}, cloudP);

  merged.ownedItems = uniqArr(localP?.ownedItems, cloudP.ownedItems);
  merged.frozenDays = uniqArr(localP?.frozenDays, cloudP.frozenDays);
  merged.streakFreezes = Math.max(localP?.streakFreezes || 0, cloudP.streakFreezes || 0);
  merged.spentCoins = Math.max(localP?.spentCoins || 0, cloudP.spentCoins || 0);
  merged.equipped = { ...(localP?.equipped || {}), ...(cloudP.equipped || {}) };
  merged.activity = mergeMaxNumMap(localP?.activity, cloudP.activity);

  if (localP?.daily && cloudP.daily && localP.daily.date === cloudP.daily.date) {
    merged.daily = {
      date: localP.daily.date,
      drills: Math.max(localP.daily.drills || 0, cloudP.daily.drills || 0),
      writes: Math.max(localP.daily.writes || 0, cloudP.daily.writes || 0),
      srs: Math.max(localP.daily.srs || 0, cloudP.daily.srs || 0),
      claimed: uniqArr(localP.daily.claimed, cloudP.daily.claimed)
    };
  } else {
    merged.daily = cloudP.daily || localP?.daily || null;
  }

  // Merge multi-course slots (`zh`, `en`, `ja`) independently without cross-contaminating FSRS decks
  if (localP?.activeCourse || cloudP.activeCourse) {
    merged.activeCourse = normalizeCourseId(localP?.activeCourse || cloudP.activeCourse);
  }
  if (localP?.courses || cloudP.courses) {
    const localCourses = localP?.courses || {};
    const cloudCourses = cloudP.courses || {};
    merged.courses = {};
    for (const cid of SUPPORTED_COURSES) {
      if (cid === 'zh') {
        const lZh = localCourses.zh ? mergeCourseProgressData(localP, localCourses.zh) : localP;
        const cZh = cloudCourses.zh ? mergeCourseProgressData(cloudP, cloudCourses.zh) : cloudP;
        merged.courses.zh = mergeCourseProgressData(lZh, cZh);
      } else if (localCourses[cid] || cloudCourses[cid]) {
        merged.courses[cid] = mergeCourseProgressData(localCourses[cid] || {}, cloudCourses[cid] || {});
      }
    }
  }

  return merged;
}
