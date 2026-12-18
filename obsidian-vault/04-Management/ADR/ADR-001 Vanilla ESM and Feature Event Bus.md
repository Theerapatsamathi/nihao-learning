---
title: "ADR-001: Vanilla ESM + Feature Event Bus"
tags:
  - adr
  - architecture
  - frontend
category: Management
status: accepted
updated: 2026-12-04
---

# 📜 ADR-001: ใช้ Vanilla JS (ESM) + Feature Event Bus แทน UI Framework

> เชื่อมโยง: [[🏠 Nihao Learning MOC]] | [[🏗️ System Architecture]] | [[📚 Features MOC]]

- **สถานะ:** `accepted`

## บริบท (Context)
แอป Nihao Learning มีองค์ประกอบที่ต้องการควบคุม DOM, Canvas (สมุดคัดลายมือ / Windward RPG), Web Audio API และ Speech Recognition อย่างใกล้ชิด รวมถึงต้องโหลดเร็วบนมือถือและรองรับการพัฒนาแบบหลาย Agent (Codex & Antigravity)

## การตัดสินใจ (Decision)
ใช้ **Vite 8 + Vanilla JavaScript (ES Modules)** โดยให้ `src/app.js` เป็น Core Orchestrator และแยกฟีเจอร์เป็น 8 โฟลเดอร์ใน `src/features/*` สื่อสารกันผ่าน `coreBus` (`EventTarget` / `CustomEvent`)

## ผลที่ตามมา (Consequences)
- **ข้อดี:** Bundle เล็ก โหลดเร็ว ไม่มี Framework overhead, ควบคุม Canvas/Audio ได้เต็มที่, แยกโมดูลทดสอบด้วย `node --test` ได้ง่าย
- **ข้อจำกัด:** ต้องรักษาวินัยการแยกโมดูลและการจัดการ State ใน `src/app.js` ไม่ให้ใหญ่เกินไป (จึงมีการทยอยแยกออกเป็น `src/core/*` และ `src/features/*`)
