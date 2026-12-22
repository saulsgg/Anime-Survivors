"""Efectos grandes de Itadori (rework grande, entrega 4). Mismos nombres y medidas de hoja que ya usa el juego.

- divergente-puno.png        3 cuadros x 8 direcciones de 32x32: puno celeste con pinceladas negras.
- divergente-eco-oscuro.png  5 de 48x48: el segundo impacto revienta y deja un hueco de tinta.
- blackflash.png             6 de 96x96: rayos negros con orilla roja que envuelven al enemigo.
- blackflash-normal.png      3 de 24x24: chispazo corto.
- bf-manga.png               1 de 640x640: rayones de tinta para la imagen en blanco y negro.
- sismico-golpe(-grande)     7 cuadros: placas del suelo que se levantan y vuelven a caer.
"""
import math
import os
import random
import sys

from PIL import Image

sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'goyo_nuevo')]
from motor import Capa, Lienzo      # noqa: E402

CEL = {'k': '#0b0a18', '1': '#1f3fc4', '2': '#2f7cf0', '3': '#5fc6ff', '4': '#c8f4ff', '5': '#ffffff'}
ROJ = {'k': '#0b0a18', 'o': '#5a0d1c', 'r': '#d92a30', 'R': '#ff6a55', 'b': '#ffffff'}
PIS = {'k': '#0b0a18', 'n': '#1b1c2a', 'd': '#31343f', 'm': '#4b505c', 'c': '#767c88', 'l': '#a9aeb6'}


def tira(cs, filas=1):
    n = len(cs) // filas
    w, h = cs[0].size
    o = Image.new('RGBA', (w * n, h * filas))
    for i, c in enumerate(cs):
        o.paste(c, (i % n * w, i // n * h))
    return o


def _p(cx, cy, a, r, e=1):
    return cx + math.cos(a) * r, cy + math.sin(a) * r * e


def pincel(c, pts, r0, r1, k, medio=1.0):
    """Trazo de pincel: grueso en medio y fino en las puntas."""
    n = len(pts) - 1
    for i in range(n):
        u, v = i / n, (i + 1) / n
        g = lambda t: r0 + (r1 - r0) * t + medio * math.sin(math.pi * t)
        c.tramo(pts[i], pts[i + 1], g(u), g(v), k)


def curva(a, b, comba, n=7):
    """Arco de a hacia b, combado `comba` px hacia un lado."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy) or 1
    return [(a[0] + dx * t - dy / d * comba * math.sin(math.pi * t), a[1] + dy * t + dx / d * comba * math.sin(math.pi * t))
            for t in [i / n for i in range(n + 1)]]


# ---------------------------------------------------------------- puno divergente
def puno_div(ang, i):
    W = 32
    L, c = Lienzo(W, W, CEL), Capa(W, W, CEL)
    ca, sa = math.cos(ang), math.sin(ang)
    P = lambda x, y: (16 + x * ca - y * sa, 16 + x * sa + y * ca)
    if i == 0:                                            # la energia se junta en el puno
        c.poli([P(-13, 0), P(-3, -5), P(6, -4), P(9, 0), P(6, 4), P(-3, 5)], '2')
        c.poli([P(-8, 0), P(-1, -3.4), P(6, -2.6), P(8, 0), P(6, 2.6), P(-1, 3.4)], '4')
        c.disco(*P(3, 0), 2.6, '5')
        for y, x0 in ((-5.4, -11), (5.2, -9)):
            pincel(c, [P(x0, y * .7), P(-3, y), P(5, y * .9)], .3, .5, 'k', .8)
    elif i == 1:                                          # pega: oleada celeste que se abre, con pincel negro encima
        lenguas = ((-11.5, 7, 2.4), (-6.5, 12.6, 2.8), (-.5, 15, 3.2), (5.6, 11.6, 2.8), (11.8, 8.4, 2.2))
        for y, x, r in lenguas:
            c.tramo(P(-3, y * .3), P(x, y), r + 1.2, .4, '2')
        c.tramo(P(-14, 1), P(-2, 0), .5, 4.4, '2')
        for y, x, r in lenguas:
            c.tramo(P(-2, y * .25), P(x - 2.6, y * .86), r, .3, '3')
        c.disco(*P(2, 0), 5.2, '3')
        c.tramo(P(-9, .5), P(1, 0), .4, 3.2, '4')
        for y, x, r in lenguas[1:4]:
            c.tramo(P(1, 0), P(x - 5, y * .7), 2.8, .4, '5')
        pincel(c, curva(P(-13, -3), P(8, -13), -3.4), .3, .3, 'k', 1.5)
        pincel(c, curva(P(-10, 5), P(6, 14), 3), .3, .3, 'k', 1.3)
        pincel(c, curva(P(-4, -3.4), P(11, -4.4), 2), .2, .2, 'k', .75)
        pincel(c, curva(P(-1, 5), P(12.5, 2.6), 2.4), .2, .2, 'k', .75)
    else:                                                 # se rompe en pinceladas
        for s in (-1, 1):
            c.tramo(P(4, 8 * s), P(10, 11 * s), 1.1, .4, '2')
            c.tramo(P(9, 4 * s), P(14, 5.4 * s), 1.0, .4, '3')
            pincel(c, [P(-6, 8 * s), P(1, 11.6 * s), P(6, 13.6 * s)], .3, .3, 'k', .7)
        c.tramo(P(11, 0), P(14.6, 0), .9, .5, '4')
        c.disco(*P(-4, 3), .8, 'k')
        c.disco(*P(-8, -4), .8, 'k')
    L.pega_capa(c)
    return L.imagen()


def eco(i):
    """Segundo impacto: revienta desde adentro, tinta negra alrededor y un hueco que se cierra."""
    W, C = 48, 24
    L, c = Lienzo(W, W, CEL), Capa(W, W, CEL)
    rnd = random.Random(7)
    pts = [(j * math.pi * 2 / 9 + rnd.uniform(-.2, .2), rnd.uniform(.78, 1.12)) for j in range(9)]

    def estrella(r, hondo, k, gira=0):
        q = []
        for j, (a, m) in enumerate(pts):
            b = pts[(j + 1) % 9][0] + (math.pi * 2 if j == 8 else 0)
            q += [_p(C, C, a + gira, r * m), _p(C, C, (a + b) / 2 + gira, r * hondo)]
        c.poli(q, k)

    if i == 0:
        estrella(11, .5, 'k')
        estrella(8, .5, '5')
    elif i == 1:
        estrella(22, .5, 'k')
        estrella(18.5, .5, '2', .05)
        estrella(15, .52, '3', .1)
        estrella(10.5, .55, '5', .1)
        for j in range(0, 9, 2):
            a = pts[j][0] + .34
            pincel(c, curva(_p(C, C, a, 5), _p(C, C, a + .25, 20), 2), .3, .3, 'k', .9)
    elif i == 2:
        for j, (a, m) in enumerate(pts):
            c.tramo(_p(C, C, a, 12), _p(C, C, a, 21 * m), 3.0, .5, 'k')
            c.tramo(_p(C, C, a, 12), _p(C, C, a, 17.5 * m), 1.9, .4, '3' if j % 2 else '2')
        c.poli([_p(C, C, j * math.pi / 8, 12.5 if j % 2 else 9.4) for j in range(16)], 'k')
        c.poli([_p(C + 1, C + 1, j * math.pi / 5, 6 if j % 2 else 4) for j in range(10)], '1')
        c.poli([_p(C + 1.4, C + 2, j * math.pi / 5, 5 if j % 2 else 3.2) for j in range(10)], 'k')
        for a, r, q in ((.4, 8.2, 1.5), (2.2, 8.6, 1.3), (3.9, 8, 1.6), (5.3, 8.6, 1.1)):
            c.disco(*_p(C, C, a, r), q, '4')
    elif i == 3:
        c.poli([_p(C, C, j * math.pi / 5, 8.4 if j % 2 else 4.6, .8) for j in range(10)], 'k')
        for j, (a, m) in enumerate(pts):
            pincel(c, curva(_p(C, C, a, 11), _p(C, C, a + .2, 20 * m), 1.6), .3, .3, 'k' if j % 3 else '2', .9)
    else:
        for j, (a, m) in enumerate(pts):
            if j % 2 == 0:
                c.disco(*_p(C, C, a + .1, 19 * m), .9, 'k')
        c.tramo((C - 3, C), (C + 2, C + 1), 1.2, .5, 'k')
    L.pega_capa(c)
    return L.imagen()


# ---------------------------------------------------------------- Black Flash
def _rayo(rnd, a, b, quiebra, n):
    """Linea quebrada de a hasta b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy) or 1
    q = [a]
    for i in range(1, n):
        t, o = i / n, rnd.uniform(.5, 1) * quiebra * (1 if i % 2 else -1)
        q.append((a[0] + dx * t - dy / d * o, a[1] + dy * t + dx / d * o))
    return q + [b]


def blackflash(i):
    """Cintas negras con orilla roja: salen del golpe, envuelven al enemigo y se rompen en gotas."""
    W, C = 96, 48
    L, c = Lienzo(W, W, ROJ), Capa(W, W, ROJ)
    rnd = random.Random(21)
    rayos = []
    for j in range(8):
        a = j * math.pi / 4 + rnd.uniform(-.22, .22)
        r = rnd.uniform(33, 45) if j % 2 == 0 else rnd.uniform(24, 33)
        rayos.append((_rayo(rnd, _p(C, C, a, 7), _p(C, C, a + rnd.uniform(-.2, .2), r), 4.4, 4), j % 2 == 0))
    cintas = []                                           # vueltas abiertas alrededor del enemigo
    for a0, giro, r, e, inc in ((.3, 4.0, 20, .55, -.35), (3.4, 3.7, 24, .5, .45)):
        q = []
        for k in range(15):
            t = a0 + giro * k / 14
            rr = r + (3.0 if k % 2 else -1.6)
            x, y = math.cos(t) * rr, math.sin(t) * rr * e
            q.append((C + x * math.cos(inc) - y * math.sin(inc), C + x * math.sin(inc) + y * math.cos(inc)))
        cintas.append(q)

    def linea(q, g, k, desde=0, hasta=1.0):
        n = len(q) - 1
        for s in range(n):
            if desde <= s / n < hasta:
                u, v = s / n, (s + 1) / n
                c.tramo(q[s], q[s + 1], max(.25, g * (1 - .75 * u)), max(.25, g * (1 - .75 * v)), k)

    def lineac(q, g, k, desde=0, hasta=1.0):
        n = len(q) - 1
        for s in range(n):
            if desde <= s / n < hasta:
                f = lambda t: max(.3, g * (.25 + math.sin(math.pi * min(1, t)) * .85))
                c.tramo(q[s], q[s + 1], f(s / n), f((s + 1) / n), k)

    def todo(gr, gc, desde, hasta, cd, ch):
        for ex, k in ((1.9, 'r'), (0, 'k')):
            for q, largo in rayos:
                linea(q, (gr if largo else gr * .7) + ex * .62, k, desde, hasta)
            for q in cintas:
                lineac(q, gc + ex * .5, k, cd, ch)

    if i == 0:                                            # fogonazo: blanco con tinta
        q = []
        for j in range(20):
            q.append(_p(C, C, j * math.pi / 10 + .1, (25 + rnd.uniform(-5, 7)) if j % 2 == 0 else 9))
        c.poli([(C + (x - C) * 1.18, C + (y - C) * 1.18) for x, y in q], 'k')
        c.poli(q, 'b')
        c.disco(C, C, 4.5, 'k')
    elif i == 1:
        todo(2.8, 2.0, 0, 1, 0, .6)
        c.disco(C, C, 9.5, 'r')
        c.disco(C, C, 8.2, 'k')
        c.poli([_p(C, C, j * math.pi / 4 + .3, 6.5 if j % 2 else 2.4) for j in range(8)], 'b')
    elif i == 2:
        todo(2.4, 2.4, 0, 1, 0, 1)
        c.disco(C, C, 7.4, 'r')
        c.disco(C, C, 6, 'k')
    elif i == 3:
        todo(1.7, 2.0, .3, 1, .15, 1)
    elif i == 4:
        todo(1.0, 1.1, .7, 1, .55, 1)
    L.pega_capa(c)
    r2 = random.Random(5)                                 # chispas y gotas
    if 1 <= i <= 5:
        for j in range(20):
            a, r = r2.uniform(0, 6.28), r2.uniform(16, 27) + i * 3.4
            x, y = _p(C, C, a, r)
            x, y = int(x), int(y + max(0, i - 2) * 1.5)
            if j % 5 >= 6 - i or L.g[min(W - 2, max(0, y))][min(W - 2, max(0, x))]:
                continue
            L.g[y][x] = 'R' if j % 3 == 0 and i < 4 else 'r'
            if j % 2 and i < 5:
                L.g[y][x + 1] = 'r'
                L.g[y + 1][x] = 'o'
    return L.imagen()


def bf_normal(i):
    W, C = 24, 12
    L, c = Lienzo(W, W, ROJ), Capa(W, W, ROJ)
    if i == 0:
        c.poli([_p(C, C, j * math.pi / 5 + .3, 8.5 if j % 2 else 3.6) for j in range(10)], 'k')
        c.poli([_p(C, C, j * math.pi / 5 + .3, 6.4 if j % 2 else 2.6) for j in range(10)], 'b')
    elif i == 1:
        for j in range(5):
            a = j * 1.257 + .3
            c.tramo(_p(C, C, a, 2), _p(C, C, a, 10.5), 1.9, .5, 'r')
            c.tramo(_p(C, C, a, 2), _p(C, C, a, 9.5), 1.0, .3, 'k')
        c.disco(C, C, 2, 'b')
    else:
        for j in range(5):
            c.tramo(_p(C, C, j * 1.257 + .3, 8), _p(C, C, j * 1.257 + .3, 10.5), .7, .5, 'k' if j % 2 else 'r')
    L.pega_capa(c)
    return L.imagen()


def manga(i):
    """Rayones de tinta que apuntan al golpe: dejan libre el centro. Van sobre la pantalla en blanco y negro."""
    W, C = 640, 320
    L, c = Lienzo(W, W, {'k': '#0b0a18', 'b': '#ffffff'}), Capa(W, W, {'k': '#0b0a18', 'b': '#ffffff'})
    rnd = random.Random(40 + i)
    a = 0
    while a < math.pi * 2 - .03:
        g = rnd.uniform(.02, .075)
        r = rnd.uniform(64, 118)
        k = 'b' if rnd.random() < .22 else 'k'
        c.poli([_p(C, C, a, 318), _p(C, C, a + g / 2, r), _p(C, C, a + g, 318)], k)
        a += g + rnd.uniform(.05, .17)
    L.pega_capa(c)
    return L.imagen()


# ---------------------------------------------------------------- golpe sismico
def placas(i, esc=1.0, w=96, h=60, cx=48, cy=36):
    """El suelo se parte en placas que se levantan hacia afuera, y vuelven a caer dejando el craterito."""
    L = Lienzo(w, h, PIS)
    rnd = random.Random(11)
    R = 36 * esc if esc == 1 else 52
    n = 9 if esc == 1 else 13
    alto = [.3, .8, 1, 1, .8, .35, 0][i]
    sale = [.45, .8, 1, 1, 1, 1, 1][i]
    # crater
    c = Capa(w, h, PIS)
    q = []
    for j in range(22):
        a = j * math.pi / 11
        q.append(_p(cx, cy, a, R * .52 * sale * (1.12 if j % 2 else .86), .5))
    if i < 6:
        c.poli(q, 'n')
        c.poli([(cx + (x - cx) * .62, cy + 1 + (y - cy) * .55) for x, y in q], 'k')
    for j in range(n + 2):                                # grietas que salen del crater
        a = j * math.pi * 2 / (n + 2) + .2
        z = R * (1.04 + (j % 3) * .06) * sale
        c.tramo(_p(cx, cy, a, R * .4 * sale, .5), _p(cx, cy, a + .1, R * .72 * sale, .5), 1.0, .7, 'k' if i < 6 else 'n')
        c.tramo(_p(cx, cy, a + .1, R * .72 * sale, .5), _p(cx, cy, a - .04, z, .5), .7, .4, 'k' if i < 6 else 'n')
    L.pega_capa(c)
    if i == 6:
        return L.imagen()
    # placas, de atras hacia delante
    ps = []
    for j in range(n):
        a = j * math.pi * 2 / n + rnd.uniform(-.16, .16) + .15
        ps.append((math.sin(a), a, (1.45, .6, 1.05)[j % 3] * rnd.uniform(.9, 1.1), (1.0, .62, .86)[j % 3]))
    for _, a, m, an in sorted(ps):
        r0, r1 = R * (.36 + .13 * m) * sale, R * (.66 + .16 * m) * sale
        da = math.pi / n * .84 * an
        hz = (9 if esc == 1 else 12) * alto * m           # cuanto sube el filo de adentro
        A, B = _p(cx, cy, a - da, r0, .5), _p(cx, cy, a + da, r0, .5)
        D, E = _p(cx, cy, a - da * .8, r1, .5), _p(cx, cy, a + da * .8, r1, .5)
        M = _p(cx, cy, a + da * .2, r1 * 1.1, .5)
        A2, B2 = (A[0] + math.cos(a) * hz * .35, A[1] - hz), (B[0] + math.cos(a) * hz * .35, B[1] - hz * .82)
        Mi = ((A2[0] + B2[0]) / 2 - math.cos(a) * 1.5, (A2[1] + B2[1]) / 2 - 1.2 * alto)
        c = Capa(w, h, PIS)
        c.poli([A2, Mi, B2, E, M, D], 'm')                # cara de arriba (la calle)
        izq = math.cos(a) < 0
        c.poli([A2, Mi, B2, ((B2[0] + E[0]) / 2, (B2[1] + E[1]) / 2), ((A2[0] + D[0]) / 2, (A2[1] + D[1]) / 2)], 'c' if izq or math.sin(a) < -.3 else 'm')
        if math.sin(a) < .35:                             # atras: se ve el grueso roto por dentro
            c.poli([A2, Mi, B2, (B2[0], B2[1] + 2.4 + alto), (Mi[0], Mi[1] + 3.6 + alto), (A2[0], A2[1] + 2.4 + alto)], 'd')
        L.pega_capa(c, borde='k')
        if alto > .3:                                     # filo de luz en el borde levantado
            f = Capa(w, h, PIS)
            f.tramo(A2, Mi, .5, .5, 'l')
            f.tramo(Mi, B2, .5, .5, 'l' if izq else 'c')
            L.pega_capa(f)
    return L.imagen()


# ---------------------------------------------------------------- polvo
POL = {'k': '#0b0a18', 'a': '#d8d4dc', 'b': '#a9a5b2', 'c': '#7b7888', 'd': '#55536a', 'm': '#4b505c', 'l': '#a9aeb6'}


def nubes(c, bolas, seca=0):
    """Nube de una sola masa: luz arriba a la izquierda. bolas = [(x, y, r)]; `seca` 0..2: se apaga y se rompe."""
    t = ('cba', 'dcb', 'ddc')[seca]
    bolas = [b for b in bolas if b[2] >= 1]
    for n, (dx, k) in enumerate(((0, 1), (.2, .76), (.42, .42))):
        for x, y, r in bolas:
            if n == 0 or r > 1.8:
                c.disco(x - r * dx * .8, y - r * dx * 1.1, r * k, t[n])


def polvo_sismico(i, esc=1.0, w=96, h=60):
    """Polvo que sale a ras de suelo hacia los lados (deja libre al heroe) y piedras que saltan."""
    cx, cy = w / 2, h / 2 + (6 if esc == 1 else 8)
    L, c = Lienzo(w, h, POL), Capa(w, h, POL)
    rnd = random.Random(5)
    lejos = [.42, .74, .92, 1.02, 1.08, 1.1, 1.1][i]
    gordo = [.7, 1, .95, .72, .42, 0, 0][i]
    seca = [0, 0, 0, 1, 2, 2, 2][i]
    R = 38 * esc
    for lado in (-1, 1):
        bolas = []
        for k in range(7):                               # la nube de cada lado: grande abajo, chica adelante y arriba
            a = (k - 3) * .27 + rnd.uniform(-.06, .06)
            d = R * lejos * rnd.uniform(.84, 1.06)
            r = (6.4 - abs(k - 3) * 1.15) * esc * gordo * rnd.uniform(.85, 1.1)
            bolas.append((cx + lado * math.cos(a) * d, cy + math.sin(a) * d * .5 - r * .5 - i * .8, r))
        nubes(c, bolas, seca)
    L.pega_capa(c)
    if i < 6:                                            # piedras
        p = Capa(w, h, POL)
        for k in range(8):
            u = (i + 1) / 6
            x = cx + (k - 3.5) * 8.6 * esc * (.4 + u * .7)
            y = cy - (17 + (k * 7 % 5) * 3) * esc * math.sin(math.pi * min(1, u * .96)) - 2
            if k % 3 == 0:
                p.poli([(x - 1.6, y + 1), (x - .6, y - 1.6), (x + 1.6, y - .8), (x + 1.2, y + 1.4)], 'l')
            else:
                p.disco(x, y, .8, 'l' if k % 2 else 'm')
        L.pega_capa(p, borde='k')
    return L.imagen()


def polvo_pies(i):
    """Polvo que deja la embestida, atras del pie (mira a la derecha): 36x20, pies en (18, 17)."""
    L, c = Lienzo(36, 20, POL), Capa(36, 20, POL)
    bolas = (((15, 14, 3.4), (10, 15, 2.4), (19, 15, 2)), ((12, 12.6, 4.4), (6, 14.4, 3), (18, 14.6, 2.6)),
             ((9, 11, 4), (3.6, 13, 2.4), (16, 14, 2.4)), ((7, 9.6, 2.4), (13, 12, 1.6), (2.6, 11.6, 1.2)))[i]
    nubes(c, bolas, (0, 0, 1, 2)[i])
    L.pega_capa(c)
    return L.imagen()


def choque(i):
    """Remate de la embestida: 32x32, golpe con pinceladas."""
    L, c = Lienzo(32, 32, CEL), Capa(32, 32, CEL)
    pts = [(j * math.pi / 4 + (.18 if j % 3 else -.12), (1, .72, .9, .64, 1, .8, .86, .66)[j]) for j in range(8)]
    r = (9, 15.4, 15.6, 15.6)[i]
    if i < 2:
        for k, z, g in (('k', 1.0, 4.4), ('2', .92, 3.4), ('4', .76, 2.6), ('5', .6, 1.8)):
            for a, m in pts:
                c.tramo((16, 16), _p(16, 16, a, r * m * z), g * (.8 + .4 * i), .4, k)
    else:
        for j, (a, m) in enumerate(pts):
            d0 = (9.5, 12.6)[i - 2]
            c.tramo(_p(16, 16, a, d0 * m), _p(16, 16, a, r * m), (1.5, .7)[i - 2], .4, 'k' if j % 3 == 0 else ('3', '2')[i - 2])
    L.pega_capa(c)
    return L.imagen()


def hojas():
    return {
        'divergente-puno.png': tira([puno_div(d * math.pi / 4, i) for d in range(8) for i in range(3)], 8),
        'divergente-eco-oscuro.png': tira([eco(i) for i in range(5)]),
        'blackflash.png': tira([blackflash(i) for i in range(6)]),
        'blackflash-normal.png': tira([bf_normal(i) for i in range(3)]),
        'bf-manga.png': manga(0),
        'sismico-polvo.png': tira([polvo_sismico(i) for i in range(7)]),
        'sismico-polvo-grande.png': tira([polvo_sismico(i, 1.42, 136, 84) for i in range(7)]),
        'embestida-golpe.png': tira([choque(i) for i in range(4)]),
        'ita-polvo.png': tira([polvo_pies(i) for i in range(4)]),
        'sismico-golpe.png': tira([placas(i) for i in range(7)]),
        'sismico-golpe-grande.png': tira([placas(i, 1.44, 136, 84, 68, 50) for i in range(7)]),
    }


if __name__ == '__main__':
    hs = hojas()
    y, o = 4, Image.new('RGB', (1010, 1330), (86, 90, 100))
    for n, im in hs.items():
        if n == 'bf-manga.png':
            continue
        if n == 'divergente-puno.png':
            im = tira([im.crop((0, 0, 96, 32)), im.crop((0, 32, 96, 64)), im.crop((0, 192, 96, 224))])
        z = 2 if im.width < 480 else 1
        if im.width == 576:
            im = im.crop((0, 0, 480, 96)); z = 2
        if im.width in (672, 952):
            im = im.crop((0, 0, im.width // 7 * 4, im.height)) if im.width == 672 else im
            z = 2 if im.width < 500 else 1
        im = im.resize((im.width * z, im.height * z), 0)
        o.paste(im, (4, y), im)
        y += im.height + 8
    o.crop((0, 0, 1010, y)).save(sys.argv[1])
