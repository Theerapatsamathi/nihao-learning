// Pure business logic for Intensive Hanzi Memorization Bootcamp (FSRS scheduling, Focus Batches, Active Recall Drills & Error Re-queue)
import { mark, hasMastery } from './hanzi-memory.js';
import { computeNextFsrs, computeRetrievability, normalizeSrsEntry } from '../../modules/srs-sm2.js';
import { HANZI_BOOTCAMP_DECKS, ALL_BOOTCAMP_CHARS, BOOTCAMP_CHAR_MAP } from './hanzi-master-data.js';

export function getTodayDateKey(now = new Date()) {
  const d = new Date(now);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

/**
 * Normalizes a character mastery record stored in ext.hanziMaster.chars[hz].
 */
export function normalizeCharRecord(raw, todayKey = getTodayDateKey()) {
  const fsrs = raw?.fsrs ? normalizeSrsEntry(raw.fsrs, todayKey) : null;
  const correctCount = Number.isFinite(raw?.correctCount)
    ? Math.max(0, Math.floor(raw.correctCount))
    : 0;
  const wrongCount = Number.isFinite(raw?.wrongCount) ? Math.max(0, Math.floor(raw.wrongCount)) : 0;
  const streak = Number.isFinite(raw?.streak) ? Math.max(0, Math.floor(raw.streak)) : 0;
  const traceCount = Number.isFinite(raw?.traceCount) ? Math.max(0, Math.floor(raw.traceCount)) : 0;
  const lastSeenAt = Number.isFinite(raw?.lastSeenAt) ? raw.lastSeenAt : 0;

  return {
    fsrs,
    correctCount,
    wrongCount,
    streak,
    traceCount,
    lastSeenAt,
    status: classifyMasteryStatus({
      fsrs,
      correctCount,
      wrongCount,
      streak,
      skills: raw?.skills,
      step: raw?.step,
    }),
  };
}

/**
 * Classifies a character into 4 clear mastery tiers:
 * - 'new'      : never studied
 * - 'learning' : studied but not yet solid (low streak or recently lapsed)
 * - 'review'   : remembered in drills, scheduled in FSRS
 * - 'mastered' : solid long-term stability (interval >= 7d & streak >= 3) or high streak >= 5
 */
export function classifyMasteryStatus(rec) {
  const reviews = rec?.fsrs?.reviews || 0;
  const total = (rec?.correctCount || 0) + (rec?.wrongCount || 0);
  if (reviews === 0 && total === 0) return rec.skills?.trace ? 'learning' : 'new';
  const interval = rec?.fsrs?.interval || 0;
  const streak = rec?.streak || 0;
  if ((interval >= 7 && streak >= 3) || (interval >= 14 && streak >= 2) || streak >= 6) {
    if (rec.skills && !hasMastery(rec)) return 'review';
    return 'mastered';
  }
  if (streak >= 2 && interval >= 1) {
    return 'review';
  }
  return 'learning';
}

/**
 * Records a drill/flashcard/focus attempt for a Hanzi character and updates its FSRS schedule.
 * Returns a brand-new state object (pure function).
 */
export function recordCharAttempt(
  prevStore,
  hz,
  {
    skill = null,
    correct = true,
    rate = null, // 'again' | 'hard' | 'good' | 'easy'
    traced = false,
    todayKey = getTodayDateKey(),
    nowMs = Date.now(),
  } = {},
) {
  const store = prevStore && typeof prevStore === 'object' ? prevStore : {};
  const chars = { ...(store.chars || {}) };
  const cur = normalizeCharRecord(chars[hz], todayKey);

  const resolvedRate = rate || (correct ? (cur.streak >= 3 ? 'easy' : 'good') : 'again');
  const isPass = resolvedRate !== 'again';
  const nextFsrs = computeNextFsrs(cur.fsrs || {}, resolvedRate, todayKey, nowMs);

  const nextRec = {
    ...chars[hz],
    fsrs: nextFsrs,
    correctCount: cur.correctCount + (isPass ? 1 : 0),
    wrongCount: cur.wrongCount + (isPass ? 0 : 1),
    streak: isPass ? cur.streak + 1 : 0,
    traceCount: cur.traceCount + (traced ? 1 : 0),
    lastSeenAt: nowMs,
  };
  if (skill === 'trace' || (skill === 'write' && correct && chars[hz]?.lastWrite === todayKey)) {
    Object.assign(nextRec, cur, {
      traceCount: cur.traceCount + Number(skill === 'trace' && correct),
      lastSeenAt: nowMs,
    });
  }
  if (skill === 'write') nextRec.lastWrite = todayKey;
  if (skill) mark(nextRec, skill, correct, todayKey);
  nextRec.status = classifyMasteryStatus(nextRec);

  chars[hz] = nextRec;
  return {
    ...store,
    chars,
    totalDrills: (Number(store.totalDrills) || 0) + 1,
    lastStudiedDate: todayKey,
  };
}

/**
 * Returns characters due for FSRS review today (or overdue), sorted by lowest retrievability first.
 */
export function getDueHanziList(store, todayKey = getTodayDateKey(), deckId = 'all') {
  const pool =
    deckId === 'all' ? ALL_BOOTCAMP_CHARS : ALL_BOOTCAMP_CHARS.filter((c) => c.deckId === deckId);
  const charsMap = store?.chars || {};
  const due = [];

  for (const item of pool) {
    const raw = charsMap[item.hz];
    if (!raw?.fsrs || !raw.fsrs.reviews) continue;
    const norm = normalizeSrsEntry(raw.fsrs, todayKey);
    if (!norm.nextDue || norm.nextDue <= todayKey) {
      const r = computeRetrievability(norm, todayKey);
      due.push({ ...item, record: normalizeCharRecord(raw, todayKey), retrievability: r });
    }
  }

  due.sort((a, b) => a.retrievability - b.retrievability);
  return due;
}

/**
 * Returns characters that the learner struggles with most (lapses, wrongCount, or low streak).
 */
export function getWeakHanziList(store, deckId = 'all', limit = 12, todayKey = getTodayDateKey()) {
  const pool =
    deckId === 'all' ? ALL_BOOTCAMP_CHARS : ALL_BOOTCAMP_CHARS.filter((c) => c.deckId === deckId);
  const charsMap = store?.chars || {};
  const scored = [];

  for (const item of pool) {
    const raw = charsMap[item.hz];
    if (!raw) continue;
    const rec = normalizeCharRecord(raw, todayKey);
    const lapses = rec.fsrs?.lapses || 0;
    const weaknessScore =
      rec.wrongCount * 3 + lapses * 4 + (rec.status === 'learning' ? 2 : 0) - rec.streak;
    if (rec.wrongCount > 0 || lapses > 0 || rec.status === 'learning') {
      scored.push({ ...item, record: rec, weaknessScore });
    }
  }

  scored.sort((a, b) => b.weaknessScore - a.weaknessScore);
  return scored.slice(0, limit);
}

/**
 * Computes mastery stats for a specific deck or all decks.
 */
export function getDeckStats(store, deckId = 'all', todayKey = getTodayDateKey()) {
  const pool =
    deckId === 'all' ? ALL_BOOTCAMP_CHARS : ALL_BOOTCAMP_CHARS.filter((c) => c.deckId === deckId);
  const charsMap = store?.chars || {};

  let newCount = 0;
  let learningCount = 0;
  let reviewCount = 0;
  let masteredCount = 0;
  let dueCount = 0;

  for (const item of pool) {
    const rec = normalizeCharRecord(charsMap[item.hz], todayKey);
    if (rec.status === 'new') newCount++;
    else if (rec.status === 'learning') learningCount++;
    else if (rec.status === 'review') reviewCount++;
    else if (rec.status === 'mastered') masteredCount++;

    if (rec.fsrs && rec.fsrs.reviews > 0 && (!rec.fsrs.nextDue || rec.fsrs.nextDue <= todayKey)) {
      dueCount++;
    }
  }

  const total = pool.length;
  const startedCount = total - newCount;
  // Weighted mastery score: learning=35%, review=75%, mastered=100%
  const weighted = learningCount * 0.35 + reviewCount * 0.75 + masteredCount * 1.0;
  const pct = total > 0 ? Math.round((weighted / total) * 100) : 0;

  return {
    deckId,
    total,
    startedCount,
    newCount,
    learningCount,
    reviewCount,
    masteredCount,
    dueCount,
    pct,
  };
}

/**
 * Selects a bite-sized batch (default 5 chars) for Focus Learn mode:
 * prioritizes 'learning' chars first, then 'new' chars, then falls back to earliest chars in the deck.
 */
export function selectFocusBatch(store, deckId, batchSize = 5, todayKey = getTodayDateKey()) {
  const deck = HANZI_BOOTCAMP_DECKS.find((d) => d.id === deckId) || HANZI_BOOTCAMP_DECKS[0];
  const charsMap = store?.chars || {};
  const learning = [];
  const fresh = [];
  const rest = [];

  for (const c of deck.chars) {
    const rec = normalizeCharRecord(charsMap[c.hz], todayKey);
    const enriched = { ...c, deckId: deck.id, record: rec };
    if (rec.status === 'learning') learning.push(enriched);
    else if (rec.status === 'new') fresh.push(enriched);
    else rest.push(enriched);
  }

  return [...learning, ...fresh, ...rest].slice(0, Math.min(batchSize, deck.chars.length));
}

function shuffleCopy(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Picks 3 smart distractors for a target character, prioritizing visually confusable characters first!
 */
export function pickSmartDistractors(
  target,
  allChars = ALL_BOOTCAMP_CHARS,
  count = 3,
  rng = Math.random,
) {
  const distractors = [];
  const usedHz = new Set([target.hz]);

  // 1. Prioritize confusables so learner truly distinguishes lookalike characters
  const confusableItems = (target.confusables || [])
    .map((hz) => BOOTCAMP_CHAR_MAP.get(hz))
    .filter((item) => item && !usedHz.has(item.hz));

  for (const item of shuffleCopy(confusableItems, rng)) {
    if (distractors.length >= count) break;
    usedHz.add(item.hz);
    distractors.push(item);
  }

  // 2. Fill remaining slots from same deck, then global pool
  if (distractors.length < count) {
    const sameDeck = shuffleCopy(
      allChars.filter((c) => c.deckId === target.deckId && !usedHz.has(c.hz)),
      rng,
    );
    for (const item of sameDeck) {
      if (distractors.length >= count) break;
      usedHz.add(item.hz);
      distractors.push(item);
    }
  }

  if (distractors.length < count) {
    const others = shuffleCopy(
      allChars.filter((c) => !usedHz.has(c.hz)),
      rng,
    );
    for (const item of others) {
      if (distractors.length >= count) break;
      usedHz.add(item.hz);
      distractors.push(item);
    }
  }

  return distractors;
}

/**
 * Builds an active-recall drill session with mixed question types:
 * - 'hz-to-th' : See big Hanzi -> choose Thai meaning
 * - 'hz-to-py' : See big Hanzi -> choose Pinyin
 * - 'th-to-hz' : See Thai meaning (+ listen audio) -> choose correct Hanzi (hardest!)
 */
export function buildDrillSession(
  targetChars,
  {
    count = 10,
    modes = ['hz-to-th', 'hz-to-py', 'th-to-hz'],
    allChars = ALL_BOOTCAMP_CHARS,
    rng = Math.random,
  } = {},
) {
  const pool =
    Array.isArray(targetChars) && targetChars.length > 0 ? targetChars : ALL_BOOTCAMP_CHARS.slice(0, 10);

  const expanded = [];
  while (expanded.length < count) {
    expanded.push(...shuffleCopy(pool, rng));
  }
  const picked = expanded.slice(0, count);

  const queue = picked.map((item, idx) => {
    const mode = modes[idx % modes.length];
    const key = mode === 'hz-to-py' ? 'py' : mode === 'hz-to-th' ? 'th' : 'hz';
    const seen = new Set([item[key]]);
    const distractors = [...pickSmartDistractors(item, allChars, 3, rng), ...allChars]
      .filter((c) => {
        if (seen.has(c[key])) return false;
        seen.add(c[key]);
        return true;
      })
      .slice(0, 3);
    const options = shuffleCopy([item, ...distractors], rng).map((opt) => ({
      hz: opt.hz,
      py: opt.py,
      th: opt.th,
      isCorrect: opt.hz === item.hz,
    }));
    return {
      uid: `${item.hz}-${mode}-${idx}`,
      item,
      mode,
      options,
      retries: 0,
    };
  });

  return {
    queue,
    index: 0,
    totalInitial: queue.length,
    correct: 0,
    wrong: 0,
    combo: 0,
    bestCombo: 0,
    missedChars: [],
    requeuedCount: 0,
    done: queue.length === 0,
  };
}

/**
 * Advances a drill session after the user answers the current question.
 * Implements Smart Error Re-queue: if wrong, inserts the missed character 2-3 slots ahead
 * (up to 2 retries per item) so the learner reinforces it immediately in the same session!
 */
export function advanceDrillSession(session, isCorrect, rng = Math.random) {
  if (!session || session.done || session.index >= session.queue.length) {
    return { ...session, done: true };
  }

  const current = session.queue[session.index];
  const nextQueue = [...session.queue];
  let requeuedCount = session.requeuedCount || 0;
  const missedChars = [...(session.missedChars || [])];

  if (!isCorrect) {
    if (!missedChars.includes(current.item.hz)) {
      missedChars.push(current.item.hz);
    }
    if ((current.retries || 0) < 2) {
      const retryCard = {
        ...current,
        uid: `${current.uid}-retry${(current.retries || 0) + 1}`,
        options: shuffleCopy(current.options, rng),
        retries: (current.retries || 0) + 1,
      };
      const insertAt = Math.min(nextQueue.length, session.index + 3);
      nextQueue.splice(insertAt, 0, retryCard);
      requeuedCount++;
    }
  }

  const nextIndex = session.index + 1;
  const nextCombo = isCorrect ? (session.combo || 0) + 1 : 0;
  const bestCombo = Math.max(session.bestCombo || 0, nextCombo);

  return {
    ...session,
    queue: nextQueue,
    index: nextIndex,
    correct: (session.correct || 0) + (isCorrect ? 1 : 0),
    wrong: (session.wrong || 0) + (isCorrect ? 0 : 1),
    combo: nextCombo,
    bestCombo,
    missedChars,
    requeuedCount,
    done: nextIndex >= nextQueue.length,
  };
}

/**
 * Builds an Anki-style SRS Flashcard queue:
 * 1) Due / overdue FSRS cards sorted by lowest retrievability first
 * 2) In-progress 'learning' cards
 * 3) Fresh 'new' cards from the chosen deck (when includeNew is true)
 */
export function buildSrsFlashcardQueue(
  store,
  { deckId = 'all', limit = 15, includeNew = true, todayKey = getTodayDateKey() } = {},
) {
  const due = getDueHanziList(store, todayKey, deckId).map((c) => ({
    ...c,
    queueTag: 'due',
    requeued: 0,
  }));
  const seen = new Set(due.map((c) => c.hz));

  const pool =
    deckId === 'all' ? ALL_BOOTCAMP_CHARS : ALL_BOOTCAMP_CHARS.filter((c) => c.deckId === deckId);
  const charsMap = store?.chars || {};

  const learning = [];
  const fresh = [];
  for (const item of pool) {
    if (seen.has(item.hz)) continue;
    const rec = normalizeCharRecord(charsMap[item.hz], todayKey);
    const retrievability =
      rec.fsrs && rec.fsrs.reviews > 0 ? computeRetrievability(rec.fsrs, todayKey) : 0;
    if (rec.status === 'learning') {
      learning.push({ ...item, record: rec, retrievability, queueTag: 'learning', requeued: 0 });
    } else if (includeNew && rec.status === 'new') {
      fresh.push({ ...item, record: rec, retrievability: 0, queueTag: 'new', requeued: 0 });
    }
  }

  return [...due, ...learning, ...fresh].slice(0, limit);
}

/**
 * Advances an SRS Flashcard queue.
 * When rated 'again' (forgot), re-inserts the card 2-3 positions ahead (up to 3 times)
 * so the learner genuinely recalls it before finishing the review session.
 */
export function advanceFlashcardQueue(queue, idx, rate) {
  const nextQueue = [...(queue || [])];
  const card = nextQueue[idx];
  if (card && rate === 'again' && (card.requeued || 0) < 3) {
    const retryCard = { ...card, requeued: (card.requeued || 0) + 1, queueTag: 'again' };
    const insertAt = Math.min(nextQueue.length, idx + 3);
    nextQueue.splice(insertAt, 0, retryCard);
  }
  return {
    queue: nextQueue,
    nextIdx: idx + 1,
    requeued: Boolean(card && rate === 'again' && (card.requeued || 0) < 3),
  };
}

/**
 * Progressive fading guide opacity for heavy copybook practice (6 / 9 / 12 cells):
 * - First third: bold trace guide (0.42)
 * - Middle third: faint memory hint (0.17)
 * - Final third: blank grid for pure recall writing (0)
 */
export function computeCopybookGuideOpacity(cellIndex, totalCells = 9) {
  const total = Math.max(1, totalCells);
  const strongEnd = Math.max(1, Math.ceil(total / 3));
  const faintEnd = Math.max(strongEnd + 1, Math.ceil((total * 2) / 3));
  if (cellIndex < strongEnd) return 0.42;
  if (cellIndex < faintEnd) return 0.17;
  return 0;
}
