"""Pulido E2 (noche v3): la estrella — Puño divergente y Black Flash.

Redibuja hojas que ya existen, con LAS MISMAS medidas, cuadros y anclas (el código del juego no cambia).
Va al final de herramientas/arte_juego.py (después de pulido_e1_arte), así que estas hojas reemplazan a las de
habilidades.py, conseguir_arte.py y noche_v3_estrella.py.

  divergente-puno.png        3 × 8 direcciones, 32×32 (0.05 s)  primer golpe: claro y con filo azul oscuro
  divergente-espera.png      3 cuadros de 24×24                  esquirlas oscuras que se cierran (viene el 2.º)
  divergente-eco-oscuro.png  5 cuadros de 48×48 (0.06 s)         golpe retrasado: estallido negro y azul profundo
  blackflash-normal.png      3 cuadros de 24×24 (0.04 s)         chispazo blanco chico encima del retrasado
  blackflash.png             6 cuadros de 64×64 (0.05 s)         el Black Flash
  bf-letras.png              2 cuadros de 156×24                 «BLACK FLASH» con contorno completo
  anillo-dominado.png        8 cuadros de 64×64                  anillo que se cierra, con contorno por fuera

Ideas de animación:
- Los dos tiempos del Puño se leen distinto: el primero es CLARO (blanco y celeste), recto y rápido; el retrasado es
  OSCURO (negro con azul profundo), redondo, más grande y llega después de que unas esquirlas oscuras se cierran.
- Black Flash: el cuadro 0 es un estallido blanco y negro puro. Mientras el juego se congela, el código invierte los
  colores alrededor (radio 30): ese cuadro se ve como un destello NEGRO con orilla clara. Por eso cabe en radio 27 y
  no lleva rojo (el rojo invertido sale verde). Luego el núcleo negro con rayos rojos, y se rompe en esquirlas y
  brasas rojas que siguen viéndose sobre el asfalto oscuro.
- Nada de semitransparencias (desvanecidos con tramado), todo con contorno, nada de anillo con punto.

Uso: python3 herramientas/pulido_e2_arte.py [carpeta]   (deja las hojas ampliadas para revisar)
"""
import math
import os
import random
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import animaciones as A   # noqa: E402
import habilidades        # noqa: E402
import noche_v3_estrella as NE  # noqa: E402

COL = {
    'k': '#140f1d',   # contorno / negro
    'w': '#fcfbf9',   # blanco
    'r1': '#5c1030', 'r2': '#b0203a', 'r3': '#f04848',   # rojos
    'b1': '#1c3a78', 'b2': '#2e6ad8', 'b3': '#5ac8f0', 'b4': '#b8f4ff',   # azules del héroe
}
RGBA = {k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255) for k, v in COL.items()}
INV = {v: k for k, v in RGBA.items()}
VEC4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]
VEC8 = VEC4 + [(1, 1), (-1, 1), (1, -1), (-1, -1)]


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

    def imagen(self):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for (x, y), c in self.px.items():
            im.putpixel((x, y), RGBA[c])
        return im

    def contorno(self, color='k', diag=True):
        nuevos = set()
        for (x, y) in list(self.px):
            for dx, dy in (VEC8 if diag else VEC4):
                q = (x + dx, y + dy)
                if q not in self.px and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    nuevos.add(q)
        for q in nuevos:
            self.px[q] = color

    def orilla(self, de, color, solo_si=None):
        """Pinta `color` en los pixeles de `de` que tocan un hueco o un pixel que no sea de `de` (borde por dentro)."""
        cambia = []
        for (x, y), c in self.px.items():
            if c not in de:
                continue
            for dx, dy in VEC4:
                q = self.px.get((x + dx, y + dy))
                if q is None or q not in de:
                    if solo_si is None or solo_si(x, y):
                        cambia.append((x, y))
                    break
        for q in cambia:
            self.px[q] = color

    def encima(self, otro):
        self.px.update(otro.px)

    def sin_sueltos(self):
        for (x, y) in list(self.px):
            if not any((x + dx, y + dy) in self.px for dx, dy in VEC8):
                del self.px[(x, y)]


def linea(c, x0, y0, x1, y1, col, pincel=0):
    """Línea en pixeles enteros. pincel 0 = 1 px; 1 = 2×2; 2 = cruz de 3."""
    n = max(1, int(round(max(abs(x1 - x0), abs(y1 - y0)))))
    forma = {0: [(0, 0)], 1: [(0, 0), (1, 0), (0, 1), (1, 1)], 2: [(0, 0)] + VEC4}[pincel]
    for i in range(n + 1):
        t = i / n
        x, y = round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t)
        for dx, dy in forma:
            c.p(x + dx, y + dy, col)


def mancha(c, cx, cy, base, puas, col, rnd=None, borde=0.0):
    """Forma desigual: radio `base` más púas [(ángulo en grados, largo, ancho en grados)]."""
    R = base + max((l for _, l, _ in puas), default=0) + 2
    for y in range(int(cy - R), int(cy + R) + 1):
        for x in range(int(cx - R), int(cx + R) + 1):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            d = math.hypot(dx, dy)
            a = math.degrees(math.atan2(dy, dx))
            r = base
            for (pa, pl, pw) in puas:
                da = abs((a - pa + 180) % 360 - 180)
                if da < pw:
                    r = max(r, base + pl * (1 - da / pw))
            if rnd is not None and borde:
                r += rnd.uniform(-borde, borde)
            if d <= r:
                c.p(x, y, col)


def rayo_pts(rnd, cx, cy, ang, r0, r1, n=5, lat=2.5):
    """Puntos de un rayo quebrado desde el radio r0 al r1 (zigzag de unos `lat` px a los lados)."""
    a = math.radians(ang)
    ux, uy, vx, vy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    pts, signo = [], rnd.choice((-1, 1))
    for i in range(n + 1):
        t = i / n
        r = r0 + (r1 - r0) * t
        o = 0 if i in (0, n) else signo * rnd.uniform(lat * 0.5, lat)
        signo = -signo
        pts.append((cx + ux * r + vx * o, cy + uy * r + vy * o))
    return pts


def traza(c, pts, cols, pinceles, desde=0, hasta=None):
    """Recorre los tramos de `pts`; tramo i con color cols[i] y pincel pinceles[i] (se repite el último)."""
    hasta = len(pts) - 1 if hasta is None else hasta
    for i in range(desde, hasta):
        col = cols[min(i, len(cols) - 1)]
        pin = pinceles[min(i, len(pinceles) - 1)]
        linea(c, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col, pin)


def chispa(c, x, y, col, grande=False):
    c.p(x, y, col)
    if grande:
        c.p(x + 1, y, col)
        c.p(x, y + 1, col)


def esquirla(c, cx, cy, ang, largo, ancho, cuerpo, filo, punta=None):
    """Trozo en cuña que sale hacia `ang`: cuerpo oscuro, filo de color en la cara de afuera y punta clara."""
    a = math.radians(ang)
    ux, uy, vx, vy = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    for y in range(int(cy - largo - 2), int(cy + largo + 3)):
        for x in range(int(cx - largo - 2), int(cx + largo + 3)):
            px, py = x + 0.5 - cx, y + 0.5 - cy
            l, s = px * ux + py * uy, px * vx + py * vy
            if -largo / 2 <= l <= largo / 2:
                t = (l + largo / 2) / largo            # 0 atrás, 1 punta
                if abs(s) <= ancho / 2 * (1 - t * 0.85) + 0.3:
                    c.p(x, y, filo if (t > 0.55 or s > ancho * 0.15) else cuerpo)
    if punta:
        c.p(cx + ux * (largo / 2), cy + uy * (largo / 2), punta)


def tira(lienzos):
    return A.tira([x.imagen() if isinstance(x, L) else x for x in lienzos])


# ================================================================ Black Flash: 6 × 64×64
_BF_RAYOS = [(-112, 1.0), (-40, 0.86), (18, 1.0), (75, 0.8), (142, 0.95), (200, 0.78)]   # ángulo, largo (desiguales)
_BF_PUAS = [(-118, 9, 16), (-75, 5, 14), (-38, 8, 15), (14, 10, 16), (50, 4, 14), (78, 8, 15),
            (118, 5, 13), (146, 9, 16), (192, 6, 14), (230, 7, 15)]


def blackflash():
    cx = cy = 32
    sal = []
    rayos0 = [rayo_pts(random.Random(100 + i), cx, cy, a, 8, 9 + 18 * l, n=4, lat=2.2) for i, (a, l) in enumerate(_BF_RAYOS)]

    # 0: IMPACTO. Blanco y negro puros, todo dentro del radio 27 (el juego lo invierte durante la pausa).
    c = L(64, 64)
    mancha(c, cx, cy, 6, [(a, l + 4, w * 0.8) for a, l, w in _BF_PUAS], 'w')
    for pts in rayos0:
        traza(c, pts, ['w'], [1, 1, 0])
    c.contorno('k')
    sal.append(c)

    # 1: DESTELLO NEGRO. Núcleo negro grande con orilla roja que chisporrotea y rayos rojos largos.
    rnd = random.Random(7)
    c = L(64, 64)
    rayos = [rayo_pts(random.Random(200 + i), cx, cy, a + 4, 14, 14 + 16 * l, n=5, lat=2.6) for i, (a, l) in enumerate(_BF_RAYOS)]
    for i, pts in enumerate(rayos):
        traza(c, pts, ['r3'], [1, 1, 0])
        if i % 2 == 0:                                   # rama
            j = 2 + i % 2
            bx, by = pts[j]
            ex, ey = pts[j + 1]
            ang = math.atan2(ey - by, ex - bx) + (0.7 if i % 4 == 0 else -0.7)
            linea(c, bx, by, bx + math.cos(ang) * 6, by + math.sin(ang) * 6, 'r3')
    mancha(c, cx, cy, 12, [(a, l * 1.1, w) for a, l, w in _BF_PUAS], 'k', rnd=random.Random(3), borde=0.6)
    c.orilla({'k'}, 'r2')
    for (x, y), col in list(c.px.items()):              # la orilla brilla más arriba a la izquierda y salteada
        if col == 'r2' and ((x - cx) + (y - cy) < -4 or rnd.random() < 0.25):
            c.px[(x, y)] = 'r3'
    for pts in rayos:                                    # puntas calientes
        c.p(*pts[-1], 'w')
    linea(c, cx - 6, cy + 4, cx + 4, cy - 5, 'r1')       # grieta roja oscura cruzando el núcleo (no es un punto)
    linea(c, cx - 3, cy + 2, cx + 2, cy - 3, 'r3')
    c.p(cx, cy - 1, 'w')
    for i in range(14):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(20, 29)
        chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, 'r3' if i % 3 else 'w', grande=i % 4 == 0)
    c.contorno('k')
    sal.append(c)

    # 2: se rompe. Núcleo más chico partido por grietas rojas; rayos más largos y finos; esquirlas que se sueltan.
    rnd = random.Random(8)
    c = L(64, 64)
    rayos = [rayo_pts(random.Random(300 + i), cx, cy, a + 8, 12, min(30, 16 + 17 * l), n=5, lat=3.0) for i, (a, l) in enumerate(_BF_RAYOS)]
    for i, pts in enumerate(rayos):
        traza(c, pts, ['r2', 'r3', 'r3', 'r3', 'r3'], [0])
        c.p(*pts[-1], 'w')
    mancha(c, cx, cy, 9, [(a + 10, l * 0.6, w) for a, l, w in _BF_PUAS], 'k', rnd=random.Random(4), borde=0.7)
    c.orilla({'k'}, 'r2')
    for (x, y), col in list(c.px.items()):
        if col == 'r2' and rnd.random() < 0.3:
            c.px[(x, y)] = 'r3'
    for a in (-60, 140):                                  # grietas que lo parten
        ra = math.radians(a)
        linea(c, cx, cy, cx + math.cos(ra) * 8, cy + math.sin(ra) * 8, 'r3')
    for i, (a, l, w) in enumerate(_BF_PUAS[::2]):
        r = 15 + (i % 2) * 2
        esquirla(c, cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r, a, 6, 4, 'k', 'r2', 'r3')
    for i in range(14):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(22, 30)
        chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, 'r3', grande=i % 3 == 0)
    c.contorno('k')
    sal.append(c)

    # 3: sin núcleo. Esquirlas negras volando, rayos en pedazos, brasas.
    rnd = random.Random(9)
    c = L(64, 64)
    for i, (a, l) in enumerate(_BF_RAYOS):
        pts = rayo_pts(random.Random(300 + i), cx, cy, a + 10, 14, min(30, 18 + 16 * l), n=5, lat=3.0)
        traza(c, pts, ['r2'], [0], desde=2, hasta=4)   # solo un pedazo del rayo queda
    for i, (a, l, w) in enumerate(_BF_PUAS):
        r = 19 + (i % 3) * 2
        esquirla(c, cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r, a + 12, 5, 3, 'k', 'r2', 'r3')
    for i in range(10):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(25, 30)
        chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, 'r3', grande=i % 2 == 0)
    c.contorno('k')
    sal.append(c)

    # 4: las esquirlas se achican y se traman; quedan brasas rojas.
    rnd = random.Random(10)
    c = L(64, 64)
    for i, (a, l, w) in enumerate(_BF_PUAS):
        if i % 3 == 2:
            continue
        r = 24 + (i % 2) * 3
        esquirla(c, cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r, a + 14, 4, 2.4, 'r1', 'r2')
    for i in range(9):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(15, 30)
        chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, 'r3' if i % 2 else 'r2')
    c.contorno('k')
    for (x, y), col in list(c.px.items()):              # las esquirlas se deshacen en tablero
        if col in ('k', 'r1') and (x + y) % 2 and any(c.px.get((x + dx, y + dy)) == 'r1' for dx, dy in VEC8):
            del c.px[(x, y)]
    sal.append(c)

    # 5: últimas brasas (pocas, rojo oscuro, con contorno).
    rnd = random.Random(11)
    c = L(64, 64)
    for i in range(7):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(20, 30)
        chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, 'r2' if i % 3 else 'r3')
    c.contorno('k', diag=False)
    sal.append(c)
    return tira(sal)


# ================================================================ chispazo del golpe a tiempo: 3 × 24×24
def blackflash_normal():
    cx = cy = 12
    sal = []
    puas = [(-100, 6, 22), (-20, 4, 20), (35, 6, 22), (120, 4, 20), (190, 5, 22)]
    c = L(24, 24)                                         # 0: chispazo blanco desigual
    mancha(c, cx, cy, 2.5, puas, 'w')
    c.contorno('k')
    sal.append(c)
    c = L(24, 24)                                         # 1: se abre en astillas (sin centro)
    for i, (a, l, w) in enumerate(puas):
        ra = math.radians(a + 6)
        r0, r1 = 4, 6 + l
        linea(c, cx + math.cos(ra) * r0, cy + math.sin(ra) * r0, cx + math.cos(ra) * r1, cy + math.sin(ra) * r1,
              'w' if i % 2 == 0 else 'b4')
    for dx in (-1, 0, 1):                                 # núcleo blanco de 3×3 (sigue pegando, no queda hueco)
        for dy in (-1, 0, 1):
            c.p(cx + dx, cy + dy, 'w')
    c.contorno('k')
    sal.append(c)
    c = L(24, 24)                                         # 2: puntas sueltas de 2 px
    for i, (a, l, w) in enumerate(puas[::2] + puas[1:2]):
        ra = math.radians(a + 10)
        r0 = 8 + l * 0.4
        linea(c, cx + math.cos(ra) * r0, cy + math.sin(ra) * r0, cx + math.cos(ra) * (r0 + 1.5),
              cy + math.sin(ra) * (r0 + 1.5), 'b3', pincel=1)
    c.contorno('k', diag=False)
    sal.append(c)
    return tira(sal)


# ================================================================ golpe retrasado: 5 × 48×48
_ECO_PUAS = [(-104, 9, 18), (-58, 6, 16), (-12, 10, 18), (34, 5, 15), (72, 8, 17), (118, 6, 16),
             (160, 9, 18), (212, 6, 16)]


def eco_oscuro():
    cx = cy = 24
    sal = []
    # 0: llega el golpe: núcleo negro compacto, orilla azul que chisporrotea.
    rnd = random.Random(21)
    c = L(48, 48)
    mancha(c, cx, cy, 5, [(a, l * 0.7, w * 0.8) for a, l, w in _ECO_PUAS], 'k', rnd=rnd, borde=0.5)
    c.orilla({'k'}, 'b2')
    for (x, y), col in list(c.px.items()):
        if col == 'b2' and ((x - cx) + (y - cy) < -3 or rnd.random() < 0.2):
            c.px[(x, y)] = 'b3'
    c.contorno('k')
    sal.append(c)

    # 1: ESTALLA. Lo más grande y pesado: núcleo negro con púas desiguales, cuerpo azul oscuro, puntas celestes.
    rnd = random.Random(22)
    c = L(48, 48)
    mancha(c, cx, cy, 10, _ECO_PUAS, 'b1', rnd=rnd, borde=0.5)
    mancha(c, cx, cy, 7, [(a, l * 0.55, w * 0.8) for a, l, w in _ECO_PUAS], 'k', rnd=rnd, borde=0.5)
    c.orilla({'b1'}, 'b2')
    for (a, l, w) in _ECO_PUAS:                            # puntas claras
        ra = math.radians(a)
        r = 9 + l - 1
        c.p(cx + math.cos(ra) * r, cy + math.sin(ra) * r, 'b3')
        c.p(cx + math.cos(ra) * (r - 1), cy + math.sin(ra) * (r - 1), 'b3')
    linea(c, cx - 3, cy + 3, cx + 3, cy - 3, 'b1')        # grieta en el núcleo
    for i in range(8):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(18, 22)
        chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, 'b4' if i % 3 == 0 else 'b3')
    c.contorno('k')
    sal.append(c)

    # 2: se abre: las púas se sueltan como esquirlas; del núcleo queda un trozo partido.
    rnd = random.Random(23)
    c = L(48, 48)
    for i, (a, l, w) in enumerate(_ECO_PUAS):
        r = 13 + l * 0.5
        esquirla(c, cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r, a + 6, 6 + l * 0.3, 4,
                 'k', 'b2', 'b3')
    for i in range(7):
        a = rnd.uniform(0, 2 * math.pi)
        r = rnd.uniform(19, 22)
        chispa(c, cx + math.cos(a) * r, cy + math.sin(a) * r, 'b3')
    c.contorno('k')
    sal.append(c)

    # 3: esquirlas lejos y más chicas, azul medio.
    rnd = random.Random(24)
    c = L(48, 48)
    for i, (a, l, w) in enumerate(_ECO_PUAS):
        if i % 4 == 3:
            continue
        r = 17 + l * 0.4
        esquirla(c, cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r, a + 10, 4.5, 3, 'b1', 'b2')
    for i in range(5):
        a = rnd.uniform(0, 2 * math.pi)
        chispa(c, cx + math.cos(a) * 21, cy + math.sin(a) * 21, 'b3')
    c.contorno('k')
    sal.append(c)

    # 4: restos tramados (sin transparencias) y dos chispas.
    rnd = random.Random(25)
    c = L(48, 48)
    for i, (a, l, w) in enumerate(_ECO_PUAS):
        if i % 2:
            continue
        r = 20 + l * 0.3
        esquirla(c, cx + math.cos(math.radians(a)) * r, cy + math.sin(math.radians(a)) * r, a + 12, 3.5, 2.4, 'b1', 'b2')
    c.contorno('k', diag=False)
    for (x, y) in list(c.px):
        if (x + y) % 2:
            del c.px[(x, y)]
    for a in (40, 250):
        ra = math.radians(a)
        c.p(cx + math.cos(ra) * 21, cy + math.sin(ra) * 21, 'b3')
    sal.append(c)
    return tira(sal)


# ================================================================ espera del retrasado: 3 × 24×24
_ESP = [(20, 1.0), (97, 0.8), (158, 1.0), (232, 0.85), (301, 0.95)]


def divergente_espera():
    """Esquirlas oscuras que se cierran hacia el monstruo: cada cuadro más cerca y más claras en la punta."""
    sal = []
    for k, (r, giro) in enumerate(((10.5, 0), (7.5, 14), (5.0, 28))):
        c = L(24, 24)
        for j, (a, l) in enumerate(_ESP):
            if k == 2 and j == 3:
                continue                                  # último cuadro: falta una esquirla (rompe la simetría)
            aa = a + giro
            largo = 4 + k * 0.5 + (2.5 if k == 2 and j == 0 else 0)   # y otra llega más larga
            rr = r * l + (0.5 if k < 2 else 0) + (1.2 if k == 2 and j == 0 else 0)
            x, y = 12 + math.cos(math.radians(aa)) * rr, 12 + math.sin(math.radians(aa)) * rr
            # cuña que apunta al centro (ángulo + 180): cola azul oscuro, punta celeste
            esquirla(c, x, y, aa + 180, largo, 3, 'b1', 'b2' if k < 2 else 'b3', 'b3' if k < 2 else 'b4')
        if k == 2:                                        # centro lleno con un pixel claro: no queda hueco de mira
            c.p(12, 12, 'b4')
            c.p(11, 12, 'b3')
        c.contorno('k')
        sal.append(c)
    return tira(sal)


# ================================================================ primer golpe: el aprobado + filo azul oscuro
def divergente_puno():
    """Recolor mínimo del Puño aprobado (habilidades.py): filo azul oscuro alrededor de lo sólido en los cuadros 0 y 1
    (se perdía al destellar el monstruo en blanco). El cuadro 2 ya va tramado y se deja igual."""
    base = habilidades.divergente_puno()
    hoja = base.copy()
    filo = RGBA['b1']
    for fila in range(8):
        for k in range(2):
            ox, oy = k * 32, fila * 32
            pint = {(x, y) for y in range(32) for x in range(32) if base.getpixel((ox + x, oy + y))[3]}
            for (x, y) in pint:
                for dx, dy in VEC4:
                    q = (x + dx, y + dy)
                    if q in pint or not (0 <= q[0] < 32 and 0 <= q[1] < 32):
                        continue
                    # solo junto a lo sólido: el hueco debe tocar al menos 2 pintados (no rellena tramas)
                    vecinos = sum((q[0] + a, q[1] + b) in pint for a, b in VEC4)
                    if vecinos >= 1 and sum((q[0] + a, q[1] + b) in pint for a, b in VEC8) >= 2:
                        hoja.putpixel((ox + q[0], oy + q[1]), filo)
    return hoja


# ================================================================ letras BLACK FLASH con contorno completo
def bf_letras():
    m, w, h = NE._mascara('BLACK FLASH')
    cw, ch = 156, 24
    ox, oy = (cw - w) // 2, (ch - h) // 2 - 1
    sal = []
    for destello in (True, False):
        c = L(cw, ch)
        borde = {(x + dx, y + dy) for (x, y) in m for dx, dy in VEC8} - m
        fuera = {(x + dx, y + dy) for (x, y) in m | borde for dx, dy in VEC8} - m - borde
        sombra = {(x + 1, y + 1) for (x, y) in fuera} - m - borde - fuera
        for (x, y) in fuera | sombra:
            c.p(x + ox, y + oy, 'k')
        for (x, y) in borde:
            c.p(x + ox, y + oy, 'r3')
        for (x, y) in m:
            if destello:
                c.p(x + ox, y + oy, 'w')
            else:
                c.p(x + ox, y + oy, 'k')
        sal.append(c)
    return tira(sal)


# ================================================================ anillo del Black Flash dominado
def anillo_dominado():
    """El aprobado, con contorno negro también por fuera (antes el rojo quedaba sin orilla del lado de afuera)."""
    base = NE.anillo_dominado()
    hoja = base.copy()
    for k in range(8):
        ox = k * 64
        pint = {(x, y) for y in range(64) for x in range(64) if base.getpixel((ox + x, y))[3]}
        for (x, y) in pint:
            for dx, dy in VEC4:
                q = (x + dx, y + dy)
                if q not in pint and 0 <= q[0] < 64 and 0 <= q[1] < 64:
                    hoja.putpixel((ox + q[0], q[1]), RGBA['k'])
    # cuadro 7 (¡ahora!): estallido desigual de astillas blancas y rojas, sin anillo cerrado ni pinchos parejos
    cx = cy = 32
    c = L(64, 64)
    mancha(c, cx, cy, 2.5, [(-95, 4, 30), (20, 3, 28), (150, 3.5, 30)], 'w')
    for i, (a, r0, r1, col) in enumerate([(-112, 5, 11, 'w'), (-48, 6, 9, 'r3'), (8, 5, 12, 'w'), (62, 6, 9, 'r3'),
                                          (104, 5, 10, 'w'), (171, 6, 11, 'r3'), (222, 5, 8, 'w')]):
        ra = math.radians(a)
        linea(c, cx + math.cos(ra) * r0, cy + math.sin(ra) * r0, cx + math.cos(ra) * r1, cy + math.sin(ra) * r1, col,
              pincel=1 if i % 3 == 0 else 0)
    for a, r in ((-20, 14), (130, 13), (250, 12)):
        ra = math.radians(a)
        c.p(cx + math.cos(ra) * r, cy + math.sin(ra) * r, 'r3')
    c.contorno('k')
    nuevo = c.imagen()
    hoja.paste((0, 0, 0, 0), (7 * 64, 0, 8 * 64, 64))
    hoja.alpha_composite(nuevo, (7 * 64, 0))
    return hoja


def hojas():
    return {
        'divergente-puno.png': divergente_puno(),
        'divergente-espera.png': divergente_espera(),
        'divergente-eco-oscuro.png': eco_oscuro(),
        'blackflash-normal.png': blackflash_normal(),
        'blackflash.png': blackflash(),
        'bf-letras.png': bf_letras(),
        'anillo-dominado.png': anillo_dominado(),
    }


if __name__ == '__main__':
    destino = sys.argv[1] if len(sys.argv) > 1 else None
    for n, im in hojas().items():
        print(n, im.size)
        if destino:
            os.makedirs(destino, exist_ok=True)
            im.save(os.path.join(destino, n))
