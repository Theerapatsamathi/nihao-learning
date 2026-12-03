/**
 * Unified Starting-Level Selector & 3-Minute Diagnostic Check (`src/features/month1/start-level.js`)
 *
 * Implements a consistent 3-choice entry flow across Chinese (`zh`), English (`en`), and Japanese (`ja`)
 * while respecting each language's natural progression and formal proficiency scale (HSK / CEFR / JLPT):
 *   1) เริ่มจากศูนย์       -> Jump straight into the true first lesson (e.g., EN "Hi, I'm ...", JA あ・い・う・え・お, ZH Pinyin)
 *   2) เคยเรียนมาบ้าง      -> Pick from concrete can-do statements (+ goal awareness)
 *   3) ไม่แน่ใจว่าอยู่ตรงไหน -> ~3-minute 5-item diagnostic check returning a recommended lesson + personalized reason
 *
 * Changing starting points always preserves existing learning history (`lessonStars`, `kanaMastered`, `dayScores`, etc.).
 */

export const COURSE_META = {
  en: {
    courseName: 'อังกฤษ',
    framework: 'CEFR A1–B1',
    zeroDesc: 'เริ่มทักทายและแนะนำตัว “Hi, I’m ...” ตั้งแต่วันแรก',
    zeroReason: 'เริ่มจากศูนย์ · ฝึกทักทายและแนะนำตัว “Hi, I’m ...” เพื่อให้พูดเปิดบทสนทนาได้ทันที'
  },
  ja: {
    courseName: 'ญี่ปุ่น',
    framework: 'JLPT N5–N4',
    zeroDesc: 'เริ่มฟังและจำเสียงคานะชุดแรก あ・い・う・え・お',
    zeroReason: 'เริ่มจากศูนย์ · ฝึกฟังและจำเสียงคานะ あ・い・う・え・お ก่อนขึ้นคำศัพท์และประโยค'
  },
  zh: {
    courseName: 'จีน',
    framework: 'HSK 1–2',
    zeroDesc: 'เริ่มฟังและแยกเสียงพินอินกับวรรณยุกต์ 4 เสียง',
    zeroReason: 'เริ่มจากศูนย์ · ฝึกฟังและแยกเสียงพินอินเพื่อให้ออกเสียงภาษาจีนชัดตั้งแต่คำแรก'
  }
};

export const START_ROUTES = {
  en: [
    {
      id: 'en-intro',
      level: 0,
      levelBadge: 'เริ่มต้น A1',
      frameworkTag: 'CEFR A1',
      lessonTitle: 'บท 1 แนะนำตัว (“Hi, I’m ...”)',
      heroTitle: 'ทักทายและแนะนำตัว “Hi, I’m ...”',
      heroDesc: 'ฝึกฟังและพูดแนะนำชื่อ ที่มา และทักทายกลับอย่างเป็นธรรมชาติ 3 รอบ',
      scenarioId: 'intro',
      unitIdx: 0,
      courseDay: 1,
      goal: 'en-conversation',
      canDo: 'พอรู้คำทักทายสั้นๆ แต่อยากฝึกพูด “Hi, I’m ...” แนะนำตัวให้คล่องก่อน',
      canDoReason: 'เลือกเริ่มที่บท 1 แนะนำตัว เพื่อให้พูด “Hi, I’m ...” และคุยเปิดบทสนทนาได้มั่นใจ'
    },
    {
      id: 'en-airport',
      level: 1,
      levelBadge: 'A1 ท่องเที่ยว',
      frameworkTag: 'CEFR A1 · Travel',
      lessonTitle: 'บท 2 เช็กอินสนามบิน & เดินทาง',
      heroTitle: 'เช็กอินที่สนามบิน',
      heroDesc: 'ฟังเจ้าหน้าที่สนามบิน แล้วตอบเรื่องบอร์ดดิ้งพาส ปลายทาง และกระเป๋าโหลด 3 รอบ',
      scenarioId: 'airport',
      unitIdx: 1,
      courseDay: 6,
      goal: 'travel',
      canDo: 'แนะนำตัวได้แล้ว และอยากเน้นเป้าหมายท่องเที่ยว / เช็กอินสนามบิน',
      canDoReason: 'คุณแนะนำตัวได้แล้วและเน้นท่องเที่ยว จึงเริ่มที่บทเช็กอินสนามบินและเอาตัวรอดเวลาเดินทาง'
    },
    {
      id: 'en-work',
      level: 2,
      levelBadge: 'A2 ทำงาน',
      frameworkTag: 'CEFR A2 · Work',
      lessonTitle: 'บท 3 การประชุมและติดต่องาน',
      heroTitle: 'อัปเดตงานและประชุมอย่างสุภาพ',
      heroDesc: 'ฝึกทบทวนวาระ อัปเดตความคืบหน้า และขอเลื่อนกำหนดส่งอย่างมืออาชีพ 3 รอบ',
      scenarioId: 'meeting',
      unitIdx: 2,
      courseDay: 31,
      goal: 'en-work',
      canDo: 'เอาตัวรอดเรื่องทั่วไปและเดินทางได้แล้ว อยากใช้ในการทำงานและประชุม',
      canDoReason: 'คุณสื่อสารพื้นฐานได้แล้ว จึงเริ่มที่บทการประชุมและการขอร้องอย่างสุภาพระดับ CEFR A2'
    },
    {
      id: 'en-b1',
      level: 3,
      levelBadge: 'B1 ต่อยอด',
      frameworkTag: 'CEFR B1',
      lessonTitle: 'บท 5 อธิบายปัญหาและเสนอทางเลือก',
      heroTitle: 'อธิบายปัญหาและเสนอทางแก้ (B1)',
      heroDesc: 'เชื่อมเหตุผลด้วย Although / In my view เพื่อแลกเปลี่ยนความเห็นอย่างมั่นใจ',
      scenarioId: 'meeting',
      unitIdx: 4,
      courseDay: 61,
      goal: 'en-work',
      canDo: 'คุยงานสั้นๆ ได้แล้ว อยากอธิบายเหตุผล แก้ปัญหา และแสดงความเห็นยาวขึ้น',
      canDoReason: 'คุณพร้อมต่อยอดประโยคซับซ้อน จึงเริ่มที่บทอธิบายปัญหาและเสนอทางเลือกระดับ CEFR B1'
    }
  ],
  ja: [
    {
      id: 'ja-zero',
      level: 0,
      levelBadge: 'พื้นฐานคานะ',
      frameworkTag: 'เตรียม JLPT N5',
      lessonTitle: 'บทเริ่ม ฟังและจำ あ・い・う・え・お',
      heroTitle: 'ฟังและจำ あ・い・う・え・お',
      heroDesc: 'เริ่มจากแม่เสียง 5 ตัวแรก พร้อมภาพจำภาษาไทยและฝึกฟังเลือกตัวอักษร 3 นาที',
      kanaStage: 'zero',
      unitIdx: null,
      courseDay: 1,
      goal: 'jlpt-n5',
      canDo: null,
      canDoReason: 'เริ่มจากฟังและจำคานะชุดแรก あ・い・う・え・お'
    },
    {
      id: 'ja-some-kana',
      level: 1,
      levelBadge: 'เตรียม N5 · คานะ',
      frameworkTag: 'เตรียม JLPT N5',
      lessonTitle: 'ฝึกคานะต่อจากตัวที่จำได้ให้ครบ 46 เสียง',
      heroTitle: 'เก็บคานะที่เหลือให้ครบและแม่นขึ้น',
      heroDesc: 'ฝึกฟังและทวนตัวฮิรางานะ/คาตาคานะที่ยังไม่แม่น ก่อนขึ้นประโยคยาว',
      kanaStage: 'partial',
      unitIdx: null,
      courseDay: 3,
      goal: 'jlpt-n5',
      canDo: 'จำคานะได้บางตัว แต่อยากอ่านให้แม่นครบ 46 เสียงก่อน',
      canDoReason: 'คุณจำคานะได้บางตัวแล้ว แนะนำให้ต่อยอดชุดเสียงที่เหลือให้คล่องก่อนขึ้นประโยค N5'
    },
    {
      id: 'ja-kana-ok',
      level: 2,
      levelBadge: 'เตรียม N5 · ประโยคแรก',
      frameworkTag: 'JLPT N5',
      lessonTitle: 'บท 1 แนะนำตัวและฝึกคำช่วย は',
      heroTitle: 'ทักทาย แนะนำตัว และคำช่วย は...です',
      heroDesc: 'อ่านคานะได้แล้ว มาเริ่มสร้างประโยค わたしは...です และทักทายอย่างสุภาพ',
      kanaStage: 'done',
      unitIdx: 0,
      courseDay: 8,
      goal: 'jlpt-n5',
      canDo: 'อ่านคานะได้แล้ว แต่อ่านประโยคยังช้า',
      canDoReason: 'คุณอ่านคานะได้แล้ว เราแนะนำให้เริ่มบทแนะนำตัวและฝึกคำช่วย は เพื่ออ่านประโยคได้ลื่นขึ้น'
    },
    {
      id: 'ja-n5-travel',
      level: 3,
      levelBadge: 'JLPT N5 ใช้งานจริง',
      frameworkTag: 'JLPT N5 · Travel',
      lessonTitle: 'บท 2 สั่งอาหาร & เดินทางรถไฟ JR',
      heroTitle: 'สั่งอาหารด้วย を ください & ถามทางในญี่ปุ่น',
      heroDesc: 'ฝึกประโยคในร้านราเม็ง คอนบินิ และสถานีรถไฟพร้อมคำช่วย を / に / で',
      kanaStage: 'done',
      unitIdx: 1,
      courseDay: 18,
      goal: 'travel',
      canDo: 'แนะนำตัวสั้นๆ ได้แล้ว อยากฝึกสั่งอาหารและถามทางเที่ยวญี่ปุ่น',
      canDoReason: 'คุณแนะนำตัวด้วย は...です ได้แล้ว จึงเริ่มที่บทสั่งอาหารและเดินทางจริงระดับ JLPT N5'
    },
    {
      id: 'ja-n4',
      level: 4,
      levelBadge: 'ต่อยอด JLPT N4',
      frameworkTag: 'JLPT N4',
      lessonTitle: 'บท 5 ชีวิตประจำวัน & รูปเชื่อมประโยค',
      heroTitle: 'ต่อยอดประโยคยาวและรูปสุภาพ JLPT N4',
      heroDesc: 'ฝึกเล่ากิจวัตร ขออนุญาต และเชื่อมประโยคที่ใช้บ่อยในชีวิตจริง',
      kanaStage: 'done',
      unitIdx: 4,
      courseDay: 45,
      goal: 'jlpt-n4',
      canDo: 'ใช้ประโยคพื้นฐาน N5 ได้แล้ว อยากต่อยอดบทสนทนาระดับเตรียม N4',
      canDoReason: 'พื้นฐาน N5 ของคุณพร้อมแล้ว จึงเริ่มต่อยอดบทเรียนระดับเตรียม JLPT N4'
    }
  ],
  zh: [
    {
      id: 'zh-pinyin',
      level: 0,
      levelBadge: 'พื้นฐานพินอิน',
      frameworkTag: 'Pre-HSK 1',
      lessonTitle: 'บทเริ่ม ฟังและแยกเสียงพินอิน',
      heroTitle: 'ฟังและแยกเสียงพยัญชนะ สระ และวรรณยุกต์จีน',
      heroDesc: 'ปูพื้นฐานการฟังและออกเสียงพินอินให้แม่นก่อนจำคำศัพท์ HSK 1',
      unitIdx: null,
      courseDay: 1,
      goal: 'hsk',
      canDo: 'คุ้นเสียงพินอินบางตัว แต่อยากฝึกแยกเสียงและวรรณยุกต์ให้แม่นก่อน',
      canDoReason: 'เริ่มทวนระบบเสียงพินอินและวรรณยุกต์ เพื่อให้พูดและฟังคำศัพท์ HSK 1 ไม่เพี้ยน'
    },
    {
      id: 'zh-hsk1-greet',
      level: 1,
      levelBadge: 'เริ่มต้น HSK 1',
      frameworkTag: 'HSK 1',
      lessonTitle: 'บท 1 ทักทายและแนะนำตัว',
      heroTitle: 'ทักทาย ขอบคุณ และแนะนำชื่อ (你好，我叫...)',
      heroDesc: 'อ่านพินอินพื้นฐานได้แล้ว เริ่มฝึกประโยคทักทายและแนะนำสัญชาติได้ทันที',
      unitIdx: 0,
      courseDay: 4,
      goal: 'hsk',
      canDo: 'อ่านและแยกเสียงพินอินได้แล้ว อยากเริ่มบททักทายและแนะนำตัว',
      canDoReason: 'คุณแยกเสียงพินอินได้แล้ว เราแนะนำให้เริ่มบท 1 ทักทายและแนะนำตัวระดับ HSK 1'
    },
    {
      id: 'zh-hsk1-daily',
      level: 2,
      levelBadge: 'HSK 1 ใช้งานจริง',
      frameworkTag: 'HSK 1 · เอาตัวรอด',
      lessonTitle: 'บท 4 อาหาร เครื่องดื่ม และการซื้อของ',
      heroTitle: 'สั่งอาหาร ถามราคา และซื้อของในจีน',
      heroDesc: 'ต่อยอดจากคำทักทายและตัวเลข ไปสู่ประโยคสั่งอาหารและจ่ายเงินที่ใช้จริง',
      unitIdx: 3,
      courseDay: 15,
      goal: 'travel',
      canDo: 'ทักทาย แนะนำตัว และนับเลขได้แล้ว อยากเน้นสั่งอาหารและท่องเที่ยว',
      canDoReason: 'คุณแนะนำตัวและรู้เลขพื้นฐานแล้ว จึงเริ่มที่บทสั่งอาหารและเอาตัวรอดระดับ HSK 1'
    },
    {
      id: 'zh-hsk2',
      level: 3,
      levelBadge: 'ต่อยอด HSK 2',
      frameworkTag: 'HSK 2',
      lessonTitle: 'บท 6–7 การเดินทาง เวลา และเชื่อมประโยค',
      heroTitle: 'ถามทาง นัดเวลา และพูดประโยคยาว HSK 2',
      heroDesc: 'ก้าวข้ามประโยคสั้นๆ สู่การบอกเวลา สถานที่ และเหตุผลอย่างเป็นธรรมชาติ',
      unitIdx: 5,
      courseDay: 31,
      goal: 'hsk',
      canDo: 'พูดประโยคพื้นฐาน HSK 1 ได้คล่องแล้ว อยากต่อยอดระดับ HSK 2',
      canDoReason: 'พื้นฐาน HSK 1 ของคุณแน่นแล้ว จึงเริ่มต่อยอดบทสนทนาและไวยากรณ์ HSK 2'
    }
  ]
};

export const QUICK_CHECKS = {
  en: [
    {
      skill: 'intro',
      prompt: 'เมื่อเพิ่งรู้จักกันและอีกฝ่ายถาม “What’s your name?” ควรตอบอย่างไรเป็นธรรมชาติที่สุด?',
      audio: "What's your name?",
      lang: 'en-US',
      choices: ["Hi, I'm Somchai. Nice to meet you.", 'Where is the train station?', 'No thank you, one bag.'],
      answer: 0
    },
    {
      skill: 'intro-origin',
      prompt: 'ถ้าอยากบอกว่า “ฉันทำงานอยู่ที่กรุงเทพฯ” ควรพูดว่าอย่างไร?',
      audio: 'I work in Bangkok.',
      lang: 'en-US',
      choices: ['I work in Bangkok.', 'I working to Bangkok.', 'My Bangkok is work.'],
      answer: 0
    },
    {
      skill: 'travel',
      prompt: 'ที่สนามบิน เจ้าหน้าที่ถาม “May I see your boarding pass?” คุณควรตอบอย่างไร?',
      audio: 'May I see your boarding pass?',
      lang: 'en-US',
      choices: ['Sure, here you go.', "I'm fine, thank you.", 'See you tomorrow morning.'],
      answer: 0
    },
    {
      skill: 'work',
      prompt: 'ในที่ประชุม ถ้าต้องการขอเลื่อนกำหนดส่งงานอย่างสุภาพ ข้อไหนเหมาะที่สุด?',
      audio: 'Could we move the deadline to Friday?',
      lang: 'en-US',
      choices: ['Change deadline now.', 'Could we move the deadline to Friday?', 'Where are you flying today?'],
      answer: 1
    },
    {
      skill: 'b1',
      prompt: 'ข้อใดเชื่อมเหตุผลระดับ B1 เพื่อเสนอทางแก้ปัญหาได้ถูกต้อง?',
      audio: 'Although it is late, we can still fix the issue.',
      lang: 'en-US',
      choices: [
        'Although it is late, we can still fix the issue.',
        'Because it is late, but we fix issue.',
        'Late is issue, we although fix.'
      ],
      answer: 0
    }
  ],
  ja: [
    {
      skill: 'hira-basic',
      prompt: 'ตัวอักษรฮิรางานะ 「あ」 และ 「い」 อ่านออกเสียงว่าอย่างไร?',
      audio: 'あい',
      lang: 'ja-JP',
      choices: ['อะ · อิ (a · i)', 'คะ · คิ (ka · ki)', 'ซะ · ชิ (sa · shi)'],
      answer: 0
    },
    {
      skill: 'kana-word',
      prompt: 'คำว่า 「みず」 และคาตาคานะ 「ホテル」 อ่านและแปลว่าอะไร?',
      audio: 'みず、ホテル',
      lang: 'ja-JP',
      choices: ['mizu (น้ำเปล่า) · hoteru (โรงแรม)', 'migi (ขวา) · toire (ห้องน้ำ)', 'sushi (ซูชิ) · ramen (ราเม็ง)'],
      answer: 0
    },
    {
      skill: 'particle-wa',
      prompt: 'ถ้าจะพูดว่า “ฉันเป็นนักเรียน” ควรเติมคำช่วยใดใน 「わたし ___ がくせいです」?',
      audio: 'わたしはがくせいです。',
      lang: 'ja-JP',
      choices: ['は (wa)', 'を (o)', 'へ (e)'],
      answer: 0
    },
    {
      skill: 'n5-order',
      prompt: 'อยู่ในร้านอาหารญี่ปุ่น ถ้าอยากพูดว่า “ขอชาเขียวหน่อยครับ/ค่ะ” ควรพูดว่าอย่างไร?',
      audio: 'おちゃをください。',
      lang: 'ja-JP',
      choices: ['おちゃをください。', 'おちゃはどこですか。', 'はじめまして。'],
      answer: 0
    },
    {
      skill: 'n4-ready',
      prompt: 'ประโยค 「でんしゃで とうきょうへ いきます」 สื่อความหมายว่าอย่างไร?',
      audio: 'でんしゃでとうきょうへいきます。',
      lang: 'ja-JP',
      choices: ['ไปโตเกียวโดยรถไฟฟ้า', 'กินข้าวที่สถานีโตเกียว', 'ซื้อตั๋วรถไฟให้เพื่อน'],
      answer: 0
    }
  ],
  zh: [
    {
      skill: 'pinyin-tone',
      prompt: 'พินอินคำว่า “mǎ” (马 · ม้า) ใช้วรรณยุกต์เสียงที่เท่าไร?',
      audio: '马',
      lang: 'zh-CN',
      choices: ['เสียงที่ 1 (เสียงสามัญสูง)', 'เสียงที่ 3 (เสียงเอกต่ำแล้วขึ้น)', 'เสียงที่ 4 (เสียงโทตก)'],
      answer: 1
    },
    {
      skill: 'pinyin-pair',
      prompt: 'คำทักทาย “你好 (nǐ hǎo)” เมื่อพูดติดกัน เสียงพยางค์แรกจะผันเป็นเสียงใด?',
      audio: '你好',
      lang: 'zh-CN',
      choices: ['ผันเป็นเสียง 2 (ní hǎo)', 'คงเป็นเสียง 4 (nì hǎo)', 'ตัดเสียงวรรณยุกต์ออก'],
      answer: 0
    },
    {
      skill: 'hsk1-intro',
      prompt: 'ถ้าต้องการแนะนำตัวว่า “ฉันชื่อหมิง” ข้อใดเรียงประโยคถูกต้อง?',
      audio: '我叫小明。',
      lang: 'zh-CN',
      choices: ['我叫小明。 (Wǒ jiào Xiǎomíng.)', '我是叫名字明。', '你叫什么小明。'],
      answer: 0
    },
    {
      skill: 'hsk1-shop',
      prompt: 'เวลาซื้อของในจีน ประโยค “这个多少钱？” ใช้ถามเรื่องอะไร?',
      audio: '这个多少钱？',
      lang: 'zh-CN',
      choices: ['อันนี้ราคาเท่าไร?', 'ห้องน้ำไปทางไหน?', 'ตอนนี้กี่โมงแล้ว?'],
      answer: 0
    },
    {
      skill: 'hsk2-link',
      prompt: 'ข้อใดแปลความหมายของ “地铁站怎么走？” ได้ตรงที่สุด?',
      audio: '地铁站怎么走？',
      lang: 'zh-CN',
      choices: ['สถานีรถไฟใต้ดินเดินไปทางไหน?', 'รถไฟใต้ดินมากี่โมง?', 'ตั๋วรถไฟใต้ดินกี่หยวน?'],
      answer: 0
    }
  ]
};

export function getCourseRoutes(courseId = 'zh') {
  return START_ROUTES[courseId] || START_ROUTES.zh;
}

export function resolveSavedStartRoute(courseId = 'zh', saved = null) {
  const list = getCourseRoutes(courseId);
  if (!saved || typeof saved !== 'object') return null;
  if (saved.routeId) {
    const byId = list.find((r) => r.id === saved.routeId);
    if (byId) return byId;
  }
  if (Number.isInteger(saved.level) && list[saved.level]) {
    return list[saved.level];
  }
  return null;
}

export function getEffectiveStartState(core, explicitCourse) {
  const course = explicitCourse || core?.activeCourse || 'zh';
  const saved = core?.getExt?.('start-level', course) || {};
  const matched = resolveSavedStartRoute(course, saved);
  const fallback = getCourseRoutes(course)[0];
  const meta = COURSE_META[course] || COURSE_META.zh;
  const route = matched || fallback;
  return {
    course,
    meta,
    hasChosen: Boolean(matched),
    route,
    reason: matched ? (saved.reason || route.canDoReason || meta.zeroReason) : meta.zeroReason,
    history: Array.isArray(saved.history) ? saved.history : []
  };
}

/**
 * Evaluates the 5-item (~3-minute) quick diagnostic check into a specific route + human-readable reason.
 */
export function evaluateQuickCheck(courseId = 'zh', pickedIndices = [], goalHint = '') {
  const bank = QUICK_CHECKS[courseId] || QUICK_CHECKS.zh;
  const ok = bank.map((q, idx) => pickedIndices[idx] === q.answer);
  const routes = getCourseRoutes(courseId);
  const byId = (id) => routes.find((r) => r.id === id) || routes[0];

  if (courseId === 'ja') {
    if (!ok[0]) {
      return {
        route: byId('ja-zero'),
        reason: 'เริ่มฝึกฟังและจำคานะชุดแรก あ・い・う・え・お ก่อน เพื่อให้เห็นตัวอักษรญี่ปุ่นแล้วอ่านออกได้ทันที'
      };
    }
    if (!ok[1]) {
      return {
        route: byId('ja-some-kana'),
        reason: 'คุณจำฮิรางานะพื้นฐานได้บางตัวแล้ว แนะนำให้เก็บคานะและคาตาคานะที่เหลือให้ครบก่อนเริ่มประโยค'
      };
    }
    if (!ok[2]) {
      return {
        route: byId('ja-kana-ok'),
        reason: 'คุณอ่านคานะได้แล้ว เราแนะนำให้เริ่มบทแนะนำตัวและฝึกคำช่วย は'
      };
    }
    if (!ok[4]) {
      return {
        route: byId('ja-n5-travel'),
        reason: 'คุณอ่านคานะและใช้คำช่วย は แนะนำตัวได้แล้ว แนะนำให้เริ่มบทสั่งอาหารและเดินทางช่วง JLPT N5'
      };
    }
    return {
      route: byId('ja-n4'),
      reason: 'คุณแม่นทั้งคานะและประโยคเอาตัวรอด JLPT N5 แล้ว แนะนำให้ต่อยอดบทสนทนาระดับเตรียม N4'
    };
  }

  if (courseId === 'en') {
    if (!ok[0] || !ok[1]) {
      return {
        route: byId('en-intro'),
        reason: 'แนะนำให้เริ่มบท 1 ทักทายและแนะนำตัว “Hi, I’m ...” เพื่อให้พูดเปิดบทสนทนาได้คล่องตั้งแต่วันแรก'
      };
    }
    if (!ok[2] || goalHint === 'travel') {
      return {
        route: byId('en-airport'),
        reason: 'คุณแนะนำตัวพื้นฐานได้แล้ว เราแนะนำให้เริ่มบทเช็กอินสนามบินและการเดินทาง (CEFR A1)'
      };
    }
    if (!ok[3] || !ok[4]) {
      return {
        route: byId('en-work'),
        reason: 'คุณแนะนำตัวและสื่อสารเวลาเดินทางได้แล้ว แนะนำให้เริ่มบทการประชุมและติดต่องาน (CEFR A2)'
      };
    }
    return {
      route: byId('en-b1'),
      reason: 'คุณเข้าใจประโยคเดินทางและติดต่องาน A1–A2 ดีแล้ว แนะนำให้เริ่มบทอธิบายปัญหาและเสนอทางแก้ (CEFR B1)'
    };
  }

  // Mandarin (`zh`)
  if (!ok[0] || !ok[1]) {
    return {
      route: byId('zh-pinyin'),
      reason: 'แนะนำให้เริ่มฟังและแยกเสียงพินอินกับวรรณยุกต์ก่อน เพื่อให้ออกเสียงภาษาจีนแม่นตั้งแต่บทแรก'
    };
  }
  if (!ok[2]) {
    return {
      route: byId('zh-hsk1-greet'),
      reason: 'คุณแยกเสียงพินอินได้แล้ว เราแนะนำให้เริ่มบท 1 ทักทายและแนะนำตัวด้วย 我叫...'
    };
  }
  if (!ok[3] || !ok[4]) {
    return {
      route: byId('zh-hsk1-daily'),
      reason: 'คุณทักทายและแนะนำตัวได้แล้ว แนะนำให้เริ่มบทสั่งอาหาร ถามราคา และซื้อของ (HSK 1)'
    };
  }
  return {
    route: byId('zh-hsk2'),
    reason: 'คุณเข้าใจพินอินและประโยคพื้นฐาน HSK 1 ครบแล้ว แนะนำให้ต่อยอดบทถามทางและเชื่อมประโยค HSK 2'
  };
}

/**
 * Saves the chosen starting route for `courseId` while strictly preserving all prior progress & history.
 */
export function applyStartLevelSelection(core, courseId, route, reason, chosenVia = 'manual') {
  const cid = courseId || core?.activeCourse || 'zh';
  const prevSaved = core.getExt('start-level', cid) || {};
  const history = Array.isArray(prevSaved.history) ? [...prevSaved.history] : [];
  if (prevSaved.routeId && prevSaved.routeId !== route.id) {
    history.push({
      routeId: prevSaved.routeId,
      level: prevSaved.level,
      reason: prevSaved.reason || '',
      savedAt: prevSaved.updatedAt || Date.now()
    });
  }

  const nextStartPayload = {
    level: route.level,
    routeId: route.id,
    reason,
    chosenVia,
    history: history.slice(-10)
  };
  core.setExt('start-level', nextStartPayload, { course: cid, save: false, reason: `start-level-${cid}` });

  // Unlock lesson-path units up to route.unitIdx WITHOUT deleting any existing stars, checkpoints, or unlocks
  if (Number.isInteger(route.unitIdx)) {
    const lpExt = core.getExt('lesson-path', cid) || {};
    const prevUnlocked = Number(lpExt.unlockedUpTo || 0);
    const nextUnlocked = Math.max(prevUnlocked, route.unitIdx);
    const prevProfile = lpExt.profile || {};
    const nextProfile = {
      ...prevProfile,
      goal: route.goal || prevProfile.goal || 'hsk',
      dailyMinutes: Number(prevProfile.dailyMinutes) || 15,
      level: `${route.levelBadge} (${route.frameworkTag})`
    };
    core.setExt(
      'lesson-path',
      {
        unlockedUpTo: nextUnlocked,
        activeStartUnitIdx: route.unitIdx,
        profile: nextProfile
      },
      { course: cid, save: false, reason: `lp-start-sync-${cid}` }
    );
  }

  // Sync active starting focus into non-Mandarin courseProgress while preserving all prior attempts & mastery records
  if (cid !== 'zh' && Number.isInteger(route.courseDay)) {
    const m1Ext = core.getExt('month1', cid) || {};
    const prevCourseProg = m1Ext.courseProgress || {};
    const prevSlot = prevCourseProg[cid] || {};
    core.setExt(
      'month1',
      {
        courseProgress: {
          ...prevCourseProg,
          [cid]: {
            ...prevSlot,
            activeStartRouteId: route.id,
            day: Number(prevSlot.lastMastery?.passed ? Math.max(prevSlot.day || 1, route.courseDay) : route.courseDay)
          }
        }
      },
      { course: cid, save: false, reason: `m1-start-sync-${cid}` }
    );
  }

  core.emit?.('start-level:changed', { course: cid, route, reason });
  return nextStartPayload;
}

export function formatTodayBreadcrumb(courseId, route) {
  const meta = COURSE_META[courseId] || COURSE_META.zh;
  return `${meta.courseName} · ${route.levelBadge} › ${route.lessonTitle}`;
}

export function getCompletedUnitIndices(units = [], lessonPathExt = {}) {
  const stars = lessonPathExt?.lessonStars || {};
  const checkpoints = lessonPathExt?.checkpoints || {};
  const done = new Set();
  units.forEach((u, idx) => {
    if (!u) return;
    const cpDone = Boolean(checkpoints[u.id]?.passed);
    const allLessonsDone = Array.isArray(u.lessons) && u.lessons.length > 0 && u.lessons.every((l) => Number(stars[l.id] || 0) >= 1);
    if (cpDone || allLessonsDone) done.add(idx);
  });
  return done;
}

export function computeNextAutoRoute(courseId = 'zh', currentRoute = null, { kanaMasteredCount = 0, completedUnits = new Set() } = {}) {
  const routes = getCourseRoutes(courseId);
  const byId = (id) => routes.find((r) => r.id === id);
  const cur = currentRoute || routes[0];
  if (!cur) return null;

  if (courseId === 'ja') {
    if (cur.id === 'ja-zero' && kanaMasteredCount >= 46) {
      return {
        nextRoute: byId('ja-kana-ok'),
        reason: 'สุดยอด! คุณจำคานะครบ 46 เสียงแล้ว ระบบเลื่อนขึ้นสู่บท 1 แนะนำตัวและฝึกคำช่วย は ให้อัตโนมัติ'
      };
    }
    if (cur.id === 'ja-zero' && kanaMasteredCount >= 5) {
      return {
        nextRoute: byId('ja-some-kana'),
        reason: 'เยี่ยมมาก! คุณจำเสียงชุดแรก あ・い・う・え・お ครบแล้ว ไปเก็บชุดคานะถัดไปต่อได้เลย'
      };
    }
    if (cur.id === 'ja-some-kana' && kanaMasteredCount >= 46) {
      return {
        nextRoute: byId('ja-kana-ok'),
        reason: 'สุดยอด! คุณจำคานะครบ 46 เสียงแล้ว ระบบเลื่อนขึ้นสู่บท 1 แนะนำตัวและฝึกคำช่วย は ให้อัตโนมัติ'
      };
    }
    if (cur.id === 'ja-kana-ok' && completedUnits.has(0)) {
      return {
        nextRoute: byId('ja-n5-travel'),
        reason: 'ผ่านบท 1 แนะนำตัวครบแล้ว! เลื่อนขึ้นสู่บท 2 สั่งอาหาร & เดินทางรถไฟ JR อัตโนมัติ'
      };
    }
    if (cur.id === 'ja-n5-travel' && completedUnits.has(1) && completedUnits.has(2)) {
      return {
        nextRoute: byId('ja-n4'),
        reason: 'ผ่านบทสนทนาเอาตัวรอด JLPT N5 แล้ว! เลื่อนขึ้นสู่บทต่อยอดระดับเตรียม JLPT N4 อัตโนมัติ'
      };
    }
    return null;
  }

  if (courseId === 'en') {
    if (cur.id === 'en-intro' && completedUnits.has(0)) {
      return {
        nextRoute: byId('en-airport'),
        reason: 'ผ่านบท 1 แนะนำตัวครบแล้ว! เลื่อนขึ้นสู่บท 2 เช็กอินสนามบินและการเดินทาง (CEFR A1) อัตโนมัติ'
      };
    }
    if (cur.id === 'en-airport' && completedUnits.has(1)) {
      return {
        nextRoute: byId('en-work'),
        reason: 'ผ่านบท 2 สื่อสารสนามบินครบแล้ว! เลื่อนขึ้นสู่บท 3 การประชุมและติดต่องาน (CEFR A2) อัตโนมัติ'
      };
    }
    if (cur.id === 'en-work' && completedUnits.has(2) && completedUnits.has(3)) {
      return {
        nextRoute: byId('en-b1'),
        reason: 'ผ่านบทสนทนา A2 ครบแล้ว! เลื่อนขึ้นสู่บท 5 อธิบายปัญหาและเสนอทางเลือก (CEFR B1) อัตโนมัติ'
      };
    }
    return null;
  }

  // Mandarin (`zh`)
  if (cur.id === 'zh-hsk1-greet' && completedUnits.has(0) && completedUnits.has(1)) {
    return {
      nextRoute: byId('zh-hsk1-daily'),
      reason: 'ผ่านบททักทายและตัวเลขครบแล้ว! เลื่อนขึ้นสู่บท 4 สั่งอาหารและซื้อของ (HSK 1) อัตโนมัติ'
    };
  }
  if (cur.id === 'zh-hsk1-daily' && completedUnits.has(3) && completedUnits.has(4)) {
    return {
      nextRoute: byId('zh-hsk2'),
      reason: 'ผ่านบทสนทนา HSK 1 หลักครบแล้ว! เลื่อนขึ้นสู่บทต่อยอด HSK 2 อัตโนมัติ'
    };
  }
  return null;
}

export function syncAutoAdvanceForCourse(core, courseId, units = []) {
  const cid = courseId || core?.activeCourse || 'zh';
  const state = getEffectiveStartState(core, cid);
  const m1Ext = core?.getExt?.('month1', cid) || {};
  const lpExt = core?.getExt?.('lesson-path', cid) || {};
  const kanaMasteredCount = Array.isArray(m1Ext.kanaMastered) ? m1Ext.kanaMastered.length : 0;
  const activeUnits = Array.isArray(units) && units.length ? units : (core?.getActiveCourseData?.(cid)?.units || []);
  const completedUnits = getCompletedUnitIndices(activeUnits, lpExt);

  const promotion = computeNextAutoRoute(cid, state.route, { kanaMasteredCount, completedUnits });
  if (!promotion?.nextRoute) return null;

  applyStartLevelSelection(core, cid, promotion.nextRoute, promotion.reason, 'auto-advance');
  return {
    promoted: true,
    prevRoute: state.route,
    nextRoute: promotion.nextRoute,
    reason: promotion.reason
  };
}

export function showStartLevel(core, host, openRoute) {
  const c = core.activeCourse || 'zh';
  const meta = COURSE_META[c] || COURSE_META.zh;
  const routes = getCourseRoutes(c);
  const card = document.createElement('section');
  card.className = 'card-panel m1-start-level-card';
  host.append(card);

  const renderSavedBar = (route, reason, badgeMode = '') => {
    const savedObj = core.getExt('start-level', c) || {};
    const historyCount = (savedObj.history || []).length;
    const isAuto = badgeMode === 'auto' || savedObj.chosenVia === 'auto-advance';
    card.innerHTML = `
      <div class="m1-sl-bar">
        <div class="m1-sl-bar-main">
          <div class="m1-sl-tags">
            <span class="m1-tag">🧭 เส้นทาง ${core.escapeHtml(meta.framework)}</span>
            <span class="m1-sl-framework-chip">${core.escapeHtml(route.frameworkTag)}</span>
            ${badgeMode === 'eval' ? '<span class="m1-status-pill pass">✓ แนะนำจากผลเช็กพื้นฐาน</span>' : ''}
            ${isAuto ? '<span class="m1-status-pill pass">🚀 เลื่อนขั้นอัตโนมัติ</span>' : ''}
          </div>
          <h2 class="m1-sl-breadcrumb">${core.escapeHtml(formatTodayBreadcrumb(c, route))}</h2>
          <p class="m1-muted m1-sl-reason">${core.escapeHtml(reason)}${historyCount > 0 ? ' · ประวัติเรียนเดิมถูกเก็บไว้ครบ' : ''}</p>
        </div>
        <div class="m1-sl-bar-actions">
          <button type="button" class="btn-primary ux-primary-cta" data-sl-continue>▶ เรียนต่อ</button>
          <button type="button" class="btn-secondary" data-sl-change>เปลี่ยนจุดเริ่ม</button>
        </div>
      </div>
    `;
    card.querySelector('[data-sl-continue]')?.addEventListener('click', () => openRoute(route));
    card.querySelector('[data-sl-change]')?.addEventListener('click', () => renderThreeWays(true));
  };

  const commitRoute = (route, reason, via, justEvaluated = false) => {
    applyStartLevelSelection(core, c, route, reason, via);
    renderSavedBar(route, reason, justEvaluated ? 'eval' : '');
  };

  const renderCanDoPicker = () => {
    const canDoRoutes = routes.filter((r) => r.canDo);
    card.innerHTML = `
      <div class="m1-sl-head">
        <div>
          <span class="m1-tag">${core.escapeHtml(meta.courseName)} · เลือกจากสิ่งที่คุณทำได้แล้ว (${core.escapeHtml(meta.framework)})</span>
          <h2 style="margin:8px 0 4px">เลือกสิ่งที่ใกล้เคียงกับคุณตอนนี้ที่สุด</h2>
          <p class="m1-muted" style="margin:0;font-size:13px">ระบบจะพาไปยังบทที่ต่อยอดได้ทันที และเก็บความคืบหน้าเดิมทั้งหมดไว้ให้</p>
        </div>
        <button type="button" class="btn-secondary m1-mini-btn" data-sl-back>← ย้อนกลับ</button>
      </div>
      <div class="m1-sl-choice-grid" style="margin-top:12px">
        ${canDoRoutes
          .map(
            (r, idx) => `
          <button type="button" class="m1-sl-option-card" data-cando-idx="${idx}">
            <div class="m1-sl-opt-top">
              <span class="m1-tag">${core.escapeHtml(r.frameworkTag)}</span>
              <span class="m1-sl-opt-target">เริ่มที่ ${core.escapeHtml(r.lessonTitle)}</span>
            </div>
            <strong>${core.escapeHtml(r.canDo)}</strong>
          </button>
        `
          )
          .join('')}
      </div>
    `;
    card.querySelector('[data-sl-back]')?.addEventListener('click', () => renderThreeWays(Boolean(resolveSavedStartRoute(c, core.getExt('start-level', c)))));
    card.querySelectorAll('[data-cando-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const picked = canDoRoutes[Number(btn.dataset.candoIdx)];
        if (picked) commitRoute(picked, picked.canDoReason, 'can-do', false);
      });
    });
  };

  const renderDiagnosticCheck = (stepIdx = 0, answers = [], goalHint = '') => {
    const bank = QUICK_CHECKS[c] || QUICK_CHECKS.zh;
    if (c === 'en' && stepIdx === 0 && !goalHint) {
      card.innerHTML = `
        <div class="m1-sl-head">
          <div>
            <span class="m1-tag">🎯 เช็กสั้นประมาณ 3 นาที · ภาษาอังกฤษ</span>
            <h2 style="margin:8px 0 4px">ก่อนเริ่มเช็กสั้นๆ คุณอยากเน้นใช้ภาษาอังกฤษเรื่องไหนก่อน?</h2>
            <p class="m1-muted" style="margin:0;font-size:13px">ช่วยให้เราแนะนำบทแรกได้ตรงเป้าหมาย เช่น ท่องเที่ยว/สนามบิน หรือการทำงาน</p>
          </div>
          <button type="button" class="btn-secondary m1-mini-btn" data-sl-back>← ย้อนกลับ</button>
        </div>
        <div class="m1-sl-three-grid" style="margin-top:12px">
          <button type="button" class="m1-sl-option-card" data-goal-pick="daily"><strong>💬 พูดคุยในชีวิตประจำวัน</strong><small class="m1-muted">ทักทาย แนะนำตัว และคุยกับเพื่อนต่างชาติ</small></button>
          <button type="button" class="m1-sl-option-card" data-goal-pick="travel"><strong>✈️ ท่องเที่ยวและเดินทาง</strong><small class="m1-muted">สนามบิน โรงแรม ร้านอาหาร และถามทาง</small></button>
          <button type="button" class="m1-sl-option-card" data-goal-pick="work"><strong>💼 ทำงานและประชุม</strong><small class="m1-muted">อัปเดตงาน อีเมล และแลกเปลี่ยนความเห็น</small></button>
        </div>
      `;
      card.querySelector('[data-sl-back]')?.addEventListener('click', () => renderThreeWays(Boolean(resolveSavedStartRoute(c, core.getExt('start-level', c)))));
      card.querySelectorAll('[data-goal-pick]').forEach((btn) => {
        btn.addEventListener('click', () => renderDiagnosticCheck(0, [], btn.dataset.goalPick));
      });
      return;
    }

    const q = bank[stepIdx];
    const pct = Math.round(((stepIdx + 1) / bank.length) * 100);
    card.innerHTML = `
      <div class="m1-sl-head">
        <div>
          <span class="m1-tag">🎯 เช็กพื้นฐานประมาณ 3 นาที · ข้อ ${stepIdx + 1}/${bank.length}</span>
          <h2 style="margin:8px 0 4px">${core.escapeHtml(q.prompt)}</h2>
        </div>
        <button type="button" class="btn-secondary m1-mini-btn" data-sl-cancel>✕ ยกเลิก</button>
      </div>
      <div class="m1-prog" style="margin:10px 0 12px"><div class="m1-prog-fill" style="width:${pct}%"></div></div>
      ${q.audio ? `<div style="margin-bottom:10px"><button type="button" class="btn-secondary m1-mini-btn" data-sl-audio>🔊 ฟังเสียงตัวอย่าง</button></div>` : ''}
      <div class="m1-exam-choices">
        ${q.choices
          .map(
            (label, idx) => `
          <button type="button" class="m1-exam-opt" data-sl-ans="${idx}">
            <span class="m1-opt-num">${idx + 1}</span>
            <span>${core.escapeHtml(label)}</span>
          </button>
        `
          )
          .join('')}
      </div>
      <div style="margin-top:10px">
        <button type="button" class="btn-secondary m1-mini-btn" data-sl-unsure>ยังไม่แน่ใจข้อนี้ (ข้าม)</button>
      </div>
    `;

    card.querySelector('[data-sl-cancel]')?.addEventListener('click', () => renderThreeWays(Boolean(resolveSavedStartRoute(c, core.getExt('start-level', c)))));
    card.querySelector('[data-sl-audio]')?.addEventListener('click', () => core.speak?.(q.audio, undefined, q.lang));

    const advance = (pickedIdx) => {
      const nextAnswers = [...answers, pickedIdx];
      if (stepIdx + 1 < bank.length) {
        renderDiagnosticCheck(stepIdx + 1, nextAnswers, goalHint);
      } else {
        const evaluated = evaluateQuickCheck(c, nextAnswers, goalHint);
        commitRoute(evaluated.route, evaluated.reason, 'quick-check', true);
      }
    };

    card.querySelectorAll('[data-sl-ans]').forEach((btn) => {
      btn.addEventListener('click', () => advance(Number(btn.dataset.slAns)));
    });
    card.querySelector('[data-sl-unsure]')?.addEventListener('click', () => advance(-1));
  };

  const renderThreeWays = (canCancel = false) => {
    const savedRoute = resolveSavedStartRoute(c, core.getExt('start-level', c));
    card.innerHTML = `
      <div class="m1-sl-head">
        <div>
          <span class="m1-tag">🧭 เลือกจุดเริ่มต้นภาษา${core.escapeHtml(meta.courseName)} · ${core.escapeHtml(meta.framework)}</span>
          <h2 style="margin:8px 0 4px">ตอนนี้คุณทำอะไรได้แล้ว?</h2>
          <p class="m1-muted" style="margin:0;font-size:13px">เลือกทางที่ตรงกับคุณเพื่อให้เราจัดบทเริ่มต้นที่พอดีที่สุด (เปลี่ยนใหม่ได้ตลอดโดยไม่ลบประวัติเดิม)</p>
        </div>
        ${canCancel && savedRoute ? `<button type="button" class="btn-secondary m1-mini-btn" data-sl-keep>ใช้จุดเริ่มเดิม</button>` : ''}
      </div>
      <div class="m1-sl-three-grid" style="margin-top:14px">
        <button type="button" class="m1-sl-option-card is-primary-way" data-way="zero">
          <span class="m1-sl-way-badge">🌱 เริ่มจากศูนย์</span>
          <strong>ยังไม่เคยเรียน · เข้าบทแรกทันที</strong>
          <small class="m1-muted">${core.escapeHtml(meta.zeroDesc)}</small>
        </button>
        <button type="button" class="m1-sl-option-card" data-way="cando">
          <span class="m1-sl-way-badge">🧭 เคยเรียนมาบ้าง</span>
          <strong>เลือกจากสิ่งที่ทำได้แล้ว</strong>
          <small class="m1-muted">${
            c === 'ja'
              ? 'เช่น จำคานะได้บางตัว หรืออ่านคานะได้แล้วแต่อ่านประโยคยังช้า'
              : c === 'en'
                ? 'เช่น แนะนำตัวได้แล้วและอยากเน้นท่องเที่ยวสนามบิน หรือใช้ในงาน'
                : 'เช่น แยกเสียงพินอินได้แล้ว หรือทักทายพื้นฐาน HSK 1 ได้แล้ว'
          }</small>
        </button>
        <button type="button" class="m1-sl-option-card" data-way="check">
          <span class="m1-sl-way-badge">🎯 ไม่แน่ใจว่าอยู่ตรงไหน</span>
          <strong>ทำแบบเช็กสั้นประมาณ 3 นาที</strong>
          <small class="m1-muted">ตอบคำถามสั้นๆ 5 ข้อ แล้วรับบทเริ่มต้นที่เหมาะกับคุณพร้อมเหตุผล</small>
        </button>
      </div>
    `;

    card.querySelector('[data-sl-keep]')?.addEventListener('click', () => {
      const saved = core.getExt('start-level', c) || {};
      renderSavedBar(savedRoute, saved.reason || savedRoute.canDoReason || meta.zeroReason);
    });
    card.querySelector('[data-way="zero"]')?.addEventListener('click', () => {
      const zeroRoute = routes[0];
      commitRoute(zeroRoute, meta.zeroReason, 'zero', false);
      openRoute(zeroRoute);
    });
    card.querySelector('[data-way="cando"]')?.addEventListener('click', () => renderCanDoPicker());
    card.querySelector('[data-way="check"]')?.addEventListener('click', () => renderDiagnosticCheck(0, []));
  };

  syncAutoAdvanceForCourse(core, c);
  const saved = core.getExt('start-level', c) || {};
  const existingRoute = resolveSavedStartRoute(c, saved);
  if (existingRoute) {
    renderSavedBar(existingRoute, saved.reason || existingRoute.canDoReason || meta.zeroReason);
  } else {
    renderThreeWays(false);
  }

  return core.on?.('start-level:changed', (ev) => {
    const detail = ev?.detail || ev || {};
    if (!card.isConnected || (detail.course && detail.course !== c)) return;
    if (detail.route) {
      renderSavedBar(detail.route, detail.reason || detail.route.canDoReason || meta.zeroReason);
    }
  });
}
