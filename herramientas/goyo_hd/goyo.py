"""Goyo a doble detalle (unos 96 pixeles de alto). dibuja(pose) -> imagen W x H con los pies en (CX, PISO). Mira a la derecha.

Las poses son diccionarios de numeros: se pueden mezclar (mezcla(a, b, t)) y por eso los movimientos salen fluidos.
"""
import math

from motor import Lienzo, ik, rgb, curva

W, H, CX, PISO = 168, 132, 68, 124
PAL = {
    'k': '#0b0916', 'f': '#15122a', 'n': '#211d42', 'm': '#322b63', 'h': '#5547a0', 'H': '#8a76d6',      # uniforme
    'W': '#ffffff', 'w': '#e4e4f7', 'l': '#bcb9e0', 'v': '#8c86bf', 'V': '#544d86',                      # pelo
    'S': '#ffe2cc', 's': '#f3b999', 'd': '#cc8274', 'D': '#6d3540',                                      # piel
    'b': '#100e1b', 'B': '#23212f', 'G': '#55536b',                                                      # venda
    'q': '#0e0d18', 'Q': '#2b2a3c', 'P': '#6f7192',                                                      # zapatos
    'C': '#6df1ff', 'c': '#f2ffff', 'a': '#1c8fe6', 'M': '#a8434a', 'T': '#ffffff',
}
CARA = [                    # venda gruesa, nariz fina y media sonrisa confiada
    '...kBBBBBBBBBk..',
    '..kBBGGGGBBBBBk.',
    '.kBBBBBBGGGGBBk.',
    '.kBbBBBBBBBBGBk.',
    '.kBBbbBBBBBBBBk.',
    '.kbBBBbbbBBBBbk.',
    '.DdbbbBBBbbbbbk.',
    'DsddssbbbbbbssD.',
    'DdDdsSSSSSSSSSD.',
    '.DDdsSSSSSSsSSsD',
    '..DdsSSSSSSSSSD.',
    '..DddsSSSSSDDsD.',
    '...DddsDDDDSSD..',
    '....DddsSSSSD...',
    '.....DddsSSD....',
    '......DDDDD.....',
]
CARA_ABIERTA = [            # sin la venda: el pelo cae y los ojos brillan
    '...DdddsssssD...',
    '..DddsssSsSssD..',
    '..DdssSSSSSSSD..',
    '..DdsVVVSSSVVD..',
    '..DdVkkkVsVkkk..',
    '.DdskCaCksskCaD.',
    'DsddsCcCsSsCcCD.',
    'DdDdssassSSsasD.',
    '.DDdsSSSSSSSSSD.',
    '..DdsSSSSSSsSSsD',
    '..DdsSSSSSSSSSD.',
    '..DddsSSSSSDDsD.',
    '...DddsDDDDSSD..',
    '....DddsSSSSD...',
    '.....DddsSSD....',
    '......DDDDD.....',
]
MANOS = {                   # (dibujo, muneca, punto del poder)
    'bolsa': (['.DD.', 'DsSD', '.DSD'], (1, 1), (1, 1)),
    'palma': (['....DD...', '..DDSSD..', '.DSSDSSD.', 'DsSSSSSSD', 'DssSSSSD.', '.DdsSSD..', '..DDDD...'], (1, 3), (11, 2)),
    'arriba': (['...D..D.D.', '..DSDDSDSD', '.DSSSSSSD.', 'DsSSSSSD..', 'DdssssD...', '.DDDDD....'], (1, 3), (6, -6)),
    'dedos': (['..DD...', '.DSSD..', '.DSSD..', '.DsSD..', '.DsSDD.', '.DsSSSD', 'DSsSSSD', 'DsddSSD', '.DsssD.', '..DDD..'], (3, 9), (3, -3)),
    'punta': (['...DDDDDD.', '.DDSSSSSSD', 'DsSSSDDDD.', 'DsSSSSD...', 'DdsDSD....', '.DDDD.....'], (1, 3), (13, 1)),
    'puno': (['.DDDD.', 'DSSSSD', 'DsSDSD', 'DssSSD', '.DDDD.'], (1, 2), (6, 2)),
    'jala': (['.DDDD.', 'DSSSSD', 'DDDDSD', 'DSSSsD', '.DsssD', '..DDD.'], (4, 4), (1, 2)),
}
S2 = lambda u: math.sin(2 * math.pi * u)

BASE = dict(cad=(0, 0), incl=0, hombro=0, cab=(0, 0), viento=0, lev=0, cuello=0,
            pieA=(-6.5, 0, 0), pieB=(6, 0, 0), manoA=(-9.6, -45), manoB=(9.8, -45), codoA=-1, codoB=1,
            tipoA='bolsa', tipoB='bolsa', venda=1.0, luz=None, faldon=0, frenteB=False)


def pose(**k):
    return {**BASE, **k}


def mezcla(a, b, t):
    if t <= 0:
        return a
    if t >= 1:
        return b
    f = lambda x, y: tuple(p + (q - p) * t for p, q in zip(x, y)) if isinstance(x, tuple) else \
        x + (y - x) * t if isinstance(x, (int, float)) and not isinstance(x, bool) and isinstance(y, (int, float)) else (x if t < .5 else y)
    return {k: f(a[k], b[k]) for k in a}


def _en(a, b, t, s):
    """Punto a la fraccion t del hueso a-b, corrido s pixeles a su izquierda."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1
    return a[0] + dx * t - dy / L * s, a[1] + dy * t + dx / L * s


def _pierna(L, cad, tob, ang, cerca, doblez=1):
    rod = ik(cad, tob, 20.5, 20, doblez)
    c = L.capa()
    c.tubo([cad, _en(cad, rod, .5, 0), rod, _en(rod, tob, .35, .5), tob], [5.0, 4.6, 3.5, 3.5, 2.7], 'n' if cerca else 'f')
    P = lambda t, s: _en(cad, rod, t, -s)
    Q = lambda t, s: _en(rod, tob, t, -s)
    lu, br = ('m', 'h') if cerca else ('n', 'm')
    c.poli([P(-.1, 1.2), P(-.1, 6), P(1, 5), Q(.5, 5), Q(1, 4), Q(1, .8), Q(.4, 1.4), P(.95, 1.0), P(.5, 1.8)], lu, True)
    if cerca:
        c.poli([P(0, -6), P(.0, -3), P(.6, -2.6), P(1, -2), Q(.5, -2), Q(1, -1.4), Q(1, -5), P(1, -5)], 'f', True)
    c.mechon(P(.95, 4.4), P(.55, .2), 1.4, br, .8, True)       # rodilla
    c.mechon(Q(.12, 4.2), Q(.32, -1.6), 1.3, br, -.6, True)
    c.mechon(P(.25, 5), P(.12, .2), 1.1, br, .5, True)
    c.mechon(Q(.72, 4), Q(.86, -1), 1.1, br, -.5, True)
    c.mechon(P(1.02, -4), Q(.08, 1), .9, 'k', .3, True)
    L.pega(c, 'k')
    z = L.capa()                                               # zapato de vestir, punta fina
    t = math.radians(ang)
    R = lambda x, y: (tob[0] + x * math.cos(t) - y * math.sin(t), tob[1] + x * math.sin(t) + y * math.cos(t))
    z.poli([R(-3, -1.6), R(2.8, -1.8), R(4.6, .2), R(8.4, 1.6), R(9, 3.0), R(8.4, 4), R(-3.4, 4), R(-3.6, 1)], 'q')
    z.poli([R(1.6, -1), R(3.4, 0), R(8, 1.8), R(8.2, 2.6), R(4, 1.9), R(1.2, 1)], 'Q', True)
    z.poli([R(3.6, .6), R(6.8, 1.6), R(6.6, 2.3), R(3.6, 1.6)], 'P' if cerca else 'Q', True)
    L.pega(z, 'k')


def _brazo(L, ho, ma, codo, tipo, s, cerca):
    d = math.hypot(ma[0] - ho[0], ma[1] - ho[1])
    l1, l2 = 15, 14
    if d > l1 + l2 - .2:
        k = (l1 + l2 - .2) / d
        ma = (ho[0] + (ma[0] - ho[0]) * k, ho[1] + (ma[1] - ho[1]) * k)
    co = ik(ho, ma, l1, l2, codo)
    c = L.capa()
    c.tubo([ho, _en(ho, co, .5, 0), co, _en(co, ma, .4, 0), ma], [4.2, 3.9, 3.3, 3.4, 2.8], 'n')
    arr = 1 if (co[0] - ho[0]) >= 0 else -1                    # lado iluminado: arriba-derecha
    P = lambda t, q: _en(ho, co, t, -q * arr if abs(co[0] - ho[0]) > abs(co[1] - ho[1]) else -q)
    ar2 = 1 if (ma[0] - co[0]) >= 0 else -1
    horiz = abs(ma[0] - co[0]) > abs(ma[1] - co[1]) * .8
    Q = lambda t, q: _en(co, ma, t, -q * ar2 if horiz else (-q if ma[1] > co[1] else q))
    c.poli([P(-.3, .8), P(-.3, 6), P(1, 6), P(1, .8)], 'm', True)
    c.poli([Q(-.1, .8), Q(-.1, 6), Q(1.3, 6), Q(1.3, .8)], 'm', True)
    c.poli([P(0, -5), P(0, -2.6), P(1, -1.8), P(1, -5)], 'f', True)
    c.poli([Q(0, -5), Q(0, -2.2), Q(1.2, -1.8), Q(1.2, -5)], 'f', True)
    c.mechon(P(-.1, 3.4), P(.42, 1.6), 1.2, 'h', .4, True)
    c.mechon(P(.92, 4), P(.62, -1.4), 1.2, 'h', .8, True)
    c.mechon(Q(.06, 3.8), Q(.36, -1), 1.3, 'h', -.8, True)
    c.mechon(Q(.55, 4), Q(.8, -.4), 1.1, 'h', -.4, True)
    c.mechon(P(1.0, -4), P(.86, 1.4), .8, 'k', 0, True)
    L.pega(c, 'k')
    f, mu, po = MANOS[tipo]
    esp = s < 0
    an = len(f[0])
    if esp:
        mu, po = (an - 1 - mu[0], mu[1]), (an - 1 - po[0], po[1])
    g = math.atan2(ma[1] - co[1], ma[0] - co[0])
    fin = (ma[0] + math.cos(g) * 2.6, ma[1] + math.sin(g) * 2.6)
    x0, y0 = round(fin[0]) - mu[0], round(fin[1]) - mu[1]
    if tipo != 'bolsa':
        L.sello(f, x0, y0, esp)
        p = L.capa()                                           # puno de la manga encima de la muneca
        p.tubo([ma, (ma[0] + math.cos(g) * .6, ma[1] + math.sin(g) * .6)], [3.0, 3.0], 'n')
        p.poli([Q(.9, .4), Q(.9, 4), Q(1.4, 4), Q(1.4, .4)], 'h', True)
        L.pega(p)
    else:
        L.sello(f, round(ma[0]) - mu[0], round(ma[1]) - mu[1] + 2, esp)
    return x0 + po[0], y0 + po[1]


PICOS = [   # (base x, base y, punta x, punta y, ancho, curva, capa) desde el centro de la venda
    (-6.5, -1, -13.5, -3.5, 2.4, 1.2, 0), (-6, -3, -14.5, -9.5, 2.8, 1.4, 0), (-5, -5, -12, -15.5, 3.0, 1.2, 0), (-3, -6, -7.5, -19.5, 3.2, .8, 0),
    (0, -6, -1.5, -21.5, 3.4, .4, 0), (3, -6, 5.5, -20.5, 3.4, -.6, 0), (5, -5, 11.5, -17, 3.2, -1.2, 0), (6, -3, 14.5, -11, 2.8, -1.4, 0), (6.5, -1, 13, -4.5, 2.2, -1.2, 0),
    (-4.5, -2, -10.5, -10.5, 2.6, 1, 1), (-2, -3, -5, -15.5, 2.9, .8, 1), (1, -3, 1.8, -17.5, 3.0, 0, 1), (4, -3, 8.6, -14, 2.8, -.8, 1), (5.4, -1.4, 11, -7.5, 2.2, -1, 1),
]


def _pelo(L, x, y, t, lev, venda):
    """Melena blanca hacia arriba. Con la venda fuera (venda < 1) los picos se vencen y cae el fleco."""
    c = L.capa()
    cae = 1 - venda
    for zona in (0, 1):
        for i, (bx, by, px, py, an, cu, z) in enumerate(PICOS):
            if z != zona:
                continue
            on = S2(t + i * .13) * .9
            px2 = px * (1 + .10 * cae) + on - lev * (.10 * -py)
            py2 = py * (1 - .30 * cae) + abs(px) * .22 * cae + .5 * S2(t + i * .2) + abs(lev) * .06 * abs(px)
            c.mechon((x + bx, y + by), (x + px2, y + py2), an, 'l' if z == 0 else 'w', cu)
            if z == 0:
                c.mechon((x + bx + .8, y + by), (x + px2 * .94 + .8, y + py2 * .92), an * .55, 'w', cu, True)
    c.poli([(x - 8, y + 1), (x - 8.2, y - 4), (x - 5, y - 9), (x + 1, y - 11), (x + 6, y - 9), (x + 8.4, y - 4), (x + 8, y + 1)], 'w')
    for bx, tx, ty, an in ((-3, -5.6, -13, 1.5), (.6, .8, -16, 1.7), (3.6, 6.4, -13, 1.6), (-5.6, -9, -8, 1.2), (6.2, 9.4, -7.4, 1.2)):
        c.mechon((x + bx, y - 3), (x + tx - lev * .8, y + ty * (1 - .25 * cae)), an, 'W', 0, True)
    for bx, tx, ty, an, k in ((-7.2, -8.4, -5, 1.3, 'v'), (-4.6, -6, -7.6, 1.1, 'l'), (-1.6, -2.2, -9.4, 1.1, 'l'), (2.2, 3, -9, 1.0, 'l'), (4.8, 6, -7, 1.0, 'l'), (7.4, 8.8, -4.6, 1.1, 'v')):
        c.mechon((x + bx, y + 1.4), (x + tx, y + ty), an, k, 0, True)
    L.pega(c, 'V')


def _fleco(L, x, y, t, cae):
    c = L.capa()
    for i, (bx, tx, ty, an, k) in enumerate(((-7.4, -9.4, 9, 1.7, 'l'), (-5, -6.4, 7.6, 1.8, 'w'), (-2, -2.6, 8.4, 2.0, 'W'), (1.2, .2, 6.0, 1.9, 'w'), (4, 4.4, 8.4, 1.9, 'W'), (6.6, 8.6, 7.4, 1.6, 'l'))):
        c.mechon((x + bx, y - 2), (x + tx + .5 * S2(t + i * .2), y - 2 + (ty + .4) * cae), an, k, .5 if bx < 0 else -.5)
    c.mechon((x + 2.4, y - 1), (x + 2.8, y + 3 * cae), .7, 'v', 0, True)
    c.mechon((x - 3.6, y - 1), (x - 4.2, y + 4 * cae), .7, 'v', 0, True)
    L.pega(c, None)


def arma(p):
    L = Lienzo(W, H, PAL)
    cx, cy = CX + p['cad'][0], PISO - 43 + p['cad'][1]
    inc, fal = p['incl'], p['faldon']
    hx, hy = cx + inc, cy - 26 + p['hombro'] + abs(inc) * .12        # base del cuello
    puntos = {}
    tobA = (CX + p['pieA'][0], PISO - 4 - p['pieA'][1])
    tobB = (CX + p['pieB'][0], PISO - 4 - p['pieB'][1])
    hoA, hoB = (hx - 10.2, hy + 4.6), (hx + 9.4, hy + 4.4)
    mA = (hx + p['manoA'][0], hy + 69 + p['manoA'][1]) if p['tipoA'] != 'bolsa' else (cx + p['manoA'][0], cy + 43 + p['manoA'][1])
    mB = (hx + p['manoB'][0], hy + 69 + p['manoB'][1]) if p['tipoB'] != 'bolsa' else (cx + p['manoB'][0], cy + 43 + p['manoB'][1])

    if p['tipoB'] != 'bolsa' and not p['frenteB']:
        puntos['B'] = _brazo(L, hoB, mB, p['codoB'], p['tipoB'], 1, False)
    _pierna(L, (cx + 4.0, cy), tobB, p['pieB'][2], False)
    _pierna(L, (cx - 3.6, cy), tobA, p['pieA'][2], True)

    # --- saco
    c = L.capa()
    izq = curva((hx - 4, hy - 1), (hx - 10, hy + .5), (hx - 13.2, hy + 4.4), 5) + curva((hx - 12.2, hy + 9), (cx - 8.6 + inc * .4, cy - 11), (cx - 10 - fal, cy + 6.4), 6)
    der = curva((cx + 10.4 - fal * .8, cy + 5.6), (cx + 8.6 + inc * .4, cy - 11), (hx + 11.4, hy + 9), 6) + curva((hx + 12.2, hy + 4.2), (hx + 9.4, hy + .5), (hx + 4, hy - 1), 5)
    c.poli(izq + [(cx - fal, cy + 7.4)] + der, 'n')
    M = lambda u, w: (hx + (cx - hx) * u + w - (fal * u * .9 if u > .8 else 0), hy + (cy + 7 - hy) * u)   # rejilla del pecho: u baja, w de lado
    c.poli([M(0, 1.6), M(0, 13), M(.3, 14), M(1.1, 13), M(1.1, 1.8)], 'm', True)
    c.poli([M(.12, -15), M(.3, -8.4), M(.6, -6), M(.8, -6.6), M(1.1, -7), M(1.1, -13)], 'f', True)
    c.poli([M(.42, 9.4), M(.62, 6.6), M(.84, 7.8), M(1.05, 11), M(.5, 13)], 'n', True)
    for a, b, an, k, cu in ((M(.05, -4), M(.2, -13), 1.5, 'h', .8), (M(.09, -10), M(.34, -2.2), 1.3, 'h', -1.0), (M(.05, 4), M(.17, 12.4), 1.6, 'H', -.6), (M(.12, 12), M(.36, 4), 1.4, 'h', 1.0),
                         (M(.46, -7.6), M(.6, -1.4), 1.1, 'h', -.6), (M(.5, 8.6), M(.62, 3), 1.1, 'h', .6), (M(.74, -7.4), M(.86, -1.6), 1.1, 'h', -.4), (M(.7, 3), M(.98, 8.6), 1.2, 'h', .6), (M(.95, -9), M(.9, -3), .9, 'm', 0)):
        c.mechon(a, b, an, k, cu, True)
    c.poli([M(.02, .1), M(.02, 1.9), M(1.1, 1.9), M(1.1, .1)], 'f', True)                       # tapa de botones
    c.poli([M(.02, 1.5), M(.02, 2.4), M(1.1, 2.4), M(1.1, 1.5)], 'h', True)
    L.pega(c, 'k')
    for s, sg in ((-1, 'A'), (1, 'B')):                                                          # corte del bolsillo
        c = L.capa()
        c.tubo([M(.74, 8.6 * s), M(.97, 6.4 * s)], [.7, .6], 'k')
        L.pega(c)

    if p['tipoA'] == 'bolsa':
        _brazo(L, hoA, mA, p['codoA'], 'bolsa', 1, True)
    if p['tipoB'] == 'bolsa':
        _brazo(L, hoB, mB, p['codoB'], 'bolsa', -1, False)

    # --- cabeza
    X, Y = round(hx + p['cab'][0] + .6), round(hy - 20.5 + p['cab'][1])
    _pelo(L, X + .8, Y + 2.2, p['viento'], p['lev'], p['venda'])
    abierta = p['venda'] < .5
    L.sello(CARA_ABIERTA if abierta else CARA, X - 7, Y)
    if p['venda'] < 1:
        _fleco(L, X + .8, Y + 1.8, p['viento'], min(1, (1 - p['venda']) * 1.0))
    # --- cuello alto
    c = L.capa()
    qx = hx + p['cab'][0] * .5
    c.poli([(qx - 7.4, hy - 6.2), (qx - 3, hy - 4.4), (qx + 3, hy - 3.8), (qx + 7.2, hy - 5.6), (hx + 7.2, hy + 2), (hx + 2.4, hy + 4.4), (hx - 7.6, hy + 2.2)], 'n')
    c.poli([(qx + 1.6, hy - 5), (qx + 8, hy - 6), (hx + 8, hy + 3), (hx + 1.8, hy + 5)], 'm', True)
    c.poli([(qx - 7.8, hy - 6), (qx - 5, hy - 5), (hx - 5, hy + 3), (hx - 8, hy + 3)], 'f', True)
    c.mechon((qx + 7, hy - 4.4), (qx + 2, hy - 1.4), 1.0, 'H', .3, True)
    c.mechon((qx - 5.6, hy - 3.6), (qx + .6, hy - .6), .9, 'h', -.4, True)
    c.mechon((hx + 6.4, hy + 1), (hx + 1.8, hy + 2.8), .9, 'h', .3, True)
    c.poli([(qx + .2, hy - 4), (qx + 1.6, hy - 4), (hx + 1.8, hy + 5), (hx + .2, hy + 5)], 'k', True)
    L.pega(c, 'k')
    if abierta:                                                                                 # la venda queda colgada del cuello
        c = L.capa()
        c.poli([(qx - 7.4, hy - 5.4), (qx, hy - 3.0), (qx + 7, hy - 5), (qx + 7, hy - 2.4), (qx, hy - .2), (qx - 7.4, hy - 2.8)], 'b')
        c.mechon((qx - 6, hy - 4), (qx + 1, hy - 1.8), .7, 'G', 0, True)
        c.mechon((qx + 6.4, hy - 4), (qx + 2, hy - 2), .7, 'G', 0, True)
        L.pega(c, 'k')
    if p['tipoA'] != 'bolsa':
        puntos['A'] = _brazo(L, hoA, mA, p['codoA'], p['tipoA'], -1 if mA[0] < hoA[0] else 1, True)
    if p['tipoB'] != 'bolsa' and p['frenteB']:
        puntos['B'] = _brazo(L, hoB, mB, p['codoB'], p['tipoB'], 1, False)
    return L, puntos


def dibuja(p):
    L, _ = arma(p)
    return L.imagen()


if __name__ == '__main__':
    import sys
    from PIL import Image
    Z = 6
    ps = [pose(), pose(tipoB='palma', manoB=(30, -66), venda=0, incl=1)]
    o = Image.new('RGB', (W * Z * len(ps) // 2 + 0, H * Z), (58, 62, 74))
    for i, p in enumerate(ps):
        g = dibuja(p).crop((26, 0, 110, H)).resize((84 * Z, H * Z), 0)
        o.paste(g, (i * 84 * Z, 0), g)
    o.save(sys.argv[1])
