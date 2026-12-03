/**
 * Mandarin Chinese (`zh`) Language Adapter (`src/languages/zh/adapter.js`)
 * Encapsulates Pinyin normalization, CJK segmentation, Hanzi copybook extraction,
 * TTS/STT voice codes, and Gemini prompt profiles.
 */

const TONE_VOWELS = {
  ā: ['a', 1], á: ['a', 2], ǎ: ['a', 3], à: ['a', 4],
  ē: ['e', 1], é: ['e', 2], ě: ['e', 3], è: ['e', 4],
  ī: ['i', 1], í: ['i', 2], ǐ: ['i', 3], ì: ['i', 4],
  ō: ['o', 1], ó: ['o', 2], ǒ: ['o', 3], ò: ['o', 4],
  ū: ['u', 1], ú: ['u', 2], ǔ: ['u', 3], ù: ['u', 4],
  ǖ: ['v', 1], ǘ: ['v', 2], ǚ: ['v', 3], ǜ: ['v', 4], ü: ['v', 5]
};

export function normalizePinyin(str, { keepToneNumbers = false } = {}) {
  let out = '';
  let pendingTone = '';
  const raw = String(str || '').toLowerCase().trim();
  for (const ch of raw) {
    if (TONE_VOWELS[ch]) {
      out += TONE_VOWELS[ch][0];
      if (keepToneNumbers && TONE_VOWELS[ch][1] <= 4) pendingTone = String(TONE_VOWELS[ch][1]);
    } else if (/[a-z]/.test(ch)) {
      if (pendingTone && !/[aeiouüv]/.test(ch) && ch !== 'n' && ch !== 'g' && ch !== 'r') {
        out += pendingTone;
        pendingTone = '';
      }
      out += ch;
    } else if (/[1-5]/.test(ch)) {
      if (keepToneNumbers && ch !== '5') out += ch;
      pendingTone = '';
    } else if (/[\s'-]/.test(ch) && pendingTone) {
      out += pendingTone;
      pendingTone = '';
    }
  }
  if (pendingTone) out += pendingTone;
  return out.replace(/u:/g, 'v');
}

export const zhAdapter = {
  id: 'zh',
  bcp47: 'zh-CN',
  ttsLang: 'zh-CN',
  gcpTtsCode: 'cmn-CN',
  gcpSttCode: 'cmn-Hans-CN',
  flag: '🇨🇳',
  brandMark: '拼',
  name: { th: 'ภาษาจีนกลาง', en: 'Mandarin Chinese' },
  shortName: { th: 'จีน', en: 'Chinese' },
  levelSystem: 'HSK',
  levels: ['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4'],
  copybookGrid: 'mi', // 米字格 8-axis calligraphy grid
  scriptFontClass: 'hanzi-font',
  readingLabel: { th: 'พินอิน', en: 'Pinyin' },
  scriptLabel: { th: 'อักษรจีน', en: 'Hanzi' },

  normalizeScript(str) {
    return String(str || '').replace(/[^\u4e00-\u9fff]/g, '');
  },

  normalizeReading(str, opts = {}) {
    return normalizePinyin(str, opts);
  },

  isReadingMatch(userAnswer, targetReading, { strictTones = false } = {}) {
    const a = normalizePinyin(userAnswer, { keepToneNumbers: strictTones });
    const b = normalizePinyin(targetReading, { keepToneNumbers: strictTones });
    return Boolean(a && b && a === b);
  },

  extractWritingTargets(str, maxItems = 16) {
    const out = [];
    const seen = new Set();
    for (const ch of String(str || '')) {
      if (/[\u4e00-\u9fff]/.test(ch) && !seen.has(ch)) {
        seen.add(ch);
        out.push(ch);
        if (out.length >= maxItems) break;
      }
    }
    return out;
  },

  segmentText(text) {
    const clean = String(text || '');
    if (!clean.trim()) return [];
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const seg = new Intl.Segmenter('zh-CN', { granularity: 'word' });
      return Array.from(seg.segment(clean), (s) => ({
        text: s.segment,
        isWord: Boolean(s.isWordLike && /[\u4e00-\u9fff]/.test(s.segment))
      }));
    }
    return [...clean].map((ch) => ({
      text: ch,
      isWord: /[\u4e00-\u9fff]/.test(ch)
    }));
  },

  aiProfile: {
    languageName: 'Mandarin Chinese (Simplified)',
    readingName: 'tone-marked Pinyin',
    levelRange: 'HSK 1-3',
    pronunciationFocus: 'Mandarin 4 tones, tone sandhi (不/一/3+3), and retroflex vs dental initials (zh/ch/sh vs z/c/s)',
    handwritingTeacherTitle: 'Chinese calligraphy & handwriting teacher (硬笔书法老师)'
  }
};
