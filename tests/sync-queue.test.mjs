import test from 'node:test';
import assert from 'node:assert/strict';
import { createProgressSyncQueue } from '../src/core/sync-queue.js';

test('progress sync queue exposes latest pending snapshot and clears safely', () => {
  const oldWindow = globalThis.window;
  const oldLocalStorage = globalThis.localStorage;
  const store = new Map();
  globalThis.window = {};
  globalThis.localStorage = {
    getItem: (key) => store.get(key) || null,
    setItem: (key, value) => store.set(key, value),
    removeItem: (key) => store.delete(key)
  };
  try {
    const queue = createProgressSyncQueue();
    queue.clear();
    queue.enqueue({ score: 1 });
    queue.enqueue({ score: 2 });
    assert.equal(queue.pending(), 2);
    assert.deepEqual(queue.latest(), { score: 2 });
    queue.clear();
    assert.equal(queue.pending(), 0);
  } finally {
    globalThis.window = oldWindow;
    globalThis.localStorage = oldLocalStorage;
  }
});
