"""Retrato de Sukuna para su dominio (96x108): la seña frente a la cara, ojos cerrados y ojos abiertos."""
import os
import sys
from PIL import Image
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'goyo_nuevo'))
from motor import Capa, Lienzo, rgb  # noqa: E402
import retrato as R  # noqa: E402

W, H = 96, 108
PAL = {'k': '#0b0a18', 'S': '#ffd9b8', 's': '#f09a7a', 'd': '#b4524e',
       'W': '#ee8f86', 'l': '#c34d55', 'v': '#8c2f45', 'w': '#5c1030', 'P': '#fbb3a6',
       'n': '#2c2a42', 'm': '#46446a', 'H': '#6f6c98', 'f': '#1b1a2c', 'o': '#0b0a18',
       'b': '#e9e4ee', 'B': '#b3abc4', 'e': '#fcfbf9', 'r': '#d62b33', 'q': '#ff6a52', 'a': '#7a0f22'}
# picos del pelo: hacia arriba y atras, mas parejos y cortos que los de Goyo
PICOS = [((29, 44), (13, 38), (27, 34)), ((28, 37), (12, 25), (29, 26)), ((29, 29), (18, 12), (36, 19)),
         ((67, 44), (83, 38), (69, 34)), ((68, 37), (84, 25), (67, 26)), ((67, 29), (78, 12), (60, 19)),
         ((33, 21), (29, 4), (44, 15)), ((63, 21), (67, 4), (52, 15)), ((41, 17), (42, 0), (52, 15)), ((46, 16), (55, -1), (58, 16))]
MECHAS = [((30, 40), (22, 30), (37, 30)), ((66, 40), (74, 30), (59, 30)), ((33, 36), (27, 17), (44, 28)), ((63, 36), (69, 17), (52, 28)),
          ((38, 34), (37, 10), (50, 27)), ((58, 34), (60, 10), (46, 27)), ((43, 34), (49, 13), (54, 34))]
CERRADO_I = ['..........', 'kk........', '.kkk......', '..kkkkkkkk', '....sssss.', '..........', '..........']
CERRADO_D = ['..........', '........kk', '......kkk.', 'kkkkkkkk..', '.sssss....', '..........', '..........']
ABIERTO_I = ['kk........',
             'kkkk......',
             '.kkkkkkk..',
             '.kerrrkkkk',
             '..errkrrek',
             '..erqkqre.',
             '...erqre..',
             '....ddd...']
ABIERTO_D = [f[::-1] for f in ABIERTO_I]
OJITO = ['kkk..', '.krrk', '..kk.']                       # el segundo par de ojos, chico, bajo los de verdad
CEJA_I = ['kk........', 'lkkkk.....', '.llkkkkk..', '...llkkkkk', '......llkk']
CEJA_D = [f[::-1] for f in CEJA_I]


def _capa(L, fig, borde='k'):
    c = Capa(W, H, PAL)
    for pts, q in fig:
        c.poli(pts, q)
    L.pega_capa(c, borde)


def espejo(pts):
    return [(96 - x, y) for x, y in pts]


def cara(L, abiertos):
    for pts in ([(26, 50), (29, 49), (32, 53), (32, 62), (30, 66), (27, 62)], ):                 # orejas
        _capa(L, [(pts, 's'), ([(28, 53), (31, 54), (31, 61), (29, 62)], 'd')])
        _capa(L, [(espejo(pts), 'S'), (espejo([(28, 53), (31, 54), (31, 61), (29, 62)]), 's')])
    _capa(L, [([(30, 34), (66, 34), (66.4, 56), (65, 65), (61, 73), (52, 82), (44, 82), (35, 73), (31, 65), (29.6, 56)], 'S'),
              ([(30, 38), (35, 38), (34, 57), (36, 66), (42, 75), (48, 80), (52, 82), (44, 82), (35, 73), (31, 65), (29.6, 56)], 's'),
              ([(31, 62), (34, 65), (39, 73), (46, 80), (48, 82), (44, 82), (35, 73)], 'd'),
              ([(30, 38), (66, 38), (66, 40), (56, 38.4), (48, 39), (40, 38.4), (30, 41)], 's')])
    # tatuajes: tres puntas en la frente, rayas bajo los ojos y en la quijada
    L.sello(['kk...........kk'[1:-1],
             'kk...kkk...kk',
             '.kk..kkk..kk.',
             '..kk.kkk.kk..',
             '...kk.k.kk...',
             '....kk.kk....',
             '.....k.k.....'], 42, 40)
    L.sello(CEJA_I, 34, 49)
    L.sello(CEJA_D, 52, 49)
    L.sello(ABIERTO_I if abiertos else CERRADO_I, 34, 54)
    L.sello(ABIERTO_D if abiertos else CERRADO_D, 52, 54)
    raya = ['kk........', '.kkk......', '...kkk....', '.....kk...', 'kk........', '.kkk......', '...kk.....']
    if abiertos:
        L.sello(OJITO, 36, 63)
        L.sello([f[::-1] for f in OJITO], 55, 63)
        raya = raya[3:]
        L.sello(raya, 32, 66)
        L.sello([f[::-1] for f in raya], 54, 66)
        return
    L.sello(raya, 32, 63)
    L.sello([f[::-1] for f in raya], 54, 63)


def dedo(L, pts, radios, sombra='s', lado=1):
    c = Capa(W, H, PAL)
    for a, b, ra, rb in zip(pts, pts[1:], radios, radios[1:]):
        c.tramo(a, b, ra, rb, 'S')
    if sombra:
        for a, b, ra, rb in zip(pts, pts[1:], radios, radios[1:]):
            c.tramo((a[0] + lado * ra * .62, a[1]), (b[0] + lado * rb * .62, b[1] + .5), .8, .7, sombra)
    L.pega_capa(c, 'k')


def manos(L):
    """La seña: indice y medio de cada mano juntos hacia arriba, las puntas se tocan frente a la nariz; los otros dedos se enganchan abajo."""
    for m in (0, 1):
        f = espejo if m else (lambda p: p)
        ld = 1 if m else -1
        # manga y muñeca
        _capa(L, [(f([(20, 110), (26, 100), (34, 95), (43, 101), (41, 110)]), 'n'),
                  (f([(20, 110), (26, 100), (30, 98), (27, 110)]), 'm' if m else 'f'),
                  (f([(33, 94.6), (44, 101), (43, 103.4), (31, 97)]), 'b')])
        # dorso de la mano
        _capa(L, [(f([(34, 93), (36, 85), (41, 80), (48, 82), (48, 99), (42, 101)]), 'S'),
                  (f([(34, 93), (36, 85), (38, 84), (38, 93), (43, 99), (42, 101)]), 's')])
        dedo(L, f([(40.6, 86), (43.6, 76), (46.0, 66)]), (2.7, 2.4, 1.7), 's', ld)               # medio (por fuera)
        dedo(L, f([(45.4, 88), (46.2, 78), (46.6, 69.5)]), (2.4, 2.1, 1.5), 's', ld)               # indice (por dentro)
        _capa(L, [(f([(37.6, 87), (41, 82.6), (47.6, 84), (47.6, 92), (39, 92)]), 'S')], None)    # la base sale de la mano sin raya
        L.g[86][43 if not m else 52] = 's'
        L.g[85][43 if not m else 52] = 's'
        L.g[84][43 if not m else 52] = 'd'
    for y, x0, x1 in ((89.6, 40.6, 53), (94.4, 41.4, 54.6)):                                      # anulares y meniques enganchados
        dedo(L, [(x0, y), (47, y + .6)], (2.2, 2.0), None)
        dedo(L, [(x1, y - .6), (49.6, y + .4)], (2.2, 2.0), None)
    for x in range(40, 56):
        for y in (91, 96):
            if L.g[y][x] == 'S':
                L.g[y][x] = 's'


def retrato(abiertos=False):
    R.RAIZ = (48, 46)
    L = Lienzo(W, H, PAL)
    # rapado de los lados (oscuro) y pelo de atras
    c = Capa(W, H, PAL)
    c.poli([(27, 54), (26, 34), (30, 22), (40, 14), (56, 14), (66, 22), (70, 34), (69, 54)], 'v')
    for p in PICOS:
        R.mechon(c, p, 'W', .56)
    L.pega_capa(c, 'k')
    # hombros y el cuello negro que envuelve
    _capa(L, [([(1, 110), (4, 98), (14, 90), (31, 83), (65, 83), (82, 90), (92, 98), (95, 110)], 'n'),
              ([(65, 83), (82, 90), (92, 98), (95, 110), (84, 110), (80, 99), (72, 91), (62, 87)], 'm'),
              ([(1, 110), (4, 98), (14, 90), (24, 86.6), (14, 95), (10, 110)], 'f')])
    _capa(L, [([(24, 84), (22, 73), (28, 68), (36, 78), (48, 86), (60, 78), (68, 68), (74, 73), (72, 84), (62, 94), (48, 98), (34, 94)], 'n'),
              ([(68, 68), (74, 73), (72, 84), (62, 94), (54, 96), (64, 86), (68, 77)], 'm'),
              ([(70, 71), (74, 73), (72, 84), (67, 89), (70, 80)], 'H'),
              ([(24, 84), (22, 73), (25, 70.6), (27, 82), (36, 94), (34, 94)], 'f')])
    cara(L, abiertos)
    # nacimiento del pelo, peinado hacia arriba
    for p in MECHAS:
        c = Capa(W, H, PAL)
        R.mechon(c, p, 'W', .6)
        L.pega_capa(c, 'v')
    # raiz en picos: dientes de pelo sobre la frente
    _capa(L, [([(29, 45), (29, 34), (38, 30), (58, 30), (67, 34), (67, 44), (64.6, 36), (61, 39), (57, 34), (52.6, 37), (48, 33.6), (43.4, 37), (39, 34), (35, 39), (31.4, 36)], 'W')], None)
    for a, b, t in (((52, 28), (56, 34), (54, 19)), ((61, 30), (65.6, 38), (65, 21)), ((42, 28), (46, 34), (43, 19)), ((33, 31), (36.6, 37), (34, 21))):
        _capa(L, [([a, b, t], 'l')], None)
    manos(L)
    for x in (46, 49):                                       # uñas negras
        for y in (60, 61):
            L.g[y][x] = 'k'
    im = L.imagen()
    # luz roja del templo en la orilla izquierda; brillo claro en las puntas de la derecha
    roja, viva = rgb(PAL['r']) + (255,), rgb(PAL['q']) + (255,)
    for y in range(H):
        for x in range(2, 46):
            k = L.g[y][x]
            if k in ('f', 'n', 'W', 'l', 'v', 'm') and L.g[y][x - 1] == 'k' and L.g[y][x - 2] is None:
                im.putpixel((x, y), viva if k in 'Wlv' else roja)
                if y % 6 and L.g[y][x + 1] in ('f', 'n', 'W', 'l', 'v'):
                    im.putpixel((x + 1, y), viva if k in 'Wlv' else roja)
    return im


def hojas():
    t = Image.new('RGBA', (W * 2, H))
    t.paste(retrato(False), (0, 0))
    t.paste(retrato(True), (W, 0))
    return {'sukuna-dominio.png': t}


if __name__ == '__main__':
    t = hojas()['sukuna-dominio.png']
    o = Image.new('RGB', (t.width * 6, H * 6), (60, 12, 24))
    g = t.resize(o.size, 0)
    o.paste(g, (0, 0), g)
    o.save(sys.argv[1])
