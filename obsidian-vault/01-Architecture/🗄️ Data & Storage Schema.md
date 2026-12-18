---
title: Data & Storage Schema
tags:
  - architecture
  - database
  - schema
  - firestore
  - postgres
category: Architecture
status: active
updated: 2026-12-04
---

# 🗄️ Data & Storage Schema

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | สถาปัตยกรรม: [[🏗️ System Architecture]]

ระบบจัดเก็บข้อมูลแบ่งเป็น **3 ชั้น (3-Tier Persistence)**:
1. **Browser `localStorage`** — Offline-first state (`nihao-level1-v2`)
2. **Cloud Firestore** — Primary Production Database (GCP Cloud Run)
3. **Netlify Postgres** — Relational Schema (`netlify/database/migrations/*.sql`)

---

## 1. 💾 Client Local Storage (`src/core/progress-store.js`)

- **Primary Key:** `nihao-level1-v2`
- **SFX Setting Key:** `nihao-sfx` (`on` / `off`)
- **โครงสร้างหลักใน Progress Object:**
  - `dayScores`: คะแนนผ่านรายวัน (`DAILY_PASS_SCORE = 10`)
  - `courses`: แยก Slot Progress อิสระตามคอร์ส (`zh`, `en`, `ja`) ผ่าน `getCourseProgress()` และ `syncRootToCourseSlot()`
  - `srs` / `fsrs`: ข้อมูลการ์ดทบทวน (Stability, Difficulty, Retrievability, Due Date)
  - `xp`, `streak`, `hearts`, `mistakes`, `notebook`, `windward` (สถานะเกมผจญภัย)
- **Cloud Sync & Merge:** คิวซิงก์ผ่าน `src/core/sync-queue.js` + `src/core/cloud-sync.js` และรวมสถานะด้วย `src/modules/progress-merge.js`

---

## 2. 🐘 Netlify Postgres ER Diagram (`netlify/database/migrations/`)

```mermaid
erDiagram
    user_progress {
        TEXT user_id PK
        TEXT email
        TEXT full_name
        JSONB progress
        TIMESTAMPTZ updated_at
    }
    ai_usage {
        TEXT user_id PK
        DATE usage_date PK
        INTEGER request_count
        TIMESTAMPTZ updated_at
    }
    tts_daily_usage {
        DATE usage_date PK
        INTEGER char_count
        TIMESTAMPTZ updated_at
    }
    league_members {
        TEXT user_id PK
        TEXT display_name
        INTEGER tier
        TEXT last_rolled_week
        TIMESTAMPTZ updated_at
    }
    league_weekly_xp {
        TEXT week_key PK
        TEXT user_id PK
        INTEGER group_id
        INTEGER tier
        TEXT display_name
        INTEGER xp
        TIMESTAMPTZ updated_at
    }
    user_friend_codes {
        TEXT user_id PK
        TEXT friend_code UK
        TEXT display_name
        INTEGER weekly_xp
        TEXT weekly_key
        INTEGER streak
        TIMESTAMPTZ updated_at
    }
    friendships {
        TEXT user_id PK
        TEXT friend_user_id PK
        TIMESTAMPTZ created_at
    }

    user_progress ||--o{ ai_usage : "tracks daily quota"
    user_progress ||--o| league_members : "joins league"
    league_members ||--o{ league_weekly_xp : "earns weekly xp"
    user_progress ||--o| user_friend_codes : "has friend code"
    user_friend_codes ||--o{ friendships : "connects friends"
```

---

## 3. 🔥 Cloud Firestore Collections (`gcp/server.mjs`)

ฝั่ง Google Cloud Run ใช้ Firestore จัดเก็บข้อมูลแบบ Real-time & Document-based:
- **User Progress & Quotas:** เก็บ Progress รายผู้ใช้ (ยืนยันตัวตนด้วย Firebase ID Token) และโควตา AI/TTS รายวัน
- **Multiplayer Arena:** ห้องดวล 6 หลัก (`rooms`), Leaderboard รายสัปดาห์, Weekly Co-op Boss Raid (`raid`), Study Squads (`squads`), Live Activity Feed (`feed`), Lofi Study Room (`study-room`)
- **Classroom Hub:** ห้องเรียน 6 หลัก, การบ้าน, ตารางส่งงาน และสถิติคำผิดบ่อยของนักเรียน

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[☁️ Backend & Cloud Stack]]
- [[🔌 API Endpoints Reference]]
- [[⚙️ Core Engine & Modules]]
