"""Los movimientos de Itadori (entrega 4 del rework). Solo poses: el dibujo lo hace itadori.py.

Medidas en pixeles, mirando a la derecha. pies: (x, alto, angulo) desde los pies del cuadro.
Manos: ((x, y), forma), x desde el centro y y desde la linea del cuello.
giro: 0 de frente, 1 con el hombro de atras metido hacia delante. alza: cuanto sube todo el cuerpo.
"""
import math

S2 = lambda u: math.sin(2 * math.pi * u)

# nombre: (cuadros, ms por cuadro, repite)
MOVS = {
    'quieto': (6, 150, True), 'camina': (8, 75, True), 'quieto-espalda': (6, 150, True), 'camina-espalda': (8, 75, True),
    'golpe1': (4, 50, False), 'golpe2': (4, 50, False), 'golpe3': (5, 55, False),
    'esquiva': (3, 60, False), 'divergente': (6, 70, False), 'blackflash': (6, 70, False), 'sismico': (6, 70, False),
    'escombros': (6, 70, False), 'barrido': (5, 60, False), 'embestida': (5, 60, False), 'rafaga': (6, 45, True),
    'agarre': (6, 80, False), 'manji': (6, 70, False), 'sangre': (5, 80, False), 'manos': (2, 200, True),
    'herido': (2, 90, False), 'caida': (5, 130, False),
}
CORRIENDO = ('golpe1', 'golpe2', 'golpe3')        # estos tambien se dibujan con las piernas corriendo


def pie_corre(u, A):
    """Pie de carrera: apoya, empuja, sube el talon atras y pasa la rodilla adelante."""
    if u < .4:
        v = u / .4
        return A * (1 - 2 * v) + .6, 0 if v < .75 else 1.6 * (v - .75) * 4, 0 if v < .6 else 30 * (v - .6) / .4
    v = (u - .4) / .6
    x = -A + 2 * A * (v ** 1.15) + .6
    return x, 1.6 + 6.4 * math.sin(math.pi * min(1, v * 1.12)) * (1 - .35 * v), 52 * (1 - v) ** 1.2 - 16 * v


def _corre(t):
    return dict(pies=[pie_corre(t, 6.4), pie_corre((t + .5) % 1, 6.4)], baja=1.2 - 1.8 * abs(S2(t + .1)))


def pose(n, i, fase=None):
    """fase: 0..7 = las piernas van corriendo en ese paso (solo golpes); None = plantado."""
    N = MOVS[n][0]
    t = i / N
    p = dict(pies=[(-4.6, 0, 0), (4.4, 0, 0)], baja=1.0, incl=1.0, lag=0, viento=t, cara='ita', giro=0, alza=0, espalda=False, mueve=0,
             cerca=((1.6, 4.8), 'puno'), lejos=((8.6, 1.4), 'puno'), delante=('cerca',), luz=None, patea=False, cab=(0, 0), roca=None)
    u = p.update
    if n in ('quieto', 'quieto-espalda'):
        u(baja=1.0 + .5 * S2(t), lag=.6 * S2(t - .16), cerca=((1.6, 4.8 + .5 * S2(t - .1)), 'puno'), lejos=((8.6, 1.4 + .5 * S2(t - .2)), 'puno'))
        if n != 'quieto':
            u(espalda=True, incl=0, cerca=((-6.4, 3.6 + .5 * S2(t - .1)), 'puno'), lejos=((6.8, 2.8 + .5 * S2(t - .2)), 'puno'), pies=[(-3.4, 0, 0), (3.4, 0, 0)])
    elif n == 'camina':
        u(incl=2.4, lag=math.sin(4 * math.pi * t - 1) - .6, cerca=((-3 + 5.4 * S2(t + .25), 5.6 - .8 * S2(t + .25)), 'puno'),
          lejos=((6.6 - 3.6 * S2(t + .25), 3.6 + .8 * S2(t + .25)), 'puno'), delante=('cerca',) if S2(t + .25) > .3 else (), **_corre(t))
    elif n == 'camina-espalda':
        u(espalda=True, incl=0, mueve=-.6 * S2(t), baja=1 - 1.4 * abs(S2(t)), lag=math.sin(4 * math.pi * t - 1),
          cerca=((-6.4, 4.4 - 2.2 * S2(t)), 'puno'), lejos=((6.4, 4.4 + 2.2 * S2(t)), 'puno'), pies=[t, (t + .5) % 1])
    elif n == 'golpe1':             # recto con la mano de enfrente
        m = [(1.6, 3.2), (17, 1.4), (16.4, 1.6), (9.4, 2.4)][i]
        u(lejos=(m, 'puno'), cerca=((-2.4 if i in (1, 2) else 0, 3), 'puno'), incl=[-1, 3.6, 3.2, 1.4][i], baja=[1.6, 2.6, 2.4, 1.4][i],
          lag=[1.4, -2.6, -2, -.4][i], delante=('lejos', 'cerca') if i == 0 else ('cerca',), cara='ita-golpe' if i in (1, 2) else 'ita',
          pies=[(-4.6, 0, 0), (4.2, 1, -8)] if i == 0 else [(-8, 1.2, 26), (6.8, 0, 0)] if i < 3 else [(-5, 0, 0), (4.6, 0, 0)])
    elif n == 'golpe2':             # gancho con la mano de atras: gira cadera y hombros
        m = [(-9.4, 2.6), (12.6, -1.4), (14.4, 1), (4.5, 3)][i]
        u(cerca=(m, 'puno'), codo=i in (1, 2), lejos=([(7.4, 1.4), (-7.4, 4), (-8, 5), (8, 2)][i], 'puno'), giro=[0, 1, 1, .3][i], incl=[-1.6, 2.6, 3.4, 1.4][i],
          baja=[2.2, 2.4, 2.8, 1.4][i], lag=[2, -3, -2.2, 0][i], cara='ita-golpe' if i in (1, 2) else 'ita',
          pies=[(-6, 0, 0), (4.6, 0, 0)] if i == 0 else [(-5.6, 2.2, 38), (6.4, 0, 0)] if i < 3 else [(-5, 0, 0), (4.6, 0, 0)])
    elif n == 'golpe3':             # remate: se arquea con el puno arriba y cae con todo
        m = [(-8.2, 3.6), (-11.4, -2.6), (19, 2.2), (15, 5.4), (4.5, 4)][i]
        u(cerca=(m, 'puno'), codo=i in (2, 3), estira=[8.6, 8.6, 11, 9.6, 8.6][i], lejos=([(8, 1.6), (9.4, .4), (-6, 4), (-6, 5), (8, 2.4)][i], 'puno'), giro=[0, 0, 1, 1, .3][i], incl=[-1, -2.6, 5, 5.4, 2][i],
          baja=[3, .2, 4.2, 5, 2][i], lag=[1, 2.4, -3.6, -2.6, 0][i], cara='ita-golpe' if 0 < i < 4 else 'ita',
          pies=[(-5, 0, 0), (4, 0, 0)] if i == 0 else [(-4.6, 0, 0), (5.6, 4.4, -20)] if i == 1 else [(-10, 1.6, 34), (8, 0, 0)] if i < 4 else [(-5.4, 0, 0), (4.8, 0, 0)])
    elif n == 'esquiva':            # se agacha y se desliza
        u(baja=[4.6, 6.6, 5.4][i], incl=[3.4, 5, 3.4][i], lag=[-2, -3.4, -2][i], cerca=([(-4, 5), (-6.4, 4), (-3, 4)][i], 'puno'), lejos=([(9, 3), (11, 3.4), (9.6, 2.6)][i], 'puno'),
          pies=[[(-7, 1.4, 30), (6, 0, 0)], [(-9.6, 1, 40), (9.4, 0, -6)], [(-7, .8, 24), (7, 0, 0)]][i], delante=())
    elif n == 'divergente':         # carga abajo, clava el puno y aguanta mientras revienta el segundo golpe
        m = [(-7.4, 5), (-8.8, 4.4), (13, 3), (21, 1.4), (15.4, 1), (5, 3)][i]
        u(cerca=(m, 'puno'), lejos=([(8.6, 1.6), (9.6, 1.2), (-7, 4), (-8.4, 5), (-6, 5.6), (8, 2)][i], 'puno'), giro=[0, 0, 1, 1, 1, .3][i],
          incl=[-1.4, -2, 4.6, 4.8, 2.6, 1.2][i], baja=[2.6, 3.4, 3.6, 3.8, 2.6, 1.4][i], lag=[1, 1.8, -3.4, -2.4, 2, 0][i], luz='celeste' if i < 5 else None,
          codo=1 < i < 5, estira=[8.6, 8.6, 8, 12.4, 9.6, 8.6][i],
          cara='ita-golpe' if 1 < i < 5 else 'ita', pies=[(-6, 0, 0), (5, 0, 0)] if i < 2 else [(-9.4, 1.4, 32), (7.6, 0, 0)] if i < 5 else [(-5, 0, 0), (4.6, 0, 0)])
    elif n == 'blackflash':         # mas abajo y mas torcido que el divergente
        m = [(-8.4, 6.4), (-9.4, 6), (14, 5), (22, 1.4), (16, 1), (5, 3)][i]
        u(cerca=(m, 'puno'), lejos=([(10, 3.4), (11.4, 3.2), (-6, 4), (-7.6, 5), (-6, 5.6), (8, 2)][i], 'puno'), giro=[0, 0, 1, 1, 1, .3][i],
          incl=[2.4, 2.8, 5.6, 6, 4.2, 1.4][i], baja=[4.6, 5.4, 5.4, 4.4, 3.4, 1.4][i], lag=[1, 2, -4, -3, 1.4, 0][i], luz='rojo' if 0 < i < 5 else None,
          codo=1 < i < 5, estira=[8.6, 8.6, 8, 12.4, 9.6, 8.6][i],
          cara='ita-golpe' if 1 < i < 5 else 'ita', pies=[(-6.6, 0, 0), (6, 0, 0)] if i < 2 else [(-11, 1.8, 38), (9, 0, 0)] if i < 5 else [(-5, 0, 0), (4.6, 0, 0)])
    elif n == 'sismico':            # agarra vuelo, salta y clava el puno en el suelo
        m = [(-5, 7), (-11.6, -1.8), (-11.4, -3), (12, 13), (12, 13), (2, 5)][i]
        u(cerca=(m, 'puno'), lejos=([(6.6, 6), (9.6, 0), (10, 1.6), (-7.6, -.6), (-7.4, 1), (8, 3)][i], 'puno'), giro=[0, 0, 0, .7, .7, .2][i],
          incl=[1.4, -1.6, -.6, 6.2, 6, 1.4][i], baja=[5, 0, .6, 7.6, 7.8, 2.6][i], alza=[0, 7, 11, 0, 0, 0][i], lag=[0, 3, 1, -3.6, -1.6, 0][i],
          cara='ita-golpe' if 0 < i < 5 else 'ita', luz='celeste' if 0 < i < 5 else None,
          pies=[[(-4.6, 0, 0), (4.6, 0, 0)], [(-5.6, 3, 44), (3.4, 5.4, 20)], [(-5.6, 5, 60), (4, 6.4, 24)], [(-8.6, .6, 34), (7, 0, 0)], [(-8.6, .6, 34), (7, 0, 0)], [(-5.4, 0, 0), (5, 0, 0)]][i])
    elif n == 'escombros':          # mete las manos, arranca, lo sube y lo avienta con todo el cuerpo
        c = [(5, 10), (4.6, 8.4), (4.4, 4.6), (-12, -.6), (12.4, 1), (2, 4)][i]
        l = [(11, 9.6), (11.4, 7), (13, 4), (10, .6), (15, 2.4), (8.6, 2.4)][i]
        u(cerca=(c, 'toma'), lejos=(l, 'toma'), giro=[.5, .5, 0, 0, .9, .3][i], incl=[5, 3.8, -1.6, -3, 5, 1.6][i], baja=[7, 5, 1.6, 2.6, 3.8, 1.6][i],
          lag=[-1, 1.6, 1, 2.4, -3.6, 0][i], cara='ita-golpe' if 0 < i < 5 else 'ita', delante=('cerca', 'lejos') if i < 3 else ('cerca',),
          roca=[None, (8.6, 8), (9, .6), (-15.4, -4.4), None, None][i], detras=False,
          pies=[(-6.4, 0, 0), (5.6, 0, 0)] if i < 2 else [(-5.4, 0, 0), (4.8, 0, 0)] if i == 2 else [(-6, 0, 0), (6, 3.4, -18)] if i == 3 else [(-9, 1.6, 34), (7.6, 0, 0)] if i == 4 else [(-5, 0, 0), (4.6, 0, 0)])
    elif n == 'barrido':            # patada giratoria baja: el cuerpo da la vuelta
        pat = [(6.6, 0, 0), (13.6, 2, -12), (-13.6, 2.4, 0), (13, 3, -18), (5, 0, 0)][i]
        u(baja=[4.6, 6.4, 6, 5.6, 2.4][i], incl=[2, -3.4, 0, -2.6, 1][i], lag=[0, 3, -3, 3, 0][i], espalda=i == 2, patea=i in (1, 3),
          cerca=([(-7, 4), (-9, 5.4), (-7.4, 1), (-8.4, 4), (-1, 3)][i], 'puno'), lejos=([(7, 5), (5.6, 1.6), (8.6, 3.6), (6, 2), (8.6, 2)][i], 'puno'), delante=(),
          pies=[(-5.4 if i in (0, 4) else -2.2, 0, 0), pat] if i != 2 else [pat, (2.4, 0, 0)], cara='ita-golpe' if i in (1, 3) else 'ita')
    elif n == 'embestida':          # hombro por delante, todo el cuerpo echado
        u(baja=[4.4, 3.4, 3.8, 3.4, 2.4][i], incl=[-1.6, 7, 7.4, 7, 2.4][i], lag=[2, -4, -3.4, -4, 0][i], giro=[0, 0, 0, 0, 0][i],
          cerca=([(-6, 5), (-7, 3), (-6, 4), (-7, 3), (-1, 3.6)][i], 'puno'), lejos=([(7, 4), (6, 5.6), (6.4, 5.8), (6, 5.6), (9, 2.4)][i], 'puno'), hombro=3 if 0 < i < 4 else 0, cab=(-2, 1) if 0 < i < 4 else (0, 0), delante=('lejos',) if 0 < i < 4 else ('cerca',),
          pies=[[(-6.6, 0, 0), (5, 0, 0)], [(-10.4, 2.4, 44), (6.4, 3, -8)], [(5.4, 1, 0), (-8.6, 4.4, 56)], [(-10.4, 2.4, 44), (6.4, 3, -8)], [(-6, 0, 0), (6.4, 0, -10)]][i],
          cara='ita-golpe' if 0 < i < 4 else 'ita')
    elif n == 'rafaga':             # punos alternados con el cuerpo plantado
        k = i % 3
        if i < 3:
            u(lejos=([(11, 1.4), (16.6, .4 + i), (12, 2)][k], 'puno'), cerca=((-3, 3.4), 'puno'), incl=[2, 3, 2.4][k], giro=0)
        else:
            u(cerca=([(7, 1), (15, 2.4), (9, 2.4)][k], 'puno'), lejos=((6, 4), 'puno'), incl=[2, 3, 2.4][k], giro=[.6, 1, .7][k])
        u(baja=3 + .5 * (k == 1), lag=[0, -2, -1][k], cara='ita-golpe', pies=[(-7.4, 0, 0), (6.8, 0, 0)])
    elif n == 'agarre':             # lo toma, gira con el y lo suelta
        u(baja=[2.6, 2.8, 3, 3, 3.6, 1.4][i], incl=[3.6, 1.6, 0, -1, 4.6, 1.2][i], lag=[-2, 1, 3, 3, -3.6, 0][i], espalda=i == 2, giro=[.8, .6, 0, 0, .9, .3][i],
          cerca=([(12, 2), (6.6, 4), (-10, 2.4), (-9.4, .6), (13, 1), (1, 3)][i], 'toma' if i < 5 else 'puno'),
          lejos=([(14.6, 3.6), (9.6, 5), (3, 4), (1, 3.6), (15.6, 2.6), (8.6, 2)][i], 'toma' if i < 5 else 'puno'), delante=('cerca',) if i != 3 else ('lejos',),
          pies=[[(-7.4, .8, 20), (6.6, 0, 0)], [(-5, 0, 0), (5, 0, 0)], [(-4, 0, 0), (3.6, 0, 0)], [(-6.4, 0, 0), (5, 1.4, -10)], [(-8.8, 1.4, 30), (7.4, 0, 0)], [(-5, 0, 0), (4.6, 0, 0)]][i],
          cara='ita-golpe' if i in (0, 3, 4) else 'ita')
    elif n == 'manji':              # brinca, da la vuelta en el aire y cae con el talon
        u(baja=[4, 2.4, 1.6, .6, 5.6, 2][i], incl=[2, 1, 0, -3.6, -1.6, 1][i], lag=[0, 3, 3, 2, -3, 0][i], espalda=i == 2, patea=i in (3, 4), larga=i == 3,
          cerca=([(-6, 6), (-1, 5), (-8, 1), (-9, 3), (-9, 1), (-.4, 3)][i], 'puno'), lejos=([(7, 5.4), (7.4, 3), (8.6, 2), (5, 3.4), (7, 0), (8.6, 1.6)][i], 'puno'), delante=('cerca',) if i in (1, 5) else (),
          pies=[[(-4.6, 0, 0), (4.6, 0, 0)], [(-2.6, 6.4, 40), (5.4, 7, 16)], [(-9.6, 6, 0), (2, 4, 0)], [(-3, 4, 40), (16, 14, -52)], [(-4.6, 0, 0), (11.6, .6, -26)], [(-5, 0, 0), (4.6, 0, 0)]][i],
          cara='ita-golpe' if 0 < i < 5 else 'ita')
    elif n == 'sangre':             # palmas juntas, apunta y sale el rayo
        m = [(3.4, 4), (3.6, 3.4), (14.4, 1.4), (13.2, .8), (8, 3)][i]
        u(cerca=(m, 'nada'), lejos=(m, 'palmas' if i < 4 else 'puno'), giro=[0, 0, .8, .8, .2][i], incl=[0, -.8, 3, 1.4, 1][i], baja=[1.4, 2, 3, 3, 1.4][i], lag=[0, 1, -2.4, 1.6, 0][i],
          delante=('cerca', 'lejos'), luz='rojo' if 0 < i < 4 else None, cara='ita-golpe' if i in (2, 3) else 'ita', pies=[(-5, 0, 0), (4.8, 0, 0)] if i in (0, 1, 4) else [(-8, 0, 0), (7, 0, 0)])
        if i == 4:
            u(cerca=((0, 3), 'puno'))
    elif n == 'manos':              # sena: manos juntas al pecho
        u(lejos=((3, 4 + .4 * i), 'nada'), cerca=((3, 4 + .4 * i), 'sena'), incl=.4, delante=('cerca', 'lejos'), pies=[(-3.6, 0, 0), (3.6, 0, 0)], baja=.6)
    elif n == 'herido':             # el golpe le echa atras la cabeza y el pecho, con los brazos sueltos
        u(incl=[-5.4, -3.2][i], baja=[2.4, 1.8][i], lag=[-3.4, -1.4][i], cara='ita-cae', cab=(-1, 0) if i == 0 else (0, 0), cerca=([(-13, 5.6), (-11, 6.6)][i], 'puno'), lejos=([(4.6, 8.6), (5.4, 8)][i], 'puno'), delante=(),
          pies=[(-6.4, 0, 0), (4.6, 2.4, -24)] if i == 0 else [(-5.4, 0, 0), (4, .6, -8)])
    elif n == 'caida':              # se dobla hacia atras, le ceden las piernas, pega de rodillas y se vence hacia delante
        u(incl=[-4.4, -2.4, .4, 3.4, 5.4][i], baja=[2, 4.6, 6.6, 7.6, 8.6][i], lag=[-3, 1.6, 3, -2, 0][i], cara='ita-golpe' if i < 2 else 'ita-cae', delante=(), cab=[(-1, 0), (-1, 0), (0, 0), (1, 1), (2, 1)][i],
          cerca=([(-12, 3), (-10.6, 1), (-10, 3.6), (-4.4, 9), (-1.4, 9.4)][i], 'puno'), lejos=([(8.6, 6), (9, 2), (9.6, 4.6), (9, 9), (9.4, 9.4)][i], 'puno'),
          pies=[[(-6, 0, 0), (4, 1.6, -18)], [(-6, .6, 24), (4.6, 0, 0)]][i] if i < 2 else [(-8.6, .4, 62, (-2.4, 1.6)), (-4.2, .4, 62, (4, 1.6))])
    if fase is not None:
        c = _corre(fase / 8)
        u(pies=c['pies'], baja=p['baja'] * .5 + c['baja'] * .7, incl=p['incl'] + .6)
    return p
