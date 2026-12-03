import { mergeCloudProgressData } from '../modules/progress-merge.js';

export function createCloudSync({
  authState, state, storageKey, progressQueue, isSignedIn, isCloudOrigin,
  updateAuthButton, ensureTodayDaily, computeStats, updateDashboard,
  emit, renderVocab, renderProfilePage, renderTutorPage, showToast, setLastKnownStats
}) {
  const merge = (localP, cloudP) => {
    const merged = mergeCloudProgressData(localP, cloudP);
    ensureTodayDaily(merged);
    return merged;
  };
  const push = async (silent = true) => {
    if (!isSignedIn() || !isCloudOrigin()) return;
    authState.syncing = true;
    updateAuthButton();
    try {
      const res = await fetch('/api/me/progress', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ progress: state.progress })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        progressQueue.clear();
        authState.lastSyncedAt = data.updatedAt || new Date().toISOString();
        if (!silent) showToast('ซิงก์ข้อมูลลงฐานข้อมูลเรียบร้อย!', '', false);
      } else {
        progressQueue.enqueue(state.progress);
        if (!silent) showToast(data.error || 'ไม่สามารถซิงก์ข้อมูลได้', '', false);
      }
    } catch {
      progressQueue.enqueue(state.progress);
      if (!silent) showToast('เชื่อมต่อฐานข้อมูลไม่ได้ชั่วคราว', '', false);
    } finally {
      authState.syncing = false;
      updateAuthButton();
    }
  };
  const schedule = () => {
    if (!isSignedIn() || !isCloudOrigin()) return;
    if (authState.syncTimer) clearTimeout(authState.syncTimer);
    authState.syncTimer = setTimeout(() => { authState.syncTimer = null; push(true); }, 1200);
  };
  const pull = async (silent = true) => {
    if (!isSignedIn() || !isCloudOrigin()) return;
    authState.syncing = true;
    updateAuthButton();
    try {
      const res = await fetch('/api/me/progress', { credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        if (data.progress && typeof data.progress === 'object' && Object.keys(data.progress).length > 0) {
          const before = computeStats();
          const preservedCourse = state.progress?.activeCourse;
          state.progress = merge(state.progress, data.progress);
          if (preservedCourse) {
            state.progress.activeCourse = preservedCourse;
            if (typeof document !== 'undefined') {
              document.documentElement.dataset.course = preservedCourse;
            }
          }
          try { localStorage.setItem(storageKey, JSON.stringify(state.progress)); } catch { /* ignore */ }
          authState.lastSyncedAt = data.updatedAt || new Date().toISOString();
          const after = computeStats();
          setLastKnownStats?.(after);
          updateDashboard();
          emit('cloud-synced', { progress: state.progress, stats: after });
          if (state.activeTab === 'vocab') renderVocab();
          if (state.activeTab === 'profile') renderProfilePage();
          if (state.activeTab === 'tutor') renderTutorPage();
          if (!silent) showToast(`ซิงก์ข้อมูลสำเร็จ! ระดับของคุณคือ LV.${after.level}`, `${after.xp.toLocaleString()} XP`, after.level > before.level);
          else if (after.level > before.level) showToast(`ซิงก์ข้อมูลจากอุปกรณ์อื่นสำเร็จ! ปรับขึ้นเป็น LV.${after.level}`, `+${after.xp - before.xp} XP`, true);
        }
        await push(true);
      }
    } catch { /* offline errors are handled by the next online/focus retry */ }
    finally { authState.syncing = false; updateAuthButton(); }
  };
  return { merge, push, pull, schedule };
}
