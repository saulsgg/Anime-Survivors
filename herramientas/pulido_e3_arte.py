"""Pulido E3 (noche v3): los ataques de la Forma Sukuna (la ulti).

Redibuja hojas que ya existen, con LAS MISMAS medidas, cuadros y anclas (el código del juego no cambia).
Va al final de herramientas/arte_juego.py, así que estas hojas reemplazan a las de forma_efectos.py y forma_arte.py.

  zarpazo-arco.png    3 × 8 direcciones, 32×32 (0.05 s)  tres garras: destello blanco, rojo, se rompe en tramado
  zarpazo-cruz.png    4 cuadros de 40×40 (0.05 s)         tercer zarpazo: un tajo, el otro, choque al centro, se rompe
  desmantelar.png     4 × 4 inclinaciones, 24×24 (0.04 s) corte corto y fino: destello, se abre, se parte, tramado
  partir.png          5 cuadros de 24×48 (0.05 s)         tajo vertical pesado: baja, destello, se parte en dos, se abre
  red-cortes.png      5 cuadros de 88×88 (0.05 s)         red en rombos alrededor del héroe (el héroe queda en un hueco)
  flecha-carga.png    6 × 8 direcciones, 48×48            brasas que se juntan, arco que se forma, flecha tensa que late
  flecha.png          2 × 8 direcciones, 32×32 (0.05 s)   punta blanca al rojo con cola de fuego que se rompe
  flecha-columna.png  8 cuadros de 190×320                el estallido: cuadro de destello blanco y fuego rojo con contorno
  fuego-suelo.png     3 cuadros de 12×12                  llamitas rojas con contorno
  heroe-forma-golpes.png                                  mismas poses; colores fuera de paleta corregidos

Ideas de animación:
- Cada ataque se lee distinto a simple vista: Desmantelar = rayita diagonal corta sobre varios monstruos;
  Partir = tajo VERTICAL grande que deja una raja negra; Red = rombos grandes alrededor del héroe;
  Flecha = fuego. Zarpazos = tres garras curvas.
- Cada corte tiene un cuadro de destello (blanco puro con contorno) y su rastro se rompe en trozos con tramado.
- Colores de Sukuna: rojo, negro y blanco (el fuego lleva un poco de naranja en el alma). Sin azules del héroe.
- Nada de semitransparencias; todo con contorno; nada de anillo con punto.

Uso: python3 herramientas/pulido_e3_arte.py [carpeta]   (deja las hojas para revisar)
"""
import math
import os
import random
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import forma_efectos as FE   # noqa: E402

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')

COL = {
    'K': '#140f1d',                                      # contorno
    'W': '#fcfbf9',                                      # blanco
    'r1': '#5c1030', 'r2': '#b0203a', 'r3': '#f04848',   # rojos
    'o2': '#f09030', 'o3': '#ffd860',                    # alma del fuego (poco)
}
RGBA = {k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255) for k, v in COL.items()}
V4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]
V8 = V4 + [(1, 1), (-1, 1), (1, -1), (-1, -1)]


# ---------------------------------------------------------------- lienzo
class L:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = {}

    def p(self, x, y, c):
        x, y = int(math.floor(x)), int(math.floor(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            self.px[(x, y)] = c

    def vacio(self, x, y):
        return (int(math.floor(x)), int(math.floor(y))) not in self.px

    def contorno(self, color='K', diag=False):
        nuevos = set()
        for (x, y) in list(self.px):
            for dx, dy in (V8 if diag else V4):
                q = (x + dx, y + dy)
                if q not in self.px and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    nuevos.add(q)
        for q in nuevos:
            self.px[q] = color

    def encima(self, otro, dx=0, dy=0):
        for (x, y), c in otro.px.items():
            self.p(x + dx, y + dy, c)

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


def hoja(filas):
    w, h = filas[0][0].size
    t = Image.new('RGBA', (w * len(filas[0]), h * len(filas)), (0, 0, 0, 0))
    for r, fila in enumerate(filas):
        for k, c in enumerate(fila):
            t.alpha_composite(c, (k * w, r * h))
    return t


def _banda(bandas, f):
    for lim, col in bandas:
        if f <= lim:
            return col
    return bandas[-1][1]


# ---------------------------------------------------------------- piezas
def hoja_corte(c, x0, y0, x1, y1, ancho, bandas, pico=0.6, mitad=0, tramos=None, tram=None, minimo=0.5, plano=0):
    """Tajo afilado entre dos puntos: más grueso en `pico` (0..1), puntas finas como pelo.
    mitad = +1/-1 dibuja un solo lado; tramos = [(t0, t1)...] deja solo esos pedazos; tram = 0/1 tablero;
    plano = fracción de cada punta que se afila (el resto queda del mismo grueso, como un hilo tenso)."""
    ln = math.hypot(x1 - x0, y1 - y0) or 1
    ux, uy = (x1 - x0) / ln, (y1 - y0) / ln
    nx, ny = -uy, ux
    pad = ancho + 2
    for y in range(int(min(y0, y1) - pad), int(max(y0, y1) + pad) + 1):
        for x in range(int(min(x0, x1) - pad), int(max(x0, x1) + pad) + 1):
            px, py = x + 0.5 - x0, y + 0.5 - y0
            t = (px * ux + py * uy) / ln
            if t < 0 or t > 1:
                continue
            if tramos and not any(a <= t <= b for a, b in tramos):
                continue
            d = px * nx + py * ny
            if mitad and d * mitad < 0:
                continue
            if plano:
                forma = min(1.0, t / plano, (1 - t) / plano) ** 0.6
            else:
                forma = (t / pico) ** 0.6 if t < pico else ((1 - t) / (1 - pico)) ** 0.6
            w = max(minimo, ancho * forma)
            if abs(d) > w:
                continue
            if tram is not None and (x + y) % 2 != tram:
                continue
            c.p(x, y, _banda(bandas, abs(d) / w))


def esquirla(c, x, y, ang, largo, cabeza='r3', cola='r2'):
    """Trocito que sale volando hacia `ang` (grados): punta clara, cola oscura."""
    a = math.radians(ang)
    for i in range(int(largo)):
        c.p(x - math.cos(a) * i, y - math.sin(a) * i, cabeza if i == 0 else cola)


def estrella(c, cx, cy, base, puas, col):
    """Estallido desigual (nunca un anillo): radio `base` más púas [(ángulo, largo, ancho en grados)]."""
    R = base + max(l for _, l, _ in puas) + 1
    for y in range(int(cy - R), int(cy + R) + 1):
        for x in range(int(cx - R), int(cx + R) + 1):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            a = math.degrees(math.atan2(dy, dx))
            r = base
            for pa, pl, pw in puas:
                da = abs((a - pa + 180) % 360 - 180)
                if da < pw:
                    r = max(r, base + pl * (1 - da / pw))
            if math.hypot(dx, dy) <= r:
                c.p(x, y, col)


def tramado_rojo(c, par=0):
    """Rastro que se rompe: deja un pixel sí y uno no (en rojo); el contorno llena los huecos de negro."""
    for (x, y) in list(c.px):
        if (x + y) % 2 != par:
            del c.px[(x, y)]
        else:
            c.px[(x, y)] = 'r2' if c.px[(x, y)] in ('W', 'r3') else 'r1'


BLANCO = [(1.0, 'W')]
ROJO = [(0.34, 'W'), (0.7, 'r3'), (1.0, 'r2')]
ROJO_FINO = [(0.25, 'W'), (0.65, 'r3'), (1.0, 'r2')]
RAJA = [(0.3, 'K'), (0.55, 'W'), (0.8, 'r3'), (1.0, 'r2')]   # el corte abierto: raja negra al centro
BROTE = [(0.5, 'r3'), (1.0, 'r2')]


# ================================================================ zarpazos
def garras(c, cx, cy, ang, desde, hasta, color_de, grosor=1.5, tramos=None, tram=None):
    """Tres garras curvas paralelas alrededor de (cx, cy), de `desde` a `hasta` grados respecto de `ang`."""
    radios = (13.0, 9.0, 5.2)
    for y in range(c.h):
        for x in range(c.w):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            rho = math.hypot(dx, dy)
            phi = (math.degrees(math.atan2(dy, dx)) - ang + 540) % 360 - 180
            if not (desde <= phi <= hasta):
                continue
            s = (phi + 75) / 150                                   # 0 al empezar el barrido, 1 al final
            if tramos and not any(a <= s <= b for a, b in tramos):
                continue
            q = (phi - desde) / max(1, hasta - desde)
            h = max(0.45, grosor * math.sin(math.pi * q) ** 0.6)
            for i, r in enumerate(radios):
                ri = r - 0.5 * i * (1 - s)
                if i == 2 and not (-45 <= phi <= 55):              # la garra de adentro es más corta
                    continue
                if abs(rho - ri) <= h:
                    if tram is not None and (x + y) % 2 != tram:
                        break
                    c.p(x, y, color_de(s, abs(rho - ri) / h))
                    break


def zarpazo_arco():
    filas = []
    for r in range(8):
        ang = r * 45
        ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        cx, cy = 16 - ux * 3, 16 - uy * 3
        cuad = []
        # 0: DESTELLO. Las garras ya van por dos tercios, blanco puro.
        c = L(32, 32)
        garras(c, cx, cy, ang, -75, 30, lambda s, f: 'W', 1.3)
        c.contorno()
        cuad.append(c.imagen())
        # 1: barrido completo: la punta aún blanca, atrás rojo.
        c = L(32, 32)
        garras(c, cx, cy, ang, -75, 75, lambda s, f: ('W' if f < 0.5 else 'r3') if s > 0.62 else
               ('W' if f < 0.3 and s > 0.4 else 'r3' if f < 0.65 else 'r2'), 1.25)
        c.contorno()
        cuad.append(c.imagen())
        # 2: el rastro se rompe en trozos con tramado.
        c = L(32, 32)
        garras(c, cx, cy, ang, -40, 75, lambda s, f: 'r2' if s > 0.6 else 'r1', 1.3,
               tramos=[(0.25, 0.42), (0.52, 0.72), (0.8, 1.0)], tram=(r % 2))
        c.contorno()
        cuad.append(c.imagen())
        filas.append(cuad)
    return filas


def zarpazo_cruz():
    a0, a1 = (6, 8, 34, 32), (34, 8, 6, 32)
    sal = []
    c = L(40, 40)                                            # 0: primer tajo, destello
    hoja_corte(c, *a0, 2.2, BLANCO)
    c.contorno()
    sal.append(c.imagen())
    c = L(40, 40)                                            # 1: el primero ya rojo, el segundo destella
    hoja_corte(c, *a0, 2.4, ROJO)
    hoja_corte(c, *a1, 2.4, BLANCO)
    c.contorno()
    sal.append(c.imagen())
    c = L(40, 40)                                            # 2: choque: los dos abiertos y un estallido desigual al centro
    hoja_corte(c, *a0, 3.0, RAJA)
    hoja_corte(c, *a1, 3.0, RAJA)
    estrella(c, 20, 20, 2.5, [(-60, 5, 22), (20, 6, 20), (115, 4, 22), (200, 6, 18), (280, 3, 20)], 'W')
    for ang, d in ((-100, 12), (-10, 13), (80, 12), (170, 13)):
        esquirla(c, 20 + math.cos(math.radians(ang)) * d, 20 + math.sin(math.radians(ang)) * d, ang, 3)
    c.contorno()
    sal.append(c.imagen())
    c = L(40, 40)                                            # 3: se rompe con tramado
    hoja_corte(c, *a0, 1.0, ROJO, tramos=[(0.05, 0.3), (0.42, 0.58), (0.7, 0.95)])
    hoja_corte(c, *a1, 1.0, ROJO, tramos=[(0.0, 0.22), (0.35, 0.5), (0.64, 0.9)])
    tramado_rojo(c)
    c.contorno()
    sal.append(c.imagen())
    return sal


# ================================================================ Desmantelar: 4 inclinaciones × 4 cuadros de 24×24
DESM_ANG = [22, 68, 112, 158]


def desmantelar():
    filas = []
    for i, a in enumerate(DESM_ANG):
        ux, uy = math.cos(math.radians(a)), math.sin(math.radians(a))
        nx, ny = -uy, ux
        L0 = 10.5
        p = (12 - ux * L0, 12 - uy * L0, 12 + ux * L0, 12 + uy * L0)
        cuad = []
        c = L(24, 24)                                        # 0: DESTELLO blanco, largo y fino
        hoja_corte(c, *p, 2.0, BLANCO, pico=0.55)
        c.contorno()
        cuad.append(c.imagen())
        c = L(24, 24)                                        # 1: el corte: las dos mitades se deslizan
        for s in (-1, 1):
            hoja_corte(c, p[0] + ux * s, p[1] + uy * s, p[2] + ux * s, p[3] + uy * s, 2.0, ROJO_FINO, pico=0.55, mitad=s)
        ad = math.degrees(math.atan2(uy, ux))
        esquirla(c, 12 + ux * 3 + nx * 6, 12 + uy * 3 + ny * 6, ad + 15, 3)
        esquirla(c, 12 - ux * 3 - nx * 6, 12 - uy * 3 - ny * 6, ad + 195, 3)
        c.contorno()
        cuad.append(c.imagen())
        c = L(24, 24)                                        # 2: se parte en tres pedazos finos que se separan
        for j, (t0, t1) in enumerate(((0.0, 0.3), (0.4, 0.6), (0.7, 1.0))):
            s = 1 if j % 2 else -1
            hoja_corte(c, p[0] + nx * s, p[1] + ny * s, p[2] + nx * s, p[3] + ny * s, 1.1, BROTE, pico=0.55, tramos=[(t0, t1)])
        esquirla(c, 12 + ux * 6 + nx * 7, 12 + uy * 6 + ny * 7, ad + 15, 3, 'r2', 'r1')
        esquirla(c, 12 - ux * 6 - nx * 7, 12 - uy * 6 - ny * 7, ad + 195, 3, 'r2', 'r1')
        c.contorno()
        cuad.append(c.imagen())
        c = L(24, 24)                                        # 3: tramado que se apaga
        for j, (t0, t1) in enumerate(((0.05, 0.3), (0.42, 0.6), (0.72, 0.95))):
            s = 1 if j % 2 else -1
            hoja_corte(c, p[0] + nx * s * 2, p[1] + ny * s * 2, p[2] + nx * s * 2, p[3] + ny * s * 2, 0.6, BROTE,
                       pico=0.55, tramos=[(t0, t1)])
        tramado_rojo(c, i % 2)
        c.contorno()
        cuad.append(c.imagen())
        filas.append(cuad)
    return filas


# ================================================================ Partir: 5 cuadros de 24×48
def partir():
    sal = []
    c = L(24, 48)                                            # 0: la hoja baja (rastro fino con punta blanca)
    hoja_corte(c, 12, 1, 12, 30, 1.2, [(0.5, 'W'), (1.0, 'r3')], pico=0.92)
    c.contorno()
    sal.append(c.imagen())
    c = L(24, 48)                                            # 1: DESTELLO: tajo blanco de arriba abajo
    hoja_corte(c, 12, 0.5, 12, 47.5, 4.2, BLANCO, pico=0.5)
    c.contorno()
    sal.append(c.imagen())
    c = L(24, 48)                                            # 2: GOLPE: se parte en dos con raja negra, empujón a los lados
    hoja_corte(c, 12, 0.5, 12, 47.5, 5.0, RAJA, pico=0.5)
    for y, lado, ln in ((15, -1, 4), (21, 1, 5), (27, -1, 5), (33, 1, 4)):
        x0 = 12 + lado * 6
        for k in range(ln):
            c.p(x0 + lado * k, y, 'W' if k < 2 else 'r3')
    c.contorno()
    sal.append(c.imagen())
    c = L(24, 48)                                            # 3: las mitades se abren y se rompen
    for s, tr in ((-1, [(0.0, 0.3), (0.38, 0.64), (0.72, 1.0)]), (1, [(0.02, 0.22), (0.3, 0.56), (0.66, 0.92)])):
        hoja_corte(c, 12 + s * 3.5, 2 + s * 2, 12 + s * 3.5, 46 + s * 2, 1.2, [(0.45, 'r3'), (1.0, 'r2')], pico=0.5, tramos=tr)
    for x, y, ang in ((3, 20, 200), (21, 28, -20), (4, 33, 160), (20, 14, 20)):
        esquirla(c, x, y, ang, 3)
    c.contorno()
    sal.append(c.imagen())
    c = L(24, 48)                                            # 4: tramado que se apaga y gotitas que caen
    for s, tr in ((-1, [(0.05, 0.25), (0.42, 0.58), (0.75, 0.9)]), (1, [(0.12, 0.3), (0.5, 0.64), (0.8, 0.95)])):
        hoja_corte(c, 12 + s * 5, 4, 12 + s * 5, 44, 0.7, BROTE, pico=0.5, tramos=tr)
    tramado_rojo(c)
    for x, y in ((3, 26), (21, 35)):
        esquirla(c, x, y, 90, 3, 'r2', 'r1')
    c.contorno()
    sal.append(c.imagen())
    return sal


# ================================================================ Red de cortes: 5 cuadros de 88×88
# Malla de rombos grandes (cada 44 px) en las dos diagonales: el héroe queda dentro del rombo del centro y lo
# rodean otros cuatro rombos cerrados. Tinta roja densa, casi sin blanco; las líneas solo se cruzan (sin puntos).
TINTA = [(0.3, 'r3'), (1.0, 'r2')]
TINTA_VIVA = [(0.12, 'W'), (0.55, 'r3'), (1.0, 'r2')]
TINTA_RAJA = [(0.24, 'K'), (0.62, 'r3'), (1.0, 'r2')]


def _lineas_red():
    rnd = random.Random(11)
    lo, hi = 1, 87
    A, B = [], []
    for k in (-66, -22, 22, 66):                 # x - y = k  (bajan a la derecha)
        x0, y0 = (lo + k, lo) if k >= 0 else (lo, lo - k)
        x1, y1 = (hi, hi - k) if k >= 0 else (hi + k, hi)
        A.append((x0 + rnd.uniform(-1.5, 1.5), y0, x1, y1 + rnd.uniform(-1.5, 1.5)))
    for k in (22, 66, 110, 154):                 # x + y = k  (suben a la derecha)
        x0, y0 = (lo, k - lo) if k - lo <= hi else (k - hi, hi)
        x1, y1 = (k - lo, lo) if k - lo <= hi else (hi, k - hi)
        B.append((x0, y0 + rnd.uniform(-1.5, 1.5), x1 + rnd.uniform(-1.5, 1.5), y1))
    return A, B


def _ancho(seg, base):
    return base * (0.7 if math.hypot(seg[2] - seg[0], seg[3] - seg[1]) < 40 else 1.0)


def red_cortes():
    A, B = _lineas_red()
    sal = []
    medio = [(0.22, 0.78)]
    c = L(88, 88)                                            # 0: la malla se traza desde el héroe, fina y viva
    for s in A + B:
        hoja_corte(c, *s, _ancho(s, 1.3), [(0.4, 'r3'), (1.0, 'r2')], plano=0.1, tramos=medio, minimo=0.6)
    c.contorno()
    sal.append(c.imagen())
    c = L(88, 88)                                            # 1: llega a los bordes, con un hilo blanco de filo
    for s in A + B:
        hoja_corte(c, *s, _ancho(s, 1.9), TINTA_VIVA, plano=0.1, minimo=0.8)
    c.contorno()
    sal.append(c.imagen())
    c = L(88, 88)                                            # 2: la malla se tensa: tinta roja gruesa
    for s in A + B:
        hoja_corte(c, *s, _ancho(s, 2.4), TINTA, plano=0.1, minimo=1.0)
    c.contorno()
    sal.append(c.imagen())
    c = L(88, 88)                                            # 3: GOLPE: los tajos se abren (raja negra al centro)
    for s in A + B:
        hoja_corte(c, *s, _ancho(s, 3.3), TINTA_RAJA, plano=0.1, minimo=1.0)
    c.contorno()
    sal.append(c.imagen())
    c = L(88, 88)                                            # 4: la malla se rompe en pedazos con tramado
    for j, s in enumerate(A + B):
        tr = [(0.05, 0.22), (0.34, 0.5), (0.62, 0.8)] if j % 2 else [(0.12, 0.3), (0.45, 0.6), (0.74, 0.92)]
        hoja_corte(c, *s, _ancho(s, 1.3), TINTA, tramos=tr, minimo=0.8, plano=0.1)
    tramado_rojo(c)
    c.contorno()
    sal.append(c.imagen())
    return sal


# ================================================================ Flecha de fuego
FUEGO = [(0.3, 'W'), (0.52, 'o2'), (0.78, 'r3'), (1.0, 'r2')]
FUEGO_FRIO = [(0.45, 'r3'), (1.0, 'r2')]
CARGA_ARCO = [0, 30, 52, 72, 72, 72]        # cuánto se abre el arco (grados a cada lado) por cuadro
CARGA_BRASA = [19, 15, 11, 0, 0, 0]          # a qué distancia vienen las brasas que se juntan


def flecha_carga():
    """8 direcciones × 6 cuadros de 48×48. 0-3 (se reparte en 1.45 s): brasas que se juntan, el arco nace y se
    abre; 4-5 (bucle rápido): la cuerda tensa con la flecha al rojo blanco, que late."""
    T, m = 48, 24
    filas = []
    for r in range(8):
        a = math.radians(r * 45)
        ux, uy, nx, ny = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
        R = 13.0
        cx, cy = m - ux * 4, m - uy * 4
        cuad = []
        for k in range(6):
            c = L(T, T)
            tmax = CARGA_ARCO[k]
            tens = k >= 4
            ph = k * 1.9 + r
            if tmax:
                tr = math.radians(tmax)
                tip = [(cx + ux * R * math.cos(tr) + s * nx * R * math.sin(tr),
                        cy + uy * R * math.cos(tr) + s * ny * R * math.sin(tr)) for s in (-1, 1)]
                atras = 6 if k == 4 else 7 if k == 5 else 0
                nk = ((tip[0][0] + tip[1][0]) / 2 - ux * atras, (tip[0][1] + tip[1][1]) / 2 - uy * atras)
                grueso = [0, 1.5, 2.0, 2.4, 2.6, 3.0][k]
                for y in range(T):
                    for x in range(T):
                        dx, dy = x + 0.5 - cx, y + 0.5 - cy
                        rr = math.hypot(dx, dy)
                        th = math.degrees(math.atan2(dx * nx + dy * ny, dx * ux + dy * uy))
                        if abs(th) > tmax:
                            continue
                        q = abs(th) / tmax
                        w = grueso * (1 - 0.6 * q * q) * (1 + 0.15 * math.sin(th * 0.2 + ph))
                        f = abs(rr - R) / max(w, 0.5)
                        if f > 1:
                            continue
                        c.p(x, y, _banda(FUEGO if k >= 2 else FUEGO_FRIO, f + 0.25 * q))
                if k >= 3:                                   # la flecha: nace en el lomo del arco y apunta afuera
                    # (sin cuerda dentro del arco: así no se forma una mira)
                    fl = L(T, T)                             # va en su propia capa, con su contorno encima del arco
                    na = (cx + ux * (R - 1), cy + uy * (R - 1))
                    hx, hy = cx + ux * (R + 4), cy + uy * (R + 4)
                    hoja_corte(fl, na[0], na[1], hx, hy, 0.6, [(1.0, 'W' if tens else 'r3')], pico=0.9)
                    if tens:
                        lp = 9 if k == 5 else 8
                        for y in range(T):
                            for x in range(T):
                                dx, dy = x + 0.5 - hx, y + 0.5 - hy
                                t, d = dx * ux + dy * uy, abs(dx * nx + dy * ny)
                                if 0 <= t <= lp and d <= 3.0 * (lp - t) / lp + 0.3:
                                    fl.p(x, y, 'W' if d < 1.1 * (lp - t) / lp + 0.4 else 'o2' if k == 5 else 'r3')
                # lenguas de fuego que suben (hacia arriba de la pantalla)
                rnd = random.Random(r * 13 + k * 5)
                for i in range(2 + k):
                    th = math.radians(rnd.uniform(-tmax, tmax) * 0.9)
                    bx = cx + ux * R * math.cos(th) + nx * R * math.sin(th)
                    by = cy + uy * R * math.cos(th) + ny * R * math.sin(th)
                    ln = rnd.uniform(2, 3 + k * (1.3 if k == 5 else 1.0))
                    for q2 in range(int(ln)):
                        lx = bx + math.sin(q2 * 0.9 + ph + i) * 0.8
                        ly = by - 2 - q2
                        if c.vacio(lx, ly):
                            c.p(lx, ly, 'o2' if q2 < ln * 0.3 and k >= 3 else 'r3' if q2 < ln * 0.7 else 'r2')
            else:                                            # 0: chispa que prende en la mano
                bx, by = cx + ux * R, cy + uy * R
                estrella(c, bx, by, 1.2, [(-90, 2.5, 30), (30, 1.2, 40), (150, 1.2, 40)], 'r3')
                c.p(bx, by, 'W')
            # brasas que vienen hacia el arco (cada vez más cerca)
            if CARGA_BRASA[k]:
                for i in range(6):
                    an = i * 60 + 25 + k * 17
                    dd = CARGA_BRASA[k] + (i % 2) * 2
                    bx = cx + ux * R * 0.6 + math.cos(math.radians(an)) * dd
                    by = cy + uy * R * 0.6 + math.sin(math.radians(an)) * dd
                    esquirla(c, bx, by, an + 180, 2 if k < 2 else 3, 'o2' if i % 2 else 'r3', 'r2')
            c.contorno()
            if tmax and k >= 3:
                fl.contorno()
                c.encima(fl)
            cuad.append(c.imagen())
        filas.append(cuad)
    return filas


def flecha():
    """8 direcciones × 2 cuadros de 32×32: punta blanca al rojo, cuerpo de fuego y cola que se rompe en tramado."""
    filas = []
    for r in range(8):
        a = math.radians(r * 45)
        ux, uy, nx, ny = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
        cuad = []
        for k in range(2):
            c = L(32, 32)
            for y in range(32):
                for x in range(32):
                    px, py = x + 0.5 - 16, y + 0.5 - 16
                    t, d = px * ux + py * uy, px * nx + py * ny
                    if 4 <= t <= 12:                              # punta
                        w = 3.2 * (12 - t) / 8 + 0.3
                        if abs(d) <= w:
                            c.p(x, y, 'W' if abs(d) < w * 0.55 else 'r3')
                        continue
                    if -14 <= t < 4:                              # cuerpo de fuego que ondula y se afina hacia atrás
                        g = (t + 14) / 18
                        w = 0.6 + 2.2 * g ** 0.8 * (0.8 + 0.3 * math.sin(t * 0.8 + k * 2.6))
                        dd = d - 0.9 * math.sin(t * 0.5 + k * 3.0) * (1 - g)
                        if abs(dd) > w:
                            continue
                        if t < -7 and (x + y + k) % 2:            # la cola se rompe en tramado
                            continue
                        f = abs(dd) / w
                        col = 'W' if f < 0.3 and t > -3 else 'o2' if f < 0.55 and t > -8 else 'r3' if f < 0.8 else 'r2'
                        c.p(x, y, col)
            for j in range(3):                                    # brasas que se quedan atrás
                t = -15 - j * 2 - k
                s = ((j + k) % 3 - 1) * 2
                c.p(16 + ux * t + nx * s, 16 + uy * t + ny * s, 'r3' if j == 0 else 'r2')
            c.contorno()
            cuad.append(c.imagen())
        filas.append(cuad)
    return filas


# Columna del estallido: el dibujo de forma_efectos pasado a rojo de Sukuna. Núcleo blanco; amarillo y naranja pasan a
# rojo (vivo y medio) y los rojos bajan un tono; el naranja queda solo como un hilo junto al blanco. El humo gris pasa a negro y
# rojo oscuro (el tono medio, en tramado de los dos). El cuadro 0 es un destello blanco puro.
MAPA_COLUMNA = {(0xff, 0xd8, 0x60): COL['r3'], (0xf0, 0x90, 0x30): '#d62b33',
                (0xd6, 0x2b, 0x33): COL['r2'], (0xa0, 0x1d, 0x2b): COL['r1'],
                (0xb8, 0xb4, 0xbc): COL['r2'], (0x77, 0x7c, 0x85): COL['r1'],
                (0x2c, 0x29, 0x33): COL['K'], (0x13, 0x11, 0x1b): COL['K']}
HUMO_MEDIO = (0x3e, 0x3a, 0x47)                  # tono medio del humo: tramado rojo oscuro / negro


def _columna_roja(im):
    src = im.load()
    sal = _recolor(im, MAPA_COLUMNA)
    px = sal.load()
    hx = lambda h: (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    blanco = (0xfc, 0xfb, 0xf9)
    for y in range(im.height):
        for x in range(im.width):
            q = src[x, y]
            if not q[3]:
                continue
            if q[:3] == HUMO_MEDIO:
                px[x, y] = hx(COL['r1'] if (x + y) % 2 else COL['K'])
            elif q[:3] == (0xff, 0xd8, 0x60) and any(
                    0 <= x + a < im.width and 0 <= y + b < im.height and src[x + a, y + b][:3] == blanco
                    and src[x + a, y + b][3] for a, b in V4):
                px[x, y] = hx(COL['o2'])         # hilo de naranja pegado al alma blanca
    return sal


def _recolor(im, mapa):
    sal = im.copy()
    px = sal.load()
    for y in range(sal.height):
        for x in range(sal.width):
            q = px[x, y]
            if q[3] and q[:3] in mapa:
                h = mapa[q[:3]]
                px[x, y] = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    return sal


def _contorno_im(im, color=COL['K']):
    sal = im.copy()
    px, src = sal.load(), im.load()
    k = (int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16), 255)
    for y in range(im.height):
        for x in range(im.width):
            if src[x, y][3]:
                continue
            if any(0 <= x + a < im.width and 0 <= y + b < im.height and src[x + a, y + b][3] for a, b in V4):
                px[x, y] = k
    return sal


def flecha_columna():
    CW, CH, CB = FE.CW, FE.CH, FE.CB
    viejos = FE.flecha_columna()
    sal = []
    # 0: DESTELLO. Revienta en el suelo: mancha blanca con púas, columna blanca que ya sube y chispas al aire.
    c = L(CW, CH)
    cx = CW / 2
    for y in range(CB - 120, CB + 1):
        h = CB - y
        w = 15 + 9 * (1 - h / 120) ** 2 + 2.5 * math.sin(h * 0.21)
        if h > 104:
            w *= math.sqrt(max(0.0, 1 - ((h - 104) / 18) ** 2))
        for x in range(int(cx - w), int(cx + w) + 1):
            c.p(x, y, 'W')
    for y in range(CB - 26, CB + 18):
        for x in range(int(cx - 72), int(cx + 73)):
            dx, dy = (x + 0.5 - cx) / 62, (y + 0.5 - CB) / 20
            a = math.atan2(dy, dx)
            if math.hypot(dx, dy) <= 1 + 0.18 * math.sin(a * 7 + 1) + 0.12 * math.sin(a * 13):
                c.p(x, y, 'W')
    for ang, ln in ((-150, 26), (-118, 34), (-62, 36), (-30, 24), (-100, 20), (-80, 22)):
        ra = math.radians(ang)
        hoja_corte(c, cx + math.cos(ra) * 18, CB - 14 + math.sin(ra) * 10,
                   cx + math.cos(ra) * (18 + ln), CB - 14 + math.sin(ra) * (10 + ln), 2.2, BLANCO, pico=0.3)
    c.contorno()
    sal.append(c.imagen())
    for k in range(1, 8):
        im = viejos[k].copy()                    # colores de fuego originales (sin pasar a rojo)
        if k <= 6:
            im = _contorno_im(im)
        sal.append(im)
    return tira(sal)


def fuego_suelo():
    sal = []
    for k in range(3):
        c = L(12, 12)
        m = FE.llama_mascara(12, 12, 6, 10, 7, 4, k, lenguas=2, amp=3.5, semilla=3)
        m = {(x, y) for (x, y) in m if 1 <= x <= 10 and 1 <= y <= 10}
        for (x, y) in m:
            c.p(x, y, 'r2')
        for (x, y) in m:
            if (x + 1, y) in m and (x - 1, y) in m and (x, y - 1) in m:
                c.p(x, y, 'r3')
        for (x, y) in m:
            if all((x + a, y + b) in m for a in (-1, 0, 1) for b in (-2, 0)) and y >= 7:
                c.p(x, y, 'o2')
        c.contorno()
        sal.append(c.imagen())
    return tira(sal)


# ================================================================ héroe transformado
# Las poses salen de heroe-golpes (forma_arte.py pone la cara de la forma). Dos colores de la pose 4 no estaban en
# la paleta: se pasan al tono más cercano que sí está.
# Los zarpazos usan las poses 0, 1 y 3, que antes eran el mismo brazo estirado. Ahora cada una tiene su brazo y
# la mano abierta con uñas rojas (garra de Sukuna):
#   0 = zarpa ALTA (brazo arriba, uñas hacia arriba), 1 = zarpa BAJA (brazo abajo, uñas hacia abajo),
#   3 = remate: brazo recto y la garra abierta en abanico, más grande.
ARREGLA_HEROE = {(0xcf, 0xc8, 0xba): '#b8b4bc', (0x9a, 0xa4, 0xae): '#8a9cac'}
HB = {'m': '#3e3a47', 'l': '#2c2933', 'k': '#46507a', 'f': '#fcd2a3', 'e': '#e79877', 'i': '#fcfbf9',
      'R': COL['r3'], 'D': COL['r2'], 'a': '#191622'}
# hombro, mano, dirección de las uñas (grados) y abanico de las uñas
BRAZOS = {0: ((19.5, 17.5), (22.5, 12.5), -62, (-30, 0, 30), 3),
          1: ((19.5, 18.5), (22.5, 21.5), 48, (-30, 0, 30), 3),
          3: ((19.5, 18.0), (21.6, 18.0), 0, (-48, 0, 48), 3)}


def _brazo_garra(celda, pose):
    """Borra el brazo estirado de la celda (26×28) y dibuja el de la pose con su garra."""
    hx = lambda h: (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    px = celda.load()
    for y in range(14, 23):                      # fuera el brazo viejo (todo lo que sale del cuerpo a la derecha)
        for x in range(19, 26):
            if y >= 16 or x >= 21:
                px[x, y] = (0, 0, 0, 0)
    for y in range(17, 21):                      # cierra el costado del cuerpo
        px[19, y] = hx(HB['k'])
    (sx, sy), (mx, my), ua, abanico, lu = BRAZOS[pose]
    c = L(26, 28)
    n = 8
    for q in range(n + 1):                       # manga: de hombro a muñeca, 2 px de grueso
        t = q / n
        x, y = sx + (mx - sx) * t * 0.8, sy + (my - sy) * t * 0.8
        c.p(x, y, 'm')
        c.p(x, y + 1, 'l')
    wx, wy = sx + (mx - sx) * 0.8, sy + (my - sy) * 0.8
    c.p(wx, wy, 'i')                             # puño blanco de la manga
    for dx in (0, 1):                            # mano 2×2
        for dy in (0, 1):
            c.p(mx - 0.5 + dx, my - 0.5 + dy, 'f' if dy == 0 else 'e')
    garra = L(26, 28)
    for d in abanico:                            # uñas: salen de la mano, punta roja viva
        a = math.radians(ua + d)
        for q in range(1, lu + 1):
            garra.p(mx + 0.5 + math.cos(a) * (q + 0.6), my + 0.5 + math.sin(a) * (q + 0.6), 'R' if q >= lu - 1 else 'D')
    c.contorno('k')
    garra.contorno('a')
    c.encima(garra)
    for (x, y), col in c.px.items():
        if 0 <= x < 26 and 0 <= y < 28 and (px[x, y][3] == 0 or x >= 20):
            if col == 'k' and px[x, y][3]:
                continue                         # el contorno no tapa al cuerpo
            px[x, y] = hx(HB[col])
    return celda


def heroe_forma_golpes():
    import forma_arte
    im = _recolor(forma_arte.hoja_forma('heroe-golpes', 26), ARREGLA_HEROE)
    for col in range(im.width // 26):            # la pose 1 cruzaba el brazo sobre el pecho: lleva el pecho de la 0
        im.paste(im.crop((col * 26, 15, col * 26 + 20, 23)), (col * 26, 28 + 15))
    for pose in BRAZOS:
        for col in range(im.width // 26):
            caja = (col * 26, pose * 28, col * 26 + 26, pose * 28 + 28)
            im.paste(_brazo_garra(im.crop(caja), pose), caja[:2])
    return im


# Vuelta a los colores de fuego (naranja/amarillo) de antes de E3, conservando las formas nuevas.
A_FUEGO = {(0xf0, 0x90, 0x30): '#ffd860', (0xf0, 0x48, 0x48): '#f09030',
           (0xb0, 0x20, 0x3a): '#d62b33', (0xd6, 0x2b, 0x33): '#d62b33', (0x5c, 0x10, 0x30): '#a01d2b'}


def _fuego(im):
    px = im.load()
    sal = im.copy()
    q = sal.load()
    for y in range(im.height):
        for x in range(im.width):
            c = px[x, y]
            if c[3] and c[:3] in A_FUEGO:
                h = A_FUEGO[c[:3]]
                q[x, y] = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    return sal


def hojas():
    return {
        'zarpazo-arco.png': hoja(zarpazo_arco()),
        'zarpazo-cruz.png': tira(zarpazo_cruz()),
        'desmantelar.png': hoja(desmantelar()),
        'partir.png': tira(partir()),
        'flecha-carga.png': _fuego(hoja(flecha_carga())),
        'flecha.png': _fuego(hoja(flecha())),
        'flecha-columna.png': _fuego(flecha_columna()),
        'fuego-suelo.png': _fuego(fuego_suelo()),
        'heroe-forma-golpes.png': heroe_forma_golpes(),
    }


if __name__ == '__main__':
    destino = sys.argv[1] if len(sys.argv) > 1 else None
    for n, im in hojas().items():
        print(n, im.size)
        if destino:
            os.makedirs(destino, exist_ok=True)
            im.save(os.path.join(destino, n))
