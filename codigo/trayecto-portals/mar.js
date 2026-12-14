// Vida en el mar: veleros que navegan y delfines que saltan. De perfil, como en los mapas ilustrados, con la misma
// pluma y la misma aguada que la isla, pero vivos: se dibujan en coordenadas propias y cada fotograma se colocan en
// función del tiempo (determinista). Van en mar abierto, lejos de Portals y de la línea roja, así que en los planos
// cercanos no entran; su tamaño está pensado para el plano general.
import { rng, hex, mix3, clamp, ss, ellipse, rough, penStroke, rgba, lerp, INK } from './engine.js';
import { T } from './time.js';
import { proj, inIsland, SEA_SKIP, C } from './map.js';

export const SEA_INK = mix3(INK, hex('#5f95a0'), .55);
const GREY = hex('#7f9db3'), BACK = hex('#55778f'), HULL = hex('#cb7f55'), SAIL = hex('#ecd9a8');
const seg = (t, a, b) => clamp((t - a) / (b - a)), eoq = x => 1 - Math.pow(1 - x, 3);
//            lon     lat   escala rumbo  velocidad (unidades de página por segundo)
const BOATS = [[2.530, 39.871, 1.15, 1, 7.5], [3.314, 39.258, 1.25, -1, 6.5], [3.33, 39.907, 1, 1, 6]];
//            lon     lat   escala rumbo  cada cuánto saltan (s)  en qué punto del salto va cada uno en el fotograma fijo del final
const PODS = [[2.777, 40.023, 1, 1, 3.1, [.5, .16]], [2.595, 39.273, 1, -1, 3.5, [.34, .72]], [3.365, 39.475, .9, 1, 4.0, [.6]]];
const DUR = 1.15, ADV = 22, SPAN = 118, HGT = 74, DEP = 20;          // un salto: duración, avance entre saltos, largo, alto, de qué hondo sale

// una pieza: tinta (trazos de pluma) y aguadas, en coordenadas propias
// base: opciones de pluma por defecto (según la escala en la que se dibuje); ew: grosor del cerco de las aguadas.
// Un trazo con `light` o una aguada con `over` son gouache: tapan lo de debajo en vez de mezclarse.
export function piece(seed0, base = { w: 1.9, wob: .4, over: .8, freq: .03 }, ew = .45) {
  let seed = seed0; const ink = [], washes = [];
  return {
    ink, washes, ew,
    L(pts, o = {}) { ink.push({ st: penStroke(pts, { ...base, ...o, seed: seed++ }), col: o.col ?? INK, light: o.light }); },
    W(pts, col, a, o = {}) {
      const j = o.j ?? 1.6, fills = [];
      if (o.over) { const path = new Path2D(); rough(pts, j, seed, Math.max(.9, j * 1.1), .09).forEach((q, i) => i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])); path.closePath(); seed += 3; washes.push({ fills: [[path, a]], col, a, edge: 0, over: true }); return; }
      for (let l = 0; l < 2; l++) { const path = new Path2D(); rough(pts, j * (1 + l * .35), seed + l * 31, Math.max(.9, j * 1.1), .09).forEach((q, i) => i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])); path.closePath(); fills.push([path, a / 2 * (1.25 - l * .15)]); }
      seed += 3; washes.push({ fills, col, a, edge: o.edge ?? .2 });
    },
  };
}
// lw: grosor de la línea en unidades propias; prog: cuánto está dibujado (0–1); color: cuánta aguada ha llegado
export function drawPiece(c, p, lw, prog = 1, color = 1, alpha = 1) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (color > 0) for (const w of p.washes) {
    c.globalCompositeOperation = w.over ? 'source-over' : 'multiply';
    for (const [path, a] of w.fills) { c.fillStyle = rgba(w.col, a * color * alpha); c.fill(path); }
    if (w.edge) { c.strokeStyle = rgba(mix3(w.col, [60, 50, 40], .15), w.a * w.edge * color * alpha); c.lineWidth = p.ew * lw; c.stroke(w.fills[1][0]); }
  }
  let left = prog >= 1 ? Infinity : prog * p.ink.reduce((a, s) => a + s.st.L, 0);
  for (const s of p.ink) {
    if (left <= 0) break; const st = s.st, end = Math.min(st.L, left); left -= st.L; c.strokeStyle = rgba(s.col, st.alpha * alpha); c.globalCompositeOperation = s.light ? 'source-over' : 'multiply';
    for (let i = 1; i < st.P.length; i++) { if (st.S[i - 1] > end) break; const u = st.S[i] / st.L; if (st.gaps.length && st.gaps.some(g => u > g[0] && u < g[1])) continue; c.lineWidth = st.W[i] * lw; c.beginPath(); c.moveTo(st.P[i - 1][0], st.P[i - 1][1]); c.lineTo(st.P[i][0], st.P[i][1]); c.stroke(); }
  }
}

// velero: el casco y las velas (se mecen) y, aparte, el agua que lleva debajo
export function boatPieces(seed) {
  const b = piece(seed), w = piece(seed + 40), q = { smooth: false };
  b.L([[-36, 0], [-27, 13], [25, 13], [38, 0], [-36, 0]], { ...q, w: 2 }); b.L([[0, 0], [0, -96]], q);
  b.L([[4, -90], [27, -50], [42, -9], [4, -9], [4, -90]], q); b.L([[-4, -80], [-17, -46], [-31, -9], [-4, -9], [-4, -80]], q);
  b.L([[0, -96], [12, -91], [0, -86]], { ...q, w: 1.5 });
  b.L([[8, -40], [34, -40]], { ...q, w: 1.2, col: SEA_INK }); b.L([[6, -64], [20, -64]], { ...q, w: 1.2, col: SEA_INK });
  b.W([[-36, 0], [-27, 13], [25, 13], [38, 0]], HULL, .6); b.W([[4, -90], [27, -50], [42, -9], [4, -9]], SAIL, .45); b.W([[18, -50], [27, -50], [42, -9], [14, -9]], SAIL, .3, { edge: 0 });
  b.W([[0, -96], [12, -91], [0, -86]], C.red, .7, { j: .6 });
  w.L([[-62, 18], [-48, 15], [-34, 19], [-20, 16]], { w: 1.4, col: SEA_INK }); w.L([[12, 24], [28, 21], [44, 25], [58, 22]], { w: 1.4, col: SEA_INK }); w.L([[-30, 30], [-16, 27], [-2, 31]], { w: 1.3, col: SEA_INK });
  w.W(ellipse(2, 20, 52, 9, 14), C.sea, .32, { j: 4, edge: .1 });
  return { b, w };
}
// delfín: centrado en el origen, mirando a la derecha, con el lomo arqueado
export function dolphinPiece(seed) {
  const d = piece(seed), A = [-55, 8], B = [0, -27], Cc = [55, 8], q = u => { const v = 1 - u; return [v * v * A[0] + 2 * u * v * B[0] + u * u * Cc[0], v * v * A[1] + 2 * u * v * B[1] + u * u * Cc[1]]; };
  const fr = u => { const a = q(Math.max(0, u - .01)), b = q(Math.min(1, u + .01)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: q(u), d: t, n: [t[1], -t[0]] }; };
  const h = u => (2.6 + 11.5 * Math.pow(Math.sin(Math.PI * Math.pow(u, .9)), .7)) * (u > .84 ? lerp(1, .5, (u - .84) / .16) : 1);
  const side = (u, k) => { const f = fr(u), t = h(u) * k; return [f.p[0] + f.n[0] * t, f.p[1] + f.n[1] * t]; }, us = [...Array(25)].map((_, i) => i / 24);
  const f5 = fr(.52), fin = [side(.44, 1), [f5.p[0] + f5.n[0] * (h(.52) + 19) - f5.d[0] * 13, f5.p[1] + f5.n[1] * (h(.52) + 19) - f5.d[1] * 13], side(.6, 1)];
  const top = [...us.filter(u => u < .43).map(u => side(u, 1)), ...fin, ...us.filter(u => u > .61).map(u => side(u, 1))], bot = us.map(u => side(u, -.86));
  const f0 = fr(0), tl = k => [f0.p[0] - f0.d[0] * 19 + f0.n[0] * 14 * k, f0.p[1] - f0.d[1] * 19 + f0.n[1] * 14 * k], notch = [f0.p[0] - f0.d[0] * 9, f0.p[1] - f0.d[1] * 9];
  const f1 = fr(1), tip = [f1.p[0] + f1.d[0] * 11 - f1.n[0] * 1.5, f1.p[1] + f1.d[1] * 11 - f1.n[1] * 1.5];
  const f6 = fr(.62), flip = [side(.7, -.86), [f6.p[0] - f6.n[0] * (h(.62) + 17) - f6.d[0] * 4, f6.p[1] - f6.n[1] * (h(.62) + 17) - f6.d[1] * 4], side(.78, -.86)];
  d.L([...top, tip], { w: 2 }); d.L([tip, ...bot.slice().reverse()], { w: 1.8 });
  d.L([top[0], tl(1), notch, tl(-1), bot[0]], { smooth: false, w: 1.8 }); d.L(flip, { smooth: false, w: 1.6 });
  const fe = fr(.89); d.L([[fe.p[0] + fe.n[0] * 3, fe.p[1] + fe.n[1] * 3], [fe.p[0] + fe.n[0] * 3 + 1.6, fe.p[1] + fe.n[1] * 3 + .6]], { w: 2.4, over: 0 });
  d.L([tip, side(.93, -.2)], { smooth: false, w: 1.2, over: 0 });
  d.L(us.filter(u => u > .12 && u < .86).map(u => side(u, -.3)), { w: 1.1, col: SEA_INK });
  d.W([tl(1), ...top, tip, ...bot.slice().reverse(), tl(-1), notch], GREY, .5); d.W([...top, ...us.filter(u => u > .05).reverse().map(u => side(u, .1))], BACK, .34, { edge: 0 }); d.W(flip, BACK, .4, { j: .8 });
  return d;
}
const RING = penStroke([...ellipse(0, 0, 100, 27, 30), ...ellipse(0, 0, 100, 27, 30).slice(0, 3)], { w: 1, wob: 3.5, over: 0, seed: 5099, freq: .02, step: 6 }).P;

const boats = [], dolphins = [];
export const POOLS = [];         // por dónde andan veleros y delfines: ahí el mar se pinta también (map.js, buildColor)
export function buildSeaLife() {
  const free = (x, y, s) => !inIsland(x, y) && ![[0, 0], [-90, -90], [90, -90], [90, 30], [-90, 30]].some(d => SEA_SKIP.some(z => x + d[0] * s > z[0] && x + d[0] * s < z[2] && y + d[1] * s > z[1] && y + d[1] * s < z[3]));
  const tot = T.end - T.sea[0], zones = [];
  BOATS.forEach(([lon, lat, s, dir, v], n) => {
    const [x0, y0] = proj(lon, lat); if (!free(x0, y0, s)) return;
    boats.push({ x0, y0, s, dir, v, ph: n * 2.1, t0: T.sea[0] + .2 + n * .25, ...boatPieces(5200 + n * 100) });
    const x1 = x0 + dir * v * tot; zones.push([Math.min(x0, x1) - 80 * s, y0 - 110 * s, Math.max(x0, x1) + 80 * s, y0 + 50 * s]); POOLS.push([Math.min(x0, x1), Math.max(x0, x1), y0 - 8 * s, .8]);
  });
  PODS.forEach(([lon, lat, s, dir, period, still], n) => {
    const [x0, y0] = proj(lon, lat); if (!free(x0, y0, s)) return;
    still.forEach((u, i) => { const k = s * (i ? .72 : 1), r = rng(5400 + n * 10 + i);
      dolphins.push({ x0: x0 - dir * i * 84 * s, y0: y0 + i * 18 * s, k, dir, period, lag: n * .22 + i * .3, tb: T.end - 1 - u * DUR, body: dolphinPiece(5500 + n * 100 + i * 50), drops: [...Array(6)].map(() => ({ vx: (r() - .5) * 110, vy: 60 + r() * 90 })) }); });
    const x1 = x0 + dir * (ADV * tot / period + SPAN) * s; zones.push([Math.min(x0, x1) - 150 * s, y0 - 110 * s, Math.max(x0, x1) + 80 * s, y0 + 60 * s]); POOLS.push([Math.min(x0, x1) - 90 * s, Math.max(x0, x1), y0 - 12 * s, 1]);
  });
  SEA_SKIP.push(...zones);
}
// el cerco que deja al salir y al caer, y las gotas
function splash(c, x, y, age, d, zk) {
  if (age < 0 || age > 1.15) return; const k = d.k;
  for (let j = 0; j < 2; j++) {
    const a = (age - j * .17) / .95; if (a <= 0 || a >= 1) continue; const r = (9 + 38 * eoq(a)) * k / 100, al = Math.pow(1 - a, 1.3);
    c.beginPath(); RING.forEach((p, i) => i ? c.lineTo(x + p[0] * r, y + p[1] * r) : c.moveTo(x + p[0] * r, y + p[1] * r));
    if (!j) { c.fillStyle = rgba(C.sea, .3 * al); c.fill(); }
    c.strokeStyle = rgba(SEA_INK, al); c.lineWidth = 1.4 * zk; c.stroke();
  }
  const a = age / .62; if (a < 1) { c.strokeStyle = rgba(SEA_INK, 1 - a * a); c.lineWidth = 1.5 * zk;
    for (const p of d.drops) { const px = x + p.vx * age * k, py = y - (p.vy * age - 230 * age * age) * k, vy = -(p.vy - 460 * age); c.beginPath(); c.moveTo(px, py); c.lineTo(px - p.vx * .035 * k, py - vy * .035 * k); c.stroke(); } }
}
// un salto: el delfín `d` sale del agua en (xs, d.y0), hace el arco y vuelve a entrar; `age`, segundos desde que sale
export const JUMP = DUR;
export function drawJump(c, d, xs, age, zk) {
  const k = d.k, span = SPAN * k, u = age / DUR;
  c.globalCompositeOperation = 'multiply';
  splash(c, xs, d.y0, age, d, zk); splash(c, xs + d.dir * span, d.y0, age - DUR * .86, d, zk);
  if (u <= 0 || u >= 1) return;
  const px = xs + d.dir * span * u, py = d.y0 + DEP * k - (HGT + DEP) * k * 4 * u * (1 - u), ang = Math.atan2(-(HGT + DEP) * 4 * (1 - 2 * u), SPAN);
  c.save(); c.beginPath(); c.rect(px - 160 * k, d.y0 - 320 * k, 320 * k, 320 * k + 1.5 * k); c.clip();          // lo que queda bajo el agua no se ve
  c.translate(px, py); c.scale(d.dir, 1); c.rotate(ang); c.scale(k, k); drawPiece(c, d.body, zk / k); c.restore();
  c.globalCompositeOperation = 'multiply';
}
export function drawSeaLife(c, t, zk) {
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const b of boats) {
    if (t <= b.t0) continue; const prog = seg(t, b.t0, b.t0 + .6), color = ss(seg(t, b.t0 + .5, b.t0 + 1.1)), a = t * 1.5 + b.ph, lw = zk / b.s;
    c.save(); c.translate(b.x0 + b.dir * b.v * (t - b.t0), b.y0 + Math.sin(a) * 2.2 * b.s); c.scale(b.dir * b.s, b.s);
    c.save(); c.translate(Math.sin(a * 1.3 + 1) * 3.5, 0); drawPiece(c, b.w, lw, prog, color); c.restore();
    c.rotate(Math.sin(a * .8 + 1) * .05); drawPiece(c, b.b, lw, prog, color); c.restore();
  }
  c.globalCompositeOperation = 'multiply';
  for (const d of dolphins) {
    // el primer salto, nada más dibujarse el mar; después, cada `period` segundos, avanzando un poco cada vez
    const k = d.k, ts0 = T.sea[0] + .45 + d.lag, first = Math.ceil((ts0 + 2.3 - d.tb) / d.period), m = Math.floor((t - d.tb) / d.period);
    if (t < ts0) continue; const open = m < first; if (open && t > ts0 + 2.3) continue;
    const age = t - (open ? ts0 : d.tb + m * d.period), xs = d.x0 + d.dir * ADV * (open ? -1 : m - first) * k;
    drawJump(c, d, xs, age, zk);
  }
  c.restore();
}
