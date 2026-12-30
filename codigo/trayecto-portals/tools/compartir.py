"""La imagen que sale al compartir la web (WhatsApp y demás): python3 tools/compartir.py  (desde trayecto-portals)
Parte de la foto del arranque (assets/retrato-foto.jpg). 1200x630, con las dos caras enteras y dentro del cuadrado
central (algunas apps recortan ahí), en la tinta sepia de la pluma y con los lados fundidos en el papel de la web.
WhatsApp guarda la vista previa por dirección: si cambia la imagen, conviene cambiarle también el nombre."""
from PIL import Image
import numpy as np
W, H, X = 1200, 630, 205                         # X: dónde empieza la foto
PAPER, INK = np.array([244, 237, 220.]), np.array([43, 37, 32.])
f = Image.open('assets/retrato-foto.jpg').convert('L').crop((0, 30, 1284, 1010))
f = f.resize((round(1284 * H / 980), H), Image.LANCZOS)
g = np.asarray(f, float)[..., None] / 255
rgb = (INK + (255 - INK) * g) * PAPER / 255
w = rgb.shape[1]; d = np.minimum(np.arange(w), w - 1 - np.arange(w)) / 80
a = np.clip(d, 0, 1); a = (a * a * (3 - 2 * a))[None, :, None]
out = np.tile(PAPER, (H, W, 1)); out[:, X:X + w] = PAPER * (1 - a) + rgb * a
Image.fromarray(out.round().clip(0, 255).astype('uint8')).save('../public/assets/compartir-marina-jaime.jpg', quality=88, optimize=True)
