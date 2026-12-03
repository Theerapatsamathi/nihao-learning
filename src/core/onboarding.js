const KEY = 'nihao-onboarding-v1';
export function initOnboarding(core) {
  if (!core || typeof document === 'undefined') return;
  let seen = false;
  try { seen = localStorage.getItem(KEY) === 'done'; } catch { /* ignore */ }
  const p = core.state?.progress || {};
  if (seen || Object.keys(p.activity || {}).length > 0 || Object.keys(p.dayScores || {}).length > 0) return;
  const backdrop = document.createElement('div');
  backdrop.className = 'nihao-onboarding-backdrop';
  backdrop.innerHTML = `<section class="nihao-onboarding-card" role="dialog" aria-modal="false" aria-labelledby="nihao-onboarding-title"><button type="button" class="nihao-onboarding-close" aria-label="ปิด">×</button><div class="m1-tag">🌱 เริ่มต้นแบบพอดีสำหรับคุณ</div><h2 id="nihao-onboarding-title">เรียนจีนวันละ 15 นาที</h2><p class="m1-muted">เลือกเป้าหมาย แล้วเราจะพาไปยังเส้นทางที่เหมาะที่สุด หรือปิดการ์ดเพื่อใช้งานเมนูและ Login ได้ทันที</p><div class="nihao-onboarding-goals"><button type="button" data-goal="travel">✈️ เที่ยวจีนให้เอาตัวรอด</button><button type="button" data-goal="speak">💬 พูดคุยในชีวิตประจำวัน</button><button type="button" data-goal="exam">🎓 ปูพื้นฐานเพื่อสอบ HSK 1</button></div><button type="button" class="btn-secondary" data-skip>ขอสำรวจเว็บก่อน</button></section>`;
  document.body.appendChild(backdrop);
  const finish = (goal = 'general') => {
    try { localStorage.setItem(KEY, 'done'); } catch { /* ignore */ }
    try {
      const ext = core.getExt('month1') || {};
      core.setExt('month1', { ...ext, onboardingGoal: goal, onboardingCompletedAt: new Date().toISOString() });
    } catch { /* ignore */ }
    backdrop.remove();
    try { core.switchTab?.('today'); } catch { /* keep the shell usable if Today is still loading */ }
  };
  backdrop.querySelectorAll('[data-goal]').forEach((button) => button.addEventListener('click', () => finish(button.dataset.goal)));
  backdrop.querySelector('[data-skip]')?.addEventListener('click', () => finish());
  backdrop.querySelector('.nihao-onboarding-close')?.addEventListener('click', () => finish());
  backdrop.addEventListener('click', (event) => { if (event.target === backdrop) finish(); });
  document.addEventListener('keydown', function dismissOnEscape(event) {
    if (event.key !== 'Escape') return;
    document.removeEventListener('keydown', dismissOnEscape);
    finish();
  }, { once: true });
}
