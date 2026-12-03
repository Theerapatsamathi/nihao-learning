import test from 'node:test';
import assert from 'node:assert/strict';
import { build90DayCurriculum, summarizeCourseLearning, getCourseExamPlan } from '../src/core/learning-os.js';

const pack = {
  course: 'ja',
  units: [{ id: 'u1', num: 1, title: 'Greetings', subtitle: 'พื้นฐาน', level: 'N5', lessons: [{ id: 'l1', title: 'Hello', focus: 'speaking' }] }],
  vocab: [{ id: 'v1', script: 'こんにちは' }, { id: 'v2', script: 'ありがとう' }],
  phrases: [{ id: 'p1', script: 'おねがいします' }],
  grammar: [{ id: 'g1', title: 'はです' }],
  roleplays: [{ id: 'r1', title: 'Cafe', goals: ['Order'] }],
  exams: { n5: { id: 'n5', title: 'JLPT N5', questions: [{ id: 1 }] }, n4: { id: 'n4', title: 'JLPT N4', questions: [{ id: 2 }] } }
};

test('90-day curriculum produces phase, review, checkpoint and content for every day', () => {
  const days = build90DayCurriculum({ course: 'ja', pack });
  assert.equal(days.length, 90);
  assert.equal(days[0].phase.id, 'foundation');
  assert.equal(days[30].phase.id, 'build');
  assert.equal(days[60].phase.id, 'mastery');
  assert.equal(days[6].checkpoint, true);
  assert.ok(days.every((day) => day.steps.length === 4 && day.mission));
});

test('course learning summary is isolated and recommends weak skills', () => {
  const summary = summarizeCourseLearning({ course: 'ja', pack, slot: { courseProgress: { ja: { day: 12, attempts: [{ skill: 'speaking', score: 40 }] } } } });
  assert.equal(summary.day, 12);
  assert.equal(summary.course, 'ja');
  assert.equal(summary.weakness.weakest[0], 'speaking');
});

test('exam plan selects Japanese N5 then N4 by course day', () => {
  assert.equal(getCourseExamPlan({ course: 'ja', pack, day: 30 }).sourceId, 'n5');
  assert.equal(getCourseExamPlan({ course: 'ja', pack, day: 60 }).sourceId, 'n4');
  assert.equal(getCourseExamPlan({ course: 'ja', pack, day: 60 }).passPct, 95);
});
