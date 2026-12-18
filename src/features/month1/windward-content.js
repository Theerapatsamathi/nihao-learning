import {SANCTUARY_REGION,SANCTUARY_WORD_ROWS,SANCTUARY_PHRASE_ROWS} from './windward-expansion-content.js';
import { WINDWARD_ADVANCED_WORDS } from './windward-advanced-content.js';
export { WINDWARD_ADVANCED_WORDS } from './windward-advanced-content.js';
export const WINDWARD_REGIONS = [
  { id: 'village', name: 'หมู่บ้านประตูสายลม', subtitle: 'จดหมายฉบับแรกของนักเดินทาง', npc: 'มีรา', mission: 'ช่วยมีราเตรียมหมู่บ้านต้อนรับนักเดินทาง', colors: ['#96b58b', '#b6ca91'], reward: 'ชั้นหนังสือ', monster: 'echo' },
  { id: 'forest', name: 'ป่ากระซิบ', subtitle: 'เสียงเรียกจากใต้ร่มไม้', npc: 'โรวัน', mission: 'ตามหาสมุนไพรและช่วยสัตว์หลงทาง', colors: ['#759b86', '#a1bd92'], reward: 'กระถางเฟิร์น', monster: 'memory' },
  { id: 'market', name: 'ตลาดโคมไฟ', subtitle: 'ร้านเล็ก ๆ กับคำขอแสนสำคัญ', npc: 'ลิน', mission: 'ช่วยลินเปิดร้านและเตรียมอาหารให้งานโคมไฟ', colors: ['#b9ac8f', '#d7c6a2'], reward: 'โคมไฟ', monster: 'fox' },
  { id: 'lake', name: 'ทะเลสาบหมอก', subtitle: 'จดหมายในเรือเก่า', npc: 'ไค', mission: 'ตามคำใบ้ริมทะเลสาบแล้วซ่อมเส้นทางเดินเรือ', colors: ['#98b7b4', '#c0d0bd'], reward: 'พรมทะเลสาบ', monster: 'bat' },
  { id: 'tower', name: 'หอคอยเสียงสะท้อน', subtitle: 'เปิดประตูด้วยความทรงจำ', npc: 'ออรา', mission: 'รวบรวมเบาะแสเพื่อเปิดห้องเก็บเสียงของหมู่บ้าน', colors: ['#a7a3ba', '#c9c2ce'], reward: 'ลูกแก้วเสียง', monster: 'golem' },
  { id: 'city', name: 'เมืองนักเดินทาง', subtitle: 'การเดินทางครั้งใหม่เริ่มที่นี่', npc: 'จูน', mission: 'ช่วยจูนจัดทริปจากโรงแรมไปยังสถานีและสนามบิน', colors: ['#a5b5b5', '#ced2be'], reward: 'เตียงนักเดินทาง', monster: 'shadow' },
  SANCTUARY_REGION
];

// Authored English examples accompany every word; content does not require a generation service.
const WORD_ROWS = {sanctuary:SANCTUARY_WORD_ROWS,
village: `hello|สวัสดี|Hello, welcome to our village.
welcome|ยินดีต้อนรับ|Welcome to Windward.
friend|เพื่อน|My friend lives next door.
neighbor|เพื่อนบ้าน|Our neighbor has a garden.
home|บ้าน|Let’s go home together.
house|ตัวบ้าน|That house has a blue door.
door|ประตู|Please open the door.
window|หน้าต่าง|The window is open.
room|ห้อง|Your room is upstairs.
key|กุญแจ|Here is your room key.
garden|สวน|We grow flowers in the garden.
carrot|แครอต|The rabbit likes this carrot.
seed|เมล็ดพันธุ์|Plant a seed in the soil.
water|น้ำ|Please give the plants some water.
bread|ขนมปัง|The bread is still warm.
breakfast|อาหารเช้า|Breakfast is ready.
morning|ตอนเช้า|I walk here every morning.
evening|ตอนเย็น|The sky is pink this evening.
name|ชื่อ|What is your name?
family|ครอบครัว|My family lives nearby.
help|ช่วยเหลือ|Can you help me?
carry|ถือหรือแบก|Please carry this small box.
deliver|ส่งของ|Please deliver this letter.
letter|จดหมาย|This letter is for Mira.
parcel|พัสดุ|Your parcel has arrived.
street|ถนนในเมือง|The shop is on this street.
square|จัตุรัส|Meet me in the village square.
shop|ร้านค้า|The shop opens at nine.
chair|เก้าอี้|Please take a chair.
table|โต๊ะ|Put the book on the table.
book|หนังสือ|This book tells a wonderful story.
lamp|โคมไฟตั้งโต๊ะ|Turn on the lamp, please.
blanket|ผ้าห่ม|This blanket is soft and warm.
kind|ใจดี|Our neighbors are very kind.
thankful|รู้สึกขอบคุณ|I am thankful for your help.`,
forest: `bloom|ผลิบาน|The flowers bloom in spring.
breeze|สายลมอ่อน|Feel the gentle breeze.
shelter|ที่พักพิง|Find shelter before it rains.
tree|ต้นไม้|A bird is sitting in that tree.
leaf|ใบไม้|A green leaf falls slowly.
branch|กิ่งไม้|The owl sits on a branch.
root|รากไม้|Watch out for that root.
flower|ดอกไม้|This flower smells sweet.
grass|หญ้า|The grass is wet today.
forest|ป่า|We walk through the forest.
path|ทางเดิน|Follow the narrow path.
trail|เส้นทางเดินป่า|This trail leads to the lake.
stone|ก้อนหิน|There is a stone beside the path.
mushroom|เห็ด|Leave the wild mushroom alone.
herb|สมุนไพร|Rowan grows this herb for tea.
berry|ผลเบอร์รี|This berry is bright red.
bird|นก|Listen to that little bird.
rabbit|กระต่าย|The rabbit hides under a bush.
fox|สุนัขจิ้งจอก|A fox runs between the trees.
deer|กวาง|The deer drinks from the stream.
owl|นกฮูก|The owl wakes up at night.
butterfly|ผีเสื้อ|A butterfly lands on a flower.
footprint|รอยเท้า|Follow the small footprint.
quiet|เงียบ|Please be quiet near the birds.
listen|ฟัง|Listen carefully to the forest.
follow|ตาม|Follow me to the clearing.
hide|ซ่อน|The rabbit likes to hide here.
search|ค้นหา|Let’s search for the lost bag.
grow|เติบโต|These flowers grow in the shade.
gentle|อ่อนโยน|The deer is very gentle.
wild|เป็นธรรมชาติหรืออยู่ในป่า|Wild animals need space.
shade|ร่มเงา|Let’s rest in the shade.
sunlight|แสงแดด|Sunlight shines through the leaves.
clearing|ลานโล่งในป่า|We meet in a small clearing.
rescue|ช่วยให้พ้นภัย|We can rescue the lost rabbit.`,
market: `market|ตลาด|The market is busy tonight.
lantern|โคมไฟ|The lantern lights our way.
stall|แผงขายของ|Lin has a small food stall.
seller|ผู้ขาย|The seller smiles at us.
customer|ลูกค้า|The customer orders some tea.
price|ราคา|What is the price of this bowl?
coin|เหรียญ|I found a silver coin.
change|เงินทอน|Here is your change.
cheap|ราคาถูก|These apples are cheap today.
expensive|ราคาแพง|That large basket is expensive.
fresh|สดใหม่|The vegetables are fresh.
sweet|หวาน|This cake tastes sweet.
sour|เปรี้ยว|The lemon is sour.
spicy|เผ็ด|These noodles are spicy.
salty|เค็ม|The soup is too salty.
rice|ข้าว|I would like some rice.
noodle|เส้นก๋วยเตี๋ยว|A noodle falls from my chopsticks.
soup|ซุป|The soup is hot.
tea|ชา|Would you like some tea?
milk|นม|Please add a little milk.
apple|แอปเปิล|I would like one apple.
orange|ส้ม|This orange is very juicy.
lemon|มะนาวเลมอน|Add a slice of lemon.
basket|ตะกร้า|Put the fruit in this basket.
bowl|ชาม|Please bring another bowl.
cup|ถ้วย|This cup is for tea.
spoon|ช้อน|May I have a spoon?
menu|เมนู|Could I see the menu?
order|สั่งอาหาร|I am ready to order.
buy|ซื้อ|I want to buy a lantern.
sell|ขาย|We sell fresh vegetables.
pay|จ่ายเงิน|Can I pay by card?
taste|ชิมหรือรสชาติ|Would you like to taste the soup?
share|แบ่งปัน|Let’s share this cake.
delicious|อร่อย|This meal is delicious.`,
lake: `bridge|สะพาน|Let’s cross the bridge.
wander|เดินเล่นอย่างผ่อนคลาย|We wander through the village.
lake|ทะเลสาบ|The lake is calm today.
river|แม่น้ำ|The river flows past the village.
stream|ลำธาร|A small stream runs through the forest.
boat|เรือ|The boat is beside the bridge.
shore|ริมฝั่ง|We walk along the shore.
island|เกาะ|There is a small island ahead.
mist|หมอกบาง|Mist covers the lake this morning.
wave|คลื่น|A small wave reaches the shore.
fish|ปลา|A fish jumps out of the water.
rope|เชือก|Tie the rope to the post.
paddle|ไม้พาย|Use the paddle to move the boat.
map|แผนที่|Look at the map before we leave.
compass|เข็มทิศ|The compass points north.
north|ทิศเหนือ|The forest is north of the village.
south|ทิศใต้|The inn is to the south.
east|ทิศตะวันออก|The bridge is to the east.
west|ทิศตะวันตก|The farm is to the west.
left|ด้านซ้าย|Turn left at the next path.
right|ด้านขวา|The boat is on your right.
straight|ตรงไป|Go straight to the bridge.
across|ข้ามหรืออีกฝั่ง|The island is across the lake.
beside|ข้าง ๆ|Sit beside me on the bench.
between|ระหว่าง|The boat is between two posts.
behind|ด้านหลัง|The bag is behind the bench.
ahead|ข้างหน้า|There is a bridge ahead.
nearby|ใกล้เคียง|There is a quiet bench nearby.
cross|ข้าม|We can cross here safely.
repair|ซ่อมแซม|Kai will repair the old boat.
safe|ปลอดภัย|This path is safe.
deep|ลึก|The water is deep here.
shallow|ตื้น|Stay in the shallow water.
reflection|ภาพสะท้อน|I can see the sky’s reflection.
journey|การเดินทาง|Our journey begins at the lake.`,
tower: `tower|หอคอย|The tower stands above the trees.
echo|เสียงสะท้อน|I hear an echo in the hall.
voice|เสียงพูด|Your voice opens the door.
sound|เสียง|What is that strange sound?
whisper|กระซิบ|Please whisper in the library.
repeat|พูดซ้ำ|Please repeat the last word.
remember|จำได้|Do you remember this word?
forget|ลืม|I sometimes forget my keys.
clue|เบาะแส|The letter contains a clue.
puzzle|ปริศนา|We can solve this puzzle together.
answer|คำตอบ|I think I know the answer.
question|คำถาม|May I ask a question?
secret|ความลับ|The tower holds a secret.
hidden|ที่ซ่อนอยู่|Look for the hidden door.
unlock|ปลดล็อก|This key can unlock the gate.
gate|ประตูรั้วหรือประตูใหญ่|The gate is open now.
stair|ขั้นบันได|Be careful on the last stair.
floor|ชั้นหรือพื้น|The library is on the second floor.
library|ห้องสมุด|We study in the library.
scroll|ม้วนคัมภีร์|The scroll contains an old story.
crystal|ผลึกแก้ว|The crystal glows softly.
light|แสงสว่าง|Follow the light upstairs.
shadow|เงา|A shadow moves across the wall.
bright|สว่าง|The room is bright and warm.
dark|มืด|It is dark inside the tower.
brave|กล้าหาญ|You are a brave explorer.
careful|ระมัดระวัง|Be careful near the stairs.
patient|อดทน|Be patient and try again.
practice|ฝึกฝน|A little practice helps every day.
improve|พัฒนาให้ดีขึ้น|We improve when we keep practicing.
challenge|ความท้าทาย|This challenge is for you.
solve|แก้ปริศนาหรือปัญหา|Let’s solve the final puzzle.
discover|ค้นพบ|You may discover something new.
memory|ความทรงจำ|This book holds a happy memory.
treasure|สมบัติ|The treasure is a book of stories.`,
city: `travel|เดินทาง|I like to travel by train.
traveler|นักเดินทาง|The traveler carries a small bag.
station|สถานี|The station is near our hotel.
airport|สนามบิน|We leave for the airport at six.
ticket|ตั๋ว|May I see your ticket?
passport|หนังสือเดินทาง|Keep your passport in a safe place.
luggage|สัมภาระ|My luggage is beside the desk.
suitcase|กระเป๋าเดินทาง|I have one suitcase.
boarding|การขึ้นเครื่อง|Boarding begins in ten minutes.
departure|การออกเดินทาง|Check the departure time.
arrival|การมาถึง|Our arrival time is noon.
platform|ชานชาลา|The train leaves from platform two.
train|รถไฟ|The train arrives at nine.
bus|รถประจำทาง|We can take the next bus.
taxi|รถแท็กซี่|Could you call a taxi?
hotel|โรงแรม|Our hotel has a small garden.
reception|แผนกต้อนรับ|Please ask at reception.
reservation|การจอง|I have a reservation.
check-in|การเช็กอิน|Check-in starts at two.
checkout|การเช็กเอาต์|Checkout is before eleven.
cafe|คาเฟ่|Let’s meet at the cafe.
coffee|กาแฟ|One coffee, please.
bill|ใบเรียกเก็บเงิน|Could I have the bill?
receipt|ใบเสร็จ|Please keep your receipt.
address|ที่อยู่|What is the hotel’s address?
direction|ทิศทางหรือเส้นทาง|This sign shows the right direction.
schedule|ตารางเวลา|Let’s check the bus schedule.
delay|ความล่าช้า|There is a short delay.
available|ที่ว่างหรือพร้อมให้ใช้|Is a room available tonight?
single|เดี่ยวหรือหนึ่งเที่ยว|I would like a single room.
return|กลับหรือไปกลับ|I need a return ticket.
destination|จุดหมายปลายทาง|Our destination is Windward.
emergency|เหตุฉุกเฉิน|Call this number in an emergency.
assistance|ความช่วยเหลือ|Do you need assistance?
explore|สำรวจ|Let’s explore the city together.`
};

// prompt (Thai task) | natural English response | meaning | accepted alternatives.
const PHRASE_ROWS = {sanctuary:SANCTUARY_PHRASE_ROWS,
village: `ทักทายและบอกชื่อว่าลิน|Hi, my name is Lin.|สวัสดี ฉันชื่อลิน|Hello, I am Lin.;I’m Lin.
บอกว่าดีใจที่ได้พบกัน|Nice to meet you.|ยินดีที่ได้รู้จัก|Glad to meet you.
ขอความช่วยเหลืออย่างสุภาพ|Could you help me, please?|ช่วยฉันหน่อยได้ไหม|Can you help me, please?
ถามชื่ออีกฝ่าย|What is your name?|คุณชื่ออะไร|May I ask your name?
บอกว่ามาจากประเทศไทย|I am from Thailand.|ฉันมาจากประเทศไทย|I’m from Thailand.
ขอให้ส่งหนังสือให้|Could you pass me the book?|ช่วยส่งหนังสือให้หน่อย|Can you pass me the book?
บอกว่ากำลังหาโรงแรม|I am looking for the inn.|ฉันกำลังหาโรงแรม|I’m looking for the inn.
ขอบคุณสำหรับความช่วยเหลือ|Thank you for your help.|ขอบคุณที่ช่วยเหลือ|Thanks for your help.
ขอให้รอสักครู่|Please wait a moment.|กรุณารอสักครู่|Just a moment, please.
กล่าวลาก่อนพบกันพรุ่งนี้|See you tomorrow.|พบกันพรุ่งนี้|I’ll see you tomorrow.`,
forest: `ชวนให้ตามไปด้วยกัน|Follow me, please.|ตามฉันมาได้เลย|Please follow me.
ขอให้อยู่อย่างเงียบ ๆ|Please be quiet.|กรุณาเงียบหน่อย|Keep quiet, please.
บอกว่าได้ยินเสียงนก|I can hear a bird.|ฉันได้ยินเสียงนก|I hear a bird.
บอกว่ากระต่ายอยู่หลังต้นไม้|The rabbit is behind the tree.|กระต่ายอยู่หลังต้นไม้|There is a rabbit behind the tree.
ชวนพักในร่มเงา|Let’s rest in the shade.|พักในร่มกันเถอะ|We can rest in the shade.
ขอให้ระวังรากไม้|Watch out for the roots.|ระวังรากไม้|Be careful of the roots.
บอกว่ากำลังหากระเป๋าที่หาย|I am searching for my bag.|ฉันกำลังหากระเป๋า|I’m looking for my bag.
ถามว่าทางไหนไปทะเลสาบ|Which way is the lake?|ทางไหนไปทะเลสาบ|How do I get to the lake?
ชวนกลับก่อนมืด|Let’s go back before dark.|กลับก่อนมืดกันเถอะ|We should go back before dark.
ขอให้ช่วยสัตว์ที่หลงทาง|Please help the lost rabbit.|ช่วยกระต่ายที่หลงทางด้วย|Can you help the lost rabbit?`,
market: `ขอซื้อแอปเปิลสองลูก|I would like two apples, please.|ขอแอปเปิลสองลูก|Two apples, please.;I’d like two apples, please.
ถามราคาของชิ้นนี้|How much is this?|ชิ้นนี้ราคาเท่าไร|How much does this cost?
ขอดูเมนู|Could I see the menu, please?|ขอดูเมนูหน่อย|Can I see the menu, please?
ขอชาไม่ใส่นม|Tea without milk, please.|ขอชาไม่ใส่นม|I would like tea without milk.
ขออาหารไม่เผ็ด|Not spicy, please.|ขอไม่เผ็ด|Please make it not spicy.
ถามว่าจ่ายด้วยบัตรได้ไหม|Can I pay by card?|จ่ายด้วยบัตรได้ไหม|Do you accept cards?
ขอช้อนหนึ่งคัน|May I have a spoon, please?|ขอช้อนหน่อย|Could I have a spoon, please?
บอกว่าอาหารอร่อย|The food is delicious.|อาหารอร่อย|This food is delicious.
ขอใบเสร็จ|Could I have a receipt, please?|ขอใบเสร็จหน่อย|Can I have a receipt, please?
ขอซื้อโคมไฟหนึ่งดวง|I would like one lantern.|ขอโคมไฟหนึ่งดวง|I’d like a lantern.;One lantern, please.`,
lake: `บอกให้เลี้ยวซ้ายที่สะพาน|Turn left at the bridge.|เลี้ยวซ้ายที่สะพาน|Please turn left at the bridge.
ชวนข้ามสะพาน|Let’s cross the bridge.|ข้ามสะพานกันเถอะ|We can cross the bridge.
บอกว่าเรืออยู่ข้างม้านั่ง|The boat is beside the bench.|เรืออยู่ข้างม้านั่ง|The boat is next to the bench.
ขอให้เดินตรงไป|Go straight ahead.|เดินตรงไป|Please go straight ahead.
ถามว่าเกาะอยู่ไหน|Where is the island?|เกาะอยู่ไหน|Could you tell me where the island is?
ขอให้ดูแผนที่|Please look at the map.|กรุณาดูแผนที่|Look at the map, please.
บอกว่าต้องซ่อมเรือ|We need to repair the boat.|เราต้องซ่อมเรือ|The boat needs repairs.
เตือนว่าน้ำลึก|The water is deep here.|น้ำตรงนี้ลึก|It is deep here.
ชวนเดินริมฝั่ง|Let’s walk along the shore.|เดินริมฝั่งกันเถอะ|We can walk along the shore.
บอกว่ามีทางปลอดภัยอยู่ใกล้ ๆ|There is a safe path nearby.|มีทางปลอดภัยอยู่ใกล้ ๆ|A safe path is nearby.`,
tower: `ขอให้อีกฝ่ายพูดซ้ำ|Could you repeat that, please?|ช่วยพูดซ้ำหน่อย|Can you say that again, please?
บอกว่ายังไม่เข้าใจ|I don’t understand yet.|ฉันยังไม่เข้าใจ|I do not understand yet.
ขอคำใบ้|May I have a hint?|ขอคำใบ้ได้ไหม|Could I have a hint?
บอกว่าจำคำนี้ได้|I remember this word.|ฉันจำคำนี้ได้|I can remember this word.
บอกว่าจะลองอีกครั้ง|I will try again.|ฉันจะลองอีกครั้ง|I’ll try again.
ชวนแก้ปริศนาด้วยกัน|Let’s solve this puzzle together.|แก้ปริศนานี้ด้วยกันเถอะ|We can solve this puzzle together.
บอกว่ากุญแจเปิดประตูได้|This key can unlock the gate.|กุญแจนี้เปิดประตูใหญ่ได้|We can unlock the gate with this key.
ถามว่าห้องสมุดอยู่ชั้นไหน|Which floor is the library on?|ห้องสมุดอยู่ชั้นไหน|What floor is the library on?
ขอให้พูดช้าลง|Please speak more slowly.|กรุณาพูดช้าลง|Could you speak more slowly, please?
บอกว่าพร้อมรับความท้าทาย|I am ready for the challenge.|ฉันพร้อมรับความท้าทาย|I’m ready for the challenge.`,
city: `บอกว่ามีการจองห้องพัก|I have a reservation.|ฉันจองห้องไว้แล้ว|I’ve made a reservation.
ขอเช็กอิน|I would like to check in.|ฉันต้องการเช็กอิน|I’d like to check in, please.
บอกว่ามีกระเป๋าเดินทางหนึ่งใบ|I have one suitcase.|ฉันมีกระเป๋าเดินทางหนึ่งใบ|Just one suitcase.
ขอให้เรียกแท็กซี่|Could you call a taxi, please?|ช่วยเรียกแท็กซี่ให้หน่อย|Can you call a taxi, please?
ถามว่าสถานีอยู่ไหน|Where is the station?|สถานีอยู่ไหน|How do I get to the station?
ขอตั๋วไปกลับ|A return ticket, please.|ขอตั๋วไปกลับ|I would like a return ticket.
ถามว่ารถไฟออกกี่โมง|What time does the train leave?|รถไฟออกกี่โมง|When does the train leave?
ขอกาแฟหนึ่งแก้ว|One coffee, please.|ขอกาแฟหนึ่งแก้ว|I would like a coffee, please.
ขอใบเรียกเก็บเงิน|Could I have the bill, please?|ขอเช็กบิลหน่อย|Can I have the bill, please?
ขอความช่วยเหลือที่สนามบิน|I need assistance at the airport.|ฉันต้องการความช่วยเหลือที่สนามบิน|Could someone help me at the airport?`
};

export const WINDWARD_WORDS = WINDWARD_REGIONS.flatMap(region => WORD_ROWS[region.id].split('\n').map((row, i) => {
  const [script, th, example] = row.split('|');
  return { id: `en:windward:${region.id==='sanctuary'?'sanctuary:':''}${script}`, course: 'en', script, word: script, th, example, region: region.id, kind: 'word', level: i < 25 ? 'A1' : 'A2', tags: ['Windward', region.name] };
}));
export const WINDWARD_PHRASES = WINDWARD_REGIONS.flatMap(region => PHRASE_ROWS[region.id].split('\n').map((row, i) => {
  const [prompt, script, th, alternatives] = row.split('|');
  return { id: `en:windward:phrase:${region.id}:${i}`, course: 'en', prompt, script, th, example: script, alternatives: alternatives?.split(';') || [], region: region.id, kind: 'phrase', level: 'A1', tags: ['Windward', region.name] };
}));
export const WINDWARD_LEXICON = [...WINDWARD_WORDS, ...WINDWARD_PHRASES, ...WINDWARD_ADVANCED_WORDS];
export const WINDWARD_WORD_BY_ID = new Map(WINDWARD_LEXICON.map(word => [word.id, word]));
export const WINDWARD_MONSTERS = [
  { id: 'echo', name: 'สไลม์เสียงสะท้อน', icon: '🟢', skill: 'echo', description: 'ฟังแล้วพูดตาม เปิดเสียงต้นแบบได้เสมอ' },
  { id: 'memory', name: 'เห็ดความทรงจำ', icon: '🍄', skill: 'recall', description: 'นึกคำจากความหมาย โดยไม่เห็นคำอังกฤษ' },
  { id: 'bat', name: 'ค้างคาวกระซิบ', icon: '🦇', skill: 'listen', description: 'ฟังเสียงแล้วเลือกความหมายที่ได้ยิน' },
  { id: 'golem', name: 'โกเลมประโยค', icon: '🪨', skill: 'sentence', description: 'พูดประโยคให้ครบเพื่อปลดเกราะหิน' },
  { id: 'fox', name: 'จิ้งจอกเจรจา', icon: '🦊', skill: 'roleplay', description: 'ตอบสถานการณ์ด้วยประโยคที่ใช้ได้จริง' },
  { id: 'shadow', name: 'เงาคำที่ลืม', icon: '👻', skill: 'recall', description: 'นำคำที่พลาดและคำถึงเวลาทวนกลับมาให้แก้ตัว' },
  { id: 'boss', name: 'ผู้พิทักษ์ความทรงจำ', icon: '🐉', skill: 'mixed', description: 'ห้าช่วง: พูดตาม นึกคำ ฟัง พูดประโยค และตอบสถานการณ์' }
];
export const WINDWARD_MODES = [
  { id: 'story', name: 'ผจญภัยเนื้อเรื่อง', description: 'สำรวจ รับเควสต์ และเปิดพื้นที่ใหม่' },
  { id: 'voice', name: 'นักรบเสียง', description: 'สู้มอนด้วยการพูดตาม นึกคำ และพูดประโยค' },
  { id: 'dungeon', name: 'ดันเจียนความทรงจำ', description: 'ทวนคำที่ถึงเวลาและคำที่เคยพลาด 8 ข้อ' },
  { id: 'quiet', name: 'เดินเล่นเงียบ ๆ', description: 'ฟัง อ่าน และเลือกตอบ โดยแยกจากผลทดสอบการพูด' }
];
export const WINDWARD_DECOR = [
  { id: 'books', name: 'ชั้นหนังสือ', icon: '📚', price: 20 }, { id: 'fern', name: 'กระถางเฟิร์น', icon: '🌿', price: 25 },
  { id: 'lantern', name: 'โคมไฟ', icon: '🏮', price: 30 }, { id: 'rug', name: 'พรมทะเลสาบ', icon: '🧶', price: 35 },
  { id: 'orb', name: 'ลูกแก้วเสียง', icon: '🔮', price: 40 }, { id: 'bed', name: 'เตียงนักเดินทาง', icon: '🛏️', price: 50 }, {id:'terrarium',name:'สวนขวดหิ่งห้อย',icon:'🌱',price:55}
];
export const WINDWARD_EVENTS = [
  { title:'จดหมายหลงทาง', wordId:'en:windward:deliver', prompt:'นักส่งจดหมายทำพัสดุตก ช่วยบอกอาสาสมัครว่า Please deliver this letter.' },
  { title:'กระต่ายขอความช่วยเหลือ', wordId:'en:windward:phrase:forest:9', prompt:'พบกระต่ายหลงทาง ขอให้ชาวป่าช่วยเหลือเป็นภาษาอังกฤษ' },
  { title:'ร้านค้าชั่วคราว', wordId:'en:windward:phrase:market:9', prompt:'ร้านโคมไฟเปิดระหว่างทาง ลองขอซื้อโคมไฟหนึ่งดวงอย่างสุภาพ' },
  { title:'นักเดินทางหลงทาง', wordId:'en:windward:phrase:city:4', prompt:'นักเดินทางกำลังหาสถานี ช่วยถามเส้นทางเป็นภาษาอังกฤษ' }
];

const spots = [[-3, 0], [-1, 4], [3, 6], [6, 5], [-4, 8], [-6, 2], [1, 9], [7, 2], [-4, 11], [6, 10]];
export function getWindwardNodes(regionId) {
  const words = WINDWARD_WORDS.filter(word => word.region === regionId);
  return spots.map(([x, z], i) => ({ id: `node:${regionId}:${i}`, kind: 'discovery', x, z, label: `จุดสำรวจ ${i + 1}`, visual: ['bloom', 'breeze', 'bridge', 'wander', 'shelter'][i % 5], wordIds: words.filter((_, j) => j % spots.length === i).map(word => word.id) }));
}

export function getWindwardPlaces(regionId) {
  const region = WINDWARD_REGIONS.find(item => item.id === regionId) || WINDWARD_REGIONS[0];
  return [
    { id: 'inn', x: 0, z: 0, label: regionId === 'village' ? 'โรงแรม' : region.name, kind: 'building' },
    { id: 'farm', x: -2, z: 2, label: 'แปลงผัก', kind: 'farm' },
    { id: 'woods', x: 2, z: 4, label: 'สนามมอน', kind: 'monster', monster: region.monster },
    { id: 'npc', x: -1, z: 1, label: region.npc, kind: 'npc' },
    { id: 'guardian', x: 0, z: 10, label: 'ผู้พิทักษ์', kind: 'monster', monster: 'boss' },
    { id: 'chest', x: 7, z: 9, label: 'หีบคำใบ้', kind: 'chest' },
    { id: 'secret', x: -6, z: 7, label: 'ประตูรากไม้', kind: 'secret' },
    { id: 'event', x: -5, z: 4, label: 'เหตุการณ์ระหว่างทาง', kind: 'event' },
    { id: 'portal', x: 1, z: -2, label: 'ป้ายเดินทาง', kind: 'portal' }
  ];
}
