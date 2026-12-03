export const ENGLISH_GRAMMAR = [
  {
    id: 'present-simple',
    level: 'A1',
    title: 'Present Simple (กิจวัตร & ข้อเท็จจริง)',
    pattern: 'Subject + V.1 (เติม -s/-es เมื่อประธานเป็นเอกพจน์)',
    summary: 'ใช้พูดถึงสิ่งที่ทำเป็นประจำ ตารางเวลา หรือความจริงทั่วไป',
    tip: 'ประธาน He / She / It อย่าลืมเติม -s ที่กริยาหลัก เช่น She works in Bangkok.',
    example: 'I work in Bangkok every day.',
    th: 'ฉันทำงานในกรุงเทพฯ ทุกวัน',
    examples: [
      { hz: 'I work in Bangkok every day.', py: 'กิจวัตรประจำวัน', th: 'ฉันทำงานในกรุงเทพฯ ทุกวัน' },
      { hz: 'She takes the skytrain at 8 AM.', py: 'ประธานเอกพจน์เติม -s', th: 'เธอขึ้นรถไฟฟ้าตอนแปดโมงเช้า' },
      { hz: 'Do you drink coffee in the morning?', py: 'คำถามใช้ Do / Does', th: 'ตอนเช้าคุณดื่มกาแฟไหม?' }
    ],
    quiz: [
      { q: 'She ___ to the office by train every Monday.', choices: ['goes', 'go', 'going'], answer: 0 },
      { q: '___ you have a reservation?', choices: ['Do', 'Are', 'Does'], answer: 0 }
    ]
  },
  {
    id: 'present-continuous',
    level: 'A1',
    title: 'Present Continuous (กำลังทำอยู่ตอนนี้)',
    pattern: 'Subject + am / is / are + V.-ing',
    summary: 'ใช้กับเหตุการณ์ที่กำลังเกิดขึ้น ณ ขณะที่พูด หรือแผนการที่นัดหมายไว้แน่นอนแล้ว',
    tip: 'ระวังกริยาบอกความรู้สึก/ความเข้าใจ (เช่น know, need, prefer) มักไม่ใช้รูป -ing',
    example: 'I am working on the presentation right now.',
    th: 'ตอนนี้ฉันกำลังทำสไลด์นำเสนออยู่',
    examples: [
      { hz: 'I am working on the report right now.', py: 'กำลังทำขณะพูด', th: 'ตอนนี้ฉันกำลังทำรายงานอยู่' },
      { hz: 'They are waiting at gate five.', py: 'พหูพจน์ใช้ are + V.ing', th: 'พวกเขากำลังรออยู่ที่ประตูขึ้นเครื่องหมายเลข 5' },
      { hz: 'We are meeting the client tomorrow morning.', py: 'นัดหมายที่ล็อกไว้แล้ว', th: 'พรุ่งนี้เช้าพวกเรามีนัดพบลูกค้า' }
    ],
    quiz: [
      { q: 'Please be quiet. The team ___ a call right now.', choices: ['is having', 'has', 'have'], answer: 0 },
      { q: 'What ___ you working on today?', choices: ['are', 'do', 'is'], answer: 0 }
    ]
  },
  {
    id: 'past-vs-perfect',
    level: 'A2',
    title: 'Past Simple vs Present Perfect',
    pattern: 'V.2 (ระบุเวลาอดีตชัดเจน) vs have/has + V.3 (ผลยังส่งถึงปัจจุบัน / ประสบการณ์)',
    summary: 'ถ้ามีคำระบุเวลาอดีตที่จบไปแล้ว (yesterday, last week) ใช้ Past Simple แต่ถ้าพูดถึงผลลัพธ์ตอนนี้หรือประสบการณ์ ใช้ Present Perfect',
    tip: 'เจอ yesterday / in 2024 ห้ามใช้ have + V.3 เด็ดขาด!',
    example: 'I have finished the report. / We met yesterday.',
    th: 'ฉันทำรายงานเสร็จเรียบร้อยแล้ว / พวกเราเจอกันเมื่อวานนี้',
    examples: [
      { hz: 'We met the supplier yesterday.', py: 'ระบุเวลาอดีตชัดเจน -> V.2', th: 'พวกเราพบซัพพลายเออร์เมื่อวานนี้' },
      { hz: 'I have already sent the email.', py: 'ผลเสร็จสมบูรณ์ในปัจจุบัน', th: 'ฉันส่งอีเมลไปเรียบร้อยแล้ว' },
      { hz: 'Have you ever visited London?', py: 'ถามประสบการณ์ Have you ever...', th: 'คุณเคยไปลอนดอนไหม?' }
    ],
    quiz: [
      { q: 'I ___ the client two hours ago.', choices: ['called', 'have called', 'calling'], answer: 0 },
      { q: 'She ___ already confirmed the schedule.', choices: ['has', 'did', 'was'], answer: 0 }
    ]
  },
  {
    id: 'polite-modals',
    level: 'A2',
    title: 'Polite Requests (Could / Would you mind)',
    pattern: 'Could you + V.1 ...? · Would you mind + V.-ing ...?',
    summary: 'ยกระดับความสุภาพในการทำงานและการเดินทางแทนการสั่งห้วนๆ',
    tip: 'หลัง Would you mind ต้องตามด้วยกริยาเติม -ing เสมอ เช่น Would you mind sending it again?',
    example: 'Could you walk me through the process?',
    th: 'ช่วยอธิบายขั้นตอนให้ฟังหน่อยได้ไหมครับ?',
    examples: [
      { hz: 'Could you please send me the updated file?', py: 'Could you + V.1', th: 'รบกวนส่งไฟล์ฉบับอัปเดตให้หน่อยได้ไหมครับ?' },
      { hz: 'Would you mind moving the meeting to 3 PM?', py: 'Would you mind + V.-ing', th: 'จะรังเกียจไหมครับหากขอเลื่อนประชุมไปเป็นบ่าย 3 โมง?' },
      { hz: 'I would like to book a table for two.', py: 'I would like to + V.1', th: 'ฉันต้องการจองโต๊ะสำหรับ 2 ท่านครับ' }
    ],
    quiz: [
      { q: 'Would you mind ___ that one more time?', choices: ['explaining', 'explain', 'to explain'], answer: 0 },
      { q: 'Could we ___ the deadline to Monday?', choices: ['move', 'moving', 'moved'], answer: 0 }
    ]
  },
  {
    id: 'prepositions-in-on-at',
    level: 'A2',
    title: 'Time & Place Prepositions (in / on / at)',
    pattern: 'at + เวลาเป๊ะ/จุดนัด · on + วัน/วันที่ · in + เดือน/ปี/เมือง',
    summary: 'หลักจำสามเหลี่ยมจากเล็กไปใหญ่: at (จุดเวลา/สถานที่เฉพาะ) → on (วัน/พื้นผิวถนน) → in (เดือน/ปี/ประเทศ)',
    tip: 'on Monday, on May 5th (มีวันเข้ามาเกี่ยวใช้ on เสมอ) · at 9:30 AM',
    example: 'The meeting is at nine on Monday in Bangkok.',
    th: 'การประชุมเริ่มตอนเก้าโมงเช้าวันจันทร์ที่กรุงเทพฯ',
    examples: [
      { hz: 'Let us meet at 10 AM on Friday.', py: 'at + เวลา · on + วัน', th: 'เจอกันตอนสิบโมงเช้าวันศุกร์นะ' },
      { hz: 'Our new branch opens in December.', py: 'in + เดือน/ปี', th: 'สาขาใหม่ของเราเปิดในเดือนธันวาคม' },
      { hz: 'I am waiting at the airport.', py: 'at + จุดนัดพบ', th: 'ฉันรออยู่ที่สนามบิน' }
    ],
    quiz: [
      { q: 'The flight departs ___ 7:45 PM.', choices: ['at', 'on', 'in'], answer: 0 },
      { q: 'We will launch the feature ___ Tuesday.', choices: ['on', 'at', 'in'], answer: 0 }
    ]
  },
  {
    id: 'conditionals-first',
    level: 'B1',
    title: 'First Conditional (เงื่อนไขที่เป็นไปได้จริง)',
    pattern: 'If + Present Simple, Subject + will / can + V.1',
    summary: 'ใช้พูดถึงแผนหรือผลลัพธ์ที่จะตามมาจริงในอนาคตหากเงื่อนไขเกิดขึ้น',
    tip: 'ในอนุประโยคหลัง If ห้ามใส่ will เด็ดขาด ให้ใช้ Present Simple แทน!',
    example: 'If any issue comes up, I will let you know right away.',
    th: 'ถ้ามีปัญหาอะไรเกิดขึ้น ฉันจะรีบแจ้งคุณทันที',
    examples: [
      { hz: 'If it rains, we will take a taxi.', py: 'If + V.1, will + V.1', th: 'ถ้าฝนตก พวกเราจะนั่งแท็กซี่ไป' },
      { hz: 'If you finish early, we can grab coffee.', py: 'ใช้ can แทน will ได้', th: 'ถ้าคุณเสร็จงานเร็ว เราแวะไปดื่มกาแฟกันได้นะ' },
      { hz: 'If any blocker comes up, please ping me.', py: 'If + ประโยคคำสั่งสุภาพ', th: 'ถ้าติดขัดตรงไหน ทักหาฉันได้เลย' }
    ],
    quiz: [
      { q: 'If the client ___ the proposal, we will start next week.', choices: ['approves', 'will approve', 'approved'], answer: 0 },
      { q: 'If you need extra time, ___ me know.', choices: ['let', 'lets', 'will let'], answer: 0 }
    ]
  },
  {
    id: 'linkers-contrast',
    level: 'B1',
    title: 'Linkers (Although / However / Therefore)',
    pattern: 'Although + Subject + Verb, ... · However, ...',
    summary: 'เชื่อมประโยคให้ดูเป็นมืออาชีพสำหรับ IELTS Writing และอีเมลธุรกิจ',
    tip: 'ในภาษาอังกฤษใช้ Although คู่กับ but ในประโยคเดียวกันไม่ได้ เลือกใช้ตัวใดตัวหนึ่งเท่านั้น!',
    example: 'Although the problem is complex, we can solve it.',
    th: 'ถึงแม้ปัญหาจะซับซ้อน แต่พวกเราก็สามารถแก้ไขมันได้',
    examples: [
      { hz: 'Although the budget is tight, quality comes first.', py: 'ไม่ต้องใส่ but ซ้ำข้างหลัง', th: 'แม้ว่างบจะจำกัด แต่คุณภาพต้องมาก่อน' },
      { hz: 'The timeline is short; however, we are ready.', py: 'However คั่นความขัดแย้ง', th: 'กรอบเวลาสั้น อย่างไรก็ตามพวกเราพร้อมลุย' },
      { hz: 'Demand increased; therefore, we hired two more engineers.', py: 'Therefore บอกผลลัพธ์', th: 'ความต้องการเพิ่มขึ้น ดังนั้นเราจึงจ้างวิศวกรเพิ่ม 2 คน' }
    ],
    quiz: [
      { q: '___ it was late, the team finished the release.', choices: ['Although', 'Despite', 'However'], answer: 0 },
      { q: 'เลือกรูปประโยคที่ถูกไวยากรณ์อังกฤษ:', choices: ['Although it rained, we went out.', 'Although it rained, but we went out.', 'Despite it rained, we went out.'], answer: 0 }
    ]
  },
  {
    id: 'articles-countable',
    level: 'A2',
    title: 'Articles & Quantifiers (a / the / much / many)',
    pattern: 'many / a few + นามนับได้พหูพจน์ · much / a little + นามนับไม่ได้',
    summary: 'แยกคำนามนับได้และนับไม่ได้สำคัญมากสำหรับข้อสอบ TOEIC และการทำงานจริง (เช่น advice, information, equipment นับไม่ได้!)',
    tip: 'คำว่า advice และ information ห้ามเติม -s และห้ามนำหน้าด้วย a/an!',
    example: 'Thank you for the useful information.',
    th: 'ขอบคุณสำหรับข้อมูลที่เป็นประโยชน์ครับ',
    examples: [
      { hz: 'Could you give me some advice?', py: 'advice นับไม่ได้ ไม่เติม -s', th: 'ช่วยแนะนำฉันหน่อยได้ไหม?' },
      { hz: 'How many tickets do we need?', py: 'many + พหูพจน์นับได้', th: 'พวกเราต้องใช้ตั๋วกี่ใบ?' },
      { hz: 'We do not have much time left.', py: 'much + นามนับไม่ได้', th: 'พวกเราเหลือเวลาอีกไม่มากแล้ว' }
    ],
    quiz: [
      { q: 'She gave me ___ great advice before the interview.', choices: ['some', 'a', 'many'], answer: 0 },
      { q: 'How ___ meetings do you have today?', choices: ['many', 'much', 'little'], answer: 0 }
    ]
  },
  {
    id: 'will-vs-going-to',
    level: 'A2',
    title: 'Future: will vs be going to',
    pattern: 'will + V.1 (ตัดสินใจเดี๋ยวนั้น/อาสาช่วย) · am/is/are going to + V.1 (วางแผนไว้ก่อนแล้ว)',
    summary: 'แยกการใช้พูดถึงอนาคตให้เป็นธรรมชาติ: อาสาทันทีใช้ will แต่ถ้าวางแผนตั้งใจไว้ก่อนแล้วใช้ going to',
    tip: 'เห็นก้อนเมฆดำครึ้ม (มีหลักฐานตรงหน้า) ใช้ It is going to rain!',
    example: 'I will help you carry that. / We are going to launch in May.',
    th: 'เดี๋ยวฉันช่วยถือนะ / พวกเราวางแผนจะเปิดตัวในเดือนพฤษภาคม',
    examples: [
      { hz: 'I will send you the link right now.', py: 'ตัดสินใจอาสาทันที -> will', th: 'เดี๋ยวฉันส่งลิงก์ให้คุณตอนนี้เลย' },
      { hz: 'We are going to visit Tokyo next month.', py: 'วางแผนไว้ก่อนแล้ว -> going to', th: 'พวกเราวางแผนจะไปเที่ยวโตเกียวเดือนหน้า' }
    ],
    quiz: [
      { q: 'The phone is ringing — I ___ get it!', choices: ['will', 'going to', 'am'], answer: 0 },
      { q: 'We ___ expand our team next quarter (planned).', choices: ['are going to', 'will to', 'goes to'], answer: 0 }
    ]
  },
  {
    id: 'comparatives-superlatives',
    level: 'A2',
    title: 'Comparatives & Superlatives (การเปรียบเทียบ)',
    pattern: 'สั้นเติม -er / the -est · ยาวใช้ more / the most + adj.',
    summary: 'เปรียบเทียบตัวเลือก 2 สิ่งและที่สุดของกลุ่ม ใช้บ่อยมากในการวิเคราะห์ทางเลือกและรีวิว',
    tip: 'ระวังคำเปลี่ยนรูปพิเศษ: good → better → the best · bad → worse → the worst',
    example: 'This route is faster and more convenient.',
    th: 'เส้นทางนี้เร็วกว่าและสะดวกสบายกว่า',
    examples: [
      { hz: 'Taking the train is faster than driving.', py: 'faster than', th: 'นั่งรถไฟเร็วกว่าขับรถไป' },
      { hz: 'This is the most effective solution.', py: 'the most + คำยาว', th: 'นี่คือทางแก้ที่มีประสิทธิภาพที่สุด' }
    ],
    quiz: [
      { q: 'Option B is ___ expensive than Option A.', choices: ['more', 'most', 'much'], answer: 0 },
      { q: 'That was the ___ presentation of the day!', choices: ['best', 'better', 'good'], answer: 0 }
    ]
  },
  {
    id: 'passive-voice',
    level: 'B1',
    title: 'Passive Voice (ประธานถูกกระทำ · TOEIC Core)',
    pattern: 'Subject + be (is/was/has been) + V.3',
    summary: 'หัวใจหลักของอีเมลธุรกิจและข้อสอบ TOEIC เมื่อต้องการเน้น "งานหรือสิ่งของ" มากกว่าผู้กระทำ',
    tip: 'ตรวจดูว่าประธานทำกริยาเองได้ไหม เช่น The package (ส่งตัวเองไม่ได้) → was delivered.',
    example: 'The report has been approved by the manager.',
    th: 'รายงานได้รับการอนุมัติจากผู้จัดการเรียบร้อยแล้ว',
    examples: [
      { hz: 'The flight was delayed due to heavy fog.', py: 'was + V.3', th: 'เที่ยวบินถูกล่าช้าเนื่องจากหมอกลงจัด' },
      { hz: 'All guests are invited to the welcome dinner.', py: 'are + V.3', th: 'แขกทุกท่านได้รับเชิญร่วมงานเลี้ยงต้อนรับ' }
    ],
    quiz: [
      { q: 'The contract ___ signed yesterday afternoon.', choices: ['was', 'did', 'has'], answer: 0 },
      { q: 'Breakfast ___ served from 6:30 to 10:00 AM.', choices: ['is', 'are', 'does'], answer: 0 }
    ]
  },
  {
    id: 'reported-speech',
    level: 'B1',
    title: 'Reported Speech (การเล่าคำพูดต่อ)',
    pattern: 'She said (that) + ถอย Tense ลง 1 ขั้น (am → was, will → would)',
    summary: 'ใช้สรุปสิ่งที่ลูกค้าหรือเพื่อนร่วมทีมพูดไว้ในการประชุมก่อนหน้า',
    tip: 'told ต้องมีกรรมบุคคลตามหลังเสมอ (She told me...) ส่วน said ไม่ต้องมีกรรมบุคคลตามตรงๆ (She said that...)',
    example: 'He said that he would join the call at two.',
    th: 'เขาบอกว่าเขาจะเข้าร่วมสายตอนบ่ายสองโมง',
    examples: [
      { hz: 'Sarah said that she was busy with the audit.', py: 'is -> was', th: 'ซาร่าห์บอกว่าเธอกำลังยุ่งกับงานตรวจสอบบัญชี' },
      { hz: 'He told me that the client liked our idea.', py: 'told + บุคคล', th: 'เขาบอกฉันว่าลูกค้าชอบไอเดียของพวกเรา' }
    ],
    quiz: [
      { q: 'She ___ me that the file was ready.', choices: ['told', 'said', 'spoke'], answer: 0 },
      { q: 'Tom said he ___ call us back later.', choices: ['would', 'will', 'can'], answer: 0 }
    ]
  }
];
