import './hanzi-foundation.css';
import { chapters, directory, topics, vocab, strokes } from './hanzi-foundation-data.js';
import extra from './hanzi-foundation-strokes.json' with { type: 'json' };
import { glyphs, lines, check } from './hanzi-memory.js';
import { modal, exercise, surface, svg, path, guide, shuffle } from './hanzi-lab.js';
import { preferences, saveFlow, saveAutoSpeak, playComboChime } from './hanzi-controls.js';
import { bank, loadInk } from './hanzi-academy.js';

for (const [k, g] of Object.entries(extra)) if (k !== 'notice' && !glyphs[k]) glyphs[k] = g;
for (const s of strokes) glyphs[s.hz] = { medians: [s.points.map(([x, y]) => [x, 900 - y])] };
const button = (id, text, main = false) =>
  `<button type="button" data-found="${id}" class="${main ? 'btn-primary' : 'btn-secondary'} m1-mini-btn">${text}</button>`;
const title = (c) => c.sound || c.hz;
const display = (c) => (c.points ? svg(path(c.points, 'currentColor', 68)) : c.hz);
const picture = ['🔢', '👪', '🖐️', '🌿', '📅', '🎨', '🍚', '🏃', '⚖️', '🏠'];
const hues = [
  '',
  '#e0544e',
  '#f8cc35',
  '#3778c9',
  '#2d9e61',
  '#fff',
  '#242424',
  '#aaa',
  '#fea5bb',
  '#aa65dc',
  '#ef8c22',
  '#895535',
  '#d5aa39',
  '#bac6cf',
  '#30374d',
];
const on = (el, k, f) => {
  const target = el.querySelector(`[data-found="${k}"]`);
  if (target) target.onclick = f;
};
const count = (done, i) => chapters[i][2].filter((_, j) => done[i + '-' + j]).length;
const rootNote = (c) =>
  ({
    肉: '月 ในคำเกี่ยวกับร่างกายมักมาจาก 肉 เช่น 腿',
    月: '月 ใน 明 หมายถึงดวงจันทร์ ส่วน 月 ใน 腿 มาจาก 肉',
    邑: '阝 อยู่ด้านขวา มักเกี่ยวกับเมืองหรือสถานที่',
    阜: '阝 อยู่ด้านซ้าย เดิมสื่อถึงเนินดิน',
    玉: 'เมื่อเป็นส่วนประกอบด้านซ้ายมักเขียน 王',
    大: 'ลองหาส่วนที่เหมือน 大 ในตัวอย่างด้านล่าง',
  })[c.hz] || 'สังเกตส่วนที่ซ้ำกันในตัวอย่าง บางตัวใช้เป็นส่วนประกอบโดยไม่ได้บอกความหมายโดยตรง';
const total = chapters.reduce((sum, x) => sum + x[2].length, 0);
const allVocabFlat = vocab.flat();
function relatedCompounds(hz) {
  if (!hz || hz.length !== 1 || !/^[一-龥]$/.test(hz)) return [];
  const seen = new Set();
  const out = [];
  for (const w of allVocabFlat) {
    if (w.hz.length > 1 && w.hz.includes(hz) && !seen.has(w.hz)) {
      seen.add(w.hz);
      out.push(w);
      if (out.length >= 4) break;
    }
  }
  return out;
}
const blitzBestKey = 'nihao.hanzi.blitz.best.v1';
const getBlitzBest = () => {
  try {
    return Number(localStorage.getItem(blitzBestKey)) || 0;
  } catch {
    return 0;
  }
};
const saveBlitzBest = (score) => {
  try {
    const best = Math.max(getBlitzBest(), score);
    localStorage.setItem(blitzBestKey, String(best));
    return best;
  } catch {
    return score;
  }
};
const flowPrefKey = 'nihao.hanzi.foundation.v1';
const mixPrefKey = 'nihao.hanzi.mix.v1';
function loadMixPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(mixPrefKey));
    if (p)
      return {
        source: ['chapter', 'learned', 'weak', 'single'].includes(p.source) ? p.source : 'chapter',
        guide: ['trace', 'faint', 'blind', 'ladder', 'dictation'].includes(p.guide)
          ? p.guide
          : 'ladder',
        blank: Boolean(p.blank),
        length: [0, 5, 10, 20].includes(p.length) ? p.length : 0,
      };
  } catch {}
  return { source: 'chapter', guide: 'ladder', blank: false, length: 0 };
}
function saveMixPrefs(p) {
  try {
    localStorage.setItem(mixPrefKey, JSON.stringify(p));
  } catch {}
}
function loadFlowPrefs() {
  try {
    const p = JSON.parse(localStorage.getItem(flowPrefKey));
    if (p)
      return {
        padMode: ['trace', 'blind', 'demo'].includes(p.padMode) ? p.padMode : 'trace',
        reps: p.reps === 'drill' ? 'drill' : 'once',
      };
  } catch {}
  return { padMode: 'trace', reps: 'once' };
}
function saveFlowPrefs(p) {
  try {
    localStorage.setItem(flowPrefKey, JSON.stringify({ padMode: p.padMode, reps: p.reps }));
  } catch {}
}
export function foundation(core, root, save, go) {
  const get = () => core.getExt('hanziFoundation', 'zh') || {};
  const put = (data) =>
    core.setExt('hanziFoundation', data, { course: 'zh', reason: 'hanzi-foundation' });
  let chapter = get().chapter || 0,
    idx = get().positions?.[chapter] || 0;
  const flowPrefs = loadFlowPrefs();
  let padMode = flowPrefs.padMode;
  let repsMode = flowPrefs.reps;
  let lastSpokenKey = '';
  let inlineTimer = null;
  const clearInlineTimer = () => {
    if (inlineTimer !== null) {
      clearTimeout(inlineTimer);
      inlineTimer = null;
    }
  };
  let lookup;
  const lex = () =>
    (lookup ??= bank()
      .then((a) => new Map(a.map((c) => [c.hz, c])))
      .catch((e) => {
        lookup = null;
        throw e;
      }));
  const study = (i, j = get().positions?.[i] || 0) => {
    clearInlineTimer();
    chapter = i;
    idx = j;
    put({ chapter, positions: { ...get().positions, [i]: j } });
    render();
  };
  function mark(i, j) {
    const key = i + '-' + j;
    if (!get().done?.[key]) put({ done: { ...get().done, [key]: true } });
  }
  async function prepare(hz) {
    const chars = strokes.some((s) => s.hz === hz) ? [hz] : [...hz];
    if (chars.some((h) => !glyphs[h])) {
      const map = await lex();
      await loadInk(chars.filter((h) => !glyphs[h]).map((h) => map.get(h)));
    }
    return chars;
  }
  function recordWriting(i, j, c, h, skill, ok) {
    if (!c.points && /^[一-龥]$/.test(h)) save(h, skill, ok);
    const key = i + '-' + j,
      previous = get().writing?.[key] || { tries: 0, hits: 0 };
    put({
      writing: {
        ...get().writing,
        [key]: { tries: previous.tries + 1, hits: previous.hits + Number(ok) },
      },
    });
  }
  function stagesFor(blind) {
    if (repsMode === 'drill') return blind ? [0, 2, 2] : [0, 0, 2];
    return [blind ? 2 : 0];
  }
  async function practiceBatch(list, startIndex, blind = false, customTitle = '') {
    const i = chapter;
    try {
      const charLists = await Promise.all(list.map((item) => prepare(item.variant || item.hz)));
      if (!root.isConnected || i !== chapter) return;
      const map = lookup ? await lookup : null;
      const stages = stagesFor(blind);
      const queue = [];
      const itemTotals = new Map();
      const itemHits = new Map();
      list.forEach((c, offset) => {
        const itemIndex = startIndex + offset;
        const chars = charLists[offset];
        const sound = c.sound || c.hz;
        let countForItem = 0;
        for (const stage of stages) {
          chars.forEach((h, k) => {
            const entry = map?.get(h);
            queue.push({
              c: {
                hz: h,
                label: c.points ? c.sound : h,
                py: chars.length === 1 ? c.py : c.py.split(' ')[k] || entry?.py || '',
                th: chars.length > 1 ? (stage >= 2 ? 'ความหมายรวม · ' : c.hz + ' · ') + c.th : c.th,
                ex: c.hz,
                sound,
              },
              stage,
              m: 1,
              style: c.points ? 'standard' : preferences().style,
              itemIndex,
              itemCard: c,
            });
            countForItem++;
          });
        }
        itemTotals.set(itemIndex, countForItem);
        itemHits.set(itemIndex, 0);
      });
      let lastCompletedIndex = idx;
      let currentQueueIdx = 0;
      const record = (h, skill, ok) => {
        const q = queue[currentQueueIdx];
        if (!q) return;
        recordWriting(i, q.itemIndex, q.itemCard, h, skill, ok);
        if (ok) {
          const nextHits = (itemHits.get(q.itemIndex) || 0) + 1;
          itemHits.set(q.itemIndex, nextHits);
          if (nextHits >= itemTotals.get(q.itemIndex)) {
            mark(i, q.itemIndex);
            lastCompletedIndex = Math.max(lastCompletedIndex, q.itemIndex);
          }
        }
      };
      const label =
        customTitle ||
        (blind ? 'เขียนเองต่อเนื่อง' : 'คัดต่อเนื่อง') +
          (list.length > 1 ? ` (${list.length} รายการ)` : '');
      exercise(
        core,
        modal(root.parentElement),
        record,
        queue,
        label,
        () => {
          const items = chapters[i][2];
          const nextPos = Math.min(items.length - 1, lastCompletedIndex + (list.length > 1 ? 0 : 1));
          if (lastCompletedIndex >= startIndex && nextPos !== idx) study(i, nextPos);
          else render();
        },
        '#163352',
        true,
        (nextQIdx) => {
          currentQueueIdx = nextQIdx;
        },
      );
    } catch (error) {
      console.error(error);
      core.showToast?.('โหลดเส้นขีดไม่สำเร็จ ลองอีกครั้ง');
    }
  }
  function collectMixPool(source) {
    const done = get().done || {};
    const writing = get().writing || {};
    const items = chapters[chapter][2];
    if (source === 'single') return [{ ch: chapter, j: idx, c: items[idx] }];
    if (source === 'learned') {
      const out = [];
      chapters.forEach(([, , list], ch) =>
        list.forEach((c, j) => {
          if (done[ch + '-' + j]) out.push({ ch, j, c });
        }),
      );
      return out;
    }
    if (source === 'weak') {
      const scored = [];
      chapters.forEach(([, , list], ch) =>
        list.forEach((c, j) => {
          const w = writing[ch + '-' + j];
          if (w && w.tries > w.hits) {
            scored.push({ ch, j, c, misses: w.tries - w.hits, rate: w.hits / w.tries });
          }
        }),
      );
      scored.sort((a, b) => b.misses - a.misses || a.rate - b.rate);
      if (scored.length) return scored;
      return items
        .map((c, j) => ({ ch: chapter, j, c }))
        .filter(({ j }) => !done[chapter + '-' + j]);
    }
    return items.map((c, j) => ({ ch: chapter, j, c }));
  }
  async function startMix(cfg) {
    let rawPool = collectMixPool(cfg.source);
    if (!rawPool.length) rawPool = collectMixPool('chapter');
    const selectedPool =
      cfg.source === 'single'
        ? rawPool
        : rawPool.length > 32
          ? shuffle(rawPool).slice(0, 32)
          : rawPool;
    try {
      const charLists = await Promise.all(
        selectedPool.map((item) => prepare(item.c.variant || item.c.hz)),
      );
      if (!root.isConnected) return;
      const map = lookup ? await lookup : null;
      const prepared = selectedPool.map((item, k) => ({ ...item, chars: charLists[k] }));
      const grid = cfg.blank ? 3 : preferences().grid === 3 ? 0 : preferences().grid;
      const endless = cfg.length === 0;
      let stepNo = 0;
      const stageFor = (n, totalLen) => {
        if (cfg.guide === 'trace') return 0;
        if (cfg.guide === 'faint') return 1;
        if (cfg.guide === 'blind' || cfg.guide === 'dictation') return 2;
        if (cfg.source === 'single' && !endless && totalLen > 2) {
          const r = n / totalLen;
          return r < 0.34 ? 0 : r < 0.67 ? 1 : 2;
        }
        return n % 3;
      };
      const toEntries = (entry, stage) => {
        const c = entry.c;
        const sound = c.sound || c.hz;
        return entry.chars.map((h, k) => {
          const lexEntry = map?.get(h);
          return {
            c: {
              hz: h,
              label: c.points ? c.sound : h,
              py: entry.chars.length === 1 ? c.py : c.py.split(' ')[k] || lexEntry?.py || '',
              th:
                entry.chars.length > 1
                  ? (stage >= 2 ? 'ความหมายรวม · ' : c.hz + ' · ') + c.th
                  : c.th,
              ex: c.hz,
              sound,
            },
            stage,
            dictation: cfg.guide === 'dictation',
            m: 1,
            grid,
            style: c.points ? 'standard' : preferences().style,
            ch: entry.ch,
            j: entry.j,
            itemCard: c,
          };
        });
      };
      const buildChunk = (count, missedSet) => {
        const out = [];
        for (let n = 0; n < count; n++) {
          let pick;
          if (cfg.source === 'single') {
            pick = prepared[0];
          } else {
            const missedItems =
              missedSet && missedSet.size
                ? prepared.filter((p) => p.chars.some((h) => missedSet.has(h)))
                : [];
            const useMissed = missedItems.length && Math.random() < 0.4;
            const bag = useMissed ? missedItems : prepared;
            pick = bag[Math.floor(Math.random() * bag.length)];
          }
          const st = stageFor(stepNo, endless ? 0 : count);
          stepNo++;
          out.push(...toEntries(pick, st));
        }
        return out;
      };
      const initialCount = endless ? 12 : cfg.length;
      const queue = buildChunk(initialCount, null);
      let currentQueueIdx = 0;
      const record = (h, skill, ok) => {
        const q = queue[currentQueueIdx];
        if (!q) return;
        recordWriting(q.ch, q.j, q.itemCard, h, skill, ok);
        if (ok) mark(q.ch, q.j);
      };
      const sourceLabel = {
        chapter: '🎲 สุ่มบทนี้',
        learned: '📚 ทวนที่เรียนแล้ว',
        weak: '🔥 เน้นตัวที่ชอบผิด',
        single: `🔁 ย้ำตัว ${prepared[0].c.sound || prepared[0].c.hz}`,
      }[cfg.source];
      exercise(
        core,
        modal(root.parentElement),
        record,
        queue,
        sourceLabel,
        () => render(),
        '#163352',
        true,
        (nextQIdx) => {
          currentQueueIdx = nextQIdx;
        },
        {
          endless,
          refill: endless ? (missedSet) => buildChunk(8, missedSet) : null,
        },
      );
    } catch (error) {
      console.error(error);
      core.showToast?.('โหลดเส้นขีดไม่สำเร็จ ลองอีกครั้ง');
    }
  }
  function openMixDialog() {
    const cfg = loadMixPrefs();
    const cur = chapters[chapter][2][idx];
    const learnedCount = collectMixPool('learned').length;
    const weakCount = collectMixPool('weak').length;
    const d = modal(root.parentElement);
    d.classList.add('hf-dialog', 'hf-mix-dialog');
    const renderModal = () => {
      const lengths =
        cfg.source === 'single'
          ? [
              [5, '5 รอบ'],
              [10, '10 รอบ'],
              [20, '20 รอบ'],
              [0, '♾️ ไหลไปเรื่อยๆ'],
            ]
          : [
              [10, '10 ตัว'],
              [20, '20 ตัว'],
              [0, '♾️ ไหลไปเรื่อยๆ'],
            ];
      if (!lengths.some(([v]) => v === cfg.length)) cfg.length = lengths[lengths.length - 1][0];
      d.innerHTML = `<div class="hf-row"><h3>🎲 สุ่มคัดไหลยาว</h3>${button('close', 'ปิด')}</div>
 <div class="hf-mix-group"><strong>แหล่งคำที่จะคัด</strong><div class="hf-mix-grid">
  <button type="button" data-mix-source="chapter" aria-pressed="${cfg.source === 'chapter'}">🎲 สุ่มบทนี้ (${chapters[chapter][2].length})</button>
  <button type="button" data-mix-source="learned" aria-pressed="${cfg.source === 'learned'}">📚 ที่เรียนแล้ว (${learnedCount})</button>
  <button type="button" data-mix-source="weak" aria-pressed="${cfg.source === 'weak'}">🔥 ตัวที่ชอบผิด (${weakCount})</button>
  <button type="button" data-mix-source="single" aria-pressed="${cfg.source === 'single'}">🔁 ย้ำคำนี้ (${cur.points ? cur.sound : cur.hz})</button>
 </div></div>
 <div class="hf-mix-group"><strong>เส้นต้นแบบ</strong><div class="hf-mix-grid">
  <button type="button" data-mix-guide="trace" aria-pressed="${cfg.guide === 'trace'}">คัดตาม</button>
  <button type="button" data-mix-guide="faint" aria-pressed="${cfg.guide === 'faint'}">ลายน้ำจาง</button>
  <button type="button" data-mix-guide="blind" aria-pressed="${cfg.guide === 'blind'}">ปิดต้นแบบ</button>
  <button type="button" data-mix-guide="ladder" aria-pressed="${cfg.guide === 'ladder'}">ไล่ระดับ</button>
  <button type="button" data-mix-guide="dictation" aria-pressed="${cfg.guide === 'dictation'}" style="grid-column:span 2">🎧 ฟังเสียงอย่างเดียวแล้วเขียน (Dictation)</button>
 </div></div>
 <div class="hf-mix-group"><strong>เส้นประตาราง</strong><div class="hf-mix-grid cols-2">
  <button type="button" data-mix-blank="0" aria-pressed="${!cfg.blank}">เปิดเส้นตาราง</button>
  <button type="button" data-mix-blank="1" aria-pressed="${cfg.blank}">ปิดเส้นประ (กระดาษเปล่า)</button>
 </div></div>
 <div class="hf-mix-group"><strong>ความยาว</strong><div class="hf-mix-grid">
  ${lengths.map(([v, label]) => `<button type="button" data-mix-len="${v}" aria-pressed="${cfg.length === v}">${label}</button>`).join('')}
 </div></div>
 <div class="hf-row hf-mix-go">${button('start-mix', '▶ เริ่มคัดเลย', true)}</div>`;
      on(d, 'close', () => d.close());
      d.querySelectorAll('[data-mix-source]').forEach((b) => {
        b.onclick = () => {
          cfg.source = b.dataset.mixSource;
          saveMixPrefs(cfg);
          renderModal();
        };
      });
      d.querySelectorAll('[data-mix-guide]').forEach((b) => {
        b.onclick = () => {
          cfg.guide = b.dataset.mixGuide;
          saveMixPrefs(cfg);
          renderModal();
        };
      });
      d.querySelectorAll('[data-mix-blank]').forEach((b) => {
        b.onclick = () => {
          cfg.blank = b.dataset.mixBlank === '1';
          saveMixPrefs(cfg);
          renderModal();
        };
      });
      d.querySelectorAll('[data-mix-len]').forEach((b) => {
        b.onclick = () => {
          cfg.length = Number(b.dataset.mixLen);
          saveMixPrefs(cfg);
          renderModal();
        };
      });
      on(d, 'start-mix', () => {
        saveMixPrefs(cfg);
        d.close();
        startMix(cfg);
      });
    };
    renderModal();
  }
  function render() {
    clearInlineTimer();
    const [name, desc, items] = chapters[chapter],
      c = items[idx],
      done = get().done || {},
      key = chapter + '-' + idx;
    const written = get().writing?.[key],
      completed = Object.keys(done).length;
    const activeText = c.variant || c.hz;
    const isWord = chapter === 5;
    const topicStart = isWord ? vocab.slice(0, c.topic).flat().length : 0;
    const part = isWord ? vocab[c.topic] : items;
    const hint = c.note || (chapter === 2 ? rootNote(c) : 'ฟังเสียงทั้งคำ แล้วลองเขียนทีละตัวจากซ้ายไปขวา');
    const batchSize = items.length <= 15 ? items.length - idx : Math.min(10, items.length - idx);
    const batchItems = items.slice(idx, idx + batchSize);
    const batchLabel =
      items.length <= 15 && idx === 0
        ? `ทั้งบท (${batchSize} ตัว)`
        : batchSize > 1
          ? `ต่อเนื่อง ${batchSize} ตัว`
          : 'ตัวนี้';
    const compounds = !c.points ? relatedCompounds(c.hz) : [];
    const bestBlitz = getBlitzBest();
    root.innerHTML = `<div class="hf-head"><div><strong>ระดับ 0 · ปูพื้นฐานจากศูนย์</strong><small>เขียนลงช่องซ้ายได้เลย ผ่านแล้วไหลไปตัวถัดไปอัตโนมัติ</small></div><div class="hf-row">${button('sprint3', '🚀 ซ้อมด่วน 3 นาที', true)}${button('blitz60', `⚡ 60 วิ${bestBlitz ? ` (${bestBlitz})` : ''}`)}<div><b>${completed} / ${total} รายการ</b><progress max="${total}" value="${completed}"></progress></div></div></div>
 <div class="hf-layout"><nav aria-label="บทเรียนพื้นฐาน">${chapters.map(([t, , a], i) => `<button type="button" data-chapter="${i}" aria-current="${chapter === i ? 'step' : 'false'}"><span>${i + 1}</span><b>${t}</b><small>${count(done, i)}/${a.length} ${get().best?.[i] >= 80 ? '✓' : ''}</small></button>`).join('')}
 ${button('directory', 'ค้นหมวดนำ 214 หมวด')}</nav>
 <section class="hf-main"><div class="hf-row"><h3>${name}</h3>${chapter === 2 ? button('browse', 'ดูทั้ง 214 หมวด') : ''}<small>รายการที่ ${idx + 1} / ${items.length}</small></div><p>${desc}</p>
 ${isWord ? `<div class="hf-row">${button('topics', picture[c.topic] + ' ' + topics[c.topic] + ' · เปลี่ยนหมวด')}<small>${idx - topicStart + 1} / ${part.length} คำ</small></div>` : ''}
 <div class="hf-card"><div class="hf-demo" aria-label="กระดานฝึกเขียนและสาธิตลำดับขีด">
  <div class="hf-pad-stage"></div>
  <div class="hf-pad-status" role="status">กำลังเตรียมกระดาน…</div>
  <div class="hf-pad-tabs" role="group" aria-label="โหมดกระดาน">
   <button type="button" data-pad-mode="trace" aria-pressed="${padMode === 'trace'}">คัดตาม</button>
   <button type="button" data-pad-mode="blind" aria-pressed="${padMode === 'blind'}">เขียนเอง</button>
   <button type="button" data-pad-mode="demo" aria-pressed="${padMode === 'demo'}">ดูตัวอย่าง</button>
  </div>
  <div class="hf-pad-tools" ${padMode === 'demo' ? 'hidden' : ''}>
   <button type="button" class="btn-secondary m1-mini-btn" data-found="pad-undo">ย้อนขีด</button>
   <button type="button" class="btn-secondary m1-mini-btn" data-found="pad-clear">ล้าง</button>
  </div>
 </div>
 <div class="hf-info"><div class="hf-hz">${c.points ? c.sound : c.hz}${c.variant ? ' → ' + c.variant : ''}${chapter === 6 ? (idx === 5 || idx === 7 ? '？' : '。') : ''}</div>
 <b class="hf-py">${c.py}</b><strong>${isWord && c.topic === 5 && hues[idx - topicStart] ? `<i style="background:${hues[idx - topicStart]}"></i>` : ''}${c.th}</strong>
 <p>${hint}</p>
 ${
   c.parts
     ? `<div class="hf-parts">${c.parts
         .split(' ')
         .map((x) => `<span>${x}</span>`)
         .join('')}</div>`
     : ''
 }
 ${c.examples || c.example ? `<div class="hf-ex">ลองสังเกต ${[...(c.examples || c.example)].map((h) => button('ex' + h, h)).join('')}</div>` : ''}
 ${
   compounds.length
     ? `<div class="hf-compounds"><small>🔗 คำผสมที่ใช้จริง:</small>${compounds
         .map(
           (w, wi) =>
             `<button type="button" class="hf-comp-chip" data-comp="${wi}"><b>${w.hz}</b><span>${w.py} · ${w.th}</span></button>`,
         )
         .join('')}</div>`
     : ''
 }
 <div class="hf-row">${button('listen', '♫ ฟังเสียง')}<button type="button" class="btn-secondary m1-mini-btn hc-speak-toggle" data-found="autospeak" aria-pressed="${preferences().autoSpeak !== false}">${preferences().autoSpeak !== false ? '🔊 อ่านอัตโนมัติ' : '🔇 ปิดอ่านอัตโนมัติ'}</button>${button('animate', '↻ ดูลำดับขีด')}</div>
 <div class="hf-reps" role="group" aria-label="จำนวนรอบต่อตัว">
  <small>รอบต่อตัว:</small>
  <button type="button" data-reps="once" aria-pressed="${repsMode === 'once'}">1 รอบ (ไว)</button>
  <button type="button" data-reps="drill" aria-pressed="${repsMode === 'drill'}">คัดตาม 2 + เขียนเอง 1</button>
 </div></div></div>
 <div class="hf-row hf-actions">${button('trace', '⚡ คัด' + batchLabel, true)}${button('blind', '✍️ เขียนเอง' + batchLabel)}${button('mix', '🎲 สุ่มคัดไหลยาว')}${c.variant ? button('full', 'คัดรูปเต็ม') : ''}${button('game', chapter === 6 ? 'เกมเรียงคำ' : 'เกมจับคู่')}${button('test', 'สอบท้ายบท')}</div>
 <small>${written ? 'เขียนถูก ' + written.hits + ' จาก ' + written.tries + ' ครั้ง · ' : ''}${get().best?.[chapter] !== undefined ? 'สอบดีที่สุด ' + get().best[chapter] + '% · ' : ''}${done[key] ? '✓ เรียนแล้ว' : 'เขียนผ่านครบช่องซ้ายหรือกดเรียนแล้วเพื่อบันทึก'}</small>
 <div class="hf-row hf-footer">${button('prev', '← ก่อนหน้า')}${button('pick', 'ดูรายการ')}${button('next', (done[key] ? 'ต่อไป' : 'เรียนแล้ว') + ' →', true)}</div>
 </section></div><div class="hf-row hf-end"><small>เรียนต่อเมื่อพร้อม</small>${button('overview', 'สมุดภาพ 80 ตัว')}${button('academy', 'คลัง 3,000 ตัว')}<a href="/data/ATTRIBUTION.txt" target="_blank">ที่มาคำศัพท์</a></div>`;
    root
      .querySelectorAll('[data-chapter]')
      .forEach((b) => (b.onclick = () => study(+b.dataset.chapter)));
    const nav = root.querySelector('nav'),
      active = nav.querySelector('[aria-current=step]');
    nav.scrollLeft = active.offsetLeft - nav.firstElementChild.offsetLeft;
    const bind = (k, f) => on(root, k, f);
    bind('next', () => {
      mark(chapter, idx);
      if (idx + 1 < items.length) study(chapter, idx + 1);
      else if (chapter < 6) study(chapter + 1);
      else {
        render();
        quiz(true);
      }
    });
    bind('prev', () =>
      idx ? study(chapter, idx - 1) : study(chapter - 1, chapters[chapter - 1][2].length - 1),
    );
    root.querySelector('[data-found=prev]').disabled = !chapter && !idx;
    bind('overview', () => go('overview'));
    bind('academy', () => go('academy'));
    bind('trace', () => practiceBatch(batchItems, idx, false));
    bind('blind', () => practiceBatch(batchItems, idx, true));
    bind('mix', openMixDialog);
    bind('blitz60', openSpeedBlitz);
    bind('sprint3', startThreeMinSprint);
    bind('full', () => practiceBatch([{ ...c, variant: '' }], idx, false, 'คัดรูปเต็ม · ' + c.hz));
    root.querySelectorAll('[data-comp]').forEach((b) => {
      b.onclick = () => {
        const w = compounds[Number(b.dataset.comp)];
        if (w) core.speak(w.hz);
      };
    });
    const speakCurrent = () =>
      core.speak(title(c) + (chapter === 6 && [5, 7].includes(idx) ? '？' : ''));
    bind('listen', speakCurrent);
    bind('autospeak', () => {
      const next = !(preferences().autoSpeak !== false);
      saveAutoSpeak(next);
      const b = root.querySelector('[data-found="autospeak"]');
      if (b) {
        b.setAttribute('aria-pressed', String(next));
        b.textContent = next ? '🔊 อ่านอัตโนมัติ' : '🔇 ปิดอ่านอัตโนมัติ';
      }
      if (next) speakCurrent();
    });
    if (preferences().autoSpeak !== false && lastSpokenKey !== key) {
      lastSpokenKey = key;
      speakCurrent();
    }
    bind('test', () => quiz(true));
    bind('game', () => (chapter === 6 ? arrange(c) : quiz(false)));
    bind('browse', () => picker(directory, 'หมวดนำคังซี · 214 หมวด', true));
    bind('directory', () => picker(directory, 'หมวดนำคังซี · 214 หมวด', true));
    bind('pick', () => picker(part, isWord ? topics[c.topic] : name, false, topicStart));
    bind('topics', () => {
      const d = modal(root.parentElement);
      d.innerHTML = `<h3>เลือกหมวดคำศัพท์</h3><div class="hf-options">${topics.map((t, i) => button(i, picture[i] + ' ' + t + ' · ' + vocab[i].length)).join('')}</div>${button('close', 'ปิด')}`;
      on(d, 'close', () => d.close());
      topics.forEach((_, i) =>
        on(d, i, () => {
          d.close();
          study(5, vocab.slice(0, i).flat().length);
        }),
      );
    });
    for (const h of c.examples || c.example || '')
      bind('ex' + h, async () => {
        const entry = (await lex().catch(() => new Map())).get(h);
        if (!root.isConnected || idx !== items.indexOf(c) || chapters[chapter][2] !== items) return;
        const d = modal(root.parentElement);
        d.innerHTML = `<h2>${h}</h2><p>${entry ? entry.py + ' · ' + entry.th : { 蚂: 'mǎ · มดในคำว่า 蚂蚁', 蚁: 'yǐ · มด' }[h] || ''}</p><div class="hf-row">${button('s', 'ฟังเสียง')}${button('close', 'กลับ')}</div>`;
        on(d, 's', () => core.speak(h));
        on(d, 'close', () => d.close());
      });
    root.querySelectorAll('[data-reps]').forEach((b) => {
      b.onclick = () => {
        repsMode = b.dataset.reps;
        saveFlowPrefs({ padMode, reps: repsMode });
        render();
      };
    });
    const stage = root.querySelector('.hf-pad-stage');
    const padStatus = root.querySelector('.hf-pad-status');
    const padTools = root.querySelector('.hf-pad-tools');
    root.querySelectorAll('[data-pad-mode]').forEach((b) => {
      b.onclick = () => {
        padMode = b.dataset.padMode;
        saveFlowPrefs({ padMode, reps: repsMode });
        root
          .querySelectorAll('[data-pad-mode]')
          .forEach((btnEl) => btnEl.setAttribute('aria-pressed', String(btnEl === b)));
        if (padTools) padTools.hidden = padMode === 'demo';
        mountStage();
      };
    });
    async function showDemo() {
      clearInlineTimer();
      stage.dataset.padToken = '';
      const view = document.createElement('div');
      stage.replaceChildren(view);
      padStatus.textContent = 'กำลังแสดงลำดับขีด…';
      try {
        const chars = await prepare(activeText);
        if (!view.isConnected) return;
        const style = c.points ? 'standard' : preferences().style;
        let ci = 0;
        function play() {
          const refs = lines(chars[ci], style);
          let n = 0;
          function frame() {
            if (!view.isConnected) return;
            view.innerHTML = svg(
              refs.map((p, i) => path(p, i < n ? '#132b46' : '#ced8e6', 46)).join('') + guide(refs, n),
            );
            padStatus.textContent = `${chars.length > 1 ? chars[ci] + ' · ' : ''}ขีด ${Math.min(n + 1, refs.length)} / ${refs.length}`;
            if (n++ < refs.length) inlineTimer = setTimeout(frame, 850);
            else if (++ci < chars.length) inlineTimer = setTimeout(play, 450);
            else padStatus.textContent = 'ดูครบแล้ว · แตะ คัดตาม หรือ เขียนเอง เพื่อฝึก';
          }
          frame();
        }
        play();
      } catch {
        view.textContent = 'กดดูอีกครั้งเพื่อโหลดเส้นขีด';
      }
    }
    async function mountInlinePad() {
      clearInlineTimer();
      stage.dataset.padToken = String(Date.now() + Math.random());
      const activeToken = stage.dataset.padToken;
      padStatus.textContent = 'กำลังโหลดเส้นขีด…';
      try {
        const chars = await prepare(activeText);
        if (!stage.isConnected || stage.dataset.padToken !== activeToken) return;
        const style = c.points ? 'standard' : preferences().style;
        const rounds = stagesFor(padMode === 'blind');
        let roundIdx = 0;
        let charIdx = 0;
        const mountOne = () => {
          clearInlineTimer();
          if (!stage.isConnected || stage.dataset.padToken !== activeToken) return;
          const holder = document.createElement('div');
          holder.className = 'hf-inline-pad';
          holder.dataset.grid = preferences().grid;
          stage.replaceChildren(holder);
          const h = chars[charIdx];
          const curStage = rounds[roundIdx];
          const ink = [];
          const draw = surface(holder, h, curStage, ink, '#163352', 0.24, 0, style);
          const roundTag =
            rounds.length > 1
              ? `รอบ ${roundIdx + 1}/${rounds.length} (${curStage >= 2 ? 'เขียนเอง' : 'คัดตาม'}) · `
              : '';
          const charTag = chars.length > 1 ? `ตัว ${charIdx + 1}/${chars.length} (${h}) · ` : '';
          padStatus.textContent =
            roundTag +
            charTag +
            (curStage === 0 ? 'ลากตามจุดสีเขียวได้เลย' : 'เขียนจากความจำได้เลย');
          bind('pad-undo', () => {
            clearInlineTimer();
            ink.pop();
            draw();
          });
          bind('pad-clear', () => {
            clearInlineTimer();
            ink.length = 0;
            draw();
          });
          holder.onstrokeerror = null;
          holder.addEventListener('stroke-start', clearInlineTimer);
          holder.addEventListener('stroke-error', ({ detail }) => {
            padStatus.textContent = `ขีดที่ ${detail.i + 1} · ${detail.why} · ลองลากขีดนี้ใหม่อีกครั้ง`;
          });
          holder.addEventListener('stroke-end', ({ detail }) => {
            clearInlineTimer();
            if (detail.count === detail.expected) {
              const issue = check(h, ink, style);
              if (!issue) {
                inlineTimer = setTimeout(() => {
                  if (!holder.isConnected) return;
                  playComboChime(roundIdx + 1, true);
                  recordWriting(chapter, idx, c, h, curStage < 2 ? 'trace' : 'write', true);
                  holder.style.pointerEvents = 'none';
                  holder.classList.add('is-ok');
                  holder.innerHTML = svg(ink.map((p) => path(p, '#138562')).join(''));
                  if (charIdx + 1 < chars.length) {
                    padStatus.textContent = `✓ ผ่าน ${h} · ไปตัวถัดไป…`;
                    charIdx++;
                    inlineTimer = setTimeout(mountOne, 360);
                    return;
                  }
                  if (roundIdx + 1 < rounds.length) {
                    roundIdx++;
                    charIdx = 0;
                    padStatus.textContent = `✓ ผ่านรอบ ${roundIdx}/${rounds.length} · ต่อรอบถัดไป…`;
                    inlineTimer = setTimeout(mountOne, 400);
                    return;
                  }
                  mark(chapter, idx);
                  if (idx + 1 < items.length) {
                    padStatus.textContent = '✓ ผ่านแล้ว · กำลังไปคำถัดไป…';
                    inlineTimer = setTimeout(() => {
                      if (root.isConnected) study(chapter, idx + 1);
                    }, 460);
                  } else {
                    padStatus.textContent = '✓ ผ่านครบทั้งบทแล้ว!';
                    inlineTimer = setTimeout(() => {
                      if (root.isConnected) render();
                    }, 600);
                  }
                }, 160);
              } else {
                padStatus.textContent = `ขีดที่ ${issue.i + 1} · ${issue.why} · กดย้อนขีดหรือล้าง`;
              }
            } else if (detail.count > detail.expected) {
              padStatus.textContent = `ขีดเกินจำนวน (${detail.count}/${detail.expected}) · กดย้อนขีดหรือล้าง`;
            }
          });
        };
        mountOne();
      } catch {
        padStatus.textContent = 'โหลดเส้นขีดไม่สำเร็จ ลองกดสลับโหมดอีกครั้ง';
      }
    }
    function mountStage() {
      if (padMode === 'demo') showDemo();
      else mountInlinePad();
    }
    bind('animate', () => {
      padMode = 'demo';
      root
        .querySelectorAll('[data-pad-mode]')
        .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.padMode === 'demo')));
      if (padTools) padTools.hidden = true;
      showDemo();
    });
    mountStage();
  }

  function picker(list, name, reference = false, start = 0) {
    const d = modal(root.parentElement);
    d.classList.add('hf-dialog');
    d.innerHTML = `<div class="hf-row"><h3>${name}</h3>${button('close', 'ปิด')}</div><input placeholder="ค้นหาตัวจีน พินอิน หรือคำไทย" aria-label="ค้นหาในรายการ">
 <div class="hf-index"></div>${reference ? '<small>กดเพื่อฟังเสียง · รูปหลังลูกศรเป็นรูปประกอบหรือรูปย่อที่พบบ่อย</small> <a href="https://www.unicode.org/charts/PDF/U2F00.pdf" target="_blank">Unicode</a>' : ''}`;
    on(d, 'close', () => d.close());
    const input = d.querySelector('input'),
      grid = d.querySelector('.hf-index');
    function paint() {
      const norm = (t) =>
        t
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '');
      grid.innerHTML =
        list
          .map((c, i) =>
            norm([c.hz, c.sound, c.py, c.th, c.variant, c.id].join(' ')).includes(
              norm(input.value.trim()),
            )
              ? `<button type="button" data-i="${i}"><small>${reference ? c.id : get().done?.[chapter + '-' + (start + i)] ? '✓' : i + 1}</small><b>${title(c)}${c.variant ? ' → ' + c.variant : ''}</b><span>${c.py} · ${c.th}</span></button>`
              : '',
          )
          .join('') || 'ไม่พบรายการ';
      grid.querySelectorAll('button').forEach(
        (b) =>
          (b.onclick = () => {
            const i = +b.dataset.i;
            if (reference) {
              core.speak(list[i].hz);
              return;
            }
            d.close();
            study(chapter, start + i);
          }),
      );
    }
    input.oninput = paint;
    paint();
  }
  function quiz(test, customPool = null) {
    const d = modal(root.parentElement),
      pool = chapters[chapter][2];
    const questions = customPool
      ? shuffle(customPool)
      : test
        ? shuffle(pool).slice(0, 5)
        : [pool[idx], ...shuffle(pool.filter((c) => c !== pool[idx])).slice(0, 2)];
    let n = 0,
      hits = 0;
    let quizTimer = null;
    const clearQuizTimer = () => {
      if (quizTimer !== null) {
        clearTimeout(quizTimer);
        quizTimer = null;
      }
    };
    d.addEventListener('close', clearQuizTimer);
    d.onkeydown = (e) => {
      if (e.isComposing) return;
      if (e.key >= '1' && e.key <= '4') {
        const opt = d.querySelector(`.hf-options [data-found="${Number(e.key) - 1}"]:not(:disabled)`);
        if (opt) {
          e.preventDefault();
          opt.click();
        }
      } else if (e.key === 'Enter') {
        const nextBtn = d.querySelector('[data-found="continue"], [data-found="end"]');
        if (nextBtn) {
          e.preventDefault();
          nextBtn.click();
        }
      }
    };
    const missed = [];
    function show() {
      clearQuizTimer();
      if (n === questions.length) {
        const pct = Math.round((hits * 100) / questions.length);
        if (test && !customPool)
          put({ best: { ...get().best, [chapter]: Math.max(get().best?.[chapter] || 0, pct) } });
        d.innerHTML = `<h2>ถูก ${hits} / ${n} · ${pct}%</h2><p>${missed.length ? 'ทวนอีกครั้ง · ' + missed.map((c) => title(c) + ' ' + c.th).join(' / ') : 'ครบทุกข้อแล้ว'}</p><div class="hf-row">${missed.length ? button('repair', `🔥 ซ่อม ${missed.length} ข้อที่พลาด`, true) : ''}${button('end', 'กลับบทเรียน')}${button('again', 'เล่นอีกครั้ง', !missed.length)}</div>`;
        on(d, 'repair', () => {
          d.close();
          quiz(test, missed);
        });
        on(d, 'end', () => {
          d.close();
          study(chapter, missed.length ? pool.indexOf(missed[0]) : idx);
        });
        on(d, 'again', () => {
          d.close();
          quiz(test);
        });
        render();
        return;
      }
      const flowOn = preferences().flow !== false;
      const current = questions[n],
        options = shuffle([current, ...shuffle(pool.filter((c) => c.th !== current.th)).slice(0, 3)]);
      const reverse = !test || n % 2 === 1;
      d.innerHTML = `<div class="hf-row"><b>${test ? 'สอบท้ายบท' : 'เกมจับคู่'} · ${n + 1}/${questions.length}</b><div class="hf-row"><button type="button" class="btn-secondary m1-mini-btn hc-flow-toggle" data-found="qflow" aria-pressed="${flowOn}">⚡ ไหลต่อเนื่อง${flowOn ? '' : ' (ปิด)'}</button>${button('exit', 'ออก')}</div></div><h2 class="hf-question">${reverse ? current.th : display(current)}</h2>
 <div class="hf-options">${options.map((c, i) => button(i, reverse ? display(c) : c.th)).join('')}</div><p role="status"></p>`;
      on(d, 'exit', () => d.close());
      on(d, 'qflow', () => {
        clearQuizTimer();
        const nextFlow = !(preferences().flow !== false);
        saveFlow(nextFlow);
        const qb = d.querySelector('[data-found="qflow"]');
        if (qb) {
          qb.setAttribute('aria-pressed', String(nextFlow));
          qb.textContent = `⚡ ไหลต่อเนื่อง${nextFlow ? '' : ' (ปิด)'}`;
        }
      });
      if (!reverse && preferences().autoSpeak !== false) core.speak(title(current));
      options.forEach((c, i) =>
        on(d, i, () => {
          clearQuizTimer();
          d.querySelectorAll('.hf-options button').forEach((b, j) => {
            b.disabled = true;
            b.classList.toggle('correct', options[j] === current);
          });
          const ok = c === current;
          if (ok) {
            hits++;
            playComboChime(hits, true);
          } else {
            missed.push(current);
            playComboChime(1, false);
          }
          core.speak(title(current));
          const goNext = () => {
            clearQuizTimer();
            n++;
            show();
          };
          const useFlow = preferences().flow !== false;
          d.querySelector('p').innerHTML =
            `${ok ? (useFlow ? '✓ ถูกต้อง · กำลังไปข้อถัดไป…' : '✓ ถูกต้อง') : 'เฉลย'} · ${title(current)} ${current.py} · ${current.th}<br>${button('continue', n + 1 === questions.length ? 'ดูผล' : 'ข้อต่อไป', true)}`;
          on(d, 'continue', goNext);
          if (ok && useFlow) {
            quizTimer = setTimeout(() => {
              quizTimer = null;
              if (d.open) goNext();
            }, 720);
          }
        }),
      );
    }
    show();
  }
  function arrange(c) {
    const d = modal(root.parentElement),
      words = c.parts.split(' '),
      order = shuffle(words);
    if (order.join('') === c.hz) order.push(order.shift());
    let chosen = [];
    function paint() {
      d.innerHTML = `<h3>เรียงคำ · ${c.th}</h3><h2>${chosen.map((i) => order[i]).join(' ') || '□'}</h2><div class="hf-row">${order.map((w, i) => (chosen.includes(i) ? '' : button(i, w))).join('')}</div><p role="status"></p>${button('clear', 'เริ่มใหม่')}${button('exit', 'กลับ')}`;
      order.forEach((_, i) =>
        on(d, i, () => {
          chosen.push(i);
          paint();
        }),
      );
      on(d, 'clear', () => {
        chosen = [];
        paint();
      });
      on(d, 'exit', () => d.close());
      if (chosen.length === words.length) {
        const ok = chosen.map((i) => order[i]).join('') === c.hz;
        d.querySelector('p').textContent = ok ? '✓ ถูกต้อง · ' + c.py : 'ลองเรียงใหม่อีกครั้ง';
        if (ok) {
          core.speak(c.hz);
          mark(chapter, idx);
          render();
        }
      }
    }
    paint();
  }
  function openSpeedBlitz() {
    const learned = collectMixPool('learned').map((x) => x.c);
    const basePool =
      learned.length >= 8
        ? learned
        : [...chapters[chapter][2], ...allVocabFlat.slice(0, 40)].filter(
            (x, i, arr) => !x.points && arr.findIndex((y) => y.hz === x.hz) === i,
          );
    const pool = basePool.length >= 6 ? basePool : allVocabFlat.slice(0, 40);
    const d = modal(root.parentElement);
    d.classList.add('hf-dialog', 'hf-blitz-dialog');
    let timeLeft = 60,
      score = 0,
      combo = 0,
      bestCombo = 0,
      answered = 0,
      correct = 0,
      locked = false,
      ended = false;
    let tickTimer = null,
      nextTimer = null;
    const stopAll = () => {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
      if (nextTimer) {
        clearTimeout(nextTimer);
        nextTimer = null;
      }
    };
    d.addEventListener('close', stopAll);
    d.onkeydown = (e) => {
      if (ended || locked || e.isComposing) return;
      if (e.key >= '1' && e.key <= '4') {
        const b = d.querySelector(`.hf-options [data-found="${Number(e.key) - 1}"]`);
        if (b) {
          e.preventDefault();
          b.click();
        }
      }
    };
    const finishBlitz = () => {
      if (ended) return;
      ended = true;
      stopAll();
      const prevBest = getBlitzBest();
      const best = saveBlitzBest(score);
      const isNewRecord = score > prevBest && score > 0;
      const xp = Math.min(40, Math.max(5, Math.round(score / 15)));
      if (correct > 0) core.addXp?.(xp, `60s Speed Blitz (${score} คะแนน)`);
      if (isNewRecord) core.spawnConfetti?.(25);
      d.innerHTML = `<div class="hf-row"><h3>⚡ หมดเวลา 60 วินาที!</h3>${button('close', 'ปิด')}</div>
 <div class="hf-blitz-summary">
  <div class="hf-blitz-score">${score} <span>คะแนน</span></div>
  ${isNewRecord ? '<div class="hc-combo-badge">🏆 สถิติใหม่!</div>' : `<small>สถิติสูงสุด: ${best} คะแนน</small>`}
  <p>ตอบถูก ${correct} / ${answered} ข้อ · คอมโบสูงสุด x${bestCombo} · +${xp} XP</p>
 </div>
 <div class="hf-row">${button('again', '⚡ เล่นอีก 60 วิ', true)}${button('done', 'กลับบทเรียน')}</div>`;
      on(d, 'close', () => d.close());
      on(d, 'done', () => {
        d.close();
        render();
      });
      on(d, 'again', () => {
        d.close();
        openSpeedBlitz();
      });
    };
    const showNext = () => {
      if (ended || !d.open) return;
      locked = false;
      const current = pool[Math.floor(Math.random() * pool.length)];
      const options = shuffle([
        current,
        ...shuffle(pool.filter((x) => x.th !== current.th && x.hz !== current.hz)).slice(0, 3),
      ]);
      const isAudioMode = Math.random() < 0.35;
      const mult = combo >= 10 ? 5 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
      d.innerHTML = `<div class="hf-row"><b>⚡ 60s Blitz · <span data-blitz-time>${timeLeft}</span>s</b><div class="hf-row"><span class="hc-combo-badge">⭐ ${score}</span>${combo >= 2 ? `<span class="hc-combo-badge">🔥 x${combo} (${mult}x)</span>` : ''}${button('quit', 'ออก')}</div></div>
 <h2 class="hf-question">${isAudioMode ? '🎧 ฟังเสียงแล้วเลือกคำ' : display(current)}</h2>
 ${isAudioMode ? `<div class="hf-row" style="justify-content:center">${button('replay', '🔊 ฟังซ้ำ')}</div>` : ''}
 <div class="hf-options">${options.map((c, i) => button(i, isAudioMode ? `${display(c)} · ${c.th}` : c.th)).join('')}</div>
 <small style="display:block;text-align:center">คีย์ลัด 1–4 เพื่อตอบเร็วสุดๆ</small>`;
      on(d, 'quit', () => d.close());
      on(d, 'replay', () => core.speak(title(current)));
      if (isAudioMode || preferences().autoSpeak !== false) core.speak(title(current));
      options.forEach((c, i) =>
        on(d, i, () => {
          if (locked || ended) return;
          locked = true;
          answered++;
          const ok = c === current;
          if (ok) {
            correct++;
            combo++;
            bestCombo = Math.max(bestCombo, combo);
            const m = combo >= 10 ? 5 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
            score += 10 * m;
            playComboChime(combo, true);
          } else {
            combo = 0;
            playComboChime(1, false);
          }
          d.querySelectorAll('.hf-options button').forEach((b, j) => {
            b.disabled = true;
            b.classList.toggle('correct', options[j] === current);
          });
          nextTimer = setTimeout(showNext, ok ? 180 : 520);
        }),
      );
    };
    tickTimer = setInterval(() => {
      if (!d.open) {
        stopAll();
        return;
      }
      timeLeft--;
      const tEl = d.querySelector('[data-blitz-time]');
      if (tEl) tEl.textContent = String(Math.max(0, timeLeft));
      if (timeLeft <= 0) finishBlitz();
    }, 1000);
    showNext();
  }
  async function startThreeMinSprint() {
    const weak = collectMixPool('weak');
    const learned = collectMixPool('learned');
    const curItems = chapters[chapter][2].map((c, j) => ({ ch: chapter, j, c }));
    const merged = [...weak, ...learned, ...curItems].filter(
      (x, i, arr) => !x.c.points && arr.findIndex((y) => y.c.hz === x.c.hz) === i,
    );
    const sourcePool =
      merged.length >= 6
        ? merged
        : [
            ...merged,
            ...allVocabFlat.slice(0, 20).map((c, j) => ({ ch: 5, j, c })),
          ];
    const earItems = shuffle(sourcePool).slice(0, 4);
    const readItems = shuffle(sourcePool).slice(0, 4);
    const writeItems = shuffle(weak.length ? weak : sourcePool).slice(0, 3);
    const d = modal(root.parentElement);
    d.classList.add('hf-dialog');
    let step = 0,
      hits = 0,
      combo = 0;
    const stages = [
      ...earItems.map((it) => ({ kind: 'ear', it })),
      ...readItems.map((it) => ({ kind: 'read', it })),
    ];
    let sprintTimer = null;
    const clearSprintTimer = () => {
      if (sprintTimer) {
        clearTimeout(sprintTimer);
        sprintTimer = null;
      }
    };
    d.addEventListener('close', clearSprintTimer);
    const runWritePhase = async () => {
      clearSprintTimer();
      d.innerHTML = '<h3>🚀 ด่าน 3/3 · ฝึกคัด 3 ตัวสุดท้าย</h3><p>กำลังเตรียมกระดาน…</p>';
      try {
        const charLists = await Promise.all(
          writeItems.map((x) => prepare(x.c.variant || x.c.hz)),
        );
        if (!d.open) return;
        const map = lookup ? await lookup : null;
        const queue = [];
        writeItems.forEach((x, k) => {
          const c = x.c;
          const sound = c.sound || c.hz;
          charLists[k].forEach((h, ci) => {
            const entry = map?.get(h);
            queue.push({
              c: {
                hz: h,
                label: c.points ? c.sound : h,
                py: charLists[k].length === 1 ? c.py : c.py.split(' ')[ci] || entry?.py || '',
                th: charLists[k].length > 1 ? `${c.hz} · ${c.th}` : c.th,
                ex: c.hz,
                sound,
              },
              stage: 1,
              m: 1,
              style: c.points ? 'standard' : preferences().style,
              ch: x.ch,
              j: x.j,
              itemCard: c,
            });
          });
        });
        let qIdx = 0;
        exercise(
          core,
          d,
          (h, skill, ok) => {
            const q = queue[qIdx];
            if (!q) return;
            recordWriting(q.ch, q.j, q.itemCard, h, skill, ok);
            if (ok) mark(q.ch, q.j);
          },
          queue,
          '🚀 ซ้อมด่วน · ด่าน 3/3 คัด',
          (writeHits) => {
            core.addXp?.(35, 'จบซ้อมด่วน 3 นาที (หู+อ่าน+คัด)!');
            core.spawnConfetti?.(30);
            core.showToast?.(`🎉 จบซ้อมด่วน 3 นาที! (+35 XP · คัดผ่าน ${writeHits}/${queue.length})`, '+35 XP');
            render();
          },
          '#163352',
          true,
          (nextIdx) => {
            qIdx = nextIdx;
          },
        );
      } catch {
        d.close();
        core.showToast?.('โหลดเส้นขีดไม่สำเร็จ ลองอีกครั้ง');
      }
    };
    const showSprintQuiz = () => {
      clearSprintTimer();
      if (step >= stages.length) {
        runWritePhase();
        return;
      }
      const { kind, it } = stages[step];
      const current = it.c;
      const distractors = shuffle(
        sourcePool.map((x) => x.c).filter((x) => x.th !== current.th && x.hz !== current.hz),
      ).slice(0, 3);
      const options = shuffle([current, ...distractors]);
      const phaseLabel = kind === 'ear' ? 'ด่าน 1/3 · 🎧 ฝึกหู' : 'ด่าน 2/3 · 📖 ฝึกอ่าน';
      d.innerHTML = `<div class="hf-row"><b>🚀 ${phaseLabel} (${(step % 4) + 1}/4)</b>${button('exit', 'ออก')}</div>
 <h2 class="hf-question">${kind === 'ear' ? '🎧 ฟังเสียงแล้วเลือกคำ' : display(current)}</h2>
 ${kind === 'ear' ? `<div class="hf-row" style="justify-content:center">${button('say', '🔊 ฟังอีกครั้ง')}</div>` : ''}
 <div class="hf-options">${options.map((c, i) => button(i, kind === 'ear' ? `${display(c)} · ${c.th}` : `${c.py} · ${c.th}`)).join('')}</div>
 <p role="status"></p>`;
      on(d, 'exit', () => d.close());
      on(d, 'say', () => core.speak(title(current)));
      if (kind === 'ear' || preferences().autoSpeak !== false) core.speak(title(current));
      options.forEach((c, i) =>
        on(d, i, () => {
          clearSprintTimer();
          d.querySelectorAll('.hf-options button').forEach((b, j) => {
            b.disabled = true;
            b.classList.toggle('correct', options[j] === current);
          });
          const ok = c === current;
          if (ok) {
            hits++;
            combo++;
            playComboChime(combo, true);
          } else {
            combo = 0;
            playComboChime(1, false);
          }
          const goNext = () => {
            clearSprintTimer();
            step++;
            showSprintQuiz();
          };
          d.querySelector('p').innerHTML =
            `${ok ? '✓ ถูกต้อง · ไปต่อ…' : 'เฉลย'} · ${title(current)} ${current.py} · ${current.th}<br>${button('go', 'ไปต่อ →', true)}`;
          on(d, 'go', goNext);
          if (ok) sprintTimer = setTimeout(() => d.open && goNext(), 600);
        }),
      );
    };
    showSprintQuiz();
  }
  render();
}
