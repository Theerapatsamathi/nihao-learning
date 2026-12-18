// Original pictogram paths in writing order. Each polyline is resampled onto its matching brush stroke.
const tree = [
  [
    [150, 540],
    [300, 240],
    [500, 90],
    [710, 250],
    [850, 540],
  ],
  [
    [500, 100],
    [500, 920],
  ],
  [
    [500, 580],
    [300, 680],
    [90, 790],
  ],
  [
    [500, 580],
    [740, 680],
    [940, 790],
  ],
];
const plant = (x, y, s) => tree.map((stroke) => stroke.map(([a, b]) => [a * s + x, b * s + y]));
const pictures = {
  木: tree,
  林: [...plant(5, 160, 0.55), ...plant(450, 180, 0.55)],
  森: [...plant(265, 0, 0.49), ...plant(5, 460, 0.52), ...plant(465, 460, 0.52)],
  山: [
    [
      [510, 120],
      [510, 820],
    ],
    [
      [110, 420],
      [240, 810],
      [880, 810],
    ],
    [
      [880, 350],
      [880, 810],
    ],
  ],
  水: [
    [
      [140, 480],
      [260, 360],
      [335, 475],
      [165, 720],
    ],
    [
      [510, 65],
      [410, 300],
      [355, 550],
      [490, 870],
      [360, 945],
    ],
    [
      [860, 210],
      [730, 350],
      [610, 490],
    ],
    [
      [530, 100],
      [690, 385],
      [840, 700],
      [675, 920],
    ],
  ],
  火: [
    [
      [190, 300],
      [255, 550],
      [245, 630],
    ],
    [
      [865, 310],
      [810, 500],
      [675, 595],
    ],
    [
      [570, 40],
      [395, 240],
      [410, 470],
      [315, 625],
      [380, 905],
    ],
    [
      [565, 40],
      [680, 260],
      [620, 475],
      [805, 680],
      [720, 860],
      [550, 945],
    ],
  ],
  日: [
    [
      [248, 232],
      [152, 356],
      [120, 516],
      [162, 680],
      [248, 795],
    ],
    [
      [248, 232],
      [380, 140],
      [512, 112],
      [708, 166],
      [849, 302],
      [904, 512],
      [848, 707],
      [770, 795],
    ],
    [
      [346, 507],
      [512, 472],
      [676, 507],
    ],
    [
      [248, 795],
      [365, 875],
      [510, 910],
      [660, 880],
      [770, 795],
    ],
  ],
  月: [
    [
      [670, 80],
      [390, 185],
      [240, 410],
      [205, 620],
      [310, 798],
      [514, 910],
    ],
    [
      [670, 80],
      [540, 280],
      [542, 520],
      [680, 700],
      [877, 796],
      [696, 902],
      [514, 910],
    ],
    [
      [265, 402],
      [371, 386],
      [501, 418],
    ],
    [
      [248, 628],
      [450, 665],
      [571, 637],
    ],
  ],
};
function at(p, t) {
  const x = t * (p.length - 1),
    i = Math.floor(x),
    j = Math.min(p.length - 1, i + 1);
  return p[i].map((a, k) => a + (p[j][k] - a) * (x - i));
}
export function transition(el, h, paths, reverse = false) {
  const strokes = pictures[h];
  if (!strokes || paths.length !== strokes.length) return false;
  const color = { 日: '#e38b14', 月: '#8471cc', 水: '#228ad4', 火: '#e95127' }[h] || '#198964';
  const frames = Array.from({ length: 26 }, (_, i) =>
    paths.map((points, k) =>
      Array.from({ length: 26 }, (_, j) => {
        const t = (reverse ? 25 - i : i) / 25;
        const start = at(strokes[k], j / 25),
          end = at(points, j / 25);
        return (
          (start[0] * (1 - t) + end[0] * t).toFixed(1) +
          ',' +
          (start[1] * (1 - t) + end[1] * t).toFixed(1)
        );
      }).join(' '),
    ),
  );
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1024 1024');
  svg.innerHTML = paths
    .map(
      (_, j) =>
        `<polyline stroke="${color}" stroke-width="42" stroke-linecap="round" stroke-linejoin="round" fill="none" points="${frames[0][j]}"><animate attributeName="points" dur="1.5s" values="${frames.map((f) => f[j]).join(';')}" fill="freeze"/></polyline>`,
    )
    .join('');
  el.replaceChildren(svg);
  return true;
}
