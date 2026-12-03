// Zero-Setup Live AI Voice Call Studio 2.0 (Cloud Run Vertex Gemini Audio + Cloud Chirp 3 HD Voices)
// - Works immediately with ZERO user API key configuration!
// - 6 Authentic Personas with distinct Female / Male HD Chinese voices
// - Hands-free continuous turn-taking with Smart Voice Capture & 16-bar live equalizer
// - Interactive Subtitles (Hanzi Normal / Blur-for-Listening / Hide, Pinyin toggle, Thai toggle)
// - Dynamic 2-level Lifesaver Cheat-Sheet ("โพยช่วยตอบ") updated every turn + Post-Call Summary Report

import { startSmartVoiceCapture, addToReviewQueue } from '../speak-studio/speech.js';
import { sendLiveVoiceCallTurn, summarizeLiveVoiceCall } from '../../modules/gcp-ai.js';
import {
  getActiveWeakMemory,
  recordAiWeakItem,
  recordAiMasteredUtterance,
  buildWeakWordsPayload
} from '../../modules/ai-memory.js';

export const GEMINI_KEY_STORAGE = 'nihao_gemini_api_key';
const DEFAULT_GEMINI_KEY = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) || '';

export function getSavedGeminiKey() {
  try {
    const saved = (localStorage.getItem(GEMINI_KEY_STORAGE) || '').trim();
    return saved || DEFAULT_GEMINI_KEY;
  } catch {
    return DEFAULT_GEMINI_KEY;
  }
}

export function setSavedGeminiKey(key) {
  try {
    const clean = String(key || '').trim();
    if (clean) localStorage.setItem(GEMINI_KEY_STORAGE, clean);
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch { /* ignore */ }
}

export const LIVE_CALL_ROLES = [
  {
    id: 'tutor',
    emoji: '👩‍🏫',
    voice: 'female',
    title: 'ครูหลิน · ครูจีนใจดี (林老师)',
    desc: 'คุยได้ทั้งจีนและไทย ถามคำศัพท์ได้ตลอด ช่วยเกลาประโยคและวรรณยุกต์แบบอบอุ่น',
    system: 'You are Teacher Lin (林老师), a warm, encouraging Mandarin Chinese tutor for a Thai learner (HSK 1-3). Keep replies natural, friendly, and 1-2 short sentences, ending with an easy question so the learner keeps talking.',
    greeting: {
      hz: '你好！我是林老师。今天想聊什么呢？你今天过得怎么样？',
      py: 'Nǐ hǎo! Wǒ shì Lín lǎoshī. Jīntiān xiǎng liáo shénme ne? Nǐ jīntiān guò de zěnmeyàng?',
      th: 'สวัสดีค่ะ! ครูชื่อครูหลินนะ วันนี้อยากคุยเรื่องอะไรดีคะ? วันนี้เป็นยังไงบ้าง?'
    },
    initialHints: [
      { level: 'ง่าย (HSK 1)', hz: '林老师好！我今天很好，我想练习说中文。', py: 'Lín lǎoshī hǎo! Wǒ jīntiān hěn hǎo, wǒ xiǎng liànxí shuō Zhōngwén.', th: 'สวัสดีครับ/ค่ะครูหลิน! วันนี้สบายดี อยากฝึกพูดภาษาจีนครับ/ค่ะ' },
      { level: 'ธรรมชาติ', hz: '今天有点累，但是很高兴跟老师聊天！', py: 'Jīntiān yǒudiǎn lèi, dànshì hěn gāoxìng gēn lǎoshī liáotiān!', th: 'วันนี้เหนื่อยนิดหน่อย แต่ดีใจที่ได้คุยกับครูครับ/ค่ะ!' }
    ],
    offlineFallbacks: [
      {
        replyHz: '太棒了！你平时喜欢喝咖啡还是喝茶呢？',
        replyPy: 'Tài bàng le! Nǐ píngshí xǐhuan hē kāfēi háishì hē chá ne?',
        replyTh: 'เยี่ยมเลยค่ะ! ปกติชอบดื่มกาแฟหรือดื่มชาคะ?',
        coachTip: 'ออกเสียงชัดเจนดีมาก! ลองตอบด้วยโครงสร้าง 我喜欢喝... (ฉันชอบดื่ม...) ดูนะคะ',
        hints: [
          { level: 'ง่าย', hz: '我喜欢喝茶，也喜欢喝奶茶。', py: 'Wǒ xǐhuan hē chá, yě xǐhuan hē nǎichá.', th: 'ฉันชอบดื่มชา และชอบดื่มชานมด้วย' },
          { level: 'ธรรมชาติ', hz: '我每天早上都喝一杯冰咖啡。', py: 'Wǒ měitiān zǎoshang dōu hē yì bēi bīng kāfēi.', th: 'ฉันดื่มกาแฟเย็นวันละแก้วทุกเช้าเลย' }
        ]
      },
      {
        replyHz: '我也是！周末你打算去哪里玩儿？',
        replyPy: 'Wǒ yě shì! Zhōumò nǐ dǎsuàn qù nǎlǐ wánr?',
        replyTh: 'ครูก็เหมือนกันเลย! สุดสัปดาห์นี้วางแผนไปเที่ยวไหนคะ?',
        coachTip: 'เก่งมากค่ะ! คำว่า 周末 (zhōumò) แปลว่าวันหยุดสุดสัปดาห์',
        hints: [
          { level: 'ง่าย', hz: '周末我想在家休息，看中国电影。', py: 'Zhōumò wǒ xiǎng zài jiā xiūxi, kàn Zhōngguó diànyǐng.', th: 'สุดสัปดาห์อยากพักผ่อนอยู่บ้าน ดูหนังจีน' },
          { level: 'ธรรมชาติ', hz: '我打算跟朋友一起去吃火锅！', py: 'Wǒ dǎsuàn gēn péngyou yìqǐ qù chī huǒguō!', th: 'วางแผนจะไปกินหม้อไฟกับเพื่อน!' }
        ]
      }
    ]
  },
  {
    id: 'cafe',
    emoji: '🧋',
    voice: 'female',
    title: 'น้องเสี่ยวเหม่ย · ร้านชานมเซี่ยงไฮ้ (小美)',
    desc: 'ซ้อมสั่งชานม เลือกความหวาน/น้ำแข็ง ถามเมนูแนะนำ และจ่ายเงินสแกน QR',
    system: 'You are Xiaomei (小美), a cheerful bubble tea barista in Shanghai. Speak natural HSK 1-2 Mandarin. Take the customer order, ask about cup size, sweetness (半糖/少糖), ice (少冰/去冰), and state the price in yuan.',
    greeting: {
      hz: '欢迎光临！请问今天想喝点什么？我们的茉莉奶绿很受欢迎哦！',
      py: 'Huānyíng guānglín! Qǐngwèn jīntiān xiǎng hē diǎn shénme? Wǒmen de mòlì nǎilǜ hěn shòu huānyíng o!',
      th: 'ยินดีต้อนรับค่ะ! วันนี้รับเครื่องดื่มอะไรดีคะ? ชานมมะลิของเราขายดีมากเลยนะ!'
    },
    initialHints: [
      { level: 'ง่าย (HSK 1)', hz: '我要一杯珍珠奶茶，谢谢。', py: 'Wǒ yào yì bēi zhēnzhū nǎichá, xièxie.', th: 'ขอชานมไข่มุก 1 แก้วครับ/ค่ะ ขอบคุณ' },
      { level: 'ธรรมชาติ', hz: '给我来一杯大杯的茉莉奶绿，少冰半糖。', py: 'Gěi wǒ lái yì bēi dàbēi de mòlì nǎilǜ, shǎobīng bàntáng.', th: 'ขอชานมมะลิแก้วใหญ่ 1 แก้ว น้ำแข็งน้อย หวานครึ่งเดียว' }
    ],
    offlineFallbacks: [
      {
        replyHz: '好的！请问要正常冰还是少冰？甜度要半糖吗？',
        replyPy: 'Hǎo de! Qǐngwèn yào zhèngcháng bīng háishì shǎobīng? Tiándù yào bàntáng ma?',
        replyTh: 'ได้เลยค่ะ! รับน้ำแข็งปกติหรือน้ำแข็งน้อยดีคะ? ความหวานเอาหวาน 50% ไหมคะ?',
        coachTip: 'จำศัพท์ร้านชานมจีนไว้ใช้จริงได้เลย: 少冰 (shǎobīng น้ำแข็งน้อย) · 半糖 (bàntáng หวาน 50%)',
        hints: [
          { level: 'ง่าย', hz: '要少冰，半糖，一共多少钱？', py: 'Yào shǎobīng, bàntáng, yígòng duōshao qián?', th: 'เอาน้ำแข็งน้อย หวานครึ่งเดียว ทั้งหมดกี่หยวน?' },
          { level: 'ธรรมชาติ', hz: '去冰微糖吧，可以用支付宝付钱吗？', py: 'Qùbīng wēitáng ba, kěyǐ yòng Zhīfùbǎo fùqián ma?', th: 'ไม่ใส่น้ำแข็ง หวานน้อยครับ จ่ายด้วย Alipay ได้ไหม?' }
        ]
      }
    ]
  },
  {
    id: 'taxi',
    emoji: '🚕',
    voice: 'male',
    title: 'ลุงหวัง · คนขับแท็กซี่ปักกิ่ง (王师傅)',
    desc: 'ซ้อมบอกสถานที่ปลายทาง ถามเวลารถติด บอกจอดตรงนี้ และจ่ายค่ารถ',
    system: 'You are Master Wang (王师傅), a friendly, talkative Beijing taxi driver. Speak clear HSK 1-2 Mandarin. Ask where the passenger is heading, chat warmly about whether it is their first time in China, and state the fare.',
    greeting: {
      hz: '你好！请系好安全带。咱们今天去哪儿啊？',
      py: 'Nǐ hǎo! Qǐng jì hǎo ānquándài. Zánmen jīntiān qù nǎr a?',
      th: 'สวัสดีครับ! รัดเข็มขัดนิรภัยด้วยนะ วันนี้เราจะไปที่ไหนกันครับ?'
    },
    initialHints: [
      { level: 'ง่าย (HSK 1)', hz: '师傅您好，我去北京机场，谢谢。', py: 'Shīfu nín hǎo, wǒ qù Běijīng jīchǎng, xièxie.', th: 'สวัสดีครับคุณลุง ผม/ฉันไปสนามบินปักกิ่ง ขอบคุณครับ/ค่ะ' },
      { level: 'ธรรมชาติ', hz: '王师傅，请带我去故宫，现在路上堵车吗？', py: 'Wáng shīfu, qǐng dài wǒ qù Gùgōng, xiànzài lùshang dǔchē ma?', th: 'ลุงหวัง ช่วยพาไปพระราชวังต้องห้ามหน่อย ตอนนี้รถติดไหมครับ?' }
    ],
    offlineFallbacks: [
      {
        replyHz: '好嘞，坐稳了！大概二十分钟就到。你是泰国人吗？中文说得真不错！',
        replyPy: 'Hǎo lēi, zuò wěn le! Dàgài èrshí fēnzhōng jiù dào. Nǐ shì Tàiguórén ma? Zhōngwén shuō de zhēn búcuò!',
        replyTh: 'จัดไป นั่งดีๆ นะ! ประมาณ 20 นาทีก็ถึงแล้ว คุณเป็นคนไทยเหรอ? พูดจีนเก่งจริงๆ!',
        coachTip: 'เวลามีคนจีนชม ให้ตอบถ่อมตัวแบบคนจีนว่า 哪里哪里，我还在学习 (ชมเกินไปแล้ว ยังเรียนอยู่เลย)!',
        hints: [
          { level: 'ง่าย', hz: '是的，我是泰国人，谢谢您！', py: 'Shì de, wǒ shì Tàiguórén, xièxie nín!', th: 'ใช่ครับ/ค่ะ ฉันเป็นคนไทย ขอบคุณมาก!' },
          { level: 'ธรรมชาติ', hz: '谢谢师傅！我是第一次来北京旅游。', py: 'Xièxie shīfu! Wǒ shì dì-yī cì lái Běijīng lǚyóu.', th: 'ขอบคุณครับลุง! นี่เป็นครั้งแรกที่มาเที่ยวปักกิ่งเลย' }
        ]
      }
    ]
  },
  {
    id: 'hotpot',
    emoji: '🥟',
    voice: 'male',
    title: 'เถ้าแก่จาง · ร้านเสี่ยวหลงเปา & หม้อไฟ (张老板)',
    desc: 'ซ้อมบอกจำนวนคน สั่งอาหาร บอกเผ็ดน้อย/ไม่ใส่ผักชี และเรียกเก็บเงิน',
    system: 'You are Boss Zhang (张老板), the welcoming owner of a Chinese dumpling & hotpot restaurant. Speak warm HSK 1-2 Mandarin. Ask how many guests, recommend dishes, ask about spice preference, and handle the bill.',
    greeting: {
      hz: '欢迎欢迎！请问几位啊？今天想吃火锅还是小笼包？',
      py: 'Huānyíng huānyíng! Qǐngwèn jǐ wèi a? Jīntiān xiǎng chī huǒguō háishì xiǎolóngbāo?',
      th: 'ยินดีต้อนรับครับ! มาทั้งหมดกี่ท่านครับ? วันนี้อยากทานหม้อไฟหรือเสี่ยวหลงเปาดี?'
    },
    initialHints: [
      { level: 'ง่าย (HSK 1)', hz: '我们两个人，想吃小笼包。', py: 'Wǒmen liǎng gè rén, xiǎng chī xiǎolóngbāo.', th: 'พวกเรามาสองคน อยากกินเสี่ยวหลงเปาครับ/ค่ะ' },
      { level: 'ธรรมชาติ', hz: '两位，我们要吃火锅，可以要微辣吗？', py: 'Liǎng wèi, wǒmen yào chī huǒguō, kěyǐ yào wēilà ma?', th: 'สองท่านครับ ขอทานหม้อไฟ ขอเผ็ดน้อยได้ไหมครับ?' }
    ],
    offlineFallbacks: [
      {
        replyHz: '没问题！两笼小笼包马上来，还要不要再来一碗酸辣汤？',
        replyPy: 'Méi wèntí! Liǎng lóng xiǎolóngbāo mǎshàng lái, hái yào bú yào zài lái yì wǎn suānlàtāng?',
        replyTh: 'ไม่มีปัญหา! เสี่ยวหลงเปา 2 เข่งมาเดี๋ยวนี้เลย รับซุปเสฉวนเพิ่มอีกสักถ้วยไหมครับ?',
        coachTip: 'คำว่า 不要香菜 (bú yào xiāngcài = ไม่ใส่ผักชี) และ 微辣 (wēilà = เผ็ดน้อย) ได้ใช้จริงที่จีนแน่นอน!',
        hints: [
          { level: 'ง่าย', hz: '好的，要一碗，不要太辣！', py: 'Hǎo de, yào yì wǎn, bú yào tài là!', th: 'ได้ครับ เอา 1 ถ้วย อย่าเผ็ดเกินไปนะ!' },
          { level: 'ธรรมชาติ', hz: '好呀，不要放香菜，谢谢老板！', py: 'Hǎo ya, bú yào fàng xiāngcài, xièxie lǎobǎn!', th: 'เอาเลยครับ ไม่ใส่ผักชีนะ ขอบคุณครับเถ้าแก่!' }
        ]
      }
    ]
  },
  {
    id: 'colleague',
    emoji: '💼',
    voice: 'female',
    title: 'เสี่ยวเฉิน · เพื่อนร่วมงานจีน (小陈 · HSK 2–3)',
    desc: 'ซ้อมคุยในออฟฟิศ ชวนกินข้าวมื้อเที่ยง ถามงาน และแลก WeChat',
    system: 'You are Xiaochen (小陈), a friendly Chinese coworker chatting during coffee break. Speak natural HSK 2-3 Mandarin. Chat about lunch plans, work, weekend hobbies, or exchanging WeChat.',
    greeting: {
      hz: '嗨，早上好！今天工作忙不忙？中午一起去吃饭吧！',
      py: 'Hāi, zǎoshang hǎo! Jīntiān gōngzuò máng bu máng? Zhōngwǔ yìqǐ qù chīfàn ba!',
      th: 'ไฮ อรุณสวัสดิ์จ้า! วันนี้งานยุ่งไหม? ตอนเที่ยงไปกินข้าวด้วยกันนะ!'
    },
    initialHints: [
      { level: 'ง่าย (HSK 1–2)', hz: '早上好！今天不太忙，中午吃什么好呢？', py: 'Zǎoshang hǎo! Jīntiān bú tài máng, zhōngwǔ chī shénme hǎo ne?', th: 'อรุณสวัสดิ์! วันนี้ไม่ค่อยยุ่ง ตอนเที่ยงกินอะไรดีล่ะ?' },
      { level: 'ธรรมชาติ', hz: '好主意！公司旁边新开了一家泰国菜，我们去试试吧！', py: 'Hǎo zhǔyi! Gōngsī pángbiān xīn kāi le yì jiā Tàiguócài, wǒmen qù shìshi ba!', th: 'ไอเดียดีเลย! ข้างบริษัทเพิ่งเปิดร้านอาหารไทยใหม่ ไปลองกันเถอะ!' }
    ],
    offlineFallbacks: [
      {
        replyHz: '好呀！那我们十二点在楼下见。对了，我加一下你的微信吧！',
        replyPy: 'Hǎo ya! Nà wǒmen shí’èr diǎn zài lóuxià jiàn. Duìle, wǒ jiā yíxià nǐ de Wēixìn ba!',
        replyTh: 'ดีเลย! งั้นเที่ยงตรงเจอกันชั้นล่างนะ อ้อ ขอแอด WeChat เธอหน่อยสิ!',
        coachTip: 'ประโยคขอแอด WeChat ยอดฮิต: 我扫你还是你扫我？ (ให้ฉันสแกนเธอ หรือเธอสแกนฉันดี?)',
        hints: [
          { level: 'ง่าย', hz: '好的，这是我的微信二维码！', py: 'Hǎo de, zhè shì wǒ de Wēixìn èrwéimǎ!', th: 'ได้เลย นี่คิวอาร์โค้ด WeChat ของฉัน!' },
          { level: 'ธรรมชาติ', hz: '没问题，你扫我吧！十二点不见不散。', py: 'Méi wèntí, nǐ sǎo wǒ ba! Shí’èr diǎn bújiàn búsàn.', th: 'ได้เลย เธอสแกนฉันนะ! เที่ยงตรงเจอกันห้ามเบี้ยวนะ' }
        ]
      }
    ]
  },
  {
    id: 'hskk-examiner',
    emoji: '🎤',
    voice: 'male',
    title: 'อาจารย์หลี่ · กรรมการสอบพูด HSKK (李考官)',
    desc: 'จำลองสัมภาษณ์ปากเปล่า HSKK 4 คำถามต่อเนื่อง พร้อมประเมินคะแนนเต็ม 100',
    system: 'You are Examiner Li (李考官), a fair, encouraging HSKK Mandarin Oral Exam interviewer. Conduct a structured 4-question oral interview in clear HSK 1-3 Mandarin: 1) name & nationality, 2) hobbies/family, 3) why learning Chinese, 4) travel/food in China. Keep questions clear and concise.',
    greeting: {
      hz: '你好，欢迎参加口语模拟考试。第一题：请先介绍一下你自己，你叫什么名字，是哪国人？',
      py: 'Nǐ hǎo, huānyíng cānjiā kǒuyǔ mónǐ kǎoshì. Dì-yī tí: Qǐng xiān jièshào yíxià nǐ zìjǐ, nǐ jiào shénme míngzi, shì nǎ guó rén?',
      th: 'สวัสดีครับ ยินดีต้อนรับสู่การสอบจำลองพูดภาษาจีน ข้อที่ 1: กรุณาแนะนำตัวเอง ชื่ออะไร และเป็นคนประเทศไหนครับ?'
    },
    initialHints: [
      { level: 'ง่าย (HSK 1)', hz: '老师好，我叫小明，我是泰国人。', py: 'Lǎoshī hǎo, wǒ jiào Xiǎomíng, wǒ shì Tàiguórén.', th: 'สวัสดีครับอาจารย์ ผมชื่อเสี่ยวหมิง เป็นคนไทยครับ' },
      { level: 'ธรรมชาติ', hz: '考官您好！我是来自泰国曼谷的学生，学中文三个月了。', py: 'Kǎoguān nín hǎo! Wǒ shì láizì Tàiguó Màngǔ de xuésheng, xué Zhōngwén sān gè yuè le.', th: 'สวัสดีครับกรรมการ! ฉันเป็นนักเรียนจากกรุงเทพฯ ประเทศไทย เรียนจีนมา 3 เดือนแล้วครับ' }
    ],
    offlineFallbacks: [
      {
        replyHz: '回答得很好！第二题：你为什么想学习中文？平时怎么练习？',
        replyPy: 'Huídá de hěn hǎo! Dì-èr tí: Nǐ wèishénme xiǎng xuéxí Zhōngwén? Píngshí zěnme liànxí?',
        replyTh: 'ตอบได้ดีมาก! ข้อที่ 2: ทำไมคุณถึงอยากเรียนภาษาจีน และปกติฝึกฝนยังไงครับ?',
        coachTip: 'ในการสอบ HSKK การเชื่อมประโยคด้วย เพราะว่า...ดังนั้น... (因为...所以...) จะได้คะแนนเพิ่มทันที!',
        hints: [
          { level: 'ง่าย', hz: '因为我喜欢中国文化，我想去中国旅游。', py: 'Yīnwèi wǒ xǐhuan Zhōngguó wénhuà, wǒ xiǎng qù Zhōngguó lǚyóu.', th: 'เพราะฉันชอบวัฒนธรรมจีน อยากไปเที่ยวประเทศจีน' },
          { level: 'ธรรมชาติ', hz: '因为我想去北京工作，所以我每天都练习听和说。', py: 'Yīnwèi wǒ xiǎng qù Běijīng gōngzuò, suǒyǐ wǒ měitiān dōu liànxí tīng hé shuō.', th: 'เพราะอยากไปทำงานที่ปักกิ่ง เลยฝึกฟังและพูดทุกวันครับ' }
        ]
      }
    ]
  }
];

const CALL_CSS = `
  .lv-studio {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .lv-role-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 10px;
  }
  .lv-role-card {
    display: flex;
    align-items: flex-start;
    gap: 11px;
    padding: 13px 14px;
    border-radius: 14px;
    border: 1.5px solid var(--sys-separator);
    background: var(--sys-surface-2);
    color: var(--sys-label);
    text-align: left;
    cursor: pointer;
    transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
  }
  .lv-role-card:hover:not(:disabled) {
    transform: translateY(-2px);
    border-color: var(--sys-accent);
  }
  .lv-role-card.active {
    border-color: var(--sys-accent);
    background: var(--sys-accent-tint);
    box-shadow: 0 4px 16px rgba(14, 165, 233, 0.14);
  }
  .lv-role-emoji {
    font-size: 28px;
    line-height: 1;
    flex-shrink: 0;
  }
  .lv-role-card strong {
    display: block;
    font-size: 13.5px;
    margin-bottom: 3px;
  }
  .lv-role-card small {
    display: block;
    font-size: 11.5px;
    color: var(--sys-label-2);
    line-height: 1.4;
  }
  .lv-voice-tag {
    display: inline-block;
    margin-top: 5px;
    padding: 1px 7px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 700;
    background: var(--sys-surface-3);
    color: var(--sys-label-2);
  }

  /* Active Phone Call Stage */
  .lv-phone-stage {
    padding: 20px 18px;
    border-radius: 20px;
    background: linear-gradient(160deg, rgba(15, 23, 42, 0.94), rgba(19, 78, 74, 0.88));
    border: 1px solid rgba(110, 231, 183, 0.25);
    color: #f8fafc;
    display: flex;
    flex-direction: column;
    gap: 14px;
    box-shadow: 0 18px 44px rgba(2, 6, 23, 0.35);
  }
  .lv-phone-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }
  .lv-caller-info {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .lv-avatar-ring {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.10);
    border: 2.5px solid rgba(255, 255, 255, 0.28);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    transition: box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
  }
  .lv-avatar-ring.is-ai-speaking {
    border-color: #38bdf8;
    box-shadow: 0 0 0 6px rgba(56, 189, 248, 0.22), 0 0 24px rgba(56, 189, 248, 0.45);
    animation: lvPulseRing 1.1s ease-in-out infinite alternate;
  }
  .lv-avatar-ring.is-user-listening {
    border-color: #34d399;
    box-shadow: 0 0 0 6px rgba(52, 211, 153, 0.22), 0 0 24px rgba(52, 211, 153, 0.45);
  }
  @keyframes lvPulseRing {
    from { transform: scale(1); }
    to { transform: scale(1.06); }
  }
  .lv-sub-toggles {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .lv-sub-pill {
    padding: 5px 10px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(255, 255, 255, 0.08);
    color: #cbd5e1;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .lv-sub-pill.on {
    background: rgba(56, 189, 248, 0.24);
    border-color: #7dd3fc;
    color: #ffffff;
  }
  .lv-transcript-feed {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: 310px;
    overflow-y: auto;
    padding: 12px;
    border-radius: 14px;
    background: rgba(2, 6, 23, 0.42);
    border: 1px solid rgba(255, 255, 255, 0.10);
  }
  .lv-turn {
    max-width: 88%;
    padding: 10px 14px;
    border-radius: 14px;
    line-height: 1.45;
  }
  .lv-turn-ai {
    align-self: flex-start;
    background: rgba(30, 41, 59, 0.88);
    border: 1px solid rgba(255, 255, 255, 0.14);
  }
  .lv-turn-user {
    align-self: flex-end;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.34), rgba(14, 165, 233, 0.32));
    border: 1px solid rgba(110, 231, 183, 0.38);
  }
  .lv-hz {
    font-size: 18px;
    font-weight: 700;
    color: #f8fafc;
  }
  .lv-hz.is-blurred {
    filter: blur(6px);
    cursor: pointer;
    user-select: none;
    transition: filter 0.18s ease;
  }
  .lv-hz.is-blurred:hover,
  .lv-hz.is-revealed {
    filter: none;
  }
  .lv-py {
    font-size: 13px;
    color: #7dd3fc;
    margin-top: 2px;
  }
  .lv-th {
    font-size: 12.5px;
    color: #cbd5e1;
    margin-top: 3px;
  }
  .lv-whisper {
    padding: 8px 12px;
    border-radius: 12px;
    background: rgba(245, 158, 11, 0.16);
    border: 1px solid rgba(251, 191, 36, 0.35);
    color: #fde68a;
    font-size: 12.5px;
    line-height: 1.45;
  }
  .lv-hints-box {
    padding: 12px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px dashed rgba(125, 211, 252, 0.35);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .lv-hint-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    padding: 9px 12px;
    border-radius: 11px;
    background: rgba(15, 23, 42, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
  .lv-eq-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 28px;
  }
  .lv-eq-bar {
    width: 4px;
    height: 6px;
    border-radius: 999px;
    background: linear-gradient(180deg, #34d399, #38bdf8);
    transition: height 55ms linear;
  }
  .lv-controls-bar {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    flex-wrap: wrap;
  }
  .lv-call-btn-main {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 220px;
    padding: 13px 24px;
    border-radius: 999px;
    border: none;
    background: linear-gradient(135deg, #10b981, #059669);
    color: #ffffff;
    font-size: 15px;
    font-weight: 800;
    cursor: pointer;
    box-shadow: 0 10px 26px rgba(16, 185, 129, 0.36);
  }
  .lv-call-btn-main.is-listening {
    background: linear-gradient(135deg, #ef4444, #dc2626);
    box-shadow: 0 10px 26px rgba(239, 68, 68, 0.42);
  }
  .lv-hangup-btn {
    padding: 11px 18px;
    border-radius: 999px;
    border: 1px solid rgba(252, 165, 165, 0.5);
    background: rgba(220, 38, 38, 0.88);
    color: #ffffff;
    font-size: 13.5px;
    font-weight: 700;
    cursor: pointer;
  }
  .lv-quick-type {
    display: flex;
    gap: 8px;
  }
  .lv-quick-input {
    flex: 1;
    min-width: 0;
    padding: 8px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(15, 23, 42, 0.65);
    color: #f8fafc;
    font-size: 13px;
    outline: none;
  }
`;

function ensureCallCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-live-call-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-live-call-css';
  s.textContent = CALL_CSS;
  document.head.appendChild(s);
}

export function renderLiveVoiceCallRunner(core, host, onExit, options = {}) {
  ensureCallCss();
  const esc = core?.escapeHtml || ((s) => String(s ?? ''));

  const initIdx = options.initialRoleId
    ? Math.max(0, LIVE_CALL_ROLES.findIndex((r) => r.id === options.initialRoleId))
    : 0;
  let roleIdx = initIdx;
  const maxUserTurns = Number(options.maxUserTurns) || 0;
  const customMissionNote = options.missionNote || '';
  let callState = 'idle'; // 'idle' | 'live' | 'thinking' | 'summary'
  let aiSpeaking = false;
  let userListening = false;
  let interimText = '';
  let statusBanner = '';
  let coachWhisper = '';

  // Subtitle & flow controls
  let hanziMode = 'show'; // 'show' | 'blur'
  let showPinyin = true;
  let showThai = true;
  let slowPartner = false;
  let autoTurn = true;
  let noThaiMode = false;
  let noThaiRewarded = false;
  let showHints = true;

  let seconds = 0;
  let timerId = null;
  let turns = []; // { speaker: 'ai'|'user', hz, py, th, audioUrl?, toneScore? }
  let currentHints = [];
  let offlineTurnCursor = 0;
  let summaryData = null;

  let activeVoiceCtrl = null;
  let partnerAudio = null;
  let autoMicTimer = null;
  let destroyed = false;

  function stopPartnerAudio() {
    aiSpeaking = false;
    if (partnerAudio) {
      try {
        partnerAudio.onended = null;
        partnerAudio.onerror = null;
        partnerAudio.pause();
      } catch (_) {}
      partnerAudio = null;
    }
    core?.stopSpeech?.();
  }

  function stopMicCapture() {
    userListening = false;
    if (autoMicTimer) {
      clearTimeout(autoMicTimer);
      autoMicTimer = null;
    }
    if (activeVoiceCtrl) {
      try { activeVoiceCtrl.cancel ? activeVoiceCtrl.cancel() : activeVoiceCtrl.stop(); } catch (_) {}
      activeVoiceCtrl = null;
    }
  }

  function stopEverything() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    stopPartnerAudio();
    stopMicCapture();
  }

  function speakPartnerLine(hz, voiceGender = 'female', onFinished) {
    stopPartnerAudio();
    if (!hz || destroyed) {
      onFinished?.();
      return;
    }
    aiSpeaking = true;
    statusBanner = '🔊 คู่สนทนากำลังพูด...';
    render();

    const rateVal = slowPartner ? 0.78 : 0.96;
    const url = `/api/tts?lang=zh-CN&voice=${encodeURIComponent(voiceGender)}&text=${encodeURIComponent(hz)}`;
    const a = new Audio(url);
    a.playbackRate = rateVal;
    partnerAudio = a;

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (partnerAudio === a) partnerAudio = null;
      aiSpeaking = false;
      onFinished?.();
    };

    a.onended = finish;
    a.onerror = () => {
      // Fallback to core.speak if /api/tts endpoint is unreachable (e.g. static local server)
      if (partnerAudio === a) partnerAudio = null;
      if (core?.speak) {
        const prev = core.state?.rate || 0.85;
        if (core.state) core.state.rate = rateVal;
        core.speak(hz, () => {
          if (core.state) core.state.rate = prev;
          finish();
        });
      } else {
        finish();
      }
    };

    a.play().catch(() => a.onerror?.());
  }

  function playConnectChime() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const c = new AC();
      [523.25, 659.25].forEach((freq, i) => {
        const o = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine';
        o.frequency.value = freq;
        const t = c.currentTime + i * 0.11;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.12, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        o.connect(g);
        g.connect(c.destination);
        o.start(t);
        o.stop(t + 0.24);
      });
      setTimeout(() => c.close().catch(() => {}), 600);
    } catch (_) {}
  }

  function updateEqBars(levels = []) {
    const bars = host.querySelectorAll('.lv-eq-bar');
    bars.forEach((b, i) => {
      b.style.height = `${Math.round(5 + (levels[i] ?? 0.12) * 22)}px`;
    });
  }

  function scheduleAutoUserTurn() {
    if (destroyed || callState !== 'live' || !autoTurn) {
      statusBanner = '🎙️ แตะปุ่มไมค์ด้านล่างเพื่อพูดตอบได้เลย';
      render();
      return;
    }
    statusBanner = '🎙️ ตาคุณพูดแล้ว! พูดจีนหรือถามเป็นไทยได้เลย...';
    render();
    autoMicTimer = setTimeout(() => {
      if (!destroyed && callState === 'live' && !aiSpeaking && !userListening) {
        beginUserVoiceTurn();
      }
    }, 320);
  }

  async function processUserTurn({ audioBlob = null, audioUrl = null, userText = '' } = {}) {
    if (destroyed || callState !== 'live') return;
    const role = LIVE_CALL_ROLES[roleIdx];
    callState = 'thinking';
    statusBanner = `⏳ ${role.title.split('·')[0].trim()} กำลังฟังและคิดคำตอบ...`;
    render();

    let turnRes = null;
    try {
      turnRes = await sendLiveVoiceCallTurn({
        audioBlob,
        userText,
        roleTitle: role.title,
        roleSystem: role.system,
        noThaiMode,
        weakWords: buildWeakWordsPayload(core, 4),
        history: turns.map((t) => ({ speaker: t.speaker, hz: t.hz }))
      });
    } catch (_) {
      // Graceful offline fallback so local dev without Cloud Run still converses smoothly!
      const fbList = role.offlineFallbacks || [];
      const fb = fbList[offlineTurnCursor % Math.max(1, fbList.length)] || {
        replyHz: '说得很好！我们继续练习吧，你还想聊什么？',
        replyPy: 'Shuō de hěn hǎo! Wǒmen jìxù liànxí ba, nǐ hái xiǎng liáo shénme?',
        replyTh: 'พูดได้ดีมาก! มาซ้อมกันต่อเถอะ อยากคุยเรื่องอะไรอีกไหม?',
        coachTip: 'ซ้อมพูดต่อเนื่องได้ดีมาก ลองตอบเป็นประโยคยาวขึ้นอีกนิดดูนะ!',
        hints: role.initialHints
      };
      offlineTurnCursor++;
      turnRes = {
        heardHz: userText || '你好！',
        heardPy: '',
        replyHz: fb.replyHz,
        replyPy: fb.replyPy,
        replyTh: fb.replyTh,
        coachTip: fb.coachTip,
        toneScore: 85,
        hints: fb.hints || role.initialHints
      };
    }

    if (destroyed) return;

    const spokenText = (turnRes.heardHz || userText || '').trim();
    const tScore = Number(turnRes.toneScore) || 0;
    if (spokenText) {
      turns.push({
        speaker: 'user',
        hz: spokenText,
        py: turnRes.heardPy || '',
        th: '',
        audioUrl,
        toneScore: tScore
      });
      core?.addXp?.(8, 'live-voice-call-turn');
      core?.logActivity?.(1);

      // Closed-Loop AI Memory hook: auto-save weak utterances (<84) or redeem mastered ones (>=86)!
      if (tScore > 0 && tScore < 84) {
        recordAiWeakItem(core, {
          hz: spokenText,
          py: turnRes.heardPy || '',
          th: '',
          score: tScore,
          source: `โทรคุยสด · ${role.title.split('·')[0].trim()}`,
          tip: turnRes.coachTip || 'ฝึกเน้นวรรณยุกต์เพิ่มอีกนิด'
        });
      } else if (tScore >= 86) {
        const redeemed = recordAiMasteredUtterance(core, { hz: spokenText, score: tScore });
        if (redeemed.length > 0) {
          core?.showToast?.(`🎉 แก้มือสำเร็จ! พูด "${redeemed[0].hz}" ชัดเป๊ะ ปลดล็อกจากสมุดจุดอ่อนแล้ว!`);
        }
      }
    }

    turns.push({
      speaker: 'ai',
      hz: turnRes.replyHz,
      py: turnRes.replyPy,
      th: turnRes.replyTh
    });
    coachWhisper = turnRes.coachTip || '';
    if (Array.isArray(turnRes.hints) && turnRes.hints.length) {
      currentHints = turnRes.hints;
    }

    const userTurnsSoFar = turns.filter((t) => t.speaker === 'user').length;
    if (maxUserTurns > 0 && userTurnsSoFar >= maxUserTurns) {
      callState = 'live';
      render();
      scrollFeedToBottom();
      speakPartnerLine(turnRes.replyHz, role.voice, () => {
        if (!destroyed) {
          options.onCompleted?.({ turns, summaryData });
          hangUpAndSummarize();
        }
      });
      return;
    }

    callState = 'live';
    render();
    scrollFeedToBottom();

    // Preload suggested next reply hints into TTS cache while partner speaks!
    if (Array.isArray(currentHints) && currentHints.length) {
      core?.preloadSpeech?.(currentHints.map((h) => h.hz));
    }

    speakPartnerLine(turnRes.replyHz, role.voice, () => {
      if (!destroyed && callState === 'live') {
        scheduleAutoUserTurn();
      }
    });
  }

  function beginUserVoiceTurn() {
    if (userListening) {
      activeVoiceCtrl?.stop();
      return;
    }
    stopPartnerAudio();
    interimText = '';

    activeVoiceCtrl = startSmartVoiceCapture({
      lang: 'zh-CN',
      maxDurationMs: 11000,
      silenceStopMs: 1350,
      onStart: () => {
        userListening = true;
        statusBanner = '🎙️ กำลังฟังคุณพูด... (พูดจบหยุดส่งให้อัตโนมัติ หรือแตะเพื่อส่งทันที)';
        render();
        scrollFeedToBottom();
      },
      onMeter: ({ levels }) => updateEqBars(levels),
      onInterim: (txt) => {
        interimText = txt;
        const el = host.querySelector('#lv-interim-txt');
        if (el) el.textContent = txt;
      },
      onProcessing: (msg) => {
        userListening = false;
        statusBanner = `⏳ ${msg}`;
        render();
      },
      onComplete: ({ transcript, audioBlob, audioUrl }) => {
        userListening = false;
        activeVoiceCtrl = null;
        processUserTurn({ audioBlob, audioUrl, userText: transcript });
      },
      onError: (msg) => {
        userListening = false;
        activeVoiceCtrl = null;
        statusBanner = `💡 ${msg} — แตะปุ่มไมค์เพื่อพูดใหม่ หรือเลือกประโยคจากโพยด้านล่างได้เลย`;
        render();
      }
    });
  }

  function startCall() {
    stopEverything();
    const role = LIVE_CALL_ROLES[roleIdx];
    callState = 'live';
    seconds = 0;
    offlineTurnCursor = 0;
    coachWhisper = '';
    summaryData = null;
    turns = [
      {
        speaker: 'ai',
        hz: role.greeting.hz,
        py: role.greeting.py,
        th: role.greeting.th
      }
    ];
    currentHints = [...(role.initialHints || [])];

    playConnectChime();
    timerId = setInterval(() => {
      seconds += 1;
      const el = host.querySelector('#lv-timer');
      if (el) {
        const displaySec = noThaiMode ? Math.max(0, 180 - seconds) : seconds;
        const mm = String(Math.floor(displaySec / 60)).padStart(2, '0');
        const ss = String(displaySec % 60).padStart(2, '0');
        el.textContent = noThaiMode ? `🚫 ${mm}:${ss}` : `${mm}:${ss}`;
      }
      if (noThaiMode && !noThaiRewarded && seconds >= 180) {
        noThaiRewarded = true;
        core?.addXp?.(50, 'live-call-nothai-3m');
        core?.spawnConfetti?.(30);
        core?.showToast?.('🏆 สุดยอด! คุยจีนล้วนครบ 3 นาที รับโบนัส +50 XP!');
      }
    }, 1000);

    render();
    speakPartnerLine(role.greeting.hz, role.voice, () => {
      if (!destroyed && callState === 'live') {
        scheduleAutoUserTurn();
      }
    });
  }

  async function hangUpAndSummarize() {
    stopEverything();
    const userTurns = turns.filter((t) => t.speaker === 'user');
    if (userTurns.length === 0) {
      callState = 'idle';
      statusBanner = '';
      render();
      return;
    }

    callState = 'summary';
    summaryData = null;
    render();

    const role = LIVE_CALL_ROLES[roleIdx];
    try {
      summaryData = await summarizeLiveVoiceCall({
        roleTitle: role.title,
        history: turns.map((t) => ({ speaker: t.speaker, hz: t.hz }))
      });
    } catch (_) {
      const avgTone = Math.round(
        userTurns.reduce((s, t) => s + (t.toneScore || 82), 0) / Math.max(1, userTurns.length)
      );
      summaryData = {
        overallScore: avgTone,
        fluencyScore: Math.min(96, 72 + userTurns.length * 5),
        vocabScore: Math.min(95, 74 + userTurns.length * 4),
        summary: `เยี่ยมมาก! คุณสนทนาโต้ตอบได้ถึง ${userTurns.length} ประโยคในสถานการณ์ "${role.title}" ยิ่งโทรซ้อมบ่อยจะยิ่งตอบอัตโนมัติได้ไวขึ้นครับ`,
        keyTakeaways: currentHints.slice(0, 2)
      };
    }
    if (!destroyed) render();
  }

  function scrollFeedToBottom() {
    const feed = host.querySelector('#lv-feed');
    if (feed) feed.scrollTop = feed.scrollHeight;
  }

  function render() {
    if (destroyed) return;
    const role = LIVE_CALL_ROLES[roleIdx];
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');

    if (callState === 'summary') {
      const userTurnCount = turns.filter((t) => t.speaker === 'user').length;
      host.innerHTML = `
        <div class="ss-card lv-studio">
          <div class="ss-card-top">
            <div>
              <span class="ss-pill done">📞 สรุปผลการสนทนาสด</span>
              <h3 class="ss-title" style="margin-top:6px">${esc(role.emoji)} ${esc(role.title)}</h3>
              <p class="ss-muted">ระยะเวลาคุย ${mm}:${ss} นาที · โต้ตอบทั้งหมด ${userTurnCount} รอบ</p>
            </div>
            <button type="button" class="btn-primary" id="lv-call-again">📞 โทรคุยใหม่อีกรอบ</button>
          </div>

          ${!summaryData ? `
            <div class="ss-voice-stage">
              <div style="font-size:28px">⏳</div>
              <div>ครู AI กำลังสรุปคะแนนและคัดประโยคเด็ดจากการคุยสายของคุณ...</div>
            </div>
          ` : `
            <div class="ss-metrics">
              <div class="ss-metric">
                <div class="ss-metric-val">${summaryData.overallScore}%</div>
                <div class="ss-metric-lbl">คะแนนภาพรวม</div>
              </div>
              <div class="ss-metric">
                <div class="ss-metric-val">${summaryData.fluencyScore}%</div>
                <div class="ss-metric-lbl">ความคล่องแคล่ว</div>
              </div>
              <div class="ss-metric">
                <div class="ss-metric-val">${summaryData.vocabScore}%</div>
                <div class="ss-metric-lbl">การใช้คำศัพท์</div>
              </div>
            </div>

            <div class="ss-pron-box">
              <strong>💬 ความเห็นจากโค้ช:</strong>
              <div style="font-size:13.5px;line-height:1.55">${esc(summaryData.summary)}</div>
            </div>

            ${Array.isArray(summaryData.keyTakeaways) && summaryData.keyTakeaways.length ? `
              <div>
                <div style="font-weight:700;font-size:13.5px;margin-bottom:8px">✨ ประโยคเด็ดที่ได้ใช้จริง (กดเก็บเข้าคิวทบทวนได้)</div>
                <div style="display:flex;flex-direction:column;gap:8px">
                  ${summaryData.keyTakeaways.map((tk, idx) => `
                    <div class="ss-card" style="padding:12px;background:var(--sys-surface-2)">
                      <div class="hanzi-font" style="font-size:18px;font-weight:700">${esc(tk.hz)}</div>
                      <div class="ss-py">${esc(tk.py)}</div>
                      <div class="ss-th">${esc(tk.th)}</div>
                      <div class="ss-actions" style="margin-top:6px">
                        <button type="button" class="btn-secondary lv-tk-play" data-idx="${idx}">🔊 ฟัง</button>
                        <button type="button" class="btn-primary lv-tk-save" data-idx="${idx}">➕ เก็บไว้ทบทวน</button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          `}
        </div>
      `;

      host.querySelector('#lv-call-again')?.addEventListener('click', () => {
        callState = 'idle';
        render();
      });
      host.querySelectorAll('.lv-tk-play').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tk = summaryData?.keyTakeaways?.[Number(btn.dataset.idx)];
          if (tk) speakPartnerLine(tk.hz, role.voice);
        });
      });
      host.querySelectorAll('.lv-tk-save').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const tk = summaryData?.keyTakeaways?.[Number(btn.dataset.idx)];
          if (!tk) return;
          addToReviewQueue(core, { hz: tk.hz, py: tk.py, th: tk.th, source: `โทรคุยสด: ${role.title}` });
          e.currentTarget.disabled = true;
          e.currentTarget.textContent = '✓ เก็บแล้ว';
          core?.showToast?.('เพิ่มประโยคเข้าคิวทบทวนแล้ว', 'SAVED');
        });
      });
      return;
    }

    if (callState === 'idle') {
      const activeWeak = getActiveWeakMemory(core, 4);
      host.innerHTML = `
        <div class="ss-card lv-studio">
          <div class="ss-card-top">
            <div>
              <span class="ss-pill">📞 Zero-Setup Cloud AI Voice Call · ไม่ต้องใส่ API Key</span>
              <h3 class="ss-title" style="margin-top:6px">โทรคุยสดกับคนจีน AI (เสียงจริง HD + ซับเปิด/เบลอได้ + โพยช่วยตอบ)</h3>
              <p class="ss-muted">เลือกคู่สนทนาด้านล่างแล้วกดโทรออกได้เลย! ระบบใช้เสียงชาย/หญิงสมจริง มีโพยใบ้ประโยคเวลาคิดคำไม่ออก และสรุปผลหลังวางสาย</p>
            </div>
            ${onExit ? `<button type="button" class="btn-secondary" id="lv-exit">← กลับ</button>` : ''}
          </div>

          ${customMissionNote ? `
            <div class="ss-pron-box" style="border-color:rgba(16,185,129,0.4);background:rgba(16,185,129,0.08)">
              <strong>🎯 ภารกิจประจำวันนี้:</strong> ${esc(customMissionNote)}
            </div>
          ` : ''}

          ${activeWeak.length > 0 ? `
            <div class="ss-pron-box" style="border-color:rgba(139,92,246,0.38);background:rgba(139,92,246,0.08)">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">
                <strong>🧠 ความจำครู AI (Closed-Loop Memory): จำคำที่คุณเคยติดได้ ${activeWeak.length} รายการ</strong>
                <span style="font-size:11.5px;opacity:0.8">คู่สนทนาจะชวนทวนให้ในสายอัตโนมัติ!</span>
              </div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
                ${activeWeak.map((w) => `
                  <span class="ss-pill" style="background:rgba(139,92,246,0.16);color:var(--sys-text)">
                    <span class="hanzi-font">${esc(w.hz)}</span> · ${w.lastScore || 70}%
                  </span>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <div class="lv-role-grid">
            ${LIVE_CALL_ROLES.map((r, idx) => `
              <button type="button" class="lv-role-card ${roleIdx === idx ? 'active' : ''}" data-lv-role="${idx}">
                <span class="lv-role-emoji">${r.emoji}</span>
                <div>
                  <strong>${esc(r.title)}</strong>
                  <small>${esc(r.desc)}</small>
                  <span class="lv-voice-tag">${r.voice === 'male' ? '🔊 เสียงผู้ชาย HD' : '🔊 เสียงผู้หญิง HD'}</span>
                </div>
              </button>
            `).join('')}
          </div>

          <div class="ss-voice-stage" style="padding:20px 16px">
            <div style="font-size:38px">${role.emoji}</div>
            <div style="font-weight:700;font-size:16.5px">${esc(role.title)}</div>
            <div class="ss-muted" style="max-width:520px">${esc(role.desc)}</div>

            <div class="ss-actions" style="justify-content:center;margin:4px 0">
              <label class="ss-chip" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer">
                <input type="checkbox" id="lv-auto-chk" ${autoTurn ? 'checked' : ''} style="accent-color:#10b981" />
                <span>🔄 เปิดไมค์รับเสียงอัตโนมัติเมื่ออีกฝ่ายพูดจบ</span>
              </label>
              <label class="ss-chip" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer">
                <input type="checkbox" id="lv-nothai-chk" ${noThaiMode ? 'checked' : ''} style="accent-color:#f59e0b" />
                <span>🚫 ภารกิจคุยจีนล้วน 3 นาที (+50 XP)</span>
              </label>
            </div>

            <button type="button" class="lv-call-btn-main" id="lv-start-call">
              <span>📞</span>
              <span>กดโทรออกคุยสดทันที</span>
            </button>
          </div>
        </div>
      `;

      host.querySelector('#lv-exit')?.addEventListener('click', () => {
        stopEverything();
        onExit?.();
      });
      host.querySelectorAll('[data-lv-role]').forEach((b) => {
        b.addEventListener('click', () => {
          roleIdx = Number(b.dataset.lvRole) || 0;
          render();
        });
      });
      host.querySelector('#lv-auto-chk')?.addEventListener('change', (e) => {
        autoTurn = Boolean(e.target.checked);
      });
      host.querySelector('#lv-nothai-chk')?.addEventListener('change', (e) => {
        noThaiMode = Boolean(e.target.checked);
        noThaiRewarded = false;
      });
      host.querySelector('#lv-start-call')?.addEventListener('click', startCall);
      return;
    }

    // Active Call Screen ('live' | 'thinking')
    host.innerHTML = `
      <div class="lv-phone-stage">
        <div class="lv-phone-top">
          <div class="lv-caller-info">
            <div class="lv-avatar-ring ${aiSpeaking ? 'is-ai-speaking' : ''} ${userListening ? 'is-user-listening' : ''}">
              ${role.emoji}
            </div>
            <div>
              <div style="font-weight:800;font-size:15.5px">${esc(role.title)}</div>
              <div style="font-size:12.5px;color:#93c5fd">${esc(statusBanner || '🟢 กำลังอยู่ในสาย...')}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="ss-pill tabular-nums" id="lv-timer" style="background:rgba(16,185,129,0.22);color:#6ee7b7;font-size:13px">${mm}:${ss}</span>
          </div>
        </div>

        <!-- Subtitle & Voice Speed Toggles -->
        <div class="lv-sub-toggles">
          <button type="button" class="lv-sub-pill ${hanziMode === 'show' ? 'on' : ''}" id="lv-tog-hz">
            ${hanziMode === 'show' ? '汉字 แสดงตัวจีน' : '🙈 เบลอตัวจีน (แตะเพื่อดู)'}
          </button>
          <button type="button" class="lv-sub-pill ${showPinyin ? 'on' : ''}" id="lv-tog-py">Pīnyīn พินอิน</button>
          <button type="button" class="lv-sub-pill ${showThai ? 'on' : ''}" id="lv-tog-th">🇹🇭 คำแปลไทย</button>
          <button type="button" class="lv-sub-pill ${slowPartner ? 'on' : ''}" id="lv-tog-slow">🐢 พูดช้า 0.78x</button>
          <button type="button" class="lv-sub-pill ${autoTurn ? 'on' : ''}" id="lv-tog-auto">🔄 สลับพูดอัตโนมัติ</button>
          <button type="button" class="lv-sub-pill ${showHints ? 'on' : ''}" id="lv-tog-hints">💡 โพยช่วยตอบ</button>
        </div>

        <!-- Live Conversation Subtitle Stream -->
        <div class="lv-transcript-feed" id="lv-feed">
          ${turns.map((t, idx) => `
            <div class="lv-turn ${t.speaker === 'ai' ? 'lv-turn-ai' : 'lv-turn-user'}">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
                <span style="font-size:11px;opacity:0.75">${t.speaker === 'ai' ? esc(role.title.split('·')[0].trim()) : 'คุณ'}</span>
                <div style="display:inline-flex;align-items:center;gap:6px">
                  ${t.toneScore ? `<span style="font-size:10.5px;color:#6ee7b7;font-weight:700">🎵 ${t.toneScore}%</span>` : ''}
                  ${t.speaker === 'ai' ? `<button type="button" class="lv-sub-pill" style="padding:2px 7px;font-size:10.5px" data-lv-replay="${idx}">🔊 ฟังซ้ำ</button>` : ''}
                  ${t.audioUrl ? `<button type="button" class="lv-sub-pill" style="padding:2px 7px;font-size:10.5px" data-lv-myaudio="${idx}">▶️ เสียงคุณ</button>` : ''}
                </div>
              </div>
              <div class="lv-hz hanzi-font ${t.speaker === 'ai' && hanziMode === 'blur' ? 'is-blurred' : ''}" data-lv-reveal="1">${esc(t.hz)}</div>
              ${showPinyin && t.py ? `<div class="lv-py">${esc(t.py)}</div>` : ''}
              ${showThai && t.th ? `<div class="lv-th">${esc(t.th)}</div>` : ''}
            </div>
          `).join('')}

          ${userListening ? `
            <div class="lv-turn lv-turn-user" style="opacity:0.9">
              <div style="font-size:11px;color:#6ee7b7">🎙️ กำลังรับเสียงพูดของคุณ...</div>
              <div class="lv-hz hanzi-font" id="lv-interim-txt">${esc(interimText || '...')}</div>
            </div>
          ` : ''}
        </div>

        ${coachWhisper ? `
          <div class="lv-whisper">🎯 <strong>โค้ชกระซิบ:</strong> ${esc(coachWhisper)}</div>
        ` : ''}

        <!-- Lifesaver Cheat-Sheet ("โพยช่วยตอบ") -->
        ${showHints && currentHints.length ? `
          <div class="lv-hints-box">
            <div style="font-size:12px;font-weight:700;color:#7dd3fc">💡 นึกคำไม่ออก? ลองพูดตามโพยด้านล่าง (หรือกดส่งได้เลย)</div>
            ${currentHints.map((h, i) => `
              <div class="lv-hint-card">
                <div style="flex:1;min-width:190px">
                  <span style="font-size:10.5px;color:#6ee7b7;font-weight:700">[${esc(h.level || `แบบที่ ${i + 1}`)}]</span>
                  <div class="hanzi-font" style="font-size:15.5px;font-weight:700;color:#f8fafc">${esc(h.hz)}</div>
                  ${showPinyin ? `<div style="font-size:12px;color:#93c5fd">${esc(h.py)}</div>` : ''}
                  <div style="font-size:12px;color:#cbd5e1">${esc(h.th)}</div>
                </div>
                <div style="display:flex;gap:6px">
                  <button type="button" class="lv-sub-pill" data-lv-hint-listen="${i}">🔊 ฟัง</button>
                  <button type="button" class="lv-sub-pill on" data-lv-hint-send="${i}" ${callState === 'thinking' ? 'disabled' : ''}>🗣️ ตอบประโยคนี้</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        ${userListening ? `
          <div class="lv-eq-row" aria-hidden="true">
            ${Array.from({ length: 16 }, () => '<span class="lv-eq-bar"></span>').join('')}
          </div>
        ` : ''}

        <!-- Main Call Action Controls + SOS Lifesaver -->
        <div class="lv-controls-bar">
          <button type="button" class="lv-call-btn-main ${userListening ? 'is-listening' : ''}" id="lv-mic-btn" ${callState === 'thinking' ? 'disabled' : ''}>
            <span>${userListening ? '⏹️' : '🎙️'}</span>
            <span>${callState === 'thinking' ? 'กำลังประมวลผล...' : (userListening ? 'พูดจบ 1 วิ ส่งให้อัตโนมัติ (หรือแตะส่งเลย)' : 'แตะเพื่อพูดโต้ตอบ')}</span>
          </button>
          <button type="button" class="lv-sub-pill on" id="lv-sos-btn" style="padding:10px 14px;font-weight:800;background:rgba(245,158,11,0.22);border-color:rgba(251,191,36,0.55);color:#fde68a" title="อ่านประโยคช่วยชีวิตช้าๆ ให้พูดตามทันที">
            🆘 ช่วยด้วย พูดต่อไม่ถูก!
          </button>
          <button type="button" class="lv-hangup-btn" id="lv-hangup">📵 วางสาย & สรุปผล</button>
        </div>

        <!-- Optional Quick Text Fallback -->
        <form class="lv-quick-type" id="lv-text-form">
          <input type="text" class="lv-quick-input" id="lv-text-in" placeholder="หรือพิมพ์ข้อความจีน / คำถามภาษาไทยส่งเข้าสายได้ตรงนี้..." ${callState === 'thinking' ? 'disabled' : ''} />
          <button type="submit" class="lv-sub-pill on" ${callState === 'thinking' ? 'disabled' : ''}>ส่ง ↵</button>
        </form>
      </div>
    `;

    scrollFeedToBottom();

    // Subtitle & option toggles
    host.querySelector('#lv-tog-hz')?.addEventListener('click', () => {
      hanziMode = hanziMode === 'show' ? 'blur' : 'show';
      render();
    });
    host.querySelector('#lv-tog-py')?.addEventListener('click', () => { showPinyin = !showPinyin; render(); });
    host.querySelector('#lv-tog-th')?.addEventListener('click', () => { showThai = !showThai; render(); });
    host.querySelector('#lv-tog-slow')?.addEventListener('click', () => { slowPartner = !slowPartner; render(); });
    host.querySelector('#lv-tog-auto')?.addEventListener('click', () => { autoTurn = !autoTurn; render(); });
    host.querySelector('#lv-tog-hints')?.addEventListener('click', () => { showHints = !showHints; render(); });

    host.querySelectorAll('[data-lv-reveal]').forEach((el) => {
      el.addEventListener('click', () => el.classList.toggle('is-revealed'));
    });

    host.querySelectorAll('[data-lv-replay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopMicCapture();
        const t = turns[Number(btn.dataset.lvReplay)];
        if (t?.hz) speakPartnerLine(t.hz, role.voice);
      });
    });

    host.querySelectorAll('[data-lv-myaudio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = turns[Number(btn.dataset.lvMyaudio)];
        if (t?.audioUrl) new Audio(t.audioUrl).play().catch(() => {});
      });
    });

    host.querySelectorAll('[data-lv-hint-listen]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopMicCapture();
        const h = currentHints[Number(btn.dataset.lvHintListen)];
        if (h?.hz) speakPartnerLine(h.hz, 'female');
      });
    });

    host.querySelectorAll('[data-lv-hint-send]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopMicCapture();
        stopPartnerAudio();
        const h = currentHints[Number(btn.dataset.lvHintSend)];
        if (h?.hz) {
          recordAiWeakItem(core, {
            hz: h.hz,
            py: h.py || '',
            th: h.th || '',
            score: 74,
            source: `โพยช่วยตอบ · ${role.title.split('·')[0].trim()}`,
            reason: 'used_hint',
            tip: 'ประโยคที่กดใช้โพยในสายสนทนา — ลองซ้อมพูดปากเปล่าให้คล่อง!'
          });
          processUserTurn({ userText: h.hz });
        }
      });
    });

    host.querySelector('#lv-mic-btn')?.addEventListener('click', () => beginUserVoiceTurn());
    host.querySelector('#lv-sos-btn')?.addEventListener('click', () => {
      stopMicCapture();
      showHints = true;
      showPinyin = true;
      const rescue = currentHints[0] || {
        hz: '不好意思，请再说慢一点儿。',
        py: 'Bù hǎoyìsi, qǐng zài shuō màn yìdiǎnr.',
        th: 'ขอโทษครับ/ค่ะ ช่วยพูดช้าลงอีกนิดได้ไหม?'
      };
      coachWhisper = `🆘 ประโยคช่วยชีวิต: "${rescue.hz}" (${rescue.py}) = ${rescue.th} — ฟังเสียงแล้วพูดตามใส่ไมค์ได้เลย!`;
      render();
      const prevRate = core.state.rate;
      core.state.rate = 0.72;
      speakPartnerLine(rescue.hz, 'female', () => {
        core.state.rate = prevRate;
        if (!destroyed && callState === 'live' && autoTurn) {
          scheduleAutoUserTurn();
        }
      });
    });
    host.querySelector('#lv-hangup')?.addEventListener('click', () => hangUpAndSummarize());

    host.querySelector('#lv-text-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = host.querySelector('#lv-text-in');
      const txt = (inp?.value || '').trim();
      if (!txt || callState === 'thinking') return;
      stopMicCapture();
      stopPartnerAudio();
      processUserTurn({ userText: txt });
    });
  }

  render();

  return {
    stop() {
      destroyed = true;
      stopEverything();
    }
  };
}
