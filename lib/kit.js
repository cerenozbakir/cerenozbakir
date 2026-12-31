// Small drawing helpers shared by every design. Everything returns plain SVG strings.
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const n = (v) => String(Math.round(v * 10) / 10);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const dark = (c, t = 0.2) => mix(c, '#0b0620', t);
export const light = (c, t = 0.2) => mix(c, '#ffffff', t);
const lum = (h) => {
  const [r, g, b] = rgb(h).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
// A readable text colour for any background, tinted by that background.
export const inkOn = (bg) => (lum(bg) > 0.24 ? mix(bg, '#0b0620', 0.86) : mix(bg, '#ffffff', 0.92));

// Repeatable randomness: the same text always gives the same picture.
export function rng(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Path pieces: join many into one <path> to keep files small.
export const box = (x, y, w, h = w) => `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`;
export const dot = (cx, cy, r) => `M${n(cx - r)} ${n(cy)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0z`;
export const path = (d, fill, extra = '') => (d ? `<path d="${d}" fill="${fill}" ${extra}/>` : '');
export const rect = (x, y, w, h, fill, r = 0, extra = '') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${r ? ` rx="${n(r)}"` : ''} ${extra}/>`;

// GitHub cannot load web fonts inside an image, so designs use fonts people already have.
export const FONT = {
  sans: "system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
  mono: "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace",
  hand: "'Segoe Print','Bradley Hand','Marker Felt','Chalkboard SE','Comic Sans MS',cursive",
};
const WIDE = { sans: 0.6, mono: 0.61, hand: 0.68 };
export const textWidth = (s, size, font = 'sans') =>
  [...String(s)].reduce((w, c) => w + (c.codePointAt(0) > 0x2e80 ? 1.05 : WIDE[font]), 0) * size;

// One line of text that shrinks to stay inside `max` pixels.
export function text(x, y, s, { size = 16, fill = '#000', weight = 600, font = 'sans', anchor = 'start', max = 0, extra = '' } = {}) {
  if (!s) return '';
  const w = textWidth(s, size, font);
  const fs = max && w > max ? (size * max) / w : size;
  return `<text x="${n(x)}" y="${n(y)}" font-family="${FONT[font]}" font-size="${n(fs)}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`;
}

// Break words into lines that fit, chopping a word only when it is wider than `max`. Hyphens may end a line.
export function wrap(str, max, size, font = 'sans') {
  const fits = (s) => textWidth(s, size, font) <= max;
  const lines = [''];
  for (const part of String(str).match(/[^\s-]+-*|-+|\s+/g) ?? []) {
    const last = lines.length - 1;
    if (fits((lines[last] + part).trim())) { lines[last] += part; continue; }
    let word = [...part.trim()];
    if (lines[last].trim()) lines.push('');
    while (word.length > 1 && !fits(word.join(''))) {
      let cut = word.length - 1;
      while (cut > 1 && !fits(word.slice(0, cut).join(''))) cut--;
      lines[lines.length - 1] = word.slice(0, cut).join('');
      lines.push('');
      word = word.slice(cut);
    }
    lines[lines.length - 1] = word.join('');
  }
  return lines.map((l) => l.trim()).filter(Boolean);
}
// The biggest size, from `size` down to `least`, at which no word breaks and there are at most `rows` lines.
export function fitLines(str, { max, size, least = 9, rows = 4, font = 'sans' }) {
  const words = String(str).match(/[^\s-]+-*/g) ?? [];
  while (size > least && (words.some((w) => textWidth(w, size, font) > max) || wrap(str, max, size, font).length > rows)) size--;
  return { size, lines: wrap(str, max, size, font).slice(0, rows) };
}
