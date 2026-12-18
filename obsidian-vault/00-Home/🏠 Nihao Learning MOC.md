---
title: Nihao Learning Platform MOC
tags:
  - moc
  - home
  - nihao-learning
category: Home
cssclasses:
  - dashboard
status: active
updated: 2026-12-04
---

# 🏠 Nihao Learning Platform — Knowledge Base (MOC)

> **โปรเจกต์:** `nihao-learning` (`v0.4.0`) — แพลตฟอร์มเรียนภาษาแบบครบวงจร (**จีน 🇨🇳 · อังกฤษ 🇬🇧 · ญี่ปุ่น 🇯🇵**) พร้อม AI Tutor, FSRS Spaced Repetition, Multiplayer Arena และเกมผจญภัย **Windward Adventure RPG**

- **Production Web (Firebase Hosting):** https://nihao-chinese.web.app
- **Backend API (Google Cloud Run · `asia-southeast1`):** https://nihao-learning-425130719927.asia-southeast1.run.app
- **Tech Stack:** Vite 8 + Vanilla JS (ESM) + Feature Plugin Bus + Google Cloud Run / Vertex AI / Firestore / Cloud TTS / Firebase Auth (+ Netlify Functions & Postgres)

---

## 🗺️ แผนที่ความรู้ (Vault Navigation)

### 1. 🏗️ Architecture & Core System
- [[📊 Codebase Metrics]] — สถิติโค้ดเบสอัปเดตอัตโนมัติ (`npm run docs:sync`)
- [[🗺️ System Architecture.canvas]] — บอร์ดภาพรวมสถาปัตยกรรมแบบ Visual Canvas
- [[🏗️ System Architecture]] — ภาพรวมสถาปัตยกรรม Frontend, Event Bus, Dual Backend และ Data Flow
- [[⚙️ Core Engine & Modules]] — เจาะลึก `src/core/*`, `src/modules/*` (FSRS/SM-2, Cloud Sync, Adaptive Engine, Learning OS v3) และ `src/ui/*`
- [[🗄️ Data & Storage Schema]] — โครงสร้าง `localStorage`, Firestore และ Postgres ER Diagram
- [[📡 coreBus Events & State Flow]] — แผนที่ Event Bus (`progress`, `course`, `auth-state`, `features-ready`)
- [[🌐 Multi-Language System]] — โครงสร้างคอร์สหลายภาษา (`zh`, `en`, `ja`), Language Adapters, Localization และ Lazy Code-Splitting

### 2. 🎯 Product & Features
- [[📚 Features MOC]] — แผนผัง Feature Modules ทั้ง 8 กลุ่มใน `src/features/`
- [[🌱 Month-1 & Today Hub]] — แผนเรียน 30–90 วัน, สมุดคัดลายมือ + AI Vision, Tone Coach, Quick Dict, Live Voice Call
- [[🧭 Windward Adventure RPG]] & [[🧭 Windward RPG Map.canvas]] — โลกผจญภัยเรียนภาษา (World, Campaign, RPG, Fishing, Mail, Exploration, Phase 2)
- [[🎙️ Speak Studio & Lesson Path]] — AI Roleplay, Free Talk, Shadowing, C-Drama Dubbing, Skill Tree & Grammar
- [[⚔️ Arena, Games & Motivation]] — Multiplayer 1v1/Boss Raid/Season, 4 Mini-games, Smart Importer, Dual-Sub, Streaks & Leagues
- [[🧩 Platform & Learning OS]] — Classroom Hub, China Apps Sim, Xiaohongshu Feed, Lofi Focus, Offline Pack, Retention Suite

### 3. ☁️ Infrastructure, Testing & Operations
- [[☁️ Backend & Cloud Stack]] — GCP Cloud Run, Vertex AI, Firestore, Firebase Auth/Hosting, Netlify Functions & Postgres Migrations
- [[🔌 API Endpoints Reference]] — รายการ `/api/*` ทั้งหมดจาก `gcp/server.mjs` และ `netlify/functions/*` (30+ endpoints)
- [[🔐 Security, Auth & Env Vars]] — Firebase ID Token, Environment Variables และ Quotas
- [[🧪 Testing, QA & Tools]] — ชุดทดสอบ 40 ไฟล์ (`node --test`), Smoke Test, Content QA และ CI/CD Pipeline
- [[🚨 Runbook & Troubleshooting]] — คู่มือ Deploy Checklist และแก้ปัญหาจริงที่พบบ่อย

### 4. 📋 Management, ADRs & Workflow
- [[🗺️ Product Roadmap]] — สถานะการพัฒนา v1.0, เฟส 1–4 และแผนระยะยาวเกมผจญภัย
- [[🕒 Recent Activity & Changelog]] — Git Commits ล่าสุด 15 รายการ + สถานะ `.agent-handoff/` (อัปเดตอัตโนมัติ)
- [[🤝 Agent Handoff Protocol]] — กฎการทำงานร่วมกันระหว่าง Codex และ Antigravity ผ่าน `.agent-handoff/`
- **Architecture Decision Records (ADR):**
  - [[ADR-001 Vanilla ESM and Feature Event Bus]]
  - [[ADR-002 Upgrade SRS to FSRS]]
  - [[ADR-003 Dual Backend GCP and Netlify]]
- **Templates (`99-Templates/`):** `Feature Spec`, `ADR`, `Bug & QA Log`, `Dev Session Log`

---

## ⚡ Quick Commands

```bash
npm run dev:vite      # รัน Frontend Vite Dev Server
npm run dev           # รัน Netlify Dev (Frontend + Functions)
npm run start:gcp     # รัน GCP Cloud Run Express/Node Server (gcp/server.mjs)
npm run build         # Build production bundle (dist/)
npm test              # รัน Unit & Integration tests ทั้งหมด (node --test)
npm run qa:content    # ตรวจคุณภาพเนื้อหาบทเรียน
npm run docs:sync     # อัปเดตหน้า Codebase Metrics ใน Obsidian Vault อัตโนมัติ
npm run smoke:prod    # ทดสอบ Smoke test กับ Production
```
