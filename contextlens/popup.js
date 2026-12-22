(() => {
  const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
  const PRESET_MODELS = new Set([
    'gemini-3.1-flash-lite',
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.1-pro-preview'
  ]);

  // Elements
  const segmentedEl = document.querySelector('.segmented');
  const tabButtons = document.querySelectorAll('.segmented-btn');
  const panelWords = document.getElementById('panel-words');
  const panelReview = document.getElementById('panel-review');
  const panelSettings = document.getElementById('panel-settings');
  const apiStatusPill = document.getElementById('api-status-pill');
  const reviewDueBadge = document.getElementById('review-due-badge');

  // Words & Page Scanner
  const searchInput = document.getElementById('search-input');
  const searchClearBtn = document.getElementById('search-clear');
  const scanPageBtn = document.getElementById('scan-page-btn');
  const scannerDrawer = document.getElementById('scanner-drawer');
  const scannerTitle = document.getElementById('scanner-title');
  const scannerClose = document.getElementById('scanner-close');
  const scannerBody = document.getElementById('scanner-body');
  const wordsListEl = document.getElementById('words-list');
  const emptyStateEl = document.getElementById('empty-state');
  const emptyTitleEl = document.getElementById('empty-title');
  const emptyDescEl = document.getElementById('empty-desc');
  const wordCountEl = document.getElementById('word-count');
  const exportCsvBtn = document.getElementById('export-csv-btn');

  // Review
  const reviewTodayStat = document.getElementById('review-today-stat');
  const reviewQueueStat = document.getElementById('review-queue-stat');
  const reviewStage = document.getElementById('review-stage');

  // Settings
  const settingsForm = document.getElementById('settings-form');
  const apiKeyInput = document.getElementById('api-key-input');
  const toggleKeyBtn = document.getElementById('toggle-key-visibility');
  const modelSelect = document.getElementById('model-select');
  const customModelGroup = document.getElementById('custom-model-group');
  const customModelInput = document.getElementById('custom-model-input');
  const saveSettingsBtn = document.getElementById('save-settings-btn');
  const settingsStatus = document.getElementById('settings-status');

  let savedWords = [];
  let reviewStats = { date: todayStamp(), reviewedToday: 0 };
  let practiceAllMode = false;
  let reviewAnswerShown = false;
  let scannedItems = [];
  let scannedPageUrl = '';
  let statusTimeout = null;

  // =========================================================================
  // 1. Segmented Control Tabs
  // =========================================================================

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      switchTab(btn.dataset.tab);
    });
  });

  function switchTab(tabName) {
    segmentedEl.setAttribute('data-active', tabName);

    tabButtons.forEach((btn) => {
      const isActive = btn.dataset.tab === tabName;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });

    panelWords.classList.toggle('is-active', tabName === 'words');
    panelReview.classList.toggle('is-active', tabName === 'review');
    panelSettings.classList.toggle('is-active', tabName === 'settings');

    if (tabName === 'review') {
      renderReviewTab();
    }
  }

  // =========================================================================
  // 2. Load Initial State
  // =========================================================================

  async function init() {
    const stored = await chrome.storage.local.get([
      'savedWords',
      'geminiApiKey',
      'geminiModel',
      'reviewStats'
    ]);

    savedWords = Array.isArray(stored.savedWords) ? stored.savedWords : [];
    const today = todayStamp();
    if (stored.reviewStats && stored.reviewStats.date === today) {
      reviewStats = stored.reviewStats;
    } else {
      reviewStats = { date: today, reviewedToday: 0 };
    }

    const apiKey = (stored.geminiApiKey || '').trim();
    const model = (stored.geminiModel || DEFAULT_MODEL).trim() || DEFAULT_MODEL;

    apiKeyInput.value = apiKey;
    if (PRESET_MODELS.has(model)) {
      modelSelect.value = model;
      customModelGroup.classList.add('is-hidden');
    } else {
      modelSelect.value = '__custom__';
      customModelInput.value = model;
      customModelGroup.classList.remove('is-hidden');
    }

    updateApiStatusPill(Boolean(apiKey));
    updateReviewBadge();
    renderWordsList();
  }

  function updateApiStatusPill(hasKey) {
    apiStatusPill.classList.toggle('is-ready', hasKey);
    apiStatusPill.classList.toggle('is-missing', !hasKey);
    apiStatusPill.textContent = hasKey ? 'API Ready' : 'Key Needed';
  }

  // =========================================================================
  // 3. Words Tab: Render, Search, Delete & Export CSV
  // =========================================================================

  searchInput.addEventListener('input', () => {
    const hasQuery = searchInput.value.trim().length > 0;
    searchClearBtn.classList.toggle('is-hidden', !hasQuery);
    renderWordsList();
  });

  searchClearBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchClearBtn.classList.add('is-hidden');
    searchInput.focus();
    renderWordsList();
  });

  function renderWordsList() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = query
      ? savedWords.filter((item) => {
          const hay = [
            item.word,
            item.thai_meaning,
            item.english_def,
            item.tone,
            item.cefr,
            item.coach_tip,
            item.context_sentence
          ]
            .join(' ')
            .toLowerCase();
          return hay.includes(query);
        })
      : savedWords;

    const total = savedWords.length;
    wordCountEl.textContent = total === 1 ? '1 word' : `${total} words`;
    exportCsvBtn.disabled = total === 0;

    if (filtered.length === 0) {
      wordsListEl.innerHTML = '';
      wordsListEl.classList.add('is-hidden');
      emptyStateEl.classList.remove('is-hidden');

      if (total > 0 && query) {
        emptyTitleEl.textContent = 'No matching words';
        emptyDescEl.textContent = `Nothing in your saved list matched “${searchInput.value.trim()}”.`;
      } else {
        emptyTitleEl.textContent = 'No saved words yet';
        emptyDescEl.innerHTML =
          'Highlight text on Reddit or any article and click <strong>Lens</strong> (or press <strong>Alt+L</strong>), or click <strong>Scan</strong> above.';
      }
      return;
    }

    emptyStateEl.classList.add('is-hidden');
    wordsListEl.classList.remove('is-hidden');

    wordsListEl.innerHTML = filtered
      .map((item) => {
        const key = normalizeKey(item.word);
        const toneHtml = item.tone
          ? `<span class="tone-badge">${escapeHtml(item.tone)}</span>`
          : '';
        const cefrHtml = item.cefr
          ? `<span class="cefr-badge">${escapeHtml(item.cefr)}</span>`
          : '';
        const defHtml = item.english_def
          ? `<p class="card-def">${escapeHtml(item.english_def)}</p>`
          : '';
        const tipHtml = item.coach_tip
          ? `<p class="card-tip"><strong>Tip:</strong> ${escapeHtml(item.coach_tip)}</p>`
          : '';
        const contextHtml = item.context_sentence
          ? `<p class="card-context" title="${escapeHtml(item.context_sentence)}">“${escapeHtml(item.context_sentence)}”</p>`
          : '';

        return `
          <article class="word-card" data-key="${escapeHtml(key)}">
            <div class="card-top">
              <div class="card-title-group">
                <h2 class="card-word">${escapeHtml(item.word)}</h2>
                ${toneHtml}
                ${cefrHtml}
              </div>
              <button
                type="button"
                class="delete-btn"
                data-delete-key="${escapeHtml(key)}"
                aria-label="Delete ${escapeHtml(item.word)}"
                title="Remove word"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 6h18"></path>
                  <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"></path>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path>
                </svg>
              </button>
            </div>
            <p class="card-thai">${escapeHtml(item.thai_meaning)}</p>
            ${defHtml}
            ${tipHtml}
            ${contextHtml}
          </article>
        `;
      })
      .join('');
  }

  wordsListEl.addEventListener('click', async (event) => {
    const deleteBtn = event.target.closest('[data-delete-key]');
    if (!deleteBtn) return;

    const targetKey = deleteBtn.getAttribute('data-delete-key');
    savedWords = savedWords.filter((item) => normalizeKey(item.word) !== targetKey);
    await chrome.storage.local.set({ savedWords });
    updateReviewBadge();
    renderWordsList();
  });

  exportCsvBtn.addEventListener('click', () => {
    if (savedWords.length === 0) return;

    const headers = [
      'Word',
      'Thai Meaning',
      'English Definition',
      'Tone',
      'CEFR',
      'Coach Tip',
      'Example',
      'Example (TH)',
      'Context Sentence',
      'URL',
      'Saved At'
    ];

    const rows = savedWords.map((item) => [
      item.word || '',
      item.thai_meaning || '',
      item.english_def || '',
      item.tone || '',
      item.cefr || '',
      item.coach_tip || '',
      item.example || '',
      item.example_thai || '',
      item.context_sentence || '',
      item.url || '',
      item.createdAt || ''
    ]);

    const csvLines = [headers, ...rows]
      .map((cols) => cols.map(csvEscape).join(','))
      .join('\r\n');

    const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `contextlens-vocab-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  });

  // =========================================================================
  // 4. Page Vocab Scanner (Top 5 Words on Active Tab)
  // =========================================================================

  scannerClose.addEventListener('click', () => {
    scannerDrawer.classList.add('is-hidden');
  });

  scanPageBtn.addEventListener('click', async () => {
    scanPageBtn.disabled = true;
    scannerDrawer.classList.remove('is-hidden');
    scannerTitle.textContent = 'Scanning current page…';
    scannerBody.innerHTML = '<div class="scanner-status">Finding the top 5 expressions on this page…</div>';

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id || /^chrome:|^edge:|^about:/i.test(tab.url || '')) {
        throw new Error('Open a Reddit thread or web article first to scan it.');
      }

      const pageRes = await new Promise((resolve, reject) => {
        chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_TEXT' }, (res) => {
          if (chrome.runtime.lastError || !res?.ok) {
            reject(new Error('Refresh this tab once so ContextLens can read the page.'));
            return;
          }
          resolve(res);
        });
      });

      scannedPageUrl = pageRes.url || tab.url || '';

      const scanRes = await new Promise((resolve) => {
        chrome.runtime.sendMessage(
          {
            type: 'SCAN_PAGE_VOCAB',
            payload: {
              title: pageRes.title,
              text: pageRes.text,
              savedWords: savedWords.map((w) => w.word)
            }
          },
          resolve
        );
      });

      if (!scanRes || !scanRes.ok) {
        throw new Error(scanRes?.error || 'Could not scan vocabulary on this page.');
      }

      scannedItems = scanRes.data.items || [];
      scannerTitle.textContent = `Top ${scannedItems.length} on This Page`;
      renderScannerItems();
    } catch (err) {
      scannerTitle.textContent = 'Page Scanner';
      scannerBody.innerHTML = `<div class="scanner-status is-error">${escapeHtml(err.message)}</div>`;
    } finally {
      scanPageBtn.disabled = false;
    }
  });

  function renderScannerItems() {
    const savedKeys = new Set(savedWords.map((w) => normalizeKey(w.word)));
    scannerBody.innerHTML = scannedItems
      .map((item, idx) => {
        const isSaved = savedKeys.has(normalizeKey(item.word));
        return `
          <div class="scanner-item">
            <div class="scanner-item-top">
              <div class="card-title-group">
                <span class="scanner-word">${escapeHtml(item.word)}</span>
                ${item.tone ? `<span class="tone-badge">${escapeHtml(item.tone)}</span>` : ''}
                ${item.cefr ? `<span class="cefr-badge">${escapeHtml(item.cefr)}</span>` : ''}
              </div>
              <button
                type="button"
                class="scanner-save-btn ${isSaved ? 'is-saved' : ''}"
                data-scan-idx="${idx}"
              >${isSaved ? 'Saved ✓' : '+ Save'}</button>
            </div>
            <p class="scanner-thai">${escapeHtml(item.thai_meaning)}</p>
            ${item.coach_tip ? `<p class="scanner-tip">${escapeHtml(item.coach_tip)}</p>` : ''}
          </div>
        `;
      })
      .join('');
  }

  scannerBody.addEventListener('click', async (event) => {
    const btn = event.target.closest('[data-scan-idx]');
    if (!btn || btn.classList.contains('is-saved')) return;
    const idx = Number(btn.getAttribute('data-scan-idx'));
    const item = scannedItems[idx];
    if (!item) return;

    const key = normalizeKey(item.word);
    const nextEntry = {
      word: item.word,
      thai_meaning: item.thai_meaning,
      english_def: item.english_def || '',
      tone: item.tone || 'Neutral',
      cefr: item.cefr || '',
      coach_tip: item.coach_tip || '',
      example: '',
      example_thai: '',
      context_sentence: item.context_sentence || '',
      url: scannedPageUrl,
      createdAt: new Date().toISOString()
    };

    savedWords = [nextEntry, ...savedWords.filter((w) => normalizeKey(w.word) !== key)];
    await chrome.storage.local.set({ savedWords });
    btn.classList.add('is-saved');
    btn.textContent = 'Saved ✓';
    updateReviewBadge();
    renderWordsList();
  });

  // =========================================================================
  // 5. Review Tab (Spaced Repetition Flashcards)
  // =========================================================================

  function getDueCards() {
    const now = Date.now();
    return savedWords.filter((item) => {
      const dueAt = item.srs?.dueAt ? Date.parse(item.srs.dueAt) : 0;
      return !dueAt || dueAt <= now;
    });
  }

  function updateReviewBadge() {
    const dueCount = getDueCards().length;
    if (dueCount > 0) {
      reviewDueBadge.textContent = dueCount > 99 ? '99+' : String(dueCount);
      reviewDueBadge.classList.remove('is-hidden');
    } else {
      reviewDueBadge.classList.add('is-hidden');
    }
  }

  function renderReviewTab() {
    const dueCards = getDueCards();
    const queue = practiceAllMode ? savedWords : dueCards;

    reviewTodayStat.textContent = `${reviewStats.reviewedToday} reviewed today`;
    reviewQueueStat.textContent = practiceAllMode
      ? `Practice · ${queue.length} total`
      : `${dueCards.length} due`;

    if (savedWords.length === 0) {
      reviewStage.innerHTML = `
        <div class="review-done">
          <p class="empty-title">No flashcards yet</p>
          <p class="empty-desc">Save a few words from Reddit or articles and they’ll appear here for spaced repetition review.</p>
        </div>
      `;
      return;
    }

    if (queue.length === 0) {
      reviewStage.innerHTML = `
        <div class="review-done">
          <div class="empty-icon" aria-hidden="true">✓</div>
          <p class="empty-title">All caught up!</p>
          <p class="empty-desc">You’ve reviewed all due cards for now. Great consistency.</p>
          <button type="button" class="btn-secondary" id="practice-all-btn" style="margin-top:6px">
            Practice All (${savedWords.length})
          </button>
        </div>
      `;
      reviewStage.querySelector('#practice-all-btn')?.addEventListener('click', () => {
        practiceAllMode = true;
        reviewAnswerShown = false;
        renderReviewTab();
      });
      return;
    }

    const card = queue[0];
    const srs = card.srs || { intervalDays: 0, ease: 2.5, reps: 0 };
    const goodNextDays = srs.reps === 0 ? 1 : srs.reps === 1 ? 3 : Math.max(4, Math.round((srs.intervalDays || 1) * srs.ease));
    const easyNextDays = Math.max(goodNextDays + 2, Math.round(goodNextDays * 1.6));

    reviewStage.innerHTML = `
      <div class="flashcard">
        <div class="flashcard-front">
          <div class="flashcard-top">
            <div class="flashcard-badges">
              ${card.tone ? `<span class="tone-badge">${escapeHtml(card.tone)}</span>` : ''}
              ${card.cefr ? `<span class="cefr-badge">${escapeHtml(card.cefr)}</span>` : ''}
            </div>
            <button type="button" class="flashcard-speak" id="review-speak-btn" title="Listen">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              </svg>
            </button>
          </div>
          <h2 class="flashcard-word">${escapeHtml(card.word)}</h2>
          ${
            card.context_sentence
              ? `<p class="flashcard-context">“${escapeHtml(card.context_sentence)}”</p>`
              : ''
          }
          ${
            reviewAnswerShown
              ? `
                <div class="flashcard-answer">
                  <p class="flashcard-thai">${escapeHtml(card.thai_meaning)}</p>
                  ${card.english_def ? `<p class="flashcard-def">${escapeHtml(card.english_def)}</p>` : ''}
                  ${card.coach_tip ? `<p class="card-tip" style="margin:2px 0 0"><strong>Tip:</strong> ${escapeHtml(card.coach_tip)}</p>` : ''}
                </div>
              `
              : ''
          }
        </div>

        <div class="flashcard-actions">
          ${
            reviewAnswerShown
              ? `
                <div class="rate-row">
                  <button type="button" class="rate-btn is-again" data-rate="again">Again<small>10m</small></button>
                  <button type="button" class="rate-btn is-good" data-rate="good">Good<small>${goodNextDays}d</small></button>
                  <button type="button" class="rate-btn is-easy" data-rate="easy">Easy<small>${easyNextDays}d</small></button>
                </div>
              `
              : `<button type="button" class="btn-primary" id="show-answer-btn">Show Answer</button>`
          }
        </div>
      </div>
    `;

    reviewStage.querySelector('#review-speak-btn')?.addEventListener('click', () => {
      speakText(card.word);
    });

    reviewStage.querySelector('#show-answer-btn')?.addEventListener('click', () => {
      reviewAnswerShown = true;
      renderReviewTab();
    });

    reviewStage.querySelectorAll('[data-rate]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await rateCard(card, btn.getAttribute('data-rate'));
      });
    });
  }

  async function rateCard(card, rating) {
    const key = normalizeKey(card.word);
    const now = Date.now();
    const prev = card.srs || { intervalDays: 0, ease: 2.5, reps: 0 };

    let nextSrs;
    if (rating === 'again') {
      nextSrs = {
        intervalDays: 0,
        ease: Math.max(1.3, (prev.ease || 2.5) - 0.2),
        reps: 0,
        dueAt: new Date(now + 10 * 60 * 1000).toISOString()
      };
    } else if (rating === 'good') {
      const days =
        prev.reps === 0
          ? 1
          : prev.reps === 1
            ? 3
            : Math.max(4, Math.round((prev.intervalDays || 1) * (prev.ease || 2.5)));
      nextSrs = {
        intervalDays: days,
        ease: prev.ease || 2.5,
        reps: (prev.reps || 0) + 1,
        dueAt: new Date(now + days * 86400000).toISOString()
      };
    } else {
      const baseDays =
        prev.reps === 0
          ? 1
          : prev.reps === 1
            ? 3
            : Math.max(4, Math.round((prev.intervalDays || 1) * (prev.ease || 2.5)));
      const days = Math.max(baseDays + 2, Math.round(baseDays * 1.6));
      nextSrs = {
        intervalDays: days,
        ease: Math.min(3.0, (prev.ease || 2.5) + 0.15),
        reps: (prev.reps || 0) + 1,
        dueAt: new Date(now + days * 86400000).toISOString()
      };
    }

    // Move rated card to the back of the list so next card shows immediately
    const rest = savedWords.filter((w) => normalizeKey(w.word) !== key);
    savedWords = [...rest, { ...card, srs: nextSrs }];

    const today = todayStamp();
    reviewStats = {
      date: today,
      reviewedToday: (reviewStats.date === today ? reviewStats.reviewedToday : 0) + 1
    };

    await chrome.storage.local.set({ savedWords, reviewStats });
    reviewAnswerShown = false;
    updateReviewBadge();
    renderReviewTab();
  }

  function speakText(text) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = 0.96;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech synthesis errors
    }
  }

  // =========================================================================
  // 6. Settings Tab
  // =========================================================================

  toggleKeyBtn.addEventListener('click', () => {
    const isPassword = apiKeyInput.type === 'password';
    apiKeyInput.type = isPassword ? 'text' : 'password';
    toggleKeyBtn.setAttribute('aria-label', isPassword ? 'Hide API key' : 'Show API key');
  });

  modelSelect.addEventListener('change', () => {
    const isCustom = modelSelect.value === '__custom__';
    customModelGroup.classList.toggle('is-hidden', !isCustom);
    if (isCustom) {
      customModelInput.focus();
    }
  });

  settingsForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const apiKey = apiKeyInput.value.trim();
    const isCustom = modelSelect.value === '__custom__';
    const model = isCustom ? customModelInput.value.trim() : modelSelect.value;

    if (isCustom && !model) {
      showSettingsStatus('Enter a model name.', true);
      customModelInput.focus();
      return;
    }

    await chrome.storage.local.set({
      geminiApiKey: apiKey,
      geminiModel: model || DEFAULT_MODEL
    });

    updateApiStatusPill(Boolean(apiKey));
    saveSettingsBtn.textContent = 'Saved ✓';
    showSettingsStatus(apiKey ? 'Settings saved.' : 'Key cleared.', false);

    window.setTimeout(() => {
      saveSettingsBtn.textContent = 'Save Settings';
    }, 1400);
  });

  function showSettingsStatus(message, isError) {
    clearTimeout(statusTimeout);
    settingsStatus.textContent = message;
    settingsStatus.classList.toggle('is-error', isError);
    settingsStatus.classList.add('is-visible');

    statusTimeout = window.setTimeout(() => {
      settingsStatus.classList.remove('is-visible');
    }, 2400);
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if (changes.savedWords) {
      savedWords = Array.isArray(changes.savedWords.newValue)
        ? changes.savedWords.newValue
        : [];
      updateReviewBadge();
      renderWordsList();
    }
  });

  // =========================================================================
  // 7. Utilities
  // =========================================================================

  function todayStamp() {
    return new Date().toISOString().slice(0, 10);
  }

  function normalizeKey(str) {
    return (str || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function csvEscape(value) {
    const str = String(value ?? '').replace(/\r?\n/g, ' ');
    if (/[",]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  init();
})();
