// Children's Picture-Book SVG Illustrations & Visual Scene Metadata for Hanzi Mastery
// Provides warm, charming, storybook-style vector illustrations for core pictographs
// plus rich themed storybook scene cards for all 80 starter Hanzi characters.

const DECK_THEMES = {
  'numbers-core': { bg: '#eff6ff', accent: '#3b82f6', hill: '#bfdbfe', sky: '#dbeafe', label: 'นิทานตัวเลข' },
  'nature-picto': { bg: '#ecfdf5', accent: '#10b981', hill: '#a7f3d0', sky: '#d1fae5', label: 'นิทานธรรมชาติ' },
  'people-family': { bg: '#fff1f2', accent: '#f43f5e', hill: '#fecdd3', sky: '#ffe4e6', label: 'นิทานครอบครัว' },
  'body-sense': { bg: '#f5f3ff', accent: '#8b5cf6', hill: '#ddd6fe', sky: '#ede9fe', label: 'นิทานร่างกาย' },
  'food-shop': { bg: '#fffbeb', accent: '#f59e0b', hill: '#fde68a', sky: '#fef3c7', label: 'นิทานของอร่อย' },
  'action-travel': { bg: '#ecfeff', accent: '#06b6d4', hill: '#a5f3fc', sky: '#cffafe', label: 'นิทานเดินทาง' },
  'speech-study': { bg: '#eef2ff', accent: '#6366f1', hill: '#c7d2fe', sky: '#e0e7ff', label: 'นิทานห้องเรียน' },
  'size-dir': { bg: '#f0fdfa', accent: '#14b8a6', hill: '#99f6e4', sky: '#ccfbf1', label: 'นิทานคู่ตรงข้าม' }
};

// Emoji & visual cue mapping for all 80 characters so every single card feels like an illustrated picture book
export const PICTURE_BOOK_SCENES = {
  // Deck 1: Numbers
  '一': { icon: '🍎', visualCue: 'แอปเปิล 1 ลูก = 1 ขีดตรง', badge: '1' },
  '二': { icon: '🍒', visualCue: 'เชอร์รี 2 ลูก = 2 ขีดเรียงกัน', badge: '2' },
  '三': { icon: '🍡', visualCue: 'ดังโงะ 3 ชั้น = 3 ขีดบน-กลาง-ล่าง', badge: '3' },
  '四': { icon: '🪟', visualCue: 'หน้าต่าง 4 มุมมีม่านเปิด 2 ข้าง', badge: '4' },
  '五': { icon: '🖐️', visualCue: 'ชูมือ 5 นิ้วครบพอดี', badge: '5' },
  '六': { icon: '🎩', visualCue: 'คนใส่หมวกยืนกางขา = เลข 6', badge: '6' },
  '七': { icon: '🌈', visualCue: 'สายรุ้ง 7 สีโค้งตวัดขึ้น', badge: '7' },
  '八': { icon: '🦋', visualCue: 'ปีกผีเสื้อแยกออก 2 ข้าง = 8', badge: '8' },
  '九': { icon: '🎈', visualCue: 'ลูกโป่ง 9 ใบลอยโค้งขึ้นฟ้า', badge: '9' },
  '十': { icon: '➕', visualCue: 'เครื่องหมายบวก (+) = ครบ 10!', badge: '10' },
  // Deck 2: Nature
  '日': { icon: '☀️', visualCue: 'ดวงอาทิตย์ยิ้มแฉ่งกลางท้องฟ้า', badge: 'ภาพวาด' },
  '月': { icon: '🌙', visualCue: 'พระจันทร์เสี้ยวสีทองตอนกลางคืน', badge: 'ภาพวาด' },
  '明': { icon: '✨', visualCue: 'อาทิตย์ ☀️ + จันทร์ 🌙 = สว่างไสว!', badge: 'ผสมภาพ' },
  '木': { icon: '🌳', visualCue: 'ต้นไม้ 1 ต้น มีลำต้น กิ่ง และราก', badge: 'ภาพวาด' },
  '林': { icon: '🌲🌳', visualCue: 'ต้นไม้ 2 ต้นอยู่คู่กัน = ป่าโปร่ง', badge: 'ผสมภาพ' },
  '森': { icon: '🌲🌳🌲', visualCue: 'ต้นไม้ 3 ต้นแน่นๆ = ป่าทึบ!', badge: 'ผสมภาพ' },
  '水': { icon: '💧', visualCue: 'สายน้ำไหลเย็น + หยดน้ำกระเซ็น', badge: 'ภาพวาด' },
  '火': { icon: '🔥', visualCue: 'กองไฟอุ่นๆ มีสะเก็ดไฟลอย 2 ข้าง', badge: 'ภาพวาด' },
  '山': { icon: '🏔️', visualCue: 'ยอดเขา 3 ลูกเรียงกันเห็นชัดเป๊ะ', badge: 'ภาพวาด' },
  '雨': { icon: '🌧️', visualCue: 'เมฆก้อนโตโปรยหยดฝน 4 หยด', badge: 'ภาพวาด' },
  // Deck 3: People & Family
  '人': { icon: '🚶', visualCue: 'สองขากำลังก้าวเดินไปข้างหน้า', badge: 'ภาพวาด' },
  '我': { icon: '🙋', visualCue: 'ชี้มาที่ตัวฉันเอง = ฉัน!', badge: 'คำฮิต' },
  '你': { icon: '👉😊', visualCue: 'รากคน 亻 ชี้ไปหาเพื่อนตรงหน้า = คุณ', badge: 'คำฮิต' },
  '他': { icon: '🧑', visualCue: 'รากคน 亻 + 也 = เขาคนนั้น', badge: 'คำฮิต' },
  '女': { icon: '👧', visualCue: 'เด็กหญิงนั่งพับเพียบเรียบร้อย', badge: 'ภาพวาด' },
  '子': { icon: '👶', visualCue: 'เบบี๋ห่อผ้ากางแขนอ้อน', badge: 'ภาพวาด' },
  '好': { icon: '👩‍👧', visualCue: 'แม่ (女) อุ้มลูก (子) = ดีจังเลย!', badge: 'ผสมภาพ' },
  '妈': { icon: '👩', visualCue: 'ผู้หญิง (女) + เสียงม้า (马 mā) = แม่', badge: 'ใบ้เสียง' },
  '爸': { icon: '👨', visualCue: 'คุณพ่อใจดี (父) + เสียง 巴 = พ่อ', badge: 'ใบ้เสียง' },
  '家': { icon: '🏠🐷', visualCue: 'หลังคาบ้าน (宀) + ลูกหมู (豕) = บ้านอบอุ่น', badge: 'ผสมภาพ' },
  // Deck 4: Body & Senses
  '口': { icon: '👄', visualCue: 'ปากสี่เหลี่ยมกำลังอ้าพูดกว้างๆ', badge: 'ภาพวาด' },
  '目': { icon: '👁️', visualCue: 'ดวงตามีตาดำ 2 ขีดอยู่ตรงกลาง', badge: 'ภาพวาด' },
  '手': { icon: '✋', visualCue: 'ฝ่ามือกางนิ้วโบกทักทาย', badge: 'ภาพวาด' },
  '心': { icon: '❤️', visualCue: 'หัวใจดวงน้อยเต้นตุ้บตั้บ', badge: 'ภาพวาด' },
  '看': { icon: '🫡', visualCue: 'เอามือ (手) ป้องเหนือตา (目) มองไกลๆ', badge: 'ผสมภาพ' },
  '听': { icon: '👂🎵', visualCue: 'ตั้งใจฟังเสียงเพลงจากปาก (口)', badge: 'กริยา' },
  '想': { icon: '💭❤️', visualCue: 'เก็บภาพเธอไว้ในใจ (心) = คิดถึง', badge: 'ผสมภาพ' },
  '休': { icon: '🧘🌳', visualCue: 'คน (亻) นั่งพิงต้นไม้ (木) พักผ่อน', badge: 'ผสมภาพ' },
  '友': { icon: '🤝', visualCue: 'มือสองข้างจับกัน = เพื่อนรัก', badge: 'ภาพวาด' },
  '爱': { icon: '🥰', visualCue: 'โอบกอดปกป้องเพื่อนรักไว้ใต้หลังคา', badge: 'คำฮิต' },
  // Deck 5: Food & Shopping
  '吃': { icon: '🍜', visualCue: 'อ้าปาก (口) หม่ำบะหมี่อร่อยๆ', badge: 'ของอร่อย' },
  '喝': { icon: '🧋', visualCue: 'ใช้ปาก (口) ดูดชานมไข่มุก', badge: 'ของอร่อย' },
  '茶': { icon: '🍵', visualCue: 'ใบหญ้า (艹) + คน (人) + ต้นไม้ (木) = ชา', badge: 'ผสมภาพ' },
  '米': { icon: '🍚', visualCue: 'เมล็ดข้าวขาวๆ กระจายรอบกากบาท', badge: 'ภาพวาด' },
  '菜': { icon: '🥬', visualCue: 'เด็ดผักสด (艹) มาผัดเป็นกับข้าว', badge: 'ของอร่อย' },
  '钱': { icon: '🪙', visualCue: 'มีรากโลหะ/ทอง (钅) = เหรียญเงิน', badge: 'ช้อปปิ้ง' },
  '买': { icon: '🛍️', visualCue: 'หยิบของเข้ากระเป๋า = ซื้อ (ไม่มี 十)', badge: 'คู่แฝด' },
  '卖': { icon: '🏪', visualCue: 'มีเครื่องหมาย + (十) บนหัว = ขายได้กำไร!', badge: 'คู่แฝด' },
  '热': { icon: '🥵🔥', visualCue: 'จุดไฟ 4 ดวงด้านล่าง (灬) = ร้อนจัง!', badge: 'อากาศ' },
  '冷': { icon: '🥶❄️', visualCue: 'หยดน้ำแข็ง 2 ขีดซ้าย (冫) = หนาวสั่น', badge: 'อากาศ' },
  // Deck 6: Action & Travel
  '去': { icon: '🏃💨', visualCue: 'ก้าวเท้าออกจากพื้นดิน (土) ไปลุย!', badge: 'เดินทาง' },
  '来': { icon: '🤗', visualCue: 'กวักมือเรียกเดินเข้ามาหา = มา', badge: 'เดินทาง' },
  '回': { icon: '🔄🏠', visualCue: 'กรอบซ้อนหมุนวนกลับบ้าน = กลับ', badge: 'ภาพวาด' },
  '车': { icon: '🚗', visualCue: 'รถม้ามองจากด้านบน เห็นล้อและเพลา', badge: 'ภาพวาด' },
  '电': { icon: '⚡', visualCue: 'เมฆปล่อยหางสายฟ้าฟาด = ไฟฟ้า', badge: 'ภาพวาด' },
  '是': { icon: '✅', visualCue: 'พระอาทิตย์ส่องความถูกต้อง = ใช่/เป็น', badge: 'คำฮิต' },
  '不': { icon: '🙅', visualCue: 'ขีดบนกดทับไว้ = ไม่เอา/ไม่!', badge: 'คำฮิต' },
  '有': { icon: '🎁', visualCue: 'มือถือของชิ้นใหญ่ไว้ = มี!', badge: 'คำฮิต' },
  '安': { icon: '🏡✨', visualCue: 'อยู่ใต้หลังคาบ้านอย่างปลอดภัยสงบสุข', badge: 'ผสมภาพ' },
  '国': { icon: '🏯💎', visualCue: 'กำแพงเมืองล้อมรอบหยกล้ำค่า = ประเทศ', badge: 'ผสมภาพ' },
  // Deck 7: Speech & Study
  '话': { icon: '🗣️', visualCue: 'คำพูด (讠) + ลิ้น (舌) = คำพูด', badge: 'ราก 讠' },
  '说': { icon: '💬', visualCue: 'คำพูด (讠) เปล่งเสียงเล่าเรื่องสนุกๆ', badge: 'ราก 讠' },
  '请': { icon: '🙏', visualCue: 'พูด (讠) อย่างสุภาพสดใส = เชิญ/กรุณา', badge: 'ราก 讠' },
  '谢': { icon: '💐', visualCue: 'พูด (讠) โค้งคำนับขอบคุณอย่างซาบซึ้ง', badge: 'ราก 讠' },
  '学': { icon: '🎓', visualCue: 'เด็กน้อย (子) นั่งอ่านหนังสือใต้หลังคาโรงเรียน', badge: 'ห้องเรียน' },
  '生': { icon: '🌱', visualCue: 'ต้นกล้าน้อยงอกพ้นดิน = เกิด/ชีวิต', badge: 'ภาพวาด' },
  '老': { icon: '👴', visualCue: 'ผู้ใหญ่ใจดีถือไม้เท้าประสบการณ์สูง', badge: 'ห้องเรียน' },
  '师': { icon: '👩‍🏫', visualCue: 'คุณครูผู้คอยชี้แนะความรู้', badge: 'ห้องเรียน' },
  '书': { icon: '📚', visualCue: 'หนังสือเรียงซ้อนกันเป็นชั้นๆ', badge: 'ภาพวาด' },
  '字': { icon: '✍️', visualCue: 'เด็ก (子) นั่งคัดอักษรในบ้าน (宀)', badge: 'ผสมภาพ' },
  // Deck 8: Size & Direction
  '大': { icon: '🙆', visualCue: 'คน (人) กางแขนสุดแขน = ใหญ่โต!', badge: 'ภาพวาด' },
  '太': { icon: '🤩', visualCue: 'ใหญ่ (大) แล้วยังมีจุดเพิ่ม = มากเกินไป!', badge: 'คู่แฝด' },
  '天': { icon: '🌤️', visualCue: 'เส้นบนสุดเหนือหัวคน (大) = ท้องฟ้า!', badge: 'ภาพวาด' },
  '小': { icon: '🐣', visualCue: 'เม็ดทรายจิ๋ว 3 เม็ด = เล็กนิดเดียว', badge: 'ภาพวาด' },
  '多': { icon: '🌟🌟', visualCue: 'พระจันทร์ซ้อนกันหลายคืน = เยอะแยะ!', badge: 'ผสมภาพ' },
  '少': { icon: '🤏', visualCue: 'เล็ก (小) แล้วยังถูกเฉือนออก = น้อย', badge: 'คู่ตรงข้าม' },
  '上': { icon: '⬆️', visualCue: 'ลูกศรชี้ขึ้นฟ้า = ข้างบน/ขึ้น', badge: 'ทิศทาง' },
  '下': { icon: '⬇️', visualCue: 'ลูกศรชี้ลงดิน = ข้างล่าง/ลง', badge: 'ทิศทาง' },
  '左': { icon: '⬅️🛠️', visualCue: 'ซ้ายมี 工 (เครื่องมือ) จำง่าย!', badge: 'ทิศทาง' },
  '右': { icon: '➡️🍽️', visualCue: 'ขวามี 口 (ตักข้าวเข้าปาก) จำแม่น!', badge: 'ทิศทาง' }
};

// Handcrafted charming storybook SVG scenes for signature pictographs
const HANDCRAFTED_SVGS = {
  '日': `<circle cx="90" cy="54" r="24" fill="#fbbf24" stroke="#f59e0b" stroke-width="3"/>
    <g stroke="#f59e0b" stroke-width="3" stroke-linecap="round">
      <line x1="90" y1="18" x2="90" y2="25"/><line x1="90" y1="83" x2="90" y2="90"/>
      <line x1="54" y1="54" x2="61" y2="54"/><line x1="119" y1="54" x2="126" y2="54"/>
      <line x1="65" y1="29" x2="70" y2="34"/><line x1="110" y1="74" x2="115" y2="79"/>
      <line x1="115" y1="29" x2="110" y2="34"/><line x1="70" y1="74" x2="65" y2="79"/>
    </g>
    <circle cx="83" cy="51" r="2.5" fill="#92400e"/><circle cx="97" cy="51" r="2.5" fill="#92400e"/>
    <path d="M84 59 Q90 65 96 59" fill="none" stroke="#92400e" stroke-width="2.5" stroke-linecap="round"/>`,
  '月': `<rect width="180" height="110" rx="16" fill="#1e1b4b"/>
    <path d="M98 22 A30 30 0 1 0 98 86 A23 23 0 1 1 98 22 Z" fill="#fde047"/>
    <circle cx="42" cy="30" r="2.5" fill="#fef08a"/><circle cx="138" cy="28" r="3" fill="#fef08a"/>
    <circle cx="145" cy="70" r="2" fill="#fef08a"/><circle cx="34" cy="76" r="2" fill="#fef08a"/>`,
  '山': `<path d="M22 92 L54 44 L80 92 Z" fill="#34d399"/>
    <path d="M98 92 L128 48 L158 92 Z" fill="#34d399"/>
    <path d="M56 92 L90 24 L124 92 Z" fill="#10b981"/>
    <path d="M81 42 L90 24 L99 42 L93 39 L90 43 L87 39 Z" fill="#ffffff"/>
    <circle cx="142" cy="28" r="10" fill="#fde047"/>`,
  '水': `<path d="M18 74 Q42 58 66 74 T114 74 T162 74 L162 104 L18 104 Z" fill="#38bdf8" opacity="0.85"/>
    <path d="M18 86 Q48 72 78 86 T138 86 T162 86" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>
    <path d="M90 20 C90 20 105 38 105 48 A15 15 0 0 1 75 48 C75 38 90 20 90 20 Z" fill="#0ea5e9"/>
    <circle cx="85" cy="44" r="3" fill="#e0f2fe"/>`,
  '火': `<path d="M90 18 C108 38 122 52 118 72 C115 86 104 94 90 94 C76 94 65 86 62 72 C58 52 72 38 90 18 Z" fill="#f97316"/>
    <path d="M90 42 C100 54 106 64 104 75 C102 84 96 89 90 89 C84 89 78 84 76 75 C74 64 80 54 90 42 Z" fill="#fde047"/>
    <circle cx="52" cy="48" r="4" fill="#fb923c"/><circle cx="128" cy="44" r="4" fill="#fb923c"/>`,
  '木': `<rect x="82" y="54" width="16" height="40" rx="5" fill="#92400e"/>
    <circle cx="90" cy="40" r="24" fill="#22c55e"/>
    <circle cx="70" cy="48" r="16" fill="#16a34a"/>
    <circle cx="110" cy="48" r="16" fill="#16a34a"/>
    <path d="M82 90 L66 98 M98 90 L114 98" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>`,
  '林': `<rect x="56" y="58" width="12" height="34" rx="4" fill="#92400e"/>
    <circle cx="62" cy="44" r="20" fill="#22c55e"/>
    <rect x="112" y="58" width="12" height="34" rx="4" fill="#92400e"/>
    <circle cx="118" cy="44" r="20" fill="#16a34a"/>`,
  '森': `<rect x="85" y="42" width="10" height="26" rx="3" fill="#92400e"/>
    <circle cx="90" cy="30" r="16" fill="#22c55e"/>
    <rect x="52" y="68" width="10" height="26" rx="3" fill="#92400e"/>
    <circle cx="57" cy="56" r="16" fill="#16a34a"/>
    <rect x="118" y="68" width="10" height="26" rx="3" fill="#92400e"/>
    <circle cx="123" cy="56" r="16" fill="#15803d"/>`,
  '雨': `<path d="M52 48 A18 18 0 0 1 82 34 A22 22 0 0 1 124 40 A16 16 0 0 1 128 66 L54 66 A15 15 0 0 1 52 48 Z" fill="#94a3b8"/>
    <g stroke="#0284c7" stroke-width="3.5" stroke-linecap="round">
      <line x1="64" y1="74" x2="60" y2="88"/><line x1="82" y1="76" x2="78" y2="90"/>
      <line x1="100" y1="74" x2="96" y2="88"/><line x1="118" y1="76" x2="114" y2="90"/>
    </g>`,
  '家': `<polygon points="90,16 38,54 142,54" fill="#ef4444"/>
    <rect x="50" y="54" width="80" height="42" rx="6" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5"/>
    <circle cx="90" cy="75" r="14" fill="#fda4af"/>
    <ellipse cx="90" cy="78" rx="6" ry="4" fill="#fb7185"/>
    <circle cx="88" cy="78" r="1.3" fill="#881337"/><circle cx="92" cy="78" r="1.3" fill="#881337"/>
    <circle cx="85" cy="70" r="1.8" fill="#1f2937"/><circle cx="95" cy="70" r="1.8" fill="#1f2937"/>`,
  '人': `<circle cx="90" cy="28" r="12" fill="#f59e0b"/>
    <path d="M90 40 L90 62 M90 62 L66 94 M90 62 L114 94" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
    <path d="M90 48 L72 60 M90 48 L108 58" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>`,
  '大': `<circle cx="90" cy="24" r="11" fill="#ec4899"/>
    <path d="M48 48 L132 48" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>
    <path d="M90 36 L90 62 M90 62 L64 94 M90 62 L116 94" stroke="#1e293b" stroke-width="6" stroke-linecap="round"/>`,
  '口': `<rect x="52" y="28" width="76" height="56" rx="14" fill="#fda4af" stroke="#e11d48" stroke-width="4"/>
    <path d="M68 62 Q90 76 112 62" fill="#f43f5e"/>`,
  '心': `<path d="M90 86 C60 66 44 50 44 36 A18 18 0 0 1 78 28 L90 40 L102 28 A18 18 0 0 1 136 36 C136 50 120 66 90 86 Z" fill="#f43f5e"/>
    <circle cx="68" cy="36" r="5" fill="#ffe4e6" opacity="0.7"/>`
};

/**
 * Generates a warm children's picture-book SVG illustration card for any of the 80 Hanzi characters.
 * Pure string generator — safe in both browser and Node tests.
 */
export function buildPictureBookSvg(item) {
  const hz = item?.hz || '字';
  const theme = DECK_THEMES[item?.deckId] || DECK_THEMES['nature-picto'];
  const scene = PICTURE_BOOK_SCENES[hz] || { icon: '📖', visualCue: item?.parts || '', badge: 'ภาพจำ' };
  const custom = HANDCRAFTED_SVGS[hz];

  if (custom) {
    return `
      <svg class="hm-pb-svg" viewBox="0 0 180 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ภาพประกอบตัวอักษร ${hz}">
        <rect width="180" height="110" rx="16" fill="${theme.bg}"/>
        <path d="M0 94 Q45 80 90 92 T180 88 L180 110 L0 110 Z" fill="${theme.hill}" opacity="0.55"/>
        ${custom}
      </svg>
    `;
  }

  // Charming storybook scene with soft hills, floating sparkles, large picture icon & character echo
  return `
    <svg class="hm-pb-svg" viewBox="0 0 180 110" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="ภาพประกอบตัวอักษร ${hz}">
      <rect width="180" height="110" rx="16" fill="${theme.bg}"/>
      <circle cx="30" cy="24" r="14" fill="${theme.sky}"/>
      <circle cx="154" cy="26" r="10" fill="${theme.sky}"/>
      <path d="M0 92 Q45 76 95 88 T180 84 L180 110 L0 110 Z" fill="${theme.hill}" opacity="0.7"/>
      <circle cx="90" cy="54" r="34" fill="#ffffff" stroke="${theme.accent}" stroke-width="2.5" stroke-dasharray="5,4"/>
      <text x="90" y="67" text-anchor="middle" font-size="36">${scene.icon}</text>
      <rect x="12" y="10" width="54" height="20" rx="10" fill="${theme.accent}"/>
      <text x="39" y="23.5" text-anchor="middle" font-size="10" font-weight="700" fill="#ffffff" font-family="sans-serif">${scene.badge}</text>
    </svg>
  `;
}

export function getPictureBookMeta(item) {
  const hz = item?.hz || '';
  const theme = DECK_THEMES[item?.deckId] || DECK_THEMES['nature-picto'];
  const scene = PICTURE_BOOK_SCENES[hz] || { icon: '📖', visualCue: item?.parts || '', badge: 'ภาพจำ' };
  return { ...theme, ...scene };
}
