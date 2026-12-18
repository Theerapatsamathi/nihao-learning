import { arrowAngle } from './hanzi-guides.js';
import {
  choices,
  preferences,
  saveFlow,
  saveAutoSpeak,
  playComboChime,
  modeRow,
  paperRows,
  bindChoices,
  styles,
  styleNames,
} from './hanzi-controls.js';
import sourceUrl from './hanzi-strokes.json?url';
import {
  strokeJudge,
  metrics,
  hasMastery,
  sentences,
  glyphs,
  lines,
  phase,
  check,
  sizeFor,
  levels,
  skills,
  score,
} from './hanzi-memory.js';
import {
  ALL_BOOTCAMP_CHARS as all,
  BOOTCAMP_CHAR_MAP as map,
  HANZI_BOOTCAMP_DECKS as decks,
} from './hanzi-master-data.js';
const btn = (id, label, primary = false) =>
  `<button type="button" class="${primary ? 'btn-primary' : 'btn-secondary'} m1-mini-btn" data-lab="${id}">${label}</button>`;
const svg = (body) => `<svg viewBox="0 0 1024 1024" aria-hidden="true">${body}</svg>`;
const path = (p, color, width = 36, extra = '') =>
  `<polyline points="${p.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const shape = (h, paint) =>
  svg(
    `<g transform="translate(0 900) scale(1 -1)">${glyphs[h].strokes.map((d, i) => `<path fill="${paint(i)}" d="${d}"/>`).join('')}</g>`,
  );
export const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const labels = ['คัดตาม', 'ลายน้ำจาง', 'เขียนเอง', 'สอบความจำ'];
const modes = ['ฟังเสียง', 'ดูความหมาย', 'ดูพินอิน', 'เติมคำ', 'ฟังประโยค'];
const record = (core, h) => core.getExt('hanziMaster')?.chars?.[h];
function modal(host) {
  const d = document.createElement('dialog');
  d.className = 'hm-lab';
  host.append(d);
  d.onclose = () => d.remove();
  d.showModal();
  return d;
}
function guide(refs, i) {
  const p = refs[i];
  if (!p) return '';
  const [x, y] = p.at(-1),
    angle = arrowAngle(p);
  return (
    path(p, '#087eb2', 24, 'class="hlab-flow" pathLength="100"') +
    `<circle cx="${p[0][0]}" cy="${p[0][1]}" r="20" fill="#0c997a"/><path transform="translate(${x} ${y}) rotate(${angle})" fill="#087eb2" d="M21 0 L-42 -29 V29Z"/>`
  );
}
function surface(el, h, stage, ink, color, faded, ghost = 0, style = 'standard') {
  const refs = lines(h, style);
  const guideLayer =
    stage >= 2
      ? ''
      : style === 'brush'
        ? glyphs[h].strokes
            .map(
              (d) =>
                `<path transform="translate(0 900) scale(1 -1)" d="${d}" fill="#64748b" opacity="${stage === 0 ? 0.27 : faded}"/>`,
            )
            .join('')
        : refs.map((p) => path(p, stage === 0 ? '#d0d8e2' : `rgba(75,101,145,${faded})`, 48)).join('');
  const feedback = new WeakMap(),
    judge = strokeJudge(refs);
  const ends = new WeakMap();
  const draw = () => {
    el.innerHTML = svg(
      guideLayer +
        ink
          .map((p) => {
            const age = performance.now() - ends.get(p);
            if (ghost === 3 || (ghost === 2 && ends.has(p))) return '';
            return path(
              p,
              feedback.get(p) || color,
              36,
              ghost === 1 && ends.has(p) ? 'opacity="' + Math.max(0, 1 - age / 3000) + '"' : '',
            );
          })
          .join('') +
        (stage === 0 ? guide(refs, Math.max(0, ink.length - (active !== null || pendingBad ? 1 : 0))) : ''),
    );
  };
  let active = null;
  let retryTimer = null;
  let pendingBad = null;
  const clearRetry = () => {
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (pendingBad && ink.at(-1) === pendingBad) ink.pop();
    pendingBad = null;
  };
  const point = (e) => {
    const r = el.getBoundingClientRect();
    return [((e.clientX - r.left) * 1024) / r.width, ((e.clientY - r.top) * 1024) / r.height];
  };
  el.onpointerdown = (e) => {
    if (active !== null || e.button !== 0) return;
    e.preventDefault();
    clearRetry();
    active = e.pointerId;
    el.setPointerCapture(active);
    ink.push([point(e)]);
    el.dispatchEvent(new CustomEvent('stroke-start'));
    draw();
  };
  el.onpointermove = (e) => {
    if (active === e.pointerId) {
      ink.at(-1).push(point(e));
      draw();
    }
  };
  el.onpointerup = (e) => {
    if (active === e.pointerId) {
      const current = ink.at(-1);
      current.push(point(e));
      ends.set(current, performance.now());
      let rejected = false;
      if (stage === 0) {
        const error = judge(current, ink.length - 1);
        const bad = Boolean(error);
        feedback.set(current, bad ? '#d43246' : '#138562');
        if (bad) {
          rejected = true;
          pendingBad = current;
          el.dispatchEvent(new CustomEvent('stroke-error', { detail: error }));
          retryTimer = setTimeout(() => {
            retryTimer = null;
            if (!el.isConnected || el.style.pointerEvents === 'none') {
              pendingBad = null;
              return;
            }
            if (pendingBad && ink.at(-1) === pendingBad) {
              ink.pop();
              pendingBad = null;
              draw();
            }
          }, 360);
        }
      }
      active = null;
      draw();
      if (!rejected) {
        el.dispatchEvent(
          new CustomEvent('stroke-end', { detail: { count: ink.length, expected: refs.length } }),
        );
      }
      if (ghost === 1) {
        const end = performance.now() + 3100;
        function fade() {
          if (!el.isConnected || el.style.pointerEvents === 'none' || performance.now() > end) return;
          draw();
          setTimeout(fade, 65);
        }
        fade();
      }
    }
  };
  el.onpointercancel = el.onlostpointercapture = (e) => {
    if (active === e.pointerId) {
      ink.pop();
      active = null;
      draw();
    }
  };
  el.oncontextmenu = (e) => e.preventDefault();
  draw();
  return draw;
}
function prompt(c, m) {
  const word = c.ex.split(' ')[0];
  const sentence = sentences[c.hz] || `请跟我读：“${word}”。`;
  const question = [
    `ฟังแล้วเขียน · ${c.th}`,
    c.th,
    all.some((a) => a.hz !== c.hz && a.py === c.py) ? c.py + ' · ' + c.th : c.py,
    `${word.replaceAll(c.hz, '□')} · ${c.th}`,
    `ฟังประโยคแล้วเขียนตัวที่หมายถึง “${c.th}”`,
  ][m];
  return { question, sound: m === 4 ? sentence : c.hz };
}
export { modal, svg, path, shape, surface, guide };
export function exercise(
  core,
  d,
  save,
  queue,
  title,
  finish,
  color = '#102342',
  sheet = false,
  checkpoint,
  options = {},
) {
  let index = 0,
    hits = 0,
    attempted = 0,
    combo = 0;
  const missed = new Set();
  const endless = Boolean(options?.endless && typeof options?.refill === 'function');
  let completed = false;
  let autoTimer = null;
  const clearAuto = () => {
    if (autoTimer !== null) {
      clearTimeout(autoTimer);
      autoTimer = null;
    }
  };
  const dashboardOpen = Boolean(d.parentElement?.querySelector('.hlab-table'));
  d.addEventListener('close', () => {
    clearAuto();
    if (!completed && dashboardOpen) finish?.();
  });
  d.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      const target = d.querySelector('[data-lab="next"], [data-lab="done"]');
      if (target) {
        e.preventDefault();
        target.click();
      }
    }
  };
  const defaults = preferences();
  let flow = defaults.flow !== false;
  let autoSpeak = defaults.autoSpeak !== false;
  let blankPaper = queue[0]?.grid === 3;
  function showSummary() {
    clearAuto();
    const totalDone = endless ? attempted : queue.length;
    const missedItems = [...missed]
      .map((hz) => queue.find((q) => q.c.hz === hz))
      .filter(Boolean);
    d.innerHTML = `<h2>ถูก ${hits} จาก ${totalDone} ครั้ง</h2><p>${missed.size ? 'ฝึกเพิ่ม · ' + missedItems.map((q) => q.c.label || q.c.hz).join('  ') : totalDone ? 'ทำได้ครบทุกข้อ' : 'ยังไม่ได้เริ่มเขียน'}</p><div class="hlab-row">${missedItems.length ? btn('repair-missed', `🔥 ซ่อม ${missedItems.length} ตัวที่พลาดทันที`, true) : ''}${btn('done', 'เสร็จแล้ว', !missedItems.length)}</div>`;
    const repairBtn = d.querySelector('[data-lab="repair-missed"]');
    if (repairBtn)
      repairBtn.onclick = () => {
        const repairQueue = missedItems.map((q) => ({
          ...q,
          stage: Math.min(q.stage, 1),
          repeat: false,
          dictation: false,
        }));
        exercise(core, d, save, repairQueue, `🔥 ซ่อม ${repairQueue.length} ตัวที่พลาด`, finish, color, true);
      };
    const doneBtn = d.querySelector('[data-lab="done"]');
    if (doneBtn)
      doneBtn.onclick = () => {
        completed = true;
        d.close();
        finish?.(hits, missed);
      };
  }
  function render() {
    clearAuto();
    let submitted = false;
    const {
        c,
        stage,
        m,
        preview,
        dictation = false,
        ghost = 0,
        grid = defaults.grid,
        style = defaults.style,
        offset = 0,
      } = queue[index],
      h = c.hz;
    const activeGrid = blankPaper ? 3 : grid === 3 ? 0 : grid;
    const { question, sound } = prompt(c, m);
    const ink = [];
    const refs = lines(h, style),
      judge = strokeJudge(refs);
    const model = (paint) =>
      style === 'brush' ? shape(h, paint) : svg(refs.map((p, i) => path(p, paint(i), 46)).join(''));
    const act = (id, fn) => {
      const b = d.querySelector(`[data-lab="${id}"]`);
      if (b) b.onclick = fn;
    };
    const idleHint = () =>
      dictation
        ? '🎧 ฟังเสียงแล้วเขียนลงช่อง (แตะใบ้ความหมาย/ใบ้ขีดแรกได้)'
        : ghost
          ? ['', 'หมึกจางใน 3 วินาที', 'ซ่อนทุกขีดเมื่อยกปากกา', 'หมึกล่องหน · กดตรวจเพื่อดูผล'][ghost]
          : flow
            ? stage === 0
              ? 'เริ่มที่จุดสีเขียว ลากครบทุกขีดจะไปต่อให้อัตโนมัติ'
              : 'เขียนครบทุกขีดแล้วไปต่ออัตโนมัติ (หรือกดตรวจ)'
            : stage === 0
              ? 'เริ่มที่จุดสีเขียว แล้วลากตามลูกศร'
              : 'เขียนให้ครบทุกขีดแล้วกดตรวจ';
    d.innerHTML = `<div class="hlab-row"><b>${title} · ${endless ? `ผ่าน ${hits} (ข้อ ${index + 1})` : `${offset + index + 1}/${offset + queue.length}`}</b><button type="button" class="btn-secondary m1-mini-btn hc-flow-toggle" data-lab="flow" aria-pressed="${flow}">⚡ คัดต่อเนื่อง${flow ? '' : ' (ปิด)'}</button><button type="button" class="btn-secondary m1-mini-btn hc-speak-toggle" data-lab="autospeak" aria-pressed="${autoSpeak}">${autoSpeak ? '🔊 อ่านเสียง' : '🔇 ปิดเสียง'}</button><button type="button" class="btn-secondary m1-mini-btn hc-grid-toggle" data-lab="grid" aria-pressed="${blankPaper}">${blankPaper ? 'กระดาษเปล่า' : 'เส้นประ'}</button>${btn('expand', d.classList.contains('wide') ? 'ย่อ' : 'ขยายเต็มจอ')}${btn('exit', endless ? 'จบ & สรุป' : 'ออก')}</div>
 ${endless ? '' : `<progress value="${offset + index}" max="${offset + queue.length}"></progress>`}
 <small>${styleNames[styles.indexOf(style)]} · ${dictation ? '🎧 ฟังแล้วเขียน' : labels[stage]} · ${stage === 3 ? modes[m] : combo >= 2 ? `<span class="hc-combo-badge">🔥 คอมโบ x${combo}</span>` : 'ถูกติดกัน ' + combo + ' ครั้ง'}</small>
 <h2 class="hlab-prompt">${dictation ? '🎧 ฟังเสียงแล้วเขียน' : stage < 2 ? (c.label || h) + ' · ' + c.py + ' · ' + c.th : stage === 2 ? c.py + ' · ' + c.th : question}</h2>
 <div class="hlab-pair"><div class="hlab-pad"></div><div class="hlab-answer" hidden></div></div>
 <div class="hlab-msg" role="status"></div>
 <div class="hlab-row actions">${btn('sound', 'ฟังอีกครั้ง')}${dictation ? btn('hint-th', '💡 ใบ้ความหมาย') + btn('hint-stroke', '✏️ ใบ้ขีดแรก') : ''}${btn('undo', 'ย้อนขีด')}${btn('clear', 'ล้าง')}${btn('check', 'ตรวจคำตอบ', true)}${btn('giveup', 'นึกไม่ออก')}</div>`;
    act('exit', () => {
      if (endless && attempted > 0) showSummary();
      else d.close();
    });
    act('grid', () => {
      blankPaper = !blankPaper;
      const g = blankPaper ? 3 : grid === 3 ? 0 : grid;
      pad.dataset.grid = g;
      d.querySelector('.hlab-answer').dataset.grid = g;
      const gb = d.querySelector('[data-lab="grid"]');
      if (gb) {
        gb.setAttribute('aria-pressed', String(blankPaper));
        gb.textContent = blankPaper ? 'กระดาษเปล่า' : 'เส้นประ';
      }
    });
    act('autospeak', () => {
      autoSpeak = !autoSpeak;
      saveAutoSpeak(autoSpeak);
      const sb = d.querySelector('[data-lab="autospeak"]');
      if (sb) {
        sb.setAttribute('aria-pressed', String(autoSpeak));
        sb.textContent = autoSpeak ? '🔊 อ่านเสียง' : '🔇 ปิดเสียง';
      }
      if (autoSpeak) core.speak(c.sound || sound);
    });
    act('flow', () => {
      flow = !flow;
      saveFlow(flow);
      const b = d.querySelector('[data-lab="flow"]');
      if (b) {
        b.setAttribute('aria-pressed', String(flow));
        b.textContent = `⚡ คัดต่อเนื่อง${flow ? '' : ' (ปิด)'}`;
      }
      if (!submitted) msg.textContent = idleHint();
    });
    act('expand', () => {
      d.classList.toggle('wide');
      d.querySelector('[data-lab=expand]').textContent = d.classList.contains('wide')
        ? 'ย่อ'
        : 'ขยายเต็มจอ';
    });
    const pad = d.querySelector('.hlab-pad'),
      msg = d.querySelector('.hlab-msg'),
      actions = d.querySelector('.actions');
    pad.dataset.grid = activeGrid;
    d.querySelector('.hlab-answer').dataset.grid = activeGrid;
    pad.addEventListener('stroke-error', ({ detail }) => {
      msg.textContent = 'ขีดที่ ' + (detail.i + 1) + ' · ' + detail.why + ' · ลองลากขีดนี้ใหม่อีกครั้ง';
    });
    pad.addEventListener('stroke-start', clearAuto);
    pad.addEventListener('stroke-end', ({ detail }) => {
      clearAuto();
      if (!flow || ghost === 3 || submitted) return;
      if (detail.count === detail.expected) {
        const issue = check(h, ink, style);
        if (!issue) {
          autoTimer = setTimeout(() => {
            if (pad.isConnected && d.open && !submitted) submit(false);
          }, 180);
        } else {
          msg.textContent =
            'ขีดที่ ' + (issue.i + 1) + ' · ' + issue.why + ' · กดย้อนขีดเพื่อแก้ หรือกดตรวจคำตอบ';
        }
      } else if (detail.count > detail.expected) {
        msg.textContent =
          'ขีดเกินจำนวน (' + detail.count + '/' + detail.expected + ') · กดย้อนขีดหรือตรวจคำตอบ';
      }
    });

    if (title.startsWith('🐉'))
      d.querySelector('small').textContent =
        'พลังบอส ' + '♥'.repeat(Math.max(0, 5 - hits)) + ' · ' + modes[m];
    if (preview) {
      pad.innerHTML = model(() => '#142340');
      actions.hidden = true;
      let left = Number(preview) === 2 ? 2 : 5;
      const tick = () => {
        if (!pad.isConnected || !d.open) return;
        if (left) {
          msg.textContent = `จำรูปไว้ · ซ่อนใน ${left--} วินาที`;
          setTimeout(tick, 1000);
        } else {
          queue[index].preview = false;
          render();
        }
      };
      tick();
      return;
    }
    if (dictation || (stage === 3 && (m === 0 || m === 4))) core.speak(c.sound || sound);
    else if (autoSpeak) core.speak(c.sound || sound);
    const draw = surface(
      pad,
      h,
      stage,
      ink,
      color,
      Math.max(0.1, 0.32 - 0.22 * ((offset + index) / (offset + queue.length) - 0.25) * 4),
      ghost,
      style,
    );
    act('sound', () => core.speak(c.sound || sound));
    act('hint-th', () => {
      const h2 = d.querySelector('.hlab-prompt');
      if (h2) h2.textContent = `🎧 ${c.th}`;
    });
    act('hint-stroke', () => {
      if (submitted) return;
      const svgEl = pad.querySelector('svg');
      if (svgEl) {
        svgEl.insertAdjacentHTML('beforeend', guide(refs, Math.min(ink.length, refs.length - 1)));
        setTimeout(() => {
          if (!submitted && pad.isConnected) draw();
        }, 1400);
      }
    });
    act('undo', () => {
      clearAuto();
      ink.pop();
      msg.textContent = 'ลองลากตามไกด์อีกครั้ง';
      draw();
    });
    act('clear', () => {
      clearAuto();
      ink.length = 0;
      msg.textContent = 'เริ่มเขียนใหม่';
      draw();
    });
    msg.textContent = idleHint();
    function advance() {
      clearAuto();
      index++;
      if (endless && index + 2 >= queue.length) {
        const more = options.refill(missed);
        if (Array.isArray(more) && more.length) queue.push(...more);
      }
      if (index < queue.length) {
        render();
        return;
      }
      showSummary();
    }
    function submit(giveup) {
      if (submitted) return;
      clearAuto();
      if (!giveup && !ink.length) {
        msg.textContent = 'ลองเขียนก่อน หรือเลือกนึกไม่ออก';
        return;
      }
      submitted = true;
      attempted++;
      const issue = giveup ? { i: 0, why: 'ดูต้นแบบแล้วลองอีกครั้ง' } : check(h, ink, style);
      const ok = !issue;
      if (ok) {
        hits++;
        combo++;
        playComboChime(combo, true);
      } else {
        combo = 0;
        missed.add(h);
        playComboChime(1, false);
      }
      save(h, stage < 2 ? 'trace' : 'write', ok);
      checkpoint?.(index + 1, missed);
      if ((!sheet || endless) && !ok && !queue[index].repeat && queue.length > 1)
        queue.splice(index + 3, 0, { ...queue[index], stage: Math.min(2, queue[index].stage), repeat: true });
      const answer = d.querySelector('.hlab-answer');
      pad.style.pointerEvents = 'none';
      pad.innerHTML = svg(ink.map((p, i) => path(p, judge(p, i) ? '#d43246' : '#138562')).join(''));
      msg.textContent = `${ok ? '✓ ถูกต้อง' : issue.why + ' · ขีดที่ ' + (issue.i + 1)} · ${c.label || h} ${c.py} · ${c.th}`;
      const showFullReview = () => {
        clearAuto();
        pad.classList.remove('is-ok');
        answer.hidden = false;
        answer.innerHTML = model((i) => (issue?.i === i ? '#e44155' : '#13755f'));
        actions.innerHTML =
          btn('demo', 'ดูขีดซ้ำ') + btn('next', index + 1 === queue.length ? 'ดูผล' : 'ถัดไป →', true);
        const demo = () => {
          answer.innerHTML = svg(
            refs.map((p) => path(p, '#ccd6e4')).join('') + guide(refs, issue?.i ?? 0),
          );
          let i = issue?.i ?? 0;
          const frame = answer.firstChild;
          function step() {
            if (!frame.isConnected) return;
            frame.innerHTML =
              refs.map((p, j) => path(p, j < i ? '#203657' : '#ccd6e4')).join('') + guide(refs, i);
            if (++i <= refs.length) setTimeout(step, 850);
          }
          step();
        };
        act('demo', demo);
        if (issue && !giveup)
          setTimeout(() => {
            if (answer.isConnected && !d.querySelector('[data-lab=apply]')) demo();
          }, 1100);
        if (!giveup && !d.querySelector('.hm3-report')) {
          const report = document.createElement('div');
          report.className = 'hm3-report';
          actions.after(report);
          const review = () => {
            const { values, i, hint } = metrics(h, ink, style);
            report.innerHTML =
              values.map(([k, n]) => `<span>${k} <b>${n}%</b></span>`).join('') +
              `<p>ขีด ${i + 1} · ${hint} · คะแนนประมาณ</p>` +
              btn('overlay', 'ซ้อนต้นแบบ') +
              btn('repair', 'แก้เฉพาะขีด ' + (i + 1));
            act('overlay', () => {
              pad.innerHTML = svg(
                refs.map((p) => path(p, '#2ebfc07a', 65)).join('') +
                  ink.map((p) => path(p, color)).join(''),
              );
            });
            act('repair', () => {
              const redo = [];
              pad.style.pointerEvents = '';
              surface(pad, h, 1, redo, color, 0.24, 0, style);
              report.innerHTML =
                '<p>เขียนขีดที่ ' +
                (i + 1) +
                ' ใหม่บนช่องซ้าย · ฝึกซ้ำไม่เปลี่ยนคะแนนเดิม</p>' +
                btn('apply', 'เทียบอีกครั้ง');
              act('apply', () => {
                if (!redo.length) return;
                ink[i] = redo.at(-1);
                ink.splice(refs.length);
                pad.style.pointerEvents = 'none';
                pad.innerHTML = svg(ink.map((p) => path(p, color)).join(''));
                msg.textContent = check(h, ink, style)?.why || '✓ แก้ถูกต้องแล้ว';
                review();
              });
            });
          };
          review();
        }
        act('next', advance);
      };
      if (ok && flow) {
        pad.classList.add('is-ok');
        actions.innerHTML =
          btn('details', 'ดูผลละเอียด') +
          btn('next', index + 1 === queue.length ? 'ดูสรุป' : 'ถัดไป →', true);
        act('details', showFullReview);
        act('next', advance);
        autoTimer = setTimeout(() => {
          if (pad.isConnected && d.open) advance();
        }, 550);
        return;
      }
      showFullReview();
    }
    act('check', () => submit(false));
    act('giveup', () => submit(true));
  }
  render();
}
export function mountSheet(core, host, c, save, finish, color) {
  const el = host.querySelector('.hlab-sheet');
  const prefs = preferences();
  let n = sizeFor(record(core, c.hz)),
    mode = 0;
  el.innerHTML =
    choices(
      'size',
      'จำนวนช่อง',
      levels.map((v, i) => `<span>${['เบา', 'ปกติ', 'เข้มข้น', 'ฝึกหนัก'][i]}</span> <b>${v}</b>`),
      levels.indexOf(n),
    ) +
    '<div class="hlab-plan"></div>' +
    paperRows(prefs) +
    modeRow(mode) +
    '<button type="button" class="btn-primary hc-start" data-lab="start"></button><small class="hc-note" aria-live="polite"></small>';
  const start = el.querySelector('.hc-start'),
    plan = el.querySelector('.hlab-plan');
  function update() {
    const regular = mode === 0;
    el.querySelector('.hc-size').hidden = !regular;
    plan.hidden = !regular;
    plan.innerHTML = labels
      .map(
        (l, j) =>
          `<div>${l}<strong>${Array.from({ length: n }, (_, i) => phase(i, n)).filter((v) => v === j).length} ช่อง</strong></div>`,
      )
      .join('');
    start.textContent = [`เริ่มคัด ${n} ช่อง`, 'เริ่มฝึกหมึกหาย 4 รอบ', 'ดู 5 วินาที แล้วเขียนเอง', 'เริ่มสอบ 1 ตัว'][
      mode
    ];
    el.querySelector('.hc-note').textContent = [
      'ปรับจำนวนเริ่มต้นตามผลเขียนเอง · ตรวจรูปและลำดับขีดโดยประมาณ',
      'คัดตาม → หมึกจาง → หายเมื่อยกปากกา → หมึกล่องหน',
      'จำภาพก่อนซ่อนต้นแบบ แล้วเขียนโดยไม่มีไกด์',
      'ฟังเสียงและดูคำแปล แล้วเขียนจากความจำ',
    ][mode];
  }
  bindChoices(el, prefs, (group, i) => {
    if (group === 'size') n = levels[i];
    if (group === 'mode') mode = i;
    update();
  });
  start.onclick = () => {
    const jobs =
      mode === 0
        ? Array.from({ length: n }, (_, i) => ({
            stage: phase(i, n),
            preview: phase(i, n) === 2 && phase(i - 1, n) === 1,
            m: Math.max(0, i - Math.ceil(0.75 * n)) % 5,
          }))
        : mode === 1
          ? [0, 1, 2, 3].map((ghost) => ({ stage: ghost ? 2 : 0, m: 1, ghost }))
          : [{ stage: mode === 3 ? 3 : 2, preview: mode === 2, m: mode === 3 ? 0 : 1 }];
    exercise(
      core,
      modal(host),
      save,
      jobs.map((job) => ({ ...job, c, ...prefs })),
      'ฝึกเขียน',
      finish,
      color,
      true,
    );
  };
  update();
}

export function quiz(core, host, save, items, title, finish, mode = -1) {
  if (!items.length) return;
  exercise(
    core,
    modal(host),
    save,
    items.map((c, i) => ({ c, stage: 3, m: mode < 0 ? i % 5 : mode })),
    title,
    finish,
  );
}
export function dashboard(store, today) {
  const rows = all.filter((c) => store.chars?.[c.hz]);
  const pct = (c, k) => score(store.chars[c.hz], k);
  const due = rows
    .filter((c) => store.chars[c.hz].writeDue <= today)
    .sort((a, b) => store.chars[a.hz].writeDue.localeCompare(store.chars[b.hz].writeDue));
  const weak = rows
    .filter((c) => ['write', 'read', 'meaning'].some((k) => (pct(c, k) ?? 0) < 80))
    .sort((a, b) => (pct(a, 'write') ?? 0) - (pct(b, 'write') ?? 0));
  return {
    due,
    weak,
    html: `<section class="hm-pb-card"><h3>听写 · เขียนตามคำบอก</h3>
 <div class="hlab-row"><select aria-label="ชุดอักษร" id="hlab-deck"><option value="">ทุกชุด</option>${decks.map((d) => `<option value="${d.id}">${d.title}</option>`).join('')}</select><select aria-label="รูปแบบโจทย์" id="hlab-mode"><option value="-1">ผสม 5 แบบ</option>${modes.map((m, i) => `<option value="${i}">${m}</option>`).join('')}</select>${btn('dictate', 'เริ่ม 5 ข้อ', true)}</div>
 <h3>ความจำรายตัว · ${rows.length}/${all.length}</h3>
 <div class="hlab-row">${due.length ? btn('due', 'ถึงเวลาเขียนซ้ำ ' + due.length + ' ตัว', true) : 'ไม่มีรอบเขียนค้างวันนี้'}${weak.length ? btn('weak', 'ฝึกเฉพาะจุดอ่อนของฉัน') : ''}</div>
 <p>ทวนวันที่ 1 · 3 · 7 · 14 · 30 หลังเริ่มเขียนเอง ถ้าผิดจะเริ่มรอบใหม่พรุ่งนี้</p>
 <div class="hlab-table"><table><thead><tr><th>อักษร</th><th>อ่าน</th><th>แปล</th><th>คัด</th><th>เขียนเอง</th><th>สถานะ</th><th>ทวนครั้งหน้า</th></tr></thead>
 <tbody>${rows.map((c) => `<tr><td>${btn(c.hz, c.hz)}</td>${skills.map((k) => `<td>${pct(c, k) === null ? '—' : pct(c, k) + '%'}</td>`).join('')}<td>${pct(c, 'write') === null ? 'รอสอบ' : pct(c, 'write') < 80 ? 'คัดเพิ่ม' : weak.includes(c) ? 'ทวนอ่าน/แปล' : hasMastery(store.chars[c.hz]) ? 'แม่นแล้ว' : 'รอทวนข้ามวัน'}</td><td>${store.chars[c.hz].writeDue || '—'}</td></tr>`).join('')}</tbody></table></div>
 <small>— ยังไม่มีผล · แตะอักษรเพื่อฝึกซ้ำ · <a href="${sourceUrl}" download>ข้อมูลขีด</a> · <a href="/vendor/hanzi-strokes-license.txt" target="_blank">Hanzi Writer Data / Arphic</a></small></section>`,
  };
}
export function bindDashboard(core, host, save, state, redraw, drill) {
  host.querySelectorAll('[data-lab]').forEach(
    (b) =>
      (b.onclick = () => {
        const key = b.dataset.lab,
          pool = all.filter(
            (c) =>
              !host.querySelector('#hlab-deck').value ||
              host.querySelector('#hlab-deck').value === c.deckId,
          );
        if (key === 'weak') {
          const items = state.weak.filter((c) => (score(record(core, c.hz), 'write') ?? 0) < 80);
          if (!items.length) {
            drill(state.weak);
            return;
          }
          quiz(core, host, save, items.slice(0, 5), 'ฝึกเขียนจุดอ่อน', redraw);
          return;
        }
        const dict = key === 'dictate';
        quiz(
          core,
          host,
          save,
          dict ? shuffle(pool).slice(0, 5) : key === 'due' ? state.due.slice(0, 10) : [map.get(key)],
          dict ? '听写' : 'ทวนเขียน',
          redraw,
          dict ? +host.querySelector('#hlab-mode').value : -1,
        );
      }),
  );
}
// Component labels followed by zero-based stroke boundaries. Other glyphs use individual strokes.
const parts = {
  明: ['日月', 4],
  休: ['亻木', 2],
  好: ['女子', 3],
  林: ['木木', 4],
  森: ['木木木', 4, 8],
  看: ['龵目', 4],
  你: ['亻尔', 2],
  他: ['亻也', 2],
  妈: ['女马', 3],
  爸: ['父巴', 4],
  听: ['口斤', 3],
  想: ['相心', 9],
  吃: ['口乞', 3],
  喝: ['口曷', 3],
  茶: ['艹人木', 3, 5],
  菜: ['艹采', 3],
  钱: ['钅戋', 5],
  冷: ['冫令', 2],
  安: ['宀女', 3],
  话: ['讠舌', 2],
  说: ['讠兑', 2],
  请: ['讠青', 2],
  谢: ['讠射', 2],
  字: ['宀子', 3],
  多: ['夕夕', 3],
  家: ['宀豕', 3],
  友: ['𠂇又', 2],
  左: ['𠂇工', 2],
  右: ['𠂇口', 2],
};
export function puzzle(root, h) {
  const [labelsText, ...cuts] = parts[h] || [
    '',
    ...lines(h)
      .slice(1)
      .map((_, i) => i + 1),
  ];
  const names = [...labelsText];
  const groups = cuts.length + 1;
  const colors = ['#1565c0', '#d45616', '#00826c', '#8a4cca'];
  const group = (i) => cuts.filter((n) => n <= i).length;
  const tile = (j) => shape(h, (i) => (group(i) === j ? colors[j % 4] : 'transparent'));
  let next = 0,
    drag;
  root.innerHTML = `<details><summary>🧩 ${names.length ? [...names].join(' + ') : 'แยกทีละขีด'} · เกมประกอบอักษร</summary><small>เรื่องเล่าใช้ช่วยจำ · แตะหรือลากชิ้นส่วนตามลำดับขีดเข้ากรอบ</small><div class="hlab-row"><div class="hlab-target"></div><div class="hlab-pieces"></div></div><span role="status"></span></details>`;
  const target = root.querySelector('.hlab-target'),
    pieces = root.querySelector('.hlab-pieces'),
    msg = root.querySelector('[role=status]');
  function paint() {
    target.innerHTML = shape(h, (i) => (group(i) < next ? colors[group(i) % 4] : '#e2e8f0'));
    target.querySelectorAll('path').forEach((p, i) => {
      if (group(i) === next - 1)
        p.animate?.(
          [
            { transform: 'translateY(200px)', opacity: 0 },
            { transform: 'none', opacity: 1 },
          ],
          300,
        );
    });
    pieces.innerHTML = shuffle(Array.from({ length: groups - next }, (_, i) => i + next))
      .map(
        (j) =>
          `<button type="button" draggable="true" aria-label="ชิ้นส่วน ${names[j] || j + 1}" data-part="${j}">${tile(j)}${names[j] || ''}</button>`,
      )
      .join('');
    if (next === groups) {
      msg.textContent = 'ถูกต้อง · ' + h;
      pieces.innerHTML = btn('reset', 'เล่นอีกครั้ง');
      pieces.firstChild.onclick = () => {
        next = 0;
        msg.textContent = '';
        paint();
      };
      return;
    }
    pieces.querySelectorAll('button').forEach((b) => {
      b.onclick = () => pick(+b.dataset.part);
      b.ondragstart = (e) => {
        drag = +b.dataset.part;
        e.dataTransfer.setData('text/plain', String(drag));
      };
    });
  }
  function pick(j) {
    if (names.length && names[j] === names[next]) j = next;
    if (j !== next) {
      msg.textContent = 'ลองดูว่าขีดไหนมาก่อน';
      return;
    }
    next++;
    msg.textContent = 'ถูกแล้ว';
    paint();
  }
  target.ondragover = (e) => e.preventDefault();
  target.ondrop = (e) => {
    e.preventDefault();
    pick(drag);
    drag = null;
  };
  paint();
}
const pairs = [
  ['日目', 'ขีดด้านในหนึ่งหรือสองเส้น', [2], [2, 3]],
  ['木本', '本 เพิ่มขีดสั้นที่โคนต้น', [], [4]],
  ['末未', '末 ขีดบนยาว · 未 ขีดล่างยาว', [0], [1]],
  ['人入', 'คน rén กับ เข้า rù ดูจุดที่ขีดมาบรรจบ', [0], [1]],
  ['人八', '八 แยกออกจากกันด้านบน', [0, 1], [0, 1]],
  ['土士', '土 ดิน ขีดล่างยาว · 士 นักรบ ขีดบนยาว', [2], [0]],
  ['大太', '太 เพิ่มจุดด้านล่าง', [], [3]],
  ['太犬', '犬 สุนัข จุดอยู่บนขวา', [3], [3]],
  ['千干', '千 พัน เริ่มด้วยเส้นปัด · 干 แห้ง เริ่มด้วยเส้นนอน', [0], [0]],
  ['干于', '于 มีตะขอท้ายขีดตั้ง', [2], [2]],
];
const extra = {
  本: 'běn · ต้นกำเนิด',
  末: 'mò · ปลาย',
  未: 'wèi · ยังไม่',
  入: 'rù · เข้า',
  土: 'tǔ · ดิน',
  士: 'shì · นักรบ',
  犬: 'quǎn · สุนัข',
  千: 'qiān · พัน',
  干: 'gān · แห้ง',
  于: 'yú · ที่',
};
export function contrast(core, host, save) {
  const root = host.querySelector('.hlab-contrast');
  function play(n) {
    const [pair, tip, ...marks] = pairs[n],
      target = shuffle(pair)[0];
    const item = (h) =>
      map.get(h) || { hz: h, py: extra[h].split(' · ')[0], th: extra[h].split(' · ')[1], ex: h };
    root.innerHTML = `<div class="hlab-row"><b>เลือกตัวที่ตรงกับ ${item(target).py} · ${item(target).th}</b>${shuffle(
      pair,
    )
      .map((h) => btn(h, h))
      .join('')}${btn('more', 'เปลี่ยนคู่')}</div><div class="hlab-result"></div>`;
    root.querySelectorAll('button').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.lab;
          if (k === 'more') {
            play((n + 1) % pairs.length);
            return;
          }
          root.querySelectorAll('button:not([data-lab=more])').forEach((el) => (el.disabled = true));
          if (map.has(target)) save(target, 'meaning', target === k);
          root.querySelector('.hlab-result').innerHTML =
            `<div class="hlab-row">${[...pair].map((h, j) => shape(h, (i) => (marks[j].includes(i) ? '#e4314b' : '#22334a'))).join('')}<b>${k === target ? 'ถูกต้อง' : 'เฉลย ' + target} · ${tip}</b>${btn('pair', 'ฝึกคัดทั้งคู่', true)}</div>`;
          root.querySelector('[data-lab=pair]').onclick = () =>
            exercise(
              core,
              modal(host),
              (h, ...args) => {
                if (map.has(h)) save(h, ...args);
              },
              [...pair].map((h) => ({ c: item(h), stage: 0, m: 1 })),
              'คัดเปรียบเทียบ',
            );
        }),
    );
  }
  play(0);
}
