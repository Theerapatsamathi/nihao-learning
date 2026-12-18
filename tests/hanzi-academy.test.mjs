import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  glyphs,
  lines,
  metrics,
  check,
  trainingDay,
  heat,
} from '../src/features/month1/hanzi-memory.js';
import { inkRewards } from '../src/features/month1/windward-ink.js';
import { normalizeWindward, awardWindward } from '../src/features/month1/windward-engine.js';
const data = (name) =>
  JSON.parse(readFileSync(new URL('../public/data/hanzi3/' + name + '.json', import.meta.url), 'utf8'));
test('3000 unique characters, all writing models, legal notices and word links', () => {
  const { rows } = data('bank');
  const all = new Set(rows.map((r) => r[0]));
  assert.equal(rows.length, 3000);
  assert.equal(all.size, 3000);
  for (let i = 0; i < 30; i++) {
    const block = data(i);
    assert.ok(block.notice.includes('Arphic'));
    Object.assign(glyphs, block);
    for (const [h, py, th, w, n, words] of rows.slice(i * 100, i * 100 + 100)) {
      assert.ok(py && th && w.includes(h), h);
      assert.equal(block[h].strokes.length, n);
      assert.equal(lines(h).length, n);
      assert.equal(check(h, lines(h)), null, h);
      for (const [word] of words)
        assert.ok([...word].every((c) => all.has(c)) && word.includes(h), word);
    }
  }
});
test('stroke metrics react to reversal, length and missing lines', () => {
  const ink = lines('三');
  assert.deepEqual(
    metrics('三', ink).values.map((v) => v[1]),
    [100, 100, 100, 100, 100],
  );
  ink[0].reverse();
  assert.ok(metrics('三', ink).values[1][1] < 100);
  ink[0] = ink[0].slice(0, 2);
  assert.ok(metrics('三', ink).values[2][1] < 100);
  assert.ok(metrics('三', []).values.every((v) => v[1] === 0));
});
test('daily training follows consecutive dates and keeps skills separate', () => {
  let s;
  for (const day of ['01', '01', '02', '03']) s = trainingDay(s, '2026-12-' + day, '一', 'write', true);
  assert.equal(s.chain, 3);
  assert.equal(s.writing, 1);
  s = trainingDay(s, '2026-12-05', '一', 'trace', true);
  assert.equal(s.chain, 1);
  assert.equal(heat({ skills: { read: { total: 3, hit: 3 } } }, '2026-12-05'), 'gap');
  assert.equal(heat({ step: -1 }, '2026-12-05'), 'weak');
});
test('local Windward redeems each reward only once after save and reload', () => {
  const state = normalizeWindward({ coins: 5 });
  const book = {
    training: { best: 3 },
    inkDays: { '2026-12-18': true },
    seals: { 0: true },
    chars: Object.fromEntries([...'一二三四五'].map((h) => [h, { skills: { write: { hit: 1 } } }])),
  };
  assert.equal(inkRewards(state, book, awardWindward).coins, 45);
  const next = normalizeWindward(JSON.parse(JSON.stringify(state)));
  assert.equal(inkRewards(next, book, awardWindward).coins, 0);
  assert.equal(next.coins, 50);
  assert.deepEqual(next.decor, ['books']);
});
