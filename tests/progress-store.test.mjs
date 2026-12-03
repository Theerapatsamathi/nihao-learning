import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressStore } from '../src/core/progress-store.js';

test('progress store preserves compatible data and initializes today daily state', () => {
  const old = globalThis.localStorage;
  const store = new Map([['demo', JSON.stringify({ initials: ['b'], bonusXp: 12, unknown: 'drop' })]]);
  globalThis.localStorage = {
    getItem: (key) => store.get(key) || null,
    setItem: (key, value) => store.set(key, value)
  };
  try {
    const progress = createProgressStore({ storageKey: 'demo', todayKey: () => '2026-12-01' }).load();
    assert.deepEqual(progress.initials, ['b']);
    assert.equal(progress.bonusXp, 12);
    assert.equal(progress.daily.date, '2026-12-01');
    assert.equal(progress.unknown, undefined);
  } finally { globalThis.localStorage = old; }
});
