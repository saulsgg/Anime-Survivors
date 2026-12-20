"""Mapa de Shibuya REDIBUJADO pixel por pixel (no es la imagen del dueño encogida).

Se basa en `assets/aportes/mapa-shibuya-referencia.webp`: mismo cruce destruido, mismos elementos y colores,
pero cada pieza se dibuja directo al tamaño de pixel del juego, con pocos colores y bordes nítidos.

Piezas (el juego arma con ellas una ciudad sin fin, ver juego/juego.js):
  - manzana    116×116  acera con bordillo, losas, guía táctil, manchas, grietas
  - tramo      140×116  calle entre dos manzanas (paso de cebra o rayas); acostado sirve para la otra dirección
  - cruce      140×140  asfalto abierto con grietas, charcos de energía, parches, coladera
Cada pieza se puede voltear (y las cuadradas también girar) sin que se note el corte.

Salida: una sola hoja `juego/arte/suelo.png` (las medidas y cuentas van iguales en juego/juego.js).
"""
import math
import os
import random

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')

MANZANA = 116
CALLE = 140
PASO = MANZANA + CALLE      # 256: cada cuánto se repite la cuadrícula


def c(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


# ---------- colores (los del mapa del dueño, ya apagados como se aprobó) ----------
NEGRO = c('#0b0e16')
A0, A1, A2, A3, A4 = c('#171b24'), c('#1b2029'), c('#1f242d'), c('#242932'), c('#2a2f38')   # asfalto
R0, R1, R2 = c('#232831'), c('#282d37'), c('#2e333d')                                         # parches
P0, P1, P2, P3, P4 = c('#42474f'), c('#565b64'), c('#6c7179'), c('#777c85'), c('#868b94')     # pintura
L0, L1, L2, L3 = c('#262a33'), c('#2b3039'), c('#30353f'), c('#383c46')                       # losas
JUNTA = c('#141820')
B0, B1, B2 = c('#3d414a'), c('#4d525b'), c('#5d626b')                                         # bordillo
T0, T1, T2 = c('#30343c'), c('#474b54'), c('#5f646d')                                         # guía táctil
M0, M1, M2 = c('#25252a'), c('#2e2d2c'), c('#383632')                                         # mancha de tierra
G0, G1, G2 = c('#33203a'), c('#7a2a5a'), c('#b03c74')                                         # brillo de grieta
U0, U1, U2, U3 = c('#231f2b'), c('#2b2433'), c('#372a3d'), c('#462f4a')                       # charco rosa
V0, V1, V2, V3 = c('#1c2231'), c('#222a3b'), c('#29324a'), c('#343b58')                       # charco azul
SR1, SR2 = c('#d08ad0'), c('#f0b8d8')
SA1, SA2 = c('#7884c8'), c('#b8c4f0')
H0, H1, H2 = c('#12151c'), c('#30333b'), c('#3f434c')                                         # hierro


class Lienzo:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.p = [[A2] * w for _ in range(h)]

    def pon(self, x, y, col):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.p[y][x] = col

    def ve(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.p[y][x]
        return None

    def imagen(self):
        im = Image.new('RGB', (self.w, self.h))
        im.putdata([px for fila in self.p for px in fila])
        return im


# ---------- asfalto ----------
def asfalto(L, rng):
    """Asfalto limpio: un tono plano, zonas grandes apenas más oscuras o claras y piedritas sueltas
    (marcas de 1 a 3 pixeles puestas con calma, no grano de televisión)."""
    w, h = L.w, L.h
    paso = 22
    gw, gh = w // paso + 2, h // paso + 2
    malla = [[rng.random() for _ in range(gw)] for _ in range(gh)]
    for y in range(h):
        for x in range(w):
            fx, fy = x / paso, y / paso
            ix, iy = int(fx), int(fy)
            tx, ty = fx - ix, fy - iy
            v = (malla[iy][ix] * (1 - tx) + malla[iy][ix + 1] * tx) * (1 - ty) + \
                (malla[iy + 1][ix] * (1 - tx) + malla[iy + 1][ix + 1] * tx) * ty
            orilla = min(x, y, w - 1 - x, h - 1 - y)
            v = 0.5 + (v - 0.5) * min(1.0, orilla / 14)     # en las orillas todas las piezas son iguales
            if v < 0.29:
                col = A1
            elif v < 0.315:
                col = A1 if (x + y) % 2 else A2              # orilla de la zona, tramada
            elif v > 0.75:
                col = A3
            elif v > 0.725:
                col = A3 if (x + y) % 2 else A2
            else:
                col = A2
            L.pon(x, y, col)
    formas = ([(0, 0)], [(0, 0)], [(0, 0), (1, 0)], [(0, 0), (0, 1)], [(0, 0), (1, 0), (1, 1)], [(0, 0), (1, 1)])
    for _ in range(int(w * h * 0.02)):
        x, y = rng.randrange(w), rng.randrange(h)
        base = L.ve(x, y)
        if base == A1:
            col = rng.choice((A0, A2))
        elif base == A3:
            col = rng.choice((A2, A4))
        else:
            col = rng.choice((A1, A1, A3, A3, A0, A4))
        for (i, j) in rng.choice(formas):
            L.pon(x + i, y + j, col)


# ---------- formas sueltas ----------
def mancha_forma(rng, cx, cy, n, r1, r2, ancho=1.0):
    """Conjunto de pixeles: varios círculos encimados (forma irregular de charco o mancha)."""
    pts = set()
    for _ in range(n):
        ox = rng.uniform(-r2, r2) * ancho
        oy = rng.uniform(-r2, r2) * 0.7
        r = rng.uniform(r1, r2)
        for y in range(int(cy + oy - r) - 1, int(cy + oy + r) + 2):
            for x in range(int(cx + ox - r * ancho) - 1, int(cx + ox + r * ancho) + 2):
                if ((x - cx - ox) / ancho) ** 2 + (y - cy - oy) ** 2 <= r * r:
                    pts.add((x, y))
    return pts


def adentro(pts, veces):
    """Quita la orilla `veces` veces."""
    for _ in range(veces):
        pts = {(x, y) for (x, y) in pts
               if (x + 1, y) in pts and (x - 1, y) in pts and (x, y + 1) in pts and (x, y - 1) in pts}
    return pts


def recta(x0, y0, x1, y1):
    """Pixeles de una recta (sin huecos)."""
    pts = []
    dx, dy = abs(x1 - x0), -abs(y1 - y0)
    sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
    e = dx + dy
    while True:
        pts.append((x0, y0))
        if x0 == x1 and y0 == y1:
            return pts
        e2 = 2 * e
        if e2 >= dy:
            e += dy
            x0 += sx
        if e2 <= dx:
            e += dx
            y0 += sy


def grieta(L, rng, x, y, ang, largo, grosor=2, brillo=False, ramas=2, rompe=None, limite=None):
    """Grieta como las del dibujo del dueño: tronco quebrado de 2 px que se adelgaza, con ramas finas.
    `brillo`: un tramo del tronco lleva energía maldita (rosa). `rompe`: colores de pintura que descascara."""
    lim = limite or (2, 2, L.w - 3, L.h - 3)
    pend = [(float(x), float(y), ang, float(largo), grosor, 0)]
    oscuros, brillos = [], []
    while pend:
        x, y, rumbo, largo, gro, nivel = pend.pop()
        if largo < 3:
            continue
        rec, lado, vivo = 0, rng.choice((-1, 1)), True
        b0 = largo * rng.uniform(0.1, 0.25)
        b1 = b0 + largo * rng.uniform(0.35, 0.5)
        while rec < largo and vivo:
            if rng.random() < 0.7:
                lado = -lado
            a = rumbo + lado * rng.uniform(0.3, 0.8)
            seg = rng.uniform(3, 8)
            x1, y1 = x + math.cos(a) * seg, y + math.sin(a) * seg
            vx, vy = (1, 0) if abs(math.sin(a)) > abs(math.cos(a)) else (0, 1)
            for (px, py) in recta(round(x), round(y), round(x1), round(y1))[1:]:
                if not (lim[0] <= px <= lim[2] and lim[1] <= py <= lim[3]):
                    vivo = False
                    break
                t = rec / largo
                grueso = gro == 2 and t < 0.6
                if brillo and nivel == 0 and b0 <= rec < b1:
                    brillos.append((px, py))
                    oscuros.append((px + vx, py + vy, NEGRO))
                else:
                    oscuros.append((px, py, A0 if (not grueso and t > 0.78) else NEGRO))
                    if grueso:
                        oscuros.append((px + vx, py + vy, NEGRO))
                rec += 1
                if rec >= largo:
                    break
            x, y = x1, y1
            if vivo and nivel < 2 and ramas > 0 and 0.15 < rec / largo < 0.8 and rng.random() < 0.55:
                ramas -= 1
                pend.append((x, y, rumbo + rng.choice((-1, 1)) * rng.uniform(0.7, 1.2),
                             (largo - rec) * rng.uniform(0.5, 0.9), 1, nivel + 1))
    if rompe:
        for (px, py, _) in oscuros:
            for ax, ay in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if L.ve(px + ax, py + ay) in rompe and rng.random() < 0.1:
                    L.pon(px + ax, py + ay, A2)
    for (px, py, col) in oscuros:
        L.pon(px, py, col)
    for k, (px, py) in enumerate(brillos):
        L.pon(px, py, G2 if k % 5 == 2 else G1)
    for (px, py) in brillos:                         # halo morado oscuro junto al brillo
        for ax, ay in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            v = L.ve(px + ax, py + ay)
            if v is not None and v not in (G1, G2, NEGRO) and (px + py + ax) % 3:
                L.pon(px + ax, py + ay, G0)


def charco(L, rng, cx, cy, azul=False, tam=1.0):
    """Charco de energía como en el dibujo del dueño: mancha oscura de orilla irregular, un corazón
    pequeño que apenas brilla y unas rayitas de luz."""
    t0, t1, t2, t3 = (V0, V1, V2, V3) if azul else (U0, U1, U2, U3)
    s1, s2 = (SA1, SA2) if azul else (SR1, SR2)
    forma = mancha_forma(rng, cx, cy, rng.randint(5, 7), 5 * tam, 9.5 * tam, ancho=1.4)
    for _ in range(rng.randint(2, 3)):               # gotas pegadas a la orilla
        a = rng.uniform(0, math.tau)
        r = rng.uniform(12, 16) * tam
        forma |= mancha_forma(rng, cx + math.cos(a) * r * 1.4, cy + math.sin(a) * r * 0.8, 2, 1.5, 3.2)
    forma = {(x, y) for (x, y) in forma if 3 <= x < L.w - 3 and 3 <= y < L.h - 3}
    d1 = adentro(forma, 2)
    kx, ky = cx + rng.uniform(-3, 3) * tam, cy + rng.uniform(-2, 2) * tam
    nucleo = mancha_forma(rng, kx, ky, 4, 3.5 * tam, 6 * tam, ancho=1.3) & adentro(forma, 3)
    n2 = adentro(nucleo, 2)
    borde_n = nucleo - adentro(nucleo, 1)
    for (x, y) in forma:
        if (x, y) in n2:
            col = t3
        elif (x, y) in nucleo:
            col = t2 if (x, y) not in borde_n or (x + y) % 2 else t1
        elif (x, y) in d1:
            col = t1
        else:
            col = t0
        L.pon(x, y, col)
    centro = sorted(nucleo)
    for k in range(rng.randint(3, 5) + int(tam * 2)):
        if not centro:
            break
        x, y = rng.choice(centro)
        L.pon(x, y, s2 if k % 3 == 0 else s1)
        if k % 2 and (x + 1, y) in nucleo:
            L.pon(x + 1, y, s1)


def parche(L, rng, x, y, w, h, tramado=False):
    """Parche de asfalto reparado: cuadro plano apenas más claro, con una esquina mordida y contorno gastado."""
    corte = {rng.randrange(4): rng.randint(2, 4)}
    if rng.random() < 0.5:
        corte[rng.randrange(4)] = rng.randint(2, 3)

    def dentro(i, j):
        if not (0 <= i < w and 0 <= j < h):
            return False
        for esq, n in corte.items():
            ei = i if esq in (0, 2) else w - 1 - i
            ej = j if esq in (0, 1) else h - 1 - j
            if ei + ej < n:
                return False
        return True

    hueco = rng.randrange(2 * (w + h))               # dónde se borró el contorno
    tx, ty = rng.choice((3, w // 2 - 2)), rng.choice((3, h // 2 - 1))
    for j in range(h):
        for i in range(w):
            if not dentro(i, j):
                continue
            orilla = not (dentro(i - 1, j) and dentro(i + 1, j) and dentro(i, j - 1) and dentro(i, j + 1))
            if orilla:
                pos = i + j if (j == 0 or i == w - 1) else 2 * (w + h) - i - j
                if (pos - hueco) % (w + h) < 5:
                    continue
                col = A0
            elif tramado and tx <= i < tx + w // 2 - 2 and ty <= j < ty + h // 2 - 2:
                col = R2 if (i + j) % 2 else R0
            else:
                col = R1
            L.pon(x + i, y + j, col)
    for _ in range(max(1, w * h // 160)):             # piedritas del parche
        i, j = rng.randint(2, w - 4), rng.randint(2, h - 3)
        col = rng.choice((R0, R2))
        L.pon(x + i, y + j, col)
        if rng.random() < 0.5:
            L.pon(x + i + 1, y + j, col)


def coladera(L, cx, cy):
    """Tapa redonda de 17 px."""
    for y in range(-8, 9):
        for x in range(-8, 9):
            d = math.hypot(x, y)
            if d > 8.4:
                continue
            if d > 7.4:
                col = H0
            elif d > 6.2:
                col = H2
            elif d > 5.3:
                col = H0
            else:
                col = H2 if (x % 3 == 0 and y % 3 == 0) else H1
                if (abs(x) == abs(y)) and d < 5:
                    col = H0 if d > 1 else H2
            L.pon(cx + x, cy + y, col)


def rejilla(L, x, y, acostada=False):
    """Rejilla de desagüe de 9×18 (o 18×9)."""
    w, h = (18, 9) if acostada else (9, 18)
    for j in range(h):
        for i in range(w):
            orilla = i in (0, w - 1) or j in (0, h - 1)
            if orilla:
                col = H0
            elif i in (1, w - 2) or j in (1, h - 2):
                col = H2
            else:
                k = i if acostada else j
                col = H0 if k % 2 == 0 else H1
            L.pon(x + i, y + j, col)


def escombro(L, rng, x, y):
    """Pedacito de concreto suelto (1 a 3 pixeles claros)."""
    forma = rng.choice([[(0, 0), (1, 0)], [(0, 0), (0, 1)], [(0, 0)], [(0, 0), (1, 0), (1, 1)]])
    col = rng.choice((B0, B0, B1))
    for (i, j) in forma:
        L.pon(x + i, y + j, col)


# ---------- pintura ----------
def pinta_raya(L, rng, x, y, w, h, mellas=3, gastes=1):
    """Raya de pintura: color plano, con muescas en las orillas y alguna zona a medio borrar (tramada)."""
    quita, medio = set(), set()
    for _ in range(mellas):
        n, lado = rng.randint(2, 4), rng.randrange(4)
        if (lado < 2) == (h >= w):                    # muesca en una orilla larga
            largo_, ancho_ = (h, w) if h >= w else (w, h)
            pos = rng.randint(1, max(1, largo_ - n - 1))
            lejos = rng.random() < 0.5
            for k in range(n):
                for d in range(2 if (0 < k < n - 1 and ancho_ > 4 and rng.random() < 0.6) else 1):
                    a = ancho_ - 1 - d if lejos else d
                    quita.add((a, pos + k) if h >= w else (pos + k, a))
        else:                                         # punta comida
            largo_, ancho_ = (h, w) if h >= w else (w, h)
            a0 = rng.randint(0, max(0, ancho_ - 3))
            fin = rng.random() < 0.5
            for k in range(min(3, ancho_)):
                for d in range(rng.randint(1, 2)):
                    b = largo_ - 1 - d if fin else d
                    quita.add((a0 + k, b) if h >= w else (b, a0 + k))
    for _ in range(gastes):
        if h >= w:
            hx, hy = rng.choice((-1, w)), rng.randint(3, h - 4)
        else:
            hx, hy = rng.randint(3, w - 4), rng.choice((-1, h))
        hr = rng.uniform(3.0, 5.5)
        ox, oy = (0, rng.choice((-3, 3))) if h >= w else (rng.choice((-3, 3)), 0)
        for j in range(h):
            for i in range(w):
                if math.hypot(i - hx, j - hy) < hr or math.hypot(i - hx, j - hy - oy) < hr - 1.5 \
                        or math.hypot(i - hx - ox, j - hy) < hr - 1.5:
                    (quita if (i + j) % 2 else medio).add((i, j))
    for j in range(h):
        for i in range(w):
            if (i, j) in quita:
                continue
            L.pon(x + i, y + j, P1 if (i, j) in medio else P2)
    for _ in range(max(1, w * h // 110)):             # desgaste: marquitas apenas más oscuras o claras
        i, j = rng.randint(1, max(1, w - 2)), rng.randint(1, max(1, h - 2))
        if L.ve(x + i, y + j) == P2:
            col = rng.choice((P1, P3, P3))
            L.pon(x + i, y + j, col)
            if rng.random() < 0.5 and L.ve(x + i, y + j + 1) == P2 and h > w:
                L.pon(x + i, y + j + 1, col)


def tramado_raya(L, x, y, w, h):
    """Pedazo de raya a medio borrar (ajedrezado), como en el dibujo del dueño."""
    for j in range(h):
        for i in range(w):
            L.pon(x + i, y + j, P2 if (i + j) % 2 else A1)


def linea(L, rng, x, y, w, h, corte=True):
    """Raya de carril de 3 px, con muescas y, a veces, un pedazo borrado."""
    largo_ = max(w, h)
    pinta_raya(L, rng, x, y, w, h, mellas=max(2, largo_ // 14), gastes=0)
    if corte and largo_ > 30 and rng.random() < 0.6:
        p, n = rng.randint(6, largo_ - 12), rng.randint(3, 5)
        for k in range(n):
            for d in range(min(w, h)):
                px, py = (x + d, y + p + k) if h >= w else (x + p + k, y + d)
                L.pon(px, py, A2 if (k + d) % 2 or k in (0, n - 1) else P1)


# ---------- manzana (acera) ----------
def dist_adentro(x, y, lado, r):
    """Qué tan adentro del cuadro de esquinas redondas está el pixel (negativo: afuera)."""
    m = lado / 2
    qx, qy = abs(x + 0.5 - m) - (m - r), abs(y + 0.5 - m) - (m - r)
    afuera = math.hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r
    return -afuera


def losa_tactil(L, x, y, clase):
    """Losa de guía para ciegos de 10×10: 'p' puntos, 'h' barras acostadas, 'v' barras paradas."""
    for j in range(10):
        for i in range(10):
            if i in (0, 9) or j in (0, 9):
                col = T0
            elif clase == 'p':
                col = T2 if (i % 3 == 2 and j % 3 == 2) else T1
            else:
                k, m = (j, i) if clase == 'h' else (i, j)
                col = T2 if k in (2, 3, 6, 7) and 2 <= m <= 7 else T1
            L.pon(x + i, y + j, col)


# Formas de la guía táctil (casillas de 10 px dentro de la acera). La primera es la del dibujo del dueño.
TACTIL = [
    [(8, j, 'p') for j in range(3, 8)] + [(i, 8, 'p') for i in range(2, 9)] + [(1, j, 'p') for j in range(5, 9)]
    + [(5, 5, 'h'), (6, 5, 'h'), (4, 6, 'v')],
    [(1, j, 'p') for j in range(3, 9)] + [(i, 8, 'p') for i in range(2, 7)] + [(3, 6, 'h'), (4, 6, 'h'), (5, 6, 'p')],
    [(i, 1, 'p') for i in range(2, 9)] + [(8, j, 'p') for j in range(2, 5)] + [(5, 3, 'v'), (5, 4, 'v'), (6, 3, 'p')],
    [(i, 6, 'p') for i in range(5, 9)] + [(i, 8, 'p') for i in range(5, 9)] + [(5, 7, 'p'), (8, 7, 'p'),
                                                                               (6, 7, 'h'), (7, 7, 'h')],
    [(i, 5, 'p') for i in range(1, 9)] + [(0, 5, 'v'), (9, 5, 'v')],
    [(1, 1, 'p'), (1, 2, 'p'), (1, 3, 'p'), (2, 1, 'p'), (3, 1, 'p'), (2, 2, 'h')]
    + [(8, 8, 'p'), (7, 8, 'p'), (6, 8, 'p'), (8, 7, 'p'), (8, 6, 'p'), (7, 7, 'v')],
    [(4, j, 'p') for j in range(1, 9)] + [(i, 4, 'p') for i in range(5, 9)] + [(4, 0, 'h'), (9, 4, 'v'), (5, 5, 'h')],
]

MANZANAS = [
    dict(s=11, tactil=0, tierra=True, rota=False, tapa=False),
    dict(s=12, tactil=1, tierra=False, rota=True, tapa=False),
    dict(s=13, tactil=2, tierra=False, rota=False, tapa=True),
    dict(s=14, tactil=3, tierra=True, rota=False, tapa=True),
    dict(s=15, tactil=4, tierra=False, rota=False, tapa=False),
    dict(s=16, tactil=5, tierra=True, rota=True, tapa=False),
    dict(s=17, tactil=6, tierra=False, rota=False, tapa=False),
    dict(s=18, tactil=None, tierra=True, rota=True, tapa=True),
]

MAS_OSCURO = {L3: L1, L2: L0, L1: L0, L0: A1, M1: M0, M0: A1}


def manzana(rec):
    rng = random.Random(rec['s'])
    N, O = MANZANA, 6                            # O: donde empiezan las losas (5×5 de 20 px con junta de 1)
    L = Lienzo(N, N)
    asfalto(L, rng)
    tonos = (L1, L1, L1, L2, L2, L2, L0, L3)
    tono = [[rng.choice(tonos) for _ in range(5)] for _ in range(5)]
    clase = [['lisa'] * 5 for _ in range(5)]
    for _ in range(rng.randint(2, 4)):
        clase[rng.randrange(5)][rng.randrange(5)] = 'rombo'
    cafes = []
    if rec['tierra']:
        tx, ty = rng.randrange(4), rng.randrange(5)
        cafes = [(tx, ty), (tx + 1, ty)][:rng.randint(1, 2)]
        for (cx_, cy_) in cafes:
            tono[cy_][cx_], clase[cy_][cx_] = M0, 'lisa'
    une_der, une_aba = set(), set()               # losas dobles (sin junta entre ellas)
    for _ in range(rng.randint(2, 3)):
        tx, ty = rng.randrange(4), rng.randrange(4)
        if rng.random() < 0.5:
            une_der.add((tx, ty))
            tono[ty][tx + 1], clase[ty][tx + 1] = tono[ty][tx], clase[ty][tx]
        else:
            une_aba.add((tx, ty))
            tono[ty + 1][tx], clase[ty + 1][tx] = tono[ty][tx], clase[ty][tx]

    def losa(tx, ty, x, y):
        base = tono[ty][tx]
        if clase[ty][tx] == 'rombo':
            return base if (x + y) % 2 else MAS_OSCURO[base]
        return base

    for y in range(N):
        for x in range(N):
            d = dist_adentro(x, y, N, 10)
            if d < 0:
                continue
            if d < 1:
                col = NEGRO
            elif d < 2:
                col = B2
            elif d < 4:
                col = B1
            elif d < 5:
                col = B0
            elif d < 6:
                col = JUNTA
            else:
                tx, sx = divmod(x - O, 21)
                ty, sy = divmod(y - O, 21)
                if sx == 20 and sy == 20:
                    col = JUNTA
                elif sx == 20:
                    col = losa(tx, ty, x, y) if (tx, ty) in une_der else JUNTA
                elif sy == 20:
                    col = losa(tx, ty, x, y) if (tx, ty) in une_aba else JUNTA
                else:
                    col = losa(tx, ty, x, y)
            L.pon(x, y, col)
    # juntas del bordillo, alineadas con las de las losas
    for k in range(4):
        q = O + 20 + 21 * k
        for t in range(1, 5):
            for (x, y) in ((q, t), (q, N - 1 - t), (t, q), (N - 1 - t, q)):
                L.pon(x, y, T0)

    # desportilladuras: de una junta sale una esquinita rota
    for ty in range(5):
        for tx in range(5):
            x0, y0 = O + tx * 21, O + ty * 21
            if rng.random() < 0.55:
                lado = rng.randrange(4)
                p = rng.randint(3, 15)
                pts = {0: [(p, 0), (p + 1, 0), (p, 1)], 1: [(p, 19), (p + 1, 19), (p + 1, 18)],
                       2: [(0, p), (0, p + 1), (1, p)], 3: [(19, p), (19, p + 1), (18, p + 1)]}[lado]
                for (i, j) in pts[:rng.randint(2, 3)]:
                    L.pon(x0 + i, y0 + j, JUNTA)
            if rng.random() < 0.3:                # rayón fino dentro de la losa
                i, j, n = rng.randint(3, 10), rng.randint(3, 12), rng.randint(4, 7)
                sx = rng.choice((-1, 1))
                for k in range(n):
                    px, py = x0 + (i + k if sx > 0 else 16 - i - k), y0 + j + (k * 2) // 3
                    if L.ve(px, py) in MAS_OSCURO:
                        L.pon(px, py, MAS_OSCURO[L.ve(px, py)])

    guia = TACTIL[rec['tactil']] if rec['tactil'] is not None else []
    ocupadas = [(8 + 10 * i + 5, 8 + 10 * j + 5) for (i, j, _) in guia]

    def libre(radio):
        """Un lugar de la acera lejos de la guía táctil."""
        mejor, mejor_d = None, -1
        for _ in range(40):
            x, y = rng.randint(22, N - 23), rng.randint(22, N - 23)
            d = min([math.hypot(x - ox, y - oy) for ox, oy in ocupadas] or [99])
            if d > mejor_d:
                mejor, mejor_d = (x, y), d
            if d > radio + 8:
                break
        ocupadas.append(mejor)
        return mejor

    # mancha de tierra sobre las losas cafés
    if rec['tierra']:
        tx, ty = cafes[0]
        cx, cy = O + tx * 21 + rng.randint(12, 26), O + ty * 21 + rng.randint(6, 16)
        forma = mancha_forma(rng, cx, cy, rng.randint(3, 5), 4, 9, ancho=1.3)
        dentro = adentro(forma, 1)
        for (x, y) in forma:
            if not (8 <= x < N - 8 and 8 <= y < N - 8) or L.ve(x, y) == JUNTA:
                continue
            L.pon(x, y, M1 if (x, y) in dentro else M0)
        for _ in range(6):
            x, y = cx + rng.randint(-9, 9), cy + rng.randint(-6, 6)
            if L.ve(x, y) == M1:
                L.pon(x, y, M2)
                L.pon(x + 1, y, M2)
        ocupadas.append((cx, cy))

    # losa reventada: concreto rugoso más claro, con el hueco oscuro (y energía) por un lado
    if rec['rota']:
        cx, cy = libre(14)
        forma = mancha_forma(rng, cx, cy, 8, 6, 9, ancho=1.2)
        forma = {(x, y) for (x, y) in forma if 9 <= x < N - 9 and 9 <= y < N - 9}
        a1, a2 = adentro(forma, 1), adentro(forma, 2)
        vx, vy = rng.choice(((-1, 1), (1, 1), (-1, -1), (1, -1)))
        for (x, y) in forma:
            lado = (x - cx) * vx + (y - cy) * vy
            if (x, y) in a2:
                col = L3 if (x + y) % 2 else L1
            elif lado > 2:
                col = NEGRO if (x, y) not in a1 else (G1 if (x + y) % 4 else G2) if lado > 10 else NEGRO
            elif (x, y) in a1:
                col = L3
            else:
                col = JUNTA
            L.pon(x, y, col)
        for _ in range(5):
            escombro(L, rng, cx + rng.randint(-15, 15), cy + rng.randint(-12, 12))
        grieta(L, rng, cx + vx * 8, cy + vy * 6, math.atan2(vy, vx) + rng.uniform(-0.5, 0.5), rng.randint(18, 30),
               grosor=1, ramas=2, limite=(8, 8, N - 9, N - 9))

    # grietas finas de la acera
    for _ in range(rng.randint(2, 3)):
        grieta(L, rng, rng.randint(18, N - 19), rng.randint(18, N - 19), rng.uniform(0, math.tau),
               rng.randint(14, 30), grosor=1, ramas=2, limite=(8, 8, N - 9, N - 9))

    for (i, j, cl) in guia:
        losa_tactil(L, 8 + 10 * i, 8 + 10 * j, cl)

    if rec['tapa']:
        x, y = libre(6)
        for j in range(-4, 5):
            for i in range(-4, 5):
                d = math.hypot(i, j)
                if d < 4.4:
                    L.pon(x + i, y + j, H0 if d > 3.4 else H2 if d > 2.4 else H1)
    for _ in range(rng.randint(3, 5)):
        escombro(L, rng, rng.randint(10, N - 12), rng.randint(10, N - 12))
    return L


# ---------- tramo de calle (entre dos manzanas; la calle corre de arriba a abajo) ----------
TRAMOS = [
    dict(s=21, tipo='cebra', y0=33, parche=False, charco=None, brillo=True, tapa=False),
    dict(s=22, tipo='cebra', y0=61, parche=True, charco=None, brillo=False, tapa=False),
    dict(s=23, tipo='cebra', y0=60, parche=False, charco='rosa', brillo=False, tapa=True),
    dict(s=24, tipo='cebra', y0=36, parche=True, charco=None, brillo=False, tapa=False),
    dict(s=25, tipo='cebra', y0=62, parche=True, charco=None, brillo=True, tapa=False),
    dict(s=26, tipo='cebra', y0=58, parche=False, charco=None, brillo=False, tapa=True),
    dict(s=31, tipo='rayas', parche=True, charco='azul', brillo=False, tapa=False),
    dict(s=32, tipo='rayas', parche=False, charco=None, brillo=True, tapa=True),
]


def tramo(rec):
    rng = random.Random(rec['s'])
    W, Hh = CALLE, MANZANA
    L = Lienzo(W, Hh)
    asfalto(L, rng)
    pintura = (P0, P1, P2, P3, P4)
    if rec['tipo'] == 'cebra':
        y0, largo = rec['y0'], 50
        arriba = y0 > 50                          # el paso queda pegado al cruce y arriba hay calle libre
        if arriba:
            # rayas de orilla junto a las aceras y lo que haya en la calle libre
            linea(L, rng, 5, 3, 3, y0 - 9)
            linea(L, rng, W - 8, 3, 3, y0 - 9)
            if rec['parche']:
                parche(L, rng, rng.randint(20, 70), rng.randint(8, 18), rng.randint(24, 40), rng.randint(18, 28),
                       tramado=rng.random() < 0.5)
            if rec['tapa']:
                coladera(L, rng.randint(40, 100), rng.randint(16, 36))
            if rec['charco']:
                charco(L, rng, rng.randint(40, 100), rng.randint(20, 34), azul=rec['charco'] == 'azul', tam=0.9)
            rejilla(L, rng.choice((11, W - 20)), rng.randint(6, 24))
        else:
            if rec['parche']:
                parche(L, rng, rng.randint(20, 80), y0 + largo + 5, rng.randint(22, 36), rng.randint(14, 20),
                       tramado=rng.random() < 0.5)
            rejilla(L, rng.choice((2, W - 20)), rng.choice((6, Hh - 15)), acostada=True)
        for k in range(8):
            pinta_raya(L, rng, 6 + k * 17, y0, 9, largo, mellas=rng.randint(2, 4), gastes=rng.choice((0, 1, 1, 2)))
        k = rng.randrange(8)
        tramado_raya(L, 6 + k * 17, y0 + rng.choice((0, 20, 40)), 9, 10)
        # grietas que cruzan el paso (una grande y una o dos finas)
        grieta(L, rng, rng.randint(20, W - 20), y0 + rng.randint(8, largo - 8), rng.choice((0.3, 2.8, -0.3, 3.4)),
               rng.randint(40, 62), grosor=2, brillo=rec['brillo'], ramas=3, rompe=pintura)
        for _ in range(rng.randint(2, 3)):
            grieta(L, rng, rng.randint(12, W - 12), y0 + rng.randint(4, largo - 4), rng.uniform(0, math.tau),
                   rng.randint(16, 30), grosor=1, ramas=2, rompe=pintura)
        if arriba:
            grieta(L, rng, rng.randint(24, W - 24), rng.randint(10, 40), rng.uniform(0, math.tau),
                   rng.randint(20, 34), grosor=1, ramas=2)
    else:
        # sin paso de cebra: rayas de carril en forma de H, como en la esquina del dibujo del dueño
        linea(L, rng, 24, 3, 3, Hh - 6)
        linea(L, rng, W - 27, 3, 3, Hh - 6)
        yb = rng.randint(40, 76)
        linea(L, rng, 27, yb, W - 54, 3, corte=False)
        libre_y = rng.randint(10, 22) if yb > 58 else rng.randint(yb + 10, 84)
        if rec['parche']:
            parche(L, rng, rng.randint(36, 66), libre_y, rng.randint(22, 34), rng.randint(16, 22),
                   tramado=rng.random() < 0.5)
        if rec['tapa']:
            coladera(L, rng.randint(50, 90), libre_y + 10)
        if rec['charco']:
            otro_y = rng.randint(yb + 16, 96) if yb <= 58 else rng.randint(16, yb - 16)
            charco(L, rng, rng.randint(50, 90), otro_y if rec['parche'] else libre_y + 8,
                   azul=rec['charco'] == 'azul', tam=1.0)
        grieta(L, rng, rng.randint(30, W - 30), rng.randint(20, Hh - 20), rng.uniform(0, math.tau),
               rng.randint(40, 60), grosor=2, brillo=rec['brillo'], ramas=3, rompe=pintura)
        grieta(L, rng, rng.randint(12, W - 12), rng.randint(12, Hh - 12), rng.uniform(0, math.tau),
               rng.randint(18, 30), grosor=1, ramas=2, rompe=pintura)
        rejilla(L, rng.choice((2, W - 11)), rng.randint(10, 80))
    for _ in range(rng.randint(3, 5)):
        escombro(L, rng, rng.randint(6, W - 8), rng.randint(6, Hh - 8))
    return L


# ---------- cruce ----------
CRUCES = [
    dict(s=41, parches=2, rosa=1.3, azul=0, brillo=True, grietas=2, tapa=False),
    dict(s=42, parches=1, rosa=0, azul=1.4, brillo=False, grietas=2, tapa=True),
    dict(s=43, parches=3, rosa=0, azul=0, brillo=True, grietas=1, tapa=True),
    dict(s=44, parches=1, rosa=1.0, azul=1.1, brillo=False, grietas=1, tapa=False),
    dict(s=45, parches=2, rosa=0, azul=0, brillo=False, grietas=3, tapa=True),
    dict(s=46, parches=0, rosa=1.5, azul=0, brillo=True, grietas=1, tapa=False),
    dict(s=47, parches=2, rosa=0, azul=0, brillo=True, grietas=2, tapa=False),
    dict(s=48, parches=1, rosa=0, azul=0, brillo=False, grietas=2, tapa=True),
]


def cruce(rec):
    rng = random.Random(rec['s'])
    W = CALLE
    L = Lienzo(W, W)
    asfalto(L, rng)
    ocupados = []

    def lugar(r):
        for _ in range(60):
            x, y = rng.randint(r + 6, W - r - 7), rng.randint(r + 6, W - r - 7)
            if all(math.hypot(x - ox, y - oy) > r + orr - 2 for ox, oy, orr in ocupados):
                ocupados.append((x, y, r))
                return x, y
        return None

    for _ in range(rec['parches']):
        w, h = rng.randint(18, 40), rng.randint(16, 32)
        p = lugar(max(w, h) // 2)
        if p:
            parche(L, rng, p[0] - w // 2, p[1] - h // 2, w, h, tramado=rng.random() < 0.5)
    for tam, azul in ((rec['rosa'], False), (rec['azul'], True)):
        if tam:
            p = lugar(int(16 * tam))
            if p:
                charco(L, rng, p[0], p[1], azul=azul, tam=tam)
    if rec['tapa']:
        p = lugar(11)
    else:
        p = None
    for k in range(rec['grietas']):                 # la primera es la grande (y la única que puede brillar)
        grande = k == 0
        grieta(L, rng, rng.randint(24, W - 24), rng.randint(24, W - 24), rng.uniform(0, math.tau),
               rng.randint(55, 85) if grande else rng.randint(24, 44), grosor=2 if grande else 1,
               brillo=rec['brillo'] and grande, ramas=4 if grande else 2)
    if p:
        coladera(L, p[0], p[1])
    for _ in range(rng.randint(4, 7)):
        escombro(L, rng, rng.randint(6, W - 8), rng.randint(6, W - 8))
    return L


# ---------- hoja ----------
N_CEBRAS = sum(1 for t in TRAMOS if t['tipo'] == 'cebra')


def piezas():
    return {
        'manzana': [manzana(r) for r in MANZANAS],
        'tramo': [tramo(r) for r in TRAMOS],        # primero los pasos de cebra, luego los de rayas
        'cruce': [cruce(r) for r in CRUCES],
    }


def hoja():
    """Una fila por tipo de pieza. Devuelve (imagen, medidas)."""
    P = piezas()
    ancho = max(len(P['manzana']) * MANZANA, len(P['tramo']) * CALLE, len(P['cruce']) * CALLE)
    alto = MANZANA + MANZANA + CALLE
    im = Image.new('RGB', (ancho, alto), A2)
    for k, L in enumerate(P['manzana']):
        im.paste(L.imagen(), (k * MANZANA, 0))
    for k, L in enumerate(P['tramo']):
        im.paste(L.imagen(), (k * CALLE, MANZANA))
    for k, L in enumerate(P['cruce']):
        im.paste(L.imagen(), (k * CALLE, MANZANA * 2))
    medidas = {
        'manzana': MANZANA, 'calle': CALLE,
        'manzanas': len(P['manzana']),
        'tramos': len(P['tramo']), 'tramosCebra': N_CEBRAS,
        'cruces': len(P['cruce']),
    }
    return im, medidas


def _revuelve(a, b, k):
    """La misma cuenta que usa el juego para escoger pieza y volteo (entero de 32 bits)."""
    h = (a * 374761393 + b * 668265263 + k * 2147483647) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return (h ^ (h >> 16)) & 0xffffffff


def _orienta(im, o):
    if o & 4:
        im = im.transpose(Image.TRANSPOSE)
    if o & 1:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if o & 2:
        im = im.transpose(Image.FLIP_TOP_BOTTOM)
    return im


def vista_ciudad(nx=3, ny=3):
    """Arma un pedazo de ciudad igual que el juego (para revisar el dibujo sin abrir el juego)."""
    P = {k: [L.imagen() for L in v] for k, v in piezas().items()}
    ncebra = N_CEBRAS
    im = Image.new('RGB', (nx * PASO, ny * PASO))
    for j in range(ny):
        for i in range(nx):
            x, y = i * PASO, j * PASO
            h = _revuelve(i, j, 1)
            im.paste(_orienta(P['manzana'][h % len(P['manzana'])], (h >> 8) & 7), (x, y))
            for k, (px, py, base) in ((2, (x + MANZANA, y, 0)), (3, (x, y + MANZANA, 4))):
                h = _revuelve(i, j, k)
                n = (h % ncebra) if (h >> 4) % 4 else ncebra + (h >> 6) % (len(P['tramo']) - ncebra)
                im.paste(_orienta(P['tramo'][n], base | ((h >> 8) & 3)), (px, py))
            h = _revuelve(i, j, 4)
            im.paste(_orienta(P['cruce'][h % len(P['cruce'])], (h >> 8) & 7), (x + MANZANA, y + MANZANA))
    return im


def guarda():
    os.makedirs(ARTE, exist_ok=True)
    im, medidas = hoja()
    im = im.quantize(colors=64, method=Image.MEDIANCUT, dither=Image.NONE)
    im.save(os.path.join(ARTE, 'suelo.png'), optimize=True)
    return im, medidas


if __name__ == '__main__':
    import sys
    sal = sys.argv[1] if len(sys.argv) > 1 else None
    if sal:
        v = vista_ciudad()
        v.save(sal)
        print('vista', v.size, 'colores', len(v.getcolors(100000)))
    else:
        im, m = guarda()
        print('suelo.png', im.size, m)
