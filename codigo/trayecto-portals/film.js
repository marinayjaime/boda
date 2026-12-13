// De Portals a Alaró — la película. Una página, una cámara 2D, todo función del tiempo (determinista).
import { clamp, lerp, ss, TAU, rng, n2, hex, mix3, INK, PAPER, rgba, rough, arrivalField, compositor, penStroke } from './engine.js';
import { T, IS_HERO, IS_PANEL, IS_INTRO, INTRO } from './time.js';
// ?notext=1: sin rótulos, para sacar los recortes de la ermita y de la finca que van en la sección de los dos sitios
const NOTEXT = new URLSearchParams(location.search).has('notext');
import { CW, CH, PORTRAIT, W, H, P, F, EV, FV, PALMA, COMPASS, TRAIL, trailAt, headU, headTime, strokes, addStroke, buildSea, buildColor, SEA_SKIP, C } from './map.js';
import { ermita, finca } from './vignettes.js';

const canvas = document.getElementById('c'); canvas.width = CW; canvas.height = CH;
const ctx = canvas.getContext('2d');
const K = PORTRAIT ? 1.12 : 1;
const RS = PORTRAIT ? CW / 1080 : CW / 1920;       // la cámara está pensada a 1920×1080 (o 1080×1920); a otro tamaño, se escala                       // la letra, un poco mayor en vertical (se ve en el móvil)
const RED = C.red, seg = (t, a, b) => clamp((t - a) / (b - a));
await Promise.all(['400 20px Jost', '500 20px Jost'].map(f => document.fonts.load(f, 'SÁBADO, 3 DE JULIO DE 2027 Mallorca Alaró – ·')));

// ---------- Texto (compuesto en Jost, la sans de la web; pegado a la página) ----------
const mctx = document.createElement('canvas').getContext('2d'), TX = [];
function text(id, str, x, y, size, win, o = {}) {
  const font = `${o.weight ?? 400} ${size}px Jost`; mctx.font = font; mctx.letterSpacing = `${(o.ls ?? 0) * size}px`;
  const w = mctx.measureText(str).width - (o.ls ?? 0) * size, x0 = o.align === 'center' ? x - w / 2 : x;
  const e = { id, str, x: x0, y, size, w, font, ls: (o.ls ?? 0) * size, t0: win[0], t1: win[1], rot: 0, col: o.col ?? INK, alpha: o.alpha ?? .92, pass: o.pass }; TX.push(e); return e;
}
// en la esquina, la fecha y el título; Palma; el norte
const date = PORTRAIT ? text('date', 'SÁBADO, 3 DE JULIO DE 2027', 250, 760, 66, T.date, { weight: 500, ls: .2 }) : text('date', 'SÁBADO, 3 DE JULIO DE 2027', 748, 540, 46, T.date, { weight: 500, ls: .2 });
const title = PORTRAIT ? text('title', 'Mallorca', 236, 1120, 330, T.title, { ls: -.025 }) : text('title', 'Mallorca', 736, 790, 232, T.title, { ls: -.025 });
text('palma', 'Palma', PALMA[0] + 30, PALMA[1] - 3, 24 * K, [T.palma[1], T.palma[1] + .3], { ls: .04, pass: true });
text('n', 'N', COMPASS[0] - 15, COMPASS[1] + 112, 44, [T.sea[0] + .6, T.sea[0] + .75], { weight: 500, pass: true });
// los dos rótulos: nombre en versales espaciadas y, debajo, qué pasa allí y la dirección
text('ermita', 'ERMITA DE PORTALS', EV.ox + 124, EV.oy + 166, 12.5, T.ermName, { weight: 500, ls: .2, align: 'center' });
text('ermaddr', 'La ceremonia · Carrer Oratori, 1 · Portals Nous', EV.ox + 124, EV.oy + 179.5, 8, T.ermAddr, { ls: .02, align: 'center', alpha: .8 });
text('finca', "FINCA S'OLIVARET", FV.ox + 120, FV.oy + 197, 12.5, T.finName, { weight: 500, ls: .2, align: 'center' });
text('finaddr', 'La celebración · Ctra. Alaró – Orient, km 3 · Alaró', FV.ox + 120, FV.oy + 210.5, 8, T.finAddr, { ls: .02, align: 'center', alpha: .8 });
for (const e of [date, title]) SEA_SKIP.push([e.x - 60, e.y - e.size * 1.2, e.x + e.w + 60, e.y + e.size * .6]);
buildSea();
if (IS_HERO || IS_PANEL) for (let i = strokes.length - 1; i >= 0; i--) { const b = strokes[i].bb; if (b[0] > COMPASS[0] - 70 && b[2] < COMPASS[0] + 70 && b[1] > COMPASS[1] - 90 && b[3] < COMPASS[1] + 150) strokes.splice(i, 1); }   // en la portada, sin la flecha del norte: ese hueco es del título

// ---------- Viñetas ----------
const ERM = ermita(EV, T.erm[0], T.erm[1]), FIN = finca(FV, T.fin[0], T.fin[1]);
function bakeWashes(v) {
  v.paths = v.washes.map(p => {
    const L = p.layers, j = p.j, P0 = p.poly.map(q => [q[0] + p.dx, q[1] + p.dy]), fills = []; let last;
    for (let l = 0; l < L; l++) { last = rough(P0, j * (1 + l * .35), p.seed + l * 31, Math.max(.9, j * 1.1), .09); const path = new Path2D(); last.forEach((q, i) => i ? path.lineTo(q[0], q[1]) : path.moveTo(q[0], q[1])); path.closePath(); fills.push([path, rgba(p.col, p.a / L * (1.25 - l * .15))]); }
    return { fills, edge: p.edge > 0 ? [fills[fills.length - 1][0], rgba(mix3(p.col, [60, 50, 40], .15), p.a * p.edge)] : null };
  });
}
bakeWashes(ERM); bakeWashes(FIN);
function drawWashes(c, v, t, tb, zk) {
  const r = (t - tb) * 300; if (r <= 0) return;
  c.save(); c.globalCompositeOperation = 'multiply';
  if (r < v.R * 1.5) { c.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, rr = r * (1 + (n2(Math.cos(a) * 2.2 + 5, Math.sin(a) * 2.2 + 9, 3) - .5) * .6); const x = v.center[0] + Math.cos(a) * rr, y = v.center[1] + Math.sin(a) * rr * .8; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); c.clip(); }
  c.lineJoin = 'round'; c.lineWidth = .45 * zk;
  for (const p of v.paths) { for (const [path, col] of p.fills) { c.fillStyle = col; c.fill(path); } if (p.edge) { c.strokeStyle = p.edge[1]; c.stroke(p.edge[0]); } }
  c.restore();
}

// ---------- La foto del arranque (solo en la cabecera de la web) ----------
// Nace de la nada, como la isla: sobre el papel en blanco, un pincel ancho va y viene y deja pintada la foto de Marina
// y Jaime. Es una aguada: el borde de lo pintado lo decide un ruido (irregular, como el agua sobre el papel) y lleva su
// cerco de pigmento. Vive fuera de la página, a la izquierda de la isla: en el plano general no se ve.
const PV = { w: 620 }, ZP = .86 * 1080 / (620 * 802 / 642);
let BR = null;
if (IS_INTRO) {
  const im = new Image(); im.src = './assets/retrato-foto.jpg'; await im.decode();
  PV.h = PV.w * im.height / im.width;
  PV.x = 1505 - 540 / .335 - 300 - PV.w; PV.y = P[1] - 110 - PV.h / 2; PV.cx = PV.x + PV.w / 2; PV.cy = PV.y + PV.h / 2;
  const MS = 1.25, mw = Math.round(PV.w * MS), mh = Math.round(PV.h * MS), mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d', { willReadFrequently: true })]; };
  const [cov, cx] = mk(mw, mh), [out, ox] = mk(mw, mh);
  ox.drawImage(im, 0, 0, mw, mh); const photo = ox.getImageData(0, 0, mw, mh).data;
  // el ruido que hace de agua: una mancha grande y un grano fino
  const NZ = new Float32Array(mw * mh); for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) NZ[y * mw + x] = (n2(x * .011, y * .011, 41) - .5) * .62 + (n2(x * .045, y * .045, 42) - .5) * .3 + (n2(x * .19, y * .19, 43) - .5) * .12;
  // el recorrido del pincel: seis pasadas en zigzag, algo inclinadas, de arriba abajo
  const N = 6, bw = 196, m = bw / 2 + 18, sp = (PV.h - 2 * m) / (N - 1), path = [];
  for (let i = 0; i < N; i++) { const y = m + sp * i, l = [m, y + 20], r = [PV.w - m, y - 20], go = i % 2 ? [r, l] : [l, r]; for (let k = 0; k <= 14; k++) { const u = k / 14; path.push([lerp(go[0][0], go[1][0], u), lerp(go[0][1], go[1][1], u) + Math.sin(u * 5 + i * 2.1) * 9]); } }
  const S = [0]; for (let i = 1; i < path.length; i++) S.push(S[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  BR = { cov, cx, out, ox, mw, mh, MS, photo, NZ, path, S, L: S[S.length - 1], bw, img: ox.createImageData(mw, mh) };
}
function drawPhoto(c, t) {
  const p = seg(t, ...INTRO.paint); if (p <= 0) return;
  const { cov, cx, out, ox, mw, mh, MS, photo, NZ, path, S, L, bw, img } = BR, end = L * (.12 * p + .88 * ss(p)) * 1.001;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, mw, mh); cx.filter = `blur(${Math.round(15 * MS)}px)`; cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#000'; cx.lineWidth = bw * MS;
  cx.beginPath(); cx.moveTo(path[0][0] * MS, path[0][1] * MS);
  for (let i = 1; i < path.length; i++) { if (S[i] <= end) { cx.lineTo(path[i][0] * MS, path[i][1] * MS); continue; } const k = (end - S[i - 1]) / (S[i] - S[i - 1]); cx.lineTo(lerp(path[i - 1][0], path[i][0], k) * MS, lerp(path[i - 1][1], path[i][1], k) * MS); break; }
  cx.stroke(); cx.filter = 'none';
  const cv = cx.getImageData(0, 0, mw, mh).data, d = img.data;
  for (let i = 0, n = mw * mh; i < n; i++) {
    const f = cv[i * 4 + 3] / 255 + NZ[i], a = f <= .44 ? 0 : f >= .52 ? 1 : (f - .44) / .08;
    if (a <= 0) { d[i * 4 + 3] = 0; continue; }
    const rim = f < .7 ? 1 - .3 * (1 - Math.abs(f - .56) / .14 > 0 ? 1 - Math.abs(f - .56) / .14 : 0) : 1;      // el cerco: donde el agua se paró
    d[i * 4] = photo[i * 4] * rim; d[i * 4 + 1] = photo[i * 4 + 1] * rim; d[i * 4 + 2] = photo[i * 4 + 2] * rim; d[i * 4 + 3] = a * 255;
  }
  ox.putImageData(img, 0, 0);
  c.save(); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'high'; c.drawImage(out, PV.x, PV.y, PV.w, PV.h); c.restore();
}

// ---------- Corazón y línea roja ----------
const HS = 15, HEART = [...Array(41)].map((_, i) => { const a = Math.PI + i / 40 * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); return [F[0] + x * HS / 16, F[1] - 3 + y * HS / 16]; });
const heartSt = penStroke([...HEART, HEART[1]], { w: 2.2, wob: .5, over: 1, seed: 31, freq: .05, step: 1, smooth: true });
const heartPath = new Path2D(); rough(HEART.map(p => [p[0] + .8, p[1] + .5]), .7, 9, 1.2, .08).forEach((q, i) => i ? heartPath.lineTo(q[0], q[1]) : heartPath.moveTo(q[0], q[1])); heartPath.closePath();
const TRAIL_END = 1 - 17 / TRAIL.L;

// ---------- Color: campo de llegada ----------
const GW = PORTRAIT ? 360 : 640, GH = PORTRAIT ? 640 : 360, src = [];
src.push({ x: ERM.center[0], y: ERM.center[1], t: T.ermBloom, v: 330, R: 300, noise: .55 });
for (let i = 0; i <= 34; i++) { const u = i / 34, [x, y] = trailAt(u); src.push({ x, y, t: headTime(u) + .1, v: 280, R: 84 + 30 * Math.sin(i * 1.7), noise: .3 }); }
src.push({ x: FIN.center[0], y: FIN.center[1], t: T.finBloom, v: 330, R: 320, noise: .55 });
src.push({ x: F[0], y: F[1], t: T.allColor, v: 2600, R: 1e5, noise: 1 });
const q = new URLSearchParams(location.search);
const arr = q.get('full') ? new Float32Array(GW * GH).fill(0) : arrivalField(W, H, GW, GH, src, { amp: 170, creep: .05 });
const glc = document.createElement('canvas'); glc.width = CW; glc.height = CH;
const comp = compositor(glc, { W, H, color: buildColor(), ink: new Uint8Array(4), time: new Uint8Array([255, 255, 255, 255]), inkW: 1, inkH: 1, winA: [0, 1], winB: [0, 1], arr, gw: GW, gh: GH });

// ---------- Cámara ----------
const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, eoq = x => 1 - Math.pow(1 - x, 4);
function zl(a, b, e) { const z = Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)); const k = Math.abs(a.z - b.z) < 1e-6 ? e : (1 / a.z - 1 / z) / (1 / a.z - 1 / b.z); return { cx: lerp(a.cx, b.cx, k), cy: lerp(a.cy, b.cy, k), z }; }
const WIDE = IS_PANEL ? { cx: 1505, cy: 2525, z: .335 } : PORTRAIT ? { cx: 1440, cy: 2560, z: .41 } : { cx: 2700, cy: 1440, z: .47 };
const ZE = PORTRAIT ? 4.0 : 4.6, ZF = PORTRAIT ? 4.0 : 4.2, ZM = PORTRAIT ? 1.35 : 1.1;
const CE = { cx: EV.ox + (PORTRAIT ? 125 : 124), cy: EV.oy + (PORTRAIT ? 112 : 110), z: ZE };
const CF = { cx: FV.ox + 120, cy: FV.oy + (PORTRAIT ? 104 : 107), z: ZF };
const M0 = PORTRAIT ? { cx: P[0] + 80, cy: P[1] - 160, z: ZM } : { cx: P[0] + 150, cy: P[1] - 140, z: ZM };
const M1 = PORTRAIT ? { cx: F[0] - 40, cy: F[1] + 120, z: ZM * .96 } : { cx: F[0] - 120, cy: F[1] + 150, z: ZM * .96 };
// muelle críticamente amortiguado que sigue a la cabeza de la línea (la cámara va con un poco de retraso)
const SPR = IS_HERO ? [[0, 0]] : (() => { const out = [], dt = 1 / 240, k = 26; let x = M0.cx, y = M0.cy, vx = 0, vy = 0; for (let t = T.back1[1]; t <= T.zoom2[0] + .01; t += dt) { const u = headU(t), tx = lerp(M0.cx, M1.cx, u), ty = lerp(M0.cy, M1.cy, u); vx += (k * (tx - x) - 2 * Math.sqrt(k) * vx) * dt; vy += (k * (ty - y) - 2 * Math.sqrt(k) * vy) * dt; x += vx * dt; y += vy * dt; out.push([x, y]); } return out; })();
const follow = t => { const s = SPR[clamp(Math.round((t - T.back1[1]) * 240), 0, SPR.length - 1)]; return { cx: s[0], cy: s[1], z: lerp(M0.z, M1.z, headU(t)) }; };
const land = (c, t, t1, zt) => { const dt = t - t1, b = 1 + .05 * Math.exp(-9 * dt) * Math.cos(20 * dt); return { cx: c.cx + 2.2 / zt * Math.exp(-8 * dt) * Math.sin(52 * dt), cy: c.cy, z: c.z * b, rot: .007 * Math.exp(-8 * dt) * Math.sin(38 * dt) }; };
const HEROCAM = PORTRAIT ? { cx: 1440, cy: 2250, z: .32 } : { cx: 2285, cy: 1335, z: .37 };
function camera(t) {
  if (IS_HERO) { const d = eoq(seg(t, 0, T.end)); return { cx: HEROCAM.cx, cy: HEROCAM.cy, z: HEROCAM.z * (.94 + .06 * d) }; }
  if (IS_INTRO && t < INTRO.out[1]) {
    const CI = { cx: P[0], cy: P[1], z: ZP * 1.04 };
    if (t < INTRO.travel[0]) return { cx: PV.cx, cy: PV.cy, z: ZP * (1 + .04 * seg(t, 0, INTRO.travel[0])) };
    if (t < INTRO.travel[1]) { const e = eio(seg(t, ...INTRO.travel)); return { cx: lerp(PV.cx, CI.cx, e), cy: lerp(PV.cy, CI.cy, e), z: CI.z }; }
    return zl(CI, WIDE, eio(seg(t, ...INTRO.out)));
  }
  const A0 = { ...WIDE, z: WIDE.z * .95 };
  if (t < T.zoom1[0]) { const c = IS_INTRO ? WIDE : zl({ ...WIDE, z: WIDE.z * .93 }, WIDE, ss(seg(t, 0, T.zoom1[0] - .5))); return { ...c, z: c.z * (1 - .05 * ss(seg(t, T.zoom1[0] - .36, T.zoom1[0]))) }; }
  if (t < T.zoom1[1]) return zl(A0, { ...CE, z: ZE * 1.05 }, eoq(seg(t, ...T.zoom1)));
  const pushE = 1 + .04 * seg(t, T.zoom1[1], T.back1[0]);
  if (t < T.back1[0]) return land({ ...CE, z: ZE * pushE }, t, T.zoom1[1], ZE);
  if (t < T.back1[1]) return zl({ ...CE, z: ZE * 1.04 }, M0, eio(seg(t, ...T.back1)));
  if (t < T.zoom2[0]) return follow(t);
  const m = follow(T.zoom2[0]);
  if (t < T.zoom2[1]) return zl(m, { ...CF, z: ZF * 1.05 }, eoq(seg(t, ...T.zoom2)));
  const pushF = 1 + .04 * seg(t, T.zoom2[1], T.back2[0]);
  if (t < T.back2[0]) return land({ ...CF, z: ZF * pushF }, t, T.zoom2[1], ZF);
  if (t < T.back2[1]) return zl({ ...CF, z: ZF * 1.04 }, WIDE, eio(seg(t, ...T.back2)));
  const d = ss(seg(t, T.back2[1], T.end)); return { cx: WIDE.cx - 26 * d, cy: WIDE.cy + 10 * d, z: WIDE.z * (1 + .025 * d), rot: -.004 * d };
}

// ---------- Un fotograma ----------
function stroke(c, s, t, zk, vr) {
  if (t <= s.t0) return; const b = s.bb; if (b[2] < vr[0] || b[0] > vr[2] || b[3] < vr[1] || b[1] > vr[3]) return;
  const st = s.st, p = s.dur > 0 ? clamp((t - s.t0) / s.dur) : 1, end = st.L * p, n = st.P.length; c.strokeStyle = rgba(s.col ?? INK, st.alpha);
  for (let i = 1; i < n; i++) {
    if (st.S[i - 1] > end) break; const u = st.S[i] / st.L; if (st.gaps.length && st.gaps.some(g => u > g[0] && u < g[1])) continue;
    let x1 = st.P[i][0], y1 = st.P[i][1]; if (st.S[i] > end) { const k = (end - st.S[i - 1]) / (st.S[i] - st.S[i - 1] || 1); x1 = lerp(st.P[i - 1][0], x1, k); y1 = lerp(st.P[i - 1][1], y1, k); }
    c.lineWidth = st.W[i] * zk; c.beginPath(); c.moveTo(st.P[i - 1][0], st.P[i - 1][1]); c.lineTo(x1, y1); c.stroke();
  }
}
function drawText(c, e, t) {
  const p = seg(t, e.t0, e.t1); if (p <= 0) return;
  c.save(); c.font = e.font; c.letterSpacing = `${e.ls}px`; c.textBaseline = 'alphabetic'; c.translate(e.x, e.y); if (e.rot) c.rotate(e.rot);
  c.beginPath(); c.rect(-e.size, -e.size * 1.5, (e.w + e.size) * p + e.size * .15, e.size * 2.4); c.clip();
  c.fillStyle = rgba(e.col, e.alpha); c.fillText(e.str, 0, 0); c.restore();
}
function frame(c, t) {
  const cam = camera(t), z = cam.z * RS, rot = cam.rot ?? 0, zk = Math.pow(cam.z, -.45);
  comp({ cx: cam.cx, cy: cam.cy, z, rot }, t);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.drawImage(glc, 0, 0);
  const co = Math.cos(rot), si = Math.sin(rot);
  c.setTransform(z * co, z * si, -z * si, z * co, CW / 2 - z * (co * cam.cx - si * cam.cy), CH / 2 - z * (si * cam.cx + co * cam.cy));
  const hw = CW / 2 / z + 40, hh = CH / 2 / z + 40, vr = [cam.cx - hw, cam.cy - hh, cam.cx + hw, cam.cy + hh];
  if (IS_INTRO && PV.x + PV.w + 60 > vr[0]) drawPhoto(c, t);
  // aguadas de las viñetas (llegan desde un punto, con borde irregular)
  drawWashes(c, ERM, t, T.ermBloom, zk); drawWashes(c, FIN, t, T.finBloom, zk);
  // tinta
  c.globalCompositeOperation = 'multiply'; c.lineCap = 'round';
  for (const s of strokes) stroke(c, s, t, zk, vr);
  // la línea roja: a trazos, con su cabeza
  const u = Math.min(headU(t), TRAIL_END);
  if (t > T.trail[0] - .35) {
    const end = u * TRAIL.L, per = 31, on = 19; c.strokeStyle = rgba(RED, 1);
    for (let i = 1; i < TRAIL.P.length; i++) { const s0 = TRAIL.S[i - 1]; if (s0 > end) break; if ((s0 % per) > on) continue; c.lineWidth = 3.3 * zk; c.beginPath(); c.moveTo(TRAIL.P[i - 1][0], TRAIL.P[i - 1][1]); c.lineTo(TRAIL.P[i][0], TRAIL.P[i][1]); c.stroke(); }
    const h = trailAt(u), pop = ss(seg(t, T.trail[0] - .35, T.trail[0] - .1)) * (1 - ss(seg(t, T.heart[0], T.heart[0] + .25)));
    if (pop > 0) { c.fillStyle = rgba(RED, 1); c.beginPath(); c.arc(h[0], h[1], 5.2 * zk * pop * (1 + .25 * Math.sin(t * 9)), 0, TAU); c.fill(); }
  }
  if (t > T.heart[0]) {
    const a = ss(seg(t, T.heart[1] - .1, T.heart[1] + .3)); if (a > 0) { c.fillStyle = rgba(RED, .78 * a); c.fill(heartPath); }
    stroke(c, { st: heartSt, t0: T.heart[0], dur: T.heart[1] - T.heart[0], bb: [F[0] - 30, F[1] - 30, F[0] + 30, F[1] + 30], col: mix3(RED, INK, .25) }, t, zk, vr);
  }
  if (!IS_HERO && !NOTEXT) for (const e of TX) { if (IS_PANEL && (e.id === 'date' || e.id === 'title' || e.id === 'n')) continue; drawText(c, e, t); }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over';
  return cam;
}
// desenfoque de movimiento real en los zooms bruscos y en los alejamientos (media de subfotogramas)
const tmp = document.createElement('canvas'); tmp.width = CW; tmp.height = CH; const tctx = tmp.getContext('2d');
const acc = document.createElement('canvas'); acc.width = CW; acc.height = CH; const actx = acc.getContext('2d');
const FAST = IS_HERO ? [] : [[T.zoom1[0] - .05, T.zoom1[1] + .12], [T.zoom2[0] - .05, T.zoom2[1] + .12], [T.back1[0], T.back1[1]], ...(IS_INTRO ? [[INTRO.travel[0], INTRO.travel[1]]] : [])];
const NOBLUR = q.get('noblur');
window.DUR = T.end;
window.render = t => {
  t = Math.min(t, T.end - 1e-4);
  if (!NOBLUR && FAST.some(w => t > w[0] && t < w[1])) {
    const N = 20, sh = .6 / 24;
    for (let k = 0; k < N; k++) { frame(tctx, t + ((k + .5) / N - .5) * sh); actx.globalAlpha = 1 / (k + 1); actx.drawImage(tmp, 0, 0); }
    actx.globalAlpha = 1; ctx.drawImage(acc, 0, 0);
  } else frame(ctx, t);
};
// para readcheck: cada texto, entero, con su caja en pantalla
window.TEXTS = t => {
  const cam = camera(t), out = [];
  for (const e of TX) { if (t <= e.t0) continue; const sx = x => (x - cam.cx) * cam.z * RS + CW / 2, sy = y => (y - cam.cy) * cam.z * RS + CH / 2; out.push({ id: e.id, text: e.str, x0: sx(e.x), y0: sy(e.y - e.size * .8), x1: sx(e.x + e.w), y1: sy(e.y + e.size * .25), pass: !!e.pass }); }
  return out;
};
window.CAM = camera;
window.READY = true;
