// Hanzi LEGO X-Ray Explorer & Radical Fusion Forge (🧩 เครื่องสแกนผ่าตัดตัวจีนแบบ LEGO)
// Teaches Thai learners how ~80% of Chinese characters work (形声字 Phonetic-Semantic compounds):
// 1) X-Ray Family Tree: Learn 1 phonetic root -> unlock 4-5 HSK words at once!
// 2) LEGO Radical Fusion Mini-Game: Combine semantic radical + phonetic root to forge target words!

import { addToReviewQueue } from '../speak-studio/speech.js';
import { recordAiWeakItem } from '../../modules/ai-memory.js';

export const HANZI_FAMILIES = [
  {
    id: 'qing',
    root: '青',
    rootPy: 'qīng',
    rootMeaning: 'สีเขียวคราม / ความสดใสวัยหนุ่มสาว (ตัวใบ้เสียงตระกูล qīng / qǐng / qíng / jīng)',
    derivatives: [
      {
        hz: '请',
        py: 'qǐng',
        th: 'เชิญ / กรุณา / เลี้ยงข้าว',
        radical: '讠',
        radName: 'คำพูด (言)',
        logic: 'ใช้ "คำพูด (讠)" เชิญชวนอย่างสุภาพ + เสียงอ่านจาก 青 (qīng → qǐng)',
        example: { hz: '请问，我请客！', py: 'Qǐngwèn, wǒ qǐngkè!', th: 'ขอถามหน่อยครับ มื้อนี้ฉันเลี้ยงเอง!' }
      },
      {
        hz: '清',
        py: 'qīng',
        th: 'น้ำใส / ชัดเจน',
        radical: '氵',
        radName: 'สายน้ำ (水)',
        logic: 'มี "หยดน้ำ 3 หยด (氵)" ที่ใสสะอาด + เสียงตรงตัวจาก 青 (qīng)',
        example: { hz: '说清楚', py: 'shuō qīngchu', th: 'พูดให้ชัดเจน' }
      },
      {
        hz: '晴',
        py: 'qíng',
        th: 'ท้องฟ้าแจ่มใส แดดออก',
        radical: '日',
        radName: 'พระอาทิตย์ (日)',
        logic: 'มี "ดวงอาทิตย์ (日)" ส่องสว่างไร้เมฆ + เสียงจาก 青 (qíng)',
        example: { hz: '今天是晴天', py: 'Jīntiān shì qíngtiān', th: 'วันนี้เป็นวันฟ้าใส' }
      },
      {
        hz: '情',
        py: 'qíng',
        th: 'ความรู้สึก / ความรัก',
        radical: '忄',
        radName: 'หัวใจ (心)',
        logic: 'มี "หัวใจตั้ง (忄)" บอกอารมณ์ความรู้สึก + เสียงจาก 青 (qíng)',
        example: { hz: '心情很好', py: 'xīnqíng hěn hǎo', th: 'อารมณ์ดีมาก' }
      },
      {
        hz: '睛',
        py: 'jīng',
        th: 'ลูกตาดำ / ดวงตา',
        radical: '目',
        radName: 'ดวงตา (目)',
        logic: 'มี "ดวงตา (目)" ด้านซ้าย + เสียงใกล้เคียงจาก 青 (jīng)',
        example: { hz: '大眼睛', py: 'dà yǎnjing', th: 'ดวงตากลมโต' }
      }
    ]
  },
  {
    id: 'bao',
    root: '包',
    rootPy: 'bāo',
    rootMeaning: 'ห่อ / กระเป๋า / ซาลาเปา (ตัวใบ้เสียงตระกูล bāo / bào / bǎo / pǎo / pào)',
    derivatives: [
      {
        hz: '饱',
        py: 'bǎo',
        th: 'กินอิ่มท้อง',
        radical: '饣',
        radName: 'อาหาร (食)',
        logic: 'กิน "อาหาร (饣)" เข้าไปเต็มห่อท้อง + เสียงจาก 包 (bǎo)',
        example: { hz: '我吃饱了！', py: 'Wǒ chī bǎo le!', th: 'ฉันกินอิ่มแล้ว!' }
      },
      {
        hz: '抱',
        py: 'bào',
        th: 'โอบกอด / อุ้ม',
        radical: '扌',
        radName: 'มือ (手)',
        logic: 'ใช้ "มือ (扌)" โอบห่อตัวไว้ + เสียงจาก 包 (bào)',
        example: { hz: '抱一下熊猫', py: 'bào yíxià xióngmāo', th: 'กอดน้องแพนด้าทีนึง' }
      },
      {
        hz: '跑',
        py: 'pǎo',
        th: 'วิ่ง',
        radical: '⻊',
        radName: 'เท้า (足)',
        logic: 'ใช้ "เท้า (⻊)" ก้าววิ่งอย่างไว + เสียงพ่นลมจาก 包 (pǎo)',
        example: { hz: '去公园跑步', py: 'qù gōngyuán pǎobù', th: 'ไปวิ่งออกกำลังกายที่สวน' }
      },
      {
        hz: '泡',
        py: 'pào',
        th: 'ชงชา / แช่น้ำ / ฟองน้ำ',
        radical: '氵',
        radName: 'สายน้ำ (水)',
        logic: 'เท "น้ำ (氵)" ลงไปชงหรือแช่จนเกิดฟอง + เสียงจาก 包 (pào)',
        example: { hz: '泡一杯热茶', py: 'pào yì bēi rè chá', th: 'ชงชาร้อนสักแก้ว' }
      }
    ]
  },
  {
    id: 'ma',
    root: '马',
    rootPy: 'mǎ',
    rootMeaning: 'ม้า (ตัวใบ้เสียงยอดฮิตตระกูล mā / ma / mǎ / mà)',
    derivatives: [
      {
        hz: '妈',
        py: 'mā',
        th: 'คุณแม่',
        radical: '女',
        radName: 'ผู้หญิง (女)',
        logic: '"ผู้หญิง (女)" ผู้ให้กำเนิด + เสียงอ่านจาก 马 (mā)',
        example: { hz: '我爱妈妈', py: 'Wǒ ài māma', th: 'ฉันรักคุณแม่' }
      },
      {
        hz: '吗',
        py: 'ma',
        th: 'ไหม? (คำลงท้ายประโยคคำถาม)',
        radical: '口',
        radName: 'ปาก (口)',
        logic: 'ใช้ "ปาก (口)" เอ่ยถาม + เสียงเบาจาก 马 (ma)',
        example: { hz: '你好吗？', py: 'Nǐ hǎo ma?', th: 'คุณสบายดีไหม?' }
      },
      {
        hz: '码',
        py: 'mǎ',
        th: 'รหัส / คิวอาร์โค้ด / ไซส์',
        radical: '石',
        radName: 'ก้อนหิน (石)',
        logic: 'เดิมใช้ "ก้อนหิน (石)" นับแต้ม ปัจจุบันคือรหัสตัวเลข/QR + เสียงตรงตัว 马 (mǎ)',
        example: { hz: '扫二维码', py: 'sǎo èrwéimǎ', th: 'สแกนคิวอาร์โค้ด' }
      },
      {
        hz: '骂',
        py: 'mà',
        th: 'ดุด่า / ต่อว่า',
        radical: '口口',
        radName: 'สองปาก (口口)',
        logic: '"สองปาก (口口)" ตะโกนใส่กันเสียงดัง + เสียง 4 จาก 马 (mà)',
        example: { hz: '别骂他了', py: 'Bié mà tā le', th: 'อย่าดุเขาเลย' }
      }
    ]
  },
  {
    id: 'ke',
    root: '可',
    rootPy: 'kě',
    rootMeaning: 'ได้ / สามารถ (ตัวใบ้เสียงตระกูล kě / hé / gē)',
    derivatives: [
      {
        hz: '渴',
        py: 'kě',
        th: 'หิวน้ำ / กระหายน้ำ',
        radical: '氵',
        radName: 'สายน้ำ (水)',
        logic: 'ร่างกายต้องการ "น้ำ (氵)" ตอนตากแดด (日) + เสียง kě (จำคู่กับ 喝 hē ดื่มน้ำใช้ปาก 口!)',
        example: { hz: '我口渴了', py: 'Wǒ kǒukě le', th: 'ฉันหิวน้ำแล้ว' }
      },
      {
        hz: '河',
        py: 'hé',
        th: 'แม่น้ำ',
        radical: '氵',
        radName: 'สายน้ำ (水)',
        logic: '"สายน้ำ (氵)" สายใหญ่ที่ไหลผ่านเมือง + เสียงเพี้ยนใกล้กับ 可 (hé)',
        example: { hz: '黄河', py: 'Huánghé', th: 'แม่น้ำฮวงโห (แม่น้ำเหลือง)' }
      },
      {
        hz: '哥',
        py: 'gē',
        th: 'พี่ชาย',
        radical: '可+可',
        radName: '可 ซ้อนสองชั้น',
        logic: 'เอาตัว 可 สองตัววางซ้อนกันเป็นพี่ชายคนโตที่พึ่งพาได้ (gē)',
        example: { hz: '帅哥，买单！', py: 'Shuàigē, mǎidān!', th: 'สุดหล่อ (พนักงานชาย) เช็กบิลด้วยครับ!' }
      },
      {
        hz: '歌',
        py: 'gē',
        th: 'เพลง / ร้องเพลง',
        radical: '欠',
        radName: 'อ้าปากพ่นลม (欠)',
        logic: 'เสียงจาก 哥 (gē) + "อ้าปากเปล่งเสียงร้อง (欠)" กลายเป็นบทเพลง!',
        example: { hz: '唱中文歌', py: 'chàng Zhōngwén gē', th: 'ร้องเพลงจีน' }
      }
    ]
  },
  {
    id: 'jiao',
    root: '交',
    rootPy: 'jiāo',
    rootMeaning: 'แลกเปลี่ยน / ส่งมอบ / คบค้า (ตัวใบ้เสียงตระกูล jiāo / jiǎo / jiào / xiào)',
    derivatives: [
      {
        hz: '饺',
        py: 'jiǎo',
        th: 'เกี๊ยวจีน',
        radical: '饣',
        radName: 'อาหาร (食)',
        logic: '"อาหาร (饣)" มงคลที่ห่อกินตอนส่งท้ายปีเก่าต้อนรับปีใหม่ (交) → เกี๊ยว jiǎozi!',
        example: { hz: '吃水饺', py: 'chī shuǐjiǎo', th: 'กินเกี๊ยวน้ำ' }
      },
      {
        hz: '校',
        py: 'xiào',
        th: 'โรงเรียน / มหาวิทยาลัย',
        radical: '木',
        radName: 'ต้นไม้/ไม้ (木)',
        logic: 'อาคารเรียนสมัยก่อนสร้างด้วย "ไม้ (木)" เป็นที่แลกเปลี่ยนความรู้ (交 → xiào)',
        example: { hz: '去学校上课', py: 'qù xuéxiào shàngkè', th: 'ไปเข้าเรียนที่โรงเรียน' }
      },
      {
        hz: '较',
        py: 'jiào',
        th: 'เปรียบเทียบ / ค่อนข้าง',
        radical: '车',
        radName: 'รถม้า (车)',
        logic: 'นำ "รถ (车)" มาเทียบเคียงกัน + เสียงจาก 交 (jiào)',
        example: { hz: '今天比较冷', py: 'Jīntiān bǐjiào lěng', th: 'วันนี้ค่อนข้างหนาว' }
      }
    ]
  },
  {
    id: 'men',
    root: '门',
    rootPy: 'mén',
    rootMeaning: 'ประตูบานคู่ (ตัวใบ้เสียงตระกูล mén / men / wèn / wén)',
    derivatives: [
      {
        hz: '们',
        py: 'men',
        th: 'พวก... (คำเติมพหูพจน์สำหรับคน)',
        radical: '亻',
        radName: 'คนยืน (人)',
        logic: '"คน (亻)" หลายคนรวมกลุ่มกันหน้าประตู + เสียงเบาจาก 门 (men)',
        example: { hz: '我们是好朋友', py: 'Wǒmen shì hǎo péngyou', th: 'พวกเราเป็นเพื่อนรักกัน' }
      },
      {
        hz: '问',
        py: 'wèn',
        th: 'ถาม',
        radical: '口',
        radName: 'ปาก (口)',
        logic: 'เอา "ปาก (口)" ไปตะโกนถามอยู่ตรง "ประตู (门)" → 请问 ขอถามหน่อยครับ!',
        example: { hz: '请问洗手间在哪儿？', py: 'Qǐngwèn xǐshǒujiān zài nǎr?', th: 'ขอถามหน่อย ห้องน้ำอยู่ไหนครับ?' }
      },
      {
        hz: '闻',
        py: 'wén',
        th: 'ได้กลิ่น / ข่าวสาร',
        radical: '耳',
        radName: 'ใบหู (耳)',
        logic: 'แนบ "หู (耳)" ฟังข่าวที่หน้า "ประตู (门)" → ข่าวสาร (新闻) / ดมกลิ่น!',
        example: { hz: '看中国新闻', py: 'kàn Zhōngguó xīnwén', th: 'ดูข่าวประเทศจีน' }
      }
    ]
  }
];

const RADICAL_DISTRACTORS = [
  { radical: '氵', radName: 'สายน้ำ (水)' },
  { radical: '讠', radName: 'คำพูด (言)' },
  { radical: '忄', radName: 'หัวใจ (心)' },
  { radical: '日', radName: 'พระอาทิตย์ (日)' },
  { radical: '目', radName: 'ดวงตา (目)' },
  { radical: '饣', radName: 'อาหาร (食)' },
  { radical: '扌', radName: 'มือ (手)' },
  { radical: '⻊', radName: 'เท้า (足)' },
  { radical: '口', radName: 'ปาก (口)' },
  { radical: '女', radName: 'ผู้หญิง (女)' },
  { radical: '亻', radName: 'คนยืน (人)' },
  { radical: '木', radName: 'ต้นไม้ (木)' }
];

const XRAY_CSS = `
  .hx-root-pills {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }
  .hx-root-btn {
    padding: 8px 14px;
    border-radius: 14px;
    border: 1.5px solid var(--sys-border, rgba(148,163,184,0.28));
    background: var(--sys-surface, #fff);
    color: var(--sys-text, #0f172a);
    font-weight: 700;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .hx-root-btn.active {
    border-color: #f59e0b;
    background: rgba(245, 158, 11, 0.14);
    color: #b45309;
  }
  .theme-dark .hx-root-btn.active {
    color: #fde68a;
  }
  .hx-Scanner-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(255px, 1fr));
    gap: 12px;
  }
  .hx-card {
    padding: 16px;
    border-radius: 18px;
    border: 1.5px solid rgba(148, 163, 184, 0.24);
    background: var(--sys-surface, #fff);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .hx-lego-row {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border-radius: 14px;
    background: linear-gradient(135deg, rgba(16,185,129,0.08), rgba(245,158,11,0.08));
    border: 1px dashed rgba(16, 185, 129, 0.35);
  }
  .hx-piece-sem {
    padding: 6px 10px;
    border-radius: 10px;
    background: rgba(16, 185, 129, 0.18);
    color: #059669;
    font-weight: 800;
    text-align: center;
  }
  .theme-dark .hx-piece-sem { color: #6ee7b7; }
  .hx-piece-pho {
    padding: 6px 10px;
    border-radius: 10px;
    background: rgba(245, 158, 11, 0.18);
    color: #d97706;
    font-weight: 800;
    text-align: center;
  }
  .theme-dark .hx-piece-pho { color: #fcd34d; }
  .hx-forge-box {
    padding: 22px 18px;
    border-radius: 20px;
    background: linear-gradient(145deg, #0f172a, #1e293b);
    color: #f8fafc;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 14px;
    border: 1px solid rgba(251, 191, 36, 0.3);
  }
  .hx-rad-choices {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(135px, 1fr));
    gap: 10px;
    max-width: 620px;
    margin: 0 auto;
    width: 100%;
  }
  .hx-rad-choice {
    padding: 12px 10px;
    border-radius: 14px;
    border: 1.5px solid rgba(148, 163, 184, 0.3);
    background: rgba(30, 41, 59, 0.9);
    color: #f8fafc;
    cursor: pointer;
    font-weight: 700;
    transition: all 0.15s ease;
  }
  .hx-rad-choice:hover {
    border-color: #34d399;
    transform: translateY(-2px);
  }
`;

function ensureXrayCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-hx-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-hx-css';
  s.textContent = XRAY_CSS;
  document.head.appendChild(s);
}

export function buildFusionQuestions() {
  const all = [];
  for (const fam of HANZI_FAMILIES) {
    for (const d of fam.derivatives) {
      if (d.radical.length <= 2 && !d.radical.includes('+')) {
        all.push({
          root: fam.root,
          rootPy: fam.rootPy,
          ...d
        });
      }
    }
  }
  return all;
}

export function renderHanziXrayStudio(core, host) {
  ensureXrayCss();
  const esc = core?.escapeHtml || ((x) => String(x ?? ''));

  let mode = 'xray'; // 'xray' | 'forge'
  let famIdx = 0;

  const forgePool = buildFusionQuestions();
  let qIdx = 0;
  let score = 0;
  let forgeFeedback = null; // { ok: boolean, item }

  function getChoicesForQuestion(q) {
    const others = RADICAL_DISTRACTORS
      .filter((r) => r.radical !== q.radical)
      .sort((a, b) => (a.radical.charCodeAt(0) + q.hz.charCodeAt(0)) % 7 - 3)
      .slice(0, 3);
    const list = [{ radical: q.radical, radName: q.radName, correct: true }, ...others.map((o) => ({ ...o, correct: false }))];
    return list.sort((a, b) => a.radical.localeCompare(b.radical));
  }

  function render() {
    const fam = HANZI_FAMILIES[famIdx];

    host.innerHTML = `
      <div class="card-panel" style="display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
          <div>
            <span class="m1-tag">🧩 Hanzi LEGO X-Ray · ผ่าตัดโครงสร้างตัวจีน</span>
            <h2 style="margin:6px 0 4px">จำตัวแม่ 1 ตัว ปลดล็อกตระกูลศัพท์รวดเดียว 5 คำ!</h2>
            <p class="m1-muted" style="margin:0;font-size:13.5px">อักษรจีนกว่า 80% สร้างแบบตัวต่อ LEGO: <strong style="color:#059669">ซีกซ้ายบอกความหมาย</strong> + <strong style="color:#d97706">ซีกขวาใบ้เสียงอ่าน</strong> ไม่ต้องท่องขีดมั่วอีกต่อไป!</p>
          </div>
          <div style="display:flex;gap:8px">
            <button type="button" class="m1-pill ${mode === 'xray' ? 'active' : ''}" id="hx-mode-xray">🔬 ส่องกล้อง X-Ray (${HANZI_FAMILIES.length} ตระกูล)</button>
            <button type="button" class="m1-pill ${mode === 'forge' ? 'active' : ''}" id="hx-mode-forge">⚡ เกมประกอบร่างตัวจีน</button>
          </div>
        </div>

        ${mode === 'xray' ? `
          <div class="hx-root-pills">
            ${HANZI_FAMILIES.map((f, idx) => `
              <button type="button" class="hx-root-btn ${famIdx === idx ? 'active' : ''}" data-hx-fam="${idx}">
                <span class="hanzi-font" style="font-size:20px">${esc(f.root)}</span>
                <span>(${esc(f.rootPy)}) · ${f.derivatives.length} คำ</span>
              </button>
            `).join('')}
          </div>

          <div style="padding:14px 16px;border-radius:16px;background:rgba(245,158,11,0.10);border:1px solid rgba(245,158,11,0.32);display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <div>
              <div style="font-size:12px;font-weight:700;color:#d97706">🔑 ตัวแม่ใบ้เสียงอ่าน (Phonetic Root)</div>
              <div style="font-size:18px;font-weight:800;margin-top:2px">
                <span class="hanzi-font" style="font-size:26px">${esc(fam.root)}</span>
                <span style="margin-left:8px">${esc(fam.rootPy)}</span> — ${esc(fam.rootMeaning)}
              </div>
            </div>
            <button type="button" class="btn-secondary" id="hx-speak-root">🔊 ฟังเสียงตัวแม่</button>
          </div>

          <div class="hx-Scanner-grid">
            ${fam.derivatives.map((d, di) => `
              <div class="hx-card">
                <div style="display:flex;justify-content:space-between;align-items:flex-start">
                  <div>
                    <span class="hanzi-font" style="font-size:34px;font-weight:800">${esc(d.hz)}</span>
                    <span style="font-size:16px;font-weight:700;color:#059669;margin-left:8px">${esc(d.py)}</span>
                    <div style="font-weight:700;font-size:15px;margin-top:2px">${esc(d.th)}</div>
                  </div>
                  <button type="button" class="btn-secondary m1-mini-btn" data-hx-speak="${esc(d.hz)}">🔊 ฟัง</button>
                </div>

                <!-- LEGO X-Ray Equation -->
                <div class="hx-lego-row">
                  <div class="hx-piece-sem">
                    <div class="hanzi-font" style="font-size:20px">${esc(d.radical)}</div>
                    <div style="font-size:10.5px">${esc(d.radName)}</div>
                  </div>
                  <span style="font-weight:900">+</span>
                  <div class="hx-piece-pho">
                    <div class="hanzi-font" style="font-size:20px">${esc(fam.root)}</div>
                    <div style="font-size:10.5px">เสียง ${esc(fam.rootPy)}</div>
                  </div>
                  <span style="font-weight:900">=</span>
                  <div class="hanzi-font" style="font-size:24px;font-weight:900">${esc(d.hz)}</div>
                </div>

                <div style="font-size:12.5px;line-height:1.5;opacity:0.9">💡 ${esc(d.logic)}</div>

                <div style="padding:8px 10px;border-radius:10px;background:var(--sys-surface-2,rgba(148,163,184,0.1));font-size:12.5px;display:flex;justify-content:space-between;align-items:center;gap:6px">
                  <div>
                    <strong class="hanzi-font">${esc(d.example.hz)}</strong> (${esc(d.example.py)})
                    <div style="opacity:0.8">${esc(d.example.th)}</div>
                  </div>
                  <div style="display:flex;gap:4px">
                    <button type="button" class="m1-chip" data-hx-speak="${esc(d.example.hz)}" title="ฟังประโยค">🔊</button>
                    <button type="button" class="m1-chip" data-hx-save="${di}" title="เก็บเข้าคลัง">➕</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : (() => {
          const q = forgePool[qIdx % forgePool.length];
          const choices = getChoicesForQuestion(q);
          return `
            <div class="hx-forge-box">
              <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#94a3b8">
                <span>⚡ เตาหลอมประกอบร่างตัวจีน · ข้อ ${(qIdx % forgePool.length) + 1}/${forgePool.length}</span>
                <strong style="color:#34d399">คะแนนสะสม: ${score} แต้ม</strong>
              </div>

              <div>
                <div style="font-size:13px;color:#fcd34d;font-weight:700">โจทย์: ต้องการสร้างตัวอักษรที่มีความหมายว่า</div>
                <div style="font-size:24px;font-weight:900;margin:6px 0">"${esc(q.th)}" (${esc(q.py)})</div>
              </div>

              <div style="display:flex;justify-content:center;align-items:center;gap:14px;font-size:28px;font-weight:900">
                <div style="padding:14px 22px;border-radius:16px;border:2px dashed #34d399;color:#6ee7b7">
                  ${forgeFeedback ? `<span class="hanzi-font">${esc(q.radical)}</span>` : '❓ ซีกความหมาย'}
                </div>
                <span>+</span>
                <div style="padding:14px 22px;border-radius:16px;background:rgba(245,158,11,0.2);border:2px solid #f59e0b;color:#fde68a">
                  <span class="hanzi-font">${esc(q.root)}</span> <span style="font-size:14px">(${esc(q.rootPy)})</span>
                </div>
                <span>=</span>
                <div style="padding:14px 22px;border-radius:16px;background:rgba(255,255,255,0.1)">
                  ${forgeFeedback ? `<span class="hanzi-font" style="color:#fde047;font-size:34px">${esc(q.hz)}</span>` : '✨'}
                </div>
              </div>

              ${!forgeFeedback ? `
                <div style="font-size:13px;color:#cbd5e1">เลือก "หมวดนำบอกความหมาย" ที่ถูกต้องมาประกอบร่าง:</div>
                <div class="hx-rad-choices">
                  ${choices.map((c, ci) => `
                    <button type="button" class="hx-rad-choice" data-hx-ans="${ci}" data-hx-ok="${c.correct ? '1' : '0'}">
                      <div class="hanzi-font" style="font-size:26px;color:#6ee7b7">${esc(c.radical)}</div>
                      <div style="font-size:12px;margin-top:4px">${esc(c.radName)}</div>
                    </button>
                  `).join('')}
                </div>
              ` : `
                <div style="padding:14px;border-radius:14px;background:${forgeFeedback.ok ? 'rgba(16,185,129,0.2)' : 'rgba(245,158,11,0.2)'};border:1px solid ${forgeFeedback.ok ? '#34d399' : '#fbbf24'}">
                  <div style="font-weight:800;font-size:16px">
                    ${forgeFeedback.ok ? '🎉 ประกอบร่างสำเร็จ!' : '💡 จำเทคนิคนี้ไว้เลย:'}
                    <span class="hanzi-font" style="font-size:22px;margin:0 6px">${esc(q.hz)}</span> (${esc(q.py)} · ${esc(q.th)})
                  </div>
                  <div style="font-size:13px;margin-top:4px;color:#e2e8f0">${esc(q.logic)}</div>
                  <button type="button" class="btn-primary" id="hx-next-q" style="margin-top:10px">ประกอบตัวถัดไป →</button>
                </div>
              `}
            </div>
          `;
        })()}
      </div>
    `;

    host.querySelector('#hx-mode-xray')?.addEventListener('click', () => { mode = 'xray'; render(); });
    host.querySelector('#hx-mode-forge')?.addEventListener('click', () => { mode = 'forge'; forgeFeedback = null; render(); });

    host.querySelectorAll('[data-hx-fam]').forEach((b) => {
      b.addEventListener('click', () => {
        famIdx = Number(b.dataset.hxFam) || 0;
        core?.speak?.(HANZI_FAMILIES[famIdx].root);
        render();
      });
    });

    host.querySelector('#hx-speak-root')?.addEventListener('click', () => core?.speak?.(fam.root));
    host.querySelectorAll('[data-hx-speak]').forEach((b) => {
      b.addEventListener('click', () => core?.speak?.(b.dataset.hxSpeak));
    });
    host.querySelectorAll('[data-hx-save]').forEach((b) => {
      b.addEventListener('click', (e) => {
        const d = fam.derivatives[Number(b.dataset.hxSave)];
        if (!d) return;
        addToReviewQueue(core, { hz: d.hz, py: d.py, th: d.th, source: `Hanzi X-Ray · ตระกูล ${fam.root}` });
        e.currentTarget.textContent = '✓';
        core?.showToast?.(`เก็บตัวอักษร "${d.hz}" เข้าคลังทบทวนแล้ว!`);
      });
    });

    host.querySelectorAll('[data-hx-ans]').forEach((b) => {
      b.addEventListener('click', () => {
        const q = forgePool[qIdx % forgePool.length];
        const ok = b.dataset.hxOk === '1';
        forgeFeedback = { ok, item: q };
        core?.speak?.(q.hz);
        if (ok) {
          score += 10;
          core?.playChime?.('ok');
          core?.addXp?.(10, 'hanzi-xray-forge');
        } else {
          core?.playChime?.('err');
          recordAiWeakItem(core, {
            hz: q.hz,
            py: q.py,
            th: q.th,
            score: 70,
            source: 'Hanzi LEGO Forge',
            tip: q.logic
          });
        }
        render();
      });
    });

    host.querySelector('#hx-next-q')?.addEventListener('click', () => {
      qIdx++;
      forgeFeedback = null;
      render();
    });
  }

  render();
}
