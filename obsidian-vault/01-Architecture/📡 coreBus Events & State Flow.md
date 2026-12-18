---
title: coreBus Events & State Flow
tags:
  - architecture
  - events
  - state
  - corebus
category: Architecture
status: active
updated: 2026-12-04
---

# 📡 `coreBus` Events & State Flow

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | สถาปัตยกรรม: [[🏗️ System Architecture]]

`src/app.js` สร้าง Event Bus กลางด้วย `const coreBus = new EventTarget()` และเปิดให้ทุก Feature Module สมัครรับ Event ผ่าน `ctx.on(name, fn)` เพื่อลดการผูกมัดโดยตรงระหว่าง Core กับ `src/features/*`

---

## 🔄 Event Flow Diagram

```mermaid
sequenceDiagram
    participant App as src/app.js (Core)
    participant Bus as coreBus (EventTarget)
    participant Feat as src/features/*
    participant Store as progress-store.js

    App->>Bus: emitCore('feature-tab-registered', { id })
    App->>Bus: emitCore('features-ready', detail)
    App->>Bus: emitCore('auth-state', { status, signedIn })
    App->>Bus: emitCore('course', { course, prevCourse, adapter })
    App->>Bus: emitCore('course:loaded', { course, pack })
    Feat->>Store: บันทึก XP / Progress / FSRS
    Store-->>Bus: emitCore('xp' / progress updates)
```

---

## 📋 รายการ Event หลักในระบบ

| Event Name | ผู้ส่ง (Publisher) | Payload หลัก (`e.detail`) | หน้าที่ |
| --- | --- | --- | --- |
| `progress` | `src/app.js` | `{ reason, xp, xpGained, level }` | แจ้งเมื่อ XP หรือความก้าวหน้าของผู้เรียนมีการอัปเดต |
| `features-ready` | `src/app.js` | `detail` | แจ้งว่า Feature Modules ทั้งหมดลงทะเบียนเสร็จพร้อมทำงาน |
| `feature-tab-registered` | `src/app.js` | `{ id }` | แจ้งเมื่อมีการลงทะเบียนแท็บใหม่เข้าสู่ Tab Router |
| `auth-state` | `src/app.js` | `{ status, error, signedIn }` | แจ้งเมื่อสถานะการล็อกอิน (Firebase / Netlify Auth) เปลี่ยนแปลง |
| `course` | `src/app.js` | `{ course, prevCourse, adapter }` | แจ้งทันทีเมื่อผู้ใช้สลับคอร์สภาษา (`zh` / `en` / `ja`) |
| `course:loaded` | `src/app.js` | `{ course, pack }` | แจ้งเมื่อ Lazy Course Pack โหลดเสร็จพร้อมเรนเดอร์ |
| `nihao-sw-update` | `window` (`src/app.js`) | `{ registration }` | แจ้งเมื่อ Service Worker มีเวอร์ชันใหม่พร้อมอัปเดต |
| `nihao:diagnostic` | `window` (`performance-monitor.js`) | `event` | ส่งข้อมูล Diagnostics / Performance metrics |

---

## 🧩 วิธีสมัครรับ Event ใน Feature Module

```js
// ภายใน feature module ที่รับ core context
const unsubscribe = core.on('course:loaded', ({ course, pack }) => {
  // re-render UI สำหรับคอร์สใหม่
});
```

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[🏗️ System Architecture]]
- [[⚙️ Core Engine & Modules]]
- [[ADR-001 Vanilla ESM and Feature Event Bus]]
