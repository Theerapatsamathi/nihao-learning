// Zen Lofi Focus Mode (lofi.co + Apple Glass style):
// - 4 Full-Screen Cozy Anime Chinese Lofi Scenes (sunset-room, night-city, starry-desk, rainy-tea) + AI Scene Studio
// - 4 Canvas 60fps Floating Effects (fireflies, rain, petals, lanterns) + Off option + Resize-safe
// - 4 Mixable Ambient Sound Engines (Guqin Pentatonic Lo-Fi, Soft Rain, Fireplace Crackle, Bamboo Wind) + Master Volume
// - True Distraction-Free Focus Mode: preserves inner lesson sidebars/headers, unifies dark frosted-glass contrast,
//   provides a subtle top lesson switcher + sleek single-row collapsible dock with floating popovers.

import { stopVibeRadio } from './vibe-studio.js';

const SCENES = [
  { id: 'sunset-room', label: '🌇 ห้องยามเย็น', short: '🌇 ห้องเย็น', img: '/lofi/sunset-room.jpg', defaultFx: 'petals' },
  { id: 'night-city', label: '🌃 เมืองยามค่ำ', short: '🌃 เมืองคืน', img: '/lofi/night-city.jpg', defaultFx: 'lanterns' },
  { id: 'starry-desk', label: '🌌 โต๊ะดูดาว', short: '🌌 คืนดาวตก', img: '/lofi/starry-desk.jpg', defaultFx: 'fireflies' },
  { id: 'rainy-tea', label: '🌧️ โรงน้ำชาฝนพรำ', short: '🌧️ ร้านชาฝน', img: '/lofi/rainy-tea.jpg', defaultFx: 'rain' }
];

const FX_MODES = [
  { id: 'fireflies', label: '✨ หิ่งห้อย' },
  { id: 'rain', label: '🌧️ ฝนโปรย' },
  { id: 'petals', label: '🌸 กลีบดอกท้อ' },
  { id: 'lanterns', label: '🏮 โคมลอย' },
  { id: 'off', label: '🚫 ปิดเอฟเฟกต์' }
];

const SOUND_CHANNELS = [
  { id: 'guqin', icon: '🎵', label: 'พิณกู่เจิง', sub: 'Pentatonic Lo-Fi' },
  { id: 'rain', icon: '🌧️', label: 'เสียงฝนพรำ', sub: 'Soft Rain' },
  { id: 'fire', icon: '🔥', label: 'เตาผิงอุ่น', sub: 'Cozy Crackle' },
  { id: 'wind', icon: '🌙', label: 'ลมป่าไผ่', sub: 'Night Breeze' }
];

const AI_SCENE_PRESETS = [
  { label: '❄️ คาเฟ่หิมะฮาร์บิน', prompt: 'Cozy wooden cafe in snowy Harbin at night, warm lantern glow, steaming tea cup on desk' },
  { label: '🏮 ศาลาริมน้ำซูโจว', prompt: 'Traditional Suzhou canal pavilion at twilight, glowing red lanterns reflecting on calm water' },
  { label: '🎋 ห้องอ่านหนังสือป่าไผ่', prompt: 'Peaceful Chinese study room overlooking misty bamboo forest at sunset, warm desk lamp' }
];

const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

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
    background: linear-gradient(180deg, rgba(11, 17, 32, 0.36) 0%, rgba(11, 17, 32, 0.24) 45%, rgba(11, 17, 32, 0.62) 100%);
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

  /* Scenic Eye-Break Mode: hide study card & topbar, keep anime scene + particles + dock */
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

  /* --- Floating Dock Popover Panel (Scene / Sound Mixer / Pomodoro) --- */
  #nihao-lofi-popover {
    position: fixed;
    left: 50%;
    bottom: calc(max(14px, env(safe-area-inset-bottom)) + 58px);
    transform: translateX(-50%);
    z-index: 155;
    width: min(410px, calc(100vw - 20px));
    max-height: min(72vh, 520px);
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
  .lofi-scene-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .lofi-scene-card {
    position: relative;
    height: 64px;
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
    background: linear-gradient(180deg, rgba(15, 23, 42, 0.10) 0%, rgba(15, 23, 42, 0.82) 100%);
  }
  .lofi-scene-card span {
    position: relative;
    z-index: 1;
    font-size: 12.5px;
    font-weight: 700;
    color: #f8fafc;
    text-shadow: 0 1px 4px rgba(0, 0, 0, 0.65);
  }
  .lofi-scene-card:hover {
    transform: translateY(-1px);
    border-color: rgba(255, 255, 255, 0.42);
  }
  .lofi-scene-card.on {
    border-color: #34d399;
    box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.32);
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
  .lofi-snd-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .lofi-snd-card {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 10px 11px;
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
    font-size: 12.5px;
  }
  .lofi-snd-card small {
    display: block;
    font-size: 10.5px;
    color: #94a3b8;
  }
  .lofi-vol-row {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 10px;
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

function createAmbientSoundMixer() {
  let ctx = null;
  let master = null;
  let volume = 0.4;
  const state = { guqin: false, rain: false, fire: false, wind: false };
  const nodes = { rain: null, fire: null, wind: null };
  let guqinTimer = null;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  function makeNoiseLoop(type, freq, gainVal) {
    if (!ensureCtx()) return null;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (type === 'fire') {
        ch[i] = Math.random() < 0.0025 ? (Math.random() * 2 - 1) * 1.4 : (last + 0.05 * w) / 1.05;
      } else {
        ch[i] = (last + 0.025 * w) / 1.025;
      }
      last = ch[i];
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = type === 'wind' ? 'bandpass' : 'lowpass';
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = gainVal;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start();
    return src;
  }

  function pluckGuqin() {
    if (!state.guqin || !ctx) return;
    const now = ctx.currentTime;
    const freq = PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)];
    const osc = ctx.createOscillator();
    const lp = ctx.createBiquadFilter();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, now);
    lp.frequency.exponentialRampToValueAtTime(380, now + 2.6);
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.22, now + 0.03);
    env.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    osc.connect(lp);
    lp.connect(env);
    env.connect(master);
    osc.start(now);
    osc.stop(now + 2.9);
    guqinTimer = setTimeout(pluckGuqin, 950 + Math.random() * 1400);
  }

  return {
    state,
    getVolume: () => volume,
    setVolume(v) {
      volume = Math.max(0, Math.min(1, Number(v)));
      if (master) master.gain.value = volume;
    },
    activeCount() {
      return Object.values(state).filter(Boolean).length;
    },
    toggle(key) {
      state[key] = !state[key];
      if (key === 'guqin') {
        if (state.guqin) {
          if (ensureCtx()) pluckGuqin();
        } else if (guqinTimer) {
          clearTimeout(guqinTimer);
          guqinTimer = null;
        }
      } else {
        if (nodes[key]) {
          try { nodes[key].stop(); } catch {}
          nodes[key] = null;
        }
        if (state[key]) {
          if (key === 'rain') nodes.rain = makeNoiseLoop('rain', 1000, 0.35);
          if (key === 'fire') nodes.fire = makeNoiseLoop('fire', 700, 0.45);
          if (key === 'wind') nodes.wind = makeNoiseLoop('wind', 420, 0.35);
        }
      }
      return state[key];
    },
    stopAll() {
      for (const k of Object.keys(state)) {
        if (state[k]) this.toggle(k);
      }
    }
  };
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

  const mixer = createAmbientSoundMixer();
  let active = false;
  let wasLightBeforeLofi = false;
  let scenicBreak = false;
  let dockMinimized = false;
  let openPop = null; // 'scene' | 'sound' | 'pomo' | null
  let navOpen = false;
  let sceneIdx = 0;
  let customSceneLabel = '';
  let fxMode = SCENES[0].defaultFx;
  let rafId = null;
  let particles = [];
  let pomoPresetMin = 25;
  let pomoSec = 25 * 60;
  let pomoRunning = false;
  let pomoTimer = null;
  let genBusy = false;
  let genPromptText = 'Cozy rainy cafe in Shanghai at night, warm lantern light';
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
    const count = fxMode === 'rain' ? 95 : 36;
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * fxCanvas.width,
      y: Math.random() * fxCanvas.height,
      vx: fxMode === 'rain' ? -1.2 : (Math.random() - 0.5) * 0.8,
      vy: fxMode === 'rain' ? 11 + Math.random() * 6 : (fxMode === 'lanterns' ? -0.6 - Math.random() * 0.7 : 0.5 + Math.random() * 0.9),
      r: fxMode === 'lanterns' ? 6 + Math.random() * 5 : 2.5 + Math.random() * 3,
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
        p.phase += 0.04;
        if (p.y > fxCanvas.height + 15) { p.y = -10; p.x = Math.random() * fxCanvas.width; }
        if (p.y < -15) { p.y = fxCanvas.height + 10; p.x = Math.random() * fxCanvas.width; }
        if (p.x < -15) p.x = fxCanvas.width + 10;
        if (p.x > fxCanvas.width + 15) p.x = -10;

        if (fxMode === 'rain') {
          ctx2d.strokeStyle = 'rgba(186, 230, 253, 0.45)';
          ctx2d.lineWidth = 1.4;
          ctx2d.beginPath();
          ctx2d.moveTo(p.x, p.y);
          ctx2d.lineTo(p.x - 3, p.y + 14);
          ctx2d.stroke();
        } else if (fxMode === 'petals') {
          ctx2d.fillStyle = 'rgba(251, 182, 206, 0.75)';
          ctx2d.beginPath();
          ctx2d.ellipse(p.x + Math.sin(p.phase) * 8, p.y, p.r + 2, p.r * 0.6, p.phase, 0, Math.PI * 2);
          ctx2d.fill();
        } else if (fxMode === 'lanterns') {
          ctx2d.fillStyle = 'rgba(251, 146, 60, 0.85)';
          ctx2d.shadowColor = '#f59e0b';
          ctx2d.shadowBlur = 14;
          ctx2d.beginPath();
          ctx2d.roundRect(p.x, p.y, p.r * 1.4, p.r * 1.9, 4);
          ctx2d.fill();
          ctx2d.shadowBlur = 0;
        } else {
          const glow = 0.4 + 0.55 * Math.sin(p.phase);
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

    // Preserve search input focus if already mounted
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

  function applyScene(idx) {
    sceneIdx = ((idx % SCENES.length) + SCENES.length) % SCENES.length;
    customSceneLabel = '';
    const sc = SCENES[sceneIdx];
    bg.style.backgroundImage = `url('${sc.img}')`;
    fxMode = sc.defaultFx;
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
      popover.innerHTML = `
        <div class="lofi-pop-head">
          <span class="lofi-pop-title">🖼️ เลือกฉากอนิเมะ & เอฟเฟกต์ลอยตัว</span>
          <button type="button" class="lofi-pop-close" id="lofi-pop-x" aria-label="ปิด">✕</button>
        </div>
        <div>
          <div class="lofi-pop-label">ฉากหลังเต็มจอ (4 บรรยากาศ)</div>
          <div class="lofi-scene-grid">
            ${SCENES.map((s, i) => `
              <button type="button" class="lofi-scene-card ${!customSceneLabel && i === sceneIdx ? 'on' : ''}" data-lsc="${i}" style="background-image:url('${s.img}')">
                <span>${esc(s.label)}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div>
          <div class="lofi-pop-label">เอฟเฟกต์เคลื่อนไหว (60fps Canvas)</div>
          <div class="lofi-fx-row">
            ${FX_MODES.map((f) => `
              <button type="button" class="lofi-pill ${f.id === fxMode ? 'on' : ''}" data-lfx="${f.id}">${esc(f.label)}</button>
            `).join('')}
          </div>
        </div>
        <div class="lofi-ai-box">
          <div class="lofi-pop-label" style="margin:0">🎨 วาดฉาก Lofi เฉพาะตัวด้วย Imagen 3</div>
          <div class="lofi-fx-row">
            ${AI_SCENE_PRESETS.map((p, idx) => `
              <button type="button" class="lofi-pill" style="padding:4px 9px;font-size:11px" data-lpreset="${idx}">${esc(p.label)}</button>
            `).join('')}
          </div>
          <form class="lofi-ai-row" id="lofi-ai-form">
            <input type="text" class="lofi-ai-input" id="lofi-ai-in" value="${esc(genPromptText)}" placeholder="บรรยายฉาก Lofi ที่ต้องการ..." ${genBusy ? 'disabled' : ''} />
            <button type="submit" class="lofi-pill on" ${genBusy ? 'disabled' : ''}>${genBusy ? '⏳ กำลังวาด...' : '🎨 วาดฉาก'}</button>
          </form>
          ${genStatusMsg ? `<div style="font-size:11.5px;color:#93c5fd">${esc(genStatusMsg)}</div>` : ''}
        </div>
      `;

      popover.querySelectorAll('[data-lsc]').forEach((b) => {
        b.addEventListener('click', () => {
          genStatusMsg = '';
          applyScene(Number(b.dataset.lsc));
        });
      });
      popover.querySelectorAll('[data-lfx]').forEach((b) => {
        b.addEventListener('click', () => {
          fxMode = b.dataset.lfx;
          initParticles();
          renderPopover();
          renderDock();
        });
      });
      popover.querySelectorAll('[data-lpreset]').forEach((b) => {
        b.addEventListener('click', () => {
          const preset = AI_SCENE_PRESETS[Number(b.dataset.lpreset)];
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
        genStatusMsg = 'กำลังให้ Vertex AI Imagen 3 วาดฉากใหม่...';
        renderPopover();
        renderDock();
        try {
          const res = await fetch('/api/ai/imagen', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt,
              style: 'Makoto Shinkai ultra-detailed anime film background art, cinematic volumetric lighting, no text',
              aspectRatio: '16:9'
            })
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.ok && data.imageUrl) {
            bg.style.backgroundImage = `url('${data.imageUrl}')`;
            customSceneLabel = '🎨 ฉาก AI';
            genStatusMsg = '✨ เปลี่ยนเป็นฉาก AI เรียบร้อยแล้ว!';
          } else {
            genStatusMsg = data.error || 'เซิร์ฟเวอร์นี้ยังไม่ได้เชื่อมต่อ Imagen 3 (ใช้ 4 ฉากหลักแทนได้ทันที)';
          }
        } catch {
          genStatusMsg = 'ไม่สามารถเชื่อมต่อ API วาดภาพในโหมดนี้ได้ (ใช้ 4 ฉากหลักแทนได้ทันที)';
        }
        genBusy = false;
        renderPopover();
        renderDock();
      });
    } else if (openPop === 'sound') {
      const volPct = Math.round(mixer.getVolume() * 100);
      popover.innerHTML = `
        <div class="lofi-pop-head">
          <span class="lofi-pop-title">🎵 มิกเซอร์เสียงบรรยากาศ (ผสมได้หลายเสียง)</span>
          <button type="button" class="lofi-pop-close" id="lofi-pop-x" aria-label="ปิด">✕</button>
        </div>
        <div class="lofi-snd-grid">
          ${SOUND_CHANNELS.map((ch) => `
            <button type="button" class="lofi-snd-card ${mixer.state[ch.id] ? 'on' : ''}" data-lsnd="${ch.id}">
              <span style="font-size:20px">${ch.icon}</span>
              <div>
                <strong>${esc(ch.label)}</strong>
                <small>${mixer.state[ch.id] ? 'กำลังเล่น' : esc(ch.sub)}</small>
              </div>
            </button>
          `).join('')}
        </div>
        <div class="lofi-vol-row">
          <span style="font-size:12.5px;font-weight:600">🔊 ระดับเสียง</span>
          <input type="range" id="lofi-vol-slider" min="0" max="1" step="0.05" value="${mixer.getVolume()}" aria-label="ระดับเสียงบรรยากาศ" />
          <span id="lofi-vol-val" class="tabular-nums" style="font-size:12px;width:36px;text-align:right">${volPct}%</span>
        </div>
        <div style="display:flex;justify-content:flex-end">
          <button type="button" class="lofi-pill" id="lofi-mute-all">🔇 ปิดเสียงบรรยากาศทั้งหมด</button>
        </div>
      `;

      popover.querySelectorAll('[data-lsnd]').forEach((b) => {
        b.addEventListener('click', () => {
          mixer.toggle(b.dataset.lsnd);
          renderPopover();
          renderDock();
        });
      });
      popover.querySelector('#lofi-vol-slider')?.addEventListener('input', (e) => {
        mixer.setVolume(e.target.value);
        const lbl = popover.querySelector('#lofi-vol-val');
        if (lbl) lbl.textContent = `${Math.round(mixer.getVolume() * 100)}%`;
      });
      popover.querySelector('#lofi-mute-all')?.addEventListener('click', () => {
        mixer.stopAll();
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

    const curSceneObj = SCENES[sceneIdx] || SCENES[0];
    const curSceneIcon = customSceneLabel ? '🎨' : curSceneObj.short.split(' ')[0];
    const curSceneText = customSceneLabel ? 'ฉาก AI' : curSceneObj.short.slice(curSceneIcon.length).trim();
    const sndCount = mixer.activeCount();

    dock.innerHTML = `
      <button type="button" class="lofi-pill ${openPop === 'scene' ? 'is-open' : ''}" data-lpop="scene" title="เลือกฉากอนิเมะ เอฟเฟกต์ และวาดฉาก AI">
        <span>${esc(curSceneIcon)}</span>
        <span class="lofi-lbl-hide-sm">${esc(curSceneText)}</span>
        <span style="opacity:0.7;font-size:10.5px">▾</span>
      </button>
      <button type="button" class="lofi-pill ${openPop === 'sound' ? 'is-open' : (sndCount > 0 ? 'on' : '')}" data-lpop="sound" title="ปรับเสียงกู่เจิง ฝน เตาผิง ลม และความดัง">
        <span>🎵</span>
        <span class="lofi-lbl-hide-sm">เสียง</span>
        ${sndCount > 0 ? `<span class="lofi-count-dot">${sndCount}</span>` : ''}
        <span style="opacity:0.7;font-size:10.5px">▾</span>
      </button>
      <div class="lofi-pill-group ${pomoRunning ? 'on' : ''}">
        <button type="button" id="lofi-pomo" class="tabular-nums" title="คลิกเพื่อเริ่ม/พักเวลา Pomodoro">${pomoRunning ? '⏸️' : '⏱️'} ${fmtPomo(pomoSec)}</button>
        <button type="button" data-lpop="pomo" aria-label="ตั้งค่าเวลา Pomodoro" title="เลือกเวลา 15 / 25 / 45 นาที">▾</button>
      </div>
      <button type="button" class="lofi-pill ${scenicBreak ? 'on' : ''}" id="lofi-scenic" title="ซ่อนหน้าเรียนชั่วคราวเพื่อพักสายตาชมฉากอนิเมะ">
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
    // Refresh HanziWriter stroke color if writing tab is open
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
      applyScene(sceneIdx);
      if (!mixer.state.guqin) mixer.toggle('guqin');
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
      mixer.stopAll();
    }
  }

  // Keep canvas crisp on viewport resize / orientation change
  window.addEventListener('resize', () => {
    if (!active) return;
    initParticles();
  });

  // Close popovers when clicking outside, and support Escape key
  document.addEventListener('click', (e) => {
    if (!active) return;
    const t = e.target;
    if (!(t instanceof Element)) return;
    if (openPop && !popover.contains(t) && !dock.contains(t)) {
      openPop = null;
      renderPopover();
      renderDock();
    }
    if (navOpen && !navMenu.contains(t) && !topbar.contains(t)) {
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

  // React to core tab/display/progress changes while inside Lofi Mode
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
    hBtn.title = 'เข้าโหมด Lofi โฟกัสเต็มจอ (ฉากอนิเมะ + เพลงกู่เจิง/เสียงฝน)';
    hBtn.addEventListener('click', () => setLofiActive(true));
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) headerActions.insertBefore(hBtn, themeBtn);
    else headerActions.appendChild(hBtn);
  }

  const fab = document.createElement('button');
  fab.id = 'nihao-fab-lofi';
  fab.type = 'button';
  fab.className = 'nihao-fab-lofi';
  fab.innerHTML = '<span>🎧</span><span>Lofi Mode</span>';
  fab.title = 'เข้าโหมด Lofi เต็มจอ (ซ่อนเมนูรบกวน + ฉากอนิเมะ + เสียงฝน/เตาผิง/กู่เจิง)';
  fab.addEventListener('click', () => setLofiActive(true));
  document.body.appendChild(fab);
}
