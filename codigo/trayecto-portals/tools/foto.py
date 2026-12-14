#!/usr/bin/env python3
"""Prepara la foto del arranque (assets/retrato-foto.jpg) a partir del archivo original.
El original conocido es pequeño (642 px de ancho, comprimido por WhatsApp) y en la película se ve a unos 830 px: aquí se
recorta, se amplía al doble con un filtro fino (Lanczos) y se le da un punto de nitidez, que es mejor que dejar que el
navegador la estire. No inventa detalle: con un original más grande, basta pasarlo aquí.
Uso: python3 tools/foto.py <foto original> [fila inicial del recorte]   (necesita numpy y opencv)"""
import cv2, numpy as np, os, sys
src = cv2.imread(sys.argv[1], cv2.IMREAD_GRAYSCALE); H, W = src.shape
y0 = int(sys.argv[2]) if len(sys.argv) > 2 else round(96 * W / 642); hh = round(W * 802 / 642)      # el encuadre de siempre: 642 × 802
im = src[y0:y0 + hh].astype(np.float32)
k = max(1, round(1284 / W))                                                                         # hasta unos 1284 px de ancho
if k > 1: im = cv2.resize(im, (W * k, hh * k), interpolation=cv2.INTER_LANCZOS4)
soft = cv2.GaussianBlur(im, (0, 0), 1.1 * k / 2 + .4); im = np.clip(im + .55 * (im - soft), 0, 255)   # nitidez suave, sin halos
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'retrato-foto.jpg')
cv2.imwrite(out, im.astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 94]); print(im.shape[1], 'x', im.shape[0], os.path.getsize(out), 'bytes')
