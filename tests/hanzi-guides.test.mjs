import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lines, glyphs, check, metrics } from '../src/features/month1/hanzi-memory.js';
import { arrowAngle } from '../src/features/month1/hanzi-guides.js';

test('beginner horizontal strokes stay straight and the arrow points right', () => {
  for (const h of '一二三') {
    for (const p of lines(h)) {
      assert.ok(p.every((v) => v[1] === p[0][1]));
      assert.equal(arrowAngle(p), 0);
    }
  }
  const [one] = lines('一');
  assert.equal(one[0][1], 512);
  assert.equal(one[0][0] + one.at(-1)[0], 1024);
  const vertical = lines('十')[1];
  assert.equal(arrowAngle(vertical), 90);
  assert.ok(arrowAngle(lines('一', 'hand')[0]) < 0);
  assert.deepEqual(
    lines('一', 'brush')[0],
    glyphs.一.medians[0].map(([x, y]) => [x, 900 - y]),
  );
  assert.ok(lines('水')[0].at(-1)[0] < 400);
  assert.equal(check('一', [[...one].reverse()]).why, 'ลากกลับทิศ');
});
test('all 9000 guide variants use finite paths, matching stroke counts and grading', () => {
  let count = 0;
  for (let n = 0; n < 30; n++) {
    const { notice, ...data } = JSON.parse(
      readFileSync(new URL('../public/data/hanzi3/' + n + '.json', import.meta.url), 'utf8'),
    );
    Object.assign(glyphs, data);
    for (const h in data)
      for (const style of ['standard', 'hand', 'brush']) {
        const refs = lines(h, style);
        assert.equal(refs.length, data[h].strokes.length);
        for (const p of refs)
          assert.ok(
            p.length >= 2 && p.flat().every(Number.isFinite) && Number.isFinite(arrowAngle(p)),
            h,
          );
        assert.equal(check(h, refs, style), null, h);
        assert.ok(
          metrics(h, refs, style).values.every(([, pct]) => pct === 100),
          h,
        );
        count++;
      }
  }
  assert.equal(count, 9000);
});
