---
title: Month-1 & Today Hub
tags:
  - features
  - month1
  - today-hub
  - copybook
  - voice
category: Features
status: active
updated: 2026-12-04
---

# 🌱 Month-1 & Today Hub (`src/features/month1/`)

> กลับไป: [[📚 Features MOC]] | หน้าหลัก: [[🏠 Nihao Learning MOC]]

โฟลเดอร์ `src/features/month1/` เป็นหัวใจของประสบการณ์การเรียนรายวัน ตั้งแต่ผู้เริ่มต้น Day 1 ไปจนถึง HSK 3 (Day 90) และรวมหน้า **Unified Today Hub**

---

## ✨ ฟีเจอร์หลักในโมดูล

### 1. Unified Today Hub & Guided Session
- `today-dashboard.js`, `today-world.css`, `guided-session.js`, `start-level.js`
- ปุ่ม **"▶ เริ่มเรียนวันนี้ (15 นาที)"** 3 ขั้นตอนอัตโนมัติ (Warm-up → 20 Tone Pairs → Speak 5 Survival Sentences)
- โหมดผู้เริ่มต้น (ซ่อนเมนูขั้นสูงเพื่อลดความสับสน) และโหมดทวนก่อนนอน 3 นาที (Bedtime FSRS Deck)

### 2. หลักสูตร Day 1–90 (0 → HSK 3)
- `data-month1.js` — แผนเรียน 30 วันแรก (0 → HSK 1), 64 ภาพจำตัวอักษรจีนแบบไทย, 50 ประโยคเอาตัวรอด
- `data-months23.js` — แผนเรียนเดือนที่ 2–3 (Day 31–90 · HSK 2 → HSK 3), 600 คำ, ไวยากรณ์กลาง (`把`, `被`, กริยาบอกทิศทาง) และแบบฝึกแยกคำสับสน
- `mastery-drills.js`, `realworld-drills.js`, `realworld-logic.js`, `beijing-data.js`, `beijing-view.js`, `airport-dialogue.js`

### 3. สมุดคัดลายมือจีน + AI Handwriting Grader
- `copybook.js`
- ตารางคัด **米字格 (8 ทิศ)** และ **田字格 (4 ช่อง)** รองรับ Apple Pencil / Stylus / นิ้ว / เมาส์ พร้อมสั่งพิมพ์ A4 ได้
- เชื่อมต่อ **Gemini Vision** (`/api/ai-vision`) ตรวจสัดส่วนลายมือ ให้เกรด S/A/B/C และคำแนะนำรายตัวอักษร

### 4. โค้ชเสียง, โทรคุย AI & พจนานุกรมวาดมือ
- `tone-coach.js`, `tone-coach-logic.js` — ฝึก 20 คู่วรรณยุกต์ + ด่านซ่อมกับดักเสียงคนไทย (`zh/z`, `ch/c`, `sh/s`, `j/q/x`, `ü/u`, กฎผัน `不/一/3+3`)
- `live-voice-call.js` — โทรคุยเสียงสดต่อเนื่องกับครู AI พร้อมซับไตเติลสดและสรุปคำศัพท์หลังวางสาย
- `quick-dict.js` — กด `/` จากทุกหน้าเพื่อเปิดพจนานุกรมค้นด่วน + วาดมือค้นตัวจีน (Handwriting Recognition)
- `analytics-logic.js`, `analytics-view.js`, `immersion-tools.js`

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[🧭 Windward Adventure RPG]] (อยู่ใน `src/features/month1/windward-*` เช่นเดียวกัน)
- [[⚙️ Core Engine & Modules]]
- [[☁️ Backend & Cloud Stack]]
