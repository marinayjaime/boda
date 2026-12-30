"""La imagen que sale al compartir la web (WhatsApp y demás):  python3 tools/compartir.py <foto original>
La foto tal cual, en su blanco y negro, sin tono ni fundidos (así lo pidió Jaime). Solo se recorta a cuadrado, con las
dos caras enteras: entera es vertical, y las apps la recortarían por el centro, cortándole la cabeza a Marina.
WhatsApp guarda la vista previa por dirección: si cambia la imagen, conviene cambiarle también el nombre."""
import sys
from PIL import Image
f = Image.open(sys.argv[1]).convert('RGB'); w, h = f.size; y = round(h * .088)
f.crop((0, y, w, y + w)).save('../public/assets/marina-jaime-bn.jpg', quality=93, optimize=True)
print(f.size, '->', (w, w))
