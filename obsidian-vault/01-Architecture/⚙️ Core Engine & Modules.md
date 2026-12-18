---
title: Core Engine & Modules
tags:
  - architecture
  - core
  - modules
  - fsrs
category: Architecture
status: active
updated: 2026-12-04
---

# ⚙️ Core Engine & Modules

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | ภาพรวม: [[🏗️ System Architecture]]

ชั้น Core ของระบบแบ่งออกเป็น 3 โฟลเดอร์หลักคือ `src/core/`, `src/modules/` และ `src/ui/` ทำหน้าที่เป็นเครื่องยนต์กลางที่ทุก Feature เรียกใช้งานร่วมกัน

---

## 1. `src/core/` — เครื่องยนต์หลักของแอป

| ไฟล์ | หน้าที่หลัก |
| --- | --- |
| `progress-store.js` | จัดการ Local State (`nihao-level1-v2`), แยก Slot ตามคอร์ส (`getCourseProgress`, `syncRootToCourseSlot`) และจัดการ Daily Pass Score |
| `sync-queue.js` & `cloud-sync.js` | คิวสำหรับซิงก์ข้อมูลการเรียนขึ้น Cloud แบบปลอดภัย รองรับ Offline retry |
| `tab-router.js` | จัดการการเปลี่ยนหน้า/แท็บพร้อม Transition state |
| `adaptive-engine.js` | สร้างแผนการเรียนแบบ Adaptive (`buildAdaptivePlan`) และสรุปผลทักษะ (`summarizeSkillAttempts`) |
| `learning-os.js` & `learning-os-v3.js` | ระบบ Learning OS: สร้างหลักสูตร 90 วัน, Skill Graph, Adaptive FSRS Scheduler, Pronunciation Grader, Mission World, Certification |
| `course-data.js` & `course-parity.js` | โหลด Course Pack แบบ Lazy (`ensureCoursePackLoaded`), ตรวจความเท่าเทียมของคอร์ส (`buildCourseDay`, `computeCourseWeaknesses`) |
| `lexeme.js` & `lexicon-worker.js` | มาตรฐานข้อมูลคำศัพท์ข้ามภาษา (`normalizeLexeme`, `getScript`, `getReading`, `getMeaning`) และ Web Worker ค้นศัพท์ |
| `audio.js` & `tts-cache.js` | เล่นเสียง Micro-chimes (Web Audio API) และแคชเสียง TTS เพื่อลดการยิง API ซ้ำ |
| `ai-stream.js` | รับ-ส่งข้อมูลแบบ Streaming JSON จาก AI Endpoint (`postStreamingAiJson`) |
| `pronunciation-coach.js` | เครื่องมือวิเคราะห์และให้คำแนะนำการออกเสียง |
| `pinyin-chart-lab.js` | ตรรกะตารางพินอินและตัวผสมเสียง (Initials + Finals + Tones) |
| `onboarding.js` | Flow ต้อนรับผู้ใช้ใหม่และตั้งเป้าหมาย |
| `performance-monitor.js` | ตรวจวัดประสิทธิภาพหน้าเว็บ (Web Vitals / Runtime metrics) |

---

## 2. `src/modules/` — โดเมนลอจิกเฉพาะทาง

| ไฟล์ | หน้าที่หลัก |
| --- | --- |
| `srs-sm2.js` | อัลกอริทึมทบทวนความจำ **FSRS** และ **SM-2** (`computeNextFsrs`, `computeRetrievability`, `selectBedtimeDeck`, `computeSrsRetention`) ลดการ์ดทบทวนลง ~25% |
| `progress-merge.js` | ตรรกะ Merge ข้อมูล Progress ระหว่าง Local และ Cloud ไม่ให้ XP/Streak หาย |
| `ai-memory.js` | เก็บความจำบริบทของผู้เรียนให้ AI Tutor ปรับการสอนได้ต่อเนื่อง |
| `gcp-ai.js` | Client เชื่อมต่อบริการ AI บน Google Cloud Run (Vertex AI / Gemini) |
| `hsk-exam-hub.js` | ศูนย์สอบจำลอง **HSK 1–4, JLPT N5–N4, IELTS/TOEIC และ HSKK** (ฟัง อ่าน เขียนเรียงประโยค/แต่งประโยคจากภาพ) |
| `pinyin-exam.js` | ข้อสอบวัดระดับพินอินและเสียงวรรณยุกต์ |

---

## 3. `src/ui/` — Shared UI Components

คอมโพเนนต์กลางที่ถูกใช้ซ้ำข้าม Feature และข้ามภาษา:
- `course-switcher.js` — ตัวสลับคอร์สภาษา (🇨🇳 / 🇬🇧 / 🇯🇵)
- `lexeme-card.js` — การ์ดคำศัพท์มาตรฐานรองรับหลายภาษา
- `ruby-text.js` — แสดงตัวอักษรพร้อมคำอ่านด้านบน (Pinyin / Furigana)
- `word-popover.js` — ป๊อปอัปแตะคำเพื่อดูความหมายและบันทึกเข้า FSRS
- `voice-recorder.js` — คอมโพเนนต์อัดเสียงพูด
- `writing-canvas.js` — กระดานวาด/เขียนตัวอักษร (รองรับเมาส์, นิ้ว, Stylus)

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[🏗️ System Architecture]]
- [[🌐 Multi-Language System]]
- [[📚 Features MOC]]
- [[🧪 Testing, QA & Tools]]
