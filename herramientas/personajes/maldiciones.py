"""Maldiciones al nivel de Goyo: mismo motor, contorno y manera de sombrear.

Flaco: indigo, alto y encorvado, puas en la espalda, garras largas. Bestia: bulto gris con tres ojos y bocota redonda.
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
    'Y': '#ffe14a', 'y': '#e08a1c', 'O': '#ff8a1e', 'o': '#c2410f', 'W': '#efe2c0', 'w': '#a8977c', 'g': '#b9a98c', 'h': '#7d7064',
    'R': '#b3203c', 'r': '#5e1030', 'V': '#3a1140',
}
S = lambda u: math.sin(2 * math.pi * u)


def garra(L, x, y, k, lu, u):
    """Mano huesuda con tres unas largas y separadas que se curvan hacia dentro."""
    L.sello([f'.k{k}{lu}k..', f'k{k}{k}{lu}{lu}k.', f'k{k}k{k}k{lu}k', f'k{u}k{u}k{u}k', f'k{u}k{u}k{u}k', f'.k{u}k{u}k{u}', f'.k{u}k{u}k.', '..k.k..'],
            round(x) - 2, round(y) - 1)


def flaco(i, N=6):
    t = i / N
    L = Lienzo(W, H, PAL)
    b = .7 * S(t)
    cad = (CX - 2.5, PISO - 13 + b * .5)
    pe = (CX + 1.5, PISO - 23 + b)                 # pecho
    cab = (CX + 7, PISO - 28.5 + b)

    def pierna(pie, k, lu, o):
        c = Capa(W, H, PAL)
        tob = (CX + pie, PISO - 1.6)
        ro = ik((cad[0] + o, cad[1]), tob, 7.2, 7, 1)
        c.tramo((cad[0] + o, cad[1]), ro, 2.1, 1.4, k)
        c.tramo(ro, tob, 1.4, 1.0, k)
        c.poli([(tob[0] - 1.4, tob[1] - .4), (tob[0] + 1.6, tob[1] - .6), (tob[0] + 4.4, tob[1] + 1.6), (tob[0] - 1.6, tob[1] + 1.6)], k)
        c.tramo((cad[0] + o + 1, cad[1] + 1), (ro[0] + .7, ro[1]), .6, .5, lu)
        L.pega_capa(c, 'k')

    def brazo(ho, ma, k, lu, u):
        c = Capa(W, H, PAL)
        co = ik(ho, ma, 8.2, 8.4, 1)
        c2 = ik(ho, ma, 8.2, 8.4, -1)
        co = c2 if c2[0] < co[0] else co          # el codo se va para atras, como arana
        if k == 'a':
            co = (ho[0] + 5.4, ho[1] + 5.4)       # el de atras cuelga por delante del cuerpo, doblado
        c.tramo(ho, co, 1.8, 1.2, k)
        c.tramo(co, ma, 1.3, 1.5, k)
        c.poli([(co[0] - .8, co[1] - .8), (co[0] + .6, co[1] + .8), (co[0] - 3.2, co[1] + .4)], k)      # pico del codo
        c.tramo((ho[0] + .6, ho[1]), (co[0] + .6, co[1] - .6), .6, .45, lu)
        c.tramo((co[0] + .7, co[1]), (ma[0] + .8, ma[1]), .5, .5, lu)
        L.pega_capa(c, 'k')
        garra(L, ma[0], ma[1], k, lu, u)

    brazo((pe[0] + 3, pe[1] + .5), (CX + 12.4 + .6 * S(t - .2), PISO - 13.4 + b), 'a', 'b', 'h')
    pierna(6.4, 'a', 'b', 1.4)
    # puas de la espalda
    c = Capa(W, H, PAL)
    for (x, y), (px, py) in (((pe[0] - 1.5, pe[1] - 2.4), (-5.6, -6.2)), ((pe[0] - 3.4, pe[1] + 1.4), (-7, -3.6)), ((pe[0] - 4, pe[1] + 5.2), (-6.2, -1))):
        c.poli([(x + 1.6, y - 1.6), (x + px + .4 * S(t - .1), y + py), (x - .4, y + 2)], 'b')
        c.poli([(x + 1.6, y - 1.6), (x + px, y + py), (x + .7, y)], 'd')
    L.pega_capa(c, 'k')
    pierna(-5.4, 'b', 'c', -.4)
    # tronco: curva de costillas, cintura muy flaca
    c = Capa(W, H, PAL)
    c.poli([(pe[0] - 3.4, pe[1] - 2.4), (pe[0] + 2.4, pe[1] - 4), (pe[0] + 5, pe[1] - 1), (pe[0] + 3.6, pe[1] + 4), (cad[0] + 2.6, cad[1] - 2.4),
            (cad[0] + 2.6, cad[1] + 1.8), (cad[0] - 2.4, cad[1] + 1.8), (cad[0] - 2.2, cad[1] - 3), (pe[0] - 4.6, pe[1] + 2.4)], 'b')
    c.poli([(pe[0] + .4, pe[1] - 3.2), (pe[0] + 3, pe[1] - 3.4), (pe[0] + 4.6, pe[1] - .8), (pe[0] + 3.2, pe[1] + 3.6), (pe[0] + 1.4, pe[1] + 3.6)], 'c')
    for j in range(3):
        y = pe[1] + .2 + j * 2
        c.tramo((pe[0] - 1.6 - j * .3, y + .8), (pe[0] + 3.4 - j * .5, y), .45, .4, 'a')
    L.pega_capa(c, 'k')
    # cuello y cabeza de craneo largo con la quijada caida
    c = Capa(W, H, PAL)
    c.tramo((pe[0] + 1.6, pe[1] - 2), (cab[0] - 1, cab[1] + 1), 1.9, 1.7, 'b')
    c.poli([(cab[0] - 5, cab[1] - .6), (cab[0] - 4, cab[1] - 4.2), (cab[0], cab[1] - 5.6), (cab[0] + 4, cab[1] - 3.8), (cab[0] + 5.4, cab[1] - .4),
            (cab[0] + 4.8, cab[1] + 2.6), (cab[0] + 3.4, cab[1] + 5.6), (cab[0] + .4, cab[1] + 5), (cab[0] - 1.6, cab[1] + 2.4)], 'b')
    c.poli([(cab[0] - 2.6, cab[1] - 3.8), (cab[0], cab[1] - 5), (cab[0] + 3.6, cab[1] - 3.4), (cab[0] + 4.4, cab[1] - 1.6), (cab[0], cab[1] - 2)], 'c')
    c.tramo((cab[0] - 1, cab[1] - 4.2), (cab[0] + 1.6, cab[1] - 4), .6, .5, 'd')
    L.pega_capa(c, 'k')
    X, Y = round(cab[0]) - 3, round(cab[1]) - 2
    L.sello(['.kk..kkk', '.kYk.kYY', '..Ykbkyk', '.b.bbbb.', 'akkkkkkk', '.kWkWkW.', '.krrrrk.', '..kWkW..'], X, Y)
    brazo((pe[0] - 2.6, pe[1] + .4), (CX + 2.6 + .6 * S(t - .1), PISO - 10.6 + b), 'b', 'c', 'g')
    return L


def bestia(i, N=6):
    """Bulto jorobado que se arrastra sobre brazos largos: tres ojos naranjas y una bocota redonda llena de dientes."""
    t = i / N
    L = Lienzo(W, H, PAL)
    b = .7 * S(t)
    X, Y = CX, PISO

    def brazo(ho, co, ma, r1, k, lu, u):
        c = Capa(W, H, PAL)
        c.tramo(ho, co, r1, r1 * .8, k)
        c.tramo(co, ma, r1 * .75, r1 * .7, k)
        c.poli([(ma[0] - 2.4, ma[1] - 1.6), (ma[0] + 2.2, ma[1] - 1.8), (ma[0] + 4, ma[1] + 1.4), (ma[0] - 3, ma[1] + 1.4)], k)
        c.tramo((ho[0] + .6, ho[1] - .8), (co[0] + .2, co[1] - .8), .9, .7, lu)
        c.tramo((co[0] + .6, co[1]), (ma[0] + .5, ma[1] - 1), .8, .6, lu)
        L.pega_capa(c, 'k')
        x, y = round(ma[0]), round(ma[1])
        for dx in (-3, 0, 3):                         # dedos: cada uno unido a la mano, con una sola una apagada
            L.sello([f'k{k}k', f'k{u}k', '.k.'], x + dx - 1, y + 1)

    # pata trasera y brazo de atras
    brazo((X - 11, Y - 9 + b), (X - 15.6, Y - 8), (X - 17, Y - 2.6), 2.5, '1', '2', 'h')
    brazo((X + 10, Y - 14 + b), (X + 17, Y - 11.6 + b), (X + 17.6, Y - 2.6), 2.4, '1', '2', 'h')
    # joroba: de la cabeza baja en rampa hacia atras
    c = Capa(W, H, PAL)
    c.poli([(X - 15.4, Y - 5), (X - 16, Y - 10 + b), (X - 11.6, Y - 16.4 + b), (X - 5, Y - 21.4 + b), (X + 2, Y - 24.6 + b), (X + 9, Y - 21 + b), (X + 11, Y - 9 + b),
            (X + 6, Y - 3.6), (X - 6, Y - 3.4)], '2')
    c.poli([(X - 13.4, Y - 13 + b), (X - 11, Y - 16 + b), (X - 4.6, Y - 21 + b), (X + 1, Y - 23.6 + b), (X - .6, Y - 19 + b), (X - 6.6, Y - 14.6 + b)], '3')
    c.tramo((X - 9.6, Y - 16.2 + b), (X - 4.4, Y - 20 + b), .6, .6, '4')
    c.poli([(X - 15.4, Y - 5), (X - 9, Y - 7.6 + b), (X + 6, Y - 6 + b), (X + 6, Y - 3.6), (X - 6, Y - 3.4)], '1')
    for x, y in ((-10.6, -11.4), (-7.8, -13), (-5, -14.8)):                      # pliegues del lomo
        c.tramo((X + x, Y + y - 1.6 + b), (X + x + 1.4, Y + y + 2.6 + b), .5, .45, '1')
    L.pega_capa(c, 'k')
    # cabeza enorme, casi todo boca
    hx, hy = X + 5.4, Y - 16 + b * 1.3
    ab = .8 * S(t - .15)
    c = Capa(W, H, PAL)
    c.poli([(hx - 8.4, hy + 1), (hx - 7.4, hy - 6), (hx - 3.6, hy - 10), (hx + 2.4, hy - 10.4), (hx + 7, hy - 7), (hx + 8.8, hy - 1), (hx + 8.4, hy + 7 + ab),
            (hx + 5, hy + 11.4 + ab), (hx - 4, hy + 11.4 + ab), (hx - 7.8, hy + 7.4 + ab)], '2')
    c.poli([(hx - 5.8, hy - 5.6), (hx - 3, hy - 9), (hx + 2.2, hy - 9.6), (hx + 6, hy - 6.6), (hx + 1, hy - 6.8), (hx - 3.4, hy - 4.4)], '3')
    c.tramo((hx - 2.4, hy - 8.4), (hx + 1.6, hy - 8.8), .6, .55, '4')
    c.poli([(hx - 6.6, hy + 8 + ab), (hx - 3.6, hy + 10 + ab), (hx + 4.6, hy + 10 + ab), (hx + 7.4, hy + 7 + ab), (hx + 5, hy + 11.4 + ab), (hx - 4, hy + 11.4 + ab)], '1')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)                               # boca: aro de encia, garganta negra, lengua al fondo
    c.poli([(hx - 5.6, hy + 3.4), (hx - 4, hy + .4), (hx + 4, hy + .2), (hx + 6.8, hy + 3), (hx + 6.4, hy + 7 + ab), (hx + 3.6, hy + 9.2 + ab), (hx - 3, hy + 9.2 + ab), (hx - 5.4, hy + 6.8 + ab)], 'r')
    c.poli([(hx - 4, hy + 3.8), (hx - 2.6, hy + 1.8), (hx + 3.2, hy + 1.6), (hx + 5.2, hy + 3.6), (hx + 4.8, hy + 6.4 + ab), (hx + 2.6, hy + 7.8 + ab), (hx - 2, hy + 7.8 + ab), (hx - 3.8, hy + 6.2 + ab)], 'k')
    c.poli([(hx - 1.4, hy + 6 + ab), (hx + 1.8, hy + 5.4 + ab), (hx + 3, hy + 7.4 + ab), (hx - 1.8, hy + 7.6 + ab)], 'R')
    L.pega_capa(c, 'k')
    d = Capa(W, H, PAL)
    for x, y, l in ((-3.8, 1.2, 3.2), (-.8, .8, 2.3), (2, .8, 2.3), (5, 1.2, 3.2)):
        d.poli([(hx + x - 1.1, hy + y), (hx + x + 1.1, hy + y), (hx + x, hy + y + l)], 'W')
    for x, y, l in ((-3, 8.6, 2.8), (0, 9, 2), (3.6, 8.6, 2.8)):
        d.poli([(hx + x - 1.1, hy + y + ab), (hx + x + 1.1, hy + y + ab), (hx + x, hy + y + ab - l)], 'W')
    L.pega_capa(d, None)
    x, y = round(hx), round(hy)
    L.sello(['kkk.', 'kOOk', 'koOk', '.kk.'], x - 5, y - 5)
    L.sello(['.kk.', 'kOYk', 'koOk', '.kk.'], x + 1, y - 7)
    L.sello(['kkk', 'kOk', 'kkk'], x + 5, y - 3)
    # brazo de adelante: hombro pesado y mano plantada
    brazo((X - 5.4, Y - 13 + b), (X - 9.4, Y - 8.4 + b * .5), (X - 6.4, Y - 2.6), 3.2, '2', '3', 'g')
    return L


def dibuja(q, i):
    return {'flaco': flaco, 'bestia': bestia}[q](i).imagen()


if __name__ == '__main__':
    import goyo
    Z = 9
    ims = [goyo.dibuja('quieto', 0), dibuja('flaco', 0), dibuja('flaco', 3), dibuja('bestia', 0), dibuja('bestia', 3)]
    w, h, X0, Y0 = 48, 50, 11, 12
    o = Image.new('RGB', (w * 5 * Z, h * Z), (31, 36, 45))
    for j, im in enumerate(ims):
        g = im.crop((X0, Y0, X0 + w, Y0 + h)).resize((w * Z, h * Z), 0)
        o.paste(g, (j * w * Z, 0), g)
    o.save(sys.argv[1])
