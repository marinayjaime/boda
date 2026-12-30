// Las dos escenas animadas del autobús para la línea de tiempo de la web (?panel=1&notext=1&escena=bus|noche).
// Caja de 1000×750, bucle de LOOP segundos sin costura: todo lo que se mueve lo hace un número entero de veces por
// bucle. El autobús va por la carretera de la costa (las ruedas giran, la carrocería se mece) y el paisaje pasa:
//  · de día (18:00, salida desde Portals): veleros navegando y delfines saltando, pinos en la orilla, el sol;
//  · de noche (03:30, vuelta a Palma): solo veleros dormidos, fondeados, y la luna reflejada en el mar.
// Se dibuja por capas, de atrás adelante; la chapa del autobús es gouache (tapa lo que pasa por detrás).
import { rng, hex, mix3, lerp, rgba, n2, TAU, INK, PAPER } from './engine.js';
import { piece, drawPiece, boatPieces, dolphinPiece, drawJump, SEA_INK } from './mar.js';

export const LOOP = 12;
export const D = { w: 4, wob: 1, over: 4, freq: .015, step: 3, smooth: false }, EW = 1.9;      // la pluma, a la escala de la caja
const MID = mix3(INK, PAPER, .2), FAINT = mix3(INK, PAPER, .42);
const LEAF = hex('#7c9b57'), LEAFD = hex('#557a3f'), LEAFS = hex('#c4cc7c'), GLASS = hex('#9cc0cc'), WARM = hex('#f3c766'), TYRE = hex('#4a4046'), GROUND = hex('#ead7b0'), SEA = hex('#8ec4cf'), SEAD = hex('#5faab6'), BARK = hex('#9a7d62'), SUN = hex('#f2c14e'), RED = hex('#cf2038');
const NIGHT = hex('#3c4f96'), NIGHT2 = hex('#5a5f95'), DEEP = hex('#27356f'), MOON = [250, 240, 205], PALE = [236, 228, 205];
export const circ = (cx, cy, r, n = 22, turns = 1.08) => [...Array(Math.round(n * turns) + 1)].map((_, i) => { const a = -1.2 + i / n * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .98]; });
const arc = (cx, cy, r, a0, a1, n = 12) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export const blob = (cx, cy, rx, ry) => [...Array(14)].map((_, i) => { const t = i / 14 * TAU; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; });
export const wavy = (a, b, amp, step) => { const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return [...Array(n + 1)].map((_, i) => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (i % 2 ? -amp : amp * .4)]; }); };
export const mod = (a, n) => ((a % n) + n) % n, cyc = (t, k, ph = 0) => Math.sin(TAU * k * t / LOOP + ph);     // k veces por bucle

// ---------- piezas ----------
function busPiece(night) {
  const p = piece(9600, D, EW), L = p.L, W = p.W, S = { smooth: true };
  const WX = [[214, 296], [308, 390], [402, 484], [496, 578], [590, 652]], W0 = 328, W1 = 402;
  const BODY = [[190, 520], [190, 336], [196, 312], [214, 302], [742, 301], [786, 316], [806, 396], [814, 470], [812, 520]];
  const hs = 15, HP = [...Array(31)].map((_, i) => { const a = Math.PI + i / 30 * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); return [500 + x * hs / 16, 484 + y * hs / 16]; });
  // aguadas: la chapa (papel, tapa lo que pasa por detrás), la sombra del faldón, la franja, los cristales, el faro, el corazón
  W(BODY, night ? hex('#efe6cf') : hex('#f6efdf'), 1, { j: 1.2, over: true });
  W([[190, 456], [660, 456], [728, 454], [814, 452], [812, 520], [190, 520]], night ? NIGHT2 : hex('#b9ad9c'), night ? .3 : .22, { j: 3, edge: 0 });
  W([[190, 430], [420, 436], [660, 434], [660, 454], [420, 456], [190, 450]], LEAF, .62, { j: 1.6 }); W([[728, 434], [812, 430], [813, 450], [728, 454]], LEAF, .62, { j: 1.6 });
  for (const [a, b] of WX) W([[a, W1], [a, W0], [b, W0], [b, W1]], night ? WARM : GLASS, night ? .85 : .55, { j: 2 });
  W([[738, 326], [782, 336], [800, 402], [738, 402]], night ? WARM : GLASS, night ? .6 : .5, { j: 2 });
  W([[670, 340], [688, 340], [688, 420], [670, 420]], night ? WARM : GLASS, .45, { j: 1.2 }); W([[700, 340], [718, 340], [718, 420], [700, 420]], night ? WARM : GLASS, .45, { j: 1.2 });
  W([[796, 476], [813, 476], [813, 494], [797, 494]], WARM, .8, { j: 1.2 }); W(HP, RED, .75, { j: 1.2, edge: 0 });
  // tinta
  L([[190, 520], [190, 336], [196, 312], [214, 302]], { ...S, w: 4.8, over: 5 }); L([[212, 302], [470, 299], [742, 301]], { ...S, w: 4.8, over: 8 });
  L([[742, 301], [786, 316], [806, 396], [814, 470], [812, 520]], { ...S, w: 4.8, over: 5 });
  L([[190, 520], [272, 520]], { w: 4.4 }); L([[368, 520], [632, 520]], { w: 4.4 }); L([[728, 520], [812, 520]], { w: 4.4 });
  L(arc(320, 522, 48, Math.PI, TAU), { ...S, w: 4.2 }); L(arc(680, 522, 48, Math.PI, TAU), { ...S, w: 4.2 });
  for (const [a, b] of WX) L([[a, W1], [a, W0 + 4], [a + 5, W0], [b - 5, W0], [b, W0 + 4], [b, W1], [a, W1]], { w: 3.8, over: 2 });
  L([[664, 508], [664, 328], [724, 328], [724, 508]], { w: 4 }); L([[694, 330], [694, 506]], { w: 3, col: MID });
  L([[670, 340], [688, 340], [688, 420], [670, 420], [670, 340]], { w: 2.7, col: MID }); L([[700, 340], [718, 340], [718, 420], [700, 420], [700, 340]], { w: 2.7, col: MID });
  L([[738, 326], [782, 336], [800, 402], [738, 402], [738, 326]], { w: 3.8 }); L([[802, 336], [826, 322], [831, 354], [822, 358]], { ...S, w: 3.6 });
  L([[190, 430], [420, 436], [660, 434]], { ...S, w: 3.4, col: MID }); L([[190, 450], [420, 456], [660, 454]], { ...S, w: 3.4, col: MID });
  L([[728, 434], [812, 430]], { w: 3.4, col: MID }); L([[728, 454], [813, 450]], { w: 3.4, col: MID });
  L([[796, 476], [813, 476], [813, 494], [797, 494], [796, 476]], { w: 3.4 }); L([[776, 508], [816, 508]], { w: 3.8 }); L([[190, 470], [202, 470], [202, 492], [190, 492]], { w: 3.2 });
  L(HP, { ...S, w: 3.8, col: mix3(RED, INK, .25), over: 1 });
  for (const [i, dx] of [[0, 30], [1, 52], [2, 28], [3, 50], [3, 22]]) { const x = WX[i][0] + dx; L(arc(x, W1 - 16, 9, Math.PI * .95, TAU * 1.02, 8).concat([[x + 13, W1 - 1]]), { ...S, w: 2.6, col: FAINT, over: 1 }); }
  const R = rng(9611); for (let i = 0; i < 9; i++) { const x = 250 + i * 60 + R() * 20; L([[x, 532 + R() * 4], [x + 26, 558]], { w: 2.4, col: FAINT, over: 1 }); }     // la sombra, debajo
  return p;
}
function wheelPiece() {
  const p = piece(9650, D, EW);
  p.W(circ(0, 0, 39, 16, 1), TYRE, .7, { j: 2 });
  p.L(circ(0, 0, 39), { smooth: true, w: 4.6, over: 1 }); p.L(circ(0, 0, 21, 16), { smooth: true, w: 3.6, over: 1 }); p.L(circ(0, 0, 6, 8), { smooth: true, w: 3, over: 1 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; p.L([[Math.cos(a) * 7, Math.sin(a) * 7], [Math.cos(a) * 20, Math.sin(a) * 20]], { w: 3, over: 0 }); }
  return p;
}
function pinePiece(seed, night) {
  const p = piece(seed, D, EW), tx = 0, ty = -232, PB = [[8, -300, 82, 44], [-60, -244, 56, 32], [66, -330, 50, 28], [-24, -364, 66, 34]];
  p.W([[-14, 0], [-4, -112], [-5, ty], [5, ty], [10, -112], [2, 0]], BARK, night ? .75 : .55, { j: 2 });
  for (const [cx, cy, rx, ry] of PB) { p.W(blob(cx, cy, rx * 1.02, ry * 1.02), night ? LEAFD : LEAFS, night ? .6 : .4, { j: 5 }); p.W(blob(cx + rx * .12, cy + ry * .2, rx * .8, ry * .72), night ? DEEP : LEAF, night ? .5 : .42, { j: 5 }); p.W(blob(cx + rx * .25, cy + ry * .42, rx * .55, ry * .42), night ? DEEP : LEAFD, .4, { j: 5 }); }
  p.L([[-14, 0], [-4, -112], [tx - 5, ty]], { smooth: true, w: 4.2 }); p.L([[2, 0], [10, -112], [tx + 5, ty]], { smooth: true, w: 4.2 });
  for (const [cx, cy, , ry] of PB) p.L([[tx, ty + 4], [lerp(tx, cx, .5), lerp(ty, cy + ry * .5, .5) + 6], [cx, cy + ry * .55]], { smooth: true, w: 3, col: MID });
  PB.forEach(([cx, cy, rx, ry], k) => { const n = 72, a0 = k * 1.7, pts = []; for (let i = 0; i <= n * .9; i++) { const th = a0 + i / n * TAU, rr = 1 + (n2(th * 1.4 + seed, 1.7, seed) - .5) * .4; pts.push([cx + rx * (Math.cos(th) * rr + Math.cos(th * 11) * .15), cy + ry * (Math.sin(th) * rr + Math.sin(th * 11) * .15)]); } p.L(pts, { smooth: true, w: 3.4, over: 1 }); });
  return p;
}
// velero fondeado, dormido: sin velas (recogida sobre la botavara), con su luz de fondeo en lo alto del palo
function sleeperPieces(seed) {
  const b = piece(seed, undefined, .45), w = piece(seed + 40, undefined, .45), q = { smooth: false };
  b.W([[-36, 0], [-27, 13], [25, 13], [38, 0]], PALE, 1, { j: .8, over: true }); b.W([[-36, 4], [38, 4], [25, 13], [-27, 13]], hex('#b98a6c'), .55, { j: .8, edge: 0 });
  b.W([[-1.6, 0], [-1.6, -96], [1.6, -96], [1.6, 0]], PALE, .95, { j: .3, over: true });
  b.W([[2, -17], [20, -19], [40, -16], [41, -10], [20, -9], [2, -10]], PALE, 1, { j: .8, over: true });
  b.L([[-36, 0], [-27, 13], [25, 13], [38, 0], [-36, 0]], { ...q, w: 2 }); b.L([[0, 0], [0, -96]], { ...q, w: 1.4 });
  b.L([[2, -17], [20, -19], [40, -16], [41, -10], [20, -9], [2, -10], [2, -17]], { ...q, w: 1.5 }); b.L([[12, -18], [12, -10]], { ...q, w: 1, over: 0 }); b.L([[26, -18], [26, -10]], { ...q, w: 1, over: 0 });
  b.L([[0, -94], [-34, -1]], { ...q, w: .8, col: PALE, light: true }); b.L([[0, -94], [40, -14]], { ...q, w: .8, col: PALE, light: true });
  w.L([[-60, 18], [-46, 15], [-32, 19], [-18, 16]], { w: 1.5, col: [176, 196, 226], light: true }); w.L([[10, 23], [26, 20], [42, 24], [56, 21]], { w: 1.5, col: [176, 196, 226], light: true });
  w.L([[-34, 2], [-52, 22]], { smooth: false, w: 1, col: PALE, light: true, over: 0 });       // el cabo del ancla
  return { b, w };
}
const ZETA = [[-5, -6], [5, -6], [-5, 6], [5, 6]];

// ---------- la escena ----------
export function buildScene(night) {
  const R = rng(night ? 9911 : 9901), dir = night ? -1 : 1;           // dir: hacia dónde va el autobús; el paisaje pasa al revés
  const bus = busPiece(night), wheel = wheelPiece();
  // el mar y la orilla, quietos (lo que pasa son los barcos, los delfines y las olas)
  const back = piece(9700, D, EW), shore = piece(9720, D, EW), sky = piece(9740, D, EW);
  const HOR = 216, SH = 470;                    // el horizonte, alto: el mar se ve por encima del autobús
  const edge = wavy([1180, SH], [-180, SH], 5, 34);
  back.W([[-180, HOR], [1180, HOR], ...edge], night ? NIGHT : SEA, night ? .78 : .5, { j: 2.2, edge: .12 });
  back.W(wavy([-180, HOR], [1180, HOR], 0, 60).concat(wavy([1180, HOR + 40], [-180, HOR + 34], 7, 52)), night ? DEEP : SEAD, night ? .32 : .2, { j: 2.5, edge: 0 });
  for (const [x, y, rx, ry, a] of [[250, 300, 170, 34, .13], [640, 400, 210, 38, .12], [860, 318, 120, 26, .1], [120, 420, 130, 30, .1], [470, 296, 110, 22, .08]]) back.W(blob(x, y, rx, ry), night ? DEEP : SEAD, night ? a * 1.5 : a, { j: 5, edge: 0 });
  back.L(wavy([-170, HOR], [1170, HOR], 1.4, 46), { smooth: true, w: 3.4, over: 0 });
  shore.W([[-180, SH - 4], [1180, SH - 4], [1180, 568], [-180, 568]], night ? NIGHT2 : GROUND, night ? .5 : .42, { j: 5, edge: .1 });
  shore.W([[-180, 566], [1180, 566], [1170, 606], [-170, 610]], night ? NIGHT2 : GROUND, night ? .42 : .5, { j: 6, edge: .1 });
  shore.L(wavy([-170, 566], [1170, 564], 1.2, 26), { smooth: true, w: 4 });
  const stars = [];
  if (night) {
    const top = [...Array(25)].map((_, i) => { const u = i / 24, x = 30 + 940 * u; return [x, 20 + 150 * Math.pow(Math.abs(u * 2 - 1), 3.2) + 7 * Math.sin(u * 19)]; });
    sky.W([[30, HOR], ...top, [970, HOR]], NIGHT, .86, { j: 3, edge: .1 });
    sky.W(blob(430, 80, 200, 28), DEEP, .26, { j: 6, edge: 0 }); sky.W(blob(680, 150, 230, 30), DEEP, .2, { j: 6, edge: 0 });
    for (let i = 0; i < 26; i++) { const x = 40 + R() * 920, y = 34 + R() * 160; if (Math.hypot(x - 830, y - 104) < 74 || y < 44 + 150 * Math.pow(Math.abs(x / 500 - 1), 3.2)) continue; stars.push({ x, y, s: 3 + R() * 6, k: 1 + ((R() * 4) | 0), ph: R() * TAU }); }
  } else {
    sky.W(circ(820, 96, 30, 16, 1), SUN, .6, { j: 3 }); sky.W(blob(820, 96, 62, 60), SUN, .16, { j: 5 });
    sky.L(circ(820, 96, 30, 20), { smooth: true, w: 3.6, over: 1 });
  }
  const rays = piece(9760, D, EW); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2; rays.L([[Math.cos(a) * 42, Math.sin(a) * 42], [Math.cos(a) * (56 + (i % 2) * 9), Math.sin(a) * (56 + (i % 2) * 9)]], { w: 3, col: MID, over: 1 }); }
  const gull = piece(9770, D, EW); gull.L([[-16, 4], [-7, -4], [0, 3], [8, -5], [17, 2]], { smooth: true, w: 2.8, col: MID });
  const MX = 830, MY = 104, moon = circ(MX, MY, 37, 26, 1).map((p, i) => [p[0] + Math.sin(i * 2.3) * .9, p[1] + Math.cos(i * 1.7) * .9]);
  const RM = rng(9790), glint = [...Array(17)].map((_, j) => [...Array(1 + (j > 3) + (j > 9 && RM() < .6))].map(() => ({ o: RM() - .5, l: .45 + RM() * .6, k: 2 + ((RM() * 4) | 0), ph: RM() * TAU })));
  // lo que pasa, por capas (cada una con su periodo: una vuelta entera por bucle)
  const FAR = 1060, NEAR = 1800, PINES = 2400, ROAD = 400;      // cuánto recorre cada capa en un bucle: lo lejano pasa despacio
  const mk = night ? sleeperPieces : boatPieces;
  const far = [[420, HOR + 22, .28]].map(([x, y, s], i) => ({ x, y, s, ph: i * 2.3, ...mk(9800 + i * 100) }));
  const near = (night ? [[160, 322, .6], [760, 296, .46], [1340, 330, .62]] : [[200, 322, .6], [1180, 300, .48]]).map(([x, y, s], i) => ({ x, y, s, ph: 1 + i * 1.7, zz: night && i !== 1, ...mk(10000 + i * 100) }));
  const pods = night ? [] : [[700, 336, .56, 0], [622, 346, .42, .32], [1540, 330, .5, 1.4]].map(([x, y, q, lag], i) => { const r = rng(10400 + i); return { x, y, q, lag, d: { y0: 0, k: 1, dir: 1, body: dolphinPiece(10500 + i * 50), drops: [...Array(6)].map(() => ({ vx: (r() - .5) * 110, vy: 60 + r() * 90 })) } }; });
  const waves = [...Array(18)].map((_, i) => { const p = piece(10800 + i, D, EW), L = 22 + R() * 26; p.L([...Array(7)].map((_, k) => [(k / 6 - .5) * L, Math.sin(k * 1.9 + i) * 3]), { smooth: true, w: 2.6, col: night ? [150, 172, 208] : SEA_INK, light: night, over: 2 }); return { p, x: i * NEAR / 18 + R() * 60, y: HOR + 26 + R() * (SH - HOR - 50), k: 2 + (i % 3), ph: R() * TAU }; });
  const pines = [[300, 508, .66], [1500, 504, .56]].map(([x, y, s], i) => ({ x, y, s, p: pinePiece(11000 + i * 100, night) }));
  const marks = piece(11300, D, EW); for (let i = 0; i < 5; i++) { const x = R() * ROAD, l = 14 + R() * 30, y = 584 + R() * 20; marks.L([[x, y], [x + l, y + (R() - .5) * 3]], { w: 2.6, col: FAINT, over: 1 }); }
  const puff = piece(11400, D, EW); puff.L([[18, 12], [0, 0], [-18, 10], [-10, 26], [8, 24]], { smooth: true, w: 2.6, col: FAINT, over: 1 });

  const draw = (c, t, zk) => {
    const lane = (x, v, per, m = 200) => mod(x - dir * v * t + m, per) - m;      // dónde va cada cosa ahora (de −m a per−m)
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    drawPiece(c, sky, zk);
    if (night) {
      c.globalCompositeOperation = 'source-over';
      for (const s of stars) { c.fillStyle = rgba(MOON, .5 + .45 * cyc(t, s.k, s.ph)); c.beginPath(); if (s.s > 6.5) { const k = s.s; [[0, -1.5], [.3, -.3], [1.5, 0], [.3, .3], [0, 1.5], [-.3, .3], [-1.5, 0], [-.3, -.3]].forEach((p, i) => i ? c.lineTo(s.x + p[0] * k, s.y + p[1] * k) : c.moveTo(s.x + p[0] * k, s.y + p[1] * k)); } else c.arc(s.x, s.y, s.s * .5, 0, TAU); c.fill(); }
      const halo = c.createRadialGradient(MX, MY, 30, MX, MY, 104); halo.addColorStop(0, rgba(MOON, .3 + .03 * cyc(t, 2))); halo.addColorStop(1, rgba(MOON, 0)); c.fillStyle = halo; c.beginPath(); c.arc(MX, MY, 104, 0, TAU); c.fill();
      c.fillStyle = rgba(MOON, .97); c.beginPath(); moon.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill();
      c.fillStyle = rgba([212, 203, 172], .6); for (const [x, y, r] of [[-12, -9, 8], [11, 5, 6], [-4, 15, 4.5], [14, -15, 3.5]]) { c.beginPath(); c.ellipse(MX + x, MY + y, r, r * .85, .4, 0, TAU); c.fill(); }
    } else {
      c.save(); c.translate(820, 96); c.rotate(.2 * cyc(t, 2)); c.scale(1 + .05 * cyc(t, 3), 1 + .05 * cyc(t, 3)); drawPiece(c, rays, zk); c.restore();     // los rayos se mecen y laten
      for (const [x, y, k, ph] of [[300, 120, 1, 0], [420, 76, 2, 2], [530, 146, 1, 4]]) { c.save(); c.translate(x + 14 * cyc(t, 1, ph), y + 5 * cyc(t, k, ph)); c.scale(1, 1 + .28 * cyc(t, 6, ph)); drawPiece(c, gull, zk); c.restore(); }
    }
    drawPiece(c, back, zk);
    if (night) {       // la luna en el mar: una columna de reflejos que tiembla
      c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
      glint.forEach((row, j) => { const y = HOR + 8 + j * 13.2, hw = 12 + 50 * Math.pow((j + 1) / 17, .75), fade = j > 11 ? 1 - (j - 11) / 6.5 : 1;
        for (const g of row) { const s = cyc(t, g.k, g.ph), len = hw * g.l * (1 + .28 * s) / Math.sqrt(row.length), x = MX + g.o * hw * 1.5 + 3.5 * cyc(t, g.k + 1, g.ph * 2); c.strokeStyle = rgba(MOON, (.5 + .34 * s) * fade); c.lineWidth = 2.6 + j * .16; c.beginPath(); c.moveTo(x - len, y); c.quadraticCurveTo(x, y + 1.8 * cyc(t, 5, g.ph), x + len, y + .6); c.stroke(); } });
    }
    const boat = (b, per, v) => {
      const a = TAU * (night ? 2 : 4) * t / LOOP + b.ph, lw = zk * (.9 + b.s) / b.s;
      c.save(); c.translate(v ? lane(b.x, v, per) : b.x, b.y + Math.sin(a) * (night ? 1.2 : 2.2) * b.s); c.scale(b.s, b.s);
      c.save(); c.translate(Math.sin(a + 1) * 3, 0); drawPiece(c, b.w, lw); c.restore();
      c.rotate(Math.sin(a * 1 + 1) * (night ? .028 : .05)); drawPiece(c, b.b, lw);
      if (night) { c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba([255, 214, 120], .7 + .25 * cyc(t, 6, b.ph)); c.beginPath(); c.arc(0, -99, 3.4, 0, TAU); c.fill(); c.fillStyle = rgba([255, 214, 120], .14); c.beginPath(); c.arc(0, -99, 9, 0, TAU); c.fill(); }
      if (b.zz) for (let i = 0; i < 3; i++) {                                    // zzz: sube, crece y se va
        const u = mod(t / (LOOP / 4) + i / 3 + b.ph, 1), k = .7 + 1.1 * u; c.strokeStyle = rgba(PALE, Math.sin(Math.PI * u) * .95); c.lineWidth = 1.7; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath(); ZETA.forEach((p, n) => { const x = 16 + 30 * u + 5 * Math.sin(u * 6 + i) + p[0] * k, y = -104 - 54 * u + p[1] * k; n ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke();
      }
      c.restore();
    };
    for (const b of far) { c.save(); c.translate(lane(b.x, FAR / LOOP, FAR, 80), 0); boat({ ...b, x: 0 }, 1, 0); c.restore(); }
    for (const w of waves) { c.save(); c.translate(lane(w.x, NEAR / LOOP, NEAR) + 7 * cyc(t, w.k, w.ph), w.y + 2.2 * cyc(t, w.k + 1, w.ph)); drawPiece(c, w.p, zk); c.restore(); }
    for (const b of near) boat(b, NEAR, NEAR / LOOP);
    for (const p of pods) { const age = mod(t + p.lag, LOOP / 4); c.save(); c.translate(lane(p.x, NEAR / LOOP, NEAR), p.y); c.scale(p.q, p.q); drawJump(c, p.d, 0, age, zk * 1.4 / p.q); c.restore(); }
    drawPiece(c, shore, zk);
    for (const p of pines) { c.save(); c.translate(lane(p.x, PINES / LOOP, PINES, 300), p.y); c.scale(p.s, p.s); drawPiece(c, p.p, zk / p.s); c.restore(); }
    for (let i = -1; i < 4; i++) { c.save(); c.translate(i * ROAD + mod(-dir * 9 * ROAD / LOOP * t, ROAD) - 100, 0); drawPiece(c, marks, zk); c.restore(); }
    // el autobús (0,78 de la caja, apoyado en la carretera), que se mece; de noche mira a la izquierda y lleva los faros puestos
    const S = .7, bob = 1.3 * cyc(t, 18) + .7 * cyc(t, 7, 1), spin = TAU / 3 * 57 * t / LOOP;
    c.save(); c.translate(500, 566); c.scale(dir * S, S); c.translate(-500, -566);
    if (night) { c.globalCompositeOperation = 'source-over'; const g = c.createLinearGradient(812, 0, 1050, 0); g.addColorStop(0, rgba([252, 234, 170], .6 + .05 * cyc(t, 9))); g.addColorStop(1, rgba([252, 234, 170], 0)); c.fillStyle = g; c.beginPath(); [[814, 476], [1050, 436], [1060, 572], [814, 498]].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); }
    for (let i = 0; i < 3; i++) { const u = mod(t / (LOOP / 8) + i / 3, 1); c.save(); c.translate(168 - 70 * u, 512 - 22 * u); c.scale(.6 + .8 * u, .6 + .8 * u); drawPiece(c, puff, zk / S, 1, 1, Math.sin(Math.PI * u)); c.restore(); }
    c.save(); c.translate(0, bob); drawPiece(c, bus, zk / S); c.restore();
    for (const x of [320, 680]) { c.save(); c.translate(x, 524 + bob * .3); c.rotate(spin); drawPiece(c, wheel, zk / S); c.restore(); }
    c.restore(); c.restore();
  };
  return { draw };
}
