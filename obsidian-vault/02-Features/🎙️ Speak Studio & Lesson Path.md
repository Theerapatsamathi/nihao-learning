---
title: Speak Studio & Lesson Path
tags:
  - features
  - speak-studio
  - lesson-path
  - ai
category: Features
status: active
updated: 2026-12-04
---

# 🎙️ Speak Studio & Lesson Path

> กลับไป: [[📚 Features MOC]] | หน้าหลัก: [[🏠 Nihao Learning MOC]]

---

## 🎙️ 1. Speak Studio (`src/features/speak-studio/`)

ศูนย์ฝึกพูดและออกเสียงที่ขับเคลื่อนด้วย AI และ Speech Recognition:

- **AI Roleplay (`roleplay.js`):** 10 สถานการณ์จำลอง พร้อมเป้าหมาย 3 ข้อ และ Hint 3 ระดับ
- **Free Talk (`freetalk-teacher.js`):** คุยอิสระโหมดเสียงล้วนกับครู AI พร้อมสรุปฟีดแบ็กหลังคุยจบ
- **Shadowing & Tone Graph (`shadowing-tone.js`, `scoring.js`, `speech.js`):** 42 ประโยคฝึกพูดตาม, ให้คะแนนรายพยางค์ (เขียว/เหลือง/แดง), กราฟเส้นวรรณยุกต์ และถามครูกลางบทเรียน
- **C-Drama Dubbing (`cdrama-dubbing.js`):** ฝึกพากย์เสียงตามฉากซีรีส์จีน
- **Audio Commute (`audio-commute.js`):** โหมดฟัง-พูดระหว่างเดินทางแบบ Hands-free

---

## 🗺️ 2. Lesson Path (`src/features/lesson-path/`)

เส้นทางบทเรียนแบบโครงสร้างชัดเจน (Structured Curriculum):

- **Skill Tree & Lesson Engine (`index.js`, `logic.js`, `lesson-engine.js`, `curriculum-data.js`):** แผนผัง 10 บท (HSK 1–2) พร้อม Checkpoint ข้ามด่านและแบบฝึกผสม
- **Grammar Cards (`grammar-view.js`, `grammar-data.js`):** การ์ดไวยากรณ์ 20+ เรื่องพร้อมตัวอย่างประโยค
- **Dictation (`dictation.js`):** แบบฝึกฟังแล้วพิมพ์
- **Placement Test (`placement.js`):** แบบทดสอบวัดระดับเพื่อจัดจุดเริ่มต้นที่เหมาะสม

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[🌐 Multi-Language System]]
- [[⚙️ Core Engine & Modules]]
- [[☁️ Backend & Cloud Stack]]
