import { upgradeSelects } from './hanzi-controls.js';
import { transition } from './hanzi-pictures.js';
import './hanzi-academy.css';
import { BOOTCAMP_CHAR_MAP as base } from './hanzi-master-data.js';
import { getPictureBookMeta } from './hanzi-picture-art.js';
import { getTodayDateKey } from './hanzi-master-logic.js';
import { glyphs, lines, heat, sentences, score } from './hanzi-memory.js';
import { exercise, modal, shape, svg, path, shuffle, puzzle, mountSheet } from './hanzi-lab.js';
import { bookTools } from './hanzi-paper.js';
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const button = (id, label, main = false) =>
  `<button type="button" class="${main ? 'btn-primary' : 'btn-secondary'} m1-mini-btn" data-ac="${id}">${label}</button>`;
const stages = [80, 150, 300, 600, 1000, 1500, 3000];
const status = {
  solid: 'แม่นแล้ว',
  due: 'กำลังเรียน / ถึงรอบ',
  weak: 'ผิดบ่อย',
  gap: 'อ่านได้ ยังเขียนยาก',
  new: 'ยังไม่ฝึก',
};
const cache = new Map();
async function file(name) {
  if (!cache.has(name))
    cache.set(
      name,
      fetch('/data/hanzi3/' + name + '.json')
        .then((r) => {
          if (!r.ok) throw Error(r.status);
          return r.json();
        })
        .catch((e) => {
          cache.delete(name);
          throw e;
        }),
    );
  return cache.get(name);
}
export async function bank() {
  const { rows } = await file('bank');
  return rows.map(([hz, py, meaning, word, strokes, words], i) => {
    const b = base.get(hz);
    const gloss = word === hz ? meaning : word.replaceAll(hz, '□') + ' · ' + meaning;
    return {
      hz,
      py,
      th: esc(gloss),
      ex: word,
      strokes,
      ...b,
      i,
      words,
      meaning: b?.th || meaning,
      word,
    };
  });
}
export async function loadInk(items) {
  await Promise.all(
    [...new Set(items.filter((c) => !glyphs[c.hz]).map((c) => Math.floor(c.i / 100)))].map(async (n) => {
      const data = await file(n);
      for (const [k, v] of Object.entries(data)) if (k.length === 1) glyphs[k] = v;
    }),
  );
}
const examples = {
  学生: '我是学生。',
  学校: '我们一起去学校吧。',
  学习: '我每天学习中文。',
  大学: '我哥哥在大学学习。',
  大学生: '姐姐是大学生。',
  小学: '我妹妹上小学。',
  中国: '我想去中国。',
  今天: '今天天气很好。',
  明天: '明天见。',
  你好: '你好，请问你叫什么名字？',
  老师: '她是我的老师。',
  朋友: '他是我的朋友。',
  喝水: '我想喝水。',
  谢谢: '谢谢你的帮助。',
  回家: '我们一起回家吧。',
  吃饭: '你吃饭了吗？',
  火车: '我坐火车去北京。',
  森林: '森林里有小鸟。',
  树林: '树林里很凉快。',
  手机: '这是我的手机。',
};
function phrase(w) {
  return examples[w] || Object.values(sentences).find((s) => s.includes(w)) || '请读一遍“' + w + '”。';
}
const games = [
  'จำใน 2 วินาที',
  'เติมขีดที่หาย',
  'หาตัวเขียนผิด',
  'ประกอบอักษร',
  'ฟังแข่งเวลา',
  'จับคู่จีน–ไทย',
  'ฝนอักษร',
  'บอสประจำด่าน',
];
export async function academy(core, root, save) {
  root.innerHTML = 'กำลังเปิดคลังอักษร…';
  const rows = await bank();
  if (!root.isConnected) return;
  const by = new Map(rows.map((c) => [c.hz, c]));
  const store = () => core.getExt('hanziMaster', 'zh');
  const today = getTodayDateKey();
  const rec = (c) => store().chars?.[c.hz];
  const run = async (items, title, finish, config = () => ({ stage: 3, m: 1 }), checkpoint) => {
    await loadInk(items);
    if (!root.isConnected) return;
    const dlg = modal(root);
    if (checkpoint) dlg.addEventListener('close', draw);
    exercise(
      core,
      dlg,
      save,
      items.map((c, i) => ({ c, ...config(i, c) })),
      title,
      finish,
      '#132b46',
      true,
      checkpoint,
    );
  };
  let section = 0,
    level = 0,
    filter = '',
    search = '',
    page = 0,
    selected = rows[0],
    minutes = 30;
  const on = (el, key, fn) => {
    const b = el.querySelector(`[data-ac="${key}"]`);
    if (b) b.onclick = fn;
  };
  function draw() {
    root.innerHTML = `<div class="hlab-row hm3-nav">${['แผนที่ความจำ', 'ฝึกวันนี้', 'เกม 8 แบบ', 'สมุดคัดและภาพถ่าย', 'Windward'].map((t, i) => button(i, t, section === i)).join('')}</div><div class="hm3-body"></div>`;
    const body = root.lastChild;
    for (let i = 0; i < 5; i++)
      on(root, i, () => {
        section = i;
        draw();
      });
    [library, daily, arcade, book, wind][section](body);
    upgradeSelects(body);
  }
  function library(el) {
    el.innerHTML = `<div class="hlab-row"><h3>คลัง 3,000 ตัว</h3><input aria-label="ค้นหา" placeholder="ค้นหา 汉 · พินอิน · ไทย" value="${esc(search)}"><select aria-label="ระดับ"><option value="0">ทุกระดับ</option>${stages.map((v, i) => `<option value="${i + 1}">${(stages[i - 1] || 0) + 1}–${v}</option>`).join('')}</select></div>
 <div class="hlab-row hm3-tags">${Object.entries(status)
   .map(
     ([k, v]) =>
       `<button type="button" class="${k}" data-kind="${k}">${v} <b>${rows.filter((c) => heat(rec(c), today) === k).length}</b></button>`,
   )
   .join('')}</div>
 <div class="hm3-list"></div><small>เรียงตามชุดเดิม ระดับคำศัพท์ ความถี่ในคลัง และจำนวนขีด · <a href="/data/ATTRIBUTION.txt" target="_blank">ที่มาคำศัพท์</a> · <a href="/vendor/hanzi-strokes-license.txt" target="_blank">ลิขสิทธิ์ข้อมูลขีด</a></small>`;
    const field = el.querySelector('input'),
      sel = el.querySelector('select'),
      list = el.querySelector('.hm3-list');
    sel.value = level;
    field.oninput = () => {
      search = field.value;
      page = 0;
      paint();
    };
    sel.onchange = () => {
      level = +sel.value;
      page = 0;
      paint();
    };
    el.querySelectorAll('[data-kind]').forEach(
      (b) =>
        (b.onclick = () => {
          filter = filter === b.dataset.kind ? '' : b.dataset.kind;
          page = 0;
          paint();
        }),
    );
    function paint() {
      const norm = (x) =>
        x
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase();
      const pool = rows.filter(
        (c) =>
          (!level || (c.i >= (stages[level - 2] || 0) && c.i < stages[level - 1])) &&
          (!filter || heat(rec(c), today) === filter) &&
          (!search || norm(c.hz + c.py + c.meaning + c.word).includes(norm(search.trim()))),
      );
      el.querySelectorAll('[data-kind]').forEach((b) =>
        b.setAttribute('aria-pressed', b.dataset.kind === filter),
      );
      const per = 100;
      page = Math.min(page, Math.max(0, Math.ceil(pool.length / per) - 1));
      list.innerHTML = `<div class="hlab-row">${button('prev', '←')}<b>${pool.length ? page * per + 1 : 0}–${Math.min(pool.length, (page + 1) * per)} / ${pool.length}</b>${button('next', '→')}${button('all', per === 100 ? 'แสดงทั้งหมด' : 'แบ่งหน้า')}</div><div class="hm3-map"></div>`;
      function tiles(items) {
        const target = list.lastChild;
        target.innerHTML =
          items
            .map(
              (c) =>
                `<button type="button" data-h="${c.i}" class="${heat(rec(c), today)}" title="${c.py} · ${esc(c.meaning)}">${c.hz}</button>`,
            )
            .join('') || 'ไม่พบอักษร';
        target.onclick = (e) => {
          if (e.target.dataset.h) detail(rows[+e.target.dataset.h]);
        };
      }
      tiles(pool.slice(page * per, (page + 1) * per));
      on(list, 'prev', () => {
        page = Math.max(0, page - 1);
        paint();
      });
      on(list, 'next', () => {
        page++;
        paint();
      });
      on(list, 'all', (e) => {
        tiles(pool);
        e.currentTarget.hidden = true;
        list.firstChild.querySelector('b').textContent = pool.length + ' ตัว';
      });
    }
    paint();
  }
  function detail(c) {
    selected = c;
    const d = modal(root);
    d.classList.add('hm3-detail');
    d.addEventListener('close', () => {
      if (root.isConnected && !root.querySelector('dialog[open]')) draw();
    });
    d.innerHTML = 'กำลังโหลดขีด…';
    loadInk([c])
      .then(() => {
        if (!d.open) return;
        const meta = getPictureBookMeta(c);
        d.innerHTML = `<div class="hlab-row">${button('close', 'กลับ')}<b>#${c.i + 1} · ${c.py} · ${c.strokes} ขีด</b>${button('say', 'ฟังเสียง')}</div>
 <h2>${c.hz} · ${c.th}</h2><div class="hm3-scene"></div>
 <div class="hlab-row">${button('back', '◀')}${button('play', 'เล่นภาพจำ')}${button('reverse', 'ย้อนกลับ')}${button('pause', 'หยุด')}${button('step', '▶')}</div>
 <p>${c.story || 'คำตัวอย่าง ' + c.word + ' · ' + esc(c.meaning)}</p>
 <div class="hlab-row">${['read', 'meaning', 'trace', 'write'].map((k, i) => ['อ่าน', 'แปล', 'คัด', 'เขียน'][i] + ' ' + (score(rec(c), k) === null ? '—' : score(rec(c), k) + '%')).join(' · ')}</div>
 <div class="hlab-row">${button('read', 'สอบอ่าน')}${button('meaning', 'สอบแปล')}</div><div class="hlab-sheet"></div><div class="hlab-puzzle"></div>
 <h3>จากตัวอักษรสู่คำศัพท์</h3><div class="hm3-words"></div>${button('book', 'เปิดสมุดคัดและตรวจภาพ')}`;
        on(d, 'close', () => d.close());
        on(d, 'say', () => core.speak(c.hz));
        on(d, 'book', () => {
          section = 3;
          d.close();
        });
        for (const skill of ['read', 'meaning'])
          on(d, skill, () => {
            const field = skill === 'read' ? 'py' : 'th',
              test = modal(root);
            const options = shuffle([
              c,
              ...shuffle(rows.filter((a) => a[field] !== c[field])).slice(0, 3),
            ]);
            test.innerHTML = `<h2>${c.hz}</h2><div class="hm3-games">${options.map((a, j) => button('answer' + j, a[field])).join('')}</div><p role="status"></p>${button('end', 'กลับ')}`;
            options.forEach((a, j) =>
              on(test, 'answer' + j, () => {
                save(c.hz, skill, a === c);
                test.querySelector('.hm3-games').inert = true;
                test.querySelector('p').innerHTML =
                  (a === c ? '✓ ถูกต้อง' : 'ลองใหม่') + ' · ' + c.py + ' · ' + c.th;
                core.speak(c.hz);
              }),
            );
            on(test, 'end', () => {
              test.close();
              d.close();
              detail(c);
            });
          });
        mountSheet(core, d, c, save, () => d.close());
        puzzle(d.querySelector('.hlab-puzzle'), c.hz);
        const scene = d.querySelector('.hm3-scene'),
          paths = lines(c.hz);
        let frame = 0,
          timer;
        function show() {
          clearTimeout(timer);
          const art =
            { 木: '🌳', 林: '🌳🌳', 森: '🌳🌳🌳', 日: '☀️', 月: '🌙', 山: '⛰️', 水: '💧', 火: '🔥' }[
              c.hz
            ] || (meta.icon === '📖' ? esc(c.word) : meta.icon);
          scene.innerHTML =
            `<div style="opacity:${1 - frame / paths.length}">${art}</div>` +
            svg(
              paths
                .slice(0, frame)
                .map((p, j) =>
                  path(
                    p,
                    j === frame - 1 ? '#077f87' : '#233750',
                    48,
                    j === frame - 1 ? 'class="hm3-ink" pathLength="100"' : '',
                  ),
                )
                .join(''),
            );
        }
        function play() {
          show();
          if (frame < paths.length)
            timer = setTimeout(
              () => {
                frame++;
                play();
              },
              frame ? 510 : 1000,
            );
        }
        function animate(reverse = false) {
          clearTimeout(timer);
          frame = reverse ? paths.length : 0;
          function step() {
            show();
            if (reverse ? frame > 0 : frame < paths.length)
              timer = setTimeout(() => {
                frame += reverse ? -1 : 1;
                step();
              }, 520);
          }
          if (reverse) {
            if (!transition(scene, c.hz, paths, true)) {
              step();
              return;
            }
            timer = setTimeout(() => {
              frame = 0;
              show();
            }, 1650);
          } else {
            show();
            timer = setTimeout(() => {
              if (transition(scene, c.hz, paths)) {
                frame = paths.length;
                timer = setTimeout(show, 1650);
              } else play();
            }, 800);
          }
        }
        on(d, 'play', () => animate());
        on(d, 'reverse', () => animate(true));
        on(d, 'pause', () => {
          clearTimeout(timer);
          scene.querySelector('svg')?.pauseAnimations?.();
          scene.getAnimations({ subtree: true }).forEach((a) => a.pause());
        });
        on(d, 'step', () => {
          frame = Math.min(paths.length, frame + 1);
          show();
        });
        on(d, 'back', () => {
          frame = Math.max(0, frame - 1);
          show();
        });
        d.addEventListener('close', () => clearTimeout(timer));
        animate();
        const words = d.querySelector('.hm3-words');
        const links = c.words.length ? c.words : [[c.hz, c.py, c.meaning]];
        words.innerHTML = links
          .map(
            ([w, p, t], j) =>
              `<article><strong>${w}</strong> ${p} · ${esc(t)}<div>${phrase(w)}</div><div class="hlab-row">${button('s' + j, 'ฟังคำ')}${button('a' + j, 'ฟังประโยค')}${button('w' + j, 'คัดคำ')}${[
                ...new Set(w),
              ]
                .filter((h) => h !== c.hz)
                .map((h) => button('link' + j + h, h))
                .join('')}</div></article>`,
          )
          .join('');
        links.forEach(([w], j) => {
          on(d, 's' + j, () => core.speak(w));
          on(d, 'a' + j, () => core.speak(phrase(w)));
          on(d, 'w' + j, () =>
            run(
              [...w].map((h) => by.get(h)),
              'คัดคำ · ' + w,
              null,
              () => ({ stage: 0, m: 1 }),
            ),
          );
          for (const h of w)
            on(d, 'link' + j + h, () => {
              d.close();
              detail(by.get(h));
            });
        });
      })
      .catch(() => (d.innerHTML = 'โหลดข้อมูลไม่สำเร็จ <form method="dialog"><button>กลับ</button></form>'));
  }
  function book(el) {
    bookTools(el, selected, by, run, loadInk, button, on, core);
  }

  function daily(el) {
    const sizes = [5, 10, 15, 30, 60];
    const plan = store().plan?.day === today ? store().plan : null;
    if (plan) minutes = plan.minutes;
    const count = Math.max(1, Math.floor(minutes / 6));
    const needs = rows.filter(
      (c) => rec(c)?.writeDue <= today || ['gap', 'weak'].includes(heat(rec(c), today)),
    );
    const fresh = rows.filter((c) => !rec(c)).slice(0, count);
    const target = (fresh.length ? fresh : rows.slice(0, count)).map((c) => c.hz);
    const sets = plan?.sets || [
      needs.slice(0, count).map((c) => c.hz),
      target,
      target,
      target,
      target,
      [],
    ];
    const index = plan?.index ?? (sets[0].length ? 0 : 1);
    const times =
      minutes === 5
        ? [0.5, 1, 1, 0.5, 1, 1]
        : minutes === 10
          ? [1, 2, 3, 1, 2, 1]
          : [3, 5, 10, 3, 4, 5].map((t) => Math.floor((t * minutes) / 30));
    times[2] += minutes - times.reduce((a, b) => a + b);
    const names = ['ทวนตัวอ่อน', 'จำภาพ', 'คัดไล่ระดับ', 'เกมฟัง', 'สอบเขียน', 'แก้ตัวและสรุป'];
    const current = sets[index]?.map((h) => by.get(h)).filter(Boolean) || [];
    const cursor = plan?.cursor || 0;
    el.innerHTML = `<h3>ฝึกวันนี้ · ${today}</h3><div class="hlab-row">${sizes.map((n) => button('m' + n, n + ' นาที', minutes === n)).join('')}</div>
 <p>เวลาแนะนำ · คัดตัวละ ${minutes >= 30 ? 12 : 6} ช่อง · ${store().training?.day === today ? store().training.correct : 0} ครั้งที่ตอบถูกวันนี้</p>
 ${names.map((t, i) => `<div class="hm3-task ${i === index ? 'current' : ''}"><b>${i < index ? '✓' : i + 1} · ${t}</b><span>${i === 4 ? 'ปิดต้นแบบ' : sets[i].join(' ') || '—'}</span><span>${times[i] || '<1'} นาที</span></div>`).join('')}
 <div class="hlab-row">${index < 6 ? button('go', (cursor ? 'ต่อช่อง ' + (cursor + 1) + ' · ' : 'เริ่ม · ') + names[index], true) : '<b>✓ จบแผนวันนี้แล้ว</b>'}${plan ? button('reset', 'จัดแผนใหม่') : ''}</div>`;
    const put = (data) => core.setExt('hanziMaster', { plan: data });
    sizes.forEach((n) =>
      on(el, 'm' + n, () => {
        if (n !== minutes) {
          minutes = n;
          put(null);
          draw();
        }
      }),
    );
    on(el, 'reset', () => {
      put(null);
      draw();
    });
    const next = (_, missed = new Set()) => {
      sets[5] = [...new Set([...sets[5], ...missed])];
      put({ day: today, minutes, sets, index: index === 4 && !sets[5].length ? 6 : index + 1 });
      draw();
    };
    on(el, 'go', () => {
      put({ day: today, minutes, sets, index, cursor });
      if (!current.length) {
        next();
        return;
      }
      if (index === 3) {
        game(4, current[0], next);
        return;
      }
      const n = minutes >= 30 ? 12 : 6;
      const items = index === 2 ? current.flatMap((c) => Array(n).fill(c)) : current;
      run(
        items.slice(cursor),
        names[index],
        next,
        (j) => {
          const i = cursor + j;
          return {
            stage: index === 2 ? Math.floor(((i % n) * 4) / n) : index === 1 ? 2 : 3,
            m: index === 4 ? i % 5 : 1,
            preview: index === 1,
            offset: cursor,
          };
        },
        (done, missed) => {
          sets[5] = [...new Set([...sets[5], ...missed])];
          if (done + cursor < items.length)
            put({ day: today, minutes, sets, index, cursor: cursor + done });
          else put({ day: today, minutes, sets, index: index === 4 && !sets[5].length ? 6 : index + 1 });
        },
      );
    });
  }
  function arcade(el) {
    el.innerHTML = `<div class="hlab-row"><h3>สนามฝึก</h3><select aria-label="ด่าน">${stages.map((n, i) => `<option value="${i}">ด่าน ${i + 1} · ${(stages[i - 1] || 0) + 1}–${n}</option>`).join('')}</select></div><div class="hm3-games">${games.map((g, i) => button('g' + i, ['⚡', '✎', '🔎', '🧩', '🎧', '◫', '🌧', '🐉'][i] + ' ' + g)).join('')}</div><p>บอสมี 5 พลังชีวิต · เขียนให้ถูก 5 ครั้งจาก 6 ข้อ ทั้งฟัง แปล อ่าน และเติมคำ</p>`;
    games.forEach((_, i) =>
      on(el, 'g' + i, () => {
        const n = el.querySelector('select').selectedIndex;
        const pool = rows.slice(stages[n - 1] || 0, stages[n]);
        game(i, shuffle(pool)[0], null, pool, n);
      }),
    );
  }
  async function game(k, c, finish, pool = rows.slice(0, 80), level = 0) {
    if (k === 0) return run([c], games[k], finish, () => ({ stage: 2, m: 1, preview: 2 }));
    if (k === 7)
      return run(
        shuffle(pool).slice(0, 6),
        '🐉 ผู้พิทักษ์หมึก · ถูก 5 ครั้งเพื่อชนะ',
        (hits) => {
          if (hits >= 5) core.setExt('hanziMaster', { seals: { ...store().seals, [level]: true } });
          section = 4;
          draw();
          core.showToast?.(hits >= 5 ? 'ผ่านด่าน ' + (level + 1) + ' แล้ว' : 'ยังไม่ผ่าน · ลองอีกครั้ง');
        },
        (i) => ({ stage: 3, m: i % 5 }),
      );
    await loadInk([c]);
    const d = modal(root);
    d.innerHTML = `<div class="hlab-row"><b>${games[k]}</b>${button('exit', 'ออก')}</div><div class="hm3-game"></div><p role="status"></p>`;
    const panel = d.querySelector('.hm3-game'),
      msg = d.querySelector('p');
    on(d, 'exit', () => d.close());
    let done = false;
    const result = (ok, skill = 'meaning') => {
      if (done || !d.open) return;
      done = true;
      if (skill) save(c.hz, skill, ok);
      panel.inert = true;
      msg.innerHTML = `${ok ? '✓ ถูกต้อง' : 'ลองอีกครั้ง'} · ${c.hz} ${c.py} · ${c.th}<div>${button('again', finish ? 'ต่อไป' : 'เล่นอีกครั้ง', true)}</div>`;
      on(d, 'again', () => {
        d.close();
        if (finish) finish(+ok, new Set(ok ? [] : [c.hz]));
        else game(k, shuffle(pool)[0], null, pool, level);
      });
    };
    const hs = lines(c.hz),
      i = Math.floor(Math.random() * hs.length);
    if (k === 3) {
      puzzle(panel, c.hz);
      panel.querySelector('details').open = true;
      for (const evt of ['click', 'drop'])
        panel.addEventListener(evt, () => {
          if (panel.querySelector('[data-lab=reset]')) result(true, null);
        });
      return;
    }
    if (k === 1) {
      const opts = shuffle([
        hs[i],
        ...shuffle(
          [...hs.filter((_, j) => i !== j), ...lines('木')].filter((p) => String(p) !== String(hs[i])),
        ).slice(0, 2),
      ]);
      panel.innerHTML = `<h3>${c.py} · เติมขีดที่หาย</h3>${svg(hs.map((p, j) => (j === i ? '' : path(p, '#173555', 54))).join(''))}<div class="hlab-row">${opts.map((p, j) => button('o' + j, svg(path(p, '#187f9a', 56)))).join('')}</div>`;
      opts.forEach((p, j) => on(panel, 'o' + j, () => result(p === hs[i], null)));
      return;
    }
    if (k === 2) {
      const fake = Math.floor(Math.random() * 4);
      panel.innerHTML = `<h3>ตัวไหนมีขีดเกิน</h3><div class="hm3-games">${[0, 1, 2, 3]
        .map((j) =>
          button(
            'o' + j,
            svg(
              hs.map((p) => path(p, '#163553', 50)).join('') +
                (j === fake
                  ? path(
                      [
                        [660, 150],
                        [785, 255],
                      ],
                      '#163553',
                      52,
                    )
                  : ''),
            ),
          ),
        )
        .join('')}</div>`;
      for (let j = 0; j < 4; j++) on(panel, 'o' + j, () => result(j === fake, null));
      return;
    }
    const opts = shuffle([
      c,
      ...shuffle(pool.filter((a) => a.py !== c.py && a.hz !== c.hz && a.th !== c.th)).slice(0, 3),
    ]);
    if (k === 5) {
      const cards = shuffle(opts.flatMap((a, j) => [j, j + 4]));
      panel.innerHTML = `<div class="hm3-games">${cards.map((_, i) => button('o' + i, '？')).join('')}</div>`;
      let first = null,
        matched = 0,
        blocked = false;
      cards.forEach((n, j) =>
        on(panel, 'o' + j, (e) => {
          const b = e.currentTarget;
          if (blocked || first?.b === b) return;
          b.innerHTML = n < 4 ? opts[n].hz : opts[n - 4].th;
          if (!first) {
            first = { n, b };
            return;
          }
          const prev = first;
          first = null;
          if (n % 4 === prev.n % 4) {
            b.disabled = prev.b.disabled = true;
            save(opts[n % 4].hz, 'meaning', true);
            if (++matched === 4) result(true, null);
          } else {
            blocked = true;
            setTimeout(() => {
              blocked = false;
              b.textContent = prev.b.textContent = '？';
            }, 900);
          }
        }),
      );
      return;
    }
    panel.innerHTML = `<h3>${k === 4 ? 'ฟังแล้วเลือก' : c.th}</h3>${button('hear', 'ฟังซ้ำ')}<div class="${k === 6 ? 'hm3-rain' : 'hlab-row'}">${opts.map((a, j) => button('o' + j, a.hz)).join('')}</div><progress max="8000" value="8000"></progress>`;
    if (k === 4) core.speak(c.hz);
    on(panel, 'hear', () => core.speak(c.hz));
    opts.forEach((a, j) => on(panel, 'o' + j, () => result(a === c, k === 4 ? 'read' : 'meaning')));
    const end = performance.now() + 8000;
    function tick() {
      if (done || !d.open) return;
      const left = end - performance.now();
      panel.querySelector('progress').value = left;
      if (left <= 0) result(false, k === 4 ? 'read' : 'meaning');
      else requestAnimationFrame(tick);
    }
    tick();
  }
  function wind(el) {
    const s = store(),
      won = Object.keys(s.seals || {}),
      collection = rows.filter((c) => rec(c)?.skills?.write?.hit);
    el.innerHTML = `<h3>Windward · หอหมึก</h3><p>เซฟในเครื่อง · รับรางวัลใน Windward → ภารกิจ → หอหมึก</p>
 <div class="hm3-task">คัดหรือเขียนถูก 6 ครั้งวันนี้ · ${s.training?.day === today ? s.training.writing : 0}/6 <b>+10 เหรียญ</b></div>
 <div class="hm3-task">เขียนเองครบ 5 ตัว · ${collection.length} ตัว <b>ชั้นหนังสือ</b></div>
 <div class="hm3-task">ฝึกต่อเนื่อง ${s.training?.chain || 0} วัน <b>ครบ 3 วัน +15 เหรียญ</b></div>
 <p>ตราผู้พิทักษ์ ${won.length}/7 · ชนะบอสแรกเพื่อเปิดสวนหมึกใน Windward</p>${button('fight', 'ท้าบอส', true)}
 <h3>สมุดสะสม</h3><div class="hm3-map">${collection.map((c) => button('h' + c.i, c.hz)).join('')}</div>`;
    on(el, 'fight', () => {
      section = 2;
      draw();
    });
    collection.forEach((c) => on(el, 'h' + c.i, () => detail(c)));
  }
  draw();
}
