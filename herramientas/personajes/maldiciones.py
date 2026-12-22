"""Maldiciones al nivel de Goyo: mismo motor, contorno y manera de sombrear.

Rasgo de la casa: dientes y manos humanas donde no van. Flaco: cabezon indigo en los huesos. Bestia: bulto gris de tres ojos.
dibuja(quien, i) -> imagen W x H con los pies en (CX, PISO). Miran a la derecha.
"""
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'goyo_nuevo'))
from motor import Capa, Lienzo, ik   # noqa: E402

W, H, CX, PISO = 72, 62, 34, 57
PAL = {
    'k': '#0b0a18',
    'a': '#262048', 'b': '#3b3170', 'c': '#584a98', 'd': '#8678c4',      # flaco
    '1': '#292632', '2': '#443f4c', '3': '#655d6c', '4': '#91889a',      # bestia
    '5': '#2a2540', '6': '#383153', '7': '#4b426a',                      # pelo de la bestia
    'Y': '#ffe14a', 'y': '#e08a1c', 'O': '#ff8a1e', 'o': '#c2410f', 'W': '#efe2c0', 'w': '#a8977c', 'g': '#b9a98c', 'h': '#7d7064',
    'R': '#b3203c', 'r': '#5e1030', 'V': '#3a1140',
}
S = lambda u: math.sin(2 * math.pi * u)


def garra(L, x, y, k, lu, u):
    """Mano humana demasiado grande: dedos largos y abiertos con una apagada."""
    L.sello([f'.k{k}{k}k..', f'k{k}{k}{lu}{lu}k.', f'k{k}{k}{k}{lu}{lu}k', f'k{k}k{k}k{lu}k', f'k{k}k{k}k{lu}k', f'k{u}k{u}k{u}k', '.k.k.k.'],
            round(x) - 3, round(y) - 1)


def dientes(L, cx, y0, ancho, curva, alto=3, paso=3, abre=0):
    """Dentadura humana en sonrisa: dos filas de dientes parejos, encia oscura y comisuras que suben."""
    for dx in range(-ancho, ancho + 1):
        u = abs(dx) / ancho
        y = round(y0 - curva * u * u)
        h = max(1, alto - (1 if u > .72 else 0) - (1 if u > .93 else 0))
        L.sello(['k'], cx + dx, y - 1)
        for j in range(h * 2 + 1 + abre):
            jt = (dx + 30) % paso == 0
            fila = j < h or j >= h + 1 + abre
            col = 'k' if not fila or abs(dx) == ancho else 'w' if jt else 'W'
            if fila and not jt and abs(dx) != ancho and u > .75:
                col = 'w'
            if fila and jt and (j == 0 or j == h * 2 + abre):
                col = 'R'
            L.sello([col], cx + dx, y + j)
        L.sello(['k'], cx + dx, y + h * 2 + 1 + abre)


CABEZA = ['.....kkkkkkk.....',
          '...kkbccdddckk...',
          '..kbbcccddddcck..',
          '.kbbccccdddddcck.',
          '.kbbcccccdddcccck',
          'kabbccccccccccbck',
          'kabkkkkccccckkkkk',
          'kakkkkkkcccckkkkk',
          'kakkYYkkcbckkYYkk',
          'kakkYykkcbckkYykk',
          'kabkkkkccbcckkkk.',
          '.kabbccckckccbbk.',
          '.kaabbccbbccbbbk.',
          '..kaaabbbbbbbak..']


def flaco(i, N=6):
    """Calavera grande de sonrisa humana sobre un cuerpo en los huesos, jorobado; los brazos le llegan al suelo."""
    t = i / N
    L = Lienzo(W, H, PAL)
    b = .7 * S(t)
    cad = (CX - 4, PISO - 12 + b * .4)
    pe = (CX - 1, PISO - 20 + b)

    def pierna(pie, k, lu, o, rx):
        c = Capa(W, H, PAL)
        tob = (CX + pie, PISO - 1.4)
        ro = (cad[0] + o + rx, (cad[1] + tob[1]) / 2 - .6)
        c.tramo((cad[0] + o, cad[1]), ro, 1.5, 1.0, k)
        c.disco(ro[0], ro[1], 1.5, k)
        c.tramo(ro, tob, 1.0, .85, k)
        c.poli([(tob[0] - 1.2, tob[1] - .5), (tob[0] + 1.2, tob[1] - .6), (tob[0] + 3.8, tob[1] + 1.5), (tob[0] - 1.4, tob[1] + 1.5)], k)
        c.tramo((cad[0] + o + .6, cad[1] + 1), (ro[0] + .6, ro[1] - .2), .5, .6, lu)
        L.pega_capa(c, 'k')

    def brazo(ho, co, ma, k, lu, u):
        c = Capa(W, H, PAL)
        c.tramo(ho, co, 1.4, .9, k)
        c.disco(co[0], co[1], 1.5, k)
        c.tramo(co, ma, .95, 1.2, k)
        c.tramo((ho[0] + .4, ho[1] - .4), (co[0] + .4, co[1] - .4), .5, .5, lu)
        c.tramo((co[0] + .6, co[1]), (ma[0] + .5, ma[1]), .45, .45, lu)
        L.pega_capa(c, 'k')
        garra(L, ma[0], ma[1], k, lu, u)

    brazo((pe[0] + 4, pe[1] + 1), (pe[0] + 11.4, pe[1] + 5.4), (CX + 11.4 + .5 * S(t - .2), PISO - 7 + b * .6), 'a', 'c', 'h')
    pierna(2.4, 'a', 'c', 1.8, 3.4)
    c = Capa(W, H, PAL)                               # espinas largas que siguen la curva del lomo
    for (x, y), (px, py) in (((pe[0] - 2.6, pe[1] - 3), (-5.4, -6)), ((pe[0] - 4.4, pe[1] + .4), (-7, -3.6)), ((pe[0] - 4.8, pe[1] + 4), (-6.4, -.6))):
        c.poli([(x + 2.2, y - 2.2), (x + px + .4 * S(t - .1), y + py), (x + .2, y + 2.4)], 'b')
        c.poli([(x + 2.2, y - 2.2), (x + px * .8, y + py * .8), (x + 1, y)], 'c')
    L.pega_capa(c, 'k')
    pierna(-7.4, 'b', 'c', -.6, -.6)
    c = Capa(W, H, PAL)                               # lomo en arco, costillar angosto y panza hundida
    c.poli([(pe[0] - 3.4, pe[1] - 4), (pe[0] + 2, pe[1] - 4.6), (pe[0] + 5, pe[1] - 1), (pe[0] + 4.4, pe[1] + 3.2), (pe[0] + 1, pe[1] + 5), (cad[0] + 2, cad[1] - 1),
            (cad[0] + 2.2, cad[1] + 1.4), (cad[0] - 2.2, cad[1] + 1.4), (cad[0] - 2, cad[1] - 2), (pe[0] - 5, pe[1] + 3.4), (pe[0] - 5.2, pe[1] - .4)], 'b')
    for j in range(3):
        y = pe[1] - 1 + j * 2
        c.tramo((pe[0] - 2, y + 1), (pe[0] + 4 - j * .5, y), .5, .5, 'd' if j == 0 else 'c')
        c.tramo((pe[0] - 2.4, y + 2), (pe[0] + 3.6 - j * .5, y + 1), .5, .5, 'a')
    L.pega_capa(c, 'k')
    brazo((pe[0] - 3.4, pe[1] - .4), (pe[0] - 7.4, pe[1] + 7), (CX - 1.6 + .5 * S(t - .1), PISO - 7.6 + b * .6), 'b', 'c', 'g')
    X, Y = round(pe[0]) - 3, round(PISO - 39 + b * 1.3)
    c = Capa(W, H, PAL)                               # quijada angosta
    c.poli([(X + 2.4, Y + 12), (X + 14.6, Y + 12), (X + 14, Y + 17), (X + 11.4, Y + 20), (X + 6, Y + 20), (X + 3.4, Y + 17)], 'b')
    c.poli([(X + 2.4, Y + 12), (X + 5, Y + 12), (X + 6, Y + 20), (X + 3.4, Y + 17)], 'a')
    L.pega_capa(c, 'k')
    L.sello(CABEZA, X, Y)
    dientes(L, X + 9, Y + 14, 5, 1, 2, 3)
    return L


def mano(L, x, y, k, lu, u):
    """Manota plantada: cuatro dedos gruesos."""
    L.sello([f'..k{k}{k}{k}{lu}{lu}k..', f'.k{k}{k}{k}{k}{k}{lu}{lu}k.', f'k{k}{k}k{k}k{k}k{lu}{lu}k', f'k{k}k{k}{k}k{k}{k}k{lu}k', f'k{u}k{u}{u}k{u}{u}k{u}k', '.k.kk.kk.k.'],
            round(x) - 5, round(y) - 5)


def globo(L, x, y, r, mira=(0, 0)):
    """Ojo saltado: parpado de piel, esfera naranja y pupila rasgada."""
    c = Capa(W, H, PAL)
    c.disco(x, y, r + 1.3, '3')
    c.disco(x - .7, y + .9, r + .9, '2')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    c.disco(x + .4, y - .2, r, 'O')
    c.disco(x - .2, y + 1, r * .72, 'o')
    c.disco(x + .8, y - .8, r * .62, 'O')
    L.pega_capa(c, 'k')
    X, Y = round(x + mira[0]), round(y + mira[1])
    L.sello(['k', 'k', 'k'] if r > 2 else ['k', 'k'], X, Y - 1)
    L.sello(['Y'], X + 1, Y - 1)


def bestia(i, N=6):
    """A, el risuenio: bola de pelo oscuro que es casi pura cara, con sonrisa humana enorme y tres ojos hundidos bajo la melena."""
    t = i / N
    L = Lienzo(W, H, PAL)
    b = .8 * S(t)
    X, Y = CX, PISO

    def pelo(cx, cy, rx, ry, n, k, a0, a1, largo, seed=0):
        pts = []
        for j in range(n * 2 + 1):
            a = a0 + (a1 - a0) * j / (n * 2)
            f = 1 + (largo * (1 + .35 * ((j * 7 + seed) % 5 - 2) / 2) if j % 2 else 0)
            a += .1 if j % 2 else 0                                   # los picos caen hacia abajo
            pts.append((cx + math.cos(a) * rx * f, cy + math.sin(a) * ry * f))
        c.poli(pts + [(cx, cy)], k)

    c = Capa(W, H, PAL)                               # melena: loma alta que tapa los ojos
    pelo(X - 1, Y - 13 + b, 17.4, 17, 15, '5', math.pi * .86, math.pi * 2.14, .14)
    c.poli([(X - 16, Y - 13 + b), (X + 14.6, Y - 13 + b), (X + 13, Y - 1.6), (X - 14, Y - 1.6)], '5')
    pelo(X - 1, Y - 13 + b, 14.4, 14.4, 11, '6', math.pi * 1.02, math.pi * 1.98, .12, 2)
    pelo(X - .4, Y - 14.6 + b, 10.4, 11.6, 8, '7', math.pi * 1.12, math.pi * 1.88, .12, 1)
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)                               # cara pelona
    c.poli([(X - 12.6, Y - 12 + b), (X - 11.4, Y - 18.6 + b), (X - 7, Y - 22.4 + b), (X + 1, Y - 23.6 + b), (X + 9, Y - 22 + b), (X + 13, Y - 18 + b), (X + 14, Y - 12 + b), (X + 12.6, Y - 5), (X + 7.4, Y - 1.6),
            (X - 6, Y - 1.6), (X - 11, Y - 5)], '2')
    c.poli([(X - 9.6, Y - 19 + b), (X - 6, Y - 21.6 + b), (X + 1, Y - 22.8 + b), (X + 8.6, Y - 21.2 + b), (X + 12, Y - 17 + b), (X + 12.4, Y - 13 + b), (X + 1, Y - 13 + b), (X - 10, Y - 13 + b)], '3')
    c.tramo((X - 2, Y - 22 + b), (X + 5, Y - 21.8 + b), .55, .5, '4')
    c.poli([(X - 10.6, Y - 5), (X + 12.4, Y - 5), (X + 7.4, Y - 1.6), (X - 6, Y - 1.6)], '1')
    L.pega_capa(c, 'k')
    y = round(Y - 20 + b)                             # tres ojos hundidos y disparejos: cuenca negra y brasa naranja
    L.sello(['.kkkkk.', 'kkkkkkk', 'kkOOYkk', 'kkOkOkk', 'kkooOkk', '.kkkkk.', '..1.1..'], X - 9, y)
    L.sello(['.kkkkkk.', 'kkkkkkkk', 'kkOOOYkk', 'kkOkkOkk', 'kkOkkOkk', 'kkoooOkk', '.kkkkkk.', '..1..1..'], X + 4, y - 1)
    L.sello(['.kkk.', 'kOYkk', 'koOkk', '.kkk.'], X - 1, y - 2)
    L.sello(['k.k', 'k.k'], X, y + 6)                  # nariz: dos rajas
    dientes(L, X + 1, round(Y - 10 + b), 11, 4, 3, 4, 1 if S(t - .2) > .4 else 0)
    for s, k, lu in ((1, '2', '3'), (-1, '2', '3')):               # brazos cortos y gruesos que lo cargan
        ho, co, ma = (X + s * 14 + 1, Y - 11.4 + b), (X + s * 18.6 + 1, Y - 8 + b * .4), (X + s * 15 + 1, Y - 4)
        c = Capa(W, H, PAL)
        c.tramo(ho, co, 2.6, 2.6, k)
        c.tramo(co, ma, 2.5, 2, k)
        c.tramo((ho[0] + .8, ho[1] - 1), (co[0] + .6, co[1] - 1), .9, .8, lu)
        L.pega_capa(c, 'k')
        mano(L, ma[0], Y - 1, k, lu, 'g')
    return L


def bestia_b(i, N=6):
    """B, el rajado: sin cabeza; el cuerpo se abre de arriba abajo en una boca vertical, con los ojos regados y cuatro brazos."""
    t = i / N
    L = Lienzo(W, H, dict(PAL, **{'1': '#2b1f2a', '2': '#4a323c', '3': '#704a50', '4': '#a0706c'}))      # carne cruda, no gris
    b = .8 * S(t)
    X, Y = CX, PISO

    def brazo(ho, co, ma, r, k, lu, u):
        c = Capa(W, H, PAL)
        c.tramo(ho, co, r, r * .7, k)
        c.disco(co[0], co[1], r * .85, k)
        c.tramo(co, ma, r * .6, r * .95, k)
        c.tramo((ho[0] + .6, ho[1] - r * .4), (co[0] + .5, co[1] - r * .4), r * .35, r * .35, lu)
        c.tramo((co[0] + .8, co[1]), (ma[0] + .6, ma[1]), r * .3, r * .3, lu)
        L.pega_capa(c, 'k')
        mano(L, ma[0], Y - 1, k, lu, u)

    brazo((X - 11, Y - 15 + b), (X - 18, Y - 21 + b), (X - 21, Y - 5), 2.6, '1', '2', 'h')
    brazo((X + 12, Y - 15 + b), (X + 19, Y - 21 + b), (X + 21.6, Y - 5), 2.6, '1', '2', 'h')
    c = Capa(W, H, PAL)
    ab = .7 * S(t - .15)
    c.poli([(X - 4, Y - 27.4 + b), (X - 9.6, Y - 25.4 + b), (X - 14.4, Y - 19 + b), (X - 14.8, Y - 11), (X - 10.4, Y - 3), (X + 11.4, Y - 3), (X + 15.6, Y - 11),
            (X + 15.4, Y - 19 + b), (X + 11, Y - 25.4 + b), (X + 5.4, Y - 27.4 + b)], '2')
    c.poli([(X + 6, Y - 26.4 + b), (X + 10.6, Y - 24.4 + b), (X + 14.4, Y - 18.6 + b), (X + 14, Y - 13), (X + 9.6, Y - 20 + b)], '3')
    c.poli([(X - 4, Y - 26.4 + b), (X - 9, Y - 24.6 + b), (X - 13.2, Y - 18.6 + b), (X - 12.4, Y - 15), (X - 8.4, Y - 21 + b)], '3')
    c.poli([(X - 13, Y - 8), (X + 14, Y - 8), (X + 11.4, Y - 3), (X - 10.4, Y - 3)], '1')
    c.tramo((X - 9.4, Y - 23.4 + b), (X - 6.4, Y - 25 + b), .6, .5, '4')
    c.tramo((X + 7.6, Y - 25 + b), (X + 10.4, Y - 23 + b), .55, .55, '4')
    L.pega_capa(c, 'k')
    y0, y1 = round(Y - 26 + b), Y - 5                                   # la raja: encia, garganta y dientes de los dos lados
    for y in range(y0, y1 + 1):
        u = (y - y0) / (y1 - y0)
        g = (6 + ab) * math.sin(math.pi * u) ** .6
        g = round(g)
        for dx in range(-g - 1, g + 2):
            d = g + 1 - abs(dx)
            jt = (y - y0) % 4 == 3
            col = 'k' if d == 0 else 'r' if d == 1 else ('R' if jt else 'W' if d == 2 else 'w') if d in (2, 3) and g > 2 else 'k'
            L.sello([col], X + 1 + dx, y)
    for x, y, r, m in ((X - 10, Y - 19.4 + b, 2.6, (0, 0)), (X + 11.6, Y - 20.4 + b, 2.6, (0, 0)), (X + 11.4, Y - 12.6 + b, 2, (0, 0))):
        globo(L, x, y, r, m)
    brazo((X - 10.4, Y - 9 + b), (X - 12.4, Y - 6.6), (X - 10.4, Y - 4), 2.1, '2', '3', 'g')
    brazo((X + 11, Y - 9 + b), (X + 13, Y - 6.6), (X + 11.6, Y - 4), 2.1, '2', '3', 'g')
    return L


def dibuja(q, i):
    return {'flaco': flaco, 'bestia': bestia, 'bestia-b': bestia_b}[q](i).imagen()


if __name__ == '__main__':
    import goyo
    Z = 9
    ims = [goyo.dibuja('quieto', 0), dibuja('flaco', 0), dibuja('flaco', 3), dibuja('bestia', 0), dibuja('bestia-b', 0)]
    w, h, X0, Y0 = 52, 50, 9, 12
    o = Image.new('RGB', (w * 5 * Z, h * Z), (31, 36, 45))
    for j, im in enumerate(ims):
        g = im.crop((X0, Y0, X0 + w, Y0 + h)).resize((w * Z, h * Z), 0)
        o.paste(g, (j * w * Z, 0), g)
    o.save(sys.argv[1])
