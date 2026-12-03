export function createTabRouter({
  state, featureTabs, emit, closeMobileSidebar, stopVocabAutoPlay,
  stopVocabGameTimers, stopVocabPodcast, stopSpeedTimer, stopHanziRain,
  loadWritingCharacter, renderProfilePage, renderSrsPage, renderSpeedGame,
  renderLevel2Page, renderTutorPage, renderMockExamPage, renderVocab
}) {
  return function switchTab(tabId) {
    if (!tabId) return;
    // The legacy Month 1 / plan panels are Mandarin-only. Keep English
    // learners inside the course-aware Today Hub instead of exposing HSK data.
    if (state.progress?.activeCourse === 'en' && (tabId === 'month1' || tabId === 'plan')) {
      tabId = 'today';
    }
    const prevTab = state.activeTab;
    if (prevTab === 'vocab' && tabId !== 'vocab') {
      stopVocabAutoPlay(); stopVocabGameTimers(); stopVocabPodcast();
    }
    if (prevTab === 'speed' && tabId !== 'speed') {
      stopSpeedTimer(); stopHanziRain(); document.body.classList.remove('nihao-game-active');
    }

    const applySwitch = () => {
      state.activeTab = tabId;
      document.querySelectorAll('.nav-link').forEach((btn) => {
        const active = btn.dataset.tab === tabId;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.toggle('active', panel.id === `tab-${tabId}`));
      closeMobileSidebar();
      // Instant scroll inside frame avoids smooth-scroll + heavy DOM layout jank
      const mainEl = document.querySelector('.main-content');
      if (mainEl) mainEl.scrollTop = 0;

      if (tabId === 'writing') loadWritingCharacter();
      else if (tabId === 'profile') renderProfilePage();
      else if (tabId === 'srs') renderSrsPage();
      else if (tabId === 'speed') renderSpeedGame();
      else if (tabId === 'level2') renderLevel2Page();
      else if (tabId === 'tutor') renderTutorPage();
      else if (tabId === 'mock') renderMockExamPage();
      else if (tabId === 'vocab') renderVocab();
      else if (featureTabs.has(tabId)) {
        try { featureTabs.get(tabId).render(document.getElementById(`feature-host-${tabId}`)); }
        catch (err) { console.error('[feature]', tabId, err); }
      }
      emit('tab', { tabId, prevTab });
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (
      prevTab !== tabId &&
      !prefersReducedMotion &&
      typeof document !== 'undefined' &&
      typeof document.startViewTransition === 'function' &&
      document.visibilityState === 'visible'
    ) {
      try {
        document.startViewTransition(() => applySwitch());
        return;
      } catch {
        // Fallback synchronously if browser rejects concurrent transition
      }
    }
    applySwitch();
  };
}
