"""Vacío Infinito y Dominio de 0.2 s: agujero negro, espacio, mapa de tinta y franja de ojos.

Todo a un solo tamaño de pixel, colores en escalón, sin transparencias a medias.
"""
import math
import os
import sys

import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, 'goyo_nuevo'))
from motor import Capa, Lienzo, rgb  # noqa: E402


def ruido(w, h, nx, ny, sem, octavas=4, caida=.5):
    """Ruido suave que cierra en los dos sentidos (nx, ny = celdas), de 0 a 1."""
    rng = np.random.default_rng(sem)
    t, amp, tot = np.zeros((h, w)), 1., 0.
    for _ in range(octavas):
        g = rng.random((ny, nx))
        X, Y = np.arange(w) * nx / w, np.arange(h) * ny / h
        x0, y0 = X.astype(int), Y.astype(int)
        fx, fy = X - x0, Y - y0
        fx, fy = fx * fx * (3 - 2 * fx), (fy * fy * (3 - 2 * fy))[:, None]
        x1, y1 = (x0 + 1) % nx, (y0 + 1) % ny
        t += amp * ((g[y0][:, x0] * (1 - fx) + g[y0][:, x1] * fx) * (1 - fy) + (g[y1][:, x0] * (1 - fx) + g[y1][:, x1] * fx) * fy)
        tot += amp
        amp *= caida
        nx, ny = nx * 2, ny * 2
    return t / tot


def muestra(n, u, v):
    """Lee el ruido n en (u, v) de 0 a 1, dando la vuelta."""
    h, w = n.shape
    return n[(np.floor(v * h).astype(int)) % h, (np.floor(u * w).astype(int)) % w]


ESPACIO = ['#05040f', '#0a0a20', '#111436', '#1b2556', '#2c4384', '#5a86c4']


def fondo(w=640, h=640):
    """Espacio negro azulado con polvo de estrellas; cierra en los cuatro lados."""
    Y, X = np.mgrid[0:h, 0:w]
    a, b = ruido(w, h, 3, 3, 3, 4), ruido(w, h, 3, 3, 8, 4)
    U, V = X / w + (a - .5) * .55, Y / h + (b - .5) * .55     # el ruido se tuerce a sí mismo: hilos de polvo, no manchas
    n1, n2 = ruido(w, h, 3, 5, 14, 6, .56), ruido(w, h, 10, 10, 5, 4, .6)
    hilo = 1 - np.abs(muestra(n1, U, V) - .5) * 5             # crestas
    rio = np.sin((X / w + Y / h + (a - .5) * .8) * 2 * np.pi)
    v = .34 * rio + .5 * np.clip(hilo, -.6, 1) + 1.1 * (muestra(n2, U, V) - .5) - .24
    idx = np.digitize(v, [-.38, -.06, .24, .48, .74])
    im = np.array([rgb(k) for k in ESPACIO], np.uint8)[idx]
    rng = np.random.default_rng(11)
    dens = np.clip(.25 + v, .08, 1)
    n = 0
    while n < 900:
        x, y = rng.integers(w), rng.integers(h)
        if rng.random() > dens[y, x]:
            continue
        n += 1
        q = rng.random()
        col = '#2c4384' if q < .45 else '#7da7dc' if q < .75 else '#ffffff' if q < .93 else '#ffd9a0'
        im[y, x] = rgb(col)
    for i in range(26):                                     # estrellas con brillo en cruz
        x, y = rng.integers(w), rng.integers(h)
        g = 1 if i % 4 else 3
        for k in range(1, g + 1):
            for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)):
                im[(y + dy) % h, (x + dx) % w] = rgb('#a8d4ff' if k == 1 else '#4a72b8')
        im[y, x] = 255
    # galaxias lejanas: disco inclinado de tres tonos
    for x0, y0, r, ang, pal in ((120, 470, 17, .5, '#f6dcff #b98ae0 #5a4a9c'), (505, 170, 13, -.7, '#ffffff #7ee8ff #2e6ab8'),
                                (400, 545, 9, .2, '#fff1d0 #e0a070 #6a4a70')):
        p = [rgb(k) for k in pal.split()]
        for y in range(-r, r + 1):
            for x in range(-r, r + 1):
                u, t = x * math.cos(ang) + y * math.sin(ang), (-x * math.sin(ang) + y * math.cos(ang)) * 2.4
                q = math.hypot(u, t) / r
                br = math.cos(2 * math.atan2(t, u) - 6.5 * q)
                k = 0 if q < .2 else 1 if q < .4 or (q < .72 and br > .15) else 2 if q < 1 and br > -.25 else None
                if k is not None:
                    im[(y0 + y) % h, (x0 + x) % w] = p[k]
    return Image.fromarray(im).convert('RGBA')


CORONA = ['#111436', '#24386f', '#4d74ad', '#93bfe6', '#e6f6ff']
AG_L, AG_R, AG_N = 232, 48, 8


def agujero(f):
    """Agujero negro: disco, aro de luz y corona de hilos que giran hacia adentro (8 cuadros que cierran)."""
    L, R = AG_L, AG_R
    Y, X = np.mgrid[0:L, 0:L] + .5 - L / 2
    r, a = np.hypot(X, Y), np.arctan2(Y, X)
    fase = f / AG_N
    n1, n2 = ruido(512, 128, 14, 4, 21, 3), ruido(512, 128, 40, 5, 22, 2)
    lr = np.log(np.maximum(r, 1) / R)
    giro = a / (2 * np.pi) * 3 + lr * 1.15 - fase             # tres sectores iguales: un tercio de vuelta cierra el ciclo
    h1 = muestra(n1, giro, lr * .55 + .1)
    h2 = muestra(n2, giro, lr * .8 + .3)
    q = (r - R) / (L / 2 - R)                                # 0 en el aro, 1 en la orilla
    brazo = .5 + .5 * np.cos(2 * np.pi * (giro))             # tres brazos anchos
    v = np.clip(1 - q, 0, None) ** 1.15 * (.5 + 1.0 * h1 + .75 * (h2 - .5)) * (.62 + .5 * brazo) + .1 * (h1 - .5)
    idx = np.digitize(v, [.2, .32, .47, .64, .82])
    im = np.zeros((L, L, 4), np.uint8)
    for k in range(5):
        im[idx == k + 1] = rgb(CORONA[k]) + (255,)
    im[q > 1] = 0
    im[r < R + 9] = rgb('#05040f') + (255,)                   # hueco oscuro entre el aro y la corona
    # aro: fino, más grueso y dorado abajo a la izquierda, celeste arriba
    ab = a - math.radians(135)
    gordo = 2.2 + 1.5 * np.cos(ab) + .5 * np.sin(a * 5 + fase * 2 * np.pi)
    aro = np.abs(r - R - 1.5)
    im[aro < gordo + 1.6] = rgb('#7a4a1c') + (255,)
    frio = np.cos(ab) < -.1
    im[(aro < gordo + 1.6) & frio] = rgb('#24528c') + (255,)
    im[aro < gordo + .7] = rgb('#ffb84a') + (255,)
    im[(aro < gordo + .7) & frio] = rgb('#7ee8ff') + (255,)
    im[aro < gordo * .55 + .3] = (255, 252, 238, 255)
    im[r < R - 1] = rgb('#020108') + (255,)
    hilo = np.abs(r - R + 6 - 1.5 * np.cos(ab)) < .55         # reflejo finito por dentro
    im[hilo & (np.cos(ab) > .1)] = rgb('#7a4a1c') + (255,)
    return Image.fromarray(im)


def tinta(L=640):
    """Mapa de tinta: cuanto más claro el pixel, más tarde se mancha. Nace en el centro, con goterones, brazos y salpicaduras."""
    Y, X = np.mgrid[0:L, 0:L] + .5 - L / 2
    r, a = np.hypot(X, Y), np.arctan2(Y, X)
    n1 = ruido(1024, 8, 13, 1, 31, 4, .6)[0]
    n2 = ruido(1024, 8, 47, 1, 35, 2, .6)[0]
    u = ((a / (2 * np.pi)) % 1 * 1024).astype(int) % 1024
    puas = np.clip((n1[u] - .5) * 2.6, -1, 1) + np.clip(n2[u] - .52, 0, 1) * 1.7     # brazos anchos y dedos finos
    grumo = ruido(L, L, 9, 9, 33, 3) - .5
    t = r / (1 + .42 * puas) + grumo * 60
    rng = np.random.default_rng(37)
    for i in range(420):                                     # gotas sueltas que caen antes que la mancha
        ang, d = rng.random() * 2 * math.pi, 40 + rng.random() ** .8 * 400
        g = 2 + rng.random() ** 3 * 17
        x0, y0 = math.cos(ang) * d, math.sin(ang) * d
        x1, x2, y1, y2 = int(max(0, x0 - 70 + L / 2)), int(min(L, x0 + 70 + L / 2)), int(max(0, y0 - 70 + L / 2)), int(min(L, y0 + 70 + L / 2))
        if x1 >= x2 or y1 >= y2:
            continue
        zx, zy = X[y1:y2, x1:x2] - x0, Y[y1:y2, x1:x2] - y0
        lar, anc = zx * math.cos(ang) + zy * math.sin(ang), -zx * math.sin(ang) + zy * math.cos(ang)
        s = np.where(lar < 0, 2.6, 1.0)                      # cola hacia el centro
        dd = np.hypot(lar / s, anc * (1 + np.clip(-lar / 26, 0, 2)))
        sale = d * (.52 + .25 * rng.random())
        z = t[y1:y2, x1:x2]
        z[dd < g] = np.minimum(z[dd < g], (sale + dd * 2.2)[dd < g])
    t -= t.min()
    orden = np.argsort(np.argsort(t[r < 330].ravel()))        # reparto parejo: el tiempo manda el área manchada
    # el centro primero, a ritmo parejo de radio
    esc = np.clip(t / np.percentile(t, 99.5), 0, 1)
    del orden
    v = (1 + esc * 253).astype(np.uint8)
    return Image.fromarray(v).convert('RGB').convert('RGBA')


PAL_O = {'K': '#0b0a18', 'W': '#ffffff', 'l': '#c4d0f4', 'v': '#8a96d8', 'V': '#5c62b0', 'S': '#ffd9b8', 's': '#f0ae8a', 'd': '#b8705c',
         'A': '#0f3c8c', 'a': '#1f8fe8', 'C': '#62e8ff', 'c': '#e6fdff', 'e': '#e8eefc'}
OW, OH = 300, 74


def ojos(abre):
    """Franja con los ojos de Goyo de cerca. abre: 0 cerrados, .5 a medias, 1 abiertos."""
    L = Lienzo(OW, OH, PAL_O)
    c = Capa(OW, OH, PAL_O)
    c.poli([(0, 0), (OW, 0), (OW, OH), (0, OH)], 'S')
    c.poli([(0, 0), (54, 0), (48, 30), (58, OH), (0, OH)], 's')
    c.poli([(0, 0), (36, 0), (30, 34), (40, OH), (0, OH)], 'd')
    c.poli([(0, 0), (OW, 0), (OW, 14), (236, 20), (190, 17), (150, 26), (112, 18), (66, 22), (0, 16)], 's')
    c.poli([(143, 30), (139, 52), (134, 66), (143, 70), (150, 71), (146, 60), (149, 40)], 's')      # nariz
    c.poli([(139, 64), (134, 67), (143, 71), (152, 71), (146, 68)], 'd')
    L.pega_capa(c)
    for lado in (-1, 1):
        ex = 150 + lado * 56

        def P(pts):
            return [(ex + lado * x, y) for x, y in pts]
        c = Capa(OW, OH, PAL_O)                                    # ceja blanca
        c.poli(P([(-40, 25), (-20, 17), (8, 11), (36, 12), (52, 20), (34, 19), (8, 19), (-20, 25), (-38, 31)]), 'W')
        c.poli(P([(-38, 31), (-20, 23.4), (8, 17), (34, 17), (52, 20), (34, 20.6), (8, 21), (-20, 27)]), 'l')
        L.pega_capa(c, 'V')
        yo, h = 46, 15 * abre
        if abre > 0:
            blanco = P([(-32, yo + 3), (-22, yo - h * .62), (-4, yo - h), (16, yo - h * .92), (32, yo - h * .3), (36, yo + 1), (24, yo + h * .55), (4, yo + h * .8), (-16, yo + h * .6)])
            m = Capa(OW, OH, PAL_O)
            m.poli(blanco, 'e')
            dentro = m.pixeles() > 0
            i = Capa(OW, OH, PAL_O)
            i.poli(blanco, 'e')
            i.poli(P([(-32, yo + 3), (-22, yo - h * .62), (-4, yo - h), (16, yo - h * .92), (32, yo - h * .3), (36, yo + 1), (32, yo + 1), (16, yo - h * .5), (-4, yo - h * .5), (-22, yo - h * .1)]), 'v')
            ix, iy = ex + lado * 1, yo - 1
            i.disco(ix, iy, 14, 'K')
            i.disco(ix, iy, 12.8, 'A')
            i.disco(ix, iy + 1.6, 11, 'a')
            i.disco(ix, iy + 3.4, 8.6, 'C')
            for k in range(12):                                     # rayitos del iris
                an = k * math.pi / 6 + .2
                i.tramo((ix + 5 * math.cos(an), iy + 5 * math.sin(an)), (ix + 11.6 * math.cos(an), iy + 11.6 * math.sin(an)), .9, .45, 'c' if k % 2 else 'C')
            i.disco(ix, iy, 4.6, 'A')
            i.disco(ix, iy, 3.2, 'K')
            i.disco(ix - 5, iy - 5, 3.3, 'W')
            i.disco(ix + 5.4, iy + 5, 1.7, 'W')
            px = i.pixeles()
            for y in range(OH):
                for x in range(OW):
                    if dentro[y, x] and px[y, x]:
                        L.g[y][x] = i.claves[px[y, x] - 1]
        c = Capa(OW, OH, PAL_O)                                    # párpado y pestañas blancas
        t = yo - h
        c.poli(P([(-35, yo + 4), (-24, yo - h * .7 - 2), (-4, t - 3.6), (16, yo - h * .92 - 3.8), (34, yo - h * .34 - 4), (47, yo - h * .2 - 9), (41, yo - 1), (37, yo + 3),
                  (31, yo - h * .28 + 1), (16, yo - h * .88 + 1), (-4, t + 1.4), (-22, yo - h * .55 + 1)]), 'K')
        L.pega_capa(c)
        c = Capa(OW, OH, PAL_O)
        for x, y, x2, y2 in ((38, -h * .3 - 5, 51, -h * .3 - 14), (30, -h * .5 - 4, 41, -h * .5 - 15), (20, -h * .85 - 4, 27, -h * .85 - 13), (8, -h - 3.4, 11, -h - 10)):
            c.tramo((ex + lado * x, yo + y), (ex + lado * x2, yo + y2), 2.2, .5, 'W')
        L.pega_capa(c, 'V')
        c = Capa(OW, OH, PAL_O)
        c.poli(P([(-14, yo + h * .62), (4, yo + h * .84), (24, yo + h * .6), (36, yo + 2), (26, yo + h * .74 + 1.4), (4, yo + h + 1.6), (-12, yo + h * .75 + 1)]), 'd')
        L.pega_capa(c)
    # mechones blancos que caen por delante
    for x0, x1, tx, ty in ((-6, 34, 26, 62), (22, 60, 62, 30), (52, 84, 76, 15), (112, 156, 141, 40), (150, 184, 166, 24), (214, 246, 226, 15), (240, 282, 240, 32), (268, 308, 276, 64)):
        c = Capa(OW, OH, PAL_O)
        mx = x0 + (x1 - x0) * .6
        c.poli([(x0, -2), (x0 + (tx - x0) * .4, ty * .4), (tx, ty), (x1 + (tx - x1) * .35, ty * .4), (x1, -2)], 'W')
        c.poli([(mx, -2), (mx + (tx - mx) * .5, ty * .45), (tx, ty), (x1 + (tx - x1) * .35, ty * .4), (x1, -2)], 'l')
        c.poli([(x0 + (x1 - x0) * .86, -2), (tx + (x1 - tx) * .4, ty * .5), (tx, ty), (x1 + (tx - x1) * .35, ty * .4), (x1, -2)], 'v')
        L.pega_capa(c, 'K')
    return L.imagen()


def _tira(cs):
    w, h = cs[0].size
    t = Image.new('RGBA', (w * len(cs), h))
    for i, c in enumerate(cs):
        t.paste(c, (i * w, 0))
    return t


def hojas():
    a = [agujero(f) for f in range(AG_N)]
    return {'vacio-fondo.png': fondo(), 'vacio-agujero.png': _tira(a), 'tinta-niveles.png': tinta(), 'goyo-ojos.png': _tira([ojos(k) for k in (0, .5, 1)])}


if __name__ == '__main__':
    for n, im in hojas().items():
        im.save(os.path.join(sys.argv[1], n))
