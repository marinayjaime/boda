// La página: proyección de Mallorca, costa, sierra, mar, apuntes del llano y las acuarelas estáticas.
// Toda la tinta es vectorial (lista `strokes`, se dibuja por fotograma) para que aguante el zoom brusco.
import { rng, fbm, n2, hex, mix3, lerp, clamp, ellipse, spline, resample, rough, penStroke, wash, reserve, dab, TAU } from './engine.js';
import { T } from './time.js';

export const CW = innerWidth, CH = innerHeight, PORTRAIT = CH > CW || new URLSearchParams(location.search).has('panel');
export const W = PORTRAIT ? 2880 : 5120, H = PORTRAIT ? 5120 : 2880;
const S = PORTRAIT ? 25 : 26, KX = 85.77, KY = 110.95, LON0 = 2.351, LAT1 = 39.969;   // km por grado a 39,6° N
const IW = (3.474 - LON0) * KX * S, IH = (LAT1 - 39.269) * KY * S;
const ICX = PORTRAIT ? 1440 : 2950, ICY = PORTRAIT ? 2600 : 1440;
export const proj = (lon, lat) => [ICX - IW / 2 + (lon - LON0) * KX * S, ICY - IH / 2 + (LAT1 - lat) * KY * S];

const ring0 = await (await fetch('data/mallorca_ne.json')).json();
const cab0 = await (await fetch('data/cabrera_ne.json')).json();
const closedRing = r => (r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]) ? r.slice(0, -1) : r;
let RAW = closedRing(ring0).map(p => proj(p[0], p[1]));
export const ISLAND = spline(RAW, 5, true);
export function inPoly(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
export const inIsland = (x, y) => inPoly(ISLAND, x, y);
const COAST = resample([...ISLAND, ISLAND[0]], 24);
export function distCoast(x, y) { let d = 1e9; for (const p of COAST) { const q = Math.hypot(p[0] - x, p[1] - y); if (q < d) d = q; } return d; }
function nearestOn(poly, x, y) { let best = null, bd = 1e9; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; const vx = b[0] - a[0], vy = b[1] - a[1], l2 = vx * vx + vy * vy || 1; const u = clamp(((x - a[0]) * vx + (y - a[1]) * vy) / l2); const q = [a[0] + vx * u, a[1] + vy * u], d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; best = q; } } return best; }

// ---------- Los dos lugares ----------
const P0 = proj(2.57392, 39.53258);                       // Ermita de Portals
export const P = nearestOn(ISLAND, P0[0], P0[1]);         // sobre la línea de costa dibujada
export const F = proj(2.8030, 39.7355);                   // Finca S'Olivaret, ctra. Alaró–Orient km 3
// Viñetas: caja en el mundo donde se dibuja cada lugar (foto → mundo con escala sc)
// La ermita se dibuja sobre su punto: el extremo del murete queda junto a P, de donde sale la línea roja.
export const EV = { ox: P[0] - 253, oy: P[1] - 166, sc: 240 / 1600, w: 240, h: 160 };
export const FV = { ox: F[0] + 34, oy: F[1] - 204, sc: 240 / 1024, w: 240, h: 180 };
export const EBLOCK = [EV.ox - 14, EV.oy + 10, EV.ox + EV.w + 14, EV.oy + EV.h + 34];
export const FBLOCK = [FV.ox - 10, FV.oy - 16, FV.ox + FV.w + 12, FV.oy + FV.h + 40];

// ---------- La línea roja: de Portals a la finca, casi recta, con una leve comba ----------
const tv = [F[0] - P[0], F[1] - P[1]], tl = Math.hypot(tv[0], tv[1]), tn = [-tv[1] / tl, tv[0] / tl];
const TC = [(P[0] + F[0]) / 2 + tn[0] * 34, (P[1] + F[1]) / 2 + tn[1] * 34];
export const trailRaw = [...Array(41)].map((_, i) => { const u = i / 40, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [a * P[0] + b * TC[0] + c * F[0], a * P[1] + b * TC[1] + c * F[1]]; });
export const TRAIL = penStroke(trailRaw, { w: 3.1, wob: 1.5, over: 0, seed: 77, freq: .012, step: 3 });
export function trailAt(u) { const s = clamp(u) * TRAIL.L; let i = 1; while (i < TRAIL.S.length - 1 && TRAIL.S[i] < s) i++; const k = (s - TRAIL.S[i - 1]) / (TRAIL.S[i] - TRAIL.S[i - 1] || 1); return [lerp(TRAIL.P[i - 1][0], TRAIL.P[i][0], k), lerp(TRAIL.P[i - 1][1], TRAIL.P[i][1], k)]; }
export function trailU(x, y) { let bu = 0, bd = 1e9; for (let i = 0; i < TRAIL.P.length; i += 4) { const d = Math.hypot(TRAIL.P[i][0] - x, TRAIL.P[i][1] - y); if (d < bd) { bd = d; bu = TRAIL.S[i] / TRAIL.L; } } return [bu, bd]; }
const ease = x => lerp(x, x * x * (3 - 2 * x), .65);
export const headU = t => ease(clamp((t - T.trail[0]) / (T.trail[1] - T.trail[0])));
export function headTime(u) { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (ease(m) < u) a = m; else b = m; } return T.trail[0] + (a + b) / 2 * (T.trail[1] - T.trail[0]); }

// ---------- Zonas que se dejan en blanco (viñetas, rótulos) ----------
export const ZONES = [EBLOCK, FBLOCK];
const inZone = (x, y, m = 0) => ZONES.some(z => x > z[0] - m && x < z[2] + m && y > z[1] - m && y < z[3] + m);

// ---------- Tinta ----------
export const strokes = [];
export function addStroke(pts, o, t0, dur, extra = {}) {
  const st = penStroke(pts, o);
  if (o.gapk) st.gaps = st.gaps.map(g => [g[0], g[0] + (g[1] - g[0]) * o.gapk]);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of st.P) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
  const s = { st, t0, dur, bb: [x0 - 6, y0 - 6, x1 + 6, y1 + 6], ...extra }; strokes.push(s); return s;
}
// reparte una lista de trazos en [t0, t1], uno detrás de otro, con duración proporcional a su longitud
export function schedule(list, t0, t1, lift = 14) { const tot = list.reduce((a, s) => a + s.st.L + lift, 0); let t = t0; for (const s of list) { const d = (s.st.L + lift) / tot * (t1 - t0); s.t0 = t; s.dur = d * (s.st.L / (s.st.L + lift)); t += d; } }

// Costa: empieza en Portals hacia poniente, da la vuelta a la isla y se cierra otra vez en Portals
{
  let i0 = 0, bd = 1e9; RAW.forEach((p, i) => { const d = Math.hypot(p[0] - P[0], p[1] - P[1]); if (d < bd) { bd = d; i0 = i; } });
  let R = [...RAW.slice(i0), ...RAW.slice(0, i0)];
  if (R[4][0] > R[0][0]) R = [R[0], ...R.slice(1).reverse()];
  R.push(R[0]);
  const list = [];
  for (let i = 0; i < R.length - 1; i += 8) { const pts = R.slice(i, Math.min(R.length, i + 9)); if (pts.length < 2) break; list.push(addStroke(pts, { w: 2.5, wob: 1.7, over: 6, gap: .45, seed: 100 + i, freq: .013 }, 0, 0, { k: 'coast' })); }
  schedule(list, T.coast[0], T.coast[1], 30);
  const c = closedRing(cab0).map(p => proj(p[0], p[1])); addStroke([...c, c[0], c[1]], { w: 2.2, wob: 1.2, over: 3, seed: 190 }, T.coast[1] - .1, .25);
}

// Montes. Un glifo = dos faldas y unas rayas en la umbría; las mesas (Puig d'Alaró, s'Alcadena) con la cima plana.
const MOUNT = [];
function mount(x, y, s, seed, t0, mesa = false) {
  const r = rng(seed), o = { w: 2.1, wob: 1.2, over: 4, gap: .3, seed, freq: .02 }, list = [];
  const A = mesa ? [[x - s, y], [x - .62 * s, y - .5 * s], [x - .5 * s, y - .78 * s], [x - .1 * s, y - .84 * s], [x + .42 * s, y - .8 * s], [x + .56 * s, y - .5 * s], [x + s, y + .02 * s]]
    : [[x - s * (.9 + r() * .2), y], [x - .42 * s, y - .5 * s], [x + (r() - .5) * .16 * s, y - s * (.82 + r() * .2)], [x + .34 * s, y - .5 * s], [x + s * (.9 + r() * .2), y + .03 * s]];
  list.push(addStroke(A, { ...o, smooth: mesa ? false : true }, 0, 0));
  const top = mesa ? [x + .3 * s, y - .8 * s] : A[2];
  for (let k = 0; k < (mesa ? 5 : 3); k++) { const u = (k + 1) / (mesa ? 6 : 4.4), a = mesa ? [x - .5 * s + u * .95 * s, y - .8 * s] : [lerp(top[0], x + s * .9, u * .8), lerp(top[1], y, u * .8)]; list.push(addStroke([a, [a[0] - (mesa ? .02 : .2) * s * (1 - u * .4), a[1] + (mesa ? .26 : .34) * s * (1 - u * .35)]], { w: 1.5, wob: .7, over: 2, seed: seed + 5 + k }, 0, 0)); }
  schedule(list, t0, t0 + .16 + s * .0016, 6);
  MOUNT.push({ x, y, s, mesa });
}
{
  const spine = [[2.40, 39.585, .8], [2.44, 39.612, .9], [2.486, 39.636, 1.05], [2.52, 39.662, .95], [2.56, 39.69, 1], [2.605, 39.708, .95], [2.647, 39.733, 1.1], [2.69, 39.752, 1], [2.735, 39.768, 1.05], [2.772, 39.79, 1.15], [2.797, 39.812, 1.4], [2.85, 39.802, 1.3], [2.885, 39.828, 1.1], [2.925, 39.845, 1.15], [2.965, 39.862, 1], [3.005, 39.88, .95], [3.05, 39.897, .85], [3.10, 39.92, .8], [3.15, 39.936, .7]];
  const r = rng(41); let k = 0;
  const put = (lon, lat, s, i, n) => { const [x, y] = proj(lon, lat); if (inZone(x, y, 46) || !inIsland(x, y + 4) || distCoast(x, y) < 26) return; const [u, d] = trailU(x, y); const central = d < 300 && lon > 2.66; const t0 = central ? headTime(clamp(u - .12)) - .5 + r() * .2 : lerp(T.mounts[0], T.mounts[1] - .25, i / n) + r() * .12; if (d < 44) return; mount(x, y, 52 * s, 300 + (k++) * 7, t0); };
  spine.forEach(([lon, lat, s], i) => { put(lon, lat, s, i, spine.length); put(lon + (r() - .2) * .03, lat - .028 - r() * .012, s * .72, i + .5, spine.length); if (i % 2) put(lon - .02 + r() * .02, lat + .024, s * .6, i + .7, spine.length); });
  for (const [lon, lat, s] of [[3.30, 39.60, .7], [3.335, 39.66, .75], [3.365, 39.715, .7], [3.26, 39.545, .6], [3.20, 39.47, .5]]) put(lon, lat, s, 16 + r() * 2, 19);
  { const [x, y] = proj(2.925, 39.526); mount(x, y, 34, 590, T.mounts[1] - .5, true); }                                   // Randa
  mount(F[0] - 66, F[1] - 4, 44, 601, headTime(.86) - .15, true);                                                           // Puig d'Alaró
  mount(F[0] - 22, F[1] - 64, 40, 611, headTime(.93) - .1, true);                                                           // s'Alcadena
}
export const MOUNTS = MOUNT;

// Árboles del llano (almendros y olivos): una copa garabateada y un palito
function tuft(x, y, r0, seed, t0) {
  const r = rng(seed), n = 26, pts = [], a0 = Math.PI * .6 + r() * .5, ph = r() * TAU, lobes = 4 + (r() * 2 | 0);
  for (let i = 0; i <= n * .9; i++) { const a = a0 + i / n * TAU, rr = r0 * (1 + .2 * Math.cos(a * lobes + ph)); pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * .86]); }
  const a = addStroke(pts, { w: 1.5, wob: .3, over: .6, gap: 0, seed, freq: .05, step: 1.2 }, t0, .1), b = addStroke([[x + r0 * .1, y + r0 * .8], [x + r0 * .16, y + r0 * 1.9]], { w: 1.5, wob: .3, over: 1, seed: seed + 1 }, t0 + .1, .05);
  TREES.push({ x, y, r: r0 }); return [a, b];
}
const TREES = [];
{
  const r = rng(909); let n = 0, tries = 0;
  while (n < 64 && tries++ < 4000) {
    const u = r(), side = (r() - .5) * 2, [bx, by] = trailAt(u), x = bx + tn[0] * side * (60 + r() * 220) + (r() - .5) * 60, y = by + tn[1] * side * (60 + r() * 220) + (r() - .5) * 60;
    if (!inIsland(x, y) || distCoast(x, y) < 40 || inZone(x, y, 24) || trailU(x, y)[1] < 30 || MOUNT.some(m => Math.abs(x - m.x) < m.s * 1.2 && y > m.y - m.s * 1.1 && y < m.y + 22) || TREES.some(q => Math.hypot(q.x - x, q.y - y) < 34)) continue;
    tuft(x, y, 7 + r() * 5, 2000 + n * 3, headTime(clamp(trailU(x, y)[0] - .1)) - .45 + r() * .25); n++;
  }
  // el resto del llano, muy pocos, con la primera pasada
  n = 0; tries = 0;
  while (n < 46 && tries++ < 6000) {
    const [x, y] = proj(2.62 + r() * .8, 39.33 + r() * .5);
    if (!inIsland(x, y) || distCoast(x, y) < 70 || inZone(x, y, 30) || trailU(x, y)[1] < 330 || MOUNT.some(m => Math.hypot(x - m.x, y - m.y) < m.s * 1.6) || TREES.some(q => Math.hypot(q.x - x, q.y - y) < 120)) continue;
    tuft(x, y, 8 + r() * 5, 2600 + n * 3, lerp(T.mounts[0] + .6, T.sea[1], r())); n++;
  }
}
// Pueblos del camino: tres rayas de tejado
function houses(lon, lat, seed, t0) {
  const [x, y] = proj(lon, lat); if (trailU(x, y)[1] < 26) return;
  const r = rng(seed); let xx = x - 16;
  for (let i = 0; i < 3; i++) { const w = 9 + r() * 5, h = 7 + r() * 5, yy = y + (r() - .5) * 5; addStroke([[xx, yy], [xx, yy - h], [xx + w / 2, yy - h - 5], [xx + w, yy - h], [xx + w, yy]], { w: 1.5, wob: .4, over: 1.5, seed: seed + i, smooth: false }, t0 + i * .07, .08); xx += w + 2 + r() * 3; }
  addStroke([[x - 20, y + 1], [x + 22, y + 2]], { w: 1.4, wob: .6, over: 3, seed: seed + 9 }, t0 + .22, .06);
}
for (const [lon, lat, s] of [[2.70, 39.618, 1], [2.776, 39.652, 2], [2.815, 39.672, 3], [2.757, 39.702, 4], [2.702, 39.698, 5]]) { const [x, y] = proj(lon, lat); houses(lon, lat, 3100 + s * 11, headTime(clamp(trailU(x, y)[0] - .08)) - .3); }

// Palma: la catedral en cuatro rayas
export const PALMA = proj(2.648, 39.5675);
{
  const [x, y] = PALMA, t0 = T.palma[0], o = { w: 1.7, wob: .4, over: 1.5, smooth: false };
  [[[x - 16, y], [x - 16, y - 12], [x + 14, y - 12], [x + 14, y]], [[x - 12, y - 12], [x - 12, y - 24], [x - 9, y - 30], [x - 6, y - 24], [x - 6, y - 12]], [[x + 4, y - 12], [x + 4, y - 22], [x + 7, y - 28], [x + 10, y - 22], [x + 10, y - 12]], [[x - 24, y + 1], [x + 22, y + 2]]]
    .forEach((p, i) => addStroke(p, { ...o, seed: 3300 + i }, t0 + i * .07, .08));
}

// Mar: rayitas onduladas cerca de la costa, dos veleros en la bahía, la flecha del norte
export const COMPASS = PORTRAIT ? [2330, 1020] : [1420, 1120];
export const SEA_SKIP = [];     // rectángulos de texto que rellena film.js antes de buildSea()

// ---------- Vida en el mar: veleros y delfines saltando ----------
// De perfil, como en los mapas ilustrados, y con la misma pluma que la isla: se dibujan con el mar y el color les
// llega con el del resto de la página. Van en mar abierto, lejos de Portals y de la línea roja (en los planos
// cercanos no entran), y con tamaño para leerse en el plano general.
const SEALIFE = [];             // sus aguadas, para buildColor()
const SEA_ITEMS = [['boat', 2.530, 39.871, 1.15, 1], ['dolphins', 2.777, 40.023, 1, 1], ['dolphins', 2.595, 39.273, 1, -1], ['boat', 3.314, 39.258, 1.25, -1], ['boat', 3.435, 39.907, 1, 1], ['dolphin', 3.50, 39.475, .9, -1]];
function seaLife(skip) {
  const GREY = hex('#7f9db3'), BACK = hex('#55778f'), HULL = hex('#cb7f55'), SAIL = hex('#ecd9a8');
  SEA_ITEMS.forEach(([kind, lon, lat, s, dir], n) => {
    const [x0, y0] = proj(lon, lat); if (inIsland(x0, y0) || [[0, 0], [-90, -90], [90, -90], [90, 30], [-90, 30]].some(d => skip(x0 + d[0] * s, y0 + d[1] * s))) return;
    const list = []; let seed = 4700 + n * 60;
    const at = (ox, oy, k) => p => [x0 + (ox + p[0] * k) * dir, y0 + oy + p[1] * k];
    const L = (X, pts, o = {}) => list.push(addStroke(pts.map(X), { w: 1.9, wob: .4, over: .8, freq: .03, ...o, seed: seed++ }, 0, 0, { col: o.col, k: 'mar' }));
    const Wsh = (X, pts, col, a, o = {}) => SEALIFE.push({ poly: pts.map(X), col, o: { a, j: 1.6, layers: 2, edge: .2, seed: seed++, ...o } });
    const ring = (X, cx, cy, rx, ry, a0, a1) => L(X, [...Array(11)].map((_, i) => { const a = lerp(a0, a1, i / 10); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }), { w: 1.4, col: SEA_INK, over: .3 });
    const boat = X => {
      L(X, [[-36, 0], [-27, 13], [25, 13], [38, 0], [-36, 0]], { smooth: false, w: 2 });
      L(X, [[0, 0], [0, -96]], { smooth: false });
      L(X, [[4, -90], [27, -50], [42, -9], [4, -9], [4, -90]], { smooth: false });
      L(X, [[-4, -80], [-17, -46], [-31, -9], [-4, -9], [-4, -80]], { smooth: false });
      L(X, [[0, -96], [12, -91], [0, -86]], { smooth: false, w: 1.5 });
      L(X, [[8, -40], [34, -40]], { smooth: false, w: 1.2, col: SEA_INK }); L(X, [[6, -64], [20, -64]], { smooth: false, w: 1.2, col: SEA_INK });
      L(X, [[-62, 18], [-48, 15], [-34, 19], [-20, 16]], { w: 1.4, col: SEA_INK }); L(X, [[12, 24], [28, 21], [44, 25], [58, 22]], { w: 1.4, col: SEA_INK }); L(X, [[-30, 30], [-16, 27], [-2, 31]], { w: 1.3, col: SEA_INK });
      Wsh(X, [[-36, 0], [-27, 13], [25, 13], [38, 0]], HULL, .6); Wsh(X, [[4, -90], [27, -50], [42, -9], [4, -9]], SAIL, .45); Wsh(X, [[18, -50], [27, -50], [42, -9], [14, -9]], SAIL, .3, { edge: 0 });
      Wsh(X, [[0, -96], [12, -91], [0, -86]], C.red, .7, { j: .6 }); Wsh(X, ellipse(2, 20, 52, 9, 14), C.sea, .32, { j: 4, edge: .1 });
    };
    const dolphin = X => {
      const A = [-54, -4], B = [-2, -86], Cc = [56, -8], q = u => { const v = 1 - u; return [v * v * A[0] + 2 * u * v * B[0] + u * u * Cc[0], v * v * A[1] + 2 * u * v * B[1] + u * u * Cc[1]]; };
      const fr = u => { const a = q(Math.max(0, u - .01)), b = q(Math.min(1, u + .01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: q(u), d, n: [d[1], -d[0]] }; };
      const h = u => (2.6 + 11.5 * Math.pow(Math.sin(Math.PI * Math.pow(u, .9)), .7)) * (u > .84 ? lerp(1, .5, (u - .84) / .16) : 1);
      const side = (u, k) => { const f = fr(u), t = h(u) * k; return [f.p[0] + f.n[0] * t, f.p[1] + f.n[1] * t]; }, us = [...Array(25)].map((_, i) => i / 24);
      const f5 = fr(.52), fin = [side(.44, 1), [f5.p[0] + f5.n[0] * (h(.52) + 19) - f5.d[0] * 13, f5.p[1] + f5.n[1] * (h(.52) + 19) - f5.d[1] * 13], side(.6, 1)];
      const top = [...us.filter(u => u < .43).map(u => side(u, 1)), ...fin, ...us.filter(u => u > .61).map(u => side(u, 1))], bot = us.map(u => side(u, -.86));
      const f0 = fr(0), tl = k => [f0.p[0] - f0.d[0] * 19 + f0.n[0] * 14 * k, f0.p[1] - f0.d[1] * 19 + f0.n[1] * 14 * k], notch = [f0.p[0] - f0.d[0] * 9, f0.p[1] - f0.d[1] * 9];
      const f1 = fr(1), tip = [f1.p[0] + f1.d[0] * 11 - f1.n[0] * 1.5, f1.p[1] + f1.d[1] * 11 - f1.n[1] * 1.5];
      const f6 = fr(.62), flip = [side(.7, -.86), [f6.p[0] - f6.n[0] * (h(.62) + 17) - f6.d[0] * 4, f6.p[1] - f6.n[1] * (h(.62) + 17) - f6.d[1] * 4], side(.78, -.86)];
      L(X, [...top, tip], { w: 2 }); L(X, [tip, ...bot.slice().reverse()], { w: 1.8 });
      L(X, [top[0], tl(1), notch, tl(-1), bot[0]], { smooth: false, w: 1.8 }); L(X, flip, { smooth: false, w: 1.6 });
      const fe = fr(.89); L(X, [[fe.p[0] + fe.n[0] * 3, fe.p[1] + fe.n[1] * 3], [fe.p[0] + fe.n[0] * 3 + 1.6, fe.p[1] + fe.n[1] * 3 + .6]], { w: 2.4, over: 0 });
      L(X, [tip, side(.93, -.2)], { smooth: false, w: 1.2, over: 0 });
      L(X, us.filter(u => u > .12 && u < .86).map(u => side(u, -.3)), { w: 1.1, col: SEA_INK });
      // el agua: el cerco de donde sale, las gotas y la ola de donde va a caer
      ring(X, -56, 6, 22, 6, Math.PI * .1, Math.PI * .95); ring(X, -56, 7, 36, 10, Math.PI * 1.06, Math.PI * 1.9); ring(X, -56, 8, 36, 10, Math.PI * .15, Math.PI * .8);
      for (const [x, y, l] of [[-74, -14, 7], [-66, -30, 6], [-84, -4, 5], [-44, -34, 5]]) L(X, [[x, y], [x - l * .35, y - l]], { smooth: false, w: 1.3, col: SEA_INK, over: 0 });
      L(X, [[66, 8], [78, 4], [90, 9], [102, 5]], { w: 1.4, col: SEA_INK });
      Wsh(X, [tl(1), ...top, tip, ...bot.slice().reverse(), tl(-1), notch], GREY, .5); Wsh(X, [...top, ...us.filter(u => u > .05).reverse().map(u => side(u, .1))], BACK, .34, { edge: 0 }); Wsh(X, [...flip], BACK, .4, { j: .8 });
      Wsh(X, ellipse(-52, 8, 44, 10, 14), C.sea, .34, { j: 4, edge: .1 });
    };
    if (kind === 'boat') boat(at(0, 0, s));
    else { dolphin(at(0, 0, s)); if (kind === 'dolphins') dolphin(at(-118 * s, 20 * s, s * .72)); }
    schedule(list, T.sea[0] + .15 + n * .14, T.sea[0] + .75 + n * .14, 6);
    SEA_SKIP.push([x0 - 190 * s, y0 - 120 * s, x0 + 130 * s, y0 + 60 * s]);
  });
}
export function buildSea() {
  const r = rng(515), skip = (x, y) => SEA_SKIP.some(z => x > z[0] && x < z[2] && y > z[1] && y < z[3]) || Math.hypot(x - COMPASS[0], y - COMPASS[1]) < 150;
  seaLife(skip);
  let n = 0, tries = 0; const got = [];
  while (n < 96 && tries++ < 9000) {
    const x = ICX - IW * .62 + r() * IW * 1.24, y = ICY - IH * .64 + r() * IH * 1.28;
    if (inIsland(x, y) || skip(x, y)) continue; const d = distCoast(x, y); if (d < 34 || d > 250 || r() > 1.1 - d / 260 || got.some(q => Math.hypot(q[0] - x, q[1] - y) < 62)) continue;
    const L = 16 + r() * 22, pts = [...Array(7)].map((_, i) => [x + (i / 6 - .5) * L, y + Math.sin(i * 1.9 + n) * 2.2]);
    addStroke(pts, { w: 1.5, wob: .4, over: 1, seed: 4000 + n, freq: .04 }, lerp(T.sea[0], T.sea[1] - .1, r()), .08, { col: SEA_INK }); got.push([x, y]); n++;
  }
  // veleros
  for (const [lon, lat, s, k] of [[2.735, 39.462, 1, 0], [2.60, 39.437, .8, 1], [3.14, 39.80, .8, 2]]) {
    const [x, y] = proj(lon, lat), t0 = T.sea[1] - .5 + k * .12, o = { w: 1.5, wob: .3, over: 1, smooth: false };
    addStroke([[x - 9 * s, y], [x - 6 * s, y + 5 * s], [x + 7 * s, y + 5 * s], [x + 10 * s, y]], { ...o, seed: 4500 + k }, t0, .06);
    addStroke([[x, y - 1], [x, y - 20 * s], [x + 9 * s, y - 2 * s], [x, y - 2 * s]], { ...o, seed: 4510 + k }, t0 + .07, .08);
    addStroke([[x - 14 * s, y + 9 * s], [x - 4 * s, y + 10 * s]], { ...o, seed: 4520 + k }, t0 + .16, .04, { col: SEA_INK });
  }
  // norte
  const [cx, cy] = COMPASS, t0 = T.sea[0] + .3, o = { w: 2.2, wob: .5, over: 2, smooth: false };
  addStroke([[cx, cy + 62], [cx, cy - 56]], { ...o, seed: 4601 }, t0, .12);
  addStroke([[cx - 17, cy - 26], [cx, cy - 62], [cx + 17, cy - 26]], { ...o, seed: 4602 }, t0 + .14, .1);
  addStroke([[cx - 30, cy + 22], [cx + 30, cy + 22]], { ...o, seed: 4603, w: 1.6 }, t0 + .26, .07);
}
import { INK, PAPER } from './engine.js';
const SEA_INK = mix3(INK, hex('#5f95a0'), .55);

// ---------- Acuarelas estáticas (lienzo de color; el compositor las revela por el campo de llegada) ----------
export const C = {
  sea: hex('#8cc7c9'), seaDeep: hex('#5faab6'), straw: hex('#e6d79f'), olive: hex('#c3c98b'), green: hex('#a9bd76'), soil: hex('#dcae84'),
  sierra: hex('#98ad74'), violet: hex('#6c6a92'), pine: hex('#6f9355'), red: hex('#cf2038'),
};
export function buildColor() {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const cx = c.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, W, H);
  const r = rng(77);
  // mar: manchas a lo largo de la costa, que se deshacen hacia fuera
  const cs = resample([...ISLAND, ISLAND[0]], 46);
  for (let i = 0; i < cs.length - 1; i++) {
    const a = cs[Math.max(0, i - 1)], b = cs[i + 1]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    if (inIsland(cs[i][0] + nx * 26, cs[i][1] + ny * 26)) { nx = -nx; ny = -ny; }
    for (let k = 0; k < 2; k++) { const d = 30 + r() * (k ? 150 : 70), rx = 58 + r() * 80, x = cs[i][0] + nx * d + (r() - .5) * 40, y = cs[i][1] + ny * d + (r() - .5) * 40; wash(cx, ellipse(x, y, rx, rx * (.55 + r() * .35), 20, r()), r() < .22 ? C.seaDeep : C.sea, { a: (k ? .09 : .16) + r() * .07, j: rx * .2, layers: 2, edge: k ? .05 : .14, seed: 6000 + i * 2 + k, freq: .008 }); }
  }
  // bahías: algo más hondas
  for (const [lon, lat, rx, ry, a] of [[2.655, 39.49, 150, 110, .2], [2.63, 39.44, 170, 90, .12], [3.19, 39.80, 130, 80, .16], [3.12, 39.885, 90, 50, .14]]) { const [x, y] = proj(lon, lat); wash(cx, ellipse(x, y, rx, ry, 24), C.seaDeep, { a, j: 26, layers: 3, edge: .12, seed: 6900 + rx, freq: .006 }); }
  for (const w of SEALIFE) wash(cx, w.poly, w.col, w.o);
  // salpicaduras en el borde de la mancha
  cx.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 520; i++) { const p = cs[(r() * cs.length) | 0], a = r() * TAU, d = 150 + r() * 150, x = p[0] + Math.cos(a) * d, y = p[1] + Math.sin(a) * d; if (inIsland(x, y) || distCoast(x, y) < 130) continue; dab(cx, x, y, 5 + r() * 13, r() * TAU, C.sea, .16 + r() * .2, 7000 + i); }
  cx.globalCompositeOperation = 'source-over';
  // la tierra se reserva (papel), con el color un pelo fuera de registro respecto a la línea
  reserve(cx, ISLAND.map(p => [p[0] + 3, p[1] + 2]), 1, 3, 31);
  // tierra: pocas manchas, mucho papel
  cx.save(); cx.beginPath(); ISLAND.forEach((p, i) => i ? cx.lineTo(p[0] + 3, p[1] + 2) : cx.moveTo(p[0] + 3, p[1] + 2)); cx.closePath(); cx.clip();
  for (let i = 0; i < 44; i++) { const [x, y] = proj(2.5 + r() * .95, 39.3 + r() * .6); if (!inIsland(x, y)) continue; const rx = 70 + r() * 130; wash(cx, ellipse(x, y, rx, rx * (.45 + r() * .4), 20, r()), [C.straw, C.olive, C.straw, C.green][i % 4], { a: .1 + r() * .1, j: rx * .22, layers: 2, edge: .1, seed: 7200 + i, freq: .008 }); }
  // el pasillo de la línea roja: lo que revela la estela
  for (let i = 0; i < 46; i++) { const u = r(), [bx, by] = trailAt(u), s = (r() - .5) * 2, x = bx + tn[0] * s * 170 + (r() - .5) * 50, y = by + tn[1] * s * 170 + (r() - .5) * 50, rx = 44 + r() * 70; wash(cx, ellipse(x, y, rx, rx * (.5 + r() * .4), 18, r()), [C.straw, C.green, C.olive, C.soil, C.green][i % 5], { a: .16 + r() * .14, j: rx * .22, layers: 2, edge: .16, seed: 7400 + i, freq: .01 }); }
  // sierra: verde oliva y la umbría en violeta
  for (const m of MOUNT) { wash(cx, [[m.x - m.s, m.y + 4], [m.x - .1 * m.s, m.y - m.s * .82], [m.x + m.s, m.y + 5]], C.sierra, { a: .3, j: m.s * .16, layers: 2, edge: .12, seed: 7600 + (m.x | 0) }); wash(cx, [[m.x, m.y - m.s * .8], [m.x + m.s * .96, m.y + 4], [m.x + m.s * .1, m.y + 4]], mix3(C.sierra, C.violet, .55), { a: .3, j: m.s * .1, layers: 2, edge: 0, seed: 7700 + (m.y | 0) }); }
  for (const t of TREES) { cx.globalCompositeOperation = 'multiply'; dab(cx, t.x + 1.5, t.y + 1, t.r * 1.05, 0, r() < .5 ? C.green : C.pine, .5, 7900 + (t.x | 0)); }
  cx.globalCompositeOperation = 'source-over';
  cx.restore();
  // las viñetas se pintan aparte (vectoriales): aquí se les deja el papel limpio
  for (const z of ZONES) { const p = rough(ellipse((z[0] + z[2]) / 2, (z[1] + z[3]) / 2, (z[2] - z[0]) * .62, (z[3] - z[1]) * .6, 28), 26, 55, 60, .02);
    cx.save(); cx.beginPath(); ISLAND.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.closePath(); cx.clip();   // solo en tierra: el mar no se toca
    cx.filter = 'blur(26px)'; cx.fillStyle = '#fff'; cx.beginPath(); p.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.closePath(); cx.fill(); cx.fill(); cx.restore(); }
  return c;
}
