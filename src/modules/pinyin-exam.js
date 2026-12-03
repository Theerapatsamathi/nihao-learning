// 3-Axis Mandarin Pinyin Pronunciation Grader & Exam Builder for Full Pinyin Chart (405 Syllables)
// Diagnoses Initial (声母), Final (韵母), and Tone (声调) independently with Thai-specific mouth/tongue tips.

import { stripToneAndNumber, normalizeChinese } from '../features/speak-studio/scoring.js';

export const PINYIN_EXAM_MODES = [
  { id: 'traps', label: '🇹🇭 กับดักคนไทย (zh/ch/sh vs z/c/s · j/q/x · ü)', desc: 'คัดเฉพาะพยางค์ปราบเซียนที่คนไทยมักออกเสียงเพี้ยน' },
  { id: 'initials', label: '👄 เน้นพยัญชนะต้น (พ่นลม / ม้วนลิ้น / ยิ้ม)', desc: 'ซ้อมแยก b/p, d/t, g/k, zh/z, ch/c, sh/s, j/q/x' },
  { id: 'finals', label: '🔤 เน้นสระชวนสับสน (ü / -n vs -ng / i อือ)', desc: 'ซ้อมแยก -n แม่กน vs -ng แม่กง, ห่อปาก ü และสระประสม' },
  { id: 'tones4', label: '🎵 ไล่ครบ 4 วรรณยุกต์ (1 → 2 → 3 → 4)', desc: 'บังคับคุมเส้นเสียง สูงเรียบ · ไต่ขึ้น · กดลึก · สับลง' },
  { id: 'all', label: '🎲 สุ่มทั่วตาราง 405 พยางค์', desc: 'สุ่มทดสอบความแม่นยำรอบด้านจากทุกแถวในตาราง' }
];

const INITIAL_MOUTH_COACH = {
  b: 'เม้มริมฝีปากแล้วปล่อยเสียง "ป" แบบไม่พ่นลม',
  p: 'เม้มริมฝีปากแล้วระเบิดลมออกแรงๆ ("พ" พ่นลม — เอามืออังปากต้องมีลมปะทะ)',
  m: 'เม้มริมฝีปาก เสียงขึ้นจมูก "ม"',
  f: 'ฟันบนแตะริมฝีปากล่างเบาๆ ปล่อยลม "ฟ"',
  d: 'ปลายลิ้นแตะปุ่มเหงือกบน ออกเสียง "ต" ไม่พ่นลม',
  t: 'ปลายลิ้นแตะปุ่มเหงือกบนแล้วพ่นลมแรง ("ท")',
  n: 'ปลายลิ้นแตะปุ่มเหงือก เสียงขึ้นจมูก "น"',
  l: 'ปลายลิ้นแตะปุ่มเหงือกแล้วดีดลง "ล" ชัดๆ',
  g: 'ยกโคนลิ้นแตะเพดานอ่อน ออกเสียง "ก" ไม่พ่นลม',
  k: 'ยกโคนลิ้นแล้วพ่นลมแรงจากลำคอ ("ค")',
  h: 'เปิดลำคอปล่อยลมเสียดแทรกลึกกว่า "ฮ" ไทยเล็กน้อย',
  j: 'ฉีกยิ้มมุมปาก กดปลายลิ้นไว้หลังฟันล่าง ออกเสียง "จ" ใสๆ ไม่พ่นลม',
  q: 'ฉีกยิ้มเหมือน j แล้วพ่นลมแรงๆ ออกเสียง "ช" แบบหน้าลิ้น (ห้ามห่อปาก)',
  x: 'ฉีกยิ้มมุมปาก ปล่อยลมลอดหน้าลิ้นเป็นเสียง "ซ" ใสๆ',
  zh: 'ม้วนกระดกปลายลิ้นขึ้นแตะเพดานแข็ง ออกเสียง "จร/จ" ทุ้มหนา ไม่พ่นลม',
  ch: 'ม้วนกระดกปลายลิ้นขึ้นเหมือน zh แล้วพ่นลมออกมาแรงๆ ("ชร/ช" หนา)',
  sh: 'ม้วนปลายลิ้นขึ้นใกล้เพดานแข็ง ให้ลมลอดผ่านเป็นเสียง "ซร/ช" ทุ้มหนา',
  r: 'ม้วนปลายลิ้นค้างไว้แล้วสั่นเส้นเสียงในคอ (ห้ามรัวลิ้นเหมือน ร เรือไทย)',
  z: 'เหยียดลิ้นแบนแตะหลังฟันบน ห้ามม้วนลิ้น ออกเสียง "จซ" สั้นๆ ไม่พ่นลม',
  c: 'เหยียดลิ้นแบนแตะหลังฟันบน แล้วพ่นลมแรง ("ซ/ช" ลิ้นแบนพ่นลม)',
  s: 'เหยียดลิ้นแบนใกล้หลังฟันบน ปล่อยลมเสียง "ซ" คมชัด',
  y: 'เริ่มเสียงเหมือน "ย/อี" ลื่นเข้าสู่สระ',
  w: 'ห่อริมฝีปากกลมเหมือน "ว/อู" ลื่นเข้าสู่สระ',
  '': 'พยางค์ไม่มีพยัญชนะต้น — เปิดลำคอออกเสียงสระโดยตรงให้เต็มเสียง'
};

const FINAL_MOUTH_COACH = {
  ü: 'ห่อปากกลมจู๋ค้างไว้เหมือนพูด "อู" แต่ข้างในลิ้นยกพูดเสียง "อี" ตลอดพยางค์',
  üe: 'เริ่มจากปากจู๋ ü แล้วคลายลงเป็นเสียง เอะ สั้นๆ (เยวีย)',
  üan: 'ห่อปาก ü + เอียน จบด้วยลิ้นแตะเพดานแม่กน (-n)',
  ün: 'ห่อปาก ü ค้างไว้แล้วจบด้วยเสียงแม่กน (-n)',
  i_apical: 'สระ i หลัง zh/ch/sh/r และ z/c/s ห้ามอ่าน "อี"! ให้ค้างตำแหน่งลิ้นเดิมแล้วออกเสียงคล้าย "อือ"',
  n_ending: 'ตัวสะกด -n (แม่กน): ตอนจบต้องเอาปลายลิ้นแตะปุ่มเหงือกบนปิดเสียงชัดเจน',
  ng_ending: 'ตัวสะกด -ng (แม่กง): ตอนจบอ้าปากเล็กน้อย ดึงโคนลิ้นลงให้เสียงก้องขึ้นโพรงจมูก ("ง")',
  er: 'ออกเสียง "เออ" พร้อมม้วนปลายลิ้นขึ้นกลางช่องปากโดยไม่แตะเพดาน'
};

export const TONE_MOUTH_COACH = {
  1: 'เสียง 1 (55 สูงเรียบ): ลากเสียงสูงคงที่เหมือนตัวโน้ตลอยนิ่ง ห้ามตกท้าย',
  2: 'เสียง 2 (35 ไต่ขึ้น): ดึงเสียงจากกลางพุ่งขึ้นสูงเหมือนถาม "หา?!"',
  3: 'เสียง 3 (214 กดต่ำลึก): กดเสียงลงต่ำติดลำคอก่อน แล้วค่อยช้อนขึ้นเบาๆ',
  4: 'เสียง 4 (51 สับลงแรง): พุ่งจากเสียงสูงสุดสับลงต่ำอย่างสั้นและเด็ดขาด!'
};

const TONE_VOWELS = {
  a: ['ā', 'á', 'ǎ', 'à'],
  o: ['ō', 'ó', 'ǒ', 'ò'],
  e: ['ē', 'é', 'ě', 'è'],
  i: ['ī', 'í', 'ǐ', 'ì'],
  u: ['ū', 'ú', 'ǔ', 'ù'],
  ü: ['ǖ', 'ǘ', 'ǚ', 'ǜ']
};

export function formatMarkedPinyin(pyBase = '', tone = 1) {
  const s = String(pyBase || '').trim();
  if (!s || tone < 1 || tone > 4) return s;
  const idx = tone - 1;
  if (s.includes('iu')) return s.replace('u', TONE_VOWELS.u[idx]);
  if (s.includes('ui')) return s.replace('i', TONE_VOWELS.i[idx]);
  for (const v of ['a', 'o', 'e', 'i', 'u', 'ü']) {
    if (s.includes(v)) return s.replace(v, TONE_VOWELS[v][idx]);
  }
  return s;
}

/**
 * Splits a normalized toneless Pinyin syllable (e.g. "zhuang", "qu", "er", "shi")
 * into canonical `{ initial, final }` so we can grade Initial vs Final separately!
 */
export function decomposePinyinSyllable(basePy = '') {
  const clean = String(basePy || '').toLowerCase().replace(/v/g, 'ü').replace(/[^a-zü]/g, '');
  if (!clean) return { initial: '', final: '' };

  for (const two of ['zh', 'ch', 'sh']) {
    if (clean.startsWith(two)) {
      return { initial: two, final: clean.slice(2) };
    }
  }
  for (const one of ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w']) {
    if (clean.startsWith(one)) {
      let fin = clean.slice(1);
      // Normalize j/q/x/y + u -> underlying ü final for accurate coaching comparison
      if ((one === 'j' || one === 'q' || one === 'x' || one === 'y') && fin.startsWith('u')) {
        fin = 'ü' + fin.slice(1);
      }
      return { initial: one, final: fin };
    }
  }
  return { initial: '', final: clean };
}

export function getArticulationHint({ initial = '', final = '', tone = 1, rule = '' } = {}) {
  const iniCoach = INITIAL_MOUTH_COACH[initial] || INITIAL_MOUTH_COACH[''];
  let finCoach = `อ้าปากและออกเสียงสระ "${final}" ให้เต็มจังหวะ`;
  if (rule === 'apical_i' || (final === 'i' && /^(zh|ch|sh|r|z|c|s)$/.test(initial))) {
    finCoach = FINAL_MOUTH_COACH.i_apical;
  } else if (rule === 'u_dots' || final.startsWith('ü')) {
    finCoach = FINAL_MOUTH_COACH[final] || FINAL_MOUTH_COACH.ü;
  } else if (final === 'er') {
    finCoach = FINAL_MOUTH_COACH.er;
  } else if (final.endsWith('ng')) {
    finCoach = FINAL_MOUTH_COACH.ng_ending;
  } else if (final.endsWith('n')) {
    finCoach = FINAL_MOUTH_COACH.n_ending;
  }
  const toneCoach = TONE_MOUTH_COACH[tone] || TONE_MOUTH_COACH[1];
  return { iniCoach, finCoach, toneCoach };
}

/**
 * Builds lookup map from every single Chinese character in PINYIN_CHART_DATA + lexicon
 * to all valid `{ base, tone }` readings (handling polyphones generously so valid homophones pass!).
 */
export function buildChartReadingsIndex(chartData, lexicon = []) {
  const map = new Map();
  const addReading = (ch, base, tone) => {
    if (!ch || !base || !tone) return;
    const normBase = String(base).toLowerCase().replace(/v/g, 'ü');
    const list = map.get(ch) || [];
    if (!list.some((x) => x.base === normBase && x.tone === tone)) {
      list.push({ base: normBase, tone });
      map.set(ch, list);
    }
  };

  if (chartData && chartData.syllables) {
    for (const entry of Object.values(chartData.syllables)) {
      if (!entry || !Array.isArray(entry.chars)) continue;
      entry.chars.forEach((ch, idx) => {
        if (ch) addReading(ch, entry.py, idx + 1);
      });
    }
  }

  for (const row of (Array.isArray(lexicon) ? lexicon : [])) {
    const hz = Array.isArray(row) ? row[0] : (row?.hanzi || row?.hz || '');
    const py = Array.isArray(row) ? row[1] : (row?.pinyin || row?.py || '');
    const chars = [...normalizeChinese(hz)];
    const syls = String(py || '').trim().split(/\s+/).filter(Boolean);
    if (chars.length === 1 && syls.length === 1) {
      const parsed = stripToneAndNumber(syls[0]);
      if (parsed.base) addReading(chars[0], parsed.base, parsed.tone);
    }
  }
  return map;
}

/**
 * Evaluates a learner's spoken transcript (and alternatives) or typed Pinyin (e.g. `zhī` or `zhi1`)
 * against a target syllable `{ py, initial, final, tone, char, rule }`.
 * Returns granular 3-part breakdown:
 *   - initialOk (boolean)
 *   - finalOk (boolean)
 *   - toneOk (boolean)
 *   - score (0..100)
 *   - passed (boolean, score >= 85)
 *   - heardDisplay, heardPinyin, feedback[]
 */
export function evaluatePinyinSyllableAttempt({
  targetPy,
  targetInitial,
  targetFinal,
  targetTone,
  targetChar = '',
  rule = '',
  transcript = '',
  alternatives = [],
  readingsIndex = null,
  pitchContourScore = null
} = {}) {
  const expBase = String(targetPy || '').toLowerCase().replace(/v/g, 'ü');
  const expDecomp = {
    initial: targetInitial !== undefined ? targetInitial : decomposePinyinSyllable(expBase).initial,
    final: targetFinal !== undefined ? decomposePinyinSyllable(expBase).final || targetFinal : decomposePinyinSyllable(expBase).final
  };
  const expTone = Number(targetTone) || 1;

  const candidates = [transcript, ...(Array.isArray(alternatives) ? alternatives : [])]
    .map((s) => String(s || '').trim())
    .filter(Boolean);

  if (!candidates.length) {
    return {
      passed: false,
      score: 0,
      initialOk: false,
      finalOk: false,
      toneOk: false,
      heardDisplay: '',
      heardPinyin: '',
      diagnosis: 'ไม่ได้ยินเสียงพูด ลองกดอัดใหม่และพูดใกล้ไมโครโฟนให้เต็มเสียงครับ',
      tips: []
    };
  }

  // Extract candidate syllable readings from Chinese characters OR typed Pinyin/Latin fallback
  const extractedReadings = [];
  for (const cand of candidates) {
    // Direct character match in transcript
    if (targetChar && cand.includes(targetChar)) {
      extractedReadings.push({ hz: targetChar, base: expBase, tone: expTone });
      continue;
    }
    const hzChars = [...normalizeChinese(cand)];
    if (hzChars.length > 0 && readingsIndex instanceof Map) {
      for (const ch of hzChars) {
        const rList = readingsIndex.get(ch);
        if (rList && rList.length) {
          for (const r of rList) extractedReadings.push({ hz: ch, base: r.base, tone: r.tone });
        }
      }
    }
    // Also check if speech recognition or fallback input returned Pinyin letters (e.g. "zhi1" or "zhī")
    const latinTokens = cand.split(/\s+/).filter((t) => /[a-zA-Zāáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ]/.test(t));
    for (const tok of latinTokens) {
      const parsed = stripToneAndNumber(tok);
      if (parsed.base) {
        extractedReadings.push({
          hz: tok,
          base: parsed.base.toLowerCase().replace(/v/g, 'ü'),
          tone: parsed.tone === 5 ? 0 : parsed.tone
        });
      }
    }
  }

  const coach = getArticulationHint({
    initial: expDecomp.initial,
    final: expDecomp.final,
    tone: expTone,
    rule
  });

  if (!extractedReadings.length) {
    return {
      passed: false,
      score: 20,
      initialOk: false,
      finalOk: false,
      toneOk: false,
      heardDisplay: candidates[0],
      heardPinyin: '',
      diagnosis: `ระบบได้ยินเป็น "${candidates[0]}" ซึ่งไม่ตรงกับพยางค์ ${formatMarkedPinyin(expBase, expTone)}`,
      tips: [
        `👄 พยัญชนะ (${expDecomp.initial || '∅'}): ${coach.iniCoach}`,
        `🔤 สระ (${expDecomp.final}): ${coach.finCoach}`,
        `🎵 วรรณยุกต์: ${coach.toneCoach}`
      ]
    };
  }

  // Pick the best-scoring interpretation among STT homophones/alternatives
  let best = null;
  for (const r of extractedReadings) {
    const gotDecomp = decomposePinyinSyllable(r.base);
    const initialOk = gotDecomp.initial === expDecomp.initial;
    const finalOk = gotDecomp.final === expDecomp.final;
    let toneOk = r.tone === expTone;

    // If initial+final match exactly and YIN pitch contour strongly confirms the target tone (>=82%), forgive STT homophone tone slip
    if (initialOk && finalOk && !toneOk && Number(pitchContourScore) >= 84) {
      toneOk = true;
    }

    const partScore = (initialOk ? 36 : 0) + (finalOk ? 34 : 0) + (toneOk ? 30 : 0);
    if (!best || partScore > best.score) {
      best = {
        score: partScore,
        initialOk,
        finalOk,
        toneOk,
        gotInitial: gotDecomp.initial,
        gotFinal: gotDecomp.final,
        gotTone: r.tone,
        heardDisplay: r.hz || candidates[0],
        heardPinyin: r.tone >= 1 && r.tone <= 4 ? formatMarkedPinyin(r.base, r.tone) : r.base
      };
    }
  }

  const tips = [];
  if (!best.initialOk) {
    tips.push(`👄 แก้พยัญชนะต้น (ได้ยินเป็น "${best.gotInitial || '∅'}" แทน "${expDecomp.initial || '∅'}"): ${coach.iniCoach}`);
  }
  if (!best.finalOk) {
    tips.push(`🔤 แก้สระ (ได้ยินเป็น "${best.gotFinal}" แทน "${expDecomp.final}"): ${coach.finCoach}`);
  }
  if (!best.toneOk) {
    const heardToneTxt = best.gotTone >= 1 && best.gotTone <= 4 ? `เสียง ${best.gotTone}` : 'ไม่ชัดวรรณยุกต์';
    tips.push(`🎵 แก้วรรณยุกต์ (ได้ยินเป็น ${heardToneTxt} แทน เสียง ${expTone}): ${coach.toneCoach}`);
  }

  const passed = best.initialOk && best.finalOk && best.toneOk;
  const diagnosis = passed
    ? `✓ ออกเสียงเป๊ะครบทั้ง พยัญชนะ · สระ · วรรณยุกต์ (${formatMarkedPinyin(expBase, expTone)})!`
    : `ได้คะแนน ${best.score}% — เสียงที่ได้ยินคือ "${best.heardDisplay}" (${best.heardPinyin || '?'})`;

  return {
    passed,
    score: best.score,
    initialOk: best.initialOk,
    finalOk: best.finalOk,
    toneOk: best.toneOk,
    heardDisplay: best.heardDisplay,
    heardPinyin: best.heardPinyin,
    diagnosis,
    tips
  };
}

function seededRng(seed = 1) {
  let s = (Number(seed) || 1) >>> 0;
  if (s === 0) s = 987654321;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Generates a 10-question Pinyin Pronunciation Exam from PINYIN_CHART_DATA tailored to the chosen focus mode
 * and prioritizing any weak syllables the user previously missed!
 */
export function buildPinyinChartExam(chartData, { mode = 'traps', count = 10, weakKeys = [], seed = Date.now() } = {}) {
  const syllablesMap = chartData?.syllables || {};
  const rng = seededRng(seed);
  const pool = [];

  for (const [key, entry] of Object.entries(syllablesMap)) {
    if (!entry || !Array.isArray(entry.chars)) continue;
    const [ini, fin] = key.split('|');
    const validTones = [];
    entry.chars.forEach((ch, i) => {
      if (ch) validTones.push({ tone: i + 1, char: ch });
    });
    if (!validTones.length) continue;

    const isTrap =
      /^(zh|ch|sh|r|z|c|s|j|q|x)$/.test(ini) ||
      entry.rule === 'u_dots' ||
      entry.rule === 'apical_i' ||
      fin.includes('ü');
    const isInitialFocus = /^(b|p|d|t|g|k|zh|ch|sh|r|z|c|s|j|q|x)$/.test(ini);
    const isFinalFocus =
      fin.includes('ü') ||
      entry.rule === 'u_dots' ||
      entry.rule === 'apical_i' ||
      fin.endsWith('n') ||
      fin.endsWith('ng') ||
      fin === 'er';

    if (mode === 'traps' && !isTrap) continue;
    if (mode === 'initials' && !isInitialFocus) continue;
    if (mode === 'finals' && !isFinalFocus) continue;

    pool.push({
      key,
      py: entry.py,
      initial: ini,
      final: fin,
      rule: entry.rule || '',
      validTones,
      isWeak: weakKeys.includes(key)
    });
  }

  // Shuffle deterministically with weak syllables boosted to front
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  pool.sort((a, b) => Number(b.isWeak) - Number(a.isWeak));

  const picked = pool.slice(0, Math.max(1, count));
  return picked.map((item, idx) => {
    // In 'tones4' mode, cycle strictly through tones 1 -> 2 -> 3 -> 4 when available
    let chosen = null;
    if (mode === 'tones4') {
      const desiredTone = (idx % 4) + 1;
      chosen = item.validTones.find((t) => t.tone === desiredTone) || item.validTones[Math.floor(rng() * item.validTones.length)];
    } else {
      chosen = item.validTones[Math.floor(rng() * item.validTones.length)];
    }
    return {
      idx,
      key: item.key,
      py: item.py,
      markedPy: formatMarkedPinyin(item.py, chosen.tone),
      initial: item.initial,
      final: item.final,
      tone: chosen.tone,
      char: chosen.char,
      rule: item.rule
    };
  });
}

// ============================================================================
// MINIMAL-PAIR EAR TRAINING (ซ้อมหูแยกคู่เสียงปราบเซียน A vs B)
// ============================================================================
export const MINIMAL_PAIR_DECKS = [
  {
    id: 'retro_dental',
    title: '👅 ม้วนลิ้น (zh/ch/sh) vs ลิ้นแบน (z/c/s)',
    pairs: [
      { a: { hz: '知', py: 'zhī', th: 'รู้ (ม้วนลิ้นหนา)' }, b: { hz: '资', py: 'zī', th: 'ทุน (ลิ้นแบนแตะฟัน)' }, cue: 'ฟังความทุ้มหนาของปลายลิ้นที่ม้วนขึ้น (zh) เทียบกับเสียงเสียดแหลมใสที่หลังฟัน (z)' },
      { a: { hz: '吃', py: 'chī', th: 'กิน (ม้วนลิ้น+พ่นลม)' }, b: { hz: '次', py: 'cì', th: 'ครั้ง (ลิ้นแบน+พ่นลม)' }, cue: 'ch เสียงพ่นลมทุ้มกว่า ส่วน c เสียงพ่นลมแหลมคล้าย ซ พ่นลม' },
      { a: { hz: '十', py: 'shí', th: 'สิบ (ม้วนลิ้น)' }, b: { hz: '四', py: 'sì', th: 'สี่ (ลิ้นแบน)' }, cue: 'คู่ปราบเซียนตัวเลขจีน! shí (10) ลิ้นม้วนเสียงไต่ขึ้น vs sì (4) ลิ้นแบนสับเสียงลง' },
      { a: { hz: '山', py: 'shān', th: 'ภูเขา (sh ม้วนลิ้น)' }, b: { hz: '三', py: 'sān', th: 'สาม (s ลิ้นแบน)' }, cue: 'shān ลมก้องหนาในอุ้งปาก vs sān เสียง ซ คมใสหน้าฟัน' },
      { a: { hz: '找', py: 'zhǎo', th: 'หา (zh ม้วนลิ้น)' }, b: { hz: '早', py: 'zǎo', th: 'เช้า (z ลิ้นแบน)' }, cue: 'วรรณยุกต์ 3 เหมือนกัน ต่างกันที่ม้วนลิ้น (zhǎo) กับแตะหลังฟัน (zǎo)' }
    ]
  },
  {
    id: 'palatal_retro',
    title: '😁 ยิ้มหน้าลิ้น (j/q/x) vs ม้วนลิ้น (zh/ch/sh)',
    pairs: [
      { a: { hz: '去', py: 'qù', th: 'ไป (ยิ้ม+ห่อ ü)' }, b: { hz: '处', py: 'chù', th: 'สถานที่ (ม้วนลิ้น+อู)' }, cue: 'qù เป็นหน้าลิ้นควบสระ ü (ปากจู๋ลิ้นอี) ส่วน chù เป็นม้วนลิ้นสระ u แท้' },
      { a: { hz: '鸡', py: 'jī', th: 'ไก่ (ฉีกยิ้ม สระอี)' }, b: { hz: '知', py: 'zhī', th: 'รู้ (ม้วนลิ้น สระอือ)' }, cue: 'jī ยิ้มออกเสียง "จี" ใสๆ ส่วน zhī ม้วนลิ้นออกเสียง "จือ"' },
      { a: { hz: '洗', py: 'xǐ', th: 'ล้าง (ฉีกยิ้ม ซี)' }, b: { hz: '喜', py: 'xǐ', th: 'ดีใจ' }, bOverride: { hz: '史', py: 'shǐ', th: 'ประวัติศาสตร์ (ม้วนลิ้น ซือ)' }, cue: 'xǐ เสียงเสียดหน้าลิ้นสระอี vs shǐ ม้วนลิ้นสระอือ' },
      { a: { hz: '钱', py: 'qián', th: 'เงิน (q หน้าลิ้นพ่นลม)' }, b: { hz: '缠', py: 'chán', th: 'พัน/ติดพัน (ch ม้วนลิ้น)' }, cue: 'qián มีเสียงควบ -i- (เฉียน) ส่วน chán อ้าปากกว้างม้วนลิ้น (ฉาน)' }
    ]
  },
  {
    id: 'nasal_udot',
    title: '🔔 ตัวสะกด -n vs -ng & สระ u vs ü',
    pairs: [
      { a: { hz: '心', py: 'xīn', th: 'หัวใจ (-n แม่กน)' }, b: { hz: '星', py: 'xīng', th: 'ดวงดาว (-ng แม่กง)' }, cue: 'xīn จบด้วยปลายลิ้นแตะเหงือกบนปิดเสียง vs xīng เปิดคอก้องขึ้นจมูก' },
      { a: { hz: '门', py: 'mén', th: 'ประตู (-n แม่กน)' }, b: { hz: '忙', py: 'máng', th: 'ยุ่ง (-ng แม่กง)' }, cue: 'สังเกตหางเสียงกังวานของแม่กง (-ng) ที่กว้างกว่าแม่กน (-n)' },
      { a: { hz: '路', py: 'lù', th: 'ถนน (u อู)' }, b: { hz: '绿', py: 'lǜ', th: 'สีเขียว (ü อวี)' }, cue: 'lù ปากห่อลิ้นถอยหลังเป็น "ลู่" vs lǜ ปากจู๋แต่ลิ้นดันมาข้างหน้าเป็น "ลวี่"' },
      { a: { hz: '努', py: 'nǔ', th: 'พยายาม (u อู)' }, b: { hz: '女', py: 'nǚ', th: 'ผู้หญิง (ü อวี)' }, cue: 'nǔ ออกเสียง "หนู่" ทุ้มลึก vs nǚ ออกเสียง "หนวี่" แหลมด้านหน้า' }
    ]
  },
  {
    id: 'aspiration_tones',
    title: '💨 พ่นลม vs ไม่พ่นลม & คู่วรรณยุกต์เฉือนคม',
    pairs: [
      { a: { hz: '爸', py: 'bà', th: 'พ่อ (b ไม่พ่นลม)' }, b: { hz: '怕', py: 'pà', th: 'กลัว (p พ่นลมแรง)' }, cue: 'ฟังจังหวะระเบิดลมต้นพยางค์ของ pà เทียบกับเสียงปล่อยเรียบของ bà' },
      { a: { hz: '买', py: 'mǎi', th: 'ซื้อ (เสียง 3 กดต่ำ)' }, b: { hz: '卖', py: 'mài', th: 'ขาย (เสียง 4 สับลง)' }, cue: 'mǎi กดต่ำลึกในคอก่อนช้อนขึ้น vs mài พุ่งจากบนสับลงเร็ว!' },
      { a: { hz: '汤', py: 'tāng', th: 'ซุป (เสียง 1 สูงเรียบ)' }, b: { hz: '糖', py: 'táng', th: 'น้ำตาล/ลูกอม (เสียง 2 ไต่ขึ้น)' }, cue: 'tāng ลอยสูงนิ่งตลอดคำ vs táng เริ่มกลางแล้วช้อนเสียงขึ้นเหมือนถาม' },
      { a: { hz: '饱', py: 'bǎo', th: 'อิ่ม (b ไม่พ่นลม)' }, b: { hz: '跑', py: 'pǎo', th: 'วิ่ง (p พ่นลมแรง)' }, cue: 'วรรณยุกต์ 3 คู่กัน ต่างกันตรงลมระเบิดจากริมฝีปาก' }
    ]
  }
];

export function buildMinimalPairQuiz(deckId = 'all', count = 8, seed = Date.now()) {
  const rng = seededRng(seed);
  const decks = deckId === 'all'
    ? MINIMAL_PAIR_DECKS
    : MINIMAL_PAIR_DECKS.filter((d) => d.id === deckId);
  const rawPairs = [];
  for (const d of (decks.length ? decks : MINIMAL_PAIR_DECKS)) {
    for (const p of d.pairs) {
      rawPairs.push({
        deckId: d.id,
        deckTitle: d.title,
        a: p.a,
        b: p.bOverride || p.b,
        cue: p.cue
      });
    }
  }
  const questions = [];
  for (let i = 0; i < count; i++) {
    const base = rawPairs[Math.floor(rng() * rawPairs.length)];
    const pickB = rng() >= 0.5;
    const target = pickB ? base.b : base.a;
    questions.push({
      idx: i,
      deckTitle: base.deckTitle,
      a: base.a,
      b: base.b,
      answerSide: pickB ? 'B' : 'A',
      target,
      cue: base.cue
    });
  }
  return questions;
}

// ============================================================================
// TONE SANDHI & 2-SYLLABLE LINKER (ซ้อมเชื่อมคำคู่ & กฎผันเสียงอัตโนมัติ)
// ============================================================================
export const TONE_SANDHI_DRILLS = [
  {
    id: 's-nihao',
    ruleTag: 'กฎ 3 + 3 → 2 + 3',
    hz: '你好',
    writtenPy: 'nǐ hǎo',
    spokenPy: 'ní hǎo',
    spokenTones: [2, 3],
    th: 'สวัสดี',
    explain: 'เมื่อเสียง 3 เจอเสียง 3 ติดกัน พยางค์แรกต้องผันขึ้นเป็นเสียง 2 อัตโนมัติ (ออกเสียงเหมือน หนี-ห่าว ไม่ใช่ หนี่-ห่าว)'
  },
  {
    id: 's-keyi',
    ruleTag: 'กฎ 3 + 3 → 2 + 3',
    hz: '可以',
    writtenPy: 'kě yǐ',
    spokenPy: 'ké yǐ',
    spokenTones: [2, 3],
    th: 'ได้ / สามารถ',
    explain: 'ช้อนเสียง kě ขึ้นเป็นเสียง 2 (เค๋อ) แล้วค่อยกด yǐ ลงต่ำลึกเป็นเสียง 3 จังหวะจะลื่นไหลไม่ติดคอ'
  },
  {
    id: 's-henleng',
    ruleTag: 'กฎ 3 + 3 → 2 + 3',
    hz: '很冷',
    writtenPy: 'hěn lěng',
    spokenPy: 'hén lěng',
    spokenTones: [2, 3],
    th: 'หนาวมาก',
    explain: 'คำคุณศัพท์ที่ใช้ 很 นำหน้าเสียง 3 ต้องผัน 很 เป็นเสียง 2 (เหิน-เหลิ่ง) เสมอ'
  },
  {
    id: 's-shuiguo',
    ruleTag: 'กฎ 3 + 3 → 2 + 3',
    hz: '水果',
    writtenPy: 'shuǐ guǒ',
    spokenPy: 'shuí guǒ',
    spokenTones: [2, 3],
    th: 'ผลไม้',
    explain: 'ม้วนลิ้น sh ควบ uí ไต่เสียงขึ้น แล้วเชื่อมเข้า guǒ กดต่ำ'
  },
  {
    id: 's-bushi',
    ruleTag: 'กฎผัน 不 หน้าเสียง 4',
    hz: '不是',
    writtenPy: 'bù shì',
    spokenPy: 'bú shì',
    spokenTones: [2, 4],
    th: 'ไม่ใช่',
    explain: 'ปกติ 不 เป็นเสียง 4 (bù) แต่พออยู่หน้าเสียง 4 (shì) จะเด้งขึ้นเป็นเสียง 2 (bú shì) ทันที!'
  },
  {
    id: 's-bukeqi',
    ruleTag: 'กฎผัน 不 หน้าเสียง 4',
    hz: '不客气',
    writtenPy: 'bù kè qi',
    spokenPy: 'bú kè qi',
    spokenTones: [2, 4, 5],
    th: 'ไม่เป็นไร / ด้วยความยินดี',
    explain: 'ไต่เสียง bú ขึ้น → สับ kè ลงแรง → แตะ qi เบาสั้นๆ ตอนท้าย'
  },
  {
    id: 's-yige',
    ruleTag: 'กฎผัน 一 หน้าเสียง 4',
    hz: '一个',
    writtenPy: 'yī gè',
    spokenPy: 'yí gè',
    spokenTones: [2, 4],
    th: 'หนึ่งอัน / หนึ่งคน',
    explain: 'เลขหนึ่ง (yī) เวลาอยู่หน้าคำเสียง 4 จะผันเป็นเสียง 2 (yí gè)'
  },
  {
    id: 's-yiqi',
    ruleTag: 'กฎผัน 一 หน้าเสียง 1/2/3',
    hz: '一起',
    writtenPy: 'yī qǐ',
    spokenPy: 'yì qǐ',
    spokenTones: [4, 3],
    th: 'ด้วยกัน',
    explain: 'เลขหนึ่ง (yī) เวลาอยู่หน้าเสียง 1, 2 หรือ 3 จะสับลงเป็นเสียง 4 (yì qǐ)!'
  },
  {
    id: 's-zhongguo',
    ruleTag: 'เชื่อมคู่เสียง 1 + 2',
    hz: '中国',
    writtenPy: 'Zhōng guó',
    spokenPy: 'Zhōng guó',
    spokenTones: [1, 2],
    th: 'ประเทศจีน',
    explain: 'ลาก Zhōng สูงนิ่ง (ม้วนลิ้น + แม่กง) แล้วตวัด guó ขึ้นสูงต่อทันทีโดยไม่เว้นวรรค'
  },
  {
    id: 's-xihuan',
    ruleTag: 'เชื่อมเสียง 3 + เสียงเบา',
    hz: '喜欢',
    writtenPy: 'xǐ huan',
    spokenPy: 'xǐ huan',
    spokenTones: [3, 5],
    th: 'ชอบ (Half-3rd Tone)',
    explain: 'เสียง 3 เมื่อตามด้วยเสียงอื่น ให้กด xǐ ลงต่ำอย่างเดียวโดยไม่ต้องกระดกขึ้น แล้วแตะ huan เบาๆ'
  }
];

