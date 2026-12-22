"""Itadori y Sukuna al nivel de Goyo: mismo motor de esqueleto, contorno y manera de sombrear.

Itadori: 36 px, bajo y fuerte, siempre en guardia de boxeo. Sukuna: cuerpo propio, erguido y confiado,
uniforme roto y abierto como en Shibuya, una mano en la bolsa.
dibuja(quien, movimiento, i) -> imagen W x H con los pies en (CX, PISO).
"""
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'goyo_nuevo'))
from motor import Capa, Lienzo, ik, rgb   # noqa: E402
from goyo_b import pie_camina             # noqa: E402

W, H, CX, PISO = 72, 62, 34, 57

PAL = {
    'k': '#0b0a18', 'S': '#ffd2a8', 's': '#e88f68', 'd': '#a8483f',
    'P': '#ff9d98', 'p': '#e8686c', 'q': '#b03e52', 'x': '#6a2440', 'X': '#ffc9bd',    # pelo
    'u': '#2a1c2c', 'U': '#4a3040',                                                     # nuca rapada
    'f': '#1c2142', 'n': '#2a315a', 'm': '#414d86', 'h': '#6474b4',                     # uniforme
    'R': '#e8303c', 'r': '#a31b34', 'L': '#ff6c60', 'z': '#63102a',                     # capucha y tenis
    'W': '#ffffff', 'B': '#7a3c1c', 'b': '#3a1a1e', 'E': '#ff2438', 'M': '#20101c', 'g': '#ffd04a', 'w': '#cfd4e6',
}
LUZ = {'celeste': ('#3fb8ff', '#ffe0d8', '#ffe9d2'), 'rojo': ('#ff3a4a', '#ffd8c8', '#ffb8a0')}

# Cara corta: ceja marcada, ojo blanco con pupila chica y oscura, boca chica cerrada. Nada de dientes.
# Itadori tiene dos opciones para el dueno: 'ita' (A, decidido) e 'itb' (B, tranquilo).
CARAS = {
    'ita': ['UpPpSPpSPk',
            'USkSSSSkSk',
            'dSkkSSkkSk',
            'kSWbSSWbSk',
            'ksSsSSsSSk',
            '.ksSddSSk.',
            '..kssSk...'],   # cejas bajadas al centro y rayitas bajo los ojos
    'ita-golpe': ['UpPpSPpSPk',
                  'USkSSSSkSk',
                  'dSkkSSkkSk',
                  'kSWbSSWbSk',
                  'ksSsSSsSSk',
                  '.ksSkkSSk.',
                  '..kssSk...'],
    'itb': ['UpPpSPpSPk',
            'USSSSSSSSk',
            'dSkkSSkkSk',
            'kSWbSSWbSk',
            'ksSsSSsSSk',
            '.ksSSddSk.',
            '..kssSk...'],   # cejas planas
    'itb-golpe': ['UpPpSPpSPk',
                  'USkSSSSkSk',
                  'dSkkSSkkSk',
                  'kSWbSSWbSk',
                  'ksSsSSsSSk',
                  '.ksSkkSSk.',
                  '..kssSk...'],
    'suk': ['USSMSMSSk',
            'USSSMSSSk',
            'dSkkSSkkk',
            'kSWESSEWk',
            'kMrSSSdrk',
            '.ksSddSk.',
            '..kSMSk..'],   # marcas en frente y menton, sonrisa de lado cerrada
}
VERSION = 'ita'                                   # cual de las dos caras de Itadori se usa
MANOS = {   # filas, muneca, punto del poder
    'puno': (['.kkk.', 'kSSSk', 'kSsSk', 'kssSk', '.kkk.'], (1, 2), (5, 2)),
    'garra': (['.kkk..', 'kSSSk.', 'kSsSMk', 'kSkSk.', 'kMkMk.', '.k.k..'], (2, 0), (3, 5)),
    'corte': (['...kk.', '..kSMk', '.kSkSM', 'kSSSk.', 'kSsk..', '.kk...'], (1, 4), (6, 0)),
}


def pelo_itadori(c, x, y, t):
    """Picos cortos hacia arriba y adelante, una sola mancha de luz y casi sin rayas; los lados van rapados y oscuros."""
    m = lambda i: math.sin(2*math.pi*t-i)*.35
    c.poli([(x-5, y+3.6), (x-5.4, y-1), (x-2, y-1), (x-3.4, y+3)], 'u')
    c.poli([(x-4.9, y-1.8), (x-3, y-4.6), (x+3.4, y-4.6), (x+5, y-1.8), (x+4.6, y+.6), (x-4.4, y+.2)], 'p')
    for b1, b2, q, k, i in (((-4.8, .2), (-4, -2.8), (-7.6, -.6), 'q', 0), ((4, .6), (4.8, -2.4), (7.2, -.2), 'q', 1),
        ((-5, -1.6), (-2.6, -4.4), (-7.6, -4.6), 'p', 2), ((4.8, -1.4), (2.8, -4.4), (7.6, -3.8), 'p', 3),
        ((-4.2, -3.4), (-.6, -4.8), (-4.6, -7.4), 'p', 4), ((4.4, -3.2), (1, -4.8), (4.8, -7.2), 'p', 5), ((-1.8, -4), (2.2, -4), (.4, -8.4), 'P', 6)):
        c.poli([(x+b1[0], y+b1[1]), (x+q[0]+m(i), y+q[1]), (x+b2[0], y+b2[1])], k)
    c.poli([(x-3.8, y-1.2), (x-4, y-4.2), (x-1, y-6), (x+2.4, y-5), (x+3.8, y-2.6), (x+2.8, y-.8)], 'P')
    c.tramo((x-2.8, y-4), (x-1.4, y-4.6), .6, .5, 'X')
    for a, b in (((-.8, -3), (-1.6, -.6)), ((2.4, -3.4), (1.8, -.8))):
        c.tramo((x+a[0], y+a[1]), (x+b[0], y+b[1]), .45, .35, 'p')
    for a, b in (((-1.8, -1.6), (-1.2, .4)), ((1.8, -1.8), (2.4, .2))):       # muescas que parten el fleco en mechones
        c.tramo((x + a[0], y + a[1]), (x + b[0], y + b[1]), .45, .35, 'q')


def pelo_sukuna(c, x, y, t):
    """El mismo pelo corto de Itadori pero peinado hacia atras: frente limpia, mechones cortos y parejos que se echan a la nuca."""
    m = lambda i: math.sin(2 * math.pi * t - i) * .3
    c.poli([(x - 5, y + 3.8), (x - 5.5, y - 1), (x - 2.2, y - 1), (x - 3.4, y + 3)], 'u')
    c.poli([(x - 5.2, y + .2), (x - 5.2, y - 2.6), (x - 3, y - 4.6), (x + 2.6, y - 4.4), (x + 4.8, y - 2), (x + 4.8, y + .2)], 'p')
    for b1, b2, q, k, i in (
            ((-4.8, .8), (-4.8, -1.8), (-7.6, .6), 'q', 0), ((-5, -.8), (-4.2, -3.6), (-8, -2.8), 'q', 1),
            ((-4.8, -2.4), (-2.4, -4.6), (-6.8, -5.8), 'p', 2), ((-3, -3.8), (-.2, -4.6), (-4, -7.2), 'p', 3),
            ((-.8, -4), (2, -4.2), (-.8, -7.4), 'P', 4), ((1.4, -4), (3.8, -3), (2, -6.6), 'p', 5), ((3.2, -3.4), (5, -.8), (5.2, -4.6), 'q', 6)):
        c.poli([(x + b1[0], y + b1[1]), (x + q[0] + m(i), y + q[1]), (x + b2[0], y + b2[1])], k)
    for a, b in (((3.2, -.6), (.8, -5)), ((-.2, -.6), (-3.2, -4.6))):       # dos mechones anchos echados hacia atras
        c.tramo((x + a[0], y + a[1]), (x + b[0], y + b[1]), 1.15, .8, 'P')
    for a, b in (((1.4, -.2), (-1.2, -4.4)), ((-2.4, .2), (-4.6, -2.6))):
        c.tramo((x + a[0], y + a[1]), (x + b[0], y + b[1]), .5, .4, 'q')
    c.tramo((x - 1.6, y - 5.2), (x - .4, y - 4.4), .5, .4, 'X')


S2 = lambda u: math.sin(2 * math.pi * u)
MOVS = {
    ('ita', 'quieto'): (6, 150), ('ita', 'camina'): (8, 80), ('ita', 'golpe'): (4, 70),
    ('suk', 'quieto'): (6, 180), ('suk', 'camina'): (8, 95), ('suk', 'corte'): (4, 80),
}


def _pose(q, n, i):
    N = MOVS[q, n][0]
    t = i / N
    if q == 'ita':
        p = dict(pies=[(-4.6, 0, 0), (4.4, 0, 0)], baja=1.0 + .5 * S2(t), incl=1.0, lag=.6 * S2(t - .16), viento=t, cara='ita',
                 cerca=((-.4, 3.0 + .5 * S2(t - .1)), 'puno'), lejos=((8.6, 1.4 + .5 * S2(t - .2)), 'puno'), delante=('cerca',), luz=None)
        if n == 'camina':
            p.update(pies=[pie_camina(t, 5.6), pie_camina((t + .5) % 1, 5.6)], baja=.9 - 1.4 * abs(S2(t)), incl=1.8, lag=math.sin(4 * math.pi * t - 1),
                     cerca=((-3.2 + 3.4 * S2(t + .25), 4.4), 'puno'), lejos=((6.4 - 2.6 * S2(t + .25), 3.6), 'puno'), delante=())
        if n == 'golpe':
            m = [(-1.6, 3.2), (16.4, 1.4), (16, 1.6), (9.4, 2.4)][i]
            p.update(lejos=(m, 'puno'), cerca=((-1.2 if i in (1, 2) else 1, 2.4), 'puno'), incl=[-1, 3.4, 3.0, 1.4][i], baja=[1.6, 2.6, 2.4, 1.4][i],
                     lag=[1.4, -2.6, -2, -.4][i], delante=('lejos', 'cerca') if i == 0 else ('cerca',), cara='ita-golpe' if i else 'ita',
                     pies=[(-4.6, 0, 0), (4.2, 1, -8)] if i == 0 else [(-7.4, 1.2, 24), (6.4, 0, 0)] if i < 3 else [(-5, 0, 0), (4.6, 0, 0)],
                     luz='celeste' if i in (1, 2) else None)
        return p
    p = dict(pies=[(-3.4, 0, 0), (3.2, 0, 0)], baja=.4 * S2(t), incl=-.5, lag=.8 * S2(t - .16), viento=t, cara='suk',
             cerca='bolsa', lejos=((7.6, 7.8 + .3 * S2(t - .2)), 'garra'), delante=(), luz=None)
    if n == 'camina':
        p.update(pies=[pie_camina(t, 4.6), pie_camina((t + .5) % 1, 4.6)], baja=.5 - 1.2 * abs(S2(t)), incl=-.2, lag=math.sin(4 * math.pi * t - 1),
                 lejos=((7 + 1.4 * S2(t + .25), 7.4), 'garra'))
    if n == 'corte':
        m = [((7.4, 2.6), 'corte'), ((12, -.2), 'corte'), ((12, .4), 'corte'), ((8.4, 5), 'garra')][i]
        p.update(lejos=m, incl=[-1, .8, .6, 0][i], baja=[.4, .6, .5, .2][i], lag=[.8, -2, -1.4, 0][i], delante=(),
                 pies=[(-3.8, 0, 0), (3.6, 0, 0)], luz='rojo' if i in (1, 2) else None)
    return p


def _arma(q, n, i):
    p, suk = _pose(q, n, i), q == 'suk'
    L = Lienzo(W, H, PAL)
    cx, a, lag = CX, p['incl'], p['lag']
    cad_y = PISO - (12.6 if suk else 12.2) + p['baja']
    hy = round(cad_y - (7.8 if suk else 7.4) + abs(a) * .2)
    an = 4.7 if suk else 5.0                       # medio ancho de hombros: los dos mas fuertes que Goyo
    puntos = {}

    def pierna(j, cerca):
        dx, alto, ang = p['pies'][j]
        cad = (cx + (-1.7 if cerca else 1.8), cad_y)
        tob = (CX + dx, PISO - 1.8 - alto * .8)
        rod = ik(cad, tob, 5.6, 5.5, 1)
        c = Capa(W, H, PAL)
        base, luz = ('n', 'm') if cerca else ('f', 'f')
        c.tramo(cad, rod, 2.0, 1.75, base)
        c.tramo(rod, tob, 1.75, 1.35, base)
        c.tramo((cad[0] + 1, cad[1] + 1), (rod[0] + 1, rod[1]), .6, .6, luz)
        c.tramo((rod[0] + 1, rod[1]), (tob[0] + .7, tob[1] - 1), .6, .5, luz)
        L.pega_capa(c, 'k')
        z = Capa(W, H, PAL)
        ta = math.radians(ang)
        ca, sa = math.cos(ta), math.sin(ta)
        R = lambda x, y: (tob[0] + x * ca - y * sa, tob[1] + x * sa + y * ca)
        z.poli([R(-1.8, -1), R(1.4, -1), R(3.4, .4), R(3.6, 1.8), R(-1.9, 1.8)], 'R' if cerca else 'r')
        z.poli([R(-1.9, .9), R(3.6, .9), R(3.6, 1.8), R(-1.9, 1.8)], 'z')
        if cerca:
            z.poli([R(.6, -.9), R(1.8, -.5), R(2.6, .4), R(1, .3)], 'L')
        L.pega_capa(z, 'k')

    def brazo(cual):
        sp, s = p[cual], -1 if cual == 'cerca' else 1
        ho = (cx + (an - .8) * s + a, hy + 2.0)
        desnudo = suk and cual == 'lejos'
        c = Capa(W, H, PAL)
        if sp == 'bolsa':
            co, ma = (ho[0] + s * (2.2 - .2 * lag * s), hy + 5.2), (cx + 3.2 * s, hy + 8.2)
        else:
            w = (CX + sp[0][0], hy + sp[0][1])
            d = math.hypot(w[0] - ho[0], w[1] - ho[1])
            if d > 8.6:
                w = (ho[0] + (w[0] - ho[0]) * 8.6 / d, ho[1] + (w[1] - ho[1]) * 8.6 / d)
            d = math.hypot(w[0] - ho[0], w[1] - ho[1])
            recto = d > 5 and abs(w[0] - ho[0]) > abs(w[1] - ho[1])
            l = d / 2 + .06 if recto else max(3.4, d / 2 + .5)
            co, c2 = ik(ho, w, l, l, 1), ik(ho, w, l, l, -1)
            if (c2[0] * s > co[0] * s) if abs(w[1] - ho[1]) > abs(w[0] - ho[0]) else c2[1] > co[1]:
                co = c2                               # el codo cae hacia abajo o hacia afuera, nunca cruza el pecho
            ma = w
        k, lu = ('S', 'S') if desnudo else ('m', 'h') if cual in p['delante'] else ('n', 'm')
        c.tramo(ho, co, 1.9, 1.6, k)
        c.tramo(co, ma, 1.6, 1.3, k)
        if desnudo:
            c.tramo((ho[0] - .8, ho[1] + .8), (co[0] - .9, co[1]), .5, .5, 's')
            c.tramo((co[0] - .8, co[1] + .4), (ma[0] - .8, ma[1]), .5, .4, 's')
            c.poli([(ho[0] - 2, ho[1] - 2), (ho[0] + 2.2, ho[1] - 2), (ho[0] + 2.4, ho[1] + 1), (ho[0] + 1, ho[1] + .3), (ho[0] + .1, ho[1] + 1.5), (ho[0] - 1, ho[1] + .5), (ho[0] - 2, ho[1] + 1.3)], 'm')  # manga arrancada
        else:
            c.tramo((ho[0] + .8 * s, ho[1] - .3), (co[0] + .6 * s, co[1] - .5), .65, .5, lu)
            if sp != 'bolsa':
                c.tramo((co[0], co[1] - .7), (ma[0], ma[1] - .7), .5, .4, lu)
        antes = [f[:] for f in L.g]
        L.pega_capa(c, 'k')
        if cual in p['delante']:                  # encima del pecho la raya es azul oscura, no negra: el brazo se lee sin ensuciar
            for y in range(1, H - 1):
                for x in range(1, W - 1):
                    if L.g[y][x] == 'k' and antes[y][x] in ('n', 'm', 'h', 'f') and None not in (antes[y][x - 1], antes[y][x + 1]):
                        L.g[y][x] = 'f'

        if desnudo:                               # piel sobre piel: la raya es sombra calida, no negra
            for y in range(1, H - 1):
                for x in range(1, W - 1):
                    if L.g[y][x] == 'k' and antes[y][x] in ('S', 's'):
                        L.g[y][x] = 's'

        def banda(o, d, u, k2):                   # franja que cruza el brazo de lado a lado
            vx, vy = d[0] - o[0], d[1] - o[1]
            x, y = o[0] + vx * u, o[1] + vy * u
            z = [(round(x) + j, round(y)) for j in (-2, -1, 0, 1, 2)] if abs(vy) >= abs(vx) else [(round(x), round(y) + j) for j in (-2, -1, 0, 1, 2)]
            for X, Y in z:
                if L.g[Y][X] in ('S', 's', 'n', 'm'):
                    L.g[Y][X] = k2
        if desnudo:
            banda(co, ma, .45, 'M')
        if sp == 'bolsa':
            L.sello(['rS.', '.kk'], round(ma[0]) - 1, round(ma[1]))
            puntos[cual] = (ma[0] - CX, ma[1] - PISO)
        else:
            f, mu, po = MANOS[sp[1]]
            x0, y0 = round(ma[0]) - mu[0], round(ma[1]) - mu[1]
            if not desnudo:                       # puno rojo de la manga
                b = Capa(W, H, PAL)
                b.disco(ma[0] - .4, ma[1], 1.3, 'R')
                L.pega_capa(b, 'k')
            previo = [g[:] for g in L.g]
            L.sello(f, x0, y0)
            if desnudo:                           # la mano sale del brazo: sin raya negra en la muneca
                for y in range(y0, y0 + len(f)):
                    for x in range(x0, x0 + len(f[0])):
                        if L.g[y][x] == 'k' and previo[y][x] in ('S', 's') and math.hypot(x - ma[0], y - ma[1]) < 2.6:
                            L.g[y][x] = previo[y][x]
            puntos[cual] = (x0 + po[0] - CX, y0 + po[1] - PISO)

    def torso():
        c = Capa(W, H, PAL)
        hem = cad_y + 1.8
        j = -.5 * lag
        c.poli([(cx - 2.8 + a, hy - .5), (cx - an + a, hy + .9), (cx - an + .9 + a * .5, hy + 4.4), (cx - 4.1 + j, hem),
                (cx + 4.2 + j, hem), (cx + an - .9 + a * .5, hy + 4.4), (cx + an + a, hy + .9), (cx + 2.8 + a, hy - .5)], 'n')
        c.poli([(cx + 1.6 + a, hy), (cx + an + a, hy + 1.2), (cx + an - 1.2 + a * .5, hy + 4.6), (cx + 3.8 + j, hem - 1), (cx + 1.8, hem - 1)], 'm')
        c.poli([(cx + 1.8 + a, hy + .4), (cx + an + a, hy + 1.1), (cx + an - .5 + a, hy + 2.5), (cx + 2.2 + a, hy + 1.8)], 'h')
        c.poli([(cx - an + a, hy + 1), (cx - 1.6 + a, hy + .2), (cx - 1 + a, hy + 1.3), (cx - an + .6 + a, hy + 2.2)], 'm')
        if suk:                                   # abierto: se ve el pecho con sus marcas; orillas rotas
            c.poli([(cx - 2 + a, hy), (cx + 2 + a, hy), (cx + 1.7 + a * .5, hy + 4.6), (cx + 1.2, hem - .9), (cx - 1.4, hem - .9), (cx - 1.8 + a * .5, hy + 4.6)], 'S')
            for x, x2 in ((-2.6, -2.2), (2.8, 2.2)):                 # solapas
                c.tramo((cx + x + a, hy + 1), (cx + x2, hem - 1.4), .6, .5, 'h')
        else:
            c.tramo((cx + 1.8 + a, hy + 1), (cx + 1.6 + j * .6, hem - .3), .5, .5, 'k')
            c.tramo((cx - 2.6 + a * .6, hy + 5), (cx - .6 + a * .4, hy + 6.2), .5, .4, 'f')
        c.poli([(cx - 4.1 + j, hem - .9), (cx + 4.2 + j, hem - .9), (cx + 4.2 + j, hem), (cx - 4.1 + j, hem)], 'f')
        L.pega_capa(c, 'k')
        X, Y = round(cx + a), hy
        if suk:
            for x, y in ((X - 5, round(hem) + 0), (X - 3, round(hem)), (X + 4, round(hem))):   # jirones
                if L.g[y][x] in ('f', 'n', 'm', 'k', None):
                    L.g[y][x] = 'k'
        else:
            L.sello(['g'], X + 3, Y + 4)

    def capucha():
        """La capucha roja: bulto alrededor del cuello, pliegue al centro."""
        c = Capa(W, H, PAL)
        c.poli([(cx - 4 + a, hy - .9), (cx + 3.8 + a, hy - .9), (cx + 4 + a, hy + .9), (cx + 1 + a, hy + 2.8), (cx - .6 + a, hy + 2.8), (cx - 4.2 + a, hy + 1.1)], 'R')
        c.poli([(cx - 4.2 + a, hy + .2), (cx - .4 + a, hy + 1.4), (cx - .6 + a, hy + 2.8), (cx - 4.2 + a, hy + 1.2)], 'r')
        c.tramo((cx - 1.4 + a, hy - .4), (cx + .2 + a, hy + 2.2), .5, .4, 'z')
        c.poli([(cx + 1.4 + a, hy - .9), (cx + 4.4 + a, hy - .9), (cx + 4.2 + a, hy + .2), (cx + 1.6 + a, hy + .6)], 'L')
        L.pega_capa(c, 'k')

    for b in ('lejos', 'cerca'):
        if p[b] != 'bolsa' and b not in p['delante'] and b == 'lejos' and not suk:
            brazo(b)
    pierna(1, False)
    pierna(0, True)
    torso()
    if suk and 'lejos' not in p['delante']:
        brazo('lejos')
    if suk:                                       # el pecho va encima del nacimiento del brazo, enmarcado por las solapas
        L.sello(['mSSSm', 'mSSSm', 'nMSMh', 'nSsSh', 'nSsSm'], round(cx + a) - 2, hy + 3)
    if 'cerca' not in p['delante']:
        brazo('cerca')
    c = Capa(W, H, PAL)
    X, Y = round(cx + a * 1.2), hy - (8 if suk else 9)
    (pelo_sukuna if suk else pelo_itadori)(c, X + .5, Y - .6, p['viento'])
    L.pega_capa(c, 'k')
    L.sello(CARAS[p['cara'].replace('ita', VERSION)], X - 4, Y)
    capucha()
    for b in ('lejos', 'cerca'):
        if b in p['delante']:
            brazo(b)
    return L, puntos, p


def _luz(L, im, col):
    ropa, pelo, piel = [rgb(c) + (255,) for c in LUZ[col]]
    fuera = lambda x, y: not (0 <= x < W and 0 <= y < H) or L.g[y][x] is None
    for y in range(H):
        for x in range(W):
            k = L.g[y][x]
            if k and k in 'fnmhPpqXSRrL' and fuera(x + 2, y) and not fuera(x + 1, y):
                im.putpixel((x, y), pelo if k in 'PpqX' else piel if k == 'S' else ropa)


def dibuja(q, n, i):
    L, _, p = _arma(q, n, i)
    im = L.imagen()
    if p['luz']:
        _luz(L, im, p['luz'])
    return im


def manos(q, n, i):
    return _arma(q, n, i)[1]


if __name__ == '__main__':
    import goyo
    Z, X0, Y0, w, h = 7, 14, 12, 46, 50
    filas = [[('ita', 'quieto', 0), ('ita', 'camina', 1), ('ita', 'camina', 3), ('ita', 'golpe', 0), ('ita', 'golpe', 1)],
             [('suk', 'quieto', 0), ('suk', 'camina', 1), ('suk', 'camina', 3), ('suk', 'corte', 0), ('suk', 'corte', 1)]]
    o = Image.new('RGB', (w * 6 * Z, h * 2 * Z), (31, 36, 45))
    for r, f in enumerate(filas):
        ims = [goyo.dibuja('quieto', 0) if r == 0 else goyo.dibuja('camina', 1)] + [dibuja(*x) for x in f]
        for j, im in enumerate(ims):
            g = im.crop((X0, Y0, X0 + w, Y0 + h)).resize((w * Z, h * Z), 0)
            o.paste(g, (j * w * Z, r * h * Z), g)
    o.save(sys.argv[1])
