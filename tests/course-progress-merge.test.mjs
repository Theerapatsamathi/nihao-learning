import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeCloudProgressData } from '../src/modules/progress-merge.js';

test('cloud merge preserves course parity attempts and the furthest unlocked day', () => {
  const merged = mergeCloudProgressData({
    courses: { en: { ext: { month1: { courseProgress: { en: { day: 4, attempts: [{ itemId: 'a', correct: true }], lastMastery: { pct: 100, completedAt: 10 } } } } } } }
  }, {
    courses: { en: { ext: { month1: { courseProgress: { en: { day: 7, attempts: [{ itemId: 'b', correct: false }], lastMastery: { pct: 90, completedAt: 20 } } } } } } }
  });
  const slot = merged.courses.en.ext.month1.courseProgress.en;
  assert.equal(slot.day, 7);
  assert.equal(slot.attempts.length, 2);
  assert.equal(slot.lastMastery.pct, 90);
});
