# Windward Phase 4.1 — Online Foundation

พัฒนาและปล่อย 4 ธันวาคม 2026 หลังผู้ใช้อนุมัติให้ deploy Phase 2–3 และเริ่มฐานระบบออนไลน์

เข้าใช้งาน: **English Today Hub → Windward → แคมป์และทักษะ → ตัวละครออนไลน์** เข้าสู่ระบบ Google หรืออีเมลผ่าน Firebase แล้วสร้างนักเดินทางหนึ่งตัวต่อบัญชี

## ผลลัพธ์ของระยะนี้

- Phase 2–3 ขึ้น Firebase Hosting แล้ว รวมโลก 7 พื้นที่ เควสต์ RPG และระบบคู่หูในโหมดฝึกเดิม
- ตัวละครออนไลน์มีเส้นทางเริ่มต้นแยก: สำรวจคำ ต่อสู้ HP/MP รับ EXP/เหรียญ/ใบแสง ซื้อ สวมใส่ และเสริมพลังอุปกรณ์
- เซิร์ฟเวอร์คำนวณคำตอบ ความเสียหาย ของรางวัล ราคา วัตถุดิบ และการปลดล็อกพื้นที่เอง รับเฉพาะคำสั่ง ไม่รับ snapshot เงิน/ของ/ผลต่อสู้จาก client
- เล่นต่อบนบัญชีเดียวกันจากอีกเซสชันได้ เปิดหน้าตัวละครหรือกดโหลดจากบัญชีเพื่อรับข้อมูลล่าสุด ยังไม่ใช่ realtime multiplayer
- เส้นทางออนไลน์รุ่นนี้เปิดหมู่บ้าน → ป่าที่ 40 EXP → ตลาดที่ 100 EXP ยังไม่ได้ย้ายเนื้อเรื่องและทุกระบบของ Phase 1–3 เข้าโหมดเซิร์ฟเวอร์ทั้งหมด

## เหตุผลที่แยกตัวละครออนไลน์

เซฟฝึกเดิมเคยคำนวณเงินและของในเบราว์เซอร์ จึงไม่สามารถรับรองย้อนหลังว่าได้มาตามกติกาเซิร์ฟเวอร์ครบทุกขั้น ตัวละครออนไลน์เริ่มใหม่จากสถานะที่เซิร์ฟเวอร์สร้าง ส่วนเซฟฝึกเดิมและความคืบหน้า Phase 1–3 เก็บไว้ครบ ไม่มีการล้างหรือแปลงเงินเก่าเป็นเงินออนไลน์

โหมดฝึกเดิมยังเป็นข้อมูล client ที่สำรองผ่านบัญชีได้ แต่ไม่ใช้เป็นแหล่งเงิน ของ หรือสิทธิ์แข่งขันของตัวละครออนไลน์

## Backend และข้อมูล

- `GET /api/windward/character`: โหลดตัวละครของ Firebase UID ที่ตรวจสอบแล้ว
- `POST /api/windward/character`: ส่ง `{id, owner, revision, type, payload}`
- คำสั่งที่รองรับ: `character.create`, `word.discover`, `region.travel`, `battle.start`, `battle.skill`, `battle.answer`, `battle.utility`, `battle.next`, `battle.retreat`, `battle.claim`, `gear.buy`, `gear.equip`, `gear.upgrade`
- ยืนยัน Firebase ID token จาก Authorization โดยตรง ไม่เชื่อ `x-nihao-user`, IAP header ที่ caller ส่งเอง หรือ UID ที่อ้างใน payload
- owner ในคำสั่งต้องตรงกับ UID จาก token ป้องกันส่งคำสั่งของบัญชีก่อนหน้าหลังสลับบัญชี
- บันทึกใน Firestore `(default)`, collection `nihao_windward_characters_v1` แยกจาก `nihao_progress` ของโหมดฝึก
- ใช้ document `updateTime` เป็น compare-and-set precondition เงิน ของ การต่อสู้ receipt และเลข revision อยู่ในเอกสารเดียวกัน จึงอัปเดตแบบ atomic
- รหัสคำสั่งเดิมและเนื้อหาเดิมรับผลซ้ำได้โดยไม่จ่ายรางวัลใหม่ ใช้รหัสเดิมกับข้อมูลอื่นไม่ได้ หลัง receipt เก่าออกจากหน้าต่าง 64 รายการยังมี revision ตรวจคำสั่งเก่า
- ถ้าอุปกรณ์สองเครื่องส่ง revision เดียวกัน เครื่องหนึ่งสำเร็จ อีกเครื่องได้ HTTP 409 พร้อมข้อมูลล่าสุด ไม่เขียนทับสถานะใหม่
- จำกัด 120 คำสั่งต่อนาทีต่อบัญชี รางวัลจบต่อสู้รับได้ 20 รอบต่อวัน หลังครบยังฝึกต่อได้
- ฝั่ง client เก็บเฉพาะคำสั่งที่ไม่ทราบผลใน localStorage ตาม UID เพื่อ retry ด้วย ID เดิม แม้ปิดหน้า เน็ตหลุด หรือได้ response ที่เสียหาย ไม่เก็บ token ในข้อมูลนี้
- ฐานข้อมูลผิดพลาดตอบ 503 ไม่ใช้ in-memory fallback แล้วอ้างว่าบันทึกสำเร็จ

ไฟล์หลัก: `gcp/windward-authority.mjs`, `gcp/windward-store.mjs`, `gcp/windward-http.mjs`, `src/features/month1/windward-online-client.js`, `windward-online-panel.js`

## แก้ฐาน cloud save เดิม

ก่อนรอบนี้ `gcloud firestore databases list` คืน `[]` และโค้ด `/api/me/progress` ไม่ตรวจผลเขียน Firestore ก่อนตอบสำเร็จ จึงมีโอกาสให้ผู้ใช้เข้าใจว่าซิงก์แล้วทั้งที่เก็บได้เพียงใน process

รอบนี้สร้าง Firestore Native `(default)` ที่ `asia-southeast1` แล้ว deploy `firestore.rules` ให้ browser SDK อ่าน/เขียนตรงไม่ได้ ใช้ API ที่ตรวจ Firebase token กับ server IAM เท่านั้น ไม่มีการเพิ่ม IAM role หรือ credential ให้บัญชีภายนอก

`/api/me/progress` ตรวจ Firebase UID จริง อ่านฐานข้อมูลแบบ strict และตอบสำเร็จเฉพาะเมื่อเขียนสำเร็จ กรณีฐานข้อมูลขัดข้องคืน error ให้ client เก็บคิวรอซิงก์ ไม่รายงานว่าเก็บลงฐานข้อมูลแล้ว

แนวทาง rules อ้างอิง [Firestore rules](https://firebase.google.com/docs/firestore/security/rules-structure) และ [server libraries กับ IAM](https://firebase.google.com/docs/firestore/security/insecure-rules) ผลปฏิเสธการเขียนจาก client ตรวจซ้ำกับระบบจริงแล้ว

## การปล่อย

- Firebase Hosting: `https://nihao-chinese.web.app`
- Cloud Run backend: `nihao-learning-00015-mn7`, 100% traffic
- Cloud Build image: `gcr.io/project-6600ff2b-74c9-4412-8bb/nihao-learning:windward-online-20261204-a`
- Backend release: `windward-phase4-1-20261204-a`
- Service worker: `nihao-cache-v58`; มี `/windward-release.json` สำหรับตรวจรุ่นที่เผยแพร่
- Docker image เพิ่ม pure gameplay modules ที่ server ใช้ตรวจคำสั่ง `.gcloudignore` ตัด secrets, node_modules, docs, tests และ QA tools จาก source upload

## ผลตรวจสอบ

- Automated tests ทั้งระบบ 220 ข้อ (Phase 4.1 เพิ่ม 11) ตรวจบัญชีแยก คำสั่งปลอม stale revision การชนจากสองอุปกรณ์ replay ทรัพยากร battle/equipment Firestore precondition เน็ตหลุด response เสียหาย และการสลับบัญชีกลางคำขอ
- Production build ผ่าน
- Production smoke ผ่าน 5/5 และเปิดเว็บจริงตรวจทางเข้า Windward จาก English Today, เมนู Phase 2, โลกและคู่หู Phase 3, ตัวละครออนไลน์ และปุ่มเปิดหน้าเข้าสู่ระบบจากเกมครบ ไม่พบ console error ระหว่างตรวจ
- Live test ใช้บัญชี QA Firebase จริง 2 บัญชี โดยบัญชีแรกลงชื่อเข้าใช้เป็นสองเซสชันแยก ผ่าน 12 รายการ: anonymous/token ปลอมถูกปฏิเสธ เซฟเดียวกันข้ามเซสชัน บัญชีอื่นแยกข้อมูล replay ไม่เพิ่มรางวัล stale device ถูกปฏิเสธ ปลอมเงินไม่ได้ เล่นต่อสู้และรับรางวัลครั้งเดียว ซื้อของตามราคาจริง เขียนตรง Firestore ถูกปฏิเสธ และ cloud save เดิมอ่านข้ามเซสชันได้พร้อมยืนยันเอกสาร Firestore จริง
- บัญชี QA และเอกสารที่สร้างสำหรับ live test ลบออกแล้ว 2 บัญชี ไม่มีการใช้บัญชีหรือแก้เซฟส่วนตัวของผู้ใช้ โทเคน/รหัสผ่าน QA อยู่เฉพาะหน่วยความจำ ไม่บันทึกใน repo หรือรายงาน
- UI ใน local fixture ที่ใช้ server reducer จริง: สร้างตัวละคร สำรวจ ต่อสู้สองรอบ รับรางวัล รีโหลด ซื้อดาบ และสวมใส่แล้วโจมตีเพิ่ม 20 → 23 เงินลดตามราคา
- ตรวจหน้าจออุปกรณ์ที่ 390px ไม่มี scrollWidth เกิน clientWidth ของ dialog และไม่พบ console error ใน fixture
- การตรวจผ่านสองเซสชันจริงเป็น API session ไม่ใช่การทดสอบโทรศัพท์จริงสองเครื่อง ไมค์/เสียงจริงและ Co-op ยังไม่ได้ตรวจในรอบนี้

เครื่องมือ QA: `tests/windward-online.test.mjs`, `tools/windward-live-online-qa.mjs`, `tools/windward-online-qa-server.mjs`, `tools/windward-online-qa.html` ตัวจำลองรับ token QA เฉพาะ server ที่ bind `127.0.0.1` และไม่ถูกนำเข้า production image

## งาน Phase 4 ถัดไป

1. เชื่อมเมืองออนไลน์และ presence เข้ากับตัวละครที่เซิร์ฟเวอร์รับรอง
2. เพื่อนและคำเชิญ Party พร้อมสิทธิ์เข้าห้องและการกู้คืนการเชื่อมต่อ
3. ย้ายเควสต์/กิจกรรม Phase 1–3 เข้า command API ทีละส่วน ก่อนใช้รางวัลเหล่านั้นกับ Co-op หรือเศรษฐกิจร่วม
4. Co-op dungeon, chat/moderation และ Guild ตามลำดับ ยังไม่มีระบบเหล่านี้ใน Phase 4.1
