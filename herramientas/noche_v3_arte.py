"""Noche v3 — entrega A: los puños de energía maldita (fuego azul de Itadori evolucionado).

Hojas que deja en juego/arte/ (las usa herramientas/arte_juego.py; medidas en docs/noche-medidas.md):
  fuego-azul.png   4 cuadros de 12×12: llama en la mano, en bucle. Ancla: centro abajo (6, 11).
  golpe-azul.png   4 cuadros de 20×20: estallido desigual de fuego azul en cada golpe evolucionado.
  quema-azul.png   3 cuadros de 8×8: llamita sobre el monstruo que se quema. Ancla: centro abajo.
  onda-azul.png    5 cuadros de 96×64: onda de fuego de la Patada Manji evolucionada (radio 44).
                   Ancla (48, 36) = donde cae, como patada-impacto. Va en la capa del suelo.

Colores: azules del héroe (biblia §7) con contorno oscuro azul `b1` y centro casi blanco; blanco puro solo en el
primer cuadro de los golpes. Desvanecidos con tramado, nunca medias transparencias.

Uso: python3 herramientas/noche_v3_arte.py   (deja una lámina ampliada en assets/demos/noche-v3/)
"""
import math
import os
import random

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

COL = {
    '0': (20, 15, 29, 255),      # contorno K (casi negro)
    '1': (28, 58, 120, 255),     # b1 azul oscuro
    '2': (46, 106, 216, 255),    # b2
    '3': (90, 200, 240, 255),    # b3 cian
    '4': (184, 244, 255, 255),   # b4 casi blanco azulado
    'w': (252, 251, 249, 255),   # blanco puro
}


def _de_texto(filas):
    alto = len(filas)
    ancho = max(len(f) for f in filas)
    im = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c in COL:
                im.putpixel((x, y), COL[c])
    return im


def _tira(cuadros):
    w, h = cuadros[0].size
    hoja = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        hoja.alpha_composite(c, (i * w, 0))
    return hoja


# ---------------------------------------------------------------- llama de la mano (dibujada a mano, 12×12)
FUEGO = [
    [
        "............",
        "......1.....",
        ".....121....",
        ".....131....",
        "....1231....",
        "....12321...",
        "...123321...",
        "...1234321..",
        "...1234321..",
        "...1244421..",
        "....14441...",
        ".....111....",
    ],
    [
        "............",
        "....1.......",
        "....11......",
        "....121.....",
        "....1231....",
        "...12331....",
        "...123321...",
        "..12343321..",
        "..1234w321..",
        "...124421...",
        "....1441....",
        ".....111....",
    ],
    [
        ".......1....",
        "......11....",
        "......121...",
        ".....1231...",
        ".....1331...",
        "....12331...",
        "....123321..",
        "...1234321..",
        "...1234431..",
        "...1244421..",
        "....14441...",
        ".....111....",
    ],
    [
        "............",
        ".....1..1...",
        ".....1.11...",
        ".....1121...",
        "....12331...",
        "....12321...",
        "...123321...",
        "...1234321..",
        "..12344321..",
        "...124w421..",
        "....14441...",
        ".....111....",
    ],
]

QUEMA = [
    [
        "........",
        "...1....",
        "..141...",
        "..1431..",
        ".12431..",
        ".134421.",
        ".144441.",
        "..1111..",
    ],
    [
        "....1...",
        "....41..",
        "...1431.",
        "..12431.",
        ".124431.",
        ".134441.",
        ".144441.",
        "..1111..",
    ],
    [
        ".1......",
        "..1.....",
        "..141...",
        ".1431...",
        ".12431..",
        ".134421.",
        ".144441.",
        "..1111..",
    ],
]


# ---------------------------------------------------------------- golpe de fuego azul (20×20)
def _golpe(i, semilla=7):
    """Estallido desigual: lenguas de fuego que salen del punto, sin anillo ni punto al centro."""
    rnd = random.Random(semilla)
    im = Image.new('RGBA', (20, 20), (0, 0, 0, 0))
    c = 9.5
    # 7 lenguas con largos distintos (siempre las mismas en los 4 cuadros, crecen y se apagan)
    lenguas = [(a + rnd.uniform(-0.25, 0.25), rnd.uniform(0.6, 1.0)) for a in
               [k * 2 * math.pi / 7 + 0.3 for k in range(7)]]
    largo = [6.5, 8.5, 9.5, 9.5][i]
    ancho = [1.3, 1.7, 1.4, 1.0][i]
    for y in range(20):
        for x in range(20):
            dx, dy = x + 0.5 - c, y + 0.5 - c
            d = math.hypot(dx, dy)
            ang = math.atan2(dy, dx)
            mejor = 0.0
            for a, l in lenguas:
                da = math.atan2(math.sin(ang - a), math.cos(ang - a))
                L = largo * l
                if d > L:
                    continue
                # la lengua se adelgaza hacia la punta
                w = ancho * (1 - d / (L + 0.01)) + 0.6
                lado = abs(da) * d
                if lado <= w:
                    mejor = max(mejor, 1 - d / (L + 0.01))
            if d < [1.6, 2.4, 2.5, 0][i]:
                mejor = max(mejor, 0.9)
            if mejor <= 0:
                continue
            if i == 3:                       # último cuadro: brasas tramadas
                if (x + y) % 2 or mejor > 0.55:
                    continue
                col = '1' if mejor < 0.25 else '2'
            elif i == 2:
                if mejor < 0.18 and (x + y) % 2:
                    continue
                col = '1' if mejor < 0.25 else '2' if mejor < 0.5 else '3'
                if d < 2.5:
                    continue                  # el centro ya se apagó: hueco desigual
            else:
                col = '1' if mejor < 0.2 else '2' if mejor < 0.42 else '3' if mejor < 0.65 else '4'
                if i == 0 and mejor > 0.8:
                    col = 'w'
            im.putpixel((x, y), COL[col])
    return im


# ---------------------------------------------------------------- onda de la Manji evolucionada (96×64)
def _onda(i):
    im = Image.new('RGBA', (96, 64), (0, 0, 0, 0))
    cx, cy = 48, 36
    r = [12, 24, 34, 41, 44][i]
    ry = r * 0.55
    grueso = [3.0, 3.0, 2.6, 2.2, 2.2][i]
    rnd = random.Random(31)
    picos = [rnd.uniform(0.4, 1.0) for _ in range(40)]
    for y in range(64):
        for x in range(96):
            dx, dy = (x + 0.5 - cx), (y + 0.5 - cy) / 0.55
            d = math.hypot(dx, dy)
            ang = math.atan2(dy, dx)
            k = int(((ang + math.pi) / (2 * math.pi)) * 40) % 40
            # lenguas de fuego hacia arriba sobre el anillo (solo se ven bien en la mitad de atrás y los lados)
            alto = picos[k] * [3, 6, 7, 6, 4][i]
            sobre = (cy - (y + 0.5))      # cuánto sube sobre el suelo
            en_anillo = abs(d - r) <= grueso
            col = None
            if en_anillo:
                t = 1 - abs(d - r) / grueso
                col = '4' if t > 0.75 else '3' if t > 0.4 else '2'
                if abs(d - r) > grueso - 0.8:
                    col = '1'
            else:
                # llamas: pixeles por encima del anillo en la misma x
                for yy in range(1, int(alto) + 1):
                    ddy = (y + yy + 0.5 - cy) / 0.55
                    if abs(math.hypot(dx, ddy) - r) <= grueso * 0.5 and y + yy + 0.5 <= cy + ry * 0.35:
                        f = yy / (alto + 0.01)
                        col = '1' if f > 0.75 else '2' if f > 0.4 else '3'
                        break
            if col is None:
                continue
            if i == 4:                            # se apaga: tramado denso (3 de cada 4) en azul medio
                if x % 2 and y % 2:
                    continue
                col = '2' if col in '34' else '1'
            if i == 3 and col == '1' and (x + y) % 2:
                continue
            im.putpixel((x, y), COL[col])
    return im


def hojas():
    return {
        'fuego-azul.png': _tira([_de_texto(f) for f in FUEGO]),
        'golpe-azul.png': _tira([_golpe(i) for i in range(4)]),
        'quema-azul.png': _tira([_de_texto(f) for f in QUEMA]),
        'onda-azul.png': _tira([_onda(i) for i in range(5)]),
    }


def lamina(hs, ruta, z=6):
    """Lámina ampliada sobre asfalto para revisar."""
    filas = list(hs.items())
    ancho = max(h.width for _, h in filas) * z + 20
    alto = sum(h.height * z + 12 for _, h in filas) + 10
    im = Image.new('RGBA', (ancho, alto), (38, 50, 64, 255))
    y = 10
    for _, h in filas:
        g = h.resize((h.width * z, h.height * z), Image.NEAREST)
        im.alpha_composite(g, (10, y))
        y += g.height + 12
    im.save(ruta)


if __name__ == '__main__':
    hs = hojas()
    arte = os.path.join(RAIZ, 'juego', 'arte')
    for n, h in hs.items():
        h.save(os.path.join(arte, n))
        print(n, h.size)
    dem = os.path.join(RAIZ, 'assets', 'demos', 'noche-v3')
    os.makedirs(dem, exist_ok=True)
    lamina(hs, os.path.join(dem, 'A-arte-lamina.png'))
