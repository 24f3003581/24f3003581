import { createHash } from 'node:crypto';
import { svg, rect, txt, path, repeat, shift, heading, blues, accent, white, muted, panel, border, bg } from './draw.mjs';
import { motion, timing, cue } from './sequence.mjs';

export const bio = [
  ['me', 'I build systems that fail honestly and recover cleanly.'],
  ['lab', 'APFS crash safety, quant audits, ESP32 & 3D sims.'],
  ['team', 'Leading Team ABBOY at AURA 2026 & SFIC East 2026.'],
];

export function wrap(s, n) {
  const lines = [''];
  for (const word of s.split(' ')) {
    if (lines.at(-1).length + word.length + 1 > n) lines.push(word);
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + word).trim();
  }
  return lines;
}

export function about(small) {
  const w = small ? 420 : 880;
  const h = small ? 307 : 229;
  let b = panel(w, h) + timing + cue('line', 80, heading('About', '~/24f3003581'));
  b += rect(18, 54, w - 36, h - 72, 'none', 8, border) + cue('type', 320, txt(36, 82, '$ cat about.txt', 14, muted));
  const step = small ? 63 : 34;
  b += cue('branch', 1160, path('M44 113 v' + step * 2, blues[3], 2));
  bio.forEach(([label, body], i) => {
    const y = 113 + step * i;
    const delay = 1130 + i * 410;
    b += cue('tile', delay, rect(38, y - 6, 12, 12, blues[i ? 3 : 4])) + cue('line', delay + 60, txt(66, y + 5, label, 15, accent, true));
    wrap(body, small ? 28 : 70).forEach((line, j) => {
      b += cue('line', delay + 130 + j * 100, txt(small ? 123 : 153, y + 5 + j * 20, line, small ? 14.2 : 16, white));
    });
  });
  return svg(w, h, 'About Ankit Gupta', b);
}

export function contactButton(label, i, small) {
  const w = (i === 1 ? 34 : 33) * (small ? 4 : 10);
  const h = small ? 49 : 66;
  const gap = small ? 4 : 7;
  const offset = i === 0 ? 0 : gap;
  const inner = w - gap * (i === 1 ? 2 : 1);
  const icons = [
    // Live App / Browser Window
    path('M3 5 H21 V19 H3 Z M3 9 H21 M6.5 7 H6.6 M9.5 7 H9.6 M8 14 L10.5 16.5 L16 11.5', accent, 1.9),
    // LinkedIn
    `<rect width="21" height="21" x="1" y="1" rx="3" fill="${accent}"/><circle cx="6" cy="6" r="1.65" fill="${bg}"/><path fill="${bg}" d="M4.6 9h2.8v9.7H4.6zM10 9h2.7v1.4Q14 8.5 16.2 9Q19 9.4 19 13v5.7h-2.9V13q0-1.8-1.5-1.8-1.8 0-1.8 2.2v5.3H10z"/>`,
    // Unstop / Trophy Star
    path('M8 4 H16 V10 Q16 14 12 14 Q8 14 8 10 Z M8 6 H4 Q4 10 8 10 M16 6 H20 Q20 10 16 10 M12 14 V19 M8 19 H16', accent, 1.9),
  ];
  const size = small ? 14.5 : 19;
  const icon = small ? 17 : 24;
  const left = small ? (inner - label.length * size * 0.58 - icon - 7) / 2 : 25;
  const glyph = shift(left, (h - icon) / 2, `<g transform="scale(${icon / 24})">${icons[i]}</g>`);
  const arrow = small ? '' : shift(inner - 42, 23, path('M2 17 L16 3 M4 3 H16 V15', muted, 2));
  return svg(w, h, label, shift(offset, 0, panel(inner, h) + glyph + txt(left + icon + (small ? 7 : 15), h / 2 + size * 0.33, label, size, white, true) + arrow));
}

export function projectHeading(small) {
  const w = small ? 420 : 880;
  let b = panel(w, 67) + timing + cue('line', 0, shift(0, 3, heading('Selected projects')));
  const n = small ? 7 : 24;
  b += repeat(n, i => cue('tile', 200 + (i * 1450) / n, rect(w - 24 - 12 * n + i * 12, 29, 9, 9, blues[Math.floor((i * 5) / n)], 1.5)));
  return svg(w, 67, 'Selected projects', b);
}

export function labHeading(count, small) {
  const w = small ? 420 : 880;
  const label = count + ' highlights';
  let b = panel(w, 67) + timing + shift(0, 3, heading('Research & labs', label));
  if (!small) b += repeat(22, i => cue('tile', 180 + i * 62, rect(355 + i * 12, 29, 9, 9, blues[Math.floor(i / 5)], 1.5)));
  b += txt(w - 51, 39, 'Details & docs', small ? 13.5 : 15, white, true, 'end');
  b += cue('line', 450, shift(w - 39, 26, path('M1 13 L13 1 M2 1 H13 V12', accent, 1.8)));
  return svg(w, 67, 'Research & labs · ' + label + ' · Details & docs', b);
}

export function labSection(title, index, total, small) {
  const w = small ? 420 : 880;
  const number = String(index + 1).padStart(2, '0');
  const x = w - 22 - total * 16;
  const body =
    panel(w, 46) +
    txt(22, 29, number, 15, accent, true) +
    txt(57, 29, title, 16, white, true) +
    repeat(total, i => rect(x + i * 16, 18, 10, 10, i === index ? accent : blues[1]));
  return svg(w, 46, title, body);
}

export function labCard(item) {
  const lines = wrap(item.summary, 42);
  if (lines.length > 2 || lines.some(s => s.length > 42) || item.name.length > 26)
    throw Error('Lab card overflow: ' + item.name);
  const badge = item.status === 'Public Repo' ? blues[4] : item.status === 'Research' ? blues[3] : blues[2];
  const nodeIcon =
    path('M4 6 H16 M10 6 V16 M4 16 H16', blues[3], 1.8) +
    rect(1, 3, 6, 6, accent, 1) +
    rect(13, 3, 6, 6, blues[2], 1) +
    rect(7, 13, 6, 6, blues[3], 1);
  const body =
    panel(420, 106) +
    shift(21, 17, nodeIcon) +
    txt(52, 33, item.name, 16, white, true) +
    rect(286, 19, 92, 20, blues[0], 10, badge) +
    txt(332, 32.5, item.status, 10.5, white, true, 'middle') +
    path('M388 33 l9 -9 m-8 0 h8 v8', accent, 1.6) +
    lines.map((line, i) => txt(21, 63 + i * 20, line, 14, muted)).join('');
  return svg(432, 114, item.name, shift(6, 4, body));
}

const book = path('M2 2 Q2 0 4 0 H15 V17 H4 Q2 17 2 20 Z M2 20 H15 M5 2 V14');

function pattern(repo) {
  const bytes = createHash('sha256').update(repo).digest();
  const half = [...bytes.subarray(0, 15)]
    .map((v, i) => [v, i])
    .sort(([a], [b]) => b - a)
    .slice(0, 8)
    .map(([, i]) => i);
  return repeat(5, y => repeat(5, x => (half.includes(y * 3 + Math.min(x, 4 - x)) ? '1' : '0')) + ' ')
    .trim()
    .split(' ');
}

function apfsBlocks(compact = false) {
  // Animated Checkpoint-Coherent Shadow Allocation (CCSA) block-commit sequence
  const points = compact
    ? [[0, 4], [1, 4], [2, 3], [2, 2], [2, 1], [3, 0], [4, 0]]
    : [
        [1, 9], [2, 9], [3, 9], [4, 9], [4, 7], [5, 7], [6, 7], [7, 7],
        [7, 5], [8, 5], [9, 5], [10, 5], [10, 3], [11, 3], [12, 3], [13, 3],
        [13, 2], [14, 2], [15, 2], [16, 2],
      ];
  const cols = compact ? 5 : 18;
  const rows = compact ? 5 : 12;
  let b = repeat(cols * rows, i => rect((i % cols) * 10, Math.floor(i / cols) * 10, 8, 8, blues[i * 19 % 17 === 1 ? 1 : 0], 1.5));
  // Shadow staging nodes (subtle cobalt markers)
  if (!compact) {
    for (const [sx, sy] of [[4, 9], [7, 7], [10, 5], [13, 3]]) {
      b += rect(sx * 10, (sy - 1) * 10, 8, 8, blues[1], 1.5);
      b += rect((sx + 1) * 10, (sy + 1) * 10, 8, 8, blues[0], 1.5, blues[2]);
    }
  }
  points.forEach(([x, y], i) => {
    b += rect(10 * x, 10 * y, 8, 8, blues[2 + Math.min(2, Math.floor(i / 8))], 1.5);
  });
  // Highlighted checkpoint roots
  for (const [x, y] of [points[0], points[compact ? 3 : 10], points.at(-1)]) {
    b += rect(10 * x - 2, 10 * y - 2, 12, 12, accent, 2, white);
  }
  b += motion(`
    @keyframes commit {0%,16%,100%{opacity:0} 3%{opacity:1}}
    .step{animation:commit 6s ease-out infinite}
  `);
  points.forEach(([x, y], i) => {
    b += `<g class="step" opacity="0" style="animation-delay:${i * (compact ? 360 : 180)}ms">${rect(x * 10, y * 10, 8, 8, '#e3f6ff', 1.5)}</g>`;
  });
  return compact ? `<g transform="scale(.7)">${b}</g>` : b;
}

function motif({ id, repo }) {
  if (id === 'apfs') return apfsBlocks(true);
  if (id === 'swarvahak') {
    const bars = [2, 4, 5, 3, 2];
    return (
      motion(`
        @keyframes wave {0%,100%{transform:scaleY(.4)} 25%{transform:scaleY(1)} 55%{transform:scaleY(.55)} 80%{transform:scaleY(.85)}}
        .bar{animation:wave 1.8s ease-in-out infinite;transform-box:fill-box;transform-origin:bottom}
      `) +
      repeat(5, x =>
        `<g class="bar" style="animation-delay:-${x * 380}ms">` +
        repeat(bars[x], y => rect(7 * x, 28 - 7 * y, 5.6, 5.6, blues[Math.min(4, y + 1)], 1)) +
        '</g>'
      )
    );
  }
  const icons = {
    psas: ['11011', '10101', '01110', '10101', '11011'],
    hunind: ['01110', '10101', '10111', '10001', '01110'],
    hetc: ['11110', '10010', '11110', '10001', '11111'],
  };
  const rows = icons[id] || pattern(repo);
  return repeat(25, i =>
    rect((i % 5) * 7, Math.floor(i / 5) * 7, 5.6, 5.6, blues[rows[Math.floor(i / 5)][i % 5] === '1' ? 2 + ((i * 7) % 3) : 0], 1)
  );
}

const tall = index => (index === 0 ? 244 : index < 3 ? 216 : 168);

export function card(p, wide = false, index = 0) {
  const w = wide ? 880 : 420;
  const lines = wrap(p.description, wide ? 66 : 41);
  const h = wide ? 189 : tall(index);
  if (70 + 21 * (lines.length - 1) > h - 42) throw Error('Card overflow: ' + p.name);
  const start = 180 + index * 320;
  let b = panel(w, h) + timing + cue('line', start, shift(21, 20, book) + txt(49, 36, p.name, 20, white, true));
  b += cue('tile', start + 170, wide ? shift(670, 35, apfsBlocks()) : shift(365, 14, motif(p)));
  lines.forEach((line, i) => {
    b += cue('copy', start + 260 + i * 55, txt(22, 70 + i * 21, line, wide ? 15 : 14.5));
  });
  b += cue('line', start + 620, rect(22, h - 32, 10, 10, p.color) + txt(41, h - 22, p.stack.join(' · '), 13.5, muted));
  b += path(`M${wide ? 625 : 384} ${h - 22} l10 -10 m-9 0 h9 v9`, accent, 1.7);
  return index === 0 ? svg(w, h, p.name, b) : svg(w + 7, h, p.name, shift(index % 2 ? 0 : 7, 0, b));
}
