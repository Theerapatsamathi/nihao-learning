// games-reading feature group entry
import './style.css';
import { renderGamesSection } from './games.js';
import { renderStoriesSection } from './stories.js';
import { renderScenesSection } from './scenes.js';
import { renderPodcastSection } from './podcast.js';
import { renderCultureSection, renderCultureWidget } from './culture.js';
import { renderSmartImporterSection } from './smart-importer.js';
import { renderSnapCameraSection } from './snap-camera.js';
import { renderDualSubPlayerSection } from './dual-sub-player.js';
import { closeWordPopover } from './word-popover.js';
import { getGrExt, esc } from './utils.js';
import { GRADED_STORIES } from './data-stories.js';
import { IMMERSIVE_SCENES } from './data-scenes.js';
import { PODCAST_EPISODES } from './data-podcast.js';
import { CULTURE_CARDS } from './data-culture.js';

const core = window.NihaoCore;

const ZH_SUBTABS = [
  { id: 'home', emoji: '🏠', label: 'หน้าหลัก' },
  { id: 'dualsub', emoji: '🎬', label: 'คลิปซับ 2 ภาษา (A-B Loop)' },
  { id: 'importer', emoji: '🎵', label: 'แกะเพลง/ซับจีน' },
  { id: 'snap', emoji: '📸', label: 'ถ่ายรูปแปลเมนู' },
  { id: 'games', emoji: '🎮', label: 'มินิเกม (4)' },
  { id: 'stories', emoji: '📖', label: 'นิทาน & คาราโอเกะ' },
  { id: 'scenes', emoji: '🎬', label: 'ฉากจำลอง' },
  { id: 'podcast', emoji: '🎧', label: 'พอดแคสต์' },
  { id: 'culture', emoji: '🏮', label: 'วัฒนธรรมจีน' }
];

function getCourseSubtabs(courseId) {
  if (courseId === 'en') {
    return [
      { id: 'home', emoji: '🏠', label: 'Media Hub' },
      { id: 'dualsub', emoji: '🎬', label: 'Dual-Subtitle Player' },
      { id: 'importer', emoji: '🎵', label: 'Smart Phrase Reader' },
      { id: 'snap', emoji: '📸', label: 'Snap & Learn Menu' }
    ];
  }
  if (courseId === 'ja') {
    return [
      { id: 'home', emoji: '🏠', label: 'หน้าหลักสื่อญี่ปุ่น' },
      { id: 'dualsub', emoji: '🎬', label: 'คลิปซับ 2 ภาษา (A-B Loop)' },
      { id: 'importer', emoji: '🎵', label: 'แกะเพลง J-Pop & ซับอนิเมะ' },
      { id: 'snap', emoji: '📸', label: 'ถ่ายรูปแปลเมนูญี่ปุ่น' }
    ];
  }
  return ZH_SUBTABS;
}

let currentSubtab = 'home';
let activeCleanup = null;

function runCleanup() {
  if (activeCleanup) {
    try { activeCleanup(); } catch {}
    activeCleanup = null;
  }
  closeWordPopover();
}

function renderHome(host, switchSub) {
  const cid = core?.activeCourse || 'zh';
  const ext = getGrExt(core);
  const storiesDoneCount = Object.keys(ext.storiesDone).length;
  const scenesDoneCount = Object.keys(ext.scenesDone).length;
  const podsDoneCount = Object.keys(ext.podcastsDone).length;

  host.innerHTML = '';
  if (cid === 'zh') {
    const widget = renderCultureWidget(core, () => switchSub('culture'));
    host.appendChild(widget);
  }

  const grid = document.createElement('div');
  grid.className = 'gr-grid-2';
  const cards = cid === 'en'
    ? [
        {
          id: 'dualsub',
          emoji: '🎬',
          badge: 'Dual-Sub + Loop',
          title: 'English Dual-Subtitle Player (A–B Loop + Cloze)',
          sub: 'ฝึกฟัง Tech Vlog และบทสนทนาจริงแบบซับ 2 ภาษา วนซ้ำประโยค A–B โหมดเติมคำ Cloze หรือวางซับ .SRT เอง'
        },
        {
          id: 'importer',
          emoji: '🎵',
          badge: 'Phrasal Chunks',
          title: 'English Smart Reader (Songs, TED & Emails)',
          sub: 'วางเนื้อเพลงสากล บทพูด หรืออีเมลทำงาน ระบบจะแยก Phrasal Verbs และสำนวนให้แตะฟังเสียงทันที'
        },
        {
          id: 'snap',
          emoji: '📸',
          badge: 'Vision AI',
          title: 'Snap & Learn English Menus & Signs',
          sub: 'ถ่ายรูปเมนูคาเฟ่ ป้ายสนามบิน หรือเอกสารภาษาอังกฤษ ให้ AI ดึงคำศัพท์และประโยคโต้ตอบที่ใช้จริง'
        }
      ]
    : cid === 'ja'
      ? [
          {
            id: 'dualsub',
            emoji: '🎬',
            badge: 'Tokyo Vlog + Loop',
            title: 'ดูคลิปญี่ปุ่นแบบซับ 2 ภาษา (A–B Loop + Cloze)',
            sub: 'ซับไตเติลไหลตามเสียง กดวนซ้ำประโยค A–B เปิดโหมดซ่อนคำให้ฟังเติมคำ และวางไฟล์ซับ .SRT อนิเมะเองได้'
          },
          {
            id: 'importer',
            emoji: '🎵',
            badge: 'J-Pop & Anime',
            title: 'แกะเนื้อเพลง J-Pop / ซับอนิเมะ / บทความญี่ปุ่น',
            sub: 'วางประโยคภาษาญี่ปุ่นอะไรก็ได้ → ตัดคำอัตโนมัติ แสดงโรมันจิ แตะฟังเสียงและดูความหมายได้ทันที'
          },
          {
            id: 'snap',
            emoji: '📸',
            badge: 'Vision AI',
            title: 'ถ่ายรูปเมนูร้านอาหาร & ป้ายญี่ปุ่น (Snap & Learn)',
            sub: 'ถ่ายรูปเมนูราเม็ง อิซากายะ หรือป้ายรถไฟ JR ให้ AI ดึงคำอ่านและประโยคสั่งอาหารภาษาญี่ปุ่น'
          }
        ]
      : [
          {
            id: 'dualsub',
            emoji: '🎬',
            badge: 'NEW · Dual-Sub + Loop',
            title: 'ดูคลิป Vlog & ซีรีส์แบบซับ 2 ภาษา (A–B Loop + Cloze)',
            sub: 'ซับไตเติลไหลตามเสียง กดวนซ้ำประโยค A–B โหมดซ่อนคำให้ฟังเติมคำ และวางไฟล์ซับ .SRT เองได้'
          },
          {
            id: 'importer',
            emoji: '🎵',
            badge: 'NEW · C-Pop',
            title: 'แกะเพลงจีน / ซับซีรีส์ / บทความเอง',
            sub: 'วางเนื้อเพลงหรือข้อความจีนอะไรก็ได้ → ตัดคำใส่พินอิน แตะแปล เก็บเข้า SRS และสร้างห้องดวล 1v1 ทันที'
          },
          {
            id: 'snap',
            emoji: '📸',
            badge: 'NEW · Vision AI',
            title: 'ถ่ายรูปเมนูอาหาร & ป้ายร้านจีน (Snap & Learn)',
            sub: 'เปิดกล้องถ่ายเมนูหรือป้ายภาษาจีน ให้ครู AI ดึงคำศัพท์ พินอิน และประโยคสั่งอาหารที่ใช้พูดจริง'
          },
          {
            id: 'games',
            emoji: '🎮',
            badge: '4 เกมใหม่',
            title: 'มินิเกมฝึกศัพท์และวรรณยุกต์',
            sub: 'Word Sprint, Tone Bubble, Radical Builder และ Measure-word Match พร้อมเก็บสถิติและ XP'
          },
          {
            id: 'stories',
            emoji: '📖',
            badge: `${storiesDoneCount}/${GRADED_STORIES.length} เรื่อง`,
            title: 'นิทานแบ่งระดับ & คาราโอเกะ',
            sub: 'นิทาน HSK1–HSK2 แตะแปลทุกคำ เล่นคาราโอเกะปรับความเร็ว 0.5x–1.2x และอัดเสียงอ่านตาม'
          },
          {
            id: 'scenes',
            emoji: '🎬',
            badge: `${scenesDoneCount}/${IMMERSIVE_SCENES.length} ฉาก`,
            title: 'ฉากจำลองโต้ตอบ (Mini-Drama)',
            sub: 'คาเฟ่ รถไฟใต้ดิน ออฟฟิศ วันเกิด ตลาดนัด คลินิก พร้อมโหมดตาคุณพูดด้วยไมโครโฟน'
          },
          {
            id: 'podcast',
            emoji: '🎧',
            badge: `${podsDoneCount}/${PODCAST_EPISODES.length} ตอน`,
            title: 'พอดแคสต์พร้อมสคริปต์โต้ตอบ',
            sub: 'บทเรียนเสียงไทย-จีน แตะคำจีนแปลได้ทันที พร้อมควิซทบทวนท้ายตอน'
          },
          {
            id: 'culture',
            emoji: '🏮',
            badge: `${ext.cultureSeen.length}/${CULTURE_CARDS.length} ใบ`,
            title: 'การ์ดวัฒนธรรมจีนประจำวัน',
            sub: 'เทศกาล มารยาท ภาษามือ ตัวเลขมงคล และสแลงเน็ตจีน (yyds, 绝绝子, 躺平, 内卷)'
          }
        ];

  grid.innerHTML = cards
    .map(
      (c) => `
    <button type="button" class="gr-card gr-card-click" data-go="${c.id}">
      <div class="gr-card-head">
        <span class="gr-emoji">${c.emoji}</span>
        <span class="gr-badge">${esc(core, c.badge)}</span>
      </div>
      <h3 class="gr-title">${esc(core, c.title)}</h3>
      <p class="gr-sub">${esc(core, c.sub)}</p>
    </button>
  `
    )
    .join('');

  grid.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => switchSub(btn.dataset.go));
  });
  host.appendChild(grid);
}

if (core?.registerTab) {
  core.on?.('tab', ({ tabId }) => {
    if (tabId !== 'games-reading') runCleanup();
  });

  core.registerTab({
    id: 'games-reading',
    label: 'อ่าน & แกะเพลงจีน',
    title: 'อ่านจีน · แกะเพลง · ถ่ายเมนู & มินิเกม',
    desc: 'วางเนื้อเพลง/ซับซีรีส์แตะแปลคำ ถ่ายรูปเมนูจีน นิทานคาราโอเกะ ฉากจำลอง และมินิเกม',
    emoji: '🎮',
    section: 'vocab-read',
    sectionTitle: '📚 คลังศัพท์ & อ่านจีนจริง',
    render(host) {
      const subtabs = getCourseSubtabs(core?.activeCourse || 'zh');
      if (window.__nihaoOpenReadingSub && subtabs.some((s) => s.id === window.__nihaoOpenReadingSub)) {
        currentSubtab = window.__nihaoOpenReadingSub;
        window.__nihaoOpenReadingSub = null;
      }
      if (!subtabs.some((s) => s.id === currentSubtab)) {
        currentSubtab = 'home';
      }
      runCleanup();
      host.innerHTML = `
        <div class="gr-root">
          <nav class="gr-subnav" aria-label="หมวดหมู่เกมและการอ่าน">
            ${subtabs.map(
              (st) =>
                `<button type="button" class="gr-subnav-btn ${currentSubtab === st.id ? 'is-active' : ''}" data-sub="${st.id}">${st.emoji} ${esc(core, st.label)}</button>`
            ).join('')}
          </nav>
          <div id="gr-body"></div>
        </div>
      `;

      const bodyEl = host.querySelector('#gr-body');

      function switchSub(subId) {
        runCleanup();
        currentSubtab = subId;
        host.querySelectorAll('.gr-subnav-btn').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.sub === subId);
        });
        bodyEl.innerHTML = '';
        if (subId === 'home') renderHome(bodyEl, switchSub);
        else if (subId === 'dualsub') activeCleanup = renderDualSubPlayerSection(core, bodyEl);
        else if (subId === 'importer') activeCleanup = renderSmartImporterSection(core, bodyEl);
        else if (subId === 'snap') activeCleanup = renderSnapCameraSection(core, bodyEl);
        else if (subId === 'games') activeCleanup = renderGamesSection(core, bodyEl);
        else if (subId === 'stories') activeCleanup = renderStoriesSection(core, bodyEl);
        else if (subId === 'scenes') activeCleanup = renderScenesSection(core, bodyEl);
        else if (subId === 'podcast') activeCleanup = renderPodcastSection(core, bodyEl);
        else if (subId === 'culture') activeCleanup = renderCultureSection(core, bodyEl);
      }

      host.querySelectorAll('.gr-subnav-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchSub(btn.dataset.sub));
      });

      switchSub(currentSubtab);
    }
  });
}

export {};
