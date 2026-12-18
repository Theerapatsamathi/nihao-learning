---
title: Security, Auth & Env Vars
tags:
  - infrastructure
  - security
  - auth
  - env
category: Infrastructure
status: active
updated: 2026-12-04
---

# 🔐 Security, Auth & Environment Variables

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | Backend: [[☁️ Backend & Cloud Stack]]

> [!CAUTION]
> ห้าม commit ไฟล์ `.env.local` หรือค่า API Key / Service Account จริงลง Git เด็ดขาด (เอกสารนี้อ้างอิงเฉพาะชื่อตัวแปรจาก `.env.example` เท่านั้น)

---

## 1. 🔑 Authentication Flow
- **Primary (GCP + Firebase):** ผู้ใช้ล็อกอินด้วย **Firebase Auth (Google Sign-In)** ฝั่ง Client (`src/features/platform/i18n-firebase-auth.js`) และส่ง **Firebase ID Token** ไปยืนยันตัวตนที่ `gcp/server.mjs`
- **Secondary (Netlify):** รองรับ `@netlify/identity` (`window.NetlifyAuth`) สำหรับ Netlify Deploy

---

## 2. ⚙️ Environment Variables (`.env.example`)

| ตัวแปร | การใช้งาน | หมายเหตุ |
| --- | --- | --- |
| `GEMINI_API_KEY` | เรียก Gemini API | ใน Netlify Production / `netlify dev` ระบบ AI Gateway inject ให้อัตโนมัติ |
| `GOOGLE_GEMINI_BASE_URL` | Base URL ของ Gemini | Inject อัตโนมัติเมื่อใช้ Netlify AI Gateway |
| `GEMINI_MODEL` | ระบุรุ่นโมเดล Gemini (Optional) | เช่น `gemini-3.8-flash` |
| `AI_DAILY_LIMIT` | จำกัดจำนวนครั้งเรียก AI ต่อวันต่อผู้ใช้ | ค่าตัวอย่าง `30` (เก็บโควตาใน Firestore / Postgres `ai_usage`) |
| `GOOGLE_CLOUD_TTS_API_KEY` | Google Cloud Text-to-Speech (Optional) | แคชเสียงใน Netlify Blobs; ถ้าไม่ตั้งจะ Fallback เป็น Web Speech API |

---

## 3. 🛡️ Guardrails & Quotas
- **Payload Limits (`gcp/server.mjs`):**
  - Media / Vision / Audio (`/api/ai/vision`, `/api/ai/stt`, `/api/ai/speak-audio`, `/api/ai/voice-call`): สูงสุด **6 MB**
  - Text AI Endpoints อื่นๆ: สูงสุด **256 KB**
- **Usage Quotas:** บันทึกจำนวนครั้งเรียก AI รายวัน (`ai_usage`) และจำนวนตัวอักษร TTS รายวัน (`tts_daily_usage`) เพื่อป้องกันค่าใช้จ่ายบานปลาย

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[☁️ Backend & Cloud Stack]]
- [[🔌 API Endpoints Reference]]
- [[🚨 Runbook & Troubleshooting]]
