"""Héroe detallado (estilo vigente): redibujo del director a partir del dibujo del dueño
(assets/aportes/heroe-original.png), más alto y delgado, con sus colores, luces y sombras.

Dos opciones de complexión para que el dueño elija:
  A: 16×29, cabeza grande (cercano a su dibujo, pero delgado y con piernas más largas).
  B: 16×30, cabeza más chica y piernas largas (más esbelto).

Cada dibujo es una cuadrícula de letras; cada letra es un color de COLORES.
Uso: python3 herramientas/heroe_detallado.py   (guarda en assets/kit/detallado/)
"""
import os
from PIL import Image

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SALIDA = os.path.join(RAIZ, 'assets', 'kit', 'detallado')

# Colores tomados del dibujo del dueño, más una luz para el uniforme (L) y otra para la capucha (o).
COLORES = {
    'K': '#191622',  # contorno
    'P': '#e68079',  # pelo
    'p': '#c34d55',  # pelo en sombra
    'h': '#fbb3a6',  # brillo del pelo
    'S': '#fcd2a3',  # piel
    's': '#e79877',  # piel en sombra
    'e': '#582c38',  # ojo
    'R': '#d62b33',  # capucha roja
    'r': '#a01d2b',  # capucha en sombra
    'N': '#3b4474',  # uniforme (un poco más claro que en su dibujo, para que no se pierda en el asfalto)
    'n': '#272b49',  # uniforme en sombra
    'L': '#6272ae',  # luz del uniforme (hombros y orillas)
    'Z': '#312735',  # zapatos
    'G': '#d9a441',  # botón dorado
}

HEROE_A = """
.........KK.....
...KK..KKPKKK...
...KPKKPPPKPKK..
.KKKPPPPPPPPPK..
.KPPhPPPPPPhpKK.
KKpPPhPPPPPPPPPK
KppPPPPPPPPpPPK.
.KppPKPKPPKPpPpK
KppKKsKsKKsKKpK.
..KKSKKSSSKKSK..
..KssSKeSSSeSK..
..KKsSSSSSSSSK..
...KKsSSSSSSK...
....KKKsSSKK....
....KrRKKKKK....
...KKrRRRRrKK...
...KLLnKKKLLK...
...KLnNNGNnLK...
...KLnNNNNnLK...
...KSsNNGNsSK...
...KsKnNNNKsK...
....KLNNKNLK....
....KLNnKNLK....
....KLnKKnLK....
...KLNnK.KNLK...
...KLnK..KnLK...
...KLnK..KnLK...
..KZZZK..KZZZK..
..KKKKK..KKKKK..
"""

HEROE_B = """
.........KK.....
....KK.KKPKK....
....KPKPPPKPKK..
..KKKPPPPPPPPK..
..KPPhPPPPPhpKK.
.KKpPPPPPPPPPPPK
.KppPKPKPPKPpPK.
..KpKKsKsKKsKpK.
...KKSKKSSKKSK..
...KKsSeSSSeSK..
...KKsSSSSSSSK..
....KKKsSSSKK...
.....KrRKKKK....
....KKrRRRRrKK..
....KLLnKKKLLK..
....KLnNNGNnLK..
....KLnNNNNnLK..
....KLnNNGNnLK..
....KSsNNNNsSK..
....KsKnNNNKsK..
.....KLNNKNLK...
.....KLNnKNLK...
.....KLNnKNLK...
.....KLnKKnLK...
....KLNnK.KNLK..
....KLnK..KnLK..
....KLnK..KnLK..
....KLnK..KnLK..
...KZZZK..KZZZK.
...KKKKK..KKKKK.
"""


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def dibuja(cuadricula):
    filas = [f for f in cuadricula.strip('\n').split('\n')]
    ancho = max(len(f) for f in filas)
    assert all(len(f) == ancho for f in filas), [len(f) for f in filas]
    im = Image.new('RGBA', (ancho, len(filas)), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c != '.':
                im.putpixel((x, y), rgb(COLORES[c]))
    return im


def heroes():
    return {'a': dibuja(HEROE_A), 'b': dibuja(HEROE_B)}


if __name__ == '__main__':
    os.makedirs(SALIDA, exist_ok=True)
    for k, im in heroes().items():
        im.save(os.path.join(SALIDA, 'heroe-%s.png' % k))
        print('heroe-%s' % k, im.size)
