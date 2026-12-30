// La escena animada de «Alojamiento» (?panel=1&notext=1&escena=hotel): la finca de frente, con la sierra detrás y la
// piscina delante. Caja de 1000×750 y bucle de LOOP segundos sin costura, como los autobuses (escenas.js): todo se mueve
// un número entero de veces por bucle. Tiene que notarse que está viva: pasan nubes y pájaros, llega un coche con
// maletas, sale humo de la chimenea, los olivos se mecen y sueltan hojas, y la piscina tiene chorros, ondas y un flotador.
import { rng, hex, mix3, lerp, rgba, n2, TAU, INK, PAPER } from './engine.js';
import { piece, drawPiece } from './mar.js';
import { LOOP, D, EW, circ, blob, wavy, mod, cyc } from './escenas.js';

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

// un coche pequeño y redondo, con maletas en la baca; el origen, en el suelo, a media batalla; mira a la derecha
function carPiece() {
  const p = piece(13000, D, EW), L = p.L, W = p.W;
  const body = [[-78, -14], [-80, -34], [-70, -44], [-48, -48], [-32, -74], [-8, -80], [18, -78], [38, -50], [66, -44], [78, -34], [80, -14]];
  for (const [q, col] of [[[[-34, -84], [-34, -106], [2, -106], [2, -84]], WOOD], [[[5, -84], [5, -99], [25, -99], [25, -84]], SHUT], [[[-28, -107], [-28, -119], [-4, -119], [-4, -107]], ROOF]]) { W(q, PAPER, 1, { j: .5, over: true }); W(q, col, .85, { j: 1 }); L([...q, q[0]], { w: 2.8, over: 1 }); const x = (q[0][0] + q[2][0]) / 2; L([[x - 4, q[1][1]], [x - 3, q[1][1] - 5], [x + 3, q[1][1] - 5], [x + 4, q[1][1]]], { w: 2.2, over: 0 }); }
  W(body, PAPER, 1, { j: .6, over: true }); W(body, RED, .78, { j: 1.2 }); W([[-79, -26], [80, -26], [80, -14], [-78, -14]], RED, .4, { j: 1.5, edge: 0 });
  for (const q of [[[-41, -50], [-27, -70], [-9, -74], [-9, -50]], [[-3, -50], [-3, -74], [15, -72], [29, -50]]]) { W(q, PAPER, 1, { j: .4, over: true }); W(q, GLASS, .5, { j: 1 }); L([...q, q[0]], { w: 2.6, over: 1 }); }
  L([...body, body[0]], { ...S, w: 3.8, over: 1 }); L([[-34, -84], [27, -84]], { w: 3 }); L([[-28, -84], [-26, -77]], { w: 2.2, over: 0 }); L([[21, -84], [19, -78]], { w: 2.2, over: 0 });
  L([[-6, -50], [-6, -18]], { w: 2.4, col: MID }); L([[32, -48], [34, -18]], { w: 2.4, col: MID }); L([[2, -40], [11, -40]], { w: 2.6 }); L([[-84, -15], [84, -15]], { w: 3.4 });
  W(circ(71, -33, 5.5, 10, 1), SUN, .9, { j: .4 }); L(circ(71, -33, 5.5, 10), { ...S, w: 2.4, over: 0 });
  return p;
}
function tyrePiece() { const p = piece(13100, D, EW); p.W(circ(0, 0, 14.5, 14, 1), PAPER, 1, { j: .3, over: true }); p.W(circ(0, 0, 14.5, 14, 1), hex('#4a4046'), .8, { j: .8 }); p.L(circ(0, 0, 14.5), { ...S, w: 3.2, over: 0 }); p.W(circ(0, 0, 6.5, 10, 1), CLOTH, 1, { j: .3, over: true }); p.L(circ(0, 0, 6.5, 12), { ...S, w: 2.2, over: 0 }); p.L([[-5, 0], [5, 0]], { w: 2, over: 0 }); p.L([[0, -5], [0, 5]], { w: 2, over: 0 }); return p; }
function cloudPiece(seed, w) {
  const p = piece(seed, D, EW), k = w / 100, q = [[-50, 10], [-54, -4], [-38, -14], [-30, -28], [-8, -34], [6, -24], [22, -30], [38, -18], [40, -6], [54, 0], [48, 11]].map(([x, y]) => [x * k, y * k]);
  p.W(q, PAPER, .95, { j: 2, over: true }); p.W(q, hex('#cfe0e4'), .3, { j: 3, edge: .1 }); p.W([[-48, 10], [-30, 0], [10, 2], [50, 0], [48, 11]].map(([x, y]) => [x * k, y * k]), hex('#a9c6d2'), .3, { j: 3, edge: 0 });
  p.L([...q, q[0]], { ...S, w: 3, col: MID, over: 1 }); return p;
}
function tuftPiece(seed) { const p = piece(seed, D, EW), r = rng(seed); for (let i = 0; i < 7; i++) { const x = (i - 3) * 3.4, tx = (i - 3) * 8 + r() * 4, h = 26 + r() * 14; p.L([[x, 0], [lerp(x, tx, .4), -h * .55], [tx, -h]], { ...S, w: 2.2, col: OLIVED, over: 0 }); p.W(blob(tx, -h - 3, 3.6, 8), hex('#8f7fb8'), .85, { j: .8 }); } return p; }

export function buildHotel() {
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
  // ---- lo que pasa y lo que se mueve
  const car = carPiece(), tyre = tyrePiece(), puff = piece(13200, D, EW), clouds = [[13300, 128, 78, 0], [13340, 88, 44, 330]].map(([sd, w, y, x]) => ({ p: cloudPiece(sd, w), y, x }));
  puff.W([[18, 12], [0, 0], [-18, 10], [-10, 26], [8, 24]], CLOTH, .8, { j: 2, over: true }); puff.L([[18, 12], [0, 0], [-18, 10], [-10, 26], [8, 24], [18, 12]], { ...S, w: 2.8, col: MID, over: 1 });
  const tufts = [[226, 512], [262, 520], [738, 520], [776, 511], [402, 526], [598, 526], [206, 622], [800, 624]].map(([x, y], i) => ({ x, y, ph: i * 1.3, p: tuftPiece(13400 + i * 20) }));
  const leaf = [0, 1].map(i => { const p = piece(13600 + i * 9, D, EW); p.W([[-8, 0], [0, -4], [8, 0], [0, 4]], i ? OLIVED : OLIVE, .95, { j: .5 }); p.L([[-8, 0], [0, -4], [8, 0], [0, 4], [-8, 0]], { ...S, w: 2, over: 0 }); return p; });
  const leaves = [...Array(14)].map((_, i) => ({ side: i % 2, x: (R() - .5) * 90, y: 300 + R() * 50, vx: 120 + R() * 130, vy: 170 + R() * 70, per: 2 + (i % 3 === 0), ph: R(), a: R() * TAU }));
  const jets = [[322, 74], [678, -74]].map(([x, dx], i) => ({ x, dx, ph: i * .4 }));
  const ring = (c, x, y, r, a) => { c.globalCompositeOperation = 'source-over'; c.strokeStyle = rgba([236, 250, 248], a); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r, r * .32, 0, 0, TAU); c.stroke(); };
  const at = (c, x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
  const draw = (c, t, zk) => {
    const U = t / LOOP;
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    drawPiece(c, sky, zk); at(c, 770, 74, () => { c.rotate(TAU / 10 * 2 * U); c.scale(1 + .1 * cyc(t, 4), 1 + .1 * cyc(t, 4)); drawPiece(c, rays, zk); });
    clouds.forEach((q, n) => { const P = 560 - n * 60; for (let i = -1; i < 3; i++) at(c, i * P + mod(q.x + P * U, P), q.y + 3 * cyc(t, 2, n * 2), () => drawPiece(c, q.p, zk)); });
    // una bandada que cruza de derecha a izquierda, aleteando
    for (const [dx, dy, ph] of [[0, 0, 0], [44, -18, 1.1], [52, 20, 2.3], [98, -34, 3.1], [108, 34, 4.4]]) at(c, 1040 - 1240 * mod(U + .55, 1) + dx, 128 + dy * .7 + 16 * cyc(t, 2, dx * .01) , () => { c.scale(1.05, .8 + .6 * cyc(t, 22, ph)); drawPiece(c, gull, zk); });
    drawPiece(c, land, zk);
    for (const q of cyps) at(c, q.x, q.y, () => { c.transform(1, 0, .075 * cyc(t, 4, q.ph) + .03 * cyc(t, 7, q.ph), 1, 0, 0); drawPiece(c, q.p, zk); });
    // el humo de la chimenea: sube, crece y se lo lleva el aire
    for (let i = 0; i < 5; i++) { const u = mod(U * 4 + i / 5, 1); at(c, 601 + 74 * u * u + 6 * Math.sin(u * 7), 184 - 82 * u, () => { c.scale(.32 + .75 * u, .32 + .75 * u); drawPiece(c, puff, zk, 1, 1, Math.min(1, u * 6) * (1 - u) ** .8); }); }
    drawPiece(c, house, zk);
    // el coche, que cruza por el camino, botando y levantando polvo
    at(c, -130 + 1260 * mod(U + .3, 1), 484, () => {
      for (let i = 0; i < 4; i++) { const u = mod(U * 14 + i / 4, 1); at(c, -88 - 62 * u, -22 - 20 * u, () => { c.scale(.3 + .6 * u, .3 + .6 * u); drawPiece(c, puff, zk, 1, 1, Math.sin(Math.PI * u)); }); }
      c.globalCompositeOperation = 'multiply'; c.fillStyle = rgba(SHADE, .4); c.beginPath(); c.ellipse(0, 1, 88, 7, 0, 0, TAU); c.fill();
      at(c, 0, 2 * cyc(t, 26) + 1.2 * cyc(t, 17, 1), () => { c.rotate(.014 * cyc(t, 15)); drawPiece(c, car, zk); });
      for (const x of [-46, 46]) at(c, x, -14, () => { c.rotate(TAU * 14 * U); drawPiece(c, tyre, zk); });
    });
    drawPiece(c, pool, zk);
    for (const w of waves) at(c, w.x + 20 * cyc(t, w.k, w.ph), w.y + 3 * cyc(t, w.k + 1, w.ph), () => drawPiece(c, w.p, zk, 1, 1, .6 + .4 * cyc(t, w.k + 2, w.ph)));
    // dos chorros desde el bordillo del fondo, hacia el centro: gotas que corren por la parábola y ondas donde caen
    for (const j of jets) {
      const pt = u => [j.x + j.dx * u, 548 - 4 * 46 * u * (1 - u) + 46 * u];
      for (let i = 0; i < 3; i++) { const u = mod(U * 9 + i / 3 + j.ph, 1); ring(c, j.x + j.dx, 596, 6 + 34 * u, .95 * (1 - u)); }
      c.globalCompositeOperation = 'source-over'; c.lineCap = 'round';
      for (const [w, col, a] of [[7, POOLD, .75], [3.6, [240, 251, 250], .95]]) { c.strokeStyle = rgba(col, a); c.lineWidth = w; for (let i = 0; i < 9; i++) { const u = mod(U * 18 + i / 9 + j.ph, 1), v = Math.min(1, u + .075), p = pt(u), q = pt(v); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
      c.fillStyle = rgba([240, 251, 250], .95); for (let i = 0; i < 5; i++) { const u = mod(U * 16 + i / 5 + j.ph, 1), d = (i - 2) * 9; c.beginPath(); c.arc(j.x + j.dx + d * u * 1.6, 594 - 60 * u * (1 - u), 2.2, 0, TAU); c.fill(); }
    }
    const fx = 500 + 170 * cyc(t, 1), fy = 616 + 7 * cyc(t, 2, 1);
    for (let i = 0; i < 2; i++) { const u = mod(U * 6 + i / 2, 1); ring(c, fx, fy + 12, 34 + 26 * u, .8 * (1 - u)); }
    at(c, fx, fy, () => { drawPiece(c, sh, zk); c.translate(0, 3 * cyc(t, 7)); c.rotate(.2 * cyc(t, 3, .6)); drawPiece(c, float, zk); });
    for (const q of tufts) at(c, q.x, q.y, () => { c.transform(1, 0, .2 * cyc(t, 4, q.ph) + .08 * cyc(t, 9, q.ph), 1, 0, 0); drawPiece(c, q.p, zk); });
    for (const q of trees) at(c, q.x, q.y, () => drawPiece(c, q.t, zk));
    for (const q of trees) at(c, q.x, q.y - 200, () => { const g = .06 * cyc(t, 4, q.ph) + .025 * cyc(t, 7, q.ph); c.rotate(g); c.scale(1 + .025 * cyc(t, 5, q.ph), 1 - .025 * cyc(t, 5, q.ph)); c.translate(0, 200); drawPiece(c, q.k, zk); });
    // hojas que se sueltan y se van con el aire
    for (const [i, l] of leaves.entries()) { const u = mod(U * l.per + l.ph, 1), x0 = l.side ? 850 : 150; at(c, x0 + l.x + (l.side ? -1 : 1) * l.vx * u + 16 * Math.sin(u * 9 + l.a), l.y + l.vy * u + 10 * Math.sin(u * 12 + l.a), () => { c.rotate(l.a + u * 9); c.scale(1, .5 + .5 * Math.abs(Math.sin(u * 14))); drawPiece(c, leaf[i % 2], zk, 1, 1, Math.min(1, u * 8, (1 - u) * 5)); }); }
    c.restore();
  };
  return { draw };
}
