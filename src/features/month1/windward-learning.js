import { WINDWARD_WORD_BY_ID } from './windward-content.js';

const dayFormatter = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Bangkok',year:'numeric',month:'2-digit',day:'2-digit'});
const day = now => dayFormatter.format(new Date(now));
const count = value => Math.max(0, Number(value) || 0);
export const LEARNING_SKILLS = {meaning:'ความหมาย',recall:'นึกคำเอง',listening:'การฟัง',spoken:'ข้อความจากเสียง',use:'ใช้ประโยค'};
export const LANGUAGE_NODES = [
  {id:'wordcraft',name:'คมคำศัพท์',skill:'meaning',required:6,cost:1,description:'เข้าใจคำต่างกัน 6 คำ · โจมตี +2',bonus:{attack:2}},
  {id:'listener',name:'โล่ผู้ฟัง',skill:'listening',required:4,cost:1,description:'ฟังผ่าน 4 คำ · ป้องกัน +2',bonus:{defense:2}},
  {id:'recaller',name:'ประกายความจำ',skill:'recall',required:4,cost:1,description:'นึกเองผ่าน 4 คำ · MP +4',bonus:{maxMp:4}},
  {id:'wordweaver',name:'ผู้สานคำ',skill:'use',required:4,cost:1,parent:'recaller',description:'ใช้ประโยคผ่าน 4 คำ · HP +10',bonus:{maxHp:10}},
  {id:'speaker',name:'นักรบเสียง',skill:'spoken',required:4,cost:1,parent:'listener',description:'ตอบจากเสียงผ่าน 4 คำ · MP +4 (ไม่ใช่คะแนนสำเนียง)',bonus:{maxMp:4}},
  {id:'scholar',name:'นักปราชญ์สายลม',skill:'recall',required:10,cost:2,parent:'wordcraft',description:'นึกเองผ่าน 10 คำ · โจมตี +3',bonus:{attack:3}}
];

export function languageDashboard(state, now=Date.now()) {
  const entries=Object.entries(state.collection||{}).filter(([id])=>WINDWARD_WORD_BY_ID.has(id));
  const skills=Object.fromEntries(Object.keys(LEARNING_SKILLS).map(key=>[key,entries.filter(([,e])=>count(e[key])>0).length]));
  const attempts=entries.flatMap(([wordId,e])=>(e.attempts||[]).map(a=>({...a,wordId})));
  const firstDay=day(now-6*86400000);
  const recent=attempts.filter(a=>Number.isFinite(a.at)&&a.at<=now&&a.at>=now-7*86400000).map(a=>({...a,date:day(a.at)})).filter(a=>a.date>=firstDay);
  const due=entries.filter(([,e])=>!e.nextDue||e.nextDue<=day(now)).length;
  const weaknesses=entries.filter(([,e])=>count(e.failures)>0).sort((a,b)=>count(b[1].failures)-count(a[1].failures)).slice(0,8).map(([wordId,e])=>({wordId,failures:count(e.failures)}));
  return {found:entries.length,skills,due,weaknesses,attempts:recent.length,correct:recent.filter(a=>a.passed).length,
    // Points come from distinct learning evidence, never character EXP.
    points:Math.floor(Object.values(skills).reduce((sum,n)=>sum+n,0)/4),
    days:Array.from({length:7},(_,i)=>{const date=day(now-(6-i)*86400000),items=recent.filter(a=>a.date===date);return {date,total:items.length,correct:items.filter(a=>a.passed).length};})};
}
export function getLanguageTree(state) {
  const raw=state.languageTree&&typeof state.languageTree==='object'?state.languageTree:{};
  return state.languageTree={unlocked:[...new Set((Array.isArray(raw.unlocked)?raw.unlocked:[]).filter(id=>LANGUAGE_NODES.some(n=>n.id===id)))]};
}
export function languageNodeStatus(state,id,dashboard=languageDashboard(state)) {
  const node=LANGUAGE_NODES.find(n=>n.id===id),tree=getLanguageTree(state);
  const spent=LANGUAGE_NODES.filter(n=>tree.unlocked.includes(n.id)).reduce((sum,n)=>sum+n.cost,0);
  const points=Math.max(0,dashboard.points-spent),owned=tree.unlocked.includes(id);
  const eligible=Boolean(node&&!owned&&!state.run&&!state.rpg?.battle&&(!node.parent||tree.unlocked.includes(node.parent))&&dashboard.skills[node.skill]>=node.required&&points>=node.cost);
  return {node,owned,eligible,points,progress:node?dashboard.skills[node.skill]:0};
}
export function unlockLanguageNode(state,id) {
  if(!languageNodeStatus(state,id).eligible)return false;
  state.languageTree.unlocked.push(id);return true;
}
export function languageBonuses(state) {
  const tree=getLanguageTree(state);
  return LANGUAGE_NODES.filter(n=>tree.unlocked.includes(n.id)).reduce((stats,n)=>{for(const [key,numeric]of Object.entries(n.bonus))stats[key]=(stats[key]||0)+numeric;return stats;},{attack:0,defense:0,maxHp:0,maxMp:0});
}
export function adaptiveWord(state,bank,{skill='vocabulary',turn=0,history=[],now=Date.now()}={}) {
  if(!bank.length)return null;
  const evidence=({vocabulary:'meaning',listening:'listening',speaking:'spoken',recall:'recall',sentence:'use'})[skill]||'meaning';
  const today=day(now);
  const scored=bank.map((word,index)=>{const e=state.collection?.[word.id];
    const priority=(e?12:4)+(e&&(!e.nextDue||e.nextDue<=today)?20:0)+Math.min(5,count(e?.failures))*16+(!count(e?.[evidence])?10:0);
    // Recent repetition is bounded, but unresolved mistakes remain eligible.
    return {word,score:priority-(history.slice(-3).includes(word.id)?100:0),tie:(index-turn%bank.length+bank.length)%bank.length};
  }).sort((a,b)=>b.score-a.score||a.tie-b.tie);
  return scored[0].word;
}
export function nemesisWords(state,limit=6,now=Date.now()) {
  const known=Object.keys(state.collection||{}).map(id=>WINDWARD_WORD_BY_ID.get(id)).filter(Boolean);
  const chosen=[];
  for(let i=0;i<Math.min(limit,known.length);i++) {
    const word=adaptiveWord(state,known.filter(w=>!chosen.includes(w.id)),{skill:'recall',turn:i,now});
    if(word)chosen.push(word.id);
  }
  return chosen;
}
