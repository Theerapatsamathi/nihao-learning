/**
 * Universal Ruby & Phonetic Script Renderer (`src/ui/ruby-text.js`)
 * Renders target script + reading across all 3 courses:
 *   - `zh`: Hanzi + tone-marked Pinyin (`你好` + `nǐ hǎo` or character-aligned `<ruby>`)
 *   - `ja`: Kanji/Kana + Furigana `<ruby>` (`食[た]べます`) + optional Romaji
 *   - `en`: Word/Phrase + IPA / stress guide (`important` + `/ɪmˈpɔːr.tənt/`)
 * Automatically integrates with Global Display Mode (`data-pf-role="hanzi"` / `data-pf-role="pinyin"`).
 */

import { normalizeLexeme, getScript, getReading } from '../core/lexeme.js';
import { getLanguageAdapter } from '../languages/registry.js';

export function escapeHtmlSafe(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Parses inline bracket notation such as `食[た]べます` or `你[nǐ]好[hǎo]` into `{ base, rt }[]` segments.
 */
export function parseInlineRuby(notation) {
  const raw = String(notation || '').trim();
  if (!raw) return [];
  const segments = [];
  const re = /([^\[\]\s]+?)\[([^\]]+)\]|([^\[\]]+)/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    if (m[1] !== undefined) {
      // Split leading kana/text from the kanji stem right before `[...]` when mixed (e.g. お元気[げんき] -> お + 元気[げんき])
      const stem = m[1];
      const rt = m[2].trim();
      const kanaPrefixMatch = stem.match(/^([\u3040-\u309f\u30a0-\u30ff]+)(.+)$/);
      if (kanaPrefixMatch) {
        segments.push({ base: kanaPrefixMatch[1], rt: '' });
        segments.push({ base: kanaPrefixMatch[2], rt });
      } else {
        segments.push({ base: stem, rt });
      }
    } else if (m[3]) {
      segments.push({ base: m[3], rt: '' });
    }
  }
  return segments;
}

/**
 * Renders universal `<ruby>` or stacked script+reading HTML string.
 * Safe for both SSR/Node unit tests and browser DOM mounting.
 */
export function renderRubyHtml(rawItem, { course, inlineRuby = true, size = 'md', extraClass = '' } = {}) {
  const lex = normalizeLexeme(rawItem, course || rawItem?.course || 'zh');
  const adapter = getLanguageAdapter(lex.course);
  const script = getScript(lex);
  const reading = getReading(lex);
  const fontCls = adapter.scriptFontClass || '';
  const sizeCls = `ui-ruby-${size}`;

  // 1) Explicit `ruby` array or inline bracket notation (`食[た]べます`)
  const rubySegments = Array.isArray(lex.ruby) && lex.ruby.length > 0
    ? lex.ruby
    : (inlineRuby && /\[[^\]]+\]/.test(lex.rubyText || ''))
      ? parseInlineRuby(lex.rubyText)
      : [];

  if (rubySegments.length > 0) {
    const inner = rubySegments
      .map((seg) => {
        const b = escapeHtmlSafe(seg.base || '');
        const r = escapeHtmlSafe(seg.rt || '');
        if (!r) return `<span data-pf-role="hanzi">${b}</span>`;
        return `<ruby class="ui-ruby-pair"><span data-pf-role="hanzi">${b}</span><rp>(</rp><rt data-pf-role="pinyin">${r}</rt><rp>)</rp></ruby>`;
      })
      .join('');
    return `<span class="ui-ruby-wrap ${fontCls} ${sizeCls} ${escapeHtmlSafe(extraClass)}" data-course="${adapter.id}">${inner}</span>`;
  }

  // 2) Stacked layout (universal across Hanzi+Pinyin, English+IPA, Kana/Kanji+Romaji)
  return `<span class="ui-ruby-stack ${sizeCls} ${escapeHtmlSafe(extraClass)}" data-course="${adapter.id}">` +
    (reading ? `<span class="ui-ruby-reading" data-pf-role="pinyin">${escapeHtmlSafe(reading)}</span>` : '') +
    `<span class="ui-ruby-script ${fontCls}" data-pf-role="hanzi">${escapeHtmlSafe(script)}</span>` +
  `</span>`;
}

/**
 * Mounts interactive tap-to-reveal behavior on Character Mode (`pf-char-mode`) inside a host element.
 */
export function bindRubyReveal(host) {
  if (!host || typeof host.addEventListener !== 'function') return;
  if (host.__uiRubyBound) return;
  host.__uiRubyBound = true;
  host.addEventListener('click', (e) => {
    if (typeof document === 'undefined' || !document.documentElement.classList.contains('pf-char-mode')) return;
    const rt = e.target?.closest?.('[data-pf-role="pinyin"]');
    if (rt) {
      rt.classList.toggle('pf-revealed');
    }
  });
}
