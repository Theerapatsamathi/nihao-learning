import test from 'node:test';
import assert from 'node:assert/strict';
import {
  sentences,
  check,
  lines,
  glyphs,
  phase,
  sizeFor,
  score,
} from '../src/features/month1/hanzi-memory.js';
import { recordCharAttempt, buildDrillSession } from '../src/features/month1/hanzi-master-logic.js';
import { ALL_BOOTCAMP_CHARS as all } from '../src/features/month1/hanzi-master-data.js';

test('All writing prompts have complete paths and reject missing or reversed strokes', () => {
  for (const c of all) {
    assert.equal(lines(c.hz).length, c.strokes);
    assert.ok(sentences[c.hz].includes(c.hz));
    assert.ok(c.ex.split(' ')[0].includes(c.hz));
  }
  for (const h of Object.keys(glyphs).filter((h) => h.length === 1)) {
    const ink = lines(h);
    assert.equal(check(h, ink), null, h);
    assert.ok(check(h, ink.slice(1)), h);
    ink[0].reverse();
    assert.ok(check(h, ink), h);
  }
});
test('Reject excess, displaced, out of order and shortened lines', () => {
  const [a, b, c] = lines('三');
  for (const ink of [
    [a, b, c, c],
    [b, a, c],
    [a, b, c.map(([x, y]) => [x, y - 240])],
    [a, b, c.slice(0, 2)],
  ])
    assert.ok(check('三', ink));
});
test('Every sheet contains four distinct phases', () => {
  for (const n of [6, 12, 20, 30])
    assert.deepEqual([...new Set(Array.from({ length: n }, (_, i) => phase(i, n)))], [0, 1, 2, 3]);
});
test('Writing intervals, lapses, adaptive length, separate skills and same-day repetitions', () => {
  let store = {};
  const attempt = (day, skill = 'write', correct = true) => {
    const todayKey = '2026-01-' + String(day).padStart(2, '0');
    store = recordCharAttempt(store, '日', { skill, correct, todayKey, nowMs: Date.parse(todayKey) });
    return store.chars.日;
  };
  assert.equal(sizeFor(attempt(1, 'trace')), 12);
  assert.equal(store.chars.日.fsrs, null);
  for (const [day, due] of [
    [1, 2],
    [1, 2],
    [2, 4],
    [4, 8],
    [8, 15],
    [15, 31],
  ]) {
    const r = attempt(day);
    assert.equal(r.writeDue, '2026-01-' + String(due).padStart(2, '0'));
  }
  assert.equal(sizeFor(store.chars.日), 6);
  assert.equal(attempt(16, 'write', false).writeDue, '2026-01-17');
  assert.equal(sizeFor(store.chars.日), 20);
  for (let j = 0; j < 3; j++) attempt(16, 'write', false);
  const r = attempt(16, 'meaning', false);
  assert.equal(sizeFor(r), 30);
  assert.equal(score(r, 'meaning'), 0);
  assert.equal(score(r, 'trace'), 100);
  assert.equal(score(r, 'write'), 60);
  assert.equal(score(r, 'read'), null);
});
test('Pinyin prompts avoid identical choices for homophones', () => {
  for (const q of buildDrillSession(all, { count: 80, modes: ['hz-to-py'] }).queue)
    assert.equal(new Set(q.options.map((c) => c.py)).size, 4);
});

test('One session cannot label a newly written character mastered', () => {
  let store = {};
  for (const day of ['2026-12-01', '2026-12-02', '2026-12-04']) {
    for (const skill of ['write', 'meaning', 'read'])
      store = recordCharAttempt(store, '日', {
        skill,
        correct: true,
        todayKey: day,
        nowMs: Date.parse(day),
      });
    if (day !== '2026-12-04') assert.notEqual(store.chars.日.status, 'mastered');
  }
  assert.equal(store.chars.日.status, 'mastered');
});
