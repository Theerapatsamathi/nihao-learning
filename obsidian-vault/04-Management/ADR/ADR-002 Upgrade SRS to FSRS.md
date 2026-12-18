---
title: "ADR-002: Upgrade Spaced Repetition to FSRS"
tags:
  - adr
  - architecture
  - fsrs
category: Management
status: accepted
updated: 2026-12-04
---

# 📜 ADR-002: อัปเกรดระบบทบทวนความจำเป็น FSRS

> เชื่อมโยง: [[🏠 Nihao Learning MOC]] | [[⚙️ Core Engine & Modules]] | [[🗺️ Product Roadmap]]

- **สถานะ:** `accepted`

## บริบท (Context)
อัลกอริทึม SM-2 แบบดั้งเดิมมักทำให้ผู้เรียนเจอการ์ดทบทวนสะสมต่อวันมากเกินไป (Review overload) เมื่อจำนวนคำศัพท์ขยายจาก HSK 1 ไปสู่ HSK 4 และหลายภาษา

## การตัดสินใจ (Decision)
อัปเกรด `src/modules/srs-sm2.js` ให้รองรับ **FSRS (Free Spaced Repetition Scheduler)** (`computeNextFsrs`, `computeRetrievability`, `selectBedtimeDeck`) ควบคู่กับความเข้ากันได้ย้อนหลังของ SM-2 เดิม และแยก Deck อิสระตามคอร์ส (`zh`, `en`, `ja`)

## ผลที่ตามมา (Consequences)
- **ข้อดี:** คำนวณความน่าจะเป็นในการจำได้แม่นยำขึ้น ลดจำนวนการ์ดทบทวนต่อวันลง ~25% และรองรับโหมดทวนก่อนนอน 3 นาที
- **ข้อจำกัด:** ต้องดูแล Logic การ Migrate/Merge ข้อมูลเก่าใน `src/modules/progress-merge.js` ให้ไม่กระทบผู้เรียนเดิม
