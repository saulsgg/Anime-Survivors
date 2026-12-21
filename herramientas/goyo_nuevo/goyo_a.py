"""Diseno A: mediano (unos 37 px). Estilo atrevido: cabeza mas grande, contorno negro firme, dos tonos planos, pelo enorme."""
import math
from motor import Capa, Lienzo, ik
from goyo_b import pie_camina

PAL = {
    'W': '#ffffff', 'w': '#d6defa', 'l': '#9aa6e4', 'v': '#6a70c0', 'V': '#0b0a18',
    'S': '#ffd9b8', 's': '#f09a7a', 'd': '#b4524e', 'D': '#0b0a18',
    'k': '#0b0a18', 'b': '#1c1a2c', 'B': '#3c3a5c', 'G': '#a7a8d8',
    'o': '#0b0a18', 'f': '#1b2150', 'n': '#27307a', 'm': '#4257c0', 'h': '#5f78e0', 'H': '#8fb0ff',
    'q': '#17161f', 'Q': '#44465e', 'P': '#a2a8c8',
}
W, H = 42, 50
PISO = 47

CARA = [
    'kbbBBBBbk',
    'kbBGGGBbk',
    'kbbbBBbbk',
    'kSSSSSSSk',
    'ksSSSsSSk',
    '.ksSSSSk.',
    '.kssdSk..',
]
MANO = [
    '..k.k.',
    '.kSkSk',
    '.kSkSk',
    'kkSsSk',
    'kSSSSk',
    '.ksskk',
]


def cabello(c, x, y, t):
    """Pocos picos, gordos y muy marcados: melena de caricatura clasica que se abre hacia arriba y a los lados."""
    m = lambda i: math.sin(2 * math.pi * t - i) * .55
    e, f = .88, .86        # ancho y alto de toda la melena
    def pico(b1, b2, p, k, som, i):
        q = (x + p[0] * e + m(i), y + p[1] * f)
        a, b = (x + b1[0] * e, y + b1[1] * f), (x + b2[0] * e, y + b2[1] * f)
        c.poli([a, q, b], k)
        c.poli([b, q, ((a[0] + b[0]) / 2 + .4, (a[1] + b[1]) / 2)], som)
    pico((-5, -3), (-4, 1.6), (-8.8, -.4), 'w', 'l', 0)
    pico((5, -3), (4.6, 1.6), (8.8, -1.2), 'l', 'l', 1)
    pico((-1, -5.6), (4.6, -4), (4.6, -10.4), 'w', 'l', 2)
    c.poli([(x - 5.4, y + 1.4), (x - 5.3, y - 2.2), (x - 3.0, y - 5.0), (x + 3.0, y - 5.0), (x + 5.3, y - 2.2), (x + 5.4, y + 1.4)], 'W')
    c.poli([(x + 1.6, y + 1.4), (x + 2.5, y - 2.2), (x + 2.1, y - 5.0), (x + 3.0, y - 5.0), (x + 5.3, y - 2.2), (x + 5.4, y + 1.4)], 'w')
    pico((-3, -5.8), (-5.8, -1.4), (-8.6, -6.2), 'W', 'w', 3)
    pico((2.4, -5.6), (6, -1.6), (8.8, -6.8), 'w', 'l', 4)
    pico((-5, -5), (.6, -6), (-4.4, -9.6), 'W', 'w', 5)
    pico((-2, -6), (3.4, -5), (.4, -11.4), 'W', 'w', 6)
    for a, b in (((-2.6, -6.6), (-2.2, -3.4)), ((2.6, -6.6), (2.4, -3.4))):
        c.tramo((x + a[0], y + a[1]), (x + b[0], y + b[1]), .5, .3, 'l')
    for bx in (-3.6, 0, 3.6):
        c.poli([(x + bx - 1.1, y + 1.6), (x + bx + 1.1, y + 1.6), (x + bx, y - 1.8)], 'l')


def dibuja(pose='quieto', t=0.0):
    L = Lienzo(W, H, PAL)
    cx = 20.0
    if pose == 'camina':
        pies = [pie_camina(t, 4.7), pie_camina((t + .5) % 1, 4.7)]
        sube = -abs(math.sin(2 * math.pi * t)) * 1.3 + .6
        incl = .6
    else:
        pies = [(-2.7, 0, 0), (2.8, 0, 0)]
        sube = .1 + .5 * math.sin(2 * math.pi * t)
        incl = 0
    cad_y = PISO - 12.6 + sube
    hy = round(cad_y - 7.8)
    lag = math.sin(2 * math.pi * (t * (2 if pose == 'camina' else 1)) - 1.0)

    def pierna(i, cerca):
        dx, alto, ang = pies[i]
        cad = (cx + (-1.5 if cerca else 1.6), cad_y)
        tob = (cx + dx, PISO - 1.7 - alto * .8)
        rod = ik(cad, tob, 5.5, 5.4, 1)
        c = Capa(W, H, PAL)
        base, luz = ('n', 'm') if cerca else ('f', 'f')
        c.tramo(cad, rod, 1.75, 1.45, base)
        c.tramo(rod, tob, 1.45, 1.25, base)
        c.tramo((cad[0] + .9, cad[1] + 1), (rod[0] + .8, rod[1]), .6, .6, luz)
        c.tramo((rod[0] + .8, rod[1]), (tob[0] + .7, tob[1] - .5), .6, .5, luz)
        L.pega_capa(c, 'k')
        z = Capa(W, H, PAL)
        ta = math.radians(ang)
        ca, sa = math.cos(ta), math.sin(ta)
        R = lambda x, y: (tob[0] + x * ca - y * sa, tob[1] + x * sa + y * ca)
        z.poli([R(-1.6, -.3), R(1.5, -.3), R(3.2, .8), R(3.3, 1.7), R(-1.7, 1.7)], 'q')
        z.poli([R(1, .1), R(2.9, .8), R(2.8, 1.4), R(.9, 1)], 'P' if cerca else 'Q')
        L.pega_capa(z, 'k')

    def brazo(cerca):
        c = Capa(W, H, PAL)
        if cerca:                                   # mano en la bolsa
            ho = (cx - 3.7 + incl, hy + 1.9)
            co = (ho[0] - 2.1 + .2 * lag, hy + 5.0)
            ma = (cx - 2.8, hy + 7.0)
        elif pose == 'camina':
            s = math.sin(2 * math.pi * t)
            ho = (cx + 3.6 + incl, hy + 1.9)
            co = (ho[0] + 1.3 + .6 * s, hy + 4.8)
            ma = (co[0] + .8 + 1.3 * s, co[1] + 2.7)
        else:                                       # dos dedos arriba
            ho = (cx + 4.2, hy + 1.9)
            co = (ho[0] + 2.4, hy + 4.6)
            ma = (ho[0] + 3.7, hy + 1.8)
        c.tramo(ho, co, 1.65, 1.4, 'n')
        c.tramo(co, ma, 1.4, 1.25, 'n')
        c.tramo((ho[0] + (-.7 if cerca else .7), ho[1]), (co[0] + (-.6 if cerca else .6), co[1] - .5), .6, .5, 'm')
        L.pega_capa(c, 'k')
        if cerca:
            L.sello(['kS'], round(ma[0]) - 1, round(ma[1]))
        elif pose == 'camina':
            L.sello(['kSSk', 'ksSk', '.kk.'], round(ma[0]) - 2, round(ma[1]) + 1)
        else:
            L.sello(MANO, round(ma[0]) - 3, round(ma[1]) - 6)

    def torso():
        c = Capa(W, H, PAL)
        a, hem = incl, cad_y + 1.6
        c.poli([(cx - 2.6 + a, hy - .5), (cx - 4.4 + a, hy + 1), (cx - 3.6, hy + 4.6), (cx - 3.8 - .5 * lag, hem),
                (cx + 3.9 - .5 * lag, hem), (cx + 3.5, hy + 4.6), (cx + 4.4 + a, hy + 1), (cx + 2.6 + a, hy - .5)], 'n')
        c.poli([(cx + 1 + a, hy), (cx + 4.4 + a, hy + 1.3), (cx + 3.2, hy + 4.6), (cx + 3.5 - .5 * lag, hem - 1), (cx + 1.2, hem - 1)], 'm')
        c.poli([(cx + 1.4 + a, hy + .2), (cx + 4.6 + a, hy + 1.2), (cx + 4 + a, hy + 2.6), (cx + 2 + a, hy + 1.6)], 'h')
        c.poli([(cx - 4.6 + a, hy + 1.1), (cx - 1.6 + a, hy + .2), (cx - 1 + a, hy + 1.2), (cx - 4 + a, hy + 2.2)], 'm')
        c.tramo((cx + .5 + a, hy + .5), (cx + .5 - .3 * lag, hem - .3), .5, .5, 'o')
        L.pega_capa(c, 'k')

    def cuello():
        c = Capa(W, H, PAL)
        a = incl
        c.poli([(cx - 3.2 + a, hy - 1.4), (cx + 3.4 + a, hy - 1.2), (cx + 3.4 + a, hy + 1), (cx + .8 + a, hy + 1.6), (cx - 3.3 + a, hy + 1)], 'n')
        c.poli([(cx + 1 + a, hy - 1.4), (cx + 3.6 + a, hy - 1.4), (cx + 3.2 + a, hy + .8), (cx + 1 + a, hy + 1.2)], 'm')
        L.pega_capa(c, 'k')

    if pose == 'camina':
        brazo(False)
    pierna(1, False)
    pierna(0, True)
    torso()
    if pose != 'camina':
        brazo(False)
    brazo(True)
    c = Capa(W, H, PAL)
    X, Y = round(cx + incl), hy - 8
    cabello(c, X + .5, Y - .8, t)
    L.pega_capa(c, 'V')
    L.sello(CARA, X - 4, Y)
    cuello()
    return L
