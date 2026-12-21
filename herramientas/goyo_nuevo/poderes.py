"""Poderes grandes de la muestra: Azul maximo y Purpura. Pixel nativo, paleta dura, bucle de N cuadros."""
import math
import random
import numpy as np
from PIL import Image
from motor import rgb

N = 12
AZUL = ['#050a24', '#0b1a55', '#1236a0', '#1c62e0', '#3aa0ff', '#7fe0ff', '#d8fbff', '#ffffff']
PURP = ['#14062e', '#34106a', '#6418b4', '#9a2cf0', '#d25cff', '#ff9cf4', '#ffd8fa', '#ffffff']


def _malla(n):
    c = n // 2
    y, x = np.mgrid[0:n, 0:n]
    dx, dy = x - c + .5, y - c + .5
    return dx, dy, np.hypot(dx, dy), np.arctan2(dy, dx)


def _pinta(ids, pal):
    im = np.zeros(ids.shape + (4,), np.uint8)
    for i, h in enumerate(pal):
        im[ids == i] = rgb(h) + (255,)
    return Image.fromarray(im).copy()


def _linea(ids, pts, k):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            x, y = int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n))
            if 0 <= x < ids.shape[1] and 0 <= y < ids.shape[0]:
                ids[y, x] = k


def azul(f, n=132):
    """Esfera que chupa: nucleo blanco, remolino y brazos en espiral que se enrollan hacia adentro."""
    dx, dy, r, a = _malla(n)
    fase = 2 * math.pi * f / N
    ids = np.full((n, n), -1)
    # brazos: 3 espirales gruesas que se adelgazan hacia afuera, 2 vueltas de color
    for j in range(3):
        giro = a + 2.5 * np.log(np.maximum(r, 1) / 20) - fase / 3 * 1 - j * 2 * math.pi / 3
        g = np.abs((giro + math.pi) % (2 * math.pi) - math.pi) * r
        gr = np.clip(25 * (1 - (r - 24) / 41), 0, 22)
        z = (r > 22) & (r < 63)
        ids[z & (g < gr)] = 1
        ids[z & (g < gr * .72)] = 2
        ids[z & (g < gr * .46)] = 3
        ids[z & (g < gr * .2) & (r < 54)] = 5
    # hilos finos entre brazos
    for j in range(3):
        giro = a + 2.0 * np.log(np.maximum(r, 1) / 20) - fase / 3 - j * 2 * math.pi / 3 - 1.1
        g = np.abs((giro + math.pi) % (2 * math.pi) - math.pi) * r
        z = (r > 30) & (r < 58 - 5 * (j % 3)) & (g < 1.25) & (ids < 0)
        ids[z] = 4 if j % 2 else 3
    # esfera
    R = 33
    v = np.sin(3 * (a + .11 * r) - fase) * 2.6 + np.sin(5 * (a + .16 * r) - 2 * fase) * 1.3
    rr = r + v * np.clip(r / 14, 0, 1)
    borde = R + 1.8 * np.sin(3 * a - fase + 1) + .8 * np.sin(8 * a - 2 * fase)
    ids[(r < borde) & (ids < 2)] = 1
    ids[r < borde - 2.5] = 1
    den = r < R - 2.4
    for lim, k in ((29.5, 2), (24.5, 3), (19, 4), (14.5, 5), (11, 6), (8, 7)):
        ids[den & (rr < lim)] = k
    # escombros que caen hacia el centro
    im = _pinta(ids, AZUL)
    px = im.load()
    rnd = random.Random(5)
    for j in range(12):
        u = (f / N + rnd.random()) % 1
        rad = 64 - 29 * u ** 1.4
        an = rnd.random() * 2 * math.pi + 1.5 * u
        x, y = int(n / 2 + math.cos(an) * rad), int(n / 2 + math.sin(an) * rad)
        t = 4 if j % 4 == 0 and u < .7 else 3 if j % 2 else 2
        for yy in range(t + 1):
            for xx in range(t + 1):
                if (xx in (0, t) and yy in (0, t)) and t >= 3:
                    continue
                if 0 <= x + xx < n and 0 <= y + yy < n:
                    px[x + xx, y + yy] = rgb('#c9d3e6' if xx + yy <= 1 else '#6b7690' if yy < t and xx < t else '#1b2033') + (255,)
    return im


def purpura(f, n=150):
    """Bola que borra: centro blanco-rosa, plasma revuelto, corona de llamas y rayos."""
    dx, dy, r, a = _malla(n)
    fase = 2 * math.pi * f / N
    ids = np.full((n, n), -1)
    R = 47
    # corona: lenguas de energia alrededor
    diente = lambda q: 1 - 2 * np.abs(np.sin(q / 2)) ** .7
    leng = 6.5 * diente(9 * a + 2 * fase + .25 * r) + 5 * diente(14 * a - fase + .2 * r) + 1
    ids[r < R + 9 + leng] = 1
    ids[r < R + 5.5 + leng * .8] = 2
    ids[r < R + 2.6 + leng * .5] = 3
    ids[r < R + 1.2] = 3
    ids[(r < R + .6) & (np.sin(3 * a + fase) + .6 * np.sin(5 * a - fase) > .1)] = 4
    # plasma con dos capas que se retuercen
    g = .045 * (R - r)
    x, y = (dx * np.cos(g) - dy * np.sin(g)) / 11, (dx * np.sin(g) + dy * np.cos(g)) / 11
    wx = x + .9 * np.sin(y * 1.1 + fase) + .5 * np.sin(y * 2.3 - fase)
    wy = y + .9 * np.sin(x * 1.2 - fase + 2) + .5 * np.sin(x * 2.1 + 2 * fase)
    p = np.sin(wx * 1.25) + np.sin(wy * 1.35 + 1) + .7 * np.sin((wx + wy) * 1.1 + fase)
    v = p * .85 + 6.2 * np.clip(1 - r / R, 0, 1) ** 1.15 - .5 + .55 * np.cos(a + 2.2) * (r / R)
    den = r < R - .6 + .22 * leng
    for lim, k in ((-9, 1), (.35, 2), (1.35, 3), (2.4, 4), (3.35, 5), (4.1, 6), (4.75, 7)):
        ids[den & (v > lim)] = k
    ids[r < 9 + 1.2 * np.sin(5 * a + fase)] = 7
    # filo de luz
    filo = (r < R - 1.4) & (r > R - 3.0) & (np.cos(a + 2.2) > .5) & (np.sin(6 * a + fase) > -.55)
    ids[filo] = 5
    # rayos quebrados que saltan hacia afuera (cambian cada 2 cuadros)
    rnd = random.Random(31 + f // 2)
    for j in range(3):
        an = j * 2 * math.pi / 3 + rnd.random() * 1.0
        rad, pts, fin = R - 12, [], (73, 66, 60)[j]
        while rad < fin:
            pts.append((n / 2 + math.cos(an) * rad, n / 2 + math.sin(an) * rad))
            rad += rnd.uniform(5, 9)
            an += rnd.uniform(-.17, .17)
        for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            _linea(ids, [(p[0] + ox, p[1] + oy) for p in pts[:-1]], 4)
        _linea(ids, [(p[0] + 1, p[1]) for p in pts[:3]], 7)
        _linea(ids, pts, 7)
    return _pinta(ids, PURP)


if __name__ == '__main__':
    import sys
    Z = 3
    fs = [azul(i) for i in (0, 4, 8)] + [purpura(i) for i in (0, 4, 8)]
    im = Image.new('RGB', (450 * Z, 290 * Z), (60, 62, 70))
    for i, g in enumerate(fs):
        g = g.resize((g.width * Z, g.height * Z), 0)
        im.paste(g, ((i % 3) * 150 * Z, (i // 3) * 138 * Z), g)
    im.save(sys.argv[1])
