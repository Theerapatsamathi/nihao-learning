/**
 * Active Course Data & Lazy Pack Loader (`src/core/course-data.js`)
 * Decouples feature tabs and engines from hardcoded `window.LEVEL1_DATA` globals.
 *   - For `zh`: wraps existing Mandarin data packs into the unified CoursePack shape with zero overhead.
 *   - For `en` & `ja`: supports lazy dynamic `import()` registration so non-active languages
 *     never bloat initial page load (FCP/TTI).
 */

import { normalizeCourseId, normalizeLexemeList } from './lexeme.js';
import { getLanguageAdapter } from '../languages/registry.js';

const coursePacks = new Map();
const courseLoaders = new Map();

export function registerCoursePack(courseId, pack) {
  const cid = normalizeCourseId(courseId);
  const adapter = getLanguageAdapter(cid);
  const normalized = {
    course: cid,
    adapter,
    units: Array.isArray(pack?.units) ? pack.units : [],
    vocab: normalizeLexemeList(pack?.vocab || [], cid),
    phrases: normalizeLexemeList(pack?.phrases || [], cid),
    grammar: Array.isArray(pack?.grammar) ? pack.grammar : [],
    roleplays: Array.isArray(pack?.roleplays) ? pack.roleplays : [],
    shadowing: Array.isArray(pack?.shadowing) ? pack.shadowing : [],
    writingPrompts: Array.isArray(pack?.writingPrompts) ? pack.writingPrompts : [],
    traps: Array.isArray(pack?.traps) ? pack.traps : [],
    exams: pack?.exams && typeof pack.exams === 'object' ? pack.exams : {},
    dayPlan30: Array.isArray(pack?.dayPlan30)
      ? pack.dayPlan30
      : (Array.isArray(pack?.units) ? pack.units.flatMap((unit) => Array.isArray(unit.lessons) ? unit.lessons : []) : []),
    duelBank: pack?.duelBank && typeof pack.duelBank === 'object' ? pack.duelBank : {},
    writingTargets: Array.isArray(pack?.writingTargets) ? pack.writingTargets : [],
    raw: pack || {}
  };
  coursePacks.set(cid, normalized);
  return normalized;
}

export function registerCourseLoader(courseId, loaderFn) {
  const cid = normalizeCourseId(courseId);
  if (typeof loaderFn === 'function') {
    courseLoaders.set(cid, loaderFn);
  }
}

export async function ensureCoursePackLoaded(courseId) {
  const cid = normalizeCourseId(courseId);
  if (coursePacks.has(cid)) return coursePacks.get(cid);
  const loader = courseLoaders.get(cid);
  if (!loader) {
    return getCoursePack(cid);
  }
  const mod = await loader();
  const payload = mod?.default || mod?.COURSE_PACK || mod || {};
  return registerCoursePack(cid, payload);
}

export function getCoursePack(courseId = 'zh', fallbackZhBuilder = null) {
  const cid = normalizeCourseId(courseId);
  if (!coursePacks.has(cid) && cid === 'zh' && typeof fallbackZhBuilder === 'function') {
    registerCoursePack('zh', fallbackZhBuilder());
  }
  return coursePacks.get(cid) || {
    course: cid,
    adapter: getLanguageAdapter(cid),
    units: [],
    vocab: [],
    phrases: [],
    grammar: [],
    roleplays: [],
    duelBank: {},
    writingTargets: [],
    raw: {}
  };
}
