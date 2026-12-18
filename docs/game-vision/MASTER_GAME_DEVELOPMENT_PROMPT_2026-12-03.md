# MASTER GAME DEVELOPMENT PROMPT

## 1. Project Overview

พัฒนาเกม 2D Open World Language Learning RPG ที่สามารถเล่นผ่าน Web Browser ได้ทันที โดยได้รับแรงบันดาลใจจาก Ragnarok Online, Pokémon, Stardew Valley และ RPG แบบ Turn-based แต่ต้องมีโลก ตัวละคร มอนสเตอร์ และทรัพย์สินทางปัญญาเป็นของตัวเอง

เกมจะผสมผสานการผจญภัย การต่อสู้ การสะสมมอนสเตอร์ การพัฒนาตัวละคร และการเรียนภาษาผ่าน AI โดยผู้เล่นใช้ความสามารถทางภาษาเป็นอาวุธในการต่อสู้และเป็นเครื่องมือในการดำเนินชีวิตภายในเกม

### Core Philosophy

- Game First, Education Embedded, AI Powered.
- Language is your weapon. Fluency is your power.
- Make learning a natural part of gameplay.
- ผู้เล่นต้องรู้สึกว่ากำลังเล่นเกม ไม่ใช่กำลังทำแบบฝึกหัด
- ความสามารถทางภาษาจริงต้องส่งผลต่อความก้าวหน้าภายในเกม
- สร้างแรงจูงใจระยะยาวผ่านความสนุก การค้นพบ การสะสม และความสำเร็จ
- หลีกเลี่ยง Pay-to-Win และ Dark Patterns ที่ลงโทษผู้เล่นเมื่อหยุดเล่น

## 2. Game Specification

- Genre: 2D Open World RPG / Future MMORPG
- Platform: Web Browser / Progressive Web App
- Art Style: High-quality Pixel Art
- Perspective: Top-down
- Movement: 8-direction movement
- Combat: Turn-based Strategic Combat
- Target Devices: Desktop, Laptop, Tablet, Mobile
- Initial Language: Mandarin Chinese
- Initial Interface Language: Thai / English
- Future Languages: English, Japanese, Korean, Spanish and others
- Business Model: Free-to-play + Subscription + Cosmetic Items

ออกแบบระบบภาษาให้เป็น Modular Language System เพื่อสามารถเพิ่มภาษาใหม่ได้โดยไม่ต้องแก้ไข Core Gameplay

## 3. Technology Stack

Preferred technology stack:

- Game Engine: Phaser
- Programming Language: TypeScript
- Frontend UI: React
- Build Tool: Vite
- Map Editor: Tiled
- Backend: NestJS
- Database: PostgreSQL
- Cache: Redis เมื่อจำเป็น
- Multiplayer Framework: Colyseus
- Communication: REST API / WebSocket
- Audio Recording: MediaRecorder API
- Microphone Access: getUserMedia API
- Speech-to-Text: Replaceable AI Provider
- Pronunciation Assessment: Azure Speech หรือ Provider ที่ผ่านการทดสอบ
- AI Conversation: LLM API
- Learning Engine: Spaced Repetition / FSRS / Skill Mastery
- Asset Storage: Object Storage + CDN
- Architecture: Modular Monolith initially
- Deployment: Docker-compatible

หาก Repository มี Technology Stack อยู่แล้ว ให้ตรวจสอบก่อนและรักษาส่วนที่เหมาะสมไว้ ไม่เปลี่ยน Stack หรือ Rewrite ระบบโดยไม่มีเหตุผล

## 4. Core Gameplay Loop

Explore → Encounter → Battle → Learn → Rewards → Upgrade → Unlock → Explore

1. ผู้เล่นเดินสำรวจโลก
2. พบมอนสเตอร์ NPC เหตุการณ์ หรือพื้นที่ลับ
3. เข้าสู่การต่อสู้หรือภารกิจ
4. ใช้ทักษะภาษาเพื่อผ่านความท้าทาย
5. ได้รับ EXP, Gold, Equipment, Materials และ Rewards
6. พัฒนาตัวละคร สกิล และความสามารถทางภาษา
7. ปลดล็อกพื้นที่ มอนสเตอร์ และเนื้อหาใหม่
8. กลับไปสำรวจโลกต่อ

Gameplay Loop ต้องสนุกด้วยตัวเอง ไม่ใช่อาศัยเพียงการสะสมคะแนนจากการตอบคำถาม

## 5. Character System

### Character Creation

- Character Name
- Gender / Appearance
- Hairstyle
- Hair Color
- Skin Tone
- Outfit
- Starting Class
- Target Language
- Native Language
- Language Proficiency
- Learning Objective

### Character Attributes

- HP
- MP
- ATK
- MATK
- DEF
- MDEF
- SPD
- CRIT
- Luck

### Character Progression

- Character Level
- Experience Points
- Equipment
- Skill Points
- Skill Tree
- Class Advancement
- Achievements
- Titles
- Reputation

### Class System

- Warrior: Vocabulary
- Mage: Speaking and Pronunciation
- Archer: Listening
- Assassin: Grammar and Sentence Construction
- Priest: Conversation and Recovery
- Merchant: Negotiation and Trading

ทุก Class ต้องสามารถฝึกภาษาได้ครบทุกทักษะ แต่มีความถนัดและ Combat Build แตกต่างกัน

## 6. Dual Progression System

แยกการเติบโตออกเป็นสองระบบ

### Character Progression

วัดความก้าวหน้าภายในเกม

- Character Level
- Equipment Power
- Combat Skills
- Exploration Progress
- Achievements
- Monster Collection

### Language Progression

วัดความสามารถทางภาษาของผู้เล่น

- Vocabulary
- Grammar
- Pronunciation
- Listening
- Reading
- Speaking
- Writing
- Conversation
- Fluency
- Long-term Retention

Character Level ต้องไม่เท่ากับ Language Level โดยอัตโนมัติ

ผู้เล่นไม่สามารถฟาร์ม EXP เพียงอย่างเดียวเพื่อปลดล็อกทักษะภาษาขั้นสูง แต่ต้องผ่านเกณฑ์ Language Mastery จริง

## 7. Language Combat System

เมื่อพบมอนสเตอร์ใน Open World ผู้เล่นสามารถเข้าสู่ฉากต่อสู้แบบ Turn-based

### Combat Types

1. Vocabulary Multiple Choice — เลือกความหมายคำศัพท์
2. Reverse Vocabulary — เลือกคำศัพท์จากความหมาย
3. Listening Challenge — ฟังเสียงแล้วตอบคำถาม
4. Pronunciation Challenge — อัดเสียงออกเสียงคำศัพท์
5. Tone Challenge — ฝึกวรรณยุกต์
6. Sentence Builder — เรียงคำให้เป็นประโยค
7. Fill in the Blank — เติมคำในประโยค
8. Translation Challenge — แปลข้อความ
9. Free Writing — แต่งประโยคด้วยตัวเอง
10. Free Speaking — พูดตอบคำถามโดยไม่มีตัวเลือก
11. Conversation Battle — สนทนากับมอนสเตอร์หรือ NPC
12. Reading Comprehension — อ่านข้อความแล้วตอบคำถาม

### Combat Rules

- Correct Answer: โจมตีมอนสเตอร์
- Incorrect Answer: มอนสเตอร์ตอบโต้
- Partial Correctness: โจมตีด้วยพลังบางส่วน
- Critical Hit: ตอบถูกตามเกณฑ์ความเชี่ยวชาญ
- Combo: ตอบถูกต่อเนื่อง
- Weakness: ใช้ทักษะภาษาที่มอนสเตอร์แพ้
- MP Cost
- Skill Cooldown
- Status Effects
- Equipment Modifiers
- Boss Mechanics

กรณี AI หรือไมโครโฟนขัดข้อง ต้องไม่ถือว่าผู้เล่นตอบผิด และต้องสามารถลองใหม่ได้

## 8. Language Element System

สร้างระบบธาตุที่สัมพันธ์กับทักษะภาษา

| Element | Language Skill |
|---|---|
| Fire | Speaking |
| Water | Vocabulary |
| Ice | Grammar |
| Wind | Listening |
| Earth | Reading |
| Lightning | Sentence Construction |
| Light | Conversation |
| Dark | Advanced Comprehension |

มอนสเตอร์แต่ละชนิดมีจุดแข็ง จุดอ่อน และ Resistance แตกต่างกัน เพื่อเพิ่มความลึกในการวางแผนต่อสู้

## 9. Skill System

ตัวอย่าง Combat Skills:

- Quick Slash: Vocabulary Attack
- Voice Blast: Pronunciation Attack
- Echo Strike: Listening Attack
- Grammar Break: Sentence Construction
- Sentence Combo: Multi-hit Attack
- Free Cast: AI-evaluated Sentence
- Healing Word: ทบทวนคำศัพท์ที่เคยตอบผิดเพื่อฟื้น HP
- Memory Shield: ใช้คำศัพท์ที่เชี่ยวชาญแล้วสร้างเกราะ
- Dragon Voice: Advanced Speaking Ultimate
- Perfect Tone: Tone-based Critical Attack

สกิลสามารถปลดล็อกและ Upgrade ตาม Language Mastery, Character Level และ Equipment

## 10. Combo System

- Correct Answer Combo
- Pronunciation Combo
- Grammar Combo
- Mixed Skill Combo
- Perfect Battle Bonus
- New Vocabulary Combo

ให้รางวัลกับความแม่นยำและการประยุกต์ใช้ภาษา ไม่ใช่ความเร็วเพียงอย่างเดียว

ระบบจับเวลาควรเป็นตัวเลือกสำหรับ Challenge Mode เพื่อไม่กดดันผู้เรียนระดับเริ่มต้น

## 11. Spell Crafting System

ผู้เล่นสามารถนำคำศัพท์และ Grammar Pattern ที่เรียนรู้แล้วมาประกอบเป็นเวทมนตร์

ตัวอย่าง:

- 火 + 球 → Fireball
- 冰 + 剑 → Ice Sword
- 风 + 暴 → Windstorm

ระบบ AI สามารถตรวจสอบความหมายและไวยากรณ์ แต่ Game Server ต้องเป็นผู้กำหนดว่าสูตรใดสามารถสร้างสกิลอะไรได้

ห้ามปล่อยให้ AI สร้าง Damage, Item หรือ Reward โดยไม่มีข้อจำกัด

## 12. AI Voice Combat

ผู้เล่นกดปุ่ม Microphone เพื่ออัดเสียงและใช้เป็นคำสั่งโจมตี

### Voice Processing Pipeline

1. Record Audio
2. Validate Audio Quality
3. Speech-to-Text
4. Pronunciation Assessment
5. Tone Assessment
6. Grammar Evaluation
7. Semantic Evaluation
8. Calculate Language Score
9. Calculate Combat Result
10. Display Feedback
11. Update Learning Profile

### Assessment Metrics

- Pronunciation Accuracy
- Tone Accuracy
- Fluency
- Grammar Accuracy
- Semantic Correctness
- Completeness
- Communication Clarity

ตัวอย่าง Feedback:

"ประโยคถูกต้อง แต่คำว่า 水 (shuǐ) ควรปรับวรรณยุกต์เสียงที่สาม"

ระบบประเมินการออกเสียงต้องไม่พึ่ง Speech-to-Text เพียงอย่างเดียว และต้องมี Confidence Threshold รวมถึงรองรับประโยคที่ถูกต้องได้หลายรูปแบบ

ควรให้คะแนนความสามารถในการสื่อสารอย่างเหมาะสม ไม่ลงโทษสำเนียงที่แตกต่างจากเจ้าของภาษาโดยไม่จำเป็น

## 13. Monster System

### Monster Attributes

- Monster ID
- Name
- Species
- Level
- Rarity
- Element
- HP
- ATK
- DEF
- Language Difficulty
- Weakness
- Resistance
- Question Pool
- Loot Table
- Spawn Location
- Spawn Conditions
- Evolution Requirements

### Monster Categories

- Common
- Uncommon
- Rare
- Epic
- Legendary
- Mythical
- Elite
- Boss
- World Boss

### Example Monsters

- Word Slime: Vocabulary
- Tone Slime: Mandarin Tones
- Shadow Wolf: Pronunciation
- Grammar Golem: Grammar
- Echo Phantom: Listening
- Rune Guardian: Sentence Construction
- Spirit Fox: Conversation
- Dragon of Fluency: Mixed Language Skills

## 14. Monster Collection System

- Monster Taming
- Monster Capture
- Monster Encyclopedia
- Monster Evolution
- Pet Companion
- Rare Variants
- Unique Appearance
- Monster Habitat
- Monster Discovery Progress
- Monster Collection Rewards

การจับมอนสเตอร์ต้องผ่าน Language Challenge ที่สัมพันธ์กับมอนสเตอร์ชนิดนั้น

Rare Monster สามารถค้นพบได้จากการสำรวจ เงื่อนไขพื้นที่ หรือภารกิจพิเศษ โดยไม่จำเป็นต้องใช้ระบบกาชาเสียเงินจริง

## 15. Monster Evolution

Evolution ต้องสัมพันธ์กับความสามารถทางภาษาจริง

ตัวอย่าง:

- Stage 1: Master 20 vocabulary words
- Stage 2: Master 100 vocabulary words
- Stage 3: Retain vocabulary after 30 days
- Stage 4: Use vocabulary in original sentences
- Final Evolution: Complete conversation challenge

Monster Evolution ไม่ควรอาศัยเพียง Character Level หรือจำนวนครั้งที่ฟาร์มมอนสเตอร์

## 16. AI Nemesis System

สร้างระบบคู่ปรับส่วนตัวของผู้เล่น

### Workflow

1. ตรวจสอบ Language Weakness ของผู้เล่น
2. บันทึกข้อผิดพลาดจากการต่อสู้
3. เชื่อมข้อผิดพลาดกับมอนสเตอร์หรือคู่ปรับ
4. สร้างการกลับมาพบกันผ่านเงื่อนไข Gameplay
5. ใช้คำถามที่สัมพันธ์กับข้อผิดพลาดเดิม
6. ปรับระดับความยากตามพัฒนาการ
7. ให้รางวัลเมื่อผู้เล่นสามารถเอาชนะจุดอ่อนของตัวเองได้

ตัวอย่าง:

ผู้เล่นออกเสียง zh, ch, sh ผิดบ่อยครั้ง ระบบสร้าง Shadow Fang เป็นคู่ปรับที่ใช้ Pronunciation Challenge ในกลุ่มเสียงดังกล่าว

หากผู้เล่นเอาชนะได้ จะได้รับ:

- Unique Title
- Achievement
- Special Equipment
- Monster Lore
- Language Mastery Reward

AI Nemesis ควรเป็นหนึ่งใน Signature Features ของเกม

## 17. Adaptive Learning System

สร้าง Personalized Learning Profile สำหรับผู้เล่นแต่ละคน

### Track

- Vocabulary Mastery
- Answer Accuracy
- Response Time
- Pronunciation Errors
- Tone Errors
- Grammar Errors
- Listening Errors
- Repeated Mistakes
- Learning History
- Memory Strength
- Last Review Date
- Next Review Date

### Learning Algorithm

- Spaced Repetition
- Active Recall
- Retrieval Practice
- Adaptive Difficulty
- Interleaving
- Contextual Learning
- Long-term Retention Tracking

คำศัพท์ที่ผู้เล่นเริ่มลืมควรถูกนำกลับมาในรูปแบบ:

- Monster Encounter
- Nemesis Encounter
- Side Quest
- NPC Dialogue
- Dungeon Puzzle
- Healing Challenge
- Crafting Challenge

หลีกเลี่ยงการแสดงรายการ Flashcard ซ้ำ ๆ โดยไม่เชื่อมโยงกับ Gameplay

## 18. AI NPC System

NPC ต้องมีบุคลิก เป้าหมาย และบทบาทในโลก

### NPC Attributes

- Name
- Personality
- Occupation
- Location
- Dialogue Style
- Language Difficulty
- Relationship Level
- Quest State
- Player Interaction History
- Allowed Actions
- Knowledge Boundary

### NPC Capabilities

- Natural Conversation
- Context-aware Dialogue
- Voice Interaction
- Text Interaction
- Dynamic Responses
- Personalized Feedback
- Negotiation
- Quest Interaction
- Relationship Progression
- Language Difficulty Adjustment

### NPC Examples

- Merchant
- Blacksmith
- Innkeeper
- Guild Master
- Chef
- Farmer
- Guard
- Adventurer
- Teacher
- Traveling Merchant

AI NPC ต้องมี Context และ Memory ที่จำเป็นต่อ Gameplay แต่ไม่เก็บข้อมูลส่วนตัวหรือเสียงของผู้เล่นเกินความจำเป็น

Game Server ต้องตรวจสอบทุก Action ที่เกี่ยวข้องกับ Quest, Gold, Inventory, Item, Reputation และ Rewards

## 19. NPC Relationship System

- Friendship Level
- Trust Level
- Reputation
- Unique Dialogue
- Relationship Quests
- Hidden Storylines
- Special Shop Discounts
- Companion Unlocks
- NPC Gifts
- Personal Memories

ความสัมพันธ์กับ NPC เพิ่มขึ้นจากการช่วยเหลือ ทำภารกิจ และสื่อสาร ไม่ใช่จากการตอบคำถามถูกเพียงอย่างเดียว

## 20. AI Personal Quest System

สร้างภารกิจตามเป้าหมายการเรียนของผู้เล่น

### Learning Objectives

- Travel
- Daily Conversation
- Business
- Shopping
- Negotiation
- Career
- Academic
- Food and Culture

ตัวอย่างเส้นทาง:

Business Mandarin:

- ซื้อวัตถุดิบ
- ต่อรองราคา
- สั่งผลิตสินค้า
- ตรวจสอบคุณภาพ
- เจรจากับ Supplier

Travel Mandarin:

- จองโรงแรม
- สั่งอาหาร
- ถามทาง
- ซื้อตั๋ว
- ขอความช่วยเหลือ

AI สร้างเนื้อหาภายใต้ Quest Templates และข้อจำกัดของ Game Server

## 21. AI Game Master

ระบบวิเคราะห์พฤติกรรมผู้เล่นเพื่อเลือกหรือปรับ:

- Dynamic Events
- Monster Encounters
- Quest Difficulty
- Question Difficulty
- NPC Dialogue Complexity
- Vocabulary Selection
- Grammar Complexity
- Exploration Events
- Personalized Challenges

AI Game Master ต้องใช้ Defined Game Rules และไม่สามารถแก้ไข Persistent Game State โดยตรง

## 22. Living Language World

Signature Feature ของเกม:

โลกจะค่อย ๆ เปลี่ยนแปลงตามความสามารถทางภาษาของผู้เล่น

### Beginner

- Translation Assistance
- Pinyin Assistance
- Vocabulary Hints
- Slow NPC Speech
- Simple Sentences
- Multiple Choice

### Intermediate

- Reduced Translation
- Context-based Hints
- Sentence Construction
- Faster NPC Speech
- Partial Free Conversation

### Advanced

- Native-language Environment
- Natural NPC Conversation
- Complex Grammar
- Free Speaking
- Free Writing
- Reading-based Exploration

ป้ายร้านค้า หนังสือ จดหมาย บทสนทนา และปริศนาจะลดระดับความช่วยเหลือตามพัฒนาการของผู้เล่น

ผู้เล่นสามารถเปิด Hint เพิ่มได้เสมอโดยไม่ต้องถูกลงโทษอย่างรุนแรง

## 23. Open World System

### World Features

- Towns
- Villages
- Forests
- Mountains
- Deserts
- Lakes
- Rivers
- Caves
- Dungeons
- Ancient Ruins
- Hidden Areas
- Player Housing
- Shops
- Guild Halls
- Teleportation Points
- World Map
- Mini Map
- Fast Travel
- Exploration Progress

### Example Regions

1. Starter Village — Pinyin, Greetings, Numbers
2. Merchant Town — Shopping, Prices, Negotiation
3. Word Forest — Daily Vocabulary
4. Echo Mountain — Listening and Pronunciation
5. Grammar Desert — Grammar and Sentence Construction
6. Central City — Conversation and Social Interaction
7. Dragon Citadel — Advanced Language Challenges

ใช้ World Chunk Loading เพื่อโหลดเฉพาะพื้นที่ที่จำเป็น

## 24. Dynamic World Events

- Day and Night Cycle
- Weather System
- Traveling Merchant
- Rare Monster Spawn
- Treasure Discovery
- Random NPC Encounter
- Dynamic Side Quest
- Seasonal Event
- Village Event
- World Boss
- Environmental Puzzle

เหตุการณ์ควรทำให้โลกมีชีวิต โดยไม่บังคับให้ผู้เล่นออนไลน์ตามเวลาจริงเพื่อไม่ให้พลาดความก้าวหน้าที่สำคัญ

## 25. Secret Area and Exploration System

- Hidden Caves
- Secret Passages
- Treasure Chests
- Ancient Language Runes
- Hidden NPCs
- Secret Bosses
- Environmental Puzzles
- Exploration Achievements
- Discoverable Lore

การค้นพบพื้นที่ลับสามารถอาศัยการอ่านป้าย การฟังคำใบ้ การเข้าใจบทสนทนา และการแก้ปริศนาภาษา

## 26. Dungeon System

### Dungeon Mechanics

- Multiple Rooms
- Environmental Puzzles
- Language-based Doors
- Elite Monsters
- Boss Phases
- Hidden Treasure
- Optional Challenges
- Dungeon Rewards

### Boss Phase Example

- Phase 1: Vocabulary Combat
- Phase 2: Listening Challenge
- Phase 3: Sentence Construction
- Phase 4: Pronunciation Challenge
- Final Phase: AI Conversation

Boss ต้องมี Mechanics ที่น่าสนใจ ไม่ใช่เพียงเพิ่มจำนวนคำถามหรือ HP

## 27. Item and Equipment System

### Equipment Slots

- Weapon
- Off-hand
- Headgear
- Armor
- Gloves
- Boots
- Accessories
- Cosmetic Outfit

### Item Categories

- Equipment
- Consumables
- Crafting Materials
- Quest Items
- Collectibles
- Monster-related Items
- Cosmetic Items

### Equipment Features

- Rarity
- Attribute Bonuses
- Upgrade
- Enhancement
- Set Bonuses
- Skill Modifiers
- Elemental Modifiers
- Special Effects

### Loot System

- Monster Drops
- Boss Drops
- Treasure Chests
- Quest Rewards
- Exploration Rewards
- Crafting Rewards

Loot ต้องไม่สามารถซื้อเพื่อข้าม Language Mastery โดยตรง

## 28. Inventory and Crafting System

- Inventory Grid
- Item Stack
- Item Sorting
- Item Filtering
- Storage
- Equipment Management
- Crafting Recipes
- Material Gathering
- Item Upgrade
- Recipe Discovery
- Alchemy
- Cooking
- Blacksmithing

สามารถฝึกคำศัพท์เฉพาะทางผ่าน Recipe, Material Description และ Crafting Dialogue

## 29. Life Skill System

กิจกรรมนอกเหนือจากการต่อสู้:

- Fishing
- Cooking
- Farming
- Mining
- Woodcutting
- Herbalism
- Trading
- Crafting
- Gardening

แต่ละกิจกรรมสามารถมี Language Challenge ที่เหมาะสม แต่ไม่ควรบังคับตอบคำถามทุกครั้งที่เก็บทรัพยากร

## 30. Player Housing

- Purchase House
- Decorate Interior
- Furniture Collection
- Trophy Display
- Monster Habitat
- Personal Library
- Garden
- Guest Visit
- Crafting Station

Player Housing ทำหน้าที่เป็น Long-term Progression และพื้นที่แสดงความสำเร็จของผู้เล่น

## 31. Achievement and Collection System

- Vocabulary Achievements
- Speaking Achievements
- Listening Achievements
- Grammar Achievements
- Exploration Achievements
- Monster Collection Achievements
- Boss Achievements
- Hidden Achievements
- Unique Titles
- Cosmetic Rewards
- Mastery Milestones

ตัวอย่างฉายา:

- Word Collector
- Tone Master
- Fluent Adventurer
- Dragon Speaker
- Grammar Architect
- Master Merchant
- Master of a Thousand Words

## 32. Quest System

### Quest Types

- Main Story Quest
- Side Quest
- Personal Learning Quest
- Exploration Quest
- NPC Relationship Quest
- Monster Hunting Quest
- Dungeon Quest
- Puzzle Quest
- Optional Daily Quest
- Optional Weekly Quest
- Seasonal Quest
- Hidden Quest

Quest ต้องมี Story Context ที่ชัดเจน ไม่ใช่เพียงการกำหนดให้ตอบคำถามตามจำนวน

## 33. Story and Lore

สร้างโลกแฟนตาซีที่ภาษาเป็นพลังในการควบคุมเวทมนตร์

ผู้เล่นเป็นนักผจญภัยที่เข้ามาในโลกซึ่งไม่สามารถเข้าใจภาษาของผู้อยู่อาศัยได้ทั้งหมด

เมื่อเรียนรู้ภาษา ผู้เล่นจะสามารถ:

- สื่อสารกับ NPC
- อ่านอักษรโบราณ
- เปิดประตูเวทมนตร์
- เข้าใจประวัติศาสตร์
- ค้นพบความลับ
- ร่ายเวทมนตร์ใหม่
- ปลดล็อกพื้นที่
- ทำความเข้าใจเรื่องราวของโลก

เนื้อเรื่องควรค่อย ๆ เปิดเผยตาม Gameplay และ Language Progression

## 34. Multiplayer System — Future Expansion

ออกแบบ Architecture ให้รองรับ Multiplayer ในอนาคต แต่ไม่ต้อง Implement เต็มรูปแบบใน MVP

### Multiplayer Features

- Persistent Character
- Multiplayer Town
- Player Presence
- Friend List
- Party System
- Guild System
- Guild Hall
- Chat System
- Language Exchange
- Co-op Dungeon
- World Boss
- Player Marketplace
- Player Trading
- PvP Language Arena
- Leaderboard
- Player Housing Visit

### Co-op Communication Dungeon

ผู้เล่นแต่ละคนได้รับข้อมูลหรือคำใบ้แตกต่างกัน และต้องสื่อสารเพื่อผ่านปริศนา

ตัวอย่าง:

- Player A สามารถอ่านข้อความบนกำแพง
- Player B มองเห็นกลไกเปิดประตู
- ผู้เล่นทั้งสองต้องสื่อสารและร่วมมือกัน

### PvP Rules

- Matchmaking Based on Language Level
- Fair Equipment Scaling
- Anti-cheat
- No Pay-to-Win
- Reward Improvement
- Avoid Native Speaker Advantage

### Social Safety

- Report
- Block
- Mute
- Chat Moderation
- Abuse Prevention
- Age-appropriate Safety
- Voice Privacy

## 35. Player Marketplace and Economy

- Player Shops
- Item Trading
- Auction House
- Material Market
- Crafting Economy
- NPC Shops
- Negotiation
- Gold Sources
- Gold Sinks
- Transaction History

Server ต้องเป็น Source of Truth สำหรับ Currency และ Inventory

ใช้ Database Transactions, Idempotency และ Audit Logs เพื่อป้องกัน Item Duplication และ Economy Exploits

## 36. Player Language Dashboard

แสดงความก้าวหน้าทางภาษาแบบละเอียด

### Metrics

- Vocabulary Encountered
- Vocabulary Mastered
- Vocabulary Retention
- Pronunciation Accuracy
- Tone Accuracy
- Listening Accuracy
- Grammar Accuracy
- Conversation Performance
- Learning Time
- Weakness Analysis
- Review Due
- Progress Trend

### Visualization

- Skill Radar Chart
- Mastery Heatmap
- Weekly Progress
- Monthly Progress
- Vocabulary Journal
- Error History
- Learning Milestones

AI สามารถสรุปพัฒนาการและแนะนำจุดที่ควรฝึกเพิ่มเติม

Language Dashboard เป็นการประเมินภายในเกม ไม่ควรอ้างว่าเทียบเท่าผลสอบมาตรฐาน เช่น HSK หรือ CEFR หากยังไม่มีการตรวจสอบความเที่ยงตรง

## 37. Silent Mode

รองรับผู้เล่นที่ไม่สามารถพูดหรือเปิดเสียงได้

- Text-only Combat
- Vocabulary Combat
- Sentence Construction
- Reading Challenge
- Typing Challenge
- Silent NPC Conversation
- Deferred Speaking Practice
- Subtitle Support

ผู้เล่นสามารถสลับ Speaking Mode และ Silent Mode ได้ตามสถานการณ์

## 38. AI Cost Optimization

ห้ามเรียก LLM API สำหรับทุก Gameplay Action

| Action | Processing |
|---|---|
| Multiple Choice | Deterministic Logic |
| Vocabulary Answer | Rule-based |
| Sentence Ordering | Rule-based |
| Listening Audio | Cached Audio |
| Pronunciation | Speech Assessment |
| Free Sentence | LLM |
| Free Conversation | LLM |
| Dynamic Quest | Templates + LLM |
| Player Movement | Game Server |
| Damage Calculation | Game Server |

Implement:

- AI Provider Abstraction
- Response Caching
- Rate Limiting
- Usage Quotas
- Token Budget
- Audio Duration Limits
- Timeout Handling
- Retry Mechanism
- Cost Monitoring
- Structured AI Output
- Schema Validation
- Prompt Injection Protection
- Fallback Responses

AI ต้องไม่สามารถเข้าถึงข้อมูลที่ไม่จำเป็นหรือแก้ไข Game State โดยตรง

## 39. Browser Performance Requirements

Initial engineering targets:

- Desktop: 60 FPS
- Mobile: 30–60 FPS
- Initial Download Target: Under 10 MB
- Time to First Play Target: Under 5 seconds on defined test connection
- AI Voice Response Target: 1–3 seconds under normal test conditions
- Future Server Tick Rate: 10–20 Hz
- Future Map Instance Target: 20–50 concurrent players initially

ตัวเลขทั้งหมดเป็น Benchmark Targets ต้องตรวจสอบด้วย Performance Test และ Load Test

### Optimization

- Asset Lazy Loading
- World Chunk Loading
- Texture Atlas
- Sprite Pooling
- Object Pooling
- Camera Culling
- Audio Compression
- CDN
- Cache Management
- Memory Cleanup
- Responsive Resolution
- Adaptive Graphics Quality
- Mobile Touch Controls

รองรับ Chrome, Edge, Safari และ Firefox โดยทดสอบความเข้ากันได้ของ Microphone API และ Audio Format

## 40. Security and Server Authority

Never trust the client.

Server ต้องตรวจสอบ:

- Player State
- Movement
- Combat Results
- Damage
- HP / MP
- EXP
- Currency
- Item Drops
- Inventory
- Equipment
- Quest Completion
- Language Assessment
- Skill Unlocks
- Marketplace Transactions

Implement:

- Authentication
- Authorization
- Input Validation
- Rate Limiting
- Replay Protection
- Idempotency
- Secure API Key Management
- Anti-cheat
- Audit Logs
- Error Handling
- Data Backup

Microphone ต้องใช้ HTTPS และขอ User Permission

ห้ามส่ง API Secret ไปยัง Client และห้ามจัดเก็บเสียงผู้เล่นโดยไม่มีวัตถุประสงค์และนโยบายที่ชัดเจน

## 41. UI/UX Requirements

Visual Direction:

- Nostalgic Pixel Art
- Modern RPG Interface
- Clean HUD
- Responsive Design
- Minimal Visual Clutter
- Satisfying Animations
- Clear Combat Feedback
- Smooth Scene Transitions
- Accessible Typography

### Required Interfaces

- Login / Register
- Character Creation
- Main Menu
- World HUD
- Mini Map
- World Map
- Battle Screen
- Skill Selection
- Voice Recording Interface
- NPC Dialogue
- Inventory
- Equipment
- Skill Tree
- Quest Journal
- Monster Encyclopedia
- Language Dashboard
- Settings
- Audio Settings
- Accessibility Settings

ผู้เล่นสามารถเปิดหรือปิด Pinyin, Translation, Subtitle, Hints และ Sound Effects ได้

## 42. Retention Strategy

สร้างแรงจูงใจในการกลับมาเล่นผ่าน:

- Character Progression
- Language Mastery
- Monster Collection
- Monster Evolution
- Equipment Collection
- Rare Discoveries
- Secret Areas
- NPC Relationships
- Personal Nemesis
- Story Progression
- Skill Unlocks
- Achievements
- Player Housing
- Optional Challenges
- Cooperative Gameplay
- Meaningful Learning Progress

หลีกเลี่ยงการ Reset Progress การทำโทษเมื่อไม่ได้ล็อกอิน และการออกแบบที่กดดันให้เล่นหรือจ่ายเงินเกินความจำเป็น

## 43. Monetization — Future Phase

### Free-to-play

- Core Gameplay
- Core Language Learning
- Basic AI Usage
- Standard Exploration
- Standard Progression

### Premium Subscription

- Increased AI Usage
- Advanced Learning Analytics
- Additional Personal Quests
- Expanded Conversation Scenarios
- Additional Learning Tools
- Cosmetic Benefits

### Additional Revenue

- Cosmetic Outfits
- Character Customization
- Housing Cosmetics
- Expansion Packs

ต้องตรวจสอบ Unit Economics และ AI Cost per Active Player ก่อนกำหนดราคาขาย

ไม่ขาย Language Mastery, Combat Advantage หรือการผ่านบททดสอบโดยไม่ต้องเรียนรู้

## 44. Analytics and Success Metrics

Track:

- Daily Active Users
- Monthly Active Users
- Session Duration
- D1 Retention
- D7 Retention
- D30 Retention
- Tutorial Completion
- First Battle Completion
- Quest Completion
- Battle Completion
- Feature Engagement
- Vocabulary Retention
- Language Improvement
- AI Cost per User
- AI Cost per Session
- Conversion Rate
- Monthly Recurring Revenue

ให้ความสำคัญกับผลลัพธ์ทางการเรียนรู้ควบคู่กับ Retention

เป้าหมายไม่ใช่เพียงทำให้ผู้เล่นใช้เวลาในเกมมากที่สุด แต่ต้องทำให้เวลาที่ใช้มีคุณค่า

## 45. Development Roadmap

### Phase 0 — Technical Foundation

- Repository Analysis
- Architecture Design
- Game Engine Setup
- Shared Type Definitions
- Database Schema
- Game State Management
- Asset Pipeline
- Testing Infrastructure
- AI Provider Interfaces

### Phase 1 — Vertical Slice

Primary priority.

สร้างประสบการณ์ที่สามารถเล่นได้ตั้งแต่ต้นจนจบประมาณ 15–30 นาที

Required Features:

- Character Creation
- 8-direction Movement
- Starter Village
- Forest Map
- Camera and Collision
- NPC Interaction
- Monster Spawning
- Turn-based Combat
- Vocabulary Combat
- Sentence Builder
- Basic AI Voice Combat
- HP / MP / Damage
- EXP / Character Level
- Basic Equipment
- Loot Drop
- Save and Load
- Basic Language Progression

### Phase 2 — Core RPG and Learning

- Adaptive Learning
- Spaced Repetition
- AI Nemesis
- Language Skill Tree
- Quest System
- Boss Mechanics
- Secret Areas
- Learning Dashboard
- Expanded Vocabulary
- Enhanced Inventory and Equipment

### Phase 3 — World Expansion

- Monster Collection
- Monster Taming
- Monster Evolution
- AI NPC Conversation
- NPC Relationships
- Personal Quests
- Living Language World
- Additional Maps
- Dynamic Events
- Crafting
- Life Skills

### Phase 4 — Social and Online RPG

- Multiplayer Town
- Friend System
- Party System
- Co-op Dungeon
- Chat
- Guild System
- Shared Events

### Phase 5 — MMORPG Expansion

- Persistent World
- Channel System
- World Boss
- Marketplace
- Trading
- PvP Arena
- Player Housing
- Additional Languages
- Scalable Infrastructure

## 46. MVP Priority

Implement these systems first:

### P0 — Essential

- 2D World Exploration
- Language Combat
- Character Progression
- Equipment and Loot
- Adaptive Learning
- Save and Load

### P1 — Differentiation

- AI Voice Combat
- AI Nemesis
- Boss Mechanics
- Secret Areas
- Personalized Language Challenges
- Language Mastery Dashboard

### P2 — Expansion

- Monster Collection
- Monster Evolution
- AI NPC
- NPC Relationship
- AI Personal Quests
- Living Language World
- Crafting

### P3 — Future

- Multiplayer
- Guild
- Marketplace
- World Boss
- PvP
- Player Housing
- Life Skills

Do not implement all features at once.

## 47. Software Engineering Requirements

- Clean Architecture
- Domain-driven Modular Design
- Separation of Concerns
- SOLID Principles
- Type-safe Contracts
- Reusable Components
- Dependency Injection
- Configuration-driven Content
- Testable Business Logic
- Centralized Error Handling
- Structured Logging
- Feature Flags
- Database Migrations
- Automated Testing
- CI/CD-ready Structure

Separate systems into domains:

- Auth
- Character
- World
- Movement
- Combat
- Monster
- Inventory
- Equipment
- Quest
- Dialogue
- Language
- Assessment
- Learning
- AI
- Economy
- Social
- Analytics

Game Content เช่น Monster, Skill, Item, Quest และ Vocabulary ต้องเป็น Data-driven ไม่ควร Hardcode ลงใน Core Game Logic

## 48. Agent Execution Instructions

Act as a Senior Game Developer, Game Designer, Software Architect, AI Engineer and Product Engineer.

Before implementation:

1. Inspect the existing repository.
2. Identify existing technologies, architecture and implemented features.
3. Review package versions and compatibility.
4. Identify architectural weaknesses and technical debt.
5. Produce a Game Design Document.
6. Produce a Technical Design Document.
7. Define domain boundaries.
8. Design database entities and relationships.
9. Define API contracts.
10. Define game state management.
11. Define AI integration contracts.
12. Create an implementation backlog.
13. Prioritize tasks by dependency and complexity.
14. Implement the smallest playable vertical slice.

During implementation:

- Work incrementally.
- Preserve existing functional code.
- Avoid unnecessary rewrites.
- Avoid premature optimization and overengineering.
- Do not introduce dependencies without a clear reason.
- Use Mock Providers when real AI credentials are unavailable.
- Clearly distinguish mock functionality from production functionality.
- Do not expose secrets.
- Write automated tests for critical systems.
- Validate each milestone before moving forward.
- Maintain documentation alongside code.
- Use original or properly licensed assets only.
- Use placeholder assets when production assets are unavailable.

After each implementation milestone:

- Summarize completed functionality.
- List modified files.
- Describe architectural decisions.
- Report test results.
- Identify remaining issues.
- Identify technical debt.
- Update the backlog.
- Recommend the next highest-priority task.

## 49. Expected Initial Deliverables

Create or update:

- README.md
- AGENTS.md
- docs/GAME_DESIGN_DOCUMENT.md
- docs/TECHNICAL_DESIGN_DOCUMENT.md
- docs/ARCHITECTURE.md
- docs/DATABASE_SCHEMA.md
- docs/API_CONTRACTS.md
- docs/COMBAT_SYSTEM.md
- docs/LANGUAGE_LEARNING_SYSTEM.md
- docs/AI_INTEGRATION.md
- docs/WORLD_DESIGN.md
- docs/CONTENT_PIPELINE.md
- docs/SECURITY.md
- docs/ROADMAP.md
- docs/BACKLOG.md
- docs/TEST_STRATEGY.md
- .env.example

Adapt file paths to the existing repository structure when necessary.

## 50. Final Objective

Build a scalable, extensible, browser-based 2D Language RPG that is genuinely enjoyable as a game and genuinely effective as a language learning tool.

The long-term vision is an AI-powered virtual world where learning a language directly increases the player's ability to explore, communicate, battle, trade, solve problems and interact with other players.

Do not attempt to build the complete MMORPG immediately.

Start with a polished, playable vertical slice. Prove that the combat and learning loop is enjoyable before expanding the world.

Begin by analyzing the repository, creating the required design documentation, establishing the implementation plan and implementing Phase 0 and the smallest feasible Phase 1 milestone.