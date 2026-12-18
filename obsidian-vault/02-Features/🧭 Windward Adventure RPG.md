---
title: Windward Adventure RPG
tags:
  - features
  - rpg
  - windward
  - game-vision
category: Features
status: active
updated: 2026-12-04
---

# 🧭 Windward Adventure RPG

> กลับไป: [[📚 Features MOC]] | หน้าหลัก: [[🏠 Nihao Learning MOC]]

**Windward Adventure** คือระบบเกมผจญภัยเรียนภาษาแบบ Interactive World ที่พัฒนาอยู่ใน `src/features/month1/windward-*` โดยมีเอกสารวิสัยทัศน์ระยะยาวอยู่ที่ `docs/game-vision/`

---

## 🗺️ โครงสร้างโมดูล Windward (`src/features/month1/windward-*`)

| กลุ่มระบบ | ไฟล์ที่เกี่ยวข้อง | หน้าที่ |
| --- | --- | --- |
| **World & Engine** | `windward-world.js`, `windward-engine.js`, `windward-terrain.js`, `windward-map.js`, `windward-navigation.js`, `windward-motion.js` | แผนที่โลก ภูมิประเทศ การเคลื่อนที่ และการนำทาง |
| **Campaign & Content** | `windward-campaign.js`, `windward-content.js`, `windward-advanced-content.js`, `windward-learning.js`, `windward-session.js` | เนื้อเรื่องแคมเปญ ด่านการเรียนรู้ และ Session Flow |
| **RPG & Combat** | `windward-rpg.js`, `windward-rpg-panel.js`, `windward-monster-art.js`, `windward-hunt-map.js`, `windward-traveller.js` | ระบบ RPG, มอนสเตอร์, แผนที่ล่า และตัวละครนักเดินทาง |
| **Side Activities** | `windward-exploration.js`, `windward-fishing.js`, `windward-fishing-panel.js`, `windward-mail.js`, `windward-mail-panel.js` | ระบบสำรวจ ตกปลา และจดหมายในเกม |
| **Phase 2 & UI/Voice** | `windward-phase2.js`, `windward-phase2-panel.js`, `windward-panels.js`, `windward-voice.js`, `windward-adventure.js`, `windward-adventure.css` | ระบบส่วนขยายเฟส 2, หน้าต่าง UI และเสียงพากย์/คำสั่งเสียง |

---

## 📜 เอกสาร Game Vision (`docs/game-vision/`)
- `docs/game-vision/README.md` — สรุปฟีเจอร์และลำดับการพัฒนาเกมผจญภัยเรียนภาษา
- `docs/game-vision/PHASE1_RPG_IMPLEMENTATION.md` — แผนและรายละเอียดการ Implement Phase 1 RPG
- `docs/game-vision/MASTER_GAME_DEVELOPMENT_PROMPT_2026-12-03.md` — ต้นฉบับแนวคิดเกมครบ 50 หัวข้อ (บันทึกวันที่ 3 ธ.ค. 2026 สำหรับอ้างอิงระยะยาว)

## 🧪 การทดสอบ Windward
มีชุดทดสอบแยกเฉพาะถึง **9 ไฟล์** ใน `tests/windward-*.test.mjs` และหน้า QA HTML (`tools/windward-motion-qa.html`, `tools/windward-phase2-qa.html`) ดูเพิ่มเติมใน [[🧪 Testing, QA & Tools]]
