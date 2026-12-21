"""Pulido E5 (noche v3): altar, barrera, dedos y esquiva.

Redibuja hojas que ya existen, con LAS MISMAS medidas, cuadros y anclas (el código del juego no cambia).
Va al final de herramientas/arte_juego.py, así que estas hojas reemplazan a las de noche_v3_ulti.py,
objetos_arte.py, forma_efectos.py, golpes.py y forma_arte.py.

  altar.png               2 cuadros de 32×32, ancla (16, 31)     0 = con dedo, 1 = vacío
  barrera.png             4 cuadros de 64×56, ancla (32, 53)     en bucle (0.12 s)
  barrera-cae.png         6 cuadros de 64×56, ancla (32, 53)     una vez (0.08 s)
  objeto-dedo.png         1 cuadro de 12×12                      el dedo en el suelo
  boton-dedos.png         2 cuadros de 24×24                     listo / gris
  heroe-esquivar.png      3 cuadros de 26×28                     0 = pose, 1 = estela fresca, 2 = estela vieja
  heroe-forma-esquivar.png  igual, con la cara de la forma y estelas rojas

Qué se arregló:
- Altar: piedra gris azulada igual que el asfalto (se perdía en el mapa) y un dedo de 2 renglones que no se leía.
  Ahora es piedra tibia con luz arriba, escalones, una cuerda sagrada (shimenawa) con sus papeles en zigzag,
  velas y un cojín morado con el dedo momificado encima (uña negra, nudillos y la tira de papel del sello).
- Barrera: el sello del frente era un círculo con rayos parejos (se leía como mira) y el morado lleno se
  confundía con los monstruos. Ahora es una cortina de tinta oscura: orilla negra, brillo morado solo arriba a la
  izquierda, más tupida en las orillas y casi vacía en medio (se ve el altar), tinta que escurre hacia abajo,
  un papel sello (ofuda) arriba que aletea y la cuerda sagrada en la base.
- Barrera que cae: era una caja que bajaba plana. Ahora: cuadro de golpe (la cúpula se enciende, se raja y el
  papel se rompe), se parte en vidrios oscuros que salen y caen, rebotan en el suelo y se deshacen en tramado.
- Dedo en el suelo y botón: el mismo dedo momificado del altar (antes eran un palito café y un hueso blanco).
- Esquiva: la pose era igual a estar parado. Ahora se inclina hacia adelante y abre la zancada. Las estelas eran
  un tablero azul sin forma; ahora son la silueta del héroe con orilla clara (fresca) y orilla tramada (vieja).
  En la forma Sukuna las estelas son rojo oscuro (antes azules).

Uso: python3 herramientas/pulido_e5_arte.py [carpeta]   (deja las hojas para revisar)
"""
import math
import os
import random
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')

COL = {
    'K': '#140f1d',                                                  # contorno
    '1': '#363144', '2': '#585061', '3': '#7a6c66', '4': '#ad9e93', '5': '#e7dfc7',   # piedra tibia
    'm': '#2e1a4a', 'M': '#5a2e7a', 'n': '#9050b0', 'N': '#c88ae0',  # morado (cojín y barrera)
    'o': '#ffd860', 'O': '#f09030', 'y': '#fff1b8',                  # oro y llama
    'x': '#3a2f35', 'f': '#6e3a3a', 'g': '#b56a5a', 'h': '#e8a888',  # dedo momificado
    'u': '#2c2933', 'U': '#777c85',                                  # uña negra y su brillo
    't': '#c89058', 'j': '#7a5030', 'i': '#d8a868',                  # cuerda sagrada
    'w': '#f4efe6', 'v': '#c8d0d8', 'r': '#b0203a', 'R': '#f04848', 'q': '#5c1030',   # papel y tinta roja
    'b1': '#1c3a78', 'b2': '#2e6ad8', 'b3': '#5ac8f0', 'b4': '#b8f4ff',               # azules del héroe
    'RD': '#a01d2b', 'RO': '#5c1030', 'R3': '#f04848',                                 # rojos de la forma
    'G2': '#3e3a47', 'G3': '#777c85', 'G4': '#b8b4bc',                                                  # grises del botón apagado
    'BR': '#d62b33',                                                                   # aro del botón de la forma
}
RGBA = {k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255) for k, v in COL.items()}
V4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]


# ---------------------------------------------------------------- lienzo
class L:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = {}

    def p(self, x, y, c):
        x, y = int(math.floor(x)), int(math.floor(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            if c is None:
                self.px.pop((x, y), None)
            else:
                self.px[(x, y)] = c

    def g(self, x, y):
        return self.px.get((x, y))

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.p(x, y, c)

    def contorno(self, color='K', solo=None):
        nuevos = set()
        for (x, y), c in list(self.px.items()):
            if solo and c not in solo:
                continue
            for dx, dy in V4:
                q = (x + dx, y + dy)
                if q not in self.px and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    nuevos.add(q)
        for q in nuevos:
            self.px[q] = color

    def sin_sueltos(self, colores=None):
        for (x, y), c in list(self.px.items()):
            if colores and c not in colores:
                continue
            if not any((x + dx, y + dy) in self.px for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
                del self.px[(x, y)]

    def encima(self, otro, ox=0, oy=0):
        for (x, y), c in otro.px.items():
            self.p(x + ox, y + oy, c)

    def imagen(self):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for (x, y), c in self.px.items():
            im.putpixel((x, y), RGBA[c])
        return im


def tira(cuadros):
    w, h = cuadros[0].size
    t = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        t.alpha_composite(c, (i * w, 0))
    return t


def plantilla(c, texto, x0, y0):
    for y, f in enumerate(texto.strip('\n').split('\n')):
        for x, ch in enumerate(f):
            if ch != '.':
                c.p(x0 + x, y0 + y, ch)


# ---------------------------------------------------------------- altar (32×32, ancla (16, 31))
def _cuerda(c, x0, x1, y, caida, fase=0):
    """Cuerda sagrada torcida de 2 px, que cuelga `caida` px en medio."""
    for x in range(x0, x1 + 1):
        k = (x - x0) / max(1, x1 - x0)
        yy = y + round(caida * math.sin(math.pi * k))
        tor = (x + fase) % 3                         # torcida: vetas en diagonal
        c.p(x, yy, 'iti'[tor] if tor != 2 else 'j')
        c.p(x, yy + 1, 'tjt'[tor])
        c.p(x, yy - 1, 'K')
        c.p(x, yy + 2, 'K')
    return [(x, y + round(caida * math.sin(math.pi * (x - x0) / max(1, x1 - x0)))) for x in range(x0, x1 + 1)]


SHIDE = ["w.", "wv", ".v", "wv", "w."]           # papel en zigzag que cuelga de la cuerda


def _shide(c, x, y, lado=0, largo=5):
    p = L(c.w, c.h)
    for yy, f in enumerate(SHIDE[:largo]):
        for xx, ch in enumerate(f):
            if ch != '.':
                p.p(x + xx + (lado if yy >= 3 else 0), y + yy, ch)
    p.contorno('K')
    c.encima(p)


def _vela(c, x, y):
    """Vela de 2 px con llama (la base queda en y)."""
    v = L(c.w, c.h)
    v.rect(x, y - 3, x, y, 'w')
    v.rect(x + 1, y - 3, x + 1, y, 'v')
    v.contorno('K')
    c.encima(v)
    c.p(x, y - 4, 'O')
    c.p(x + 1, y - 4, 'o')
    c.p(x, y - 5, 'o')
    c.p(x + 1, y - 5, 'y')
    c.p(x + 1, y - 6, 'o')


def altar():
    cuadros = []
    for lleno in (True, False):
        c = L(32, 32)
        # base ancha
        b = L(32, 32)
        b.rect(1, 27, 30, 30, '2')
        b.rect(1, 27, 30, 27, '4')
        b.rect(1, 30, 30, 30, '1')
        for x in (4, 9, 17, 23, 27):
            b.p(x, 27, '5')
        for x, y in ((6, 28), (7, 29), (21, 29), (22, 28), (26, 29)):   # grietas y desgaste
            b.p(x, y, '1')
        b.p(30, 27, '3')
        b.contorno('K')
        c.encima(b)
        # escalón
        e = L(32, 32)
        e.rect(6, 24, 25, 26, '3')
        e.rect(6, 24, 25, 24, '4')
        e.rect(6, 26, 25, 26, '2')
        e.rect(25, 24, 25, 26, '2')
        for x in (8, 14, 19):
            e.p(x, 24, '5')
        e.p(11, 25, '2')
        e.p(20, 26, '1')
        e.contorno('K')
        c.encima(e)
        # pedestal
        p = L(32, 32)
        p.rect(9, 13, 22, 22, '3')
        p.rect(9, 13, 22, 13, '4')
        p.rect(9, 14, 9, 22, '4')
        p.rect(21, 14, 22, 22, '2')
        p.rect(9, 22, 22, 22, '2')
        for x in (11, 15, 18):
            p.p(x, 13, '5')
        # tablero hundido al frente: sombra arriba, luz abajo
        p.rect(12, 19, 19, 21, '2')
        p.rect(12, 19, 19, 19, '1')
        p.rect(12, 21, 19, 21, '4')
        p.contorno('K')
        c.encima(p)
        # cuerda sagrada y sus papeles
        _cuerda(c, 8, 23, 15, 1.4)
        _shide(c, 10, 16, largo=5)                        # dos papeles, separados y de distinto largo
        _shide(c, 19, 17, largo=3)                        # (tres parejos se leían como dientes)
        # velas sobre la base
        _vela(c, 2, 26)
        _vela(c, 28, 26)
        # cojín morado con borlas de oro
        k = L(32, 32)
        k.rect(10, 9, 21, 12, 'M')
        k.rect(10, 9, 21, 9, 'n')
        k.rect(10, 12, 21, 12, 'm')
        k.p(11, 9, 'N')
        k.p(12, 9, 'N')
        for q in ((10, 9), (21, 9), (10, 12), (21, 12)):
            k.p(*q, None)
        if not lleno:                                     # hundido donde estaba el dedo
            k.rect(12, 10, 19, 10, 'm')
            k.rect(13, 9, 18, 9, 'M')
        k.contorno('K')
        c.encima(k)
        for x in (10, 21):
            c.p(x, 13, 'o')
            c.p(x, 14, 'O')
        if lleno:
            plantilla(c, DEDO_ALTAR, 9, 4)
        cuadros.append(c.imagen())
    return tira(cuadros)


# Dedo dibujado a mano, en diagonal: uña clara (hueso) en la punta, un pliegue oscuro en el nudillo a media altura
# y el corte de la base claro con 2 px de rojo. Sin parches oscuros arriba (se leía como chocolate o cerradura).
DEDO_12 = """
.........KK.
........KhgK
.......Kh55K
......Khg5fK
.....KhggfK.
....KxxgfK..
....KhxxfK..
...KhggfK...
..KhggfxK...
.KhggfxK....
.KrhhfK.....
..KKKK......
"""

DEDO_24 = """
...........KKK..
..........KhggK.
.........Kh55fK.
.........K5h5fK.
........KhhggfK.
.......KhgggfK..
.......KxxggfK..
......KhgxxfK...
.....KhhgggfK...
.....KhgggfxK...
....KhggffxK....
...KhhggfxK.....
...KhgggfxK.....
...KrhhrfK......
....KKKKK.......
"""


DEDO_ALTAR = """
........KKKKK.
.KKKKKKKhgg55K
KrhgghxhggfhgK
KhggfgxgfffxK.
KgfffxxfxxK...
.KKKKKKKKK....
"""


def objeto_dedo():
    c = L(12, 12)
    plantilla(c, DEDO_12, 0, 0)
    return c.imagen()


def boton_dedos():
    import forma_efectos as FE
    sal = []
    for gris in (False, True):
        c = FE.aro(24, 1.3, 'h' if gris else 'R', 'g' if gris else 'RO')
        d = L(24, 24)
        plantilla(d, DEDO_24, 3, 4)                      # un poco a la izquierda y arriba: no queda al centro exacto
        if gris:
            grises = {'5': 'G4', 'h': 'G3', 'g': 'G3', 'f': 'G2', 'r': 'G2', 'x': 'G2', 'K': 'K'}
            d.px = {q: grises.get(col, col) for q, col in d.px.items()}
        im = c.im.copy()
        im.alpha_composite(d.imagen())
        sal.append(im)
    return tira(sal)


# ---------------------------------------------------------------- barrera (64×56, ancla (32, 53))
CX, BASE, RX, RY, RB = 32.0, 53.0, 29.0, 45.0, 2.6     # centro, suelo, radios de la cúpula y de su pie


def _d_cupula(x, y):
    """Distancia normalizada al centro de la cúpula (1 = orilla). Abajo del suelo, el pie aplastado."""
    dx = (x + 0.5 - CX) / RX
    dy = (y + 0.5 - BASE) / (RY if y + 0.5 <= BASE else RB)
    return math.hypot(dx, dy), dx, dy


def _mascara_cupula():
    return {(x, y) for y in range(56) for x in range(64) if _d_cupula(x, y)[0] <= 1}


def _orilla(m):
    """Pixeles de la máscara que tocan afuera (la orilla de 1 px)."""
    return {q for q in m if any((q[0] + dx, q[1] + dy) not in m for dx, dy in V4)}


OFUDA = [   # papel sello: blanco con tinta roja (letras), sombra azulada a la derecha
    "wwwwv",
    "wrrrv",
    "wwrwv",
    "wrrrv",
    "wwrwv",
    "wrwrv",
    "wwrwv",
    "wwwwv",
    "wwwwv",
]


def _ofuda(c, x0, y0, aleteo, roto=None):
    """Papel sello pegado arriba de la cúpula; la mitad de abajo aletea (aleteo = -2 a 2).
    roto = (sep, baja): el papel se rompe a lo alto en dos mitades que se separan."""
    p = L(c.w, c.h)
    for y, f in enumerate(OFUDA):
        for x, ch in enumerate(f):
            ox, oy = 0, 0
            if y >= len(OFUDA) - 2:
                ox = aleteo
            elif y >= 4:
                ox = (aleteo + (1 if aleteo > 0 else 0)) // 2     # media hoja se dobla 1 px antes que la punta
            if roto is not None:
                sep, baja = roto
                mitad = -1 if x + (y % 2) < 3 else 1                     # corte en zigzag
                ox, oy = mitad * sep, baja + (2 if mitad > 0 else 0) * (sep > 0)
            p.p(x0 + x + ox, y0 + y + oy, ch)
    p.contorno('K')
    c.encima(p)


def _cupula(i):
    c = L(64, 56)
    m = _mascara_cupula()
    orilla = _orilla(m)
    segunda = _orilla(m - orilla)
    tercera = _orilla(m - orilla - segunda)
    for (x, y) in m:
        d, dx, dy = _d_cupula(x, y)
        ang = math.atan2(dy, dx)                                      # -pi/2 = arriba
        luz = -math.cos(ang + math.pi * 0.70)                         # 1 = arriba a la izquierda
        if (x, y) in orilla:
            c.p(x, y, 'K')
            continue
        if (x, y) in segunda:                                         # filo de 1 px: morado con luz arriba-izq.
            if luz > 0.80:
                # brillo que corre por el filo (cambia con el cuadro)
                c.p(x, y, 'N' if (int((ang + 3.2) * 9) - i * 2) % 8 < 2 else 'n')
            elif luz > 0.2:
                c.p(x, y, 'n' if (x + y) % 2 else 'M')
            elif y + 0.5 > BASE:
                c.p(x, y, 'm')
            else:
                c.p(x, y, 'M')
            continue
        if (x, y) in tercera and y + 0.5 <= BASE:                     # segundo filo, tramado
            if (x + y) % 2 == 0:
                c.p(x, y, 'n' if luz > 0.5 else 'M')
            else:
                c.p(x, y, 'm')
            continue
        # adentro: tinta más tupida cerca de la orilla, rala en medio (se ve el altar, pero se nota el velo)
        if d > 0.88:
            if (x + y) % 2 == 0:
                c.p(x, y, 'M' if luz > 0.5 and d > 0.93 else 'm')
        elif d > 0.74:
            if (x + y) % 2 == 0 and ((x - y) % 4 == 0 or d > 0.82):
                c.p(x, y, 'm')
        elif (x + y) % 2 == 0 and (x - y) % 4 == 0 and ((x + 0.5 - 32) / 15) ** 2 + ((y + 0.5 - 39) / 15) ** 2 > 1:
            c.p(x, y, 'm')                                            # velo ralo; alrededor del altar se abre
        if y + 0.5 > BASE - 1.5 and (x + y) % 2 == 0:                  # pie de la cúpula en el suelo
            c.p(x, y, 'm')
    # tinta que escurre hacia abajo por la cortina (baja 2 px por cuadro, ciclo de 8)
    rnd = random.Random(7)
    for x in range(5, 60, 4):
        x2 = x + rnd.choice((0, 1))
        off = rnd.randrange(8)
        largo = rnd.choice((2, 3, 3, 4))
        for y in range(0, 52):
            if (x2, y) not in m or (x2, y) in orilla or (x2, y) in segunda or (x2, y) in tercera:
                continue
            k = (y - 2 * i + off) % 8
            if k < largo:
                c.p(x2, y, 'n' if k == largo - 1 and _d_cupula(x2, y)[0] > 0.5 else 'M')
    # papel sello arriba, aleteando
    _ofuda(c, 30, 10, (0, 2, 0, -2)[i])
    # cuerda sagrada tendida en el suelo, por delante del pie de la cúpula
    _cuerda(c, 3, 60, 51, 2.4)
    return c


def barrera():
    return tira([_cupula(i).imagen() for i in range(4)])


def _vidrios():
    """Parte la cúpula en pedazos (Voronoi con semilla fija). Devuelve (pedazos, grietas)."""
    m = _mascara_cupula()
    rnd = random.Random(11)
    semillas = []
    while len(semillas) < 20:
        q = (rnd.uniform(4, 60), rnd.uniform(8, 54))
        if (int(q[0]), int(q[1])) in m and all(math.hypot(q[0] - a, q[1] - b) > 8 for a, b in semillas):
            semillas.append(q)
    dueno = {}
    for (x, y) in m:
        ds = sorted((math.hypot(x + 0.5 - a, (y + 0.5 - b) * 1.15), k) for k, (a, b) in enumerate(semillas))
        dueno[(x, y)] = ds[0][1] if ds[1][0] - ds[0][0] > 0.9 else -1      # -1 = grieta
    grietas = {q for q, k in dueno.items() if k < 0}
    pedazos = []
    for k, s in enumerate(semillas):
        px = {q for q, d in dueno.items() if d == k}
        if px:
            pedazos.append((s, px))
    return pedazos, grietas


def _pinta_vidrio(c, px, ox, oy, k, orilla):
    """Un pedazo de la cúpula: filo claro arriba a la izquierda, filo oscuro abajo a la derecha y la misma
    tinta rala de la cúpula por dentro (no se vuelve un bloque lleno: se sigue viendo el altar)."""
    for (x, y) in px:
        X, Y = x + ox, y + oy
        arr = (x, y - 1) not in px or (x - 1, y) not in px
        aba = (x, y + 1) not in px or (x + 1, y) not in px
        if k == 5:                                                   # al final solo quedan motas que se apagan
            if (X + Y) % 2 == 0:
                c.p(X, Y, 'M' if arr else 'm')
        elif (x, y) in orilla or aba:
            c.p(X, Y, 'K')
        elif arr:
            c.p(X, Y, 'N' if k <= 2 and (x + y) % 3 == 0 else 'n')
        elif (x + y) % 2 == 0 and (x - y) % 4 == 0:
            c.p(X, Y, 'M' if k <= 2 else 'm')


def _erosiona(px, veces):
    for _ in range(veces):
        px = {q for q in px if sum((q[0] + dx, q[1] + dy) in px for dx, dy in V4) >= 3}
    return px


def barrera_cae():
    pedazos, grietas = _vidrios()
    m = _mascara_cupula()
    orilla = _orilla(m)
    sal = []
    # 0: golpe. La cúpula se enciende de golpe, se raja por todos lados y el papel se rompe.
    c = L(64, 56)
    for (x, y) in m:
        d = _d_cupula(x, y)[0]
        if (x, y) in orilla:
            c.p(x, y, 'K')
        elif (x, y) in grietas:
            c.p(x, y, 'w' if math.hypot(x - 32, y - 14) < 16 else 'N')
        elif d > 0.86:
            c.p(x, y, 'N' if (x + y) % 2 else 'n')
        elif (x + y) % 2 == 0:
            c.p(x, y, 'n' if d > 0.6 else 'M')
    _ofuda(c, 30, 10, 0, roto=(1, 0))
    _cuerda(c, 3, 60, 51, 2.4)
    sal.append(c)
    # 1-5: los vidrios salen hacia afuera, caen, pegan en el suelo y se deshacen
    for k in range(1, 6):
        c = L(64, 56)
        T = k / 5
        # charco de tinta que queda en el suelo
        if k >= 2:
            ch = L(64, 56)
            rx, ry = 16 + 12 * T, 1.6 + 1.0 * T
            for y in range(48, 56):
                for x in range(64):
                    if ((x + 0.5 - 32) / rx) ** 2 + ((y + 0.5 - 53.5) / ry) ** 2 <= 1:
                        if k < 5 or (x + y) % 2 == 0:
                            ch.p(x, y, 'm' if k < 4 or (x + y) % 2 == 0 else 'M')
            if k < 4:
                ch.contorno('K')
            c.encima(ch)
        # cuerda: se corta en medio y se va quemando
        if k <= 4:
            cu = L(64, 56)
            _cuerda(cu, 3, 60, 51, 2.4)
            corte = 3 + 3 * k
            for q in list(cu.px):
                if abs(q[0] - 31.5) < corte or (k >= 3 and (q[0] + q[1] + k) % 2) or (k == 4 and q[0] % 3):
                    del cu.px[q]
            c.encima(cu)
        for (sx, sy), px in pedazos:
            dx, dy = sx - CX, sy - 44
            dl = math.hypot(dx, dy) or 1
            ox = dx / dl * (3 + 10 * T)
            oy = dy / dl * (2 + 4 * T) + 36 * T * T
            fondo = max(y for _, y in px)
            oy = min(oy, 55 - fondo)                                  # pega en el suelo y se queda ahí
            p = _erosiona(px, (0, 0, 0, 1, 3, 4)[k])
            _pinta_vidrio(c, p, round(ox), round(oy), k, orilla)
        # papel sello: las dos mitades se separan y caen meciéndose
        if k <= 3:
            _ofuda(c, 30, 10, 0, roto=(1 + 2 * k, 2 + 5 * k * k // 2))
        c.sin_sueltos()
        sal.append(c)
    return tira([s.imagen() for s in sal])


# ---------------------------------------------------------------- esquiva (3 cuadros de 26×28)
PIERNAS_ESQ = [   # filas 23 a 27 de la pose: pierna de atrás estirada, la de adelante doblada con la rodilla al frente
    ".........lmmaaaaaml.......",
    "......lllmmnmlmnnnnl......",
    "....lljmml......lnnjjl....",
    "...ljool........ljjjool...",
    "...lllll.........llllll...",
]
PIERNA_COL = {'l': (0x46, 0x50, 0x7a), 'm': (0x2c, 0x29, 0x33), 'n': (0x3e, 0x3a, 0x47), 'a': (0x19, 0x16, 0x22),
              'j': (0xa0, 0x1d, 0x2b), 'o': (0xb8, 0xb4, 0xbc)}
ORILLAS_HEROE = {(0x19, 0x16, 0x22), (0x46, 0x50, 0x7a)}


def _pose_esquiva():
    """Parte de la pose de golpes.py (la misma cara, pelo y ropa) y la vuelve un salto hacia adelante:
    cabeza 3 px adelante y pecho 2 px, el brazo de atrás se queda atrás y el de adelante se adelanta (los dos
    separados del cuerpo), la pierna de atrás estirada y la de adelante doblada con la rodilla al frente."""
    import golpes
    vieja = golpes.heroe_esquivar().crop((0, 0, 26, 28)).convert('RGBA')
    im = Image.new('RGBA', (26, 28), (0, 0, 0, 0))

    def mueve(x, y):
        if y <= 15:
            return 3                                     # cabeza y cuello
        if x <= 8 and 17 <= y <= 22:                     # brazo de atrás: el hombro sigue al pecho, la mano se queda
            return 1 if y <= 19 else 0
        if x >= 18 and 17 <= y <= 22:                    # brazo de adelante: se va al frente
            return 2 if y <= 18 else (3 if y == 19 else 4)
        return 2                                         # pecho
    for y in range(23):
        for x in range(26):
            p = vieja.getpixel((x, y))
            if p[3]:
                im.putpixel((x + mueve(x, y), y), p)
    for y, fila in enumerate(PIERNAS_ESQ):
        for x, ch in enumerate(fila):
            if ch != '.':
                im.putpixel((x, 23 + y), PIERNA_COL[ch] + (255,))
    # orilla nueva donde los brazos se separaron del cuerpo
    llenos = {(x, y) for y in range(28) for x in range(26) if im.getpixel((x, y))[3]}
    for y in range(17, 23):
        for x in range(26):
            if (x, y) in llenos:
                continue
            for dx in (-1, 1):
                q = (x + dx, y)
                if q in llenos and im.getpixel(q)[:3] not in ORILLAS_HEROE:
                    im.putpixel((x, y), (0x19, 0x16, 0x22, 255))
                    break
    return im


def _estelas(pose, fresca, vieja):
    """Estela fresca: silueta con orilla clara y frente más claro, por dentro tramada.
    Estela vieja: solo la orilla, tramada, y unos puntos por dentro."""
    S = {(x, y) for y in range(28) for x in range(26) if pose.getpixel((x, y))[3]}
    orilla = {q for q in S if any((q[0] + dx, q[1] + dy) not in S for dx, dy in V4)}
    a, b = L(26, 28), L(26, 28)
    for (x, y) in S:
        if (x, y) in orilla:
            frente = (x + 1, y) not in S
            a.p(x, y, fresca[2] if frente else fresca[1])
            if (x + y) % 2 == 0:
                b.p(x, y, vieja[1])
        else:
            if (x + y) % 2 == 0:
                a.p(x, y, fresca[0])
            if (x + y) % 2 == 0 and (x - y) % 4 == 0:
                b.p(x, y, vieja[0])
    return a.imagen(), b.imagen()


def heroe_esquivar(forma=False):
    pose = _pose_esquiva()
    if forma:
        import forma_arte
        forma_arte.cara(pose, 0, 0, 26)
        fr, vi = _estelas(pose, ('RO', 'R3', 'R3'), ('RO', 'RD'))   # orilla clara: se lee en el suelo oscuro
    else:
        fr, vi = _estelas(pose, ('b2', 'b3', 'b4'), ('b1', 'b2'))
    return tira([pose, fr, vi])


def hojas():
    return {
        'altar.png': altar(),
        'barrera.png': barrera(),
        'barrera-cae.png': barrera_cae(),
        'objeto-dedo.png': objeto_dedo(),
        'boton-dedos.png': boton_dedos(),
        'heroe-esquivar.png': heroe_esquivar(),
        'heroe-forma-esquivar.png': heroe_esquivar(forma=True),
    }


if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(sal, exist_ok=True)
    for n, h in hojas().items():
        h.save(os.path.join(sal, n))
        print(n, h.size)
