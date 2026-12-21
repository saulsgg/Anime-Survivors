"""Noche v3 — entrega B: la estrella (Puño divergente → Black Flash).

Lo que ya existía se reusa: divergente-puno, divergente-espera, blackflash, blackflash-normal (destello blanco del
golpe a tiempo), boton-divergente (estrella normal) y boton-blackflash (estrella dominada).

Hojas nuevas que deja en juego/arte/ (medidas en docs/noche-medidas.md):
  divergente-eco-oscuro.png  5 cuadros de 48×48: el golpe retrasado, igual que divergente-eco pero azul oscuro
                             (energía maldita retrasada). Ancla: centro.
  bf-letras.png              2 cuadros de 156×24: letras «BLACK FLASH» inclinadas. Cuadro 0 = destello (relleno
                             blanco, 0.06 s); cuadro 1 = normal (relleno negro con orilla roja). Ancla: centro.
  anillo-dominado.png        8 cuadros de 64×64: anillo rojo y negro que se cierra (radio 28 → 6) en 0.6 s. El
                             cuadro 7 es el momento justo (blanco): ahí se presiona. Ancla: centro.
  rayo-bf.png                10×12: rayito negro con orilla roja para el contador «2/5». Ancla: centro.

Uso: python3 herramientas/noche_v3_estrella.py   (deja una lámina ampliada en assets/demos/noche-v3/)
"""
import math
import os

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')


def _c(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


K = _c('#140f1d')
R1, R2, R3 = _c('#5c1030'), _c('#b0203a'), _c('#f04848')
B1, B2, B3, B4 = _c('#1c3a78'), _c('#2e6ad8'), _c('#5ac8f0'), _c('#b8f4ff')
M1 = _c('#2e1a4a')
W = (252, 251, 249, 255)


def _tira(cuadros):
    w, h = cuadros[0].size
    hoja = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        hoja.alpha_composite(c, (i * w, 0))
    return hoja


# ---------------------------------------------------------------- segundo impacto, azul oscuro
def eco_oscuro():
    """Recolor del eco aprobado: todo baja un tono; el blanco queda como azul muy claro solo en el centro."""
    im = Image.open(os.path.join(ARTE, 'divergente-eco.png')).convert('RGBA')
    # cuadros 0-2: un escalón más oscuro (centro cian, cuerpo azul); 3-4: se quedan en azul medio con puntas cian
    # para que el final no se pierda contra el suelo
    antes = {(252, 251, 249): B3, (184, 244, 255): B3, (90, 200, 240): B2, (46, 106, 216): B1}
    despues = {(252, 251, 249): B3, (184, 244, 255): B3, (90, 200, 240): B3, (46, 106, 216): B2}
    sal = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for y in range(im.height):
        for x in range(im.width):
            p = im.getpixel((x, y))
            mapa = antes if x // 48 <= 2 else despues
            if p[3] and p[:3] in mapa:
                sal.putpixel((x, y), mapa[p[:3]])
    return sal


# ---------------------------------------------------------------- letras BLACK FLASH
LETRA = {
    'B': ["1111.", "11.11", "11.11", "1111.", "11.11", "11.11", "1111."],
    'L': ["11...", "11...", "11...", "11...", "11...", "11...", "11111"],
    'A': [".111.", "11.11", "11.11", "11111", "11.11", "11.11", "11.11"],
    'C': [".1111", "11...", "11...", "11...", "11...", "11...", ".1111"],
    'K': ["11.11", "11.11", "1111.", "111..", "1111.", "11.11", "11.11"],
    'F': ["11111", "11...", "11...", "1111.", "11...", "11...", "11..."],
    'S': [".1111", "11...", "11...", ".111.", "...11", "...11", "1111."],
    'H': ["11.11", "11.11", "11.11", "11111", "11.11", "11.11", "11.11"],
    ' ': ["...", "...", "...", "...", "...", "...", "..."],
    'E': ["11111", "11...", "11...", "1111.", "11...", "11...", "11111"],
    'V': ["11.11", "11.11", "11.11", "11.11", ".1.1.", ".111.", "..1.."],
    'O': [".111.", "11.11", "11.11", "11.11", "11.11", "11.11", ".111."],
    'U': ["11.11", "11.11", "11.11", "11.11", "11.11", "11.11", "11111"],
    'I': ["11", "11", "11", "11", "11", "11", "11"],
    'N': ["11.11", "111.1", "11111", "11.11", "11.11", "11.11", "11.11"],
    '!': ["11", "11", "11", "11", "11", "..", "11"],
    '¡': ["11", "..", "11", "11", "11", "11", "11"],
}
# acentos: (columna, fila) encima de la letra, filas -2 y -1
ACENTO = {'Ó': ('O', [])}
# acento en pixeles sueltos (no a escala): trazo inclinado de 2 px de grueso
ACENTO_PX = {'Ó': [(7, 0), (8, 0), (6, 1), (7, 1), (5, 2), (6, 2)]}


def _mascara(texto, z=2):
    return _mascara_ac(texto, z, 0)


def _mascara_ac(texto, z=2, arriba=0):
    """Letras 5×7 a escala z, inclinadas (1 px a la derecha cada 4 filas hacia arriba)."""
    ancho = sum(len(LETRA[ACENTO.get(ch, (ch,))[0]][0]) * z + 3 for ch in texto) - 3
    alto = (7 + arriba) * z
    m = set()
    x0 = 0
    for ch in texto:
        base, ac = ACENTO.get(ch, (ch, []))
        g = LETRA[base]
        for (ax, ay) in ACENTO_PX.get(ch, []):
            m.add((x0 + ax + 3, ay))
        for (fx, fy) in ac:
            for yy in range(z):
                for xx in range(z):
                    m.add((x0 + fx * z + xx + (6 - fy) // 2, (fy + arriba) * z + yy))
        for fy, fila in enumerate(g):
            for fx, v in enumerate(fila):
                if v == '1':
                    for yy in range(z):
                        for xx in range(z):
                            y = (fy + arriba) * z + yy
                            m.add((x0 + fx * z + xx + (6 - fy) // 2, y))
        x0 += len(g[0]) * z + 3
    return m, ancho + 3, alto


def bf_letras():
    m, w, h = _mascara('BLACK FLASH')
    cw, ch = 156, 24
    ox, oy = (cw - w) // 2, (ch - h) // 2
    cuadros = []
    for destello in (True, False):
        im = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))
        pon = lambda x, y, c: im.putpixel((x + ox, y + oy), c)  # noqa: E731
        # orilla exterior (2 px: roja y luego vino oscuro hacia abajo a la derecha como sombra)
        borde1 = set()
        for (x, y) in m:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (x + dx, y + dy)
                    if q not in m:
                        borde1.add(q)
        sombra = {(x + 1, y + 1) for (x, y) in borde1} | {(x + 2, y + 2) for (x, y) in m}
        for (x, y) in sombra - borde1 - m:
            pon(x, y, K)
        for (x, y) in borde1:
            pon(x, y, R1 if destello else R3)
        for (x, y) in m:
            if destello:
                pon(x, y, W)
            else:
                pon(x, y, K)
        cuadros.append(im)
    return _tira(cuadros)


# ---------------------------------------------------------------- letras ¡EVOLUCIÓN! (3 renglones de color)
def evo_letras():
    """144×28 × 3 renglones: 0 azul (básico), 1 rojo (Black Flash dominado), 2 morado (ulti)."""
    m, w, h = _mascara_ac('¡EVOLUCIÓN!', 2, 2)
    cw, ch = 144, 28
    ox, oy = (cw - w) // 2, (ch - h) // 2
    M2, M3, M4 = _c('#5a2e7a'), _c('#9050b0'), _c('#c88ae0')
    colores = [(B4, B3, B1), (W, R3, R1), (M4, M3, M1)]   # luz arriba, cuerpo, orilla
    hoja = Image.new('RGBA', (cw, ch * 3), (0, 0, 0, 0))
    for r, (luz, cuerpo, orilla) in enumerate(colores):
        borde = set()
        for (x, y) in m:
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    q = (x + dx, y + dy)
                    if q not in m:
                        borde.add(q)
        sombra = {(x + 1, y + 1) for (x, y) in borde} | {(x + 2, y + 2) for (x, y) in m}
        pon = lambda x, y, c: hoja.putpixel((x + ox, y + oy + r * ch), c)  # noqa: E731
        for (x, y) in sombra - borde - m:
            pon(x, y, K)
        for (x, y) in borde:
            pon(x, y, orilla)
        for (x, y) in m:
            pon(x, y, luz if y < 2 * 2 + 2 or y < 3 else cuerpo)   # solo un brillo arriba (y el acento)
    return hoja


# ---------------------------------------------------------------- anillo del Black Flash dominado
def anillo_dominado():
    cuadros = []
    radios = [28, 24, 20, 16.5, 13, 10, 8, 6]
    for i, r in enumerate(radios):
        im = Image.new('RGBA', (64, 64), (0, 0, 0, 0))
        ultimo = i == len(radios) - 1
        for y in range(64):
            for x in range(64):
                dx, dy = x + 0.5 - 32, y + 0.5 - 32
                d = math.hypot(dx, dy)
                ang = math.atan2(dy, dx)
                t = d - r
                if ultimo:
                    if abs(t) <= 1.0:
                        im.putpixel((x, y), W)
                    elif abs(t) <= 2.0:
                        im.putpixel((x, y), R3)
                    elif t > 2 and t <= 5 and (x + y) % 2 == 0 and abs(math.sin(ang * 4)) > 0.9:
                        im.putpixel((x, y), R3)       # 4 chispitas hacia afuera: ¡ahora!
                    continue
                if -1.6 <= t < -0.6:
                    im.putpixel((x, y), K)           # orilla negra por dentro
                elif -0.6 <= t <= 0.6:
                    im.putpixel((x, y), R3)          # rojo vivo al centro
                elif 0.6 < t <= 1.6:
                    im.putpixel((x, y), R2)          # rojo sombra por fuera
                elif 1.6 < t <= 2.6 and abs(math.sin(ang * 4 + i * 0.5)) > 0.92:
                    im.putpixel((x, y), K)           # 4 púas negras que giran despacio
        cuadros.append(im)
    return _tira(cuadros)


# ---------------------------------------------------------------- rayito del contador
RAYO = [
    "......rrrr",
    ".....rKKr.",
    "....rKKr..",
    "...rKKr...",
    "..rKKrrrr.",
    ".rKKKKKKr.",
    ".rrrrKKr..",
    "....rKKr..",
    "...rKKr...",
    "...rKr....",
    "..rKr.....",
    "..rr......",
]


def rayo():
    im = Image.new('RGBA', (10, 12), (0, 0, 0, 0))
    for y, f in enumerate(RAYO):
        for x, c in enumerate(f):
            if c == 'r':
                im.putpixel((x, y), R3)
            elif c == 'K':
                im.putpixel((x, y), K)
    return im


def hojas():
    return {
        'divergente-eco-oscuro.png': eco_oscuro(),
        'bf-letras.png': bf_letras(),
        'anillo-dominado.png': anillo_dominado(),
        'rayo-bf.png': rayo(),
        'evo-letras.png': evo_letras(),
    }


def lamina(hs, ruta, z=5):
    filas = list(hs.values())
    ancho = min(max(h.width for h in filas) * z + 20, 2600)
    alto = sum(h.height * z + 12 for h in filas) + 10
    im = Image.new('RGBA', (ancho, alto), (38, 50, 64, 255))
    y = 10
    for h in filas:
        g = h.resize((h.width * z, h.height * z), Image.NEAREST)
        im.alpha_composite(g, (10, y))
        y += g.height + 12
    im.save(ruta)


if __name__ == '__main__':
    hs = hojas()
    for n, h in hs.items():
        h.save(os.path.join(ARTE, n))
        print(n, h.size)
    dem = os.path.join(RAIZ, 'assets', 'demos', 'noche-v3')
    os.makedirs(dem, exist_ok=True)
    lamina(hs, os.path.join(dem, 'B-arte-lamina.png'))
