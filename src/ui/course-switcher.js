/**
 * Header Course Switcher (`src/ui/course-switcher.js`)
 * Lets learners switch seamlessly between 🇨🇳 Chinese (`zh`), 🇬🇧 English (`en`), and 🇯🇵 Japanese (`ja`)
 * from the frosted-glass top header, updating the brand badge, theme accent hint, and lazy course loader.
 */

import { listLanguageAdapters, getLanguageAdapter } from '../languages/registry.js';
import { escapeHtmlSafe } from './ruby-text.js';

export const COURSE_BRAND_META = {
  zh: {
    title: '你好 Nihao',
    sub: { th: 'ภาษาจีนกลาง · HSK 1–4', en: 'Mandarin · HSK 1–4' }
  },
  en: {
    title: 'Hello Studio',
    sub: { th: 'อังกฤษ 6 ทักษะ · CEFR A1–B2', en: '6-Pillar English · CEFR A1–B2' }
  },
  ja: {
    title: 'こんにちは Nihongo',
    sub: { th: 'ภาษาญี่ปุ่น · JLPT N5–N3', en: 'Japanese · JLPT N5–N3' }
  }
};

const NON_MANDARIN_HIDDEN_TABS = new Set([
  'month1', 'plan', 'china-superapp', 'beijing', 'chart', 'tutor', 'china-immersive-hub',
  'analytics', 'initials', 'finals', 'tones', 'combiner', 'srs', 'speed', 'practice',
  'level2', 'writing', 'profile', 'ai-flagship-studio', 'panda-retention',
  'viral-chinese-lab', 'china-fun-hub', 'vibe-focus-studio', 'arcade-rpg-hub', 'motivation'
]);
const NON_MANDARIN_REDIRECT_TABS = new Set([
  'month1', 'plan', 'china-superapp', 'beijing', 'chart', 'tutor', 'china-immersive-hub',
  'analytics', 'initials', 'finals', 'tones', 'combiner', 'srs', 'speed', 'practice',
  'level2', 'writing', 'profile', 'ai-flagship-studio', 'panda-retention',
  'viral-chinese-lab', 'china-fun-hub', 'vibe-focus-studio', 'arcade-rpg-hub', 'motivation'
]);

const FLAG_SVGS = {
  zh: `<svg class="ui-course-flag-svg" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#de2910"/><polygon points="5,2.2 5.9,4.9 8.7,4.9 6.4,6.5 7.3,9.2 5,7.5 2.7,9.2 3.6,6.5 1.3,4.9 4.1,4.9" fill="#ffde00"/></svg>`,
  en: `<svg class="ui-course-flag-svg" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#012169"/><path d="M0,0 L24,16 M24,0 L0,16" stroke="#fff" stroke-width="2.6"/><path d="M0,0 L24,16 M24,0 L0,16" stroke="#c8102e" stroke-width="1.2"/><path d="M12,0 V16 M0,8 H24" stroke="#fff" stroke-width="4.4"/><path d="M12,0 V16 M0,8 H24" stroke="#c8102e" stroke-width="2.4"/></svg>`,
  ja: `<svg class="ui-course-flag-svg" viewBox="0 0 24 16" aria-hidden="true"><rect width="24" height="16" fill="#ffffff"/><circle cx="12" cy="8" r="4.5" fill="#bc002d"/></svg>`
};

export function renderCourseSwitcherHtml(activeCourse = 'zh', uiLang = 'th') {
  const adapters = listLanguageAdapters();
  const isEnUi = String(uiLang || 'th').toLowerCase().startsWith('en');
  const buttons = adapters
    .map((a) => {
      const active = a.id === activeCourse;
      const label = isEnUi ? a.shortName.en : a.shortName.th;
      const flagHtml = FLAG_SVGS[a.id] || `<span class="ui-course-flag" aria-hidden="true">${escapeHtmlSafe(a.flag)}</span>`;
      return `
        <button
          type="button"
          class="ui-course-btn ${active ? 'active' : ''}"
          data-ui-course="${escapeHtmlSafe(a.id)}"
          aria-pressed="${active}"
          title="${escapeHtmlSafe(isEnUi ? a.name.en : a.name.th)} (${escapeHtmlSafe(a.levelSystem)})"
        >
          ${flagHtml}
          <span class="ui-course-lbl">${escapeHtmlSafe(label)}</span>
        </button>
      `;
    })
    .join('');

  return `<div class="ui-course-switcher" id="ui-course-switcher" role="group" aria-label="เลือกภาษาที่เรียน">${buttons}</div>`;
}

export function syncHeaderBrandWithCourse(courseId = 'zh', uiLang = 'th') {
  if (typeof document === 'undefined') return;
  const adapter = getLanguageAdapter(courseId);
  const meta = COURSE_BRAND_META[adapter.id] || COURSE_BRAND_META.zh;
  const isEnUi = String(uiLang || 'th').toLowerCase().startsWith('en');

  const markEl = document.querySelector('.brand-mark');
  const titleEl = document.querySelector('.brand-title');
  const subEl = document.querySelector('.brand-sub');
  if (markEl) markEl.textContent = adapter.brandMark;
  if (titleEl) titleEl.textContent = meta.title;
  if (subEl) subEl.textContent = isEnUi ? meta.sub.en : meta.sub.th;
  document.documentElement.dataset.course = adapter.id;
  document.title = adapter.id === 'en'
    ? 'Hello Studio · English Learning · CEFR A1–B2'
    : adapter.id === 'ja'
      ? 'こんにちは Nihongo · JLPT N5–N3'
      : '你好 Nihao · แพลตฟอร์มเรียนจีน Level 1–4';
}

function syncCourseNavigation(courseId) {
  if (typeof document === 'undefined') return;
  const nonZh = courseId !== 'zh';
  const en = courseId === 'en';
  const ja = courseId === 'ja';
  const prefix = en ? 'English' : ja ? 'ญี่ปุ่น' : '';

  document.querySelectorAll('.nav-link[data-tab]').forEach((btn) => {
    btn.style.display = nonZh && NON_MANDARIN_HIDDEN_TABS.has(btn.dataset.tab) ? 'none' : '';
  });
  document.querySelectorAll('details.nav-more-drawer').forEach((drawer) => {
    drawer.style.display = nonZh ? 'none' : '';
  });
  document.querySelectorAll('[data-feature-section]').forEach((sectionEl) => {
    sectionEl.style.display = nonZh && ['path', 'ai'].includes(sectionEl.dataset.featureSection) ? 'none' : '';
  });
  [
    '#header-lofi-btn', '#ux-tone-toggle', '#pf-display-chip', '#nihao-fab-lofi',
    '#panda-actor', '#panda-stage', '#panda-toggle', '#nihao-panda-coach',
    '#nihao-fab-ai', '#pf-plan-wotd'
  ].forEach((selector) => {
    document.querySelectorAll(selector).forEach((el) => { el.style.display = nonZh ? 'none' : ''; });
  });

  // Update Mobile Bottom Nav items dynamically so English & Japanese never show Mandarin-only shortcuts
  const uxBnav = document.getElementById('ux-bottom-nav');
  if (uxBnav) {
    const mobileMap = nonZh
      ? [
          { tab: 'today', icon: '🏠', label: en ? 'Home' : 'หน้าแรก' },
          { tab: 'lesson-path', icon: '🗺️', label: en ? 'Path' : 'บทเรียน' },
          { tab: 'speak-studio', icon: '🎙️', label: en ? 'Speak' : 'ฝึกพูด' },
          { tab: 'games-reading', icon: '🎬', label: en ? 'Media' : 'ซับคลิป' },
          { tab: 'vocab', icon: '📚', label: en ? 'Vocab' : 'คลังศัพท์' }
        ]
      : [
          { tab: 'today', icon: '🏠', label: 'วันนี้' },
          { tab: 'month1', icon: '🗺️', label: 'บทเรียน' },
          { tab: 'speak-studio', icon: '🎙️', label: 'พูด AI' },
          { tab: 'china-superapp', icon: '📱', label: 'แอปจีน' },
          { tab: 'vocab', icon: '📚', label: 'คลังศัพท์' }
        ];
    const btns = uxBnav.querySelectorAll('.ux-bnav-btn');
    btns.forEach((b, idx) => {
      const cfg = mobileMap[idx];
      if (!cfg) return;
      b.dataset.bnavTab = cfg.tab;
      const ico = b.querySelector('.ux-bnav-ico');
      const lbl = b.querySelector('.ux-bnav-lbl');
      if (ico) ico.textContent = cfg.icon;
      if (lbl) lbl.textContent = cfg.label;
    });
  }

  const fallbackMnav = document.getElementById('nihao-mobile-nav');
  if (fallbackMnav) {
    const fbMap = nonZh
      ? [
          { tab: 'today', icon: '🏠', label: en ? 'Home' : 'หน้าแรก' },
          { tab: 'lesson-path', icon: '🗺️', label: en ? 'Path' : 'บทเรียน' },
          { tab: 'speak-studio', icon: '🎙️', label: en ? 'Speak' : 'ฝึกพูด' },
          { tab: 'arena', icon: '⚔️', label: en ? 'Arena' : 'ดวลสด' },
          { tab: 'vocab', icon: '📚', label: en ? 'Vocab' : 'คลังศัพท์' }
        ]
      : [
          { tab: 'today', icon: '🏠', label: 'หน้าหลัก' },
          { tab: 'speak-studio', icon: '🎙️', label: 'ฝึกพูด' },
          { tab: 'ai-flagship-studio', icon: '✨', label: 'AI Studio' },
          { tab: 'panda-retention', icon: '🐼', label: 'แพนด้า' },
          { tab: 'vibe-focus-studio', icon: '🎧', label: 'กู่เจิง' }
        ];
    fallbackMnav.querySelectorAll('.nihao-mnav-btn').forEach((b, idx) => {
      const cfg = fbMap[idx];
      if (!cfg) return;
      b.dataset.mtab = cfg.tab;
      const spans = b.querySelectorAll('span');
      if (spans[0]) spans[0].textContent = cfg.icon;
      if (spans[1]) spans[1].textContent = cfg.label;
    });
  }

  const homeSection = document.querySelector('[data-feature-section="home"]');
  if (homeSection) homeSection.textContent = en ? '🏠 English Home' : ja ? '🏠 หน้าแรกภาษาญี่ปุ่น' : '🏠 เริ่มเรียนวันนี้';
  const speakSection = document.querySelector('[data-feature-section="speak"]');
  if (speakSection) speakSection.textContent = en ? '🎙️ English Speaking & Writing' : ja ? '🎙️ ฝึกพูด & แต่งประโยคญี่ปุ่น' : '🎙️ ฝึกพูด & พากย์ AI';
  const section = document.querySelector('[data-feature-section="vocab-read"]');
  if (section) section.textContent = en ? '📚 English Vocab & Media' : ja ? '📚 คลังศัพท์ & สื่อญี่ปุ่น' : '📚 คลังศัพท์ & อ่านจีนจริง';
  const writeSection = document.querySelector('[data-feature-section="write-studio"]');
  if (writeSection) writeSection.textContent = en ? '✍️ Path, Writing & Exam' : ja ? '✍️ คัดคานะ/คันจิ & สอบ JLPT' : '✍️ คัดอักษร & ศูนย์สอบ HSK';
  const socialSection = document.querySelector('[data-feature-section="social"]');
  if (socialSection) socialSection.textContent = en ? '⚔️ English Arena & Classroom' : ja ? '⚔️ ดวลญี่ปุ่น & ห้องเรียน' : '⚔️ ดวลสด & ห้องเรียน';

  const vocabBtn = document.querySelector('.nav-link[data-tab="vocab"] .nav-label-text');
  if (vocabBtn) vocabBtn.textContent = en ? 'English Vocab' : ja ? 'คลังศัพท์ JLPT' : 'คลังศัพท์ & FSRS';
  const copybookBtn = document.querySelector('.nav-link[data-tab="copybook"] .nav-label-text');
  if (copybookBtn) copybookBtn.textContent = en ? 'English Writing Practice' : ja ? 'สมุดคัดคานะ & คันจิ (原稿)' : 'สมุดคัด & AI ตรวจ';
  const speakBtn = document.querySelector('.nav-link[data-tab="speak-studio"] .nav-label-text');
  if (speakBtn) speakBtn.textContent = en ? 'Speak & Write' : ja ? 'ฝึกพูดญี่ปุ่น' : 'Speak Studio 🎙️';
  const lpBtn = document.querySelector('.nav-link[data-tab="lesson-path"] .nav-label-text');
  if (lpBtn) lpBtn.textContent = en ? 'English Path' : ja ? 'เส้นทาง JLPT' : 'เส้นทางบทเรียน';
  const grBtn = document.querySelector('.nav-link[data-tab="games-reading"] .nav-label-text');
  if (grBtn) grBtn.textContent = en ? 'Media & Listening' : ja ? 'สื่อญี่ปุ่น' : 'อ่าน & แกะเพลงจีน';
  const todayNavBtn = document.querySelector('.nav-link[data-tab="today"] .nav-label-text');
  if (todayNavBtn) todayNavBtn.textContent = en ? 'English Today Hub' : ja ? 'หน้าแรกภาษาญี่ปุ่น' : 'หน้าแรกวันนี้';
  const clsNavBtn = document.querySelector('.nav-link[data-tab="classroom"] .nav-label-text');
  if (clsNavBtn) clsNavBtn.textContent = en ? 'Classroom' : ja ? 'ห้องเรียนญี่ปุ่น' : 'ห้องเรียน & ครูผู้สอน';
  const setNavBtn = document.querySelector('.nav-link[data-tab="settings-plus"] .nav-label-text');
  if (setNavBtn) setNavBtn.textContent = en ? 'Settings & Reminders' : ja ? 'ตั้งค่า & เตือนเรียน' : 'ตั้งค่า & ออฟไลน์';
  const arenaBtn = document.querySelector('.nav-link[data-tab="arena"] .nav-label-text');
  if (arenaBtn) arenaBtn.textContent = en ? 'Arena' : ja ? 'ดวลญี่ปุ่น' : 'ดวล 1v1 & ทัวร์นาเมนต์';
  const vocabBadge = document.getElementById('nav-vocab-badge');
  if (vocabBadge && nonZh) vocabBadge.textContent = en ? 'CEFR' : 'JLPT';
  const mockBtn = document.querySelector('.nav-link[data-tab="mock"] .nav-label-text');
  if (mockBtn) mockBtn.textContent = en ? 'IELTS / TOEIC' : ja ? 'สอบ JLPT' : 'ศูนย์สอบ HSK 1–4 & HSKK';
  const mockBadge = document.querySelector('.nav-link[data-tab="mock"] .nav-badge');
  if (mockBadge) mockBadge.textContent = en ? 'IELTS · TOEIC' : ja ? 'JLPT' : 'HSK 1–4';

  const vocabPanel = document.querySelector('#tab-vocab .page-title');
  const vocabDesc = document.querySelector('#tab-vocab .page-desc');
  const todayPanel = document.querySelector('#tab-today .page-title');
  const todayDesc = document.querySelector('#tab-today .page-desc');
  const mockPanel = document.querySelector('#tab-mock .page-title');
  const mockDesc = document.querySelector('#tab-mock .page-desc');
  const copybookPanel = document.querySelector('#tab-copybook .page-title');
  const copybookDesc = document.querySelector('#tab-copybook .page-desc');
  const speakPanel = document.querySelector('#tab-speak-studio .page-title');
  const speakDesc = document.querySelector('#tab-speak-studio .page-desc');
  const lessonPanel = document.querySelector('#tab-lesson-path .page-title');
  const lessonDesc = document.querySelector('#tab-lesson-path .page-desc');
  const arenaPanel = document.querySelector('#tab-arena .page-title');
  const arenaDesc = document.querySelector('#tab-arena .page-desc');

  if (vocabPanel) vocabPanel.textContent = en ? 'English Vocabulary · CEFR + IELTS / TOEIC' : ja ? 'คลังคำศัพท์ภาษาญี่ปุ่น · JLPT N5–N4' : 'คลังคำศัพท์พื้นฐาน & สะสมวันละ 100 คำ';
  if (vocabDesc) vocabDesc.textContent = en ? 'คำศัพท์และวลีภาษาอังกฤษสำหรับ CEFR A1–B1, IELTS และ TOEIC พร้อมเสียงอ่าน โหมดทบทวน และติดตามความก้าวหน้า' : ja ? 'คำศัพท์ฮิรางานะ คาตาคานะ และคันจิพื้นฐาน JLPT N5–N4 พร้อมฟุริงานะ โรมันจิ เสียงอ่าน และ FSRS แยกคอร์ส' : 'คำศัพท์จีน-ไทยมาตรฐาน HSK 1–7+ กว่า 10,969 คำ แบ่งชุดละ 100 คำ พร้อมเสียงอ่าน โหมดทบทวน และติดตามยอดสะสมรายวัน';
  if (todayPanel) todayPanel.textContent = en ? '🏠 English Today Hub · 15-Minute Smart Session' : ja ? '🏠 หน้าแรกภาษาญี่ปุ่น (こんにちは Today Hub)' : '🏠 หน้าแรกวันนี้ (Unified Today Hub)';
  if (todayDesc) todayDesc.textContent = en ? 'รวมภารกิจ English วันนี้ไว้ในหน้าเดียว: Vocabulary, Listening, Speaking, Grammar และ Writing' : ja ? 'เริ่มเรียนญี่ปุ่นวันนี้ใน 15 นาที: ตารางคานะ 46×2, คำศัพท์ N5–N4, คำช่วยญี่ปุ่น, ฝึกพูดเซนเซ AI และดวล 1v1' : 'รวมทุกอย่างที่ต้องทำวันนี้ไว้ในหน้าเดียว: เริ่มเรียน 15 นาที, การ์ด FSRS & โหมดก่อนนอน 3 นาที, ครู AI ตรวจลายมือ, แกะเพลงจีน และห้องดวล 1v1';
  if (mockPanel) mockPanel.textContent = en ? 'IELTS / TOEIC Practice Hub' : ja ? 'ศูนย์สอบจำลอง JLPT N5–N4' : 'ศูนย์สอบจำลอง HSK 1–4 · พาร์ทเขียน AI · สอบพูด HSKK';
  if (mockDesc) mockDesc.textContent = en ? 'ฝึก Listening, Reading, Vocabulary, Grammar และ Workplace English สำหรับ IELTS Foundation และ TOEIC' : ja ? 'วัดระดับภาษาญี่ปุ่นครบพาร์ทคำศัพท์ ไวยากรณ์/คำช่วย และการฟัง JLPT N5–N4 จับเวลาจริงพร้อมเฉลย' : 'วัดระดับครบทั้งข้อสอบ HSK 1–4 จับเวลาจริง, พาร์ทเขียนเรียงคำและแต่งประโยคจากรูปตรวจด้วย AI, และสอบพูด HSKK';
  if (copybookPanel) copybookPanel.textContent = en ? 'English Writing Practice' : ja ? '📝 สมุดคัดคานะ & คันจิญี่ปุ่น (原稿用紙)' : '📝 สมุดคัดลายมือจีน + ครู AI ตรวจสัดส่วน (田字格 / 米字格)';
  if (copybookDesc) copybookDesc.textContent = en ? 'ฝึก spelling, collocations และเขียนวลีภาษาอังกฤษบน four-line practice sheet พร้อมบันทึกความก้าวหน้า' : ja ? 'ฝึกคัด Hiragana, Katakana และ Kanji N5 ลงตารางญี่ปุ่นพร้อมคำอ่านโรมันจิ ภาพจำ และสั่งพิมพ์ A4' : 'คัดอักษรจีนแบบตารางเหมือนสมุดจริง รองรับ Apple Pencil / นิ้ว / เมาส์ ส่งให้ Gemini Vision ตรวจเกรด S–C หรือสั่งพิมพ์ลงกระดาษ A4';
  if (speakPanel) speakPanel.textContent = en ? 'English Speaking & Writing Studio' : ja ? '🎙️ สตูดิโอฝึกพูดญี่ปุ่น & แต่งประโยค' : 'Speak Studio 🎙️';
  if (speakDesc) speakDesc.textContent = en ? 'ฝึกพูด Shadowing, AI Roleplay และ Writing Coach ภาษาอังกฤษครบวงจร' : ja ? 'ฝึกออกเสียงจังหวะญี่ปุ่น (Pitch Accent), สนทนาสถานการณ์จริงในโตเกียว และแต่งประโยคตรวจด้วย AI' : 'ฝึกพูดภาษาจีนแบบลงมือจริง: โทรคุยสดกับคนจีน AI, Shadowing 2.0, Roleplay 10 สถานการณ์, Free Talk, ถามครู และกราฟวรรณยุกต์';
  if (lessonPanel) lessonPanel.textContent = en ? 'English Learning Path · CEFR A1–B1' : ja ? '🗺️ เส้นทางบทเรียนญี่ปุ่น · JLPT N5–N4' : 'เส้นทางบทเรียน (Learning Path+)';
  if (lessonDesc) lessonDesc.textContent = en ? 'แผนที่บทเรียน CEFR A1–B1 แบบขั้นบันได พร้อมฝึกฟังเขียน การ์ดไวยากรณ์ 16 หัวข้อ และวัดระดับอัตโนมัติ' : ja ? 'แผนที่บทเรียนญี่ปุ่นตั้งแต่ฮิรางานะ คำช่วย ไปจนถึงรูปสุภาพและรูป て พร้อมฝึกฟังเขียนและวัดระดับ' : 'แผนที่บทเรียน HSK 1–2 แบบขั้นบันได พร้อมฝึกฟังเขียน การ์ดไวยากรณ์ 21 หัวข้อ และวัดระดับอัตโนมัติ';
  if (arenaPanel) arenaPanel.textContent = en ? 'English Arena · Tournament & Season Pass' : ja ? '⚔️ ลานดวลภาษาญี่ปุ่น · Tournament & Season Pass' : '⚔️ Multiplayer Arena · Season Pass, Tournament 8 คน & Boss Raid';
  if (arenaDesc) arenaDesc.textContent = en ? 'ดวลคำศัพท์ วลี ไวยากรณ์ สายแข่งแพ้คัดออก 8 คน และสะสมแต้ม Season Pass' : 'ห้องดวลรหัส 6 หลัก, สายแข่งทัวร์นาเมนต์ 8 คน, Season Pass รายเดือน, บอสมังกรรายสัปดาห์ และอันดับสด';
  void prefix;
}

export function initCourseSwitcher(core) {
  if (typeof document === 'undefined' || !core) return null;
  if (document.getElementById('ui-course-switcher')) return null;

  const actions = document.querySelector('.header-actions');
  if (!actions) return null;

  const getUiLang = () => document.documentElement.dataset.lang || 'th';
  const host = document.createElement('div');
  host.className = 'ui-course-switcher-wrap';

  const refresh = () => {
    const active = core.activeCourse || 'zh';
    const uiLang = getUiLang();
    host.innerHTML = renderCourseSwitcherHtml(active, uiLang);
    syncHeaderBrandWithCourse(active, uiLang);
    syncCourseNavigation(active);
    // Feature registration reorganizes the sidebar shortly after boot. Reapply
    // course-specific labels after that pass so legacy HSK labels cannot win.
    setTimeout(() => {
      syncCourseNavigation(core.activeCourse || 'zh');
      if (core.activeCourse !== 'zh' && NON_MANDARIN_REDIRECT_TABS.has(core.state?.activeTab)) {
        core.switchTab?.('today');
      }
    }, 350);
  };

  refresh();
  actions.insertBefore(host, actions.firstChild);

  host.addEventListener('click', async (e) => {
    const btn = e.target?.closest?.('[data-ui-course]');
    if (!btn) return;
    const nextCourse = btn.getAttribute('data-ui-course');
    if (!nextCourse || nextCourse === core.activeCourse) return;
    if (typeof core.ensureCoursePackLoaded === 'function') {
      await core.ensureCoursePackLoaded(nextCourse).catch(() => {});
    }
    core.setCourse?.(nextCourse);
    // Legacy tabs such as `plan` and `writing` are Mandarin-only. Route to the
    // course-aware Today Hub after switching so learners never see stale Chinese
    // content while the English pack is active.
    if (typeof core.switchTab === 'function') {
      core.switchTab('today');
    }
  });

  core.on?.('course', () => {
    refresh();
    // Re-render current feature tab if active so course-aware studios refresh immediately
    const activeTab = core.state?.activeTab;
    if (activeTab) {
      core.switchTab?.(core.activeCourse !== 'zh' && NON_MANDARIN_REDIRECT_TABS.has(activeTab) ? 'today' : activeTab);
    }
  });

  core.on?.('course:loaded', ({ course }) => {
    if (course !== core.activeCourse) return;
    refresh();
    if (core.activeCourse !== 'zh' && NON_MANDARIN_REDIRECT_TABS.has(core.state?.activeTab)) {
      core.switchTab?.('today');
    } else if (core.state?.activeTab) {
      core.switchTab?.(core.state.activeTab);
    }
  });

  core.on?.('platform:lang', () => refresh());
  core.on?.('features-ready', () => {
    setTimeout(() => {
      syncHeaderBrandWithCourse(core.activeCourse || 'zh', getUiLang());
      syncCourseNavigation(core.activeCourse || 'zh');
      if (core.activeCourse !== 'zh' && NON_MANDARIN_REDIRECT_TABS.has(core.state?.activeTab)) core.switchTab?.('today');
    }, 80);
  });
  core.on?.('feature-tab-registered', () => {
    setTimeout(() => {
      syncCourseNavigation(core.activeCourse || 'zh');
      if (core.activeCourse !== 'zh' && NON_MANDARIN_REDIRECT_TABS.has(core.state?.activeTab)) core.switchTab?.('today');
    }, 0);
  });
  core.on?.('cloud-synced', () => {
    refresh();
    if (core.activeCourse !== 'zh' && NON_MANDARIN_REDIRECT_TABS.has(core.state?.activeTab)) {
      core.switchTab?.('today');
    } else if (core.state?.activeTab === 'today') {
      core.switchTab?.('today');
    }
  });

  return { refresh };
}
