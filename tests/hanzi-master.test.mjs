import test from 'node:test';
import assert from 'node:assert/strict';

import {
  HANZI_BOOTCAMP_DECKS,
  ALL_BOOTCAMP_CHARS,
  BOOTCAMP_CHAR_MAP,
  CONFUSABLE_GROUPS
} from '../src/features/month1/hanzi-master-data.js';
import {
  recordCharAttempt,
  getDueHanziList,
  getWeakHanziList,
  getDeckStats,
  selectFocusBatch,
  pickSmartDistractors,
  buildDrillSession,
  advanceDrillSession,
  buildSrsFlashcardQueue,
  advanceFlashcardQueue,
  computeCopybookGuideOpacity
} from '../src/features/month1/hanzi-master-logic.js';
import {
  PICTURE_BOOK_SCENES,
  buildPictureBookSvg,
  getPictureBookMeta
} from '../src/features/month1/hanzi-picture-art.js';

test('Hanzi Bootcamp dataset has 8 decks, 80 unique characters, and valid confusable groups', () => {
  assert.equal(HANZI_BOOTCAMP_DECKS.length, 8);
  assert.equal(ALL_BOOTCAMP_CHARS.length, 80);
  assert.equal(BOOTCAMP_CHAR_MAP.size, 80, 'all 80 Hanzi characters must be unique');

  for (const ch of ALL_BOOTCAMP_CHARS) {
    assert.ok(ch.hz && ch.py && ch.th && ch.parts && ch.story && ch.ex, `missing fields on ${ch.hz}`);
    assert.ok(Number.isInteger(ch.strokes) && ch.strokes >= 1, `invalid strokes on ${ch.hz}`);
  }

  assert.equal(CONFUSABLE_GROUPS.length, 10);
  for (const grp of CONFUSABLE_GROUPS) {
    assert.ok(grp.chars.length >= 2);
    for (const hz of grp.chars) {
      assert.ok(BOOTCAMP_CHAR_MAP.has(hz), `confusable group ${grp.id} references unknown char ${hz}`);
    }
  }
});

test('recordCharAttempt schedules FSRS, updates mastery status, and tracks due/weak lists', () => {
  let store = { chars: {}, totalDrills: 0 };

  // First wrong attempt -> learning + due today + weak
  store = recordCharAttempt(store, '人', { correct: false, todayKey: '2026-12-18', nowMs: 1000 });
  assert.equal(store.chars['人'].status, 'learning');
  assert.equal(store.chars['人'].wrongCount, 1);
  assert.equal(store.chars['人'].streak, 0);

  const dueToday = getDueHanziList(store, '2026-12-18', 'all');
  assert.equal(dueToday.length, 1);
  assert.equal(dueToday[0].hz, '人');

  const weak = getWeakHanziList(store, 'all', 10, '2026-12-18');
  assert.equal(weak.length, 1);
  assert.equal(weak[0].hz, '人');

  // Consecutive successful recalls advance into review -> mastered
  store = recordCharAttempt(store, '一', { correct: true, rate: 'good', todayKey: '2026-12-18', nowMs: 2000 });
  store = recordCharAttempt(store, '一', { correct: true, rate: 'good', todayKey: '2026-12-21', nowMs: 3000 });
  assert.equal(store.chars['一'].status, 'review');

  store = recordCharAttempt(store, '一', { correct: true, rate: 'easy', todayKey: '2026-12-28', nowMs: 4000 });
  assert.equal(store.chars['一'].status, 'mastered');

  const stats = getDeckStats(store, 'numbers-core', '2026-12-28');
  assert.equal(stats.total, 10);
  assert.equal(stats.masteredCount, 1);
  assert.ok(stats.pct >= 10);
});

test('selectFocusBatch prioritizes learning then new characters in bite-sized 5-char chunks', () => {
  let store = { chars: {} };
  store = recordCharAttempt(store, '五', { correct: false, todayKey: '2026-12-18' });
  const batch = selectFocusBatch(store, 'numbers-core', 5, '2026-12-18');
  assert.equal(batch.length, 5);
  assert.equal(batch[0].hz, '五', 'learning character should be prioritized first');
});

test('pickSmartDistractors prioritizes visually confusable characters', () => {
  const target = BOOTCAMP_CHAR_MAP.get('买');
  const distractors = pickSmartDistractors(target, ALL_BOOTCAMP_CHARS, 3, () => 0.1);
  assert.equal(distractors.length, 3);
  const hzSet = new Set(distractors.map((d) => d.hz));
  assert.ok(!hzSet.has('买'));
  assert.ok(hzSet.has('卖'), 'expected confusable 卖 to be included as distractor for 买');
});

test('buildDrillSession and advanceDrillSession implement smart error re-queue and combo tracking', () => {
  const pool = HANZI_BOOTCAMP_DECKS[0].chars.slice(0, 5);
  let session = buildDrillSession(pool, { count: 5, rng: () => 0.25 });
  assert.equal(session.queue.length, 5);
  assert.equal(session.done, false);

  // Answer first wrong -> should re-queue the character later in the same session
  const firstChar = session.queue[0].item.hz;
  session = advanceDrillSession(session, false, () => 0.25);
  assert.equal(session.wrong, 1);
  assert.equal(session.combo, 0);
  assert.equal(session.requeuedCount, 1);
  assert.equal(session.queue.length, 6);
  assert.ok(session.missedChars.includes(firstChar));

  // Answer remaining correctly
  while (!session.done) {
    session = advanceDrillSession(session, true, () => 0.25);
  }
  assert.equal(session.done, true);
  assert.equal(session.correct, 5);
  assert.equal(session.bestCombo, 5);
});

test('Picture-book scenes and SVG generator cover all 80 Hanzi characters', () => {
  for (const ch of ALL_BOOTCAMP_CHARS) {
    assert.ok(PICTURE_BOOK_SCENES[ch.hz], `missing picture-book scene for ${ch.hz}`);
    const meta = getPictureBookMeta(ch);
    assert.ok(meta.icon && meta.visualCue && meta.label);
    const svg = buildPictureBookSvg(ch);
    assert.ok(svg.includes('<svg') && svg.includes('</svg>'));
  }
});

test('SRS flashcard queue prioritizes due -> learning -> new and re-queues on again', () => {
  let store = { chars: {} };
  store = recordCharAttempt(store, '日', { correct: false, todayKey: '2026-12-18' }); // due today & learning
  store = recordCharAttempt(store, '月', { correct: true, rate: 'good', todayKey: '2026-12-18' }); // due later

  const queue = buildSrsFlashcardQueue(store, { deckId: 'nature-picto', limit: 6, todayKey: '2026-12-18' });
  assert.equal(queue.length, 6);
  assert.equal(queue[0].hz, '日');
  assert.equal(queue[0].queueTag, 'due');

  const afterAgain = advanceFlashcardQueue(queue, 0, 'again');
  assert.equal(afterAgain.requeued, true);
  assert.equal(afterAgain.queue.length, 7);
  assert.equal(afterAgain.queue[3].hz, '日');
  assert.equal(afterAgain.queue[3].queueTag, 'again');

  const afterGood = advanceFlashcardQueue(queue, 0, 'good');
  assert.equal(afterGood.requeued, false);
  assert.equal(afterGood.queue.length, 6);
});

test('computeCopybookGuideOpacity fades progressively from strong trace to faint to blank', () => {
  assert.equal(computeCopybookGuideOpacity(0, 9), 0.42);
  assert.equal(computeCopybookGuideOpacity(2, 9), 0.42);
  assert.equal(computeCopybookGuideOpacity(3, 9), 0.17);
  assert.equal(computeCopybookGuideOpacity(5, 9), 0.17);
  assert.equal(computeCopybookGuideOpacity(6, 9), 0);
  assert.equal(computeCopybookGuideOpacity(8, 9), 0);
});
