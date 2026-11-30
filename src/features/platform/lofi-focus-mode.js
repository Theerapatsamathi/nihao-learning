// Zen Chinese Guofeng Lofi Focus Mode (国风 Lo-Fi · Cinematic Real Photography + Apple Glass):
// - 8 Curated Photorealistic 35mm Chinese Scenes (4 Traditional & Zen + 4 Modern Cozy China) + Photorealistic AI Studio
// - 6 Canvas 60fps Atmospheric Effects (Eave Rain, Beijing Snow, Bamboo Leaves, Peach Petals, Sky Lanterns, Fireflies) + Off
// - 5 Authentic Chinese Guofeng Lofi Stations (Guzheng, Dizi Flute, Zen Guqin, Shanghai Pipa, Moonlight Erhu)
// - 6 Mixable Chinese Ambient Layers (Eave Rain, Hot Tea Kettle, Jade Wind Chimes, Bamboo Breeze, Hearth Fire, Vinyl Dust)
// - True Distraction-Free Focus Mode: preserves inner lesson sidebars/headers, unifies dark frosted-glass contrast,
//   provides a subtle top lesson switcher + sleek single-row collapsible dock.

import { stopVibeRadio } from './vibe-studio.js';
import { LOFI_STATIONS, AMBIENT_CHANNELS, createChineseLofiStudio } from './lofi-audio-engine.js';

const PREF_KEY = 'nihao_lofi_prefs_v2';

export const LOFI_SCENES = [
  // Traditional & Zen China (จีนคลาสสิก & เซน)
  {
    id: 'suzhou-teahouse',
    cat: 'classic',
    icon: '🍵',
    label: 'โรงน้ำชาซูโจว · 江南茶馆',
    short: '🍵 โรงชาซูโจว',
    img: '/lofi/suzhou-teahouse.jpg',
    defaultFx: 'rain',
    recStation: 'jiangnan-guzheng'
  },
  {
    id: 'scholar-study',
    cat: 'classic',
    icon: '🖌️',
    label: 'ห้องหนังสือพู่กันจีน · 古韵书房',
    short: '🖌️ ห้องพู่กันจีน',
    img: '/lofi/scholar-study.jpg',
    defaultFx: 'bamboo',
    recStation: 'zen-guqin'
  },
  {
    id: 'beijing-snow',
    cat: 'classic',
    icon: '❄️',
    label: 'เรือนปักกิ่งหิมะโปรย · 故宫瑞雪',
    short: '❄️ ปักกิ่งหิมะ',
    img: '/lofi/beijing-snow.jpg',
    defaultFx: 'snow',
    recStation: 'erhu-moon'
  },
  {
    id: 'misty-pavilion',
    cat: 'classic',
    icon: '🏔️',
    label: 'ศาลาหมอกหวงซาน · 云海松亭',
    short: '🏔️ เขาหวงซาน',
    img: '/lofi/misty-pavilion.jpg',
    defaultFx: 'bamboo',
    recStation: 'bamboo-dizi'
  },
  // Modern Cozy & Scenic China (จีนร่วมสมัยสุดชิล)
  {
    id: 'shanghai-bund',
    cat: 'modern',
    icon: '🌃',
    label: 'คาเฟ่ฝนพรำไว่ทาน · 外滩夜雨',
    short: '🌃 ไว่ทานเซี่ยงไฮ้',
    img: '/lofi/shanghai-bund.jpg',
    defaultFx: 'rain',
    recStation: 'shanghai-pipa'
  },
  {
    id: 'chongqing-glow',
    cat: 'modern',
    icon: '🏮',
    label: 'ไฟหงหยาต้ง ฉงชิ่ง · 山城灯火',
    short: '🏮 ฉงชิ่งยามค่ำ',
    img: '/lofi/chongqing-glow.jpg',
    defaultFx: 'lanterns',
    recStation: 'shanghai-pipa'
  },
  {
    id: 'chengdu-loft',
    cat: 'modern',
    icon: '🎋',
    label: 'ร้านหนังสือไม้เฉิงตู · 成都书阁',
    short: '🎋 ร้านหนังสือเฉิงตู',
    img: '/lofi/chengdu-loft.jpg',
    defaultFx: 'fireflies',
    recStation: 'bamboo-dizi'
  },
  {
    id: 'westlake-sunset',
    cat: 'modern',
    icon: '🌅',
    label: 'ริมทะเลสาบซีหู · 西湖晚照',
    short: '🌅 ทะเลสาบซีหู',
    img: '/lofi/westlake-sunset.jpg',
    defaultFx: 'petals',
    recStation: 'jiangnan-guzheng'
  }
];

const FX_MODES = [
  { id: 'rain', label: '🌧️ ฝนโปรย' },
  { id: 'snow', label: '❄️ หิมะปักกิ่ง' },
  { id: 'bamboo', label: '🍃 ใบไผ่พลิ้ว' },
  { id: 'petals', label: '🌸 กลีบดอกท้อ' },
  { id: 'lanterns', label: '🏮 โคมลอย' },
  { id: 'fireflies', label: '✨ หิ่งห้อย' },
  { id: 'off', label: '🚫 ปิดเอฟเฟกต์' }
];

const AI_PHOTO_PRESETS = [
  {
    label: '🏮 ตรอกโคมแดงลี่เจียง',
    prompt: 'Quiet cobblestone alley in Lijiang Old Town at twilight after rain, warm red silk lanterns reflecting on wet stones, wooden tea shop veranda'
  },
  {
    label: '🍵 ไร่ชาหลงจิ่งยามเช้า',
    prompt: 'Wooden tea terrace overlooking misty Longjing green tea terraces in Hangzhou at sunrise, steaming porcelain cup of tea on dark wood table'
  },
  {
    label: '🏯 กำแพงเมืองจีนหมอกเย็น',
    prompt: 'Peaceful ancient stone watchtower window overlooking the Great Wall of China winding through misty autumn mountains at golden dusk'
  },
  {
    label: '🌃 ห้องสมุดกระจกเซี่ยงไฮ้',
    prompt: 'Warm wooden study desk with brass lamp inside a quiet high-rise library in Shanghai at night, panoramic city lights bokeh outside glass window'
  }
];

const LOFI_CSS = `
  /* --- Full-screen Scenic Backdrop & Weather Canvas --- */
  #nihao-lofi-bg {
    position: fixed;
    inset: 0;
    z-index: 0;
    background-color: #0b1120;
    background-image: radial-gradient(circle at 30% 20%, #1e293b 0%, #0b1120 75%);
    background-size: cover;
    background-position: center;
    opacity: 0;
    pointer-events: none;
    transition: opacity 420ms ease, background-image 520ms ease;
  }
  #nihao-lofi-bg::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(11, 17, 32, 0.34) 0%, rgba(11, 17, 32, 0.20) 45%, rgba(11, 17, 32, 0.60) 100%);
  }
  #nihao-lofi-fx {
    position: fixed;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    display: none;
  }
  body.nihao-lofi-active {
    height: 100dvh;
    overflow: hidden !important;
    padding-bottom: 0 !important;
    background: #0b1120 !important;
  }
  body.nihao-lofi-active #nihao-lofi-bg { opacity: 1; }
  body.nihao-lofi-active #nihao-lofi-fx { display: block; }

  /* --- Hide ONLY App-Level Chrome & Distracting Floating Widgets (NEVER inner <aside> or <header>) --- */
  body.nihao-lofi-active .app-header,
  body.nihao-lofi-active #sidebar,
  body.nihao-lofi-active .sidebar-backdrop,
  body.nihao-lofi-active .nihao-panda-coach,
  body.nihao-lofi-active .nihao-fab-ai,
  body.nihao-lofi-active .nihao-fab-lofi,
  body.nihao-lofi-active #panda-stage,
  body.nihao-lofi-active #pf-display-chip,
  body.nihao-lofi-active .nihao-ambient-layer,
  body.nihao-lofi-active .nihao-mobile-nav,
  body.nihao-lofi-active .ux-bottom-nav {
    display: none !important;
  }

  /* --- Unified Dark Frosted-Glass Design Tokens for All Tabs & Cards --- */
  body.nihao-lofi-active,
  body.nihao-lofi-active .app-shell,
  body.nihao-lofi-active .app-shell.theme-light,
  body.nihao-lofi-active .app-shell.theme-dark {
    --sys-accent: #38bdf8;
    --sys-accent-hover: #0ea5e9;
    --sys-accent-text: #7dd3fc;
    --sys-accent-tint: rgba(56, 189, 248, 0.18);
    --sys-accent-tint-strong: rgba(56, 189, 248, 0.28);
    --sys-on-accent: #082f49;

    --sys-green: #34d399;
    --sys-green-text: #6ee7b7;
    --sys-green-tint: rgba(16, 185, 129, 0.20);

    --sys-orange: #fbbf24;
    --sys-orange-text: #fde68a;
    --sys-orange-tint: rgba(245, 158, 11, 0.20);

    --sys-red: #f87171;
    --sys-red-text: #fca5a5;
    --sys-red-tint: rgba(239, 68, 68, 0.20);

    --sys-bg: transparent;
    --sys-surface: rgba(15, 23, 42, 0.62);
    --sys-surface-2: rgba(30, 41, 59, 0.56);
    --sys-surface-3: rgba(51, 65, 85, 0.56);
    --sys-bg-elevated: rgba(15, 23, 42, 0.72);
    --sys-fill-3: rgba(148, 163, 184, 0.16);
    --sys-sep: rgba(255, 255, 255, 0.14);
    --sys-surface-hover: rgba(255, 255, 255, 0.09);
    --sys-material: rgba(15, 23, 42, 0.84);
    --sys-sidebar-bg: rgba(15, 23, 42, 0.86);

    --sys-label: #f8fafc;
    --sys-label-2: #cbd5e1;
    --sys-label-3: #94a3b8;

    --sys-separator: rgba(255, 255, 255, 0.14);
    --sys-separator-strong: rgba(255, 255, 255, 0.24);

    --sys-shadow-1: 0 4px 16px rgba(2, 6, 23, 0.28), 0 0 0 1px rgba(255, 255, 255, 0.08);
    --sys-shadow-2: 0 12px 32px rgba(2, 6, 23, 0.42), 0 0 0 1px rgba(255, 255, 255, 0.12);

    --jade: var(--sys-label);
    --jade-mid: var(--sys-accent-text);
    --muted: var(--sys-label-2);
    --vermilion: var(--sys-red-text);

    color-scheme: dark;
  }

  /* Keep primary buttons crisp white-on-emerald/sky in Lofi mode */
  body.nihao-lofi-active .btn-primary,
  body.nihao-lofi-active .btn-speak,
  body.nihao-lofi-active .drill-audio-btn,
  body.nihao-lofi-active .filter-pill.active,
  body.nihao-lofi-active .lp-subtab.is-active,
  body.nihao-lofi-active .ss-subnav-btn.active {
    background: linear-gradient(135deg, #0ea5e9, #10b981);
    color: #ffffff;
  }

  /* --- Full-Viewport Scrollable Shell & Centered Frosted-Glass Study Canvas --- */
  body.nihao-lofi-active .app-shell {
    display: flex !important;
    flex-direction: column !important;
    width: 100% !important;
    max-width: 100% !important;
    height: 100dvh !important;
    position: relative;
    z-index: 10;
    background: transparent !important;
    overflow: hidden !important;
  }
  body.nihao-lofi-active .app-body {
    display: block !important;
    flex: 1 1 auto !important;
    width: 100% !important;
    max-width: 100% !important;
    height: 100dvh !important;
    overflow-y: auto !important;
    overflow-x: hidden !important;
    padding: 66px 18px 104px !important;
    background: transparent !important;
    scroll-behavior: smooth;
  }
  body.nihao-lofi-active main.main-content {
    display: block !important;
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    width: min(1040px, 100%) !important;
    max-width: 1040px !important;
    margin: 0 auto !important;
    padding: 26px 28px 32px !important;
    border-radius: 24px !important;
    background: rgba(15, 23, 42, 0.68) !important;
    backdrop-filter: blur(22px) saturate(165%) !important;
    -webkit-backdrop-filter: blur(22px) saturate(165%) !important;
    border: 1px solid rgba(255, 255, 255, 0.16) !important;
    box-shadow: 0 28px 72px rgba(2, 6, 23, 0.56), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
    color: var(--sys-label) !important;
    transition: opacity 320ms ease, transform 320ms ease;
  }
  body.nihao-lofi-active main.main-content > .content-wrap {
    padding-bottom: 0 !important;
  }
  body.nihao-lofi-active .plan-sidebar {
    max-height: 68vh;
  }
  body.nihao-lofi-active .inspector-sticky {
    top: 66px;
  }

  /* Elevate inner cards with subtle glass borders */
  body.nihao-lofi-active .card-panel,
  body.nihao-lofi-active .kpi-card,
  body.nihao-lofi-active .day-hero-card,
  body.nihao-lofi-active .daily-quiz-card,
  body.nihao-lofi-active .ss-card,
  body.nihao-lofi-active .gr-card,
  body.nihao-lofi-active .lp-unit,
  body.nihao-lofi-active .lp-runner,
  body.nihao-lofi-active .drill-mode-card {
    border: 1px solid rgba(255, 255, 255, 0.11);
  }

  /* Lift toasts & motivation HUD above Lofi dock */
  body.nihao-lofi-active .toast-container,
  body.nihao-lofi-active .mo-hud {
    bottom: 84px !important;
    z-index: 260 !important;
  }

  /* Scenic Eye-Break Mode: hide study card & topbar, keep photo scene + particles + dock */
  body.nihao-lofi-active.nihao-lofi-scenic .app-shell,
  body.nihao-lofi-active.nihao-lofi-scenic main.main-content,
  body.nihao-lofi-active.nihao-lofi-scenic #nihao-lofi-topbar {
    opacity: 0 !important;
    visibility: hidden !important;
    pointer-events: none !important;
  }

  /* --- Top Focus Mini-Bar (Quick Lesson Switcher + Display Mode + XP) --- */
  #nihao-lofi-topbar {
    position: fixed;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 140;
    display: none;
    align-items: center;
    gap: 6px;
    width: max-content;
    max-width: calc(100vw - 20px);
    padding: 5px 8px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.78);
    backdrop-filter: blur(18px) saturate(160%);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    border: 1px solid rgba(255, 255, 255, 0.16);
    box-shadow: 0 10px 30px rgba(2, 6, 23, 0.42);
    color: #f8fafc;
    transition: opacity 260ms ease, transform 260ms ease;
  }
  body.nihao-lofi-active #nihao-lofi-topbar {
    display: flex;
  }
  .lofi-top-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 12px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.08);
    color: #f8fafc;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: background 150ms ease, border-color 150ms ease;
  }
  .lofi-top-btn:hover,
  .lofi-top-btn.is-open {
    background: rgba(255, 255, 255, 0.16);
    border-color: rgba(125, 211, 252, 0.45);
  }
  .lofi-top-title {
    max-width: min(260px, 46vw);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .lofi-top-xp {
    padding: 4px 10px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.18);
    border: 1px solid rgba(110, 231, 183, 0.3);
    color: #6ee7b7;
    font-size: 11.5px;
    font-weight: 700;
    white-space: nowrap;
  }

  /* --- Top Lesson Switcher Popover --- */
  #nihao-lofi-nav-menu {
    position: fixed;
    top: 56px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 155;
    width: min(360px, calc(100vw - 24px));
    max-height: min(68vh, 480px);
    display: none;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: 20px;
    background: rgba(15, 23, 42, 0.94);
    backdrop-filter: blur(22px) saturate(170%);
    -webkit-backdrop-filter: blur(22px) saturate(170%);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 0 24px 60px rgba(2, 6, 23, 0.65);
    color: #f8fafc;
  }
  #nihao-lofi-nav-menu.is-open {
    display: flex;
  }
  .lofi-nav-search {
    width: 100%;
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.08);
    color: #f8fafc;
    font-size: 13px;
    outline: none;
  }
  .lofi-nav-search:focus {
    border-color: #38bdf8;
  }
  .lofi-nav-list {
    display: flex;
    flex-direction: column;
    gap: 3px;
    overflow-y: auto;
    padding-right: 2px;
  }
  .lofi-nav-sec {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    color: #94a3b8;
    padding: 8px 8px 3px;
    text-transform: uppercase;
  }
  .lofi-nav-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
    padding: 8px 10px;
    border-radius: 10px;
    border: none;
    background: transparent;
    color: #e2e8f0;
    font-size: 13px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: background 140ms ease;
  }
  .lofi-nav-item:hover {
    background: rgba(255, 255, 255, 0.10);
  }
  .lofi-nav-item.is-active {
    background: rgba(56, 189, 248, 0.20);
    color: #7dd3fc;
    font-weight: 700;
  }

  /* --- Sleek Single-Row Bottom Dock --- */
  #nihao-lofi-dock {
    position: fixed;
    left: 50%;
    bottom: max(14px, env(safe-area-inset-bottom));
    transform: translateX(-50%);
    z-index: 150;
    display: none;
    flex-wrap: nowrap;
    align-items: center;
    gap: 6px;
    width: max-content;
    max-width: calc(100vw - 16px);
    overflow-x: auto;
    scrollbar-width: none;
    padding: 7px 10px;
    border-radius: 999px;
    background: rgba(15, 23, 42, 0.86);
    backdrop-filter: blur(20px) saturate(170%);
    -webkit-backdrop-filter: blur(20px) saturate(170%);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 0 16px 44px rgba(2, 6, 23, 0.58);
    color: #f8fafc;
  }
  #nihao-lofi-dock::-webkit-scrollbar {
    display: none;
  }
  body.nihao-lofi-active #nihao-lofi-dock {
    display: flex;
  }
  .lofi-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-shrink: 0;
    white-space: nowrap;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgba(255, 255, 255, 0.08);
    color: #f8fafc;
    padding: 7px 12px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 140ms ease, background 150ms ease, border-color 150ms ease;
  }
  .lofi-pill:hover {
    background: rgba(255, 255, 255, 0.16);
    transform: translateY(-1px);
  }
  .lofi-pill.on {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.9), rgba(5, 150, 105, 0.9));
    border-color: #6ee7b7;
    color: #ffffff;
  }
  .lofi-pill.is-open {
    background: rgba(56, 189, 248, 0.24);
    border-color: #7dd3fc;
  }
  .lofi-pill.exit {
    background: rgba(239, 68, 68, 0.86);
    border-color: rgba(252, 165, 165, 0.75);
    color: #ffffff;
  }
  .lofi-pill.exit:hover {
    background: rgba(220, 38, 38, 0.95);
  }
  .lofi-pill-group {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.15);
    background: rgba(255, 255, 255, 0.08);
    overflow: hidden;
  }
  .lofi-pill-group.on {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.88), rgba(5, 150, 105, 0.88));
    border-color: #6ee7b7;
  }
  .lofi-pill-group button {
    border: none;
    background: transparent;
    color: #f8fafc;
    padding: 7px 10px;
    font-size: 12.5px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
    transition: background 140ms ease;
  }
  .lofi-pill-group button:hover {
    background: rgba(255, 255, 255, 0.15);
  }
  .lofi-pill-group button + button {
    border-left: 1px solid rgba(255, 255, 255, 0.18);
    padding: 7px 8px;
  }
  .lofi-count-dot {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.92);
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
  }

  /* --- Floating Dock Popover Panel (8 Photo Scenes / 5 Guofeng Stations + 6 Ambients / Pomodoro) --- */
  #nihao-lofi-popover {
    position: fixed;
    left: 50%;
    bottom: calc(max(14px, env(safe-area-inset-bottom)) + 58px);
    transform: translateX(-50%);
    z-index: 155;
    width: min(460px, calc(100vw - 20px));
    max-height: min(76vh, 580px);
    overflow-y: auto;
    display: none;
    flex-direction: column;
    gap: 12px;
    padding: 16px;
    border-radius: 22px;
    background: rgba(15, 23, 42, 0.94);
    backdrop-filter: blur(22px) saturate(170%);
    -webkit-backdrop-filter: blur(22px) saturate(170%);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 0 24px 60px rgba(2, 6, 23, 0.65);
    color: #f8fafc;
  }
  #nihao-lofi-popover.is-open {
    display: flex;
  }
  .lofi-pop-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .lofi-pop-title {
    font-size: 13.5px;
    font-weight: 700;
    color: #f8fafc;
  }
  .lofi-pop-close {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.10);
    color: #cbd5e1;
    font-size: 12px;
    cursor: pointer;
  }
  .lofi-pop-close:hover {
    background: rgba(255, 255, 255, 0.20);
    color: #ffffff;
  }
  .lofi-pop-label {
    font-size: 11.5px;
    font-weight: 700;
    color: #94a3b8;
    margin-bottom: 6px;
  }
  .lofi-cat-tabs {
    display: flex;
    gap: 6px;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }
  .lofi-cat-btn {
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.06);
    color: #cbd5e1;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
  }
  .lofi-cat-btn.on {
    background: rgba(56, 189, 248, 0.22);
    border-color: #7dd3fc;
    color: #ffffff;
  }
  .lofi-scene-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .lofi-scene-card {
    position: relative;
    height: 68px;
    border-radius: 12px;
    border: 1.5px solid rgba(255, 255, 255, 0.16);
    background-size: cover;
    background-position: center;
    overflow: hidden;
    cursor: pointer;
    display: flex;
    align-items: flex-end;
    padding: 7px 10px;
    text-align: left;
    transition: transform 140ms ease, border-color 150ms ease;
  }
  .lofi-scene-card::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.08) 0%, rgba(15, 23, 42, 0.84) 100%);
  }
  .lofi-scene-card span {
    position: relative;
    z-index: 1;
    font-size: 12px;
    font-weight: 700;
    color: #f8fafc;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.72);
    line-height: 1.25;
  }
  .lofi-scene-card:hover {
    transform: translateY(-1px);
    border-color: rgba(255, 255, 255, 0.45);
  }
  .lofi-scene-card.on {
    border-color: #34d399;
    box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.34);
  }
  .lofi-fx-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .lofi-ai-box {
    padding: 10px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.12);
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .lofi-ai-row {
    display: flex;
    gap: 6px;
  }
  .lofi-ai-input {
    flex: 1;
    min-width: 0;
    padding: 7px 10px;
    border-radius: 10px;
    border: 1px solid rgba(255, 255, 255, 0.18);
    background: rgba(15, 23, 42, 0.7);
    color: #f8fafc;
    font-size: 12.5px;
    outline: none;
  }
  .lofi-ai-input:focus {
    border-color: #38bdf8;
  }
  .lofi-station-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .lofi-station-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 9px 12px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.06);
    color: #f8fafc;
    text-align: left;
    cursor: pointer;
    transition: background 140ms ease, border-color 140ms ease;
  }
  .lofi-station-btn:hover {
    background: rgba(255, 255, 255, 0.12);
  }
  .lofi-station-btn.on {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(14, 165, 233, 0.20));
    border-color: #6ee7b7;
  }
  .lofi-station-main {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .lofi-station-main strong {
    display: block;
    font-size: 12.5px;
    color: #f8fafc;
  }
  .lofi-station-main small {
    display: block;
    font-size: 11px;
    color: #94a3b8;
  }
  .lofi-eq-badge {
    font-size: 10.5px;
    font-weight: 700;
    padding: 2px 8px;
    border-radius: 999px;
    background: rgba(16, 185, 129, 0.25);
    color: #6ee7b7;
    white-space: nowrap;
  }
  .lofi-snd-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 7px;
  }
  .lofi-snd-card {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 10px;
    border-radius: 12px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    background: rgba(255, 255, 255, 0.06);
    color: #f8fafc;
    text-align: left;
    cursor: pointer;
    transition: background 150ms ease, border-color 150ms ease;
  }
  .lofi-snd-card:hover {
    background: rgba(255, 255, 255, 0.12);
  }
  .lofi-snd-card.on {
    background: rgba(16, 185, 129, 0.22);
    border-color: #6ee7b7;
  }
  .lofi-snd-card strong {
    display: block;
    font-size: 12px;
    line-height: 1.25;
  }
  .lofi-snd-card small {
    display: block;
    font-size: 10px;
    color: #94a3b8;
  }
  .lofi-vol-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 7px 10px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.06);
  }
  .lofi-vol-row input[type="range"] {
    flex: 1;
    accent-color: #10b981;
    cursor: pointer;
  }

  /* --- Header Quick-Entry Pill & Non-Overlapping Floating FAB --- */
  .header-lofi-btn {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 32px;
    padding: 0 11px;
    border-radius: 999px;
    border: 1px solid var(--sys-separator);
    background: linear-gradient(135deg, rgba(49, 46, 129, 0.12), rgba(15, 118, 110, 0.14));
    color: var(--sys-label);
    font-size: 12.5px;
    font-weight: 700;
    cursor: pointer;
    transition: transform 150ms ease, background 150ms ease;
  }
  .header-lofi-btn:hover {
    transform: translateY(-1px);
    background: linear-gradient(135deg, rgba(49, 46, 129, 0.22), rgba(15, 118, 110, 0.24));
  }
  .nihao-fab-lofi {
    position: fixed;
    right: 162px;
    bottom: 18px;
    z-index: 950;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 11px 16px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.24);
    background: linear-gradient(135deg, #1e1b4b, #312e81 55%, #0f766e);
    color: #fff;
    font-weight: 800;
    font-size: 13.5px;
    cursor: pointer;
    box-shadow: 0 10px 26px rgba(30, 27, 75, 0.42);
    transition: transform 180ms ease;
  }
  .nihao-fab-lofi:hover { transform: translateY(-2px) scale(1.04); }

  @media (max-width: 860px) {
    .header-lofi-btn span:last-child { display: none; }
    .header-lofi-btn { padding: 0 8px; }
    .nihao-fab-lofi {
      right: auto;
      left: 12px;
      bottom: calc(72px + env(safe-area-inset-bottom, 0px));
      padding: 9px 13px;
      font-size: 12.5px;
    }
  }

  @media (max-width: 768px) {
    body.nihao-lofi-active .app-body {
      padding: 58px 10px 94px !important;
    }
    body.nihao-lofi-active main.main-content {
      padding: 18px 14px 22px !important;
      border-radius: 18px !important;
    }
    #nihao-lofi-dock {
      bottom: max(10px, env(safe-area-inset-bottom));
      padding: 6px 8px;
      gap: 5px;
    }
    #nihao-lofi-popover {
      bottom: calc(max(10px, env(safe-area-inset-bottom)) + 52px);
    }
    .lofi-pill {
      padding: 6px 10px;
      font-size: 12px;
    }
  }

  @media (max-width: 600px) {
    .lofi-lbl-hide-sm { display: none; }
    #nihao-lofi-dock {
      padding: 5px 7px;
      gap: 4px;
    }
    .lofi-pill {
      padding: 6px 8px;
      font-size: 11.5px;
    }
    .lofi-pill-group button {
      padding: 6px 8px;
      font-size: 11.5px;
    }
  }

  @media (max-width: 480px) {
    .lofi-top-xp { display: none; }
  }
`;

function loadSavedPrefs() {
  try {
    return JSON.parse(localStorage.getItem(PREF_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function savePrefs(patch) {
  try {
    const cur = loadSavedPrefs();
    localStorage.setItem(PREF_KEY, JSON.stringify({ ...cur, ...patch }));
  } catch {}
}

export function initZenLofiFocusMode(coreArg) {
  if (typeof document === 'undefined' || document.getElementById('nihao-lofi-css')) return;
  const core = coreArg || window.NihaoCore;
  const esc = core?.escapeHtml || ((s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));

  const style = document.createElement('style');
  style.id = 'nihao-lofi-css';
  style.textContent = LOFI_CSS;
  document.head.appendChild(style);

  const bg = document.createElement('div');
  bg.id = 'nihao-lofi-bg';
  document.body.appendChild(bg);

  const fxCanvas = document.createElement('canvas');
  fxCanvas.id = 'nihao-lofi-fx';
  document.body.appendChild(fxCanvas);

  const topbar = document.createElement('div');
  topbar.id = 'nihao-lofi-topbar';
  topbar.setAttribute('role', 'toolbar');
  topbar.setAttribute('aria-label', 'แถบสลับบทเรียนโหมด Lofi');
  document.body.appendChild(topbar);

  const navMenu = document.createElement('div');
  navMenu.id = 'nihao-lofi-nav-menu';
  document.body.appendChild(navMenu);

  const popover = document.createElement('div');
  popover.id = 'nihao-lofi-popover';
  document.body.appendChild(popover);

  const dock = document.createElement('div');
  dock.id = 'nihao-lofi-dock';
  dock.setAttribute('role', 'toolbar');
  dock.setAttribute('aria-label', 'แผงควบคุมโหมด Lofi');
  document.body.appendChild(dock);

  const studio = createChineseLofiStudio();
  const saved = loadSavedPrefs();

  let active = false;
  let wasLightBeforeLofi = false;
  let scenicBreak = false;
  let dockMinimized = false;
  let openPop = null; // 'scene' | 'sound' | 'pomo' | null
  let navOpen = false;
  let sceneFilter = 'all'; // 'all' | 'classic' | 'modern'
  let autoMatchMusic = saved.autoMatchMusic !== false;

  const initSceneIndex = Math.max(0, LOFI_SCENES.findIndex((s) => s.id === saved.sceneId));
  let sceneIdx = initSceneIndex >= 0 ? initSceneIndex : 0;
  if (saved.stationId && LOFI_STATIONS.some((s) => s.id === saved.stationId)) {
    studio.setStation(saved.stationId);
    studio.stopStation(); // keep idle until user enters Lofi Mode
  }
  let customSceneLabel = '';
  let fxMode = saved.fxMode || LOFI_SCENES[sceneIdx].defaultFx;
  let rafId = null;
  let particles = [];
  let pomoPresetMin = 25;
  let pomoSec = 25 * 60;
  let pomoRunning = false;
  let pomoTimer = null;
  let genBusy = false;
  let genPromptText = AI_PHOTO_PRESETS[0].prompt;
  let genStatusMsg = '';

  function syncCanvasSize() {
    fxCanvas.width = window.innerWidth;
    fxCanvas.height = window.innerHeight;
  }

  function initParticles() {
    syncCanvasSize();
    if (fxMode === 'off') {
      particles = [];
      const ctx2d = fxCanvas.getContext('2d');
      ctx2d?.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
      return;
    }
    const count = fxMode === 'rain' ? 95 : fxMode === 'snow' ? 68 : 34;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * fxCanvas.width,
      y: Math.random() * fxCanvas.height,
      vx: fxMode === 'rain' ? -1.3 : fxMode === 'bamboo' ? 0.55 + Math.random() * 0.65 : (Math.random() - 0.5) * 0.7,
      vy: fxMode === 'rain' ? 11 + Math.random() * 6
        : fxMode === 'lanterns' ? -0.55 - Math.random() * 0.65
          : fxMode === 'snow' ? 0.8 + Math.random() * 1.4
            : 0.55 + Math.random() * 0.85,
      r: fxMode === 'lanterns' ? 6 + Math.random() * 5
        : fxMode === 'bamboo' ? 5 + Math.random() * 4
          : fxMode === 'snow' ? 1.8 + Math.random() * 2.8
            : 2.5 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function animateFx() {
    if (!active) return;
    const ctx2d = fxCanvas.getContext('2d');
    ctx2d.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    if (fxMode !== 'off') {
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.phase += 0.032;
        if (p.y > fxCanvas.height + 18) { p.y = -12; p.x = Math.random() * fxCanvas.width; }
        if (p.y < -18) { p.y = fxCanvas.height + 12; p.x = Math.random() * fxCanvas.width; }
        if (p.x < -18) p.x = fxCanvas.width + 12;
        if (p.x > fxCanvas.width + 18) p.x = -12;

        if (fxMode === 'rain') {
          ctx2d.strokeStyle = 'rgba(186, 230, 253, 0.42)';
          ctx2d.lineWidth = 1.3;
          ctx2d.beginPath();
          ctx2d.moveTo(p.x, p.y);
          ctx2d.lineTo(p.x - 3, p.y + 15);
          ctx2d.stroke();
        } else if (fxMode === 'snow') {
          const alpha = 0.45 + 0.35 * Math.sin(p.phase);
          ctx2d.fillStyle = `rgba(248, 250, 252, ${alpha})`;
          ctx2d.shadowColor = '#e2e8f0';
          ctx2d.shadowBlur = 6;
          ctx2d.beginPath();
          ctx2d.arc(p.x + Math.sin(p.phase) * 7, p.y, p.r, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.shadowBlur = 0;
        } else if (fxMode === 'bamboo') {
          // Slender swaying emerald bamboo leaf
          ctx2d.save();
          ctx2d.translate(p.x + Math.sin(p.phase) * 9, p.y);
          ctx2d.rotate(Math.sin(p.phase * 0.8) * 0.65 + 0.4);
          ctx2d.fillStyle = 'rgba(110, 231, 183, 0.68)';
          ctx2d.beginPath();
          ctx2d.ellipse(0, 0, p.r * 1.9, p.r * 0.42, 0, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.restore();
        } else if (fxMode === 'petals') {
          ctx2d.fillStyle = 'rgba(251, 182, 206, 0.72)';
          ctx2d.beginPath();
          ctx2d.ellipse(p.x + Math.sin(p.phase) * 8, p.y, p.r + 2, p.r * 0.6, p.phase, 0, Math.PI * 2);
          ctx2d.fill();
        } else if (fxMode === 'lanterns') {
          ctx2d.fillStyle = 'rgba(251, 146, 60, 0.84)';
          ctx2d.shadowColor = '#f59e0b';
          ctx2d.shadowBlur = 14;
          ctx2d.beginPath();
          ctx2d.roundRect(p.x, p.y, p.r * 1.35, p.r * 1.85, 4);
          ctx2d.fill();
          ctx2d.shadowBlur = 0;
        } else {
          const glow = 0.38 + 0.55 * Math.sin(p.phase);
          ctx2d.fillStyle = `rgba(253, 224, 71, ${glow})`;
          ctx2d.shadowColor = '#fde047';
          ctx2d.shadowBlur = 12;
          ctx2d.beginPath();
          ctx2d.arc(p.x + Math.sin(p.phase) * 5, p.y, p.r, 0, Math.PI * 2);
          ctx2d.fill();
          ctx2d.shadowBlur = 0;
        }
      }
    }
    rafId = requestAnimationFrame(animateFx);
  }

  function fmtPomo(s) {
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function getActiveTabLabel() {
    const activeBtn = document.querySelector('#sidebar .nav-link.active .nav-label-text')
      || document.querySelector('#sidebar .nav-link[aria-selected="true"] .nav-label-text');
    if (activeBtn?.textContent?.trim()) return activeBtn.textContent.trim();
    const pageTitle = document.querySelector('.tab-panel.active .page-title');
    return pageTitle?.textContent?.trim() || 'เลือกบทเรียน';
  }

  function getDisplayModeShort() {
    const chip = document.querySelector('#pf-display-chip .pf-chip-mode');
    return chip?.textContent?.trim() || '汉字+Py';
  }

  function getXpSummaryText() {
    const lv = document.getElementById('header-lv')?.textContent?.trim() || 'LV.1';
    const xp = document.getElementById('header-xp')?.textContent?.trim() || '0 XP';
    return `${lv} · ${xp}`;
  }

  function collectSidebarTabs() {
    const navPanel = document.querySelector('#sidebar .nav-panel');
    if (!navPanel) return [];
    const items = [];
    let currentSec = 'บทเรียน';
    navPanel.querySelectorAll('.nav-section, .nav-link[data-tab]').forEach((el) => {
      if (el.classList.contains('nav-section')) {
        currentSec = el.textContent.replace('▾', '').trim();
      } else if (el.dataset.tab) {
        const label = el.querySelector('.nav-label-text')?.textContent?.trim() || el.textContent.trim();
        const badge = el.querySelector('.nav-badge')?.textContent?.trim() || '';
        items.push({
          id: el.dataset.tab,
          label,
          badge,
          section: currentSec,
          isActive: el.classList.contains('active')
        });
      }
    });
    return items;
  }

  function renderTopbar() {
    if (!active) return;
    topbar.innerHTML = `
      <button type="button" class="lofi-top-btn ${navOpen ? 'is-open' : ''}" id="lofi-nav-trigger" title="สลับบทเรียนโดยไม่ต้องออกจากโหมด Lofi">
        <span>📚</span>
        <span class="lofi-top-title">${esc(getActiveTabLabel())}</span>
        <span style="opacity:0.7;font-size:11px">▾</span>
      </button>
      <button type="button" class="lofi-top-btn" id="lofi-display-btn" title="สลับโหมดแสดงอักษรจีน / พินอิน">
        <span style="color:#7dd3fc;font-weight:800">字</span>
        <span>${esc(getDisplayModeShort())}</span>
      </button>
      <span class="lofi-top-xp tabular-nums" id="lofi-xp-badge">${esc(getXpSummaryText())}</span>
    `;
    topbar.querySelector('#lofi-nav-trigger')?.addEventListener('click', (e) => {
      e.stopPropagation();
      openPop = null;
      renderPopover();
      navOpen = !navOpen;
      renderTopbar();
      renderNavMenu();
    });
    topbar.querySelector('#lofi-display-btn')?.addEventListener('click', () => {
      document.getElementById('pf-display-chip')?.click();
      renderTopbar();
    });
  }

  function renderNavMenu(filterText = '') {
    navMenu.classList.toggle('is-open', active && navOpen);
    if (!active || !navOpen) {
      navMenu.innerHTML = '';
      return;
    }
    const allTabs = collectSidebarTabs();
    const q = filterText.trim().toLowerCase();
    const filtered = allTabs.filter((t) => !q || t.label.toLowerCase().includes(q) || t.section.toLowerCase().includes(q) || t.id.toLowerCase().includes(q));

    let listHtml = '';
    let lastSec = '';
    for (const item of filtered) {
      if (item.section !== lastSec) {
        lastSec = item.section;
        listHtml += `<div class="lofi-nav-sec">${esc(lastSec)}</div>`;
      }
      listHtml += `
        <button type="button" class="lofi-nav-item ${item.isActive ? 'is-active' : ''}" data-ltab="${esc(item.id)}">
          <span>${esc(item.label)}</span>
          ${item.badge ? `<span style="font-size:11px;opacity:0.75">${esc(item.badge)}</span>` : ''}
        </button>
      `;
    }
    if (!listHtml) {
      listHtml = '<div style="padding:12px;text-align:center;color:#94a3b8;font-size:12.5px">ไม่พบบทเรียนที่ค้นหา</div>';
    }

    const existingInput = navMenu.querySelector('.lofi-nav-search');
    if (!existingInput) {
      navMenu.innerHTML = `
        <input type="search" class="lofi-nav-search" placeholder="ค้นหาบทเรียน / ฟีเจอร์..." value="${esc(filterText)}" />
        <div class="lofi-nav-list">${listHtml}</div>
      `;
      const inp = navMenu.querySelector('.lofi-nav-search');
      inp?.addEventListener('input', () => renderNavMenu(inp.value));
      setTimeout(() => inp?.focus(), 20);
    } else {
      const listEl = navMenu.querySelector('.lofi-nav-list');
      if (listEl) listEl.innerHTML = listHtml;
    }

    navMenu.querySelectorAll('[data-ltab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tid = btn.dataset.ltab;
        if (core?.switchTab) core.switchTab(tid);
        else document.querySelector(`#sidebar .nav-link[data-tab="${tid}"]`)?.click();
        navOpen = false;
        navMenu.innerHTML = '';
        navMenu.classList.remove('is-open');
        const appBody = document.querySelector('.app-body');
        if (appBody) appBody.scrollTop = 0;
        renderTopbar();
      });
    });
  }

  function applyScene(idx, { userInitiated = false } = {}) {
    sceneIdx = ((idx % LOFI_SCENES.length) + LOFI_SCENES.length) % LOFI_SCENES.length;
    customSceneLabel = '';
    const sc = LOFI_SCENES[sceneIdx];
    bg.style.backgroundImage = `url('${sc.img}')`;
    if (userInitiated || !saved.fxMode) {
      fxMode = sc.defaultFx;
    }
    if (userInitiated && autoMatchMusic && sc.recStation) {
      studio.setStation(sc.recStation);
      savePrefs({ stationId: sc.recStation });
    }
    savePrefs({ sceneId: sc.id, fxMode });
    initParticles();
    renderDock();
    if (openPop === 'scene') renderPopover();
  }

  function togglePomodoro() {
    if (pomoRunning) {
      clearInterval(pomoTimer);
      pomoTimer = null;
      pomoRunning = false;
    } else {
      pomoRunning = true;
      pomoTimer = setInterval(() => {
        pomoSec--;
        const btn = dock.querySelector('#lofi-pomo');
        if (btn) btn.textContent = `${pomoRunning ? '⏸️' : '⏱️'} ${fmtPomo(Math.max(0, pomoSec))}`;
        const popClock = popover.querySelector('#lofi-pop-clock');
        if (popClock) popClock.textContent = fmtPomo(Math.max(0, pomoSec));
        if (pomoSec <= 0) {
          clearInterval(pomoTimer);
          pomoTimer = null;
          pomoRunning = false;
          pomoSec = pomoPresetMin * 60;
          core?.addXp?.(50, 'lofi-pomodoro');
          window.NihaoConfetti?.();
          core?.showToast?.('🎉 โฟกัสครบเวลาแล้ว! รับโบนัส +50 XP', 'LOFI');
          renderDock();
          if (openPop === 'pomo') renderPopover();
        }
      }, 1000);
    }
    renderDock();
    if (openPop === 'pomo') renderPopover();
  }

  function renderPopover() {
    popover.classList.toggle('is-open', Boolean(active && openPop && !dockMinimized));
    if (!active || !openPop || dockMinimized) {
      popover.innerHTML = '';
      return;
    }

    if (openPop === 'scene') {
      const visibleScenes = LOFI_SCENES
        .map((s, idx) => ({ ...s, idx }))
        .filter((s) => sceneFilter === 'all' || s.cat === sceneFilter);

      popover.innerHTML = `
        <div class="lofi-pop-head">
          <span class="lofi-pop-title">🖼️ ภาพถ่ายบรรยากาศจีน (Cinematic Real Photo)</span>
          <button type="button" class="lofi-pop-close" id="lofi-pop-x" aria-label="ปิด">✕</button>
        </div>
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px">
            <div class="lofi-cat-tabs" style="margin:0">
              <button type="button" class="lofi-cat-btn ${sceneFilter === 'all' ? 'on' : ''}" data-lcat="all">ทั้งหมด (8)</button>
              <button type="button" class="lofi-cat-btn ${sceneFilter === 'classic' ? 'on' : ''}" data-lcat="classic">🏯 จีนคลาสสิก (4)</button>
              <button type="button" class="lofi-cat-btn ${sceneFilter === 'modern' ? 'on' : ''}" data-lcat="modern">🌃 จีนร่วมสมัย (4)</button>
            </div>
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:11px;color:#cbd5e1;cursor:pointer">
              <input type="checkbox" id="lofi-auto-music" ${autoMatchMusic ? 'checked' : ''} style="accent-color:#10b981" />
              <span>เปลี่ยนเพลงตามฉาก</span>
            </label>
          </div>
          <div class="lofi-scene-grid">
            ${visibleScenes.map((s) => `
              <button type="button" class="lofi-scene-card ${!customSceneLabel && s.idx === sceneIdx ? 'on' : ''}" data-lsc="${s.idx}" style="background-image:url('${s.img}')">
                <span>${esc(s.icon)} ${esc(s.label)}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div>
          <div class="lofi-pop-label">เอฟเฟกต์บรรยากาศเคลื่อนไหว (60fps)</div>
          <div class="lofi-fx-row">
            ${FX_MODES.map((f) => `
              <button type="button" class="lofi-pill ${f.id === fxMode ? 'on' : ''}" data-lfx="${f.id}">${esc(f.label)}</button>
            `).join('')}
          </div>
        </div>
        <div class="lofi-ai-box">
          <div class="lofi-pop-label" style="margin:0">📷 สร้างภาพถ่ายจีนเฉพาะตัวด้วย AI (Imagen 3 Real Photo)</div>
          <div class="lofi-fx-row">
            ${AI_PHOTO_PRESETS.map((p, idx) => `
              <button type="button" class="lofi-pill" style="padding:4px 9px;font-size:11px" data-lpreset="${idx}">${esc(p.label)}</button>
            `).join('')}
          </div>
          <form class="lofi-ai-row" id="lofi-ai-form">
            <input type="text" class="lofi-ai-input" id="lofi-ai-in" value="${esc(genPromptText)}" placeholder="บรรยายสถานที่ในจีนที่อยากเห็นแบบภาพถ่ายจริง..." ${genBusy ? 'disabled' : ''} />
            <button type="submit" class="lofi-pill on" ${genBusy ? 'disabled' : ''}>${genBusy ? '⏳ กำลังถ่าย...' : '📷 สร้างภาพ'}</button>
          </form>
          ${genStatusMsg ? `<div style="font-size:11.5px;color:#93c5fd">${esc(genStatusMsg)}</div>` : ''}
        </div>
      `;

      popover.querySelectorAll('[data-lcat]').forEach((b) => {
        b.addEventListener('click', () => {
          sceneFilter = b.dataset.lcat;
          renderPopover();
        });
      });
      popover.querySelector('#lofi-auto-music')?.addEventListener('change', (e) => {
        autoMatchMusic = Boolean(e.target.checked);
        savePrefs({ autoMatchMusic });
      });
      popover.querySelectorAll('[data-lsc]').forEach((b) => {
        b.addEventListener('click', () => {
          genStatusMsg = '';
          applyScene(Number(b.dataset.lsc), { userInitiated: true });
        });
      });
      popover.querySelectorAll('[data-lfx]').forEach((b) => {
        b.addEventListener('click', () => {
          fxMode = b.dataset.lfx;
          savePrefs({ fxMode });
          initParticles();
          renderPopover();
          renderDock();
        });
      });
      popover.querySelectorAll('[data-lpreset]').forEach((b) => {
        b.addEventListener('click', () => {
          const preset = AI_PHOTO_PRESETS[Number(b.dataset.lpreset)];
          if (!preset) return;
          genPromptText = preset.prompt;
          const inp = popover.querySelector('#lofi-ai-in');
          if (inp) inp.value = genPromptText;
        });
      });
      popover.querySelector('#lofi-ai-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = popover.querySelector('#lofi-ai-in');
        const prompt = (inp?.value || '').trim();
        if (!prompt || genBusy) return;
        genPromptText = prompt;
        genBusy = true;
        genStatusMsg = 'กำลังให้ Imagen 3 สร้างภาพถ่ายจริงระดับภาพยนตร์...';
        renderPopover();
        renderDock();
        try {
          const res = await fetch('/api/ai/imagen', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt,
              style: '35mm photorealistic architectural and travel photography of China, shot on Leica SL2 35mm f/1.8, natural moody lighting, shallow depth of field, realistic textures, strictly no anime, no cartoon, no illustration, no painting, no text',
              aspectRatio: '16:9'
            })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.ok && data.imageUrl) {
            bg.style.backgroundImage = `url('${data.imageUrl}')`;
            customSceneLabel = '📷 ภาพถ่าย AI';
            genStatusMsg = '✨ เปลี่ยนเป็นภาพถ่าย AI เรียบร้อยแล้ว!';
          } else {
            genStatusMsg = data.error || 'เซิร์ฟเวอร์นี้ยังไม่ได้เชื่อมต่อ Imagen 3 (เลือกจาก 8 ภาพถ่ายจริงด้านบนได้ทันที)';
          }
        } catch {
          genStatusMsg = 'ไม่สามารถเชื่อมต่อ API ภาพถ่ายในขณะนี้ (เลือกจาก 8 ภาพถ่ายจริงด้านบนได้ทันที)';
        }
        genBusy = false;
        renderPopover();
        renderDock();
      });
    } else if (openPop === 'sound') {
      const curStation = studio.getStation();
      const musPct = Math.round(studio.getMusicVolume() * 100);
      const ambPct = Math.round(studio.getAmbientVolume() * 100);

      popover.innerHTML = `
        <div class="lofi-pop-head">
          <span class="lofi-pop-title">🎶 สถานีเพลงจีน Guofeng Lofi & บรรยากาศ</span>
          <button type="button" class="lofi-pop-close" id="lofi-pop-x" aria-label="ปิด">✕</button>
        </div>
        <div>
          <div class="lofi-pop-label">สถานีเพลงหลัก (国风 Lo-Fi · เลือกเครื่องดนตรีจีน & จังหวะ)</div>
          <div class="lofi-station-list">
            ${LOFI_STATIONS.map((st) => {
              const isOn = curStation === st.id && (st.id === 'off' || studio.isStationPlaying());
              return `
                <button type="button" class="lofi-station-btn ${isOn ? 'on' : ''}" data-lstation="${st.id}">
                  <div class="lofi-station-main">
                    <span style="font-size:20px">${st.icon}</span>
                    <div>
                      <strong>${esc(st.label)}</strong>
                      <small>${esc(st.sub)}</small>
                    </div>
                  </div>
                  ${isOn && st.id !== 'off' ? '<span class="lofi-eq-badge">กำลังเล่น ♪</span>' : ''}
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div>
          <div class="lofi-pop-label">เสียงบรรยากาศจีนผสมเพิ่ม (เปิดซ้อนกันได้หลายเสียง)</div>
          <div class="lofi-snd-grid">
            ${AMBIENT_CHANNELS.map((ch) => `
              <button type="button" class="lofi-snd-card ${studio.ambientState[ch.id] ? 'on' : ''}" data-lamb="${ch.id}">
                <span style="font-size:19px">${ch.icon}</span>
                <div>
                  <strong>${esc(ch.label)}</strong>
                  <small>${studio.ambientState[ch.id] ? 'เปิดอยู่' : esc(ch.sub)}</small>
                </div>
              </button>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <div class="lofi-vol-row">
            <span style="font-size:12px;font-weight:600;min-width:96px">🎶 ความดังเพลง</span>
            <input type="range" id="lofi-mus-vol" min="0" max="1" step="0.05" value="${studio.getMusicVolume()}" aria-label="ความดังเพลง Lofi" />
            <span id="lofi-mus-val" class="tabular-nums" style="font-size:11.5px;width:36px;text-align:right">${musPct}%</span>
          </div>
          <div class="lofi-vol-row">
            <span style="font-size:12px;font-weight:600;min-width:96px">🍵 เสียงธรรมชาติ</span>
            <input type="range" id="lofi-amb-vol" min="0" max="1" step="0.05" value="${studio.getAmbientVolume()}" aria-label="ความดังเสียงบรรยากาศ" />
            <span id="lofi-amb-val" class="tabular-nums" style="font-size:11.5px;width:36px;text-align:right">${ambPct}%</span>
          </div>
        </div>
        <div style="display:flex;justify-content:flex-end">
          <button type="button" class="lofi-pill" id="lofi-mute-all">🔇 ปิดเสียงทั้งหมด</button>
        </div>
      `;

      popover.querySelectorAll('[data-lstation]').forEach((b) => {
        b.addEventListener('click', () => {
          const id = b.dataset.lstation;
          studio.setStation(id);
          savePrefs({ stationId: id });
          renderPopover();
          renderDock();
        });
      });
      popover.querySelectorAll('[data-lamb]').forEach((b) => {
        b.addEventListener('click', () => {
          studio.toggleAmbient(b.dataset.lamb);
          renderPopover();
          renderDock();
        });
      });
      popover.querySelector('#lofi-mus-vol')?.addEventListener('input', (e) => {
        studio.setMusicVolume(e.target.value);
        const lbl = popover.querySelector('#lofi-mus-val');
        if (lbl) lbl.textContent = `${Math.round(studio.getMusicVolume() * 100)}%`;
      });
      popover.querySelector('#lofi-amb-vol')?.addEventListener('input', (e) => {
        studio.setAmbientVolume(e.target.value);
        const lbl = popover.querySelector('#lofi-amb-val');
        if (lbl) lbl.textContent = `${Math.round(studio.getAmbientVolume() * 100)}%`;
      });
      popover.querySelector('#lofi-mute-all')?.addEventListener('click', () => {
        studio.setStation('off');
        studio.stopAll();
        renderPopover();
        renderDock();
      });
    } else if (openPop === 'pomo') {
      popover.innerHTML = `
        <div class="lofi-pop-head">
          <span class="lofi-pop-title">⏱️ นาฬิกาโฟกัส Pomodoro (+50 XP)</span>
          <button type="button" class="lofi-pop-close" id="lofi-pop-x" aria-label="ปิด">✕</button>
        </div>
        <div style="text-align:center;padding:6px 0">
          <div id="lofi-pop-clock" class="tabular-nums" style="font-size:2.4rem;font-weight:800;letter-spacing:1.5px;color:#6ee7b7">${fmtPomo(pomoSec)}</div>
          <div style="font-size:12px;color:#94a3b8;margin-top:2px">เรียนครบเวลาในโหมดโฟกัส รับโบนัสพิเศษ +50 XP ⚡</div>
        </div>
        <div class="lofi-fx-row" style="justify-content:center">
          <button type="button" class="lofi-pill on" id="lofi-pop-toggle">${pomoRunning ? '⏸️ พักเวลา' : '▶️ เริ่มจับเวลา'}</button>
          <button type="button" class="lofi-pill" id="lofi-pop-reset">↺ รีเซ็ต</button>
        </div>
        <div class="lofi-fx-row" style="justify-content:center">
          ${[15, 25, 45].map((m) => `
            <button type="button" class="lofi-pill ${pomoPresetMin === m ? 'on' : ''}" data-lpomo-min="${m}">${m} นาที</button>
          `).join('')}
        </div>
      `;

      popover.querySelector('#lofi-pop-toggle')?.addEventListener('click', togglePomodoro);
      popover.querySelector('#lofi-pop-reset')?.addEventListener('click', () => {
        if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
        pomoRunning = false;
        pomoSec = pomoPresetMin * 60;
        renderPopover();
        renderDock();
      });
      popover.querySelectorAll('[data-lpomo-min]').forEach((b) => {
        b.addEventListener('click', () => {
          if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; }
          pomoRunning = false;
          pomoPresetMin = Number(b.dataset.lpomoMin);
          pomoSec = pomoPresetMin * 60;
          renderPopover();
          renderDock();
        });
      });
    }

    popover.querySelector('#lofi-pop-x')?.addEventListener('click', () => {
      openPop = null;
      renderPopover();
      renderDock();
    });
  }

  function renderDock() {
    if (!active) return;
    if (dockMinimized) {
      dock.innerHTML = `
        <button type="button" class="lofi-pill on" id="lofi-expand" title="ขยายแถบควบคุม Lofi">
          <span>🎧</span>
          <span class="tabular-nums">${fmtPomo(pomoSec)}</span>
          <span>▴</span>
        </button>
        ${scenicBreak ? `<button type="button" class="lofi-pill" id="lofi-scenic">📖 กลับไปเรียน</button>` : ''}
        <button type="button" class="lofi-pill exit" id="lofi-exit" title="ออกจากโหมด Lofi">✕</button>
      `;
      dock.querySelector('#lofi-expand')?.addEventListener('click', () => {
        dockMinimized = false;
        renderDock();
      });
      dock.querySelector('#lofi-scenic')?.addEventListener('click', () => {
        scenicBreak = false;
        document.body.classList.remove('nihao-lofi-scenic');
        renderDock();
      });
      dock.querySelector('#lofi-exit')?.addEventListener('click', () => setLofiActive(false));
      return;
    }

    const curSceneObj = LOFI_SCENES[sceneIdx] || LOFI_SCENES[0];
    const curSceneIcon = customSceneLabel ? '📷' : curSceneObj.icon;
    const curSceneText = customSceneLabel ? 'ภาพถ่าย AI' : curSceneObj.short.replace(curSceneObj.icon, '').trim();

    const curStationMeta = LOFI_STATIONS.find((s) => s.id === studio.getStation()) || LOFI_STATIONS[0];
    const sndCount = studio.activeSoundCount();

    dock.innerHTML = `
      <button type="button" class="lofi-pill ${openPop === 'scene' ? 'is-open' : ''}" data-lpop="scene" title="เลือกภาพถ่ายบรรยากาศจีน 8 ฉาก & เอฟเฟกต์">
        <span>${esc(curSceneIcon)}</span>
        <span class="lofi-lbl-hide-sm">${esc(curSceneText)}</span>
        <span style="opacity:0.7;font-size:10.5px">▾</span>
      </button>
      <button type="button" class="lofi-pill ${openPop === 'sound' ? 'is-open' : (sndCount > 0 ? 'on' : '')}" data-lpop="sound" title="เลือกสถานีเพลงจีน Guofeng Lofi 5 สไตล์ & เสียงบรรยากาศจีน 6 ชนิด">
        <span>🎶</span>
        <span class="lofi-lbl-hide-sm">${esc(curStationMeta.short)}</span>
        ${sndCount > 0 ? `<span class="lofi-count-dot">${sndCount}</span>` : ''}
        <span style="opacity:0.7;font-size:10.5px">▾</span>
      </button>
      <div class="lofi-pill-group ${pomoRunning ? 'on' : ''}">
        <button type="button" id="lofi-pomo" class="tabular-nums" title="คลิกเพื่อเริ่ม/พักเวลา Pomodoro">${pomoRunning ? '⏸️' : '⏱️'} ${fmtPomo(pomoSec)}</button>
        <button type="button" data-lpop="pomo" aria-label="ตั้งค่าเวลา Pomodoro" title="เลือกเวลา 15 / 25 / 45 นาที">▾</button>
      </div>
      <button type="button" class="lofi-pill ${scenicBreak ? 'on' : ''}" id="lofi-scenic" title="ซ่อนหน้าเรียนชั่วคราวเพื่อพักสายตาชมภาพถ่ายบรรยากาศจีน">
        <span>${scenicBreak ? '📖' : '👁️'}</span>
        <span class="lofi-lbl-hide-sm">${scenicBreak ? 'กลับไปเรียน' : 'พักสายตา'}</span>
      </button>
      <button type="button" class="lofi-pill" id="lofi-min" aria-label="ย่อแถบควบคุม" title="ย่อแถบควบคุมให้เล็กลง">▾</button>
      <button type="button" class="lofi-pill exit" id="lofi-exit" title="ออกจากโหมด Lofi (ESC)">✕ ออก</button>
    `;

    dock.querySelectorAll('[data-lpop]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn.dataset.lpop;
        navOpen = false;
        renderNavMenu();
        openPop = openPop === target ? null : target;
        renderDock();
        renderPopover();
      });
    });

    dock.querySelector('#lofi-pomo')?.addEventListener('click', togglePomodoro);

    dock.querySelector('#lofi-scenic')?.addEventListener('click', () => {
      scenicBreak = !scenicBreak;
      openPop = null;
      navOpen = false;
      document.body.classList.toggle('nihao-lofi-scenic', scenicBreak);
      renderNavMenu();
      renderPopover();
      renderTopbar();
      renderDock();
    });

    dock.querySelector('#lofi-min')?.addEventListener('click', () => {
      dockMinimized = true;
      openPop = null;
      renderPopover();
      renderDock();
    });

    dock.querySelector('#lofi-exit')?.addEventListener('click', () => setLofiActive(false));
  }

  function syncThemeForLofi(entering) {
    const root = document.documentElement;
    const shell = document.getElementById('app-shell');
    if (entering) {
      wasLightBeforeLofi = !root.classList.contains('theme-dark');
      root.classList.add('theme-dark');
      root.classList.remove('theme-light');
      shell?.classList.add('theme-dark');
      shell?.classList.remove('theme-light');
    } else if (wasLightBeforeLofi) {
      root.classList.remove('theme-dark');
      root.classList.add('theme-light');
      shell?.classList.remove('theme-dark');
      shell?.classList.add('theme-light');
      wasLightBeforeLofi = false;
    }
    if (core?.state?.activeTab === 'writing') {
      document.querySelector('#wr-char-grid .char-pick-btn.active')?.click();
    }
  }

  function setLofiActive(on) {
    if (active === on) return;
    active = on;
    document.body.classList.toggle('nihao-lofi-active', on);
    syncThemeForLofi(on);

    if (on) {
      stopVibeRadio();
      scenicBreak = false;
      dockMinimized = false;
      openPop = null;
      navOpen = false;
      document.body.classList.remove('nihao-lofi-scenic');
      applyScene(sceneIdx, { userInitiated: false });
      if (studio.getStation() === 'off') {
        studio.setStation(LOFI_SCENES[sceneIdx]?.recStation || 'jiangnan-guzheng');
      } else {
        studio.startStation();
      }
      renderTopbar();
      renderDock();
      renderPopover();
      if (rafId) cancelAnimationFrame(rafId);
      animateFx();
    } else {
      scenicBreak = false;
      openPop = null;
      navOpen = false;
      document.body.classList.remove('nihao-lofi-scenic');
      navMenu.classList.remove('is-open');
      navMenu.innerHTML = '';
      popover.classList.remove('is-open');
      popover.innerHTML = '';
      if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
      if (pomoTimer) { clearInterval(pomoTimer); pomoTimer = null; pomoRunning = false; }
      studio.stopAll();
    }
  }

  window.addEventListener('resize', () => {
    if (!active) return;
    initParticles();
  });

  document.addEventListener('click', (e) => {
    if (!active) return;
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
    const inEl = (el) => path.includes(el) || (e.target instanceof Element && el.contains(e.target));
    if (openPop && !inEl(popover) && !inEl(dock)) {
      openPop = null;
      renderPopover();
      renderDock();
    }
    if (navOpen && !inEl(navMenu) && !inEl(topbar)) {
      navOpen = false;
      renderNavMenu();
      renderTopbar();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (!active || e.key !== 'Escape') return;
    if (openPop) {
      openPop = null;
      renderPopover();
      renderDock();
      e.stopPropagation();
      return;
    }
    if (navOpen) {
      navOpen = false;
      renderNavMenu();
      renderTopbar();
      e.stopPropagation();
      return;
    }
    if (scenicBreak) {
      scenicBreak = false;
      document.body.classList.remove('nihao-lofi-scenic');
      renderTopbar();
      renderDock();
      e.stopPropagation();
    }
  });

  core?.on?.('tab', () => { if (active) renderTopbar(); });
  core?.on?.('platform:display', () => { if (active) renderTopbar(); });
  core?.on?.('progress', () => { if (active) renderTopbar(); });

  window.NihaoLofiMode = {
    enter: () => setLofiActive(true),
    exit: () => setLofiActive(false),
    toggle: () => setLofiActive(!active),
    isActive: () => active
  };

  // Mount quick-entry button in Header Actions + non-overlapping Floating Button
  const headerActions = document.querySelector('.app-header .header-actions');
  if (headerActions && !document.getElementById('header-lofi-btn')) {
    const hBtn = document.createElement('button');
    hBtn.id = 'header-lofi-btn';
    hBtn.type = 'button';
    hBtn.className = 'header-lofi-btn';
    hBtn.innerHTML = '<span>🎧</span><span>Lofi</span>';
    hBtn.title = 'เข้าโหมด Guofeng Lofi เต็มจอ (8 ภาพถ่ายเมืองจีน + 5 สถานีเพลงจีน Lofi)';
    hBtn.addEventListener('click', () => setLofiActive(true));
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) headerActions.insertBefore(hBtn, themeBtn);
    else headerActions.appendChild(hBtn);
  }

  const fab = document.createElement('button');
  fab.id = 'nihao-fab-lofi';
  fab.type = 'button';
  fab.className = 'nihao-fab-lofi';
  fab.innerHTML = '<span>🍵</span><span>จีน Lofi</span>';
  fab.title = 'เข้าโหมด Guofeng Lofi เต็มจอ (8 ภาพถ่ายจีนสมจริง + 5 สถานีเพลงจีน Lofi + 6 เสียงบรรยากาศ)';
  fab.addEventListener('click', () => setLofiActive(true));
  document.body.appendChild(fab);
}
