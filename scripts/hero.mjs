// Generates static hero SVGs for 2x PNG rasterization via headless Chrome (zero npm deps).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { svg, rect, txt, path, repeat, shift, blues, accent, white, muted, panel, legend } from './draw.mjs';
import { lit, LETTER_COLS } from './letters.mjs';

const avatar = readFileSync('assets/avatar.png').toString('base64');
const portrait = (x, y, w) => `<image x="${x}" y="${y}" width="${w}" height="${w}" xlink:href="data:image/png;base64,${avatar}"/>`;

function letters(x, y, pitch) {
  return shift(
    x,
    y,
    repeat(7, row =>
      repeat(LETTER_COLS, col => {
        const on = lit(row, col);
        const color = on ? ['#52c2ff', '#6bd0ff', '#45b7ff', '#38a7fa', '#5ec8ff'][(row * 7 + col * 3) % 5] : blues[0];
        return rect(+(col * pitch).toFixed(2), +(row * pitch).toFixed(2), +(pitch * 0.82).toFixed(2), +(pitch * 0.82).toFixed(2), color, +(pitch * 0.2).toFixed(2));
      })
    )
  );
}

const schoolIcon = path('M1 6 L10 1 L19 6 L10 11 Z M4 8 V13 Q10 18 16 13 V8 M19 6 V13');
const alt = 'Ankit Gupta · Computer Science & Data Science undergraduate at HETC & IIT Madras · @24f3003581';

function heroStatic(small) {
  if (small) {
    return svg(
      420,
      346,
      alt,
      panel(420, 346) +
        portrait(20, 20, 148) +
        txt(187, 61, '~/24f3003581', 16, muted) +
        txt(187, 90, '$ whoami', 17, white, true) +
        txt(187, 135, '@24f3003581', 18, accent, true) +
        letters(20, 190, 5.65) +
        txt(20, 267, 'Computer Science & Data Science', 19.5, white, true) +
        txt(20, 296, 'Dual-Degree Undergraduate', 16, muted) +
        shift(20, 311, schoolIcon) +
        txt(48, 325, 'HETC & IIT Madras', 16, muted)
    );
  }
  return svg(
    880,
    288,
    alt,
    panel(880, 288) +
      portrait(22, 22, 244) +
      txt(303, 51, '~/24f3003581 $ whoami', 14, muted) +
      letters(303, 68, 8.2) +
      legend(725, 134) +
      txt(303, 181, 'Computer Science & Data Science', 24, white, true) +
      shift(303, 200, schoolIcon) +
      txt(332, 214, 'Dual-Degree Undergraduate · HETC & IIT Madras', 16, muted) +
      txt(303, 248, '@24f3003581', 16, accent, true)
  );
}

mkdirSync('assets/grid', { recursive: true });
const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
for (const small of [false, true]) {
  const [w, h] = small ? [420, 346] : [880, 288];
  const suffix = small ? '-small' : '';
  const htmlPath = `/tmp/hero_render${suffix}.html`;
  const rawPng = `/tmp/hero_raw${suffix}.png`;
  const outPng = `assets/grid/hero${suffix}.png`;
  const markup = heroStatic(small);
  writeFileSync(
    htmlPath,
    `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0}html,body{width:${w}px;height:${h}px;background:transparent;overflow:hidden}</style></head><body>${markup}</body></html>`
  );
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--default-background-color=00000000',
    '--force-device-scale-factor=2',
    `--window-size=${w},${h}`,
    `--screenshot=${rawPng}`,
    'file://' + htmlPath,
  ], { stdio: 'ignore' });
  // Ensure exact 2x dimensions (crop/verify in Python PIL)
  execFileSync('python3', [
    '-c',
    `from PIL import Image; im=Image.open('${rawPng}').convert('RGBA'); im=im.crop((0,0,${w * 2},${h * 2})); im.save('${outPng}', optimize=True); print('${outPng}', im.size)`,
  ], { stdio: 'inherit' });
}
