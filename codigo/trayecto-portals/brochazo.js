// El arranque de la cabecera (?panel=1&intro=1): la foto de verdad, quieta, y un brochazo que se la lleva.
// Una brocha plana entra por la izquierda de la foto y la arrastra: por donde pasa, la imagen se deshace en vetas de
// tinta (cada fila de la foto, estirada hacia la derecha). La brocha sigue más allá de la foto y deja un trazo ancho que
// se va estrechando y oscureciendo hasta quedarse en la línea de la pluma, que entra en Portals ya en la dirección de
// la costa: allí empieza la isla. Lo mojado va con la brocha; detrás, la tinta se seca y casi desaparece.
// Todo se calcula por píxel de pantalla (determinista): la foto, con sumas acumuladas por fila (el arrastre es una
// media hacia la izquierda de largo variable); el trazo, con una rejilla que da, para cada punto del papel, su sitio a
// lo largo del camino y su distancia a él.
import { clamp, lerp, n2, INK } from './engine.js';
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }, seg = (t, a, b) => clamp((t - a) / (b - a));

// PV: la caja de la foto en la página {x, y, w, h, cx, cy}; C0, d: dónde arranca la costa y hacia dónde;
// hold: cuándo empieza la brocha; land: cuándo llega a Portals; fade: cuándo se va lo que queda del trazo
export async function buildBrush({ PV, C0, d, hold, land, fade, CW, CH }) {
  const img = new Image(); img.src = './assets/retrato-foto.jpg'; await img.decode();
  // la foto entera (tools/foto.py la deja al doble de tamaño) es la que se ve; el arrastre trabaja sobre una copia de
  // 642 px de ancho, que es la medida en la que están pensados sus números (y las vetas son borrosas de por sí)
  const w = 642, h = Math.round(w * img.naturalHeight / img.naturalWidth), k = w / PV.w;            // píxeles de la copia por unidad de página
  const tone = (cv, cw, ch) => {                 // a la tinta de la pluma: el negro es el sepia de la tinta; el blanco, el papel
    const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, cw, ch); const id = x.getImageData(0, 0, cw, ch), g = new Float32Array(cw * ch);
    for (let i = 0; i < cw * ch; i++) { g[i] = id.data[i * 4] / 255; for (let c = 0; c < 3; c++) id.data[i * 4 + c] = INK[c] + (255 - INK[c]) * g[i]; }
    x.putImageData(id, 0, 0); return g;
  };
  const PHOTO = document.createElement('canvas'); PHOTO.width = img.naturalWidth; PHOTO.height = img.naturalHeight; tone(PHOTO, PHOTO.width, PHOTO.height);
  const SMALL = document.createElement('canvas'); SMALL.width = w; SMALL.height = h; const G = tone(SMALL, w, h);

  // ---------- el camino del trazo: sale recto del borde derecho de la foto y entra en Portals a favor de la costa ----------
  // (recto mientras es ancho; luego baja, pasa por el mar al sur del cabo, entra en la bahía, gira y llega a Portals desde el agua)
  const P0 = [PV.x + PV.w, PV.cy], WP = [[P0[0] - 400, P0[1]], P0, [P0[0] + 420, P0[1] + 2], [P0[0] + 840, P0[1] + 16], [C0[0] - 830, C0[1] + 40], [C0[0] - 380, C0[1] + 240], [C0[0] - 70, C0[1] + 318], [C0[0] + 190, C0[1] + 250], [C0[0] + 296, C0[1] + 118], [C0[0] + 232, C0[1] + 6], [C0[0] + 112, C0[1] - 26], C0, [C0[0] + d[0] * 150, C0[1] + d[1] * 150]];
  const raw = []; for (let i = 1; i < WP.length - 2; i++) for (let n = 0; n < 160; n++) {            // Catmull-Rom por los puntos de paso
    const u = n / 160, a = WP[i - 1], b = WP[i], c = WP[i + 1], e = WP[i + 2], q = v => .5 * (2 * b[v] + (c[v] - a[v]) * u + (2 * a[v] - 5 * b[v] + 4 * c[v] - e[v]) * u * u + (3 * b[v] - a[v] - 3 * c[v] + e[v]) * u * u * u); raw.push([q(0), q(1)]); }
  raw.push(C0); const rs = [0]; for (let i = 1; i < raw.length; i++) rs.push(rs[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
  const L = rs[rs.length - 1], DS = 2, M = Math.ceil(L / DS) + 1, QX = new Float32Array(M), QY = new Float32Array(M), TX = new Float32Array(M), TY = new Float32Array(M);
  for (let i = 0, j = 1; i < M; i++) {
    const s = Math.min(L, i * DS); while (j < raw.length - 1 && rs[j] < s) j++; const f = (s - rs[j - 1]) / (rs[j] - rs[j - 1] || 1);
    let x = lerp(raw[j - 1][0], raw[j][0], f), y = lerp(raw[j - 1][1], raw[j][1], f); const tx = raw[j][0] - raw[j - 1][0], ty = raw[j][1] - raw[j - 1][1], tl = Math.hypot(tx, ty) || 1;
    const wb = sm((s / L - .5) / .1) * sm((L - s) / 60) * (n2(s * .012, 4.4, 61) - .5) * 5;       // el pulso de la mano, ya en la línea fina (y nada al llegar)
    x += -ty / tl * wb; y += tx / tl * wb; QX[i] = x; QY[i] = y; TX[i] = tx / tl; TY[i] = ty / tl;
  }
  const at = q => {                                 // un punto del recorrido entero: la foto de lado a lado (q de 0 a PV.w) y luego el trazo
    if (q <= PV.w) return [PV.x + Math.max(0, q), PV.cy, 0];
    const f = Math.min(M - 1.001, (q - PV.w) / DS), i = f | 0, r = f - i; return [lerp(QX[i], QX[i + 1], r), lerp(QY[i], QY[i + 1], r), Math.atan2(lerp(TY[i], TY[i + 1], r), lerp(TX[i], TX[i + 1], r))];
  };
  const taper = u => u < .6 ? Math.pow(1 - sm(u / .6), 2) : 0;             // la brocha se pone de canto: de todo el alto de la foto a nada
  const inkT = u => sm((u - .06) / .32);                                      // las vetas de la foto se van volviendo tinta

  // ---------- la foto alargada: más allá del borde, cada fila sigue con su tono ----------
  const Lq = L * k, W1 = w + Math.ceil(Lq) + 2, RW = W1 + 1, PS = new Float64Array(RW * h), prof = new Float32Array(h);
  for (let y = 0; y < h; y++) { let a = 0; for (let x = w - 70; x < w; x++) a += G[y * w + x]; prof[y] = a / 70; }
  for (let y = 0; y < h; y++) { let a = 0; const o = y * RW; let p = 0; for (let e = -5; e <= 5; e++) p += prof[Math.max(0, Math.min(h - 1, y + e))] / 11; for (let x = 0; x < W1; x++) { a += x < w ? G[y * w + x] : p; PS[o + x + 1] = a; } }
  // ruidos: el largo de cada cerda, los huecos entre cerdas (fino) y cómo va de cargada la brocha (lento, a lo largo)
  const J = new Float32Array(h), HB = new Float32Array(h), NXB = Math.ceil(W1 / 16) + 2, NB = new Float32Array(NXB * h), EN = new Float32Array(NXB);
  for (let y = 0; y < h; y++) { J[y] = n2(y * .045, 3.3, 71) * .65 + n2(y * .31, 1.7, 77) * .35; HB[y] = n2(y * .9, 9.1, 72) * .55 + n2(y * .23, 2.2, 73) * .45; for (let b = 0; b < NXB; b++) NB[y * NXB + b] = n2(y * .05, b * 16 / 330, 74) * .55 + n2(y * .42, b * 16 / 520, 75) * .45; }
  for (let b = 0; b < NXB; b++) EN[b] = n2(b * 16 * .007, 5.5, 76);

  // ---------- la rejilla: para cada punto del papel junto al trazo, a qué altura del camino cae y a qué distancia ----------
  const CELL = 3, HW = PV.h / 2 + 50; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let i = 0; i < M; i++) { const r = Math.max(24, PV.h * taper(i * DS / L) / 2 + 30); x0 = Math.min(x0, QX[i] - r); x1 = Math.max(x1, QX[i] + r); y0 = Math.min(y0, QY[i] - r); y1 = Math.max(y1, QY[i] + r); }
  x0 = Math.max(x0, P0[0]); const GW = Math.ceil((x1 - x0) / CELL) + 2, GH = Math.ceil((y1 - y0) / CELL) + 2, GS = new Float32Array(GW * GH).fill(-1), GD = new Float32Array(GW * GH).fill(1e6);
  for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
    const X = x0 + gx * CELL, Y = y0 + gy * CELL; let bi = 0, bd = 1e18;
    for (let i = 0; i < M; i += 12) { const dx = X - QX[i], dy = Y - QY[i], dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; bi = i; } }
    for (let i = Math.max(0, bi - 12); i <= Math.min(M - 1, bi + 12); i++) { const dx = X - QX[i], dy = Y - QY[i], dd = dx * dx + dy * dy; if (dd < bd) { bd = dd; bi = i; } }
    if (bd > HW * HW) continue;
    const along = (X - QX[bi]) * TX[bi] + (Y - QY[bi]) * TY[bi], s = bi * DS + along; if (s < -CELL * 2 || s > L + CELL) continue;
    GS[gy * GW + gx] = Math.max(0, s); GD[gy * GW + gx] = (X - QX[bi]) * -TY[bi] + (Y - QY[bi]) * TX[bi];
  }

  // ---------- el tiempo: la brocha cruza la foto despacio, coge velocidad y llega a Portals frenando ----------
  const F0 = -110, F1 = w + Lq + 34;
  const front = t => { const u = seg(t, hold, land); return F0 + (F1 - F0) * lerp(sm(Math.pow(u, 1.12)), u, .08); };      // en píxeles de foto
  const headQ = t => clamp(front(t) / k, 0, PV.w + L);                                                               // en unidades de página

  const RB = document.createElement('canvas'); RB.width = CW; RB.height = CH; const rb = RB.getContext('2d', { willReadFrequently: true }); rb.imageSmoothingQuality = 'high';
  const I0 = INK[0], I1 = INK[1], I2 = INK[2];
  function draw(c, t, zk) {
    if (t >= fade[1]) return;
    const all = (1 - sm(seg(t, fade[0], fade[1]))) * sm(seg(t, 0, .3)), F = front(t), tf = c.getTransform();
    c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = all;
    if (F < -46) { c.imageSmoothingQuality = 'high'; c.drawImage(PHOTO, PV.x, PV.y, PV.w, PV.h); c.restore(); return; }                 // la foto, quieta
    rb.setTransform(1, 0, 0, 1, 0, 0); rb.clearRect(0, 0, CW, CH); rb.setTransform(tf); rb.drawImage(PHOTO, PV.x, PV.y, PV.w, PV.h);
    const im = rb.getImageData(0, 0, CW, CH), D = im.data, inv = tf.inverse(), z = Math.hypot(tf.a, tf.b), wEnd = 2.4 * zk, PH = PV.h;
    const PULL = 1250 * sm(seg(t, land - .05, land + 1.0));           // al llegar, la isla tira del hilo: lo que queda del trazo se recoge hacia Portals
    const cell = (xq, rowf, u, edge, o, isPhoto) => {
      const yy = rowf < 0 ? 0 : rowf > h - 1.001 ? h - 1.001 : rowf, ya = yy | 0, fy = yy - ya, it = isPhoto ? 0 : inkT(u);
      const dd = F + (lerp(J[ya], J[ya + 1], fy) - .5) * 96 * (1 - it) - xq;
      if (dd <= 0) { if (!isPhoto) D[o + 3] = 0; return; }
      const a = sm(dd / 120), K = 1 + a * 340, xb = Math.min(W1, (xq | 0) + 1), xa = Math.max(0, xb - Math.round(K)), n = xb - xa || 1;
      let tone = lerp(PS[ya * RW + xb] - PS[ya * RW + xa], PS[(ya + 1) * RW + xb] - PS[(ya + 1) * RW + xa], fy) / n;
      const bf = xq / 16, bi = Math.max(0, Math.min(NXB - 2, bf | 0)), br = bf - bi, nb = lerp(lerp(NB[ya * NXB + bi], NB[ya * NXB + bi + 1], br), lerp(NB[(ya + 1) * NXB + bi], NB[(ya + 1) * NXB + bi + 1], br), fy), hb = lerp(HB[ya], HB[ya + 1], fy);
      tone = clamp(.5 + (tone - .5) * (1 + .22 * a) + (nb - .5) * .34 * a) * (1 - it);
      // pincel seco: huecos entre cerdas, más cuanto menos cargada va; los bordes, a hilachas
      const gt = (.2 + .2 * sm((u - .02) / .2)) * a * (1 - it), nn = hb * .62 + nb * .38; let al = 1 - (1 - sm((nn - gt) / .09 + .5)) * Math.min(1, gt / .05);
      const er = Math.min(rowf, h - 1 - rowf), en = lerp(EN[bi], EN[bi + 1], br); al *= sm((er - (8 + 60 * en + 46 * hb) * (1 + 1.4 * sm(u / .28)) * a * (1 - it)) / 7 + 1);
      al *= 1 - sm((dd + PULL + (nb - .5) * 320 + (hb - .5) * 420 - 330) / 600);                    // detrás de la brocha, la tinta se seca                               // detrás de la brocha, la tinta se seca
      if (isPhoto) { const e = sm(dd / 14); tone = lerp((D[o] - I0) / (255 - I0), tone, e); al = lerp(1, al, e) * (edge ? 1 : D[o + 3] / 255); } else al *= sm(dd / 30) * edge;
      D[o] = I0 + (255 - I0) * tone; D[o + 1] = I1 + (255 - I1) * tone; D[o + 2] = I2 + (255 - I2) * tone; D[o + 3] = al * 255;
    };
    for (let py = 0; py < CH; py++) {
      let X = inv.a * .5 + inv.c * (py + .5) + inv.e, Y = inv.b * .5 + inv.d * (py + .5) + inv.f;
      for (let px = 0, o = py * CW * 4; px < CW; px++, o += 4, X += inv.a, Y += inv.b) {
        if (X < P0[0]) { if (D[o + 3]) cell(Math.max(0, (X - PV.x) * k), (Y - PV.y) * k, 0, X > P0[0] - 2.5 ? 1 : 0, o, true); continue; }     // (junto al trazo, el borde de la foto no se suaviza: sigue en él)
        const gx = (X - x0) / CELL, gy = (Y - y0) / CELL; if (gx < 0 || gy < 0 || gx >= GW - 1 || gy >= GH - 1) continue;
        const ix = gx | 0, iy = gy | 0, g = iy * GW + ix, s00 = GS[g], s10 = GS[g + 1], s01 = GS[g + GW], s11 = GS[g + GW + 1]; if (s00 < 0 || s10 < 0 || s01 < 0 || s11 < 0) continue;
        const fx = gx - ix, fy = gy - iy, s = lerp(lerp(s00, s10, fx), lerp(s01, s11, fx), fy), dist = lerp(lerp(GD[g], GD[g + 1], fx), lerp(GD[g + GW], GD[g + GW + 1], fx), fy);
        const u = s / L, wd = Math.max(wEnd * (.86 + .28 * n2(s * .02, 8.8, 62)), PH * taper(u), 11 * (1 - sm((u - .5) / .46))), edge = (wd / 2 - Math.abs(dist)) * z + .5; if (edge <= 0) continue;
        cell(w + s * k, (dist / wd + .5) * (h - 1), u, edge > 1 ? 1 : edge, o, false);
      }
    }
    rb.putImageData(im, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(RB, 0, 0); c.restore();
  }
  return { draw, at, headQ, L, total: PV.w + L, C0 };
}
