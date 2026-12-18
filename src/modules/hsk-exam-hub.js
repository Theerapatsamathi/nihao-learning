// HSK 1–3 Mock Exam + HSKK Speaking Exam + Real-World Street Ear (Ambience + Speed) Studio
// Upgrades #tab-mock into a complete Exam & Real-World Readiness Hub.

import { startSmartVoiceCapture, hasSpeechRecognition } from '../features/speak-studio/speech.js';
import { scorePronunciation } from '../features/speak-studio/scoring.js';
import { evaluateSpeakingAudio } from './gcp-ai.js';

function startStreetAmbience(kind = 'cafe') {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return { stop() {} };
  let ctx;
  try { ctx = new Ctx(); } catch { return { stop() {} }; }
  try { ctx.resume?.(); } catch {}
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = kind === 'subway' ? 'lowpass' : 'bandpass';
  filter.frequency.value = kind === 'subway' ? 320 : 880;
  const gain = ctx.createGain();
  gain.gain.value = 0.16;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  return {
    stop() {
      try { src.stop(); } catch {}
      try { ctx.close(); } catch {}
    }
  };
}

export const HSK_MOCK_EXAMS = {
  hsk2: {
    id: 'hsk2',
    title: 'HSK 2 (ระดับต้น-กลาง · 300 คำ)',
    durationSec: 15 * 60,
    passScore: 120,
    maxScore: 200,
    questions: [
      { part: 'listening', audio: '我每天早上六点半起床，然后去跑步。', q: 'เขาทำอะไรหลังตื่นนอนตอนหกโมงครึ่ง?', options: ['กินข้าวเช้า', 'ออกไปวิ่ง', 'อาบน้ำแต่งตัว', 'อ่านหนังสือพิมพ์'], answer: 1, explain: '起床 (ตื่นนอน) → 然后去跑步 (จากนั้นไปวิ่ง)' },
      { part: 'listening', audio: '这件白衬衫虽然有点贵，但是质量非常好。', q: 'ผู้พูดคิดอย่างไรกับเสื้อเชิ้ตสีขาวตัวนี้?', options: ['ราคาถูกและดี', 'แพงไปเลยไม่ซื้อ', 'แพงนิดหน่อยแต่คุณภาพดีมาก', 'สีสวยแต่ไซส์เล็ก'], answer: 2, explain: '虽然有点贵，但是质量非常好 = ถึงจะแพงนิดหน่อย แต่คุณภาพดีมาก' },
      { part: 'listening', audio: '别找了，你的手机就在桌子上面，电脑旁边。', q: 'โทรศัพท์มือถือวางอยู่ที่ไหน?', options: ['ในกระเป๋า', 'บนเตียงนอน', 'บนโต๊ะ ข้างคอมพิวเตอร์', 'ใต้เก้าอี้'], answer: 2, explain: '桌子上面，电脑旁边 = บนโต๊ะ ข้างๆ คอมพิวเตอร์' },
      { part: 'listening', audio: '从这儿坐地铁去机场大概需要四十分钟。', q: 'นั่งรถไฟใต้ดินไปสนามบินใช้เวลาเท่าไร?', options: ['14 นาที', '20 นาที', '40 นาที', '1 ชั่วโมงครึ่ง'], answer: 2, explain: '四十分钟 (sìshí fēnzhōng) = 40 นาที' },
      { part: 'listening', audio: '服务员，这道菜太辣了，能给我一杯冰水吗？', q: 'ลูกค้าต้องการขออะไรจากพนักงาน?', options: ['ข้าวสวยเพิ่ม', 'น้ำเย็น 1 แก้ว', 'เมนูอาหาร', 'คิดเงินเลย'], answer: 1, explain: '太辣了 (เผ็ดเกินไป) → 一杯冰水 (น้ำเย็น 1 แก้ว)' },
      { part: 'reading', q: 'คุณอยากถามเพื่อนว่า "คุณเคยไปปักกิ่งไหม?" ข้อใดถูกต้องตามไวยากรณ์?', options: ['你去北京了？', '你去过北京吗？', '你在北京去吗？', '你去了过北京吗？'], answer: 1, explain: 'กริยา + 过 (guò) ใช้บอกประสบการณ์ที่ "เคย" ทำในอดีต → 你去过北京吗？' },
      { part: 'reading', q: 'เติมคำในช่องว่าง: 今天比昨天 ______ 冷。(วันนี้หนาวกว่าเมื่อวานอีก)', options: ['很', '太', '更', '最'], answer: 2, explain: 'ในประโยคเปรียบเทียบ A 比 B ห้ามใช้ 很 นำหน้าคำคุณศัพท์ ให้ใช้ 更 (ยิ่งกว่า) หรือ 得多' },
      { part: 'reading', q: '妹妹唱歌唱 ______ 非常好听。(น้องสาวร้องเพลงได้เพราะมาก)', options: ['的', '得', '地', '了'], answer: 1, explain: 'กริยา + 得 (de) + คำบอกระดับ/ผลการกระทำ (唱得非常好听)' },
      { part: 'reading', q: 'เรียงประโยคให้ถูกต้อง: [1. 已经] [2. 作业] [3. 做完了] [4. 我]', options: ['4-1-2-3 (我已经作业做完了)', '4-2-1-3 (我作业已经做完了)', '1-4-3-2', '2-3-4-1'], answer: 1, explain: 'โครงสร้างเน้นกรรมหรือเรื่องที่พูดถึง: 我作业已经做完了 (การบ้านฉันทำเสร็จเรียบร้อยแล้ว)' },
      { part: 'reading', q: 'คำว่า "便宜" (piányi) ตรงข้ามกับคำใด?', options: ['快 (เร็ว)', '远 (ไกล)', '贵 (แพง)', '忙 (ยุ่ง)'], answer: 2, explain: '便宜 = ราคาถูก ↔ 贵 (guì) = ราคาแพง' }
    ]
  },
  hsk3: {
    id: 'hsk3',
    title: 'HSK 3 (ระดับกลาง · 600 คำ + โครงสร้าง 把/被)',
    durationSec: 18 * 60,
    passScore: 180,
    maxScore: 300,
    questions: [
      { part: 'listening', audio: '外面快要下雨了，你出门的时候别忘了带伞。', q: 'ผู้พูดเตือนให้อีกฝ่ายทำอะไรก่อนออกจากบ้าน?', options: ['ปิดหน้าต่าง', 'พกร่มไปด้วย', 'ใส่เสื้อกันหนาว', 'ซื้อกาแฟ'], answer: 1, explain: '快要下雨了 (ฝนใกล้จะตกแล้ว) → 别忘了带伞 (อย่าลืมพกร่ม)' },
      { part: 'listening', audio: '小王，请把这份文件发给张经理，他下午开会要用。', q: 'ผู้จัดการจางต้องใช้เอกสารนี้เมื่อไร?', options: ['เช้าวันนี้', 'ตอนประชุมบ่ายนี้', 'พรุ่งนี้เช้า', 'วันศุกร์หน้า'], answer: 1, explain: '他下午开会要用 = เขาต้องใช้ในการประชุมช่วงบ่าย' },
      { part: 'listening', audio: '这家饭馆的烤鸭味道不错，就是周末人太多，得排队。', q: 'ข้อเสียของร้านอาหารนี้ในวันหยุดสุดสัปดาห์คืออะไร?', options: ['เป็ดย่างไม่อร่อย', 'ราคาแพงเกินไป', 'คนเยอะมาก ต้องต่อคิว', 'อยู่ไกลสถานีรถไฟ'], answer: 2, explain: '周末人太多，得排队 (děi páiduì = ต้องต่อคิว)' },
      { part: 'listening', audio: '请问，您想喝咖啡还是喝茶？—— 都可以，给我一杯热水就行。', q: 'สุดท้ายผู้ตอบเลือกดื่มอะไร?', options: ['กาแฟร้อน', 'ชาจีน', 'น้ำอุ่น/น้ำร้อน 1 แก้ว', 'น้ำผลไม้'], answer: 2, explain: '给我一杯热水就行 = ขอน้ำร้อนแก้วเดียวก็พอแล้ว' },
      { part: 'listening', audio: '我刚到北京两个星期，对这儿的环境还不太熟悉。', q: 'ทำไมผู้พูดถึงยังไม่ค่อยคุ้นเคยกับสภาพแวดล้อมที่นี่?', options: ['เพราะเพิ่งมาถึงปักกิ่งได้ 2 สัปดาห์', 'เพราะไม่ชอบอากาศหนาว', 'เพราะพูดภาษาจีนไม่ได้เลย', 'เพราะทำงานยุ่งทุกวัน'], answer: 0, explain: '刚到北京两个星期 = เพิ่งมาถึงปักกิ่งได้ 2 สัปดาห์ · 熟悉 (shúxī) = คุ้นเคย' },
      { part: 'reading', q: 'เลือกประโยคโครงสร้าง "把" ที่ถูกต้องตามหลักไวยากรณ์จีน:', options: ['我把那本书看完了。', '我看完了把那本书。', '把我看完了那本书。', '我把看完了那本书。'], answer: 0, explain: 'โครงสร้าง ประธาน + 把 + กรรมชี้เฉพาะ + กริยา + ส่วนเสริมผลลัพธ์ → 我把那本书看完了。' },
      { part: 'reading', q: 'แยกคำสับสน: "คุณอยากกินข้าว หรือ กินก๋วยเตี๋ยว?" (ประโยคคำถาม) ต้องใช้คำใด?', options: ['或者 (huòzhě)', '还是 (háishì)', '而且 (érqiě)', '虽然 (suīrán)'], answer: 1, explain: '还是 ใช้ในประโยคคำถามให้เลือก ส่วน 或者 ใช้ในประโยคบอกเล่า' },
      { part: 'reading', q: '我的蛋糕 ______ 弟弟吃光了！(เค้กของฉันถูกน้องชายกินจนเกลี้ยงเลย!)', options: ['把', '被', '跟', '向'], answer: 1, explain: 'โครงสร้างกรรมถูกกระทำ (Passive): สิ่งที่ถูกกระทำ + 被 (bèi) + ผู้กระทำ + กริยา + ผลลัพธ์' },
      { part: 'reading', q: '他一边听音乐，______ 做饭。(เขาฟังเพลงไปพลาง ทำกับข้าวไปพลาง)', options: ['一边', '一起', '一下', '一直'], answer: 0, explain: 'โครงสร้างทำ 2 กิจกรรมพร้อมกัน: 一边... 一边...' },
      { part: 'reading', q: 'แม้แต่งานจะยุ่งมาก แต่เขาก็ยังเรียนภาษาจีนทุกวัน: ______ 工作很忙，他还是每天学中文。', options: ['因为', '虽然', '如果', '不但'], answer: 1, explain: '虽然...，但是/还是... = ถึงแม้ว่า... แต่ก็ยัง...' }
    ]
  },
  hsk4: {
    id: 'hsk4',
    title: 'HSK 4 (ระดับกลาง-สูง · 1,200 คำ + โครงสร้างทางการ)',
    durationSec: 20 * 60,
    passScore: 180,
    maxScore: 300,
    questions: [
      { part: 'listening', audio: '本来我们打算周末去爬山，可是天气预报说有大雨，只好改天再去。', q: 'ทำไมพวกเขาถึงต้องเปลี่ยนแผนการไปปีนเขา?', options: ['เพราะเพื่อนไม่ว่าง', 'เพราะพยากรณ์อากาศบอกว่าจะมีฝนตกหนัก', 'เพราะตั๋วรถไฟหมด', 'เพราะต้องทำงานล่วงเวลา'], answer: 1, explain: '天气预报说有大雨，只好改天再去 = พยากรณ์อากาศบอกว่ามีฝนตกหนัก จึงจำต้องเปลี่ยนเป็นวันอื่น', vocabHz: '本来', vocabPy: 'běnlái', vocabTh: 'เดิมที' },
      { part: 'listening', audio: '这份计划书整体不错，不过第三部分的数据还需要再确认一下。', q: 'ผู้พูดต้องการให้แก้ไขส่วนไหนของแผนงานฉบับนี้?', options: ['เขียนใหม่ทั้งหมด', 'ตรวจสอบข้อมูลในส่วนที่ 3 อีกครั้ง', 'เปลี่ยนปกรายงาน', 'แปลเป็นภาษาอังกฤษ'], answer: 1, explain: '第三部分的数据还需要再确认一下 = ข้อมูลในส่วนที่ 3 ยังต้องยืนยันตรวจสอบอีกครั้ง', vocabHz: '确认', vocabPy: 'quèrèn', vocabTh: 'ยืนยัน/ตรวจสอบ' },
      { part: 'listening', audio: '不管遇到多大的困难，只要不放弃，就一定能找到解决的办法。', q: 'ใจความสำคัญที่ผู้พูดต้องการสื่อคืออะไร?', options: ['ปัญหานี้แก้ไขไม่ได้', 'ขอแค่ไม่ยอมแพ้ ย่อมหาทางออกเจอแน่นอน', 'ควรขอความช่วยเหลือจากหัวหน้าทันที', 'ควรพักผ่อนก่อนค่อยทำต่อ'], answer: 1, explain: '不管...只要不放弃，就一定能找到解决的办法 = ไม่ว่าจะเจออุปสรรคใหญ่แค่ไหน ขอแค่ไม่ยอมแพ้ต้องหาทางแก้ได้แน่นอน', vocabHz: '放弃', vocabPy: 'fàngqì', vocabTh: 'ยอมแพ้/ละทิ้ง' },
      { part: 'listening', audio: '这家餐厅不但环境安静，而且服务态度也让人非常满意。', q: 'ลูกค้าประทับใจอะไรในร้านอาหารแห่งนี้?', options: ['ราคาถูกที่สุดในย่านนี้', 'บรรยากาศเงียบสงบและบริการน่าประทับใจมาก', 'อยู่ใกล้สนามบิน', 'มีดนตรีสดเล่นเสียงดัง'], answer: 1, explain: '不但环境安静，而且服务态度也让人非常满意 = ไม่เพียงบรรยากาศเงียบสงบ ท่าทีการบริการยังน่าพอใจมากด้วย', vocabHz: '满意', vocabPy: 'mǎnyì', vocabTh: 'พึงพอใจ' },
      { part: 'listening', audio: '不好意思，航班因为大雾推迟了一个小时起飞。', q: 'เกิดอะไรขึ้นกับเที่ยวบินนี้?', options: ['บินถึงก่อนเวลา 1 ชั่วโมง', 'เลื่อนเวลาบินออกไป 1 ชั่วโมงเพราะหมอกลงจัด', 'ยกเลิกเที่ยวบินถาวร', 'เปลี่ยนประตูขึ้นเครื่อง'], answer: 1, explain: '因为大雾推迟了一个小时 = เลื่อนเวลาออกไป 1 ชั่วโมงเพราะหมอกหนา', vocabHz: '推迟', vocabPy: 'tuīchí', vocabTh: 'เลื่อนเวลาออกไป' },
      { part: 'reading', q: 'เลือกคำเชื่อมที่ถูกต้อง: ______ 明天天气怎么样，运动会都会按时举行。(ไม่ว่าพรุ่งนี้อากาศจะเป็นอย่างไร งานกีฬาก็จะจัดตรงเวลา)', options: ['既然 (ในเมื่อ)', '无论 (ไม่ว่า)', '由于 (เนื่องจาก)', '否则 (มิฉะนั้น)'], answer: 1, explain: 'โครงสร้าง 无论 / 不管 ... 都 ... = ไม่ว่า... ก็ล้วน...', vocabHz: '无论', vocabPy: 'wúlùn', vocabTh: 'ไม่ว่า...' },
      { part: 'reading', q: 'แยกคำสับสน HSK 4: 经过三个月的努力，他 ______ 通过了这次考试。(หลังจากพยายามมา 3 เดือน ในที่สุดเขาก็สอบผ่าน)', options: ['刚才', '终于', '忽然', '顺便'], answer: 1, explain: '终于 (zhōngyú) ใช้กับผลลัพธ์ที่รอคอยหรือทุ่มเทพยายามมานานจนสำเร็จ', vocabHz: '终于', vocabPy: 'zhōngyú', vocabTh: 'ในที่สุด' },
      { part: 'reading', q: 'เติมคำให้สมบูรณ์: 学外语不能着急，得慢慢 ______ 经验。(เรียนภาษาต่างประเทศใจร้อนไม่ได้ ต้องค่อยๆ สั่งสมประสบการณ์)', options: ['积累 (สะสม/สั่งสม)', '减少 (ลดลง)', '反对 (คัดค้าน)', '浪费 (สิ้นเปลือง)'], answer: 0, explain: '积累经验 (jīlěi jīngyàn) เป็นคำคู่ Collocation มาตรฐาน แปลว่า สั่งสมประสบการณ์', vocabHz: '积累', vocabPy: 'jīlěi', vocabTh: 'สะสม/สั่งสม' },
      { part: 'reading', q: 'เรียงลำดับตรรกะประโยค: [A. 因此深受年轻人欢迎] [B. 这款手机不仅价格合理] [C. 而且拍照效果非常出色]', options: ['B - C - A', 'A - B - C', 'C - A - B', 'B - A - C'], answer: 0, explain: '不仅...(B) + 而且...(C) + 因此...(A ดังนั้นจึงได้รับความนิยมมาก)', vocabHz: '因此', vocabPy: 'yīncǐ', vocabTh: 'ดังนั้นจึง' },
      { part: 'reading', q: '阅读理解: 「真正的朋友不一定每天见面，但在你需要帮助的时候，他总会第一时间出现。」ข้อความนี้หมายความว่าอย่างไร?', options: ['เพื่อนแท้ต้องเจอกันทุกวัน', 'เพื่อนแท้ไม่จำเป็นต้องเจอกันทุกวัน แต่พร้อมปรากฏตัวทันทีเมื่อเราต้องการความช่วยเหลือ', 'ไม่ควรขอความช่วยเหลือจากเพื่อน', 'เพื่อนที่อยู่ไกลกันคบไม่ได้นาน'], answer: 1, explain: '不一定每天见面 (ไม่จำเป็นต้องเจอทุกวัน) + 需要帮助的时候总会第一时间出现 (โผล่มาเป็นคนแรกเสมอเมื่อต้องการความช่วยเหลือ)', vocabHz: '出现', vocabPy: 'chūxiàn', vocabTh: 'ปรากฏตัว' }
    ]
  }
};

export const HSK4_WRITING_SCRAMBLE = [
  {
    id: 'scr-1',
    tokens: ['请', '把', '桌子上的', '笔记本电脑', '拿过来'],
    answer: '请把桌子上的笔记本电脑拿过来',
    py: 'Qǐng bǎ zhuōzi shàng de bǐjìběn diànnǎo ná guòlái.',
    th: 'กรุณาหยิบโน้ตบุ๊กที่อยู่บนโต๊ะมาทางนี้หน่อย',
    grammarTip: 'โครงสร้าง 把: 请 + 把 + กรรมชี้เฉพาะ (桌子上的笔记本电脑) + กริยาบอกทิศทาง (拿过来)'
  },
  {
    id: 'scr-2',
    tokens: ['那本小说', '被', '姐姐', '借走了'],
    answer: '那本小说被姐姐借走了',
    py: 'Nà běn xiǎoshuō bèi jiějie jiè zǒu le.',
    th: 'นิยายเล่มนั้นถูกพี่สาวยืมไปแล้ว',
    grammarTip: 'โครงสร้างกรรมถูกกระทำ: สิ่งที่ถูกกระทำ (那本小说) + 被 + ผู้กระทำ (姐姐) + กริยาผลลัพธ์ (借走了)'
  },
  {
    id: 'scr-3',
    tokens: ['他', '不但', '会说中文', '而且', '说得很流利'],
    answer: '他不但会说中文而且说得很流利',
    py: 'Tā búdàn huì shuō Zhōngwén, érqiě shuō de hěn liúlì.',
    th: 'เขาไม่เพียงพูดภาษาจีนเป็น แต่ยังพูดได้คล่องมากอีกด้วย',
    grammarTip: 'โครงสร้างขั้นกว่า: ประธาน + 不但 (ไม่เพียงแต่) ... + 而且 (แต่ยัง) ...'
  },
  {
    id: 'scr-4',
    tokens: ['无论', '多忙', '她每天', '都坚持', '运动'],
    answer: '无论多忙她每天都坚持运动',
    py: 'Wúlùn duō máng, tā měitiān dōu jiānchí yùndòng.',
    th: 'ไม่ว่าจะยุ่งแค่ไหน เธอก็ยืนหยัดออกกำลังกายทุกวัน',
    grammarTip: 'โครงสร้าง 无论 ... 都 ... (ไม่ว่า... ก็ล้วน...)'
  }
];

export const HSK4_PICTURE_PROMPTS = [
  {
    id: 'pic-1',
    sceneEmoji: '🌧️☔🏃',
    sceneDesc: 'ภาพคนกำลังกางร่มวิ่งฝ่าสายฝนไปสถานีรถไฟใต้ดิน',
    keyword: '突然',
    keywordPy: 'tūrán',
    keywordTh: 'จู่ๆ / กะทันหัน',
    minChars: 6,
    sampleHz: '外面突然下起了大雨，他只好跑着去地铁站。',
    samplePy: 'Wàimiàn tūrán xià qǐ le dàyǔ, tā zhǐhǎo pǎozhe qù dìtiězhàn.',
    sampleTh: 'ข้างนอกจู่ๆ ฝนก็ตกลงมาอย่างหนัก เขาเลยจำต้องวิ่งไปสถานีรถไฟใต้ดิน'
  },
  {
    id: 'pic-2',
    sceneEmoji: '👩‍💻☕📚',
    sceneDesc: 'ภาพนักศึกษากำลังดื่มกาแฟอ่านหนังสือเตรียมสอบในห้องสมุด',
    keyword: '认真',
    keywordPy: 'rènzhēn',
    keywordTh: 'ตั้งใจ / จริงจัง',
    minChars: 6,
    sampleHz: '她在图书馆里非常认真地复习中文。',
    samplePy: 'Tā zài túshūguǎn lǐ fēicháng rènzhēn de fùxí Zhōngwén.',
    sampleTh: 'เธอทบทวนภาษาจีนในห้องสมุดอย่างตั้งใจมาก'
  },
  {
    id: 'pic-3',
    sceneEmoji: '✈️🧳📸',
    sceneDesc: 'ภาพเพื่อนสองคนลากกระเป๋าเดินทางถ่ายรูปคู่กันที่สนามบินปักกิ่ง',
    keyword: '兴奋',
    keywordPy: 'xīngfèn',
    keywordTh: 'ตื่นเต้นดีใจ',
    minChars: 6,
    sampleHz: '第一次去北京旅游，他们觉得特别兴奋。',
    samplePy: 'Dì yī cì qù Běijīng lǚyóu, tāmen juéde tèbié xīngfèn.',
    sampleTh: 'ไปเที่ยวปักกิ่งเป็นครั้งแรก พวกเขารู้สึกตื่นเต้นเป็นพิเศษ'
  }
];

export function gradeHskPictureWritingOffline(userText, promptObj) {
  const raw = String(userText || '').trim();
  const hanziOnly = raw.replace(/[^\u4e00-\u9fff]/g, '');
  const kw = promptObj?.keyword || '';
  const hasKeyword = kw ? raw.includes(kw) : true;
  if (!hanziOnly.length) {
    return {
      overallScore: 0,
      hasKeyword: false,
      feedback: 'กรุณาพิมพ์ประโยคเป็นตัวอักษรจีนอย่างน้อย 1 ประโยคครับ',
      correctedText: promptObj?.sampleHz || '',
      naturalUpgrade: promptObj?.sampleHz || ''
    };
  }
  let score = hasKeyword ? 65 : 25;
  if (hanziOnly.length >= (promptObj?.minChars || 6)) score += 20;
  else score += Math.round((hanziOnly.length / Math.max(1, promptObj?.minChars || 6)) * 15);
  if (/[。！？!?]$/.test(raw) || hanziOnly.length >= 10) score += 10;
  if (/[的得地了着过在把被]/.test(hanziOnly)) score += 5;
  score = Math.min(100, score);

  const feedback = !hasKeyword
    ? `อย่าลืมใช้คำบังคับ "${kw}" (${promptObj?.keywordTh || ''}) ในประโยคด้วยนะครับ เพื่อให้ได้คะแนนเต็มพาร์ท 书写`
    : score >= 85
      ? `ยอดเยี่ยม! ใช้คำว่า "${kw}" ได้ครบถ้วนและความยาวประโยคเหมาะสมตามเกณฑ์ HSK 4 Part 3`
      : `ใช้คำบังคับ "${kw}" ถูกต้องแล้ว ลองขยายรายละเอียดสถานที่หรือความรู้สึกเพิ่มอีกนิดจะได้คะแนนเต็ม!`;

  return {
    overallScore: score,
    hasKeyword,
    feedback,
    correctedText: promptObj?.sampleHz || raw,
    naturalUpgrade: promptObj?.sampleHz || raw
  };
}

export const HSKK_SPEAKING_TASKS = [
  {
    id: 'repeat-1',
    part: 'Part 1 · ฟังแล้วพูดซ้ำตามทันที (听后重复)',
    hz: '我周末常跟朋友一起去超市买水果。',
    py: 'Wǒ zhōumò cháng gēn péngyou yìqǐ qù chāoshì mǎi shuǐguǒ.',
    th: 'สุดสัปดาห์ฉันมักไปซูเปอร์มาร์เก็ตซื้อผลไม้กับเพื่อน',
    listenAllowed: true
  },
  {
    id: 'repeat-2',
    part: 'Part 1 · ฟังแล้วพูดซ้ำตามทันที (听后重复)',
    hz: '请问，从这儿到地铁站怎么走？',
    py: 'Qǐngwèn, cóng zhèr dào dìtiězhàn zěnme zǒu?',
    th: 'ขอถามหน่อยครับ จากตรงนี้ไปสถานีรถไฟใต้ดินเดินไปยังไง?',
    listenAllowed: true
  },
  {
    id: 'qa-1',
    part: 'Part 2 · ตอบคำถามปากเปล่าสั้นๆ (回答问题)',
    promptHz: '你平时最喜欢吃什么中国菜？为什么？',
    promptPy: 'Nǐ píngshí zuì xǐhuan chī shénme Zhōngguócài? Wèishénme?',
    promptTh: 'ปกติคุณชอบกินอาหารจีนอะไรมากที่สุด? เพราะอะไร?',
    sampleHz: '我最喜欢吃北京烤鸭和火锅，因为非常好吃！',
    samplePy: 'Wǒ zuì xǐhuan chī Běijīng kǎoyā hé huǒguō, yīnwèi fēicháng hǎochī!',
    listenAllowed: true
  },
  {
    id: 'qa-2',
    part: 'Part 2 · ตอบคำถามปากเปล่าสั้นๆ (回答问题)',
    promptHz: '你学习中文多长时间了？觉得难不难？',
    promptPy: 'Nǐ xuéxí Zhōngwén duō cháng shíjiān le? Juéde nán bu nán?',
    promptTh: 'คุณเรียนภาษาจีนมานานแค่ไหนแล้ว? รู้สึกว่ายากไหม?',
    sampleHz: '我学习中文两个月了，虽然汉字有点儿难，但是很有意思。',
    samplePy: 'Wǒ xuéxí Zhōngwén liǎng ge yuè le, suīrán Hànzì yǒudiǎnr nán, dànshì hěn yǒuyìsi.',
    listenAllowed: true
  }
];

export const REALWORLD_STREET_ITEMS = [
  {
    scene: '🧋 ร้านชานมคิวยาวในเซี่ยงไฮ้',
    noise: 'cafe',
    hz: '您好，您的二十八号珍珠奶茶好了，拿好慢走！',
    py: 'Nínhǎo, nín de èrshíbā hào zhēnzhū nǎichá hǎo le, ná hǎo màn zǒu!',
    q: 'พนักงานเรียกคิวหมายเลขเท่าไรให้มารับชานมไข่มุก?',
    options: ['คิวที่ 18', 'คิวที่ 28', 'คิวที่ 38', 'คิวที่ 82'],
    answer: 1
  },
  {
    scene: '🚇 ประกาศบนรถไฟใต้ดินปักกิ่ง',
    noise: 'subway',
    hz: '下一站是天安门东站，下车的乘客请从左边车门下车。',
    py: 'Xià yí zhàn shì Tiān’ānmén Dōng zhàn, xiàchē de chéngkè qǐng cóng zuǒbiān chēmén xiàchē.',
    q: 'ผู้โดยสารที่จะลงสถานีถัดไปต้องออกทางประตูฝั่งไหน?',
    options: ['ประตูฝั่งซ้าย (左边)', 'ประตูฝั่งขวา (右边)', 'ประตูหน้าขบวน', 'ยังไม่ต้องลง รถไม่จอด'],
    answer: 0
  },
  {
    scene: '🥟 ร้านเสี่ยวหลงเปาตอนเที่ยง',
    noise: 'cafe',
    hz: '一共四十五块，您扫桌上的二维码付钱就可以。',
    py: 'Yígòng sìshíwǔ kuài, nín sǎo zhuō shàng de èrwéimǎ fùqián jiù kěyǐ.',
    q: 'ค่าอาหารทั้งหมดเท่าไร และต้องจ่ายเงินอย่างไร?',
    options: ['15 หยวน จ่ายเงินสดที่เคาน์เตอร์', '45 หยวน สแกน QR Code บนโต๊ะได้เลย', '54 หยวน รูดบัตรเครดิตเท่านั้น', '40 หยวน จ่ายตอนออกจากร้าน'],
    answer: 1
  },
  {
    scene: '🚕 คนขับแท็กซี่คุยเรื่องเส้นทาง',
    noise: 'subway',
    hz: '前面那条路堵车，咱们走右边这条路吧，快十分钟！',
    py: 'Qiánmiàn nà tiáo lù dǔchē, zánmen zǒu yòubiān zhè tiáo lù ba, kuài shí fēnzhōng!',
    q: 'ทำไมคนขับแท็กซี่ถึงชวนเลี้ยวไปทางเส้นขวาแทน?',
    options: ['เพราะแวะเติมน้ำมัน', 'เพราะทางข้างหน้ารถติด เส้นขวาเร็วกว่า 10 นาที', 'เพราะถนนข้างหน้าปิดซ่อม', 'เพราะค่าทางด่วนถูกกว่า'],
    answer: 1
  }
];

export function scoreExamAnswers(questions = [], answers = [], maxScore = 200) {
  const perQuestion = questions.length > 0 ? maxScore / questions.length : 10;
  let listenPts = 0;
  let readPts = 0;
  const missed = [];
  questions.forEach((q, idx) => {
    if (answers[idx] === q.answer) {
      if (q.part === 'listening') listenPts += perQuestion;
      else readPts += perQuestion;
    } else {
      missed.push({ num: idx + 1, ...q, chosen: answers[idx] });
    }
  });
  return {
    listenPts: Math.round(listenPts),
    readPts: Math.round(readPts),
    total: Math.round(listenPts + readPts),
    missed
  };
}

export function mountUpgradedMockExamHub(core) {
  if (!core || typeof document === 'undefined') return null;

  const ui = {
    hubTab: 'written', // 'written' (HSK 1/2/3) | 'hskk' (Speaking Exam) | 'street' (Real-World Street Ear)
    levelId: 'hsk1',
    active: false,
    finished: false,
    idx: 0,
    timeLeft: 900,
    timerId: null,
    answers: [],
    // HSKK state
    hskkIdx: 0,
    hskkListening: false,
    hskkBusyAi: false,
    hskkResults: new Array(HSKK_SPEAKING_TASKS.length).fill(null),
    // Street Ear state
    streetSpeed: 1.15,
    streetNoiseOn: true,
    streetIdx: 0,
    streetPicked: null,
    streetScore: 0,
    // HSK 4 Writing (书写) state
    writePart: 'scramble', // 'scramble' | 'picture'
    scrIdx: 0,
    scrPlaced: [],
    scrChecked: null,
    picIdx: 0,
    picText: '',
    picBusy: false,
    picReport: null
  };

  let recCtrl = null;
  let ambienceCtrl = null;

  const stopAllTimersAndAudio = () => {
    if (ui.timerId) { clearInterval(ui.timerId); ui.timerId = null; }
    if (recCtrl) { try { recCtrl.stop(); } catch {} recCtrl = null; }
    if (ambienceCtrl) { try { ambienceCtrl.stop(); } catch {} ambienceCtrl = null; }
    ui.hskkListening = false;
  };

  const getActiveWrittenConfig = () => {
    if (ui.levelId === 'hsk2') return HSK_MOCK_EXAMS.hsk2;
    if (ui.levelId === 'hsk3') return HSK_MOCK_EXAMS.hsk3;
    if (ui.levelId === 'hsk4') return HSK_MOCK_EXAMS.hsk4;
    const hsk1Qs = core.data?.PRO?.hsk1MockExam || [];
    return {
      id: 'hsk1',
      title: 'HSK 1 (พื้นฐาน · 150 คำ · 20 ข้อ)',
      durationSec: 15 * 60,
      passScore: 120,
      maxScore: 200,
      questions: hsk1Qs
    };
  };

  const fmtClock = (sec) => {
    const s = Math.max(0, Number(sec) || 0);
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  };

  function render() {
    const host = document.getElementById('mock-content');
    if (!host) return;
    const esc = core.escapeHtml;

    const topNav = `
      <div class="card-panel" style="margin-bottom:14px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div>
          <strong style="font-size:15px">🎓 ศูนย์สอบวัดระดับ HSK 1–4 · พาร์ทเขียน AI (书写) · สอบพูด HSKK</strong>
          <div style="font-size:12px;color:var(--sys-label-2)">ครบทั้งสนามสอบข้อเขียน HSK 1–4, พาร์ทเขียนเรียงคำ & แต่งประโยคจากรูปตรวจด้วย AI, สอบพูด HSKK และด่านฟังเสียงร้านค้าจริง</div>
        </div>
        <div class="segmented-control" role="group">
          <button type="button" class="${ui.hubTab === 'written' ? 'active' : ''}" data-mhub="written">📝 สอบ HSK 1–4</button>
          <button type="button" class="${ui.hubTab === 'writing' ? 'active' : ''}" data-mhub="writing">✍️ พาร์ทเขียน 书写 (AI)</button>
          <button type="button" class="${ui.hubTab === 'hskk' ? 'active' : ''}" data-mhub="hskk">🎙️ สอบพูด HSKK</button>
          <button type="button" class="${ui.hubTab === 'street' ? 'active' : ''}" data-mhub="street">🚇 ฟังเสียงร้านค้าจริง</button>
        </div>
      </div>
    `;

    let body = '';

    if (ui.hubTab === 'written') {
      const cfg = getActiveWrittenConfig();
      const qs = cfg.questions;

      if (!ui.active && !ui.finished) {
        body = `
          <div class="card-panel" style="max-width:760px;margin:0 auto;padding:26px 24px">
            <h2 style="font-size:21px;margin:0 0 6px">เลือกสนามสอบจำลองมาตรฐาน HSK</h2>
            <p style="color:var(--sys-label-2);margin:0 0 16px;font-size:13.5px">จับเวลาจริง แยกคะแนนพาร์ทฟัง (Listening) และพาร์ทอ่าน/ไวยากรณ์ (Reading) พร้อมเฉลยละเอียดทุกข้อ</p>
            <div class="py-mode-cards" style="margin-bottom:18px">
              ${['hsk1', 'hsk2', 'hsk3', 'hsk4'].map((id) => {
                const c = id === 'hsk1'
                  ? { title: 'HSK 1 (พื้นฐาน · 150 คำ)', sub: 'เวลา 15 นาที · เกณฑ์ผ่าน 120/200' }
                  : id === 'hsk2'
                    ? { title: 'HSK 2 (ต้น-กลาง · 300 คำ)', sub: 'เวลา 15 นาที · เกณฑ์ผ่าน 120/200 (过 / 比 / 得)' }
                    : id === 'hsk3'
                      ? { title: 'HSK 3 (ระดับกลาง · 600 คำ)', sub: 'เวลา 18 นาที · เกณฑ์ผ่าน 180/300 (把 / 被 / 还是)' }
                      : { title: '🔥 HSK 4 (กลาง-สูง · 1,200 คำ)', sub: 'เวลา 20 นาที · เกณฑ์ผ่าน 180/300 (无论 / 不仅…而且 / 终于)' };
                return `
                  <button type="button" class="py-mode-card ${ui.levelId === id ? 'active' : ''}" data-mlvl="${id}">
                    <b>${c.title}</b>
                    <small>${c.sub}</small>
                  </button>
                `;
              }).join('')}
            </div>
            <div style="text-align:center">
              <button type="button" class="btn-primary" id="mock-start-btn" style="padding:11px 24px;font-size:15px">
                ▶ เริ่มทำข้อสอบ ${esc(cfg.id.toUpperCase())} (จับเวลา ${fmtClock(cfg.durationSec)})
              </button>
            </div>
          </div>
        `;
      } else if (ui.finished) {
        const res = scoreExamAnswers(qs, ui.answers, cfg.maxScore);
        const passed = res.total >= cfg.passScore;
        body = `
          <div class="card-panel" style="max-width:760px;margin:0 auto">
            <div style="text-align:center">
              <span class="day-pill">${passed ? `PASSED · สอบผ่าน ${cfg.id.toUpperCase()} ✓` : 'NOT PASSED · ทบทวนจุดพลาดแล้วลองใหม่'}</span>
              <h2 style="font-size:26px;margin:10px 0 4px">คะแนนรวม ${res.total} / ${cfg.maxScore}</h2>
              <p style="color:var(--sys-label-2);margin:0">เกณฑ์สอบผ่านคือ ${cfg.passScore} / ${cfg.maxScore} คะแนน</p>
            </div>
            <div class="mock-score-grid">
              <div class="mock-score-box"><span>Part 1 · การฟัง</span><strong class="tabular-nums">${res.listenPts}</strong></div>
              <div class="mock-score-box"><span>Part 2 · การอ่าน/ไวยากรณ์</span><strong class="tabular-nums">${res.readPts}</strong></div>
              <div class="mock-score-box"><span>ผลประเมิน</span><strong style="color:${passed ? 'var(--sys-green-text)' : 'var(--sys-red-text)'}">${passed ? 'ผ่านเกณฑ์ ✓' : 'ยังไม่ผ่าน'}</strong></div>
            </div>
            ${res.missed.length ? `
              <h3 style="font-size:15px;margin:0 0 10px">🔍 วิเคราะห์ข้อที่พลาด (${res.missed.length} ข้อ)</h3>
              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:18px">
                ${res.missed.map((m) => `
                  <div class="info-box" style="margin:0">
                    <strong>ข้อ ${m.num} (${m.part === 'listening' ? 'การฟัง' : 'การอ่าน'}): ${esc(m.q)}</strong>
                    <div>เฉลย: <b>${esc(m.options[m.answer])}</b> · ${esc(m.explain)}</div>
                  </div>
                `).join('')}
              </div>
            ` : `<p style="text-align:center;color:var(--sys-green-text);font-weight:700">สุดยอด! ตอบถูกครบทุกข้อเต็ม ${cfg.maxScore} คะแนน!</p>`}
            <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap">
              ${res.missed.length ? `<button type="button" class="btn-secondary" id="mock-send-fsrs">⭐ ส่งข้อที่พลาดเข้า FSRS ทันที (${res.missed.length})</button>` : ''}
              <button type="button" class="btn-primary" id="mock-back-setup">เลือกสนามสอบอื่น / สอบใหม่</button>
            </div>
          </div>
        `;
      } else {
        const q = qs[ui.idx];
        const chosen = ui.answers[ui.idx];
        body = `
          <div class="card-panel" style="max-width:740px;margin:0 auto">
            <div class="drill-topbar">
              <span><b>${esc(cfg.id.toUpperCase())}</b> · ${q.part === 'listening' ? 'Part 1 การฟัง' : 'Part 2 การอ่าน/ไวยากรณ์'} · ข้อ ${ui.idx + 1}/${qs.length}</span>
              <span class="streak-badge tabular-nums">⏱️ <b id="mock-clock">${fmtClock(ui.timeLeft)}</b></span>
            </div>
            <h3 style="font-size:17px;margin:0 0 12px">${esc(q.q)}</h3>
            ${q.part === 'listening' ? `<button type="button" class="btn-primary" id="mock-play-audio" style="margin-bottom:14px">🔊 ฟังเสียงข้อสอบ</button>` : ''}
            <div class="drill-options" style="grid-template-columns:1fr">
              ${q.options.map((opt, idx) => `
                <button type="button" class="drill-opt ${chosen === idx ? 'selected' : ''}" style="text-align:left;${chosen === idx ? 'border-color:var(--sys-accent);background:var(--sys-accent-tint);color:var(--sys-accent-text)' : ''}" data-mopt="${idx}">
                  ${idx + 1}. ${esc(opt)}
                </button>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px">
              <button type="button" class="btn-secondary" id="mock-prev" ${ui.idx === 0 ? 'disabled' : ''}>← ข้อก่อนหน้า</button>
              ${ui.idx + 1 === qs.length
                ? `<button type="button" class="btn-primary" id="mock-submit">ส่งกระดาษคำตอบ →</button>`
                : `<button type="button" class="btn-primary" id="mock-next">ข้อถัดไป →</button>`}
            </div>
          </div>
        `;
      }
    } else if (ui.hubTab === 'hskk') {
      const task = HSKK_SPEAKING_TASKS[ui.hskkIdx];
      const curRes = ui.hskkResults[ui.hskkIdx];
      const canMic = hasSpeechRecognition();
      const targetRefHz = task.hz || task.sampleHz;
      const targetRefPy = task.py || task.samplePy;

      body = `
        <div class="card-panel" style="max-width:780px;margin:0 auto">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px">
            <div>
              <span class="nav-badge">${esc(task.part)}</span>
              <h3 style="margin:6px 0 2px">ข้อที่ ${ui.hskkIdx + 1} / ${HSKK_SPEAKING_TASKS.length} · สอบพูด HSKK ระดับต้น (口试)</h3>
            </div>
            <div style="display:flex;gap:6px">
              ${HSKK_SPEAKING_TASKS.map((_, i) => `
                <button type="button" class="filter-pill ${ui.hskkIdx === i ? 'active' : ''}" data-hskk-i="${i}">
                  ข้อ ${i + 1} ${ui.hskkResults[i] ? `(${ui.hskkResults[i].score}%)` : ''}
                </button>
              `).join('')}
            </div>
          </div>

          <div class="py-lab-target-box" style="text-align:center;margin-bottom:12px">
            ${task.hz ? `
              <div style="font-size:13px;color:var(--sys-label-2)">กดฟังต้นฉบับ แล้วอัดเสียงพูดซ้ำให้คล่องและถูกวรรณยุกต์</div>
              <div class="hanzi-font" style="font-size:26px;font-weight:700;margin-top:4px">${esc(task.hz)}</div>
              <div style="font-size:15px;color:var(--sys-accent-text)">${esc(task.py)}</div>
              <div style="font-size:13px;color:var(--sys-label-2)">${esc(task.th)}</div>
            ` : `
              <div style="font-size:13px;color:var(--sys-label-2)">ฟังคำถามกรรมการ แล้วพูดตอบเป็นภาษาจีนในแบบของคุณเอง (หรือดูแนวคำตอบด้านล่าง)</div>
              <div class="hanzi-font" style="font-size:24px;font-weight:700;margin-top:4px">❓ ${esc(task.promptHz)}</div>
              <div style="font-size:14.5px;color:var(--sys-accent-text)">${esc(task.promptPy)}</div>
              <div style="font-size:13px;color:var(--sys-label-2)">(${esc(task.promptTh)})</div>
              <div style="margin-top:6px;padding:8px;border-radius:10px;background:var(--sys-surface);font-size:12.5px">
                💡 แนวคำตอบตัวอย่าง: <b class="hanzi-font">${esc(task.sampleHz)}</b> · <span>${esc(task.samplePy)}</span>
              </div>
            `}

            <div class="py-lab-actions" style="margin-top:10px">
              <button type="button" class="btn-secondary" id="hskk-listen-btn">🔊 ฟังเสียงกรรมการ</button>
              ${canMic ? `
                <button type="button" class="mic-btn ${ui.hskkListening ? 'listening' : ''}" id="hskk-mic-btn" ${ui.hskkBusyAi ? 'disabled' : ''}>
                  ${ui.hskkBusyAi ? '🤖 กรรมการ AI กำลังให้คะแนน...' : (ui.hskkListening ? '⏹️ กำลังอัดคำตอบ... แตะเพื่อส่ง' : '🎙️ กดอัดเสียงสอบพูด')}
                </button>
              ` : ''}
            </div>
          </div>

          ${curRes ? `
            <div class="py-result-card ${curRes.score >= 70 ? 'is-pass' : 'is-fail'}">
              <div class="py-result-head">
                <strong>คะแนนสอบพูดข้อนี้: ${curRes.score} / 100 ${curRes.score >= 70 ? '(ผ่านเกณฑ์ HSKK ✓)' : '(ลองอัดแก้ตัวเพิ่มคะแนนได้)'}</strong>
                <span>${esc(curRes.source)}</span>
              </div>
              ${curRes.heard ? `<div style="font-size:13px;margin-bottom:4px">ประโยคที่ได้ยิน: <b class="hanzi-font">${esc(curRes.heard)}</b></div>` : ''}
              <div style="font-size:13px;color:var(--sys-label-2)">💬 <b>คอมเมนต์กรรมการ:</b> ${esc(curRes.tip)}</div>
            </div>
          ` : ''}
        </div>
      `;

      // preload audio
      core.preloadSpeech?.([task.hz || task.promptHz, targetRefHz]);
    } else if (ui.hubTab === 'writing') {
      const scrItem = HSK4_WRITING_SCRAMBLE[ui.scrIdx % HSK4_WRITING_SCRAMBLE.length];
      const picItem = HSK4_PICTURE_PROMPTS[ui.picIdx % HSK4_PICTURE_PROMPTS.length];
      const placedSet = new Set(ui.scrPlaced);
      const shuffledIdx = scrItem.tokens.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % 11) - ((b * 7 + 3) % 11));

      body = `
        <div class="card-panel" style="max-width:800px;margin:0 auto">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">
            <div>
              <span class="nav-badge">HSK 3–4 · Part 3 การเขียน (书写)</span>
              <h3 style="margin:6px 0 2px">ฝึกพาร์ทเขียนข้อสอบจริง: เรียงคำซับซ้อน & ดูภาพแต่งประโยคตรวจด้วย AI</h3>
            </div>
            <div class="segmented-control" role="group">
              <button type="button" class="${ui.writePart === 'scramble' ? 'active' : ''}" data-wpart="scramble">🧩 ส่วนที่ 1: เรียงคำเป็นประโยค</button>
              <button type="button" class="${ui.writePart === 'picture' ? 'active' : ''}" data-wpart="picture">🖼️ ส่วนที่ 2: ดูภาพแต่งประโยค (AI)</button>
            </div>
          </div>

          ${ui.writePart === 'scramble' ? `
            <div class="py-lab-target-box" style="margin-bottom:12px">
              <div style="font-size:13px;color:var(--sys-label-2)">ข้อ ${(ui.scrIdx % HSK4_WRITING_SCRAMBLE.length) + 1}/${HSK4_WRITING_SCRAMBLE.length} · แตะกลุ่มคำด้านล่างเพื่อเรียงเป็นประโยคที่ถูกหลักไวยากรณ์ HSK 4</div>
              <div style="min-height:54px;padding:12px;margin-top:8px;border-radius:12px;border:1.5px dashed var(--sys-border,#cbd5e1);display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:center">
                ${ui.scrPlaced.length
                  ? ui.scrPlaced.map((ti, pos) => `<button type="button" class="filter-pill active hanzi-font" style="font-size:18px" data-scr-rem="${pos}">${esc(scrItem.tokens[ti])}</button>`).join('')
                  : '<span style="color:var(--sys-label-2);font-size:13px">แตะคำศัพท์ด้านล่างมาวางเรียงตรงนี้...</span>'}
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px">
                ${shuffledIdx.map((ti) => `
                  <button type="button" class="btn-secondary hanzi-font" style="font-size:17px" data-scr-add="${ti}" ${placedSet.has(ti) ? 'disabled' : ''}>
                    ${esc(scrItem.tokens[ti])}
                  </button>
                `).join('')}
              </div>
              <div style="display:flex;gap:8px;justify-content:center;margin-top:14px">
                <button type="button" class="btn-secondary" id="scr-clear-btn">↺ ล้างใหม่</button>
                <button type="button" class="btn-primary" id="scr-check-btn" ${ui.scrPlaced.length === scrItem.tokens.length ? '' : 'disabled'}>✅ ตรวจการเรียงประโยค</button>
                <button type="button" class="btn-secondary" id="scr-next-btn">ข้อถัดไป →</button>
              </div>
            </div>
            ${ui.scrChecked !== null ? `
              <div class="py-result-card ${ui.scrChecked ? 'is-pass' : 'is-fail'}">
                <strong>${ui.scrChecked ? '✅ เรียงประโยคถูกต้องสมบูรณ์! (+15 XP)' : '❌ ลำดับคำยังไม่ตรงตามโครงสร้างจีน'}</strong>
                <div class="hanzi-font" style="font-size:20px;font-weight:700;margin-top:4px">${esc(scrItem.answer)}</div>
                <div style="font-size:13.5px;color:var(--sys-accent-text)">${esc(scrItem.py)} · ${esc(scrItem.th)}</div>
                <div style="font-size:12.5px;color:var(--sys-label-2);margin-top:4px">💡 ${esc(scrItem.grammarTip)}</div>
              </div>
            ` : ''}
          ` : `
            <div class="py-lab-target-box" style="margin-bottom:12px;text-align:center">
              <div style="font-size:42px;line-height:1.2">${picItem.sceneEmoji}</div>
              <div style="font-size:13.5px;color:var(--sys-label-2);margin-top:4px">${esc(picItem.sceneDesc)}</div>
              <div style="margin-top:8px;display:inline-block;padding:6px 14px;border-radius:999px;background:var(--sys-accent-tint,rgba(37,99,235,.1));font-size:15px">
                คำบังคับที่ต้องใช้: <b class="hanzi-font" style="font-size:20px">${esc(picItem.keyword)}</b> (${esc(picItem.keywordPy)} · ${esc(picItem.keywordTh)})
              </div>
              <textarea id="hsk4-pic-input" class="vb-search hanzi-font" rows="3" style="width:100%;font-size:18px;margin-top:12px" placeholder="พิมพ์ประโยคภาษาจีนจากภาพโดยมีคำว่า ${esc(picItem.keyword)} ...">${esc(ui.picText)}</textarea>
              <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">
                <button type="button" class="btn-primary" id="hsk4-pic-grade" ${ui.picBusy ? 'disabled' : ''}>
                  ${ui.picBusy ? '🤖 กรรมการ Vertex AI กำลังตรวจ...' : '✨ ส่งตรวจให้คะแนน HSK 4 (AI + Rubric)'}
                </button>
                <button type="button" class="btn-secondary" id="hsk4-pic-speak">🔊 ฟังประโยคตัวอย่าง</button>
                <button type="button" class="btn-secondary" id="hsk4-pic-next">เปลี่ยนโจทย์รูปภาพ →</button>
              </div>
            </div>
            ${ui.picReport ? `
              <div class="py-result-card ${ui.picReport.overallScore >= 70 ? 'is-pass' : 'is-fail'}">
                <div class="py-result-head">
                  <strong>คะแนนพาร์ทเขียน HSK 4: ${ui.picReport.overallScore} / 100 ${ui.picReport.overallScore >= 70 ? '(ผ่านเกณฑ์ดีมาก ✓)' : '(ปรับปรุงตามคำแนะนำด้านล่าง)'}</strong>
                  <span>${esc(ui.picReport.source || 'HSK 4 Examiner')}</span>
                </div>
                <div style="font-size:13.5px;margin-top:4px">${esc(ui.picReport.feedback)}</div>
                <div style="margin-top:6px;font-size:13.5px">✅ <b>ประโยคที่ถูกต้อง:</b> <span class="hanzi-font">${esc(ui.picReport.correctedText)}</span></div>
                <div style="margin-top:4px;font-size:13.5px">🌟 <b>สำนวนระดับ HSK 4 เต็มร้อย:</b> <span class="hanzi-font">${esc(ui.picReport.naturalUpgrade)}</span></div>
              </div>
            ` : ''}
          `}
        </div>
      `;
    } else {
      // Real-World Street Ear (Speed + Background Cafe/Subway Ambience)
      const item = REALWORLD_STREET_ITEMS[ui.streetIdx % REALWORLD_STREET_ITEMS.length];
      body = `
        <div class="card-panel" style="max-width:760px;margin:0 auto">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
            <div>
              <span class="nav-badge">${esc(item.scene)}</span>
              <h3 style="margin:6px 0 2px">ฝึกหูฟังคนจีนพูดเร็ว + เสียงบรรยากาศจริง (${(ui.streetIdx % REALWORLD_STREET_ITEMS.length) + 1}/${REALWORLD_STREET_ITEMS.length})</h3>
            </div>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              ${[0.9, 1.15, 1.3].map((spd) => `
                <button type="button" class="filter-pill ${ui.streetSpeed === spd ? 'active' : ''}" data-st-spd="${spd}">
                  ${spd === 0.9 ? '🐢 0.9x ชัด' : spd === 1.15 ? '🚶 1.15x คนจริง' : '⚡ 1.3x รัวเร็ว'}
                </button>
              `).join('')}
              <button type="button" class="filter-pill ${ui.streetNoiseOn ? 'active' : ''}" id="st-noise-toggle">
                ${ui.streetNoiseOn ? '🔊 เสียงบรรยากาศร้าน/รถไฟ: เปิด' : '🔇 เสียงบรรยากาศ: ปิด'}
              </button>
            </div>
          </div>

          <div class="py-lab-target-box" style="text-align:center;margin-bottom:12px">
            <button type="button" class="btn-primary" id="st-play-btn" style="padding:12px 24px;font-size:15px;align-self:center">
              🔊 กดฟังสถานการณ์จริง (${ui.streetSpeed}x ${ui.streetNoiseOn ? '+ เสียงจอแจ' : ''})
            </button>
            <h4 style="margin:8px 0 4px;font-size:16px">${esc(item.q)}</h4>
          </div>

          <div class="drill-options" style="grid-template-columns:1fr 1fr">
            ${item.options.map((opt, idx) => {
              const answered = ui.streetPicked !== null;
              let cls = 'drill-opt';
              if (answered) {
                if (idx === item.answer) cls += ' correct';
                else if (idx === ui.streetPicked) cls += ' wrong';
              }
              return `<button type="button" class="${cls}" data-st-opt="${idx}" ${answered ? 'disabled' : ''}>${esc(opt)}</button>`;
            }).join('')}
          </div>

          ${ui.streetPicked !== null ? `
            <div class="py-result-card ${ui.streetPicked === item.answer ? 'is-pass' : 'is-fail'}" style="margin-top:12px">
              <div style="font-weight:700;margin-bottom:4px">${ui.streetPicked === item.answer ? '✓ จับใจความแม่นมาก!' : '✗ ลองดูสคริปต์เฉลยแล้วกดฟังซ้ำดูนะ'}</div>
              <div class="hanzi-font" style="font-size:18px;font-weight:700">${esc(item.hz)}</div>
              <div style="font-size:13px;color:var(--sys-accent-text)">${esc(item.py)}</div>
              <div style="margin-top:8px;text-align:right">
                <button type="button" class="btn-primary" id="st-next-btn">ด่านถัดไป →</button>
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }

    host.innerHTML = topNav + body;

    // Hub tab switch
    host.querySelectorAll('[data-mhub]').forEach((b) => {
      b.addEventListener('click', () => {
        stopAllTimersAndAudio();
        ui.hubTab = b.dataset.mhub;
        render();
      });
    });

    // Written HSK events
    host.querySelectorAll('[data-mlvl]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.levelId = b.dataset.mlvl;
        render();
      });
    });
    document.getElementById('mock-start-btn')?.addEventListener('click', () => {
      stopAllTimersAndAudio();
      const cfg = getActiveWrittenConfig();
      ui.active = true;
      ui.finished = false;
      ui.idx = 0;
      ui.timeLeft = cfg.durationSec;
      ui.answers = new Array(cfg.questions.length).fill(null);
      core.preloadSpeech?.(cfg.questions.filter((q) => q.audio).slice(0, 4).map((q) => q.audio));
      ui.timerId = setInterval(() => {
        ui.timeLeft--;
        const clk = document.getElementById('mock-clock');
        if (clk) clk.textContent = fmtClock(ui.timeLeft);
        if (ui.timeLeft <= 0) finishWrittenExam();
      }, 1000);
      render();
    });

    const finishWrittenExam = () => {
      stopAllTimersAndAudio();
      const cfg = getActiveWrittenConfig();
      ui.active = false;
      ui.finished = true;
      const res = scoreExamAnswers(cfg.questions, ui.answers, cfg.maxScore);
      if (res.total >= cfg.passScore) {
        core.addXp?.(120, `สอบผ่าน ${cfg.id.toUpperCase()} Mock Exam (${res.total}/${cfg.maxScore})!`);
        core.spawnConfetti?.(30);
      }
      render();
    };

    document.getElementById('mock-back-setup')?.addEventListener('click', () => {
      ui.active = false;
      ui.finished = false;
      render();
    });
    document.getElementById('mock-send-fsrs')?.addEventListener('click', () => {
      const cfg = getActiveWrittenConfig();
      const res = scoreExamAnswers(cfg.questions, ui.answers, cfg.maxScore);
      let count = 0;
      for (const m of res.missed) {
        const hz = m.vocabHz || m.audio || m.options?.[m.answer] || '';
        if (hz) {
          core.recordMistake?.({
            id: `mock-${cfg.id}-${m.num}`,
            hz: String(hz).slice(0, 24),
            py: m.vocabPy || '',
            th: m.vocabTh || m.explain || '',
            source: `${cfg.id.toUpperCase()} Mock Exam`
          });
          count++;
        }
      }
      core.showToast?.(`ส่งจุดพลาด ${count} ข้อเข้าสมุดทบทวน & FSRS เรียบร้อย! ⭐`, '+10 XP');
      core.addXp?.(10, 'mock-mistakes-to-fsrs');
    });
    document.getElementById('mock-play-audio')?.addEventListener('click', () => {
      const cfg = getActiveWrittenConfig();
      const q = cfg.questions[ui.idx];
      if (q?.audio) core.speak(q.audio);
    });
    host.querySelectorAll('[data-mopt]').forEach((b) => {
      b.addEventListener('click', () => {
        const cfg = getActiveWrittenConfig();
        const pickedIdx = ui.idx;
        ui.answers[pickedIdx] = Number(b.dataset.mopt);
        render();
        if (pickedIdx + 1 < cfg.questions.length) {
          setTimeout(() => {
            if (!ui.active || ui.finished || ui.idx !== pickedIdx) return;
            ui.idx++;
            const nextQ = cfg.questions[ui.idx];
            if (nextQ?.audio) {
              core.preloadSpeech?.([nextQ.audio]);
              core.speak(nextQ.audio);
            }
            render();
          }, 280);
        }
      });
    });
    document.getElementById('mock-prev')?.addEventListener('click', () => { ui.idx--; render(); });
    document.getElementById('mock-next')?.addEventListener('click', () => {
      ui.idx++;
      const cfg = getActiveWrittenConfig();
      const q = cfg.questions[ui.idx];
      if (q?.audio) core.preloadSpeech?.([q.audio]);
      render();
    });
    document.getElementById('mock-submit')?.addEventListener('click', finishWrittenExam);

    // HSKK Speaking events
    host.querySelectorAll('[data-hskk-i]').forEach((b) => {
      b.addEventListener('click', () => {
        stopAllTimersAndAudio();
        ui.hskkIdx = Number(b.dataset.hskkI) || 0;
        render();
      });
    });
    document.getElementById('hskk-listen-btn')?.addEventListener('click', () => {
      const task = HSKK_SPEAKING_TASKS[ui.hskkIdx];
      core.speak(task.hz || task.promptHz);
    });
    document.getElementById('hskk-mic-btn')?.addEventListener('click', () => {
      if (ui.hskkListening) {
        stopAllTimersAndAudio();
        render();
        return;
      }
      const task = HSKK_SPEAKING_TASKS[ui.hskkIdx];
      const refHz = task.hz || task.sampleHz;
      const refPy = task.py || task.samplePy;
      stopAllTimersAndAudio();
      core.stopSpeech?.();
      ui.hskkListening = true;
      render();

      recCtrl = startSmartVoiceCapture({
        lang: 'zh-CN',
        maxDurationMs: 10000,
        silenceStopMs: 1300,
        onComplete: async ({ transcript, audioBlob }) => {
          ui.hskkListening = false;
          ui.hskkBusyAi = Boolean(audioBlob);
          render();

          let graded = null;
          if (audioBlob) {
            try {
              const aiRes = await evaluateSpeakingAudio({
                audioBlob,
                targetHz: refHz,
                targetPy: refPy,
                targetTh: task.th || task.promptTh,
                context: task.part,
                mode: 'exam'
              });
              if (aiRes?.evaluation) {
                graded = {
                  score: Number(aiRes.evaluation.overallScore) || 75,
                  heard: aiRes.evaluation.heardHz || transcript || '',
                  tip: `${aiRes.evaluation.toneFeedback || ''} ${aiRes.evaluation.tip || ''}`.trim(),
                  source: 'Gemini HSKK Examiner'
                };
              }
            } catch { /* fallback to local */ }
          }
          if (!graded) {
            const local = scorePronunciation(refHz, refPy, transcript || '');
            graded = {
              score: local.score,
              heard: transcript || '',
              tip: local.score >= 75 ? 'ออกเสียงและจังหวะประโยคชัดเจนดีมาก!' : 'พยายามเก็บพยางค์ให้ครบและเน้นวรรณยุกต์ท้ายประโยคเพิ่มอีกนิดครับ',
              source: 'ตรวจพยางค์อัตโนมัติ'
            };
          }
          ui.hskkBusyAi = false;
          ui.hskkResults[ui.hskkIdx] = graded;
          if (graded.score >= 70) {
            core.playChime?.('ok');
            core.addXp?.(20, 'สอบพูด HSKK');
          } else {
            core.playChime?.('err');
          }
          render();
        },
        onError: (msg) => {
          ui.hskkListening = false;
          ui.hskkBusyAi = false;
          core.showToast?.(msg, 'MIC');
          render();
        }
      });
    });

    // Street Ear events
    host.querySelectorAll('[data-st-spd]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.streetSpeed = Number(b.dataset.stSpd) || 1.15;
        render();
      });
    });
    document.getElementById('st-noise-toggle')?.addEventListener('click', () => {
      ui.streetNoiseOn = !ui.streetNoiseOn;
      render();
    });
    document.getElementById('st-play-btn')?.addEventListener('click', () => {
      const item = REALWORLD_STREET_ITEMS[ui.streetIdx % REALWORLD_STREET_ITEMS.length];
      if (ambienceCtrl) { ambienceCtrl.stop(); ambienceCtrl = null; }
      if (ui.streetNoiseOn) ambienceCtrl = startStreetAmbience(item.noise);
      const prev = core.state.rate;
      core.state.rate = ui.streetSpeed;
      core.speak(item.hz, () => {
        core.state.rate = prev;
        if (ambienceCtrl) { ambienceCtrl.stop(); ambienceCtrl = null; }
      });
    });
    host.querySelectorAll('[data-st-opt]').forEach((b) => {
      b.addEventListener('click', () => {
        if (ui.streetPicked !== null) return;
        const item = REALWORLD_STREET_ITEMS[ui.streetIdx % REALWORLD_STREET_ITEMS.length];
        ui.streetPicked = Number(b.dataset.stOpt);
        if (ui.streetPicked === item.answer) {
          ui.streetScore++;
          core.playChime?.('ok');
          core.addXp?.(8, 'ฝึกหูฟังเสียงร้านค้าจริง');
        } else {
          core.playChime?.('err');
        }
        render();
      });
    });
    document.getElementById('st-next-btn')?.addEventListener('click', () => {
      ui.streetIdx++;
      ui.streetPicked = null;
      render();
    });

    // HSK 4 Writing (书写) events
    host.querySelectorAll('[data-wpart]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.writePart = b.dataset.wpart;
        render();
      });
    });
    host.querySelectorAll('[data-scr-add]').forEach((b) => {
      b.addEventListener('click', () => {
        const ti = Number(b.dataset.scrAdd);
        if (!ui.scrPlaced.includes(ti)) ui.scrPlaced.push(ti);
        ui.scrChecked = null;
        render();
      });
    });
    host.querySelectorAll('[data-scr-rem]').forEach((b) => {
      b.addEventListener('click', () => {
        ui.scrPlaced.splice(Number(b.dataset.scrRem), 1);
        ui.scrChecked = null;
        render();
      });
    });
    document.getElementById('scr-clear-btn')?.addEventListener('click', () => {
      ui.scrPlaced = [];
      ui.scrChecked = null;
      render();
    });
    document.getElementById('scr-check-btn')?.addEventListener('click', () => {
      const scrItem = HSK4_WRITING_SCRAMBLE[ui.scrIdx % HSK4_WRITING_SCRAMBLE.length];
      const joined = ui.scrPlaced.map((ti) => scrItem.tokens[ti]).join('');
      ui.scrChecked = joined === scrItem.answer;
      if (ui.scrChecked) {
        core.playChime?.('ok');
        core.addXp?.(15, 'hsk4-scramble');
        core.speak(scrItem.answer);
      } else {
        core.playChime?.('err');
      }
      render();
    });
    document.getElementById('scr-next-btn')?.addEventListener('click', () => {
      ui.scrIdx++;
      ui.scrPlaced = [];
      ui.scrChecked = null;
      render();
    });

    document.getElementById('hsk4-pic-speak')?.addEventListener('click', () => {
      const picItem = HSK4_PICTURE_PROMPTS[ui.picIdx % HSK4_PICTURE_PROMPTS.length];
      core.speak(picItem.sampleHz);
    });
    document.getElementById('hsk4-pic-next')?.addEventListener('click', () => {
      ui.picIdx++;
      ui.picText = '';
      ui.picReport = null;
      render();
    });
    document.getElementById('hsk4-pic-grade')?.addEventListener('click', async () => {
      const picItem = HSK4_PICTURE_PROMPTS[ui.picIdx % HSK4_PICTURE_PROMPTS.length];
      ui.picText = document.getElementById('hsk4-pic-input')?.value || '';
      const localRep = gradeHskPictureWritingOffline(ui.picText, picItem);
      if (!ui.picText.trim()) {
        ui.picReport = { ...localRep, source: 'Offline Rubric' };
        render();
        return;
      }
      ui.picBusy = true;
      render();
      let finalRep = { ...localRep, source: 'HSK 4 Offline Rubric' };
      try {
        const res = await core.api('/api/ai/speak', {
          mode: 'writing',
          prompt: `HSK 4 看图写句 (${picItem.sceneDesc}) ต้องใช้คำว่า "${picItem.keyword}"`,
          text: ui.picText
        });
        if (res.ok && res.data?.report) {
          const r = res.data.report;
          const kwBonus = ui.picText.includes(picItem.keyword) ? r.overallScore : Math.min(55, r.overallScore);
          finalRep = {
            overallScore: kwBonus,
            feedback: ui.picText.includes(picItem.keyword)
              ? r.summary
              : `⚠️ ยังไม่ได้ใส่คำบังคับ "${picItem.keyword}" — ${r.summary}`,
            correctedText: r.correctedText || picItem.sampleHz,
            naturalUpgrade: r.naturalUpgrade || picItem.sampleHz,
            source: 'Vertex AI HSK 4 Examiner'
          };
        }
      } catch { /* fallback to offline rubric */ }
      ui.picBusy = false;
      ui.picReport = finalRep;
      if (finalRep.overallScore >= 70) {
        core.playChime?.('ok');
        core.addXp?.(25, 'hsk4-picture-writing');
      } else {
        core.playChime?.('err');
      }
      render();
    });
  }

  core.on?.('tab', ({ tabId }) => {
    if (tabId === 'mock') render();
    else stopAllTimersAndAudio();
  });

  return { render, stop: stopAllTimersAndAudio };
}
