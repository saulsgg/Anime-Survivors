"""Forma Sukuna: el héroe transformado, su aura, los zarpazos, las habilidades de la forma y el Santuario.

Medidas y anclas de cada hoja: docs/noche-medidas.md. Diseño: docs/diseno-forma.md.
La cara de la forma sale de las hojas ya aprobadas del héroe: se buscan sus ojos (el único color #582c38,
1×2 px por ojo) y encima se pintan ojos rojos, el ceño y la raya del tatuaje con el segundo ojo.
Los cuadros de espaldas (sin ojos) quedan igual.

Uso: python3 herramientas/forma_arte.py   (deja una lámina ampliada en assets/demos/)
"""
import math
import os
import random
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')


def rgba(h, a=255):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), a)


OJO = rgba('#582c38')
K = rgba('#191622')        # contorno
R = rgba('#d62b33')        # rojo vivo
RD = rgba('#a01d2b')       # rojo oscuro
RO = rgba('#5c1030')       # rojo muy oscuro (borde del aura)
CEJA = rgba('#3a2f35')
W = rgba('#fcfbf9')
PIEL = {(0xfc, 0xd2, 0xa3), (0xe7, 0x98, 0x77)}
NADA = (0, 0, 0, 0)


def _piel(p):
    return p[3] == 255 and p[:3] in PIEL


# ---------- cara de la forma ----------
def cara(im, x0, y0, cw, ch=28):
    """Pinta la cara de la forma en la celda (x0, y0) de `im`, si la celda tiene ojos."""
    ps = sorted((x, y) for y in range(y0, y0 + ch) for x in range(x0, x0 + cw) if im.getpixel((x, y)) == OJO)
    if len(ps) != 4:
        return False
    ojos = [ps[0], ps[2]]                                  # el pixel de arriba de cada ojo, de izquierda a derecha

    def pon(px, py, c):
        if _piel(im.getpixel((px, py))):
            im.putpixel((px, py), c)
    for i, (x, y) in enumerate(ojos):
        af = -1 if i == 0 else 1                           # hacia afuera de la cara
        im.putpixel((x, y), K)                             # mirada fiera: arriba negro, abajo rojo
        im.putpixel((x, y + 1), R)
        pon(x - af, y, CEJA)                               # ceño hacia adentro
        pon(x, y + 2, R)                                   # segundo ojo, abierto bajo el primero
        pon(x + af, y + 2, K)                              # raya del tatuaje a un lado de los ojos
        pon(x + af, y + 1, K)
    return True


def hoja_forma(nombre, cw):
    im = Image.open(os.path.join(ARTE, nombre + '.png')).convert('RGBA')
    for y0 in range(0, im.height, 28):
        for x0 in range(0, im.width, cw):
            cara(im, x0, y0, cw)
    return im


def hojas():
    h = {}
    h['heroe-forma.png'] = hoja_forma('heroe', 18)
    h['heroe-forma-golpes.png'] = hoja_forma('heroe-golpes', 26)
    h['heroe-forma-esquivar.png'] = hoja_forma('heroe-esquivar', 26)
    import forma_efectos
    h.update(forma_efectos.hojas())
    import conseguir_arte
    h.update(conseguir_arte.hojas())
    return h


if __name__ == '__main__':
    for archivo, hoja in hojas().items():
        print(archivo, hoja.size)
