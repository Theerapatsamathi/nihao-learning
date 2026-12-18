import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  chapters,
  directory,
  roots,
  vocab,
  strokes,
  sentences0,
} from '../src/features/month1/hanzi-foundation-data.js';
import extra from '../src/features/month1/hanzi-foundation-strokes.json' with { type: 'json' };
import { glyphs, lines, check } from '../src/features/month1/hanzi-memory.js';
test('foundation has 214 indexed radicals, 50 starter groups and 300 distinct words', () => {
  assert.equal(directory.length, 214);
  assert.equal(new Set(directory.map((x) => x.hz)).size, 214);
  assert.equal(new Set(roots.map((x) => x.id)).size, 50);
  assert.deepEqual(
    vocab.map((a) => a.length),
    [20, 30, 20, 25, 30, 15, 40, 50, 30, 40],
  );
  assert.equal(new Set(vocab.flat().map((x) => x.hz)).size, 300);
  for (const x of [...directory, ...chapters.flatMap((ch) => ch[2])])
    assert.ok(x.hz && x.py && x.th && /[ก-๛]/.test(x.th), x.hz);
  for (const x of sentences0) assert.equal(x.parts.replaceAll(' ', ''), x.hz);
  assert.equal(vocab.flat().find((x) => x.hz === '长').py, 'cháng');
});
test('every foundation card can be drawn and graded, including reduced forms', () => {
  for (let n = 0; n < 30; n++)
    Object.assign(
      glyphs,
      JSON.parse(readFileSync(new URL('../public/data/hanzi3/' + n + '.json', import.meta.url), 'utf8')),
    );
  const chars = new Set(
    chapters.slice(1).flatMap((ch) => ch[2].flatMap((c) => [...(c.hz + (c.variant || ''))])),
  );
  Object.assign(glyphs, extra);
  for (const h of chars) {
    assert.ok(glyphs[h], h);
    for (const style of ['standard', 'hand', 'brush'])
      assert.equal(check(h, lines(h, style), style), null, h);
  }
  for (const s of strokes) {
    glyphs[s.hz] = { medians: [s.points.map(([x, y]) => [x, 900 - y])] };
    const p = lines(s.hz);
    assert.equal(check(s.hz, p), null);
    assert.ok(check(s.hz, [p[0].reverse()]));
  }
});
