---
title: Platform & Learning OS
tags:
  - features
  - platform
  - learning-os
  - classroom
category: Features
status: active
updated: 2026-12-04
---

# 🧩 Platform & Learning OS

> กลับไป: [[📚 Features MOC]] | หน้าหลัก: [[🏠 Nihao Learning MOC]]

---

## 🧩 1. Platform Hubs (`src/features/platform/`)

ดูหมายเหตุการแยกโมดูลเพิ่มเติมได้ที่ `src/features/platform/MODULARIZATION.md`

- **Teacher & Classroom Hub (`classroom-hub.js` + `/api/classroom`):** สร้างห้องเรียนรหัส 6 หลัก สั่งการบ้านรายสัปดาห์ ตารางตรวจงาน และวิเคราะห์คำผิดบ่อยอัตโนมัติ
- **Immersive China Hubs (`china-apps-sim.js`, `xiaohongshu-feed.js`, `china-immersive-hub.js`, `china-fun-hub.js`):** จำลองการใช้งานแอปจีนจริงและฟีดสไตล์ Xiaohongshu
- **AI & Arcade Hubs (`ai-flagship-hub.js`, `arcade-rpg-hub.js`, `hanzi-mahjong.js`, `hanzi-xray.js`):** ศูนย์รวมฟีเจอร์ AI, เกมไพ่นกกระจอกตัวจีน และ X-Ray แยกองค์ประกอบตัวอักษร
- **Focus, Vibe & Viral (`lofi-audio-engine.js`, `lofi-focus-mode.js`, `vibe-studio.js`, `viral-studio.js`):** ห้องอ่านหนังสือ Lofi พร้อมเสียงบรรยากาศ
- **System & UX Utilities:**
  - `i18n-firebase-auth.js` — สลับภาษา TH/EN + Firebase Auth UI
  - `display-mode.js` — Global Display Toggle (พินอิน+จีน / จีนล้วน / พินอินล้วน / Character Mode)
  - `offline-pack.js` — โหลดชุดเสียงสำหรับใช้งานออฟไลน์
  - `haptics-sfx.js`, `reminders.js`, `retention-suite.js`, `smart-daily-flow.js`, `sidebar-organizer.js`, `ux-polish.js`, `whats-new.js`, `wotd.js`

---

## 🧠 2. Learning OS UI (`src/features/learning-os/`)

หน้าแสดงผลของเครื่องยนต์ `src/core/learning-os.js` และ `src/core/learning-os-v3.js` (ดูรายละเอียดใน [[⚙️ Core Engine & Modules]]) สำหรับจัดการ Skill Graph, 90-Day Curriculum, Mission World และ Certification
