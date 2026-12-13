#!/usr/bin/env python3
"""Convierte la foto de la portada (assets/retrato-foto.jpg) en un retrato a pluma y aguada, como el resto de la película:
   assets/retrato-lineas.json  trazos de pluma (polilíneas en unidades de ancho de foto, en orden de dibujo)
   assets/retrato-aguada.png   la aguada (se pinta en modo multiplicar sobre el papel)
Uso: python3 tools/retrato.py   (necesita numpy, scipy y opencv)"""
import json, os, sys
import numpy as np, cv2
from scipy import ndimage as ndi
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
src = cv2.imread(os.path.join(D, 'retrato-foto.jpg'))
H0, W0 = src.shape[:2]; K = 2
big = cv2.resize(src, (W0 * K, H0 * K), interpolation=cv2.INTER_LANCZOS4)
gray = cv2.cvtColor(big, cv2.COLOR_BGR2GRAY)
H, W = gray.shape
rs = np.random.RandomState(7)

def noise(scale, seed):
    r = np.random.RandomState(seed); small = r.rand(H // scale + 3, W // scale + 3).astype(np.float32)
    n = cv2.resize(small, (W, H), interpolation=cv2.INTER_CUBIC); return (n - n.min()) / (n.max() - n.min())

# ---------- líneas ----------
sm = cv2.bilateralFilter(gray, 9, 40, 7); sm = cv2.bilateralFilter(sm, 9, 30, 7); sm = cv2.GaussianBlur(sm, (0, 0), 1.6)
LO, HI = (int(a) for a in (sys.argv[1:3] if len(sys.argv) > 2 else (26, 62)))
edges = cv2.Canny(sm, LO, HI, L2gradient=True) > 0
edges[:3] = edges[-3:] = False; edges[:, :3] = edges[:, -3:] = False
ys, xs = np.nonzero(edges); pix = set(zip(xs.tolist(), ys.tolist()))
N8 = [(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)]
def nb(p): return [(p[0] + dx, p[1] + dy) for dx, dy in N8 if (p[0] + dx, p[1] + dy) in pix]
deg = {p: len(nb(p)) for p in pix}
chains = []; seen = set()
def walk(p):
    ch = [p]; seen.add(p)
    while True:
        c = [q for q in nb(ch[-1]) if q not in seen]
        if not c: break
        if len(ch) > 1:
            d = (ch[-1][0] - ch[-2][0], ch[-1][1] - ch[-2][1]); c.sort(key=lambda q: -((q[0] - ch[-1][0]) * d[0] + (q[1] - ch[-1][1]) * d[1]))
        seen.add(c[0]); ch.append(c[0])
    return ch
for p in sorted(pix, key=lambda p: deg[p]):
    if p in seen: continue
    a = walk(p)
    if deg[p] > 1:
        b = walk(p)
        if len(b) > 1: a = b[::-1][:-1] + a
    chains.append(a)
def rdp(pts, eps):
    pts = np.asarray(pts, np.float32); keep = np.zeros(len(pts), bool); keep[0] = keep[-1] = True; st = [(0, len(pts) - 1)]
    while st:
        a, b = st.pop()
        if b <= a + 1: continue
        v = pts[b] - pts[a]; L = np.hypot(*v) or 1; d = np.abs((pts[a + 1:b, 0] - pts[a, 0]) * v[1] - (pts[a + 1:b, 1] - pts[a, 1]) * v[0]) / L
        i = int(d.argmax())
        if d[i] > eps: keep[a + 1 + i] = True; st += [(a, a + 1 + i), (a + 1 + i, b)]
    return pts[keep]
MINLEN = 30
lines = []
for ch in chains:
    p = np.asarray(ch, np.float32); L = float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0
    if L < MINLEN: continue
    cx, cy = p[:, 0].mean() / K, p[:, 1].mean() / K
    if cx < 135 and cy < 310 and L < 150: continue
    lines.append((rdp(p, 1.3), L))
# orden de dibujo: del contorno grande al detalle por zonas; se termina en el borde derecho (de ahí sale la cámara hacia la isla)
rest = sorted(lines, key=lambda l: -l[1]); order = [rest.pop(0)]
while rest:
    e = order[-1][0][-1]; best = None; bd = 1e18
    for i, (p, L) in enumerate(rest):
        for rev in (0, 1):
            q = p[-1] if rev else p[0]; d = (q[0] - e[0]) ** 2 + (q[1] - e[1]) ** 2 - (2.2 * L) ** 2 * .02 + (W - max(p[0][0], p[-1][0])) * 0   # cercano primero
            if d < bd: bd = d; best = (i, rev)
    p, L = rest.pop(best[0]); order.append((p[::-1] if best[1] else p, L))
# el último trazo: el más a la derecha de los largos
cand = max(range(len(order)), key=lambda i: (order[i][0][:, 0].max() if order[i][1] > 90 else 0))
last = order.pop(cand); p = last[0]; order.append((p if p[-1][0] >= p[0][0] else p[::-1], last[1]))
out = [[[round(float(x) / W, 4), round(float(y) / W, 4)] for x, y in p] for p, L in order]
json.dump({'aspect': H / W, 'lines': out}, open(os.path.join(D, 'retrato-lineas.json'), 'w'), separators=(',', ':'))

# ---------- aguada ----------
# Como en las viñetas de la película: tintas planas y ligeras por zonas (pelo, piel, jersey…), cada una con una
# segunda capa de sombra; los bordes los marca la propia foto y un ruido los deja sueltos, como una mancha.
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
ss = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
wx = (noise(30, 1) - .5) * 14; wy = (noise(30, 2) - .5) * 14
warp = lambda m: cv2.remap(m, gx + wx, gy + wy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
def zone(shapes, sigma=5):
    m = np.zeros((H, W), np.float32)
    for pl in shapes:
        if not isinstance(pl[0], (list, tuple)): cv2.ellipse(m, (int(pl[0] * K), int(pl[1] * K)), (int(pl[2] * K), int(pl[3] * K)), 0, 0, 360, 1, -1)
        else: cv2.fillPoly(m, [np.asarray(pl, np.int32) * K], 1)
    return warp(cv2.GaussianBlur(m, (0, 0), sigma * K / 2))
dark = warp(1 - cv2.GaussianBlur(gray, (0, 0), 3.2).astype(np.float32) / 255)
crisp = lambda m: cv2.GaussianBlur((m > .5).astype(np.float32), (0, 0), 1.3)
HAIR = [[(160, 60), (225, 28), (300, 42), (348, 120), (402, 220), (472, 290), (545, 355), (505, 380), (420, 310), (350, 268), (318, 205), (300, 120), (172, 135)], [(58, 305), (78, 238), (130, 208), (204, 220), (256, 276), (250, 340), (216, 305), (150, 286), (100, 302), (84, 356)]]
KNIT = [[(236, 272), (330, 240), (425, 296), (548, 356), (610, 500), (600, 612), (470, 614), (345, 604), (328, 480), (250, 420), (236, 350)], [(468, 598), (642, 515), (642, 802), (478, 802)]]
SKIN = [(232, 165, 72, 102), (170, 405, 84, 100), (275, 545, 70, 42), (105, 470, 32, 28)]
SHIRT = [[(18, 505), (120, 462), (268, 442), (348, 602), (476, 616), (486, 802), (28, 802)]]
PLANT = [[(0, 0), (125, 0), (125, 290), (0, 300)]]
GLASS = [[(18, 612), (112, 612), (112, 802), (18, 802)], [(228, 634), (392, 634), (392, 802), (228, 802)]]
hair = crisp(zone(HAIR) * ss(.5, .6, dark))
knit = crisp(zone(KNIT) * ss(.55, .66, dark)) * (1 - hair)
skin = crisp(zone(SKIN, 4) * ss(.25, .32, dark)) * (1 - hair) * (1 - knit)
shirt = crisp(zone(SHIRT, 6) * (1 - ss(.62, .76, dark))) * (1 - knit) * (1 - skin) * (1 - hair)
plant = crisp(zone(PLANT, 8) * ss(.3, .5, dark))
glass = crisp(zone(GLASS, 7) * (.35 + .65 * ss(.3, .55, dark))) * (1 - knit) * (1 - skin)
used = np.clip(hair + knit + skin + shirt + plant + glass, 0, 1)
rest = crisp(ss(.6, .7, dark)) * (1 - used)                  # botellas, sombras: una tinta neutra
wall = crisp(ss(.26, .36, dark)) * (1 - used) * (1 - rest)   # la pared, apenas
LAYERS = [   # máscara, pigmento, carga, (umbral de sombra, carga de la sombra)
    (wall, hx('#b9b09a'), .2, (.44, .12)),
    (plant, hx('#8f9a5f'), .5, (.68, .25)),
    (shirt, hx('#aba392'), .2, (.36, .2)),
    (glass, hx('#7fb9bd'), .3, (.5, .2)),
    (rest, hx('#5b5346'), .62, (.86, .2)),
    (skin, hx('#cc9268'), .4, (.47, .22)),
    (knit, hx('#34525e'), .8, (.9, .12)),
    (hair, hx('#4b3a2f'), .84, (.9, .1)),
]
gran = noise(2, 11) * .6 + noise(5, 12) * .4; pool = noise(60, 5)
col = np.ones((H, W, 3), np.float32)
for m, pig, d, (th, d2) in LAYERS:
    sh = crisp(ss(th - .03, th + .03, dark)) * m
    load = (m * d * (.86 + .28 * pool) + sh * d2) * (1 - .14 * (gran - .5))
    rim = np.clip(m - cv2.GaussianBlur(m, (0, 0), 4.5), 0, 1) * .5 + np.clip(sh - cv2.GaussianBlur(sh, (0, 0), 3.5), 0, 1) * .3
    col *= 1 - np.clip(load + rim * d, 0, 1)[..., None] * (1 - pig)
# el borde: la mancha no llega a la caja de la foto, se queda suelta
ex = np.minimum(gx, W - 1 - gx) / W; ey = np.minimum(gy, H - 1 - gy) / W
edge = np.minimum(ex, ey) + (noise(38, 21) - .5) * .09 + (noise(11, 22) - .5) * .025
fade = cv2.GaussianBlur(np.clip((edge - .012) / .03, 0, 1), (0, 0), 1.2)
col = 1 - (1 - col) * fade[..., None]
cv2.imwrite(os.path.join(D, 'retrato-aguada.png'), cv2.cvtColor((np.clip(col, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR))
# vista previa: aguada × papel + líneas
paper = np.array([244, 237, 220], np.float32) / 255; pv = np.clip(col, 0, 1) * paper
pv8 = (pv * 255).astype(np.uint8).copy()
for p in out: cv2.polylines(pv8, [np.round(np.asarray(p) * W).astype(np.int32)], False, (36, 34, 28), 2, cv2.LINE_AA)
ln = np.full((H, W, 3), 244, np.uint8)
for p in out: cv2.polylines(ln, [np.round(np.asarray(p) * W).astype(np.int32)], False, (36, 34, 28), 2, cv2.LINE_AA)
prev = np.concatenate([big[..., ::-1], ln, (np.clip(col, 0, 1) * paper * 255).astype(np.uint8), pv8], axis=1)
cv2.imwrite(os.path.join(os.environ.get('PREVIEW', D), 'retrato-previa.jpg'), cv2.cvtColor(prev, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 88])
print(len(out), 'trazos', sum(len(p) for p in out), 'puntos', round(sum(L for _, L in order)), 'px de línea')
