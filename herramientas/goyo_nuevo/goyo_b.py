"""Diseno B: grande (unos 48 px). Estilo anime: alto, delgado, contorno de color, brillos morados y luz de orilla."""
import math
from motor import Capa, Lienzo, ik

PAL = {
    'W': '#ffffff', 'w': '#dfe5fb', 'l': '#aab2e6', 'v': '#6f74bd', 'V': '#2b2c66',
    'S': '#ffdfc6', 's': '#eda68e', 'd': '#a85a5c', 'D': '#6b3348',
    'k': '#0a0916', 'b': '#1d1a33', 'B': '#4c4780', 'G': '#8f8bd0',
    'o': '#0c0a1c', 'f': '#17163a', 'n': '#2a2864', 'm': '#3f3a94', 'h': '#5b4db4', 'H': '#8f80ec', 'R': '#b7c4ff',
    'q': '#15141f', 'Q': '#3a3c55', 'P': '#8d95b8',
}
W, H = 44, 62
PISO = 59


def borde_ropa(k, dx, dy):
    return 'o'


def cabello(c, x, y, t, amp=0.7, esc=1.0):
    """Abanico de picos separados que nace de la banda: (angulo, largo, ancho de base, orden de brillo)."""
    def pico(ang, lar, an, k, sombra, bx=0.0, by=0.0, i=0):
        m = math.sin(2 * math.pi * t - i * 0.7) * amp
        r = math.radians(ang + m * 5)
        ux, uy = math.sin(r), -math.cos(r)
        nx, ny = -uy, ux
        uy *= esc
        ox, oy = x + bx, y + by
        pt = (ox + ux * lar + m * .35, oy + uy * lar)
        a = (ox + nx * an / 2, oy + ny * an / 2)
        b = (ox - nx * an / 2, oy - ny * an / 2)
        ma = (ox + ux * lar * .55 + nx * an * .36, oy + uy * lar * .55 + ny * an * .36)
        mb = (ox + ux * lar * .55 - nx * an * .36, oy + uy * lar * .55 - ny * an * .36)
        c.poli([a, ma, pt, mb, b], k)
        c.poli([a, ma, pt, (ox + ux * lar * .3, oy + uy * lar * .3)], sombra)
    # atras
    pico(-97, 8.3, 4.6, 'l', 'v', 0, -.6, 0)
    pico(95, 8.1, 4.6, 'l', 'v', 0, -.8, 1)
    pico(-74, 9.0, 5.0, 'w', 'l', 0, -1, 2)
    pico(73, 8.8, 5.0, 'l', 'v', 0, -1, 3)
    pico(-22, 10.4, 4.6, 'l', 'l', 0, -1, 4)
    pico(24, 10.6, 4.6, 'l', 'l', 0, -1, 5)
    c.poli([(x - 5.6, y + 1.4), (x - 6.2, y - 2), (x - 3.6, y - 4.6), (x + 3.6, y - 4.6), (x + 6.2, y - 2), (x + 5.6, y + 1.4)], 'w')
    # frente
    pico(-50, 9.9, 4.8, 'W', 'w', 0, -1, 6)
    pico(50, 9.7, 4.8, 'w', 'l', 0, -1, 7)
    pico(-9, 12.6, 5.0, 'W', 'w', -.8, -.4, 8)
    pico(31, 10.6, 4.2, 'W', 'w', .4, -1, 9)
    pico(13, 12.6, 4.6, 'W', 'w', .6, -.6, 10)
    for bx, dx, dy, k in [(-4.4, -1.4, -3.6, 'l'), (-1.2, -.5, -3, 'l'), (2.0, .4, -3.6, 'l'), (4.6, 1.2, -3.2, 'l')]:
        c.poli([(x + bx - .9, y + 1.8), (x + bx + .9, y + 1.8), (x + bx + dx, y + 1.8 + dy)], k)


CARA = [
    'kbbbbBBBBk',
    'kbbbBGGGBk',
    'kbbbbBBBbk',
    'kkbbbbbbkk',
    'DsSSSSSSSD',
    'DdSSSSsSSD',
    '.DsSSSSSD.',
    '.DdsSddSD.',
    '..DdsSSD..',
]
MANO = [
    '..o.o..',
    '.oSoSo.',
    '.oSoSo.',
    '.oSdSo.',
    '.oSsSoo',
    'oSSSSso',
    'osSSsso',
    '.ossdo.',
]


def cabeza(L, hx, hy, t):
    c = Capa(W, H, PAL)
    cabello(c, hx, hy - 1.0, t, .5, .84)
    L.pega_capa(c, lambda k, dx, dy: 'V')
    L.sello(CARA, hx - 5, hy)


def orilla(L):
    """Luz de orilla: la tela que da a la derecha (o hacia arriba) recibe un filo claro de 1 px."""
    g = L.g
    vac = lambda x, y: not (0 <= x < W and 0 <= y < H) or g[y][x] is None
    nuevos = []
    for y in range(H):
        for x in range(W - 2):
            if g[y][x] in ('n', 'm', 'f', 'h') and g[y][x + 1] in ('k', 'o') and vac(x + 2, y):
                nuevos.append((x, y, 'H' if y < PISO - 15 else 'm' if g[y][x] == 'f' else 'h'))
    for x, y, k in nuevos:
        g[y][x] = k


def dibuja(pose='quieto', t=0.0):
    """pose: quieto | camina ; t de 0 a 1 en el ciclo."""
    L = Lienzo(W, H, PAL)
    cx = 21.0
    muslo, espin = (7.7, 7.5) if pose == 'camina' else (7.35, 7.2)
    if pose == 'camina':
        pies = [pie_camina(t), pie_camina((t + .5) % 1)]
        sube = -abs(math.sin(2 * math.pi * t)) * 1.3 + .7
        incl = .8
    else:
        r = math.sin(2 * math.pi * t)
        pies = [(-3.4, 0, 0), (3.6, 0, 0)]
        sube = .2 + .45 * r
        incl = 0
    cad_y = PISO - 17.0 + sube
    hombro_y = round(cad_y - 11.0)
    lag = math.sin(2 * math.pi * (t * (2 if pose == 'camina' else 1)) - 1.0)

    def pierna(i, cerca):
        dx, alto, ang = pies[i]
        cad = (cx + (-1.9 if cerca else 1.9), cad_y)
        ta = math.radians(ang)
        tob = (cx + dx, PISO - 2.6 - alto)
        rod = ik(cad, tob, muslo, espin, 1)
        c = Capa(W, H, PAL)
        base, luz = ('n', 'h') if cerca else ('f', 'f')
        c.tramo(cad, rod, 2.4, 1.9, base)
        c.tramo(rod, tob, 1.9, 1.5, base)
        # brillo de tela al frente del muslo y de la espinilla
        c.tramo((cad[0] + 1.1, cad[1] + 2), (rod[0] + .9, rod[1] - .8), .55, .5, 'm' if cerca else 'f')
        c.poli([(rod[0] + .3, rod[1] - 1.6), (rod[0] + 1.9, rod[1] - .2), (rod[0] + 1.2, rod[1] + 2.6), (rod[0] + .4, rod[1] + .6)], luz)
        c.tramo((tob[0] + .5, tob[1] - 3.6), (tob[0] + .7, tob[1] - 1.2), .5, .4, luz)
        L.pega_capa(c, 'k')
        z = Capa(W, H, PAL)
        ca, sa = math.cos(ta), math.sin(ta)
        def R(x, y):
            return tob[0] + x * ca - y * sa, tob[1] + x * sa + y * ca
        z.poli([R(-1.8, -.4), R(1.7, -.4), R(4.6, 1.5), R(4.7, 2.6), R(-2.1, 2.6)], 'q')
        z.poli([R(1.2, .2), R(3.4, 1.1), R(3.2, 1.7), R(1, 1.1)], 'P' if cerca else 'Q')
        L.pega_capa(z, 'k')

    def brazo_bolsillo(cerca=True):
        c = Capa(W, H, PAL)
        hx = cx - 4.5 + incl
        ho = (hx, hombro_y + 2.2)
        co = (hx - 2.6 + .25 * lag, hombro_y + 7.2)
        ma = (cx - 3.6, hombro_y + 10.0)
        c.tramo(ho, co, 1.95, 1.65, 'n')
        c.tramo(co, ma, 1.65, 1.4, 'n')
        c.tramo((ho[0] - 1.3, ho[1] - .6), (co[0] - 1.1, co[1] - 1), .55, .45, 'h')
        c.poli([(co[0] + .2, co[1] - 1.5), (co[0] + 1.6, co[1] - .2), (co[0] + .2, co[1] + 1)], 'h')
        L.pega_capa(c, 'k')
        L.sello(['sS'], round(ma[0]) , round(ma[1]))

    def brazo_libre():
        c = Capa(W, H, PAL)
        hx = cx + 4.3 + incl
        ho = (hx, hombro_y + 2.2)
        if pose == 'camina':
            s = math.sin(2 * math.pi * t)
            co = (hx + 1.6 + .8 * s, hombro_y + 7.2)
            ma = (co[0] + 1.0 + 1.7 * s, co[1] + 4.7)
        else:
            co = (hx + 2.6, hombro_y + 6.8)
            ma = (hx + 4.6, hombro_y + 2.6 + .3 * lag)
        c.tramo(ho, co, 1.9, 1.6, 'n')
        c.tramo(co, ma, 1.6, 1.4, 'n')
        c.tramo((co[0] - .2, co[1] + .6), (ma[0] + .5, ma[1] + (1 if pose != 'camina' else -1)), .5, .45, 'h')
        L.pega_capa(c, 'k')
        if pose == 'camina':
            L.sello(['sS', 'dS', '.s'], round(ma[0]) - 1, round(ma[1]) + 1)
        else:
            L.sello(MANO, round(ma[0]) - 3, round(ma[1]) - 8)

    def torso():
        c = Capa(W, H, PAL)
        a = incl
        hem = cad_y + 2.6
        pts = [(cx - 3 + a, hombro_y - .6), (cx - 5.4 + a, hombro_y + 1), (cx - 4.4 + a * .6, hombro_y + 7),
               (cx - 4.7 - .5 * lag, hem), (cx + 4.7 - .5 * lag, hem + .3), (cx + 4.2 + a * .6, hombro_y + 7),
               (cx + 5.5 + a, hombro_y + 1), (cx + 3 + a, hombro_y - .6)]
        c.poli(pts, 'n')
        # frente iluminado
        c.poli([(cx + .8 + a, hombro_y), (cx + 5.6 + a, hombro_y + 1.6), (cx + 3.8 + a, hombro_y + 7), (cx + 4 - .5 * lag, hem - 1), (cx + 1.4, hem - 1)], 'm')
        # brillos morados como en el anime: hombros y pliegues
        c.poli([(cx - 6.2 + a, hombro_y + 1.3), (cx - 2.6 + a, hombro_y + .1), (cx - 1.2 + a, hombro_y + 1.4), (cx - 5 + a, hombro_y + 2.3)], 'h')
        c.poli([(cx + 6 + a, hombro_y + 1.2), (cx + 2.8 + a, hombro_y + .1), (cx + 2.4 + a, hombro_y + 1.3), (cx + 5 + a, hombro_y + 2.3)], 'H')
        c.poli([(cx + 4.2 - .4 * lag, hem - 3.8), (cx + 1.6, hem - 1.6), (cx + 3.8 - .4 * lag, hem - 2.6)], 'h')
        c.tramo((cx + .7 + a, hombro_y + .5), (cx + .5 - .3 * lag, hem - .2), .5, .5, 'o')
        L.pega_capa(c, 'k')

    def cuello():
        a = incl
        c = Capa(W, H, PAL)
        y = hombro_y
        c.poli([(cx - 4.3 + a, y - 2.4), (cx + 4.4 + a, y - 1.6), (cx + 4 + a, y + 1), (cx + .8 + a, y + 2), (cx - 3.9 + a, y + 1)], 'n')
        c.poli([(cx + 1 + a, y - 1.6), (cx + 4.2 + a, y - 1.6), (cx + 3.8 + a, y + .8), (cx + 1 + a, y + 1.5)], 'm')
        c.poli([(cx - 4 + a, y - 2.2), (cx + a, y - 1), (cx + a, y - .1), (cx - 3.8 + a, y - 1.1)], 'h')
        L.pega_capa(c, 'k')

    brazo_libre() if pose == 'camina' else None
    pierna(1, False)
    pierna(0, True)
    torso()
    if pose != 'camina':
        brazo_libre()
    brazo_bolsillo()
    cabeza(L, round(cx + incl), hombro_y - 11, t if pose != 'camina' else t * 1)
    cuello()
    orilla(L)
    return L


def pie_camina(t, largo=6.6):
    """(dx, altura, angulo) del pie en el ciclo; apoyado de 0 a 0.58."""
    ap = .58
    if t < ap:
        u = t / ap
        dx = largo * (1 - 2 * u)
        if u < .12:
            return dx, .2, -14
        if u > .72:
            v = (u - .72) / .28
            return dx, 2.2 * v, 34 * v
        return dx, 0, 0
    u = (t - ap) / (1 - ap)
    e = u * u * (3 - 2 * u)
    dx = -largo + 2 * largo * e
    return dx, 2.2 + math.sin(math.pi * u) * 2.6 - 2.0 * u, 34 * (1 - u) ** 1.5 - 16 * u
