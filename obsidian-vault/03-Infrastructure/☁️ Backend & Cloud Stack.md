---
title: Backend & Cloud Stack
tags:
  - infrastructure
  - gcp
  - firebase
  - netlify
  - database
category: Infrastructure
status: active
updated: 2026-12-04
---

# ☁️ Backend & Cloud Stack

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | สถาปัตยกรรม: [[🏗️ System Architecture]]

ระบบรองรับโครงสร้าง Backend 2 ชุดหลัก โดยใช้ **Google Cloud Run + Firebase** เป็น Primary Production Stack และมี **Netlify Functions + Postgres** สำหรับ Serverless / Preview Deploy

---

## 1. 🔵 Primary Production Stack: GCP + Firebase

- **Frontend Hosting:** Firebase Hosting (`firebase.json`, `.firebaserc`) → `https://nihao-chinese.web.app`
- **Authentication:** Firebase Auth (Google Sign-In) + ตรวจสอบ Firebase ID Token ฝั่ง Backend
- **Backend Server:** Google Cloud Run (`asia-southeast1`) → `gcp/server.mjs` + `gcp/gcp-services.mjs`
  - **AI:** Vertex AI (Gemini Text & Vision สำหรับ Tutor, Roleplay, Vision Handwriting Grader, Exam Grading)
  - **Database:** Cloud Firestore (เก็บ User Progress, Arena Rooms, Boss Raid `/api/arena/raid`, Classroom `/api/classroom`, League, และ AI/TTS Usage Quotas)
  - **TTS:** Google Cloud Text-to-Speech (Neural2 / Wavenet)
- **Container & CI/CD:** `Dockerfile`, `cloudbuild.yaml`, `gcp/github-action-deploy.yml`, และคู่มือ `gcp/DEPLOY_GCP.md`

---

## 2. 🟢 Secondary Stack: Netlify Functions + Postgres

- **Config:** `netlify.toml`
- **Serverless Functions (`netlify/functions/`):**
  - AI Endpoints: `ai-tutor.mjs`, `ai-speak.mjs`, `ai-story.mjs`, `ai-vision.mjs`, `ai-vocab-story.mjs`, `ai-status.mjs`, `_lib/ai-helper.mjs`
  - Core & Social Endpoints: `me-progress.mjs`, `tts.mjs`, `league.mjs`, `friends.mjs`
- **Database Migrations (`netlify/database/migrations/`):**
  - `20261123104500_create_user_progress.sql`
  - `20261123120000_create_ai_usage.sql`
  - `20261123140000_create_tts_usage.sql`
  - `20261123160000_create_league.sql`
  - `20261123160100_create_friends.sql`

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[🏗️ System Architecture]]
- [[🧪 Testing, QA & Tools]]
- [[⚙️ Core Engine & Modules]]
