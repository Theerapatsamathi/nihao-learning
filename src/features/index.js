// Feature plugin entry with prioritized boot + idle prefetching.
// Critical landing & shell modules load immediately so the Unified Today Hub,
// Quick Dictionary (`/`), language switcher, and sidebar organizer are instant;
// secondary heavy studios load right after paint / during idle time without blocking FCP/TTI.

const criticalModules = [
  () => import('./month1/index.js'),
  () => import('./platform/index.js'),
  () => import('./motivation/index.js')
];

const deferredModules = [
  () => import('./arena/index.js'),
  () => import('./lesson-path/index.js'),
  () => import('./speak-studio/index.js'),
  () => import('./games-reading/index.js'),
  () => import('./learning-os/index.js')
];

function scheduleIdleBatch(fn) {
  if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
    return new Promise((resolve) => window.requestIdleCallback(() => resolve(fn()), { timeout: 350 }));
  }
  return new Promise((resolve) => setTimeout(() => resolve(fn()), 40));
}

const hasDuelDeepLink =
  typeof window !== 'undefined' &&
  new URLSearchParams(window.location.search).has('duel');

export const ready = (async () => {
  const firstWave = hasDuelDeepLink
    ? [...criticalModules, () => import('./arena/index.js')]
    : criticalModules;

  await Promise.all(
    firstWave.map((load) => load().catch((err) => console.error('[features] critical module failed', err)))
  );

  // Do not make secondary studios part of the boot contract. Today, navigation,
  // auth, and course switching must be interactive even if one optional module
  // has a runtime error or a slow network response.
  scheduleIdleBatch(() =>
    Promise.all(
      deferredModules.map((load) => load().catch((err) => console.error('[features] deferred module failed', err)))
    )
  ).catch((err) => console.error('[features] deferred batch failed', err));
})();
