// Sidebar Declutter & Navigation Organizer
// Keeps 100% of .nav-link[data-tab] buttons intact in the DOM while organizing the primary
// sidebar into 6 ultra-clean flagship sections + 2 collapsible drawers (AI Labs & Classic Pinyin Tools).

const PRIMARY_SECTIONS = [
  {
    id: 'home',
    title: '🏠 เริ่มเรียนวันนี้',
    tabs: ['today', 'month1', 'china-superapp', 'beijing']
  },
  {
    id: 'speak',
    title: '🎙️ ฝึกพูด & พากย์ AI',
    tabs: ['speak-studio', 'chart']
  },
  {
    id: 'vocab-read',
    title: '📚 คลังศัพท์ & อ่านจีนจริง',
    tabs: ['vocab', 'china-immersive-hub', 'games-reading']
  },
  {
    id: 'write-studio',
    title: '✍️ คัดอักษร & ศูนย์สอบ HSK',
    tabs: ['hanzi-master', 'copybook', 'lesson-path', 'mock']
  },
  {
    id: 'social',
    title: '⚔️ ดวลสด & ห้องเรียน',
    tabs: ['arena', 'classroom', 'analytics']
  }
];

const AI_LABS_TABS = [
  'ai-flagship-studio',
  'panda-retention',
  'viral-chinese-lab',
  'china-fun-hub',
  'vibe-focus-studio',
  'arcade-rpg-hub',
  'motivation'
];

const CLASSIC_DRAWER_TABS = [
  'plan',
  'tutor',
  'writing',
  'profile'
];

export function initCleanSidebarOrganizer(core) {
  if (typeof document === 'undefined') return;

  const organize = () => {
    const nav = document.querySelector('.sidebar .nav-panel');
    if (!nav) return;

    const btnByTab = new Map();
    nav.querySelectorAll('.nav-link[data-tab]').forEach((btn) => {
      btnByTab.set(btn.dataset.tab, btn);
    });

    // Find or create the Classic Pinyin & Reference drawer
    let classicDrawer = nav.querySelector('details.nav-more-drawer:not(#nav-ai-labs-drawer)');
    if (classicDrawer) {
      const sum = classicDrawer.querySelector('summary');
      if (sum) sum.textContent = '🧰 ตารางพินอิน & คลังเดิม ▾';
    }

    // Create or reuse the AI Labs & Mini-Games collapsible drawer
    let aiDrawer = document.getElementById('nav-ai-labs-drawer');
    if (!aiDrawer) {
      aiDrawer = document.createElement('details');
      aiDrawer.id = 'nav-ai-labs-drawer';
      aiDrawer.className = 'nav-more-drawer';
      aiDrawer.innerHTML = `
        <summary class="nav-section nav-more-summary">✨ ห้องแล็บ AI & เกมเสริม ▾</summary>
        <div class="nav-more-items" id="nav-ai-labs-items"></div>
      `;
    }
    const aiItemsHost = aiDrawer.querySelector('.nav-more-items');

    // Rebuild clean order inside fragment-like sequence without destroying listeners
    for (const sec of PRIMARY_SECTIONS) {
      let secHeader = nav.querySelector(`.nav-section[data-feature-section="${sec.id}"]`);
      if (!secHeader) {
        secHeader = document.createElement('div');
        secHeader.className = 'nav-section';
        secHeader.dataset.featureSection = sec.id;
      }
      secHeader.textContent = sec.title;
      secHeader.style.display = '';
      nav.appendChild(secHeader);

      for (const tabId of sec.tabs) {
        const btn = btnByTab.get(tabId);
        if (btn) nav.appendChild(btn);
      }
    }

    // Populate AI Labs drawer
    if (aiItemsHost) {
      let count = 0;
      for (const tabId of AI_LABS_TABS) {
        const btn = btnByTab.get(tabId);
        if (btn) {
          aiItemsHost.appendChild(btn);
          count++;
        }
      }
      if (count > 0) {
        const sum = aiDrawer.querySelector('summary');
        if (sum) sum.textContent = `✨ ห้องแล็บ AI & เกมเสริม (${count}) ▾`;
        nav.appendChild(aiDrawer);
      }
    }

    // Populate Classic drawer
    if (classicDrawer) {
      const classicItemsHost = classicDrawer.querySelector('.nav-more-items') || classicDrawer;
      for (const tabId of CLASSIC_DRAWER_TABS) {
        const btn = btnByTab.get(tabId);
        if (btn && btn.parentElement !== classicItemsHost) {
          classicItemsHost.insertBefore(btn, classicItemsHost.firstChild);
        }
      }
      nav.appendChild(classicDrawer);
    }

    // System section at very bottom
    let sysHeader = nav.querySelector('.nav-section[data-feature-section="system"]');
    const settingsBtn = btnByTab.get('settings-plus');
    if (sysHeader && settingsBtn) {
      sysHeader.textContent = '⚙️ ตั้งค่า & ออฟไลน์';
      sysHeader.style.display = '';
      nav.appendChild(sysHeader);
      nav.appendChild(settingsBtn);
    }

    // Hide any leftover empty section headers (e.g. 'ai', 'path')
    const keepSecIds = new Set([...PRIMARY_SECTIONS.map((s) => s.id), 'system']);
    nav.querySelectorAll('.nav-section[data-feature-section]').forEach((el) => {
      if (!keepSecIds.has(el.dataset.featureSection)) {
        el.style.display = 'none';
      }
    });
    // Re-sync active course visibility & labels after organizing so non-Mandarin courses stay 100% clean
    if (core && core.activeCourse && core.activeCourse !== 'zh') {
      core.emit?.('platform:lang', {});
    }
  };

  // Auto-open parent <details> drawer when switching into a drawer tab
  const syncDrawerOpenForTab = (tabId) => {
    if (!tabId) return;
    const btn = document.querySelector(`.sidebar .nav-link[data-tab="${tabId}"]`);
    const parentDrawer = btn?.closest?.('details.nav-more-drawer');
    if (parentDrawer && (core?.activeCourse || 'zh') === 'zh') parentDrawer.open = true;
  };

  if (core && typeof core.on === 'function') {
    core.on('features-ready', () => setTimeout(organize, 0));
    core.on('tab', (ev) => syncDrawerOpenForTab(ev?.tabId));
    core.on('tab-changed', (tabId) => syncDrawerOpenForTab(tabId));
  }
  setTimeout(organize, 120);
}
