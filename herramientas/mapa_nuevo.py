"""Rework de las piezas del mapa (mismas medidas y mismo armado que mapa_piezas.py).

Muestra: tres piezas nuevas (manzana, tramo con cebra, cruce). Al aprobarse se hacen las 24.
Las piezas se giran y voltean en el juego: nada de luz de un solo lado ni sombras caidas.
"""
import math
import random
import sys

from mapa_piezas import Lienzo, MANZANA, CALLE, adentro, c, dist_adentro, mancha_forma, recta

N0 = c('#0c0e17')
A = [c(h) for h in ('#141826', '#191e2d', '#1e2434', '#242b3d', '#2e374b')]          # asfalto azulado
MO = [c(h) for h in ('#171d30', '#1a2239', '#2c3a5c')]                                # mojado
PI = [c(h) for h in ('#363e4e', '#4f596a', '#646e7e', '#76808f')]                     # pintura
LO = [c(h) for h in ('#242b3a', '#2b3344', '#333c4f', '#3c475c', '#4b5970')]          # losas
LOS = [LO, LO, LO, [c(h) for h in ('#212d38', '#283743', '#30424e', '#3a4f5b', '#4a636e')],      # verdosas
       [c(h) for h in ('#2a293c', '#323148', '#3b3a54', '#474563', '#595878')],                 # moradas
       [c(h) for h in ('#2b2c35', '#35353e', '#403f47', '#4c4a50', '#5d5a5e')]]                 # cafes
JU = c('#151924')
BO = [c(h) for h in ('#2f3643', '#4a5362', '#626c7b')]                                # bordillo
TA = [c(h) for h in ('#363d4a', '#4d5563', '#6d7683')]                                # guia tactil
TI = [c(h) for h in ('#262830', '#2f2f36', '#393638')]                                # tierra
GR = [c(h) for h in ('#241422', '#481a32', '#7c2644', '#b03e60')]                     # fondo de las grietas
HI = [c(h) for h in ('#10131b', '#2c313c', '#454c59')]                                # hierro
CH = {'rosa': [c(h) for h in ('#1b1c2a', '#272134', '#3b2743', '#6e3560', '#ff9cc4')],
      'morado': [c(h) for h in ('#1a1d2e', '#22233f', '#2f2e56', '#514894', '#bcaaff')],
      'turquesa': [c(h) for h in ('#181f2c', '#1a2838', '#1c3444', '#24596a', '#6cc4c8')]}


def ruido(rng, w, h, paso):
    gw, gh = w // paso + 2, h // paso + 2
    m = [[rng.random() for _ in range(gw)] for _ in range(gh)]

    def v(x, y):
        fx, fy = x / paso, y / paso
        i, j = int(fx), int(fy)
        s = lambda t: t * t * (3 - 2 * t)
        a, b = s(fx - i), s(fy - j)
        return (m[j][i] * (1 - a) + m[j][i + 1] * a) * (1 - b) + (m[j + 1][i] * (1 - a) + m[j + 1][i + 1] * a) * b
    return v


def asfalto(L, rng, huellas=()):
    """Chapopote: manchones de orilla definida, grano fino amontonado en racimos y huellas de llanta."""
    a, b, d = ruido(rng, L.w, L.h, 30), ruido(rng, L.w, L.h, 9), ruido(rng, L.w, L.h, 3)
    for y in range(L.h):
        for x in range(L.w):
            f = min(1, min(x, y, L.w - 1 - x, L.h - 1 - y) / 12)
            v = .5 + ((a(x, y) * .62 + b(x, y) * .28 + d(x, y) * .1) - .5) * f
            k = 1 if v < .38 else 3 if v > .64 else 2
            for x0, an in huellas:                       # dos bandas mas oscuras, comidas por ratos
                if abs(x - x0) < an and f > .3 and b(x, y) * .6 + d(x, y) * .4 > .4:
                    k = max(0, k - 1)
            L.p[y][x] = A[k]
    for _ in range(int(L.w * L.h / 48)):                 # grano: racimos de 2 a 4 que siguen la mancha
        x, y = rng.randrange(L.w), rng.randrange(L.h)
        base = L.ve(x, y)
        k = A.index(base) if base in A else 2
        col = A[max(0, min(4, k + rng.choice((-1, 1))))]
        for i, j in rng.choice((((0, 0), (1, 0)), ((0, 0), (1, 0), (1, 1)), ((0, 0), (0, 1)), ((0, 0), (2, 0), (1, 1)), ((0, 0), (1, 1)))):
            if L.ve(x + i, y + j) is not None:
                L.pon(x + i, y + j, col)


def mojado(L, rng, cx, cy, r):
    """Pavimento mojado: mancha de orilla quebrada, apenas mas azul, con rayitas de brillo."""
    a, b, d = ruido(rng, L.w, L.h, 10), ruido(rng, L.w, L.h, 4), []
    for y in range(max(3, cy - 2 * r), min(L.h - 3, cy + 2 * r)):
        for x in range(max(3, cx - 3 * r), min(L.w - 3, cx + 3 * r)):
            v = math.hypot((x - cx) / 1.5, y - cy) / r + (a(x, y) - .5) * 1.5 + (b(x, y) - .5) * .5
            if v < 1:
                L.pon(x, y, MO[1] if v < .8 else MO[0])
                if v < .7:
                    d.append((x, y))
    for _ in range(r // 2):
        x, y = rng.choice(d)
        for i in range(rng.randint(2, 5)):
            if (x + i, y) in d:
                L.pon(x + i, y, MO[2])


def charco(L, rng, cx, cy, color, t=1.0):
    """Agua de orilla quebrada con filo claro y el reflejo de un letrero: una columna de rayitas de luz."""
    T, a, b = CH[color], ruido(rng, L.w, L.h, 10), ruido(rng, L.w, L.h, 4)
    D = {}
    for y in range(max(3, cy - 26), min(L.h - 3, cy + 26)):
        for x in range(max(3, cx - 36), min(L.w - 3, cx + 36)):
            d = math.hypot((x - cx) / 1.5, y - cy) / (14 * t) + (a(x, y) - .5) * .5 + (b(x, y) - .5) * .25
            if d < 1:
                D[x, y] = d
    cx = sorted(x for x, _ in D)[len(D) // 2]             # el reflejo cae donde de verdad hay agua
    cy = sorted(y for _, y in D)[len(D) // 2]
    for (x, y), d in D.items():
        orilla = any((x + i, y + j) not in D for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        lejos = abs(x - cx) / (13 * t) + (b(x, y) - .5) * .9
        L.pon(x, y, (MO[2] if b(x, y) > .42 else N0) if orilla else T[3] if lejos < .22 else T[2] if lejos < .5 else T[1] if lejos < .95 else T[0])
    for y in range(round(cy - 11 * t), round(cy + 12 * t), 2):         # rayitas: largas al centro, sueltas a los lados
        for _ in range(2):
            l = rng.choice((1, 2, 3, 4, 5)) if rng.random() < .8 else 0
            x = round(cx + rng.gauss(0, 2.6) * t) - l // 2
            brillo = T[4] if abs(x + l / 2 - cx) < 3.4 * t and rng.random() < .62 else T[3]
            for i in range(l):
                if all((x + i + e, y + e2) in D for e, e2 in ((-1, 0), (1, 0), (0, 1), (0, -1))):
                    L.pon(x + i, y, brillo)


def grieta(L, rng, x, y, ang, largo, ancha=False, lim=None, nivel=0):
    """Grieta quebrada. Las anchas van abiertas: orilla oscura y fondo rojizo encendido por tramos."""
    x0, y0, x1, y1 = lim or (3, 3, L.w - 4, L.h - 4)
    pts, a, hijos = [(x, y)], ang, []
    rec = 0
    while rec < largo:
        a = ang + rng.choice((-1, 1)) * rng.uniform(.25, .95)
        s = rng.uniform(3, 7)
        nx, ny = pts[-1][0] + math.cos(a) * s, pts[-1][1] + math.sin(a) * s
        if not (x0 <= nx <= x1 and y0 <= ny <= y1):
            break
        pts.append((nx, ny))
        rec += s
        if nivel < 2 and rng.random() < (.34 if ancha else .16):
            hijos.append((nx, ny, a + rng.choice((-1, 1)) * rng.uniform(.6, 1.2), (largo - rec) * rng.uniform(.35, .75)))
    linea = []
    for p, q in zip(pts, pts[1:]):
        linea += recta(round(p[0]), round(p[1]), round(q[0]), round(q[1]))[:-1]
    n = len(linea)
    if ancha:                                             # el tronco se abre al centro y se cierra en las puntas
        for i, (px, py) in enumerate(linea):
            g = 2 if n * .12 < i < n * .6 and (i // 5) % 4 != 3 else 1 if i < n * .8 else 0
            for dx in range(-1, 2):
                for dy in range(-1, 2):
                    if g == 2 and abs(dx) + abs(dy) < 2 or g == 1 and (dx, dy) in ((1, 0), (0, 1)):
                        L.pon(px + dx, py + dy, N0)
    for h in hijos:
        if h[3] > 4:
            grieta(L, rng, *h, False, lim, nivel + 1)
    for i, (px, py) in enumerate(linea):
        viva = ancha and n * .12 < i < n * .6 and (i // 5) % 4 != 3
        L.pon(px, py, (GR[3] if i % 10 == 2 else GR[2] if (i // 5) % 4 == 1 or i % 5 in (1, 2, 3) else GR[1]) if viva else N0)


def cebra(L, rng, x0, y0, n, ancho, largo, paso):
    """Paso peatonal con la pintura cuarteada: una sola red de grietas cruza todas las rayas y faltan pedazos."""
    W = n * paso
    sem = [(x0 + rng.uniform(0, W), y0 + rng.uniform(0, largo)) for _ in range(W * largo // 560)]
    falta = {i for i in range(len(sem)) if rng.random() < .04}
    gasta = {i for i in range(len(sem)) if rng.random() < .22}
    v, fino = ruido(rng, L.w, L.h, 6), ruido(rng, L.w, L.h, 3)
    for k in range(n):
        for y in range(y0, y0 + largo):
            for x in range(x0 + k * paso, x0 + k * paso + ancho):
                qx, qy = x + v(x, y) * 5, y + v(y % L.w, x % L.h) * 5
                d = sorted((math.hypot(qx - sx, qy - sy), i) for i, (sx, sy) in enumerate(sem))
                i = d[0][1]
                ori = min(x - x0 - k * paso, x0 + k * paso + ancho - 1 - x, y - y0, y0 + largo - 1 - y)
                w = fino(x, y)
                if d[1][0] - d[0][0] < .95:
                    L.pon(x, y, N0 if (i * 7 + d[1][1]) % 3 else A[0])
                elif i in falta:
                    if d[1][0] - d[0][0] < 1.9 and w > .5:
                        L.pon(x, y, PI[0])
                elif ori == 0 and w > .6 or ori == 1 and w > .74 or ori == 2 and w > .84:
                    if (x * 3 + y * 5) % 7 == 0:
                        L.pon(x, y, PI[0])
                elif w > (.7 if i in gasta else .84):
                    L.pon(x, y, PI[0] if w > (.78 if i in gasta else .9) else PI[1])
                else:
                    L.pon(x, y, PI[1] if i in gasta else PI[3] if i % 4 == 0 else PI[2])


def raya(L, rng, x, y, w, h):
    f = ruido(rng, L.w, L.h, 4)
    for j in range(h):
        for i in range(w):
            q = f(x + i, y + j)
            if q < .74:
                L.pon(x + i, y + j, PI[2] if q < .6 else PI[1])


def cosas(L, rng, n, lim):
    """Basura de la calle: piedras con canto claro, papeles y vidrios."""
    for k in range(n):
        x, y = rng.randint(lim[0], lim[2]), rng.randint(lim[1], lim[3])
        q = k % 5
        if q < 3:
            for i, j, t in rng.choice((((0, 0, 1), (1, 0, 2), (0, 1, 0), (1, 1, 1)), ((0, 0, 2), (1, 0, 1), (2, 1, 0), (1, 1, 1)), ((0, 0, 1), (1, 0, 0)))):
                L.pon(x + i, y + j, BO[t])
        elif q == 3 and k > 4:
            for i, j in ((0, 0), (1, 0), (2, 1), (0, 1), (1, 1), (2, 2)):
                L.pon(x + i, y + j, PI[1] if (i + j) % 3 else PI[0])
        else:
            for i, j in ((0, 0), (3, 1), (1, 3)):
                L.pon(x + i, y + j, CH['turquesa'][3])


def coladera(L, cx, cy):
    for y in range(-9, 10):
        for x in range(-9, 10):
            d = math.hypot(x, y)
            if d < 9.3:
                L.pon(cx + x, cy + y, HI[0] if d > 8.2 else HI[2] if d > 7 else HI[0] if d > 6 else
                      HI[2] if (abs(x) % 4 == 2) != (abs(y) % 4 == 2) else HI[1] if d > 1.6 else HI[2])


def rejilla(L, x, y, w, h):
    for j in range(h):
        for i in range(w):
            o = min(i, j, w - 1 - i, h - 1 - j)
            L.pon(x + i, y + j, HI[0] if o == 0 else HI[2] if o == 1 else HI[0] if (i if w > h else j) % 3 else HI[2])


def parche(L, rng, x, y, w, h):
    """Bacheo: chapopote de otra mezcla, mas gris, con orilla mordida y filo de brea."""
    f, g = ruido(rng, L.w, L.h, 7), ruido(rng, L.w, L.h, 3)
    M = [c(q) for q in rng.choice((('#262b36', '#2d333f', '#353c49'), ('#232c36', '#29343f', '#313e49')))]
    D = {(x + i, y + j) for j in range(h) for i in range(w)
         if min(i, w - 1 - i) + min(j, h - 1 - j) > 2 and min(i, j, w - 1 - i, h - 1 - j) >= (f(x + i, y + j) - .5) * 9}
    for X, Y in D:
        orilla = any((X + i, Y + j) not in D for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        q = f(X, Y) * .6 + g(X, Y) * .4
        L.pon(X, Y, A[0] if orilla else M[2] if q > .62 else M[0] if q < .36 else M[1])


def crater(L, rng, cx, cy, r, lim, losa=True):
    """Suelo reventado: hoyo negro de orilla quebrada, pedazos grandes hundidos; sin rojo, para no parecer peligro."""
    a = ruido(rng, L.w, L.h, 6)
    for _ in range(6):
        g = rng.uniform(0, math.tau)
        grieta(L, rng, cx + math.cos(g) * r * .7, cy + math.sin(g) * r * .6, g, rng.randint(10, 20), False, lim, 1)
    sem = [(cx + rng.uniform(-r, r) * 1.2, cy + rng.uniform(-r, r)) for _ in range(9)]
    for y in range(max(lim[1], cy - 2 * r), min(lim[3], cy + 2 * r) + 1):
        for x in range(max(lim[0], cx - 2 * r), min(lim[2], cx + 2 * r) + 1):
            d = math.hypot((x - cx) / 1.2, y - cy) / r + (a(x, y) - .5) * .9
            if d > 1:
                continue
            q = sorted((math.hypot(x - sx, y - sy), i) for i, (sx, sy) in enumerate(sem))
            junta, i = q[1][0] - q[0][0], q[0][1]
            hueco = i in (0, 1, 2)
            if d > .88:
                col = LO[3] if (x + y) % 3 else LO[4]
            elif junta < 1.5:
                col = N0
            elif hueco:
                col = JU if junta > 3 else N0
            else:
                col = LO[(0, 1, 2, 1, 0, 2)[i - 3]] if junta > 2.6 else LO[3]
            L.pon(x, y, col)
    for _ in range(5):
        g, d = rng.uniform(0, math.tau), r * rng.uniform(1.1, 1.7)
        x, y = round(cx + math.cos(g) * d), round(cy + math.sin(g) * d * .8)
        for i, j, k in ((0, 0, 4), (1, 0, 3), (0, 1, 2), (1, 1, 1))[:rng.choice((2, 4))]:
            L.pon(x + i, y + j, LO[k])


def manzana(s, guia, tierra=True, hoyo=True):
    rng = random.Random(s)
    N, O, P = MANZANA, 7, 17                              # 6x6 losas de 16 px con junta de 1
    L = Lienzo(N, N)
    asfalto(L, rng)
    tono = [[(rng.choice(LOS), rng.choice((1, 1, 2, 2, 2, 3)), rng.randrange(8)) for _ in range(7)] for _ in range(7)]
    f, g = ruido(rng, N, N, 8), ruido(rng, N, N, 3)
    for y in range(N):
        for x in range(N):
            d = dist_adentro(x, y, N, 12)
            if d < 0:
                continue
            i, sx = divmod(x - O, P)
            j, sy = divmod(y - O, P)
            if d < 1:
                col = N0
            elif d < 2:
                col = BO[1]
            elif d < 3:
                col = BO[2] if g(x, y) < .8 else BO[1]
            elif d < 5:
                col = BO[1] if g(x, y) < .7 else BO[0]
            elif d < 6:
                col = JU
            elif sx == 16 or sy == 16:
                col = JU
            else:
                R, t, m = tono[j][i]
                o = min(sx, sy, 15 - sx, 15 - sy)
                q = f(x, y) * .6 + g(x, y) * .4
                t += (q > .64) - (q < .34)
                if m == 0 and abs(sx - sy + (g(x, y) - .5) * 5) < .8 or m == 1 and abs(sx + sy - 15 + (g(x, y) - .5) * 5) < .8:   # losa partida
                    col = N0
                elif min(sx, 15 - sx) + min(sy, 15 - sy) < (3 if m == 2 else 1):                          # esquinas comidas
                    col = JU
                elif o == 0:                                                                            # canto claro gastado, por los cuatro lados
                    col = R[min(4, t + 1)] if g(x, y) < .62 else R[max(0, t - 1)]
                else:
                    col = R[max(0, min(4, t))]
            L.pon(x, y, col)
    for k in range(1, 6):                                 # juntas del bordillo
        for t in range(1, 5):
            q = O + P * k - 1
            for p in ((q, t), (q, N - 1 - t), (t, q), (N - 1 - t, q)):
                L.pon(*p, BO[0])
    lim = (8, 8, N - 9, N - 9)
    if tierra:
        cx, cy = rng.randint(74, 88), rng.randint(24, 34)
        m = mancha_forma(rng, cx, cy, 6, 5, 11, ancho=1.3)
        d1 = adentro(m, 1)
        for q in m:
            if lim[0] <= q[0] <= lim[2] and lim[1] <= q[1] <= lim[3] and g(*q) < .8:
                L.pon(*q, TI[0] if q not in d1 or L.ve(*q) == JU else TI[2] if f(*q) > .66 else TI[1])
    for _ in range(4):
        grieta(L, rng, rng.randint(16, N - 17), rng.randint(16, N - 17), rng.uniform(0, math.tau), rng.randint(18, 34), False, lim, 1)
    for i, j, cl in guia:                                 # guia para ciegos: puntos o barras en relieve
        for y in range(11):
            for x in range(11):
                o = min(x, y, 10 - x, 10 - y)
                k, m = (y, x) if cl == 'h' else (x, y)
                rel = (x % 3 == 2 and y % 3 == 2) if cl == 'p' else (k in (2, 5, 8) and 2 <= m <= 8)
                gast = g(9 + 11 * i + x, 9 + 11 * j + y) > .8
                L.pon(8 + 11 * i + x, 8 + 11 * j + y, JU if x == 10 or y == 10 else TA[1] if rel and gast else TA[2] if rel else TA[0] if gast or o == 0 else TA[0])
    if hoyo:
        crater(L, rng, *hoyo, 14, lim)
    cosas(L, rng, 9, (12, 12, N - 15, N - 15))
    return L


def tramo(s, agua=None):
    rng = random.Random(s)
    L = Lienzo(CALLE, MANZANA)
    asfalto(L, rng, ((36, 4), (56, 4), (92, 4), (112, 4)))
    mojado(L, rng, 84, 26, 13)
    raya(L, rng, 6, 3, 3, 48)
    raya(L, rng, CALLE - 9, 3, 3, 48)
    parche(L, rng, 24, 10, 30, 22)
    if agua:
        charco(L, rng, 88, 26, agua, .65)
    rejilla(L, CALLE - 21, 16, 10, 20)
    cebra(L, rng, 6, 54, 8, 11, 56, 17)
    grieta(L, rng, 40, 92, -.5, 60, True)
    cosas(L, rng, 6, (6, 6, CALLE - 9, MANZANA - 9))
    return L


def cruce(s, col='rosa', col2='morado'):
    rng = random.Random(s)
    L = Lienzo(CALLE, CALLE)
    asfalto(L, rng)
    mojado(L, rng, 40, 104, 17)
    mojado(L, rng, 108, 40, 14)
    parche(L, rng, 14, 18, 34, 26)
    parche(L, rng, 86, 92, 24, 22)
    if col:
        charco(L, rng, 42, 104, col, 1.1)
    if col2:
        charco(L, rng, 112, 38, col2, .8)
    grieta(L, rng, 60, 62, .5, 70, True)
    grieta(L, rng, 58, 60, 3.6, 34, True)
    grieta(L, rng, 22, 60, 1, 28)
    coladera(L, 116, 74)
    cosas(L, rng, 9, (6, 6, CALLE - 9, CALLE - 9))
    return L


GUIAS = [[(8, j, 'p') for j in range(3, 8)] + [(i, 8, 'p') for i in range(3, 9)] + [(5, 5, 'h'), (6, 5, 'h'), (7, 5, 'h'), (4, 6, 'v'), (4, 7, 'v')],
         [(1, j, 'p') for j in range(2, 9)] + [(i, 8, 'p') for i in range(2, 7)] + [(3, 6, 'h'), (4, 6, 'h')]]


def muestra(w=270, h=480):
    """Un pedazo de ciudad del tamano de la pantalla, armado como en el juego."""
    from PIL import Image
    T = Image
    m1, m2 = manzana(3, GUIAS[0], True, (34, 78)).imagen(), manzana(8, GUIAS[1], False, (78, 40)).imagen()
    tr, tr2 = tramo(5, 'turquesa').imagen(), tramo(12).imagen()
    x, x2 = cruce(4).imagen(), cruce(9, None, 'rosa').imagen()
    im = Image.new('RGB', (256 * 3, 256 * 3))
    for j in range(3):
        for i in range(3):
            X, Y = i * 256, j * 256
            im.paste((m1, m2)[(i + j) % 2], (X, Y))
            t = (tr, tr2)[(i + j) % 2]
            im.paste(t if j % 2 else t.transpose(T.FLIP_LEFT_RIGHT), (X + MANZANA, Y))
            im.paste((tr2, tr)[(i + j) % 2].transpose(T.TRANSPOSE), (X, Y + MANZANA))
            im.paste((x, x2)[(i + j) % 2], (X + MANZANA, Y + MANZANA))
    return im


if __name__ == '__main__':
    muestra().save(sys.argv[1])
