---
title: Features MOC
tags:
  - moc
  - features
  - product
category: Features
status: active
updated: 2026-12-04
---

# 📚 Features MOC (`src/features/`)

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | สถาปัตยกรรม: [[🏗️ System Architecture]]

ฟีเจอร์ฝั่งผู้ใช้ทั้งหมดถูกรวมศูนย์และลงทะเบียนผ่าน `src/features/index.js` และสื่อสารกับ Core (`src/app.js`) ผ่าน Event Bus (`coreBus`) แบ่งออกเป็น **8 กลุ่มฟีเจอร์หลัก**:

```mermaid
mindmap
  root((Nihao Features))
    Month-1 & Today Hub
      30-90 Day Plan
      Copybook + AI Grader
      Tone Coach & Quick Dict
      Live Voice Call
    Windward Adventure RPG
      World & Terrain
      Campaign & Exploration
      RPG & Phase 2
      Fishing & Mail
    Speak Studio
      AI Roleplay
      Free Talk
      Shadowing & C-Drama
    Lesson Path
      Skill Tree
      Grammar & Dictation
      Placement Test
    Arena
      1v1 / Party Duel
      Co-op Boss Raid
      Season Tournament
    Games & Reading
      4 Mini-Games
      Stories & Podcast
      Dual-Sub & Smart Importer
      Snap Camera
    Motivation
      HUD, Streak, Hearts
      League & Squad
      Mistakes & Certs
    Platform & Learning OS
      Classroom Hub
      China Apps Sim
      Lofi Focus & Offline Pack
```

---

## 📂 รายการเอกสารฟีเจอร์

1. [[🌱 Month-1 & Today Hub]] — `src/features/month1/` (หลักสูตรเดือน 1–3, Today Dashboard, สมุดคัดลายมือ, โค้ชวรรณยุกต์, โทรคุย AI)
2. [[🧭 Windward Adventure RPG]] — `src/features/month1/windward-*` & `docs/game-vision/` (ระบบเกมผจญภัยเรียนภาษา)
3. [[🎙️ Speak Studio & Lesson Path]] — `src/features/speak-studio/` & `src/features/lesson-path/` (ฝึกพูด AI + เส้นทางบทเรียน)
4. [[⚔️ Arena, Games & Motivation]] — `src/features/arena/`, `src/features/games-reading/`, `src/features/motivation/` (ดวล, มินิเกม, อ่าน/ดูคลิป, แรงจูงใจ)
5. [[🧩 Platform & Learning OS]] — `src/features/platform/` & `src/features/learning-os/` (ระบบห้องเรียน, จำลองแอปจีน, Focus Mode, Learning OS)
