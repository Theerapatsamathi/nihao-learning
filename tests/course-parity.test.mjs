import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCourseDay, computeCourseWeaknesses, evaluateCourseMastery, getCourseMissionPack } from '../src/core/course-parity.js';

const pack = {
  course: 'en',
  units: [{ id: 'u1', num: 1, title: 'Foundations', subtitle: 'พื้นฐาน', level: 'A1', lessons: [{ id: 'l1', title: 'Meet and greet', focus: 'speaking' }] }],
  roleplays: [{ id: 'rp1', title: 'At the cafe', goals: ['Order politely', 'Ask for the bill'] }],
  writingPrompts: [{ id: 'wr1', prompt: 'Write a follow-up', targetPhrases: ['thank you'] }]
};

test('course parity maps all 90 days into three phases with a strict gate', () => {
  assert.equal(buildCourseDay({ course: 'en', pack, day: 1 }).phase.id, 'foundation');
  assert.equal(buildCourseDay({ course: 'en', pack, day: 30 }).phase.id, 'foundation');
  assert.equal(buildCourseDay({ course: 'en', pack, day: 31 }).phase.id, 'build');
  assert.equal(buildCourseDay({ course: 'en', pack, day: 90 }).phase.id, 'mastery');
  assert.equal(buildCourseDay({ course: 'en', pack, day: 90 }).gate.passPct, 95);
});

test('mastery gate only unlocks the next day at 95 percent', () => {
  assert.equal(evaluateCourseMastery({ scores: [100, 100, 90, 80] }).passed, false);
  assert.equal(evaluateCourseMastery({ scores: [100, 100, 100, 100] }).passed, true);
});

test('weakness analytics remains scoped to supplied course skills', () => {
  const result = computeCourseWeaknesses([{ skill: 'speaking', score: 40 }, { skill: 'vocabulary', score: 100 }], ['vocabulary', 'speaking']);
  assert.deepEqual(result.weakest, ['speaking', 'vocabulary']);
  assert.ok(result.recommendations.some((item) => item.skill === 'speaking'));
});

test('mission cards use the active course content', () => {
  const missions = getCourseMissionPack('en', pack, 2);
  assert.equal(missions.length, 3);
  assert.ok(missions.every((item) => item.route));
  assert.ok(missions.some((item) => item.kind === 'roleplay'));
});
