/**
 * Japanese Grammar, Phrases, Roleplays, Duel Bank & JLPT Mock Exam (`src/languages/ja/pack.js`)
 */

import { HIRAGANA_46 } from './kana-data.js';
import { JAPANESE_UNITS, JAPANESE_VOCAB, JAPANESE_SENTENCES, JAPANESE_GOALS } from './curriculum-units.js';
import { normalizeLexeme } from '../../core/lexeme.js';

export const JAPANESE_PHRASES = [
  ['おねがいします', 'onegaishimasu', 'ขอรบกวนด้วยครับ/ค่ะ (ใช้ตอนสั่งของ/ขอความช่วยเหลือ)', 'Everyday'],
  ['ありがとうございます', 'arigatou gozaimasu', 'ขอบคุณมากครับ/ค่ะ', 'Everyday'],
  ['すみません、ちゅうもんいいですか', 'sumimasen, chuumon ii desu ka', 'ขอโทษครับ ขอสั่งอาหารหน่อยได้ไหมครับ?', 'Dining'],
  ['おかいけいおねがいします', 'okaikei onegaishimasu', 'ขอเช็กบิลด้วยครับ/ค่ะ', 'Dining'],
  ['おすすめはなんですか', 'osusume wa nan desu ka', 'เมนูแนะนำคืออะไรครับ?', 'Dining'],
  ['ふくろはいりません', 'fukuro wa irimasen', 'ไม่รับถุงพลาสติกครับ/ค่ะ (ใช้ใน Konbini)', 'Shopping'],
  ['あたためますか', 'atatamemasu ka', 'ให้เวฟอุ่นร้อนไหมครับ? (พนักงาน Konbini ถามประจำ!)', 'Shopping'],
  ['クレジットカードでいいですか', 'kurejitto kaado de ii desu ka', 'จ่ายด้วยบัตรเครดิตได้ไหมครับ?', 'Shopping'],
  ['えきはどこですか', 'eki wa doko desu ka', 'สถานีรถไฟอยู่ที่ไหนครับ?', 'Travel'],
  ['このバスはしんじゅくへいきますか', 'kono basu wa Shinjuku e ikimasu ka', 'รถบัสคันนี้ไปชินจูกุไหมครับ?', 'Travel'],
  ['しゃしんをとってもいいですか', 'shashin o totte mo ii desu ka', 'ขอถ่ายรูปได้ไหมครับ?', 'Travel'],
  ['もういちどおねがいします', 'mou ichido onegaishimasu', 'ช่วยพูดอีกครั้งได้ไหมครับ?', 'Emergency']
].map(([script, reading, th, category], i) =>
  normalizeLexeme({ id: `ja-phrase-${i + 1}`, script, reading, th, en: th, kind: 'phrase', category, level: 'JLPT N5' }, 'ja')
);

export const JAPANESE_GRAMMAR = [
  {
    id: 'ja-g-wa-desu',
    level: 'JLPT N5',
    title: 'A は B です (A คือ B)',
    pattern: 'คำนาม 1 + は (wa) + คำนาม 2 + です',
    summary: 'คำช่วย は (เขียน ฮะ แต่อ่านว่า วะ) ใช้ชี้หัวข้อของประโยค ปิดท้ายด้วย です เพื่อความสุภาพ',
    tip: 'เวลาออกเสียงคำช่วย は ห้ามอ่านว่า ha ให้อ่านว่า wa เสมอ!',
    examples: [
      { hz: 'わたしはタイじんです。', py: 'Watashi wa Tai-jin desu.', th: 'ฉันเป็นคนไทย' },
      { hz: 'これはおちゃです。', py: 'Kore wa ocha desu.', th: 'นี่คือชาเขียว' },
      { hz: 'たなかさんはせんせいです。', py: 'Tanaka-san wa sensei desu.', th: 'คุณทานากะเป็นคุณครู' }
    ],
    quiz: [
      { q: 'わたし ___ がくせいです。ควรเติมคำช่วยใด?', choices: ['は (wa)', 'を (o)', 'で (de)'], answer: 0 },
      { q: 'คำช่วย は เวลาอยู่ในประโยคอ่านออกเสียงว่าอย่างไร?', choices: ['wa (วะ)', 'ha (ฮะ)', 'ba (บะ)'], answer: 0 }
    ]
  },
  {
    id: 'ja-g-wo-verb',
    level: 'JLPT N5',
    title: 'คำช่วย を (ชี้กรรมตรงของกริยา)',
    pattern: 'กรรม (สิ่งที่ถูกกระทำ) + を (o) + กริยารูป ます',
    summary: 'ใช้ を วางหลังคำนามที่เป็นกรรมตรง เช่น กินราเม็ง ดื่มน้ำ ซื้อตั๋ว',
    tip: 'ตัว を เขียน wo แต่อ่านออกเสียงเหมือนสระ โอะ (o) สั้นๆ ได้เลย',
    examples: [
      { hz: 'すしをたべます。', py: 'Sushi o tabemasu.', th: 'กินซูชิ' },
      { hz: 'みずをのみます。', py: 'Mizu o nomimasu.', th: 'ดื่มน้ำ' },
      { hz: 'きっぷをかいます。', py: 'Kippu o kaimasu.', th: 'ซื้อตั๋ว' }
    ],
    quiz: [
      { q: 'ラーメン ___ たべます。(กินราเม็ง)', choices: ['を', 'に', 'は'], answer: 0 },
      { q: 'おちゃ ___ ください。(ขอชาเขียวครับ)', choices: ['を', 'へ', 'で'], answer: 0 }
    ]
  },
  {
    id: 'ja-g-ni-de-e',
    level: 'JLPT N5',
    title: 'แยกคำช่วยสถานที่ に · へ · で',
    pattern: 'สถานที่ปลายทาง + へ/に + いきます · ยานพาหนะ/สถานที่ทำกิจกรรม + で',
    summary: 'へ/に ใช้บอกจุดหมายปลายทางที่ไป ส่วน で ใช้บอกยานพาหนะที่ใช้เดินทาง หรือสถานที่ที่เกิดการกระทำ',
    tip: 'จำง่ายๆ: ไปที่ไหนใช้ に/へ · ทำที่ไหนหรือนั่งอะไรไปใช้ で',
    examples: [
      { hz: 'でんしゃでえきへいきます。', py: 'Densha de eki e ikimasu.', th: 'ไปสถานีโดยรถไฟฟ้า' },
      { hz: 'レストランでばんごはんをたべます。', py: 'Resutoran de bangohan o tabemasu.', th: 'กินข้าวเย็นที่ร้านอาหาร' },
      { hz: 'しちじにおきます。', py: 'Shichiji ni okimasu.', th: 'ตื่นนอนตอน 7 โมง' }
    ],
    quiz: [
      { q: 'でんしゃ ___ いきます。(ไปโดยรถไฟฟ้า)', choices: ['で', 'を', 'は'], answer: 0 },
      { q: 'にほん ___ いきます。(ไปประเทศญี่ปุ่น)', choices: ['へ', 'を', 'が'], answer: 0 }
    ]
  },
  {
    id: 'ja-g-ka-question',
    level: 'JLPT N5',
    title: 'ประโยคคำถาม ～ですか',
    pattern: 'ประโยคบอกเล่า + か (ka) ขึ้นเสียงสูงท้ายประโยค',
    summary: 'เติม か ท้ายประโยคสุภาพเพื่อเปลี่ยนเป็นคำถามได้ทันทีโดยไม่ต้องสลับตำแหน่งคำ',
    tip: 'ภาษาญี่ปุ่นทางการมักจบด้วย 。 แม้เป็นคำถาม เพราะตัว か ทำหน้าที่เป็นเครื่องหมาย ? อยู่แล้ว',
    examples: [
      { hz: 'トイレはどこですか。', py: 'Toire wa doko desu ka.', th: 'ห้องน้ำอยู่ที่ไหนครับ?' },
      { hz: 'これはいくらですか。', py: 'Kore wa ikura desu ka.', th: 'อันนี้ราคาเท่าไรครับ?' },
      { hz: 'おいしいですか。', py: 'Oishii desu ka.', th: 'อร่อยไหมครับ?' }
    ],
    quiz: [
      { q: 'ต้องการถามว่า "ราคาเท่าไร" พูดว่าอย่างไร?', choices: ['いくらですか', 'どこですか', 'なんじですか'], answer: 0 },
      { q: 'トイレは ___ ですか。(ห้องน้ำอยู่ที่ไหน)', choices: ['どこ', 'だれ', 'いつ'], answer: 0 }
    ]
  },
  {
    id: 'ja-g-te-kudasai',
    level: 'JLPT N4',
    title: 'การขอร้องสุภาพ ～てください',
    pattern: 'กริยารูป て + ください',
    summary: 'ใช้ขอให้ผู้ฟังทำบางสิ่งอย่างสุภาพ เช่น กรุณารอสักครู่ กรุณาพูดช้าๆ',
    tip: 'เติม ちょっと (สักนิด) ข้างหน้า เช่น ちょっとまってください จะฟังดูนุ่มนวลขึ้นมาก',
    examples: [
      { hz: 'ちょっとまってください。', py: 'Chotto matte kudasai.', th: 'กรุณารอสักครู่ครับ' },
      { hz: 'ゆっくりはなしてください。', py: 'Yukkuri hanashite kudasai.', th: 'กรุณาพูดช้าๆ หน่อยครับ' },
      { hz: 'ここにかいてください。', py: 'Koko ni kaite kudasai.', th: 'กรุณาเขียนตรงนี้ครับ' }
    ],
    quiz: [
      { q: 'อยากให้คนญี่ปุ่นพูดช้าลง ควรพูดว่าอย่างไร?', choices: ['ゆっくりはなしてください', 'はやくたべてください', 'えきへいってください'], answer: 0 },
      { q: 'ちょっと ___ ください。(กรุณารอสักครู่)', choices: ['まって', 'まちます', 'まった'], answer: 0 }
    ]
  },
  {
    id: 'ja-g-tai',
    level: 'JLPT N4',
    title: 'บอกความต้องการ ～たいです (อยาก...)',
    pattern: 'ตัด ます ออก + たいです',
    summary: 'เปลี่ยนกริยารูป ます เช่น いきます → いきたいです (อยากไป), たべます → たべたいです (อยากกิน)',
    tip: 'ปฏิเสธใช้ ～たくないです เช่น たべたくないです (ไม่อยากกิน)',
    examples: [
      { hz: 'ほっかいどうへいきたいです。', py: 'Hokkaidou e ikitai desu.', th: 'อยากไปฮอกไกโด' },
      { hz: 'すしをたべたいです。', py: 'Sushi o tabetai desu.', th: 'อยากกินซูชิ' },
      { hz: 'おみやげをかいたいです。', py: 'Omiyage o kaitai desu.', th: 'อยากซื้อของฝาก' }
    ],
    quiz: [
      { q: 'ผัน たべます (กิน) เป็น "อยากกิน" ได้ข้อใด?', choices: ['たべたいです', 'たべますたい', 'たべてたい'], answer: 0 },
      { q: 'ผัน いきます (ไป) เป็น "อยากไป" ได้ข้อใด?', choices: ['いきたいです', 'いきますたい', 'いってたい'], answer: 0 }
    ]
  }
];

export const JAPANESE_ROLEPLAYS = [
  {
    id: 'ja-rp-ramen',
    title: '🍜 สั่งราเม็งร้านดังในชินจูกุ',
    goals: ['ทักทายและสั่งเมนูราเม็ง', 'ขอชาเขียวหรือน้ำเพิ่ม', 'เรียกเก็บเงิน おかいけい'],
    hints: ['ラーメンをください', 'おちゃをください', 'おかいけいおねがいします']
  },
  {
    id: 'ja-rp-konbini',
    title: '🏪 ซื้อของใน 7-Eleven / Lawson ญี่ปุ่น',
    goals: ['ถามราคาสินค้า', 'ตอบเรื่องอุ่นอาหารหรือถุงใส่ของ', 'ขอจ่ายด้วยบัตร IC / เครดิต'],
    hints: ['これはいくらですか', 'ふくろはいりません', 'カードでいいですか']
  },
  {
    id: 'ja-rp-station',
    title: '🚅 ถามทางนายสถานีรถไฟ JR โตเกียว',
    goals: ['ขอโทษก่อนถาม (すみません)', 'ถามทางไปชานชาลาหรือห้องน้ำ', 'ขอบคุณอย่างสุภาพ'],
    hints: ['すみません、えきはどこですか', 'しんじゅくへいきたいです', 'ありがとうございます']
  },
  {
    id: 'ja-rp-hotel',
    title: '🏨 เช็กอินโรงแรมเรียวกัง & ออนเซ็น',
    goals: ['แจ้งว่าจองห้องพักไว้แล้ว', 'ถามเวลาใช้ออนเซ็น', 'ขอรหัส Wi-Fi หรือฝากกระเป๋า'],
    hints: ['よやくしました', 'おんせんはなんじですか', 'おねがいします']
  }
];

export const JAPANESE_SHADOWING = [
  { id: 'ja-sh-1', script: 'こんにちは。はじめまして！', reading: 'Konnichiwa. Hajimemashite!', th: 'สวัสดีครับ ยินดีที่ได้รู้จัก!' },
  { id: 'ja-sh-2', script: 'すみません、おちゃをください。', reading: 'Sumimasen, ocha o kudasai.', th: 'ขอโทษครับ ขอชาเขียวหน่อยครับ' },
  { id: 'ja-sh-3', script: 'トイレはどこですか。', reading: 'Toire wa doko desu ka?', th: 'ห้องน้ำอยู่ที่ไหนครับ?' },
  { id: 'ja-sh-4', script: 'これはいくらですか。', reading: 'Kore wa ikura desu ka?', th: 'อันนี้ราคาเท่าไรครับ?' },
  { id: 'ja-sh-5', script: 'おかいけいおねがいします。', reading: 'Okaikei onegaishimasu.', th: 'ขอเช็กบิลด้วยครับ' },
  { id: 'ja-sh-6', script: 'ちょっとまってください。', reading: 'Chotto matte kudasai.', th: 'กรุณารอสักครู่ครับ' },
  { id: 'ja-sh-7', script: 'しゃしんをとってもいいですか。', reading: 'Shashin o totte mo ii desu ka?', th: 'ขอถ่ายรูปได้ไหมครับ?' },
  { id: 'ja-sh-8', script: 'ゆっくりはなしてください。', reading: 'Yukkuri hanashite kudasai.', th: 'กรุณาพูดช้าๆ หน่อยครับ' },
  { id: 'ja-sh-9', script: 'にほんへいきたいです。', reading: 'Nihon e ikitai desu.', th: 'อยากไปประเทศญี่ปุ่น' },
  { id: 'ja-sh-10', script: 'このラーメンはとてもおいしいです！', reading: 'Kono raamen wa totemo oishii desu!', th: 'ราเม็งชามนี้อร่อยมาก!' }
];

export const JAPANESE_WRITING_PROMPTS = [
  {
    id: 'ja-wr-1',
    prompt: 'แนะนำตัวและบอกว่าคุณชอบกินอาหารญี่ปุ่นอะไร (ใช้ は และ がすきです)',
    targetPhrases: ['わたしは', 'すきです'],
    modelAnswer: 'わたしはすしがすきです。'
  },
  {
    id: 'ja-wr-2',
    prompt: 'เขียนประโยคสั่งราเม็งและชาเขียวอย่างสุภาพในร้านอาหาร',
    targetPhrases: ['を', 'ください'],
    modelAnswer: 'ラーメンとおちゃをください。'
  },
  {
    id: 'ja-wr-3',
    prompt: 'ถามพนักงานว่าห้องน้ำหรือสถานีรถไฟอยู่ที่ไหน',
    targetPhrases: ['どこ', 'ですか'],
    modelAnswer: 'すみません、えきはどこですか。'
  },
  {
    id: 'ja-wr-4',
    prompt: 'บอกสถานที่ในญี่ปุ่นที่คุณอยากไปเที่ยวในวันหยุด (ใช้ へ และ いきたいです)',
    targetPhrases: ['いきたいです'],
    modelAnswer: 'しゅうまつにとうきょうへいきたいです。'
  }
];

export const JAPANESE_DUEL_BANK = {
  vocab: JAPANESE_VOCAB.slice(0, 16).map((v, i, arr) => {
    const others = arr.filter((x) => x.id !== v.id).slice(0, 8);
    const d1 = others[i % others.length]?.th || 'น้ำเปล่า';
    const d2 = others[(i + 2) % others.length]?.th || 'สถานีรถไฟ';
    const d3 = others[(i + 4) % others.length]?.th || 'อร่อย';
    return { q: `${v.script} (${v.reading})`, a: v.th, opts: [v.th, d1, d2, d3] };
  }),
  kana: HIRAGANA_46.slice(0, 15).map((k, i, arr) => {
    const d1 = arr[(i + 3) % arr.length].romaji;
    const d2 = arr[(i + 6) % arr.length].romaji;
    const d3 = arr[(i + 9) % arr.length].romaji;
    return { q: `ฮิรางานะ "${k.hira}" (คาตาคานะ ${k.kata}) อ่านว่าอะไร?`, a: k.romaji, opts: [k.romaji, d1, d2, d3] };
  }),
  particles: [
    { q: 'わたし ___ がくせいです。', a: 'は (wa)', opts: ['は (wa)', 'を (o)', 'で (de)', 'へ (e)'] },
    { q: 'すし ___ たべます。', a: 'を (o)', opts: ['を (o)', 'は (wa)', 'に (ni)', 'と (to)'] },
    { q: 'でんしゃ ___ いきます。', a: 'で (de)', opts: ['で (de)', 'を (o)', 'が (ga)', 'も (mo)'] },
    { q: 'とうきょう ___ いきます。', a: 'へ (e)', opts: ['へ (e)', 'を (o)', 'で (de)', 'か (ka)'] },
    { q: 'にほんご ___ すきです。', a: 'が (ga)', opts: ['が (ga)', 'を (o)', 'へ (e)', 'で (de)'] }
  ]
};

export const JLPT_MOCK_EXAMS = {
  n5: {
    id: 'n5',
    title: 'JLPT N5 (พื้นฐาน · คานะ คันจิ คำช่วย & การฟัง)',
    durationSec: 15 * 60,
    passScore: 100,
    maxScore: 180,
    questions: [
      { section: 'Listening', audio: 'すみません、おちゃをください。', prompt: 'ผู้พูดต้องการสั่งอะไร?', choices: ['กาแฟร้อน', 'ชาเขียวญี่ปุ่น (おちゃ)', 'น้ำเปล่า', 'ราเม็ง'], answer: 1, explain: 'おちゃをください = ขอชาเขียวหน่อยครับ' },
      { section: 'Listening', audio: 'トイレはみぎです。', prompt: 'ห้องน้ำอยู่ทางฝั่งไหน?', choices: ['ฝั่งซ้าย (ひだり)', 'ฝั่งขวา (みぎ)', 'ชั้นสอง', 'ข้างหน้าสถานี'], answer: 1, explain: 'みぎ (migi) = ด้านขวา' },
      { section: 'Listening', audio: 'でんしゃでとうきょうへいきます。', prompt: 'ผู้พูดเดินทางไปโตเกียวด้วยวิธีใด?', choices: ['รถบัส', 'เดินไป', 'รถไฟฟ้า (でんしゃ)', 'แท็กซี่'], answer: 2, explain: 'でんしゃで = โดยรถไฟฟ้า' },
      { section: 'Vocabulary', prompt: 'คันจิคำว่า "日本" อ่านเป็นฮิรางานะว่าอย่างไร?', choices: ['にほん (nihon)', 'とうきょう (toukyou)', 'せんせい (sensei)', 'がくせい (gakusei)'], answer: 0, explain: '日本 อ่านว่า にほん แปลว่า ประเทศญี่ปุ่น' },
      { section: 'Vocabulary', prompt: 'คำว่า "おいしい" แปลว่าอะไร?', choices: ['แพงมาก', 'อร่อย', 'ยุ่งมาก', 'ราคาถูก'], answer: 1, explain: 'おいしい (oishii) = อร่อย' },
      { section: 'Vocabulary', prompt: 'ข้อใดคือตัวคาตาคานะของเสียง "tsu" (つ)?', choices: ['シ (shi)', 'ツ (tsu)', 'ソ (so)', 'ン (n)'], answer: 1, explain: 'ツ (tsu) ขีดเรียงแนวตั้งชี้ลง ส่วน シ (shi) ขีดเรียงแนวนอนชี้ขึ้น' },
      { section: 'Grammar', prompt: 'เลือกคำช่วยที่ถูกต้อง: ラーメン ___ たべます。(กินราเม็ง)', choices: ['は', 'を', 'で', 'へ'], answer: 1, explain: 'ใช้คำช่วย を ชี้กรรมตรงของกริยา たべます' },
      { section: 'Grammar', prompt: 'เลือกคำถามที่ถูกต้อง: これ ___ いくらですか。(อันนี้ราคาเท่าไร?)', choices: ['は', 'を', 'に', 'で'], answer: 0, explain: 'これはいくらですか ใช้ は ชี้หัวข้อสิ่งที่ถามราคา' },
      { section: 'Grammar', prompt: 'でんしゃ ___ えきへいきます。(ไปสถานีโดยรถไฟฟ้า)', choices: ['を', 'で', 'に', 'が'], answer: 1, explain: 'คำช่วย で ใช้บอกยานพาหนะที่ใช้เดินทาง' },
      { section: 'Reading', prompt: '「わたしはまいにちおちゃをのみます。」ผู้พูดทำอะไรทุกวัน?', choices: ['กินซูชิทุกวัน', 'ดื่มชาเขียวทุกวัน', 'เรียนภาษาญี่ปุ่นทุกวัน', 'นั่งรถไฟทุกวัน'], answer: 1, explain: 'まいにち (ทุกวัน) + おちゃをのみます (ดื่มชา)' }
    ]
  },
  n4: {
    id: 'n4',
    title: 'JLPT N4 (ระดับต้น-กลาง · รูป て, ～たい & ประสบการณ์)',
    durationSec: 15 * 60,
    passScore: 100,
    maxScore: 180,
    questions: [
      { section: 'Listening', audio: 'すみません、もうすこしゆっくりはなしてください。', prompt: 'ผู้พูดขอให้อีกฝ่ายช่วยทำอะไร?', choices: ['ช่วยพูดช้าลงหน่อย', 'ช่วยถ่ายรูปให้หน่อย', 'ช่วยบอกทางไปโรงแรม', 'ช่วยคิดเงินด้วย'], answer: 0, explain: 'ゆっくりはなしてください = กรุณาพูดช้าๆ หน่อยครับ' },
      { section: 'Listening', audio: 'ここでしゃしんをとってもいいですか。', prompt: 'ผู้พูดกำลังขออนุญาตทำอะไร?', choices: ['ขอนั่งตรงนี้', 'ขอถ่ายรูปตรงนี้', 'ขอเปิดหน้าต่าง', 'ขอดูเมนูอาหาร'], answer: 1, explain: 'しゃしんをとってもいいですか = ขอถ่ายรูปได้ไหมครับ?' },
      { section: 'Vocabulary', prompt: 'คันจิคำว่า "予約" (ซึ่งใช้บ่อยเวลาจองโรงแรม/ร้านอาหาร) อ่านว่าอย่างไร?', choices: ['よやく (yoyaku)', 'りょこう (ryokou)', 'かぞく (kazoku)', 'じかん (jikan)'], answer: 0, explain: '予約 (yoyaku) = การจองล่วงหน้า' },
      { section: 'Grammar', prompt: 'เติมคำให้ถูกต้อง: ちょっと ___ ください。(กรุณารอสักครู่)', choices: ['まって', 'まちます', 'まった', 'まとう'], answer: 0, explain: 'まちます ผันเป็นรูป て ได้ まって + ください' },
      { section: 'Grammar', prompt: 'らいねん、にほんへ ___ です。(ปีหน้าอยากไปประเทศญี่ปุ่น)', choices: ['いきたい', 'いきますたい', 'いってたい', 'いくたい'], answer: 0, explain: 'ตัด ます ของ いきます แล้วเติม たいです → いきたいです' },
      { section: 'Grammar', prompt: 'わたしはふじさんを ___ ことがあります。(ฉันเคยเห็นภูเขาไฟฟูจิ)', choices: ['みた', 'みる', 'みて', 'みます'], answer: 0, explain: 'โครงสร้างบอกประสบการณ์ในอดีตใช้ กริยารูป た + ことがある → みたことがあります' },
      { section: 'Grammar', prompt: 'てんきがいいです ___、こうえんへいきます。(เพราะอากาศดี เลยไปสวนสาธารณะ)', choices: ['から', 'けど', 'たり', 'ながら'], answer: 0, explain: 'から ใช้บอกเหตุผล แปลว่า "เพราะว่า..."' },
      { section: 'Reading', prompt: '「しゅうまつはいそがしいですから、どこへもいきません。」สุดสัปดาห์นี้ผู้พูดจะทำอย่างไร?', choices: ['ไปเที่ยวโตเกียวกับเพื่อน', 'ไม่ไปไหนเลยเพราะยุ่ง', 'ไปแช่ออนเซ็น', 'ไปซื้อของที่ห้าง'], answer: 1, explain: 'いそがしいですから (เพราะยุ่ง) + どこへもいきません (ไม่ไปที่ไหนเลย)' }
    ]
  }
};

export const COURSE_PACK = {
  course: 'ja',
  kana: HIRAGANA_46,
  units: JAPANESE_UNITS,
  goals: JAPANESE_GOALS,
  vocab: JAPANESE_VOCAB,
  sentences: JAPANESE_SENTENCES,
  phrases: JAPANESE_PHRASES,
  grammar: JAPANESE_GRAMMAR,
  roleplays: JAPANESE_ROLEPLAYS,
  shadowing: JAPANESE_SHADOWING,
  writingPrompts: JAPANESE_WRITING_PROMPTS,
  writingTargets: JAPANESE_WRITING_PROMPTS,
  duelBank: JAPANESE_DUEL_BANK,
  exams: JLPT_MOCK_EXAMS,
  dayPlan30: JAPANESE_UNITS.flatMap((u) => u.lessons)
};

export default COURSE_PACK;
