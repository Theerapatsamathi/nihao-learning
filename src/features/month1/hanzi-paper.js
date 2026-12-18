import { paperRows, preferences, bindChoices } from './hanzi-controls.js';
import { glyphs, sentences, lines } from './hanzi-memory.js';
function drawChar(ctx, h, x, y, s, color, style) {
  if (style !== 'brush') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s / 1024, s / 1024);
    ctx.strokeStyle = color;
    ctx.lineWidth = 44;
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const stroke of lines(h, style)) {
      ctx.beginPath();
      ctx.moveTo(...stroke[0]);
      for (const point of stroke.slice(1)) ctx.lineTo(...point);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.translate(x, y + (s * 900) / 1024);
  ctx.scale(s / 1024, -s / 1024);
  ctx.fillStyle = color;
  glyphs[h].strokes.forEach((p) => ctx.fill(new Path2D(p)));
  ctx.restore();
}
// Single A4 page with an embedded JPEG so the downloaded PDF needs no external fonts.
function pdf(canvas) {
  const jpg = atob(canvas.toDataURL('image/jpeg', 0.95).split(',')[1]);
  const body = 'q 595 0 0 842 0 0 cm /I Do Q';
  const objs = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /I 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${body.length} >>\nstream\n${body}\nendstream`,
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n${jpg}\nendstream`,
  ];
  let output = '%PDF-1.4\n',
    xref = 'xref\n0 6\n0000000000 65535 f \n';
  objs.forEach((o, i) => {
    xref += String(output.length).padStart(10, '0') + ' 00000 n \n';
    output += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  output += xref + 'trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n' + output.length + '\n%%EOF';
  const url = URL.createObjectURL(
    new Blob([Uint8Array.from(output, (c) => c.charCodeAt(0))], { type: 'application/pdf' }),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Nihao-Hanzi.pdf';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
function page(canvas, chars, grid, style) {
  canvas.width = 1400;
  canvas.height = 1980;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 1400, 1980);
  ctx.fillStyle = '#12375a';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('NIHAO    /    汉字练习', 65, 83);
  ctx.font = '34px sans-serif';
  ctx.fillText(chars.join(''), 65, 155, 1270);
  for (let r = 0; r < 11; r++)
    for (let j = 0; j < 8; j++) {
      const x = 60 + j * 160,
        y = 215 + r * 156,
        s = 150;
      ctx.strokeStyle = '#dfaaa0';
      ctx.lineWidth = 2;
      if (grid < 3) ctx.strokeRect(x, y, s, s);
      if (grid < 2) {
        ctx.strokeStyle = '#efd7ce';
        ctx.beginPath();
        ctx.moveTo(x + 75, y);
        ctx.lineTo(x + 75, y + s);
        ctx.moveTo(x, y + 75);
        ctx.lineTo(x + s, y + 75);
        if (!grid) {
          ctx.moveTo(x, y);
          ctx.lineTo(x + s, y + s);
          ctx.moveTo(x, y + s);
          ctx.lineTo(x + s, y);
        }
        ctx.stroke();
      }
      if (
        (chars.length <= 4 && j < chars.length * 2) ||
        (chars.length > 4 && r < Math.ceil(chars.length / 8) * 2)
      ) {
        const i = chars.length <= 4 ? j % chars.length : (r % Math.ceil(chars.length / 8)) * 8 + j;
        if (chars[i])
          drawChar(
            ctx,
            chars[i],
            x,
            y,
            s,
            (chars.length <= 4 ? j < chars.length : r < Math.ceil(chars.length / 8))
              ? '#162d43'
              : '#b8c4ce',
            style,
          );
      }
    }
}
function mask(canvas) {
  const n = canvas.width,
    ctx = canvas.getContext('2d'),
    pix = ctx.getImageData(0, 0, n, n).data;
  const points = [];
  let left = n,
    top = n,
    right = 0,
    bottom = 0;
  for (let i = 0; i < n * n; i++) {
    const j = i * 4;
    if (Math.max(pix[j], pix[j + 1], pix[j + 2]) > 145) continue;
    const x = i % n,
      y = Math.floor(i / n);
    points.push([x, y]);
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  const scale = 105 / Math.max(1, right - left, bottom - top);
  return points.map(([x, y]) => [
    Math.round(64 + (x - (left + right) / 2) * scale),
    Math.round(64 + (y - (top + bottom) / 2) * scale),
  ]);
}
function coverage(a, b) {
  const field = new Uint8Array(128 * 128);
  for (const [x, y] of b)
    for (let j = -4; j <= 4; j++) field.fill(1, (y + j) * 128 + x - 4, (y + j) * 128 + x + 5);
  return a.filter(([x, y]) => field[y * 128 + x]).length / a.length;
}
export function bookTools(el, c, by, run, load, btn, on, core) {
  const prefs = preferences();
  el.innerHTML = `<h3>สมุดคัด · ตัวอักษร คำ และประโยค</h3><div class="hlab-row"><input aria-label="ข้อความจีน" maxlength="40" value="${c.hz}"></div><div class="hc-paper">${paperRows(prefs)}</div>
 <div class="hlab-row">${btn('word', 'คำตัวอย่าง')}${btn('sentence', 'ประโยค')}${btn('listen', 'ฟัง')}${btn('practice', 'คัดบนจอ', true)}${btn('pdf', 'ดาวน์โหลด PDF')}</div>
 <p role="status"></p><div class="hm3-paper"><canvas class="hm3-page"></canvas><div><h3>ตรวจรูปสมุด</h3><p>เลือกภาพถ่ายหมึกเข้มบนกระดาษขาว ครอบทีละตัวให้พอดี เทียบกับตัวแรกในช่องข้อความ ประมวลผลบนเครื่อง</p>
 <input type="file" accept="image/*" aria-label="ภาพสมุด"><canvas class="hm3-photo" width="192" height="192" hidden></canvas><div class="hm3-crop" hidden>${['ซ้าย–ขวา', 'บน–ล่าง', 'ขยาย'].map((l, i) => `<label>${l}<input type="range" min="0" max="100" value="${i === 2 ? 0 : 50}"></label>`).join('')}${btn('compare', 'เทียบรูปทรง', true)}</div><div class="hm3-match"></div></div></div>`;
  const field = el.querySelector('input'),
    status = el.querySelector('p'),
    sheet = el.querySelector('canvas'),
    crop = el.querySelector('.hm3-crop'),
    preview = el.querySelector('.hm3-photo'),
    out = el.querySelector('.hm3-match');
  let rev = 0,
    img;
  async function update(action) {
    const id = ++rev;
    out.textContent = '';
    const chars = [...field.value.replace(/[\s，。！？、,.!?“”]/g, '')],
      items = chars.map((h) => by.get(h));
    const missing = chars.filter((h) => !by.has(h));
    status.textContent = '';
    sheet.hidden = true;
    if (!chars.length || chars.length > 32 || missing.length) {
      status.textContent = missing.length ? 'ยังไม่มีในคลัง · ' + missing.join(' ') : 'ใส่อักษรจีน 1–32 ตัว';
      return;
    }
    try {
      await load(items);
    } catch {
      status.textContent = 'โหลดข้อมูลไม่ได้ กรุณาลองอีกครั้ง';
      return;
    }
    if (rev !== id) return;
    sheet.hidden = false;
    page(sheet, chars, prefs.grid, prefs.style);
    if (action === 'pdf') pdf(sheet);
    if (action === 'practice')
      run(items, 'คัด · ' + chars.join(''), null, () => ({ stage: 0, m: 1, grid: prefs.grid }));
    if (action === 'compare') {
      const ref = document.createElement('canvas');
      ref.width = ref.height = 192;
      const ctx = ref.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, 192, 192);
      drawChar(ctx, chars[0], 0, 0, 192, 'black', prefs.style);
      const a = mask(preview),
        b = mask(ref);
      if (a.length < 70 || a.length > 17000) {
        out.textContent = 'ยังแยกหมึกไม่ได้ ลองปรับกรอบหรือเลือกภาพที่สว่างขึ้น';
        return;
      }
      const value = Math.round(100 * Math.min(coverage(a, b), coverage(b, a)));
      out.innerHTML = `<b>ใกล้เคียง ${chars[0]} · ${value}%</b><p>ฟ้า = ต้นแบบ · แดง = หมึกจริง · เทียบรูปทรงโดยประมาณ ไม่วัดลำดับขีด</p>`;
      ref.width = ref.height = 128;
      for (const [pixels, color] of [
        [b, '#009ccc88'],
        [a, '#dd465477'],
      ]) {
        ctx.fillStyle = color;
        for (const [x, y] of pixels) ctx.fillRect(x, y, 1, 1);
      }
      out.append(ref);
    }
  }
  field.oninput = () => update();
  bindChoices(el, prefs, () => update());
  on(el, 'word', () => {
    field.value = c.words[0]?.[0] || '学生';
    update();
  });
  on(el, 'sentence', () => {
    field.value = sentences[c.hz] || '我学' + c.word;
    update();
  });
  on(el, 'listen', () => core.speak(field.value));
  for (const k of ['practice', 'pdf', 'compare']) on(el, k, () => update(k));
  function redraw() {
    out.textContent = '';
    const [x, y, z] = [...crop.querySelectorAll('input')].map((b) => +b.value / 100);
    const w = img.naturalWidth,
      h = img.naturalHeight,
      s = Math.min(w, h) / (1 + z * 14);
    const ctx = preview.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, 192, 192);
    ctx.drawImage(img, (w - s) * x, (h - s) * y, s, s, 0, 0, 192, 192);
  }
  crop.oninput = redraw;
  el.querySelector('[type=file]').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    try {
      img = new Image();
      img.src = url;
      await img.decode();
      preview.hidden = crop.hidden = false;
      redraw();
    } catch {
      out.textContent = 'เปิดไฟล์ไม่ได้ กรุณาเลือกภาพ JPG หรือ PNG';
      preview.hidden = crop.hidden = true;
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  update();
}
