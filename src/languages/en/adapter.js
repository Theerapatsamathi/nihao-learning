/**
 * English (`en`) Language Adapter (`src/languages/en/adapter.js`)
 * Built around the 6 Core Pillars of English Mastery:
 *   1. Vocabulary — คำศัพท์ (Core CEFR words, collocations, word families)
 *   2. Listening  — การฟัง (Connected speech, weak forms, accents US/UK, dictation)
 *   3. Phrases    — กลุ่มคำและวลี (Phrasal verbs, idioms, natural chunks, survival expressions)
 *   4. Speaking   — การพูด (Word stress, intonation, shadowing, AI roleplay & live voice call)
 *   5. Grammar    — ไวยากรณ์ (Tenses, articles, prepositions, sentence structures in context)
 *   6. Writing    — การเขียน (Sentence building, email/chat composition, AI grammar & style feedback, spelling)
 */

const CONTRACTION_EXPANSIONS = [
  [/\bi'm\b/g, 'i am'],
  [/\byou're\b/g, 'you are'],
  [/\bwe're\b/g, 'we are'],
  [/\bthey're\b/g, 'they are'],
  [/\bhe's\b/g, 'he is'],
  [/\bshe's\b/g, 'she is'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bwhat's\b/g, 'what is'],
  [/\bwho's\b/g, 'who is'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bhaven't\b/g, 'have not'],
  [/\bhasn't\b/g, 'has not'],
  [/\bcan't\b/g, 'cannot'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bwon't\b/g, 'will not'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\bi'd\b/g, 'i would'],
  [/\bi'll\b/g, 'i will'],
  [/\bi've\b/g, 'i have'],
  [/\blet's\b/g, 'let us'],
  [/\bgonna\b/g, 'going to'],
  [/\bwanna\b/g, 'want to']
];

export const ENGLISH_SKILL_PILLARS = [
  {
    id: 'vocabulary',
    emoji: '📘',
    name: { th: 'Vocabulary — คำศัพท์', en: 'Vocabulary' },
    short: { th: 'คำศัพท์', en: 'Vocab' },
    desc: {
      th: 'คลังศัพท์ตามระดับ CEFR A1–B2 พร้อมคำพ้อง หน้าที่ของคำ และระบบทบทวนความจำ FSRS',
      en: 'CEFR A1–B2 core words, word families, synonyms, and FSRS spaced repetition'
    },
    reusedEngines: ['vocab', 'srs-sm2', 'quick-dict', 'arena']
  },
  {
    id: 'listening',
    emoji: '🎧',
    name: { th: 'Listening — การฟัง', en: 'Listening' },
    short: { th: 'การฟัง', en: 'Listening' },
    desc: {
      th: 'ฝึกฟังเสียงเชื่อมคำ (Linking), เสียงลดรูป (Weak Forms), สำเนียง US/UK และฟังพิมพ์ตาม (Dictation)',
      en: 'Connected speech, weak forms, US/UK accents, street audio, and dictation'
    },
    reusedEngines: ['dictation', 'realworld-drills', 'podcast', 'stories']
  },
  {
    id: 'phrases',
    emoji: '💬',
    name: { th: 'Phrases — กลุ่มคำและวลี', en: 'Phrases & Chunks' },
    short: { th: 'กลุ่มคำและวลี', en: 'Phrases' },
    desc: {
      th: 'Phrasal Verbs, Collocations, Idioms และวลีสำเร็จรูปพร้อมหยิบใช้ในชีวิตประจำวันและที่ทำงาน',
      en: 'Phrasal verbs, collocations, idioms, and ready-to-use conversational chunks'
    },
    reusedEngines: ['month1-survival', 'smart-importer', 'word-popover', 'lesson-engine']
  },
  {
    id: 'speaking',
    emoji: '🎙️',
    name: { th: 'Speaking — การพูด', en: 'Speaking' },
    short: { th: 'การพูด', en: 'Speaking' },
    desc: {
      th: 'ฝึกพูดเน้นพยางค์ (Word Stress), จังหวะประโยค (Intonation), Shadowing และโทรคุยสดกับ AI',
      en: 'Word stress, sentence intonation, shadowing, AI roleplay, and live voice calls'
    },
    reusedEngines: ['speak-studio', 'live-voice-call', 'shadowing-tone', 'roleplay']
  },
  {
    id: 'grammar',
    emoji: '🧩',
    name: { th: 'Grammar — ไวยากรณ์', en: 'Grammar' },
    short: { th: 'ไวยากรณ์', en: 'Grammar' },
    desc: {
      th: 'เข้าใจโครงสร้าง Tenses, Articles, Prepositions และเงื่อนไขผ่านการ์ดภาพและแบบฝึกสลับคำ ไม่เน้นท่องสูตร',
      en: 'Intuitive Tenses, Articles, Prepositions, and Clause patterns via interactive drills'
    },
    reusedEngines: ['grammar-view', 'lesson-engine', 'pattern-workshop', 'mistakes-notebook']
  },
  {
    id: 'writing',
    emoji: '✍️',
    name: { th: 'Writing — การเขียน', en: 'Writing' },
    short: { th: 'การเขียน', en: 'Writing' },
    desc: {
      th: 'ฝึกสะกดคำ แต่งประโยค เขียนแชต/อีเมลทำงาน พร้อมให้ AI ตรวจแก้ไวยากรณ์และแนะนำสำนวนที่เป็นธรรมชาติขึ้น',
      en: 'Spelling, sentence building, practical email/chat writing, and AI style & grammar grading'
    },
    reusedEngines: ['lesson-engine', 'copybook', 'hsk-exam-hub', 'ai-writing-grader']
  }
];

export function normalizeEnglishText(str, { expandContractions = true } = {}) {
  let s = String(str || '')
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, ' ');
  if (expandContractions) {
    for (const [re, rep] of CONTRACTION_EXPANSIONS) {
      s = s.replace(re, rep);
    }
  }
  return s.replace(/['-]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Grades a written English sentence/phrase answer with tolerant punctuation/contraction handling
 * and pinpoints word-order or missing-word differences for Writing & Grammar drills.
 */
export function evaluateEnglishWritingAnswer(userText, acceptedAnswers = []) {
  const candidates = (Array.isArray(acceptedAnswers) ? acceptedAnswers : [acceptedAnswers]).filter(Boolean);
  const normUser = normalizeEnglishText(userText, { expandContractions: true });
  const rawCompactUser = normalizeEnglishText(userText, { expandContractions: false });
  if (!normUser || candidates.length === 0) {
    return { exact: false, score: 0, matchedTarget: candidates[0] || '' };
  }

  for (const cand of candidates) {
    if (
      normUser === normalizeEnglishText(cand, { expandContractions: true }) ||
      rawCompactUser === normalizeEnglishText(cand, { expandContractions: false })
    ) {
      return { exact: true, score: 100, matchedTarget: cand };
    }
  }

  // Token overlap / order similarity score for partial credit in Writing drills
  const uTokens = normUser.split(' ');
  let bestScore = 0;
  let bestCand = candidates[0];
  for (const cand of candidates) {
    const tTokens = normalizeEnglishText(cand, { expandContractions: true }).split(' ');
    const tSet = new Set(tTokens);
    const hits = uTokens.filter((w) => tSet.has(w)).length;
    const recall = hits / Math.max(1, tTokens.length);
    const lenPenalty = Math.min(1, tTokens.length / Math.max(tTokens.length, uTokens.length));
    const pct = Math.round(recall * lenPenalty * 90);
    if (pct > bestScore) {
      bestScore = pct;
      bestCand = cand;
    }
  }
  return { exact: false, score: bestScore, matchedTarget: bestCand };
}

export const enAdapter = {
  id: 'en',
  bcp47: 'en-US',
  accents: ['en-US', 'en-GB'],
  ttsLang: 'en-US',
  gcpTtsCode: 'en-US',
  gcpSttCode: 'en-US',
  flag: '🇬🇧',
  brandMark: 'Aa',
  name: { th: 'ภาษาอังกฤษ', en: 'English' },
  shortName: { th: 'อังกฤษ', en: 'English' },
  levelSystem: 'CEFR',
  levels: ['CEFR A1', 'CEFR A2', 'CEFR B1', 'CEFR B2'],
  skillPillars: ENGLISH_SKILL_PILLARS,
  copybookGrid: 'four-line',
  scriptFontClass: 'latin-font',
  readingLabel: { th: 'คำอ่าน / IPA', en: 'IPA / Stress' },
  scriptLabel: { th: 'คำศัพท์ / วลีอังกฤษ', en: 'Word / Phrase' },

  normalizeScript(str) {
    return normalizeEnglishText(str, { expandContractions: true });
  },

  normalizeReading(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[\/\[\]ˈˌ.·]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  },

  isReadingMatch(userAnswer, targetScriptOrReading) {
    const a = normalizeEnglishText(userAnswer, { expandContractions: true });
    const b = normalizeEnglishText(targetScriptOrReading, { expandContractions: true });
    if (a && b && a === b) return true;
    const ra = this.normalizeReading(userAnswer);
    const rb = this.normalizeReading(targetScriptOrReading);
    return Boolean(ra && rb && ra === rb);
  },

  evaluateWriting: evaluateEnglishWritingAnswer,

  extractWritingTargets(str, maxItems = 12) {
    const words = String(str || '')
      .split(/\s+/)
      .map((w) => w.replace(/[^a-zA-Z'-]/g, ''))
      .filter(Boolean);
    const uniq = [];
    const seen = new Set();
    for (const w of words) {
      const key = w.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        uniq.push(w);
        if (uniq.length >= maxItems) break;
      }
    }
    return uniq;
  },

  /**
   * Segments English text while optionally keeping known multi-word Phrases / Phrasal Verbs
   * (e.g. "look forward to", "figure out", "as soon as possible") together as clickable chunks!
   */
  segmentText(text, phraseSet = null) {
    const clean = String(text || '');
    if (!clean.trim()) return [];

    let rawTokens = [];
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
      const seg = new Intl.Segmenter('en', { granularity: 'word' });
      rawTokens = Array.from(seg.segment(clean), (s) => ({
        text: s.segment,
        isWord: Boolean(s.isWordLike && /[a-zA-Z]/.test(s.segment))
      }));
    } else {
      rawTokens = clean.split(/(\s+|[^a-zA-Z0-9']+)/).filter(Boolean).map((tok) => ({
        text: tok,
        isWord: /[a-zA-Z]/.test(tok)
      }));
    }

    if (!phraseSet || !(phraseSet instanceof Set) || phraseSet.size === 0) {
      return rawTokens;
    }

    // Greedy multi-word phrase & phrasal-verb bundler (matches 4 -> 3 -> 2 word chunks)
    const merged = [];
    let i = 0;
    while (i < rawTokens.length) {
      if (!rawTokens[i].isWord) {
        merged.push(rawTokens[i]);
        i++;
        continue;
      }
      let matchedSpan = 0;
      let matchedText = '';
      for (const wordCount of [4, 3, 2]) {
        let endIdx = i;
        let wordsSeen = 0;
        let combined = '';
        while (endIdx < rawTokens.length && wordsSeen < wordCount) {
          const cur = rawTokens[endIdx];
          if (cur.isWord) {
            wordsSeen++;
            combined += cur.text;
          } else if (/^\s+$/.test(cur.text)) {
            combined += cur.text;
          } else {
            break;
          }
          endIdx++;
        }
        if (wordsSeen === wordCount) {
          const normCandidate = combined.trim().toLowerCase().replace(/\s+/g, ' ');
          if (phraseSet.has(normCandidate)) {
            matchedSpan = endIdx - i;
            matchedText = combined;
            break;
          }
        }
      }
      if (matchedSpan > 0) {
        merged.push({ text: matchedText, isWord: true, isPhrase: true });
        i += matchedSpan;
      } else {
        merged.push(rawTokens[i]);
        i++;
      }
    }
    return merged;
  },

  aiProfile: {
    languageName: 'English',
    readingName: 'IPA phonetics & primary syllable stress (e.g. /ɪmˈpɔːr.tənt/)',
    levelRange: 'CEFR A1-B2',
    coreSkills: ['Vocabulary', 'Listening', 'Phrases', 'Speaking', 'Grammar', 'Writing'],
    pronunciationFocus: 'primary word stress, sentence intonation, connected speech/linking, final consonant clusters (-ed/-s), and Thai-speaker traps (th /θ, ð/, r/l, v/w)',
    writingFocus: 'grammar accuracy (tenses, articles, prepositions), natural collocations/phrases, clarity, and polite vs casual tone',
    handwritingTeacherTitle: 'English writing, grammar & spelling coach'
  }
};
