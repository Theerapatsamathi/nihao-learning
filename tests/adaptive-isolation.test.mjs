import test from 'node:test';
import assert from 'node:assert/strict';
import { buildAdaptivePlan, summarizeSkillAttempts } from '../src/core/adaptive-engine.js';
import { getPronunciationCoach } from '../src/core/pronunciation-coach.js';

test('adaptive planner prioritizes the weakest skill and keeps course identity', () => {
  const summary = summarizeSkillAttempts([
    { skill: 'vocabulary', score: 100 },
    { skill: 'grammar', score: 40 },
    { skill: 'grammar', score: 50 }
  ]);
  assert.equal(summary.grammar.score, 0);
  const plan = buildAdaptivePlan({ course: 'en', attempts: [{ skill: 'grammar', score: 40 }], dueItems: [{ id: 'a' }, { id: 'b' }] });
  assert.equal(plan.course, 'en');
  assert.equal(plan.weakSkills[0], 'grammar');
  assert.ok(plan.items.every((item) => item.skill === 'grammar'));
});

test('pronunciation coach resolves a language-specific adapter', () => {
  const en = getPronunciationCoach('en');
  const ja = getPronunciationCoach('ja');
  assert.equal(en.course, 'en');
  assert.equal(ja.course, 'ja');
  assert.ok(en.focus && ja.focus);
  assert.equal(en.grade('hello', 'hello').passed, true);
});
