/**
 * Universal Lexeme & Sentence Contract (`src/core/lexeme.js`)
 * Bridges legacy Mandarin items (`{ hz, py, th }` or `{ hanzi, pinyin, meaning }`)
 * and multi-language items (`{ script, reading, translations: { th, en } }`)
 * so every UI component, FSRS card, Lesson Engine exercise, and Arena duel
 * works seamlessly across Chinese (`zh`), English (`en`), and Japanese (`ja`).
 */

export const SUPPORTED_COURSES = ['zh', 'en', 'ja'];
export const SUPPORTED_UI_LANGS = ['th', 'en'];

/**
 * Standard 6-pillar skill taxonomy shared across courses (especially central to English Mastery):
 * Vocabulary, Listening, Phrases, Speaking, Grammar, Writing.
 */
export const CORE_SKILL_DOMAINS = [
  'vocabulary',
  'listening',
  'phrases',
  'speaking',
  'grammar',
  'writing'
];

export const LEXEME_KINDS = ['vocab', 'phrase', 'sentence', 'grammar'];

export function normalizeCourseId(courseId) {
  const raw = String(courseId || 'zh').trim().toLowerCase();
  if (raw.startsWith('en')) return 'en';
  if (raw.startsWith('ja') || raw === 'jp') return 'ja';
  return 'zh';
}

export function normalizeUiLang(lang) {
  const raw = String(lang || 'th').trim().toLowerCase();
  return raw.startsWith('en') ? 'en' : 'th';
}

/**
 * Extracts the primary target-language script (Hanzi / English word / Kanji-Kana).
 */
export function getScript(item) {
  if (!item || typeof item !== 'object') return '';
  return String(
    item.script ??
    item.hz ??
    item.hanzi ??
    item.zh ??
    item.word ??
    item.w ??
    item.text ??
    ''
  ).trim();
}

/**
 * Extracts the phonetic/reading guide (Pinyin / IPA / Furigana-Romaji).
 */
export function getReading(item) {
  if (!item || typeof item !== 'object') return '';
  return String(
    item.reading ??
    item.py ??
    item.pinyin ??
    item.ipa ??
    item.kana ??
    item.romaji ??
    ''
  ).trim();
}

/**
 * Extracts the learner-facing meaning in the requested UI language (`th` or `en`),
 * falling back gracefully when only one translation exists.
 */
export function getMeaning(item, uiLang = 'th') {
  if (!item || typeof item !== 'object') return '';
  const lang = normalizeUiLang(uiLang);
  const tr = item.translations && typeof item.translations === 'object' ? item.translations : null;
  if (lang === 'en') {
    const enVal = tr?.en ?? item.en ?? item.meaningEn ?? '';
    if (String(enVal).trim()) return String(enVal).trim();
  }
  const thVal = tr?.th ?? item.th ?? item.meaning ?? tr?.en ?? item.en ?? '';
  return String(thVal).trim();
}

/**
 * Normalizes any raw vocabulary or sentence record into a bidirectional Universal Lexeme.
 * Preserves `.hz`, `.py`, and `.th` aliases so existing Mandarin features continue working 100% untouched.
 */
export function normalizeLexeme(raw, defaultCourse = 'zh') {
  if (!raw || typeof raw !== 'object') {
    return {
      id: `${normalizeCourseId(defaultCourse)}:empty`,
      course: normalizeCourseId(defaultCourse),
      level: '',
      script: '',
      reading: '',
      translations: { th: '', en: '' },
      ruby: [],
      writingChars: [],
      tags: [],
      hz: '',
      py: '',
      th: '',
      en: ''
    };
  }

  const course = normalizeCourseId(raw.course || raw.lang || defaultCourse);
  const script = getScript(raw);
  const reading = getReading(raw);
  const thMeaning = String(raw.translations?.th ?? raw.th ?? raw.meaning ?? '').trim();
  const enMeaning = String(raw.translations?.en ?? raw.en ?? raw.meaningEn ?? '').trim();

  const id = String(
    raw.id ||
    `${course}:${(script || reading || thMeaning || 'item').toLowerCase().replace(/\s+/g, '_')}`
  );

  let writingChars = [];
  if (Array.isArray(raw.writingChars) && raw.writingChars.length > 0) {
    writingChars = raw.writingChars.map((c) => String(c)).filter(Boolean);
  } else if (raw.char) {
    writingChars = [String(raw.char)];
  } else if (course === 'zh') {
    writingChars = [...script].filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  } else if (course === 'ja') {
    writingChars = [...script].filter((ch) => /[\u3040-\u30ff\u4e00-\u9faf]/.test(ch));
  } else if (script) {
    writingChars = [script];
  }

  const ruby = Array.isArray(raw.ruby) ? raw.ruby : [];
  const tags = Array.isArray(raw.tags) ? raw.tags : [];
  const collocations = Array.isArray(raw.collocations) ? raw.collocations : [];
  const grammarPoint = raw.grammarPoint ? String(raw.grammarPoint).trim() : '';

  // Infer item kind (`vocab` vs `phrase` vs `sentence` vs `grammar`) if not explicitly set
  let kind = String(raw.kind || '').trim().toLowerCase();
  if (!LEXEME_KINDS.includes(kind)) {
    if (raw.tokens || /[.!?。！？]$/.test(script)) kind = 'sentence';
    else if (course === 'en' && script.includes(' ')) kind = 'phrase';
    else kind = 'vocab';
  }

  return {
    ...raw,
    id,
    course,
    kind,
    level: String(raw.level || ''),
    script,
    reading,
    translations: {
      th: thMeaning || enMeaning,
      en: enMeaning || thMeaning
    },
    ruby,
    collocations,
    grammarPoint,
    writingChars,
    tags,
    // Backwards-compatible aliases for legacy Mandarin components
    hz: raw.hz ?? script,
    py: raw.py ?? reading,
    th: raw.th ?? (thMeaning || enMeaning),
    en: raw.en ?? (enMeaning || thMeaning)
  };
}

/**
 * Normalizes an array of vocabulary/sentence records into Universal Lexemes.
 */
export function normalizeLexemeList(list, defaultCourse = 'zh') {
  if (!Array.isArray(list)) return [];
  return list.map((item) => normalizeLexeme(item, defaultCourse));
}
