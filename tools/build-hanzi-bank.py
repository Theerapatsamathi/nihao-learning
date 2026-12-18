"""python tools/build-hanzi-bank.py path/to/hanzi-writer-data-2.0.1.tgz"""
from pathlib import Path
import json,sys,tarfile,subprocess,datetime,collections,re
root=Path(__file__).resolve().parents[1]
src=root/'src/features/month1'
out=root/'public/data/hanzi3'
out.mkdir(exist_ok=True)
a=json.JSONDecoder().raw_decode((root/'public/data/lexicon.js').read_text('utf8').split('LEXICON = ')[1])[0]
base=subprocess.check_output(['node','--input-type=module','-e',"import {ALL_BOOTCAMP_CHARS as a} from './hanzi-master-data.js';console.log(a.map(c=>c.hz).join(''))"],cwd=src).decode().strip()
extra="""仟 qiān หนึ่งพันในเอกสาร
佰 bǎi หนึ่งร้อยในเอกสาร
壹 yī หนึ่งในเอกสาร
贰 èr สองในเอกสาร
叁 sān สามในเอกสาร
柒 qī เจ็ดในเอกสาร
捌 bā แปดในเอกสาร
玖 jiǔ เก้าในเอกสาร
侄 zhí หลานชายลูกพี่หรือน้องชาย
刃 rèn คมมีด
傣 dǎi ชาวไท
妃 fēi พระชายา
朕 zhèn คำแทนตัวของจักรพรรดิ
仨 sā สามคน
猿 yuán ลิงใหญ่
蝉 chán จักจั่น
蝶 dié ผีเสื้อ
蟹 xiè ปู
豚 tún ลูกหมู
鲍 bào หอยเป๋าฮื้อ
鲑 guī ปลาแซลมอน
鲤 lǐ ปลาคาร์ป
鲸 jīng วาฬ
鳗 mán ปลาไหล
莓 méi ผลเบอร์รี
亥 hài ปีกุน
丞 chéng ขุนนางผู้ช่วย
侯 hóu บรรดาศักดิ์โหว
乍 zhà ฉับพลัน
仕 shì รับราชการ"""
for row in extra.splitlines():a.append([*row.split(),10])
for w,p,t in [('狐狸','hú li','สุนัขจิ้งจอก'),('柠檬','níng méng','เลมอน'),('骆驼','luò tuo','อูฐ'),('荔枝','lì zhī','ลิ้นจี่'),('菠萝','bō luó','สับปะรด'),('石榴','shí liu','ทับทิม')]:a.append([w,p,t,10])
words=collections.defaultdict(list)
for w,p,th,l in a:
 if len(w)!=len(p.split()) or not re.fullmatch('[一-龥]+',w):continue
 for h in set(w): words[h].append([w,p,th,l])
for c in json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {ALL_BOOTCAMP_CHARS as a} from './hanzi-master-data.js';console.log(JSON.stringify(a))"],cwd=src)):
 h=c['hz']
 if h not in words:words[h].append([h,c['py'],c['th'],1])
t=tarfile.open(sys.argv[1])
data={m.name[8]:json.load(t.extractfile(m)) for m in t if re.fullmatch('package/.[.]json',m.name) and m.name[8] in words}
order=list(base)+sorted(set(words)-set(base),key=lambda h:(h in "丞仕仨仞朕侯亥乍佰仟壹妃",min(i[3] for i in words[h]),-len(words[h]),len(data[h]['strokes']),h))
order=order[:3000]
assert len(set(order))==3000 and set(base)<=words.keys()
info='Hanzi Writer Data 2.0.1 / Make Me a Hanzi. '+str(datetime.date.today())+': selected and combined glyphs. Copyright 1999 Arphic Technology Co., Ltd. Arphic Public License, no warranty. /vendor/hanzi-strokes-license.txt'
def write(name,obj): (out/name).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf8')
bank=[]
allowed=set(order)
for i,h in enumerate(order):
 rows=sorted(words[h],key=lambda r:(len(r[0])!=1,r[3],len(r[0])))
 w,p,th,l=rows[0]
 linked=[r[:3] for r in rows if 1<len(r[0])<=4 and set(r[0])<=allowed]
 if h=='学':
  linked.sort(key=lambda r:r[0] not in ['学生','学校','学习','大学生','小学','大学'])
 bank.append([h,p.split()[w.index(h)],th,w,len(data[h]['strokes']),linked[:8]])
 if i%100==0:write(str(i//100)+'.json',dict(notice=info,**{c:data[c] for c in order[i:i+100]}))
write('bank.json',dict(credit='Derived Thai vocabulary /data/ATTRIBUTION.txt CC BY-NC-SA 4.0. Selected by level, occurrence count and strokes. Extra entries by Nihao.',rows=bank))
print(len(bank),len([r for r in bank if r[-1]]),set('狐狸柠檬骆驼荔菠榴')-set(order))
