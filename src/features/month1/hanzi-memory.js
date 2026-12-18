import { makeGuides } from './hanzi-guides.js';
import glyphs from './hanzi-strokes.json' with { type: 'json' };
export { glyphs };
export const skills = ['read', 'meaning', 'trace', 'write'];
export const levels = [6, 12, 20, 30];
export const phase = (i, n) => Math.floor((i * 4) / n);
export function sizeFor(r) {
  const w = r?.skills?.write;
  return !w ? 12 : w.streak >= 3 ? 6 : w.streak ? 12 : w.total - w.hit >= 4 ? 30 : 20;
}
export function score(r, k) {
  const v = r?.skills?.[k];
  return v?.total ? Math.round((100 * v.hit) / v.total) : null;
}
export function mark(r, k, ok, day) {
  const a = r.skills?.[k] || { total: 0, hit: 0, streak: 0 };
  const v = { total: a.total + 1, hit: a.hit + Number(ok), streak: ok ? a.streak + 1 : 0 };
  r.skills = { ...r.skills, [k]: v };
  // Only one step per due day, even when drilling the same character repeatedly.
  if (k === 'write' && (!ok || !r.writeDue || day >= r.writeDue)) {
    const gaps = [1, 2, 4, 7, 16, 30];
    r.step = ok ? Math.min((r.step ?? -1) + 1, gaps.length - 1) : -1;
    r.writeDue = new Date(Date.parse(day) + 86400000 * (gaps[r.step] || 1)).toISOString().slice(0, 10);
  }
}
export const lines = (h, style = 'standard') => makeGuides(h, glyphs[h].medians, style);
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function sample(p) {
  const d = [0];
  for (let i = 1; i < p.length; i++) d.push(d[i - 1] + distance(p[i - 1], p[i]));
  const len = d.at(-1);
  let j = 1;
  const points = Array.from({ length: 13 }, (_, i) => {
    const pos = (i * len) / 12;
    while (j < d.length - 1 && d[j] < pos) j++;
    const t = (pos - d[j - 1]) / (d[j] - d[j - 1] || 1);
    return p[j - 1].map((x, k) => x + t * (p[j][k] - x));
  });
  return { len, points };
}
function error(a, b) {
  return a.reduce((s, p, i) => s + distance(p, b[i]), 0) / a.length;
}
export function strokeJudge(refs) {
  const models = refs.map(sample);
  return (stroke, i) => {
    if (i >= models.length) return { i, why: 'มีขีดเกิน' };
    if (!stroke || stroke.length < 2) return { i, why: 'ยังขาดขีด' };
    const a = sample(stroke),
      b = models[i],
      e = error(a.points, b.points);
    if (error([...a.points].reverse(), b.points) + 15 < e) return { i, why: 'ลากกลับทิศ' };
    if (models.some((r, j) => j !== i && error(a.points, r.points) + 24 < e))
      return { i, why: 'ดูตำแหน่งและลำดับขีด' };
    if (a.len < b.len * 0.51 || a.len > b.len * 1.75) return { i, why: 'ปรับความยาวขีด' };
    if (
      e > Math.min(132, 65 + b.len * 0.12) ||
      distance(a.points[0], b.points[0]) > 180 ||
      distance(a.points.at(-1), b.points.at(-1)) > 180
    )
      return { i, why: 'ปรับตำแหน่งหรือรูปขีด' };

    return null;
  };
}
export function check(h, ink, style = 'standard') {
  const refs = lines(h, style),
    judge = strokeJudge(refs);
  for (let i = 0; i < Math.max(ink.length, refs.length); i++) {
    const issue = judge(ink[i], i);
    if (issue) return issue.i >= refs.length ? { ...issue, i: refs.length - 1 } : issue;
  }
  return null;
}
export const sentences = {
  一: '我有一本书',
  二: '我有二十块钱',
  三: '我住了三天',
  四: '我买了四个苹果',
  五: '现在五点了',
  六: '我六点起床',
  七: '七月很热',
  八: '我八点上课',
  九: '九月开学',
  十: '这本书十块钱',
  日: '今天是我的生日',
  月: '一月很冷',
  明: '明天见',
  木: '这是木头',
  林: '我们去树林里玩',
  森: '森林里有小鸟',
  水: '我想喝水',
  火: '我坐火车去北京',
  山: '我们去爬山吧',
  雨: '外面下雨了',
  人: '他是中国人',
  我: '我是泰国人',
  你: '你好吗',
  他: '他是老师',
  女: '她是我的女儿',
  子: '我有一个儿子',
  好: '今天天气很好',
  妈: '妈妈回家了',
  爸: '爸爸去上班',
  家: '我想回家',
  口: '这个城市人口很多',
  目: '目前我在北京',
  手: '我的手机在哪儿',
  心: '我很开心',
  看: '她在看书',
  听: '我喜欢听音乐',
  想: '我想你了',
  休: '请休息一下',
  友: '他是我的朋友',
  爱: '我爱你',
  吃: '你吃饭了吗',
  喝: '我想喝茶',
  茶: '我喜欢奶茶',
  米: '我要一碗米饭',
  菜: '我喜欢中国菜',
  钱: '这个多少钱',
  买: '我去买东西',
  卖: '他在卖水果',
  热: '今天很热',
  冷: '外面很冷',
  去: '我要去学校',
  来: '请你过来',
  回: '我回来了',
  车: '我坐出租车',
  电: '我有一台电脑',
  是: '我是学生',
  不: '我不喝咖啡',
  有: '我有一个问题',
  安: '这里很安全',
  国: '我住在中国',
  话: '我给你打电话',
  说: '我会说中文',
  请: '请问现在几点',
  谢: '谢谢你的帮助',
  学: '我在学习中文',
  生: '他是学生',
  老: '老师早',
  师: '她是我的老师',
  书: '我在看书',
  字: '我会写汉字',
  大: '他在大学学习',
  太: '这太贵了',
  天: '今天天气很好',
  小: '这只猫很小',
  多: '这里人很多',
  少: '请给我少放点冰',
  上: '我去上班',
  下: '请坐下',
  左: '银行在左边',
  右: '车站在右边',
};

export function hasMastery(r) {
  return r?.step >= 2 && ['read', 'meaning', 'write'].every((k) => score(r, k) >= 80);
}

export function metrics(h, ink, style = 'standard') {
  const refs = lines(h, style).map(sample),
    actual = ink.map((p) => (p.length > 1 ? sample(p) : null));
  const center = (p) => p.points.reduce((s, [x, y]) => [s[0] + x / 13, s[1] + y / 13], [0, 0]);
  const delta = (a, b) => a.map((x, i) => x - b[i]);
  const scores = refs.map((b, i) => {
    const a = actual[i];
    if (!a) return [0, 0, 0, 0, 0];
    const e = error(a.points, b.points);
    const good = error([...a.points].reverse(), b.points) >= e;
    const diff = delta(center(a), center(b));
    const gap = actual[i - 1] ? delta(diff, delta(center(actual[i - 1]), center(refs[i - 1]))) : diff;
    return [
      refs.some((r) => error(a.points, r.points) + 15 < e) ? 0 : 1,
      +good,
      Math.min(a.len, b.len) / Math.max(a.len, b.len),
      Math.max(0, 1 - Math.hypot(...gap) / 240),
      Math.max(0, 1 - Math.hypot(...diff) / 260),
    ];
  });
  const values = ['ลำดับ', 'ทิศทาง', 'ความยาว', 'ระยะห่าง', 'สมดุล'].map((name, k) => [
    name,
    Math.round((100 * scores.reduce((s, v) => s + v[k], 0)) / Math.max(ink.length, refs.length)),
  ]);
  const issue = check(h, ink, style);
  const i =
    issue?.i ??
    scores
      .map((v) => v.reduce((a, b) => a + b))
      .reduce((best, s, j, arr) => (s < arr[best] ? j : best), 0);
  const p = actual[i],
    q = refs[i];
  let hint = issue?.why || 'ตำแหน่งใกล้เคียงต้นแบบ';
  if (p && (!issue || issue.why.startsWith('ปรับ'))) {
    const [x, y] = delta(center(p), center(q));
    if (Math.abs(p.len / q.len - 1) > 0.16) hint = p.len > q.len ? 'ลดความยาวลง' : 'ลากให้ยาวขึ้น';
    else if (Math.max(Math.abs(x), Math.abs(y)) > 30)
      hint =
        'เลื่อน' + (Math.abs(x) > Math.abs(y) ? (x > 0 ? 'ไปทางซ้าย' : 'ไปทางขวา') : y > 0 ? 'ขึ้น' : 'ลง');
  }
  return { values, i, hint };
}
export function heat(r, day) {
  if (!r) return 'new';
  if (r.skills?.write?.streak === 0 || r.step === -1) return 'weak';
  if (score(r, 'read') >= 70 && (score(r, 'write') ?? 0) < 70) return 'gap';
  if (r.writeDue <= day) return 'due';
  return hasMastery(r) ? 'solid' : r.wrongCount > r.correctCount ? 'weak' : 'due';
}
export function trainingDay(prev, today, h, skill, ok) {
  const t = { ...prev },
    day = t.day === today;
  if (!day) {
    t.chain = t.last === new Date(Date.parse(today) - 86400000).toISOString().slice(0, 10) ? t.chain : 0;
    Object.assign(t, { day: today, checks: 0, correct: 0, writing: 0 });
  }
  t.checks++;
  if (ok) t.correct++;
  if (ok && ['trace', 'write'].includes(skill)) {
    t.writing++;
    if (t.last !== today) {
      t.last = today;
      t.chain = (t.chain || 0) + 1;
    }
  }
  return t;
}
