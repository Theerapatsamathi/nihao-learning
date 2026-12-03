import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_PACK as EN } from '../src/languages/en/pack.js';
import { COURSE_PACK as JA } from '../src/languages/ja/pack.js';
import { validateCourseStudioPack, buildSkillGraph, scheduleAdaptiveFsrs, gradePronunciationAttempt, buildMissionWorld, buildCertification, buildLearningOsSnapshot } from '../src/core/learning-os-v3.js';

test('Course Studio contract validates English and Japanese packs', () => {
  assert.equal(validateCourseStudioPack(EN).ok, true);
  assert.equal(validateCourseStudioPack(JA).ok, true);
});

test('Skill Graph is course-scoped and highlights evidence state', () => {
  const graph = buildSkillGraph({ course: 'en', pack: EN, attempts: [{ skill: 'speaking', correct: false }, { skill: 'vocabulary', correct: true }] });
  assert.ok(graph.some((node) => node.id === 'speaking' && node.status === 'repair'));
  assert.ok(graph.every((node) => node.id !== 'kana'));
});

test('Adaptive FSRS 2.0 schedules a course and skill-aware review', () => {
  const next = scheduleAdaptiveFsrs({ course: 'ja', skill: 'kana', rate: 'good', todayKey: '2026-12-02' });
  assert.equal(next.scheduler, 'fsrs-2.0');
  assert.equal(next.course, 'ja');
  assert.equal(next.skill, 'kana');
  assert.ok(next.nextDue);
});

test('Pronunciation lab, mission world and certification produce actionable outputs', () => {
  const grade = gradePronunciationAttempt({ course: 'en', transcript: 'hello', target: 'hello' });
  const world = buildMissionWorld({ course: 'ja', pack: JA, day: 45 });
  const cert = buildCertification({ course: 'en', pack: EN, day: 60, mastery: { pct: 100, passed: true, completedAt: '2026-12-02' } });
  assert.equal(grade.passed, true);
  assert.equal(world.currentDay, 45);
  assert.equal(cert.status, 'earned');
});

test('Learning OS snapshot includes offline, release and skill graph contracts', () => {
  const snapshot = buildLearningOsSnapshot({ course: 'en', pack: EN, slot: { ext: { 'learning-os': {} } }, online: false });
  assert.equal(snapshot.offline.online, false);
  assert.match(snapshot.release.cacheContract, /v48/);
  assert.ok(snapshot.graph.length >= 5);
});
