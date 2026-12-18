import './hanzi-controls.css';
const key = 'nihao.hanzi.paper.v1';
export const styles = ['standard', 'hand', 'brush'];
export const styleNames = ['มาตรฐาน', 'ลายมือ', 'พู่กันจีน'];
const papers = ['แปดทิศ', 'สี่ช่อง', 'ช่องเปล่า', 'ไม่มีเส้น'];
const modes = ['คัดปกติ', 'หมึกหาย', 'ซ่อนต้นแบบ', 'สอบ'];
const icons = [
  'M4 20l4-1L20 7l-3-3L5 16z M14 7l3 3',
  'M12 3C10 7 5 12 5 15a7 7 0 0014 0c0-3-5-8-7-12Z M9 15q0 3 3 3',
  'M3 3l18 18M4 9l-2 3q4 7 12 6M9 6q8-1 13 6l-3 4',
  'M8 5H5v16h14V5h-3M9 3h6v4H9zM8 14l3 3 5-6',
];
export function preferences() {
  try {
    const p = JSON.parse(localStorage.getItem(key));
    if (p && papers[p.grid] && styles.includes(p.style))
      return {
        grid: p.grid,
        style: p.style,
        flow: p.flow !== false,
        autoSpeak: p.autoSpeak !== false,
      };
  } catch {}
  return { grid: 0, style: 'standard', flow: true, autoSpeak: true };
}
export function saveFlow(flow) {
  const p = preferences();
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        grid: p.grid,
        style: p.style,
        flow: Boolean(flow),
        autoSpeak: p.autoSpeak !== false,
      }),
    );
  } catch {}
}
export function saveAutoSpeak(autoSpeak) {
  const p = preferences();
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        grid: p.grid,
        style: p.style,
        flow: p.flow !== false,
        autoSpeak: Boolean(autoSpeak),
      }),
    );
  } catch {}
}
let audioCtx = null;
const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
export function playComboChime(combo = 1, ok = true) {
  try {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume?.();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    if (ok) {
      const idx = Math.min(pentatonic.length - 1, Math.max(0, (combo || 1) - 1));
      const base = pentatonic[idx];
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.25, now + 0.09);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      osc.start(now);
      osc.stop(now + 0.2);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.14);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.start(now);
      osc.stop(now + 0.17);
    }
  } catch {}
}
function paper(i) {
  return `<svg width="32" height="32" viewBox="0 0 36 36" aria-hidden="true"><rect x="1" y="1" width="34" height="34" rx="4" fill="#fffbf3" stroke="${i === 3 ? '#eee8da' : '#e99986'}"/>${i < 2 ? `<path stroke="#e6a394" stroke-width=".9" fill="none" d="M1 18h34M18 1v34${i ? '' : 'M2 2l32 32M2 34L34 2'}"/>` : ''}</svg>`;
}
const styleIcons = ['M3 10H29', 'M3 11 Q14 10 29 8', 'M2 11L6 8L11 9L26 6L31 10L7 12Z'];
export function choices(group, title, items, active) {
  return `<div class="hc-row hc-${group}" role="group" aria-label="${title}"><strong>${title}</strong><div style="--cols:${items.length}">${items.map((name, i) => `<button type="button" data-choice="${group}" data-index="${i}" ${group === 'size' ? 'data-size="' + [6, 12, 20, 30][i] + '"' : ''} aria-pressed="${i === active}">${group === 'grid' ? paper(i) : group === 'style' ? `<svg viewBox="0 0 32 18" width="30" height="18" aria-hidden="true"><path d="${styleIcons[i]}" fill="${i === 2 ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="${i === 2 ? 1 : 2.8}" stroke-linecap="round"/></svg>` : group === 'mode' ? `<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="${icons[i]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>` : ''}<span>${name}</span></button>`).join('')}</div></div>`;
}
export const modeRow = (i) => choices('mode', 'โหมดฝึก', modes, i);
export const paperRows = (p) =>
  choices('grid', 'กระดาษ', papers, p.grid) +
  choices('style', 'ลายเส้น', styleNames, styles.indexOf(p.style));
export function bindChoices(el, p, change) {
  el.querySelectorAll('[data-choice]').forEach(
    (b) =>
      (b.onclick = () => {
        const group = b.dataset.choice,
          i = Number(b.dataset.index);
        for (const option of b.parentElement.children) option.setAttribute('aria-pressed', option === b);
        if (group === 'grid' || group === 'style') {
          p[group] = group === 'style' ? styles[i] : i;
          try {
            localStorage.setItem(
              key,
              JSON.stringify({
                grid: p.grid,
                style: p.style,
                flow: p.flow !== false,
                autoSpeak: p.autoSpeak !== false,
              }),
            );
          } catch {}
        }
        change(group, i);
      }),
  );
}
// Keep the existing select as the source of values and change events.
export function upgradeSelects(root) {
  for (const select of root.querySelectorAll('select:not([data-hc])')) {
    select.dataset.hc = 'true';
    select.hidden = true;
    const toggle = document.createElement('button');
    toggle.className = 'hc-select';
    toggle.type = 'button';
    toggle.setAttribute('aria-haspopup', 'dialog');
    const title =
      select.getAttribute('aria-label') || (select.id.includes('count') ? 'จำนวนข้อ' : 'ชุดอักษร');
    const sync = () => {
      toggle.textContent = select.selectedOptions[0]?.textContent || title;
      toggle.setAttribute('aria-label', title + ' · ' + toggle.textContent);
    };
    sync();
    select.after(toggle);
    select.addEventListener('change', sync);
    toggle.onclick = () => {
      const d = document.createElement('dialog');
      d.className = 'hc-dialog';
      d.setAttribute('aria-label', title);
      const header = document.createElement('header');
      header.textContent = title;
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'ปิด';
      close.onclick = () => d.close();
      header.append(close);
      d.append(header);
      for (const o of select.options) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = o.textContent;
        b.disabled = o.disabled;
        b.setAttribute('aria-pressed', o.selected);
        b.autofocus = o.selected;
        b.onclick = () => {
          d.close();
          if (!o.selected) {
            select.selectedIndex = o.index;
            select.dispatchEvent(new Event('change', { bubbles: true }));
          }
        };
        d.append(b);
      }
      root.append(d);
      d.onclose = () => {
        d.remove();
        if (toggle.isConnected) toggle.focus({ preventScroll: true });
      };
      d.onclick = (e) => {
        if (e.target === d) d.close();
      };
      d.showModal();
    };
  }
}
