// Web Worker + Pre-indexed Off-Main-Thread Lexicon Search Engine
// Parses and indexes all 10,969+ HSK words inside a dedicated Worker (with automatic in-memory fallback
// for Node tests / environments without Worker) so typing in Quick Dictionary (`/`) has 0ms UI jank.

const WORKER_SOURCE = `
let indexed = [];

function stripTones(str) {
  return String(str || '')
    .replace(/[üǖǘǚǜ]/gi, 'v')
    .normalize('NFD')
    .replace(/[\\u0300-\\u036f]/g, '')
    .toLowerCase()
    .trim();
}

self.onmessage = (e) => {
  const msg = e.data || {};
  if (msg.type === 'INIT') {
    const raw = Array.isArray(msg.entries) ? msg.entries : [];
    indexed = raw.map((row) => {
      const isArr = Array.isArray(row);
      const hz = String(isArr ? row[0] : (row.hanzi || row.hz || ''));
      const py = String(isArr ? row[1] : (row.pinyin || row.py || ''));
      const th = String(isArr ? row[2] : (row.meaning || row.th || ''));
      const lv = isArr ? row[3] : row.level;
      const pyLow = py.toLowerCase();
      const pyPlain = stripTones(py);
      return {
        hz,
        py,
        th,
        tag: lv ? ('HSK ' + lv) : (row.tag || 'คลังศัพท์'),
        extra: row.extra || '',
        baseBoost: Number(row.baseBoost || 0),
        pyLow,
        pyPlain,
        pyPlainU: pyPlain.replace(/v/g, 'u'),
        thLow: th.toLowerCase()
      };
    });
    self.postMessage({ type: 'READY', count: indexed.length });
    return;
  }

  if (msg.type === 'SEARCH') {
    const q = String(msg.query || '').trim();
    const limit = Number(msg.limit) || 24;
    if (!q) {
      self.postMessage({ type: 'RESULTS', reqId: msg.reqId, results: [] });
      return;
    }
    const qLower = q.toLowerCase();
    const qNoTone = stripTones(q);
    const qNoToneU = qNoTone.replace(/v/g, 'u');

    const hits = [];
    for (let i = 0; i < indexed.length; i++) {
      const it = indexed[i];
      let sc = 0;
      if (it.hz === q) sc = 5;
      else if (it.hz.includes(q)) sc = 3;
      else if (it.pyLow === qLower || it.pyPlain === qNoTone) sc = 2.6;
      else if (it.pyLow.includes(qLower) || it.pyPlain.includes(qNoTone) || it.pyPlainU.includes(qNoToneU)) sc = 2;
      else if (it.thLow.includes(qLower)) sc = 1;

      if (sc > 0) {
        hits.push({
          sc: sc + it.baseBoost,
          hz: it.hz,
          py: it.py,
          th: it.th,
          tag: it.tag,
          extra: it.extra
        });
      }
    }

    hits.sort((a, b) => b.sc - a.sc || a.hz.length - b.hz.length);
    const seen = new Set();
    const out = [];
    for (let i = 0; i < hits.length && out.length < limit; i++) {
      const h = hits[i];
      const k = h.hz + '|' + h.py;
      if (seen.has(k)) continue;
      seen.add(k);
      out.push(h);
    }
    self.postMessage({ type: 'RESULTS', reqId: msg.reqId, results: out });
  }
};
`;

let workerInstance = null;
let workerReady = false;
let indexedSignature = '';
let seqId = 0;
const pendingCallbacks = new Map();

function ensureWorker() {
  if (workerInstance) return workerInstance;
  if (typeof window === 'undefined' || typeof Worker === 'undefined' || typeof Blob === 'undefined') {
    return null;
  }
  try {
    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    workerInstance = new Worker(url);
    workerInstance.onmessage = (e) => {
      const data = e.data || {};
      if (data.type === 'READY') {
        workerReady = true;
      } else if (data.type === 'RESULTS') {
        const resolve = pendingCallbacks.get(data.reqId);
        if (resolve) {
          pendingCallbacks.delete(data.reqId);
          resolve(data.results || []);
        }
      }
    };
    workerInstance.onerror = () => {
      workerInstance = null;
      workerReady = false;
    };
    return workerInstance;
  } catch {
    return null;
  }
}

export function syncLexiconWorkerIndex({ mnemonics = [], survival = [], vocabWords = [], lexicon = [] } = {}) {
  const sig = `${mnemonics.length}:${survival.length}:${vocabWords.length}:${lexicon.length}`;
  if (sig === indexedSignature && workerReady) return true;
  const w = ensureWorker();
  if (!w) return false;
  indexedSignature = sig;
  const combined = [
    ...mnemonics.map((m) => ({ hz: m.hz, py: m.py, th: m.th, tag: 'อักษรเดือนแรก', extra: m.story || '', baseBoost: 1 })),
    ...survival.map((s) => ({ hz: s.hz, py: s.py, th: s.th, tag: '50 ประโยคเอาตัวรอด', extra: s.tip || '', baseBoost: 0.4 })),
    ...vocabWords.map((v) => ({ hz: v.hanzi || v.hz, py: v.pinyin || v.py, th: v.meaning || v.th, tag: 'คำศัพท์พื้นฐาน', extra: '', baseBoost: 0.2 })),
    ...lexicon.map((l) => (Array.isArray(l) ? l : { hz: l.hanzi || l.hz, py: l.pinyin || l.py, th: l.meaning || l.th, level: l.level, baseBoost: -0.5 }))
  ];
  w.postMessage({ type: 'INIT', entries: combined });
  return true;
}

export function searchLexiconWorker(query, limit = 24) {
  const w = ensureWorker();
  if (!w) return Promise.resolve(null);
  const reqId = ++seqId;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (pendingCallbacks.has(reqId)) {
        pendingCallbacks.delete(reqId);
        resolve(null);
      }
    }, 250);
    pendingCallbacks.set(reqId, (res) => {
      clearTimeout(timer);
      resolve(res);
    });
    w.postMessage({ type: 'SEARCH', reqId, query, limit });
  });
}
