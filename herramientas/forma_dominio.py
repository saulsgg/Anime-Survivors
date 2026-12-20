"""Santuario (dominio) a tamaño de pantalla completa: domo negro que se cierra, charco de sangre que se repite,
montones de cráneos y cicatrices de los cortes que se borran solas.

Medidas iguales a FORMA.santuario en juego/forma.js: rx 220, ry 440, la cúpula sube 187 px en pantalla.
Sin transparencias a medias: cada pixel es opaco o vacío; los degradados van con tramado.
"""
import math
import random

import forma_efectos as fe

L = fe.L
BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


def bayer(x, y):
    return BAYER4[(y % 4) * 4 + x % 4] / 16


# ---------- domo ----------
SRX, SRY, CHD = 220, 440, 187
CCX, CCY = SRX + 4, CHD + SRY + 6            # centro del dominio dentro del cuadro (ancla del juego: 224, 633)
DOW, DOH = 2 * SRX + 8, CCY + SRY + 8        # 448 × 1081
# Cierre visto por el héroe: 16 cuadros recortados a lo que cabe en pantalla (más fluido y ligero).
# 14 cuadros con la pared subiendo (34° → 88°), 1 cerrado y 1 cerrado con el brillo apagándose (pasa a negro).
CIERRE_LAT = [34 + 54 * i / 13 for i in range(14)] + [90, 90]
CRX0, CRY0, CRW, CRH = CCX - 152, CCY - 350, 304, 660   # recorte: centro del dominio en (152, 350)


_INFO = None


def _info_domo():
    """Cada pixel del cuadro grande: (altura z de 0 a 1, luz) de la cara de adelante y de la de atrás."""
    R = float(SRX)
    cz, sz = SRY / R, CHD / R                # pantalla: x = X, y = cz*Y - sz*Z (esfera de radio R)
    A = sz * sz + cz * cz
    global _INFO
    if _INFO is not None:
        return _INFO
    info = {}
    for py in range(DOH):
        y = py + 0.5 - CCY
        for px in range(DOW):
            x = px + 0.5 - CCX
            B = 2 * y * sz
            Cq = y * y + cz * cz * x * x - cz * cz * R * R
            disc = B * B - 4 * A * Cq
            if disc < 0:
                continue
            caras = []
            for Z in ((-B + math.sqrt(disc)) / (2 * A), (-B - math.sqrt(disc)) / (2 * A)):
                if Z >= 0:
                    Y = (y + sz * Z) / cz
                    caras.append((Z / R, -0.45 * x / R + 0.75 * Z / R - 0.25 * Y / R))
                else:
                    caras.append(None)
            info[(px, py)] = caras
    _INFO = info
    return info


def _pinta_domo(info, lt, x0, y0, w, h, apaga=0.0):
    """La cúpula con la pared hasta la latitud lt, en el recorte (x0, y0, w, h). apaga baja el brillo."""
    Lz = math.sin(math.radians(lt)) if lt < 90 else 1.01
    Lr = math.sin(math.radians(max(0, lt - 2.5)))
    Lf = math.sin(math.radians(max(0, lt - 0.8)))
    c = L(w, h)
    for (px, py), caras in info.items():
        if not (x0 <= px < x0 + w and y0 <= py < y0 + h):
            continue
        for cara, q in enumerate(caras):
            if q is None or q[0] > Lz:
                continue
            z, luz = q
            luz -= apaga
            b = bayer(px, py)
            if z > Lf and lt < 90:                     # labio de la pared que sube: 1 px gris
                col = 'G2'
            elif z > Lr and lt < 90:                   # filo: gris muy oscuro
                col = 'G1'
            elif cara == 0:                            # cara de afuera: negra, con brillo tenue arriba a la izquierda
                if luz > 0.8:
                    col = 'G2' if b < 0.25 else 'G1'
                elif luz > 0.7:
                    col = 'G1'
                elif luz > 0.6:
                    col = 'G1' if b < 0.5 else 'N'
                elif luz > 0.5:
                    col = 'G1' if b < 0.25 else 'N'
                else:
                    col = 'N'
            else:                                      # pared de atrás vista por dentro
                col = 'K'
            c.p(px - x0, py - y0, col)
            break
    return c


def santuario_cierre():
    """16 cuadros de 304×660: la cúpula negra sube desde la orilla y se cierra sobre el héroe."""
    info = _info_domo()
    sal = []
    for i, lt in enumerate(CIERRE_LAT):
        sal.append(_pinta_domo(info, lt, CRX0, CRY0, CRW, CRH, apaga=0.12 if i == len(CIERRE_LAT) - 1 else 0).im)
    return sal


def santuario_domo():
    """El domo cerrado completo (448×1081), visto desde la calle: borde gris finito y sombra al pie."""
    info = _info_domo()
    c = _pinta_domo(info, 90, 0, 0, DOW, DOH)
    borde1, borde2 = [], []
    for (px, py) in info:
        if c.vacio(px, py) or c.col(px, py) != 'N':
            continue
        if any((px + dx, py + dy) not in info for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            borde1.append((px, py))
        elif any((px + 2 * dx, py + 2 * dy) not in info for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            if (px + py) % 2 == 0:
                borde2.append((px, py))
    for q in borde1 + borde2:
        c.p(q[0], q[1], 'G1')
    for py in range(CCY, DOH):                         # sombra al pie, sobre la calle (tramado)
        for px in range(DOW):
            if c.vacio(px, py) and fe._ovalo(px, py, CCX, CCY, SRX + 4, SRY + 4) <= 1 and (px + py) % 2 == 0:
                c.p(px, py, 'N')
    return c.im


# ---------- charco de sangre (mosaico que se repite) ----------
T = 192


def _ruido_valor(rnd, cw, ch):
    """Ruido suave que se repite cada T px: rejilla de cw×ch celdas (más anchas que altas = suelo visto de lado)."""
    rej = [[rnd.uniform(-1, 1) for _ in range(cw)] for _ in range(ch)]

    def f(x, y):
        gx, gy = x / T * cw, y / T * ch
        i, j = int(gx), int(gy)
        u, v = gx - i, gy - j
        u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
        a, b = rej[j % ch][i % cw], rej[j % ch][(i + 1) % cw]
        c, d = rej[(j + 1) % ch][i % cw], rej[(j + 1) % ch][(i + 1) % cw]
        return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
    return f


def santuario_charco():
    """4 cuadros de 192×192 que se repiten sin costura: sangre casi negra, ondas que se abren despacio y brillos."""
    rnd = random.Random(31)
    r1, r2, r3 = _ruido_valor(rnd, 5, 8), _ruido_valor(rnd, 10, 16), _ruido_valor(rnd, 20, 32)
    gotas = [(rnd.uniform(0, T), rnd.uniform(0, T), rnd.uniform(0, 1), rnd.uniform(16, 26)) for _ in range(9)]
    brillos = [(rnd.randrange(T), rnd.randrange(T), rnd.randint(2, 4), rnd.randrange(4)) for _ in range(22)]
    base = {}
    for y in range(T):
        for x in range(T):
            base[(x, y)] = (r1(x, y) + 0.5 * r2(x, y) + 0.22 * r3(x, y)) / 1.1
    sal = []
    for k in range(4):
        c = L(T, T)
        for y in range(T):
            for x in range(T):
                n = base[(x, y)]
                b = bayer(x, y)
                if n < -0.32:
                    col = 'N'
                elif n < -0.1:
                    col = 'RO' if b < (n + 0.32) / 0.22 else 'N'
                elif n < 0.5:
                    col = 'RO'
                else:
                    col = 'RD' if b < 0.02 else 'RO'
                c.p(x, y, col)
        # ondas: anillos aplastados (el suelo se ve de lado) que crecen; cuanto más grandes, más ralos
        for (gx, gy, fase, rmax) in gotas:
            for j in (0, 0.5):
                u = (fase + j + k / 4) % 1
                r = 2 + u * rmax
                pasos = int(2 * math.pi * r * 1.2) + 8
                for i in range(pasos):
                    a = 2 * math.pi * i / pasos
                    px, py = int(round(gx + math.cos(a) * r)) % T, int(round(gy + math.sin(a) * r * 0.45)) % T
                    if u > 0.55 and (px + py) % 2:
                        continue
                    if u > 0.8 and (px + py) % 4:
                        continue
                    frente = math.sin(a) > 0
                    cur = c.col(px, py)
                    if cur == 'N':
                        continue
                    else:
                        c.p(px, py, 'RD' if frente or u < 0.3 else 'RO')
        # brillos: rayitas horizontales que se prenden y apagan
        for (bx, by, lg, ph) in brillos:
            if base[(bx, by)] < 0.15 or (k + ph) % 4 == 3:
                continue
            for i in range(lg):
                c.p((bx + i) % T, by, 'RD' if (k + ph) % 4 == 1 and 0 < i < lg - 1 else 'RO')
        sal.append(c.im)
    return sal


# ---------- huesos ----------
# Plantillas: K contorno/huecos, H hueso claro, S hueso sombra, W brillo, D sombra honda, r sangre, R sangre viva.
CRANEO = """
..KKKKK..
.KWHHHHK.
KWHHHHHSK
KHHHHHHSK
KHKKHKKSK
KHKKHKKSK
.KHHKHSK.
.KSHHHSK.
..KHKSK..
...KKK...
"""
CRANEO_LADO = """
..KKKKK..
.KWHHHHK.
KWHHHHHHK
KHHHHHHSK
KHHKKHHSK
KHHKKHSSK
.KHHHHSK.
..KKSHSK.
...KHKSK.
....KKK..
"""
CRANEO_CHICO = """
.KKKK.
KWHHSK
KKHKKK
KHHHSK
.KHSK.
..KK..
"""
TORO = """
K.............K
KHK.........KHK
.KHK.KKKKK.KHK.
..KHKHHHHHKHK..
...KKWHHHHSKK..
....KHHHHHSK...
....KKKHKKKK...
....KKKHKKKK...
.....KHHHSK....
.....KHHHSK....
......KHSK.....
......KSKK.....
.......KK......
"""
COLORES = {'H': 'HS', 'S': 'HD', 'W': 'HU', 'K': 'K', 'D': 'G2'}   # hueso apagado: el héroe resalta más


def _plantilla(c, texto, x0, y0, espejo=False, sangre=0, rnd=None):
    filas = [f for f in texto.strip('\n').split('\n')]
    w = max(len(f) for f in filas)
    for j, f in enumerate(filas):
        for i, ch in enumerate(f):
            if ch == '.':
                continue
            col = COLORES[ch]
            if sangre and ch in 'HS' and rnd.random() < sangre:
                col = 'RD' if rnd.random() < 0.6 else 'RO'
            c.p(x0 + (w - 1 - i if espejo else i), y0 + j, col)
    return w, len(filas)


def _hueso(c, x0, y0, x1, y1):
    """Hueso largo: caña de 2 px (claro arriba, sombra abajo) con nudos en las puntas y contorno."""
    ln = math.hypot(x1 - x0, y1 - y0) or 1
    ux, uy = (x1 - x0) / ln, (y1 - y0) / ln
    t = L(c.w, c.h)
    for i in range(int(ln) + 1):
        px, py = x0 + ux * i, y0 + uy * i
        t.p(px, py, 'HS')
        t.p(px, py + 1, 'HD')
    for (px, py) in ((x0, y0), (x1, y1)):
        for dx, dy, col in ((-1, -1, 'HS'), (0, -1, 'HU'), (-1, 0, 'HS'), (1, 0, 'HS'), (-1, 1, 'HD'), (0, 2, 'HD'),
                            (1, 1, 'HD')):
            t.p(px + dx, py + dy, col)
    _contorno_en(c, t)


def _costillas(c, x0, y0, lado=1):
    """Caja de costillas tirada: columna y 4 costillas curvas."""
    t = L(c.w, c.h)
    for i in range(14):
        t.p(x0 + i * lado, y0, 'HS' if i % 3 else 'HD')
    for k in range(4):
        bx = x0 + (2 + k * 3) * lado
        for j in range(7):
            a = j / 6 * math.pi
            px = bx + int(round(math.sin(a) * 2)) * lado
            t.p(px, y0 - 1 - j * 0.9 if j < 4 else y0 + 1 + (j - 4) * 0.7, 'HS' if j < 4 else 'HD')
    _contorno_en(c, t)


def _contorno_en(c, t):
    """Pega la capa t sobre c con contorno K alrededor (solo por fuera)."""
    for y in range(t.h):
        for x in range(t.w):
            if t.vacio(x, y):
                if any(not t.vacio(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    c.p(x, y, 'K')
    for y in range(t.h):
        for x in range(t.w):
            q = t.col(x, y)
            if q:
                c.p(x, y, q)


def _charco_base(c, cx, cy, rx, ry):
    """Sombra honda bajo el montón, con un borde de onda roja al frente."""
    for y in range(c.h):
        for x in range(c.w):
            d = fe._ovalo(x, y, cx, cy, rx, ry)
            if d <= 0.82:
                c.p(x, y, 'N')
            elif d <= 1:
                if (x + y) % 2 == 0:
                    c.p(x, y, 'N')
                if y > cy and 0.93 < d <= 1:
                    c.p(x, y, 'RD' if (x // 2) % 3 else 'RO')


HW, HH = 56, 40


def santuario_huesos():
    """8 montones distintos para regar por el dominio (56×40, el pie del montón en (28, 30))."""
    sal = []
    rnd = random.Random(44)

    def nuevo(rx, ry):
        c = L(HW, HH)
        _charco_base(c, 28, 31, rx, ry)
        return c

    def craneos(c, lista):
        for (x, y, tipo, esp, sg) in sorted(lista, key=lambda q: q[1]):
            t = L(HW, HH)
            plant = {'f': CRANEO, 'l': CRANEO_LADO, 'c': CRANEO_CHICO, 't': TORO}[tipo]
            _plantilla(t, plant, x, y, esp, sg, rnd)
            for yy in range(HH):
                for xx in range(HW):
                    q = t.col(xx, yy)
                    if q:
                        c.p(xx, yy, q)

    # 0: montaña de cráneos
    c = nuevo(25, 8)
    _hueso(c, 8, 28, 22, 24)
    _hueso(c, 34, 25, 48, 29)
    craneos(c, [(10, 18, 'l', False, 0.1), (24, 8, 'f', False, 0.05), (36, 17, 'l', True, 0.15), (18, 15, 'f', True, 0),
                (29, 14, 'f', False, 0.1), (16, 23, 'c', False, 0.2), (31, 23, 'f', False, 0.12), (21, 21, 'f', True, 0.05)])
    sal.append(c.im)
    # 1: cuatro cráneos y huesos
    c = nuevo(22, 7)
    _hueso(c, 9, 25, 26, 30)
    _hueso(c, 30, 24, 46, 21)
    craneos(c, [(15, 16, 'l', False, 0.1), (26, 13, 'f', True, 0), (33, 19, 'l', True, 0.2), (22, 21, 'f', False, 0.1)])
    sal.append(c.im)
    # 2: un cráneo con dos huesos cruzados
    c = nuevo(15, 5)
    _hueso(c, 16, 26, 38, 32)
    _hueso(c, 17, 33, 37, 25)
    craneos(c, [(23, 20, 'f', False, 0.15)])
    sal.append(c.im)
    # 3: esqueleto tirado (costillas, cráneo y huesos)
    c = nuevo(23, 6)
    _costillas(c, 22, 29, 1)
    _hueso(c, 37, 30, 47, 27)
    _hueso(c, 36, 32, 46, 34)
    craneos(c, [(11, 22, 'l', False, 0.2)])
    sal.append(c.im)
    # 4: cráneo de toro con cuernos
    c = nuevo(17, 5)
    _hueso(c, 9, 32, 20, 30)
    craneos(c, [(21, 17, 't', False, 0.08)])
    sal.append(c.im)
    # 5: huesos regados
    c = nuevo(21, 5)
    for (a, b, d, e) in ((8, 29, 22, 26), (25, 33, 41, 30), (30, 25, 44, 26), (14, 33, 24, 35)):
        _hueso(c, a, b, d, e)
    craneos(c, [(38, 26, 'c', True, 0.1)])
    sal.append(c.im)
    # 6: dos cráneos juntos
    c = nuevo(17, 6)
    craneos(c, [(18, 20, 'l', False, 0.1), (28, 21, 'f', True, 0.2), (23, 25, 'c', False, 0)])
    sal.append(c.im)
    # 7: cráneo medio hundido en la sangre, con su onda
    c = L(HW, HH)
    for i in range(80):
        a = 2 * math.pi * i / 80
        px, py = 28 + math.cos(a) * 13, 30 + math.sin(a) * 4
        if math.sin(a) > -0.3 or i % 2:
            c.p(px, py, 'RD' if math.sin(a) > 0 else 'RO')
    t = L(HW, HH)
    _plantilla(t, CRANEO, 24, 21, False, 0.12, rnd)
    for yy in range(HH):
        for xx in range(HW):
            q = t.col(xx, yy)
            if q and yy <= 28:
                c.p(xx, yy, q)
    for xx in range(23, 34):
        c.p(xx, 29, 'RO')
    sal.append(c.im)
    return sal


# ---------- cicatrices ----------
def santuario_cicatriz():
    """8 inclinaciones (las mismas del tajo) × 4 cuadros de 96×96: surco recién hecho que se va borrando."""
    sal = []
    for ang in fe.TAJO_ANG:
        ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        m, lg = 48, 74
        x0, y0, x1, y1 = m - ux * lg / 2, m - uy * lg / 2, m + ux * lg / 2, m + uy * lg / 2
        fila = []
        for k in range(4):
            c = L(96, 96)
            if k == 0:
                fe.tajo(c, x0, y0, x1, y1, 3.0, borde='N', medio='RD', centro='R')
            elif k == 1:
                fe.tajo(c, x0, y0, x1, y1, 2.6, borde='N', medio='RO', centro='RD')
            elif k == 2:
                t = L(96, 96)
                fe.tajo(t, x0, y0, x1, y1, 2.2, borde='N', medio='RO', centro='RD')
                for y in range(96):
                    for x in range(96):
                        q = t.col(x, y)
                        if q and bayer(x, y) < 0.5:
                            c.p(x, y, q)
            else:
                t = L(96, 96)
                fe.tajo(t, x0, y0, x1, y1, 1.6, borde='N', medio='RO', centro='RO')
                for y in range(96):
                    for x in range(96):
                        q = t.col(x, y)
                        if q and bayer(x, y) < 0.25:
                            c.p(x, y, q)
            fila.append(c.im)
        sal.append(fila)
    return sal


def hojas():
    # El cierre de la cúpula ya no es dibujo: lo pinta el juego en vivo (pintaTinta en juego/forma.js).
    return {
        'santuario-domo.png': santuario_domo(),
        'santuario-charco.png': fe.tira(santuario_charco()),
        'santuario-huesos.png': fe.tira(santuario_huesos()),
        'santuario-cicatriz.png': fe.hoja(santuario_cicatriz()),
    }


if __name__ == '__main__':
    import sys
    sys.path.insert(0, '.')
    out = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
    for nombre, f in (('santuario-charco.png', santuario_charco), ('santuario-huesos.png', santuario_huesos)):
        fe.tira(f()).save(out + '/' + nombre)
    fe.hoja(santuario_cicatriz()).save(out + '/santuario-cicatriz.png')
    if '--domo' in sys.argv:
        fe.tira(santuario_cierre()).save(out + "/santuario-cierre.png")
