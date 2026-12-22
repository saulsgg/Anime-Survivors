"""Goyo definitivo (diseno A elegido por el dueno, 38 px): todos sus movimientos.

MOVS = {nombre: (cuadros, ms por cuadro, repite)}.  dibuja(nombre, i) -> imagen W x H, pies en (CX, PISO).
manos(nombre, i) -> punto de cada mano (para colgar ahi los poderes), medido desde (CX, PISO).
Regla del dueno: camina SIEMPRE con las dos manos en las bolsas (su Infinito lo cuida).
"""
import math
from motor import Capa, Lienzo, ik, rgb
from goyo_a import PAL as PAL_A, CARA, MANO, cabello
from goyo_b import pie_camina
from PIL import Image

PAL = dict(PAL_A, C='#62e8ff', c='#e6fdff', a='#1f8fe8')
W, H, CX, PISO = 72, 62, 34, 57

LUZ = {  # luz de orilla segun el poder: ropa, pelo, piel
    'azul': ('#4cc4ff', '#a8ecff', '#d9f6ff'),
    'rojo': ('#ff4a5c', '#ffb3b0', '#ffd0c0'),
    'purpura': ('#c65cff', '#ecbcff', '#ffd6f4'),
}

CARA_OJOS = [             # sin la banda: fleco corto, pestana recta con el ojo celeste debajo y la misma quijada de siempre
    'kWWwWWwlk',
    'kWSWSwSlk',
    'kSkkSkkSk',
    'kSCaSCaSk',
    'ksSSSSSSk',
    '.kSSssSk.',
    '.kssSSk..',
]
CARA_RIE = CARA[:5] + ['.ksWWWk..', '.kssSSk..']
NUCA = [                  # de espaldas: el pelo tapa la orilla de la banda, orejas a los lados y cuello alto del uniforme
    '.kwlwWwlwk.',
    '.kbwbbwblk.',
    'kkbBBbbbbkk',
    'kSkbbbbbkSk',
    'kskfnnmfksk',
    '.kkfnnmkkk.',
    '...knmk....',
]
# Manos chicas (unos 3x3 px, como la mitad de la cara): nombre: (filas, muneca, punto del poder)
SELLOS = {
    'dedos': (['.kk..', 'kSsk.', 'kSsk.', 'kSskk', 'kSSSk', 'kSssk', '.kkk.'], (2, 5), (1, -2)),
    'punta': (['.kkk...', 'kSSSkk.', 'SSsSSSk', 'kSSskk.', '.kkk...'], (0, 2), (8, 2)),
    'palma': (['..kk.', '.kSSk', '.kSsk', 'SSSSk', 'SSSk.', '.kk..'], (0, 3), (7, 2)),
    'copa': (['.k....', 'kSkkk.', 'kSSSSk', '.kSssk', '..kkk.'], (3, 3), (3, -4)),
    'puno': (['.kkk.', 'kSSSk', 'SSsSk', 'kSSsk', '.kkk.'], (0, 2), (6, 2)),
    'cruza': (['..k.k.', '.kSkSk', '.kSsSk', '.kSsSk', 'kSSSSk', 'kssSSk', '.kSSk.', '.mmmm.'], (3, 7), (3, -2)),
    'sosten': (['..k.kk.', '.kSkSSk', 'SSSSSk.', 'SSssk..', '.kkk...'], (0, 2), (5, -3)),
    'jala': (['.kkkk', 'kSSSk', 'kSSsk', '.kkk.'], (3, 2), (1, 1)),
}
BOLSA = ('bolsa',)
S2 = lambda u: math.sin(2 * math.pi * u)


def pie_espalda(u, s):
    """(x, alto, suela) de un pie que camina hacia el fondo. suela = cuanto se ve la planta."""
    if u < .5:
        return s * 2.1, 2.0 * (1 - 2 * u), 0
    v = 2 * u - 1
    return s * (2.1 - .3 * math.sin(math.pi * v)), 2.0 * v + 3.0 * math.sin(math.pi * v), 1 if v < .7 else 0


def cabello_espalda(c, x, y, t):
    """La misma melena por detras: nace de un remolino arriba y cae en mechones hacia la nuca."""
    cabello(c, x, y, t)
    c.poli([(x - 5.2, y + 1.4), (x - 5.0, y - 2.6), (x - 2.6, y - 5.6), (x + 3, y - 5.6), (x + 5.0, y - 2.6), (x + 5.2, y + 1.4)], 'W')
    c.poli([(x + 2, y + 1.4), (x + 3.4, y - 2), (x + 2, y - 5.4), (x + 3.4, y - 5.2), (x + 5.2, y - 2.4), (x + 5.2, y + 1.4)], 'w')
    for bx, by, tx, ty, k in ((-3.6, 1.6, -2.2, -1.6, 'l'), (-1.2, 1.8, -.4, -3.4, 'w'), (1.6, 1.6, .8, -2.2, 'l'), (4.2, 1.2, 3, -3.4, 'l')):
        c.poli([(x + bx - .9, y + by), (x + bx + .7, y + by), (x + tx + .4, y + ty)], k)
    c.tramo((x - 1.2, y - 5), (x + 1, y - 5.4), .5, .4, 'l')


def _mov(n, i, N):
    """Devuelve la pose del cuadro i del movimiento n."""
    t = i / N
    p = dict(pies=[(-2.7, 0, 0), (2.8, 0, 0)], baja=.1, incl=0, mueve=0, lag=0, cerca=BOLSA, lejos=BOLSA,
             cara=CARA, espalda=False, viento=t, luz=None, cab=(0, 0), delante=())
    if n in ('quieto', 'quieto-espalda'):
        p.update(baja=.1 + .5 * S2(t), lag=.8 * S2(t - .16), espalda=n.endswith('espalda'))
    elif n in ('camina', 'camina-espalda'):
        esp = n.endswith('espalda')
        pies = [pie_camina(t, 4.7), pie_camina((t + .5) % 1, 4.7)]
        if esp:                     # de espaldas: el pie de apoyo se queda atras (baja) y luego sube y pasa adelante, ensenando la suela
            pies = [pie_espalda(t, -1), pie_espalda((t + .5) % 1, 1)]
        p.update(pies=pies, baja=.6 - 1.3 * abs(S2(t)), incl=0 if esp else .6, lag=math.sin(4 * math.pi * t - 1),
                 mueve=-.55 * S2(t) if esp else 0, espalda=esp)
    elif n == 'rojo':               # saca la mano, apunta con dos dedos, brilla y truena
        m = [((5.6, 3.4), 'dedos'), ((6.6, -1.5), 'dedos'), ((6.6, -1.8), 'dedos'), ((13.4, 1.6), 'punta'), ((12, 1.0), 'punta'), ((9.6, 2.6), 'punta')][i]
        p.update(lejos=('mano',) + m, incl=[0, -.4, -.4, 1.4, -.6, 0][i], baja=[.4, .1, .3, .9, .5, .2][i], lag=[0, -.6, -.4, -1.8, 1, .4][i],
                 pies=[(-3, 0, 0), (3.2, 0, 0)] if i < 3 else [(-4.4, 0, 0), (4, 0, 0)], luz=(None, 'rojo', 'rojo', 'rojo', 'rojo', None)[i],
                 cara=CARA_RIE if i in (3, 4) else CARA)
    elif n == 'azul':               # saca la mano de abajo y la ofrece con la palma hacia arriba: ahi flota el Azul
        m = [((3.6, 6.2), 'puno'), ((6.6, 4.2), 'sosten'), ((9.6, 2.2), 'sosten'), ((11.8, 1.2), 'sosten'), ((11.6, 1.4), 'sosten'), ((8.8, 4.2), 'sosten')][i]
        p.update(lejos=('mano',) + m, incl=[-1, -.8, .8, 1.6, 1.4, .3][i], baja=[1, .4, .6, 1.4, 1.2, .3][i], lag=[1.4, .8, -1, -2, -1.4, 0][i],
                 pies=[(-3.4, 0, 0), (3.4, 0, 0)] if i < 2 else [(-5, 0, 0), (4.6, 0, 0)], luz=(None, 'azul', 'azul', 'azul', 'azul', None)[i],
                 delante=('lejos',) if i < 2 else ())
    elif n == 'purpura-carga':      # azul en una mano y rojo en la otra: se van juntando
        k = [1, .9, .72, .5, .25, 0][i]
        yy = [1.5, 1.2, 1.2, 1.6, 2.2, 2.2][i]
        p.update(cerca=('mano', (-9.4 * k - .8, yy + 1.4), 'copa'), lejos=('mano', (9.4 * k + 1.8, yy + 1.4), 'copa'), baja=1.0 + .2 * (i % 2), lag=1.4 * S2(i / 3),
                 pies=[(-4.4, 0, 0), (4.4, 0, 0)], luz='purpura' if i > 3 else 'dos', delante=('cerca', 'lejos'), cara=CARA_RIE if i > 3 else CARA)
    elif n == 'purpura-suelta':     # empuja con la palma, el golpe lo echa atras
        m = [((2.5, 1.6), 'palma'), ((12, .6), 'palma'), ((12, .2), 'palma'), ((10.6, -.6), 'palma'), ((9.4, 1.8), 'palma')][i]
        p.update(lejos=('mano',) + m, incl=[-1.6, 2.2, 1.0, -.8, 0][i], baja=[1.6, 2.2, 1.8, 1.0, .4][i], lag=[1.6, -3, -2.6, -1.6, -.4][i],
                 pies=[(-5, 0, 0), (3.6, 0, 0)] if i == 0 else [(-6.2, 0, 0), (5.4, 0, 0)], luz='purpura', cara=CARA_RIE, delante=('lejos',) if i == 0 else ())
    elif n == 'dominio':            # se baja la banda, abre los ojos y cruza los dedos
        jal = [((3.6, 0), 'jala'), ((3.8, -4.6), 'jala'), ((3, 2.4), 'jala'), ((3, 7), 'cruza'), ((3, 6), 'cruza'), ((3, 6), 'cruza')][i]
        p.update(lejos=('mano',) + jal, delante=('lejos',), cara=CARA if i < 2 else CARA_OJOS, banda_abajo=i >= 2, luz='azul' if i >= 3 else None,
                 lag=[0, .4, .8, 1.5, -1.5, 1.5][i], viento=i / 3, baja=.1)
    elif n == 'patada':             # patada recta con las manos en las bolsas
        pie = [(1.4, 5.2, 20), (6.5, 9.4, -50), (10.6, 14.4, -84), (10.6, 13.6, -80), (6.4, 6, -30)][i]
        p.update(pies=[(-2.2, 0, 0), pie], incl=[.6, -1.6, -3.6, -3.2, -.8][i], baja=[.5, .2, .4, .5, .2][i], lag=[.6, 1.2, 2.4, 1.8, .4][i], pierna_delante=True,
                 cara=CARA_RIE if 1 < i < 4 else CARA)
    elif n == 'golpe':              # puno relampago, entra con todo el cuerpo
        m = [((-.5, 3.4), 'puno'), ((11.6, 1.2), 'puno'), ((11.4, 1.4), 'puno'), ((7, 3.4), 'puno')][i]
        p.update(lejos=('mano',) + m, incl=[-1.6, 3, 2.6, .8][i], baja=[1.2, 2, 1.8, .6][i], lag=[1.4, -2.6, -2, -.4][i], delante=('lejos',) if i == 0 else (),
                 pies=[(-3.6, 0, 0), (3, 1, -8)] if i == 0 else [(-6.4, 1.4, 24), (5.6, 0, 0)] if i < 3 else [(-3.6, 0, 0), (3.6, 0, 0)])
    elif n == 'herido':
        p.update(incl=[-2.6, -1.4][i], baja=[1.4, .8][i], lag=[-2.4, -1][i], pies=[(-4.6, 0, 0), (3.6, 1.2, -14)] if i == 0 else [(-3.6, 0, 0), (3.2, 0, 0)],
                 cab=(-1, 1) if i == 0 else (0, 0))
    return p


MOVS = {
    'quieto': (6, 170, True), 'camina': (8, 90, True), 'quieto-espalda': (6, 170, True), 'camina-espalda': (8, 90, True),
    'rojo': (6, 80, False), 'azul': (6, 80, False), 'purpura-carga': (6, 130, False), 'purpura-suelta': (5, 90, False),
    'dominio': (6, 130, False), 'patada': (5, 70, False), 'golpe': (4, 70, False), 'herido': (2, 90, False), 'tele': (7, 45, False),
}


def _arma(n, i):
    p = _mov(n, i, MOVS[n][0])
    L = Lienzo(W, H, PAL)
    cx, a, lag = CX + p['mueve'], p['incl'], p['lag']
    cad_y = PISO - 12.6 + p['baja']
    hy = round(cad_y - 7.8 + abs(a) * .25)
    esp, hy0 = p['espalda'], hy
    puntos = {}

    def pierna(j, cerca):
        dx, alto, ang = p['pies'][j]
        cad = (cx + (-1.5 if cerca else 1.6), cad_y)
        tob = (CX + dx, PISO - 1.7 - alto * .8)
        rod = (cad[0] * .45 + tob[0] * .55 + (-.35 if cerca else .35), (cad[1] + tob[1]) / 2 - .3) if esp else ik(cad, tob, 5.5, 5.4, 1)
        c = Capa(W, H, PAL)
        base, luz = ('n', 'm') if cerca or p.get('pierna_delante') else ('f', 'f')
        if esp:
            base, luz = 'n', ('n' if cerca else 'm')
        c.tramo(cad, rod, 1.75, 1.45, base)
        c.tramo(rod, tob, 1.45, 1.25, base)
        c.tramo((cad[0] + .9, cad[1] + 1), (rod[0] + .8, rod[1]), .6, .6, luz)
        c.tramo((rod[0] + .8, rod[1]), (tob[0] + .7, tob[1] - .5), .6, .5, luz)
        L.pega_capa(c, 'k')
        z = Capa(W, H, PAL)
        ta = math.radians(ang)
        ca, sa = math.cos(ta), math.sin(ta)
        R = lambda x, y: (tob[0] + x * ca - y * sa, tob[1] + x * sa + y * ca)
        if esp:
            R = lambda x, y: (tob[0] + x, tob[1] + y)
            z.poli([R(-1.4, -.6), R(1.4, -.6), R(1.7, 1.7), R(-1.7, 1.7)], 'q')
            if ang:                              # talon arriba: se ve la suela
                z.poli([R(-1.1, .2), R(1.1, .2), R(1.1, 1.7), R(-1.1, 1.7)], 'Q')
        else:
            z.poli([R(-1.6, -.3), R(1.5, -.3), R(3.2, .8), R(3.3, 1.7), R(-1.7, 1.7)], 'q')
            z.poli([R(1, .1), R(2.9, .8), R(2.8, 1.4), R(.9, 1)], 'P' if cerca or p.get('pierna_delante') else 'Q')
        L.pega_capa(z, 'k')

    def brazo(cual):
        sp, s = p[cual], -1 if cual == 'cerca' else 1
        ho = (cx + 3.7 * s + a, hy + 1.9)
        c = Capa(W, H, PAL)
        if sp[0] == 'bolsa':
            co = (ho[0] + s * (1.9 - .2 * lag * s), hy + 5.0)
            ma = (cx + 2.7 * s, hy + 8.0)
            if esp:                              # por detras: el codo asoma y el antebrazo se va hacia adelante
                co, ma = (ho[0] + s * (1.5 - .2 * lag * s), hy + 5.2), (cx + 3.2 * s, hy + 7.6)
        else:
            w = (CX + sp[1][0], hy + sp[1][1])
            d = math.hypot(w[0] - ho[0], w[1] - ho[1])
            if d > 8.4:
                w = (ho[0] + (w[0] - ho[0]) * 8.4 / d, ho[1] + (w[1] - ho[1]) * 8.4 / d)
            d = math.hypot(w[0] - ho[0], w[1] - ho[1])
            l = d / 2 + .06 if (w[0] - ho[0]) * s > (3 if d > 5 else max(3, 2 * abs(w[1] - ho[1]))) else 4.3      # brazo estirado de lado: recto, sin gancho en el codo
            co, ma = ik(ho, w, l, l, s if w[0] * s < ho[0] * s + 1.2 else -s), w
        k, lu = ('n', 'm')
        c.tramo(ho, co, 1.65, 1.4, k)
        c.tramo(co, ma, 1.4, 1.25, k)
        c.tramo((ho[0] + .7 * s, ho[1]), (co[0] + .6 * s, co[1] - .5), .6, .5, lu)
        if sp[0] != 'bolsa':
            c.tramo((co[0], co[1] - .7), (ma[0], ma[1] - .7), .5, .4, lu)
        L.pega_capa(c, 'k')
        if sp[0] == 'bolsa':
            if not esp:
                L.sello(['kS.', '.kk'] if s < 0 else ['.Sk', 'kk.'], round(ma[0]) - 1, round(ma[1]))
            puntos[cual] = (ma[0] - CX, ma[1] - PISO)
        else:
            f, mu, po = SELLOS[sp[2]]
            if s < 0:
                f, mu, po = [q[::-1] for q in f], (len(f[0]) - 1 - mu[0], mu[1]), (len(f[0]) - 1 - po[0], po[1])
            x0, y0 = round(ma[0]) - mu[0], round(ma[1]) - mu[1]
            L.sello(f, x0, y0)
            puntos[cual] = (x0 + po[0] - CX, y0 + po[1] - PISO)

    def espalda():
        """Espalda en V: hombros anchos, cintura, costura central y vuelo del saco."""
        c = Capa(W, H, PAL)
        g = -.35 * p['mueve']                    # los hombros van al reves de la cadera
        hem = cad_y + 1.3
        c.poli([(cx - 2.6 + g, hy - .5), (cx - 4.5 + g, hy + 1), (cx - 4.1 + g, hy + 2.6), (cx - 2.8, hy + 5.4), (cx - 3.7 - .4 * lag, hem),
                (cx + 3.7 - .4 * lag, hem), (cx + 2.8, hy + 5.4), (cx + 4.1 + g, hy + 2.6), (cx + 4.5 + g, hy + 1), (cx + 2.6 + g, hy - .5)], 'n')
        c.poli([(cx + 1.6 + g, hy), (cx + 4.5 + g, hy + 1.2), (cx + 4.1 + g, hy + 2.6), (cx + 2.8, hy + 5.4), (cx + 3.7 - .4 * lag, hem), (cx + 2 - .4 * lag, hem), (cx + 1.9, hy + 5)], 'm')
        c.poli([(cx - 4.4 + g, hy + 1), (cx - 2 + g, hy + .2), (cx - 1.4 + g, hy + 1.1), (cx - 4 + g, hy + 2)], 'm')
        c.poli([(cx + 2.2 + g, hy + .3), (cx + 4.5 + g, hy + 1), (cx + 4.1 + g, hy + 1.9), (cx + 2.4 + g, hy + 1.3)], 'h')
        c.tramo((cx + g, hy + 1.6), (cx - .4 * lag, hem - .4), .5, .5, 'f')
        c.tramo((cx - 2.6 + g, hy + 3.2), (cx - 1.4, hy + 5.4), .45, .4, 'f')
        L.pega_capa(c, 'k')

    def torso():
        c = Capa(W, H, PAL)
        hem = cad_y + 1.6
        c.poli([(cx - 2.6 + a, hy - .5), (cx - 4.4 + a, hy + 1), (cx - 3.6 + a * .4, hy + 4.6), (cx - 3.8 - .5 * lag, hem),
                (cx + 3.9 - .5 * lag, hem), (cx + 3.5 + a * .4, hy + 4.6), (cx + 4.4 + a, hy + 1), (cx + 2.6 + a, hy - .5)], 'n')
        c.poli([(cx + 1 + a, hy), (cx + 4.4 + a, hy + 1.3), (cx + 3.2 + a * .4, hy + 4.6), (cx + 3.5 - .5 * lag, hem - 1), (cx + 1.2, hem - 1)], 'm')
        c.poli([(cx + 1.4 + a, hy + .2), (cx + 4.6 + a, hy + 1.2), (cx + 4 + a, hy + 2.6), (cx + 2 + a, hy + 1.6)], 'h')
        c.poli([(cx - 4.6 + a, hy + 1.1), (cx - 1.6 + a, hy + .2), (cx - 1 + a, hy + 1.2), (cx - 4 + a, hy + 2.2)], 'm')
        c.tramo((cx + .5 + a, hy + .5), (cx + .5 - .3 * lag, hem - .3), .5, .5, 'o')
        L.pega_capa(c, 'k')

    def cuello():
        hy = hy0 + (1 if p.get('banda_abajo') else 0)      # al bajarse la banda se le ve la boca
        c = Capa(W, H, PAL)
        c.poli([(cx - 3.2 + a, hy - 1.4), (cx + 3.4 + a, hy - 1.2), (cx + 3.4 + a, hy + 1), (cx + .8 + a, hy + 1.6), (cx - 3.3 + a, hy + 1)], 'n')
        c.poli([(cx + 1 + a, hy - 1.4), (cx + 3.6 + a, hy - 1.4), (cx + 3.2 + a, hy + .8), (cx + 1 + a, hy + 1.2)], 'm')
        L.pega_capa(c, 'k')
        if p.get('banda_abajo'):
            L.sello(['kbbBBBbbk', '.kbbbbbk.'], round(cx + a) - 4, hy - 1)

    pd = p.get('pierna_delante')
    for b in ('lejos', 'cerca'):
        if p[b][0] == 'mano' and b not in p['delante'] and not esp:
            brazo(b)
    if esp:                                      # el pie que va mas adelante queda detras
        for j in sorted((0, 1), key=lambda j: -p['pies'][j][1]):
            pierna(j, j == 0)
        brazo('lejos')
        brazo('cerca')
        espalda()
    else:
        if not pd:
            pierna(1, False)
        pierna(0, True)
        torso()
    if pd:
        pierna(1, False)
    for b in ('lejos', 'cerca'):
        if p[b][0] == 'bolsa' and not esp:
            brazo(b)
    c = Capa(W, H, PAL)
    X, Y = round(cx + a * 1.15) + p['cab'][0], hy - 8 + p['cab'][1]
    (cabello_espalda if esp else cabello)(c, X + .5, Y - .8, p['viento'])
    L.pega_capa(c, 'V')
    L.sello(NUCA if esp else p['cara'], X - (5 if esp else 4), Y)
    cuello()
    for b in ('lejos', 'cerca'):
        if b in p['delante']:
            brazo(b)
    if p['lejos'][-1] == 'sosten':               # el hombro se funde con la manga: sin raya negra que corte el brazo
        for y in range(round(hy) + 1, round(hy) + 4):
            for x in range(round(cx + a) + 3, round(cx + a) + 9):
                if L.g[y][x] == 'k' and (L.g[y][x - 1] or '.') in 'nmh' and (L.g[y][x + 1] or '.') in 'nmh':
                    L.g[y][x] = 'm' if y < round(hy) + 3 else 'n'
    if n == 'purpura-carga' and i == 3:          # las manos juntas dejaban un hueco negro en el pecho: ahí va uniforme
        for y in range(38, 45):
            for x in range(31, 38):
                if L.g[y][x] == 'k' and x != 34 and 'S' not in (L.g[y][x - 1], L.g[y][x + 1]):
                    L.g[y][x] = 'n' if x < 34 else 'm'
    return L, puntos, p


def _luz(L, im, col, lado=1, desde=None):
    """Filo de luz del color del poder en la orilla que lo mira."""
    ropa, pelo, piel = [rgb(c) + (255,) for c in LUZ[col]]
    fuera = lambda x, y: not (0 <= x < W and 0 <= y < H) or L.g[y][x] is None
    for y in range(H):
        for x in range(W):
            k = L.g[y][x]
            if not k or k in 'kVoqQPCcaDbBGs' or (desde and not desde(x)):
                continue
            for q in (1, 2):
                if q == 2 and k in 'Sd':         # en la piel solo un filo: que no borre los dedos
                    break
                if fuera(x + lado * q, y) or (q == 2 and fuera(x + lado, y - 1)):
                    im.putpixel((x, y), pelo if k in 'Wwlv' else piel if k in 'Ssd' else ropa)
                    break


def _tele(i):
    """Se va en rebanadas y rayitas; vuelve igual. Cuadro 3 = no esta."""
    base = dibuja('quieto', 0)
    im = Image.new('RGBA', (W, H))
    if i in (0, 6):
        return base
    if i in (1, 5):                              # rebanadas corridas de lado
        s = 1 if i == 1 else -1
        for y in range(H):
            d = [0, 3, -2, 5, -4, 2, -6, 4][(y // 3) % 8] * s
            im.paste(base.crop((0, y, W, y + 1)), (d, y))
        return im
    px, b = im.load(), base.load()
    if i in (2, 4):                              # solo rayas verticales de luz con su silueta
        for x in range(W):
            ys = [y for y in range(H) if b[x, y][3]]
            if not ys or (x * 7 + i) % 3 == 0:
                continue
            e = (x * 13) % 9
            for y in range(max(0, min(ys) - e), max(ys) + 1 - e // 2):
                if (x * 5 + y // 4) % 4 == 0:
                    continue
                px[x, y] = rgb('#ffffff' if x % 3 == 0 else '#8fe9ff' if x % 3 == 1 else '#3a8bff') + (255,)
        return im
    for x, y0, n in ((CX - 4, 16, 14), (CX + 1, 8, 24), (CX + 5, 22, 10)):
        for y in range(y0, y0 + n):
            px[x, y] = rgb('#d8fbff' if 3 < y - y0 < n - 3 else '#3a8bff') + (255,)
    return im


def dibuja(n, i):
    if n == 'tele':
        return _tele(i)
    L, _, p = _arma(n, i)
    im = L.imagen()
    if p['luz'] == 'dos':
        _luz(L, im, 'rojo', 1, lambda x: x > CX)
        _luz(L, im, 'azul', -1, lambda x: x <= CX)
    elif p['luz']:
        _luz(L, im, p['luz'])
    return im


def manos(n, i):
    return _arma(n, i)[1]


if __name__ == '__main__':
    import sys
    Z = 4
    N = max(v[0] for v in MOVS.values())
    o = Image.new('RGB', (W * N * Z // 1, H * len(MOVS) * Z), (40, 43, 52))
    for r, (n, v) in enumerate(MOVS.items()):
        for i in range(v[0]):
            g = dibuja(n, i).resize((W * Z, H * Z), 0)
            o.paste(g, (i * W * Z, r * H * Z), g)
    h = H * Z
    o.crop((0, 0, o.width, 7 * h)).save(sys.argv[1] + '1.png')
    o.crop((0, 7 * h, 6 * W * Z + W * Z, o.height)).save(sys.argv[1] + '2.png')
