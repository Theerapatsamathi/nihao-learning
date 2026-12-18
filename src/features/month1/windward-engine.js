import { WINDWARD_WORD_BY_ID, WINDWARD_WORDS, WINDWARD_PHRASES, WINDWARD_REGIONS, WINDWARD_DECOR, WINDWARD_EVENTS } from './windward-content.js';
import { computeNextFsrs } from '../../modules/srs-sm2.js';

export const windwardDay = (now = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(now));
export function windwardWeek(now = Date.now()) {
  const date = new Date(`${windwardDay(now)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  return date.toISOString().slice(0, 10);
}
const finite = value => Math.max(0, Number.isFinite(Number(value)) ? Number(value) : 0);
const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
export function normalizeWindward(raw = {}, legacy = {}) {
  const state = { ...legacy, ...raw };
  state.version = 3;
  state.region = WINDWARD_REGIONS.some(r => r.id === state.region) ? state.region : 'village';
  state.mode = ['story', 'voice', 'dungeon', 'quiet'].includes(state.mode) ? state.mode : 'story';
  state.collection = Object.fromEntries(Object.entries(object(state.collection)).filter(([id]) => WINDWARD_WORD_BY_ID.has(id)).map(([id, value]) => [id, { ...object(value), seen: true }]));
  for (const id of Array.isArray(legacy.discoveries) ? legacy.discoveries : []) {
    const key = `en:windward:${id}`;
    if (WINDWARD_WORD_BY_ID.has(key) && !state.collection[key]) state.collection[key] = { seen: true, discoveredAt: 0, imported: true };
  }
  for (const key of ['rewards', 'regionCleared', 'wins', 'npcDone', 'bestiary', 'daily', 'wordLinks']) state[key] = object(state[key]);
  state.coins = finite(state.coins);
  state.companionXp = finite(state.companionXp);
  state.steps = finite(state.steps);
  state.runCounter = finite(state.runCounter);
  state.decor = [...new Set((Array.isArray(state.decor) ? state.decor : []).filter(id => WINDWARD_DECOR.some(item => item.id === id)))];
  state.equipped = [...new Set((Array.isArray(state.equipped) ? state.equipped : []).filter(id => state.decor.includes(id)))];
  if (!['near', 'high', 'overview'].includes(state.cameraMode)) state.cameraMode = 'high';
  if (state.run && (!Array.isArray(state.run.questions) || !state.run.questions.length || !state.run.questions.every(q => WINDWARD_WORD_BY_ID.has(q.wordId)) || state.run.index >= state.run.questions.length)) state.run = null;
  state.randomEncounters = state.randomEncounters !== false;
  // Legacy inn rewards were already paid before the new reward ledger existed.
  if (legacy.room || state.room) state.rewards['legacy-inn'] = true;
  return state;
}

function daily(state, now) {
  const key = windwardDay(now);
  state.daily[key] ||= { found: 0, wins: 0, spoken: 0, uses: 0, earned: 0 };
  // Keep a bounded month of daily counters; permanent reward keys remain separate.
  for (const old of Object.keys(state.daily).sort().slice(0, -35)) delete state.daily[old];
  return state.daily[key];
}
export function awardWindward(state, key, xp, coins = 0) {
  if (state.rewards[key]) return { xp: 0, coins: 0 };
  state.rewards[key] = true;
  state.coins += coins;
  state.companionXp += xp;
  return { xp, coins };
}
export function collectWindwardWord(state, id, now = Date.now()) {
  if (!WINDWARD_WORD_BY_ID.has(id) || state.collection[id]) return false;
  state.collection[id] = { seen: true, discoveredAt: now, attempts: [], nextDue: windwardDay(now) };
  daily(state, now).found++;
  return true;
}
export function windwardMastery(entry = {}) {
  return { seen: Boolean(entry.seen), meaning: finite(entry.meaning) > 0, recall: finite(entry.recall) > 0, spoken: finite(entry.spoken) > 0, use: finite(entry.use) > 0 };
}
export function getWindwardProgress(state, region = state.region) {
  const found = WINDWARD_WORDS.filter(word => word.region === region && state.collection[word.id]).length;
  const wins = finite(state.wins[region]);
  const npc = Boolean(state.npcDone[region]);
  return { found, wins, npc, bossReady: found >= 8 && wins >= 3 && npc, cleared: Boolean(state.regionCleared[region]) };
}
export function isWindwardRegionOpen(state, id) {
  if (id === 'sanctuary') return Boolean(state.phase3?.crafted?.canoe || state.regionCleared.city);
  if (id === 'forest' && state.rpg?.chapter?.accepted === true) return true;
  const index = WINDWARD_REGIONS.findIndex(region => region.id === id);
  return index === 0 || (index > 0 && Boolean(state.regionCleared[WINDWARD_REGIONS[index - 1].id]));
}
export function windwardDue(state, now = Date.now()) {
  const today = windwardDay(now);
  return Object.entries(state.collection).filter(([, entry]) => !entry.nextDue || entry.nextDue <= today).map(([id]) => id);
}
export function selectWindwardReview(state, count = 8, now = Date.now()) {
  const ids = Object.keys(state.collection), today = windwardDay(now);
  const due = ids.filter(id => (state.collection[id].failures || 0) > 0 || (state.collection[id].srs?.reviews && state.collection[id].nextDue <= today))
    .sort((a, b) => (state.collection[b].failures || 0) - (state.collection[a].failures || 0) || String(state.collection[a].nextDue).localeCompare(String(state.collection[b].nextDue)));
  const fresh = ids.filter(id => !state.collection[id].srs?.reviews).sort((a, b) => finite(state.collection[b].discoveredAt) - finite(state.collection[a].discoveredAt));
  const familiar = ids.filter(id => !due.includes(id) && !fresh.includes(id));
  const pools = [due, fresh, familiar], pattern = [0, 0, 1, 0, 2, 0, 1, 0], chosen = [];
  for (let i = 0; i < Math.min(count, ids.length); i++) {
    const preferred = pools[pattern[i % pattern.length]];
    const candidate = [...preferred, ...due, ...fresh, ...familiar].find(id => !chosen.includes(id));
    if (candidate) chosen.push(candidate);
  }
  return chosen;
}
export function normalizeWindwardAnswer(value = '') {
  return String(value).toLowerCase().replace(/[’‘]/g, "'")
    .replace(/\bi'm\b/g, 'i am').replace(/\bi'd\b/g, 'i would').replace(/\bi've\b/g, 'i have').replace(/\bi'll\b/g, 'i will')
    .replace(/\bdon't\b/g, 'do not').replace(/\blet's\b/g, 'let us').replace(/\bcan't\b/g, 'cannot')
    .replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function gradeWindwardAnswer(question, answer, source = 'typed') {
  if (!String(answer || '').trim()) return { passed: false, empty: true, score: 0 };
  if (source === 'choice') return { passed: answer === question.correct, score: answer === question.correct ? 100 : 0 };
  const heard = normalizeWindwardAnswer(answer);
  const accepted = [question.target, ...(question.alternatives || [])].map(normalizeWindwardAnswer);
  // Explicit accepted responses preserve negations and word order; no percentage is invented from merely hearing audio.
  const passed = accepted.includes(heard);
  return { passed, score: passed ? 100 : 0, heard: String(answer).trim() };
}

function optionsFor(word, meaning = true) {
  const bank = WINDWARD_WORDS.filter(item => item.id !== word.id && (meaning ? item.th !== word.th : item.script !== word.script));
  const offset = [...word.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % Math.max(1, bank.length - 4);
  const choices = [word, ...bank.slice(offset, offset + 3)].map(item => ({ id: item.id, label: meaning ? item.th : item.script }));
  const rotation = offset % choices.length;
  return [...choices.slice(rotation), ...choices.slice(0, rotation)];
}
export function makeWindwardQuestion(wordId, skill, quiet = false, region = 'village', turn = 0) {
  let word = WINDWARD_WORD_BY_ID.get(wordId);
  if (!word) throw new Error('Unknown Windward word');
  if (skill === 'roleplay') word = WINDWARD_PHRASES.filter(item => item.region === region)[turn % 10];
  const target = skill === 'sentence' ? word.example : word.script;
  const choices = word.kind === 'phrase'
    ? [word, ...WINDWARD_PHRASES.filter(item => item.id !== word.id && item.region === region).slice(0, 3)].map(item => ({ id: item.id, label: item.script }))
    : optionsFor(word, skill !== 'recall');
  // Rotate phrase choices as well; the first choice is never a fixed answer position.
  if (word.kind === 'phrase') choices.push(...choices.splice(0, (turn + 1) % choices.length));
  return { wordId: word.id, skill, target, alternatives: skill === 'roleplay' ? word.alternatives : [], prompt: skill === 'roleplay' ? word.prompt : skill === 'recall' ? word.th : skill === 'listen' ? 'ฟังเสียง แล้วเลือกความหมายที่ตรงกัน' : skill === 'sentence' ? 'ฟังแล้วพูดประโยคให้ครบ' : 'ฟังต้นแบบ แล้วพูดตาม', choices, correct: word.id, quiet };
}
export function startWindwardBattle(state, kind = 'echo', { scope = 'monster', now = Date.now() } = {}) {
  if (state.phase3?.challenge) return null;
  if (state.run) return state.run;
  if (scope === 'boss' && !getWindwardProgress(state).bossReady) return null;
  const known = Object.keys(state.collection);
  if (!known.length) return null;
  const region = state.region, quiet = state.mode === 'quiet';
  const boss = kind === 'boss';
  const count = boss ? 5 : state.mode === 'dungeon' && scope === 'monster' ? 8 : ['event','chest','secret'].includes(scope) ? 1 : 3;
  const selected = selectWindwardReview(state, count, now);
  const local = known.filter(id => WINDWARD_WORD_BY_ID.get(id)?.region === region);
  const pool = state.mode === 'dungeon' || kind === 'shadow' || scope === 'weekly' ? selected : local.length ? local : selected;
  const skills = boss ? ['echo', 'recall', 'listen', 'sentence', 'roleplay']
    : scope === 'npc' || scope === 'event' ? ['roleplay'] : state.mode === 'voice' ? ['echo', 'recall', 'sentence']
      : state.mode === 'dungeon' ? ['recall', 'listen', 'recall', 'sentence']
        : [{ echo: 'echo', memory: 'recall', bat: 'listen', golem: 'sentence', fox: 'roleplay', shadow: 'recall' }[kind] || 'echo'];
  const questions = Array.from({ length: count }, (_, i) => makeWindwardQuestion(pool[(i + state.runCounter) % pool.length], skills[i % skills.length], quiet, region, i));
  if (scope === 'chest') questions[0] = { ...makeWindwardQuestion('en:windward:east', 'listen', true), prompt: 'คำใบ้: The treasure is east of the bridge. สมบัติอยู่ที่ไหน?', target: 'The treasure is east of the bridge.', choices: [{ id: 'west', label: 'ฝั่งตะวันตกของสะพาน' }, { id: 'north', label: 'ทางเหนือของโรงแรม' }, { id: 'east', label: 'ฝั่งตะวันออกของสะพาน' }, { id: 'south', label: 'ทางใต้ของแปลงผัก' }], correct: 'east' };
  if (scope === 'secret') questions[0] = { ...makeWindwardQuestion('en:windward:behind','listen',true),prompt:'The hidden door is behind the tree. ประตูทางลับซ่อนอยู่ที่ไหน?',target:'The hidden door is behind the tree.',choices:[{id:'beside',label:'ข้างสะพาน'},{id:'behind',label:'หลังต้นไม้'},{id:'under',label:'ใต้เรือ'},{id:'above',label:'เหนือหอคอย'}],correct:'behind' };
  const event = scope === 'event' ? WINDWARD_EVENTS[Number(windwardDay(now).slice(-2)) % WINDWARD_EVENTS.length] : null;
  if(event) questions[0] = { ...makeWindwardQuestion(event.wordId,'sentence',quiet),skill:'roleplay',prompt:event.prompt,alternatives:WINDWARD_WORD_BY_ID.get(event.wordId).alternatives||[] };
  state.runCounter++;
  state.run = { id: `${now}-${state.runCounter}`, region, kind, scope, eventTitle:event?.title, mode: state.mode, index: 0, revision: 0, questions, hinted: false, feedback: null, startedAt: now };
  return state.run;
}

export function submitWindwardAnswer(state, answer, source, { now = Date.now(), expectedRun, expectedIndex, expectedRevision } = {}) {
  const run = state.run;
  if (!run || run.feedback || (expectedRun && expectedRun !== run.id) || (expectedIndex !== undefined && expectedIndex !== run.index) || (expectedRevision !== undefined && expectedRevision !== run.revision)) return null;
  const question = run.questions[run.index];
  if (!['voice', 'typed', 'choice'].includes(source) || (question.quiet && source === 'voice')) return null;
  // Choice buttons exist only in quiet mode or listening questions.
  if (source === 'choice' && !question.quiet && question.skill !== 'listen') return null;
  const grade = gradeWindwardAnswer(question, answer, source);
  if (grade.empty) return { ...grade, ignored: true };
  collectWindwardWord(state, question.wordId, now);
  const entry = state.collection[question.wordId], today = windwardDay(now);
  const evidence = { at: now, skill: question.skill, source, passed: grade.passed, hinted: run.hinted, heard: String(answer).slice(0, 240) };
  entry.attempts = [...(entry.attempts || []), evidence].slice(-20);
  entry.updatedAt = now;
  const independent = !run.hinted;
  if (grade.passed) {
    if (source === 'choice' || question.skill === 'listen') entry.meaning = finite(entry.meaning) + 1;
    if (question.skill === 'listen' && !question.quiet) entry.listening = finite(entry.listening) + 1;
    if (question.skill === 'recall' && source !== 'choice' && independent) entry.recall = finite(entry.recall) + 1;
    if (source === 'voice') { entry.spoken = finite(entry.spoken) + 1; daily(state, now).spoken++; }
    if (['roleplay', 'sentence'].includes(question.skill)) { entry.use = finite(entry.use) + 1; daily(state, now).uses++; }
    if (independent && question.skill !== 'echo') entry.failures = Math.max(0, finite(entry.failures) - 1);
  } else entry.failures = finite(entry.failures) + 1;
  // Shadowing a visible answer cannot postpone recall review as if it had been remembered independently.
  if (!grade.passed || (independent && question.skill !== 'echo' && (entry.srs?.lastReview !== today || entry.nextDue <= today))) {
    entry.srs = computeNextFsrs(entry.srs, grade.passed ? (source === 'choice' ? 'hard' : 'good') : 'again', today, now);
    entry.nextDue = entry.srs.nextDue;
  } else entry.nextDue ||= today;
  let reward = { xp: 0, coins: 0 };
  const day = daily(state, now);
  if (grade.passed && day.earned < 80) {
    reward = awardWindward(state, `practice:${today}:${question.wordId}:${source === 'voice' ? 'voice' : question.skill}`, 2, 1);
    day.earned += reward.xp;
  }
  run.feedback = { ...grade, source, hinted: run.hinted, reward };
  return run.feedback;
}

export function advanceWindwardBattle(state, now = Date.now()) {
  const run = state.run;
  if (!run?.feedback) return null;
  if (!run.feedback.passed) { run.feedback = null; run.revision++; return { retry: true }; }
  run.index++; run.revision++; run.hinted = false; run.feedback = null;
  if (run.index < run.questions.length) return { next: true };
  state.bestiary[run.kind] = finite(state.bestiary[run.kind]) + 1;
  daily(state, now).wins++;
  const scope = run.scope, region = run.region;
  let reward = { xp: 0, coins: 0 }, decoration;
  if (scope === 'boss') {
    state.regionCleared[region] = true;
    reward = awardWindward(state, `boss:${region}`, 40, 30);
    decoration = WINDWARD_DECOR[WINDWARD_REGIONS.findIndex(item => item.id === region)].id;
    if (!state.decor.includes(decoration)) state.decor.push(decoration);
  } else if (scope === 'weekly') reward = awardWindward(state, `weekly:${windwardWeek(now)}`, 30, 20);
  else if (scope === 'npc') { state.npcDone[region] = true; reward = awardWindward(state, `npc:${region}`, 15, 12); }
  else if (scope === 'chest') reward = awardWindward(state, `chest:${region}`, 10, 15);
  else if (scope === 'secret') reward = awardWindward(state, `secret:${region}`, 5, 5);
  else if (scope === 'event') reward = awardWindward(state, `event:${windwardDay(now)}:${region}`, 8, 8);
  else { state.wins[region] = finite(state.wins[region]) + 1; state.slime = finite(state.slime) + 1; }
  state.run = null;
  return { completed: true, scope, region, reward, decoration };
}

export function getWindwardDaily(state, now = Date.now()) {
  const day = daily(state, now), quiet = state.mode === 'quiet';
  return [
    { id: 'found', label: 'ค้นพบคำใหม่ 3 คำ', count: day.found, target: 3 },
    { id: 'wins', label: 'ผ่านการต่อสู้ 1 ครั้ง', count: day.wins, target: 1 },
    { id: quiet ? 'uses' : 'spoken', label: quiet ? 'ฝึกใช้ประโยค 3 ข้อ' : 'พูดสำเร็จ 3 ข้อ', count: quiet ? day.uses : day.spoken, target: 3 }
  ].map(task => ({ ...task, claimed: Boolean(state.rewards[`daily:${windwardDay(now)}:${task.id}`]) }));
}
export function claimWindwardDaily(state, id, now = Date.now()) {
  const task = getWindwardDaily(state, now).find(item => item.id === id);
  if (!task || task.count < task.target) return { xp: 0, coins: 0 };
  return awardWindward(state, `daily:${windwardDay(now)}:${id}`, 8, 5);
}
export function purchaseWindwardDecor(state, id) {
  const item = WINDWARD_DECOR.find(decor => decor.id === id);
  if (!item || state.decor.includes(id) || state.coins < item.price) return false;
  state.coins -= item.price; state.decor.push(id); return true;
}
export function buildWindwardSharedVocabulary(state, packItems = [], existing = {}) {
  const index = new Map(packItems.map(word => [normalizeWindwardAnswer(word.script), word.id]));
  const gameWords = [], learned = new Set(existing.learned || []), reviewState = { ...existing.reviewState };
  for (const [id, entry] of Object.entries(state.collection)) {
    const word = WINDWARD_WORD_BY_ID.get(id);
    if (!word) continue;
    const sharedId = index.get(normalizeWindwardAnswer(word.script)) || id;
    state.wordLinks[id] = sharedId;
    gameWords.push({ ...word, id: sharedId, windwardId: id });
    // Discovery is not mastery; keep seen words visible without marking them learned.
    if (entry.meaning || entry.recall || entry.use) learned.add(sharedId);
    reviewState[sharedId] = { ...entry, windwardId: id };
  }
  return { gameWords, learned: [...learned], reviewState };
}
