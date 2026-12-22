"""Foto de Itadori (96x108) al nivel de la de Goyo: capucha roja, pelo rosa en picos y el puno en alto."""
import math
import os
import sys

from PIL import Image

sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'goyo_nuevo')]
from motor import Capa, Lienzo      # noqa: E402

W, H = 96, 108
PAL = {'k': '#0b0a18', 'S': '#ffd6b0', 's': '#f09a7a', 'd': '#b4524e', 'D': '#7a2f3a',
       'p': '#f28f92', 'P': '#ffc2bb', 'q': '#c9566a', 'Q': '#8c2f45', 'u': '#231f2b', 'U': '#46384a',
       'r': '#d92a30', 'R': '#ff6a52', 'e': '#a01d2b', 'E': '#5a0d1c',
       'n': '#1d2350', 'm': '#323f86', 'f': '#111436', 'H': '#5468c4', 'g': '#ffcf4a', 'G': '#b07a1e',
       'W': '#ffffff', 'v': '#c8d0d8', 'b': '#4a2a24', 'a': '#9a5f3a', 'c': '#62e8ff'}
RAIZ = (47, 40)
ATRAS = [((25, 46), (13, 43), (24, 37)), ((25, 40), (10, 32), (26, 28)), ((25, 32), (13, 17), (32, 19)), ((30, 22), (22.6, 8), (41, 13)),
         ((38, 16), (38.6, 3.4), (51, 11)), ((48, 13), (57, 3.6), (60, 14)), ((57, 16), (72.6, 7.6), (67, 21)), ((64, 22), (83, 15), (70, 31)),
         ((69, 29), (87, 30), (70, 39)), ((69, 37), (83, 44), (68, 46))]
FRENTE = [((26, 38), (25, 52), (34, 40)), ((31, 37), (33, 50), (42, 38)), ((38, 37), (42.6, 51), (49, 38)), ((46, 37), (52, 48), (56, 37)),
          ((53, 37), (61.6, 50.6), (64, 37)), ((61, 38), (69, 51), (70, 37))]


def mez(a, b, k):
    return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)


def curva(a, b, comba, n=6):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy) or 1
    return [(a[0] + dx * i / n + dy / d * comba * math.sin(math.pi * i / n), a[1] + dy * i / n - dx / d * comba * math.sin(math.pi * i / n)) for i in range(n + 1)]


def mechon(c, p, luz=.5):
    v0, t, v1 = p
    izq, der = sorted((v0, v1), key=lambda k: k[0])
    c.poli(curva(izq, t, 1.4) + curva(t, der, 1.4) + [mez(mez(izq, der, .5), RAIZ, .6)], 'p')
    a = mez(izq, der, luz)
    c.poli(curva(a, t, .6) + curva(t, der, 1.4) + [mez(der, RAIZ, .4)], 'q')


OJO_IZQ = ['kkkkkkk...',
           '.kvvbbvkkk',
           '..WWaabWWk',
           '..WWbbbWW.',
           '...WvbvW..',
           '....sss...']
OJO_DER = ['...kkkkkkk',
           'kkkvbbvvk.',
           'kWWbaaWW..',
           '.WWbbbWW..',
           '..WvbvW...',
           '...sss....']
CEJA_IZQ = ['.kkk.......', 'kQQQkkkk...', '.kkQQQQQkkk', '...kkkkQQQk', '.......kkk.']
CEJA_DER = ['.......kkk.', '...kkkkQQQk', 'kkkQQQQQkk.', 'kQQQkkkk...', '.kkk.......']


def puno(L):
    """Puno cerrado visto de frente: cuatro nudillos arriba, dedos doblados y pulgar cruzado. Tamano de la cara menos la frente."""
    c = Capa(W, H, PAL)                                      # manga y vuelta roja
    c.poli([(54, 110), (59, 102), (69, 96), (91, 96), (95.4, 110)], 'n')   # el antebrazo baja y se une al hombro
    c.poli([(85, 98), (91, 98), (95.4, 110), (88, 110)], 'm')
    c.poli([(54, 110), (59, 102), (69, 97), (72, 100), (66, 104), (62, 110)], 'f')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    c.poli([(70, 94), (91, 94), (92, 98.6), (69.4, 98.6)], 'r')
    c.poli([(69.4, 97.4), (92, 97.4), (92, 98.6), (69.4, 98.6)], 'e')
    c.poli([(84, 94), (89, 94), (90, 98), (85, 98)], 'R')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)                                      # dorso
    c.poli([(69, 78), (73, 74), (89, 74), (91.6, 79), (91.4, 89), (88, 95.6), (74, 95.6), (69.4, 89)], 'S')
    c.poli([(69, 86), (72, 91), (76, 93), (88, 93), (92, 87), (92, 90), (88, 95.6), (74, 95.6), (69.4, 90)], 's')
    L.pega_capa(c, 'k')
    for i, (x, y) in enumerate(((72.2, 77.2), (77.8, 75.6), (83.6, 75.8), (89, 77.8))):          # los cuatro dedos doblados
        c = Capa(W, H, PAL)
        c.tramo((x, y), (x + (.5 - i * .2), y + 8.6 - (i == 3) * 1.4), 3.0 - (i == 3) * .4, 2.7 - (i == 3) * .4, 'S')
        c.tramo((x + 1.7, y + .8), (x + 1.8 - i * .2, y + 8), .9, .8, 's')
        L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)                                      # pulgar cruzado por delante
    c.tramo((71.6, 89), (78, 90), 3.0, 2.9, 'S')
    c.tramo((78, 90), (85.4, 88.4), 2.9, 2.3, 'S')
    c.tramo((72, 91.4), (78, 92.2), .9, .9, 's')
    c.tramo((78, 92.2), (85, 90.4), .9, .7, 's')
    L.pega_capa(c, 'k')
    for x, y in ((71.6, 75), (77, 73.6), (83, 73.8), (88, 75.6)):
        L.g[int(y)][int(x)] = 'W' if L.g[int(y)][int(x)] == 'S' else L.g[int(y)][int(x)]
    L.g[88][84] = L.g[87][85] = 'W'


def retrato():
    L = Lienzo(W, H, PAL)
    # capucha echada hacia atras
    c = Capa(W, H, PAL)
    c.poli([(20, 88), (17, 74), (21, 62), (29, 56), (66, 56), (75, 62), (78, 74), (75, 88)], 'e')
    c.poli([(20, 88), (17, 74), (21, 62), (29, 56), (32, 60), (25, 67), (23, 78), (26, 90)], 'r')
    c.poli([(75, 88), (78, 74), (75, 62), (68, 57), (66, 62), (71, 69), (72, 78), (69, 90)], 'r')
    c.poli([(20, 66), (23, 62), (28, 58.4), (27, 61), (22.6, 66), (20.4, 73), (19, 73)], 'R')
    L.pega_capa(c, 'k')
    # hombros
    c = Capa(W, H, PAL)
    c.poli([(2, 110), (4, 98), (12, 90), (28, 84), (68, 84), (82, 90), (90, 98), (93, 110)], 'n')
    c.poli([(66, 86), (80, 90), (89, 98), (92, 110), (80, 110), (78, 99), (70, 92)], 'm')
    c.poli([(2, 110), (4, 98), (12, 90), (22, 87), (13, 95), (10, 110)], 'f')
    c.poli([(20, 110), (22, 101), (18, 95), (25, 100), (26, 110)], 'f')
    c.poli([(32, 97), (40, 103), (50, 106), (50, 110), (40, 110), (34, 103)], 'm')
    c.poli([(6, 101), (12, 94), (18, 92), (13, 97), (9, 104)], 'H')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)                                      # cuello
    c.poli([(36, 66), (59, 66), (60, 86), (35, 86)], 'd')
    c.poli([(48, 74), (59, 68), (60, 86), (50, 86)], 's')
    L.pega_capa(c)
    # pelo de atras: nuca oscura y picos rosas
    c = Capa(W, H, PAL)
    c.poli([(27, 60), (25, 40), (30, 26), (66, 26), (70, 40), (68, 60), (64, 62), (32, 62)], 'u')
    c.poli([(27, 47), (29, 44), (30.6, 58), (28, 57)], 'U')
    c.poli([(66, 46), (68, 45), (67.4, 57), (65.6, 58)], 'U')
    L.pega_capa(c, 'k')
    # orejas
    for m in (0, 1):
        X = (lambda x: 95 - x) if m else (lambda x: x)
        c = Capa(W, H, PAL)
        c.poli([(X(25.4), 54), (X(28), 51.6), (X(31), 53), (X(32), 62), (X(30), 65.4), (X(27.4), 63)], 's' if m else 'S')
        c.poli([(X(27.6), 55), (X(30), 55), (X(30.6), 61), (X(28.6), 62)], 'd')
        L.pega_capa(c, 'k')
    # cara
    c = Capa(W, H, PAL)
    c.poli([(30.6, 38), (64.6, 38), (65, 56), (63, 65), (58.6, 72), (51, 78.4), (44.4, 78.4), (36.6, 72), (32, 65), (30.2, 56)], 'S')
    c.poli([(64.6, 38), (65, 56), (63, 65), (58.6, 72), (51, 78.4), (46, 78.4), (54, 72), (59, 64), (60.8, 54), (60.6, 38)], 's')
    c.poli([(63.4, 62), (58.6, 71), (51, 77.4), (50, 79), (54, 77), (59.4, 72.4), (63.6, 65)], 'd')
    c.poli([(30, 40), (65, 40), (65, 48), (60, 50), (52, 46), (43, 49), (34, 47), (30.4, 51)], 's')
    L.pega_capa(c, 'k')
    L.sello(OJO_IZQ, 35, 56)
    L.sello(OJO_DER, 51, 56)
    L.sello(CEJA_IZQ, 34, 50)
    L.sello(CEJA_DER, 51, 50)
    L.sello(['.s', '.s', 's.', 'sd', '.d'], 47, 61)
    L.sello(['k.......k', '.kkkkkkk.', '...sss...'], 43, 70)
    for x, y in ((36, 64), (37, 65), (38, 65), (59, 64), (58, 65), (57, 65)):  # las marcas bajo los ojos
        L.g[y][x] = 'd'
    for m in (0, 1):                                         # patilla rapada, oscura
        c = Capa(W, H, PAL)
        c.poli([((95 - x) if m else x, y) for x, y in ((29.6, 40), (34, 40), (33.4, 50), (32.4, 55.6), (30.6, 55))], 'u')
        c.poli([((95 - x) if m else x, y) for x, y in ((31, 44), (32.4, 44), (32, 51), (31, 51))], 'U')
        L.pega_capa(c)
    # pelo de arriba y fleco
    c = Capa(W, H, PAL)
    c.poli([(26, 42), (26, 28), (33, 17), (46, 11), (60, 14), (69, 26), (70, 42), (58, 39), (38, 39)], 'p')
    for p in ATRAS:
        mechon(c, p, .58)
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    c.poli([(27, 42), (28, 24), (36, 15), (48, 12), (60, 16), (68, 28), (69, 42), (58, 39), (38, 39)], 'p')
    c.poli([(60, 16), (68, 28), (69, 42), (62, 40), (62, 28), (55, 17)], 'q')
    L.pega_capa(c)
    for v0, t, v1 in FRENTE:
        c = Capa(W, H, PAL)
        c.poli([(v0[0] + 2, v0[1] - 9)] + curva(v0, t, -.9) + curva(t, v1, -.9) + [(v1[0] - 1, v1[1] - 9)], 'p')
        a = mez(v0, v1, .6)
        c.poli(curva(a, t, -.4) + curva(t, v1, -.9) + [(v1[0] - 1, v1[1] - 5)], 'q')
        antes = [f[:] for f in L.g]
        L.pega_capa(c, 'Q')
        for y in range(int(v0[1]) - 5):                      # la raiz se funde con el pelo: sin raya
            L.g[y] = antes[y]
    for a, b, k in (((31, 34), (27, 24), 'q'), ((38, 32), (36, 17), 'q'), ((46, 31), (47, 14), 'q'), ((54, 31), (58, 16), 'q'), ((62, 33), (68, 24), 'Q'),
                    ((34, 29), (31, 21), 'P'), ((42, 27), (42, 17), 'P'), ((50, 26), (52.4, 17), 'P'), ((57, 28), (61, 20), 'P')):
        c = Capa(W, H, PAL)
        c.tramo(a, b, .5, 1.0 if k == 'P' else .8, k)
        L.pega_capa(c)
    # cuello rojo por delante, con sus dos botones
    c = Capa(W, H, PAL)
    c.poli([(25, 72), (33, 78), (47, 86), (60, 79), (70, 71), (74, 84), (66, 93), (52, 98), (38, 97), (26, 91), (21, 83)], 'r')
    c.poli([(25, 73), (31, 79), (30, 87), (36, 95.6), (26, 91), (21, 83)], 'e')
    c.poli([(33, 78), (47, 86), (60, 79), (60, 82), (47, 89.6), (33, 81.6)], 'e')
    c.poli([(50, 88), (54, 86), (56, 97), (51, 98)], 'e')
    c.poli([(62, 80), (69, 73), (72, 83), (66, 89), (66.6, 82)], 'R')
    c.poli([(36, 86), (45, 91), (45, 92.6), (36, 88.4)], 'R')
    L.pega_capa(c, 'k')
    for y in (89, 94):
        L.sello(['.kk.', 'kgGk', 'kGGk', '.kk.'], 57, y - 1)
    puno(L)
    im = L.imagen()
    cel = tuple(int(PAL['c'][i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    for y in range(H):                                       # luz celeste de su energia en la orilla izquierda de la ropa
        for x in range(2, 40):
            if L.g[y][x] in ('f', 'n', 'H') and y > 86 and L.g[y][x - 1] == 'k' and L.g[y][x - 2] is None:
                im.putpixel((x, y), cel)
    return im


if __name__ == '__main__':
    g = retrato()
    g.save(sys.argv[2]) if len(sys.argv) > 2 else None
    o = Image.new('RGB', (W * 12, H * 8), (72, 76, 88))
    b = g.resize((W * 8, H * 8), 0)
    o.paste(b, (0, 0), b)
    b = g.resize((W * 2, H * 2), 0)
    o.paste(b, (W * 9, 100), b)
    o.save(sys.argv[1])
