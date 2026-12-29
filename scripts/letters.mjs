// 5x7 dot-matrix glyphs for "Ankit Gupta"
export const HERO_NAME = 'Ankit Gupta';
export const LETTER_COLS = HERO_NAME.length * 6 + 1; // 67 columns (1 col margin each side)

const glyphs = {
  A: [14, 17, 17, 31, 17, 17, 17],
  n: [0, 0, 30, 17, 17, 17, 17],
  k: [16, 16, 18, 20, 24, 20, 18],
  i: [4, 0, 12, 4, 4, 4, 14],
  t: [8, 8, 30, 8, 8, 9, 6],
  ' ': [0, 0, 0, 0, 0, 0, 0],
  G: [14, 17, 16, 23, 17, 17, 15],
  u: [0, 0, 17, 17, 17, 19, 13],
  p: [0, 0, 30, 17, 30, 16, 16],
  a: [0, 0, 14, 1, 15, 17, 15],
};

export function lit(row, col) {
  const k = col - 1;
  const ch = HERO_NAME[Math.floor(k / 6)];
  const code = glyphs[ch]?.[row] || 0;
  return k >= 0 && k % 6 < 5 && Boolean(code & (16 >> (k % 6)));
}
