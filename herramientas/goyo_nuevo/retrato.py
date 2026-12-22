"""Foto de Goyo (96x108): con la banda (elegir personaje) y con los ojos abiertos (dominio)."""
import math
import sys
from PIL import Image
from motor import Capa, Lienzo, rgb
from goyo_a import PAL as PAL_A

PAL = dict(PAL_A, C='#62e8ff', c='#e6fdff', a='#1f8fe8', A='#0f3c8c', r='#d98a78', z='#4cc4ff', Z='#a8ecff')
W, H = 96, 108
RAIZ = (46, 47)
# picos del pelo: (valle izq, punta, valle der, curva)
PICOS = [((27, 51), (15, 49), (24, 41)), ((25, 45), (8, 37), (23, 32)), ((24, 36), (9, 21), (27, 23)), ((25, 27), (17, 8), (35, 16)),
         ((67, 47), (80, 45), (68, 38)), ((68, 42), (86, 31), (68, 29)), ((69, 34), (84, 16), (64, 20)), ((64, 24), (73, 5), (55, 14)),
         ((30, 18), (33, 1), (45, 12)), ((58, 16), (60, 0), (48, 12)), ((40, 15), (47, -1), (53, 14))]
# segunda fila: mechones de enfrente, mas cortos
MECHAS = [((27, 50), (18, 38), (33, 38)), ((66, 49), (76, 37), (60, 37)), ((31, 46), (25, 24), (40, 34)), ((63, 46), (68, 23), (54, 33)),
          ((36, 46), (38, 17), (48, 33)), ((58, 46), (57, 18), (46, 33)), ((42, 46), (47, 26), (53, 46))]


def mez(a, b, k):
    return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)


def curva(a, b, comba, n=6):
    """de a hacia b con panza (comba en px a la izquierda del sentido)"""
    dx, dy = b[0] - a[0], b[1] - a[1]
    l = math.hypot(dx, dy) or 1
    return [(a[0] + dx * i / n + dy / l * comba * math.sin(math.pi * i / n), a[1] + dy * i / n - dx / l * comba * math.sin(math.pi * i / n)) for i in range(n + 1)]


def mechon(c, p, q, luz):
    v0, t, v1 = p
    izq = min((v0, v1), key=lambda k: k[0])
    der = max((v0, v1), key=lambda k: k[0])
    med = mez(izq, der, .5)
    fondo = mez(med, RAIZ, .55)
    c.poli(curva(izq, t, 1.5) + curva(t, der, 1.5) + [fondo], q)
    a = mez(izq, der, luz)
    c.poli(curva(a, t, .8) + curva(t, der, 1.5) + [mez(der, RAIZ, .35)], 'l')
    a2 = mez(izq, der, luz + (1 - luz) * .52)
    c.poli(curva(a2, mez(t, der, .22), .5) + curva(mez(t, der, .22), der, 1) + [mez(der, RAIZ, .22)], 'v')


def retrato(ojos=False):
    L = Lienzo(W, H, PAL)
    # pelo de atras
    c = Capa(W, H, PAL)
    c.poli([(26, 54), (24, 34), (28, 22), (38, 13), (54, 12), (65, 21), (69, 34), (67, 54)], 'w')
    for p in PICOS:
        mechon(c, p, 'W', .6)
    L.pega_capa(c, 'k')
    # cuello y hombros
    c = Capa(W, H, PAL)
    c.poli([(2, 110), (5, 97), (14, 89), (32, 83), (64, 82), (78, 88), (88, 97), (92, 110)], 'n')
    c.poli([(64, 83), (78, 88), (88, 97), (92, 110), (80, 110), (78, 98), (70, 90), (62, 87)], 'm')
    c.poli([(76, 88), (87, 97), (90, 108), (86, 108), (83, 98)], 'H')
    c.poli([(2, 110), (5, 97), (14, 89), (24, 86), (14, 94), (10, 110)], 'f')
    c.poli([(22, 110), (24, 100), (20, 95), (27, 100), (27, 110)], 'f')
    c.poli([(66, 110), (68, 101), (73, 97), (71, 103), (70, 110)], 'f')
    c.poli([(30, 88), (38, 98), (47, 101), (47, 110), (40, 110), (35, 100)], 'm')
    c.poli([(47, 92), (49, 92), (49.5, 110), (47, 110)], 'o')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    c.poli([(36, 66), (58, 66), (58, 84), (36, 84)], 'd')
    L.pega_capa(c)
    # cara
    c = Capa(W, H, PAL)
    cara = [(29, 42), (65, 42), (65.5, 55), (64, 63), (59.5, 71), (52.5, 78), (48, 78.5), (39, 73), (32.5, 65), (30, 56)]
    c.poli(cara, 'S')
    c.poli([(29, 42), (35, 42), (35, 60), (39, 68), (46, 74), (52, 78.4), (48, 78.5), (39, 73), (32.5, 65), (30, 56)], 's')
    c.poli([(29, 58), (32, 58), (36, 67), (46, 76), (50, 79), (46, 79), (38, 73), (31, 65)], 'd')
    if not ojos:
        c.poli([(30, 57), (65, 57), (65, 61), (58, 60.6), (54, 63), (47, 61.4), (31, 62)], 's')
    L.pega_capa(c, 'k')
    # nariz y boca (a mano)
    L.sello(['.s', '.s', 'ss', 'sd', 'dd'] if not ojos else ['.s', '.s', '.s', 's.', 'ss', 'sd', 'dd'], 55, 62 if not ojos else 59)
    L.sello(['.........k', 'kk.....kk.', '..kkkkk...', '...ddd....'], 48, 70)
    # oreja
    c = Capa(W, H, PAL)
    c.poli([(25, 53), (28, 51), (31, 53), (32, 61), (30, 65), (27, 63)], 'S')
    c.poli([(27.5, 55), (30, 55), (30.5, 61), (28.6, 62)], 'd')
    L.pega_capa(c, 'k')
    # banda o ojos
    if ojos:
        # ceja, pestana blanca, ojo celeste con pupila clara
        L.sello(['www.......', 'lwwwwww...', '..lllwwww.', '......llll'], 34, 45)
        L.sello(['.....www', '..wwwwwl', '.wwwlll.', 'lll.....'], 55, 45)
        L.sello(['kkkkkk.....',
                 '.kwwwkkkk..',
                 'kkAAAAAwwkk',
                 '.WAaCCaAWk.',
                 '.WaCccCaW..',
                 '..aCcWCa...',
                 '...ZCCZss..',
                 '...ssss....'], 34, 50)
        L.sello(['....kkkkk',
                 '.kkkkwwk.',
                 'kwwAAAAAk',
                 '.WAaCCaAW',
                 '.WaCccCaW',
                 '..aCcWCa.',
                 '..sZCCZ..',
                 '...ssss..'], 54, 50)
    # mechones de enfrente
    if ojos:
        for p in [((29, 44), (30, 57), (37, 43)), ((37, 43), (43, 53), (46, 42)), ((49, 42), (52, 52), (56, 42)), ((58, 42), (65, 55), (66, 42))]:
            c = Capa(W, H, PAL)
            c.poli([p[0], p[1], p[2], (48, 34)], 'w')
            c.poli([mez(p[0], p[2], .6), p[1], p[2], mez(p[2], (48, 34), .3)], 'l')
            L.pega_capa(c, 'v')
    for i, p in enumerate(MECHAS):
        c = Capa(W, H, PAL)
        mechon(c, p, 'W', .62)
        L.pega_capa(c, 'l' if i < 4 else 'l')
    c = Capa(W, H, PAL)
    c.poli([(28, 44), (30, 38), (40, 34), (54, 34), (64, 38), (66, 44), (57, 41), (47, 44), (37, 41)], 'W')
    c.poli([(56, 41), (60, 37), (65, 40), (66, 44)], 'l')
    L.pega_capa(c)
    if not ojos:
        c = Capa(W, H, PAL)
        c.poli([(26, 42), (36, 40), (46, 40.5), (58, 39.5), (67, 41), (68.4, 48), (66.5, 57), (60, 59), (55.8, 57), (51, 59), (40, 59), (27, 57), (24.8, 49)], 'b')
        c.poli([(30, 44), (46, 45.4), (64, 43.4), (66, 45.6), (47, 49), (29, 47.4)], 'B')
        c.poli([(51, 45.6), (62, 44.2), (63.4, 45.8), (51, 47.4)], 'G')
        c.poli([(29, 52), (42, 53.2), (50, 51), (44, 55.4), (30, 54.4)], 'B')
        c.poli([(57, 52.4), (66, 49), (65.6, 51.6), (58, 54.4)], 'B')
        L.pega_capa(c, 'k')
        for (x0, x1, t, q) in ((26, 36, (29, 52), 'W'), (34, 41, (40, 43.5), 'W'), (40, 50, (43.5, 48.5), 'W'), (52, 60, (59, 44), 'l'), (58, 68, (66.5, 49.5), 'l')):
            c = Capa(W, H, PAL)                             # mechones disparejos que caen sobre la banda
            c.poli(curva((x0, 36), t, -1) + curva(t, (x1, 36), -.6), q)
            c.poli([(x0 + (x1 - x0) * .62, 37), t, (x1, 37)], 'l' if q == 'W' else 'v')
            L.pega_capa(c)
    if ojos:                                                # fleco de la derecha en picos claros
        c = Capa(W, H, PAL)
        c.poli([(46, 40), (50, 33), (62, 32), (68, 37), (69, 46), (64, 47), (46, 45)], 'W')
        L.pega_capa(c)
        for (x0, x1, t, q) in ((62, 70, (69.5, 54), 'l'), (54, 64, (61, 50.5), 'W'), (46, 56, (50.5, 49.5), 'W')):
            c = Capa(W, H, PAL)
            c.poli(curva((x0, 40), t, -1.2) + curva(t, (x1, 40), -.8), q)
            c.poli([(x0 + (x1 - x0) * .62, 38), t, (x1, 39)], 'l' if q == 'W' else 'v')
            L.pega_capa(c)
        c = Capa(W, H, PAL)
        c.poli([(66, 33), (70, 41), (69, 46), (65.5, 41)], 'l')
        c.poli([(57, 33), (58.6, 42), (55, 45)], 'l')
        L.pega_capa(c)
    # cuello alto
    c = Capa(W, H, PAL)
    c.poli([(30, 70), (38, 77.5), (49, 82), (59, 76), (64.5, 69), (68, 84), (60, 93), (48, 96), (35, 92), (27, 85)], 'n')
    c.poli([(58, 77), (64.5, 69), (68, 84), (60, 93), (50, 95.5), (56, 88)], 'm')
    c.poli([(62.5, 72), (64.5, 70), (67.6, 84), (63, 89), (64.6, 82)], 'H')
    c.poli([(30, 71), (34, 75), (32, 84), (37, 92), (27, 85)], 'f')
    c.poli([(38, 78.6), (49, 83), (58, 77.6), (57, 80), (49, 85), (39, 81)], 'o')
    L.pega_capa(c, 'k')
    if ojos:
        c = Capa(W, H, PAL)
        c.poli([(30, 78), (40, 84), (50, 86.5), (60, 82), (66, 76), (68, 84), (60, 91), (49, 94), (37, 91), (28, 85)], 'b')
        c.poli([(34, 84), (48, 90), (60, 86), (60, 88), (48, 92), (36, 87)], 'B')
        c.poli([(54, 87), (62, 83), (62, 84.6), (55, 88.6)], 'G')
        L.pega_capa(c, 'k')
    # mano: dedos cruzados
    c = Capa(W, H, PAL)
    c.poli([(69, 110), (72, 97), (76, 92), (88, 92), (91, 97), (93, 110)], 'n')          # antebrazo
    c.poli([(86, 92), (88, 92), (91, 97), (93, 110), (88, 110), (87, 99)], 'H')
    c.poli([(82, 99), (87, 98), (88, 110), (84, 110)], 'm')
    c.poli([(69, 110), (72, 99), (75, 99), (74, 110)], 'f')
    c.poli([(72, 97), (91, 97), (91.4, 99), (71.6, 99)], 'o')                            # puno de la manga
    c.poli([(75, 103), (81, 105), (80, 106), (75, 105)], 'f')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    c.tramo((78.5, 78), (85.2, 57), 2.6, 2.0, 's')           # indice
    c.tramo((78, 78), (84.6, 57.4), 1.4, 1.1, 'S')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    c.tramo((85, 78), (77.6, 53), 2.7, 2.0, 'S')           # medio, cruza por delante
    c.tramo((86.6, 77), (79.2, 54), .8, .6, 's')
    L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    c.poli([(75, 77), (80, 75), (87, 76), (90, 80), (90, 88), (87, 95), (78, 95), (74, 89), (73, 83)], 'S')
    c.poli([(74, 88), (79, 92), (88, 92), (87, 96), (78, 96)], 's')
    L.pega_capa(c, 'k')
    for y0, y1, x1 in ((84.6, 84.4, 88.4), (89.4, 89, 87.2)):    # anular y menique doblados
        c = Capa(W, H, PAL)
        c.tramo((80.5, y0), (x1, y1), 2.1, 2.0, 'S')
        c.tramo((81, y0 + 1.6), (x1, y1 + 1.5), .5, .5, 's')
        L.pega_capa(c, 'r')
    c = Capa(W, H, PAL)                                     # pulgar por encima
    c.tramo((76, 87), (82.6, 81.2), 2.5, 1.9, 'S')
    c.tramo((77.4, 88.4), (83.6, 82.6), .6, .5, 's')
    L.pega_capa(c, 'd')
    im = L.imagen()
    # luz celeste del Vacio en la orilla de la izquierda
    ropa, pelo = rgb('#4cc4ff') + (255,), rgb('#a8ecff') + (255,)
    for y in range(H):
        for x in range(W):
            k = L.g[y][x]
            if k in ('f', 'n', 'w', 'W') and x < 40 and (x < 30 or y > 60):
                if L.g[y][x - 1] == 'k' and (x < 2 or L.g[y][x - 2] is None):
                    im.putpixel((x, y), ropa if k in 'fn' else pelo)
                    if x + 1 < W and L.g[y][x + 1] in ('f', 'n', 'w', 'W') and y % 7:
                        im.putpixel((x + 1, y), ropa if k in 'fn' else pelo)
    return im


if __name__ == '__main__':
    o = Image.new('RGB', (W * 2 * 8, H * 8), (40, 43, 52))
    for i in (0, 1):
        g = retrato(bool(i)).resize((W * 8, H * 8), 0)
        o.paste(g, (i * W * 8, 0), g)
    o.save(sys.argv[1])
