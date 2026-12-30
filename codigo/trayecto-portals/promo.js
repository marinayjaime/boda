// La escena animada de «Alojamiento» (?panel=1&notext=1&escena=promo): la finca de frente, con la sierra detrás, la
// piscina delante y, tendida entre dos olivos, una tela con el código promocional del hotel. Caja de 1000×750 y bucle
// de LOOP segundos sin costura, como los autobuses (escenas.js): todo se mueve un número entero de veces por bucle.
// La tela ondea poco a propósito: el código tiene que leerse en cualquier fotograma, también en el móvil.
import { rng, hex, mix3, lerp, rgba, n2, TAU, INK, PAPER } from './engine.js';
import { piece, drawPiece } from './mar.js';
import { LOOP, D, EW, circ, blob, wavy, mod, cyc } from './escenas.js';

const CODE = 'BODAJAUMEMARINA', FONT = '500 54px JostMJ';
await document.fonts.load(FONT, CODE);
const MID = mix3(INK, PAPER, .2), FAINT = mix3(INK, PAPER, .42);
const STONE = hex('#ecd3a6'), SHADE = hex('#c9a877'), ROOF = hex('#cf8658'), SHUT = hex('#7c9b57'), GLASS = hex('#8fa9ad'), WOOD = hex('#9a6f4e'), GROUND = hex('#ead7b0'), LAWN = hex('#b3c878'), OLIVE = hex('#a3b184'), OLIVED = hex('#71865c'), OLIVEL = hex('#ccd3a4'), BARK = hex('#9a7d62'), CYP = hex('#5f8250'), SIERRA = hex('#a9bfae'), SIERRA2 = hex('#7f9f8c'), POOL = hex('#63c2c8'), POOLD = hex('#3f9fae'), SUN = hex('#f2c14e'), RED = hex('#cf2038'), CLOTH = hex('#fbf6e8');
const S = { smooth: true };

function curl(p, cx, cy, rx, ry, seed, o = {}) {          // el contorno de una copa, a bucles
  const n = 64, k = o.loops ?? 10, a0 = seed * 1.7, pts = [];
  for (let i = 0; i <= n * .92; i++) { const th = a0 + i / n * TAU, rr = 1 + (n2(th * 1.4 + seed, 1.7, seed) - .5) * .3; pts.push([cx + rx * (Math.cos(th) * rr + Math.cos(th * k) * .13), cy + ry * (Math.sin(th) * rr + Math.sin(th * k) * .13)]); }
  p.L(pts, { ...S, w: o.w ?? 3.2, over: 1 });
}
function housePiece() {
  const p = piece(12100, D, EW), L = p.L, W = p.W;
  // cuerpos: [x0, x1, alero, suelo, cumbrera, vuelo del tejado]
  const bodies = [[232, 352, 316, 392, 284, 10], [640, 758, 322, 392, 292, 10], [346, 646, 262, 392, 214, 14]];
  for (const [a, b, y0, y1, r, v] of bodies) {
    const wall = [[a, y0], [b, y0], [b, y1], [a, y1]], roof = [[a - v, y0 + 3], [a + 16, r], [b - 16, r], [b + v, y0 + 3]];
    W(wall, PAPER, 1, { j: .8, over: true }); W(roof, PAPER, 1, { j: .8, over: true });
    W(wall, STONE, .8, { j: 2 }); W([[b - (b - a) * .3, y0], [b, y0], [b, y1], [b - (b - a) * .24, y1]], SHADE, .26, { j: 4, edge: 0 }); W([[a, y0 + 2], [b, y0 + 2], [b, y0 + 13], [a, y0 + 11]], SHADE, .4, { j: 1.5, edge: 0 });
    W(roof, ROOF, .85, { j: 2 });
    L([[a, y0 + 2], [a, y1]], { w: 4 }); L([[b, y0 + 2], [b, y1]], { w: 4 }); L([[a - v, y0 + 3], [a + 16, r], [b - 16, r], [b + v, y0 + 3], [a - v, y0 + 3]], { w: 4 });
    const n = Math.round((b - a) / 17); for (let i = 1; i < n; i++) { const u = i / n; L([[lerp(a + 16, b - 16, u), r + 3], [lerp(a - v, b + v, u), y0]], { w: 2.1, col: MID, over: 0 }); }
  }
  const win = (x, y, w, h) => {
    W([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], GLASS, .75, { j: 1 }); for (const s of [x - w * .62, x + w + 1]) { const q = [[s, y - 1], [s + w * .58, y - 1], [s + w * .58, y + h + 1], [s, y + h + 1]]; W(q, SHUT, .85, { j: .8 }); L([...q, q[0]], { w: 2.4, over: 1 }); }
    L([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], { w: 2.8, over: 1 }); L([[x + w / 2, y], [x + w / 2, y + h]], { w: 2, over: 0 }); L([[x, y + h * .5], [x + w, y + h * .5]], { w: 2, over: 0 });
  };
  for (const x of [384, 482, 580]) win(x, 284, 24, 32);
  win(278, 336, 20, 26); win(690, 340, 20, 26); 
  const door = [[468, 392], [468, 356], [473, 341], [484, 333], [496, 331], [508, 334], [518, 342], [523, 356], [523, 392]]; W(door, WOOD, .8, { j: 1.2 }); L(door, { ...S, w: 3.6 }); L([[496, 334], [496, 391]], { w: 2.4 });
  for (const x of [388, 578]) win(x, 344, 22, 30);
  // chimenea
  W([[590, 213], [590, 194], [612, 194], [612, 213]], PAPER, 1, { j: .5, over: true }); W([[590, 213], [590, 194], [612, 194], [612, 213]], STONE, .85, { j: 1 }); L([[590, 212], [590, 194], [612, 194], [612, 212]], { w: 3.2 }); L([[586, 194], [616, 194]], { w: 3.6 });
  const R = rng(12177); for (let i = 0; i < 15; i++) { const x = 354 + R() * 280, y = 330 + R() * 54; if (x > 360 && x < 430 || x > 460 && x < 530 || x > 560) continue; L([[x, y], [x + 9 + R() * 8, y + R() * 2]], { w: 2, col: FAINT, over: 0 }); }
  return p;
}
function cypress(seed, h) {
  const p = piece(seed, D, EW), w = h * .13, sh = [[0, -h], [w * .6, -h * .72], [w, -h * .36], [w * .8, -h * .08], [0, 0], [-w * .8, -h * .08], [-w, -h * .36], [-w * .6, -h * .72]];
  p.W(sh, PAPER, 1, { j: 1, over: true }); p.W(sh, CYP, .75, { j: 3 }); p.W([[w * .1, -h * .85], [w * .8, -h * .4], [w * .7, -h * .06], [0, 0]], CYP, .5, { j: 3, edge: 0 });
  const pts = []; for (let i = 0; i <= 44; i++) { const u = i / 44, a = u * 2, s = a < 1 ? 1 : -1, v = a < 1 ? a : 2 - a; pts.push([s * w * Math.sin(Math.PI * Math.pow(v, .72)) ** .8 + (i % 2 ? 2.4 : -1.6), -h * (1 - v)]); } p.L(pts, { ...S, w: 3.2 });
  return p;
}
function olive(seed, side) {                 // tronco retorcido (fijo: de él cuelga la tela) y copa aparte (se mece)
  const t = piece(seed, D, EW), k = piece(seed + 60, D, EW), m = side;
  const A = [[-24, 0], [-13, -46], [-19, -96], [-9, -150], [-17, -206]], B = [[22, 2], [12, -48], [16, -98], [8, -146], [20, -204]];
  const f = q => q.map(([x, y]) => [x * m, y]);
  t.W(f([...A, ...B.slice().reverse()]), PAPER, 1, { j: 1, over: true }); t.W(f([...A, ...B.slice().reverse()]), BARK, .62, { j: 2 }); t.W(f([[2, 0], [2, -90], [8, -146], [16, -98], [12, -48], [22, 2]]), BARK, .4, { j: 2, edge: 0 });
  t.L(f(A), { ...S, w: 4.4 }); t.L(f(B), { ...S, w: 4.4 }); t.L(f([[-6, -20], [-2, -62], [-6, -104]]), { ...S, w: 2.6, col: MID }); t.L(f([[5, -58], [3, -92], [2, -132]]), { ...S, w: 2.6, col: MID });
  const C = [[-44, -226, 48, 36], [40, -232, 50, 38], [-8, -270, 60, 42], [2, -214, 44, 26]].map(([x, y, a, b]) => [x * m, y, a, b]);
  for (const [x, y, a, b] of C) k.W(blob(x, y, a * .96, b * .96), PAPER, .9, { j: 3, over: true });
  for (const [x, y, a, b] of C) { k.W(blob(x, y, a * 1.04, b * 1.04), OLIVEL, .6, { j: 5 }); k.W(blob(x + 5, y + 6, a * .82, b * .76), OLIVE, .7, { j: 5 }); k.W(blob(x + 9, y + 13, a * .55, b * .45), OLIVED, .5, { j: 5 }); }
  C.forEach(([x, y, a, b], i) => curl(k, x, y, a, b, seed + i * 3));
  const R = rng(seed + 9); for (let i = 0; i < 20; i++) { const c = C[i % 4], x = c[0] + (R() - .5) * c[2] * 1.2, y = c[1] + (R() - .5) * c[3] * 1.2, g = R() * 3; k.L([[x, y], [x + 8 * Math.cos(g), y + 6 * Math.sin(g)]], { w: 2.2, col: MID, over: 0 }); }
  return { t, k };
}

export function buildPromo() {
  const land = piece(12000, D, EW), sky = piece(12020, D, EW), pool = piece(12040, D, EW), rays = piece(12060, D, EW), gull = piece(12070, D, EW), R = rng(12001);
  // la sierra, en dos planos
  const r1 = [[60, 300], [130, 236], [190, 252], [262, 168], [318, 190], [372, 136], [440, 178], [508, 146], [560, 186], [640, 126], [702, 178], [760, 160], [836, 226], [940, 290]];
  land.W([...r1, [940, 398], [60, 398]], SIERRA, .5, { j: 5, edge: .15 });
  land.W([[60, 340], [170, 290], [290, 262], [420, 250], [600, 240], [720, 262], [840, 300], [940, 336], [940, 398], [60, 398]], SIERRA2, .4, { j: 6, edge: .1 });
  land.L(r1, { w: 3.4, col: MID }); for (const [a, b, c] of [[[262, 170], [276, 206], [268, 238]], [[372, 138], [386, 172], [380, 204]], [[640, 128], [656, 164], [650, 196]], [[760, 162], [770, 196], [764, 222]], [[508, 148], [518, 172], [514, 196]]]) land.L([a, b, c], { w: 2.4, col: FAINT });
  // el suelo: grava clara y césped alrededor de la piscina
  land.W([[60, 388], [940, 388], [940, 700], [60, 700]], GROUND, .5, { j: 5, edge: .1 });
  land.W([[60, 520], [300, 508], [700, 508], [940, 520], [940, 690], [60, 694]], LAWN, .52, { j: 7, edge: .1 });
  land.L(wavy([70, 393], [930, 391], 1.2, 30), { ...S, w: 3.6 });
  for (let i = 0; i < 26; i++) { const x = 110 + R() * 780, y = 530 + R() * 150; if (x > 190 && x < 812 && y > 530) continue; land.L([[x - 6, y - 8], [x, y], [x + 2, y - 10]], { w: 2.2, col: MID, over: 0 }); }
  sky.W(circ(770, 74, 26, 16, 1), SUN, .6, { j: 3 }); sky.W(blob(770, 74, 54, 52), SUN, .16, { j: 5 }); sky.L(circ(770, 74, 26, 20), { ...S, w: 3.4, over: 1 });
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2; rays.L([[Math.cos(a) * 37, Math.sin(a) * 37], [Math.cos(a) * (49 + (i % 2) * 8), Math.sin(a) * (49 + (i % 2) * 8)]], { w: 2.8, col: MID, over: 1 }); }
  gull.L([[-16, 4], [-7, -4], [0, 3], [8, -5], [17, 2]], { ...S, w: 2.7, col: MID });
  // la piscina, en perspectiva: bordillo de piedra y agua
  const out = [[262, 540], [738, 540], [812, 672], [188, 672]], inn = [[282, 553], [718, 553], [782, 657], [218, 657]];
  pool.W(out, PAPER, 1, { j: 1, over: true }); pool.W(out, STONE, .42, { j: 1.5 }); pool.W(inn, PAPER, 1, { j: .8, over: true }); pool.W(inn, POOL, .85, { j: 1.6 });
  pool.W([[282, 553], [718, 553], [728, 570], [272, 572]], POOLD, .55, { j: 2.5, edge: 0 }); pool.W(blob(380, 622, 120, 16), POOLD, .22, { j: 5, edge: 0 }); pool.W(blob(640, 600, 90, 12), POOLD, .2, { j: 5, edge: 0 });
  pool.L([...out, out[0]], { w: 4.2 }); pool.L([...inn, inn[0]], { w: 3.4 });
  for (const [u, v] of [[.16, .84], [.33, .67], [.5, .5], [.67, .33], [.84, .16]]) { const a = lerp(188, 812, u), b = lerp(218, 782, u); pool.L([[b, 658], [a, 671]], { w: 2.2, col: FAINT, over: 0 }); const c = lerp(262, 738, u), d = lerp(282, 718, u); pool.L([[c, 541], [d, 552]], { w: 2, col: FAINT, over: 0 }); }
  const inPool = (y, m) => { const u = (y - 553) / 104; return [lerp(282, 218, u) + m, lerp(718, 782, u) - m]; };
  const waves = [...Array(17)].map((_, i) => { const y = 576 + (i % 6) * 14 + R() * 5, L = 18 + R() * 22, [a, b] = inPool(y, L + 16), p = piece(12200 + i, D, EW), light = i % 3 === 0; p.L([...Array(7)].map((_, k) => [(k / 6 - .5) * L * 1.5, Math.sin(k * 1.9 + i) * 2.4]), { ...S, w: light ? 3.2 : 2.4, col: light ? [236, 250, 248] : mix3(INK, POOLD, .6), light, over: 1 }); return { p, x: lerp(a, b, ((i * .618) % 1)), y, k: 2 + i % 3, ph: R() * TAU }; });
  // el flotador, un corazón
  const HP = [...Array(41)].map((_, i) => { const a = Math.PI + i / 40 * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); return [x * 2.1, y * 1.15]; });
  const float = piece(12300, D, EW), sh = piece(12320, D, EW); sh.W(blob(2, 12, 40, 12), POOLD, .5, { j: 2, edge: 0 }); float.W(HP, CLOTH, 1, { j: .5, over: true }); float.W(HP, RED, .82, { j: 1 }); float.L(HP, { ...S, w: 3.4, over: 1 }); float.L([[-22, -6], [-17, -10], [-10, -11]], { ...S, w: 3, col: CLOTH, light: true, over: 0 });
  const house = housePiece(), cyps = [[214, 398, 150], [790, 398, 132], [182, 402, 112]].map(([x, y, h], i) => ({ x, y, p: cypress(12400 + i * 50, h), ph: i * 1.9 }));
  const trees = [[150, 566, 1], [850, 566, -1]].map(([x, y, s], i) => ({ x, y, ph: i * 2.2, ...olive(12600 + i * 200, s) }));
  // ---- la tela: una caja plana (X0–X1 × Y0–Y1) que cada fotograma se deforma con cloth()
  const X0 = 206, X1 = 794, Y0 = 414, Y1 = 502, border = piece(12900, D, EW), stitch = piece(12920, D, EW);
  const side = (a, b, n) => [...Array(n + 1)].map((_, i) => [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]);
  const cloth = (x, y, t) => {
    const u = (x - X0) / (X1 - X0), v = (y - Y0) / (Y1 - Y0), w = TAU * 4 * t / LOOP, e = .35 + .65 * Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
    return [x + 3.2 * v * Math.sin(TAU * 3 * t / LOOP + u * 3), y + 18 * 4 * u * (1 - u) - 9 + e * (2 + 3.6 * v) * Math.sin(w - u * 8.5) + e * 1.6 * Math.sin(TAU * 7 * t / LOOP - u * 15)];
  };
  const outline = [...side([X0, Y0], [X1, Y0], 40), ...side([X1, Y0], [X1, Y1], 6), ...side([X1, Y1], [X0, Y1], 40), ...side([X0, Y1], [X0, Y0], 6)];
  for (const [a, b] of [[[X0, Y0], [X1, Y0]], [[X1, Y0], [X1, Y1]], [[X1, Y1], [X0, Y1]], [[X0, Y1], [X0, Y0]]]) border.L(side(a, b, 24), { w: 4, over: 2 });
  for (const y of [Y0 + 9, Y1 - 9]) border.L(side([X0 + 8, y], [X1 - 8, y], 30), { w: 2.6, col: mix3(RED, INK, .1), over: 0 });
  const m = document.createElement('canvas').getContext('2d'); m.font = FONT; const LS = 1.5, width = m.measureText(CODE).width + LS * (CODE.length - 1), fit = Math.min(1, (X1 - X0 - 44) / width);
  const letters = [...CODE].map((ch, i) => ({ ch, x: (X0 + X1) / 2 - width * fit / 2 + (m.measureText(CODE.slice(0, i)).width + LS * i + m.measureText(ch).width / 2) * fit }));
  const path = (c, q) => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  function drawCloth(c, t, zk) {
    // las cuerdas, del tronco a las esquinas
    c.globalCompositeOperation = 'multiply'; c.strokeStyle = rgba(INK, .9); c.lineWidth = 3 * zk; c.lineCap = 'round';
    for (const [tx, cx] of [[158, X0], [842, X1]]) for (const [ty, cy] of [[400, Y0], [500, Y1]]) { const q = cloth(cx, cy, t); c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo((tx + q[0]) / 2, (ty + q[1]) / 2 + 4, q[0], q[1]); c.stroke(); }
    c.globalCompositeOperation = 'source-over'; c.fillStyle = rgba(CLOTH, .985); path(c, outline.map(p => cloth(p[0], p[1], t))); c.closePath(); c.fill();
    // la sombra de los pliegues, a la aguada: donde la tela baja
    c.save(); c.clip(); c.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 48; i++) { const a = lerp(X0, X1, i / 48), b = lerp(X0, X1, (i + 1) / 48) + .6, u = i / 48, s = Math.cos(TAU * 4 * t / LOOP - u * 8.5), k = Math.max(0, s) * .3; if (k < .01) continue; c.fillStyle = rgba(hex('#d8c08e'), k); path(c, [cloth(a, Y0 - 4, t), cloth(b, Y0 - 4, t), cloth(b, Y1 + 4, t), cloth(a, Y1 + 4, t)]); c.fill(); }
    c.restore();
    c.globalCompositeOperation = 'multiply'; c.lineCap = 'round';
    for (const s of border.ink) { const st = s.st; c.strokeStyle = rgba(s.col, st.alpha); for (let i = 1; i < st.P.length; i++) { const a = cloth(st.P[i - 1][0], st.P[i - 1][1], t), b = cloth(st.P[i][0], st.P[i][1], t); c.lineWidth = st.W[i] * zk; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } }
    // el código, letra a letra sobre la tela
    c.fillStyle = rgba(INK, .95); c.font = FONT; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const yb = (Y0 + Y1) / 2 + 19 * fit;
    for (const l of letters) { const p = cloth(l.x, yb, t), a = cloth(l.x - 12, yb, t), b = cloth(l.x + 12, yb, t); c.save(); c.translate(p[0], p[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0])); c.scale(fit, fit); c.fillText(l.ch, 0, 0); c.restore(); }
  }

  const at = (c, x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
  const draw = (c, t, zk) => {
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    drawPiece(c, sky, zk); at(c, 770, 74, () => { c.rotate(.2 * cyc(t, 2)); c.scale(1 + .05 * cyc(t, 3), 1 + .05 * cyc(t, 3)); drawPiece(c, rays, zk); });
    for (const [x, y, k, ph] of [[300, 92, 1, 0], [420, 62, 2, 2], [560, 88, 1, 4]]) at(c, x + 16 * cyc(t, 1, ph), y + 5 * cyc(t, k, ph), () => { c.scale(1, 1 + .28 * cyc(t, 6, ph)); drawPiece(c, gull, zk); });
    drawPiece(c, land, zk);
    for (const q of cyps) at(c, q.x, q.y, () => { c.transform(1, 0, .022 * cyc(t, 3, q.ph), 1, 0, 0); drawPiece(c, q.p, zk); });
    drawPiece(c, house, zk); drawPiece(c, pool, zk);
    for (const w of waves) at(c, w.x + 7 * cyc(t, w.k, w.ph), w.y + 1.6 * cyc(t, w.k + 1, w.ph), () => drawPiece(c, w.p, zk, 1, 1, .72 + .28 * cyc(t, w.k + 2, w.ph)));
    at(c, 560 + 46 * cyc(t, 1), 614 + 5 * cyc(t, 2, 1), () => { drawPiece(c, sh, zk); c.translate(0, 1.8 * cyc(t, 5)); c.rotate(.09 * cyc(t, 2, .6)); drawPiece(c, float, zk); });
    for (const q of trees) at(c, q.x, q.y, () => drawPiece(c, q.t, zk));
    drawCloth(c, t, zk);
    for (const q of trees) at(c, q.x, q.y - 200, () => { c.rotate(.02 * cyc(t, 3, q.ph) + .009 * cyc(t, 5, q.ph)); c.translate(0, 200); drawPiece(c, q.k, zk); });
    c.restore();
  };
  return { draw };
}
