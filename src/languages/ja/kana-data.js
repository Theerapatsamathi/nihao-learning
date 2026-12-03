/**
 * Japanese Kana Foundations (`src/languages/ja/kana-data.js`)
 * Complete 46 Hiragana + 46 Katakana Gojuon chart with Hepburn Romaji and Thai visual mnemonics.
 */

export const HIRAGANA_46 = [
  { row: 'a', hira: 'あ', kata: 'ア', romaji: 'a', th: 'อะ', mnemonic: 'คล้ายตัว A มีห่วงม้วนด้านล่าง' },
  { row: 'a', hira: 'い', kata: 'イ', romaji: 'i', th: 'อิ', mnemonic: 'ขีดสองเส้นคู่กันเหมือนปลาไหลสองตัว' },
  { row: 'a', hira: 'う', kata: 'ウ', romaji: 'u', th: 'อุ', mnemonic: 'คล้ายคนก้มหลังอุ้มของ' },
  { row: 'a', hira: 'え', kata: 'エ', romaji: 'e', th: 'เอะ', mnemonic: 'คล้ายนกเอี้ยงกางปีกวิ่ง' },
  { row: 'a', hira: 'お', kata: 'オ', romaji: 'o', th: 'โอะ', mnemonic: 'ไม้กอล์ฟตีลูกกลมๆ ร้องโอ๊ะ!' },

  { row: 'ka', hira: 'か', kata: 'カ', romaji: 'ka', th: 'คะ', mnemonic: 'เหมือนใบมีดคัตเตอร์ตัดกระดาษ' },
  { row: 'ka', hira: 'き', kata: 'キ', romaji: 'ki', th: 'คิ', mnemonic: 'เหมือนลูกกุญแจ (Key) มีสองแง่ง' },
  { row: 'ka', hira: 'く', kata: 'ク', romaji: 'ku', th: 'คุ', mnemonic: 'เหมือนปากนกคุกคูกำลังอ้า' },
  { row: 'ka', hira: 'け', kata: 'ケ', romaji: 'ke', th: 'เคะ', mnemonic: 'เหมือนถังไม้โอ๊กใส่เครื่องดื่ม' },
  { row: 'ka', hira: 'こ', kata: 'コ', romaji: 'ko', th: 'โคะ', mnemonic: 'หนอนสองตัวนอนคู่กัน' },

  { row: 'sa', hira: 'さ', kata: 'サ', romaji: 'sa', th: 'สะ', mnemonic: 'คล้ายตัว ข กลับด้าน หรือหน้ายิ้มซ่าๆ' },
  { row: 'sa', hira: 'し', kata: 'シ', romaji: 'shi', th: 'ชิ', mnemonic: 'เหมือนตะขอเบ็ดตกปลาชี้ขึ้น' },
  { row: 'sa', hira: 'す', kata: 'ス', romaji: 'su', th: 'สุ', mnemonic: 'เส้นบะหมี่ม้วนเป็นวงก่อนสูด (ซู้ด!)' },
  { row: 'sa', hira: 'せ', kata: 'セ', romaji: 'se', th: 'เสะ', mnemonic: 'คล้ายปากคนกำลังพูดเซย์ไฮ' },
  { row: 'sa', hira: 'そ', kata: 'ソ', romaji: 'so', th: 'โสะ', mnemonic: 'เส้นด้ายเย็บผ้าซิกแซ็ก' },

  { row: 'ta', hira: 'た', kata: 'タ', romaji: 'ta', th: 'ทะ', mnemonic: 'ดูคล้ายตัว t + a รวมกันเป็น ta!' },
  { row: 'ta', hira: 'ち', kata: 'チ', romaji: 'chi', th: 'จิ / ชิ', mnemonic: 'คล้ายเลข 5 มีขีดตัด ชี้ชัดๆ' },
  { row: 'ta', hira: 'つ', kata: 'ツ', romaji: 'tsu', th: 'สึ', mnemonic: 'คลื่นสึนามิ (Tsunami) โค้งม้วน' },
  { row: 'ta', hira: 'て', kata: 'テ', romaji: 'te', th: 'เทะ', mnemonic: 'คล้ายตัว T ที่หางโค้งงอ' },
  { row: 'ta', hira: 'と', kata: 'ト', romaji: 'to', th: 'โทะ', mnemonic: 'หนามตำนิ้วโป้งเท้า (Toe)' },

  { row: 'na', hira: 'な', kata: 'ナ', romaji: 'na', th: 'นะ', mnemonic: 'ไม้กางเขนเล็กๆ ข้างคนกำลังนั่งภาวนา' },
  { row: 'na', hira: 'に', kata: 'ニ', romaji: 'ni', th: 'นิ', mnemonic: 'หัวเข่า (Knee) มีสองขีดแนวนอน (二 = ni แปลว่า 2)' },
  { row: 'na', hira: 'ぬ', kata: 'ヌ', romaji: 'nu', th: 'นุ', mnemonic: 'ตะเกียบคีบเส้นบะหมี่ (Noodle) ม้วนสองรอบ' },
  { row: 'na', hira: 'ね', kata: 'ネ', romaji: 'ne', th: 'เนะ', mnemonic: 'แมวเหมียว (Neko) ขดหางม้วนปลาย' },
  { row: 'na', hira: 'の', kata: 'ノ', romaji: 'no', th: 'โนะ', mnemonic: 'ป้ายห้ามเข้า (NO) วงกลมขีดเฉียง' },

  { row: 'ha', hira: 'は', kata: 'ハ', romaji: 'ha', th: 'ฮะ (คำช่วยอ่าน วะ)', mnemonic: 'คล้ายตัว H + a ยืนหัวเราะ ฮ่าๆ' },
  { row: 'ha', hira: 'ひ', kata: 'ヒ', romaji: 'hi', th: 'ฮิ', mnemonic: 'ปากยิ้มกว้างหัวเราะ ฮิฮิ!' },
  { row: 'ha', hira: 'ふ', kata: 'フ', romaji: 'fu', th: 'ฟุ', mnemonic: 'ยอดภูเขาไฟฟูจิ (Fuji) สง่างาม' },
  { row: 'ha', hira: 'へ', kata: 'ヘ', romaji: 'he', th: 'เฮะ (คำช่วยอ่าน เอะ)', mnemonic: 'ลูกศรชี้ขึ้นสวรรค์ (Heaven)' },
  { row: 'ha', hira: 'ほ', kata: 'ホ', romaji: 'ho', th: 'โฮะ', mnemonic: 'เหมือน は แต่ใส่หมวกเพิ่มอีกชั้น ร้องโฮ่!' },

  { row: 'ma', hira: 'ま', kata: 'マ', romaji: 'ma', th: 'มะ', mnemonic: 'เสากระโดงเรือ (Mast) สองขีดม้วนปม' },
  { row: 'ma', hira: 'み', kata: 'ミ', romaji: 'mi', th: 'มิ', mnemonic: 'คล้ายตัวเลข 21 อายุยี่สิบเอ็ดของฉัน (Me)' },
  { row: 'ma', hira: 'む', kata: 'ム', romaji: 'mu', th: 'มุ', mnemonic: 'วัวร้อง มู~ มีจมูกกลมและเขาด้านขวา' },
  { row: 'ma', hira: 'め', kata: 'メ', romaji: 'me', th: 'เมะ', mnemonic: 'ดวงตา (目 me) กลมโตไม่มีหางม้วน' },
  { row: 'ma', hira: 'も', kata: 'モ', romaji: 'mo', th: 'โมะ', mnemonic: 'เบ็ดตกปลาเกี่ยวเหยื่อสองชั้น จะเอาเพิ่มอีก (More)' },

  { row: 'ya', hira: 'や', kata: 'ヤ', romaji: 'ya', th: 'ยะ', mnemonic: 'หัวตัวจามรี (Yak) มีเขาน่ารัก' },
  { row: 'ya', hira: 'ゆ', kata: 'ユ', romaji: 'yu', th: 'ยุ', mnemonic: 'ปลาทองว่ายวนในบ่อน้ำพุร้อน (湯 yu)' },
  { row: 'ya', hira: 'よ', kata: 'ヨ', romaji: 'yo', th: 'โยะ', mnemonic: 'ลูกดิ่งโยโย่ (Yo-yo) ห้อยลงมาผูกปม' },

  { row: 'ra', hira: 'ら', kata: 'ラ', romaji: 'ra', th: 'ระ', mnemonic: 'กระต่าย (Rabbit) หูตั้งกำลังนั่ง' },
  { row: 'ra', hira: 'り', kata: 'リ', romaji: 'ri', th: 'ริ', mnemonic: 'ต้นอ้อ (Reed) สองใบพริ้วริมน้ำ' },
  { row: 'ra', hira: 'る', kata: 'ル', romaji: 'ru', th: 'รุ', mnemonic: 'เส้นทาง (Route) เลข 3 ที่มีห่วงม้วนเก็บปลาย' },
  { row: 'ra', hira: 'れ', kata: 'レ', romaji: 're', th: 'เระ', mnemonic: 'คนวิ่งแข่ง (Race) ก้าวขาพุ่งไปข้างหน้า' },
  { row: 'ra', hira: 'ろ', kata: 'ロ', romaji: 'ro', th: 'โระ', mnemonic: 'เหมือน る แต่ไม่มีห่วง กลิ้งไปบนถนน (Road)' },

  { row: 'wa', hira: 'わ', kata: 'ワ', romaji: 'wa', th: 'วะ', mnemonic: 'ตัวต่อ (Wasp) ก้นกลมโค้งใหญ่' },
  { row: 'wa', hira: 'を', kata: 'ヲ', romaji: 'wo', th: 'โอะ (คำช่วยกรรมตรง)', mnemonic: 'คนกำลังก้าวขาเหยียบห่วง ร้องโว้ว!' },
  { row: 'wa', hira: 'ん', kata: 'ン', romaji: 'n', th: 'อึน / แม่กน-กง-กม', mnemonic: 'คล้ายตัว n ภาษาอังกฤษเขียนหวัดเลย!' }
];
