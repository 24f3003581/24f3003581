import { readFileSync } from 'node:fs';
import { svg, rect, txt, repeat, shift, heading, blues, white, panel, esc } from './draw.mjs';
import { cue, motion, timing } from './sequence.mjs';

// CC0 Simple Icons 16.41.0 SVG paths bundled locally. No external network calls at render time.
export const tools = JSON.parse(readFileSync('scripts/stack.json', 'utf8'));
export const stackAlt = 'Tech stack · ' + tools.map(t => t.name).join(', ') + '.';

export function stack(small) {
  const w = small ? 420 : 880;
  const cols = small ? 4 : 8;
  const rows = Math.ceil(tools.length / cols);
  const height = rows * 101 + 67;
  const dx = (w - (small ? 16 : 40)) / cols;
  let b =
    timing +
    motion(`
      @keyframes focus {0%,15%,100%{opacity:0} 5%,8%{opacity:1}}
      .halo{animation:focus 12.8s ease-in-out infinite}
      @keyframes tint {0%,15%,100%{fill:#5ec8ff} 5%,8%{fill:#e4f7ff}}
      .logo{animation:tint 12.8s ease-in-out infinite}
    `) +
    panel(w, height) +
    cue('line', 100, heading('Tech stack', '$ ls ./tools'));

  function frame(isLit) {
    return repeat(81, i => {
      const x = i % 9;
      const y = Math.floor(i / 9);
      if (x > 0 && x < 8 && y > 0 && y < 8) return '';
      const fill = isLit ? blues[2 + ((x + y) % 3)] : (x + y) % 4 === 0 ? '#183a5c' : '#102840';
      return rect(x * 7 - 30.5, y * 7 - 30.5, 5, 5, fill, 1.15);
    });
  }

  b += `<defs><g id="frame">${frame(false)}</g><g id="active">${frame(true)}</g></defs>`;
  tools.forEach(({ name, path }, i) => {
    const delay = `style="animation-delay:${i * 800 - 400}ms"`;
    const x = (small ? 8 : 20) + dx * ((i % cols) + 0.5);
    const y = 91 + 101 * Math.floor(i / cols);
    const glow = `<g class="halo" opacity="0" ${delay}><use xlink:href="#active"/></g>`;
    const icon = `<path class="logo" ${delay} fill="#5ec8ff" transform="translate(-18 -18) scale(1.5)" d="${esc(path)}"/>`;
    b += shift(x, y, cue('tile', 450 + i * 100, `<use xlink:href="#frame"/>${glow}${icon}${txt(0, 52, name, small ? 13.5 : 14, white, true, 'middle')}`));
  });
  return svg(w, height, stackAlt, b);
}
