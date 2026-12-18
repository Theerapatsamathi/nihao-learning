// Only the local campaign can redeem journal milestones. Never modify an online character.
export function inkRewards(state, book, award) {
  const earned = Object.entries(book.chars || {})
    .filter(([h, r]) => /^[一-龥]$/.test(h) && r.skills?.write?.hit > 0)
    .map(([h]) => h);
  const t = book.training || {},
    seals = Object.keys(book.seals || {}).filter((k) => /^[0-6]$/.test(k) && book.seals[k]);
  let coins = 0;
  function claim(k, n) {
    coins += award(state, 'ink:' + k, 0, n).coins;
  }
  for (const day of Object.keys(book.inkDays || {})) claim('day:' + day, 10);
  for (const k of seals) claim('gate:' + k, 20);
  if (t.best >= 3) claim('chain', 15);
  if (earned.length >= 5 && !state.decor.includes('books')) state.decor.push('books');
  return { coins, earned, seals };
}
export function inkGarden(body, state, book, award, show, commit, refresh) {
  const { coins, earned, seals } = inkRewards(state, book, award);
  commit();
  refresh();
  show(
    'หอหมึก · สมุดสะสม',
    `<p>รับเพิ่ม ${coins} เหรียญ · เขียนได้ ${earned.length} ตัว · ตรา ${seals.length}/7</p>
 <p>${earned.length >= 5 ? '📚 ปลดล็อกชั้นหนังสือแล้ว' : 'เขียนเองให้ถูก 5 ตัวเพื่อรับชั้นหนังสือ'}</p>
 <p style="overflow-wrap:anywhere;font-size:22px">${earned.join(' ') || 'ฝึกจากเมนูจำอักษรจีนเน้นๆ ในหลักสูตรจีน'}</p>
 <button type="button" data-garden ${seals.length ? '' : 'disabled'}>${seals.length ? 'เข้าสวนหมึก' : 'ชนะบอสเขียนอักษรเพื่อเปิดสวน'}</button>`,
    'ink',
  );
  body.querySelector('[data-garden]').onclick = () => {
    if (!seals.length) return;
    show(
      'สวนหมึก · Windward',
      `<div style="background:linear-gradient(#163a58,#447b79);padding:20px;color:white;border-radius:16px"><h3>🏮 ทางเดินโคมไฟ</h3><p>ตามหาอักษรที่จำได้เพื่อเก็บสมบัติใต้ต้นไผ่</p><div data-trees></div><p data-find></p></div>`,
      'ink',
    );
    const trees = body.querySelector('[data-trees]'),
      prompt = body.querySelector('[data-find]');
    const pool = earned.slice(-12);
    if (!pool.length) {
      prompt.textContent = 'เขียนตัวแรกเพื่อปลูกต้นไผ่';
      return;
    }
    const h = pool[Math.floor(Math.random() * pool.length)];
    prompt.textContent = 'ตามหา ' + h;
    for (const x of pool) {
      const b = document.createElement('button');
      b.textContent = '🎋 ' + x;
      b.type = 'button';
      trees.append(b);
      b.onclick = () => {
        if (h !== x) {
          b.disabled = true;
          return;
        }
        const gain = award(state, 'ink:garden:' + seals.length, 0, 10);
        trees.inert = true;
        prompt.textContent = gain.coins ? 'เปิดหีบแล้ว +10 เหรียญ' : 'เก็บหีบแล้ว · ชนะด่านใหม่เพื่อเปิดหีบถัดไป';
        commit();
        refresh();
      };
    }
  };
}
