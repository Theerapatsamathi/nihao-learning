---
title: Arena, Games & Motivation
tags:
  - features
  - arena
  - games
  - motivation
  - multiplayer
category: Features
status: active
updated: 2026-12-04
---

# ⚔️ Arena, Games & Motivation

> กลับไป: [[📚 Features MOC]] | หน้าหลัก: [[🏠 Nihao Learning MOC]]

กลุ่มฟีเจอร์ที่สร้าง **Engagement, Retention และ Social Loop** ให้ผู้เรียนกลับมาเรียนทุกวัน

---

## ⚔️ 1. Multiplayer Arena (`src/features/arena/`)

- **ห้องดวล 1v1 / Party (`index.js`, `logic.js`):** สร้างห้องรหัส 6 หลัก (`?duel=CODE`) แข่งโจทย์ชุดเดียวกัน 10 ข้อ + โบนัสความไว พร้อมมินิเกม **Tone Sniper** และ **Hanzi Speed Draw**
- **Weekly Co-op Boss Raid (`/api/arena/raid`):** บอสมังกรคำศัพท์ 50,000 HP ให้ Study Squad และผู้เล่นทั้งเว็บช่วยกันตีบอส
- **Shareable Battle Card (`battle-card.js`):** สร้างรูป PNG ผลดวลพร้อมรหัส `?duel=CODE` สำหรับแชร์ลง IG Story / LINE
- **Season Pass & 8-Player Tournament (`season-tournament.js`):** จัดอันดับประจำเดือน, ของแต่งน้องเป่าเปา, สายทัวร์นาเมนต์แพ้คัดออก

---

## 🎮 2. Games & Reading (`src/features/games-reading/`)

- **4 มินิเกม (`games.js`, `data-games.js`):** Word Sprint, Tone Bubble, Radical Builder, Measure-word Match
- **Graded Stories & Mini-Drama (`stories.js`, `scenes.js`, `podcast.js`, `culture.js`):** นิทานแบ่งระดับ, Karaoke Read-along, บทละครสั้น, Podcast Transcript และการ์ดวัฒนธรรมรายวัน
- **Smart Importer & Snap Camera (`smart-importer.js`, `snap-camera.js`):** วางเนื้อเพลง/บทความ หรือถ่ายรูปเมนูร้านอาหารจีน → ตัดคำ + ใส่พินอิน + แตะแปล (`word-popover.js`) + เก็บเข้า FSRS
- **Dual-Subtitle Media Player (`dual-sub-player.js`):** ดูคลิปพร้อมซับ 2 ภาษา, A–B Loop, Cloze test และวางไฟล์ `.SRT` เองได้

---

## 🔥 3. Motivation & Analytics (`src/features/motivation/`)

- **HUD & Gamification (`hud.js`, `logic.js`, `view-goals-streak.js`):** Streak, Streak Repair, Hearts, Combo Multiplier, Daily Goal Ring
- **League & Study Squad (`view-league-friends.js`):** Live Firestore Leaderboard, ปุ่มส่งกำลังใจ 👏, เป้าหมายกลุ่ม 2,000 XP/สัปดาห์
- **Mistake Book & Notebook (`view-mistakes-notebook.js`):** คลังคำผิดและสมุดจดศัพท์ (Export CSV / Anki TSV)
- **Insights & Certificates (`view-insights-certs.js`):** ใบประกาศ PNG, Monthly Recap, AI Study Plan และ Weakness Dashboard
