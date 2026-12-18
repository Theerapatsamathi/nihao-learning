---
title: Agent Handoff Protocol
tags:
  - management
  - workflow
  - agents
category: Management
status: active
updated: 2026-12-04
---

# 🤝 Agent Handoff Protocol

> กลับไปหน้าหลัก: [[🏠 Nihao Learning MOC]] | ต้นฉบับ: `AGENT_HANDOFF.md`

โปรเจกต์นี้ใช้โฟลเดอร์ `.agent-handoff/` เป็นกล่องจดหมายกลางสำหรับประสานงานระหว่าง **Codex** และ **Antigravity**

---

## 🔄 Workflow การทำงาน

```mermaid
flowchart LR
    A["1. Coordinator (Codex) สร้างงานใน .agent-handoff/inbox/"] --> B["2. Agent เปลี่ยน status เป็น in_progress + แตก Git branch ใหม่"]
    B --> C["3. Implement + Run Tests (npm test)"]
    C --> D["4. เขียนผลลัพธ์ลง .agent-handoff/outbox/<task-id>.md"]
    D --> E["5. Coordinator รีวิว + อัปเดตเป็น done หรือ blocked"]
```

---

## 📌 กฎสำคัญ
- **สถานะงาน:** `queued` → `in_progress` → `done` หรือ `blocked`
- **Git Branching:** ห้ามให้ทั้งสอง Agent แก้ไข Branch เดียวกันพร้อมกัน ต้องแยก Branch ทุกงาน
- **Task ID:** ใช้รูปแบบ `YYYY-MM-DD-<topic>-001` (เช่น `2026-12-01-phase3-english-001`) และห้ามใช้ซ้ำ
- **Templates:** ใช้ `.agent-handoff/TASK_TEMPLATE.md` และ `.agent-handoff/RESULT_TEMPLATE.md` และ Commit ไฟล์งาน/ผลลัพธ์ลง Git เสมอ

---

## 🔗 เอกสารที่เกี่ยวข้อง
- [[🗺️ Product Roadmap]]
- [[🧪 Testing, QA & Tools]]
