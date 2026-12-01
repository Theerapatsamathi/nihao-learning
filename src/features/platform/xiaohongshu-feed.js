// Xiaohongshu 小红书 (RedNote) Lifestyle Feed & AI Comment Lab (📕 ฟีดโซเชียลจีนจำลอง + สแลงวัยรุ่นจีน)
// - Authentic RedNote card grid with photorealistic China photography
// - Curated viral slangglossary (打卡, 种草, 避雷, 绝绝子, 宝藏小店, 氛围感拉满, 性价比高, 打工人)
// - Voice or Text Chinese commenting -> Real-time Cloud AI reply from the Chinese creator (博主)!

import { startSmartVoiceCapture, addToReviewQueue } from '../speak-studio/speech.js';
import { replyXiaohongshuComment } from '../../modules/gcp-ai.js';

export const XHS_POSTS = [
  {
    id: 'shanghai-cafe',
    author: '上海小鹿 🦌',
    location: '上海 · 外滩',
    photo: '/lofi/shanghai-bund.jpg',
    likes: 1284,
    titleHz: '上海外滩这家宝藏咖啡店，夜景绝绝子！✨',
    titlePy: 'Shànghǎi Wàitān zhè jiā bǎozàng kāfēidiàn, yèjǐng juéjuézǐ!',
    titleTh: 'ร้านกาแฟลับแถวเดอะบันด์เซี่ยงไฮ้ร้านนี้ วิวกลางคืนปังไม่ไหว! ✨',
    bodyHz: '周末去外滩打卡，发现了这家超美的咖啡馆！坐在窗边喝拿铁，氛围感拉满，拍照特别出片，强烈种草给大家！',
    bodyPy: 'Zhōumò qù Wàitān dǎkǎ, fāxiàn le zhè jiā chāo měi de kāfēiguǎn! Zuò zài chuāngbiān hē nátiě, fēnwéigǎn lāmǎn, pāizhào tèbié chūpiàn, qiángliè zhòngcǎo gěi dàjiā!',
    bodyTh: 'สุดสัปดาห์ไปเช็กอินเดอะบันด์ เจอคาเฟ่สวยสุดๆ ร้านนี้! นั่งจิบลาเต้ริมหน้าต่าง มู้ดดีเต็มสิบ ถ่ายรูปขึ้นกล้องมาก ขอป้ายยาแรงๆ ให้ทุกคนเลย!',
    tags: ['#上海探店', '#外滩夜景', '#周末去哪儿'],
    slang: [
      { hz: '宝藏', py: 'bǎozàng', th: 'ร้านลับ/ของดีดั่งขุมทรัพย์ (คำชมฮิตในเสี่ยวหงชู)' },
      { hz: '绝绝子', py: 'juéjuézǐ', th: 'สุดปัง / ดีงามพระรามแปด!' },
      { hz: '打卡', py: 'dǎkǎ', th: 'ไปเช็กอินถ่ายรูปสถานที่ฮิต' },
      { hz: '氛围感拉满', py: 'fēnwéigǎn lāmǎn', th: 'บรรยากาศ/มู้ดดีเต็มแม็กซ์!' },
      { hz: '种草', py: 'zhòngcǎo', th: 'ป้ายยา / ทำให้คนอื่นอยากตามไปซื้อหรือไปเที่ยว' }
    ],
    quickComments: [
      { hz: '哇，夜景太美了！被你种草了！', py: 'Wa, yèjǐng tài měi le! Bèi nǐ zhòngcǎo le!', th: 'ว้าว วิวกลางคืนสวยมาก! โดนคุณป้ายยาเข้าแล้ว!' },
      { hz: '请问这家店叫什么名字呀？人多吗？', py: 'Qǐngwèn zhè jiā diàn jiào shénme míngzi ya? Rén duō ma?', th: 'ขอถามหน่อยร้านนี้ชื่ออะไรคะ? คนเยอะไหม?' }
    ],
    seedComments: [
      { user: '奶茶女孩 🧋', hz: '求地址！下周去上海一定要去打卡！', th: 'ขอพิกัดหน่อย! อาทิตย์หน้าไปเซี่ยงไฮ้ต้องไปเช็กอินให้ได้!' }
    ]
  },
  {
    id: 'chongqing-hotpot',
    author: '重庆吃货阿杰 🌶️',
    location: '重庆 · 洪崖洞',
    photo: '/lofi/chongqing-glow.jpg',
    likes: 2410,
    titleHz: '来重庆千万别踩雷！本地人最爱的火锅店🍲',
    titlePy: 'Lái Chóngqìng qiānwàn bié cǎiléi! Běndìrén zuì ài de huǒguōdiàn',
    titleTh: 'มาฉงชิ่งห้ามพลาดท่าเด็ดขาด! ร้านหม้อไฟที่คนพื้นที่รักที่สุด 🍲',
    bodyHz: '很多游客去景区容易踩雷，这家巷子里的老火锅性价比超高！人均六十块就能吃到饱，不能吃辣的朋友记得点微辣或者鸳鸯锅哦！',
    bodyPy: 'Hěn duō yóukè qù jǐngqū róngyì cǎiléi, zhè jiā xiàngzi lǐ de lǎo huǒguō xìngjiàbǐ chāo gāo! Rénjūn liùshí kuài jiù néng chī dào bǎo, bù néng chī là de péngyou jìde diǎn wēilà huòzhě yuānyāngguō o!',
    bodyTh: 'นักท่องเที่ยวหลายคนไปย่านทัวร์แล้วเจอร้านพังง่ายมาก หม้อไฟเก่าแก่ในซอยนี้คุ้มราคาสุดๆ! ตกคนละ 60 หยวนก็อิ่มจุก เพื่อนๆ ที่กินเผ็ดไม่ได้อย่าลืมสั่งเผ็ดน้อยหรือหม้อสองช่องนะ!',
    tags: ['#重庆火锅', '#避雷指南', '#本地人推荐'],
    slang: [
      { hz: '踩雷 / 避雷', py: 'cǎiléi / bìléi', th: 'เหยียบกับดักเจอของแย่ / รีวิวเตือนภัยร้านพัง' },
      { hz: '性价比超高', py: 'xìngjiàbǐ chāo gāo', th: 'คุ้มค่าคุ้มราคาสุดๆ!' },
      { hz: '人均', py: 'rénjūn', th: 'ราคาเฉลี่ยต่อหัว' },
      { hz: '鸳鸯锅', py: 'yuānyāngguō', th: 'หม้อไฟ 2 ช่อง (ซุปเผ็ด+ซุปจืด)' }
    ],
    quickComments: [
      { hz: '太实用了！我是泰国人，很喜欢吃火锅！', py: 'Tài shíyòng le! Wǒ shì Tàiguórén, hěn xǐhuan chī huǒguō!', th: 'มีประโยชน์มากเลย! ฉันเป็นคนไทย ชอบกินหม้อไฟมาก!' },
      { hz: '重庆的微辣是不是也很辣呀？😂', py: 'Chóngqìng de wēilà shìbushì yě hěn là ya?', th: 'เผ็ดน้อยของฉงชิ่งนี่จริงๆ ก็ยังเผ็ดมากใช่ไหมคะ? 😂' }
    ],
    seedComments: [
      { user: '爱吃毛肚 🥢', hz: '这家真的yyds，毛肚和肥牛必点！', th: 'ร้านนี้คือที่สุดตลอดกาล (yyds) ผ้าขี้ริ้วกับเนื้อสไลด์ต้องสั่ง!' }
    ]
  },
  {
    id: 'beijing-winter',
    author: '北漂圆圆 ❄️',
    location: '北京 · 故宫角楼',
    photo: '/lofi/beijing-snow.jpg',
    photoAlt: 'Beijing winter snow',
    likes: 3190,
    titleHz: '下雪的北京太浪漫了！一秒穿越回古代❄️🏮',
    titlePy: 'Xiàxuě de Běijīng tài làngmàn le! Yì miǎo chuānyuè huí gǔdài',
    titleTh: 'ปักกิ่งตอนหิมะตกโรแมนติกมาก! เหมือนทะลุมิติย้อนกลับไปยุคโบราณในวิเดียว ❄️🏮',
    bodyHz: '今天北京零下五度，一下雪北京就变成了北平。大家一月份来北京旅游，一定要穿羽绒服和保暖内衣，注意保暖哦！',
    bodyPy: 'Jīntiān Běijīng língxià wǔ dù, yí xiàxuě Běijīng jiù biànchéng le Běipíng. Dàjiā yīyuèfèn lái Běijīng lǚyóu, yídìng yào chuān yǔróngfú hé bǎonuǎn nèiyī, zhùyì bǎonuǎn o!',
    bodyTh: 'วันนี้ปักกิ่งติดลบ 5 องศา พอหิมะตกปุ๊บปักกิ่งก็กลายร่างเป็นเมืองเป่ยผิงทันที ทุกคนที่มาเที่ยวปักกิ่งเดือนมกราคม ต้องใส่เสื้อขนเป็ดและลองจอนกันหนาว ดูแลร่างกายให้อบอุ่นด้วยนะ!',
    tags: ['#北京下雪', '#故宫', '#冬季穿搭'],
    slang: [
      { hz: '穿越', py: 'chuānyuè', th: 'ทะลุมิติย้อนเวลา (คำฮิตจากซีรีส์จีน)' },
      { hz: '零下五度', py: 'língxià wǔ dù', th: 'อุณหภูมิติดลบ 5 องศา' },
      { hz: '羽绒服', py: 'yǔróngfú', th: 'เสื้อกันหนาวขนเป็ด (Down Jacket)' },
      { hz: '保暖', py: 'bǎonuǎn', th: 'รักษาร่างกายให้อบอุ่น' }
    ],
    quickComments: [
      { hz: '好美啊！我一月份要去北京看雪！', py: 'Hǎo měi a! Wǒ yīyuèfèn yào qù Běijīng kàn xuě!', th: 'สวยจังเลย! เดือนมกราคมนี้ฉันจะไปดูหิมะที่ปักกิ่ง!' },
      { hz: '故宫门票需要提前几天预约呢？', py: 'Gùgōng ménpiào xūyào tíqián jǐ tiān yùyuē ne?', th: 'ตั๋วพระราชวังต้องห้ามต้องจองล่วงหน้ากี่วันคะ?' }
    ],
    seedComments: [
      { user: '南方小土豆 🥔', hz: '南方人太羡慕了，好想去看雪！', th: 'คนจีนทางใต้อิจฉาหนักมาก อยากไปดูหิมะจัง!' }
    ]
  },
  {
    id: 'suzhou-tea',
    author: '江南茶语 🍵',
    location: '苏州 · 平江路',
    photo: '/lofi/suzhou-teahouse.jpg',
    likes: 965,
    titleHz: '打工人周末治愈时刻：在苏州听雨喝茶🍵',
    titlePy: 'Dǎgōngrén zhōumò zhìyù shíkè: zài Sūzhōu tīng yǔ hē chá',
    titleTh: 'โมเมนต์ฮีลใจวันหยุดของมนุษย์ออฟฟิศ: นั่งฟังเสียงฝนจิบชาที่ซูโจว 🍵',
    bodyHz: '平时工作压力太大，周末坐高铁半小时到苏州。点一壶碧螺春，听着窗外的雨声，整个人都放松下来了。',
    bodyPy: 'Píngshí gōngzuò yālì tài dà, zhōumò zuò gāotiě bàn xiǎoshí dào Sūzhōu. Diǎn yì hú Bìluóchūn, tīngzhe chuāngwài de yǔshēng, zhěnggè rén dōu fàngsōng xiàlái le.',
    bodyTh: 'วันธรรมดางานกดดันมาก วันหยุดเลยนั่งรถไฟความเร็วสูงครึ่งชั่วโมงมาซูโจว สั่งชาปี้หลัวชุนสักกา นั่งฟังเสียงฝนโปรยปรายนอกหน้าต่าง ผ่อนคลายไปทั้งตัวเลย',
    tags: ['#打工人日常', '#苏州慢生活', '#中式美学'],
    slang: [
      { hz: '打工人', py: 'dǎgōngrén', th: 'มนุษย์เงินเดือน / คนทำงานสู้ชีวิต (สแลงฮิตมาก!)' },
      { hz: '治愈', py: 'zhìyù', th: 'เยียวยาหัวใจ / ฮีลใจ' },
      { hz: '高铁', py: 'gāotiě', th: 'รถไฟความเร็วสูงของจีน' },
      { hz: '放松', py: 'fàngsōng', th: 'ผ่อนคลายสบายใจ' }
    ],
    quickComments: [
      { hz: '太治愈了！我也想坐高铁去苏州喝茶。', py: 'Tài zhìyù le! Wǒ yě xiǎng zuò gāotiě qù Sūzhōu hē chá.', th: 'ฮีลใจสุดๆ! ฉันก็อยากนั่งรถไฟความเร็วสูงไปจิบชาที่ซูโจวบ้าง' },
      { hz: '打工人加油！周末好好休息吧！', py: 'Dǎgōngrén jiāyóu! Zhōumò hǎohǎo xiūxi ba!', th: 'มนุษย์ออฟฟิศสู้ๆ นะ! วันหยุดพักผ่อนให้เต็มที่เลย!' }
    ],
    seedComments: []
  }
];

const XHS_CSS = `
  .xhs-layout {
    display: grid;
    grid-template-columns: 310px 1fr;
    gap: 18px;
    align-items: start;
  }
  @media (max-width: 960px) {
    .xhs-layout { grid-template-columns: 1fr; }
  }
  .xhs-feed-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
  }
  @media (max-width: 960px) {
    .xhs-feed-list { grid-template-columns: repeat(2, 1fr); }
  }
  @media (max-width: 520px) {
    .xhs-feed-list { grid-template-columns: 1fr; }
  }
  .xhs-mini-card {
    border-radius: 16px;
    overflow: hidden;
    border: 2px solid transparent;
    background: var(--sys-surface, #fff);
    box-shadow: 0 6px 18px rgba(15, 23, 42, 0.08);
    cursor: pointer;
    text-align: left;
    padding: 0;
    transition: all 0.16s ease;
  }
  .xhs-mini-card.active {
    border-color: #ff2442;
    box-shadow: 0 8px 24px rgba(255, 36, 66, 0.2);
  }
  .xhs-mini-img {
    width: 100%;
    height: 128px;
    object-fit: cover;
    display: block;
  }
  .xhs-detail-card {
    border-radius: 22px;
    overflow: hidden;
    background: var(--sys-surface, #fff);
    border: 1px solid rgba(148, 163, 184, 0.24);
    box-shadow: 0 14px 36px rgba(15, 23, 42, 0.1);
  }
  .xhs-hero-img {
    width: 100%;
    max-height: 290px;
    object-fit: cover;
    display: block;
  }
  .xhs-red-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    background: #ff2442;
    color: #fff;
    font-size: 11.5px;
    font-weight: 800;
  }
  .xhs-slang-chip {
    padding: 6px 11px;
    border-radius: 999px;
    border: 1px solid rgba(255, 36, 66, 0.32);
    background: rgba(255, 36, 66, 0.07);
    color: var(--sys-text, #0f172a);
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .xhs-slang-chip:hover {
    background: rgba(255, 36, 66, 0.16);
  }
`;

function ensureXhsCss() {
  if (typeof document === 'undefined' || document.getElementById('nihao-xhs-css')) return;
  const s = document.createElement('style');
  s.id = 'nihao-xhs-css';
  s.textContent = XHS_CSS;
  document.head.appendChild(s);
}

export function renderXiaohongshuFeed(core, host) {
  ensureXhsCss();
  const esc = core?.escapeHtml || ((x) => String(x ?? ''));

  let postIdx = 0;
  let showTrans = true;
  let activeSlang = null;
  let likedIds = new Set();
  let busyReply = false;
  let listeningMic = false;
  let micCtrl = null;

  // Map postId -> array of { user, hz, py?, th?, coachNote?, isCreator? }
  const commentsByPost = new Map();
  for (const p of XHS_POSTS) {
    commentsByPost.set(p.id, [...(p.seedComments || [])]);
  }

  function stopMic() {
    listeningMic = false;
    if (micCtrl) {
      try { micCtrl.cancel ? micCtrl.cancel() : micCtrl.stop(); } catch (_) {}
      micCtrl = null;
    }
  }

  async function submitComment(text) {
    const clean = String(text || '').trim();
    if (!clean || busyReply) return;
    const post = XHS_POSTS[postIdx];
    const list = commentsByPost.get(post.id) || [];
    list.push({ user: 'คุณ (ผู้เรียนไทย 🇹🇭)', hz: clean });
    commentsByPost.set(post.id, list);
    busyReply = true;
    render();

    try {
      const rep = await replyXiaohongshuComment({
        authorName: post.author,
        postTitle: post.titleHz,
        postBody: post.bodyHz,
        commentText: clean
      });
      list.push({
        user: `${post.author} · 作者`,
        isCreator: true,
        hz: rep.replyHz,
        py: rep.replyPy,
        th: rep.replyTh,
        coachNote: rep.coachNote
      });
      core?.addXp?.(15, 'xhs-comment-ai');
      core?.logActivity?.(1);
      core?.speak?.(rep.replyHz);
    } catch (_) {
      list.push({
        user: `${post.author} · 作者`,
        isCreator: true,
        hz: '姐妹太棒啦！欢迎你来中国玩，有问题随时问我哦！❤️✨',
        py: 'Jiěmèi tài bàng la! Huānyíng nǐ lái Zhōngguó wán, yǒu wèntí suíshí wèn wǒ o!',
        th: 'สุดยอดเลยค่ะตัวเอง! ยินดีต้อนรับมาเที่ยวจีนนะ มีคำถามทักถามเราได้ตลอดเลย! ❤️✨',
        coachNote: 'คอมเมนต์เป็นธรรมชาติมาก! ใช้คุยกับคนจีนใน 小红书 ได้จริงเลยครับ'
      });
      core?.addXp?.(10, 'xhs-comment');
    } finally {
      busyReply = false;
      render();
    }
  }

  function render() {
    const post = XHS_POSTS[postIdx];
    const isLiked = likedIds.has(post.id);
    const comments = commentsByPost.get(post.id) || [];

    host.innerHTML = `
      <div class="xhs-layout">
        <!-- Left Discovery Feed -->
        <div class="xhs-feed-list">
          ${XHS_POSTS.map((p, i) => `
            <button type="button" class="xhs-mini-card ${postIdx === i ? 'active' : ''}" data-xhs-post="${i}">
              <img class="xhs-mini-img" src="${esc(p.photo)}" alt="${esc(p.location)}" loading="lazy" />
              <div style="padding:10px 12px">
                <div class="hanzi-font" style="font-weight:800;font-size:13.5px;line-height:1.4;color:var(--sys-text)">${esc(p.titleHz)}</div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px;font-size:11.5px;color:var(--sys-label-2,#64748b)">
                  <span>${esc(p.author)}</span>
                  <span>❤️ ${p.likes + (likedIds.has(p.id) ? 1 : 0)}</span>
                </div>
              </div>
            </button>
          `).join('')}
        </div>

        <!-- Right Interactive Post + Comment Lab -->
        <div class="xhs-detail-card">
          <img class="xhs-hero-img" src="${esc(post.photo)}" alt="${esc(post.titleHz)}" />
          <div style="padding:18px 20px;display:flex;flex-direction:column;gap:12px">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
              <div style="display:flex;align-items:center;gap:8px">
                <span class="xhs-red-pill">小红书 RedNote</span>
                <strong>${esc(post.author)}</strong>
                <span style="font-size:12px;opacity:0.7">📍 ${esc(post.location)}</span>
              </div>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn-secondary m1-mini-btn" id="xhs-listen-post">🔊 ฟังอ่านโพสต์</button>
                <button type="button" class="btn-secondary m1-mini-btn" id="xhs-tog-trans">${showTrans ? '🙈 ซ่อนพินอิน/แปล' : '👁️ แสดงพินอิน/แปล'}</button>
                <button type="button" class="btn-secondary m1-mini-btn" id="xhs-like-btn" style="${isLiked ? 'color:#ff2442;border-color:#ff2442' : ''}">
                  ${isLiked ? '❤️' : '🤍'} ${post.likes + (isLiked ? 1 : 0)}
                </button>
              </div>
            </div>

            <div>
              <h3 class="hanzi-font" style="margin:0;font-size:21px;line-height:1.4">${esc(post.titleHz)}</h3>
              ${showTrans ? `
                <div style="font-size:13px;color:#059669;margin-top:3px">${esc(post.titlePy)}</div>
                <div style="font-size:14px;font-weight:600;margin-top:2px">${esc(post.titleTh)}</div>
              ` : ''}
            </div>

            <div style="padding:12px 14px;border-radius:14px;background:var(--sys-surface-2,rgba(148,163,184,0.09));line-height:1.65">
              <div class="hanzi-font" style="font-size:16.5px">${esc(post.bodyHz)}</div>
              ${showTrans ? `
                <div style="font-size:12.5px;color:#0284c7;margin-top:6px">${esc(post.bodyPy)}</div>
                <div style="font-size:13.5px;opacity:0.9;margin-top:4px">${esc(post.bodyTh)}</div>
              ` : ''}
              <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;color:#1d4ed8;font-size:12.5px;font-weight:700">
                ${post.tags.map((t) => `<span class="hanzi-font">${esc(t)}</span>`).join('')}
              </div>
            </div>

            <!-- Slang Spotlight -->
            <div>
              <div style="font-size:12.5px;font-weight:800;margin-bottom:6px;color:#ff2442">🔥 ศัพท์โซเชียล & สแลงจีนในโพสต์นี้ (แตะเพื่อฟังและเก็บเข้าคลัง):</div>
              <div style="display:flex;gap:7px;flex-wrap:wrap">
                ${post.slang.map((sl, si) => `
                  <button type="button" class="xhs-slang-chip hanzi-font" data-xhs-slang="${si}">${esc(sl.hz)} 🔍</button>
                `).join('')}
              </div>
              ${activeSlang ? `
                <div style="margin-top:8px;padding:10px 14px;border-radius:12px;background:rgba(255,36,66,0.08);border:1px solid rgba(255,36,66,0.28);display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                  <div>
                    <strong class="hanzi-font" style="font-size:18px;color:#ff2442">${esc(activeSlang.hz)}</strong>
                    <span style="margin-left:6px;font-weight:700">${esc(activeSlang.py)}</span>
                    <span style="margin-left:6px">— ${esc(activeSlang.th)}</span>
                  </div>
                  <button type="button" class="btn-primary m1-mini-btn" id="xhs-save-slang" style="background:#ff2442">➕ เก็บคำแสลงนี้</button>
                </div>
              ` : ''}
            </div>

            <!-- Comments & Creator AI Reply Lab -->
            <div style="border-top:1px solid rgba(148,163,184,0.22);padding-top:12px">
              <div style="font-weight:800;font-size:14px;margin-bottom:8px">💬 คอมเมนต์คุยกับเจ้าของโพสต์ชาวจีน (${comments.length})</div>

              <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px">
                ${comments.map((c, ci) => `
                  <div style="padding:10px 12px;border-radius:12px;background:${c.isCreator ? 'rgba(255,36,66,0.07)' : 'var(--sys-surface-2,rgba(148,163,184,0.1))'};border:1px solid ${c.isCreator ? 'rgba(255,36,66,0.26)' : 'transparent'}">
                    <div style="display:flex;justify-content:space-between;align-items:center;font-size:11.5px;font-weight:700;opacity:0.8">
                      <span>${esc(c.user)}</span>
                      ${c.hz ? `<button type="button" class="m1-chip" style="padding:1px 7px;font-size:10.5px" data-xhs-cspeak="${ci}">🔊 ฟัง</button>` : ''}
                    </div>
                    <div class="hanzi-font" style="font-size:15px;font-weight:700;margin-top:3px">${esc(c.hz)}</div>
                    ${c.py ? `<div style="font-size:12px;color:#059669">${esc(c.py)}</div>` : ''}
                    ${c.th ? `<div style="font-size:12.5px;opacity:0.85">${esc(c.th)}</div>` : ''}
                    ${c.coachNote ? `<div style="margin-top:5px;font-size:12px;color:#7c3aed;font-weight:600">💡 ครู AI ชม: ${esc(c.coachNote)}</div>` : ''}
                  </div>
                `).join('')}
                ${busyReply ? `<div style="font-size:13px;color:#ff2442;font-weight:700">⏳ ${esc(post.author)} กำลังพิมพ์ตอบกลับคอมเมนต์ของคุณ...</div>` : ''}
              </div>

              <div style="font-size:12px;font-weight:700;margin-bottom:6px;opacity:0.8">✨ จิ้มประโยคสำเร็จรูปส่งคอมเมนต์ได้เลย:</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px">
                ${post.quickComments.map((qc, qi) => `
                  <button type="button" class="m1-chip" data-xhs-qcom="${qi}" ${busyReply ? 'disabled' : ''} title="${esc(qc.th)}">
                    💬 <span class="hanzi-font">${esc(qc.hz)}</span>
                  </button>
                `).join('')}
              </div>

              <form id="xhs-comment-form" style="display:flex;gap:8px;flex-wrap:wrap">
                <input type="text" id="xhs-com-in" placeholder="พิมพ์คอมเมนต์ภาษาจีน หรือกดไมค์พูด..." style="flex:1;min-width:180px;padding:9px 12px;border-radius:999px;border:1.5px solid rgba(148,163,184,0.35)" ${busyReply ? 'disabled' : ''} />
                <button type="button" class="btn-secondary" id="xhs-mic-btn" ${busyReply ? 'disabled' : ''}>
                  ${listeningMic ? '⏹️ หยุดพูด' : '🎙️ พูดเม้นต์'}
                </button>
                <button type="submit" class="btn-primary" style="background:#ff2442" ${busyReply ? 'disabled' : ''}>ส่งคอมเมนต์</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;

    host.querySelectorAll('[data-xhs-post]').forEach((b) => {
      b.addEventListener('click', () => {
        stopMic();
        postIdx = Number(b.dataset.xhsPost) || 0;
        activeSlang = null;
        render();
      });
    });

    host.querySelector('#xhs-listen-post')?.addEventListener('click', () => core?.speak?.(`${post.titleHz}。${post.bodyHz}`));
    host.querySelector('#xhs-tog-trans')?.addEventListener('click', () => { showTrans = !showTrans; render(); });
    host.querySelector('#xhs-like-btn')?.addEventListener('click', () => {
      if (likedIds.has(post.id)) likedIds.delete(post.id);
      else {
        likedIds.add(post.id);
        core?.playChime?.('ok');
      }
      render();
    });

    host.querySelectorAll('[data-xhs-slang]').forEach((b) => {
      b.addEventListener('click', () => {
        const sl = post.slang[Number(b.dataset.xhsSlang)];
        if (sl) {
          activeSlang = sl;
          core?.speak?.(sl.hz);
          render();
        }
      });
    });

    host.querySelector('#xhs-save-slang')?.addEventListener('click', (e) => {
      if (!activeSlang) return;
      addToReviewQueue(core, {
        hz: activeSlang.hz,
        py: activeSlang.py,
        th: activeSlang.th,
        source: '小红书 Slang'
      });
      e.currentTarget.textContent = '✓ เก็บแล้ว';
      core?.showToast?.(`เก็บคำแสลง "${activeSlang.hz}" เข้าคลังแล้ว!`);
    });

    host.querySelectorAll('[data-xhs-cspeak]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = comments[Number(b.dataset.xhsCspeak)];
        if (c?.hz) core?.speak?.(c.hz);
      });
    });

    host.querySelectorAll('[data-xhs-qcom]').forEach((b) => {
      b.addEventListener('click', () => {
        const qc = post.quickComments[Number(b.dataset.xhsQcom)];
        if (qc?.hz) submitComment(qc.hz);
      });
    });

    host.querySelector('#xhs-mic-btn')?.addEventListener('click', () => {
      if (listeningMic) {
        micCtrl?.stop();
        return;
      }
      micCtrl = startSmartVoiceCapture({
        lang: 'zh-CN',
        onStart: () => { listeningMic = true; render(); },
        onInterim: (t) => {
          const inp = host.querySelector('#xhs-com-in');
          if (inp) inp.value = t;
        },
        onComplete: ({ transcript }) => {
          listeningMic = false;
          micCtrl = null;
          if (transcript) submitComment(transcript);
          else render();
        },
        onError: (msg) => {
          listeningMic = false;
          micCtrl = null;
          core?.showToast?.(msg);
          render();
        }
      });
    });

    host.querySelector('#xhs-comment-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = host.querySelector('#xhs-com-in');
      if (inp?.value?.trim()) submitComment(inp.value.trim());
    });
  }

  render();
  return { stop: stopMic };
}
