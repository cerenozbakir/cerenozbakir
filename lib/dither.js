// Turn a brightness function into chunky dithered pixels, as nested paths: one per tone above the background.
const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
export function dither(w, h, colors, f, { matrix = 8 } = {}) {
  const lv = new Int8Array(w * h).fill(-1);
  const N = colors.length;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = f(x, y);
    if (v === null) continue;
    const t = matrix === 8 ? (B[(y % 8) * 8 + (x % 8)] + 0.5) / 64 : (B[(y % 4) * 8 + (x % 4)] + 2) / 64 * 1.05;
    lv[y * w + x] = Math.max(0, Math.min(N - 1, Math.floor(v * (N - 1) + t)));
  }
  let out = '';
  for (let k = 0; k < N; k++) {
    if (!colors[k]) continue;
    let d = '', px = 0, py = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (lv[y * w + x] >= k) {
      let e = x; while (e < w && lv[y * w + e] >= k) e++;
      d += `m${x - px}${y - py < 0 ? '' : ' '}${y - py}h${e - x}`; px = e; py = y; x = e;
    }
    if (d) out += `<path d="M0 0${d}" stroke="${colors[k]}"/>`;
  }
  return out;
}
export const place = (x, y, px, inner, extra = '') => `<g transform="translate(${x} ${y + px / 2}) scale(${px})" fill="none" stroke-width="1.04" ${extra}>${inner}</g>`;
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const sm = (t) => t * t * (3 - 2 * t);
export function noise(x, y) {
  const [i, j] = [Math.floor(x), Math.floor(y)], [u, v] = [sm(x - i), sm(y - j)];
  const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const fbm = (x, y) => noise(x, y) * 0.53 + noise(x * 2.1, y * 2.1) * 0.27 + noise(x * 4.3, y * 4.3) * 0.14 + noise(x * 8.7, y * 8.7) * 0.06;
const clamp = (v) => Math.max(0, Math.min(1, v));
const step = (a, b, v) => sm(clamp((v - a) / (b - a)));
// A lily seen from slightly above, lit from the top left. Petal tips reach about 1 from the middle.
// `open` runs from bud (0) to full bloom (1). Returns brightness, or null where there is no petal.
export function lily(u, v, { open = 1, turn = 0, seed = 1 } = {}) {
  v /= 0.86;
  const r = Math.hypot(u, v);
  if (r > 1.25) return null;
  const a = Math.atan2(v, u);
  let best = null;
  for (let k = 0; k < 6; k++) {
    const inner = k % 2;
    const long = (inner ? 0.94 : 1.04) * (0.34 + 0.66 * open) * (0.93 + 0.14 * noise(k * 3.1 + seed, 2));
    const wide = (inner ? 0.27 : 0.2) * (0.5 + 0.5 * open);
    const th = turn + (k * Math.PI) / 3;
    let along = Math.cos(a - th) * r, across = Math.sin(a - th) * r;
    if (along <= 0) continue;
    const t = along / long;
    // every petal curls its own way, and its edge is ruffled
    across -= (noise(k * 5.3 + seed, 7) - 0.5) * 0.34 * t * t;
    if (t > 1) continue;
    const half = wide * Math.sin(Math.PI * Math.min(1, t ** 0.72)) ** 0.8 * (1 + 0.13 * Math.sin(t * 21 + k * 2 + (across > 0 ? 1.3 : 0))) + 0.012;
    const q = across / half;
    if (Math.abs(q) > 1) continue;
    let b = 0.5 + 0.34 * t - 0.14 * inner * (1 - t);
    b += 0.2 * Math.cos((Math.abs(q) - 0.45) * 3.1) - 0.16;                            // two swollen halves
    b -= 0.42 * Math.exp(-((q / 0.09) ** 2)) * (1 - t * 0.55);                          // the groove between them
    b += 0.13 * Math.sin(q * 17 + Math.sin(t * 5) * 1.2) * (1 - t) ** 0.5;              // veins
    b += 0.3 * step(0.8, 0.97, Math.abs(q));                                            // lit rim
    b -= 0.55 * step(0.34, 0.05, t);                                                    // down the throat
    b += 0.17 * Math.cos(th + 2.3) * (q > 0 ? 1 : 0.6) + 0.12 * Math.sin(th + 0.6) * q; // light from the top left
    if (t > 0.12 && t < 0.55 && noise(along * 46 + k * 9, across * 46) > 0.79) b -= 0.4; // freckles
    if (!inner && best !== null) continue;
    if (inner || best === null) best = [b, inner, Math.abs(q)];
  }
  // outer petals sit in the shade of the inner ones
  return best && clamp(best[0] - (best[1] ? 0 : 0.13));
}
