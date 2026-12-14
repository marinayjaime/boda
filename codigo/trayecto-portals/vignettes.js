// Las dos viñetas, dibujadas del natural sobre las fotos de referencia (coordenadas de la foto → mundo):
// la Ermita de Portals (vista de tres cuartos, 1600×1064) y la Finca S'Olivaret (vista aérea, 1024×768).
// Cada una devuelve tinta en orden de dibujo (se reparte en el tiempo) y aguadas vectoriales.
import { rng, n2, hex, mix3, lerp, clamp, TAU, INK, PAPER } from './engine.js';
import { addStroke, schedule } from './map.js';

const FAINT = mix3(INK, PAPER, .42), MID = mix3(INK, PAPER, .2);
const VIO = hex('#6c6a92');

function builder(V, seed0) {
  const X = p => [V.ox + p[0] * V.sc, V.oy + p[1] * V.sc];
  const ink = [], washes = [];
  let seed = seed0;
  const base = { w: .95, wob: .24, over: 1.0, gap: .3, gapk: .25, freq: .06, step: .7, smooth: false };
  // un trazo; las líneas rectas de arquitectura no se suavizan
  const L = (pts, o = {}) => { const s = addStroke(pts.map(X), { ...base, ...o, seed: seed++ }, 0, 0, { col: o.col, k: 'v' }); ink.push(s); return s; };
  const edges = (pts, closed = true, o = {}) => { const n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) L([pts[i], pts[(i + 1) % n]], o); };
  // copa garabateada (rizos a lo largo del contorno, sin cerrar)
  const curl = (cx, cy, rx, ry, o = {}) => {
    const R = rng(seed + 3), n = o.n ?? 72, loops = o.loops ?? 9, amp = o.amp ?? .17, a0 = R() * TAU, frac = o.frac ?? .9, pts = [];
    for (let i = 0; i <= n * frac; i++) { const th = a0 + i / n * TAU, rr = 1 + (n2(th * 1.4 + seed, 1.7, seed) - .5) * .4; pts.push([cx + rx * (Math.cos(th) * rr + Math.cos(th * loops) * amp), cy + ry * (Math.sin(th) * rr + Math.sin(th * loops) * amp)]); }
    return L(pts, { smooth: true, w: o.w ?? .8, over: .3, gap: 0, col: o.col });
  };
  const wavy = (a, b, amp = 2.4, step = 7, o = {}) => { const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)), pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) + (i % 2 ? -amp : amp * .4)]); } return L(pts, { smooth: true, w: .8, ...o }); };
  const hatch = (a, b, c, d, n, o = {}) => { for (let i = 1; i <= n; i++) { const u = i / (n + 1); L([[lerp(a[0], b[0], u), lerp(a[1], b[1], u)], [lerp(d[0], c[0], u), lerp(d[1], c[1], u)]], { w: .7, col: MID, over: .4, gap: 0, ...o }); } };
  const Wsh = (pts, col, a = .5, o = {}) => washes.push({ poly: pts.map(X), col, a, j: o.j ?? .8, seed: seed++, layers: o.layers ?? 2, edge: o.edge ?? .3, dx: .6, dy: .35, over: o.over });
  const blob = (cx, cy, rx, ry, col, a, o = {}) => Wsh([...Array(14)].map((_, i) => { const t = i / 14 * TAU; return [cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]; }), col, a, { j: o.j ?? 1.4, edge: o.edge ?? .2 });
  return { X, ink, washes, L, edges, curl, wavy, hatch, Wsh, blob, R: rng(seed0 * 7 + 1) };
}

// ======================================================================================================
// ERMITA DE PORTALS
// ======================================================================================================
export function ermita(V, t0, t1) {
  const B = builder(V, 9000), { L, edges, curl, wavy, hatch, Wsh, blob, R } = B;
  const STONE = hex('#e8c898'), STONE2 = hex('#dcb884'), TILE = hex('#cb7f55'), PINE = hex('#7c9b57'), PINED = hex('#557a3f'), PINES = hex('#c4cc7c'), BARK = hex('#9a7d62'), GROUND = hex('#ead7b0'), WALL = hex('#cdb994'), DARK = hex('#4a3a3a');
  const yT = x => 468 - .264 * (x - 380), yB = x => 792 + .06 * (x - 380);
  const PX = [395, 480, 572, 680, 802, 925], PW = [22, 26, 30, 34, 40, 46];

  // --- 1. los grandes volúmenes, de un tirón
  L([[378, 793], [660, 809], [950, 827]], { w: 1.15, over: 2 });                       // pie del muro largo
  L([[948, 828], [948, 322]], { w: 1.15, over: 2.2 });                                 // esquina de la nave
  L([[383, 792], [383, 478]], { w: 1.05, over: 1.6 });                                 // extremo del fondo
  L([[376, 470], [660, 396], [948, 320]], { w: 1.1, over: 2.4 });                      // línea de alero
  // anexo
  L([[1150, 828], [1150, 432]], { w: 1.15, over: 2 }); L([[1186, 820], [1186, 426]], { w: 1.15, over: 2 });
  L([[955, 459], [1150, 420]], { w: 1.05, over: 1.8 }); L([[1186, 418], [1346, 502]], { w: 1.05, over: 1.8 });
  L([[1322, 806], [1322, 494]], { w: 1 }); L([[1346, 801], [1346, 504]], { w: 1.05, over: 1.6 });
  L([[955, 828], [1150, 828]], { w: 1 }); L([[1186, 820], [1346, 802]], { w: 1 });
  // hastial de la nave
  L([[904, 303], [975, 297], [1041, 306]], { w: 1.05 }); L([[1041, 306], [1119, 402]], { w: 1.05, over: 1.8 }); L([[1119, 402], [1132, 404]], { w: .9 });
  L([[955, 459], [955, 828]], { w: .9, col: MID });

  // --- 2. contrafuertes, con su remate de teja
  PX.forEach((x, i) => {
    const w = PW[i], xl = x - w / 2, xr = x + w / 2;
    L([[xl, yB(xl) - 2], [xl, yT(xl) + 18]]); L([[xr, yB(xr) - 2], [xr, yT(xr) + 18]]);
    L([[xl - 4, yT(xl) + 19], [xr + 5, yT(xr) + 17]], { w: .9 });                    // imposta
    L([[xl - 8, yT(xl) + 7], [xr + 8, yT(xr) + 4]], { w: 1.05 });                    // vuelo de teja
    L([[xl - 8, yT(xl) + 7], [xl - 4, yT(xl) + 19]], { w: .8 }); L([[xr + 8, yT(xr) + 4], [xr + 5, yT(xr) + 17]], { w: .8 });
    wavy([xl - 6, yT(xl) + 1], [xr + 7, yT(xr) - 2], 1.6, 5, { w: .7 });
    L([[xl - 3, yB(xl) - 34], [xr + 3, yB(xr) - 34]], { w: .75, col: MID });           // zócalo
    if (i < 5) { const nl = PX[i + 1] - PW[i + 1] / 2;                                  // cornisa del paño y sus tejas
      L([[xr + 5, yT(xr) + 30], [nl - 4, yT(nl) + 30]], { w: .85 }); wavy([xr + 8, yT(xr) + 21], [nl - 8, yT(nl) + 21], 1.8, 6, { w: .7 }); }
  });
  // --- 3. tejadillos del anexo y del hastial
  wavy([958, 447], [1146, 407], 2, 7); wavy([1186, 405], [1350, 490], 2, 7); L([[1146, 407], [1167, 394], [1186, 405]], { w: .85 });
  wavy([1044, 300], [1123, 396], 2, 7); wavy([906, 296], [1040, 299], 1.8, 7);
  // espadaña pequeña sobre el tejado
  edges([[566, 404], [566, 374], [613, 351], [661, 369], [661, 398]], false, { w: .9 }); L([[661, 369], [673, 377], [673, 393]], { w: .8 });
  L([[600, 398], [600, 381], [612, 372], [624, 381], [624, 396]], { w: .8 }); wavy([562, 372], [613, 347], 1.5, 6); wavy([613, 347], [664, 366], 1.5, 6);

  // --- 4. huecos
  L([[1243, 812], [1243, 640], [1250, 614], [1261, 597], [1272, 614], [1278, 640], [1278, 808]], { w: 1 });   // puerta ojival del anexo
  L([[1250, 810], [1250, 646], [1261, 612]], { w: .7, col: MID }); hatch([1250, 650], [1272, 650], [1272, 806], [1250, 806], 3, { w: .6 });
  L([[735, 697], [735, 673], [751, 656], [767, 673], [767, 697], [735, 697]], { w: .85 }); L([[751, 658], [751, 696]], { w: .6, col: MID }); L([[736, 680], [766, 680]], { w: .6, col: MID });
  L([[737, 803], [737, 757], [758, 757], [758, 805]], { w: .85 });
  L([[430, 792], [430, 706], [440, 690], [450, 706], [450, 794]], { w: .8 });
  edges([[444, 574], [455, 574], [455, 593], [444, 593]], true, { w: .7 }); edges([[445, 486], [454, 486], [454, 501], [445, 501]], true, { w: .65 });
  edges([[578, 782], [690, 788], [690, 803], [578, 797]], true, { w: .7, col: MID });   // pila de piedra

  // --- 5. murete de piedra seca y suelo
  const wt = [[700, 878], [900, 859], [1090, 839], [1300, 823], [1602, 801]], wb = [[700, 950], [900, 936], [1100, 916], [1602, 882]];
  L(wt, { smooth: true, w: 1.05, over: 1.8 }); L(wb, { smooth: true, w: .95, over: 1.8 }); L([[700, 878], [700, 950]], { w: .95 });
  const at = (pl, x) => { for (let i = 1; i < pl.length; i++) if (x <= pl[i][0]) { const u = (x - pl[i - 1][0]) / (pl[i][0] - pl[i - 1][0]); return lerp(pl[i - 1][1], pl[i][1], u); } return pl[pl.length - 1][1]; };
  for (let i = 0; i < 54; i++) { const x = 712 + R() * 870, ya = at(wt, x) + 8, yb = at(wb, x) - 8, y = lerp(ya, yb, R()), w = 10 + R() * 18, h = 6 + R() * 9; L([[x - w / 2, y + h * .3], [x - w * .3, y - h / 2], [x + w * .32, y - h * .45], [x + w / 2, y + h * .25], [x + w * .1, y + h / 2]], { smooth: true, w: .65, col: MID, over: .2, gap: 0 }); }
  L([[150, 852], [420, 866], [700, 884]], { smooth: true, w: .85, col: MID, over: 2 });

  // --- 6. pinos, arbolitos, farola
  const pine = (bx, by, tx, ty, blobs) => {
    L([[bx - 7, by], [(bx + tx) / 2 - 6, (by + ty) / 2], [tx - 4, ty]], { smooth: true, w: 1 }); L([[bx + 7, by + 1], [(bx + tx) / 2 + 5, (by + ty) / 2], [tx + 4, ty]], { smooth: true, w: 1 });
    for (const [cx, cy, rx, ry] of blobs) { L([[tx, ty + 6], [lerp(tx, cx, .5), lerp(ty, cy + ry * .5, .5) + 8], [cx, cy + ry * .55]], { smooth: true, w: .75, col: MID, gap: 0 }); }
    for (const [cx, cy, rx, ry] of blobs) curl(cx, cy, rx, ry, { loops: 11, amp: .15, w: .82 });
  };
  const LP = [[150, 478, 92, 50], [262, 404, 88, 46], [340, 492, 70, 40], [196, 330, 96, 48], [304, 296, 80, 42], [108, 390, 74, 42]];
  const RP = [[1404, 404, 86, 48], [1504, 330, 94, 48], [1576, 430, 66, 40], [1452, 262, 84, 44], [1568, 252, 62, 36]];
  pine(252, 814, 247, 556, LP); pine(1522, 824, 1502, 470, RP);
  curl(1428, 737, 60, 42, { loops: 9 }); curl(1546, 750, 52, 36, { loops: 9 });
  const sap = (x, y0, y1) => { L([[x, y0], [x + 3, (y0 + y1) / 2], [x - 2, y1]], { smooth: true, w: .8 }); for (let k = 0; k < 6; k++) { const u = .35 + k * .11, y = lerp(y0, y1, u), s = k % 2 ? 1 : -1, l = 26 + R() * 30; L([[x + 1, y], [x + s * l * .6, y - l * .5], [x + s * l, y - l * (.9 + R() * .3)]], { smooth: true, w: .6, col: MID, gap: 0, over: .3 }); } };
  sap(668, 834, 520); sap(884, 832, 430); sap(1396, 802, 540);
  L([[348, 862], [350, 494]], { w: .85 }); edges([[336, 478], [364, 478], [360, 496], [340, 496]], true, { w: .75 });

  // --- 7. piedra del muro (apuntes sueltos, más abajo que arriba) y sombras rayadas
  for (let i = 0; i < 86; i++) { const b = (R() * 5) | 0, xa = PX[b] + PW[b] / 2 + 6, xb = PX[b + 1] - PW[b + 1] / 2 - 6, x = lerp(xa, xb, R()), u = Math.sqrt(R()), y = lerp(yT(x) + 44, yB(x) - 12, u), l = 4 + R() * 8; if (x > 726 && x < 776 && y > 648) continue; L([[x, y], [x + l, y + (R() - .5) * 2.4], [x + l * 1.1, y + 2 + R() * 2]], { smooth: true, w: .55, col: FAINT, over: .2, gap: 0 }); }
  for (let i = 0; i < 26; i++) { const x = 965 + R() * 170, y = 500 + R() * 300, l = 5 + R() * 9; L([[x, y], [x + l, y - l * .18]], { w: .55, col: FAINT, over: .2, gap: 0 }); }
  for (let b = 0; b < 5; b++) { const xr = PX[b] + PW[b] / 2, bw = PX[b + 1] - PW[b + 1] / 2 - xr; for (let k = 0; k < 4; k++) { const y = yT(xr) + 46 + k * (30 + b * 4); L([[xr + 2, y], [xr + bw * (.5 - k * .09), y + bw * (.42 - k * .06)]], { w: .55, col: FAINT, over: .3, gap: 0 }); } }
  for (let k = 0; k < 7; k++) { const u = k / 7; L([[962 + u * 60, 470 + u * 70], [962 + u * 60 + 70, 470 + u * 70 + 86]], { w: .55, col: FAINT, over: .3, gap: 0 }); }

  schedule(B.ink, t0, t1, 5);

  // --- aguadas (orden de pintura)
  Wsh([[250, 842], [700, 868], [948, 830], [1346, 804], [1602, 798], [1602, 814], [1092, 846], [700, 890], [230, 872]], GROUND, .34, { j: 1.6, edge: .1 });
  Wsh([[383, 472], [948, 320], [948, 828], [383, 792]], STONE, .5, { j: 1 });
  Wsh([[948, 320], [975, 299], [1041, 306], [1119, 402], [1150, 422], [955, 459], [948, 459]], mix3(STONE, PAPER, .25), .5);
  Wsh([[955, 459], [1150, 421], [1150, 828], [955, 828]], mix3(STONE2, VIO, .3), .5);
  Wsh([[1150, 421], [1186, 418], [1186, 820], [1150, 828]], STONE2, .5);
  Wsh([[1186, 418], [1346, 502], [1346, 802], [1186, 820]], mix3(STONE, PAPER, .2), .46);
  PX.forEach((x, i) => { const w = PW[i], xl = x - w / 2, xr = x + w / 2; Wsh([[xl, yT(xl) + 18], [xr, yT(xr) + 18], [xr, yB(xr)], [xl, yB(xl)]], STONE2, .26, { j: .5, edge: .1 });
    if (i < 5) { const bw = PX[i + 1] - PW[i + 1] / 2 - xr; Wsh([[xr, yT(xr) + 30], [xr + bw * .62, yT(xr + bw * .62) + 30], [xr + bw * .62, yT(xr) + 30 + bw * .7], [xr + bw * .2, yT(xr) + 30 + bw * 1.5], [xr, yT(xr) + 30 + bw * 1.7]], mix3(STONE2, VIO, .5), .34, { j: 1.2, edge: 0 }); } });
  // tejas
  Wsh([[376, 470], [948, 320], [948, 302], [376, 452]], TILE, .5, { j: .7 }); Wsh([[955, 459], [1150, 421], [1167, 394], [958, 440]], TILE, .5, { j: .7 }); Wsh([[1167, 394], [1186, 418], [1346, 502], [1352, 486]], TILE, .46, { j: .7 });
  Wsh([[904, 303], [975, 297], [1041, 306], [1119, 402], [1126, 392], [1044, 293], [906, 290]], TILE, .46, { j: .6 });
  Wsh([[566, 404], [566, 374], [613, 351], [661, 369], [661, 398]], STONE, .5, { j: .5 }); Wsh([[562, 374], [613, 345], [666, 366], [661, 372], [613, 354], [566, 378]], TILE, .5, { j: .5 });
  // huecos en sombra
  Wsh([[1243, 812], [1243, 640], [1250, 614], [1261, 597], [1272, 614], [1278, 640], [1278, 808]], DARK, .6, { j: .4 }); Wsh([[735, 697], [735, 673], [751, 656], [767, 673], [767, 697]], DARK, .5, { j: .4 }); Wsh([[737, 803], [737, 757], [758, 757], [758, 805]], mix3(DARK, TILE, .5), .5, { j: .4 }); Wsh([[430, 792], [430, 706], [440, 690], [450, 706], [450, 794]], DARK, .45, { j: .4 });
  // murete
  Wsh([...wt, ...wb.slice().reverse()], WALL, .5, { j: 1.2 }); Wsh([[700, 920], [1100, 890], [1602, 858], [1602, 884], [1100, 918], [700, 952]], mix3(WALL, VIO, .4), .3, { j: 1.2, edge: 0 });
  // pinos
  for (const [list, bx, by, tx, ty] of [[LP, 252, 814, 247, 556], [RP, 1522, 824, 1502, 470]]) {
    Wsh([[bx - 7, by], [tx - 4, ty], [tx + 4, ty], [bx + 7, by]], BARK, .55, { j: .5 });
    for (const [cx, cy, rx, ry] of list) { blob(cx, cy, rx * 1.02, ry * 1.02, PINES, .4); blob(cx + rx * .12, cy + ry * .2, rx * .8, ry * .72, PINE, .42); blob(cx + rx * .25, cy + ry * .42, rx * .55, ry * .42, PINED, .4); }
  }
  blob(1428, 737, 60, 42, PINE, .45); blob(1546, 750, 52, 36, PINE, .42); blob(1440, 752, 40, 24, PINED, .3);
  return { ink: B.ink, washes: B.washes, center: B.X([760, 560]), R: 230 };
}

// ======================================================================================================
// FINCA S'OLIVARET (vista aérea)
// ======================================================================================================
export function finca(V, t0, t1) {
  const B = builder(V, 12000), { L, edges, curl, wavy, hatch, Wsh, blob, R } = B;
  const WALLC = hex('#ecd3a6'), ROOF = hex('#cf8658'), ROOF2 = hex('#dda468'), POOL = hex('#5fc4c8'), LAWN = hex('#a8c468'), OLIVE = hex('#a9b78d'), OLIVED = hex('#8a9d76'), FOREST = hex('#5c8a4c'), FOREST2 = hex('#86a85a'), SAND = hex('#ead2ac'), STONEW = hex('#cdb994'), GLASS = hex('#9db8c4'), TREE = hex('#7fb24e');
  const o1 = { w: 1.0, over: 1.2 }, o2 = { w: .85 };
  // un cuerpo de casa: tejado (cuadrilátero) + los dos muros que se ven + rayas de teja
  const house = (roof, hgt, tiles = 3, wins = 0) => {
    edges(roof, true, o1);
    const [a, b, c, d] = roof;                     // a,b: alero de arriba; c,d: alero de abajo (c derecha, d izquierda)
    L([d, [d[0] + 1, d[1] + hgt]], o1); L([c, [c[0] + 1, c[1] + hgt]], o1); L([[d[0] + 1, d[1] + hgt], [c[0] + 1, c[1] + hgt]], o1);
    hatch(a, d, c, b, tiles, { w: .6 });
    for (let i = 0; i < wins; i++) { const u = (i + .6) / (wins + .2), x = lerp(d[0], c[0], u), y = lerp(d[1], c[1], u) + hgt * .36; edges([[x - 3, y - 4.5], [x + 3, y - 4.6], [x + 3, y + 4.5], [x - 3, y + 4.6]], true, { w: .6 }); }
    Wsh(roof, ROOF, .56, { j: .5 }); Wsh([d, c, [c[0] + 1, c[1] + hgt], [d[0] + 1, d[1] + hgt]], WALLC, .5, { j: .5 });
  };
  // suelo general (muy claro) y terrazas, primero
  Wsh([[90, 250], [930, 240], [1000, 520], [1004, 728], [570, 728], [300, 700], [70, 655], [60, 470]], SAND, .2, { j: 3, edge: 0 });

  // --- 1. el núcleo de la casa
  house([[455, 250], [540, 244], [546, 268], [461, 274]], 48, 3, 3);
  house([[538, 247], [586, 250], [585, 272], [546, 268]], 50, 2, 1);
  house([[576, 276], [628, 270], [634, 292], [582, 298]], 26, 2, 2);
  house([[290, 286], [378, 266], [388, 298], [300, 322]], 31, 3, 3);
  house([[205, 338], [285, 322], [292, 344], [212, 360]], 24, 2, 0);
  L([[232, 384], [234, 372], [241, 366], [248, 372], [249, 382]], { w: .75 }); L([[258, 379], [259, 368], [266, 362], [273, 367], [274, 376]], { w: .75 });
  house([[640, 300], [712, 294], [717, 312], [645, 319]], 22, 2, 1);
  L([[330, 224], [400, 230], [500, 238], [640, 233]], { ...o2, col: MID }); edges([[393, 214], [403, 214], [403, 228], [393, 228]], true, { w: .7 });
  L([[300, 354], [330, 376], [400, 384], [455, 372]], { smooth: true, ...o2, col: MID });      // bancal bajo la casa
  // pérgola de cristal y sombrillas
  edges([[510, 322], [592, 325], [587, 348], [514, 346]], true, o2); hatch([510, 322], [592, 325], [587, 348], [514, 346], 6, { w: .55 }); Wsh([[510, 322], [592, 325], [587, 348], [514, 346]], GLASS, .4, { j: .5 });
  edges([[449, 325], [462, 324], [463, 336], [450, 337]], true, { w: .65 }); edges([[473, 340], [487, 339], [488, 351], [474, 352]], true, { w: .65 });
  curl(415, 272, 38, 34, { loops: 10, w: .85 }); blob(415, 272, 38, 34, FOREST, .5); blob(424, 282, 24, 20, hex('#3f6b3a'), .3);

  // --- 2. el pabellón de en medio
  house([[462, 375], [640, 370], [652, 404], [470, 400]], 32, 4, 0);
  edges([[520, 408], [612, 410], [611, 428], [520, 426]], true, { w: .7 }); hatch([520, 408], [612, 410], [611, 428], [520, 426], 5, { w: .55 }); Wsh([[520, 408], [612, 410], [611, 428], [520, 426]], hex('#5d6f7a'), .45, { j: .4 });
  L([[500, 437], [640, 441], [646, 462]], { ...o2, col: MID });
  // seto
  wavy([420, 446], [640, 462], 3.4, 11, { w: .8 }); wavy([640, 462], [806, 470], 3.4, 11, { w: .8 }); wavy([584, 498], [806, 502], 3.4, 11, { w: .8 }); L([[806, 470], [812, 500]], { w: .7, col: MID });
  Wsh([[420, 440], [640, 456], [806, 464], [812, 504], [584, 502], [590, 470], [420, 456]], FOREST2, .46, { j: 1.4 });

  // --- 3. el salón grande y su terraza verde
  const hall = [[592, 510], [860, 512], [912, 616], [604, 620]];
  edges(hall, true, { w: 1.1, over: 1.6 }); L([[598, 541], [873, 539]], { w: .8 });
  hatch(hall[0], hall[3], hall[2], hall[1], 13, { w: .5, col: FAINT }); hatch([598, 541], [604, 620], [912, 616], [873, 539], 3, { w: .5, col: FAINT });
  const gl = [[610, 621], [905, 620], [900, 656], [616, 658]]; edges(gl, true, { w: .9 }); hatch(gl[0], gl[1], gl[2], gl[3], 9, { w: .7 }); L([[613, 640], [902, 638]], { w: .55, col: MID });
  Wsh(hall, ROOF2, .56, { j: .9 }); Wsh([[592, 510], [860, 512], [873, 539], [598, 541]], ROOF, .2, { j: .6, edge: 0 }); Wsh(gl, hex('#4f6470'), .5, { j: .4 });
  const ann = [[452, 508], [592, 508], [604, 628], [556, 628], [548, 558], [450, 558]]; edges(ann, true, o2);
  L([[450, 531], [548, 531]], { w: .75 }); edges([[490, 538], [505, 538], [505, 557], [490, 557]], true, { w: .65 }); edges([[516, 538], [531, 538], [531, 557], [516, 557]], true, { w: .65 });
  Wsh([[452, 508], [592, 508], [604, 628], [556, 628], [548, 531], [450, 531]], LAWN, .5, { j: .7 }); Wsh([[450, 531], [548, 531], [548, 558], [450, 558]], STONEW, .5, { j: .4 });
  edges([[505, 470], [533, 470], [534, 487], [506, 487]], true, { w: .7 });       // templete

  // --- 4. la piscina
  const pool = [[150, 512], [316, 517], [300, 563], [128, 560]]; edges(pool, true, { w: 1.05, over: 1.4 }); edges([[157, 518], [308, 523], [295, 557], [138, 554]], true, { w: .6, col: MID });
  L([[226, 513], [232, 503], [247, 499], [262, 504], [268, 515]], { smooth: true, w: .8 });
  for (let k = 0; k < 5; k++) { const y = 527 + k * 6.5, x = 170 + R() * 60; wavy([x, y], [x + 40 + R() * 40, y + 1], 1.2, 9, { w: .5, col: FAINT }); }
  Wsh(pool, POOL, .72, { j: .6, edge: .4 }); Wsh([[190, 520], [300, 524], [290, 545], [180, 540]], hex('#3da9b4'), .25, { j: 1, edge: 0 });
  for (const [x, y] of [[97, 521], [112, 502], [128, 520], [187, 486], [216, 483], [250, 489], [277, 486]]) edges([[x - 8, y - 5], [x + 8, y - 4], [x + 7, y + 6], [x - 9, y + 5]], true, { w: .6 });
  L([[15, 483], [22, 476], [31, 484], [23, 493], [15, 484]], { smooth: true, w: .65 });
  L([[120, 576], [300, 581], [270, 602]], { ...o2, col: MID }); Wsh([[320, 516], [388, 520], [392, 552], [318, 550]], LAWN, .5, { j: .8 });
  edges([[385, 530], [405, 530], [412, 580], [390, 580]], true, { w: .7 }); hatch([385, 530], [390, 580], [412, 580], [405, 530], 5, { w: .5, col: MID });
  L([[70, 592], [300, 602], [312, 652], [80, 652]], { smooth: true, ...o2, col: MID }); Wsh([[70, 592], [300, 602], [312, 652], [560, 692], [570, 730], [300, 700], [80, 652]], SAND, .3, { j: 1.6, edge: .1 });

  // --- 5. mesas redondas y sillas de la ceremonia
  for (const [x, y] of [[430, 580], [478, 565], [505, 580], [537, 572], [362, 628], [390, 640], [410, 598], [487, 520], [520, 520], [578, 514], [563, 572], [585, 600]]) { const pts = [...Array(9)].map((_, i) => [x + Math.cos(i / 8 * TAU * .96 + x) * 9, y + Math.sin(i / 8 * TAU * .96 + x) * 7.6]); L(pts, { smooth: true, w: .65, over: .2, gap: 0 }); }
  for (let rw = 0; rw < 6; rw++) L([[918 + rw * 2.5, 592 + rw * 11], [950 + rw * 3, 596 + rw * 11]], { w: .6, col: MID, over: .2, gap: 0 });
  for (let rw = 0; rw < 2; rw++) L([[840, 664 + rw * 11], [958, 668 + rw * 11]], { w: .6, col: MID, over: .2, gap: 0 });
  // --- 6. muro de contención
  L([[300, 656], [560, 692], [1004, 691]], { w: 1.0, over: 1.6 }); L([[585, 730], [1004, 731]], { w: .9, over: 1.6 }); L([[1004, 691], [1004, 731]], { w: .8 });
  for (let i = 0; i < 40; i++) { const x = 592 + R() * 400, y = 698 + R() * 26, w = 7 + R() * 9; L([[x - w / 2, y + 2], [x - w * .2, y - 3], [x + w * .4, y - 2], [x + w / 2, y + 2.5]], { smooth: true, w: .5, col: FAINT, over: .2, gap: 0 }); }
  Wsh([[560, 692], [1004, 691], [1004, 731], [585, 730]], STONEW, .5, { j: .8 });

  // --- 7. olivos
  const OL = [[20, 350, 24], [60, 300, 22], [95, 330, 24], [130, 290, 20], [150, 345, 26], [185, 320, 22], [25, 420, 26], [70, 395, 24], [120, 400, 26], [40, 470, 24], [165, 395, 22], [215, 372, 18],
    [330, 402, 30], [300, 446, 22], [362, 444, 26], [350, 492, 28], [420, 412, 22], [480, 468, 20], [445, 462, 17],
    [680, 400, 28], [722, 440, 26], [760, 400, 26], [802, 432, 26], [850, 400, 28], [900, 440, 28], [942, 400, 26], [985, 452, 28], [662, 452, 22], [850, 484, 22], [930, 502, 24], [990, 544, 26], [760, 348, 24], [820, 356, 24], [884, 350, 24], [950, 340, 24],
    [180, 682, 30], [322, 672, 28], [345, 587, 28], [425, 622, 26], [100, 622, 28], [30, 560, 32], [60, 702, 30], [322, 742, 26], [430, 732, 28], [690, 744, 22], [750, 752, 20], [832, 746, 22], [910, 750, 26]];
  for (const [x, y, r] of OL) { curl(x, y, r, r * .9, { loops: 8, amp: .18, n: 40, w: .7 }); blob(x + 1, y + 1, r * .98, r * .86, R() < .5 ? OLIVE : OLIVED, .52, { j: 1.2 }); blob(x + r * .2, y + r * .25, r * .55, r * .45, hex('#6f8a66'), .26, { j: 1 }); }
  curl(518, 665, 56, 52, { loops: 11, w: .85 }); blob(518, 665, 56, 52, TREE, .56); blob(530, 682, 34, 28, FOREST, .3);

  // --- 8. el pinar, al fondo, lo último y deprisa
  let n = 0; const PIN = [];
  for (let row = 0; row < 5; row++) for (let i = 0; i < 13 - row; i++) {
    const x = 30 + (i + (row % 2) * .5) * (960 / (12 - row)) + (R() - .5) * 26, y = 205 - row * 44 + (R() - .5) * 18, r = 26 + R() * 10 - row * 1.5;
    if (x > 300 && x < 660 && y > 196) continue;
    if (row > 2 && R() < .3) continue;
    curl(x, y, r, r * 1.05, { loops: 7, amp: .2, n: 30, w: .7, frac: .8 - row * .06, col: row > 2 ? MID : undefined }); n++;
    PIN.push([x, y, r, row]);
  }
  // el color del pinar: una mancha por copa (borde de arriba irregular, nunca una franja recta)
  for (const [x, y, r, row] of PIN) { blob(x + 2, y + 3, r * 1.5, r * 1.4, FOREST2, .34 - row * .03, { j: 2.4, edge: .1 }); if (row < 4) blob(x + 4, y + 8, r * 1.05, r * .95, FOREST, .3, { j: 2, edge: 0 }); if (R() < .6) blob(x + r * .3, y + r * .4, r * .6, r * .5, hex('#3f6b3a'), .22, { j: 1.4, edge: 0 }); }

  schedule(B.ink, t0, t1, 5);
  return { ink: B.ink, washes: B.washes, center: B.X([520, 420]), R: 240 };
}

// ======================================================================================================
// EL AUTOBÚS (para la línea de tiempo de la web): de día, saliendo de Portals; de noche, de vuelta a Palma
// ======================================================================================================
// Caja de 1000×750. De día mira a la derecha (hacia la finca), con el pino y el mar de Portals detrás; de noche
// mira a la izquierda, con la sierra, la luna y un olivo. `lights` son toques de gouache (luna, estrellas) que
// van encima de la aguada del cielo.
export function bus(V, t0, t1, night) {
  const B = builder(V, night ? 9800 : 9600), { L, curl, wavy, Wsh, blob, R } = B;
  const m = night ? p => [1000 - p[0], p[1]] : p => p;
  const bl = (pts, o) => L(pts.map(m), o), bw = (pts, col, a, o) => Wsh(pts.map(m), col, a, o);
  const circ = (cx, cy, r, n = 22, turns = 1.08) => [...Array(Math.round(n * turns) + 1)].map((_, i) => { const a = -1.2 + i / n * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .98]; });
  const arc = (cx, cy, r, a0, a1, n = 12) => [...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const LEAF = hex('#7c9b57'), LEAFD = hex('#557a3f'), GLASS = hex('#9cc0cc'), WARM = hex('#f3c766'), TYRE = hex('#4a4046'), GROUND = hex('#ead7b0'), SEA = hex('#8ec4cf'), BARK = hex('#9a7d62'), SUN = hex('#f2c14e'), REDC = hex('#cf2038');
  const NIGHT = hex('#3c4f96'), NIGHT2 = hex('#5a5f95'), HILL = hex('#2c3568'), OLIVE = hex('#8fa37a');
  const WX = [[214, 296], [308, 390], [402, 484], [496, 578], [590, 652]], W0 = 328, W1 = 402;

  // --- 1. la caja, de un tirón
  bl([[190, 520], [190, 336], [196, 312], [214, 302]], { smooth: true, w: 1.15, over: 1.4 });
  bl([[212, 302], [470, 299], [742, 301]], { smooth: true, w: 1.15, over: 2.2 });
  bl([[742, 301], [786, 316], [806, 396], [814, 470], [812, 520]], { smooth: true, w: 1.15, over: 1.4 });
  bl([[190, 520], [272, 520]], { w: 1.05 }); bl([[368, 520], [632, 520]], { w: 1.05 }); bl([[728, 520], [812, 520]], { w: 1.05 });
  bl(arc(320, 522, 48, Math.PI, TAU), { smooth: true, w: 1 }); bl(arc(680, 522, 48, Math.PI, TAU), { smooth: true, w: 1 });
  // --- 2. ruedas
  for (const x of [320, 680]) { bl(circ(x, 524, 39), { smooth: true, w: 1.1, over: .3 }); bl(circ(x, 524, 21, 16), { smooth: true, w: .85, over: .3 }); bl(circ(x, 524, 6, 8), { smooth: true, w: .7, over: .2 }); }
  // --- 3. ventanas, puerta y parabrisas
  for (const [a, b] of WX) bl([[a, W1], [a, W0 + 4], [a + 5, W0], [b - 5, W0], [b, W0 + 4], [b, W1], [a, W1]], { w: .9, over: .5 });
  bl([[664, 508], [664, 328], [724, 328], [724, 508]], { w: .95 }); bl([[694, 330], [694, 506]], { w: .7, col: MID }); bl([[670, 340], [688, 340], [688, 420], [670, 420], [670, 340]], { w: .65, col: MID }); bl([[700, 340], [718, 340], [718, 420], [700, 420], [700, 340]], { w: .65, col: MID });
  bl([[738, 326], [782, 336], [800, 402], [738, 402], [738, 326]], { w: .9 });
  bl([[802, 336], [826, 322], [831, 354], [822, 358]], { smooth: true, w: .85 });                 // retrovisor
  // --- 4. franja, faldón, faros
  bl([[190, 430], [420, 436], [660, 434]], { smooth: true, w: .8, col: MID }); bl([[190, 450], [420, 456], [660, 454]], { smooth: true, w: .8, col: MID });
  bl([[728, 434], [812, 430]], { w: .8, col: MID }); bl([[728, 454], [813, 450]], { w: .8, col: MID });
  bl([[796, 476], [813, 476], [813, 494], [797, 494], [796, 476]], { w: .8 }); bl([[776, 508], [816, 508]], { w: .9 });
  bl([[190, 470], [202, 470], [202, 492], [190, 492]], { w: .75 });
  // el corazón de la película, en el costado
  const hs = 15, HP = [...Array(31)].map((_, i) => { const a = Math.PI + i / 30 * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); return [500 + x * hs / 16 * (night ? -1 : 1), 484 + y * hs / 16]; });
  L(HP.map(m), { smooth: true, w: .9, col: mix3(REDC, INK, .25), over: .3, gap: 0 });
  // --- 5. viajeros
  for (const [i, dx] of [[0, 30], [1, 52], [2, 28], [3, 50], [3, 22]]) { const x = WX[i][0] + dx; bl(arc(x, W1 - 16, 9, Math.PI * .95, TAU * 1.02, 8).concat([[x + 13, W1 - 1]]), { smooth: true, w: .6, col: FAINT, gap: 0, over: .2 }); }
  // --- 6. carretera, sombra y prisa
  wavy([60, 566], [940, 564], 1.2, 26, { w: .95 });
  for (let i = 0; i < 9; i++) { const x = 250 + i * 60 + R() * 20; bl([[x, 532 + R() * 4], [x + 26, 558]], { w: .55, col: FAINT, over: .3, gap: 0 }); }
  for (let i = 0; i < 7; i++) { const x = 90 + R() * 800, l = 14 + R() * 30; L([[x, 584 + R() * 22], [x + l, 584 + R() * 22]], { w: .6, col: FAINT, gap: 0 }); }
  for (const [y, a, b] of [[420, 128, 170], [472, 112, 172]]) bl([[a, y], [b, y - 2]], { w: .7, col: MID, gap: 0 });
  bl([[168, 512], [150, 500], [132, 510], [140, 526], [158, 524]], { smooth: true, w: .65, col: FAINT, gap: 0 }); bl([[122, 520], [104, 508], [88, 522], [98, 538]], { smooth: true, w: .6, col: FAINT, gap: 0 });

  const lights = [];
  if (!night) {
    // --- Portals: el pino, el mar y el sol de las seis
    const tx = 94, ty = 330;
    L([[66, 562], [76, 450], [tx - 5, ty]], { smooth: true, w: 1 }); L([[82, 562], [90, 450], [tx + 5, ty]], { smooth: true, w: 1 });
    const PB = [[102, 262, 82, 44], [34, 318, 56, 32], [160, 232, 50, 28], [70, 198, 66, 34]];
    for (const [cx, cy, , ry] of PB) L([[tx, ty + 4], [lerp(tx, cx, .5), lerp(ty, cy + ry * .5, .5) + 6], [cx, cy + ry * .55]], { smooth: true, w: .7, col: MID, gap: 0 });
    for (const [cx, cy, rx, ry] of PB) curl(cx, cy, rx, ry, { loops: 11, amp: .15, w: .82 });
    wavy([838, 440], [990, 438], 1.6, 14, { w: .8 });
    for (let i = 0; i < 7; i++) { const x = 846 + R() * 110, y = 456 + R() * 56, l = 14 + R() * 22; wavy([x, y], [x + l, y], 1.2, 7, { w: .55, col: FAINT, gap: 0 }); }
    L([[926, 436], [926, 386]], { w: .7 }); L([[926, 388], [954, 428], [928, 428]], { w: .7 }); L([[912, 436], [946, 437], [940, 444], [918, 444], [912, 436]], { w: .7 });   // velero
    L(circ(800, 150, 30, 20), { smooth: true, w: .9, over: .3 });
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + .2; L([[800 + Math.cos(a) * 42, 150 + Math.sin(a) * 42], [800 + Math.cos(a) * (56 + (i % 2) * 9), 150 + Math.sin(a) * (56 + (i % 2) * 9)]], { w: .7, col: MID, gap: 0, over: .2 }); }
    for (const [x, y] of [[420, 190], [520, 140], [600, 200]]) L([[x - 16, y + 4], [x - 7, y - 4], [x, y + 3], [x + 8, y - 5], [x + 17, y + 2]], { smooth: true, w: .65, col: MID, gap: 0 });   // gaviotas
  } else {
    // --- la sierra, la luna, las estrellas y un olivo
    L([[20, 474], [108, 362], [186, 292], [300, 222], [398, 264], [520, 192], [640, 250], [742, 214], [832, 292], [902, 384], [982, 462]], { w: 1, over: 1.6 });
    L([[300, 222], [330, 262], [318, 290]], { w: .6, col: MID, gap: 0 }); L([[520, 192], [556, 240], [540, 280]], { w: .6, col: MID, gap: 0 }); L([[742, 214], [716, 256]], { w: .6, col: MID, gap: 0 });
    const moon = [...arc(812, 118, 36, -Math.PI * .55, Math.PI * .75, 16), ...arc(826, 110, 30, Math.PI * .68, -Math.PI * .48, 14)];
    L([...moon, moon[0]], { smooth: true, w: .9, over: .2, gap: 0 });
    const ST = [[150, 150, 9], [250, 96, 6], [356, 130, 7], [470, 84, 9], [610, 120, 6], [690, 76, 7], [900, 210, 7], [92, 250, 6], [880, 110, 5], [560, 56, 5], [330, 66, 4], [200, 200, 5], [660, 180, 5], [420, 180, 4]];
    for (const [x, y, s] of ST) lights.push(s > 6 ? { poly: [[x, y - s * 1.5], [x + s * .3, y - s * .3], [x + s * 1.5, y], [x + s * .3, y + s * .3], [x, y + s * 1.5], [x - s * .3, y + s * .3], [x - s * 1.5, y], [x - s * .3, y - s * .3]].map(B.X) } : { x: V.ox + x * V.sc, y: V.oy + y * V.sc, r: s * .5 * V.sc });
    lights.push({ poly: moon.map(B.X) });
    L([[906, 562], [900, 520], [914, 486], [904, 452]], { smooth: true, w: 1 }); L([[924, 562], [920, 522], [930, 490], [922, 456]], { smooth: true, w: 1 });
    L([[906, 470], [880, 440]], { w: .7, col: MID, gap: 0 }); L([[924, 468], [950, 436]], { w: .7, col: MID, gap: 0 });
    curl(912, 410, 64, 44, { loops: 10, amp: .16 }); curl(872, 440, 34, 24, { loops: 8 }); curl(956, 432, 30, 22, { loops: 8 });
    for (const y of [470, 486, 502]) bl([[826, y], [900 + (y - 470) * 1.4, y - 16 + (y - 470) * 1.5]], { w: .55, col: FAINT, gap: 0 });       // los faros
  }
  schedule(B.ink, t0, t1, 5);

  // --- aguadas
  if (night) {
    const RIDGE = [[20, 474], [108, 362], [186, 292], [300, 222], [398, 264], [520, 192], [640, 250], [742, 214], [832, 292], [902, 384], [982, 462]];
    const SKY = [...RIDGE.slice().reverse(), [984, 330], [950, 204], [852, 104], [700, 48], [520, 28], [330, 44], [170, 96], [62, 194], [22, 330]];
    Wsh(SKY, NIGHT, .86, { j: 3, layers: 3, edge: .1 });
    Wsh([[120, 250], [250, 130], [470, 78], [700, 96], [880, 200], [820, 150], [640, 60], [380, 56], [190, 130]], NIGHT, .3, { j: 4, edge: 0 });
    Wsh([...RIDGE, [960, 566], [40, 566]], HILL, .8, { j: 1.6, edge: .1 });
    Wsh([[300, 222], [330, 262], [318, 290], [398, 264]], NIGHT, .3, { j: 1, edge: 0 }); Wsh([[520, 192], [556, 240], [540, 280], [640, 250]], NIGHT, .3, { j: 1, edge: 0 });
    Wsh([[40, 566], [960, 564], [950, 600], [60, 604]], NIGHT2, .3, { j: 2, edge: .1 });
    blob(912, 410, 66, 46, OLIVE, .55); blob(872, 440, 34, 24, OLIVE, .5); blob(956, 432, 30, 22, OLIVE, .5); blob(924, 424, 40, 26, LEAFD, .35);
    Wsh([[906, 562], [900, 520], [914, 486], [904, 452], [922, 456], [930, 490], [920, 522], [924, 562]], BARK, .6, { j: .5 });
    bw([[814, 472], [968, 436], [984, 562], [814, 498]], hex('#f6e3a4'), .5, { j: 2, over: true });
  } else {
    Wsh([[836, 440], [992, 438], [1000, 480], [984, 522], [930, 532], [840, 530]], SEA, .5, { j: 3, edge: .1 }); blob(930, 500, 60, 26, SEA, .25);
    Wsh([[40, 566], [960, 564], [950, 606], [60, 610]], GROUND, .5, { j: 2, edge: .1 });
    Wsh(circ(800, 150, 30, 16, 1), SUN, .6, { j: 1 }); blob(800, 150, 62, 60, SUN, .16);
    Wsh([[66, 562], [76, 450], [89, 330], [99, 330], [90, 450], [82, 562]], BARK, .55, { j: .5 });
    for (const [cx, cy, rx, ry] of [[102, 262, 82, 44], [34, 318, 56, 32], [160, 232, 50, 28], [70, 198, 66, 34]]) { blob(cx, cy, rx * 1.02, ry * 1.02, hex('#c4cc7c'), .4); blob(cx + rx * .12, cy + ry * .2, rx * .8, ry * .72, LEAF, .42); blob(cx + rx * .25, cy + ry * .42, rx * .55, ry * .42, LEAFD, .4); }
    Wsh([[912, 436], [946, 437], [940, 444], [918, 444]], hex('#cb7f55'), .5, { j: .3 });
  }
  // el autobús: la chapa se queda en papel (de noche, en penumbra), con su franja verde
  const BODY = [[190, 520], [190, 336], [196, 312], [214, 302], [742, 301], [786, 316], [806, 396], [814, 470], [812, 520]];
  bw(BODY, night ? hex('#efe6cf') : hex('#f6efdf'), 1, { j: .3, over: true });
  bw([[190, 456], [660, 456], [728, 454], [814, 452], [812, 520], [190, 520]], night ? NIGHT2 : hex('#b9ad9c'), night ? .3 : .22, { j: .8, edge: 0 });
  bw([[190, 430], [420, 436], [660, 434], [660, 454], [420, 456], [190, 450]], LEAF, .62, { j: .4 }); bw([[728, 434], [812, 430], [813, 450], [728, 454]], LEAF, .62, { j: .4 });
  for (const [a, b] of WX) bw([[a, W1], [a, W0], [b, W0], [b, W1]], night ? WARM : GLASS, night ? .85 : .55, { j: .5 });
  bw([[738, 326], [782, 336], [800, 402], [738, 402]], night ? WARM : GLASS, night ? .6 : .5, { j: .5 }); bw([[670, 340], [688, 340], [688, 420], [670, 420]], night ? WARM : GLASS, .45, { j: .3 }); bw([[700, 340], [718, 340], [718, 420], [700, 420]], night ? WARM : GLASS, .45, { j: .3 });
  for (const x of [320, 680]) { bw(circ(x, 524, 39, 16, 1), TYRE, .7, { j: .5 }); }
  bw([[796, 476], [813, 476], [813, 494], [797, 494]], WARM, .8, { j: .3 });
  Wsh(HP.map(m), REDC, .75, { j: .3, edge: 0 });
  return { ink: B.ink, washes: B.washes, center: B.X([500, 420]), R: 300, lights };
}
