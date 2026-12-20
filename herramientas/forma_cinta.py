"""Cinta de la Expansión de dominio: retrato del héroe en Forma Sukuna haciendo la seña y letreros.

Dibujado por medida con polígonos y detalles a mano (sin girar ni escalar pixel art). Colores del héroe.
"""
import math

from PIL import Image

import forma_efectos as fe

H = {
    'K': '#191622', 'N': '#13111b', 'U1': '#2c2933', 'U2': '#3e3a47', 'U3': '#46507a', 'UD': '#312735',
    'P1': '#582c38', 'P2': '#c34d55', 'P3': '#e68079', 'P4': '#fbb3a6',
    'S1': '#c97a62', 'S2': '#e79877', 'S3': '#fcd2a3', 'S4': '#fde6c8',
    'RD': '#a01d2b', 'R': '#d62b33', 'R3': '#f04848', 'RO': '#5c1030', 'W': '#fcfbf9', 'O': '#fcc03a',
    'G4': '#b8b4bc',
}
for k, v in H.items():
    rgba = (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255)
    fe.RGBA.setdefault(k, rgba)
    fe.INV.setdefault(rgba, k)
for k, v in H.items():
    fe.RGBA[k] = (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255)

L = fe.L


def capa(w, h):
    return L(w, h)


def junta(w, h, capas):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for c in capas:
        im.alpha_composite(c.im)
    out = L(w, h)
    out.im = im
    return out


def elipse(c, cx, cy, rx, ry, col):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                c.p(x, y, col)


def dentro(c, x, y):
    return not c.vacio(x, y)


def sombrea(c, f):
    """f(x, y, col) -> nuevo color o None; solo sobre pixeles pintados."""
    pts = [(x, y, c.col(x, y)) for y in range(c.h) for x in range(c.w) if not c.vacio(x, y)]
    for x, y, col in pts:
        n = f(x, y, col)
        if n:
            c.p(x, y, n)


def borde_interno(c, col, lado=(1, 0)):
    """Pinta col en los pixeles pintados cuyo vecino en 'lado' está vacío."""
    dx, dy = lado
    pts = [(x, y) for y in range(c.h) for x in range(c.w) if not c.vacio(x, y) and c.vacio(x + dx, y + dy)]
    for x, y in pts:
        c.p(x, y, col)


# ---------------------------------------------------------------- piezas

def pelo(w, h, cx, cy, r, semilla=3, inclina=-0.35):
    """Pelo en picos hacia arriba y atrás. cx, cy, r: centro y radio de la cabeza."""
    c = capa(w, h)
    import random
    rnd = random.Random(semilla)
    # masa base
    elipse(c, cx, cy - 2, r * 1.02, r * 0.92, 'P3')
    # picos alrededor de arriba
    n = 11
    for i in range(n):
        a = math.pi * (1.08 + 0.84 * i / (n - 1)) + rnd.uniform(-0.05, 0.05)   # de izquierda a derecha por arriba
        largo = r * (0.62 + 0.28 * rnd.random()) * (1.12 if 2 < i < 8 else 0.9)
        b = a + inclina                                              # punta inclinada hacia atrás
        ax = cx + math.cos(a - 0.2) * r * 0.82
        ay = cy + math.sin(a - 0.2) * r * 0.82
        bx = cx + math.cos(a + 0.2) * r * 0.82
        by = cy + math.sin(a + 0.2) * r * 0.82
        tx = cx + math.cos(b) * (r * 0.8 + largo)
        ty = cy + math.sin(b) * (r * 0.8 + largo)
        c.poli([(ax, ay), (tx, ty), (bx, by), (cx, cy)], 'P3')
    # mechones que caen sobre la frente
    for k, (fx, l) in enumerate(((-0.25, 0.42), (0.08, 0.5), (0.4, 0.38), (0.62, 0.3))):
        x0 = cx + fx * r
        c.poli([(x0 - r * 0.16, cy - r * 0.55), (x0 + r * 0.18, cy - r * 0.6), (x0 + r * 0.12 + r * 0.06 * k, cy - r * 0.55 + r * l + r * 0.2)], 'P3')
    # sombra: abajo-izquierda P2, puntas con luz P4 arriba-derecha
    def sh(x, y, col):
        dx, dy = (x - cx) / r, (y - cy) / r
        luz = -dx * 0.45 - dy * 0.9          # luz desde arriba
        if dx < -0.55 or (dy > -0.05 and dx < 0.2):
            return 'P2'
        if luz > 1.25 and (x + y) % 2 == 0:
            return 'P4'
        return None
    sombrea(c, sh)
    # rayas de separación entre picos
    for i in range(n):
        a = math.pi * (1.08 + 0.84 * (i + 0.5) / (n - 1))
        for t in range(int(r * 0.35), int(r * 0.95)):
            x = cx + math.cos(a + inclina * t / r) * t
            y = cy + math.sin(a + inclina * t / r) * t
            if dentro(c, int(x), int(y)) and t > r * 0.55:
                c.p(x, y, 'P2')
    borde_interno(c, 'P4', (0, -1))
    c.contorno('K')
    return c


def cara(w, h, pts, oreja=None):
    c = capa(w, h)
    c.poli(pts, 'S3')
    if oreja:
        ox, oy = oreja
        elipse(c, ox, oy, 4.5, 7, 'S3')
        elipse(c, ox + 1, oy, 2, 4, 'S2')
    return c


def ojo(c, x, y, lado, ancho=9, iris=3):
    """Ojo afilado; lado=+1 mira a la derecha. (x, y) = esquina interior de arriba."""
    # párpado de arriba grueso, cae hacia el lagrimal
    for i in range(ancho + 1):
        yy = y + int(round(i * 0.25)) if lado > 0 else y + int(round((ancho - i) * 0.25))
        c.p(x + i, yy, 'K')
        c.p(x + i, yy + 1, 'K')
    # blanco y el iris rojo
    for i in range(1, ancho):
        yy = y + 2 + (int(round(i * 0.25)) if lado > 0 else int(round((ancho - i) * 0.25)))
        c.p(x + i, yy, 'W')
        if i < ancho - 2:
            c.p(x + i, yy + 1, 'W')
    ix = x + ancho // 2 - 1 + lado
    for a in range(iris):
        for b in range(iris):
            c.p(ix + a, y + 2 + b, 'R')
    c.p(ix + iris // 2, y + 2 + iris // 2, 'K')       # pupila
    c.p(ix + iris - 1, y + 2, 'R3')
    c.p(ix, y + 2, 'W') if iris > 2 else None
    # línea de abajo
    for i in range(2, ancho - 1):
        yy = y + 4 + (int(round(i * 0.25)) if lado > 0 else int(round((ancho - i) * 0.25)))
        c.p(x + i, yy, 'S1')


def ceja(c, x0, y0, x1, y1):
    c.linea(x0, y0, x1, y1, 'K')
    c.linea(x0, y0 + 1, x1, y1 + 1, 'K')


# ---------------------------------------------------------------- retratos

CX = 60


def esp(pts):
    """Lista de la mitad izquierda (de arriba a abajo) -> polígono completo espejado en CX."""
    der = [(2 * CX - x, y) for x, y in reversed(pts)]
    return pts + der


def retrato(dramatico=False):
    """Busto de frente haciendo la seña. dramatico: sombra sobre los ojos y ojos que brillan."""
    W, Hh = 120, 116
    capas = []
    # ---- uniforme
    cu = capa(W, Hh)
    cu.poli(esp([(0, 116), (4, 100), (16, 90), (34, 84), (48, 80)]), 'U1')
    sombrea(cu, lambda x, y, col: 'U2' if x > 66 and y > 84 + (x - 66) * 0.1 else None)
    for x in range(64, 120):
        for y in range(78, 116):
            if not cu.vacio(x, y) and cu.vacio(x, y - 1):
                cu.p(x, y, 'U3')
                break
    cu.poli(esp([(42, 84), (46, 70), (58, 70)]), 'U2')          # cuello alto
    cu.linea(47, 72, 73, 72, 'U3')
    cu.poli(esp([(30, 88), (38, 80), (48, 84), (60, 88)]), 'RD')  # capucha roja
    for x in range(34, 87):
        y = 82 + abs(x - 60) // 9
        if cu.col(x, y) == 'RD':
            cu.p(x, y, 'R')
    cu.contorno('K')
    capas.append(cu)
    # ---- cuello
    cn = capa(W, Hh)
    cn.poli(esp([(51, 60), (52, 78)]), 'S2')
    sombrea(cn, lambda x, y, col: 'S1' if y < 70 and (x + y) % 2 == 0 else None)
    cn.contorno('K')
    capas.append(cn)
    # ---- orejas
    co = capa(W, Hh)
    for lx in (36, 84):
        elipse(co, lx, 50, 4, 7, 'S3')
        elipse(co, lx + (1 if lx < 60 else -1), 50, 1.6, 4, 'S2')
    co.contorno('K')
    capas.append(co)
    # ---- cara
    cf = capa(W, Hh)
    cf.poli(esp([(46, 22), (39, 32), (38, 46), (40, 56), (45, 64), (52, 71), (57, 74), (60, 75)]), 'S3')
    def shf(x, y, col):
        if x < 44 or (x < 49 and y > 56):
            return 'S2'
        if y > 66 and x < 56:
            return 'S2'
        if x > 79 and y < 58 and (x + y) % 2 == 0:
            return 'S4'
        return None
    sombrea(cf, shf)
    cf.contorno('K')
    capas.append(cf)
    cd = capa(W, Hh)          # detalles de la cara (encima)
    # cejas gruesas en punta hacia el centro
    for lado in (-1, 1):
        xs = [(43, 39), (47, 39), (51, 40), (55, 42), (57, 43)]
        for k in range(len(xs) - 1):
            (ax, ay), (bx, by) = xs[k], xs[k + 1]
            if lado > 0:
                ax, bx = 2 * CX - ax, 2 * CX - bx
            cd.linea(ax, ay, bx, by, 'K')
            cd.linea(ax, ay + 1, bx, by + 1, 'K')
    # ojos
    for lado in (-1, 1):
        def X(x):
            return x if lado < 0 else 2 * CX - x - 1
        # párpado de arriba
        for x, y in ((43, 45), (44, 44), (45, 44), (46, 44), (47, 44), (48, 44), (49, 45), (50, 45), (51, 46), (52, 46), (53, 47), (54, 47)):
            cd.p(X(x), y, 'K')
            cd.p(X(x), y + 1, 'K')
        # blanco
        for x, y0, y1 in ((44, 46, 47), (45, 46, 48), (46, 46, 49), (47, 46, 49), (48, 46, 49), (49, 47, 49), (50, 47, 49), (51, 48, 49), (52, 48, 49)):
            for y in range(y0, y1 + 1):
                cd.p(X(x), y, 'W')
        # iris rojo con pupila rasgada
        for x in range(47, 51):
            for y in range(46, 50):
                cd.p(X(x), y, 'R' if y > 46 else 'RD')
        cd.p(X(48), 47, 'K'); cd.p(X(48), 48, 'K'); cd.p(X(49), 48, 'R3')
        cd.p(X(50), 47, 'W')
        # línea de abajo
        for x in range(45, 53):
            cd.p(X(x), 50, 'S1')
        cd.p(X(43), 46, 'K')
        # segundo par de ojos (marca): línea curva con pestañas debajo
        for x, y in ((45, 53), (46, 54), (47, 54), (48, 54), (49, 54), (50, 54), (51, 53)):
            cd.p(X(x), y, 'K')
        cd.p(X(46), 55, 'K'); cd.p(X(50), 55, 'K')
        # franjas en la mejilla
        for k in range(4):
            cd.p(X(40 + k), 57 + k, 'K')
            cd.p(X(40 + k), 60 + k, 'K')
    # nariz
    cd.linea(61, 48, 62, 56, 'S2')
    cd.p(58, 57, 'S1'); cd.p(62, 57, 'S1'); cd.p(59, 57, 'S2'); cd.p(61, 57, 'S2')
    # sonrisa malvada: boca abierta con dientes y colmillos
    for x in range(48, 73):
        t = (x - 60) / 12
        y = int(round(64 + 1.6 * (1 - t * t))) - (2 if abs(t) > 0.8 else 0)
        cd.p(x, y - 1, 'K')
        if 51 <= x <= 69:
            cd.p(x, y, 'W')
            cd.p(x, y + 1, 'RO' if 54 <= x <= 66 else 'K')
            cd.p(x, y + 2, 'K' if 54 <= x <= 66 else None) if 54 <= x <= 66 else None
    for x in (55, 60, 65):
        cd.p(x, 65, 'G4')
    for x in (52, 68):
        cd.p(x, 66, 'W'); cd.p(x, 67, 'K')
    cd.p(47, 61, 'K'); cd.p(73, 61, 'K')
    capas.append(cd)
    # ---- pelo (encima de la frente)
    capas.append(pelo_frente(W, Hh))
    if dramatico:
        sombra_ojos(capas, W, Hh)
    # ---- manos
    capas.append(sena(W, Hh, CX, 96))
    return junta(W, Hh, capas)


def pelo_frente(W, Hh):
    c = capa(W, Hh)
    zig = [(34, 48), (35, 36), (39, 40), (41, 31), (46, 38), (49, 29), (54, 37), (57, 28), (60, 34),
           (63, 28), (66, 37), (71, 29), (74, 38), (79, 31), (81, 40), (85, 36), (86, 48)]
    arriba = [(87, 30), (82, 17), (72, 9), (60, 7), (48, 9), (38, 17), (33, 30)]
    c.poli(zig + arriba, 'P3')
    picos = [((36, 30), (14, 20), (36, 21)), ((37, 22), (18, 6), (42, 15)), ((42, 15), (30, -2), (50, 10)),
             ((48, 11), (44, -6), (57, 9)), ((55, 9), (60, -8), (64, 9))]
    for a, t, b in picos:
        c.poli([a, t, b], 'P3')
        c.poli([(2 * CX - a[0], a[1]), (2 * CX - t[0] + 3, t[1] + 2), (2 * CX - b[0], b[1])], 'P3')
    def sh(x, y, col):
        if y > 25 and (x < 42 or x > 78):
            return 'P2'
        if y > 30:
            return 'P2'
        if y < 18 and x > 58 and (x + y) % 2 == 0:
            return 'P4'
        return None
    sombrea(c, sh)
    for (ax, ay), (bx, by) in (((50, 26), (46, 8)), ((70, 26), (75, 8)), ((42, 27), (28, 13)), ((78, 27), (92, 13)),
                               ((60, 24), (60, 4)), ((55, 30), (52, 22)), ((65, 30), (68, 22))):
        c.linea(ax, ay, bx, by, 'P2')
    borde_interno(c, 'P4', (0, -1))
    borde_interno(c, 'P1', (0, 1))
    c.contorno('K')
    return c


def sombra_ojos(capas, W, Hh):
    """Sombra dramática: la franja de los ojos se oscurece con tramado y el iris brilla."""
    base = junta(W, Hh, capas)
    c = capa(W, Hh)
    for y in range(34, 53):
        for x in range(36, 85):
            col = base.col(x, y)
            if col in ('S3', 'S2', 'S4'):
                if y < 40 or (y < 47 and (x + y) % 2 == 0) or (y >= 47 and (x + y) % 4 == 0):
                    c.p(x, y, 'S1' if y >= 40 else 'P1')
            elif col == 'W':
                c.p(x, y, 'RO')
            elif col in ('R', 'RD'):
                c.p(x, y, 'R3')
                if base.col(x, y - 1) in ('K',):
                    c.p(x, y - 1, 'R')
    capas.append(c)


def sena(W, Hh, cx, cy):
    """Seña de manos: dedos entrelazados al frente (dos filas de nudillos) y los dos índices
    que suben y se tocan en la punta formando un arco, con hueco oscuro entre ellos."""
    cm = capa(W, Hh)                                         # mangas
    cm.poli([(cx - 46, Hh), (cx - 20, cy + 6), (cx - 10, cy + 12), (cx - 24, Hh)], 'U1')
    cm.poli([(cx + 46, Hh), (cx + 20, cy + 6), (cx + 10, cy + 12), (cx + 24, Hh)], 'U2')
    cm.linea(cx + 21, cy + 7, cx + 44, Hh - 1, 'U3')
    cm.linea(cx - 21, cy + 9, cx - 38, Hh - 1, 'U2')          # pliegue de la manga izquierda
    cm.contorno('K')
    ch = capa(W, Hh)
    # puño de dedos entrelazados: más angosto abajo
    ch.poli([(cx - 12, cy - 3), (cx + 12, cy - 3), (cx + 12, cy + 6), (cx + 8, cy + 13), (cx - 8, cy + 13), (cx - 12, cy + 6)], 'S3')
    for k in range(-3, 4):                                    # fila de arriba: puntas redondas de los dedos
        if k:
            elipse(ch, cx + k * 3.6, cy - 3, 1.9, 2.2, 'S3')
    # índices: suben y se tocan en la punta
    ch.poli([(cx - 7, cy - 3), (cx - 6, cy - 15), (cx - 2, cy - 25), (cx, cy - 26), (cx + 2, cy - 25), (cx + 6, cy - 15), (cx + 7, cy - 3)], 'S3')
    def shm(x, y, col):
        if x < cx - 8 or y > cy + 9:
            return 'S2'
        if x > cx + 3 and y < cy - 4:
            return 'S2'
        return None
    sombrea(ch, shm)
    ch.contorno('K')
    hueco = [(cx - 3, cy - 3), (cx - 2, cy - 13), (cx, cy - 20), (cx + 2, cy - 13), (cx + 3, cy - 3)]
    ch.poli(hueco, 'N')
    ch.linea(cx - 3, cy - 3, cx, cy - 20, 'K')
    ch.linea(cx + 3, cy - 3, cx, cy - 20, 'K')
    # dedos de la mano de enfrente: bandas horizontales que abrazan el puño
    for i, y in enumerate((cy + 1, cy + 5, cy + 9)):
        m = 11 - i * 2
        ch.linea(cx - m, y, cx + m, y, 'S1')
        ch.linea(cx - m + 1, y + 1, cx + m - 2, y + 1, 'S4')
    for k in range(-3, 4):                                    # separaciones y brillo de las puntas de arriba
        if k:
            ch.p(round(cx + k * 3.6), cy - 4, 'S4')
        x = round(cx + k * 3.6 + 1.8)
        if -3 <= k < 3 and abs(x - cx) > 3:
            ch.p(x, cy - 2, 'S1')
    ch.p(cx - 2, cy - 23, 'S4'); ch.p(cx + 2, cy - 23, 'S2')   # uñas de los índices
    return junta(W, Hh, [cm, ch])


# ---------------------------------------------------------------- letras

LETRAS = {
    'E': '11111 10000 10000 11110 10000 10000 11111', 'X': '10001 10001 01010 00100 01010 10001 10001',
    'P': '11110 10001 10001 11110 10000 10000 10000', 'A': '01110 10001 10001 11111 10001 10001 10001',
    'N': '10001 11001 10101 10011 10001 10001 10001', 'S': '01111 10000 10000 01110 00001 00001 11110',
    'I': '111 010 010 010 010 010 111', 'O': '01110 10001 10001 10001 10001 10001 01110',
    'D': '11110 10001 10001 10001 10001 10001 11110', 'M': '10001 11011 10101 10101 10001 10001 10001',
    'T': '11111 00100 00100 00100 00100 00100 00100', 'U': '10001 10001 10001 10001 10001 10001 01110',
    'R': '11110 10001 10001 11110 10100 10010 10001', 'K': '10001 10010 10100 11000 10100 10010 10001',
    ' ': '000 000 000 000 000 000 000',
    'Y': '10001 10001 01010 00100 00100 00100 00100', 'G': '01111 10000 10000 10011 10001 10001 01110',
    'J': '00111 00010 00010 00010 00010 10010 01100', 'L': '10000 10000 10000 10000 10000 10000 11111',
    '1': '010 110 010 010 010 010 111',
}


def ancho_texto(t, e, sep):
    return sum(len(LETRAS[ch].split()[0]) * e + sep for ch in t) - sep


def texto(c, t, x0, y0, e, col, sombra=None, sep=2, acento=None):
    """Escribe t con letras de 5x7 hechas de bloques de e×e. acento: índice de la letra que lleva tilde."""
    x = x0
    for k, ch in enumerate(t):
        filas = LETRAS[ch].split()
        for fy, fila in enumerate(filas):
            for fx, b in enumerate(fila):
                if b == '1':
                    for a in range(e):
                        for bb in range(e):
                            if sombra:
                                c.p(x + fx * e + a + 1, y0 + fy * e + bb + 1, sombra)
        for fy, fila in enumerate(filas):
            for fx, b in enumerate(fila):
                if b == '1':
                    for a in range(e):
                        for bb in range(e):
                            yy = y0 + fy * e + bb
                            cc = col if not (isinstance(col, tuple)) else (col[0] if fy < 4 else col[1])
                            c.p(x + fx * e + a, yy, cc)
        if acento == k:
            w = len(filas[0]) * e
            for a in range(e + 1):
                for bb in range(e):
                    c.p(x + w // 2 + a - 0 + (e - bb), y0 - e - 1 + bb - e // 2, col[0] if isinstance(col, tuple) else col)
        x += len(filas[0]) * e + sep


def letrero():
    W, Hh = 140, 64
    c = capa(W, Hh)
    l1, l2, l3 = 'EXPANSION', 'DE DOMINIO', 'SANTUARIO'
    w1 = ancho_texto(l1, 2, 2)
    texto(c, l1, (W - w1) // 2, 7, 2, ('W', 'G4'), sombra='RD', acento=7)
    w2 = ancho_texto(l2, 2, 2)
    texto(c, l2, (W - w2) // 2, 25, 2, ('W', 'G4'), sombra='RD')
    # raya roja entre líneas
    for x in range(14, W - 14):
        c.p(x, 43, 'RD' if x < 20 or x > W - 21 else 'R')
    w3 = ancho_texto(l3, 1, 3)
    texto(c, l3, (W - w3) // 2, 47, 1, 'R3', sep=3)
    c.contorno('K')
    return c


def forma_nombre():
    W, Hh = 40, 9
    c = capa(W, Hh)
    w = ancho_texto('SUKUNA', 1, 1)
    texto(c, 'SUKUNA', (W - w) // 2, 1, 1, ('W', 'G4'), sep=1)
    c.contorno('K')
    return c



# ---------------------------------------------------------------- versión pixel (la que se usa)
# Personaje chibi de frente, como el del juego, haciendo la seña (mitad izquierda; se espeja).
CHIBI_COL = {'K': 'K', 'd': 'P2', 'b': 'P3', 'c': 'P4', 'e': 'S2', 'f': 'S3', 'g': 'UD', 'h': 'R', 'i': 'W',
             'j': 'RD', 'k': 'U3', 'l': 'U1', 'm': 'U2', 'n': 'O', 'o': 'G4', 'R': 'R3', 'F': 'S4'}
CHIBI = [
"....K....K.",
"...KbK..KbK",
".K.KbbK.Kbb",
".KbKbbbKbbb",
"..Kbbcbbbcb",
"KKbbbbbbbbb",
"Kdbbbbbbbbb",
".Kdbdbbbdbb",
".KdddKdddKd",
"..KdKfKdKff",
"..KefggKfff",
"..KeKiRKfff",
"..KefjKffff",
"..Keeffjfff",
"...KefffKii",
"....KeffKjj",
".....KKeeff",
"....kKjhhhh",
"...kljjhhjj",
"..kllllllll",
"..kllllllKf",
"..kllllllKf",
"..klllllKff",
".klmmmkKfff",
".klmmkmKfef",
".klmkmmKeee",
".klkmmmlKKK",
".klmmlllmmm",
".klmmlmlmml",
".klmmlmmmmn",
"..kllmlmmml",
"...kllmmklm",
"...klmmk.kl",
"...kjjk..kj",
"..koojk..kj",
"..kkkkk..kk",
]


CHIBI_RETOQUE = {(11, 20): 'e', (11, 21): 'e', (11, 22): 'e', (12, 22): 'e', (11, 23): 'e', (11, 24): 'e', (10, 20): 'F',
                 (11, 25): 'e', (8, 23): 'F', (9, 22): 'F'}   # mano derecha en sombra y unión entre las manos


def chibi_sena(e=2):
    filas = [list(r + r[::-1]) for r in CHIBI]
    for (x, y), ch in CHIBI_RETOQUE.items():
        filas[y][x] = ch
    w, h = len(filas[0]), len(filas)
    c = capa(w * e, h * e)
    for y, r in enumerate(filas):
        for x, ch in enumerate(r):
            if ch != '.':
                for a in range(e):
                    for b in range(e):
                        c.p(x * e + a, y * e + b, CHIBI_COL[ch])
    return c


def kanji(t, tam=16):
    """Letras japonesas desde una fuente de pixel de 16 px (sin suavizado), en negrita (+1 a la derecha)."""
    from PIL import ImageFont, ImageDraw
    f = ImageFont.truetype('/usr/share/fonts/opentype/unifont/unifont_jp.otf', tam)
    w = tam * len(t) + len(t) * 2
    im = Image.new('L', (w, tam + 2), 0)
    d = ImageDraw.Draw(im)
    x = 0
    for ch in t:
        d.text((x, 0), ch, font=f, fill=255)
        x += tam + 2
    m = [[im.getpixel((x, y)) > 127 for x in range(w)] for y in range(tam + 2)]
    return [[m[y][x] or (x > 0 and m[y][x - 1]) for x in range(w)] for y in range(tam + 2)]


def letrero_jp():
    m = kanji('領域展開')
    e = 2
    mw = max(x for y in range(len(m)) for x in range(len(m[0])) if m[y][x]) + 1
    W, Hh = mw * e + 8, len(m) * e + 26
    c = capa(W, Hh)
    ox, oy = 3, 2
    for y in range(len(m)):
        for x in range(mw):
            if m[y][x]:
                for a in range(e):
                    for b in range(e):
                        c.p(ox + x * e + a + 2, oy + y * e + b + 2, 'RD')
    for y in range(len(m)):
        for x in range(mw):
            if m[y][x]:
                for a in range(e):
                    for b in range(e):
                        c.p(ox + x * e + a, oy + y * e + b, 'W')
    yl = oy + len(m) * e + 2
    for x in range(6, W - 6):
        c.p(x, yl, 'RD' if x < 14 or x > W - 15 else 'R')
    t = 'SANTUARIO'
    wt = ancho_texto(t, 2, 2)
    texto(c, t, (W - wt) // 2, yl + 4, 2, ('R3', 'R'), sombra='RO')
    c.contorno('K')
    return c

def letrero_romaji(jugador='JUGADOR 1'):
    """RYOIKI / TENKAI grande en dos renglones, SANTUARIO y el nombre del jugador que la lanzó."""
    l1, l2 = 'RYOIKI', 'TENKAI'
    w1, w2 = ancho_texto(l1, 3, 3), ancho_texto(l2, 3, 3)
    wn = ancho_texto('SANTUARIO', 2, 2)
    W = max(w1, w2, wn) + 10
    Hh = 4 + 21 + 4 + 21 + 6 + 14 + 6 + 7 + 3 + 3
    c = capa(W, Hh)
    y = 3
    texto(c, l1, (W - w1) // 2, y, 3, 'W', sombra='RD', sep=3)
    y += 25
    texto(c, l2, (W - w2) // 2, y, 3, 'W', sombra='RD', sep=3)
    y += 26
    for x in range(4, W - 4):
        c.p(x, y, 'RD' if x < 10 or x > W - 11 else 'R')
    y += 5
    texto(c, 'SANTUARIO', (W - wn) // 2, y, 2, 'R3', sombra='RO')
    y += 19
    wj = ancho_texto(jugador, 1, 2)
    texto(c, jugador, (W - wj) // 2, y, 1, 'W', sep=2)
    c.contorno('K')
    return c


def hojas():
    import os
    return {
        'santuario-retrato.png': chibi_sena().im,
        'santuario-letrero.png': letrero_romaji().im,
        'forma-nombre.png': forma_nombre().im,
    }


def ampliar(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


if __name__ == '__main__':
    import sys
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/retrato.png'
    fondo = Image.new('RGBA', (2 * 128, 124), (19, 17, 27, 255))
    fondo.alpha_composite(retrato().im, (4, 4))
    fondo.alpha_composite(retrato(True).im, (132, 4))
    fondo.alpha_composite(letrero().im, (60, 30)) if False else None
    ampliar(fondo, 4).save(out)
    f2 = Image.new('RGBA', (150, 80), (19, 17, 27, 255))
    f2.alpha_composite(letrero().im, (5, 2))
    f2.alpha_composite(forma_nombre().im, (5, 68))
    ampliar(f2, 4).save(out.replace('.png', '-letras.png'))
