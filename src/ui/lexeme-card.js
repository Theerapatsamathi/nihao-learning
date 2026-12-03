/**
 * Shared Lexeme Card Component (`src/ui/lexeme-card.js`)
 * Renders a consistent, course-aware Vocabulary / Phrase / Grammar card across
 * Chinese (`zh`), English (`en` 6 Pillars), and Japanese (`ja`) with normal/slow TTS and FSRS starring.
 */

import { normalizeLexeme, getScript, getMeaning } from '../core/lexeme.js';
import { getLanguageAdapter } from '../languages/registry.js';
import { renderRubyHtml, escapeHtmlSafe } from './ruby-text.js';

export function isLexemeStarred(core, lexeme, explicitCourse) {
  const course = explicitCourse || lexeme?.course || core?.activeCourse || 'zh';
  const slot = core?.getCourseProgress ? core.getCourseProgress(course) : core?.state?.progress;
  const list = Array.isArray(slot?.vocabStarred) ? slot.vocabStarred : [];
  const key = lexeme?.id || getScript(lexeme);
  return list.includes(key) || list.includes(getScript(lexeme));
}

export function toggleLexemeStar(core, rawItem, explicitCourse) {
  const lex = normalizeLexeme(rawItem, explicitCourse || core?.activeCourse || 'zh');
  const slot = core?.getCourseProgress ? core.getCourseProgress(lex.course) : core?.state?.progress;
  if (!slot) return false;
  if (!Array.isArray(slot.vocabStarred)) slot.vocabStarred = [];
  const key = lex.course === 'zh' ? (lex.script || lex.id) : lex.id;
  const idx = slot.vocabStarred.indexOf(key);
  let nowStarred = false;
  if (idx >= 0) {
    slot.vocabStarred.splice(idx, 1);
  } else {
    slot.vocabStarred.push(key);
    nowStarred = true;
    // Seed initial FSRS entry if not yet tracked
    if (!slot.vocabSrs || typeof slot.vocabSrs !== 'object') slot.vocabSrs = {};
    if (!slot.vocabSrs[key]) {
      const tk = core?.todayKey ? core.todayKey() : new Date().toISOString().slice(0, 10);
      slot.vocabSrs[key] = {
        step: 0,
        interval: 0,
        ease: 2.5,
        stability: 1,
        difficulty: 5,
        reviews: 0,
        lapses: 0,
        nextDue: tk,
        updatedAt: Date.now()
      };
    }
  }
  core?.saveProgress?.('star-lexeme');
  return nowStarred;
}

export function renderLexemeCardHtml(rawItem, { core = null, uiLang = 'th', showActions = true, compact = false } = {}) {
  const lex = normalizeLexeme(rawItem, rawItem?.course || core?.activeCourse || 'zh');
  const adapter = getLanguageAdapter(lex.course);
  const meaning = getMeaning(lex, uiLang);
  const starred = core ? isLexemeStarred(core, lex, lex.course) : false;
  const kindBadge =
    lex.kind === 'phrase'
      ? (uiLang === 'en' ? 'Phrase' : 'วลี/กลุ่มคำ')
      : lex.kind === 'grammar'
        ? (uiLang === 'en' ? 'Grammar' : 'ไวยากรณ์')
        : lex.pos || lex.level || adapter.levelSystem;

  const collocationsHtml = Array.isArray(lex.collocations) && lex.collocations.length > 0
    ? `<div class="ui-lex-collocations">${lex.collocations.slice(0, 3).map((c) => `<span class="ui-lex-chip">${escapeHtmlSafe(c)}</span>`).join('')}</div>`
    : '';

  return `
    <article class="card-panel ui-lex-card ${compact ? 'is-compact' : ''}" data-lex-id="${escapeHtmlSafe(lex.id)}" data-course="${adapter.id}">
      <div class="ui-lex-top">
        <span class="ui-lex-badge">${escapeHtmlSafe(adapter.flag)} ${escapeHtmlSafe(kindBadge)}</span>
        ${showActions ? `
          <button type="button" class="ui-lex-star ${starred ? 'active' : ''}" data-ui-lex-star="${escapeHtmlSafe(lex.id)}" aria-label="บันทึกเข้า FSRS" title="บันทึกเข้า FSRS">
            ${starred ? '⭐' : '☆'}
          </button>
        ` : ''}
      </div>
      <div class="ui-lex-main">
        ${renderRubyHtml(lex, { course: lex.course, size: compact ? 'md' : 'lg' })}
        <div class="ui-lex-meaning">${escapeHtmlSafe(meaning)}</div>
        ${lex.grammarPoint ? `<div class="ui-lex-grammar">🧩 ${escapeHtmlSafe(lex.grammarPoint)}</div>` : ''}
        ${collocationsHtml}
      </div>
      ${showActions ? `
        <div class="ui-lex-actions">
          <button type="button" class="btn-secondary ui-lex-btn" data-ui-lex-speak="${escapeHtmlSafe(lex.script)}" data-ui-lex-lang="${adapter.ttsLang}">
            🔊 ${uiLang === 'en' ? 'Listen' : 'ฟังเสียง'}
          </button>
          <button type="button" class="btn-secondary ui-lex-btn" data-ui-lex-slow="${escapeHtmlSafe(lex.script)}" data-ui-lex-lang="${adapter.ttsLang}">
            🐢 0.6x
          </button>
        </div>
      ` : ''}
    </article>
  `;
}

/**
 * Delegates audio & FSRS star clicks inside a container holding one or more `renderLexemeCardHtml` cards.
 */
export function bindLexemeCards(host, core, itemLookupMap = new Map()) {
  if (!host || !core || host.__uiLexCardsBound) return;
  host.__uiLexCardsBound = true;

  host.addEventListener('click', (e) => {
    const speakBtn = e.target?.closest?.('[data-ui-lex-speak]');
    if (speakBtn) {
      const txt = speakBtn.getAttribute('data-ui-lex-speak');
      const lang = speakBtn.getAttribute('data-ui-lex-lang') || core.langAdapter?.ttsLang;
      core.speak?.(txt, null, lang);
      return;
    }

    const slowBtn = e.target?.closest?.('[data-ui-lex-slow]');
    if (slowBtn) {
      const txt = slowBtn.getAttribute('data-ui-lex-slow');
      const lang = slowBtn.getAttribute('data-ui-lex-lang') || core.langAdapter?.ttsLang;
      const prevRate = core.state?.rate || 0.85;
      if (core.state) core.state.rate = 0.58;
      core.speak?.(txt, () => {
        if (core.state) core.state.rate = prevRate;
      }, lang);
      return;
    }

    const starBtn = e.target?.closest?.('[data-ui-lex-star]');
    if (starBtn) {
      const id = starBtn.getAttribute('data-ui-lex-star');
      const item = itemLookupMap.get(id) || { id, script: id.replace(/^[a-z]+:/, '') };
      const starred = toggleLexemeStar(core, item);
      starBtn.classList.toggle('active', starred);
      starBtn.textContent = starred ? '⭐' : '☆';
      core.showToast?.(starred ? '⭐ เพิ่มเข้ากองการ์ด FSRS แล้ว' : 'นำออกจากรายการดาวแล้ว');
    }
  });
}
