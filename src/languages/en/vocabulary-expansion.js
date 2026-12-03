// Curated English expansion: CEFR core + IELTS/TOEIC/workplace/travel.
// Each item has a Thai gloss, level and a visible content tag so the UI can
// filter a real syllabus instead of showing an undifferentiated word dump.
import { normalizeLexeme } from '../../core/lexeme.js';

const rows = `
airport|สนามบิน|A1|travel
arrive|มาถึง|A1|travel
backpack|กระเป๋าเป้|A1|travel
baggage|สัมภาระ|A2|travel
boarding pass|บัตรขึ้นเครื่อง|A2|travel
border|ชายแดน|B1|travel
bridge|สะพาน|A2|travel
budget|งบประมาณ|A2|travel
bus stop|ป้ายรถประจำทาง|A1|travel
cash|เงินสด|A1|travel
check-in counter|เคาน์เตอร์เช็กอิน|A2|travel
departure|การออกเดินทาง|A2|travel
destination|จุดหมายปลายทาง|B1|travel
direction|ทิศทาง|A2|travel
double room|ห้องเตียงคู่|A2|travel
exchange rate|อัตราแลกเปลี่ยน|B1|travel
fare|ค่าโดยสาร|A2|travel
flight|เที่ยวบิน|A1|travel
foreign|ต่างประเทศ|A2|travel
guidebook|หนังสือนำเที่ยว|A2|travel
hostel|โฮสเทล|A2|travel
journey|การเดินทาง|A2|travel
landmark|สถานที่สำคัญ|B1|travel
luggage|กระเป๋าเดินทาง|A2|travel
passport|หนังสือเดินทาง|A1|travel
platform|ชานชาลา|A2|travel
railway|ทางรถไฟ|A2|travel
route|เส้นทาง|A2|travel
single room|ห้องเดี่ยว|A2|travel
souvenir|ของที่ระลึก|A2|travel
station|สถานี|A1|travel
terminal|อาคารผู้โดยสาร|B1|travel
tourist|นักท่องเที่ยว|A1|travel
traffic|การจราจร|A2|travel
transfer|การต่อรถ/โอนย้าย|B1|travel
trip|ทริป|A1|travel
vacation|วันหยุดพักผ่อน|A1|travel
visa|วีซ่า|A2|travel
walk-in|ไม่ได้นัดหมายล่วงหน้า|B1|travel
window seat|ที่นั่งริมหน้าต่าง|A2|travel
agenda|วาระการประชุม|A2|workplace
allocate|จัดสรร|B1|workplace
annual|ประจำปี|B1|workplace
approve|อนุมัติ|B1|workplace
assignment|งานที่ได้รับมอบหมาย|A2|workplace
attendee|ผู้เข้าร่วม|B1|workplace
brief|สรุปย่อ|B1|workplace
capacity|ความสามารถรองรับ|B1|workplace
colleague|เพื่อนร่วมงาน|A2|workplace
commission|ค่าคอมมิชชัน|B1|workplace
conference|การประชุมใหญ่|A2|workplace
contract|สัญญา|B1|workplace
coordinate|ประสานงาน|B1|workplace
department|แผนก|A2|workplace
director|ผู้อำนวยการ|B1|workplace
draft|ร่างเอกสาร|B1|workplace
employee|พนักงาน|A2|workplace
employer|นายจ้าง|B1|workplace
estimate|ประมาณการ|B1|workplace
expense|ค่าใช้จ่าย|B1|workplace
extension|ส่วนต่อ/เบอร์ต่อ|B1|workplace
flexible|ยืดหยุ่น|B1|workplace
forecast|การคาดการณ์|B1|workplace
hire|จ้างงาน|A2|workplace
income|รายได้|A2|workplace
internal|ภายในองค์กร|B1|workplace
invoice|ใบแจ้งหนี้|B1|workplace
launch|เปิดตัว|B1|workplace
manager|ผู้จัดการ|A2|workplace
negotiate|เจรจาต่อรอง|B1|workplace
objective|วัตถุประสงค์|B1|workplace
overtime|ล่วงเวลา|B1|workplace
performance|ผลการปฏิบัติงาน|B1|workplace
policy|นโยบาย|B1|workplace
position|ตำแหน่งงาน|A2|workplace
presentation|การนำเสนอ|A2|workplace
profit|กำไร|B1|workplace
proposal|ข้อเสนอ|B1|workplace
recruit|รับสมัคร|B1|workplace
salary|เงินเดือน|A2|workplace
shareholder|ผู้ถือหุ้น|B1|workplace
shift|กะการทำงาน|A2|workplace
supervisor|หัวหน้างาน|B1|workplace
supplier|ผู้จัดหา|B1|workplace
training|การฝึกอบรม|A2|workplace
vacancy|ตำแหน่งว่าง|B1|workplace
workload|ปริมาณงาน|B1|workplace
accommodation|ที่พัก|B1|ielts
alternative|ทางเลือกอื่น|B1|ielts
analysis|การวิเคราะห์|B1|ielts
approach|แนวทาง|B1|ielts
aspect|แง่มุม|B1|ielts
assess|ประเมิน|B1|ielts
assumption|ข้อสมมติ|B1|ielts
attitude|ทัศนคติ|B1|ielts
barrier|อุปสรรค|B1|ielts
category|หมวดหมู่|B1|ielts
challenge|ความท้าทาย|B1|ielts
characteristic|ลักษณะเฉพาะ|B1|ielts
conclusion|ข้อสรุป|B1|ielts
consequence|ผลที่ตามมา|B1|ielts
contrast|ความแตกต่าง|B1|ielts
contribute|มีส่วนช่วย|B1|ielts
controversial|เป็นที่ถกเถียง|B2|ielts
decline|ลดลง|B1|ielts
demonstrate|แสดงให้เห็น|B1|ielts
domestic|ภายในประเทศ|B1|ielts
emerge|ปรากฏขึ้น|B1|ielts
emphasis|การเน้นย้ำ|B1|ielts
equivalent|เทียบเท่า|B2|ielts
evidence|หลักฐาน|B1|ielts
factor|ปัจจัย|B1|ielts
global|ทั่วโลก|B1|ielts
impact|ผลกระทบ|B1|ielts
indicate|บ่งชี้|B1|ielts
individual|รายบุคคล|A2|ielts
interpret|ตีความ|B2|ielts
issue|ประเด็น|B1|ielts
maintain|รักษาไว้|B1|ielts
method|วิธีการ|A2|ielts
notion|แนวคิด|B2|ielts
overall|โดยรวม|B1|ielts
participate|เข้าร่วม|B1|ielts
perspective|มุมมอง|B1|ielts
primary|หลัก|B1|ielts
proportion|สัดส่วน|B2|ielts
relevant|เกี่ยวข้อง|B1|ielts
reliable|น่าเชื่อถือ|B1|ielts
significant|สำคัญอย่างมีนัยสำคัญ|B1|ielts
source|แหล่งข้อมูล|A2|ielts
specific|เฉพาะเจาะจง|B1|ielts
strategy|กลยุทธ์|B1|ielts
trend|แนวโน้ม|B1|ielts
valid|ใช้ได้/ถูกต้อง|B1|ielts
whereas|ในขณะที่|B1|ielts
workforce|กำลังแรงงาน|B2|ielts
accomplish|ทำให้สำเร็จ|B1|toeic
adjust|ปรับ|A2|toeic
agenda item|หัวข้อวาระ|B1|toeic
announcement|ประกาศ|A2|toeic
authorize|อนุญาตอย่างเป็นทางการ|B1|toeic
branch|สาขา|A2|toeic
candidate|ผู้สมัคร|B1|toeic
client|ลูกค้าองค์กร|B1|toeic
complaint|ข้อร้องเรียน|B1|toeic
confirm|ยืนยัน|A2|toeic
consignment|สินค้าฝากส่ง|B2|toeic
consumer|ผู้บริโภค|B1|toeic
delivery|การจัดส่ง|A2|toeic
discount|ส่วนลด|A2|toeic
distribute|แจกจ่าย|B1|toeic
due|ครบกำหนด|B1|toeic
enclose|แนบมาด้วย|B1|toeic
enquiry|การสอบถาม|B1|toeic
equipment|อุปกรณ์|A2|toeic
facility|สิ่งอำนวยความสะดวก|B1|toeic
guarantee|รับประกัน|B1|toeic
inquiry|ข้อสอบถาม|B1|toeic
inspection|การตรวจสอบ|B1|toeic
inventory|สินค้าคงคลัง|B1|toeic
maintenance|การบำรุงรักษา|B1|toeic
merchandise|สินค้า|B1|toeic
notify|แจ้งให้ทราบ|B1|toeic
outstanding|ค้างชำระ/โดดเด่น|B1|toeic
payment|การชำระเงิน|A2|toeic
purchase|การซื้อ|A2|toeic
receipt|ใบเสร็จ|A2|toeic
refund|เงินคืน|A2|toeic
register|ลงทะเบียน|A2|toeic
replacement|สิ่งทดแทน|B1|toeic
retail|ค้าปลีก|B1|toeic
shipment|การขนส่งสินค้า|B1|toeic
stock|สินค้าคงเหลือ|A2|toeic
transaction|ธุรกรรม|B1|toeic
warehouse|คลังสินค้า|B1|toeic
warranty|การรับประกัน|B1|toeic
account|บัญชี|A1|core
address|ที่อยู่|A1|core
answer|คำตอบ/ตอบ|A1|core
begin|เริ่มต้น|A1|core
believe|เชื่อ|A2|core
break|หยุดพัก/ทำแตก|A1|core
build|สร้าง|A2|core
carry|ถือ/พก|A2|core
change|เปลี่ยน|A1|core
clean|สะอาด/ทำความสะอาด|A1|core
close|ปิด|A1|core
collect|เก็บรวบรวม|A2|core
compare|เปรียบเทียบ|A2|core
complete|เสร็จสมบูรณ์|A2|core
continue|ดำเนินต่อ|A2|core
create|สร้างสรรค์|A2|core
decide|ตัดสินใจ|A2|core
draw|วาด/ดึง|A1|core
drop|ทำตก/ลดลง|A2|core
enter|เข้า|A1|core
expect|คาดหวัง|A2|core
feel|รู้สึก|A1|core
fill|เติม/กรอก|A2|core
fix|ซ่อม/แก้ไข|A2|core
follow|ติดตาม|A1|core
forget|ลืม|A1|core
guess|เดา|A2|core
handle|จัดการ|B1|core
hold|ถือ/จัดงาน|A2|core
hope|หวัง|A2|core
join|เข้าร่วม|A1|core
keep|เก็บ/รักษา|A2|core
leave|ออกจาก/ทิ้งไว้|A1|core
lend|ให้ยืม|A2|core
lose|ทำหาย/แพ้|A1|core
miss|พลาด/คิดถึง|A2|core
offer|เสนอ|A2|core
pass|ผ่าน|A1|core
plan|วางแผน|A1|core
practice|ฝึกฝน|A1|core
promise|สัญญา|A2|core
reach|ไปถึง|A2|core
remember|จำได้|A1|core
return|กลับ/คืน|A2|core
save|บันทึก/ประหยัด|A2|core
seem|ดูเหมือน|B1|core
send|ส่ง|A1|core
solve|แก้ปัญหา|A2|core
spend|ใช้เวลา/ใช้เงิน|A2|core
stand|ยืน|A1|core
stay|อยู่ต่อ|A1|core
teach|สอน|A1|core
touch|สัมผัส|A1|core
travel|เดินทาง|A1|core
trust|ไว้วางใจ|B1|core
turn|หมุน/เลี้ยว|A1|core
understand|เข้าใจ|A1|core
visit|เยี่ยมชม|A1|core
wait|รอ|A1|core
wear|สวมใส่|A1|core
win|ชนะ|A1|core
wish|ปรารถนา|A2|core
wonder|สงสัย|B1|core
accuracy|ความถูกต้อง|B1|ielts
beneficial|เป็นประโยชน์|B1|ielts
briefly|โดยสังเขป|B1|ielts
consistently|อย่างสม่ำเสมอ|B1|ielts
considerably|อย่างมาก|B2|ielts
currently|ในปัจจุบัน|A2|toeic
directly|โดยตรง|A2|toeic
eventually|ท้ายที่สุด|B1|ielts
frequently|บ่อยครั้ง|B1|toeic
generally|โดยทั่วไป|B1|ielts
highly|อย่างมาก|B1|toeic
mainly|เป็นหลัก|B1|ielts
nearly|เกือบจะ|A2|core
particularly|โดยเฉพาะ|B1|ielts
previously|ก่อนหน้านี้|B1|toeic
properly|อย่างถูกต้อง|B1|toeic
recently|เมื่อไม่นานมานี้|A2|toeic
roughly|โดยประมาณ|B1|ielts
separately|แยกกัน|B1|toeic
similarly|ในทำนองเดียวกัน|B1|ielts
slightly|เล็กน้อย|B1|ielts
strongly|อย่างมาก/อย่างหนักแน่น|B1|ielts
totally|โดยสิ้นเชิง|A2|core
typically|โดยทั่วไป|B1|ielts
widely|อย่างแพร่หลาย|B1|ielts
as a result|ด้วยเหตุนี้|B1|ielts
as soon as possible|เร็วที่สุดเท่าที่จะทำได้|A2|toeic
at the moment|ในขณะนี้|A2|core
by the way|ว่าแต่/พูดถึงแล้ว|A2|core
for example|ตัวอย่างเช่น|A1|ielts
in addition|นอกจากนี้|B1|ielts
in advance|ล่วงหน้า|B1|toeic
in charge of|รับผิดชอบ|B1|toeic
in conclusion|โดยสรุป|B1|ielts
in fact|ที่จริงแล้ว|A2|core
in order to|เพื่อที่จะ|B1|ielts
in particular|โดยเฉพาะ|B1|ielts
on behalf of|ในนามของ|B1|toeic
on time|ตรงเวลา|A1|toeic
please note|โปรดทราบ|A2|toeic
reach an agreement|บรรลุข้อตกลง|B1|toeic
take action|ลงมือดำเนินการ|B1|toeic
take part|มีส่วนร่วม|A2|ielts
thank you for|ขอบคุณสำหรับ|A1|core
the main point|ประเด็นหลัก|B1|ielts
to some extent|ในระดับหนึ่ง|B2|ielts
with regard to|เกี่ยวกับ|B1|toeic
word of mouth|การบอกต่อ|B1|toeic
work on|ทำงานกับ/พัฒนา|A2|core
write down|จดลงไป|A1|core
look forward to|ตั้งตารอ|B1|toeic
follow up|ติดตามผล|B1|toeic
figure out|หาคำตอบ|B1|core
find out|ค้นพบ/หาข้อมูล|A2|core
fill in|กรอกข้อมูล|A2|toeic
give up|ยอมแพ้|A2|core
go over|ทบทวน|B1|toeic
keep up|ตามให้ทัน|B1|core
pick up|รับ/เรียนรู้|A2|core
put off|เลื่อนออกไป|B1|toeic
run out of|หมด|B1|core
set up|จัดเตรียม/ตั้งค่า|A2|toeic
sort out|จัดการให้เรียบร้อย|B1|workplace
take over|เข้ารับช่วงต่อ|B1|workplace
turn down|ปฏิเสธ/ลดเสียง|B1|core
turn up|มาถึง/เพิ่มเสียง|B1|core
work out|หาทางแก้/ออกกำลัง|B1|core
`;

const categoryLabels = {
  travel: 'Travel English', workplace: 'Workplace English', ielts: 'IELTS Academic', toeic: 'TOEIC Workplace', core: 'CEFR Core'
};

export const ENGLISH_EXPANSION = rows.trim().split('\n').map((line, index) => {
  const [script, th, level, category] = line.split('|');
  const kind = script.includes(' ') ? 'phrase' : 'vocab';
  return normalizeLexeme({
    id: `en-expand-${index + 1}`,
    script,
    reading: '',
    th,
    en: th,
    level,
    kind,
    tags: [categoryLabels[category], ...(category === 'ielts' ? ['IELTS'] : []), ...(category === 'toeic' ? ['TOEIC'] : [])],
    category,
    collocations: []
  }, 'en');
});

