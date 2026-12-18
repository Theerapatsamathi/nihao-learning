---
title: API Endpoints Reference
tags:
  - infrastructure
  - api
  - backend
  - gcp
  - netlify
category: Infrastructure
status: active
updated: 2026-12-04
---

# 🔌 API Endpoints Reference

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | Backend Stack: [[☁️ Backend & Cloud Stack]]

เอกสารอ้างอิง Endpoint ทั้งหมดที่ให้บริการโดย **Google Cloud Run (`gcp/server.mjs`)** และ **Netlify Functions (`netlify/functions/*`)**

---

## 1. 🩺 System, Health & Telemetry

| Endpoint | Method | แหล่งโค้ด | หน้าที่ |
| --- | --- | --- | --- |
| `/api/health` | `GET` | `gcp/server.mjs` | ตรวจสถานะเซิร์ฟเวอร์ (Health check) |
| `/api/gcp/capabilities` | `GET` | `gcp/server.mjs` | รายงานความสามารถของ GCP services ที่เปิดใช้งาน (Vertex AI, TTS, Firestore) |
| `/api/ai/status` | `GET` | `gcp/server.mjs`, `netlify/functions/ai-status.mjs` | ตรวจสถานะ AI Provider และโควตาการใช้งาน |
| `/api/analytics/event` | `POST` | `gcp/server.mjs` | รับ Event วิเคราะห์พฤติกรรมการเรียน |
| `/api/cron/weekly-reset` | `POST` | `gcp/server.mjs` | รีเซ็ตคะแนน League / Weekly Leaderboard ประจำสัปดาห์ |

---

## 2. 👤 User Progress, TTS & Social

| Endpoint | Method | แหล่งโค้ด | หน้าที่ |
| --- | --- | --- | --- |
| `/api/me/progress` | `GET`, `POST` | `gcp/server.mjs`, `netlify/functions/me-progress.mjs` | โหลดและซิงก์ Progress ของผู้ใช้ (ยืนยันตัวตนด้วย Firebase ID Token) |
| `/api/tts` | `POST` | `gcp/server.mjs`, `netlify/functions/tts.mjs` | สร้างเสียงอ่านด้วย Google Cloud TTS (Neural2/Wavenet) พร้อมเก็บโควตา |
| `/api/league` | `GET`, `POST` | `gcp/server.mjs`, `netlify/functions/league.mjs` | ดูและอัปเดตคะแนนลีกรายสัปดาห์ |
| `/api/friends` | `GET`, `POST` | `gcp/server.mjs`, `netlify/functions/friends.mjs` | จัดการรายชื่อเพื่อนและส่งกำลังใจ |

---

## 3. ⚔️ Multiplayer Arena & 🏫 Classroom

| Endpoint | Method | ฟีเจอร์ที่เรียกใช้ | หน้าที่ |
| --- | --- | --- | --- |
| `/api/arena/leaderboard` | `GET`, `POST` | [[⚔️ Arena, Games & Motivation]] | Live Firestore Leaderboard (Weekly XP / Streak / Speed Match) |
| `/api/arena/rooms` | `POST` | [[⚔️ Arena, Games & Motivation]] | สร้างห้องดวล 1v1 / Party รหัส 6 หลัก (`?duel=CODE`) |
| `/api/arena/rooms/:code` | `GET` | [[⚔️ Arena, Games & Motivation]] | ดึงสถานะห้องดวลและโจทย์ชุดเดียวกัน |
| `/api/arena/rooms/:code/score` | `POST` | [[⚔️ Arena, Games & Motivation]] | ส่งคะแนนจบรอบดวลพร้อมโบนัสความไว |
| `/api/arena/raid` | `GET`, `POST` | [[⚔️ Arena, Games & Motivation]] | Weekly Co-op Boss Raid (50,000 HP) |
| `/api/arena/squads` | `GET`, `POST` | [[⚔️ Arena, Games & Motivation]] | จัดการ Study Squad (เป้าหมายกลุ่ม 2,000 XP/สัปดาห์) |
| `/api/arena/feed` | `GET`, `POST` | [[⚔️ Arena, Games & Motivation]] | Live Activity Feed ของผู้เรียน |
| `/api/arena/study-room` | `GET`, `POST` | [[⚔️ Arena, Games & Motivation]] | Live Lofi Study Room |
| `/api/classroom` | `GET`, `POST` | [[🧩 Platform & Learning OS]] | สร้างห้องเรียน 6 หลัก, สั่งการบ้าน, ส่งงาน และวิเคราะห์คำผิดบ่อย |

---

## 4. 🤖 AI Endpoints (`POST /api/ai/*`)

> [!NOTE] Payload Limits
> - **Media / Audio / Vision Endpoints** (`/api/ai/vision`, `/api/ai/stt`, `/api/ai/speak-audio`, `/api/ai/voice-call`): รองรับขนาดสูงสุด **6 MB**
> - **Text Endpoints อื่นๆ**: รองรับขนาดสูงสุด **256 KB**

| Endpoint | หน้าที่หลัก | ฟีเจอร์ที่ใช้งาน |
| --- | --- | --- |
| `/api/ai/tutor` | Default AI Tutor ถาม-ตอบและอธิบายบทเรียน | ทั่วทั้งแอป |
| `/api/ai/speak` | AI Roleplay & Free Talk (Text) | [[🎙️ Speak Studio & Lesson Path]] |
| `/api/ai/speak-audio` | ตรวจเสียงพูดและให้คะแนนออกเสียงจากไฟล์เสียง | [[🎙️ Speak Studio & Lesson Path]] |
| `/api/ai/voice-call` | โทรคุยเสียงสดต่อเนื่องกับครู AI | [[🌱 Month-1 & Today Hub]] |
| `/api/ai/stt` | Speech-to-Text แปลงเสียงเป็นข้อความ | [[🎙️ Speak Studio & Lesson Path]] |
| `/api/ai/vision` | Gemini Vision ตรวจลายมือสมุดคัด & แปลภาพเมนู (Snap Camera) | [[🌱 Month-1 & Today Hub]], [[⚔️ Arena, Games & Motivation]] |
| `/api/ai/translate` | แปลภาษาพร้อมคำอธิบายบริบท | [[🌐 Multi-Language System]] |
| `/api/ai/story` | สร้างนิทานแบ่งระดับ (Graded Story) | [[⚔️ Arena, Games & Motivation]] |
| `/api/ai/vocab-story` | แต่งเรื่องสั้นจากชุดคำศัพท์ของผู้เรียน | [[⚔️ Arena, Games & Motivation]] |
| `/api/ai/mnemonic` | สร้างภาพจำตัวอักษรจีนแบบไทย | [[🌱 Month-1 & Today Hub]] |
| `/api/ai/weakness-drill` | สร้างแบบฝึกหัดซ่อมจุดอ่อนเฉพาะบุคคล | [[⚙️ Core Engine & Modules]] |
| `/api/ai/imagen` | สร้างภาพประกอบการเรียนรู้ | [[🧩 Platform & Learning OS]] |
| `/api/ai/chinese-name` | ตั้งชื่อภาษาจีนพร้อมความหมาย | [[🧩 Platform & Learning OS]] |
| `/api/ai/wechat` | จำลองแชท WeChat | [[🧩 Platform & Learning OS]] |
| `/api/ai/xhs-reply` | สร้าง/ตอบคอมเมนต์สไตล์ Xiaohongshu | [[🧩 Platform & Learning OS]] |
| `/api/ai/lyrics` | วิเคราะห์เนื้อเพลงจีน + พินอิน + คำแปล | [[⚔️ Arena, Games & Motivation]] |
| `/api/ai/china-news` | สรุปข่าวจีนสำหรับผู้เรียน | [[🧩 Platform & Learning OS]] |
| `/api/ai/vocab-rap` | แต่งเพลงแร็ปจำศัพท์ | [[🧩 Platform & Learning OS]] |
| `/api/ai/video-scene` | สร้างบทสนทนา/ฉากวิดีโอฝึกภาษา | [[🎙️ Speak Studio & Lesson Path]] |
| `/api/ai/podcast` | สร้างสคริปต์ Podcast ฝึกฟัง | [[⚔️ Arena, Games & Motivation]] |
