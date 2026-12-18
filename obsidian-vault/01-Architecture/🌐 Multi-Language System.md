---
title: Multi-Language System
tags:
  - architecture
  - multilang
  - i18n
  - curriculum
category: Architecture
status: active
updated: 2026-12-04
---

# 🌐 Multi-Language System

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | ภาพรวม: [[🏗️ System Architecture]]

ระบบรองรับการเรียนหลายภาษาเต็มรูปแบบ (**Multi-Course Architecture**) พร้อมสลับภาษาอินเทอร์เฟซ (**UI Localization: 🇹🇭 TH / 🇬🇧 EN**) โดยแยก Progress และ FSRS Deck อิสระต่อกันในแต่ละคอร์ส

---

## 🗺️ โครงสร้าง `src/languages/`

```mermaid
flowchart LR
    REG["src/languages/registry.js"] --> ZH["🇨🇳 zh/adapter.js"]
    REG --> EN["🇬🇧 en/adapter.js"]
    REG --> JA["🇯🇵 ja/adapter.js"]

    EN --> EN_PACK["pack.js + curriculum-units + exam-bank + grammar + vocab + arena + speak/writing"]
    JA --> JA_PACK["pack.js + curriculum-units + kana-data"]
    ZH --> ZH_DATA["Global LEVEL1/2 + Month1/23 + Lexicon"]
```

### คอร์สที่รองรับในปัจจุบัน
1. **🇨🇳 ภาษาจีน (Chinese — `zh`)**
   - ไฟล์: `src/languages/zh/adapter.js`
   - ครอบคลุมตั้งแต่ 0 → HSK 1–4, พินอิน, คู่วรรณยุกต์, สมุดคัดลายมือ, HSKK
2. **🇬🇧 ภาษาอังกฤษ (English — `en`)**
   - โฟลเดอร์: `src/languages/en/`
   - ไฟล์หลัก: `adapter.js`, `pack.js`, `curriculum-units.js`, `exam-bank.js`, `grammar-data.js`, `phrases-listening-data.js`, `speak-writing-data.js`, `vocabulary-expansion.js`, `arena-data.js`
   - ครอบคลุมแนวข้อสอบ **CEFR / IELTS / TOEIC**
3. **🇯🇵 ภาษาญี่ปุ่น (Japanese — `ja`)**
   - โฟลเดอร์: `src/languages/ja/`
   - ไฟล์หลัก: `adapter.js`, `pack.js`, `curriculum-units.js`, `kana-data.js`
   - ครอบคลุม **Hiragana/Katakana และ JLPT N5–N4**

---

## ⚙️ กลไกการทำงานสำคัญ

- **Normalized Lexeme (`src/core/lexeme.js`):** แปลงข้อมูลคำศัพท์ทุกภาษาให้อยู่ในรูปแบบมาตรฐาน (`getScript`, `getReading`, `getMeaning`) เพื่อให้การ์ดคำศัพท์ (`src/ui/lexeme-card.js`) และระบบ FSRS ใช้งานร่วมกันได้
- **Lazy Code-Splitting (`src/core/course-data.js`):** ลงทะเบียนตัวโหลดผ่าน `registerCourseLoader` และโหลดข้อมูลคอร์สเฉพาะเมื่อผู้ใช้สลับไปคอร์สนั้น (`ensureCoursePackLoaded`)
- **Course Parity (`src/core/course-parity.js`):** ควบคุมให้ทุกคอร์สมีโครงสร้างบทเรียนรายวัน, การวัด Mastery และชุดภารกิจที่สอดคล้องกัน
- **UI Localization (`src/locales/index.js`):** แปล UI ทั้งเว็บระหว่าง 🇹🇭 ไทย และ 🇬🇧 อังกฤษ รวมถึงสั่งให้ AI Tutor ตอบเป็นภาษาอังกฤษเมื่ออยู่ในโหมด EN

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[⚙️ Core Engine & Modules]]
- [[🎙️ Speak Studio & Lesson Path]]
- [[🗺️ Product Roadmap]]
