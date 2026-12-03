/**
 * Multi-Grid Writing & Penmanship Canvas (`src/ui/writing-canvas.js`)
 * Supports Pointer Events (Apple Pencil, Stylus, Touch, Mouse) with 4 interchangeable grid styles:
 *   1. `mi`        — 米字格 8-axis Chinese Hanzi calligraphy grid (`zh`)
 *   2. `tian`      — 田字格 4-quadrant CJK character grid (`zh` / `ja`)
 *   3. `kana-box`  — 原稿用紙 Japanese Kana/Kanji square grid with subtle center cross (`ja`)
 *   4. `four-line` — 4-Line English penmanship & spelling baseline sheet (`en`)
 */

import { getLanguageAdapter } from '../languages/registry.js';

export const WRITING_GRID_TYPES = ['mi', 'tian', 'kana-box', 'four-line'];

export function resolveGridForCourse(course = 'zh', preferredGrid = '') {
  if (WRITING_GRID_TYPES.includes(preferredGrid)) return preferredGrid;
  const adapter = getLanguageAdapter(course);
  return WRITING_GRID_TYPES.includes(adapter.copybookGrid) ? adapter.copybookGrid : 'mi';
}

/**
 * Generates crisp SVG background guide lines for any supported grid style.
 * Pure function — testable in Node without a browser DOM.
 */
export function buildWritingGridSvg(gridType = 'mi', { width = 200, height = 200, guideText = '' } = {}) {
  const valid = WRITING_GRID_TYPES.includes(gridType) ? gridType : 'mi';
  const stroke = 'rgba(220, 38, 38, 0.24)';
  const dash = 'rgba(220, 38, 38, 0.18)';
  const blueLine = 'rgba(37, 99, 235, 0.26)';
  let lines = '';

  if (valid === 'four-line') {
    const yTop = Math.round(height * 0.22);
    const yMid = Math.round(height * 0.45);
    const yBase = Math.round(height * 0.72);
    const yDesc = Math.round(height * 0.88);
    lines = `
      <line x1="0" y1="${yTop}" x2="${width}" y2="${yTop}" stroke="${blueLine}" stroke-width="1.2"/>
      <line x1="0" y1="${yMid}" x2="${width}" y2="${yMid}" stroke="${blueLine}" stroke-width="1" stroke-dasharray="5,4"/>
      <line x1="0" y1="${yBase}" x2="${width}" y2="${yBase}" stroke="${stroke}" stroke-width="1.5"/>
      <line x1="0" y1="${yDesc}" x2="${width}" y2="${yDesc}" stroke="${blueLine}" stroke-width="1"/>
    `;
  } else {
    const midX = width / 2;
    const midY = height / 2;
    lines = `
      <rect x="1" y="1" width="${width - 2}" height="${height - 2}" fill="none" stroke="${stroke}" stroke-width="1.5"/>
      <line x1="${midX}" y1="0" x2="${midX}" y2="${height}" stroke="${dash}" stroke-width="1" stroke-dasharray="4,4"/>
      <line x1="0" y1="${midY}" x2="${width}" y2="${midY}" stroke="${dash}" stroke-width="1" stroke-dasharray="4,4"/>
    `;
    if (valid === 'mi') {
      lines += `
        <line x1="0" y1="0" x2="${width}" y2="${height}" stroke="${dash}" stroke-width="1" stroke-dasharray="4,4"/>
        <line x1="${width}" y1="0" x2="0" y2="${height}" stroke="${dash}" stroke-width="1" stroke-dasharray="4,4"/>
      `;
    } else if (valid === 'kana-box') {
      const pad = Math.round(width * 0.12);
      lines += `<rect x="${pad}" y="${pad}" width="${width - pad * 2}" height="${height - pad * 2}" fill="none" stroke="rgba(16,185,129,0.16)" stroke-width="1"/>`;
    }
  }

  const safeGuide = String(guideText || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const fontSize = valid === 'four-line' ? Math.round(height * 0.38) : Math.round(height * 0.68);
  const textY = valid === 'four-line' ? Math.round(height * 0.68) : Math.round(height * 0.74);
  const watermark = safeGuide
    ? `<text x="${width / 2}" y="${textY}" text-anchor="middle" font-size="${fontSize}" fill="rgba(148,163,184,0.28)" font-family="sans-serif">${safeGuide}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" class="ui-write-svg" data-grid="${valid}">${lines}${watermark}</svg>`;
}

/**
 * Mounts an interactive Pointer-Events drawing pad inside `host`.
 */
export function mountWritingCanvas(host, {
  course = 'zh',
  gridType = '',
  guideText = '',
  width = 220,
  height = 220,
  inkColor = '#111827',
  penWidth = 4.5,
  onStrokeEnd
} = {}) {
  if (!host) return null;
  const resolvedGrid = resolveGridForCourse(course, gridType);
  const finalWidth = resolvedGrid === 'four-line' ? Math.max(width, 320) : width;

  host.innerHTML = `
    <div class="ui-write-pad" style="width:${finalWidth}px;height:${height}px" data-grid="${resolvedGrid}">
      ${buildWritingGridSvg(resolvedGrid, { width: finalWidth, height, guideText })}
      <canvas width="${finalWidth * 2}" height="${height * 2}" class="ui-write-canvas" style="width:${finalWidth}px;height:${height}px"></canvas>
    </div>
  `;

  const canvas = host.querySelector('canvas');
  const ctx = canvas?.getContext?.('2d');
  if (!canvas || !ctx) return null;
  ctx.scale(2, 2);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const strokes = [];
  let currentPts = null;

  const redraw = () => {
    ctx.clearRect(0, 0, finalWidth, height);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = penWidth;
    for (const s of strokes) {
      if (s.pts.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(s.pts[0].x, s.pts[0].y);
      for (let i = 1; i < s.pts.length; i++) {
        ctx.lineTo(s.pts[i].x, s.pts[i].y);
      }
      ctx.stroke();
    }
  };

  const getPt = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    canvas.setPointerCapture?.(e.pointerId);
    currentPts = [getPt(e)];
    strokes.push({ pts: currentPts });
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!currentPts) return;
    const pt = getPt(e);
    const prev = currentPts[currentPts.length - 1];
    currentPts.push(pt);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = penWidth;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  });

  const endStroke = () => {
    if (!currentPts) return;
    currentPts = null;
    onStrokeEnd?.(strokes);
  };
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  return {
    getStrokes: () => strokes,
    clear() {
      strokes.length = 0;
      redraw();
    },
    undo() {
      strokes.pop();
      redraw();
    },
    toDataUrl: () => canvas.toDataURL('image/png')
  };
}
