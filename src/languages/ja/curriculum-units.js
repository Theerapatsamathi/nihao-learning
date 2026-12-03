/**
 * Japanese JLPT N5-N4 Curriculum Units & Vocabulary (`src/languages/ja/curriculum-units.js`)
 */

import { normalizeLexeme } from '../../core/lexeme.js';

const w = (id, script, reading, th, level = 'JLPT N5', extra = {}) =>
  normalizeLexeme(
    {
      id,
      script,
      reading,
      th,
      en: extra.en || th,
      level,
      emoji: extra.emoji || '🗾',
      kind: extra.kind || 'vocab',
      ...extra
    },
    'ja'
  );

const sentence = (hz, py, th, tokens, blankIdx = 1) => ({ hz, py, th, tokens, blankIdx });

export const JAPANESE_UNITS = [
  {
    id: 'ja-n5-greet',
    num: 1,
    level: 'JLPT N5',
    emoji: '🌸',
    color: '#ec4899',
    title: 'ทักทาย & แนะนำตัว (あいさつ)',
    subtitle: 'ประโยคสวัสดี ขอบคุณ ขอโทษ และโครงสร้าง A は B です',
    words: [
      w('ja-konnichiwa', 'こんにちは', 'konnichiwa', 'สวัสดี (ตอนกลางวัน)', 'JLPT N5', { emoji: '👋', en: 'Hello' }),
      w('ja-arigatou', 'ありがとうございます', 'arigatou gozaimasu', 'ขอบคุณมากครับ/ค่ะ', 'JLPT N5', { emoji: '🙏', en: 'Thank you very much' }),
      w('ja-sumimasen', 'すみません', 'sumimasen', 'ขอโทษครับ / ขอรบกวนหน่อย', 'JLPT N5', { emoji: '🙇', en: 'Excuse me / Sorry' }),
      w('ja-watashi', 'わたし', 'watashi', 'ฉัน / ผม', 'JLPT N5', { emoji: '🙋', en: 'I / me' }),
      w('ja-gakusei', 'がくせい', 'gakusei', 'นักเรียน / นักศึกษา', 'JLPT N5', { emoji: '🎓', en: 'student' }),
      w('ja-nihongo', 'にほんご', 'nihongo', 'ภาษาญี่ปุ่น', 'JLPT N5', { emoji: '🇯🇵', en: 'Japanese language' }),
      w('ja-hajimemashite', 'はじめまして', 'hajimemashite', 'ยินดีที่ได้รู้จัก (พบครั้งแรก)', 'JLPT N5', { emoji: '🤝', en: 'Nice to meet you' }),
      w('ja-hai', 'はい', 'hai', 'ใช่ / ครับ / ค่ะ', 'JLPT N5', { emoji: '⭕', en: 'Yes' })
    ],
    sentences: [
      sentence('わたしはがくせいです。', 'Watashi wa gakusei desu.', 'ฉันเป็นนักเรียน', ['わたし', 'は', 'がくせい', 'です'], 1),
      sentence('にほんごがすきです。', 'Nihongo ga suki desu.', 'ชอบภาษาญี่ปุ่น', ['にほんご', 'が', 'すき', 'です'], 1),
      sentence('はじめまして、よろしくおねがいします。', 'Hajimemashite, yoroshiku onegaishimasu.', 'ยินดีที่ได้รู้จัก ขอฝากเนื้อฝากตัวด้วยครับ', ['はじめまして', 'よろしく', 'おねがいします'], 2)
    ],
    lessons: [
      { id: 'ja-u1-l1', emoji: '👋', title: 'สวัสดี & ขอบคุณอย่างสุภาพ', focus: 'speaking' },
      { id: 'ja-u1-l2', emoji: '🪪', title: 'แนะนำตัวด้วย は...です', focus: 'grammar' }
    ]
  },
  {
    id: 'ja-n5-dining',
    num: 2,
    level: 'JLPT N5',
    emoji: '🍜',
    color: '#f97316',
    title: 'ร้านอาหาร & คอนบินิ (たべもの)',
    subtitle: 'สั่งราเม็ง ซูชิ ชานม และใช้คำช่วย を กับ ください',
    words: [
      w('ja-mizu', 'みず', 'mizu', 'น้ำเปล่า', 'JLPT N5', { emoji: '💧', en: 'water' }),
      w('ja-ocha', 'おちゃ', 'ocha', 'ชาเขียวญี่ปุ่น', 'JLPT N5', { emoji: '🍵', en: 'green tea' }),
      w('ja-ramen', 'ラーメン', 'raamen', 'ราเม็ง', 'JLPT N5', { emoji: '🍜', en: 'ramen' }),
      w('ja-sushi', 'すし', 'sushi', 'ซูชิ', 'JLPT N5', { emoji: '🍣', en: 'sushi' }),
      w('ja-tabemasu', 'たべます', 'tabemasu', 'กิน / รับประทาน', 'JLPT N5', { emoji: '🥢', en: 'to eat' }),
      w('ja-nomimasu', 'のみます', 'nomimasu', 'ดื่ม', 'JLPT N5', { emoji: '🥤', en: 'to drink' }),
      w('ja-oishii', 'おいしい', 'oishii', 'อร่อย', 'JLPT N5', { emoji: '😋', en: 'delicious' }),
      w('ja-kudasai', 'ください', 'kudasai', 'กรุณาขอ...', 'JLPT N5', { emoji: '🤲', en: 'please give me' })
    ],
    sentences: [
      sentence('ラーメンをたべます。', 'Raamen o tabemasu.', 'กินราเม็ง', ['ラーメン', 'を', 'たべます'], 1),
      sentence('おちゃをください。', 'Ocha o kudasai.', 'ขอชาเขียวหน่อยครับ/ค่ะ', ['おちゃ', 'を', 'ください'], 2),
      sentence('このすしはとてもおいしいです。', 'Kono sushi wa totemo oishii desu.', 'ซูชิคำนี้อร่อยมาก', ['このすし', 'は', 'とても', 'おいしいです'], 3)
    ],
    lessons: [
      { id: 'ja-u2-l1', emoji: '🍣', title: 'คำศัพท์อาหาร & เครื่องดื่ม', focus: 'vocabulary' },
      { id: 'ja-u2-l2', emoji: '🧾', title: 'สั่งอาหารด้วย を ください', focus: 'phrases' }
    ]
  },
  {
    id: 'ja-n5-travel',
    num: 3,
    level: 'JLPT N5',
    emoji: '🚅',
    color: '#3b82f6',
    title: 'รถไฟ JR & ท่องเที่ยวญี่ปุ่น (りょこう)',
    subtitle: 'ถามทาง สถานีรถไฟ ห้องน้ำ และคำช่วย に / で / へ',
    words: [
      w('ja-eki', 'えき', 'eki', 'สถานีรถไฟ', 'JLPT N5', { emoji: '🚉', en: 'train station' }),
      w('ja-densha', 'でんしゃ', 'densha', 'รถไฟฟ้า', 'JLPT N5', { emoji: '🚃', en: 'train' }),
      w('ja-toire', 'トイレ', 'toire', 'ห้องน้ำ', 'JLPT N5', { emoji: '🚻', en: 'restroom' }),
      w('ja-hoteru', 'ホテル', 'hoteru', 'โรงแรม', 'JLPT N5', { emoji: '🏨', en: 'hotel' }),
      w('ja-doko', 'どこ', 'doko', 'ที่ไหน', 'JLPT N5', { emoji: '📍', en: 'where' }),
      w('ja-ikimasu', 'いきます', 'ikimasu', 'ไป', 'JLPT N5', { emoji: '🚶', en: 'to go' }),
      w('ja-kippu', 'きっぷ', 'kippu', 'ตั๋วรถไฟ', 'JLPT N5', { emoji: '🎫', en: 'ticket' }),
      w('ja-migi', 'みぎ', 'migi', 'ด้านขวา', 'JLPT N5', { emoji: '➡️', en: 'right side' })
    ],
    sentences: [
      sentence('トイレはどこですか。', 'Toire wa doko desu ka.', 'ห้องน้ำอยู่ที่ไหนครับ/คะ?', ['トイレ', 'は', 'どこ', 'ですか'], 2),
      sentence('でんしゃでとうきょうへいきます。', 'Densha de Toukyou e ikimasu.', 'ไปโตเกียวโดยรถไฟฟ้า', ['でんしゃ', 'で', 'とうきょうへ', 'いきます'], 1),
      sentence('えきはみぎです。', 'Eki wa migi desu.', 'สถานีรถไฟอยู่ทางขวา', ['えき', 'は', 'みぎ', 'です'], 2)
    ],
    lessons: [
      { id: 'ja-u3-l1', emoji: '📍', title: 'ถามทาง ...は どこですか', focus: 'speaking' },
      { id: 'ja-u3-l2', emoji: '🚃', title: 'การเดินทางด้วย で และ へ', focus: 'grammar' }
    ]
  },
  {
    id: 'ja-n5-shopping',
    num: 4,
    level: 'JLPT N5',
    emoji: '🛍️',
    color: '#10b981',
    title: 'ช้อปปิ้ง & ราคาเงินเยน (かいもの)',
    subtitle: 'ถามราคา いくら, นี่/นั่น/โน่น (これ/それ/あれ) และจ่ายเงิน',
    words: [
      w('ja-kore', 'これ', 'kore', 'อันนี้ (ใกล้ผู้พูด)', 'JLPT N5', { emoji: '👇', en: 'this one' }),
      w('ja-sore', 'それ', 'sore', 'อันนั้น (ใกล้ผู้ฟัง)', 'JLPT N5', { emoji: '👉', en: 'that one' }),
      w('ja-ikura', 'いくら', 'ikura', 'ราคาเท่าไร', 'JLPT N5', { emoji: '💴', en: 'how much' }),
      w('ja-takai', 'たかい', 'takai', 'แพง / สูง', 'JLPT N5', { emoji: '💸', en: 'expensive / tall' }),
      w('ja-yasui', 'やすい', 'yasui', 'ราคาถูก', 'JLPT N5', { emoji: '🏷️', en: 'cheap' }),
      w('ja-kaimasu', 'かいます', 'kaimasu', 'ซื้อ', 'JLPT N5', { emoji: '🛒', en: 'to buy' }),
      w('ja-kaado', 'カード', 'kaado', 'บัตรเครดิต/IC Card', 'JLPT N5', { emoji: '💳', en: 'card' }),
      w('ja-fukuro', 'ふくろ', 'fukuro', 'ถุงใส่ของ', 'JLPT N5', { emoji: '🛍️', en: 'bag' })
    ],
    sentences: [
      sentence('これはいくらですか。', 'Kore wa ikura desu ka.', 'อันนี้ราคาเท่าไรครับ?', ['これ', 'は', 'いくら', 'ですか'], 2),
      sentence('それはとてもやすいです。', 'Sore wa totemo yasui desu.', 'อันนั้นราคาถูกมาก', ['それ', 'は', 'とても', 'やすいです'], 3),
      sentence('おみやげをかいます。', 'Omiyage o kaimasu.', 'ซื้อของฝาก', ['おみやげ', 'を', 'かいます'], 2)
    ],
    lessons: [
      { id: 'ja-u4-l1', emoji: '💴', title: 'ถามราคาและต่อรองเบื้องต้น', focus: 'listening' },
      { id: 'ja-u4-l2', emoji: '💳', title: 'จ่ายเงินและขอถุงที่ร้านสะดวกซื้อ', focus: 'phrases' }
    ]
  },
  {
    id: 'ja-n4-teform',
    num: 5,
    level: 'JLPT N4',
    emoji: '⚡',
    color: '#8b5cf6',
    title: 'ผันกริยารูป て & ขอร้องสุภาพ (て形)',
    subtitle: 'หัวใจสำคัญของ N4: ～てください, ～ています และ ～てもいいですか',
    words: [
      w('ja-mite', 'みてください', 'mite kudasai', 'กรุณาดู', 'JLPT N4', { emoji: '👀', en: 'please look', kind: 'phrase' }),
      w('ja-matte', 'まってください', 'matte kudasai', 'กรุณารอสักครู่', 'JLPT N4', { emoji: '⏳', en: 'please wait', kind: 'phrase' }),
      w('ja-shashin', 'しゃしん', 'shashin', 'รูปถ่าย', 'JLPT N4', { emoji: '📷', en: 'photo' }),
      w('ja-torimasu', 'とります', 'torimasu', 'ถ่าย (รูป) / หยิบ', 'JLPT N4', { emoji: '📸', en: 'to take (a photo)' }),
      w('ja-oshiete', 'おしえてください', 'oshiete kudasai', 'ช่วยบอก/สอนหน่อยครับ', 'JLPT N4', { emoji: '💡', en: 'please tell/teach me', kind: 'phrase' }),
      w('ja-yukkuri', 'ゆっくり', 'yukkuri', 'ช้าๆ สบายๆ', 'JLPT N4', { emoji: '🐢', en: 'slowly' }),
      w('ja-hanashimasu', 'はなします', 'hanashimasu', 'พูดคุย', 'JLPT N4', { emoji: '🗣️', en: 'to speak' }),
      w('ja-benkyou', 'べんきょうします', 'benkyou shimasu', 'เรียน / ศึกษา', 'JLPT N4', { emoji: '📖', en: 'to study' })
    ],
    sentences: [
      sentence('ちょっとまってください。', 'Chotto matte kudasai.', 'กรุณารอสักครู่นะครับ', ['ちょっと', 'まって', 'ください'], 1),
      sentence('しゃしんをとってもいいですか。', 'Shashin o totte mo ii desu ka.', 'ขออนุญาตถ่ายรูปได้ไหมครับ?', ['しゃしんを', 'とっても', 'いいですか'], 1),
      sentence('ゆっくりはなしてください。', 'Yukkuri hanashite kudasai.', 'กรุณาพูดช้าๆ หน่อยครับ', ['ゆっくり', 'はなして', 'ください'], 1)
    ],
    lessons: [
      { id: 'ja-u5-l1', emoji: '🙏', title: 'ขอร้องสุภาพด้วย ～てください', focus: 'grammar' },
      { id: 'ja-u5-l2', emoji: '📷', title: 'ขออนุญาต ～てもいいですか', focus: 'speaking' }
    ]
  },
  {
    id: 'ja-n4-plans',
    num: 6,
    level: 'JLPT N4',
    emoji: '🗻',
    color: '#0ea5e9',
    title: 'ความต้องการ ประสบการณ์ & เหตุผล',
    subtitle: 'อยากทำ (～たい), เคยทำ (～たことがある) และบอกเหตุผล (から)',
    words: [
      w('ja-ikitai', 'いきたいです', 'ikitai desu', 'อยากไป', 'JLPT N4', { emoji: '✈️', en: 'want to go', kind: 'phrase' }),
      w('ja-tabetai', 'たべたいです', 'tabetai desu', 'อยากกิน', 'JLPT N4', { emoji: '🍱', en: 'want to eat', kind: 'phrase' }),
      w('ja-fujisan', 'ふじさん', 'fujisan', 'ภูเขาไฟฟูจิ', 'JLPT N4', { emoji: '🗻', en: 'Mt. Fuji' }),
      w('ja-onsen', 'おんせん', 'onsen', 'บ่อน้ำพุร้อนออนเซ็น', 'JLPT N4', { emoji: '♨️', en: 'hot spring' }),
      w('ja-tenki', 'てんき', 'tenki', 'สภาพอากาศ', 'JLPT N4', { emoji: '☀️', en: 'weather' }),
      w('ja-isogashii', 'いそがしい', 'isogashii', 'ยุ่ง', 'JLPT N4', { emoji: '🏃', en: 'busy' }),
      w('ja-tanoshii', 'たのしい', 'tanoshii', 'สนุก', 'JLPT N4', { emoji: '🎉', en: 'fun / enjoyable' }),
      w('ja-shuumatsu', 'しゅうまつ', 'shuumatsu', 'สุดสัปดาห์', 'JLPT N4', { emoji: '📅', en: 'weekend' })
    ],
    sentences: [
      sentence('にほんへいきたいです。', 'Nihon e ikitai desu.', 'อยากไปประเทศญี่ปุ่น', ['にほんへ', 'いきたい', 'です'], 1),
      sentence('ふじさんをみたことがあります。', 'Fujisan o mita koto ga arimasu.', 'เคยเห็นภูเขาไฟฟูจิ', ['ふじさんを', 'みたことが', 'あります'], 1),
      sentence('てんきがいいですから、さんぽします。', 'Tenki ga ii desu kara, sanpo shimasu.', 'เพราะอากาศดี เลยออกไปเดินเล่น', ['てんきが', 'いいですから', 'さんぽします'], 1)
    ],
    lessons: [
      { id: 'ja-u6-l1', emoji: '🌟', title: 'บอกสิ่งที่อยากทำ ～たいです', focus: 'speaking' },
      { id: 'ja-u6-l2', emoji: '🗾', title: 'เล่าประสบการณ์ ～たことがある', focus: 'writing' }
    ]
  }
];

const EXTRA_KANJI_VOCAB = [
  ['水', 'みず · mizu', 'น้ำ', 'JLPT N5'],
  ['火', 'ひ · hi', 'ไฟ', 'JLPT N5'],
  ['山', 'やま · yama', 'ภูเขา', 'JLPT N5'],
  ['川', 'かわ · kawa', 'แม่น้ำ', 'JLPT N5'],
  ['日', 'ひ / にち · nichi', 'วัน / พระอาทิตย์', 'JLPT N5'],
  ['月', 'つき / がつ · tsuki', 'พระจันทร์ / เดือน', 'JLPT N5'],
  ['人', 'ひと · hito', 'คน', 'JLPT N5'],
  ['日本', 'にほん · nihon', 'ประเทศญี่ปุ่น', 'JLPT N5'],
  ['東京', 'とうきょう · toukyou', 'กรุงโตเกียว', 'JLPT N5'],
  ['先生', 'せんせい · sensei', 'คุณครู / อาจารย์', 'JLPT N5'],
  ['友達', 'ともだち · tomodachi', 'เพื่อน', 'JLPT N5'],
  ['今日', 'きょう · kyou', 'วันนี้', 'JLPT N5'],
  ['明日', 'あした · ashita', 'พรุ่งนี้', 'JLPT N5'],
  ['時間', 'じかん · jikan', 'เวลา', 'JLPT N5'],
  ['電車', 'でんしゃ · densha', 'รถไฟฟ้า', 'JLPT N5'],
  ['駅', 'えき · eki', 'สถานีรถไฟ', 'JLPT N5'],
  ['空港', 'くうこう · kuukou', 'สนามบิน', 'JLPT N4'],
  ['予約', 'よやく · yoyaku', 'การจอง', 'JLPT N4'],
  ['料理', 'りょうり · ryouri', 'อาหาร / การทำอาหาร', 'JLPT N4'],
  ['家族', 'かぞく · kazoku', 'ครอบครัว', 'JLPT N4']
].map(([script, reading, th, level], idx) =>
  w(`ja-kanji-${idx + 1}`, script, reading, th, level, { tags: ['Kanji', level] })
);

export const JAPANESE_VOCAB = [...JAPANESE_UNITS.flatMap((u) => u.words), ...EXTRA_KANJI_VOCAB];
export const JAPANESE_SENTENCES = JAPANESE_UNITS.flatMap((u) => u.sentences);
export const JAPANESE_GOALS = [
  { id: 'ja-travel', emoji: '🚅', title: 'เที่ยวญี่ปุ่นด้วยตัวเอง', minutes: 15 },
  { id: 'ja-jlpt', emoji: '🎓', title: 'สอบผ่าน JLPT N5–N4', minutes: 20 },
  { id: 'ja-anime', emoji: '🎬', title: 'ดูอนิเมะ & ฟังเพลง J-Pop รู้เรื่อง', minutes: 15 }
];
