// Closed-Loop AI Memory Engine (จำจุดอ่อนข้ามโหมดอัตโนมัติ)
// Captures weak pronunciations, missed tones, and lifesaver cheat-sheet usage across
// Live AI Voice Call, Shadowing Studio, C-Drama Dubbing, and Smart Daily Flow,
// persists via NihaoCore (synced to Cloud Firestore), and feeds back into AI Tutor/Call & FSRS!

const STORAGE_FALLBACK_KEY = 'nihao_ai_memory_v1';
const MAX_MEMORY_ITEMS = 45;

function cleanHzKey(hz = '') {
  return String(hz || '')
    .replace(/[^\u4e00-\u9fff]/g, '')
    .trim();
}

function readRawStore(core) {
  if (core && typeof core.getExt === 'function') {
    const ext = core.getExt('ai-memory');
    if (ext && Array.isArray(ext.items)) return ext;
  }
  try {
    const raw = localStorage.getItem(STORAGE_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items)) return parsed;
    }
  } catch { /* ignore */ }
  return { items: [], totalCaptured: 0, totalGraduated: 0 };
}

function writeRawStore(core, nextStore) {
  const safe = {
    items: Array.isArray(nextStore?.items) ? nextStore.items.slice(0, MAX_MEMORY_ITEMS) : [],
    totalCaptured: Number(nextStore?.totalCaptured) || 0,
    totalGraduated: Number(nextStore?.totalGraduated) || 0,
    updatedAt: Date.now()
  };
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_FALLBACK_KEY, JSON.stringify(safe));
    }
  } catch { /* ignore */ }
  if (core && typeof core.setExt === 'function') {
    core.setExt('ai-memory', safe, { save: true });
  }
  return safe;
}

export function getAiMemoryStats(core) {
  const store = readRawStore(core);
  const active = store.items.filter((it) => !it.graduated);
  const graduated = store.items.filter((it) => it.graduated);
  return {
    activeCount: active.length,
    graduatedCount: Math.max(graduated.length, store.totalGraduated || 0),
    totalCaptured: Math.max(store.items.length, store.totalCaptured || 0),
    items: store.items
  };
}

export function getActiveWeakMemory(core, limit = 6) {
  const store = readRawStore(core);
  return store.items
    .filter((it) => !it.graduated && cleanHzKey(it.hz).length > 0)
    .sort((a, b) => {
      const scoreDiff = (a.lastScore ?? 75) - (b.lastScore ?? 75);
      if (Math.abs(scoreDiff) > 8) return scoreDiff;
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    })
    .slice(0, Math.max(1, limit));
}

/**
 * Records a weak word/sentence into Closed-Loop AI Memory + Speak Studio Review Queue.
 */
export function recordAiWeakItem(core, {
  hz = '',
  py = '',
  th = '',
  score = 72,
  source = 'AI Coach',
  tip = '',
  reason = 'weak_tone'
} = {}) {
  const key = cleanHzKey(hz);
  if (!key || key.length > 28) return null;

  const store = readRawStore(core);
  const items = [...store.items];
  const now = Date.now();
  const numScore = Math.max(0, Math.min(100, Math.round(Number(score) || 70)));
  const idx = items.findIndex((it) => cleanHzKey(it.hz) === key);

  let entry;
  let isNew = false;
  if (idx >= 0) {
    const prev = items[idx];
    entry = {
      ...prev,
      hz: String(hz).trim() || prev.hz,
      py: String(py).trim() || prev.py || '',
      th: String(th).trim() || prev.th || '',
      lastScore: numScore,
      bestScore: Math.max(prev.bestScore || 0, numScore),
      lapses: (prev.lapses || 1) + 1,
      masteryCount: 0,
      graduated: false,
      source: String(source || prev.source || 'AI Coach').slice(0, 60),
      tip: String(tip || prev.tip || '').slice(0, 180),
      reason,
      updatedAt: now
    };
    items.splice(idx, 1);
    items.unshift(entry);
  } else {
    isNew = true;
    entry = {
      id: `mem_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      hz: String(hz).trim(),
      py: String(py).trim(),
      th: String(th).trim(),
      lastScore: numScore,
      bestScore: numScore,
      lapses: 1,
      masteryCount: 0,
      graduated: false,
      source: String(source || 'AI Coach').slice(0, 60),
      tip: String(tip || '').slice(0, 180),
      reason,
      createdAt: now,
      updatedAt: now
    };
    items.unshift(entry);
  }

  // Also mirror into Speak Studio reviewQueue so due badges & review drills include it automatically
  if (core && typeof core.getExt === 'function' && typeof core.setExt === 'function') {
    const ssExt = core.getExt('speak-studio') || {};
    const queue = Array.isArray(ssExt.reviewQueue) ? [...ssExt.reviewQueue] : [];
    const today = typeof core.todayKey === 'function' ? core.todayKey(0) : new Date().toISOString().slice(0, 10);
    const qIdx = queue.findIndex((q) => cleanHzKey(q.hz) === key);
    const qItem = {
      hz: entry.hz,
      py: entry.py,
      th: entry.th || `จาก ${entry.source}`,
      source: `🧠 AI Memory · ${entry.source}`,
      dueDate: today,
      box: 1,
      updatedAt: now
    };
    if (qIdx >= 0) queue[qIdx] = { ...queue[qIdx], ...qItem };
    else queue.unshift(qItem);
    core.setExt('speak-studio', { ...ssExt, reviewQueue: queue.slice(0, 80) }, { save: false });
  }

  writeRawStore(core, {
    items,
    totalCaptured: (store.totalCaptured || 0) + (isNew ? 1 : 0),
    totalGraduated: store.totalGraduated || 0
  });

  return entry;
}

/**
 * Checks if a spoken utterance successfully Redeems / Graduates any active weak items!
 * Returns list of graduated items (so UI can celebrate!).
 */
export function recordAiMasteredUtterance(core, { hz = '', score = 92 } = {}) {
  const spokenKey = cleanHzKey(hz);
  const numScore = Math.round(Number(score) || 0);
  if (!spokenKey || numScore < 86) return [];

  const store = readRawStore(core);
  let changed = false;
  let newlyGraduated = 0;
  const redeemed = [];

  const items = store.items.map((it) => {
    if (it.graduated) return it;
    const itemKey = cleanHzKey(it.hz);
    if (!itemKey) return it;
    // Match if exact match or if spoken sentence contains a >=2-char weak phrase (or weak phrase contains spoken >=2-char)
    const matched =
      spokenKey === itemKey ||
      (itemKey.length >= 2 && spokenKey.includes(itemKey)) ||
      (spokenKey.length >= 3 && itemKey.includes(spokenKey));
    if (!matched) return it;

    changed = true;
    const nextMastery = (it.masteryCount || 0) + 1;
    const graduated = nextMastery >= 2 || numScore >= 94;
    if (graduated) {
      newlyGraduated++;
      redeemed.push({ ...it, bestScore: Math.max(it.bestScore || 0, numScore), graduated: true });
    }
    return {
      ...it,
      lastScore: numScore,
      bestScore: Math.max(it.bestScore || 0, numScore),
      masteryCount: nextMastery,
      graduated,
      updatedAt: Date.now()
    };
  });

  if (changed) {
    writeRawStore(core, {
      items,
      totalCaptured: store.totalCaptured || items.length,
      totalGraduated: (store.totalGraduated || 0) + newlyGraduated
    });
  }
  return redeemed;
}

export function dismissAiWeakItem(core, idOrHz) {
  const store = readRawStore(core);
  const targetClean = cleanHzKey(idOrHz);
  const items = store.items.map((it) => {
    if (it.id === idOrHz || (targetClean && cleanHzKey(it.hz) === targetClean)) {
      return { ...it, graduated: true, updatedAt: Date.now() };
    }
    return it;
  });
  writeRawStore(core, {
    items,
    totalCaptured: store.totalCaptured || items.length,
    totalGraduated: (store.totalGraduated || 0) + 1
  });
}

export function buildWeakWordsPayload(core, maxItems = 4) {
  return getActiveWeakMemory(core, maxItems).map((it) => ({
    hz: it.hz,
    py: it.py || '',
    th: it.th || '',
    lastScore: it.lastScore || 70
  }));
}
