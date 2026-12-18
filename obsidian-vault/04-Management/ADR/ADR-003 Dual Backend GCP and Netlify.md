---
title: "ADR-003: Dual Backend (GCP Cloud Run + Netlify)"
tags:
  - adr
  - infrastructure
  - gcp
  - netlify
category: Management
status: accepted
updated: 2026-12-04
---

# 📜 ADR-003: โครงสร้าง Dual Backend (GCP Cloud Run + Netlify Functions)

> เชื่อมโยง: [[🏠 Nihao Learning MOC]] | [[☁️ Backend & Cloud Stack]] | [[🔌 API Endpoints Reference]]

- **สถานะ:** `accepted`

## บริบท (Context)
ระบบเริ่มต้นบน Netlify Functions + Postgres แต่เมื่อขยายฟีเจอร์ AI (Vertex AI Gemini, Vision, Live Voice Call), Cloud TTS, และ Real-time Multiplayer Arena (Firestore) จำเป็นต้องมี Server ที่รองรับ Payload ใหญ่ (6 MB), Latency ต่ำในภูมิภาค `asia-southeast1` และเชื่อมต่อระบบนิเวศ Google Cloud / Firebase Auth ได้โดยตรง

## การตัดสินใจ (Decision)
ใช้ **Google Cloud Run (`gcp/server.mjs`) + Firebase Hosting/Auth + Firestore + Vertex AI** เป็น Primary Production Stack ขณะที่คง **Netlify Functions + Postgres Migrations** ไว้เป็น Secondary / Serverless Stack ที่ใช้งานร่วมกันได้

## ผลที่ตามมา (Consequences)
- **ข้อดี:** รองรับ AI/Audio/Vision ได้เต็มประสิทธิภาพ, มี Fallback และ Preview Deploy ที่ยืดหยุ่น
- **ข้อจำกัด:** Endpoint ใหม่ๆ (เช่น Arena Raid, Classroom, Live Voice Call) ถูกเพิ่มที่ `gcp/server.mjs` เป็นหลัก ต้องสื่อสารชัดเจนว่าตัวไหนเป็น Primary Production
