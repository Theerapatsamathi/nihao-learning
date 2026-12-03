import test from 'node:test';
import assert from 'node:assert/strict';
import { COURSE_PACK } from '../src/languages/en/pack.js';
import { enAdapter } from '../src/languages/en/adapter.js';
import { createProgressStore, getCourseProgress } from '../src/core/progress-store.js';

test('Phase 3 English pack covers all six pillars and lazy-pack datasets', () => {
  assert.equal(COURSE_PACK.course, 'en');
  assert.equal(COURSE_PACK.units.length, 6);
  assert.ok(COURSE_PACK.vocab.length >= 60);
  assert.ok(COURSE_PACK.phrases.length >= 25);
  assert.ok(COURSE_PACK.grammar.length >= 12);
  assert.equal(COURSE_PACK.roleplays.length, 6);
  assert.equal(COURSE_PACK.shadowing.length, 20);
  assert.equal(COURSE_PACK.writingPrompts.length, 8);
  assert.ok(COURSE_PACK.vocab.some((item) => item.tags?.includes('IELTS')));
  assert.ok(COURSE_PACK.vocab.some((item) => item.tags?.includes('TOEIC')));
  assert.deepEqual(Object.keys(COURSE_PACK.duelBank).sort(), ['grammar', 'phrases', 'speed-spell', 'stress-sniper', 'vocab']);
});

test('English curriculum generates at least ten lesson exercises', () => {
  const exercises = COURSE_PACK.units.flatMap((u) => u.lessons || []);
  assert.ok(exercises.length >= 10);
  assert.ok(COURSE_PACK.units.every((u) => u.words.length > 0 && u.sentences.length > 0));
});

test('English phrase segmentation keeps multi-word chunks intact', () => {
  const tokens = enAdapter.segmentText('Let us touch base tomorrow and catch up soon.', COURSE_PACK.phraseSet);
  assert.ok(tokens.some((t) => t.text?.toLowerCase() === 'touch base'));
  assert.ok(tokens.some((t) => t.text?.toLowerCase() === 'catch up'));
});

test('English writing grading is offline and contraction tolerant', () => {
  const result = enAdapter.evaluateWriting("I can't attend the meeting.", ['I cannot attend the meeting.']);
  assert.equal(result.exact, true);
  assert.equal(result.score, 100);
});

test('English progress remains isolated from Mandarin progress', () => {
  const store = createProgressStore({ storageKey: 'phase3-test', todayKey: () => '2026-12-01' });
  const progress = store.normalize({ ext: { vocab: { zhOnly: true } }, courses: { en: { ext: { vocab: { enOnly: true } } } } });
  assert.equal(getCourseProgress(progress, 'zh').ext.vocab.zhOnly, true);
  assert.equal(getCourseProgress(progress, 'en').ext.vocab.enOnly, true);
});
