import test from 'node:test';
import assert from 'node:assert/strict';
import {
  START_ROUTES,
  QUICK_CHECKS,
  getEffectiveStartState,
  evaluateQuickCheck,
  applyStartLevelSelection,
  formatTodayBreadcrumb,
  syncAutoAdvanceForCourse
} from '../src/features/month1/start-level.js';
import {
  matchesScenarioReply,
  matchesAirportReply,
  getEnglishScenario
} from '../src/features/month1/airport-dialogue.js';
import { resolveNextLessonStep } from '../src/features/lesson-path/lesson-engine.js';
import { ENGLISH_UNITS } from '../src/languages/en/curriculum-units.js';
import { JAPANESE_UNITS } from '../src/languages/ja/curriculum-units.js';
import { mergeCloudProgressData } from '../src/modules/progress-merge.js';

function createMockCore(initialCourse = 'en') {
  const store = { zh: {}, en: {}, ja: {} };
  const events = [];
  return {
    activeCourse: initialCourse,
    events,
    getExt(ns, explicitCourse) {
      const c = explicitCourse || this.activeCourse;
      if (!store[c][ns]) store[c][ns] = {};
      return store[c][ns];
    },
    setExt(ns, patch, opts = {}) {
      const c = opts.course || this.activeCourse;
      store[c][ns] = { ...(store[c][ns] || {}), ...patch, updatedAt: Date.now() };
      return store[c][ns];
    },
    emit(name, detail) {
      events.push({ name, detail });
    }
  };
}

test('All 3 courses define structured start routes, breadcrumbs, and 5-question quick checks', () => {
  for (const cid of ['zh', 'en', 'ja']) {
    assert.ok(START_ROUTES[cid].length >= 4, `${cid} should have at least 4 routes`);
    assert.equal(QUICK_CHECKS[cid].length, 5, `${cid} should have 5 diagnostic check items`);
  }
  const enZero = START_ROUTES.en[0];
  assert.equal(
    formatTodayBreadcrumb('en', enZero),
    'อังกฤษ · เริ่มต้น A1 › บท 1 แนะนำตัว (“Hi, I’m ...”)'
  );
});

test('English defaults beginners to "Hi, I’m ..." intro and recommends airport for travel learners who can introduce themselves', () => {
  const core = createMockCore('en');
  const initial = getEffectiveStartState(core, 'en');
  assert.equal(initial.hasChosen, false);
  assert.equal(initial.route.id, 'en-intro');
  assert.equal(initial.route.scenarioId, 'intro');
  assert.equal(initial.route.unitIdx, 0);

  // Beginner failing intro questions -> gets Unit 1 "Hi, I'm ..."
  const evalZero = evaluateQuickCheck('en', [1, 1, 1, 0, 1], 'travel');
  assert.equal(evalZero.route.id, 'en-intro');
  assert.match(evalZero.reason, /Hi, I’m/);

  // Learner who can introduce themselves + selects travel goal -> gets Unit 2 Airport Check-in
  const evalTravel = evaluateQuickCheck('en', [0, 0, 1, 0, 1], 'travel');
  assert.equal(evalTravel.route.id, 'en-airport');
  assert.equal(evalTravel.route.scenarioId, 'airport');
  assert.equal(evalTravel.route.unitIdx, 1);
  assert.match(evalTravel.reason, /สนามบิน/);
});

test('Japanese separates partial-kana vs kana-reader N5 learners into distinct starting lessons with clear reason', () => {
  const someKana = START_ROUTES.ja.find((r) => r.id === 'ja-some-kana');
  const kanaOk = START_ROUTES.ja.find((r) => r.id === 'ja-kana-ok');
  assert.notEqual(someKana.lessonTitle, kanaOk.lessonTitle);
  assert.equal(someKana.unitIdx, null);
  assert.equal(kanaOk.unitIdx, 0);

  // Reads basic + word kana, misses particle は -> gets บทแนะนำตัวและฝึกคำช่วย は
  const evaluated = evaluateQuickCheck('ja', [0, 0, 1, 1, 1]);
  assert.equal(evaluated.route.id, 'ja-kana-ok');
  assert.equal(evaluated.reason, 'คุณอ่านคานะได้แล้ว เราแนะนำให้เริ่มบทแนะนำตัวและฝึกคำช่วย は');
});

test('English intro ("Hi, I’m ..."), airport, and meeting scenario matchers accept natural replies and reject negations', () => {
  assert.equal(getEnglishScenario('intro').turns.length, 3);
  assert.equal(matchesScenarioReply('intro', 0, "Hi, I'm Ploy!"), true);
  assert.equal(matchesScenarioReply('intro', 0, 'My name is Somchai.'), true);
  assert.equal(matchesScenarioReply('intro', 1, "I'm from Thailand."), true);
  assert.equal(matchesScenarioReply('intro', 2, 'Nice to meet you too!'), true);
  assert.equal(matchesScenarioReply('intro', 0, 'Where is my gate?'), false);

  assert.equal(matchesAirportReply(0, 'Sure, here you go.'), true);
  assert.equal(matchesAirportReply(1, "I'm flying to London."), true);
  assert.equal(matchesAirportReply(2, 'Yes, just one suitcase.'), true);
  assert.equal(matchesAirportReply(2, 'No bags today.'), false);
});

test('Changing starting point preserves prior lesson stars, unlocks, and start-level history', () => {
  const core = createMockCore('en');
  core.setExt('lesson-path', {
    unlockedUpTo: 0,
    lessonStars: { 'en-a1-l1': 3, 'en-a2-l5': 2 },
    checkpoints: { 'en-a1-foundations': { passed: true, pct: 95 } }
  });

  const workRoute = START_ROUTES.en.find((r) => r.id === 'en-work');
  applyStartLevelSelection(core, 'en', workRoute, workRoute.canDoReason, 'can-do');
  assert.equal(core.getExt('lesson-path', 'en').unlockedUpTo, 2);
  assert.equal(core.getExt('lesson-path', 'en').activeStartUnitIdx, 2);

  // Switch back to Unit 1 Intro ("Hi, I'm ...") — stars, checkpoints, and unlocked units must remain intact!
  const introRoute = START_ROUTES.en.find((r) => r.id === 'en-intro');
  applyStartLevelSelection(core, 'en', introRoute, introRoute.canDoReason, 'manual');

  const lpAfter = core.getExt('lesson-path', 'en');
  const slAfter = core.getExt('start-level', 'en');
  assert.equal(lpAfter.unlockedUpTo, 2);
  assert.equal(lpAfter.activeStartUnitIdx, 0);
  assert.deepEqual(lpAfter.lessonStars, { 'en-a1-l1': 3, 'en-a2-l5': 2 });
  assert.equal(lpAfter.checkpoints['en-a1-foundations'].passed, true);
  assert.equal(slAfter.routeId, 'en-intro');
  assert.equal(slAfter.history.length, 1);
  assert.equal(slAfter.history[0].routeId, 'en-work');

  // Verify cloud progress merge also preserves start-level history and lesson-path stars
  const merged = mergeCloudProgressData(
    { activeCourse: 'en', courses: { en: { ext: { 'lesson-path': lpAfter, 'start-level': slAfter } } } },
    { activeCourse: 'en', courses: { en: { ext: { 'lesson-path': { lessonStars: { 'en-a1-l2': 3 } }, 'start-level': { updatedAt: 1, history: [{ routeId: 'en-airport' }] } } } } }
  );
  assert.equal(merged.courses.en.ext['lesson-path'].lessonStars['en-a1-l1'], 3);
  assert.equal(merged.courses.en.ext['lesson-path'].lessonStars['en-a1-l2'], 3);
  assert.equal(merged.courses.en.ext['start-level'].routeId, 'en-intro');
  assert.equal(merged.courses.en.ext['start-level'].history.length, 2);
});

test('Auto-Advance Loop promotes English and Japanese routes automatically as milestones complete', () => {
  // English: completing Unit 1 lessons promotes en-intro -> en-airport -> en-work
  const enCore = createMockCore('en');
  applyStartLevelSelection(enCore, 'en', START_ROUTES.en[0], 'เริ่มจากศูนย์', 'zero');
  enCore.setExt('lesson-path', {
    lessonStars: { 'en-a1-l1': 3, 'en-a1-l2': 2 }
  });
  const promo1 = syncAutoAdvanceForCourse(enCore, 'en', ENGLISH_UNITS);
  assert.equal(promo1?.promoted, true);
  assert.equal(promo1?.nextRoute?.id, 'en-airport');
  assert.equal(getEffectiveStartState(enCore, 'en').route.id, 'en-airport');

  enCore.setExt('lesson-path', {
    lessonStars: { 'en-a1-l1': 3, 'en-a1-l2': 2, 'en-a1-l3': 2, 'en-a1-l4': 3 }
  });
  const promo2 = syncAutoAdvanceForCourse(enCore, 'en', ENGLISH_UNITS);
  assert.equal(promo2?.nextRoute?.id, 'en-work');

  // Japanese: 5 kana -> ja-some-kana, 46 kana -> ja-kana-ok, Unit 1 done -> ja-n5-travel
  const jaCore = createMockCore('ja');
  applyStartLevelSelection(jaCore, 'ja', START_ROUTES.ja[0], 'เริ่มจากศูนย์', 'zero');
  jaCore.setExt('month1', { kanaMastered: ['a', 'i', 'u', 'e', 'o'] }, { course: 'ja' });
  const jaPromo1 = syncAutoAdvanceForCourse(jaCore, 'ja', JAPANESE_UNITS);
  assert.equal(jaPromo1?.nextRoute?.id, 'ja-some-kana');

  jaCore.setExt('month1', { kanaMastered: Array.from({ length: 46 }, (_, i) => `k${i}`) }, { course: 'ja' });
  const jaPromo2 = syncAutoAdvanceForCourse(jaCore, 'ja', JAPANESE_UNITS);
  assert.equal(jaPromo2?.nextRoute?.id, 'ja-kana-ok');

  jaCore.setExt('lesson-path', { lessonStars: { 'ja-u1-l1': 3, 'ja-u1-l2': 3 } }, { course: 'ja' });
  const jaPromo3 = syncAutoAdvanceForCourse(jaCore, 'ja', JAPANESE_UNITS);
  assert.equal(jaPromo3?.nextRoute?.id, 'ja-n5-travel');
});

test('resolveNextLessonStep chains lesson -> next lesson -> checkpoint -> next unit cleanly', () => {
  const u1 = ENGLISH_UNITS[0];
  const u2 = ENGLISH_UNITS[1];

  const step1 = resolveNextLessonStep(u1, u1.lessons[0], ENGLISH_UNITS, {});
  assert.equal(step1.kind, 'lesson');
  assert.equal(step1.lesson.id, u1.lessons[1].id);

  const step2 = resolveNextLessonStep(u1, u1.lessons[1], ENGLISH_UNITS, { checkpoints: {} });
  assert.equal(step2.kind, 'checkpoint');
  assert.equal(step2.lesson, null);

  const step3 = resolveNextLessonStep(u1, null, ENGLISH_UNITS, { checkpoints: { [u1.id]: { passed: true } } });
  assert.equal(step3.kind, 'next-unit');
  assert.equal(step3.unit.id, u2.id);
  assert.equal(step3.lesson.id, u2.lessons[0].id);
});
