// China Super-App Simulator (📱 จำลองหน้าจอแอปจีนในชีวิตจริง 100%)
// Practice navigating pure-Chinese UIs before flying to China:
// 1) 🧋 สั่งชานม WeChat Mini-Program (เลือกแก้ว/น้ำแข็ง/ความหวาน/ท็อปปิ้ง/รับที่ร้าน)
// 2) 🚕 เรียกรถ Didi (滴滴出行 · เลือกประตูจุดรับ/ปลายทาง/ประเภทรถ/แชทบอกคนขับ)
// 3) 🚇 ตู้ซื้อตั๋วรถไฟใต้ดินจีน (เลือกสาย/สถานี/จำนวนใบ)
// 4) 💙 สแกนจ่าย Alipay / WeChat Pay (แยก 扫一扫 vs 付款码 + กรอกยอดเงิน + ใช้คูปอง)

import { recordAiWeakItem } from '../../modules/ai-memory.js';

export const CHINA_SUPERAPP_MODES = [
  { id: 'milktea', emoji: '🧋', name: 'สั่งชานม Mini-App', zhName: '茶姬点单' },
  { id: 'didi', emoji: '🚕', name: 'เรียกรถ Didi', zhName: '滴滴出行' },
  { id: 'metro', emoji: '🚇', name: 'ซื้อตั๋วรถไฟใต้ดิน', zhName: '地铁购票' },
  { id: 'pay', emoji: '💙', name: 'สแกนจ่าย Alipay', zhName: '支付宝扫码' }
];

export const MILKTEA_MISSIONS = [
  {
    thGoal: 'สั่ง "ชานมมะลิ (伯牙绝弦)" · รับที่ร้าน · แก้วใหญ่ · น้ำแข็งน้อย · หวาน 30% · ไม่เพิ่มท็อปปิ้ง',
    expected: { pickup: '门店自取', drink: '伯牙绝弦', cup: '大杯', ice: '少冰', sugar: '三分糖', topping: '不加料' }
  },
  {
    thGoal: 'สั่ง "ชานมไข่มุกน้ำตาลทรายแดง (黑糖珍珠牛乳)" · กินที่ร้าน · แก้วกลาง · อุ่นร้อน · หวานครึ่งเดียว · เพิ่มไข่มุกบุก',
    expected: { pickup: '堂食', drink: '黑糖珍珠牛乳', cup: '中杯', ice: '热饮', sugar: '五分糖', topping: '脆波波' }
  },
  {
    thGoal: 'สั่ง "ชาอู่หลงพีชขาว (白桃乌龙)" · รับที่ร้าน · แก้วใหญ่ · ไม่ใส่น้ำแข็ง · ไม่เติมน้ำตาล · เพิ่มวุ้นมะพร้าว',
    expected: { pickup: '门店自取', drink: '白桃乌龙', cup: '大杯', ice: '去冰', sugar: '不另外加糖', topping: '椰果' }
  }
];

export const DIDI_MISSIONS = [
  {
    thGoal: 'เรียกรถจาก "ประตูตะวันออก (东门)" ไป "พระราชวังต้องห้าม (故宫博物院)" · เลือกรถประหยัด (特惠快车) · ส่งแชทบอกคนขับว่า "ฉันใส่เสื้อสีขาว"',
    expected: { gate: '东门上车', dest: '故宫博物院', car: '特惠快车', msg: '师傅您好，我穿白色衣服' }
  },
  {
    thGoal: 'เรียกรถจาก "ประตูเหนือโรงแรม (酒店北门)" ไป "สนามบินปักกิ่ง (首都机场T3)" · เลือกรถ 6 ที่นั่งกระเป๋าใหญ่ (六座商务) · ส่งแชทบอกว่า "รออยู่ตรงป้ายรถ"',
    expected: { gate: '酒店北门', dest: '首都机场T3', car: '六座商务', msg: '我在车站牌这里等您' }
  }
];

export const METRO_MISSIONS = [
  {
    thGoal: 'ซื้อตั๋วรถไฟใต้ดิน "สาย 1 (1号线)" ไปสถานี "เทียนอันเหมินตะวันออก (天安门东)" จำนวน "2 ใบ" จ่ายด้วย "WeChat Pay"',
    expected: { line: '1号线', station: '天安门东', count: '2张', pay: '微信支付' }
  },
  {
    thGoal: 'ซื้อตั๋ว "สายสนามบิน (首都机场线)" ไปสถานี "ซานหยวนเฉียว (三元桥)" จำนวน "1 ใบ" จ่ายด้วย "Alipay"',
    expected: { line: '首都机场线', station: '三元桥', count: '1张', pay: '支付宝' }
  }
];

export const PAY_MISSIONS = [
  {
    thGoal: 'แม่ค้าชี้ป้าย QR ที่แปะหน้าร้าน แล้วบอกว่า "ยี่สิบแปดหยวนครึ่ง (二十八块五)" — เลือกโหมดสแกนให้ถูก กรอกยอด 28.5 และกดใช้คูปองลด 3 หยวน!',
    expected: { mode: '扫一扫', amount: '28.5', coupon: '满25减3' }
  },
  {
    thGoal: 'พนักงานเซเว่นถือเครื่องยิงบาร์โค้ดรอสแกนหน้าจอมือถือคุณ ยอด 15 หยวน (ไม่ต้องกรอกยอดเอง เลือกโหมดแสดงบาร์โค้ดให้ถูก!)',
    expected: { mode: '付款码', amount: 'AUTO', coupon: '不使用优惠' }
  }
];

const GLOSS = {
  '堂食': { py: 'tángshí', th: 'ทานที่ร้าน' },
  '门店自取': { py: 'méndiàn zìqǔ', th: 'รับกลับเองที่หน้าร้าน' },
  '伯牙绝弦': { py: 'Bóyá juéxián', th: 'ชานมมะลิซิกเนเจอร์' },
  '黑糖珍珠牛乳': { py: 'hēitáng zhēnzhū niúrǔ', th: 'นมสดไข่มุกบราวน์ชูการ์' },
  '白桃乌龙': { py: 'báitáo wūlóng', th: 'ชาอู่หลงพีชขาว' },
  '大杯': { py: 'dàbēi', th: 'แก้วใหญ่' },
  '中杯': { py: 'zhōngbēi', th: 'แก้วกลาง' },
  '标准冰': { py: 'biāozhǔn bīng', th: 'น้ำแข็งปกติ' },
  '少冰': { py: 'shǎobīng', th: 'น้ำแข็งน้อย' },
  '去冰': { py: 'qùbīng', th: 'ไม่ใส่น้ำแข็ง' },
  '热饮': { py: 'rèyǐn', th: 'เครื่องดื่มร้อน' },
  '全糖': { py: 'quántáng', th: 'หวานปกติ 100%' },
  '五分糖': { py: 'wǔfēn táng', th: 'หวานครึ่งเดียว 50%' },
  '三分糖': { py: 'sānfēn táng', th: 'หวานน้อย 30%' },
  '不另外加糖': { py: 'bú lìngwài jiātáng', th: 'ไม่เติมน้ำตาลเพิ่ม 0%' },
  '不加料': { py: 'bù jiāliào', th: 'ไม่เพิ่มท็อปปิ้ง' },
  '脆波波': { py: 'cuì bōbō', th: 'บุกคริสตัลกรุบกรอบ' },
  '椰果': { py: 'yēguǒ', th: 'วุ้นมะพร้าว' },
  '东门上车': { py: 'dōngmén shàngchē', th: 'ขึ้นรถที่ประตูตะวันออก' },
  '酒店北门': { py: 'jiǔdiàn běimén', th: 'ประตูเหนือของโรงแรม' },
  '故宫博物院': { py: 'Gùgōng Bówùyuàn', th: 'พระราชวังต้องห้าม' },
  '首都机场T3': { py: 'Shǒudū Jīchǎng T3', th: 'สนามบินปักกิ่ง อาคาร 3' },
  '三里屯太古里': { py: 'Sānlǐtún Tàigǔlǐ', th: 'ย่านช้อปปิ้งซานหลี่ถุน' },
  '特惠快车': { py: 'tèhuì kuàichē', th: 'รถประหยัดสุดคุ้ม' },
  '专车尊享': { py: 'zhuānchē zūnxiǎng', th: 'รถพรีเมียมบริการพิเศษ' },
  '六座商务': { py: 'liùzuò shāngwù', th: 'รถตู้ 6 ที่นั่ง (ใส่กระเป๋าใหญ่)' },
  '师傅您好，我穿白色衣服': { py: 'Shīfu nín hǎo, wǒ chuān báisè yīfu', th: 'สวัสดีครับคุณลุง ฉันใส่เสื้อสีขาว' },
  '我在车站牌这里等您': { py: 'Wǒ zài chēzhànpái zhèlǐ děng nín', th: 'ฉันรอคุณอยู่ตรงป้ายรถเมล์นี้' },
  '请慢点开，不着急': { py: 'Qǐng màn diǎn kāi, bù zháojí', th: 'ขับช้าๆ ได้เลย ไม่รีบครับ' },
  '1号线': { py: 'yī hào xiàn', th: 'รถไฟใต้ดินสาย 1' },
  '2号线': { py: 'èr hào xiàn', th: 'รถไฟใต้ดินสาย 2' },
  '首都机场线': { py: 'Shǒudū Jīchǎng xiàn', th: 'สายด่วนสนามบิน' },
  '天安门东': { py: 'Tiān’ānmén Dōng', th: 'สถานีเทียนอันเหมินตะวันออก' },
  '王府井': { py: 'Wángfǔjǐng', th: 'สถานีหวังฝูจิ่ง' },
  '三元桥': { py: 'Sānyuánqiáo', th: 'สถานีซานหยวนเฉียว' },
  '1张': { py: 'yì zhāng', th: '1 ใบ' },
  '2张': { py: 'liǎng zhāng', th: '2 ใบ' },
  '3张': { py: 'sān zhāng', th: '3 ใบ' },
  '微信支付': { py: 'Wēixìn Zhīfù', th: 'จ่ายผ่าน WeChat Pay' },
  '支付宝': { py: 'Zhīfùbǎo', th: 'จ่ายผ่าน Alipay' },
  '扫一扫': { py: 'sǎo yì sǎo', th: 'เปิดกล้องเราไปสแกนป้าย QR ร้าน' },
  '付款码': { py: 'fùkuǎnmǎ', th: 'เปิดบาร์โค้ดให้เครื่องร้านยิงเรา' },
  '满25减3': { py: 'mǎn 25 jiǎn 3', th: 'คูปองครบ ¥25 ลดทันที ¥3' },
  '不使用优惠': { py: 'bù shǐyòng yōuhuì', th: 'ไม่ใช้คูปองส่วนลด' }
};

const SIM_CSS = `
  .csa-layout {
    display: grid;
    grid-template-columns: minmax(280px, 1fr) minmax(320px, 410px);
    gap: 20px;
    align-items: start;
  }
  @media (max-width: 1080px) {
    .csa-layout { grid-template-columns: 1fr; }
  }
  .csa-phone {
    width: 100%;
    max-width: 400px;
    margin: 0 auto;
    border-radius: 34px;
    border: 8px solid #1e293b;
    background: #f8fafc;
    color: #0f172a;
    box-shadow: 0 24px 52px rgba(15, 23, 42, 0.28);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .csa-phone-status {
    background: #0f172a;
    color: #f8fafc;
    padding: 8px 18px;
    font-size: 11.5px;
    font-weight: 700;
    display: flex;
    justify-content: space-between;
  }
  .csa-app-header {
    padding: 12px 16px;
    font-weight: 800;
    font-size: 16px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #e2e8f0;
    background: #ffffff;
  }
  .csa-app-body {
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 540px;
    overflow-y: auto;
  }
  .csa-sec-lbl {
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    margin-bottom: 5px;
  }
  .csa-opt-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 7px;
  }
  .csa-opt-btn {
    padding: 9px 10px;
    border-radius: 12px;
    border: 1.5px solid #cbd5e1;
    background: #ffffff;
    color: #0f172a;
    text-align: left;
    cursor: pointer;
    transition: all 0.14s ease;
  }
  .csa-opt-btn.selected {
    border-color: #059669;
    background: #ecfdf5;
    color: #065f46;
    box-shadow: 0 0 0 1px #059669;
  }
  .csa-opt-zh {
    font-size: 14.5px;
    font-weight: 800;
    display: block;
  }
  .csa-opt-lens {
    font-size: 11px;
    color: #0284c7;
    margin-top: 2px;
    display: block;
  }
  .csa-submit-bar {
    padding: 12px 16px;
    background: #ffffff;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .csa-pay-btn {
    flex: 1;
    padding: 11px 16px;
    border-radius: 999px;
    border: none;
    background: linear-gradient(135deg, #059669, #0d9488);
    color: #ffffff;
    font-weight: 800;
    font-size: 15px;
    cursor: pointer;
  }
`;

function ensureSimCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-csa-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-csa-css';
  s.textContent = SIM_CSS;
  document.head.appendChild(s);
}

export function renderChinaSuperAppSim(core, host) {
  ensureSimCss();
  const esc = core?.escapeHtml || ((x) => String(x ?? ''));

  let appMode = 'milktea';
  let missionIdx = 0;
  let lensOn = false;
  let speakOnTap = true;
  let resultFeedback = null; // { ok: boolean, msg: string, missedKeys: string[] }

  const sel = {
    pickup: '堂食',
    drink: '伯牙绝弦',
    cup: '中杯',
    ice: '标准冰',
    sugar: '全糖',
    topping: '不加料',
    gate: '东门上车',
    dest: '三里屯太古里',
    car: '特惠快车',
    msg: '请慢点开，不着急',
    line: '1号线',
    station: '王府井',
    count: '1张',
    pay: '微信支付',
    mode: '扫一扫',
    amount: '',
    coupon: '不使用优惠'
  };

  function getMissionsForMode() {
    if (appMode === 'milktea') return MILKTEA_MISSIONS;
    if (appMode === 'didi') return DIDI_MISSIONS;
    if (appMode === 'metro') return METRO_MISSIONS;
    return PAY_MISSIONS;
  }

  function renderOptBtn(field, zhVal) {
    const g = GLOSS[zhVal];
    const active = sel[field] === zhVal;
    return `
      <button type="button" class="csa-opt-btn ${active ? 'selected' : ''}" data-csa-field="${field}" data-csa-val="${esc(zhVal)}">
        <span class="csa-opt-zh hanzi-font">${esc(zhVal)}</span>
        ${lensOn && g ? `<span class="csa-opt-lens">${esc(g.py)} · ${esc(g.th)}</span>` : ''}
      </button>
    `;
  }

  function checkMission() {
    const list = getMissionsForMode();
    const m = list[missionIdx % list.length];
    const exp = m.expected;
    const wrong = [];

    for (const [k, targetVal] of Object.entries(exp)) {
      if (k === 'amount' && targetVal === 'AUTO') continue;
      const userVal = String(sel[k] || '').trim();
      if (userVal !== targetVal) {
        wrong.push(targetVal);
      }
    }

    if (wrong.length === 0) {
      resultFeedback = {
        ok: true,
        msg: '🎉 ภารกิจสำเร็จเป๊ะ! คุณกดสั่งในหน้าจอจีนล้วนได้ถูกต้องทุกจุด รับ +25 XP!',
        missedKeys: []
      };
      core?.playChime?.('ok');
      core?.addXp?.(25, `china-superapp-${appMode}`);
      core?.logActivity?.(1);
    } else {
      resultFeedback = {
        ok: false,
        msg: `เกือบถูกแล้ว! ยังเลือกไม่ตรงโจทย์ ${wrong.length} จุด: ลองเช็กคำว่า ${wrong.join(' · ')} อีกทีนะ`,
        missedKeys: wrong
      };
      core?.playChime?.('err');
      // Save first missed real-world Chinese term into AI Memory so user reviews it later!
      const firstMiss = wrong[0];
      const g = GLOSS[firstMiss];
      if (g) {
        recordAiWeakItem(core, {
          hz: firstMiss,
          py: g.py,
          th: g.th,
          score: 72,
          source: 'China Super-App Sim',
          tip: 'คำศัพท์บนปุ่มแอปจีนที่กดพลาดในโหมดจำลอง'
        });
      }
    }
    render();
  }

  function renderPhoneBody() {
    if (appMode === 'milktea') {
      const price = (sel.cup === '大杯' ? 20 : 16) + (sel.topping === '不加料' ? 0 : 3);
      return `
        <div class="csa-app-header">
          <span class="hanzi-font">🧋 霸王茶姬 · 自助点单</span>
          <span style="font-size:12px;color:#059669">上海南京路店</span>
        </div>
        <div class="csa-app-body">
          <div>
            <div class="csa-sec-lbl hanzi-font">1. 取餐方式 ${lensOn ? '(วิธีรับเครื่องดื่ม)' : ''}</div>
            <div class="csa-opt-grid">
              ${['堂食', '门店自取'].map((v) => renderOptBtn('pickup', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">2. 人气饮品 ${lensOn ? '(เลือกเมนูชานม)' : ''}</div>
            <div class="csa-opt-grid">
              ${['伯牙绝弦', '黑糖珍珠牛乳', '白桃乌龙'].map((v) => renderOptBtn('drink', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">3. 杯型 ${lensOn ? '(ขนาดแก้ว)' : ''}</div>
            <div class="csa-opt-grid">
              ${['中杯', '大杯'].map((v) => renderOptBtn('cup', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">4. 温度 ${lensOn ? '(ระดับน้ำแข็ง/ความร้อน)' : ''}</div>
            <div class="csa-opt-grid">
              ${['标准冰', '少冰', '去冰', '热饮'].map((v) => renderOptBtn('ice', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">5. 糖度 ${lensOn ? '(ความหวาน)' : ''}</div>
            <div class="csa-opt-grid">
              ${['全糖', '五分糖', '三分糖', '不另外加糖'].map((v) => renderOptBtn('sugar', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">6. 小料 ${lensOn ? '(ท็อปปิ้ง)' : ''}</div>
            <div class="csa-opt-grid">
              ${['不加料', '脆波波', '椰果'].map((v) => renderOptBtn('topping', v)).join('')}
            </div>
          </div>
        </div>
        <div class="csa-submit-bar">
          <div>
            <div style="font-size:11px;color:#64748b" class="hanzi-font">合计</div>
            <strong style="font-size:20px;color:#dc2626">¥${price}</strong>
          </div>
          <button type="button" class="csa-pay-btn hanzi-font" id="csa-submit">立即支付 (ยืนยันออเดอร์)</button>
        </div>
      `;
    }

    if (appMode === 'didi') {
      return `
        <div class="csa-app-header">
          <span class="hanzi-font">🚕 滴滴出行 · 打车</span>
          <span style="font-size:12px;color:#ea580c">北京市</span>
        </div>
        <div class="csa-app-body">
          <div>
            <div class="csa-sec-lbl hanzi-font">🟢 上车点 ${lensOn ? '(จุดนัดขึ้นรถ)' : ''}</div>
            <div class="csa-opt-grid">
              ${['东门上车', '酒店北门'].map((v) => renderOptBtn('gate', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">🟠 您要去哪儿？ ${lensOn ? '(จุดหมายปลายทาง)' : ''}</div>
            <div class="csa-opt-grid">
              ${['故宫博物院', '首都机场T3', '三里屯太古里'].map((v) => renderOptBtn('dest', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">🚗 选择车型 ${lensOn ? '(ประเภทรถ)' : ''}</div>
            <div class="csa-opt-grid">
              ${['特惠快车', '专车尊享', '六座商务'].map((v) => renderOptBtn('car', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">💬 发消息给司机 ${lensOn ? '(ข้อความด่วนบอกคนขับ)' : ''}</div>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${['师傅您好，我穿白色衣服', '我在车站牌这里等您', '请慢点开，不着急'].map((v) => renderOptBtn('msg', v)).join('')}
            </div>
          </div>
        </div>
        <div class="csa-submit-bar">
          <button type="button" class="csa-pay-btn hanzi-font" id="csa-submit" style="background:linear-gradient(135deg,#ea580c,#f97316)">立即呼叫 (กดเรียกรถ)</button>
        </div>
      `;
    }

    if (appMode === 'metro') {
      const qty = parseInt(sel.count, 10) || 1;
      const unitFare = sel.line === '首都机场线' ? 25 : 4;
      return `
        <div class="csa-app-header">
          <span class="hanzi-font">🚇 北京地铁 · 自助售票机</span>
          <span style="font-size:12px;color:#0284c7">欢迎乘车</span>
        </div>
        <div class="csa-app-body">
          <div>
            <div class="csa-sec-lbl hanzi-font">1. 选择线路 ${lensOn ? '(เลือกสายรถไฟใต้ดิน)' : ''}</div>
            <div class="csa-opt-grid">
              ${['1号线', '2号线', '首都机场线'].map((v) => renderOptBtn('line', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">2. 到达车站 ${lensOn ? '(สถานีปลายทาง)' : ''}</div>
            <div class="csa-opt-grid">
              ${['天安门东', '王府井', '三元桥'].map((v) => renderOptBtn('station', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">3. 购票张数 ${lensOn ? '(จำนวนตั๋ว)' : ''}</div>
            <div class="csa-opt-grid">
              ${['1张', '2张', '3张'].map((v) => renderOptBtn('count', v)).join('')}
            </div>
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">4. 扫码付款方式 ${lensOn ? '(วิธีสแกนจ่าย)' : ''}</div>
            <div class="csa-opt-grid">
              ${['微信支付', '支付宝'].map((v) => renderOptBtn('pay', v)).join('')}
            </div>
          </div>
        </div>
        <div class="csa-submit-bar">
          <div>
            <div style="font-size:11px;color:#64748b" class="hanzi-font">票价</div>
            <strong style="font-size:20px;color:#0284c7">¥${qty * unitFare}</strong>
          </div>
          <button type="button" class="csa-pay-btn hanzi-font" id="csa-submit" style="background:linear-gradient(135deg,#0284c7,#2563eb)">确认购票 (ออกตั๋ว)</button>
        </div>
      `;
    }

    // Alipay / WeChat Pay mode
    return `
      <div class="csa-app-header" style="background:#1677ff;color:#fff">
        <span class="hanzi-font">💙 支付宝 Alipay</span>
        <span style="font-size:12px">安全支付</span>
      </div>
      <div class="csa-app-body">
        <div>
          <div class="csa-sec-lbl hanzi-font">1. 选择支付方式 ${lensOn ? '(เลือกโหมดสแกนให้ถูก!)' : ''}</div>
          <div class="csa-opt-grid">
            ${['扫一扫', '付款码'].map((v) => renderOptBtn('mode', v)).join('')}
          </div>
        </div>

        ${sel.mode === '扫一扫' ? `
          <div>
            <div class="csa-sec-lbl hanzi-font">2. 付款金额 (¥) ${lensOn ? '(กรอกยอดเงินหยวนตามที่แม่ค้าบอก)' : ''}</div>
            <input type="text" id="csa-amt-in" value="${esc(sel.amount)}" placeholder="输入金额 เช่น 28.5" style="width:100%;padding:11px 12px;border-radius:12px;border:1.5px solid #94a3b8;font-size:18px;font-weight:800" />
          </div>
          <div>
            <div class="csa-sec-lbl hanzi-font">3. 店铺优惠券 ${lensOn ? '(คูปองส่วนลด)' : ''}</div>
            <div class="csa-opt-grid">
              ${['满25减3', '不使用优惠'].map((v) => renderOptBtn('coupon', v)).join('')}
            </div>
          </div>
        ` : `
          <div style="padding:18px;border-radius:14px;background:#eff6ff;text-align:center;border:1px dashed #60a5fa">
            <div style="font-family:monospace;font-size:22px;letter-spacing:3px;font-weight:900">||| || |||| | ||| ||||</div>
            <div class="hanzi-font" style="font-size:13px;color:#1d4ed8;margin-top:6px">向商家展示付款码 ${lensOn ? '(ยื่นหน้าจอนี้ให้เครื่องยิงของร้านสแกน)' : ''}</div>
          </div>
        `}
      </div>
      <div class="csa-submit-bar">
        <button type="button" class="csa-pay-btn hanzi-font" id="csa-submit" style="background:#1677ff">确认付款 (ยืนยันการจ่ายเงิน)</button>
      </div>
    `;
  }

  function render() {
    const missions = getMissionsForMode();
    const curMission = missions[missionIdx % missions.length];

    host.innerHTML = `
      <div class="csa-layout">
        <div class="card-panel" style="display:flex;flex-direction:column;gap:14px">
          <div>
            <span class="m1-tag">📱 China Super-App Simulator · ฝึกกดแอปจีนของจริง</span>
            <h2 style="margin:6px 0 4px">ซ้อมใช้งานแอปจีนล้วนก่อนบินไปจีนจริง</h2>
            <p class="m1-muted" style="margin:0;font-size:13.5px">เวลาอยู่จีนต้องกดสั่งชานม เรียก Didi และจ่ายเงินบนหน้าจอภาษาจีนล้วน! อ่านภารกิจด้านล่างแล้วกดทำรายการในจอมือถือจำลองฝั่งขวาให้ถูกต้อง</p>
          </div>

          <div style="display:flex;gap:8px;flex-wrap:wrap">
            ${CHINA_SUPERAPP_MODES.map((m) => `
              <button type="button" class="m1-pill ${appMode === m.id ? 'active' : ''}" data-csa-mode="${m.id}">
                ${m.emoji} ${esc(m.name)}
              </button>
            `).join('')}
          </div>

          <div style="padding:16px;border-radius:16px;background:rgba(16,185,129,0.09);border:1.5px solid rgba(16,185,129,0.35)">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px">
              <strong style="color:#059669">🎯 ภารกิจที่ ${(missionIdx % missions.length) + 1}/${missions.length}</strong>
              <button type="button" class="btn-secondary m1-mini-btn" id="csa-next-mission">🎲 เปลี่ยนโจทย์ใหม่</button>
            </div>
            <div style="font-size:15px;font-weight:700;line-height:1.55">${esc(curMission.thGoal)}</div>
          </div>

          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
            <button type="button" class="btn-secondary ${lensOn ? 'active' : ''}" id="csa-tog-lens" style="${lensOn ? 'border-color:#0284c7;background:rgba(2,132,199,0.12)' : ''}">
              🔍 ${lensOn ? 'ปิดแว่นขยายแปลไทย (โหมดจีนล้วน)' : 'เปิดแว่นขยายส่องพินอิน/แปลไทย'}
            </button>
            <label class="m1-toggle-chip">
              <input type="checkbox" id="csa-speak-chk" ${speakOnTap ? 'checked' : ''} />
              <span>🔊 อ่านออกเสียงคำจีนทุกครั้งที่แตะปุ่ม</span>
            </label>
          </div>

          ${resultFeedback ? `
            <div style="padding:14px;border-radius:14px;border:1.5px solid ${resultFeedback.ok ? '#10b981' : '#f59e0b'};background:${resultFeedback.ok ? 'rgba(16,185,129,0.12)' : 'rgba(245,158,11,0.12)'}">
              <div style="font-weight:700">${esc(resultFeedback.msg)}</div>
              ${resultFeedback.ok ? `
                <button type="button" class="btn-primary m1-mini-btn" id="csa-win-next" style="margin-top:8px">ลุยภารกิจถัดไป →</button>
              ` : ''}
            </div>
          ` : ''}
        </div>

        <!-- Simulated Chinese Smartphone -->
        <div class="csa-phone">
          <div class="csa-phone-status">
            <span>09:41 · 中国移动 5G</span>
            <span>🔋 98%</span>
          </div>
          ${renderPhoneBody()}
        </div>
      </div>
    `;

    host.querySelectorAll('[data-csa-mode]').forEach((b) => {
      b.addEventListener('click', () => {
        appMode = b.dataset.csaMode;
        missionIdx = 0;
        resultFeedback = null;
        render();
      });
    });

    host.querySelector('#csa-next-mission')?.addEventListener('click', () => {
      missionIdx++;
      resultFeedback = null;
      render();
    });

    host.querySelector('#csa-win-next')?.addEventListener('click', () => {
      missionIdx++;
      resultFeedback = null;
      render();
    });

    host.querySelector('#csa-tog-lens')?.addEventListener('click', () => {
      lensOn = !lensOn;
      render();
    });

    host.querySelector('#csa-speak-chk')?.addEventListener('change', (e) => {
      speakOnTap = Boolean(e.target.checked);
    });

    host.querySelectorAll('[data-csa-field]').forEach((b) => {
      b.addEventListener('click', () => {
        const f = b.dataset.csaField;
        const v = b.dataset.csaVal;
        sel[f] = v;
        resultFeedback = null;
        if (speakOnTap) core?.speak?.(v);
        render();
      });
    });

    host.querySelector('#csa-amt-in')?.addEventListener('input', (e) => {
      sel.amount = e.target.value;
    });

    host.querySelector('#csa-submit')?.addEventListener('click', checkMission);
  }

  render();
}
