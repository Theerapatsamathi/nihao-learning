// Coordinates are in the same 1024-square space used by the pen and the scorer.
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function soften(points, radius) {
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1],
      b = points[i],
      c = points[i + 1];
    // Round corners locally with quadratic Beziers, keeping long folds and hooks.
    const start = mix(b, a, Math.min(0.48, radius / dist(a, b)));
    const end = mix(b, c, Math.min(0.48, radius / dist(b, c)));
    out.push(start);
    for (let j = 1; j <= 5; j++) {
      const t = j / 5;
      out.push(mix(mix(start, b, t), mix(b, end, t), t));
    }
  }
  out.push(points.at(-1));
  return out;
}
function straighten(p, style) {
  const a = p[0],
    b = p.at(-1),
    dx = b[0] - a[0],
    dy = b[1] - a[1];
  const axis = Math.abs(dx) >= Math.abs(dy) ? 0 : 1;
  const span = b[axis] - a[axis],
    drift = b[1 - axis] - a[1 - axis];
  const transverse = p.map((q) => q[1 - axis]);
  const width = Math.max(...transverse) - Math.min(...transverse);
  const straight =
    span > 130 &&
    Math.abs(drift) < span * 0.18 &&
    width < Math.min(98, span * 0.2) &&
    p.every((q, i) => !i || q[axis] >= p[i - 1][axis] - 5);
  if (!straight) return soften(p, style === 'hand' ? 58 : 30);
  const mid = transverse.reduce((s, x) => s + x, 0) / p.length;
  const tilt =
    style === 'hand'
      ? axis === 0
        ? -Math.min(span * 0.055, 34)
        : Math.max(-15, Math.min(15, drift * 0.4))
      : 0;
  const start = [...a],
    end = [...b];
  start[1 - axis] = mid - tilt / 2;
  end[1 - axis] = mid + tilt / 2;
  return [start, mix(start, end, 0.33), mix(start, end, 0.67), end];
}
export function makeGuides(h, medians, style) {
  const raw = medians.map((l) => l.map(([x, y]) => [x, 900 - y]));
  if (style === 'brush') return raw;
  if (style === 'standard' && h === '一')
    return [
      [
        [128, 512],
        [384, 512],
        [640, 512],
        [896, 512],
      ],
    ];
  return raw.map((p) => straighten(p, style));
}
export function arrowAngle(points) {
  const end = points.at(-1);
  let i = points.length - 2;
  while (i > 0 && dist(points[i], end) < 64) i--;
  return (Math.atan2(end[1] - points[i][1], end[0] - points[i][0]) * 180) / Math.PI;
}
