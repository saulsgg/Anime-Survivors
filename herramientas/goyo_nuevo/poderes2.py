"""Rojo, explosion del Rojo y rastro del Purpura, en el mismo estilo que poderes.py (Azul y Purpura aprobados)."""
import math
import random
import numpy as np
from PIL import Image
from motor import rgb
from poderes import N, AZUL, PURP, _malla, _pinta, _linea

ROJO = ['#240409', '#5c0a1a', '#a01022', '#e0202e', '#ff5240', '#ff9a66', '#ffe2b8', '#ffffff']
NE = 10                          # cuadros de la explosion
TAU = 2 * math.pi


def ruido(x, y, sem=0):
    """Ruido suave 0..1 (sin cuadricula visible)."""
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = x - xi, y - yi
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)

    def h(a, b):
        q = np.sin(a * 127.1 + b * 311.7 + sem * 74.7) * 43758.5453
        return q - np.floor(q)
    return (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy


def rojo(f, n=96):
    """Lo contrario del Azul: nucleo duro que EMPUJA. Aspas filosas hacia afuera y ondas que se alejan."""
    dx, dy, r, a = _malla(n)
    e = n / 96
    r = r / e
    fase = TAU * f / N
    ids = np.full((n, n), -1)
    R = 19
    # ondas que salen: dos arcos rotos por vuelta
    for j in range(2):
        u = (f / N + j / 2) % 1
        rad = 25 + 21 * u
        gr = 2.3 * (1 - u) + .5
        roto = np.sin(3 * a + 2.1 * j + 1.2 * u) > -.1 + .7 * u
        z = (np.abs(r - rad) < gr) & roto
        ids[z] = 3 if u < .55 else 2
        if u < .5:
            ids[(np.abs(r - rad) < gr * .4) & roto] = 5
    if e < .6:                       # chico (basico): sin ondas, solo bola y aspas claras
        ids[:] = -1
    # aspas: 6 picos curvos que nacen de la bola, largos y cortos
    for j in range(6 if e >= .6 else 3):
        largo = ((43, 33)[j % 2] if e >= .6 else 45) + 2.5 * math.sin(2 * fase + j * 2)
        giro = a - fase / 3 - j * TAU / (6 if e >= .6 else 3) - .5 * ((r - R) / 24)
        g = np.abs((giro + math.pi) % TAU - math.pi) * r
        gr = np.clip((9.5, 7.5)[j % 2] * (1 if e >= .6 else 1.7) * (1 - (r - R + 3) / (largo - R + 3)), 0, 15)
        z = (r > R - 4) & (r < largo)
        ids[z & (g < gr)] = 1
        ids[z & (g < gr * .74)] = 2
        ids[z & (g < gr * .5)] = 3
        ids[z & (g < gr * .24)] = 5
    # bola: capas que hierven hacia afuera
    v = 1.5 * np.sin(3 * a - fase * 2 + .3 * r) + .9 * np.sin(7 * a + fase - .35 * r)
    rr = r + v * np.clip(r / 11, 0, 1)
    ids[r < R + 2.6 + 1.2 * np.sin(7 * a + 2 * fase)] = 1
    ids[r < R + .6] = 2
    for lim, k in ((17.5, 3), (14.2, 4), (11, 5), (8.4, 6), (6, 7)):
        ids[(rr < lim) & (r < R)] = k
    im = _pinta(ids, ROJO)
    # chispas que huyen
    px, rnd = im.load(), random.Random(4)
    for j in range(9 if e >= .6 else 3):
        u = (f / N * (1 + j % 2) + rnd.random()) % 1
        an = rnd.random() * TAU
        rad = (24 + 23 * u) * e
        for q in range(max(1, round((4 - 3 * u) * e))):
            x, y = int(n / 2 + math.cos(an) * (rad + q)), int(n / 2 + math.sin(an) * (rad + q))
            if 0 <= x < n and 0 <= y < n:
                px[x, y] = rgb('#ffe2b8' if u < .5 else '#ff5240') + (255,)
    return im


def azul_chico(f, n=30):
    """Azul del basico: misma bola y tres brazos que se enrollan hacia adentro, con lo justo para leerse chico."""
    dx, dy, r, a = _malla(n)
    r = r / (n / 96)
    fase = TAU * f / N
    ids = np.full((n, n), -1)
    for j in range(3):
        giro = a + 1.9 * np.log(np.maximum(r, 1) / 20) - fase / 3 - j * TAU / 3
        g = np.abs((giro + math.pi) % TAU - math.pi) * r
        gr = np.clip(17 * (1 - (r - 18) / 29), 0, 15)
        z = (r > 14) & (r < 46)
        for m, k in ((1, 1), (.72, 3), (.34, 5)):
            ids[z & (g < gr * m)] = k
    v = 1.6 * np.sin(3 * (a + .1 * r) - fase)
    ids[r < 22.5] = 1
    ids[r < 20.5] = 2
    for lim, k in ((17.5, 3), (14.2, 4), (11, 5), (8.4, 6), (6, 7)):
        ids[(r + v < lim) & (r < 20)] = k
    return _pinta(ids, AZUL)


def rojo_estalla(f, n=184):
    """Explosion de empuje, 10 cuadros: destello, estrella al blanco, corona de llamaradas que salen disparadas,
    se vacia por el centro y se rompe en lenguetas y brasas; dos medias lunas de choque barren por delante."""
    dx, dy, r, a = _malla(n)
    ids = np.full((n, n), -1)
    t = f / (NE - 1)
    sale = 1 - (1 - t) ** 2.8
    dif = lambda an: np.abs((a - an + math.pi) % TAU - math.pi)
    rnd = random.Random(7)
    if f == 0:                              # destello de 4 puntas largas y 4 cortas
        g = a - .35 * np.log(np.maximum(r, 4) / 30)
        o = lambda k, p: np.abs(((g * k / TAU + p) % 1) * 2 - 1)
        p = 46 * o(4, .12) ** 7 + 24 * o(7, .5) ** 5 + 16 * o(3, .8) ** 6 + 5 * o(13, .3) ** 2
        for m, k in ((1, 2), (.86, 4), (.7, 6), (.52, 7)):
            ids[r < (19 + p) * m] = k
        return _pinta(ids, ROJO)
    # medias lunas de choque: gruesas en medio, filosas en las puntas, giran y se acortan
    ra = 34 + 55 * sale
    if f < 8:
        for an, ab, g0 in ((-.9 + 2.7 * t, 1.15 - .75 * t, 6.5), (2.05 + 2.3 * t, .95 - .6 * t, 5.2)):
            g = g0 * (1 - .7 * t) * np.sqrt(np.clip(1 - (dif(an) / ab) ** 2, 0, 1))
            rr = np.abs(r - ra)
            ids[(rr < g) & (g > .5)] = 3 if t < .6 else 2
            ids[(rr < g * .5) & (g > .9)] = 6 if t < .4 else 4
    # frente de llamaradas: dientes torcidos por el giro, de largos distintos
    ang = a - .55 * np.log(np.maximum(r, 4) / 40) - .25 * t
    onda = lambda k, p: np.abs(((ang * k / TAU + p) % 1) * 2 - 1)     # 1 en la punta, 0 en el valle
    pico = 21 * onda(7, .1) ** 2.4 + 15 * onda(11, .45) ** 2.2 + 8 * onda(17, .8) ** 2
    R = [0, 30, 41, 49, 54, 57, 59, 60, 60, 60][f]
    amp = [0, 1.05, 1.1, 1.05, 1, .95, .9, .85, .8, .75][f]
    frente = R - 7 + pico * amp
    # el hueco come desde el centro con lenguas que siguen el mismo giro
    H = [0, -30, -12, 11, 26, 37, 46, 53, 60, 66][f]
    lame = 12 * onda(9, .3) ** 1.6 + 9 * onda(5, .7) ** 1.8 + 3 * np.sin(6 * ang + 3)
    hueco = H + lame * (.5 + .6 * t)
    # calor: mas blanco hacia el hueco (de ahi sale la fuerza), con vetas radiales
    veta = np.sin(13 * ang + .05 * r + 1) + .8 * np.sin(21 * ang - .04 * r) + .6 * np.sin(8 * ang + 4)
    q = np.clip((r - hueco) / np.maximum(frente - hueco, 3), 0, 1)
    c0 = [0, 9.6, 8.2, 7.1, 6.2, 5.4, 4.5, 3.8, 3.1, 2.6][f]
    v = c0 - q * (c0 - 1.2) * .98 + veta * .42 - 1.2 * np.clip(1 - (r - hueco) / 3.5, 0, 1)
    if f < 4:                               # recien salido: centro al blanco
        v += (0, 4.2, 2.2, .6)[f] * (1 - q) ** .7
    den = (r < frente) & (r > hueco)
    if f >= 6:                              # se rompe en jirones
        den &= veta > (-1.2, -.35, .35, 9)[f - 6]
    ids[den] = 0 if f > 5 else 1
    for k in range(1, 8):
        ids[den & (v > k)] = k
    im = _pinta(ids, ROJO)
    # contorno oscuro de 1 px para que se lea sobre calle clara
    m = np.array(im)[:, :, 3] > 0
    fuera = np.zeros_like(m)
    for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        fuera |= np.roll(m, (oy, ox), (0, 1))
    arr = np.array(im)
    arr[fuera & ~m] = rgb(ROJO[0]) + (255,)
    im = Image.fromarray(arr).copy()
    px = im.load()
    if f >= 7:                              # brasas gordas: lo ultimo que queda
        for j in range((9, 9, 6)[f - 7]):
            an = j * TAU / 9 + rnd.uniform(-.25, .25) + .12 * f
            rad = rnd.uniform(.62, .98) * (62 + 6 * (f - 7))
            t0 = (7, 6, 4)[f - 7] - j % 3
            x0, y0 = int(n / 2 + math.cos(an) * rad), int(n / 2 + math.sin(an) * rad)
            for yy in range(-t0, t0 + 1):
                for xx in range(-t0, t0 + 1):
                    m = abs(xx + yy * .5) + abs(yy) * .8
                    if m < t0 * .72 and 0 <= x0 + xx < n and 0 <= y0 + yy < n:
                        px[x0 + xx, y0 + yy] = rgb(ROJO[(4, 3, 3)[f - 7]] if m < t0 * .36 else ROJO[2]) + (255,)
    # cascajo que vuela y brasas que se alargan hacia afuera
    for j in range(30):
        an, ve, tam = rnd.random() * TAU, rnd.uniform(.72, 1.12), rnd.choice((2, 3, 4, 5))
        rad = (24 + 60 * sale) * ve
        cx, cy = n / 2 + math.cos(an) * rad, n / 2 + math.sin(an) * rad - 10 * math.sin(math.pi * t) * ve
        if j % 3 == 0:
            s = tam if t < .7 else max(1, tam - 2)
            for yy in range(s):
                for xx in range(s):
                    if s >= 4 and (xx, yy) in ((0, 0), (s - 1, s - 1), (s - 1, 0)):
                        continue
                    x, y = int(cx) + xx, int(cy) + yy
                    if 0 <= x < n and 0 <= y < n:
                        px[x, y] = rgb('#ffb078' if yy == 0 and t < .6 else '#8a8fa3' if yy == 0 else '#474c5c' if yy < s - 1 else '#171a24') + (255,)
        else:
            c = '#ffe2b8' if t < .45 else '#ff5240' if t < .8 else '#a01022'
            for q in range(max(1, round(tam * 1.6 * (1 - t)))):
                x, y = int(cx + math.cos(an) * q), int(cy + math.sin(an) * q)
                if 0 <= x < n and 0 <= y < n:
                    px[x, y] = rgb(c) + (255,)
    return im


def _quebrada(largo, paso, amp, sem):
    """Orilla de pavimento roto: vertices al azar unidos con rectas (angulos duros, nada de ondas)."""
    rnd = random.Random(sem)
    xs, ys = [-40.0], [0.0]
    while xs[-1] < largo + 40:
        xs.append(xs[-1] + rnd.uniform(*paso))
        ys.append(rnd.uniform(-amp, amp * .8))
        if rnd.random() < .35:                    # escalon: se cayo un bloque entero
            xs.append(xs[-1] + 1.2)
            ys.append(rnd.uniform(-amp, amp))
    return lambda q: np.interp(q, xs, ys)


def _piedras(xx, yy, t, sem):
    """Voronoi: distancia a la grieta mas cercana, valor al azar de cada piedra y su lado con luz."""
    gx, gy = np.floor(xx / t), np.floor(yy / t)
    d1, d2 = np.full(xx.shape, 1e9), np.full(xx.shape, 1e9)
    idp, lx, ly = np.zeros(xx.shape), np.zeros(xx.shape), np.zeros(xx.shape)

    def h(a, b, k):
        q = np.sin(a * 127.1 + b * 311.7 + (sem + k) * 74.7) * 43758.5453
        return q - np.floor(q)
    for oy in (-1, 0, 1):
        for ox in (-1, 0, 1):
            cx, cy = gx + ox, gy + oy
            px, py = (cx + .1 + .8 * h(cx, cy, 0)) * t, (cy + .1 + .8 * h(cx, cy, 1)) * t
            d = np.hypot(xx - px, yy - py)
            m = d < d1
            d2 = np.where(m, d1, np.minimum(d2, d))
            idp, lx, ly = np.where(m, h(cx, cy, 2), idp), np.where(m, xx - px, lx), np.where(m, yy - py, ly)
            d1 = np.minimum(d1, d)
    return d2 - d1, idp, -(lx + ly) / t


def rastro(tam, a, b, wa, wb, f=0, edad=0.0):
    """Zanja que el Purpura deja en la calle: le ARRANCO el piso. Orilla quebrada, pared en sombra de un lado y con luz
    del otro, fondo de piedra rota con morado encendido entre las grietas (fuerte junto a la bola, se apaga hacia atras),
    pavimento agrietado alrededor y cascajo amontonado. a = donde nacio, b = centro de la bola; edad 0 recien .. 1 frio."""
    W, H = tam
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    L = math.hypot(b[0] - a[0], b[1] - a[1])
    ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    s = (xx - a[0]) * ux + (yy - a[1]) * uy
    v = -(xx - a[0]) * uy + (yy - a[1]) * ux
    q = s / L
    fase = TAU * f / N
    w = (wa + (wb - wa) * np.clip(q, 0, 1) ** .8) * np.clip((s + wa * .9) / (wa * 1.6), 0, 1) ** .5
    lado = np.where(v > 0, 1, -1)
    orA, orB = _quebrada(900, (5, 14), 1, 3), _quebrada(900, (5, 14), 1, 8)
    fuerza = np.clip(w * .2, 1, 6.5)
    d = w + np.where(v > 0, orA(s), orB(s)) * fuerza - np.abs(v)          # >0 adentro
    val = (s > -wa) & (q < 1.0)
    calor = np.clip(q * 1.3 - .22, 0, 1) * (1 - edad)
    im = np.zeros((H, W, 4), np.uint8)

    def pon(m, h):
        im[m & val] = rgb(h) + (255,)
    # luz de arriba a la izquierda: la pared que mira a la luz es la contraria
    nx, ny = -uy * lado, ux * lado                                   # hacia afuera
    clara = (nx + 1.3 * ny) > 0
    # 1 pavimento de la orilla: se partio en losas (grietas de Voronoi que mueren hacia afuera)
    gri, pid, luz = _piedras(xx, yy, 11, 5)
    rot = -4 - 11 * ruido(s / 13 + 80, lado * 4.0 + 5, 9)
    zona = (d <= 0) & (d > rot)
    pon(zona & (pid > .72) & (gri > 1.2), '#2b2e3b')
    pon(zona & (pid < .22) & (gri > 1.2), '#191b25')
    pon(zona & (gri < 1.1), '#0b0a12')
    pon(zona & (gri < .8) & (d > rot * .5) & (calor > .45), '#9a2cf0')
    # 2 fondo: piedra rota de tamanos distintos
    g2, p2, l2 = _piedras(xx + 40, yy + 9, 9, 21)
    g3, p3, l3 = _piedras(xx, yy, 5, 33)
    chica = ruido(xx / 14, yy / 14, 4) > .56
    g, p, l = np.where(chica, g3, g2), np.where(chica, p3, p2), np.where(chica, l3 * .8, l2)
    pon(d > 0, '#0a0911')
    pon((d > 0) & (g > 1.3), '#15151f')
    pon((d > 0) & (g > 1.3) & (p > .45), '#1b1c28')
    pon((d > 0) & (g > 1.6) & (l > .22), '#262837')
    pon((d > 0) & (g > 1.6) & (l > .36) & (p > .5), '#363950')
    # morado encendido entre las piedras: hierve junto a la bola y queda a manchones hacia atras
    zona = ruido(xx / 17 + 3, yy / 17 + 8, 17)
    k = calor * 1.25 + (zona - .5) * .9 + .10 * np.sin(s / 11 - fase * 2) - (.12 if edad > 0 else 0)
    k = np.where(calor > .02, k, zona - .5 - .62 * edad)
    dentro = d > 3
    pon(dentro & (k > .05) & (g < 1.6), '#34106a')
    pon(dentro & (k > .22) & (g < 1.5), '#6418b4')
    pon(dentro & (k > .42) & (g < 1.4), '#9a2cf0')
    pon(dentro & (k > .66) & (g < 1.1), '#d25cff')
    pon(dentro & (k > .92) & (g < 1.0), '#ff9cf4')
    pon(dentro & (k > .5) & (g >= 1.4) & (g < 2.4), '#34106a')
    pon(dentro & (k > .8) & (g >= 1.4) & (g < 2.2), '#6418b4')
    # 3 paredes: la de sombra es ancha y negra; la que recibe luz ensena las capas del suelo
    alto = np.minimum(np.where(clara, 8.0, 6.5), w * .5) + (ruido(s / 5, lado * 2.0, 23) - .5) * 3
    pared = (d > 0) & (d < alto)
    pon(pared, '#08070d')
    junta = np.abs(np.sin(s / 3.4 + 3 * ruido(s / 9, lado * 1.0, 30))) < .22
    for lim, h in ((.92, '#1a1a26'), (.66, '#2a2b3a'), (.34, '#414558')):
        pon(pared & clara & (d < alto * lim) & ~junta, h)
    pon(pared & ~clara & (d < alto * .38) & ~junta, '#191924')
    pon(pared & (d > alto - 1.7) & (calor > .3), '#34106a')
    pon(pared & (d > alto - 1.2) & (calor > .55), '#9a2cf0')
    # filo del pavimento cortado: 1 px claro donde pega la luz
    pon((d > -1.1) & (d <= 0) & clara, '#7d8296')
    pon((d > -1.1) & (d <= 0) & ~clara, '#4a4e60')
    # brasas en el filo: solo a tramos, mas cerca de la bola mas seguidas
    tramo = ruido(s / 8 + 12, lado * 5.0 + 9, 41) + calor * .95 + .06 * np.sin(s / 7 - fase * 2)
    hot = (calor > .08) & (tramo > 1.02)
    pon((d > -1.2) & (d < 1.6) & hot, '#6418b4')
    pon((d > -1.2) & (d < 1.2) & hot & (tramo > 1.16), '#d25cff')
    pon((d > -1.2) & (d < .4) & hot & (tramo > 1.34), '#ffb8f6')
    sal = Image.fromarray(im).copy()
    px = sal.load()
    rnd = random.Random(21)
    FORMAS = (['.ab', 'abb', 'cc.'], ['aab.', 'abbb', '.bcc'], ['ab', 'cc'], ['.aa..', 'aabb.', 'abbbc', '.bccc'], ['aa.', 'bbc'], ['.a', 'ab', 'bc'], ['aaab', 'bbbc', '.cc.'])

    def trozo(x, y, forma, cs, sombra=True):
        for jj, fila in enumerate(forma):
            for ii, ch in enumerate(fila):
                if ch == '.':
                    continue
                if sombra and 0 <= x + ii + 1 < W and 0 <= y + jj + 1 < H and (jj == len(forma) - 1 or ii == len(fila) - 1):
                    px[x + ii + 1, y + jj + 1] = rgb('#0b0a12') + (255,)
        for jj, fila in enumerate(forma):
            for ii, ch in enumerate(fila):
                if ch != '.' and 0 <= x + ii < W and 0 <= y + jj < H:
                    px[x + ii, y + jj] = rgb(cs['abc'.index(ch)]) + (255,)
    # 4 cascajo amontonado en grupos junto a la orilla
    for j in range(int(L / 26)):
        k0, sg = rnd.uniform(.08, .95), rnd.choice((-1, 1))
        for m in range(rnd.choice((1, 2, 3, 4))):
            kk = min(.97, k0 + rnd.uniform(-7, 7) / L)
            ww = wa + (wb - wa) * kk ** .8 + rnd.uniform(2, 5) + 3.5 * m * rnd.random()
            x, y = a[0] + ux * L * kk - uy * sg * ww, a[1] + uy * L * kk + ux * sg * ww
            caliente = kk > .62 and edad < .4
            trozo(int(x), int(y), rnd.choice(FORMAS), ('#d9a0f4', '#5b4a80', '#2a2140') if caliente else ('#8b90a4', '#50556a', '#2c2f3e'))
    # 5 brasas que suben de la zanja
    for j in range(int(L / 9 * (1 - edad))):
        kk, sg, u = rnd.uniform(.25, 1), rnd.uniform(-.8, .8), (rnd.random() + f / N) % 1
        ww = (wa + (wb - wa) * kk ** .8) * sg
        x, y = a[0] + ux * L * kk - uy * ww, a[1] + uy * L * kk + ux * ww - 24 * u
        col = '#ffb8f6' if u < .3 else '#d25cff' if u < .65 else '#6418b4'
        trozo(int(x), int(y), (['.a.', 'aaa', '.a.'] if j % 4 == 0 else ['aa', 'aa']) if u < .3 else ['a', 'a'] if u < .6 else ['a'], (col,) * 3, False)
    return sal


def estela(tam, a, b, R, f=0):
    """Jirones de plasma que se arrancan de la bola hacia atras (van encima del rastro, debajo de la bola)."""
    W, H = tam
    yy, xx = np.mgrid[0:H, 0:W]
    L = math.hypot(b[0] - a[0], b[1] - a[1])
    ux, uy = (a[0] - b[0]) / L, (a[1] - b[1]) / L            # hacia atras
    s = (xx - b[0]) * ux + (yy - b[1]) * uy
    v = -(xx - b[0]) * uy + (yy - b[1]) * ux
    ids = np.full((H, W), -1)
    fase = TAU * f / N
    for j, (v0, w0, l0, on) in enumerate(((-.86, 8, 1.75, 0), (.84, 9, 1.95, 2), (-.45, 9, 1.55, 4), (.40, 8, 1.7, 1), (0, 11, 2.25, 3))):
        lar = R * (l0 + .16 * math.sin(fase + on))
        q = np.clip(s / lar, 0, 1)
        cen = v0 * R * (1 - .55 * q ** 1.3) + 4.5 * q * np.sin(q * 7 - fase * 2 + on * 1.3)
        gr = w0 * (1 - q) ** .75 + 0.3
        g = np.abs(v - cen)
        z = (s > 0) & (s < lar)
        for m, k in ((1, 1), (.74, 2), (.5, 3), (.27, 4), (.12, 6)):
            ids[z & (g < gr * m) & (ids < k) & (q < (1, 1, .9, .74, .5)[(1, .74, .5, .27, .12).index(m)])] = k
    return _pinta(ids, PURP)


if __name__ == '__main__':
    import sys
    from poderes import purpura
    Z = 2
    o = Image.new('RGBA', (960, 800), (38, 41, 50, 255))
    for i in range(4):
        o.alpha_composite(rojo(i * 3), (i * 100, 4))
        o.alpha_composite(rojo(i * 3, 30), (410 + i * 36, 4))
        o.alpha_composite(rojo(i * 3, 44), (410 + i * 50, 44))
    for i in range(NE):
        o.alpha_composite(rojo_estalla(i), ((i % 5) * 190, 104 + (i // 5) * 188))
    for j, (A, B) in enumerate((((40, 300), (150, 60)), ((30, 150), (230, 150)))):
        t = (310, 320)
        k = rastro(t, A, B, 9, 41, 2)
        k.alpha_composite(estela(t, A, B, 47, 2))
        p = purpura(3)
        k.alpha_composite(p, (B[0] - 75, max(0, B[1] - 75)), (0, max(0, 75 - B[1])))
        o.alpha_composite(k, (j * 320, 482))
    o.alpha_composite(rastro((310, 320), (40, 300), (200, 60), 9, 41, 2, .85), (640, 482))
    o.convert('RGB').resize((1920, 1600), 0).save(sys.argv[1])
