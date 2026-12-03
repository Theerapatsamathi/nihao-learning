export function createTtsCache({ maxEntries = 240, maxConcurrentPrefetch = 2 } = {}) {
  const cache = new Map();
  const inflight = new Map();
  const prefetchQueue = [];
  let activePrefetch = 0;
  let disabled = false;

  const storeBlobUrl = (key, blob) => {
    const objUrl = URL.createObjectURL(blob);
    if (cache.size >= maxEntries) {
      const oldestKey = cache.keys().next().value;
      const oldUrl = cache.get(oldestKey);
      cache.delete(oldestKey);
      try { URL.revokeObjectURL(oldUrl); } catch { /* ignore */ }
    }
    cache.set(key, objUrl);
    return objUrl;
  };

  const fetchAndCache = async (text, lang) => {
    if (disabled) throw new Error('Server TTS disabled');
    const clean = String(text || '').trim();
    if (!clean) throw new Error('Empty text');
    const key = `${lang}::${clean}`;
    if (cache.has(key)) return cache.get(key);
    if (inflight.has(key)) return inflight.get(key);

    const reqPromise = (async () => {
      const url = `/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(clean)}`;
      const res = await fetch(url, { credentials: 'same-origin' });
      if (res.status === 501) { disabled = true; throw new Error('TTS provider not configured'); }
      if (!res.ok) throw new Error(`TTS HTTP ${res.status}`);
      const blob = await res.blob();
      if (!blob || blob.size < 200) throw new Error('Empty TTS audio');
      return storeBlobUrl(key, blob);
    })().finally(() => {
      inflight.delete(key);
    });

    inflight.set(key, reqPromise);
    return reqPromise;
  };

  const pumpPrefetch = () => {
    if (disabled) {
      prefetchQueue.length = 0;
      return;
    }
    while (activePrefetch < maxConcurrentPrefetch && prefetchQueue.length > 0) {
      const next = prefetchQueue.shift();
      const key = `${next.lang}::${next.text}`;
      if (cache.has(key) || inflight.has(key)) continue;
      activePrefetch++;
      fetchAndCache(next.text, next.lang)
        .catch(() => {})
        .finally(() => {
          activePrefetch--;
          pumpPrefetch();
        });
    }
  };

  return {
    getBlobUrl(text, lang = 'zh-CN') {
      return fetchAndCache(text, lang);
    },
    preload(texts, lang = 'zh-CN') {
      if (disabled) return;
      if (typeof window !== 'undefined' && window.location?.protocol === 'file:') return;
      const list = Array.isArray(texts) ? texts : [texts];
      for (const raw of list) {
        const clean = String(raw || '').replace(/…/g, '').replace(/\s*\/\s*.*/, '').trim();
        if (!clean || clean.length > 160) continue;
        const key = `${lang}::${clean}`;
        if (cache.has(key) || inflight.has(key)) continue;
        if (!prefetchQueue.some((q) => q.lang === lang && q.text === clean)) {
          prefetchQueue.push({ text: clean, lang });
        }
      }
      if (prefetchQueue.length > 16) prefetchQueue.splice(0, prefetchQueue.length - 16);
      pumpPrefetch();
    },
    has(text, lang = 'zh-CN') {
      return cache.has(`${lang}::${String(text || '').trim()}`);
    },
    clear() {
      prefetchQueue.length = 0;
      for (const url of cache.values()) { try { URL.revokeObjectURL(url); } catch { /* ignore */ } }
      cache.clear();
      inflight.clear();
      disabled = false;
    },
    size: () => cache.size
  };
}
