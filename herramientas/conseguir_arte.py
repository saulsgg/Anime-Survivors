"""Arte de las 5 habilidades de Itadori por conseguir (docs/noche-medidas.md, sección «Habilidades por conseguir»).

Black Flash (destello negro con rayos y chispas rojas), golpe normal, Ráfaga (lluvia de puños, 8 direcciones),
Agarre (golpe al caer), Patada (héroe en el aire y golpe en el suelo), Sangre (destello de la punta),
sus 5 botones (mismo aro azul que los botones de Itadori) y la marca nueva (flamita azul de 11×11).
Cada pixel es opaco o vacío; colores de la paleta del juego.
"""
import math
import os
import random

from PIL import Image

import forma_efectos as F

AQUI = os.path.dirname(os.path.abspath(__file__))
ARTE = os.path.join(AQUI, '..', 'juego', 'arte')

# colores extra (los mismos del héroe y de los botones de Itadori)
EXTRA = {'B0': '#1c3a78', 'B1': '#2e6ad8', 'B2': '#5ac8f0', 'BH': '#b8f4ff',
         'P1': '#fcd2a3', 'P2': '#e79877', 'P3': '#c34d55'}
for k, v in EXTRA.items():
    F.C[k] = v
    F.RGBA[k] = (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255)
    F.INV[F.RGBA[k]] = k
F.APAGA.update({'BH': 'B2', 'B2': 'B1', 'B1': 'B0', 'B0': 'B0', 'G4': 'G3', 'G3': 'G2', 'G2': 'G1', 'G1': 'G1',
                'P1': 'P2', 'P2': 'P3', 'P3': 'RD', 'K': 'K', 'N': 'N'})
L, tira, hoja, apaga, sin_sueltos = F.L, F.tira, F.hoja, F.apaga, F.sin_sueltos


def disco(c, cx, cy, r, col, ry=None):
    ry = r if ry is None else ry
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            if ((x + 0.5 - cx) / r) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                c.p(x, y, col)


def anillo(c, cx, cy, rx, ry, grueso, colores, hueco=None):
    """Óvalo de `grueso` px; `colores` de afuera hacia adentro; `hueco(ángulo)` -> True deja un tramo vacío."""
    for y in range(int(cy - ry - 2), int(cy + ry + 3)):
        for x in range(int(cx - rx - 2), int(cx + rx + 3)):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d = math.hypot(dx, dy)
            prof = (1 - d) * min(rx, ry)   # px hacia adentro desde la orilla (aprox.)
            if prof < 0 or prof >= grueso:
                continue
            if hueco and hueco(math.atan2(dy, dx)):
                continue
            c.p(x, y, colores[min(len(colores) - 1, int(prof * len(colores) / grueso))])


def rayo(c, cx, cy, ang, r0, r1, rnd, grueso=1):
    """Rayo quebrado desde r0 hasta r1: núcleo negro con brillo rojo alrededor."""
    pts = []
    r = r0
    a = ang
    while r < r1:
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
        r += rnd.uniform(3, 5)
        a = ang + rnd.uniform(-0.28, 0.28)
    pts.append((cx + math.cos(a) * r1, cy + math.sin(a) * r1))
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if grueso else ((0, 0),):
            c.linea(x0 + ox, y0 + oy, x1 + ox, y1 + oy, 'R')
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        c.linea(x0, y0, x1, y1, 'K')
        if grueso > 1:
            c.linea(x0 + 1, y0, x1 + 1, y1, 'K')
    return pts[-1]


def estrella(c, cx, cy, r_in, r_out, puntas, col, giro=0.0, rnd=None):
    pts = []
    for i in range(puntas * 2):
        a = giro + i * math.pi / puntas
        r = r_out if i % 2 == 0 else r_in
        if rnd:
            r *= rnd.uniform(0.85, 1.15)
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    c.poli(pts, col)


def chispa(c, x, y, grande=False):
    c.p(x, y, 'W')
    if grande:
        c.p(x + 1, y, 'R3')
        c.p(x, y + 1, 'R3')
        c.p(x + 1, y + 1, 'R')
    else:
        c.p(x + 1, y, 'R')


# ---------- Black Flash: 6 cuadros de 64×64 ----------
def blackflash():
    sal = []
    cx = cy = 32
    rnd0 = random.Random(3)
    angs = [i * 2 * math.pi / 6 + rnd0.uniform(-0.3, 0.3) for i in range(6)]
    for k in range(6):
        c = L(64, 64)
        rnd = random.Random(10 + k)
        if k == 0:
            estrella(c, cx, cy, 3, 9, 4, 'K', giro=0.4)
            disco(c, cx, cy, 3.5, 'W')
            c.contorno('R')
        elif k in (1, 2):
            ro = 22 if k == 1 else 28
            estrella(c, cx, cy, ro * 0.45, ro, 9, 'K', giro=k * 0.2, rnd=random.Random(5))
            for a in angs:
                rayo(c, cx, cy, a, ro * 0.6, 30 if k == 2 else 26, rnd)
            c.contorno('R')
            # núcleo desigual y descentrado (no un aro con punto), cruzado por una esquirla negra
            estrella(c, cx + 1, cy - 1, 4 + k, 8 + k, 5, 'R', giro=0.3 + k, rnd=random.Random(40 + k))
            estrella(c, cx + 1.5, cy - 1.5, 3 + k, 6 + k, 4, 'R3', giro=0.9 + k, rnd=random.Random(50 + k))
            estrella(c, cx + 2, cy - 2, 1.5 + k * 0.5, 4 + k, 3, 'W', giro=0.2 + k)
            for o in (0, 1):
                c.linea(cx - 8 + o, cy + 6, cx + 7 + o, cy - 7, 'K')
            for i in range(10 + k * 4):
                a = rnd.random() * 2 * math.pi
                r = rnd.uniform(ro * 0.7, 30)
                chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, grande=i % 3 == 0)
        else:
            for a in angs:
                r0 = 10 + (k - 3) * 6
                rayo(c, cx, cy, a + (k - 2) * 0.05, r0 + 4, min(31, r0 + 20), rnd, grueso=0)   # centro hueco: el héroe se sigue viendo
            for i in range(16):
                a = rnd.random() * 2 * math.pi
                r = rnd.uniform(14, 31) + (k - 3) * 2
                chispa(c, cx + math.cos(a) * min(r, 31), cy + math.sin(a) * min(r, 31), grande=i % 4 == 0)
            if k >= 4:
                c.im = apaga(c.im, ralo=k == 5, fase=k)
        sal.append(sin_sueltos(c.im) if k == 5 else c.im)
    return sal


# ---------- golpe normal: 3 cuadros de 24×24 ----------
def blackflash_normal():
    sal = []
    for k in range(3):
        c = L(24, 24)
        if k == 0:
            estrella(c, 12, 12, 2.5, 8, 4, 'W', giro=0.0)
            c.contorno('K')
        elif k == 1:
            estrella(c, 12, 12, 2, 6, 4, 'G4', giro=math.pi / 4)
            disco(c, 12, 12, 2, 'W')
            for i in range(8):
                a = i * math.pi / 4 + 0.2
                c.linea(12 + math.cos(a) * 7, 12 + math.sin(a) * 7, 12 + math.cos(a) * 10, 12 + math.sin(a) * 10, 'W')
            c.contorno('K')
        else:
            for i in range(8):
                a = i * math.pi / 4 + 0.2
                c.linea(12 + math.cos(a) * 9, 12 + math.sin(a) * 9, 12 + math.cos(a) * 11, 12 + math.sin(a) * 11, 'G4')
        sal.append(c.im)
    return sal


# ---------- Ráfaga: 4 cuadros × 8 direcciones, 40×40 ----------
def puno(c, x, y):
    """Puño de 4x4 con contorno negro y nudillos marcados (x,y = esquina sup. izq. del relleno)."""
    x, y = int(round(x)), int(round(y))
    for dy in range(-1, 5):
        for dx in range(-1, 5):
            if dx in (-1, 4) and dy in (-1, 4):
                continue
            c.p(x + dx, y + dy, 'K')
    tono = ['W W W W ', 'W BHW BH', 'W W W W ', 'BHBHBHB2']
    for dy, fila in enumerate(tono):
        for dx in range(4):
            c.p(x + dx, y + dy, fila[dx * 2:dx * 2 + 2].strip())
    c.p(x - 1, y + 2, 'BH')      # pulgar que sobresale
    c.p(x - 2, y + 2, 'K')
    c.p(x - 1, y + 1, 'K')
    c.p(x - 1, y + 3, 'K')


def rafaga():
    rnd = random.Random(21)
    golpes = [[(rnd.uniform(-4, 12), (i - 1.5) * 6 + rnd.uniform(-1.5, 1.5)) for i in range(4)] for _ in range(4)]
    renglones = []
    for d in range(8):
        a = math.radians(d * 45)
        ux, uy = math.cos(a), math.sin(a)
        vx, vy = -uy, ux
        fila = []
        for k in range(4):
            c = L(40, 40)
            for i, (u, v) in enumerate(golpes[k]):
                x, y = 20 + ux * u + vx * v, 20 + uy * u + vy * v
                largo = 8 + (i % 3) * 3
                for o in (-1, 1):
                    c.linea(x + vx * o - ux * 2, y + vy * o - uy * 2, x + vx * o - ux * largo, y + vy * o - uy * largo, 'G4' if (i + (o > 0)) % 2 else 'W')
            for i, (u, v) in enumerate(golpes[k]):
                x, y = 20 + ux * u + vx * v, 20 + uy * u + vy * v
                puno(c, x - 1.5, y - 1.5)
            # chispazos al frente donde pegan
            for j in range(2):
                u, v = 15 + j, ((k * 7 + j * 11) % 15) - 7
                x, y = 20 + ux * u + vx * v, 20 + uy * u + vy * v
                for ox, oy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
                    c.p(x + ox, y + oy, 'W' if (ox, oy) == (0, 0) or (k + j) % 2 else 'BH')
            fila.append(c.im)
        renglones.append(fila)
    return renglones


# ---------- golpes en el suelo (agarre y patada) ----------
def golpe_suelo(w, h, ax, ay, radio, semilla, crater=False):
    rnd = random.Random(semilla)
    sal = []
    grietas = [(i * 2 * math.pi / 7 + rnd.uniform(-0.3, 0.3), rnd.uniform(0.45, 0.8)) for i in range(7)]
    rocas = [(rnd.uniform(0, 2 * math.pi), rnd.uniform(0.3, 0.8)) for _ in range(8)]
    polvo = [(rnd.uniform(0, 2 * math.pi), rnd.uniform(0.75, 1.0), rnd.randint(2, 3)) for _ in range(14)]
    escala = [0.25, 0.55, 0.8, 1.0, 1.0]
    for k in range(5):
        c = L(w, h)
        r = radio * escala[k]
        if crater:
            disco(c, ax, ay, radio * 0.24, 'N', radio * 0.12)
            disco(c, ax, ay - 0.5, radio * 0.18, 'K', radio * 0.08)
        # grietas
        for (a, lg) in grietas:
            x, y = ax, ay
            pasos = int(radio * lg * min(1, 0.4 + k * 0.3) / 3)
            for s in range(pasos):
                nx = x + math.cos(a + rnd.uniform(-0.4, 0.4)) * 3
                ny = y + math.sin(a + rnd.uniform(-0.4, 0.4)) * 1.5
                c.linea(x, y, nx, ny, 'K')
                x, y = nx, ny
        if k == 0:
            estrella(c, ax, ay - 3, 3, 10, 4, 'W', giro=0.0)
            disco(c, ax, ay - 3, 2.5, 'BH')
            anillo(c, ax, ay, r + 2, (r + 2) / 2, 2, ['G4', 'W'])
        elif k <= 3:
            hueco = (lambda t, k=k: (math.sin(t * 7 + k) > 0.6)) if k == 3 else None
            anillo(c, ax, ay, r, r / 2, 3 if k < 3 else 2, ['K', 'W', 'G4'] if k < 3 else ['G3', 'G4'], hueco)
            # polvo alrededor del aro
            for (a, rr, t) in polvo:
                px, py = ax + math.cos(a) * r * rr, ay + math.sin(a) * r * rr / 2 - k
                for dy in range(t):
                    for dx in range(t + 1):
                        if (dx + dy + k) % 2 == 0 or k < 3:
                            c.p(px + dx, py - dy, 'G4' if dy == t - 1 and k < 3 else 'G3')
            # rocas que saltan
            if k < 3:
                for (a, rr) in rocas:
                    px = ax + math.cos(a) * r * rr
                    py = ay + math.sin(a) * r * rr / 2 - (6 - abs(k - 1.5) * 3)
                    c.rect(int(px), int(py), int(px) + 1, int(py) + 1, 'G2')
                    c.p(px, py, 'G3')
        else:
            for (a, rr, t) in polvo:
                px, py = ax + math.cos(a) * r * rr * 1.05, ay + math.sin(a) * r * rr / 2 - 5
                for dx in range(t):
                    if (dx + int(px)) % 2 == 0:
                        c.p(px + dx, py, 'G3')
            c.im = apaga(c.im, ralo=False)
        sal.append(c.im)
    return sal


def agarre_caida():
    return golpe_suelo(64, 48, 32, 30, 28, 4)


def patada_impacto():
    return golpe_suelo(96, 64, 48, 36, 44, 9, crater=True)


# ---------- héroe en el aire (3 cuadros de 26×32, mirando a la derecha) ----------
PIERNAS = [
    # 0 despega: agachado, piernas abiertas
    (6, """
...lmmnml.lmnnl...
..lmnml....lmnml..
..lqjjl....lqjjl..
..lllll....lllll..
"""),
    # 1 arriba: encogido, rodillas al frente
    (2, """
....lmmnnnnnnnl...
....lmmnnnnnnnnl..
.....lqqjl.lqqjjl.
......llll..lllll.
"""),
    # 2 patada hacia abajo: una pierna estirada abajo y al frente
    (1, """
....lmmnmlmnnl....
....lmnl..lmnnl...
...lqjjl...lmnnl..
...llll.....lmnnl.
.............lmnl.
............lqjjl.
............lqjjl.
............lllll.
"""),
]
COL_HEROE = {'l': (0x46, 0x50, 0x7a), 'm': (0x2c, 0x29, 0x33), 'n': (0x3e, 0x3a, 0x47),
             'q': (0x31, 0x27, 0x35), 'j': (0xa0, 0x1d, 0x2b)}


def heroe_patada():
    base = Image.open(os.path.join(ARTE, 'heroe.png')).convert('RGBA').crop((0, 0, 18, 28))
    arriba = base.crop((0, 0, 18, 23))
    sal = []
    for k, (oy, piernas) in enumerate(PIERNAS):
        im = Image.new('RGBA', (26, 32), (0, 0, 0, 0))
        filas = piernas.strip('\n').split('\n')
        y0 = 32 - len(filas) - 23
        y0 = min(y0, oy + 2)
        im.alpha_composite(arriba, (4, y0))
        for y, f in enumerate(filas):
            for x, ch in enumerate(f):
                if ch in COL_HEROE:
                    im.putpixel((4 + x, y0 + 23 + y), COL_HEROE[ch] + (255,))
        if k == 2:   # rayitas de velocidad hacia arriba
            for x, l0 in ((3, 6), (22, 3), (6, 1)):
                for y in range(l0, l0 + 5):
                    if im.getpixel((x, y))[3] == 0:
                        im.putpixel((x, y), (0xb8, 0xb4, 0xbc, 255))
        sal.append(im)
    return sal


# ---------- Sangre: destello de la punta, 3 cuadros de 16×16 ----------
def sangre_punta():
    sal = []
    for k in range(3):
        c = L(16, 16)
        rnd = random.Random(70)
        puntas = [(a, l) for a, l in ((0.3, 7), (1.9, 5), (3.4, 7.5), (4.8, 4.5))]
        if k == 0:
            for a, l in puntas:
                c.linea(8, 8, 8 + math.cos(a) * l, 8 + math.sin(a) * l, 'RD')
                c.linea(8, 8, 8 + math.cos(a) * l * 0.6, 8 + math.sin(a) * l * 0.6, 'R3')
            estrella(c, 8.5, 7.5, 1.5, 3.5, 4, 'R3', giro=0.5)
            c.p(8, 8, 'W'); c.p(9, 7, 'W')
        elif k == 1:
            for a, l in puntas:
                c.linea(8 + math.cos(a) * 2, 8 + math.sin(a) * 2, 8 + math.cos(a) * (l + 1), 8 + math.sin(a) * (l + 1), 'R')
            estrella(c, 8, 8, 1, 2.5, 4, 'RD', giro=0.2)
            c.p(8, 8, 'R3')
        else:
            for i, (a, l) in enumerate(puntas):
                x, y = 8 + math.cos(a) * (l + 1.5), 8 + math.sin(a) * (l + 1.5)
                c.p(x, y, 'RD')
                if i % 2 == 0:
                    c.p(x + 1, y + 1, 'RO')
            c.p(8, 8, 'RO')
        sal.append(c.im)
    return sal


# ---------- botones: aro azul de Itadori (copiado del botón de Barrido) ----------
ICONOS = {
    'blackflash': """
.......kkk
......kwwk
.....kwwk.
....kwwk..
...kwwwkkk
..kwwwwwwk
..kkkwwwk.
....kwwk..
...kwwk...
..kwwk....
..kwk.....
..kk......
""",
    'rafaga': """
...........kkk.
..kkkkk...kwwwk
..........kwwwk
kkkkkkkk.kwwwwk
..........kwwwk
..kkkkk...kwhwk
...........kkk.
...............
...kkkk..kkk...
........kwwwk..
.kkkkkk.kwhwk..
.........kkk...
""",
    'agarre': """
...k.k.k.k...
..kwkwkwkwk..
..kwkwkwkwk..
..kwkwkwkwk..
..kwwwwwwwk.k
..kwwwwwwwkkw
..kwwwwwwwwwk
..kwwwwwwwwk.
...kwwwwwwk..
...khwwwwhk..
....kkkkkk...
""",
    'patada': """
...kkkk....
..kwwwwk...
..kwwwwk...
..kwwwwk...
..kwwwwk...
..kwwwwk...
..kwwwwwkk.
..kwwwwwwwk
..khhhhhhhk
...kkkkkkk.
k.........k
.k..kkk..k.
""",
    'sangre': """
.....k.....
....kwk....
....kwk....
...kwwwk...
...kwwwk...
..kwwwwwk..
..kwwhwwk..
.kwwwhwwwk.
.kwwwwhwwk.
.kwwwwwwwk.
..kwwwwwk..
...kkkkk...
""",
}


def _base_boton(apagado):
    b = Image.open(os.path.join(ARTE, 'boton-barrido.png')).convert('RGBA')
    b = b.crop((24, 0, 48, 24) if apagado else (0, 0, 24, 24))
    fondo = b.getpixel((12, 5))   # el relleno de adentro
    aro = {(0x19, 0x16, 0x22), (0x2e, 0x6a, 0xd8), (0x5a, 0xc8, 0xf0), (0x77, 0x7c, 0x85)}
    for y in range(24):
        for x in range(24):
            q = b.getpixel((x, y))
            if q[3] and q[:3] not in aro and math.hypot(x + 0.5 - 12, y + 0.5 - 12) < 9:
                b.putpixel((x, y), fondo)
    return b, fondo


def boton(nombre):
    celdas = []
    texto = ICONOS[nombre].strip('\n').split('\n')
    alto, ancho = len(texto), max(len(f) for f in texto)
    x0, y0 = 12 - ancho // 2, 12 - alto // 2
    for apagado in (False, True):
        b, fondo = _base_boton(apagado)
        col = {'w': (0x77, 0x7c, 0x85) if apagado else (0xfc, 0xfb, 0xf9),
               'h': (0x3e, 0x3a, 0x47) if apagado else (0xb8, 0xf4, 0xff),
               'k': (0x19, 0x16, 0x22)}
        if nombre == 'sangre' and not apagado:
            col['w'], col['h'] = (0xd6, 0x2b, 0x33), (0xfc, 0xfb, 0xf9)
        if nombre == 'blackflash' and not apagado:
            col['w'] = (0xfc, 0xfb, 0xf9)
        for y, f in enumerate(texto):
            for x, ch in enumerate(f):
                if ch in col:
                    b.putpixel((x0 + x, y0 + y), col[ch] + (255,))
        if nombre == 'blackflash' and not apagado:   # chispas rojas junto al rayo
            for (x, y) in ((x0 - 1, y0 + 2), (x0 + ancho, y0 + 8), (x0 + 1, y0 + 6)):
                b.putpixel((x, y), (0xd6, 0x2b, 0x33, 255))
        celdas.append(b)
    return tira(celdas)


# ---------- marca: flamita azul de 11×11, 2 cuadros ----------
MARCA = ["""
....a....
...aa....
...aba...
..abbaa..
.abbbba..
.abbhbba.
.abhhhba.
.cabhbac.
..ccccc..
""", """
.....a...
..a.aa...
...aba...
..abbba..
..abbbba.
.abbhbba.
.abhhhba.
.cabhbac.
..ccccc..
"""]


def marca():
    sal = []
    for t in MARCA:
        c = L(11, 11)
        F._plantilla(c, t, 1, 1, {'a': 'B2', 'b': 'BH', 'h': 'W', 'c': 'B1'})
        c.contorno('K')
        sal.append(c.im)
    return sal


def boton_blackflash():
    """Botón de la estrella dominada, 30×30 (un 25 % más grande que los de 24): aro azul con luz arriba, rayo blanco
    centrado, un arco de energía limpio (2 px que afinan a 1 px en las puntas, separado 1 px del rayo y del aro)
    y dos chispas rojas de 2 px. Celda 2 = apagado (recarga), los mismos trazos en gris."""
    texto = ICONOS['blackflash'].strip('\n').split('\n')
    alto, ancho = len(texto), max(len(f) for f in texto)
    x0, y0 = 15 - ancho // 2, 15 - alto // 2
    ini, fin, punta = 200.0, 410.0, 28.0           # el arco va de 200° (izquierda) a 50° (abajo a la derecha), pasando por arriba
    celdas = []
    for apagado in (False, True):
        K = (0x19, 0x16, 0x22)
        aro, luz, fondo = ((0x77, 0x7c, 0x85), (0x8a, 0x9c, 0xac), (0x3e, 0x3a, 0x47)) if apagado else \
            ((0x2e, 0x6a, 0xd8), (0x5a, 0xc8, 0xf0), (0x1c, 0x3a, 0x78))
        arco = (0x77, 0x7c, 0x85) if apagado else (0x5a, 0xc8, 0xf0)
        im = Image.new('RGBA', (30, 30), (0, 0, 0, 0))
        for y in range(30):
            for x in range(30):
                px, py = x + 0.5 - 15, y + 0.5 - 15
                d = math.hypot(px, py)
                if d > 15:
                    continue
                if d > 13.8:
                    col = K
                elif d > 12.5:
                    col = luz if py < -0.75 * d else aro     # luz de arriba en el aro
                else:
                    col = fondo
                    a = math.degrees(math.atan2(py, px)) % 360
                    a = a + 360 if a < ini - 1e-6 else a
                    if ini <= a <= fin:
                        borde = min(a - ini, fin - a)       # cerca de una punta, el trazo afina a 1 px
                        if (9.0 <= d < 11.0) if borde >= punta else (9.5 <= d < 10.5):
                            col = arco
                im.putpixel((x, y), col + (255,))
        col = {'w': (0x77, 0x7c, 0x85) if apagado else (0xfc, 0xfb, 0xf9), 'k': K}
        for y, f in enumerate(texto):
            for x, ch in enumerate(f):
                if ch in col:
                    im.putpixel((x0 + x, y0 + y), col[ch] + (255,))
        if not apagado:                                  # dos chispas rojas a propósito: cabeza clara, cola oscura
            for (cx, cy), (hx, hy) in (((9, 17), (8, 18)), ((17, 21), (18, 22))):
                im.putpixel((cx, cy), (0xd6, 0x2b, 0x33, 255))
                im.putpixel((hx, hy), (0xf0, 0x48, 0x48, 255))
        celdas.append(im)
    return tira(celdas)


def hojas():
    h = {
        'blackflash.png': tira(blackflash()),
        'blackflash-normal.png': tira(blackflash_normal()),
        'rafaga.png': hoja(rafaga()),
        'agarre-caida.png': tira(agarre_caida()),
        'heroe-patada.png': tira(heroe_patada()),
        'patada-impacto.png': tira(patada_impacto()),
        'sangre-punta.png': tira(sangre_punta()),
        'marca.png': tira(marca()),
    }
    for n in ICONOS:
        h['boton-' + n + '.png'] = boton(n)
    h['boton-blackflash.png'] = boton_blackflash()
    return h


if __name__ == '__main__':
    for n, im in hojas().items():
        print(n, im.size)
