---
title: System Architecture
tags:
  - architecture
  - frontend
  - backend
category: Architecture
status: active
updated: 2026-12-04
---

# 🏗️ System Architecture

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]]

ระบบ **Nihao Learning Platform** ออกแบบเป็น **Modular SPA (Single-Page Application)** ที่ใช้ **Vite 8 + Vanilla JavaScript (ES Modules)** โดยไม่พึ่งพา Heavy UI Framework เพื่อให้โหลดเร็วและควบคุม Audio / Canvas / RPG World ได้เต็มที่ โดยมี `src/app.js` เป็น Orchestrator กลางและสื่อสารกับ Feature Modules ผ่าน `coreBus` (`EventTarget`)

---

## 🗺️ High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client["🌐 Frontend SPA (Vite 8 + Vanilla ESM)"]
        HTML["index.html + src/styles.css"]
        APP["src/app.js (Core Orchestrator + coreBus)"]
        CORE["src/core/* (Store, Sync, FSRS, Router, Adaptive, Learning OS)"]
        MOD["src/modules/* (SRS SM-2/FSRS, AI Memory, HSK Exam Hub)"]
        LANG["src/languages/* (zh, en, ja Adapters + Lazy Packs)"]
        UI["src/ui/* (Shared UI Components)"]
        FEAT["src/features/* (8 Feature Modules)"]

        HTML --> APP
        APP --> CORE
        APP --> MOD
        APP --> LANG
        APP --> UI
        APP <-->|CustomEvent coreBus| FEAT
    end

    subgraph Storage["💾 Local Persistence"]
        LS["localStorage (nihao-level1-v2)"]
        CACHE["TTS Audio Cache"]
        CORE --> LS
        CORE --> CACHE
    end

    subgraph GCP["☁️ Primary Production Stack (GCP + Firebase)"]
        FH["Firebase Hosting (CDN)"]
        FA["Firebase Auth (Google Sign-In / ID Token)"]
        CR["Google Cloud Run (gcp/server.mjs)"]
        VAI["Vertex AI (Gemini Text & Vision)"]
        FS["Cloud Firestore (Progress, Arena, Classroom, Quotas)"]
        TTS["Cloud Text-to-Speech (Neural2 / Wavenet)"]

        Client -->|HTTPS| FH
        Client -->|Auth Token| FA
        Client -->|/api/*| CR
        CR --> VAI
        CR --> FS
        CR --> TTS
    end

    subgraph Netlify["⚡ Secondary / Serverless Stack (Netlify)"]
        NF["Netlify Functions (netlify/functions/*)"]
        NDB["Netlify Postgres (@netlify/database)"]
        NBL["Netlify Blobs"]
        NF --> NDB
        NF --> NBL
    end

    Client -.->|Fallback / Netlify Deploy| NF
```

---

## 🧩 หลักการออกแบบสำคัญ (Key Architectural Patterns)

1. **Core + Feature Plugin Architecture**
   - `src/app.js` ดูแล Global State, Storage (`nihao-level1-v2`), Tab Routing (`createTabRouter`), และปล่อย Event ผ่าน `coreBus`
   - โฟลเดอร์ `src/features/*` แยกเป็น 8 โดเมนอิสระ (ดูรายละเอียดใน [[📚 Features MOC]]) ลดการผูกมัดโค้ด
2. **Offline-First & Resilient Cloud Sync**
   - ข้อมูลการเรียนทั้งหมดถูกบันทึกใน `localStorage` ทันทีผ่าน `progress-store.js`
   - การซิงก์ขึ้น Cloud ทำงานแบบ Asynchronous Queue ผ่าน `sync-queue.js` + `cloud-sync.js` และรวมสถานะ (Merge) ด้วย `src/modules/progress-merge.js`
3. **Multi-Course Isolation & Lazy Loading**
   - แยก Progress, FSRS Cards และ Lexeme Schema ตามคอร์ส (`zh`, `en`, `ja`) ดูเพิ่มเติมใน [[🌐 Multi-Language System]]
   - โหลดไฟล์ขนาดใหญ่แบบ Lazy (เช่น `/data/lexicon.js`, English/Japanese Course Packs) เพื่อคงความเร็ว First Load
4. **Dual-Backend Compatibility**
   - รองรับทั้ง **Google Cloud Run + Firebase** (Primary Production) และ **Netlify Functions + Postgres** ดูรายละเอียดใน [[☁️ Backend & Cloud Stack]]

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[⚙️ Core Engine & Modules]]
- [[🌐 Multi-Language System]]
- [[📚 Features MOC]]
- [[☁️ Backend & Cloud Stack]]
