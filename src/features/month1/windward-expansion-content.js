export const SANCTUARY_REGION={id:'sanctuary',name:'เขตอนุรักษ์แสงหิ่งห้อย',subtitle:'บ้านใหม่ของเพื่อนตัวน้อย',npc:'เซจ',mission:'ช่วยเซจฟื้นเรือนเพาะชำและสร้างบ้านให้มอนที่เป็นมิตร',colors:['#699c9a','#a7c5ac'],reward:'สวนขวดหิ่งห้อย',monster:'memory'};
export const SANCTUARY_WORD_ROWS=`sanctuary|เขตอนุรักษ์|The sanctuary is a safe home for animals.
habitat|ถิ่นที่อยู่อาศัย|We protect the habitat of these birds.
ecosystem|ระบบนิเวศ|Every animal has a role in this ecosystem.
wetland|พื้นที่ชุ่มน้ำ|The wetland is full of life.
reed|ต้นอ้อ|A small bird hides behind the reed.
pebble|กรวดก้อนเล็ก|Put a smooth pebble beside the plant.
driftwood|ไม้ที่ลอยมาตามน้ำ|We collect driftwood near the shore.
fiber|เส้นใย|This fiber makes a strong rope.
clay|ดินเหนียว|Shape the clay into a small pot.
timber|ไม้สำหรับก่อสร้าง|We need timber to repair the nursery.
nectar|น้ำหวานจากดอกไม้|The butterfly drinks nectar.
pollen|ละอองเกสร|The bee carries pollen between flowers.
sprout|ต้นอ่อน|A green sprout appears in the soil.
compost|ปุ๋ยหมัก|Add compost to help the plants grow.
harvest|เก็บเกี่ยว|We harvest the herbs together.
craft|ประดิษฐ์|Let us craft a lantern for the garden.
gather|เก็บรวบรวม|Gather only the materials we need.
repair|ซ่อมแซม|Can you help me repair this boat?
paddle|ไม้พาย|Hold the paddle with both hands.
canoe|เรือแคนู|The canoe is ready for our journey.
companion|เพื่อนร่วมทาง|My companion follows me through the garden.
bond|สายสัมพันธ์|Our bond grows when we learn together.
patient|อดทน|Be patient with the shy creature.
curious|อยากรู้อยากเห็น|The curious creature looks at my book.
balance|ความสมดุล|We need balance in the garden.
harmony|ความกลมกลืน|People and animals live in harmony here.
migrate|อพยพย้ายถิ่น|These birds migrate in winter.
pollinate|ผสมเกสร|Bees pollinate the flowers.
conserve|อนุรักษ์|We conserve water during dry weather.
release|ปล่อยให้เป็นอิสระ|Please release the butterfly gently.
nurture|ดูแลให้เติบโต|We nurture the young plants.
evolve|วิวัฒนาการ|Our companion can evolve as we learn.
glow|เรืองแสง|The tiny lanterns glow at night.
resilient|ฟื้นตัวได้ดี|These plants are resilient after the storm.
cooperate|ร่วมมือ|We cooperate to restore the nursery.`;
export const SANCTUARY_PHRASE_ROWS=`ขอให้ช่วยซ่อมเรือ|Can you help me repair the boat?|ช่วยฉันซ่อมเรือได้ไหม|Could you help me repair the boat?
บอกว่ามีไม้พายแล้ว|I have a paddle.|ฉันมีไม้พายแล้ว|I already have a paddle.
ถามว่าจะปลูกต้นอ่อนตรงไหน|Where should I plant the sprout?|ฉันควรปลูกต้นอ่อนตรงไหน|Where can I plant the sprout?
เสนอช่วยดูแลสวน|I can help with the garden.|ฉันช่วยดูแลสวนได้|I would like to help with the garden.
ขอให้ระวังสัตว์ตัวน้อย|Please be gentle with the creature.|โปรดอ่อนโยนกับสัตว์ตัวน้อย|Be gentle with the creature, please.
บอกว่าเก็บวัตถุดิบพอแล้ว|We have enough materials.|เรามีวัตถุดิบพอแล้ว|We have all the materials we need.
ขอให้ช่วยยกไม้|Could you carry this timber, please?|ช่วยยกไม้นี้ให้หน่อยได้ไหม|Can you carry this timber, please?
บอกว่าพร้อมไปเขตอนุรักษ์|I am ready to visit the sanctuary.|ฉันพร้อมไปเขตอนุรักษ์แล้ว|I am ready to go to the sanctuary.
ขอบคุณที่ช่วยดูแลคู่หู|Thank you for caring for my companion.|ขอบคุณที่ช่วยดูแลคู่หูของฉัน|Thanks for caring for my companion.
ชวนร่วมมือฟื้นเรือนเพาะชำ|Let us restore the nursery together.|มาฟื้นฟูเรือนเพาะชำด้วยกันเถอะ|Let's restore the nursery together.`;
const word=script=>`en:windward:sanctuary:${script}`;
export const CREATURES=[
 {id:'sprig',name:'สปริก · ภูตต้นอ่อน',evolved:'เวอร์แดนท์ · ผู้ดูแลสวน',art:'memory',region:'lake',words:['sprout','nurture','habitat'].map(word),bonus:{defense:1},evolvedBonus:{defense:3},lore:'มันซ่อนอยู่ใต้ใบไม้และชอบคนที่ค่อย ๆ เรียนรู้ไปด้วยกัน'},
 {id:'glimmer',name:'กลิมเมอร์ · หิ่งห้อยแสงดาว',evolved:'ออโรรา · ผีเสื้อประกาย',art:'bat',region:'sanctuary',words:['glow','nectar','pollinate'].map(word),bonus:{maxMp:2},evolvedBonus:{maxMp:6},lore:'แสงเล็ก ๆ ของมันสว่างขึ้นทุกครั้งที่ได้ยินคำที่คุ้นเคย'},
 {id:'brook',name:'บรูค · ภูตลำธาร',evolved:'ริเวอร์ฮาร์ต · ผู้พิทักษ์น้ำ',art:'echo',region:'sanctuary',words:['wetland','conserve','balance'].map(word),bonus:{maxHp:4},evolvedBonus:{maxHp:12},lore:'มันชอบฟังเรื่องราวของผู้เดินทางแล้ววาดวงน้ำเล็ก ๆ ตอบกลับ'}
];
export const RESOURCE_NODES=[
 {id:'p3-wood-a',x:-2,z:4,label:'กองไม้ลอยน้ำ',resource:'wood',kind:'discovery',visual:'wander'},
 {id:'p3-wood-b',x:1,z:9,label:'ไม้ริมท่าน้ำ',resource:'wood',kind:'discovery',visual:'wander'},
 {id:'p3-wood-c',x:7,z:2,label:'กิ่งไม้ฝั่งตะวันออก',resource:'wood',kind:'discovery',visual:'wander'},
 {id:'p3-fiber-a',x:6,z:5,label:'กอเส้นใยริมบึง',resource:'fiber',kind:'discovery',visual:'bloom'},
 {id:'p3-fiber-b',x:-6,z:2,label:'กอเส้นใยข้างทาง',resource:'fiber',kind:'discovery',visual:'bloom'},
 {id:'p3-herb-a',x:-3,z:2,label:'แปลงสมุนไพรป่า',resource:'herb',kind:'discovery',visual:'bloom'},
 {id:'p3-herb-b',x:6,z:10,label:'สมุนไพรใต้แสงดาว',resource:'herb',kind:'discovery',visual:'bloom'},
 {id:'p3-crystal-a',x:-6,z:8,label:'ผลึกริมลำธาร',resource:'crystal',kind:'discovery',visual:'shelter'},
 {id:'p3-crystal-b',x:-4,z:11,label:'ผลึกข้างเรือนเพาะชำ',resource:'crystal',kind:'discovery',visual:'shelter'}
];
export const RESOURCE_NAMES={wood:'ไม้ลอยน้ำ',fiber:'เส้นใย',herb:'สมุนไพร',crystal:'ผลึกแสง'};
export const RECIPES=[
 {id:'canoe',name:'ซ่อมเรือแคนู',description:'เปิดเส้นทางสู่เขตอนุรักษ์แสงหิ่งห้อย',cost:{wood:3,fiber:2},once:true},
 {id:'treat',name:'ขนมผูกมิตร',description:'ใช้เริ่มผูกมิตรกับมอน 1 ตัว หรือมอบให้ NPC',cost:{herb:2,fiber:1}},
 {id:'spark',name:'ประกายวิวัฒนาการ',description:'ใช้กับมอนที่ฝึกภาษาพร้อมแล้ว',cost:{crystal:2,herb:1}},
 {id:'beacon',name:'โคมเรือนเพาะชำ',description:'ฟื้นแสงให้บ้านใหม่ของเหล่าคู่หู',cost:{wood:2,crystal:2},once:true}
];
export const WORLD_NPCS=[
 {id:'kai',name:'ไค',region:'lake',art:'npc',role:'คนดูแลเรือผู้ชอบเล่าเรื่องลำธาร',greeting:'The boat needs a little care. Shall we repair it together?',translation:'เรือต้องซ่อมอีกนิด มาช่วยกันซ่อมไหม?',questWords:[0,1],offline:'Take your time. We can gather driftwood near the water and weave a strong rope.',offlineTh:'ค่อย ๆ ทำก็ได้ เก็บไม้ริมน้ำแล้วถักเชือกให้แข็งแรงกัน'},
 {id:'sage',name:'เซจ',region:'sanctuary',art:'npc',role:'นักอนุรักษ์ผู้ดูแลเรือนเพาะชำและสัตว์ที่หลงทาง',greeting:'Welcome to the sanctuary. Every small act of care matters.',translation:'ยินดีต้อนรับสู่เขตอนุรักษ์ การดูแลเล็ก ๆ ทุกอย่างมีความหมาย',questWords:[2,3],offline:'A patient friend helps a shy creature feel safe. Let us care for the garden together.',offlineTh:'เพื่อนที่อดทนช่วยให้มอนขี้อายรู้สึกปลอดภัย มาดูแลสวนด้วยกันนะ'},
 {id:'lin',name:'ลิน',region:'market',art:'npc',role:'เจ้าของร้านโคมไฟที่ช่วยเตรียมงานฉลองให้เรือนเพาะชำ',greeting:'I saved a lantern for your new friends. How is the sanctuary?',translation:'ฉันเก็บโคมไฟไว้ให้เพื่อนใหม่ของเธอ เขตอนุรักษ์เป็นอย่างไรบ้าง?',questWords:[5,9],offline:'A handmade lantern is a lovely gift. Your companions will enjoy a warm, quiet home.',offlineTh:'โคมไฟทำมือเป็นของขวัญที่ดี คู่หูของเธอคงชอบบ้านที่อบอุ่นและสงบ'}
];
export const WORLD_EVENTS=[
 {id:'pollen',title:'วันเกสรล่องลม',story:'เซจพบว่าดอกไม้รอแมลงผสมเกสร ช่วยบอกอาสาสมัครให้ดูแลต้นอ่อนอย่างอ่อนโยน',phrases:[4,3]},
 {id:'river',title:'เรือของผู้มาเยือน',story:'นักเดินทางพาสัตว์หลงทางมาถึงท่าน้ำ ช่วยไคเตรียมเรือและวัตถุดิบรับพวกเขา',phrases:[0,5]},
 {id:'lights',title:'ค่ำคืนแสงเล็ก ๆ',story:'ลินนำโคมไฟมาส่งให้บ้านคู่หู ช่วยชวนชาวบ้านฟื้นเรือนเพาะชำด้วยกัน',phrases:[7,9]}
];
