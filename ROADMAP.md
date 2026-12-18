# 🗺️ Product Roadmap — 你好 Nihao Chinese Learning Platform

- **Production URL (Firebase Hosting CDN):** https://nihao-chinese.web.app
- **Backend URL (Google Cloud Run · `asia-southeast1`):** https://nihao-learning-425130719927.asia-southeast1.run.app
- **Cloud Stack:** Google Cloud Run + Vertex AI (Gemini) + Cloud Firestore + Cloud Text-to-Speech (Neural2/Wavenet) + Firebase Auth (Google Sign-In) + Firebase Hosting

---

## ✅ v1.0 — สิ่งที่สร้างและเปิดใช้งานแล้ว (Completed)

1. **🌱 Month-1 Starter Pack (`src/features/month1/`)**
   - ปุ่ม **"▶ เริ่มเรียนวันนี้ (15 นาที)"** 3 ขั้นตอนอัตโนมัติ (Warm-up → 20 Tone Pairs → Speak 5 Survival Sentences) + โหมดผู้เริ่มต้นซ่อนเมนูขั้นสูง
   - แผนเรียน 30 วัน (Day 1–30 · 0 → HSK 1)
   - 20 คู่วรรณยุกต์ (Tone Pairs Mastery) + ด่านซ่อมกับดักเสียงคนไทย (`zh/z`, `ch/c`, `sh/s`, `j/q/x`, `ü/u`, กฎผัน `不/一/3+3`)
   - 64 ภาพจำตัวอักษรจีนเดือนแรก (Thai Visual Mnemonics) + ลำดับขีด `HanziWriter`
   - 50 ประโยคเอาตัวรอด 5 หมวด พร้อมเสียงช้า `0.6x`
   - พจนานุกรมค้นด่วนในตัว (กด `/` จากทุกหน้า)
2. **📝 สมุดคัดลายมือจีน (`src/features/month1/copybook.js`)**
   - ตารางสมุดคัด **米字格 (8 ทิศ)** และ **田字格 (4 ช่อง)** แบบหลายช่องต่อแถว
   - รอยประลากตาม, เลือกสีหมึก, รองรับ Apple Pencil / Stylus / นิ้ว / เมาส์, พิมพ์ตัวจีนเองได้, และสั่งพิมพ์ลงกระดาษ A4 ได้
3. **🎙️ Speak Studio (`src/features/speak-studio/`)**
   - AI Roleplay 10 สถานการณ์ + เป้าหมาย 3 ข้อ + Hint 3 ระดับ
   - Free Talk โหมดเสียงล้วน + สรุปฟีดแบ็กหลังคุยจบ
   - Shadowing 42 ประโยค + คะแนนรายพยางค์ (เขียว/เหลือง/แดง) + ถามครูกลางบทเรียน + กราฟเส้นวรรณยุกต์ (Tone Graph) + Smart Review
4. **🗺️ เส้นทางบทเรียน (`src/features/lesson-path/`)**
   - Skill Tree 10 บท (HSK 1–2) + Checkpoint ข้ามด่าน + Lesson Engine แบบฝึกผสม
   - Dictation ฟังแล้วพิมพ์ + Grammar Cards 20+ เรื่อง + Placement Test + Goal Onboarding
5. **🎮 เกม & อ่านจีน (`src/features/games-reading/`)**
   - 4 มินิเกมใหม่ (Word Sprint, Tone Bubble, Radical Builder, Measure-word Match)
   - Graded Stories + Karaoke Read-along + Immersive Mini-Drama + Podcast Transcript + การ์ดวัฒนธรรมจีนรายวัน
6. **🔥 ภารกิจ & ลีก (`src/features/motivation/`)**
   - Mistake Book, Notebook (Export CSV/Anki TSV), Streak Repair, Hearts, Combo Multiplier, Daily Goal Ring, ใบประกาศ PNG, Monthly Recap, AI Study Plan, Weakness Dashboard
7. **⚔️ Multiplayer Arena & Live Social (`src/features/arena/`)**
   - ห้องดวล 1v1 / Party รหัส 6 หลัก (`?duel=CODE`) แข่งโจทย์ชุดเดียวกัน 10 ข้อพร้อมโบนัสความไว
   - Live Firestore Leaderboard (Weekly XP / Streak / Speed Match) + ปุ่มส่งกำลังใจ 👏
   - Study Squad (เป้าหมายกลุ่ม 2,000 XP/สัปดาห์) + Live Activity Feed
   - แต่งตัวอวตารน้องเป่าเปา + ฉายาพิเศษ
8. **⚙️ ระบบกลาง & หลายภาษา (`src/features/platform/`)**
   - ปุ่มสลับภาษา **`🇹🇭 TH / 🇬🇧 EN`** + AI ตอบเป็นภาษาอังกฤษเมื่ออยู่ในโหมด EN
   - Global Display Toggle (พินอิน+จีน / จีนล้วน / พินอินล้วน / Character Mode), Word of the Day, Haptics + SFX, Study Reminders, Offline Audio Pack

---

## 🔥 เฟส 1: Viral & Daily Hook (สัปดาห์ที่ 1–2 ถัดไป)

- [x] **1.1 การ์ดแชร์ผลดวล & ใบคะแนน (Shareable Battle Card PNG):** ชนะห้องดวล 1v1 หรือจบ Day 30 แล้วสร้างรูป PNG สวยๆ พร้อมรหัสห้อง `?duel=CODE` แชร์ลง IG Story / LINE ท้าเพื่อนต่อได้ทันที (`src/features/arena/battle-card.js`)
- [x] **1.2 AI ตรวจลายมือจากสมุดคัด (AI Handwriting Grader):** ส่งภาพจากตาราง `📝 สมุดคัดลายมือ` ให้ **Gemini Vision** วิเคราะห์สัดส่วนความสมดุลของตัวอักษร ให้เกรด S/A/B/C และแนะนำจุดแก้รายตัว (`src/features/month1/copybook.js`)
- [x] **1.3 Boss Raid รายสัปดาห์ (Co-op Raid):** บอสมังกรคำศัพท์ประจำสุดสัปดาห์ เลือด 50,000 HP ให้สมาชิกใน Study Squad และผู้เล่นทั้งเว็บช่วยกันตอบคำถามตีบอส แจกสกินและฉายาแรร์ (`src/features/arena/index.js` + `/api/arena/raid`)
- [x] **1.4 ขยายคำแปลภาษาอังกฤษ (EN) ครบ 100% ทุกบทเรียน:** ให้เนื้อหาในบทเรียนและการ์ดไวยากรณ์ทุกหน้ารองรับผู้เรียนต่างชาติเต็มรูปแบบ

---

## 🧠 เฟส 2: Real-World Immersion & HSK 2–3 (เดือนที่ 2)

- [x] **2.1 โหมดเรียนจากเพลงจีน & ซับซีรีส์ + ถ่ายรูปแปลเมนูจีน (Smart Importer & Snap Camera):** วางเนื้อเพลงหรือบทความจีน → เว็บตัดคำ + ใส่พินอิน + แตะแปล + เก็บเข้า FSRS และสร้างห้องดวล 1v1 ทันที พร้อมโหมดกล้องถ่ายเมนูร้านอาหาร (`src/features/games-reading/smart-importer.js`, `snap-camera.js`, `dual-sub-player.js`)
- [x] **2.2 พจนานุกรมวาดมือค้นศัพท์ (Handwriting Recognition ใน `/`):** วาดตัวจีนที่ไม่รู้พินอินลงในช่องค้นหา `/` ด้วยนิ้วหรือ Apple Pencil เพื่อค้นหาตัวอักษรและคำแปล (`src/features/month1/quick-dict.js`)
- [x] **2.3 โทรคุยเสียงสดกับครู AI (Real-Time Voice Call):** โหมดสนทนาต่อเนื่องโดยไม่ต้องกดปุ่มค้าง มีซับไตเติลขึ้นสดและสรุปคำศัพท์ใหม่หลังวางสาย (`src/features/month1/live-voice-call.js`)
- [x] **2.4 แผนเรียนเดือนที่ 2–3 (Day 31–90 · HSK 2 → HSK 3):** ขยายหลักสูตรสู่ 600 คำ, ไวยากรณ์ระดับกลาง (`把`, `被`, กริยาบอกทิศทาง `趋向补语`, คำเชื่อมคู่) และแบบฝึกแยกคำสับสน (`或者 vs 还是`, `刚才 vs 刚刚`, `终于 vs 最后`) (`src/features/month1/data-months23.js`)

---

## 🏆 เฟส 3: Multiplayer Seasons, Classroom & Multi-Language (เดือนที่ 3)

- [x] **3.1 ระบบ Season Pass, สายทัวร์นาเมนต์ 8 คน & Live Lofi Study Room:** จัดอันดับประจำเดือน ปลดล็อกของแต่งน้องเป่าเปาตามระดับ Season, โหมดแข่งแพ้คัดออก และห้องอ่านหนังสือสด (`src/features/arena/season-tournament.js`)
- [x] **3.2 โหมดห้องเรียน / ครูผู้สอน (Teacher & Classroom Dashboard):** สร้างห้องเรียนรหัส 6 หลัก สั่งการบ้านรายสัปดาห์ในคลิกเดียว พร้อมตารางตรวจงานและวิเคราะห์คำผิดบ่อยอัตโนมัติ (`src/features/platform/classroom-hub.js` + `/api/classroom`)
- [x] **3.3 มินิเกมดวลใหม่ในห้อง 6 หลัก:**
  - **Tone Sniper:** แข่งฟังเสียงเร็วแล้วแย่งกดวรรณยุกต์ (`src/features/arena/logic.js`)
  - **Hanzi Speed Draw:** แข่งเขียนตัวอักษรตามคำแปล ใครถูกลำดับขีดและไวกว่าชนะ (`src/features/arena/index.js`)
- [x] **3.4 ระบบหลายภาษาเต็มรูปแบบ (`🇨🇳 จีน` · `🇬🇧 อังกฤษ CEFR/IELTS/TOEIC` · `🇯🇵 ญี่ปุ่น JLPT N5–N4`):** แยก Progress/FSRS รายคอร์ส พร้อม Lazy Code-Splitting (`src/languages/en/`, `src/languages/ja/`)

---

## 🎓 เฟส 4: HSK 4 Mastery & สนามสอบจริง (เดือนที่ 4–6)

- [x] **4.1 หลักสูตร HSK 4 + Dual-Subtitle Media Player (A–B Loop + Cloze):** เรียนจากคลิปและซับ 2 ภาษาไหลตามเสียง วางไฟล์ `.SRT` เองได้ (`src/features/games-reading/dual-sub-player.js`)
- [x] **4.2 ศูนย์สอบจำลอง HSK 1–4, JLPT N5–N4, IELTS/TOEIC & สอบพูด HSKK เต็มรูปแบบ:** ครบทั้งฟัง อ่าน และ **พาร์ทเขียนเรียงประโยค / แต่งประโยคจากรูปภาพ (书写)** ตรวจให้คะแนนด้วย Vertex AI + Offline Rubric (`src/modules/hsk-exam-hub.js`)
- [x] **4.3 อัปเกรดระบบทบทวนเป็น FSRS + โหมดทวนก่อนนอน 3 นาที + Unified Today Hub:** คำนวณความจำแม่นยำขึ้น ลดจำนวนการ์ดทบทวนต่อวันลง ~25% (`src/modules/srs-sm2.js`, `src/features/month1/today-dashboard.js`) พร้อมยืนยันตัวตน Firebase ID Token และเก็บโควตาบน Firestore (`gcp/server.mjs`)

## แผนระยะยาวเกมผจญภัยเรียนภาษา

บันทึกแนวคิดวันที่ 3 ธันวาคม 2026 สำหรับอ้างอิงในอนาคต: [สรุปฟีเจอร์และลำดับการพัฒนา](docs/game-vision/README.md) และ [ต้นฉบับ MASTER GAME DEVELOPMENT PROMPT ครบ 50 หัวข้อ](docs/game-vision/MASTER_GAME_DEVELOPMENT_PROMPT_2026-12-03.md) เป็นแผนเสนอ ยังไม่ใช่ขอบเขตที่เริ่มพัฒนาทั้งหมดหรือสถานะฟีเจอร์ที่เสร็จแล้ว

4 ธันวาคม 2026: พัฒนา [Windward Phase 2 — Core RPG & Learning](docs/game-vision/PHASE2_CORE_RPG_IMPLEMENTATION.md) บนเกมอังกฤษเดิมแล้ว: Adaptive/SRS, Nemesis ตามจุดอ่อน, Skill Tree, เควสต์และบอสบทใหม่, ห้องสมุดลับ, คำใหม่ 24 คำ, เสริมพลังอุปกรณ์ และ Dashboard ภาษา ตรวจ UI ในเครื่องแล้ว ยังไม่ถือเป็นการ deploy หรือเสร็จสิ้น Master Plan ทุกระยะ

4 ธันวาคม 2026: พัฒนา [Windward Phase 3 — World Expansion](docs/game-vision/PHASE3_WORLD_EXPANSION_IMPLEMENTATION.md): พื้นที่เขตอนุรักษ์ ผูกมิตรและวิวัฒนาการมอน NPC/ความสัมพันธ์และสนทนา Gemini เควสต์ส่วนตัว เหตุการณ์ คราฟต์และปลูกสมุนไพร ตรวจการเล่นในเครื่องและ backend AI จริงแล้ว ยังไม่ได้ deploy frontend และยังไม่เริ่ม Social/Online RPG

4 ธันวาคม 2026 รอบเผยแพร่: ปล่อย Phase 2–3 ขึ้น Firebase แล้ว และปล่อย [Phase 4.1 — Online Foundation](docs/game-vision/PHASE4_1_ONLINE_FOUNDATION.md) ตัวละครออนไลน์แยกจากเซฟฝึกเดิม เซิร์ฟเวอร์ตรวจเงิน ของ ผลต่อสู้ และราคาคราฟต์/เสริมพลัง บันทึก Firestore แบบ compare-and-set ป้องกันรับซ้ำ และแก้ cloud save ให้ยืนยันเฉพาะการเขียนจริง ผ่านการตรวจ Firebase Auth/Firestore จริง 12 รายการ เมืองออนไลน์ เพื่อน Party และ Co-op เป็นงานถัดไป
