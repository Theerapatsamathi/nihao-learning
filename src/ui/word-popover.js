/**
 * Universal Tap-to-Translate Popover & Interactive Token Stream (`src/ui/word-popover.js`)
 * Works seamlessly across Chinese lyrics/stories (`zh`), English articles/phrases (`en`),
 * and Japanese anime/J-Pop lines (`ja`).
 */

import { normalizeLexeme, getScript, getReading, getMeaning } from '../core/lexeme.js';
import { getLanguageAdapter } from '../languages/registry.js';
import { escapeHtmlSafe, renderRubyHtml } from './ruby-text.js';
import { isLexemeStarred, toggleLexemeStar } from './lexeme-card.js';

let activePopover = null;
let cleanupListeners = null;

export function closeUniversalPopover() {
  if (activePopover) {
    activePopover.remove();
    activePopover = null;
  }
  if (cleanupListeners) {
    cleanupListeners();
    cleanupListeners = null;
  }
}

export function openUniversalPopover(core, anchorEl, rawToken, { course, uiLang } = {}) {
  const lex = normalizeLexeme(rawToken, course || rawToken?.course || core?.activeCourse || 'zh');
  if (!lex.script || rawToken?.punct) return;
  closeUniversalPopover();

  const adapter = getLanguageAdapter(lex.course);
  const lang = uiLang || (typeof document !== 'undefined' && document.documentElement.dataset.lang) || 'th';
  const pop = document.createElement('div');
  pop.className = 'ui-popover';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', lex.script);

  const renderInner = () => {
    const starred = isLexemeStarred(core, lex, lex.course);
    const meaning = getMeaning(lex, lang) || (lang === 'en' ? 'Tap Listen to hear pronunciation' : 'แตะปุ่มฟังเสียงเพื่อฝึกออกเสียง');
    pop.innerHTML = `
      <div class="ui-popover-head">
        <div>
          ${renderRubyHtml(lex, { course: lex.course, size: 'md' })}
        </div>
        <button type="button" class="ui-popover-close" aria-label="Close">✕</button>
      </div>
      <div class="ui-popover-meaning">${escapeHtmlSafe(meaning)}</div>
      ${lex.grammarPoint ? `<div class="ui-popover-note">🧩 ${escapeHtmlSafe(lex.grammarPoint)}</div>` : ''}
      <div class="ui-popover-actions">
        <button type="button" class="btn-secondary ui-lex-btn" data-pop-act="speak">🔊 ${lang === 'en' ? 'Listen' : 'ฟัง'}</button>
        <button type="button" class="btn-secondary ui-lex-btn" data-pop-act="slow">🐢 0.6x</button>
        <button type="button" class="btn-primary ui-lex-btn ${starred ? 'is-starred' : ''}" data-pop-act="star">
          ${starred ? '⭐ FSRS' : (lang === 'en' ? '☆ Save' : '☆ เก็บศัพท์')}
        </button>
      </div>
    `;

    pop.querySelector('.ui-popover-close')?.addEventListener('click', closeUniversalPopover);
    pop.querySelector('[data-pop-act="speak"]')?.addEventListener('click', () => {
      core?.speak?.(lex.script, null, adapter.ttsLang);
    });
    pop.querySelector('[data-pop-act="slow"]')?.addEventListener('click', () => {
      const prev = core?.state?.rate || 0.85;
      if (core?.state) core.state.rate = 0.58;
      core?.speak?.(lex.script, () => {
        if (core?.state) core.state.rate = prev;
      }, adapter.ttsLang);
    });
    pop.querySelector('[data-pop-act="star"]')?.addEventListener('click', () => {
      toggleLexemeStar(core, lex, lex.course);
      renderInner();
    });
  };

  renderInner();
  document.body.appendChild(pop);
  activePopover = pop;

  const rect = anchorEl?.getBoundingClientRect?.() || {
    left: window.innerWidth / 2,
    top: window.innerHeight / 2,
    bottom: window.innerHeight / 2,
    width: 0
  };
  const popRect = pop.getBoundingClientRect();
  const margin = 10;
  let left = rect.left + rect.width / 2 - popRect.width / 2;
  left = Math.max(margin, Math.min(window.innerWidth - popRect.width - margin, left));
  let top = rect.bottom + 8;
  if (top + popRect.height > window.innerHeight - margin) {
    top = Math.max(margin, rect.top - popRect.height - 8);
  }
  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;

  const onOutside = (e) => {
    if (!pop.contains(e.target) && e.target !== anchorEl) closeUniversalPopover();
  };
  const onKey = (e) => {
    if (e.key === 'Escape') closeUniversalPopover();
  };
  setTimeout(() => {
    document.addEventListener('pointerdown', onOutside, true);
    document.addEventListener('keydown', onKey, true);
  }, 0);
  cleanupListeners = () => {
    document.removeEventListener('pointerdown', onOutside, true);
    document.removeEventListener('keydown', onKey, true);
  };
}

/**
 * Renders tokenized reading text (Chinese, English with multi-word phrases, or Japanese) into clickable spans.
 */
export function renderInteractiveTokensHtml(tokens = [], { course = 'zh', showReading = true } = {}) {
  const adapter = getLanguageAdapter(course);
  return tokens
    .map((tok, idx) => {
      const text = getScript(tok) || String(tok?.text || tok?.zh || '');
      const reading = getReading(tok);
      const meaning = tok?.th || tok?.translations?.th || tok?.translations?.en || '';
      if (tok?.punct || (!tok?.isWord && !meaning)) {
        return `<span class="ui-tok-plain">${escapeHtmlSafe(text)}</span>`;
      }
      const phraseCls = tok?.isPhrase ? 'is-phrase' : '';
      return `<button type="button" class="ui-tok-btn ${phraseCls} ${adapter.scriptFontClass}" data-ui-tok-idx="${idx}">` +
        (showReading && reading ? `<span class="ui-tok-rt" data-pf-role="pinyin">${escapeHtmlSafe(reading)}</span>` : '') +
        `<span class="ui-tok-base" data-pf-role="hanzi">${escapeHtmlSafe(text)}</span>` +
      `</button>`;
    })
    .join('');
}
