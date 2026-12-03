// Lightweight production diagnostics. No user content or identifiers are collected.
export function initPerformanceMonitor({ appVersion = '1', onEvent } = {}) {
  if (typeof window === 'undefined') return () => {};
  const metrics = window.__nihaoPerf = window.__nihaoPerf || { appVersion, events: [] };
  const record = (type, value = {}) => {
    const event = { type, at: Math.round(performance.now()), ...value };
    metrics.events.push(event);
    if (metrics.events.length > 50) metrics.events.shift();
    try { onEvent?.(event); } catch { /* telemetry must never affect the app */ }
    window.dispatchEvent(new CustomEvent('nihao:diagnostic', { detail: event }));
  };
  const onError = (event) => record('error', { name: event?.error?.name || 'window-error' });
  const onRejection = () => record('unhandled-rejection');
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  if ('PerformanceObserver' in window) {
    try {
      const observer = new PerformanceObserver((list) => list.getEntries().forEach((entry) => {
        if (entry.entryType === 'largest-contentful-paint') record('lcp', { ms: Math.round(entry.startTime) });
        if (entry.entryType === 'first-input') record('first-input', { ms: Math.round(entry.processingStart - entry.startTime) });
      }));
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
      try { observer.observe({ type: 'first-input', buffered: true }); } catch { /* unsupported */ }
    } catch { /* diagnostics must never affect the app */ }
  }
  record('app-start');
  return () => { window.removeEventListener('error', onError); window.removeEventListener('unhandledrejection', onRejection); };
}
