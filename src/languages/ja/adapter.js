/**
 * Japanese (`ja`) Language Adapter (`src/languages/ja/adapter.js`)
 * Encapsulates Katakana->Hiragana normalization, Hepburn Romaji conversion/matching,
 * Japanese morphological segmentation (`Intl.Segmenter('ja-JP')`), Kana/Kanji extraction,
 * TTS/STT voice codes, and Gemini prompt profiles.
 */

/**
 * Converts Katakana characters (ァ..ヶ) to Hiragana (ぁ..ゖ) for unified kana comparison.
 */
export function katakanaToHiragana(str) {
  return String(str || '').replace(/[\u30a1-\u30f6]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0x60)
  );
}

const DIGRAPH_ROMAJI = {
  きゃ: 'kya', きゅ: 'kyu', きょ: 'kyo',
  しゃ: 'sha', しゅ: 'shu', しょ: 'sho',
  ちゃ: 'cha', ちゅ: 'chu', ちょ: 'cho',
  にゃ: 'nya', にゅ: 'nyu', にょ: 'nyo',
  ひゃ: 'hya', ひゅ: 'hyu', ひょ: 'hyo',
  みゃ: 'mya', みゅ: 'myu', みょ: 'myo',
  りゃ: 'rya', りゅ: 'ryu', りょ: 'ryo',
  ぎゃ: 'gya', ぎゅ: 'gyu', ぎょ: 'gyo',
  じゃ: 'ja',  じゅ: 'ju',  じょ: 'jo',
  びゃ: 'bya', びゅ: 'byu', びょ: 'byo',
  ぴゃ: 'pya', ぴゅ: 'pyu', ぴょ: 'pyo'
};

const MONOGRAPH_ROMAJI = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ペ: 'pe', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o'
};

/**
 * Converts Hiragana/Katakana string into clean Hepburn Romaji so learners can type either
 * Kana (`たべます`) or Romaji (`tabemasu`) seamlessly in dictation & drills.
 */
export function kanaToRomaji(input) {
  const hira = katakanaToHiragana(input);
  let out = '';
  for (let i = 0; i < hira.length; i++) {
    const ch = hira[i];
    if (ch === 'っ') {
      const nextTwo = hira.slice(i + 1, i + 3);
      const nextRom = DIGRAPH_ROMAJI[nextTwo] || MONOGRAPH_ROMAJI[hira[i + 1]] || '';
      if (nextRom) out += nextRom[0] === 'c' ? 't' : nextRom[0];
      continue;
    }
    if (ch === 'ー') {
      const lastVowel = out.match(/[aeiou]$/)?.[0] || '';
      out += lastVowel;
      continue;
    }
    const pair = hira.slice(i, i + 2);
    if (DIGRAPH_ROMAJI[pair]) {
      out += DIGRAPH_ROMAJI[pair];
      i++;
      continue;
    }
    if (MONOGRAPH_ROMAJI[ch]) {
      out += MONOGRAPH_ROMAJI[ch];
    } else if (/[a-z0-9]/i.test(ch)) {
      out += ch.toLowerCase();
    }
  }
  return out;
}

export function normalizeRomaji(str) {
  return kanaToRomaji(
    String(str || '')
      .toLowerCase()
      .replace(/ā/g, 'aa')
      .replace(/ī/g, 'ii')
      .replace(/ū/g, 'uu')
      .replace(/ē/g, 'ee')
      .replace(/ō/g, 'ou')
  )
    .replace(/si/g, 'shi')
    .replace(/ti/g, 'chi')
    .replace(/tu/g, 'tsu')
    .replace(/hu/g, 'fu')
    .replace(/zi/g, 'ji')
    .replace(/wo/g, 'o')
    .replace(/[^a-z0-9]/g, '');
}

export const jaAdapter = {
  id: 'ja',
  bcp47: 'ja-JP',
  ttsLang: 'ja-JP',
  gcpTtsCode: 'ja-JP',
  gcpSttCode: 'ja-JP',
  flag: '🇯🇵',
  brandMark: 'あ',
  name: { th: 'ภาษาญี่ปุ่น', en: 'Japanese' },
  shortName: { th: 'ญี่ปุ่น', en: 'Japanese' },
  levelSystem: 'JLPT',
  levels: ['JLPT N5', 'JLPT N4', 'JLPT N3'],
  copybookGrid: 'kana-box', // 原稿用紙 Japanese square grid
  scriptFontClass: 'jp-font',
  readingLabel: { th: 'ฟุริงานะ / โรมันจิ', en: 'Furigana / Romaji' },
  scriptLabel: { th: 'คานะ / คันจิ', en: 'Kana / Kanji' },

  normalizeScript(str) {
    return katakanaToHiragana(String(str || '')).replace(/[^\u3040-\u30ff\u4e00-\u9faf]/g, '');
  },

  normalizeReading(str) {
    // Support combined reading strings like "たべます · tabemasu" by taking the first part if separated
    const primary = String(str || '').split(/[·/|]/)[0].trim();
    return normalizeRomaji(primary || str);
  },

  isReadingMatch(userAnswer, targetReading) {
    const a = this.normalizeReading(userAnswer);
    const parts = String(targetReading || '').split(/[·/|]/).map((p) => normalizeRomaji(p)).filter(Boolean);
    if (!a || parts.length === 0) return false;
    if (parts.includes(a)) return true;
    // Also tolerate ou <-> oo long-vowel spelling in Romaji
    const collapseLongO = (s) => s.replace(/ou|oo/g, 'o');
    return parts.some((p) => collapseLongO(p) === collapseLongO(a));
  },

  extractWritingTargets(str, maxItems = 16) {
    const out = [];
    const seen = new Set();
    for (const ch of String(str || '')) {
      if (/[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9faf]/.test(ch) && ch !== '・' && !seen.has(ch)) {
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
      const seg = new Intl.Segmenter('ja-JP', { granularity: 'word' });
      return Array.from(seg.segment(clean), (s) => ({
        text: s.segment,
        isWord: Boolean(s.isWordLike && /[\u3040-\u30ff\u4e00-\u9faf]/.test(s.segment))
      }));
    }
    return [...clean].map((ch) => ({
      text: ch,
      isWord: /[\u3040-\u30ff\u4e00-\u9faf]/.test(ch)
    }));
  },

  aiProfile: {
    languageName: 'Japanese',
    readingName: 'Hiragana/Furigana + Hepburn Romaji',
    levelRange: 'JLPT N5-N4',
    pronunciationFocus: 'Japanese mora timing, long vowels (長音), double consonants (促音 っ), and Tokyo Pitch Accent (高低アクセント)',
    handwritingTeacherTitle: 'Japanese calligraphy & Kana/Kanji teacher (書道先生)'
  }
};
