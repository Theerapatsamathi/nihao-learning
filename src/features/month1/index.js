// Month-1 Starter Pack + Unified Today Dashboard + Copybook entry point
import './style.css';
import { initQuickDictionary } from './quick-dict.js';
import { applyBeginnerMode, renderGuidedRunner, renderExamOnlyRunner } from './guided-session.js';
import { renderMonth1Tab } from './views.js';
import { renderCopybookTab } from './copybook.js';
import { renderHanziMasterTab } from './hanzi-master.js';
import { renderTodayDashboard } from './today-dashboard.js';
import { renderAnalyticsTab } from './analytics-view.js';
import { renderBeijingTab } from './beijing-view.js';
import { initUxEnhancements } from './ux-utils.js';

const core = window.NihaoCore;

if (core) {
  window.__nihaoRenderGuidedDay = (host, dayNum, onDone) => renderGuidedRunner(core, host, onDone, { targetDay: dayNum });
  window.__nihaoRenderMasteryExam = (host, dayNum, onDone) => renderExamOnlyRunner(core, host, dayNum, onDone);
  core.registerTab({
    id: 'today',
    label: 'หน้าแรกวันนี้',
    title: '🏠 หน้าแรกวันนี้ (Unified Today Hub)',
    desc: 'รวมทุกอย่างที่ต้องทำวันนี้ไว้ในหน้าเดียว: เริ่มเรียน 15 นาที, การ์ด FSRS & โหมดก่อนนอน 3 นาที, ครู AI ตรวจลายมือ, แกะเพลงจีน และห้องดวล 1v1',
    emoji: '🏠',
    iconClass: 'icon-blue',
    badge: 'TODAY',
    section: 'home',
    sectionTitle: '🏠 หน้าแรกวันนี้',
    render(host) {
      renderTodayDashboard(core, host);
    }
  });

  core.registerTab({
    id: 'month1',
    label: 'แผน Month 1 · HSK 1',
    title: '🌱 หลักสูตร Month 1 (0 → HSK 1)',
    desc: 'แผนเรียน 30 วัน: พินอิน 20 คู่เสียง 64 ภาพจำ HSK 1 ประโยคเอาตัวรอด และเกณฑ์สอบผ่าน ≥95% พร้อมบอสประจำสัปดาห์',
    emoji: '🌱',
    iconClass: 'icon-green',
    badge: '30 วัน',
    section: 'home',
    sectionTitle: '🏠 หน้าแรกวันนี้',
    render(host) {
      renderMonth1Tab(core, host);
    }
  });

  core.registerTab({
    id: 'analytics',
    label: 'ปฏิทิน & สถิติ',
    title: '📊 ปฏิทินการเรียน · จุดเด่น/จุดด้อย & เหรียญตรา',
    desc: 'ดูปฏิทินย้อนหลัง 12 สัปดาห์ ชั่วโมงเรียนสะสม จุดเด่น/จุดด้อย 4 ทักษะ พยากรณ์วันจบ HSK 1 และตู้โชว์เหรียญตรา',
    emoji: '📊',
    iconClass: 'icon-purple',
    badge: 'NEW',
    section: 'home',
    sectionTitle: '🏠 หน้าแรกวันนี้',
    render(host) {
      renderAnalyticsTab(core, host);
    }
  });

  core.registerTab({
    id: 'beijing',
    label: 'ทริปปักกิ่ง 25 ม.ค.',
    title: '✈️ ภารกิจพิชิตปักกิ่ง (6 เควสเอาตัวรอด + สอบก่อนขึ้นเครื่อง ≥95%)',
    desc: 'นับถอยหลังวันบิน 25 ม.ค. พร้อม 48 ประโยคเด็ดปักกิ่ง (ตม./Didi/เป็ดปักกิ่ง/Alipay/ต่อราคา/หน้าหนาวติดลบ) และ Pre-Flight Boarding Exam',
    emoji: '✈️',
    iconClass: 'icon-red',
    badge: '60D',
    section: 'home',
    sectionTitle: '🏠 หน้าแรกวันนี้',
    render(host) {
      renderBeijingTab(core, host);
    }
  });

  core.registerTab({
    id: 'hanzi-master',
    label: 'จำอักษรจีนเน้นๆ',
    title: '🀄 ฝึกจำตัวอักษรจีนแบบเน้นๆ (Hanzi Mastery Bootcamp)',
    desc: 'เริ่มจำ 80 ตัวอักษรจีนพื้นฐานแบบเป็นระบบ: เรียนทีละ 5 ตัวพร้อมภาพจำ + ลากขีดจำมือ + ควิซสลับท่าวนซ้ำตัวผิด + แฟลชการ์ด FSRS และแยกแยะตัวคล้าย',
    emoji: '🀄',
    iconClass: 'icon-red',
    badge: '80 ตัว',
    section: 'write-studio',
    sectionTitle: '✍️ สมุดคัด & ลำดับขีด',
    render(host) {
      renderHanziMasterTab(core, host);
    }
  });

  core.registerTab({
    id: 'copybook',
    label: 'สมุดคัด & AI ตรวจ',
    title: '📝 สมุดคัดลายมือจีน + ครู AI ตรวจสัดส่วน (田字格 / 米字格)',
    desc: 'คัดอักษรจีนแบบตารางเหมือนสมุดจริง รองรับ Apple Pencil / นิ้ว / เมาส์ ส่งให้ Gemini Vision ตรวจเกรด S–C หรือสั่งพิมพ์ลงกระดาษ A4',
    emoji: '📝',
    iconClass: 'icon-orange',
    badge: 'AI',
    section: 'write-studio',
    sectionTitle: '✍️ สมุดคัด & ลำดับขีด',
    render(host) {
      renderCopybookTab(core, host);
    }
  });

  initQuickDictionary(core);

  // Land users on the clean Unified Today Hub by default (unless deep-linked to ?duel=CODE)
  const ensureMasteryInitialized = () => {
    const ext = core.getExt('month1') || {};
    const p = core.state.progress || {};
    const hasActivity = Object.keys(p.dayScores || {}).length > 0 || Object.keys(p.activity || {}).length > 0;
    const nextPatch = {};
    let changed = false;
    if (!ext.welcomed) {
      nextPatch.welcomed = true;
      nextPatch.beginnerMode = !hasActivity;
      changed = true;
    }
    if (!ext.dayMastery || typeof ext.dayMastery !== 'object') {
      const migrated = {};
      for (const [k, score] of Object.entries(p.dayScores || {})) {
        if (Number(score) >= 10) {
          migrated[k] = { bestPct: 100, lastPct: 100, attempts: 1, passed: true, updatedAt: Date.now() };
        }
      }
      nextPatch.dayMastery = migrated;
      changed = true;
    }
    if (changed) {
      core.setExt('month1', nextPatch, { save: false });
    }
  };

  core.on('features-ready', () => {
    ensureMasteryInitialized();
    const hasDuelParam = new URLSearchParams(window.location.search).has('duel');
    if (!hasDuelParam) {
      core.switchTab('today');
    }
    applyBeginnerMode(core);
    initUxEnhancements(core);
  });
  core.on('cloud-synced', () => ensureMasteryInitialized());
  initUxEnhancements(core);
  setTimeout(() => {
    applyBeginnerMode(core);
    initUxEnhancements(core);
  }, 200);
}
