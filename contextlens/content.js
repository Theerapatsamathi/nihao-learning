(() => {
  if (window.__contextLensInitialized) return;
  window.__contextLensInitialized = true;

  const MAX_SELECTION_LENGTH = 400;
  const VIEWPORT_MARGIN = 12;
  const SKIP_TAGS = new Set([
    'SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION',
    'CODE', 'PRE', 'KBD', 'SAMP', 'SVG', 'CANVAS', 'IFRAME', 'VIDEO', 'AUDIO',
    'BUTTON'
  ]);
  const BLOCK_TAGS = new Set([
    'P', 'DIV', 'LI', 'ARTICLE', 'SECTION', 'BLOCKQUOTE', 'TD', 'TH',
    'DD', 'DT', 'FIGCAPTION', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'MAIN'
  ]);

  let shadowRoot = null;
  let hostEl = null;
  let triggerBtn = null;
  let tooltipEl = null;
  let hoverCardEl = null;

  let currentSelection = null; // { text, context, rect }
  let currentTranslation = null; // { thai_meaning, english_def, tone, example }
  let savedWordsMap = new Map(); // normalizedWord -> savedWordEntry
  let savedWordsRegex = null;
  let activeRequestId = 0;
  let hoverShowTimer = null;
  let mutationTimer = null;
  let isApplyingHighlights = false;

  // =========================================================================
  // 1. Shadow DOM UI Setup
  // =========================================================================

  let fontsLoaded = false;

  function ensureBundledFonts() {
    if (fontsLoaded || typeof FontFace === 'undefined' || !document.fonts) return;
    fontsLoaded = true;

    const THAI_RANGE = 'U+0E01-0E5B, U+200C-200D, U+25CC';
    const LATIN_RANGE =
      'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

    const specs = [
      ['400', 'thai', THAI_RANGE],
      ['400', 'latin', LATIN_RANGE],
      ['500', 'thai', THAI_RANGE],
      ['500', 'latin', LATIN_RANGE],
      ['600', 'thai', THAI_RANGE],
      ['600', 'latin', LATIN_RANGE],
      ['700', 'thai', THAI_RANGE],
      ['700', 'latin', LATIN_RANGE]
    ];

    for (const [weight, subset, unicodeRange] of specs) {
      try {
        const url = chrome.runtime.getURL(`fonts/ibm-plex-sans-thai-${subset}-${weight}.woff2`);
        const face = new FontFace('IBM Plex Sans Thai', `url("${url}") format("woff2")`, {
          weight,
          style: 'normal',
          display: 'swap',
          unicodeRange
        });
        document.fonts.add(face);
        face.load().catch(() => {});
      } catch {
        // Ignore font registration errors on restricted documents
      }
    }
  }

  function ensureUI() {
    ensureBundledFonts();
    if (shadowRoot) return;

    hostEl = document.createElement('div');
    hostEl.id = 'contextlens-host';
    hostEl.style.position = 'fixed';
    hostEl.style.inset = '0';
    hostEl.style.pointerEvents = 'none';
    hostEl.style.zIndex = '2147483647';

    shadowRoot = hostEl.attachShadow({ mode: 'open' });

    const stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = chrome.runtime.getURL('content.css');
    shadowRoot.appendChild(stylesheet);

    const layer = document.createElement('div');
    layer.className = 'cl-layer';

    // Minimal frosted-glass trigger pill
    triggerBtn = document.createElement('button');
    triggerBtn.type = 'button';
    triggerBtn.className = 'cl-trigger is-hidden';
    triggerBtn.setAttribute('aria-label', 'Translate with ContextLens');
    triggerBtn.innerHTML = `
      <span class="cl-trigger-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="11" cy="11" r="7"></circle>
          <path d="m20 20-3.5-3.5"></path>
          <path d="M11 8v6"></path>
          <path d="M8 11h6"></path>
        </svg>
      </span>
      <span>Lens</span>
    `;
    triggerBtn.addEventListener('mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    triggerBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSpotlightTooltip();
    });

    // Spotlight Floating Tooltip
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'cl-tooltip is-hidden';
    tooltipEl.setAttribute('role', 'dialog');
    tooltipEl.setAttribute('aria-label', 'ContextLens translation');
    tooltipEl.addEventListener('mousedown', (e) => e.stopPropagation());
    tooltipEl.addEventListener('click', (e) => e.stopPropagation());

    // Passive Highlight Hover Mini-Card
    hoverCardEl = document.createElement('div');
    hoverCardEl.className = 'cl-hover-card is-hidden';
    hoverCardEl.setAttribute('role', 'tooltip');

    layer.appendChild(triggerBtn);
    layer.appendChild(tooltipEl);
    layer.appendChild(hoverCardEl);
    shadowRoot.appendChild(layer);

    (document.documentElement || document.body).appendChild(hostEl);
  }

  // =========================================================================
  // 2. Selection Handling & Context Extraction
  // =========================================================================

  document.addEventListener('mouseup', (event) => {
    if (isInsideContextLens(event.target)) return;
    if (isEditableElement(event.target)) return;

    // Slight delay lets double-click / click-to-clear update the selection first
    window.setTimeout(() => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        hideTrigger();
        return;
      }

      const rawText = sel.toString().replace(/\s+/g, ' ').trim();
      if (!isValidSelectionText(rawText)) {
        hideTrigger();
        return;
      }

      const range = sel.getRangeAt(0);
      if (isEditableElement(range.commonAncestorContainer)) {
        hideTrigger();
        return;
      }

      const rect = getSelectionAnchorRect(range, event);
      if (!rect) {
        hideTrigger();
        return;
      }

      const contextSentence = extractContextSentence(range, rawText);
      currentSelection = {
        text: rawText,
        context: contextSentence,
        rect
      };
      currentTranslation = null;

      hideTooltip();
      hideHoverCard();
      showTrigger(rect);
    }, 10);
  });

  document.addEventListener('mousedown', (event) => {
    if (isInsideContextLens(event.target)) return;
    hideTrigger();
    hideTooltip();
  });

  document.addEventListener('keydown', (event) => {
    const isAltL =
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      (event.code === 'KeyL' || event.key.toLowerCase() === 'l');

    if (isAltL) {
      const sel = window.getSelection();
      if (sel && !sel.isCollapsed && sel.rangeCount > 0) {
        const rawText = sel.toString().replace(/\s+/g, ' ').trim();
        const range = sel.getRangeAt(0);
        if (isValidSelectionText(rawText) && !isEditableElement(range.commonAncestorContainer)) {
          const rect = getSelectionAnchorRect(range, null);
          if (rect) {
            event.preventDefault();
            currentSelection = {
              text: rawText,
              context: extractContextSentence(range, rawText),
              rect
            };
            currentTranslation = null;
            openSpotlightTooltip();
            return;
          }
        }
      }
    }

    if (event.key === 'Escape') {
      hideTrigger();
      hideTooltip();
      hideHoverCard();
      return;
    }

    // Single-key shortcuts when Spotlight tooltip is open and user is not typing
    const tooltipOpen = tooltipEl && !tooltipEl.classList.contains('is-hidden');
    if (!tooltipOpen) return;

    const activeShadowEl = shadowRoot?.activeElement;
    if (
      activeShadowEl?.tagName === 'INPUT' ||
      activeShadowEl?.tagName === 'TEXTAREA' ||
      isEditableElement(document.activeElement)
    ) {
      return;
    }

    if (!event.altKey && !event.ctrlKey && !event.metaKey) {
      const key = event.key.toLowerCase();
      if (key === 's') {
        const saveBtn = tooltipEl.querySelector('#cl-save-action');
        if (saveBtn && !saveBtn.disabled && !saveBtn.classList.contains('is-saved')) {
          event.preventDefault();
          saveBtn.click();
        }
      } else if (key === 'a') {
        const speakBtn = tooltipEl.querySelector('#cl-speak-action');
        if (speakBtn) {
          event.preventDefault();
          speakBtn.click();
        }
      }
    }
  });

  window.addEventListener('scroll', () => {
    hideHoverCard();
    if (triggerBtn && !triggerBtn.classList.contains('is-hidden')) {
      hideTrigger();
    }
  }, { passive: true });

  function isValidSelectionText(text) {
    if (!text || text.length > MAX_SELECTION_LENGTH) return false;
    // Require at least one alphabetic character so pure punctuation/numbers are ignored
    return /[a-zA-Z]/.test(text);
  }

  function isEditableElement(node) {
    if (!node) return false;
    const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
    if (!el) return false;
    if (el.isContentEditable) return true;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  function isInsideContextLens(target) {
    return Boolean(hostEl && (target === hostEl || hostEl.contains(target)));
  }

  function getSelectionAnchorRect(range, mouseEvent) {
    const rects = range.getClientRects();
    const lastRect = rects.length > 0 ? rects[rects.length - 1] : range.getBoundingClientRect();
    if (lastRect && (lastRect.width > 0 || lastRect.height > 0)) {
      return {
        top: lastRect.top,
        bottom: lastRect.bottom,
        left: lastRect.left,
        right: lastRect.right,
        width: lastRect.width,
        height: lastRect.height
      };
    }
    if (mouseEvent) {
      return {
        top: mouseEvent.clientY - 12,
        bottom: mouseEvent.clientY + 6,
        left: mouseEvent.clientX,
        right: mouseEvent.clientX,
        width: 0,
        height: 18
      };
    }
    return null;
  }

  function extractContextSentence(range, selectedText) {
    let container = range.commonAncestorContainer;
    if (container.nodeType !== Node.ELEMENT_NODE) {
      container = container.parentElement;
    }

    let block = container;
    while (block && block !== document.body && !BLOCK_TAGS.has(block.tagName)) {
      block = block.parentElement;
    }

    const blockText = (block?.innerText || block?.textContent || '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!blockText) return selectedText;
    if (blockText.length <= 240) return blockText;

    const lowerBlock = blockText.toLowerCase();
    const lowerSel = selectedText.toLowerCase();
    const matchIndex = lowerBlock.indexOf(lowerSel);

    if (matchIndex === -1) {
      return blockText.slice(0, 240).trim();
    }

    // Find sentence start
    let start = 0;
    for (let i = matchIndex - 1; i >= 0; i--) {
      const ch = blockText[i];
      if ((ch === '.' || ch === '!' || ch === '?') && /\s/.test(blockText[i + 1] || '')) {
        start = i + 2;
        break;
      }
    }

    // Find sentence end
    let end = blockText.length;
    for (let i = matchIndex + selectedText.length; i < blockText.length; i++) {
      const ch = blockText[i];
      if (ch === '.' || ch === '!' || ch === '?') {
        end = i + 1;
        break;
      }
    }

    let sentence = blockText.slice(start, end).trim();
    if (sentence.length > 280) {
      const windowStart = Math.max(0, matchIndex - 110);
      const windowEnd = Math.min(blockText.length, matchIndex + selectedText.length + 110);
      sentence = blockText.slice(windowStart, windowEnd).trim();
      if (windowStart > 0) sentence = `…${sentence}`;
      if (windowEnd < blockText.length) sentence = `${sentence}…`;
    }

    return sentence || selectedText;
  }

  // =========================================================================
  // 3. Trigger & Spotlight Tooltip Rendering
  // =========================================================================

  function showTrigger(anchorRect) {
    ensureUI();
    triggerBtn.classList.remove('is-hidden', 'is-visible');

    const pillWidth = triggerBtn.offsetWidth || 64;
    const pillHeight = triggerBtn.offsetHeight || 30;

    let left = anchorRect.right + 8;
    let top = anchorRect.top - 4;

    if (left + pillWidth > window.innerWidth - VIEWPORT_MARGIN) {
      left = anchorRect.left - pillWidth - 8;
    }
    if (left < VIEWPORT_MARGIN) {
      left = Math.min(
        Math.max(anchorRect.left, VIEWPORT_MARGIN),
        window.innerWidth - pillWidth - VIEWPORT_MARGIN
      );
      top = anchorRect.bottom + 8;
    }

    top = clamp(top, VIEWPORT_MARGIN, window.innerHeight - pillHeight - VIEWPORT_MARGIN);

    triggerBtn.style.left = `${Math.round(left)}px`;
    triggerBtn.style.top = `${Math.round(top)}px`;

    requestAnimationFrame(() => {
      triggerBtn.classList.add('is-visible');
    });
  }

  function hideTrigger() {
    if (!triggerBtn) return;
    triggerBtn.classList.remove('is-visible');
    triggerBtn.classList.add('is-hidden');
  }

  function isExtensionAlive() {
    try {
      return Boolean(chrome?.runtime?.id);
    } catch {
      return false;
    }
  }

  function safeSendMessage(message, onDone) {
    if (!isExtensionAlive()) {
      onDone({
        ok: false,
        error: 'ContextLens เพิ่งอัปเดต — กดรีเฟรชหน้านี้ 1 ครั้ง (F5) เพื่อใช้งานต่อครับ'
      });
      return;
    }
    try {
      chrome.runtime.sendMessage(message, (response) => {
        if (chrome.runtime.lastError) {
          onDone({
            ok: false,
            error: 'ContextLens เพิ่งอัปเดต — กดรีเฟรชหน้านี้ 1 ครั้ง (F5) เพื่อใช้งานต่อครับ'
          });
          return;
        }
        onDone(response);
      });
    } catch {
      onDone({
        ok: false,
        error: 'ContextLens เพิ่งอัปเดต — กดรีเฟรชหน้านี้ 1 ครั้ง (F5) เพื่อใช้งานต่อครับ'
      });
    }
  }

  function openSpotlightTooltip() {
    if (!currentSelection) return;
    ensureUI();
    hideTrigger();

    const selectionSnapshot = { ...currentSelection };
    const requestId = ++activeRequestId;

    renderTooltipLoading(selectionSnapshot.text);
    positionTooltip(selectionSnapshot.rect);

    safeSendMessage(
      {
        type: 'TRANSLATE_SELECTION',
        payload: {
          text: selectionSnapshot.text,
          context: selectionSnapshot.context
        }
      },
      (response) => {
        if (requestId !== activeRequestId) return;

        if (!response || !response.ok) {
          renderTooltipError(
            selectionSnapshot.text,
            response?.error || 'Unable to translate this selection right now.'
          );
          positionTooltip(selectionSnapshot.rect);
          return;
        }

        currentTranslation = response.data;
        renderTooltipResult(selectionSnapshot, response.data);
        positionTooltip(selectionSnapshot.rect);
      }
    );
  }

  function renderTooltipLoading(word) {
    tooltipEl.innerHTML = `
      <div class="cl-tooltip-header">
        <div class="cl-word-group">
          <p class="cl-word">${escapeHtml(word)}</p>
        </div>
        <button type="button" class="cl-save-btn" disabled>+ Save</button>
      </div>
      <div class="cl-tooltip-body">
        <div class="cl-loading" aria-label="Loading translation">
          <div class="cl-skeleton is-lg"></div>
          <div class="cl-skeleton is-md"></div>
          <div class="cl-skeleton is-sm"></div>
        </div>
      </div>
    `;
    tooltipEl.classList.remove('is-hidden');
    requestAnimationFrame(() => tooltipEl.classList.add('is-visible'));
  }

  function renderTooltipResult(selection, data) {
    const normalized = normalizeKey(selection.text);
    const alreadySaved = savedWordsMap.has(normalized);

    const cefrBadge = data.cefr
      ? `<span class="cl-badge is-cefr">${escapeHtml(data.cefr)}</span>`
      : '';

    const breakdownHtml =
      Array.isArray(data.breakdown) && data.breakdown.length > 0
        ? `
          <div class="cl-breakdown">
            <span class="cl-section-label">Key Breakdown</span>
            <div class="cl-breakdown-list">
              ${data.breakdown
                .map((item, idx) => {
                  const chipSaved = savedWordsMap.has(normalizeKey(item.term));
                  return `
                    <div class="cl-breakdown-item">
                      <div class="cl-breakdown-head">
                        <div class="cl-breakdown-term-wrap">
                          <span class="cl-breakdown-term">${escapeHtml(item.term)}</span>
                          <span class="cl-role-pill">${escapeHtml(item.role)}</span>
                        </div>
                        <button
                          type="button"
                          class="cl-chip-save-btn ${chipSaved ? 'is-saved' : ''}"
                          data-breakdown-idx="${idx}"
                          title="${chipSaved ? 'Saved' : 'Save this term'}"
                          aria-label="Save ${escapeHtml(item.term)}"
                        >${chipSaved ? '✓' : '+'}</button>
                      </div>
                      <p class="cl-breakdown-meaning">${escapeHtml(item.meaning)}</p>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : '';

    const rewriteHtml = data.natural_rewrite?.text
      ? `
        <div class="cl-usage-row">
          <div class="cl-usage-head">
            <span class="cl-section-label" style="margin-bottom:0">Natural Rewrite</span>
            <span class="cl-role-pill">${escapeHtml(data.natural_rewrite.register)}</span>
          </div>
          <p class="cl-rewrite-text">“${escapeHtml(data.natural_rewrite.text)}”</p>
        </div>
      `
      : '';

    const coachTipHtml = data.coach_tip
      ? `
        <div class="cl-coach-box">
          <span class="cl-coach-label">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 2v4"></path>
              <path d="m4.93 4.93 2.83 2.83"></path>
              <path d="M2 12h4"></path>
              <path d="m19.07 4.93-2.83 2.83"></path>
              <path d="M22 12h-4"></path>
              <circle cx="12" cy="12" r="4"></circle>
            </svg>
            Coach Tip
          </span>
          <p class="cl-coach-text">${escapeHtml(data.coach_tip)}</p>
        </div>
      `
      : '';

    const exampleHtml = data.example
      ? `
        <div class="cl-usage-row">
          <span class="cl-section-label" style="margin-bottom:0">Example</span>
          <p class="cl-example-text">${escapeHtml(data.example)}</p>
          ${data.example_thai ? `<p class="cl-example-thai">${escapeHtml(data.example_thai)}</p>` : ''}
        </div>
      `
      : '';

    const usageBlockHtml =
      rewriteHtml || exampleHtml
        ? `<div class="cl-usage-block">${rewriteHtml}${exampleHtml}</div>`
        : '';

    tooltipEl.innerHTML = `
      <div class="cl-tooltip-header">
        <div class="cl-word-group">
          <p class="cl-word">${escapeHtml(selection.text)}</p>
          <div class="cl-meta-row">
            <span class="cl-badge">${escapeHtml(data.tone)}</span>
            ${cefrBadge}
            <span class="cl-kbd-hint" title="Shortcuts: A = Listen, S = Save, Esc = Close">A · S</span>
          </div>
        </div>
        <div class="cl-header-actions">
          <button type="button" class="cl-icon-btn" id="cl-speak-action" aria-label="Listen pronunciation (A)" title="Listen (A)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
          </button>
          <button type="button" class="cl-save-btn ${alreadySaved ? 'is-saved' : ''}" id="cl-save-action" title="Save (S)">
            ${alreadySaved ? 'Saved ✓' : '+ Save'}
          </button>
        </div>
      </div>
      <div class="cl-tooltip-body">
        <div class="cl-hero">
          <p class="cl-thai">${escapeHtml(data.thai_meaning)}</p>
          <p class="cl-english-def">${escapeHtml(data.english_def)}</p>
        </div>
        ${breakdownHtml}
        ${coachTipHtml}
        ${usageBlockHtml}
        <div class="cl-followup-reply is-hidden" id="cl-followup-reply"></div>
      </div>
      <div class="cl-tooltip-footer">
        <div class="cl-quick-chips">
          <button type="button" class="cl-quick-chip" data-ask="เปรียบเทียบกับคำใกล้เคียงที่คนมักสับสน 2 คำ พร้อมความต่าง">เทียบคำใกล้เคียง</button>
          <button type="button" class="cl-quick-chip" data-ask="ช่วยปรับเป็น 2 แบบ: แบบสุภาพใช้คุยงาน และแบบกันเองสไตล์เจ้าของภาษา">สุภาพ / กันเอง</button>
          <button type="button" class="cl-quick-chip" data-ask="ขออีก 2 ตัวอย่างประโยคที่ใช้ในชีวิตประจำวันหรือสายเทค พร้อมคำแปลไทย">อีก 2 ตัวอย่าง</button>
        </div>
        <form class="cl-ask-form" id="cl-ask-form">
          <input type="text" class="cl-ask-input" id="cl-ask-input" placeholder="ถามโค้ชเพิ่มเกี่ยวกับประโยคนี้…" autocomplete="off" />
          <button type="submit" class="cl-ask-send" id="cl-ask-send" aria-label="Send question">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m22 2-7 20-4-9-9-4Z"></path>
              <path d="M22 2 11 13"></path>
            </svg>
          </button>
        </form>
      </div>
    `;

    const speakBtn = tooltipEl.querySelector('#cl-speak-action');
    if (speakBtn) {
      speakBtn.addEventListener('click', () => {
        speakText(selection.text, speakBtn);
      });
    }

    const saveBtn = tooltipEl.querySelector('#cl-save-action');
    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        if (saveBtn.classList.contains('is-saved')) return;
        saveBtn.disabled = true;
        await saveVocabularyItem({
          word: selection.text,
          thai_meaning: data.thai_meaning,
          english_def: data.english_def,
          tone: data.tone,
          cefr: data.cefr || '',
          coach_tip: data.coach_tip || '',
          breakdown: Array.isArray(data.breakdown) ? data.breakdown : [],
          example: data.example || '',
          example_thai: data.example_thai || '',
          context_sentence: selection.context,
          url: window.location.href,
          createdAt: new Date().toISOString()
        });
        saveBtn.disabled = false;
        saveBtn.classList.add('is-saved');
        saveBtn.textContent = 'Saved ✓';
      });
    }

    // Individual Key Breakdown chip save
    tooltipEl.querySelectorAll('[data-breakdown-idx]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (btn.classList.contains('is-saved')) return;
        const idx = Number(btn.getAttribute('data-breakdown-idx'));
        const item = data.breakdown?.[idx];
        if (!item) return;

        btn.disabled = true;
        await saveVocabularyItem({
          word: item.term,
          thai_meaning: item.meaning,
          english_def: `${item.role} from: "${selection.text}"`,
          tone: data.tone,
          cefr: data.cefr || '',
          coach_tip: data.coach_tip || '',
          example: data.example || '',
          example_thai: data.example_thai || '',
          context_sentence: selection.context,
          url: window.location.href,
          createdAt: new Date().toISOString()
        });
        btn.disabled = false;
        btn.classList.add('is-saved');
        btn.textContent = '✓';
        btn.title = 'Saved';
      });
    });

    // Ask Coach follow-up
    const askForm = tooltipEl.querySelector('#cl-ask-form');
    const askInput = tooltipEl.querySelector('#cl-ask-input');
    const askSend = tooltipEl.querySelector('#cl-ask-send');
    const replyEl = tooltipEl.querySelector('#cl-followup-reply');

    const runFollowUp = (question) => {
      const q = (question || '').trim();
      if (!q || !replyEl) return;

      askSend.disabled = true;
      replyEl.classList.remove('is-hidden', 'is-error');
      replyEl.innerHTML = `
        <div class="cl-loading" aria-label="Thinking">
          <div class="cl-skeleton is-md"></div>
          <div class="cl-skeleton is-sm"></div>
        </div>
      `;
      replyEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

      safeSendMessage(
        {
          type: 'FOLLOW_UP_COACH',
          payload: {
            selection: selection.text,
            context: selection.context,
            thaiMeaning: data.thai_meaning,
            question: q
          }
        },
        (resp) => {
          askSend.disabled = false;
          if (!resp || !resp.ok) {
            replyEl.classList.add('is-error');
            replyEl.textContent = resp?.error || 'Could not reach Coach right now.';
            return;
          }
          replyEl.classList.remove('is-error');
          replyEl.textContent = resp.data.answer;
          replyEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }
      );
    };

    tooltipEl.querySelectorAll('[data-ask]').forEach((chip) => {
      chip.addEventListener('click', () => {
        runFollowUp(chip.getAttribute('data-ask'));
      });
    });

    if (askForm && askInput) {
      askForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = askInput.value.trim();
        if (!q) return;
        askInput.value = '';
        runFollowUp(q);
      });
    }

    tooltipEl.classList.remove('is-hidden');
    requestAnimationFrame(() => tooltipEl.classList.add('is-visible'));
  }

  function speakText(text, buttonEl) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.96;
      buttonEl?.classList.add('is-speaking');
      utterance.onend = () => buttonEl?.classList.remove('is-speaking');
      utterance.onerror = () => buttonEl?.classList.remove('is-speaking');
      window.speechSynthesis.speak(utterance);
    } catch {
      buttonEl?.classList.remove('is-speaking');
    }
  }

  function renderTooltipError(word, message) {
    tooltipEl.innerHTML = `
      <div class="cl-tooltip-header">
        <div class="cl-word-group">
          <p class="cl-word">${escapeHtml(word)}</p>
        </div>
      </div>
      <div class="cl-tooltip-body">
        <div class="cl-error-card" role="alert">
          <span class="cl-error-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </span>
          <p class="cl-error-msg">
            <span class="cl-error-title">Couldn’t translate</span>
            ${escapeHtml(message)}
          </p>
        </div>
      </div>
    `;
    tooltipEl.classList.remove('is-hidden');
    requestAnimationFrame(() => tooltipEl.classList.add('is-visible'));
  }

  function positionTooltip(anchorRect) {
    if (!tooltipEl) return;
    const width = tooltipEl.offsetWidth || 324;
    const height = tooltipEl.offsetHeight || 180;
    const gap = 10;

    let left = anchorRect.left + anchorRect.width / 2 - width / 2;
    left = clamp(left, VIEWPORT_MARGIN, window.innerWidth - width - VIEWPORT_MARGIN);

    const spaceBelow = window.innerHeight - anchorRect.bottom - gap - VIEWPORT_MARGIN;
    const spaceAbove = anchorRect.top - gap - VIEWPORT_MARGIN;

    let top;
    if (spaceBelow >= height || spaceBelow >= spaceAbove) {
      top = anchorRect.bottom + gap;
    } else {
      top = anchorRect.top - height - gap;
    }

    top = clamp(top, VIEWPORT_MARGIN, window.innerHeight - height - VIEWPORT_MARGIN);

    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  }

  function hideTooltip() {
    if (!tooltipEl) return;
    activeRequestId++;
    tooltipEl.classList.remove('is-visible');
    tooltipEl.classList.add('is-hidden');
  }

  // =========================================================================
  // 4. Storage & One-Click Save
  // =========================================================================

  async function saveVocabularyItem(item) {
    if (!isExtensionAlive()) return;
    try {
      const stored = await chrome.storage.local.get(['savedWords']);
      const list = Array.isArray(stored.savedWords) ? stored.savedWords : [];
      const key = normalizeKey(item.word);

      const filtered = list.filter((entry) => normalizeKey(entry.word) !== key);
      const updated = [item, ...filtered];

      await chrome.storage.local.set({ savedWords: updated });
      updateSavedWordsIndex(updated);
      highlightSubtree(document.body);
    } catch {
      // Ignore if extension was reloaded while tab was open
    }
  }

  async function loadSavedWordsAndHighlight() {
    try {
      const stored = await chrome.storage.local.get(['savedWords']);
      const list = Array.isArray(stored.savedWords) ? stored.savedWords : [];
      updateSavedWordsIndex(list);
      if (savedWordsRegex && document.body) {
        highlightSubtree(document.body);
      }
    } catch {
      // Ignore if extension context was invalidated during reload
    }
  }

  function updateSavedWordsIndex(list) {
    savedWordsMap = new Map();
    const patterns = [];

    for (const entry of list) {
      if (!entry || typeof entry.word !== 'string') continue;
      const trimmed = entry.word.trim();
      if (!trimmed) continue;
      const key = normalizeKey(trimmed);
      if (!savedWordsMap.has(key)) {
        savedWordsMap.set(key, entry);
        patterns.push(trimmed);
      }
    }

    if (patterns.length === 0) {
      savedWordsRegex = null;
      return;
    }

    // Sort longest-first so multi-word idioms match before single words
    patterns.sort((a, b) => b.length - a.length);
    const escaped = patterns.map((word) => {
      const esc = escapeRegExp(word);
      const startBound = /^[a-zA-Z0-9]/.test(word) ? '\\b' : '';
      const endBound = /[a-zA-Z0-9]$/.test(word) ? '\\b' : '';
      return `${startBound}${esc}${endBound}`;
    });

    savedWordsRegex = new RegExp(`(${escaped.join('|')})`, 'gi');
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local' || !changes.savedWords) return;
    const nextList = Array.isArray(changes.savedWords.newValue)
      ? changes.savedWords.newValue
      : [];
    updateSavedWordsIndex(nextList);
    refreshAllHighlights();
  });

  // =========================================================================
  // 5. Passive Page Highlighting (Unobtrusive Dotted Underline)
  // =========================================================================

  function refreshAllHighlights() {
    if (!document.body) return;
    isApplyingHighlights = true;
    try {
      const existing = document.querySelectorAll('span.contextlens-mark');
      for (const mark of existing) {
        const key = mark.getAttribute('data-cl-key') || '';
        if (!savedWordsMap.has(key)) {
          const textNode = document.createTextNode(mark.textContent || '');
          mark.replaceWith(textNode);
        }
      }
      if (savedWordsRegex) {
        highlightSubtree(document.body);
      }
    } finally {
      isApplyingHighlights = false;
    }
  }

  function highlightSubtree(root) {
    if (!root || !savedWordsRegex) return;

    isApplyingHighlights = true;
    try {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode(node) {
          if (!node.nodeValue || node.nodeValue.trim().length < 2) {
            return NodeFilter.FILTER_REJECT;
          }
          const parent = node.parentElement;
          if (!parent) return NodeFilter.FILTER_REJECT;
          if (SKIP_TAGS.has(parent.tagName)) return NodeFilter.FILTER_REJECT;
          if (parent.isContentEditable) return NodeFilter.FILTER_REJECT;
          if (parent.closest('.contextlens-mark, #contextlens-host')) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        }
      });

      const nodesToProcess = [];
      let current;
      while ((current = walker.nextNode())) {
        savedWordsRegex.lastIndex = 0;
        if (savedWordsRegex.test(current.nodeValue)) {
          nodesToProcess.push(current);
          if (nodesToProcess.length >= 250) break; // Keep DOM passes silky smooth
        }
      }

      for (const textNode of nodesToProcess) {
        wrapMatchesInTextNode(textNode);
      }
    } finally {
      isApplyingHighlights = false;
    }
  }

  function wrapMatchesInTextNode(textNode) {
    const text = textNode.nodeValue;
    if (!text || !savedWordsRegex) return;

    savedWordsRegex.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let lastIndex = 0;
    let match;

    while ((match = savedWordsRegex.exec(text)) !== null) {
      const matchedText = match[0];
      const matchStart = match.index;

      if (matchStart > lastIndex) {
        frag.appendChild(document.createTextNode(text.slice(lastIndex, matchStart)));
      }

      const span = document.createElement('span');
      span.className = 'contextlens-mark';
      span.setAttribute('data-cl-key', normalizeKey(matchedText));
      span.textContent = matchedText;
      frag.appendChild(span);

      lastIndex = matchStart + matchedText.length;
      if (matchedText.length === 0) {
        savedWordsRegex.lastIndex++;
      }
    }

    if (lastIndex === 0) return;

    if (lastIndex < text.length) {
      frag.appendChild(document.createTextNode(text.slice(lastIndex)));
    }

    textNode.parentNode?.replaceChild(frag, textNode);
  }

  // Hover mini-tooltip for passively highlighted words
  document.addEventListener('mouseover', (event) => {
    const mark = event.target?.closest?.('.contextlens-mark');
    if (!mark) return;

    const key = mark.getAttribute('data-cl-key');
    const entry = key ? savedWordsMap.get(key) : null;
    if (!entry) return;

    clearTimeout(hoverShowTimer);
    hoverShowTimer = window.setTimeout(() => {
      showHoverCard(mark, entry);
    }, 110);
  });

  document.addEventListener('mouseout', (event) => {
    const mark = event.target?.closest?.('.contextlens-mark');
    if (!mark) return;
    clearTimeout(hoverShowTimer);
    hideHoverCard();
  });

  function showHoverCard(markEl, entry) {
    // Don't overlap an open Spotlight tooltip
    if (tooltipEl && !tooltipEl.classList.contains('is-hidden')) return;
    ensureUI();

    const toneBadge = entry.tone
      ? `<span class="cl-badge">${escapeHtml(entry.tone)}</span>`
      : '';
    const engDef = entry.english_def
      ? `<p class="cl-hover-def">${escapeHtml(entry.english_def)}</p>`
      : '';

    hoverCardEl.innerHTML = `
      <div class="cl-hover-top">
        <span class="cl-hover-word">${escapeHtml(entry.word)}</span>
        ${toneBadge}
      </div>
      <p class="cl-hover-thai">${escapeHtml(entry.thai_meaning)}</p>
      ${engDef}
    `;

    hoverCardEl.classList.remove('is-hidden', 'is-visible');

    const anchor = markEl.getBoundingClientRect();
    const width = hoverCardEl.offsetWidth || 220;
    const height = hoverCardEl.offsetHeight || 72;
    const gap = 8;

    let left = anchor.left + anchor.width / 2 - width / 2;
    left = clamp(left, VIEWPORT_MARGIN, window.innerWidth - width - VIEWPORT_MARGIN);

    let top = anchor.top - height - gap;
    if (top < VIEWPORT_MARGIN) {
      top = anchor.bottom + gap;
    }
    top = clamp(top, VIEWPORT_MARGIN, window.innerHeight - height - VIEWPORT_MARGIN);

    hoverCardEl.style.left = `${Math.round(left)}px`;
    hoverCardEl.style.top = `${Math.round(top)}px`;

    requestAnimationFrame(() => hoverCardEl.classList.add('is-visible'));
  }

  function hideHoverCard() {
    if (!hoverCardEl) return;
    hoverCardEl.classList.remove('is-visible');
    hoverCardEl.classList.add('is-hidden');
  }

  // Support infinite scroll & SPA updates (e.g., Reddit comments loading dynamically)
  function startMutationObserver() {
    if (!document.body) return;
    const observer = new MutationObserver((mutations) => {
      if (isApplyingHighlights || !savedWordsRegex) return;
      const hasAddedNodes = mutations.some((m) => m.addedNodes.length > 0);
      if (!hasAddedNodes) return;

      clearTimeout(mutationTimer);
      mutationTimer = window.setTimeout(() => {
        highlightSubtree(document.body);
      }, 450);
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }

  // =========================================================================
  // 6. Utilities
  // =========================================================================

  function normalizeKey(str) {
    return (str || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function escapeRegExp(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), Math.max(min, max));
  }

  // Respond to Popup's Page Vocab Scanner request
  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'GET_PAGE_TEXT') {
      const container =
        document.querySelector('main, article, [role="main"]') || document.body;
      const raw = (container?.innerText || document.body?.innerText || '')
        .replace(/\s+/g, ' ')
        .trim();
      sendResponse({
        ok: true,
        title: document.title || '',
        url: window.location.href,
        text: raw.slice(0, 5200)
      });
      return false;
    }
    return false;
  });

  // Bootstrap
  loadSavedWordsAndHighlight();
  startMutationObserver();
})();
