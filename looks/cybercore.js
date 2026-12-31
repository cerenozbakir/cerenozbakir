// Cybercore: one ink of blue. A scanned lily, a disc full of days, a flower bed of languages and a row of little handhelds.
import { dither, fbm, lily, place } from '../lib/dither.js';
import { pixels } from '../lib/font.js';
import { box, n, path, rect, text, wrap } from '../lib/kit.js';

const C = { void: '#04031a', deep: '#0b0750', cobalt: '#1d17c9', blue: '#6f7dff', face: '#a9b4ff', ice: '#e6eaff', acid: '#b9ff66' };
const PINK = '#ff9df0';
const TONES = [C.void, C.cobalt, C.blue, C.ice];
const mono = (x, y, s, size, fill, o = {}) => text(x, y, s, { size, fill, font: 'mono', weight: 600, ...o });
const DOTS = { '\u0308': [[1, 0], [3, 0]], '\u0306': [[1, -1], [3, -1], [2, 0]], '\u0307': [[1, 0]], '\u0327': [[2, 10], [1, 11]] };

// Pixel capitals with their accents kept, filled with a dithered fade.
function pixelText(x, y, s, px, { from = 1, to = 0.45, colors = [C.blue, C.ice], shadow = C.cobalt } = {}) {
  const cells = [];
  let cx = 0;
  for (const ch of [...s.replace(/i/g, 'İ')]) {
    const base = pixels(ch === 'İ' ? 'I' : ch);
    if (ch === ' ') { cx += 4; continue; }
    base.cells.forEach(([a, b]) => cells.push([cx + a, b]));
    [...ch.toUpperCase().normalize('NFD')].forEach((m) => DOTS[m]?.forEach(([a, b]) => cells.push([cx + a, b - 2])));
    cx += base.cols + 1;
  }
  const on = new Set(cells.map(([a, b]) => `${a},${b}`));
  const k = 4;
  const fade = dither(cx * k, 11 * k, colors, (a, b) => (on.has(`${Math.floor(a / k)},${Math.floor(b / k) - 2}`) ? from + (to - from) * Math.max(0, (b - 2 * k) / (7 * k)) : null));
  const solid = cells.map(([a, b]) => box(a * px, b * px, px)).join('');
  return `<g transform="translate(${x} ${y})">${shadow ? path(solid, shadow, `transform="translate(${n(px * 0.6)} ${n(px * 0.6)})"`) : ''}${place(0, -2 * px, px / k, fade)}</g>`;
}
const pixelWidth = (s) => [...s].reduce((w, ch) => w + (ch === ' ' ? 4 : pixels(ch).cols + 1), -1);

const DEFS = `<linearGradient id="bar"><stop offset="0" stop-color="${C.cobalt}"/><stop offset="1" stop-color="${C.blue}"/></linearGradient><pattern id="crt" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 .5H3" stroke="${C.void}" stroke-opacity=".32"/></pattern>`;
// Halftone weather: clouds that fall apart into dots.
const sky = (w, h, px, seed, f = (v) => v) => place(0, 0, px, dither(Math.ceil(w / px), Math.ceil(h / px), [C.void, C.cobalt, C.blue], (x, y) => f(fbm((x * px) / 150 + seed, (y * px) / 90), (x * px) / w, (y * px) / h)));
const card = (w, h, body, defs = '', css = '') => ({ w, h, body, defs: DEFS + defs, css });

// A poster, not a window: the name is set straight onto an enormous lily.
export function profile(me, d) {
  const [w, h] = [840, 500];
  const [cx, cy, R] = [604, 196, 196];
  let b = sky(w, h, 4, 3, (v, x, y) => (v - 0.5) * 1.5 + 0.14 + 0.42 * Math.exp(-(((x - 0.72) / 0.3) ** 2 + ((y - 0.4) / 0.42) ** 2)) - 1.3 * Math.max(0, Math.min(1, (y - 0.46) / 0.2)) * Math.max(0, Math.min(1, (0.66 - x) / 0.16)));
  // stem and blades
  b += place(400, 180, 2, dither(220, 160, [null, C.cobalt, C.blue, C.face], (x, y) => {
    const stem = 104 + 13 * Math.sin(y / 34) + y * 0.05;
    for (const [bx, by, lx, wide, lift] of [[118, 152, 100, 13, 92], [112, 160, -104, 14, 74]]) {
      const t = (x - bx) / lx; if (t < 0 || t > 1) continue;
      const mid = by - lift * t + lift * 0.45 * t * t; const half = wide * Math.sin(Math.PI * t ** 0.65);
      if (Math.abs(y - mid) < half) { const q = (y - mid) / half; return Math.abs(q) < 0.09 ? 0.2 : (q < 0 ? 0.78 : 0.42) + 0.14 * Math.sin(q * 14); }
    }
    return Math.abs(x - stem) < 4 ? 0.85 - 0.12 * (x - stem + 4) : null;
  }));
  // the lily opens in three steps, then stays
  const K = 2;
  const S = Math.ceil((R * 2.16) / K);
  const bloom = (open) => {
    const at = (x, y) => [((x - S / 2) * K) / R, ((y - S / 2) * K) / R];
    const look = { open, turn: 0.42, seed: 4 };
    const [ox, oy] = [cx - (S * K) / 2, cy - (S * K) / 2];
    let s = place(ox, oy, K, dither(S, S, TONES, (x, y) => { const l = lily(...at(x, y), look); return l === null ? null : Math.min(1, l * 1.12 + 0.05); }));
    s += place(ox, oy, K, dither(S, S, [null, PINK], (x, y) => { const [u, v] = at(x, y); const l = lily(u, v, look); if (l === null || l < 0.3) return null; const q = u * 0.75 + v * 0.66; return (0.6 * Math.exp(-(((q - 0.42 * open) / 0.24) ** 2)) + 0.42 * Math.exp(-(((q + 0.62 * open) / 0.12) ** 2))) * (0.55 + l * 0.6); }));
    let thread = '', tips = '', dark = '';
    for (let k = 0; k < 6; k++) {
      const a = 0.92 + (k * Math.PI) / 3; const q = R * (0.18 + 0.27 * open);
      const [ex, ey] = [cx + Math.cos(a) * q, cy + Math.sin(a) * q * 0.86 - 12];
      thread += `M${cx} ${cy}Q${n((cx + ex) / 2)} ${n(ey - 14)} ${n(ex)} ${n(ey)}`;
      const [tx, ty] = [Math.round(ex / 4) * 4, Math.round(ey / 4) * 4];
      tips += box(tx - 10, ty - 4, 20, 8); dark += box(tx - 10, ty + 4, 20, 3);
    }
    return s + lines(thread, C.void, 6) + lines(thread, C.ice, 3) + path(dark, '#8a3f8c') + path(tips, PINK) + path(box(cx - 7, cy - 7, 14), C.acid) + path(box(cx - 3, cy - 3, 6), C.void);
  };
  [0.34, 0.68, 1].forEach((o, i) => { b += `<g class="o${i + 1}">${bloom(o)}</g>`; });
  // measured like a specimen
  const [l, t, r] = [398, 24, 812];
  b += lines(`M${l} ${t + 26}V${t}h26M${r - 26} ${t}h26v26`, C.acid, 2.5) + `<g class="beam">${rect(l, t, r - l, 2, C.acid)}${rect(l, t + 2, r - l, 12, C.acid, 0, 'opacity=".12"')}</g>`;
  // the name
  const wide = Math.max(pixelWidth(me.first), pixelWidth(me.last));
  const px = Math.min(11, 460 / wide);
  b += mono(36, 52, `@${me.login}`, 17, C.acid);
  for (const [s, y] of [[me.first, 76], [me.last, 76 + px * 10.6]]) b += rimmed(36, y, s, px);
  const y0 = 76 + px * 18.6;
  b += mono(36, y0 + 42, me.role, 23, C.ice, { max: 410 }) + mono(36, y0 + 66, `${me.degree} · ${me.place}`, 16, C.face, { max: 410 });
  [[d.repos, 'public repos'], [d.total, 'contributions'], [d.langs.length, 'code languages'], [me.words.length, 'human languages']].forEach(([v, l], i) => { const [x, y] = [36 + (i % 2) * 206, y0 + 97 + (i >> 1) * 24]; b += mono(x, y, String(v), 17, C.acid) + mono(x + 32, y, l, 15.5, C.face); });
  let bx = 36;
  for (const c of me.chips) { const cw = c.length * 9 + 22; b += lines(`M${bx + 7} ${n(y0 + 138)}h${cw - 7}v19l-7 7h${7 - cw}v-19z`, PINK, 1.5) + mono(bx + cw / 2, y0 + 156, c, 14.5, PINK, { anchor: 'middle' }); bx += cw + 9; }
  // one phrase, three languages, grafted onto the stem
  b += path('M500 330H822v152H514l-14-14z', C.void, 'opacity=".9"') + lines('M500 330H822v152H514l-14-14z', C.blue, 1.5);
  b += phrase(me.words, 514, 344, 298);
  return card(w, h, b, '', '@keyframes o1{0%,6%{opacity:1}6.1%,100%{opacity:0}}@keyframes o2{0%,6%{opacity:0}6.1%,12%{opacity:1}12.1%,100%{opacity:0}}@keyframes o3{0%,12%{opacity:0}12.1%,100%{opacity:1}}.o1{opacity:0;animation:o1 10s step-end infinite}.o2{opacity:0;animation:o2 10s step-end infinite}.o3{animation:o3 10s step-end infinite}@keyframes beam{to{transform:translateY(296px)}}.beam{animation:beam 5s steps(74) infinite alternate}');
}
// Pixel capitals with a dark rim, so they stay readable on petals.
function rimmed(x, y, s, px) {
  let rim = '';
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) rim += `<use href="#w${n(y)}" x="${n(a * px * 0.5)}" y="${n(b * px * 0.5)}"/>`;
  return `<defs><g id="w${n(y)}">${pixelText(x, y, s, px, { from: 0, to: 0, colors: [C.void, C.void], shadow: '' })}</g></defs>${rim}` + pixelText(x, y, s, px);
}
function phrase(words, x, y, w) {
  const hue = [C.acid, C.blue, C.ice, '#ff9df0'];
  const at = [];
  let out = '', links = '';
  words.forEach(([lang, parts], row) => {
    const widths = parts.map(([p]) => [...p].length * 9.2 + 14);
    const gap = Math.min(16, (w - 30 - widths.reduce((a, c) => a + c, 0)) / (parts.length - 1));
    let cx = x + 30 + (w - 30 - widths.reduce((a, c) => a + c, 0) - gap * (parts.length - 1)) / 2;
    const cy = y + row * 49;
    out += mono(x, cy + 19, lang, 14, C.blue);
    parts.forEach(([p, k], i) => {
      out += rect(cx, cy, widths[i], 28, C.void) + `<rect x="${n(cx)}" y="${cy}" width="${n(widths[i])}" height="28" fill="${hue[k]}" fill-opacity=".16" stroke="${hue[k]}" stroke-width="1.5"/>` + mono(cx + widths[i] / 2, cy + 19, p, 15, k === 1 ? C.face : hue[k], { anchor: 'middle' });
      const mid = cx + widths[i] / 2;
      if (row) links += `<path d="M${n(at[k])} ${cy - 21}V${cy - 14}L${n(mid)} ${cy - 7}V${cy}" fill="none" stroke="${hue[k]}" stroke-width="1.5"/>`;
      at[k] = mid;
      cx += widths[i] + gap;
    });
  });
  return links + out;
}

export function year(d) {
  const [w, h] = [840, 420];
  const [cx, cy, R] = [598, 210, 124];
  let b = rect(0, 0, w, h, C.void) + sky(w, h, 4, 21, (v, x) => (v - 0.52) * 1.7 + 0.72 * x ** 1.5 - 0.16 - 1.2 * Math.max(0, Math.min(1, (0.52 - x) / 0.1)));
  // a disc written this year
  const disc = (ox, oy, tones) => place(ox - R, oy - R, 2, dither(R, R, tones, (x, y) => {
    const [dx, dy] = [x - R / 2, y - R / 2]; const r = Math.hypot(dx, dy) / (R / 2); const a = Math.atan2(dy, dx);
    if (r > 1 || r < 0.13) return null;
    if (r < 0.34) return r < 0.16 || r > 0.32 ? 1 : 0.35;
    return Math.min(1, 0.34 + 0.62 * Math.max(0, Math.cos(2 * (a + 0.75))) ** 5 + 0.2 * Math.max(0, Math.cos(2 * (a - 0.35))) ** 9 + 0.07 * Math.sin(r * 60));
  }));
  b += `<circle cx="${cx}" cy="${cy}" r="196" fill="${C.void}"/>`;
  for (const q of [150, 172, 194]) b += `<circle cx="${cx}" cy="${cy}" r="${q}" fill="none" stroke="${C.cobalt}" stroke-width="1.5"/>`;
  b += disc(cx, cy, TONES);
  const N = d.days.length;
  let ticks = '', bars = '';
  const pt = (i, r) => { const a = ((i + 0.5) / N) * 2 * Math.PI - Math.PI / 2; return `${n(cx + Math.cos(a) * r)} ${n(cy + Math.sin(a) * r)}`; };
  let last = '';
  d.days.forEach(([date, c], i) => {
    if (c) bars += `M${pt(i, R + 5)}L${pt(i, R + 14 + 58 * (c / d.busiest) ** 0.6)}`; else ticks += `M${pt(i, R + 5)}L${pt(i, R + 9)}`;
    const m = date.slice(0, 7);
    if (m !== last && date.endsWith('-01')) { const [x, y] = pt(i + 14, 184).split(' ').map(Number); b += mono(x, y + 4, new Date(date + 'T00:00Z').toLocaleString('en', { month: 'short', timeZone: 'UTC' }).toUpperCase(), 11, C.blue, { anchor: 'middle' }); }
    last = m;
  });
  b += `<path d="${ticks}" stroke="${C.blue}" stroke-width="1"/><path d="${bars}" stroke="${C.void}" stroke-width="9"/><path d="${bars}" stroke="${C.acid}" stroke-width="4"/>`;
  b += `<g class="s"><path d="M${cx} ${cy - 20}V${cy - 194}" stroke="${C.ice}" stroke-width="1.5"/><path d="M${cx} ${cy}L${cx} ${cy - 194}A194 194 0 0 0 ${cx - 97} ${n(cy - 168)}z" fill="${C.blue}" fill-opacity=".16"/></g>`;
  // the numbers, straight on the dark
  const total = String(d.total);
  const px = Math.min(18, 330 / pixelWidth(total));
  b += mono(36, 62, 'in the last year', 17, C.acid) + pixelText(36, 92, total, px);
  const y = 92 + px * 7;
  b += mono(36, y + 50, d.total === 1 ? 'contribution' : 'contributions', 27, C.ice);
  [[d.active, 'active days'], [d.total ? d.busiest : 0, 'on my best day'], [d.last, 'latest']].forEach(([v, l], i) => { const x = 36 + [0, 118, 258][i]; b += mono(x, y + 104, String(v), 25, C.acid) + mono(x, y + 126, l, 13.5, C.face); });
  return card(w, h, b, '', `@keyframes s{to{transform:rotate(360deg)}}.s{transform-origin:${cx}px ${cy}px;animation:s 12s steps(96) infinite}`);
}

// A flower bed: the longer the stem, the more of my code is in that language.
export function languages(d) {
  const L = d.langs.slice(0, 6);
  const more = d.langs.length - L.length;
  const [w, h] = [840, 440];
  const [ground, tallest] = [352, 142];
  let b = sky(w, h, 4, 60, (v, x, y) => (v - 0.5) * 1.25 + 0.06 + 0.3 * Math.exp(-(((y - 0.74) / 0.2) ** 2)) - 0.9 * Math.max(0, 1 - y / 0.3) * (x < 0.55 ? 1 : 0.3));
  b += mono(36, 50, 'languages', 27, C.ice) + mono(36, 73, `share of the code in my public repos${more > 0 ? ` (${more} smaller not shown)` : ''}`, 15, C.face);
  // the ground, breaking up into dots
  b += place(0, ground - 4, 4, dither(w / 4, (h - ground) / 4 + 1, [C.cobalt, C.void], (x, y) => 0.1 + y / 5)) + rect(0, ground + 16, w, h, C.void);
  if (!L.length) b += mono(w / 2, ground - 40, 'nothing planted yet', 18, C.face, { anchor: 'middle' });
  const gap = Math.min(150, 780 / Math.max(1, L.length));
  let pollen = '';
  L.forEach((l, i) => {
    const rel = l.pct / L[0].pct;
    const x = Math.round(w / 2 + (i - (L.length - 1) / 2) * gap);
    const R = Math.round(21 + 47 * Math.sqrt(rel));
    const foot = Math.round(ground - tallest * rel); // where the stem meets the petals
    const y = foot - Math.round(R * 0.7);
    // stem, and as many blades as it has room for
    let leaf = '';
    for (let k = 0, at = ground - 6; at > y + R * 0.9 && k < 3; k++, at -= 36) { const q = k % 2 ? -1 : 1; leaf += `M${x} ${at}q${q * 16} ${-24} ${q * 38} ${-26}q${q * -10} ${22} ${q * -38} ${26}z`; }
    b += path(leaf, C.cobalt, `stroke="${C.blue}" stroke-width="1.5"`) + rect(x - 4, y, 8, ground - y, C.void) + rect(x - 2.5, y, 5, ground - y, C.blue) + rect(x - 2.5, y, 1.5, ground - y, C.ice);
    b += flower(x, y, R, 0.45 + 0.55 * Math.sqrt(rel), i);
    for (let k = 0; k < 2; k++) pollen += `<path class="p" style="animation-delay:${n(-(i * 1.3 + k * 2.9))}s" d="${box(x + (k ? 14 : -18), y - R * 0.5, 4)}" fill="${k ? PINK : C.acid}"/>`;
    b += mono(x, ground + 40, `${l.pct < 1 ? '<1' : Math.round(l.pct)}%`, 25, i ? C.ice : C.acid, { anchor: 'middle' });
    wrap(l.name, gap - 8, 14.5, 'mono').slice(0, 2).forEach((t, k) => { b += mono(x, ground + 61 + k * 16, t.trim(), 14.5, C.face, { anchor: 'middle' }); });
  });
  return card(w, h, b + pollen, '', '@keyframes p{0%{transform:none;opacity:0}15%{opacity:1}100%{transform:translate(12px,-60px);opacity:0}}.p{animation:p 6s steps(15) infinite}');
}
function flower(cx, cy, R, open, seed) {
  const S = Math.ceil(R * 1.08);
  const at = (x, y) => [((x - S / 2) * 2) / R, ((y - S / 2) * 2) / R];
  const look = { open, turn: 0.42 + seed * 0.35, seed: 4 + seed };
  // a dark edge first, so petals never melt into the blue behind them
  let s = place(cx - S - 2, cy - S - 2, 2, dither(S + 2, S + 2, [C.void], (x, y) => { for (const [a, c] of [[0, 1], [2, 1], [1, 0], [1, 2]]) if (lily(...at(x - a, y - c), look) !== null) return 1; return null; }));
  s += place(cx - S, cy - S, 2, dither(S, S, [C.cobalt, C.blue, C.ice], (x, y) => { const l = lily(...at(x, y), look); return l === null ? null : Math.min(1, l * 1.1); }));
  s += place(cx - S, cy - S, 2, dither(S, S, [null, PINK], (x, y) => { const [u, v] = at(x, y); const l = lily(u, v, look); return l === null || l < 0.3 ? null : 0.62 * Math.exp(-(((u * 0.75 + v * 0.66 - 0.4 * open) / 0.28) ** 2)) * (0.55 + l * 0.6); }));
  let thread = '', tips = '';
  if (R > 34) for (let k = 0; k < 5; k++) { const a = 0.9 + (k * Math.PI * 2) / 5; const [x, y] = [cx + Math.cos(a) * R * 0.38, cy + Math.sin(a) * R * 0.33 - 4]; thread += `M${cx} ${cy}L${n(x)} ${n(y)}`; tips += box(Math.round(x) - 3, Math.round(y) - 2, 7, 4); }
  return s + lines(thread, C.ice, 1.5) + path(tips, PINK) + path(box(cx - 3, cy - 3, 6), C.acid);
}

const lines = (d, color, w = 1.5, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`;
// One console per project, one screen per console: icon, name, status, what it is, and a button.
const ICON = {
  scales: ['.......##.......', '..############..', '.#.....##.....#.', '#.#....##....#.#', '#.#....##....#.#', '#..#...##...#..#', '####...##...####', '.##....##....##.', '.......##.......', '.......##.......', '.....######.....', '....########....'],
  moon: ['....#####.......', '..#####.........', '.####......#....', '.###.......#....', '###......#####..', '###.......###...', '###......##.##..', '###.............', '.###............', '.#####.....##...', '..##########....', '....######......'],
  feather: ['...........####.', '.........##..##.', '.......##..#.##.', '.....##...#.##..', '....#...#.#.##..', '...#...#.#.##...', '..#..#..#.##....', '..#...##.##.....', '..##.#.###......', '..##.###........', '.##.............', '##..............'],
  letter: ['..##########....', '..#........##...', '..#.######.###..', '..#..........#..', '..#.########.#..', '..#..........#..', '..#.########.#..', '..#..........#..', '..#.#####....#..', '..#..........#..', '..############..', '................'],
  stars: ['......#.........', '......#......#..', '.....###....###.', '.....###.....#..', '...#######......', '#############...', '...#######......', '.....###........', '.....###.....#..', '......#.....###.', '......#......#..', '................'],
  chart: ['.............##.', '.............##.', '.........##..##.', '.........##..##.', '.........##..##.', '.....##..##..##.', '.....##..##..##.', '.##..##..##..##.', '.##..##..##..##.', '.##..##..##..##.', '................', '################'],
  wave: ['.......##.......', '.......##.......', '....##.##.......', '....##.##.##....', '.##.##.##.##....', '.##.##.##.##.##.', '.##.##.##.##.##.', '.##.##.##.##....', '....##.##.##....', '....##.##.......', '.......##.......', '.......##.......'],
  code: ['................', '.........##.....', '...##....##.##..', '..##....##...##.', '.##.....##....##', '##.....##......#', '##.....##......#', '.##...##......##', '..##..##.....##.', '...##.##....##..', '.....##.........', '................'],
};
// shadow, body and shine of the plastic, then the colour of the lettering on it
const PLASTIC = [
  ['#6f7dff', '#a9b4ff', '#e6eaff', C.deep],
  ['#0b0750', '#1d17c9', '#6f7dff', C.ice],
  ['#a84fae', '#ff9df0', '#ffe0fa', C.deep],
  ['#04031a', '#0b0750', '#2a23b8', C.face],
];
export function project(p, i) {
  const [w, h] = [420, 366];
  const on = Boolean(p.url);
  const [lo, mid, hi, ink] = PLASTIC[on ? i % 3 : 3];
  let b = sky(w, h, 4, 90 + i * 7, (v, x) => (v - 0.5) * 1.6 + 0.42 - 0.25 * (i % 2 ? x : 1 - x));
  // moulded plastic, shaded in dots
  const [x, y, ww, hh] = [14, 12, 392, 340];
  b += `<clipPath id="body"><rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="24"/></clipPath>` + rect(x + 5, y + 7, ww, hh, C.void, 24);
  b += `<g clip-path="url(#body)">${rect(x, y, ww, hh, mid)}${place(x, y, 4, dither(98, 85, [lo, mid, hi], (a, c) => 0.8 - 0.55 * (c / 85) + 0.16 * (1 - a / 98)))}</g>`;
  b += `<rect x="${x + 1.5}" y="${y + 1.5}" width="${ww - 3}" height="${hh - 3}" rx="23" fill="none" stroke="${hi}" stroke-width="3"/><rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="24" fill="none" stroke="${C.void}" stroke-width="2"/>`;
  // the screen
  const [sx, sy, sw, sh] = [32, 30, 356, 234];
  b += rect(sx - 7, sy - 7, sw + 14, sh + 14, C.void, 12) + rect(sx, sy, sw, 104, on ? C.cobalt : C.deep, 5);
  const bits = (ICON[p.art] ?? ICON.code).flatMap((row, r) => [...row].map((c, q) => (c === '#' ? box(sx + 14 + q * 5, sy + 23 + r * 5, 5) : ''))).join('');
  b += path(bits, C.void, 'transform="translate(3 3)"') + path(bits, on ? C.ice : C.blue);
  // a long name takes two lines
  let big = p.id.length > 21 ? 17 : 23;
  while (big < 23 && big > 7 && wrap(p.id, 234, big, 'mono').length > 2) big -= 0.5;
  const name = big < 23 ? wrap(p.id, 234, big, 'mono') : [p.id];
  name.forEach((l, k) => { b += mono(sx + 112, sy + (name.length > 1 ? 31 + k * 20 : 46), l, big, on ? '#ffffff' : C.face, { max: 234, weight: 700 }); });
  b += `<circle cx="${sx + 119}" cy="${sy + 71}" r="6" fill="${on ? C.acid : 'none'}" stroke="${on ? C.acid : C.blue}" stroke-width="2" ${on ? 'class="c"' : ''}/>` + mono(sx + 134, sy + 77, p.status, 17, on ? C.acid : C.face);
  // a long description gets smaller letters before it gets cut
  let size = 15.5;
  while (size > 12.5 && wrap(p.text, sw - 20, size, 'mono').length * size * 1.42 > 112) size -= 0.5;
  const all = wrap(p.text, sw - 20, size, 'mono');
  const room = Math.floor(112 / (size * 1.42));
  all.slice(0, room).forEach((l, k) => { b += mono(sx + 12, sy + 131 + k * size * 1.42, k === room - 1 && all.length > room ? l.trim().slice(0, -1) + '…' : l, size, C.ice); });
  // controls: a cross for looks, and one button that means something
  b += path('M50 286h16v14h14v16h-14v14h-16v-14h-14v-16h14z', C.void, 'transform="translate(1 3)"') + path('M50 286h16v14h14v16h-14v14h-16v-14h-14v-16h14z', C.deep, `stroke="${hi}" stroke-width="1.5"`);
  if (on) b += rect(228, 290, 160, 40, C.void, 20) + `<g class="a">${rect(228, 286, 160, 40, C.acid, 20)}${rect(238, 290, 140, 5, '#ffffff', 2.5, 'opacity=".55"')}${mono(308, 312, 'Open repo', 18, C.void, { anchor: 'middle', weight: 700 })}</g>`;
  else b += `<rect x="229" y="287" width="158" height="38" rx="19" fill="none" stroke="${ink}" stroke-width="2" stroke-dasharray="5 5"/>` + mono(308, 312, 'No repo yet', 16, ink, { anchor: 'middle' });
  return card(w, h, b, '', '@keyframes c{0%,60%{opacity:1}61%,100%{opacity:.25}}.c{animation:c 1.4s step-end infinite}@keyframes a{0%,75%{transform:none}76%,86%{transform:translateY(3px)}87%,100%{transform:none}}.a{animation:a 3s step-end infinite}');
}
