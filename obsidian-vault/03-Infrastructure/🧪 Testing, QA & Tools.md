---
title: Testing, QA & Tools
tags:
  - infrastructure
  - testing
  - qa
  - tools
category: Infrastructure
status: active
updated: 2026-12-04
---

# 🧪 Testing, QA & Tools

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | Backend: [[☁️ Backend & Cloud Stack]]

โปรเจกต์ใช้ **Node.js Built-in Test Runner (`node --test`)** โดยไม่ต้องติดตั้ง Test Framework เสริม และมีสคริปต์ QA เฉพาะทางใน `tools/`

---

## 1. 🧪 ชุดทดสอบอัตโนมัติ (`tests/` — 39 ไฟล์)

รันทั้งหมดด้วย `npm test` (`node --test`):

- **Core & Engine:** `core.test.mjs`, `progress-store.test.mjs`, `course-progress-merge.test.mjs`, `sync-queue.test.mjs`, `tab-router-transition.test.mjs`, `adaptive-isolation.test.mjs`, `learning-os.test.mjs`, `learning-os-v3.test.mjs`, `all-upgrades-v3.test.mjs`, `upgrades-v2.test.mjs`, `smooth-upgrade.test.mjs`, `ux-utils.test.mjs`
- **Multi-Language:** `course-parity.test.mjs`, `lesson-course-aware.test.mjs`, `multilang-phase1.test.mjs`, `multilang-phase2-ui.test.mjs`, `multilang-phase3-en.test.mjs`
- **Features:** `month1.test.mjs`, `start-level-flow.test.mjs`, `tone-coach.test.mjs`, `pinyin-exam.test.mjs`, `realworld.test.mjs`, `beijing.test.mjs`, `analytics.test.mjs`, `speak-studio.test.mjs`, `lesson-path.test.mjs`, `games-reading.test.mjs`, `arena.test.mjs`, `motivation.test.mjs`, `platform.test.mjs`, `platform-upgrades.test.mjs`
- **Windward RPG (9 ไฟล์):** `windward-campaign.test.mjs`, `windward-exploration.test.mjs`, `windward-fishing.test.mjs`, `windward-mail.test.mjs`, `windward-motion.test.mjs`, `windward-navigation.test.mjs`, `windward-phase2.test.mjs`, `windward-rpg.test.mjs`, `windward-session.test.mjs`

---

## 2. 🛠️ Developer & QA Tools (`tools/`)

| ไฟล์ | คำสั่ง / หน้าที่ |
| --- | --- |
| `tools/production-smoke.mjs` | `npm run smoke:prod` — ตรวจสุขภาพระบบ Production จริง |
| `tools/content-quality.mjs` | `npm run qa:content` — ตรวจคุณภาพข้อมูลบทเรียนและคำศัพท์ |
| `tools/server.cjs` | `npm run dev:local` — Local static/dev server |
| `tools/start-nihao.bat` | สคริปต์เปิดระบบเร็วบน Windows |
| `tools/windward-motion-qa.html` | หน้าทดสอบระบบการเคลื่อนที่ของ Windward RPG |
| `tools/windward-phase2-qa.html` | หน้าทดสอบฟีเจอร์ Phase 2 ของ Windward RPG |
| `tools/planner.js` & `nihao-study.ics` | เครื่องมือวางแผนการเรียนและไฟล์ปฏิทิน |

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[☁️ Backend & Cloud Stack]]
- [[🧭 Windward Adventure RPG]]
- [[🤝 Agent Handoff Protocol]]
