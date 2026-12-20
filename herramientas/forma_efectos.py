"""Efectos de la Forma Sukuna: aura, entrada, viento, zarpazos, cortes, flecha de fuego, Santuario y botones.

Medidas y anclas: docs/noche-medidas.md. Todo dibujado por medida (sin girar pixel art: cada dirección se
calcula aparte). Colores: aura negra con borde rojo muy oscuro y chispas rojas; cortes en blanco con filo negro
y rojo dentro; fuego en naranjas. Sin transparencias a medias: cada pixel es opaco o vacío.
"""
import math
import random

from PIL import Image

C = {
    'K': '#191622', 'N': '#13111b', 'G1': '#2c2933', 'G2': '#3e3a47', 'G3': '#777c85', 'G4': '#b8b4bc',
    'W': '#fcfbf9', 'RO': '#5c1030', 'RD': '#a01d2b', 'R': '#d62b33', 'R3': '#f04848', 'RC': '#c34d55',
    'O1': '#a8501e', 'O2': '#f09030', 'O3': '#ffd860', 'HU': '#e7dfc7', 'HS': '#ad9e93',
    'g': '#3e3a47', 'h': '#777c85',
}
RGBA = {k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255) for k, v in C.items()}
INV = {}
for _k, _v in RGBA.items():
    INV.setdefault(_v, _k)
APAGA = {'W': 'R3', 'R3': 'R', 'R': 'RD', 'RC': 'RD', 'RD': 'RO', 'RO': 'RO', 'O3': 'O2', 'O2': 'R',
         'O1': 'RO', 'G4': 'G3', 'G3': 'G2', 'G2': 'G1', 'HU': 'HS'}


class L:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))

    def p(s, x, y, c):
        x, y = int(math.floor(x)), int(math.floor(y))
        if 0 <= x < s.w and 0 <= y < s.h:
            s.im.putpixel((x, y), RGBA[c])

    def vacio(s, x, y):
        return not (0 <= x < s.w and 0 <= y < s.h) or s.im.getpixel((x, y))[3] == 0

    def col(s, x, y):
        if not (0 <= x < s.w and 0 <= y < s.h):
            return None
        q = s.im.getpixel((x, y))
        return INV.get(q) if q[3] else None

    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                s.p(x, y, c)

    def linea(s, x0, y0, x1, y1, c):
        x0, y0, x1, y1 = int(round(x0)), int(round(y0)), int(round(x1)), int(round(y1))
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
        e = dx + dy
        while True:
            s.p(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * e
            if e2 >= dy:
                e += dy
                x0 += sx
            if e2 <= dx:
                e += dx
                y0 += sy

    def poli(s, pts, c):
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys)) + 1):
            yc = y + 0.5
            xs = []
            for i in range(len(pts)):
                (ax, ay), (bx, by) = pts[i], pts[(i + 1) % len(pts)]
                if (ay <= yc < by) or (by <= yc < ay):
                    xs.append(ax + (yc - ay) * (bx - ax) / (by - ay))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]):
                for x in range(int(round(a)), int(round(b))):
                    s.p(x, y, c)

    def contorno(s, c='K'):
        marca = [(x, y) for y in range(s.h) for x in range(s.w) if s.vacio(x, y) and any(
            not s.vacio(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in marca:
            s.p(x, y, c)


def apaga(im, ralo=True, fase=0):
    """Versión que se desvanece: colores un paso más oscuros y, si `ralo`, tramado de cuadritos."""
    sal = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for y in range(im.height):
        for x in range(im.width):
            q = im.getpixel((x, y))
            if not q[3] or (ralo and (x + y + fase) % 2):
                continue
            k = INV.get(q, 'RO')
            sal.putpixel((x, y), RGBA[APAGA.get(k, k)])
    return sal


def sin_sueltos(im):
    sal = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            if im.getpixel((x, y))[3] and not any(
                    0 <= x + a < im.width and 0 <= y + b < im.height and im.getpixel((x + a, y + b))[3]
                    for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b):
                sal.putpixel((x, y), (0, 0, 0, 0))
    return sal


def tira(cuadros):
    w, h = cuadros[0].size
    t = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        t.alpha_composite(c, (i * w, 0))
    return t


def hoja(renglones):
    w, h = renglones[0][0].size
    t = Image.new('RGBA', (w * len(renglones[0]), h * len(renglones)), (0, 0, 0, 0))
    for r, fila in enumerate(renglones):
        for k, c in enumerate(fila):
            t.alpha_composite(c, (k * w, r * h))
    return t


# ---------- piezas de dibujo ----------
def tajo(c, x0, y0, x1, y1, ancho, borde='K', medio='R', centro='W', solo_mitad=None):
    """Corte en forma de lente entre dos puntos: filo `borde`, luego `medio`, y `centro` en el alma."""
    ln = math.hypot(x1 - x0, y1 - y0) or 1
    ux, uy = (x1 - x0) / ln, (y1 - y0) / ln
    nx, ny = -uy, ux
    pad = ancho + 2
    for y in range(int(min(y0, y1) - pad), int(max(y0, y1) + pad) + 1):
        for x in range(int(min(x0, x1) - pad), int(max(x0, x1) + pad) + 1):
            px, py = x + 0.5 - x0, y + 0.5 - y0
            t = (px * ux + py * uy) / ln
            if t < 0 or t > 1:
                continue
            d = px * nx + py * ny
            if solo_mitad is not None and d * solo_mitad < 0:
                continue
            w = max(0.55, ancho * math.sin(math.pi * t) ** 0.6)
            if abs(d) > w:
                continue
            f = abs(d) / w
            if ancho < 1.3:
                k = centro
            else:
                k = centro if f < 0.36 else medio if f < 0.72 else borde
            c.p(x, y, k)


def linea_fina(c, x0, y0, x1, y1, luz='W', sombra='K'):
    """Línea fina blanca con su filo negro a un lado (el corte recién hecho)."""
    ln = math.hypot(x1 - x0, y1 - y0) or 1
    nx, ny = -(y1 - y0) / ln, (x1 - x0) / ln
    c.linea(x0 + round(nx), y0 + round(ny), x1 + round(nx), y1 + round(ny), sombra)
    c.linea(x0, y0, x1, y1, luz)


def llama_mascara(w, h, cx, base, ancho, alto, k, lenguas=4, amp=6.0, semilla=1, hueco=0.0):
    """Forma de llama: cuerpo redondeado con lenguas que suben con el cuadro `k`."""
    rnd = random.Random(semilla)
    fases = [rnd.random() * 6.28 for _ in range(3)]
    m = set()
    for x in range(w):
        u = (x + 0.5 - cx) / (ancho / 2)
        if abs(u) >= 1:
            continue
        cuerpo = alto * (1 - u * u) ** 0.55
        leng = amp * max(0.0, math.sin(lenguas * math.pi * u + k * 1.7 + fases[0])) * (1 - abs(u) * 0.5)
        leng += amp * 0.45 * max(0.0, math.sin(lenguas * 2.3 * u - k * 2.3 + fases[1]))
        top = base - cuerpo - leng
        for y in range(h):
            yc = y + 0.5
            if top <= yc <= base:
                m.add((x, y))
        # pie en el suelo: óvalo achatado
        for y in range(int(base) - 2, int(base) + 2):
            if abs(u) < (1 - ((y + 0.5 - base) / 2.2) ** 2) ** 0.5 if abs(y + 0.5 - base) < 2.2 else False:
                m.add((x, y))
    if hueco:
        m = {(x, y) for (x, y) in m if rnd.random() > hueco}
    return m


def pinta_aura(c, m, chispas=True, k=0):
    """Rellena una máscara de aura: borde rojo muy oscuro, tramado gris junto al borde, negro adentro."""
    def prof(x, y):
        for r in range(1, 4):
            if any((x + a, y + b) not in m for a, b in ((r, 0), (-r, 0), (0, r), (0, -r))):
                return r
        return 4
    for (x, y) in m:
        d = prof(x, y)
        if d == 1:
            col = 'RD' if y < c.im.height * 0.5 else 'RO'   # puntas de la llama más vivas
        elif d == 2:
            col = 'G1' if (x + y + k) % 2 else 'K'
        else:
            col = 'K' if (x * 3 + y * 5 + k) % 7 else 'N'
        c.p(x, y, col)
    if chispas:
        rnd = random.Random(77 + k)
        bordes = [(x, y) for (x, y) in m if prof(x, y) == 1]
        for (x, y) in rnd.sample(bordes, min(len(bordes), 4)):   # chispas en grupito
            c.p(x, y, 'R3')
            for a, b in ((0, -1), (1, 0)):
                if (x + a, y + b) in m:
                    c.p(x + a, y + b, 'R')


# ---------- aura ----------
def aura_atras():
    sal = []
    for k in range(4):
        c = L(32, 40)
        m = llama_mascara(32, 40, 16, 38, 28, 26, k, lenguas=3, amp=7, semilla=5)
        pinta_aura(c, m, k=k)
        # dos jirones sueltos que suben
        for j, (x0, y0) in enumerate(((6, 12), (25, 9))):
            y = y0 - (k * 2 + j * 4) % 8
            for dy in range(3):
                c.p(x0 + (dy == 1) * (1 if j else -1), y + dy, 'RO' if dy == 0 else 'K')
        sal.append(c.im)
    return sal


CHISPAS = [(4, 30, 0), (8, 22, 1), (27, 27, 0), (24, 16, 2), (2, 14, 1), (29, 10, 3), (12, 34, 2), (21, 33, 1)]


def aura_frente():
    sal = []
    for k in range(4):
        c = L(32, 40)
        for i, (x, y0, f) in enumerate(CHISPAS):
            y = y0 - ((k + f) % 4) * 4
            if y < 2:
                continue
            xx = x + (1 if (k + i) % 3 == 0 else 0)
            c.p(xx, y + 2, 'RO')
            c.p(xx, y + 1, 'R')
            c.p(xx, y, 'W' if i % 3 == 0 and (k + f) % 4 < 2 else 'R3')
        sal.append(c.im)
    return sal


def entrada():
    pasos = [  # ancho, alto, amp, hueco, chispas
        (16, 8, 4, 0.0), (22, 26, 6, 0.0), (30, 38, 7, 0.0), (32, 40, 8, 0.12), (30, 36, 8, 0.45), (26, 30, 6, 0.8)]
    sal = []
    for k, (an, al, amp, hu) in enumerate(pasos):
        c = L(40, 48)
        m = llama_mascara(40, 48, 20, 46, an, al, k, lenguas=3, amp=amp, semilla=9, hueco=hu)
        pinta_aura(c, m, chispas=False, k=k)
        if k == 2:   # alma roja del estallido
            for y in range(12, 44):
                w = 1 + (y % 5 == 0)
                for dx in range(-w, w + 1):
                    c.p(20 + dx + (1 if (y // 6) % 2 else -1), y, 'R' if abs(dx) else 'R3')
        rnd = random.Random(30 + k)
        for _ in range((0, 4, 8, 10, 12, 8)[k]):
            x, y = rnd.randrange(2, 38), rnd.randrange(2, 44)
            c.p(x, y, 'R3')
            c.p(x, y + 1, 'RD')
        sal.append(sin_sueltos(c.im) if k >= 4 else c.im)
    return sal


def viento():
    sal = []
    for k in range(5):
        c = L(128, 128)
        r = 14 + k * 11.5
        grueso = (5, 6, 6, 5, 4)[k]
        for y in range(128):
            for x in range(128):
                d = math.hypot(x + 0.5 - 64, y + 0.5 - 64)
                dentro = r - d
                if dentro < 0 or dentro > grueso + 6 or d < 10 + k * 3:
                    continue   # centro hueco: el héroe se ve siempre
                a = math.atan2(y + 0.5 - 64, x + 0.5 - 64)
                if dentro < 2:   # orilla clara de 2 px: el viento se ve sobre el suelo oscuro
                    col = 'G4' if math.sin(a * 9 + k) > 0.2 else 'R'
                elif dentro < grueso:
                    col = 'K' if (x + y) % 2 or dentro < 2.5 else 'G1'
                else:   # cola tramada hacia adentro
                    if (x + y) % 2 or (x * 7 + y * 3) % 5 == 0:
                        continue
                    col = 'K'
                if k == 4 and (x + y) % 2:
                    continue
                c.p(x, y, col)
        # rayas de viento que giran
        for i in range(8):
            a0 = i * math.pi / 4 + k * 0.3
            for j in range(10):
                a = a0 + j * 0.035
                rr = r - grueso - 2 - j * 0.15
                if rr > 11 + k * 3:
                    c.p(64 + math.cos(a) * rr, 64 + math.sin(a) * rr, 'G2' if j < 6 else 'G1')
        sal.append(c.im)
    return sal


# ---------- zarpazos ----------
def garra(c, cx, cy, ang, r, desde, hasta, sep=3, tiras=3, apagado=False):
    for y in range(c.h):
        for x in range(c.w):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            rho = math.hypot(dx, dy)
            phi = (math.degrees(math.atan2(dy, dx)) - ang + 540) % 360 - 180
            if not (desde <= phi <= hasta):
                continue
            s = (phi - desde) / max(1, hasta - desde)
            h = 0.45 + 0.75 * math.sin(math.pi * s)
            for i in range(tiras):
                ri = r - i * sep - 0.6 * i * (1 - s)
                if abs(rho - ri) <= h:
                    if apagado:
                        if (x + y) % 2:
                            break
                        col = 'RD' if s > 0.5 else 'RO'
                    else:
                        col = 'W' if s > 0.55 else 'R3' if s > 0.28 else 'RD'
                        if abs(rho - ri) > h - 0.35 and col == 'W':
                            col = 'RC'
                    c.p(x, y, col)
                    break


def zarpazo_arco():
    filas = []
    for r in range(8):
        ang = r * 45
        ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        cx, cy = 16 - ux * 2, 16 - uy * 2
        cuad = []
        for desde, hasta, ap in ((-75, 0, False), (-75, 75, False), (-25, 75, True)):
            c = L(32, 32)
            garra(c, cx, cy, ang, 12.5, desde, hasta, apagado=ap)
            cuad.append(c.im)
        filas.append(cuad)
    return filas


def zarpazo_cruz():
    sal = []
    for k in range(4):
        c = L(40, 40)
        if k == 0:
            tajo(c, 7, 9, 33, 31, 1.0, centro='W')
            linea_fina(c, 33, 9, 7, 31, 'RC', 'RO')
        elif k in (1, 2):
            an = 2.6 if k == 1 else 3.6
            tajo(c, 6, 8, 34, 32, an)
            tajo(c, 34, 8, 6, 32, an)
            if k == 2:
                for i in range(8):
                    a = i * math.pi / 4 + 0.39
                    for j in range(3):
                        c.p(20 + math.cos(a) * (8 + j), 20 + math.sin(a) * (8 + j), 'W' if j == 0 else 'R3')
                c.rect(18, 18, 21, 21, 'W')
        else:
            t = L(40, 40)
            tajo(t, 6, 8, 34, 32, 2.6)
            tajo(t, 34, 8, 6, 32, 2.6)
            c.im = apaga(t.im)
        sal.append(c.im)
    return sal


# ---------- cortes ----------
DESM_ANG = [22, 68, 112, 158]


def desmantelar():
    filas = []
    for a in DESM_ANG:
        ux, uy = math.cos(math.radians(a)), math.sin(math.radians(a))
        x0, y0, x1, y1 = 12 - ux * 10, 12 - uy * 10, 12 + ux * 10, 12 + uy * 10
        cuad = []
        c = L(24, 24)
        linea_fina(c, 12 - ux * 9, 12 - uy * 9, 12 + ux * 9, 12 + uy * 9)
        cuad.append(c.im)
        c = L(24, 24)
        tajo(c, x0, y0, x1, y1, 1.6, medio='W')
        cuad.append(c.im)
        c = L(24, 24)
        tajo(c, x0, y0, x1, y1, 2.8)
        for s in (-1, 1):
            nx, ny = -uy * s, ux * s
            c.p(12 + nx * 5 + ux * 3, 12 + ny * 5 + uy * 3, 'R3')
            c.p(12 + nx * 6 - ux * 2, 12 + ny * 6 - uy * 2, 'R')
        cuad.append(c.im)
        t = L(24, 24)
        tajo(t, x0, y0, x1, y1, 2.0)
        for s in (-1, 1):
            nx, ny = -uy * s, ux * s
            t.p(12 + nx * 7 + ux * 4, 12 + ny * 7 + uy * 4, 'R')
        cuad.append(apaga(t.im))
        filas.append(cuad)
    return filas


def partir():
    sal = []
    c = L(24, 48)
    linea_fina(c, 12, 2, 12, 26)
    sal.append(c.im)
    c = L(24, 48)
    linea_fina(c, 12, 2, 12, 45)
    sal.append(c.im)
    c = L(24, 48)
    tajo(c, 12, 1, 12, 47, 4.2)
    sal.append(c.im)
    c = L(24, 48)
    tajo(c, 10, 1, 10, 47, 3.5, solo_mitad=-1)
    tajo(c, 14, 1, 14, 47, 3.5, solo_mitad=1)
    for x in range(10, 14):
        for y in range(6, 42):
            if (x + y) % 3 == 0:
                c.p(x, y, 'R3')
    rnd = random.Random(4)
    for _ in range(10):
        s = rnd.choice((-1, 1))
        x, y = 12 + s * rnd.randrange(6, 11), rnd.randrange(8, 40)
        c.p(x, y, 'R3')
        c.p(x - s, y, 'R')
    sal.append(c.im)
    t = L(24, 48)
    tajo(t, 12, 2, 12, 46, 3.0)
    sal.append(apaga(t.im))
    return sal


def red_cortes():
    sal = []
    lo, hi = 4, 83
    pos = [4, 30, 57, 83]
    for k in range(5):
        c = L(88, 88)
        if k == 0:
            for p in (lo, hi):
                for i in range(lo, hi + 1):
                    if (i // 4) % 2 == 0:
                        c.p(i, p, 'W')
                        c.p(p, i, 'W')
                        c.p(i, p + (1 if p == lo else -1), 'K')
                        c.p(p + (1 if p == lo else -1), i, 'K')
        elif k == 1:
            for p in pos:
                linea_fina(c, lo, p, hi, p)
                linea_fina(c, p, lo, p, hi)
        elif k in (2, 3):
            an = 2.0 if k == 2 else 2.8
            for p in pos:
                for a, b in zip(pos, pos[1:]):
                    tajo(c, a - 1, p + 0.5, b + 2, p + 0.5, an)
                    tajo(c, p + 0.5, a - 1, p + 0.5, b + 2, an)
            if k == 3:
                for px in pos:
                    for py in pos:
                        c.rect(px - 1, py - 1, px + 1, py + 1, 'W')
                        for a, b in ((2, 2), (-2, 2), (2, -2), (-2, -2)):
                            c.p(px + a, py + b, 'R3')
        else:
            t = L(88, 88)
            for p in pos:
                for a, b in zip(pos, pos[1:]):
                    tajo(t, a, p + 0.5, b + 1, p + 0.5, 1.8)
                    tajo(t, p + 0.5, a, p + 0.5, b + 1, 1.8)
            c.im = apaga(t.im)
        sal.append(c.im)
    return sal


# ---------- fuego ----------
def bola_fuego(c, cx, cy, r):
    for y in range(c.h):
        for x in range(c.w):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if d <= r:
                f = d / r
                c.p(x, y, 'W' if f < 0.3 else 'O3' if f < 0.55 else 'O2' if f < 0.8 else 'R')


CARGA_ARCO = [16, 36, 56, 70, 70, 70]       # cuánto se abre el arco (grados a cada lado) por cuadro


def flecha_carga():
    """8 direcciones × 6 cuadros de 48×48: un arco de fuego se forma desde el centro (4 pasos),
    luego la cuerda se tensa con la flecha puesta y la llama tiembla (2 cuadros)."""
    T, m = 48, 24
    filas = []
    for r in range(8):
        a = math.radians(r * 45)
        ux, uy, nx, ny = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
        R = 14.0
        cx, cy = m - ux * 5, m - uy * 5                      # centro del arco: el arco se abomba hacia adelante
        cuad = []
        for k in range(6):
            c = L(T, T)
            tmax = CARGA_ARCO[k]
            ph = k * 1.7 + r
            # puntas y cuerda
            tip = [(cx + ux * R * math.cos(math.radians(tmax)) + s * nx * R * math.sin(math.radians(tmax)),
                    cy + uy * R * math.cos(math.radians(tmax)) + s * ny * R * math.sin(math.radians(tmax))) for s in (-1, 1)]
            tens = k >= 4
            px_, py_ = (tip[0][0] + tip[1][0]) / 2 - ux * (7 if tens else 0), (tip[0][1] + tip[1][1]) / 2 - uy * (7 if tens else 0)
            if k >= 3:                                        # cuerda de fuego fino
                for t0, t1 in ((tip[0], (px_, py_)), ((px_, py_), tip[1])):
                    c.linea(t0[0], t0[1], t1[0], t1[1], 'O2')
            # el arco: cuerpo de fuego que se adelgaza hacia las puntas
            for y in range(T):
                for x in range(T):
                    dx, dy = x + 0.5 - cx, y + 0.5 - cy
                    rr = math.hypot(dx, dy)
                    th = math.degrees(math.atan2(dx * nx + dy * ny, dx * ux + dy * uy))
                    if abs(th) > tmax:
                        continue
                    q = abs(th) / max(tmax, 1)
                    w = (2.6 if k >= 3 else 2.0) * (1 - 0.55 * q * q) * (1 + 0.15 * math.sin(th * 0.2 + ph))
                    f = abs(rr - R) / w
                    if f > 1:
                        continue
                    col = 'W' if f < 0.3 and q < 0.5 else 'O3' if f < 0.5 else 'O2' if f < 0.8 else 'R'
                    c.p(x, y, col)
            # flecha puesta (cuadros tensos): asta y punta blanca
            if tens:
                hx, hy = cx + ux * (R + 8), cy + uy * (R + 8)
                c.linea(px_, py_, hx - ux * 3, hy - uy * 3, 'O3')
                c.linea(px_ + nx * 0.6, py_ + ny * 0.6, hx - ux * 3 + nx * 0.6, hy - uy * 3 + ny * 0.6, 'O2')
                for y in range(T):
                    for x in range(T):
                        dx, dy = x + 0.5 - hx, y + 0.5 - hy
                        t, d = -(dx * ux + dy * uy), abs(dx * nx + dy * ny)
                        if 0 <= t <= 6 and d <= 3.2 * t / 6:
                            c.p(x, y, 'W' if d < 1.2 * t / 6 + 0.4 else 'O3')
                for j in range(3):                            # plumas de fuego atrás
                    for s2 in (-1, 1):
                        c.p(px_ - ux * j + s2 * nx * (1 + j * 0.6), py_ - uy * j + s2 * ny * (1 + j * 0.6), 'O2' if j < 2 else 'R')
            # lenguas de fuego que suben desde el arco
            rnd = random.Random(r * 13 + k)
            for i in range(3 + k):
                th = math.radians(rnd.uniform(-tmax, tmax))
                bx = cx + ux * R * math.cos(th) + nx * R * math.sin(th)
                by = cy + uy * R * math.cos(th) + ny * R * math.sin(th)
                ln = rnd.uniform(3, 6 + k)
                for q2 in range(int(ln)):
                    lx = bx + math.sin(q2 * 0.9 + ph + i) * 0.8
                    ly = by - 2 - q2
                    if c.vacio(int(lx), int(ly)):
                        c.p(lx, ly, 'O3' if q2 < ln * 0.3 else 'O2' if q2 < ln * 0.7 else 'R')
            # chispas que se juntan hacia el arco mientras se forma
            if k < 4:
                for i in range(6):
                    an = i * math.pi / 3 + k * 0.6
                    dd = R + 8 - k * 1.5
                    c.p(cx + math.cos(an) * dd, cy + math.sin(an) * dd, 'O3' if i % 2 else 'W')
            c.contorno('RD')
            cuad.append(c.im)
        filas.append(cuad)
    return filas


def _lumpy(a, ph, amp1=0.08, amp2=0.05):
    return 1 + amp1 * math.sin(5 * a + ph) + amp2 * math.sin(9 * a + ph * 1.7) + 0.04 * math.sin(14 * a - ph)


def _bola_fuego_grande(c, cx, cy, R, ph, bandas, borde=None, tramado=True):
    """Bola de fuego de borde desigual. bandas: lista (hasta, color) por distancia normalizada (luz arriba-izq)."""
    for y in range(c.h):
        for x in range(c.w):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            a = math.atan2(dy, dx)
            rr = R * _lumpy(a, ph)
            d = math.hypot(dx, dy)
            if d > rr:
                continue
            f = math.hypot(dx + R * 0.18, dy + R * 0.22) / rr
            col = bandas[-1][1]
            for i, (hasta, cc) in enumerate(bandas):
                if f < hasta:
                    col = cc
                    # tramado en la frontera con la banda siguiente
                    if tramado and i + 1 < len(bandas) and f > hasta - 0.05 and (x + y) % 2:
                        col = bandas[i + 1][1]
                    break
            if borde and d > rr - 1.3:
                col = borde
            c.p(x, y, col)


def _humo(c, puffs, k):
    """Bolitas de humo: cuerpo G1, luz G2 arriba-izq, sombra K abajo-der, borde N."""
    pintados = {}
    for (px, py, r) in puffs:
        for y in range(int(py - r - 1), int(py + r + 2)):
            for x in range(int(px - r - 1), int(px + r + 2)):
                d = math.hypot(x + 0.5 - px, y + 0.5 - py)
                if d > r:
                    continue
                luz = ((x + 0.5 - px) + (y + 0.5 - py)) / max(r, 1)
                alto = (y + 0.5 - py) / max(r, 1)
                col = 'G3' if luz < -0.95 else 'G2' if (luz < -0.3 or alto < -0.55) else 'K' if luz > 0.6 else 'G1'
                if col == 'G2' and luz > -0.45 and (x + y + k) % 2:
                    col = 'G1'
                pintados[(x, y)] = col
    for (x, y), col in pintados.items():
        borde = any((x + a, y + b) not in pintados for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        c.p(x, y, 'N' if borde else col)


BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


def _humo_fino(c, puffs, semilla=0, se_va=0.0, brasa=0.0):
    """Humo con volumen, como algodón: cada bolita es media esfera; gana la que queda más al frente,
    así los pliegues salen solos donde una tapa a otra. Luz arriba-izquierda en 4 grises con tramado
    entre tonos, sombra suave (un tono abajo) en los pliegues y contorno oscuro solo abajo/derecha.
    se_va (0–1): se deshace con tramado, primero por las orillas. brasa (0–1): brillo rojizo abajo."""
    rnd = random.Random(semilla)
    bolas = [(px, py, r, rnd.uniform(0, 6.28)) for (px, py, r) in puffs]
    bolas.sort(key=lambda b: b[1])                         # las de abajo quedan al frente
    Lx, Ly, Lz = -0.5, -0.65, 0.57
    info = {}
    for i, (px, py, r, f1) in enumerate(bolas):
        frente = i * 0.6
        for y in range(int(py - r * 1.1 - 1), int(py + r * 1.1 + 2)):
            for x in range(int(px - r * 1.1 - 1), int(px + r * 1.1 + 2)):
                dx, dy = x + 0.5 - px, y + 0.5 - py
                rr = r * (1 + 0.06 * math.sin(5 * math.atan2(dy, dx) + f1))
                d = math.hypot(dx, dy) / rr
                if d > 1:
                    continue
                zz = math.sqrt(max(0.0, 1 - d * d))
                alto = zz * r + frente
                prev = info.get((x, y))
                if prev is None or alto > prev[0]:
                    nx, ny, nz = dx / rr, dy / rr, zz
                    lum = nx * Lx + ny * Ly + nz * Lz
                    pliegue = prev is not None and d > 0.82
                    info[(x, y)] = (alto, lum, pliegue, d)
    if not info:
        return
    ys = [y for (_, y) in info]
    y_top, y_bot = min(ys), max(ys)
    rampa = ['N', 'G1', 'G2', 'G3', 'G4']
    for (x, y), (alto, lum, pliegue, d) in info.items():
        v = (lum + 0.55) * 2.7                             # 0..~4
        v -= 0.5 * (y - y_top) / max(1, y_bot - y_top)     # abajo más oscuro
        if pliegue:
            v -= 1.1
        v += (BAYER4[(y % 4) * 4 + (x % 4)] / 16 - 0.5) * 0.7
        t = max(1, min(4, int(v)))
        col = rampa[t]
        if t == 4 and (x + 2 * y) % 3:                     # la luz más clara, poquita
            col = 'G3'
        if not all((x + a, y + b) in info for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            abajo_der = (x + 1, y) not in info or (x, y + 1) not in info
            col = 'N' if abajo_der else ('G2' if t >= 3 else 'G1')
        if brasa > 0 and col not in ('N',) and t <= 2 and (y - y_top) / max(1, y_bot - y_top) > 1 - brasa * 0.5:
            col = 'RO' if (x + y) % 2 == 0 else 'RD' if t == 2 else col
        if se_va > 0:
            orilla = min(1.0, d)
            if BAYER4[(y % 4) * 4 + (x % 4)] / 16 < se_va * 1.5 - (1 - orilla) * 0.7:
                continue
        c.p(x, y, col)


def flecha_explosion():
    """7 cuadros de 160×160: destello, bola de fuego que crece (radio ~70), estallido, humo que se va."""
    T = 160
    cx = cy = T / 2
    rnd = random.Random(33)
    sal = []
    # chispas/escombros que salen volando (mismos en todos los cuadros, avanzan)
    chispas = [(rnd.random() * 2 * math.pi, rnd.uniform(0.75, 1.05), rnd.choice('WO3O2')) for _ in range(28)]
    puffs0 = []
    for i in range(16):
        a = i * 2 * math.pi / 16 + rnd.uniform(-0.15, 0.15)
        rr = rnd.uniform(0.45, 0.85)
        puffs0.append((a, rr, rnd.uniform(10, 16)))
    for i in range(7):
        puffs0.append((rnd.random() * 2 * math.pi, rnd.uniform(0.0, 0.4), rnd.uniform(12, 17)))
    for k in range(7):
        c = L(T, T)
        ph = k * 0.9
        if k == 0:              # destello: chico y blanquísimo
            _bola_fuego_grande(c, cx, cy, 22, ph, [(0.45, 'W'), (0.75, 'O3'), (1.01, 'O2')])
            for i in range(10):
                a = i * 2 * math.pi / 10 + 0.2
                for t in range(24, 34):
                    c.p(cx + math.cos(a) * t, cy + math.sin(a) * t, 'W' if t < 29 else 'O3')
        elif k == 1:            # bola grande, muy caliente
            _bola_fuego_grande(c, cx, cy, 50, ph, [(0.3, 'W'), (0.55, 'O3'), (0.8, 'O2'), (1.01, 'R')], borde='RD')
        elif k == 2:            # crece al máximo
            _bola_fuego_grande(c, cx, cy, 64, ph, [(0.22, 'W'), (0.5, 'O3'), (0.8, 'O2'), (0.95, 'R'), (1.01, 'RD')], borde='RO')
        elif k == 3:            # llega al borde; el humo empieza a salir por la orilla de arriba
            _bola_fuego_grande(c, cx, cy, 70, ph, [(0.38, 'O3'), (0.74, 'O2'), (0.93, 'R'), (1.01, 'RD')], borde='RO')
            _humo(c, [(cx + math.cos(a) * 70, cy + math.sin(a) * 66 - 2, r * 0.75)
                      for (a, rr, r) in puffs0 if math.sin(a) < -0.35 and rr > 0.6], k)
        elif k == 4:            # el fuego baja y el humo lo rodea
            _bola_fuego_grande(c, cx, cy - 2, 56, ph, [(0.25, 'O3'), (0.55, 'O2'), (0.85, 'R'), (1.01, 'RD')], borde='RO')
            _humo(c, [(cx + math.cos(a) * 70 * max(rr, 0.85), cy + math.sin(a) * 66 * max(rr, 0.85) - 6, r * 1.2)
                      for (a, rr, r) in puffs0 if rr > 0.6] +
                  [(cx + math.cos(a) * 70 * rr, cy + math.sin(a) * 66 * rr - 8, r * 0.95)
                   for (a, rr, r) in puffs0 if rr <= 0.6 and math.sin(a) < 0], k)
        else:                   # 5–6: humo lleno con brasas, y se va
            j = k - 5
            puffs = [(cx + math.cos(a) * 70 * rr * (1 + j * 0.06), cy + math.sin(a) * 66 * rr * (1 + j * 0.06) - 8 - j * 6,
                      r * (1.2 + j * 0.12)) for (a, rr, r) in puffs0]
            _humo(c, puffs, k)
            nf = [8, 3][j]
            for i in range(nf):
                a = i * 2 * math.pi / nf + j
                rr = 0.2 + ((i * 7) % 5) * 0.12
                fx, fy = cx + math.cos(a) * 70 * rr, cy + math.sin(a) * 66 * rr - 8 - j * 4
                rad = [6, 3][j] * (1 + 0.3 * ((i % 3) - 1))
                _bola_fuego_grande(c, fx, fy, rad, ph + i, [(0.35, 'O3'), (0.7, 'O2'), (1.01, 'R')], tramado=False)
            if j == 1:                  # se va: solo quedan jirones en bloques de 2×2, muy abiertos
                c.im = apaga(c.im, ralo=False)
                for y in range(T):
                    for x in range(T):
                        q = c.im.getpixel((x, y))
                        if q[3] and (random.Random((x >> 1) * 977 + (y >> 1) * 31).random() > 0.33 or math.hypot(x + 0.5 - cx, y + 0.5 - cy + 14) < 34):
                            c.im.putpixel((x, y), (0, 0, 0, 0))
        # chispas volando hacia fuera
        if 1 <= k <= 5:
            for i, (a, v, col) in enumerate(chispas):
                dist = (40 + k * 9) * v
                if dist > T / 2 - 3:
                    continue
                x, y = cx + math.cos(a) * dist, cy + math.sin(a) * dist
                if k >= 4 and c.col(int(x), int(y)) in ('G1', 'G2', 'K', 'N'):
                    continue
                cc = {'W': 'W', 'O': 'O3', '2': 'O2', '3': 'O3'}.get(col[0] if col == 'W' else col[-1], 'O2')
                cc = cc if k < 3 else ('O2' if k < 5 else 'R')
                c.p(x, y, cc)
                c.p(x - math.cos(a), y - math.sin(a), 'R' if k < 4 else 'RD')
        sal.append(sin_sueltos(c.im) if k >= 6 else c.im)
    return sal


CW, CH, CB = 190, 320, 284              # columna de fuego: lienzo y altura del suelo (punto de impacto)


def _suelo_fuego(c, rx, ry, ph, bandas, solo=None):
    """Mancha de fuego plana en el suelo, borde desigual. solo='atras'/'frente' pinta media."""
    cx, cy = CW / 2, CB
    for y in range(int(cy - ry - 2), int(cy + ry + 3)):
        if solo == 'atras' and y >= cy:
            continue
        if solo == 'frente' and y < cy:
            continue
        for x in range(int(cx - rx - 3), int(cx + rx + 4)):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            a = math.atan2(dy, dx)
            d = math.hypot(dx, dy) / _lumpy(a, ph, 0.1, 0.06)
            if d > 1:
                continue
            col = bandas[-1][1]
            for hasta, cc in bandas:
                if d < hasta:
                    col = cc
                    break
            c.p(x, y, col)


def _columna(c, alto, w0, wtop, ph, bandas, lenguas=True):
    """Columna de fuego que sale del suelo: ancho w0 abajo a wtop arriba, borde que ondula, franjas que suben."""
    cx = CW / 2
    for y in range(int(CB - alto - 8), CB + 1):
        h = CB - y
        t = max(0.0, h / alto)
        w = w0 + (wtop - w0) * t
        if t > 0.86:                                   # copa redondeada
            w *= math.sqrt(max(0.0, 1 - ((t - 0.86) / 0.2) ** 2))
        w *= 1 + 0.16 * math.sin(h * 0.16 + ph) + 0.08 * math.sin(h * 0.41 - ph * 1.7)
        if w < 0.6:
            continue
        sesgo = 2.5 * math.sin(h * 0.05 + ph * 0.5)
        for x in range(int(cx - w - 3), int(cx + w + 4)):
            dx = x + 0.5 - cx - sesgo
            f = abs(dx) / w
            if f > 1:
                continue
            i = 0
            while i < len(bandas) - 1 and f >= bandas[i][0]:
                i += 1
            ola = (h + ph * 23 + 9 * math.sin(dx * 0.35 + h * 0.07)) % 22
            if i >= 2 and ola < 3:                       # lenguas de calor que suben (solo en lo naranja)
                i -= 1
            elif i == 1 and ola > 19 and (x + y) % 2:
                i = 2
            if t > 0.75 and i == 0:                     # arriba ya no es blanco
                i = 1
            col = bandas[i][1]
            if f > 0.93:
                col = 'RD'
            c.p(x, y, col)
    if lenguas:                                        # lenguas de fuego que salen por los lados
        rnd = random.Random(int(ph * 10))
        for j in range(9):
            h = rnd.uniform(0.1, 0.8) * alto
            s = rnd.choice((-1, 1))
            w = w0 + (wtop - w0) * h / alto
            x0 = cx + s * (w - 1)
            ln = rnd.uniform(6, 13)
            for q in range(int(ln)):
                ww = 2.2 * (1 - q / ln)
                xx = x0 + s * q * 0.7
                yy = CB - h - q * 0.9
                for e in range(-int(ww), int(ww) + 1):
                    c.p(xx, yy + e, 'O2' if abs(e) < ww * 0.5 and q < ln * 0.6 else 'R')


def _humo_col(j, desde, hasta):
    """Bolitas de humo grandes y encimadas que forman una columna que se abre hacia arriba."""
    rnd = random.Random(70)
    sal = []
    h = desde
    while h < hasta:
        t = h / 210
        r = 9 + 7 * t + j * 2 + rnd.uniform(-2, 2)
        for s in (-1, 1):
            if rnd.random() < 0.75:
                sal.append((CW / 2 + s * (r * 0.55 + rnd.uniform(0, 4)) + j * 3 * t, CB - h - j * 6, r * 0.8))
        sal.append((CW / 2 + rnd.uniform(-3, 3), CB - h - j * 6, r))
        h += r * 0.9
    return sal


def _humo_columna(j, desde, hasta, abre=1.0):
    """Bolitas grandes encimadas: columna que se abre hacia arriba y remata en una cabeza más ancha."""
    rnd = random.Random(70 + j)
    sal = []
    h = desde
    lado = 1
    while h < hasta:
        t = h / 270
        r = (11 + 15 * t + j * 2 + rnd.uniform(-1.5, 1.5)) * abre
        x0 = CW / 2 + j * 6 * t + math.sin(h / 45 + j * 2) * 5
        y0 = CB - h - j * 6
        sal.append((x0 + lado * r * 0.6, y0, r * 0.8))
        sal.append((x0 - lado * r * 0.3, y0 - r * 0.35, r))
        lado = -lado
        h += r * 0.95
    t = hasta / 270                                        # cabeza
    R = (22 + j * 3) * abre
    y0 = CB - hasta - j * 6
    for (ox, oy, k) in ((-1.0, 0.2, 0.75), (1.0, 0.25, 0.75), (-0.4, -0.35, 0.8), (0.45, -0.3, 0.8), (0, 0.1, 0.9)):
        sal.append((CW / 2 + j * 6 + ox * R, y0 + oy * R, R * k))
    return sal


def flecha_columna():
    """8 cuadros de 190×300: la columna de fuego sale directa del suelo (sin rayo), arde, se apaga desde
    arriba y queda una columna de humo con volumen que se deshace con tramado. Suelo (impacto) en y=284."""
    sal = []
    rnd = random.Random(41)
    chispas = [(rnd.uniform(-1, 1), rnd.uniform(0.2, 1.0), rnd.choice(('W', 'O3', 'O2'))) for _ in range(40)]
    caliente = [(0.22, 'W'), (0.5, 'O3'), (0.8, 'O2'), (1.01, 'R')]
    suelo_cal = [(0.35, 'W'), (0.6, 'O3'), (0.85, 'O2'), (1.01, 'R')]
    for k in range(8):
        c = L(CW, CH)
        ph = k * 1.3
        if k == 0:            # revienta: destello en el suelo y la columna ya saliendo, ancha
            _suelo_fuego(c, 60, 20, ph, [(0.45, 'W'), (0.75, 'O3'), (1.01, 'O2')], 'atras')
            _columna(c, 110, 40, 34, ph, [(0.4, 'W'), (0.7, 'O3'), (0.9, 'O2'), (1.01, 'R')], lenguas=False)
            _suelo_fuego(c, 60, 20, ph, [(0.45, 'W'), (0.75, 'O3'), (1.01, 'O2')], 'frente')
        elif k == 1:          # anillo plano enorme y la columna sube
            _suelo_fuego(c, 86, 30, ph, suelo_cal, 'atras')
            _columna(c, 200, 38, 30, ph, caliente)
            _suelo_fuego(c, 86, 30, ph, suelo_cal, 'frente')
        elif k in (2, 3, 4):  # columna completa que arde
            rx = [82, 76, 68][k - 2]
            banda_suelo = [(0.3, 'O3'), (0.65, 'O2'), (0.9, 'R'), (1.01, 'RD')]
            _suelo_fuego(c, rx, rx * 0.36, ph, banda_suelo, 'atras')
            _columna(c, [272, 276, 268][k - 2], [40, 38, 36][k - 2], [32, 34, 30][k - 2], ph,
                     caliente if k == 2 else [(0.18, 'W'), (0.48, 'O3'), (0.8, 'O2'), (1.01, 'R')])
            _suelo_fuego(c, rx, rx * 0.36, ph, banda_suelo, 'frente')
        elif k == 5:          # se apaga desde arriba: el humo ya sale por la punta, bolas de fuego que suben
            _suelo_fuego(c, 62, 22, ph, [(0.4, 'O2'), (0.85, 'R'), (1.01, 'RD')], 'atras')
            _humo_fino(c, _humo_columna(0, 150, 244), semilla=5, brasa=0.5)
            _columna(c, 150, 26, 18, ph, [(0.3, 'O3'), (0.7, 'O2'), (1.01, 'R')])
            for i, (yy, r) in enumerate(((CB - 168, 11), (CB - 192, 8), (CB - 214, 6))):
                _bola_fuego_grande(c, CW / 2 + (i - 1) * 5, yy, r, ph + i, [(0.4, 'O3'), (0.75, 'O2'), (1.01, 'R')],
                                   borde='RD', tramado=False)
            _suelo_fuego(c, 62, 22, ph, [(0.4, 'O2'), (0.85, 'R'), (1.01, 'RD')], 'frente')
        elif k == 6:          # columna de humo con brasas abajo
            _humo_fino(c, _humo_columna(1, 24, 240), semilla=6, brasa=0.35, se_va=0.12)
            _suelo_fuego(c, 44, 14, ph, [(0.5, 'O2'), (1.01, 'R')])
            for i in range(5):
                _bola_fuego_grande(c, CW / 2 - 28 + i * 14, CB - 4 - (i % 2) * 6, 6, ph + i,
                                   [(0.4, 'O3'), (0.75, 'O2'), (1.01, 'R')], tramado=False)
        else:                 # el humo se deshace con tramado y quedan brasas sueltas
            _humo_fino(c, _humo_columna(2, 36, 236, 1.08), semilla=7, se_va=0.42)
            for i in range(6):
                c.p(CW / 2 - 24 + i * 10, CB - 2 - (i % 3), 'R' if i % 2 else 'O2')
                c.p(CW / 2 - 24 + i * 10 + 1, CB - 2 - (i % 3), 'RD')
        if 1 <= k <= 5:       # chispas que saltan
            for (u, v, col) in chispas:
                x = CW / 2 + u * (38 + k * 10)
                y = CB - v * (80 + k * 38) + (k * 4) ** 1.2 * (1 - v)
                if 2 < x < CW - 2 and 2 < y < CH - 2:
                    c.p(x, y, col if k < 4 else 'R')
                    c.p(x, y + 1, 'R' if k < 4 else 'RD')
        sal.append(c.im)
    return sal


def flecha():
    filas = []
    for r in range(8):
        a = math.radians(r * 45)
        ux, uy, nx, ny = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
        cuad = []
        for k in range(2):
            c = L(32, 32)
            for y in range(32):
                for x in range(32):
                    px, py = x + 0.5 - 16, y + 0.5 - 16
                    t, d = px * ux + py * uy, abs(px * nx + py * ny)
                    if 4 <= t <= 12:         # punta
                        w = 3.6 * (12 - t) / 8
                    elif -14 <= t < 4:       # cuerpo de fuego que ondula
                        w = 1.3 + 1.1 * max(0.0, math.sin(t * 0.7 + k * 3.1)) * (t + 14) / 18
                    else:
                        continue
                    if d > max(w, 0.5):
                        continue
                    f = d / max(w, 0.5)
                    if t >= 4:
                        col = 'W' if f < 0.4 else 'O3' if f < 0.75 else 'R'
                    else:
                        col = 'O3' if f < 0.3 and t > -6 else 'O2' if f < 0.65 else 'R'
                    c.p(x, y, col)
            for j in range(3):   # brasas detrás
                t = -15 - j * 2 - k
                c.p(16 + ux * t + nx * ((j + k) % 3 - 1) * 2, 16 + uy * t + ny * ((j + k) % 3 - 1) * 2,
                    'O2' if j == 0 else 'R')
            cuad.append(c.im)
        filas.append(cuad)
    return filas


def fuego_suelo():
    sal = []
    for k in range(3):
        c = L(12, 12)
        m = llama_mascara(12, 12, 6, 10, 10, 4, k, lenguas=2, amp=4, semilla=3)
        for (x, y) in m:
            alto = 10 - y
            c.p(x, y, 'R')
        for (x, y) in m:
            if (x + 1, y) in m and (x - 1, y) in m and (x, y - 1) in m:
                c.p(x, y, 'O2')
        for (x, y) in m:
            if all((x + a, y + b) in m for a in (-2, 0, 2) for b in (-2, 0)) and y >= 7:
                c.p(x, y, 'O3')
        sal.append(c.im)
    return sal


# ---------- Santuario ----------
def templo_base():
    """El templo entero (96×80), pies del dibujo en y=78."""
    c = L(96, 80)
    # escalinata de piedra
    for (x0, x1, y0, y1) in ((10, 85, 74, 78), (16, 79, 70, 73), (20, 75, 66, 69)):
        c.rect(x0, y0, x1, y1, 'G1')
        c.rect(x0, y0, x1, y0, 'G2')
        for x in range(x0 + 5, x1, 9):
            c.linea(x, y0 + 1, x + (1 if x % 2 else 0), y1, 'K')
    for x in range(80, 86):     # esquina rota
        for y in range(74, 79):
            if x - 80 > 78 - y:
                c.im.putpixel((x, y), (0, 0, 0, 0))
    # pared del fondo
    c.rect(32, 36, 63, 65, 'G1')
    for x in range(35, 63, 5):
        c.linea(x, 36, x, 65, 'N')
    # boca con dientes
    for y in range(42, 63):
        for x in range(34, 62):
            u, v = (x + 0.5 - 48) / 13, (y + 0.5 - 52) / 9.5
            d = math.hypot(u, v)
            if d <= 1:
                c.p(x, y, 'R3' if d < 0.35 else 'R' if d < 0.65 else 'RD' if d < 0.88 else 'RO')
    for i in range(6):          # dientes de arriba y de abajo
        x = 37 + i * 4
        for j in range(4):
            for dx in range(-(3 - j) // 2, (3 - j + 1) // 2 + 1):
                c.p(x + dx + 1, 43 + j, 'HU' if dx < 1 else 'HS')
                c.p(x + dx + 1, 61 - j, 'HU' if dx < 1 else 'HS')
    for x in range(34, 62):
        if not c.vacio(x, 43) and c.col(x, 42) in ('G1', 'N'):
            c.p(x, 42, 'K')
    # pilares rojos
    for x0 in (24, 64):
        c.rect(x0, 34, x0 + 7, 65, 'RD')
        c.rect(x0 + 1, 34, x0 + 2, 65, 'RC')
        c.rect(x0 + 6, 34, x0 + 7, 65, 'RO')
        for yb in (39, 58):
            c.rect(x0, yb, x0 + 7, yb + 1, 'K')
            c.rect(x0 + 1, yb, x0 + 2, yb, 'G2')
        c.rect(x0 - 2, 62, x0 + 9, 65, 'G2')
        c.rect(x0 - 2, 65, x0 + 9, 65, 'G1')
    c.linea(27, 44, 26, 50, 'K')   # grieta del pilar
    c.linea(26, 50, 28, 54, 'K')
    # techo
    def borde_alero(x):
        return 30 - 7 * (abs(x - 48) / 43) ** 2.6
    for x in range(5, 92):
        top_techo = 15 + 13 * (abs(x - 48) / 43) ** 1.6
        bot = borde_alero(x)
        for y in range(int(min(top_techo, bot - 3)), int(bot) + 1):
            c.p(x, y, 'G1' if (x // 3) % 2 else 'K')
        for y in range(int(bot) + 1, int(bot) + 4):
            c.p(x, y, 'RC' if y == int(bot) + 1 else 'RD')
        c.p(x, int(bot) + 4, 'RO')
        c.p(x, int(min(top_techo, bot - 3)), 'G2')
    for yy in (20, 25):            # filas de tejas
        for x in range(8, 89):
            if not c.vacio(x, yy) and (x + yy) % 4:
                c.p(x, yy, 'G2')
    # cumbrera y cuernos
    c.rect(33, 11, 63, 14, 'G2')
    c.rect(33, 14, 63, 14, 'G1')
    for s, xb in ((-1, 40), (1, 56)):
        for j in range(11):
            x = xb + s * (j * 0.55 + (j / 10) ** 2 * 3)
            y = 11 - j
            for dx in range(0, max(1, 3 - j // 4)):
                c.p(x + s * dx, y, 'HU' if dx == 0 else 'HS')
    for s, xb in ((-1, 6), (1, 90)):   # cuernos de las esquinas
        for j in range(9):
            x = xb + s * (j * 0.35)
            y = 27 - j * 1.4
            c.p(x, y, 'HU')
            c.p(x - s, y + 1, 'HS')
    # pedazo roto del techo (derecha)
    for y in range(14, 27):
        for x in range(70, 86):
            if (x - 70) * 0.9 + (26 - y) * 0.7 > 9 + (x * 7 + y * 3) % 3:
                c.im.putpixel((x, y), (0, 0, 0, 0))
    c.linea(18, 24, 24, 19, 'K')   # grietas
    c.linea(24, 19, 27, 21, 'K')
    # calaveras en la escalinata
    for x0 in (13, 27, 62, 74):
        c.rect(x0, 74, x0 + 4, 77, 'HU')
        c.rect(x0 + 3, 74, x0 + 4, 77, 'HS')
        c.p(x0 + 1, 75, 'K')
        c.p(x0 + 3, 75, 'K')
        c.p(x0 + 2, 77, 'K')
    # ojos de la cumbrera
    c.rect(43, 18, 44, 19, 'K')
    c.rect(52, 18, 53, 19, 'K')
    c.contorno('K')
    return c


def _ojos(c, brilla):
    for x in (43, 52):
        c.p(x, 18, 'W' if brilla else 'R3')
        c.p(x + 1, 18, 'R3' if brilla else 'R')
        c.p(x, 19, 'R')
        c.p(x + 1, 19, 'RD')


def santuario_templo():
    base = templo_base()
    sal = []
    subida = [62, 46, 30, 16, 6, 0]
    rnd = random.Random(12)
    rocas = [(rnd.randrange(4, 92), rnd.randrange(0, 3), rnd.choice((-1, 1))) for _ in range(12)]
    for k in range(8):
        c = L(96, 80)
        off = subida[k] if k < 6 else 0
        for y in range(80):
            ys = y - off
            if 0 <= ys < 80 and y <= 78:
                for x in range(96):
                    q = base.im.getpixel((x, ys))
                    if q[3]:
                        c.im.putpixel((x, y), q)
        if k >= 6 or k == 5:
            _ojos(c, k == 7)
            if k == 7:   # la boca brilla más
                for y in range(44, 61):
                    for x in range(36, 60):
                        q = c.col(x, y)
                        if q in ('RD', 'R'):
                            c.p(x, y, 'R' if q == 'RD' else 'R3')
        if k < 5:
            # grieta roja en el suelo y rocas que saltan
            for x in range(6, 90):
                if (x * 5) % 7 < 5:
                    c.p(x, 78 - (x % 3 == 0), 'R' if (x + k) % 4 else 'R3')
                    c.p(x, 79, 'RO')
            for (x, f, s) in rocas:
                h = (k * 5 + f * 3) % 12
                xx, yy = x + s * k, 76 - h
                c.rect(xx, yy, xx + 1, yy + 1, 'G2')
                c.p(xx + 1, yy + 1, 'K')
        sal.append(c.im)
    return sal


def _ovalo(x, y, cx, cy, rx, ry):
    return math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry)


SRX, SRY = 190, 170                      # tamaño del domo (igual que FORMA.santuario.rx / ry en el juego)
SW, SH = 2 * SRX + 8, 2 * SRY + 4        # lienzo del suelo y la pared
SCX, SCY = SW // 2, SH // 2


def _cicatriz(c, x0, y0, x1, y1, viva):
    """Corte tallado en el suelo: surco negro con labio rojo; si `viva`, brilla un poco al centro."""
    tajo(c, x0, y0, x1, y1, 2.6, borde='N', medio='RO', centro='R' if viva else 'RD')


def santuario_suelo():
    """Suelo oscurecido con decenas de cortes tallados que laten (2 cuadros). Deja libre el templo."""
    sal = []
    rnd = random.Random(21)
    marcas = []
    while len(marcas) < 64:
        a, r = rnd.random() * 2 * math.pi, math.sqrt(rnd.random()) * 0.86
        px, py = SCX + math.cos(a) * SRX * r, SCY + math.sin(a) * SRY * r
        if abs(px - SCX) < 54 and SCY - 92 < py < SCY + 10:      # deja libre el templo y al héroe
            continue
        if any(math.hypot(px - q[0], py - q[1]) < 22 for q in marcas):
            continue
        g = rnd.uniform(0, math.pi)
        lg = rnd.uniform(18, 34)
        marcas.append((px, py, math.cos(g) * lg / 2, math.sin(g) * lg / 2, rnd.random() < 0.5))
    for k in range(2):
        c = L(SW, SH)
        for y in range(SH):
            for x in range(SW):
                d = _ovalo(x, y, SCX, SCY, SRX, SRY)
                if d > 1:
                    continue
                if d > 0.95 or (x + y) % 2 == 0 or (d > 0.8 and (x * 3 + y) % 4 == 0):
                    c.p(x, y, 'N')
                elif 0.885 < d < 0.9:                            # anillo fino cerca del borde
                    c.p(x, y, 'RO')
        for (px, py, ux, uy, par) in marcas:
            _cicatriz(c, px - ux, py - uy, px + ux, py + uy, par == (k == 1))
        sal.append(c.im)
    return sal


def santuario_borde():
    """Orilla del dominio (2 cuadros): se funde con el negro de afuera con tramado y lleva cortes rojos que laten."""
    sal = []
    n = 60
    rnd = random.Random(8)
    cortes = [(26 * (1 if i % 2 else -1) + rnd.uniform(-8, 8), rnd.uniform(16, 26)) for i in range(n)]
    for k in range(2):
        c = L(SW, SH)
        for y in range(SH):
            for x in range(SW):
                d = _ovalo(x, y, SCX, SCY, SRX, SRY)
                if d > 1.01 or d < 0.92:
                    continue
                if d > 0.985:
                    c.p(x, y, 'N')
                elif d > 0.96:
                    if (x + y) % 2 == 0:
                        c.p(x, y, 'N')
                elif d > 0.94:
                    if x % 2 == 0 and y % 2 == 0:
                        c.p(x, y, 'N')
                elif (x + 2 * y) % 4 == 0 and x % 2 == 0:
                    c.p(x, y, 'N')
        vueltas = 2000
        for i in range(vueltas):                                 # línea roja de la orilla, a tramos que corren
            a = i * 2 * math.pi / vueltas
            if (i // 26 + k) % 3 == 0:
                continue
            c.p(SCX + math.cos(a) * SRX * 0.975, SCY + math.sin(a) * SRY * 0.975, 'RD')
        for i, (incl, largo) in enumerate(cortes):
            a = (i + 0.5 * k) * 2 * math.pi / n
            px, py = SCX + math.cos(a) * (SRX - 3) * 0.97, SCY + math.sin(a) * (SRY - 3) * 0.97
            g = math.atan2(math.cos(a) * SRY, -math.sin(a) * SRX) + math.radians(incl)
            ux, uy = math.cos(g), math.sin(g)
            x0, y0 = px - ux * largo / 2, py - uy * largo / 2
            x1, y1 = px + ux * largo / 2, py + uy * largo / 2
            x0, y0 = max(1, min(SW - 2, x0)), max(1, min(SH - 2, y0))
            x1, y1 = max(1, min(SW - 2, x1)), max(1, min(SH - 2, y1))
            if (i + k) % 3 == 0:
                tajo(c, x0, y0, x1, y1, 2.6, borde='RD', medio='R', centro='R3')
            else:
                tajo(c, x0, y0, x1, y1, 2.0, borde='RO', medio='RD', centro='R')
        sal.append(c.im)
    return sal


# Cierre: domo negro que se levanta desde la orilla y se cierra sobre el héroe, visto desde afuera.
CHD = 140                                  # cuánto sube la cúpula en pantalla
DOW, DOH = SW, 404
CCX, CCY = SW // 2, 229                    # centro de la elipse dentro del cuadro (ancla del juego)
CIERRE_LAT = [16, 34, 52, 68, 82, 90]      # hasta qué altura (grados) va la pared en cada cuadro


def santuario_cierre():
    R = float(SRX)
    cz, sz = SRY / R, CHD / R              # pantalla: y = cz*Y - sz*Z
    nv = math.hypot(sz, cz)
    vy, vz = sz / nv, cz / nv
    A = sz * sz + cz * cz
    sal = []
    for k, lt in enumerate(CIERRE_LAT):
        Lz = math.sin(math.radians(lt)) if lt < 90 else 1.01
        Lr = math.sin(math.radians(max(0, lt - (5 if lt < 50 else 2.2))))
        c = L(DOW, DOH)
        for py in range(DOH):
            for px in range(DOW):
                x, y = px + 0.5 - CCX, py + 0.5 - CCY
                B = 2 * y * sz
                Cq = y * y + cz * cz * x * x - cz * cz * R * R
                disc = B * B - 4 * A * Cq
                if disc < 0:
                    continue
                for cara, Z in ((0, (-B + math.sqrt(disc)) / (2 * A)), (1, (-B - math.sqrt(disc)) / (2 * A))):
                    if Z < 0:
                        continue
                    z = Z / R
                    if z > Lz:
                        continue                    # todavía no hay pared aquí: se ve a través
                    Y = (y + sz * Z) / cz
                    g = 1 - abs((Y / R) * vy + z * vz)
                    if z > Lr and lt < 90:          # filo de la pared que sube: rojo vivo
                        col = 'R3' if z > (Lz + Lr) / 2 else 'R'
                    elif cara == 0:                 # cara de afuera: negro, con brillo rojo en la orilla
                        lon = math.degrees(math.atan2(Y, x)) % 30
                        if g > 0.965:
                            col = 'R'
                        elif g > 0.9:
                            col = 'RD' if (px + py) % 2 == 0 else 'N'
                        elif g > 0.8:
                            col = 'RO' if px % 2 == 0 and py % 2 == 0 else 'N'
                        elif (lon < 1.2 or lon > 28.8) and z < 0.93 and (px + py) % 2 == 0:
                            col = 'RO'                  # meridianos punteados: se lee que es cúpula
                        elif 0.48 < z < 0.5 and (px + py) % 2 == 0:
                            col = 'RO'
                        else:                       # luz arriba-izquierda con tramado: volumen de cúpula
                            luz = -0.45 * x / R + 0.75 * z - 0.25 * Y / R
                            if luz > 0.62 and (px + py) % 2 == 0:
                                col = 'G1'
                            elif luz > 0.5 and px % 2 == 0 and py % 2 == 0:
                                col = 'G1'
                            else:
                                col = 'N'
                    else:                           # pared de atrás vista por dentro: más honda
                        col = 'RO' if (px + py) % 2 == 0 and z < 0.12 else 'K'
                    c.p(px, py, col)
                    break
        if lt >= 90:                                # ya cerrado: grietas rojas que bajan desde la punta
            rnd = random.Random(5)
            ax, ay = CCX, CCY - CHD + 6
            for i in range(7):
                f = math.radians(200 + i * 140 / 6 + rnd.uniform(-8, 8))
                px0, py0 = ax, ay
                for j in range(3):
                    lg = rnd.uniform(28, 46)
                    f2 = f + rnd.uniform(-0.35, 0.35)
                    px1 = px0 + math.cos(f2) * lg * 1.2
                    py1 = py0 - math.sin(f2) * lg * 0.8
                    if c.vacio(int(px1), int(py1)):
                        break
                    tajo(c, px0, py0, px1, py1, 2.4 - j * 0.5, borde='RD', medio='R', centro='R3' if j < 2 else 'R')
                    px0, py0 = px1, py1
        sal.append(c.im)
    return sal


# Domo: media esfera vista desde arriba y un poco de frente. Borde denso, centro limpio (se ve a través).
DHD = 92                                  # cuánto sube la cúpula (pixeles de pantalla)
DRUP = int(math.ceil(math.hypot(SRY, DHD)))
DW, DH = SW, DRUP + SRY + 5
DCX, DCY = DW // 2, DRUP + 2


def santuario_domo():
    R = float(SRX)
    cz, sz = SRY / R, DHD / R             # pantalla: y = cz*Y - sz*Z
    nv = math.hypot(sz, cz)
    vy, vz = sz / nv, cz / nv            # hacia quien mira
    luz = (-0.55, -0.35, 0.76)
    ln = math.sqrt(sum(q * q for q in luz))
    luz = tuple(q / ln for q in luz)
    meridianos = [i * math.pi / 6 + math.pi / 12 for i in range(12)]
    sal = []
    for k in range(4):
        c = L(DW, DH)
        for py in range(DH):
            for px in range(DW):
                x, y = px + 0.5 - DCX, py + 0.5 - DCY
                A = sz * sz + cz * cz
                B = 2 * y * sz
                Cq = y * y + cz * cz * x * x - cz * cz * R * R
                disc = B * B - 4 * A * Cq
                if disc < 0:
                    continue
                Z = (-B + math.sqrt(disc)) / (2 * A)
                if Z < 0:
                    continue
                Y = (y + sz * Z) / cz
                nx, ny, nz = x / R, Y / R, Z / R
                g = 1 - abs(ny * vy + nz * vz)          # 0 de frente, 1 en la orilla
                if g > 0.95:
                    c.p(px, py, ('R3' if g > 0.975 else 'R') if nz > 0.05 else 'RD')
                    continue
                col = None
                if g > 0.84:
                    col = 'RO' if (px + py) % 2 == 0 else None
                    if g > 0.92 and (px + py) % 2 == 1 and (px + k) % 4 == 0:
                        col = 'RD'
                elif g > 0.7:
                    col = 'RO' if px % 2 == 0 and py % 2 == 0 else None
                elif g > 0.56:
                    col = 'RO' if px % 4 == (py // 2) % 4 and py % 2 == 0 else None
                # brillo de vidrio: media luna arriba a la izquierda, pegada a la orilla
                ang = math.degrees(math.atan2(y + DHD * 0.35, x)) % 360
                if 0.62 < g < 0.8 and 198 < ang < 252:
                    medio = 0.66 < g < 0.75 and 210 < ang < 240
                    if medio:
                        col = 'W' if (px + py) % 2 == 0 else 'R3'
                    elif (px + py) % 2 == 0:
                        col = 'R3'
                if col:
                    c.p(px, py, col)

        def pto(X, Y, Z):
            return DCX + X, DCY + cz * Y - sz * Z

        def visible(X, Y, Z):
            return (Y * vy + Z * vz) / R > 0.02

        # paralelos (dos) y meridianos: punteados, con un tramo vivo que va subiendo
        for zl in (0.36, 0.7):
            r = R * math.sqrt(1 - zl * zl)
            n = int(2 * math.pi * r * 1.4)
            for i in range(n):
                f = i * 2 * math.pi / n
                X, Y, Z = r * math.cos(f), r * math.sin(f), zl * R
                if not visible(X, Y, Z):
                    continue
                sx, sy = pto(X, Y, Z)
                vivo = (i * 16 // n + k) % 4 == 0 and math.sin(f) > 0.2
                for e in (0, 1):
                    c.p(sx, sy + e, ('R3' if e == 0 else 'R') if vivo else ('R' if e == 0 else 'RD'))
        for m in meridianos:
            n = int(R * 1.8)
            for i in range(n):
                lat = i * (math.pi / 2) * 0.96 / n
                X, Y, Z = R * math.cos(lat) * math.cos(m), R * math.cos(lat) * math.sin(m), R * math.sin(lat)
                if not visible(X, Y, Z):
                    continue
                sx, sy = pto(X, Y, Z)
                t = i / n
                vivo = (t * 2 - k / 4) % 1 < 0.07
                for e in (0, 1):
                    if vivo:
                        c.p(sx + e, sy, 'W' if e == 0 and t < 0.5 else 'R3')
                    else:
                        c.p(sx + e, sy, ('R' if t < 0.6 else 'RD') if e == 0 else 'RD')
        sal.append(c.im)
    return sal


TAJO_ANG = [-80, -55, -30, -8, 14, 38, 62, 84]


def _tajo_cuadros(T, largo, ancho, ang):
    """4 cuadros de un corte grande y brillante: raya, tajo lleno con chispas, se abre en dos, se afina."""
    ux, uy = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    nx, ny = -uy, ux
    m = T / 2
    x0, y0, x1, y1 = m - ux * largo / 2, m - uy * largo / 2, m + ux * largo / 2, m + uy * largo / 2
    rnd = random.Random(int(ang * 7 + largo))
    chispas = [(rnd.uniform(-0.4, 0.4), rnd.choice((-1, 1)), rnd.uniform(0.5, 1.0), rnd.uniform(-0.6, 0.6))
               for _ in range(10)]

    def chispa(c, t, s, v, inc, dist, col1, col2):
        px, py = m + ux * largo * t, m + uy * largo * t
        dx, dy = nx * s + ux * inc, ny * s + uy * inc
        dl = math.hypot(dx, dy)
        dx, dy = dx / dl, dy / dl
        for j in range(int(3 + 4 * v)):
            q = dist + j
            col = col1 if j < 2 else col2
            for e in (0, 1):
                c.p(px + dx * q - dy * e * 0.7, py + dy * q + dx * e * 0.7, col)

    sal = []
    c = L(T, T)
    tajo(c, x0 + ux * 3, y0 + uy * 3, x1 - ux * 3, y1 - uy * 3, ancho * 0.35, borde='R3', medio='W', centro='W')
    sal.append(c.im)
    c = L(T, T)
    tajo(c, x0, y0, x1, y1, ancho, borde='RD', medio='R3', centro='W')
    for (t, s, v, inc) in chispas:
        chispa(c, t, s, v, inc, ancho + 2, 'W', 'R3')
    sal.append(c.im)
    c = L(T, T)
    for s in (-1, 1):
        o = ancho * 0.45
        tajo(c, x0 + nx * s * o + ux * s * 4, y0 + ny * s * o + uy * s * 4, x1 + nx * s * o + ux * s * 4,
             y1 + ny * s * o + uy * s * 4, ancho * 0.85, borde='RD', medio='R', centro='R3', solo_mitad=s)
    for (t, s, v, inc) in chispas[::2]:
        chispa(c, t, s, v * 0.6, inc, ancho + 7 * v + 3, 'R3', 'R')
    sal.append(c.im)
    t = L(T, T)
    tajo(t, x0 + ux * largo * 0.15, y0 + uy * largo * 0.15, x1 - ux * largo * 0.15, y1 - uy * largo * 0.15,
         ancho * 0.4, borde='RD', medio='R', centro='R')
    sal.append(t.im)
    return sal


def santuario_tajo():
    """8 inclinaciones × 4 cuadros, 96×96, corte de ~84 px."""
    return [_tajo_cuadros(96, 86, 6.0, a) for a in TAJO_ANG]


def santuario_tajo_grande():
    """4 inclinaciones × 4 cuadros, 220×220: el tajo que cruza todo el domo."""
    return [_tajo_cuadros(220, 206, 9.5, a) for a in (-62, -22, 22, 62)]


def santuario_pared():
    sal = []
    n = 52
    rnd = random.Random(8)
    cortes = [(28 * (1 if i % 2 else -1) + rnd.uniform(-6, 6), rnd.uniform(17, 23), 0.985) for i in range(n)]
    vueltas = 1600
    for k in range(4):
        c = L(SW, SH)
        for i in range(vueltas):     # banda del óvalo: dos líneas que corren
            a = i * 2 * math.pi / vueltas
            for rr, col in ((1.0, 'RD'), (0.975, 'RO')):
                if (i // 22 + k * (1 if rr == 1.0 else -1)) % 4 == 0:
                    continue
                c.p(SCX + math.cos(a) * SRX * rr, SCY + math.sin(a) * SRY * rr, col)
        for i, (incl, largo, rr) in enumerate(cortes):
            a = (i + k / 4) * 2 * math.pi / n
            px, py = SCX + math.cos(a) * (SRX - 1) * rr, SCY + math.sin(a) * (SRY - 1) * rr
            g = math.atan2(math.cos(a) * SRY, -math.sin(a) * SRX) + math.radians(incl)
            ux, uy = math.cos(g), math.sin(g)
            brillo = (i * 3 + k) % 4
            x0, y0 = px - ux * largo / 2, py - uy * largo / 2
            x1, y1 = px + ux * largo / 2, py + uy * largo / 2
            x0, y0 = max(1, min(SW - 2, x0)), max(1, min(SH - 2, y0))
            x1, y1 = max(1, min(SW - 2, x1)), max(1, min(SH - 2, y1))
            if brillo == 0:
                tajo(c, x0, y0, x1, y1, 2.6, borde='RD', medio='R', centro='R3')
            elif brillo == 2:
                tajo(c, x0, y0, x1, y1, 2.2, borde='RO', medio='R', centro='R3')
            else:
                tajo(c, x0, y0, x1, y1, 2.0, borde='RO', medio='RD', centro='R')
        sal.append(c.im)
    return sal


RW, RH = int(2 * SRX * 1.11) + 16, int(2 * SRY * 1.11) + 12
RCX, RCY = RW // 2, RH // 2


def santuario_rompe():
    sal = []
    rnd = random.Random(15)
    trozos = [(i * 2 * math.pi / 56 + rnd.random() * 0.15, rnd.uniform(7, 13), rnd.uniform(-40, 40))
              for i in range(56)]
    escalas = [1.0, 1.03, 1.06, 1.08, 1.1, 1.11]
    for k in range(6):
        c = L(RW, RH)
        e = escalas[k]
        if k == 0:
            for y in range(RH):
                for x in range(RW):
                    d = _ovalo(x, y, RCX, RCY, SRX, SRY)
                    if 0.93 <= d <= 1.03:
                        c.p(x, y, 'W' if 0.96 <= d <= 1.0 else 'R3')
                    elif d < 0.93 and (x * 7 + y * 13) % 23 == 0:
                        c.p(x, y, 'R3' if (x + y) % 2 else 'R')
        else:
            for (a, largo, incl) in trozos:
                px, py = RCX + math.cos(a) * SRX * e, RCY + math.sin(a) * SRY * e
                g = math.atan2(math.cos(a) * SRY, -math.sin(a) * SRX) + math.radians(incl)
                ux, uy = math.cos(g), math.sin(g)
                lg = largo * (1.2 - k * 0.15)
                x0, y0, x1, y1 = px - ux * lg / 2, py - uy * lg / 2, px + ux * lg / 2, py + uy * lg / 2
                if k == 1:
                    tajo(c, x0, y0, x1, y1, 2.2, borde='R', medio='R3', centro='W')
                elif k == 2:
                    tajo(c, x0, y0, x1, y1, 1.8, borde='RD', medio='R', centro='R3')
                elif k == 3:
                    tajo(c, x0, y0, x1, y1, 1.6, borde='RD', medio='R3', centro='W')
                elif k == 4:
                    linea_fina(c, x0, y0, x1, y1, 'R3', 'R')
                else:
                    linea_fina(c, x0, y0, x1, y1, 'R', 'RD')
            if k >= 3:
                c.im = apaga(c.im, fase=k) if k >= 4 else c.im
            if k <= 3:
                for i in range(110):
                    a = rnd.random() * 2 * math.pi
                    rr = rnd.uniform(0.2, 0.9)
                    if (k + i) % 2:
                        c.p(RCX + math.cos(a) * SRX * rr, RCY + math.sin(a) * SRY * rr, 'K' if k > 1 else 'RD')
        sal.append(sin_sueltos(c.im) if k >= 4 else c.im)
    return sal


# ---------- botones ----------
def aro(tam, grueso, color, dentro):
    c = L(tam, tam)
    r = tam / 2
    for y in range(tam):
        for x in range(tam):
            d = math.hypot(x + 0.5 - r, y + 0.5 - r)
            if d > r:
                continue
            c.p(x, y, 'K' if d > r - 1.2 else color if d > r - 1.2 - grueso else dentro)
    return c


def _plantilla(c, texto, x0, y0, col):
    for y, f in enumerate(texto.strip('\n').split('\n')):
        for x, ch in enumerate(f):
            if ch != '.':
                c.p(x0 + x, y0 + y, col.get(ch, ch))


DEDO = """
..kkk..
.kaaak.
kaannak
kannnak
kaannak
kaaaaak
kabbbak
kaaaaak
.kaaaak
.kabbbk
.kaaaak
.kaaaak
.kaabak
.krrrk.
..kkk..
"""

TEMPLO_ICONO = """
z..................z
zz................zz
.zkkkkkkkkkkkkkkkkz.
..kmmmmmmmmmmmmmmk..
.kmmmmmmmmmmmmmmmmk.
krrrrrrrrrrrrrrrrrrk
.kkkkkkkkkkkkkkkkkk.
...pp.kkkkkkkk.pp...
...pp.kwkwkwkk.pp...
...pp.koooooook.pp..
...pp.kooooook.pp...
...pp.kkwkwkwk.pp...
...pp.kkkkkkkk.pp...
.kkkkkkkkkkkkkkkkkk.
.kssssssssssssssssk.
"""

OJO_ICONO = """
....kkkkkkk.....
..kkwwwwwwwkk...
.kwwwwrrrwwwwk..
kwwwwrrkrrwwwwk.
.kwwwwrrrwwwwk..
..kkwwwwwwwkk...
....kkkkkkk.....
"""


def _boton(tam, icono, gris):
    if gris:
        c = aro(tam, 1.3 if tam == 24 else 2.2, 'h', 'g')
    else:
        c = aro(tam, 1.3 if tam == 24 else 2.2, 'R', 'RO')
    icono(c, gris)
    return c.im


def _i_desm(c, g):
    tajo(c, 6, 17, 17, 6, 2.4, borde='K', medio='h' if g else 'R', centro='h' if g else 'W')
    linea_fina(c, 9, 19, 19, 9, 'h' if g else 'RC', 'K')


def _i_partir(c, g):
    tajo(c, 12, 4, 12, 20, 3.0, medio='h' if g else 'R', centro='h' if g else 'W')


def _i_flecha(c, g):
    a = math.radians(-45)
    ux, uy, nx, ny = math.cos(a), math.sin(a), -math.sin(a), math.cos(a)
    for y in range(24):
        for x in range(24):
            px, py = x + 0.5 - 12, y + 0.5 - 12
            t, d = px * ux + py * uy, abs(px * nx + py * ny)
            if 2 <= t <= 8:
                w = 3.2 * (8 - t) / 6
            elif -8 <= t < 2:
                w = 1.0 + 0.8 * max(0.0, math.sin(t * 0.9))
            else:
                continue
            if d <= max(w, 0.5):
                f = d / max(w, 0.5)
                col = ('W' if f < 0.45 else 'O3') if t >= 2 else ('O3' if f < 0.35 else 'O2' if f < 0.7 else 'R')
                c.p(x, y, 'h' if g else col)


def _i_red(c, g):
    col = 'h' if g else 'W'
    for p in (7, 12, 17):
        c.linea(6, p, 18, p, col)
        c.linea(p, 6, p, 18, col)
    if not g:
        for p in (7, 12, 17):
            c.p(p + 1, p + 1, 'R3')


def _i_dedos(c, g):
    _plantilla(c, DEDO, 9, 4, {'k': 'K', 'a': 'h' if g else 'HU', 'b': 'g' if g else 'HS', 'r': 'g' if g else 'R', 'n': 'g' if g else 'RC'})


def _i_forma(c, g):
    col = {'k': 'K', 'w': 'h' if g else 'W', 'r': 'g' if g else 'R'}
    _plantilla(c, OJO_ICONO, 10, 11, col)
    for x in range(12, 24):   # tatuaje: dos rayas bajo el ojo
        c.p(x, 20, 'K')
    for x in range(14, 22):
        c.p(x, 22, 'K')
    if not g:
        c.p(15, 13, 'R3')


def _i_santuario(c, g):
    col = {'k': 'K', 'z': 'h' if g else 'HU', 'm': 'g' if g else 'G1', 'r': 'h' if g else 'RD',
           'p': 'h' if g else 'RD', 'w': 'h' if g else 'W', 'o': 'g' if g else 'R', 's': 'g' if g else 'G2'}
    _plantilla(c, TEMPLO_ICONO, 8, 10, col)


def botones():
    h = {}
    for nombre, f in (('desmantelar', _i_desm), ('partir', _i_partir), ('flecha', _i_flecha),
                      ('red', _i_red), ('dedos', _i_dedos)):
        h['boton-' + nombre + '.png'] = tira([_boton(24, f, False), _boton(24, f, True)])
    h['boton-forma.png'] = tira([_boton(36, _i_forma, False), _boton(36, _i_forma, True)])
    h['boton-santuario.png'] = tira([_boton(36, _i_santuario, False), _boton(36, _i_santuario, True)])
    return h


def hojas():
    h = {
        'forma-aura-atras.png': tira(aura_atras()),
        'forma-aura-frente.png': tira(aura_frente()),
        'forma-entrada.png': tira(entrada()),
        'forma-viento.png': tira(viento()),
        'zarpazo-arco.png': hoja(zarpazo_arco()),
        'zarpazo-cruz.png': tira(zarpazo_cruz()),
        'desmantelar.png': hoja(desmantelar()),
        'partir.png': tira(partir()),
        'red-cortes.png': tira(red_cortes()),
        'flecha-carga.png': hoja(flecha_carga()),
        'flecha.png': hoja(flecha()),
        'flecha-explosion.png': tira(flecha_explosion()),
        'flecha-columna.png': tira(flecha_columna()),
        'fuego-suelo.png': tira(fuego_suelo()),
        'santuario-templo.png': tira(santuario_templo()),
        'santuario-suelo.png': tira(santuario_suelo()),
        'santuario-borde.png': tira(santuario_borde()),
        'santuario-cierre.png': tira(santuario_cierre()),
        'santuario-rompe.png': tira(santuario_rompe()),
        'santuario-tajo.png': hoja(santuario_tajo()),
        'santuario-tajo-grande.png': hoja(santuario_tajo_grande()),
    }
    h.update(botones())
    import forma_cinta
    h.update(forma_cinta.hojas())
    return h
