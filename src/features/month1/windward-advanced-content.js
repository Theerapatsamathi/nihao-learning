// Authored Phase 2 content. Kept separate so the original six discovery maps
// and every previously saved word ID remain stable.
const rows = `whisper|เสียงกระซิบ|A whisper comes from the old tree.
ancient|เก่าแก่โบราณ|The ancient tree protects the library.
memory|ความทรงจำ|This book holds a happy memory.
promise|คำสัญญา|I will keep my promise.
trust|ความไว้วางใจ|Trust grows when we help each other.
courage|ความกล้าหาญ|It takes courage to ask for help.
protect|ปกป้อง|We must protect the forest.
restore|ฟื้นฟู|We can restore the lost words.
discover|ค้นพบ|We discover a room under the roots.
connect|เชื่อมต่อ|These paths connect the two villages.
remember|จดจำ|I remember the way to the library.
forget|ลืม|Do not forget your lantern.
bargain|ต่อรองราคา|We can bargain politely at the market.
receipt|ใบเสร็จ|Could I have a receipt, please?
refund|การคืนเงิน|I would like a refund for this broken lamp.
exchange|แลกเปลี่ยน|Can I exchange this blue lantern?
discount|ส่วนลด|Is there a discount on this basket?
ingredient|ส่วนผสม|Rice is an ingredient in this dish.
allergy|อาการแพ้|Please tell the cook about your allergy.
portion|ปริมาณอาหารหนึ่งที่|This portion is enough for two people.
recommend|แนะนำ|Which dish do you recommend?
available|ที่มีให้หรือพร้อมใช้งาน|A table is available by the window.
reserve|จอง|Can I reserve a table for tonight?
celebrate|เฉลิมฉลอง|We celebrate the return of the lantern light.`;

export const WINDWARD_ADVANCED_WORDS = rows.split('\n').map((row, index) => {
  const [script, th, example] = row.split('|');
  return { id: `en:windward:advanced:${script}`, course: 'en', script, word: script, th, example,
    region: index < 12 ? 'forest' : 'market', kind: 'word', level: 'A2',
    tags: ['Windward', 'คืนคำให้โคมไฟ'], phase: 2 };
});
