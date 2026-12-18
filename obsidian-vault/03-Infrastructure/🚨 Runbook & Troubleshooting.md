---
title: Runbook & Troubleshooting
tags:
  - infrastructure
  - runbook
  - troubleshooting
  - deployment
category: Infrastructure
status: active
updated: 2026-12-04
---

# 🚨 Deployment & Troubleshooting Runbook

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | Backend: [[☁️ Backend & Cloud Stack]]

คู่มือปฏิบัติการจริงสำหรับ Deploy และแก้ปัญหาที่พบบ่อยในระบบ **Nihao Learning Platform**

---

## 🚀 1. Deployment Checklist

1. **ทดสอบโค้ดและคุณภาพเนื้อหาก่อนปล่อย**
   ```bash
   node --test
   node tools/content-quality.mjs
   ```
2. **Build Production Bundle**
   ```bash
   npx vite build
   ```
3. **Deploy Backend (GCP Cloud Run)**
   - ดูขั้นตอนละเอียดใน `gcp/DEPLOY_GCP.md` หรือใช้ CI/CD ผ่าน `cloudbuild.yaml` / `gcp/github-action-deploy.yml`
4. **Deploy Frontend (Firebase Hosting)**
   ```bash
   npx firebase-tools deploy --only hosting --non-interactive
   ```
5. **ตรวจสุขภาพ Production หลัง Deploy**
   ```bash
   node tools/production-smoke.mjs
   ```

---

## 🛠️ 2. ปัญหาที่พบบ่อยและวิธีแก้ (Troubleshooting)

### ❌ PowerShell บล็อก `npm.ps1` (`PSSecurityException`)
- **อาการ:** รัน `npm run ...` บน Windows PowerShell แล้วขึ้น `running scripts is disabled on this system`
- **วิธีแก้เร็ว:** เรียกผ่าน `node` โดยตรง (เช่น `node tools/sync-obsidian.mjs`, `node --test`) หรือใช้ `npm.cmd run <script>`

### ❌ AI Endpoint คืนค่า 401 / 403 หรือ Quota Exceeded
- **สาเหตุ:** Firebase ID Token หมดอายุ หรือโควตารายวันใน Firestore เต็ม
- **วิธีตรวจ:** เช็ก `GET /api/ai/status` และ `GET /api/gcp/capabilities` ดูว่า Vertex AI / Cloud TTS เชื่อมต่อปกติหรือไม่

### ❌ Upload เสียง/ภาพใน Vision หรือ Voice Call ไม่ผ่าน (413)
- **สาเหตุ:** ขนาด Payload เกินขีดจำกัดที่กำหนดใน `gcp/server.mjs`
- **ขีดจำกัดปัจจุบัน:** Media/Audio/Vision = **6 MB**, Text AI = **256 KB** (ดู [[🔌 API Endpoints Reference]])

### ❌ Service Worker แคชเวอร์ชันเก่าหลัง Deploy
- **วิธีแก้:** ระบบมี Event `nihao-sw-update` สำหรับแจ้งอัปเดต หากยังค้างให้สั่ง Hard Reload (`Ctrl+Shift+R`) หรือ Clear Site Data ใน DevTools
