#!/usr/bin/env python3
"""Convierte la foto del arranque (assets/retrato-foto.jpg) en un dibujo a pluma, como el resto de la película:
contornos y, encima, un sombreado a rayas que sigue los tonos de la foto (más rayas y más cruzadas cuanto más oscuro).
Escribe assets/retrato-lineas.json: polilíneas en unidades de ancho de foto, en el orden en que se dibujan.
Uso: python3 tools/retrato.py   (necesita numpy y opencv)"""
import json, math, os, sys
import numpy as np, cv2
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets')
src = cv2.imread(os.path.join(D, 'retrato-foto.jpg'))
H0, W0 = src.shape[:2]; K = 2
big = cv2.resize(src, (W0 * K, H0 * K), interpolation=cv2.INTER_LANCZOS4)
gray = cv2.cvtColor(big, cv2.COLOR_BGR2GRAY)
H, W = gray.shape
rs = np.random.RandomState(7)
GAM, FT = (float(a) for a in sys.argv[1:3]) if len(sys.argv) > 2 else (1.2, .4)

# ---------- contornos ----------
sm = cv2.bilateralFilter(gray, 9, 40, 7); sm = cv2.bilateralFilter(sm, 9, 30, 7); sm = cv2.GaussianBlur(sm, (0, 0), 1.5)
edges = cv2.Canny(sm, 24, 58, L2gradient=True) > 0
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
FACES = ((232, 168, 74, 100), (170, 405, 86, 100))
lines = []
for ch in chains:
    p = np.asarray(ch, np.float32); L = float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0
    if L < 34: continue
    cx, cy = p[:, 0].mean() / K, p[:, 1].mean() / K
    if cx < 135 and cy < 310 and L < 120: continue          # menos garabato en el espejo y la planta del fondo
    if L < 70 and any(((cx - fx) / (rx * .86)) ** 2 + ((cy - fy) / (ry * .86)) ** 2 < 1 for fx, fy, rx, ry in FACES): continue   # dentro de las caras, los rasgos los da el sombreado
    lines.append((rdp(p, 1.2), L))
rest = sorted(lines, key=lambda l: -l[1]); order = [rest.pop(0)]
while rest:                                                  # de cada trazo, al más cercano
    e = order[-1][0][-1]; best = None; bd = 1e18
    for i, (p, L) in enumerate(rest):
        for rev in (0, 1):
            q = p[-1] if rev else p[0]; d = (q[0] - e[0]) ** 2 + (q[1] - e[1]) ** 2
            if d < bd: bd = d; best = (i, rev)
    p, L = rest.pop(best[0]); order.append((p[::-1] if best[1] else p, L))
# el último trazo de todo el dibujo: un contorno largo del lado derecho, acabado hacia la derecha (de él sale la línea que va a la isla)
ci = max(range(len(order)), key=lambda i: (max(order[i][0][0][0], order[i][0][-1][0]) if order[i][1] > 140 else 0))
last = order.pop(ci)[0]; last = last if last[-1][0] >= last[0][0] else last[::-1]
contours = [p for p, L in order]

# ---------- tono y sombreado a rayas ----------
g = cv2.GaussianBlur(gray, (0, 0), 2.2).astype(np.float32)
lo, hi = np.percentile(g, 2), np.percentile(g, 98)
dark = 1 - np.clip((g - lo) / (hi - lo), 0, 1)
# las caras: ahí manda el rasgo (ojos, cejas, boca abierta, barba). La piel se queda en blanco y lo oscuro se raya fino y
# apretado; el resto de la foto se raya más suelto.
face = np.zeros((H, W), np.float32)
for cx, cy, rx, ry in FACES: cv2.ellipse(face, (cx * K, cy * K), (int(rx * K * .97), int(ry * K * .97)), 0, 0, 360, 1, -1)
face = cv2.GaussianBlur(face, (0, 0), 5)
gf = cv2.GaussianBlur(cv2.createCLAHE(clipLimit=1.6, tileGridSize=(6, 6)).apply(gray), (0, 0), 1.25).astype(np.float32); df = 1 - np.clip((gf - lo) / (hi - lo), 0, 1)
sstep = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
dface = np.clip(df, 0, 1) ** GAM * (face > .5)       # el tono tal cual (un poco aclarado): grabado fino, no manchas
hand = np.zeros((H, W), np.float32)
for cx, cy, rx, ry in ((275, 545, 70, 44), (105, 470, 34, 30)): cv2.ellipse(hand, (cx * K, cy * K), (rx * K, ry * K), 0, 0, 360, 1, -1)
dark = (dark * (1 - .3 * cv2.GaussianBlur(hand, (0, 0), 12))) * (face < .5)
# los bordes, sueltos: el sombreado no llega a la caja de la foto
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
nz = cv2.resize(rs.rand(H // 40 + 3, W // 40 + 3).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
edge = np.minimum(np.minimum(gx, W - 1 - gx), np.minimum(gy, H - 1 - gy)) / W + (nz - .5) * .05
dark = dark * np.clip((edge - .004) / .03, 0, 1)
BAYER = [0, 4, 2, 6, 1, 5, 3, 7]
def hatch(angle, spacing, th, span, seed, minlen=9, dark=None):
    dark = DARK if dark is None else dark
    """rayas paralelas; cada una se dibuja donde la foto es más oscura que su umbral (que cambia de raya a raya: degradado)"""
    a = math.radians(angle); dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    r = np.random.RandomState(seed); out = []; R = int(math.hypot(W, H) / 2) + 4; k = 0
    off = -R
    while off < R:
        t = th + span * (BAYER[k % 8] / 7 - .5) + (r.rand() - .5) * .03
        s = np.arange(-R, R, 1.0, dtype=np.float32); wob = np.sin(s * .012 + r.rand() * 6) * 1.6 + np.sin(s * .05 + r.rand() * 6) * .5
        x = W / 2 + nx * (off + wob) + dx * s; y = H / 2 + ny * (off + wob) + dy * s
        ok = (x >= 2) & (x < W - 2) & (y >= 2) & (y < H - 2)
        v = np.zeros(len(s), np.float32); v[ok] = dark[y[ok].astype(int), x[ok].astype(int)]
        on = (v > t) & ok; i = 0; runs = []
        while i < len(s):
            if not on[i]: i += 1; continue
            j = i
            while j + 1 < len(s) and (on[j + 1] or (j + 3 < len(s) and on[j + 3])): j += 1          # salva huecos de 1–2 px
            if j - i >= minlen:
                a0 = i + int(r.rand() * 3); b0 = j - int(r.rand() * 3); m = (a0 + b0) // 2
                runs.append(np.array([[x[a0], y[a0]], [x[m], y[m]], [x[b0], y[b0]]], np.float32))
            i = j + 1
        if k % 2: runs = [q[::-1] for q in runs[::-1]]       # ida y vuelta, como la mano
        out += runs; off += spacing * (.86 + .28 * r.rand()); k += 1
    return out
DARK = dark
F1 = hatch(-38, 2.6, FT, .2, 11, 4, dface)
F2 = hatch(44, 2.7, FT + .2, .2, 12, 4, dface)
F3 = hatch(-36, 2.6, FT + .4, .18, 13, 4, dface)
H1 = hatch(-42, 5.2, .36, .2, 1)
H2 = hatch(40, 5.4, .56, .2, 2)
H3 = hatch(-44, 5.0, .73, .16, 3)
H4 = hatch(8, 4.6, .86, .1, 4)
groups = {'contours': contours, 'faces': F1 + F2 + F3, 'hatch': H1 + H2 + H3 + H4, 'last': [last]}
enc = lambda ps: [[[round(float(x) / W, 4), round(float(y) / W, 4)] for x, y in p] for p in ps]
json.dump({'aspect': H / W, **{k: enc(v) for k, v in groups.items()}}, open(os.path.join(D, 'retrato-lineas.json'), 'w'), separators=(',', ':'))
# vista previa
if os.environ.get('PREVIEW'):
    pv = np.full((H, W, 3), (220, 237, 244), np.uint8)
    for k, ps in groups.items():
        for p in ps: cv2.polylines(pv, [np.round(np.asarray(p)).astype(np.int32)], False, (28, 34, 36), 2 if k in ('contours', 'last') else 1, cv2.LINE_AA)
    cv2.imwrite(os.path.join(os.environ['PREVIEW'], 'retrato-previa.jpg'), np.concatenate([big, pv], axis=1), [cv2.IMWRITE_JPEG_QUALITY, 90])
    fc = lambda im: np.concatenate([im[100:560, 280:680], im[580:1040, 150:550]], axis=1)
    cv2.imwrite(os.path.join(os.environ['PREVIEW'], 'retrato-caras.jpg'), np.concatenate([fc(big), fc(pv)], axis=0), [cv2.IMWRITE_JPEG_QUALITY, 92])
print(len(contours) + 1, 'contornos,', len(F1), len(F2), len(F3), 'rayas de cara,', len(H1), len(H2), len(H3), len(H4), 'rayas;', os.path.getsize(os.path.join(D, 'retrato-lineas.json')) // 1024, 'KB')
