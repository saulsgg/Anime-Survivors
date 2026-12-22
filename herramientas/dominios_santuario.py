"""Santuario Malévolo: templo con su reflejo, suelo de sangre, restos y cortes.

Un solo tamaño de pixel, colores en escalón, sin transparencias a medias.
"""
import math
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dominios_vacio import Capa as _Capa, Lienzo as _Lienzo, rgb, ruido, _tira  # noqa: E402
from motor import S as ESC  # noqa: E402

PAL = {'k': '#0b0a18', 'n': '#13111b', 'g': '#241f30', 'G': '#3a3348', 'h': '#5a5068', 'H': '#8a7f94',      # tejas
       'R': '#5c1030', 'r': '#a01d2b', 'q': '#d62b33', 'Q': '#ff6a52', 'O': '#ffb27a',                      # laca
       'i': '#5e4450', 'I': '#a58a86', 'j': '#dcc7b0', 'J': '#fcf4e4',                                       # hueso
       'c': '#4a1428', 'C': '#7a1c34', 'v': '#ff4a3a', 'V': '#ffd9a0'}                                       # carne y brasa


class Capa(_Capa):
    """La misma capa, pero solo cuenta pixeles donde hay dibujo (los lienzos de aqui son grandes)."""

    def pixeles(self):
        caja = self.im.getbbox()
        sale = np.zeros((self.h, self.w), int)
        if not caja:
            return sale
        x0, y0, x1, y1 = caja[0] // ESC, caja[1] // ESC, -(-caja[2] // ESC), -(-caja[3] // ESC)
        a = np.array(self.im.crop((x0 * ESC, y0 * ESC, x1 * ESC, y1 * ESC))).reshape(y1 - y0, ESC, x1 - x0, ESC).transpose(0, 2, 1, 3).reshape(y1 - y0, x1 - x0, ESC * ESC)
        cuenta = np.stack([(a == i).sum(2) for i in range(1, len(self.claves) + 1)], 2)
        sale[y0:y1, x0:x1] = np.where(cuenta.sum(2) >= ESC * ESC * .5, cuenta.argmax(2) + 1, 0)
        return sale


class Lienzo(_Lienzo):
    def pega_capa(self, capa, borde=None):
        px = capa.pixeles()
        ys, xs = np.nonzero(px)
        if borde:
            for y, x in zip(ys, xs):
                for X, Y in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= X < self.w and 0 <= Y < self.h and not px[Y, X]:
                        self.g[Y][X] = borde
        for y, x in zip(ys, xs):
            self.g[y][x] = capa.claves[px[y, x] - 1]


TW, TH = 224, 196
EJE = TW / 2


def tubo(c, pts, r0, r1, q):
    n = len(pts) - 1
    for i in range(n):
        a, b = i / n, (i + 1) / n
        c.tramo(pts[i], pts[i + 1], r0 + (r1 - r0) * a, r0 + (r1 - r0) * b, q)


def arco(p, q, comba, n=14):
    dx, dy = q[0] - p[0], q[1] - p[1]
    l = math.hypot(dx, dy) or 1
    return [(p[0] + dx * i / n + dy / l * comba * math.sin(math.pi * (i / n) ** .8), p[1] + dy * i / n - dx / l * comba * math.sin(math.pi * (i / n) ** .8)) for i in range(n + 1)]


def cuerno(L, p, q, comba, r, anillos=True):
    """Cuerno de toro: sombra abajo, luz arriba y anillos en la base."""
    W, H = L.w, L.h
    pts = arco(p, q, comba)
    c = Capa(W, H, PAL)
    tubo(c, pts, r, .5, 'I')
    s = 1 if pts[1][0] >= pts[0][0] else -1
    tubo(c, [(x - r * .16, y - r * .26 * (1 - i / len(pts))) for i, (x, y) in enumerate(pts)], r * .72, .3, 'j')
    tubo(c, [(x - r * .3, y - r * .5 * (1 - i / len(pts))) for i, (x, y) in enumerate(pts)][:-2], r * .32, .3, 'J')
    if anillos:
        for i in range(0, 7):
            (x, y), (x2, y2) = pts[i], pts[i + 1]
            a = math.atan2(y2 - y, x2 - x) + math.pi / 2
            rr = (r + (.5 - r) * i / 14) * .96
            c.tramo((x + math.cos(a) * rr, y + math.sin(a) * rr), (x - math.cos(a) * rr * .3, y - math.sin(a) * rr * .3), .5, .4, 'i')
    L.pega_capa(c, 'k')


def toro(L, x, y, e, lado=1, cuernos=True, sangre=False):
    """Craneo de toro de tres cuartos. (x, y) = centro de la frente; e = escala; lado = hacia donde mira el hocico."""
    W, H = L.w, L.h

    def P(ps):
        return [(x + lado * a * e, y + b * e) for a, b in ps]
    if cuernos:
        cuerno(L, *P([(-7, -4), (-25, -19)]), 7 * e * lado, 3.6 * e)
        cuerno(L, *P([(8, -5), (27, -21)]), -8 * e * lado, 3.6 * e)
    c = Capa(W, H, PAL)
    c.poli(P([(-10, -6), (-3, -9), (6, -9), (11, -5), (12, 1), (10, 5), (11, 12), (10, 20), (6, 24), (1, 23), (-1, 17), (-5, 7), (-11, 2)]), 'j')
    c.poli(P([(-10, -6), (-3, -9), (6, -9), (10, -6), (3, -5.6), (-4, -4), (-9, -2)]), 'J')
    c.poli(P([(2, -4), (5, -4), (7, 10), (7, 20), (4, 21), (3, 10)]), 'J')
    c.poli(P([(-11, 2), (-5, 7), (-1, 17), (1, 23), (3, 23), (1, 15), (-3, 5), (-8, 0)]), 'I')
    c.poli(P([(9, 6), (11, 12), (10, 20), (6, 24), (4, 24), (8, 18)]), 'I')
    c.poli(P([(-8, -1), (-3, -2), (-1, 2), (-4, 5), (-8, 3)]), 'k')                        # cuencas
    c.poli(P([(8, -2), (11.4, -1), (11, 3), (8.4, 3.4)]), 'k')
    c.poli(P([(2, 17), (4, 14.6), (4.6, 20), (2.6, 21)]), 'k')                             # nariz
    c.poli(P([(6.4, 15), (8, 16.4), (7.4, 20), (6, 20)]), 'k')
    if sangre:
        c.poli(P([(-6, 4), (-4.6, 4), (-4, 12), (-5, 13)]), 'q')
    L.pega_capa(c, 'k')


def craneo(L, x, y, r=5):
    """Craneo humano chico, de frente."""
    c = Capa(L.w, L.h, PAL)
    c.disco(x, y, r, 'j')
    c.poli([(x - r * .6, y + r * .4), (x + r * .6, y + r * .4), (x + r * .5, y + r * 1.4), (x - r * .5, y + r * 1.4)], 'j')
    c.poli([(x + r * .3, y - r), (x + r, y - r * .2), (x + r * .8, y + r * .6), (x + r * .45, y + r * .5)], 'I')
    c.disco(x - r * .3, y - r * .45, r * .36, 'J')
    c.disco(x - r * .42, y + r * .16, r * .3, 'k')
    c.disco(x + r * .42, y + r * .16, r * .3, 'k')
    L.pega_capa(c, 'k')
    for d in (-1, 1):
        L.g[int(min(L.h - 1, y + r * 1.1))][int(max(0, min(L.w - 1, x + d)))] = 'k'


def boca(L, x, y, rx, ry, brasa, dientes=9):
    """Boca abierta con labios de carne y dientes enormes arriba y abajo."""
    W, H = L.w, L.h

    def el(a, b, n=40, x0=x, y0=y):
        return [(x0 + a * math.cos(i / n * 2 * math.pi), y0 + b * math.sin(i / n * 2 * math.pi)) for i in range(n)]
    c = Capa(W, H, PAL)
    c.poli(el(rx + 6, ry + 6), 'C')
    c.poli(el(rx + 5, ry + 4.6, y0=y + 1.6), 'c')
    c.poli(el(rx + 1.6, ry + 1.6), 'R')
    c.poli(el(rx, ry), 'k')
    if brasa:
        k = .62 if brasa == 1 else .7
        c.poli(el(rx * k, ry * k * .8, y0=y + ry * .24), 'R')
        c.poli(el(rx * k * .62, ry * k * .5, y0=y + ry * .34), 'r')
        if brasa == 2:
            c.poli(el(rx * k * .36, ry * k * .26, y0=y + ry * .42), 'v')
    L.pega_capa(c, 'k')
    for arriba in (1, 0):
        for i in range(dientes):
            u = (i + .5) / dientes * 2 - 1
            a = math.asin(u * .96)
            ex, ey = x + math.sin(a) * (rx + .8), (y - math.cos(a) * (ry + .8)) if arriba else (y + math.cos(a) * (ry + .8))
            an = rx * .96 / dientes * (1.06 - .4 * abs(u))
            lg = ry * (.62 if arriba else .4) * (1 - .5 * abs(u)) * (1.12 if i % 2 else .92)
            s = 1 if arriba else -1
            c = Capa(W, H, PAL)
            c.poli([(ex - an, ey), (ex + an, ey), (ex + an * .9, ey + s * lg * .7), (ex + an * .3, ey + s * lg), (ex - an * .5, ey + s * lg), (ex - an * .95, ey + s * lg * .66)], 'j')
            c.poli([(ex - an * .8, ey + s), (ex + an * .1, ey + s), (ex, ey + s * lg * .8), (ex - an * .7, ey + s * lg * .6)], 'J')
            c.poli([(ex + an * .45, ey), (ex + an, ey), (ex + an * .9, ey + s * lg * .7), (ex + an * .3, ey + s * lg)], 'I')
            L.pega_capa(c, 'k')


def tejado(L, y0, y1, a0, a1, alza, alero):
    """Techo de dos aguas con puntas hacia arriba. y0/a0 = cumbrera (alto y medio ancho), y1/a1 = alero."""
    W, H = L.w, L.h

    def lado(k, n=16):                                    # curva de la caida, k = -1 izquierda / 1 derecha
        ps = []
        for i in range(n + 1):
            t = i / n
            ps.append((EJE + k * (a0 + (a1 - a0) * t), y0 + (y1 - y0) * (1 - (1 - t) ** 1.9) - alza * max(0, (t - .72) / .28) ** 1.8))
        return ps
    izq, der = lado(-1), lado(1)
    base = [(EJE + u * a1, y1 - alza * max(0, (abs(u) - .72) / .28) ** 1.8 + alero * (1 - max(0, (abs(u) - .85) / .15))) for u in [1 - 2 * i / 40 for i in range(41)]]
    c = Capa(W, H, PAL)
    c.poli(izq[::-1] + der + base, 'g')
    L.pega_capa(c, 'k')
    m = c.pixeles() > 0
    med = lambda y: a0 + (a1 - a0) * min(1, max(0, 1 - (1 - min(1, max(0, (y - y0) / (y1 - y0)))) ** (1 / 1.9)))
    for y in range(int(y0), int(y1 + 1)):                  # canales de teja que se abren hacia el alero
        for x in range(W):
            if not m[y, x]:
                continue
            u = (x + .5 - EJE) / max(4, med(y))
            f = u * (a1 / 5.2)
            fr = f - math.floor(f)
            q = 'k' if fr < .16 else 'G' if .3 < fr < .62 else 'g'
            if q == 'G' and u < .1 and (y * 2 + int(f) * 3) % 7 < 2:
                q = 'h'
            if q == 'G' and (y + int(math.floor(f)) * 2) % 6 == 0:
                q = 'g'
            L.g[y][x] = q
    # bordes: teja de orilla clara y remate rojo
    for ps in (izq, der):
        c = Capa(W, H, PAL)
        tubo(c, ps, 2.2, 1.8, 'h')
        tubo(c, [(x, y - .8) for x, y in ps], .9, .7, 'H')
        L.pega_capa(c, 'k')
    c = Capa(W, H, PAL)
    tubo(c, base, 2.0, 2.0, 'r')
    tubo(c, [(x, y - .9) for x, y in base], .8, .8, 'Q')
    L.pega_capa(c, 'k')
    n = int(a1 / 5.2)
    for i in range(-n, n + 1):                              # tapas redondas de las tejas
        u = i / (n + .4)
        x, y = EJE + u * a1, y1 - alza * max(0, (abs(u) - .72) / .28) ** 1.8 + alero * .2
        c = Capa(W, H, PAL)
        c.disco(x, y, 2.3, 'h')
        c.disco(x - .4, y - .5, 1.2, 'H')
        L.pega_capa(c, 'k')
    return base


def columna(L, x, y0, y1, r):
    c = Capa(L.w, L.h, PAL)
    c.poli([(x - r, y0), (x + r, y0), (x + r, y1), (x - r, y1)], 'r')
    c.poli([(x - r + 1, y0), (x - r * .2, y0), (x - r * .2, y1), (x - r + 1, y1)], 'q')
    c.poli([(x - r + 2, y0), (x - r + 3.2, y0), (x - r + 3.2, y1), (x - r + 2, y1)], 'Q')
    c.poli([(x + r * .5, y0), (x + r, y0), (x + r, y1), (x + r * .5, y1)], 'R')
    for y in (y0 + 2, y0 + (y1 - y0) * .42):
        c.poli([(x - r - 1, y), (x + r + 1, y), (x + r + 1, y + 4), (x - r - 1, y + 4)], 'g')
        c.poli([(x - r - 1, y), (x + r * .4, y), (x + r * .4, y + 1.2), (x - r - 1, y + 1.2)], 'h')
    L.pega_capa(c, 'k')


def templo(cuadro):
    L = Lienzo(TW, TH, PAL)
    # fondo oscuro entre columnas, con costillas que bajan del techo
    c = Capa(TW, TH, PAL)
    c.poli([(34, 92), (190, 92), (190, 180), (34, 180)], 'n')
    for i in range(-9, 10):
        if abs(i) > 2:
            c.tramo((EJE + i * 8, 92), (EJE + i * 8.6, 116 + (i * i * 5) % 9), 1.5, .4, 'R')
    L.pega_capa(c, 'k')
    # bocas de los lados, a medio salir
    for s in (-1, 1):
        boca(L, EJE + s * 58, 122, 17, 17, 0, 6)
    for s in (-1, 1):
        columna(L, EJE + s * 80, 90, 176, 6)
        columna(L, EJE + s * 40, 90, 176, 6)
    # viga bajo el alero, con puntas de hueso colgando
    c = Capa(TW, TH, PAL)
    c.poli([(22, 88), (202, 88), (198, 98), (26, 98)], 'r')
    c.poli([(22, 88), (202, 88), (201, 90.4), (23, 90.4)], 'Q')
    c.poli([(24, 95), (200, 95), (198, 98), (26, 98)], 'R')
    L.pega_capa(c, 'k')
    for i in range(24):
        x = 27 + i * 7.4
        c = Capa(TW, TH, PAL)
        c.poli([(x, 91), (x + 3.4, 91), (x + 3.4, 94.4), (x, 94.4)], 'k')
        L.pega_capa(c)
    # la boca grande, la entrada
    boca(L, EJE, 128, 29, 30, cuadro + 1, 8)
    # techo de abajo y piso de arriba
    c = Capa(TW, TH, PAL)
    c.poli([(EJE - 44, 42), (EJE + 44, 42), (EJE + 50, 62), (EJE - 50, 62)], 'n')
    c.poli([(EJE - 44, 50), (EJE + 44, 50), (EJE + 44, 54), (EJE - 44, 54)], 'r')
    c.poli([(EJE - 44, 50), (EJE + 44, 50), (EJE + 44, 51.2), (EJE - 44, 51.2)], 'Q')
    for i in range(-5, 6):
        c.poli([(EJE + i * 8 - 1.4, 44), (EJE + i * 8 + 1.4, 44), (EJE + i * 8 + 1.4, 60), (EJE + i * 8 - 1.4, 60)], 'r')
    L.pega_capa(c, 'k')
    tejado(L, 54, 84, 46, 103, 13, 3)
    tejado(L, 22, 44, 26, 62, 9, 2.4)
    # cumbrera con craneo de toro y cuernos enormes (la silueta del anime)
    for s in (-1, 1):
        cuerno(L, (EJE + s * 24, 21), (EJE + s * 47, 1), -11 * s, 5)
        cuerno(L, (EJE + s * 60, 37), (EJE + s * 78, 16), -8 * s, 3.8)
        cuerno(L, (EJE + s * 98, 72), (EJE + s * 110, 46), -8 * s, 4)
    c = Capa(TW, TH, PAL)
    c.poli([(EJE - 29, 17), (EJE + 29, 17), (EJE + 27, 25), (EJE - 27, 25)], 'g')
    c.poli([(EJE - 29, 17), (EJE + 29, 17), (EJE + 28.6, 19.4), (EJE - 28.6, 19.4)], 'H')
    c.poli([(EJE - 28, 22), (EJE + 28, 22), (EJE + 27, 25), (EJE - 27, 25)], 'k')
    L.pega_capa(c, 'k')
    toro(L, EJE - 1, 14, .74, 1, True, True)
    # craneos colgados de las esquinas
    for s in (-1, 1):
        c = Capa(TW, TH, PAL)
        c.tramo((EJE + s * 99, 78), (EJE + s * 97, 112), .6, .6, 'i')
        L.pega_capa(c, 'k')
        for k in range(3):
            craneo(L, EJE + s * (99 - k * .8), 87 + k * 12, 4.2)
    # monton: tierra de huesos, craneos de toro grandes y craneos medio hundidos en la sangre
    c = Capa(TW, TH, PAL)
    c.poli([(4, 196), (8, 184), (22, 172), (44, 164), (70, 166), (90, 172), (134, 172), (154, 166), (180, 164), (202, 172), (216, 184), (220, 196)], 'n')
    c.poli([(20, 190), (34, 178), (60, 172), (88, 178), (100, 190)], 'c')
    c.poli([(124, 190), (136, 178), (164, 172), (190, 178), (204, 190)], 'c')
    L.pega_capa(c, 'k')
    rng = np.random.default_rng(5)
    for i in range(34):                                     # huesos y costillas asomados
        x = 14 + i * 5.9
        y = 190 - 16 * math.sin(math.pi * (x - 10) / 204) + rng.random() * 8
        a = rng.random() * 2.2 - 2.6
        lg = 7 + rng.random() * 7
        c = Capa(TW, TH, PAL)
        c.tramo((x, y), (x + math.cos(a) * lg, y + math.sin(a) * lg), 1.3, .8, 'I')
        c.tramo((x - .4, y - .4), (x + math.cos(a) * lg * .8, y - .4 + math.sin(a) * lg * .8), .6, .5, 'j')
        L.pega_capa(c, 'k')
    for x, y, r in ((34, 170, 4.6), (60, 163, 4.6), (164, 163, 4.6), (190, 170, 4.6), (100, 176, 5), (124, 176, 5), (112, 172, 5)):
        craneo(L, x, y, r)
    toro(L, 47, 164, .95, -1)
    toro(L, 177, 164, .95, 1)
    toro(L, 21, 172, .8, -1)
    toro(L, 203, 172, .8, 1)
    toro(L, 82, 166, 1.05, -1, True, True)
    toro(L, 142, 166, 1.05, 1)
    for x, y, r in ((12, 191, 4), (33, 190, 5), (61, 187, 5.4), (69, 193, 4.4), (97, 191, 5), (106, 185, 4.6), (117, 190, 5.6), (129, 193, 4.4), (157, 192, 5), (166, 186, 5), (189, 190, 5), (212, 191, 4)):
        craneo(L, x, y, r)
    for y in range(TH - 3, TH):                             # la orilla se hunde en la sangre
        for x in range(TW):
            if L.g[y][x] and (y == TH - 1 or (x * 3 + y) % 7 < 3):
                L.g[y][x] = 'R' if (x // 3 + y) % 3 else 'r'
    return L.imagen()


def reflejo(im, f):
    """El templo de cabeza en la sangre: tres tonos, renglones que se mueven y se pierde hacia abajo."""
    a = np.array(im)[::-1]
    luz = a[..., :3].astype(int) @ np.array([3, 5, 2]) / 10
    alto = 118
    o = np.zeros((alto, TW, 4), np.uint8)
    tonos = [rgb('#1a0a18'), rgb('#3a0c20'), rgb('#6a1226'), rgb('#a01d2b')]
    for y in range(alto):
        ys = min(TH - 1, int(y * 1.5))
        d = int(round(math.sin(y * .55 + f * math.pi) * (1 + y / 34) * .9))
        if (y * 7 + f * 3) % 11 == 0 and y > 8:
            continue
        for x in range(TW):
            xs = x + d
            if not (0 <= xs < TW and a[ys, xs, 3]):
                continue
            if y > 60 and ((x + y * 2) % 4 == 0 or (y > 88 and (x + y) % 2)):
                continue
            v = luz[ys, xs]
            k = 0 if v < 40 else 1 if v < 95 else 2 if v < 170 else 3
            if y > 80:
                k = min(k, 2)
            o[y, x] = (*tonos[k], 255)
    return Image.fromarray(o)


SUELO = 640


def suelo():
    """Sangre quieta como espejo: manchas oscuras, vetas de nube reflejadas y brillos largos y acostados. Fijo en el mundo."""
    n = SUELO
    base = ruido(n, n, 5, 8, 11, 4, .5)
    veta = np.abs(ruido(n, n, 4, 9, 12, 5, .55) - .5) * 2
    y, x = np.mgrid[0:n, 0:n]
    bay = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])[y % 4, x % 4] / 16 - .5
    v = base + bay * .035
    im = np.zeros((n, n, 3), np.uint8)
    im[:] = rgb('#1c0a18')
    im[v > .44] = rgb('#2c0c1d')
    im[v > .53] = rgb('#430f22')
    im[v > .63] = rgb('#5c1030')
    fina = veta + bay * .02
    im[(fina < .05) & (base > .47)] = rgb('#5c1030')
    im[(fina < .02) & (base > .53)] = rgb('#7a1226')
    rng = np.random.default_rng(8)
    for _ in range(210):                                    # brillos acostados, como raya de luz en el agua
        cx, cy, lg = rng.integers(0, n), rng.integers(0, n), int(rng.integers(5, 26))
        q = rgb('#7a1226') if rng.random() < .75 else rgb('#a01d2b')
        for i in range(lg):
            if 0 < i < lg - 1 or rng.random() < .5:
                im[cy, (cx + i) % n] = q
        if lg > 14:
            im[(cy + 2) % n, [(cx + k) % n for k in range(4, lg - 5)]] = rgb('#5c1030')
    return Image.fromarray(im)


RW, RH = 72, 48


def resto(k):
    """Restos medio hundidos: craneo de toro, costillar, monton de craneos, cuerno suelto."""
    L = Lienzo(RW, RH, PAL)
    if k in (0, 1):
        toro(L, 36, 24, 1.0, -1 if k else 1, True, k == 1)
        craneo(L, 53 if k else 20, 39, 4.4)
    elif k == 2:                                            # costillar
        c = Capa(RW, RH, PAL)
        tubo(c, arco((10, 38), (62, 34), 6), 2, 1.4, 'I')
        L.pega_capa(c, 'k')
        for i in range(7):
            x = 16 + i * 6.6
            c = Capa(RW, RH, PAL)
            pts = arco((x, 38 - i * .5), (x + 7, 15 + abs(i - 3) * 2.4), 6)
            tubo(c, pts, 1.6, .5, 'I')
            tubo(c, [(a - .5, b - .3) for a, b in pts], .9, .4, 'J')
            L.pega_capa(c, 'k')
    elif k == 3:
        for x, y, r in ((36, 23, 5), (27, 30, 5), (45, 30, 5.2), (18, 38, 5), (36, 34, 5.6), (53, 38, 5), (28, 40, 4.6), (44, 40, 5)):
            craneo(L, x, y, r)
    elif k == 4:                                            # cuerno enorme clavado
        cuerno(L, (26, 40), (50, 6), 13, 5.4)
        craneo(L, 46, 38, 4.6)
    else:
        for x, y, r in ((24, 37, 5), (47, 39, 4.6)):
            craneo(L, x, y, r)
        for a, b in (((30, 41), (43, 33)), ((8, 40), (17, 35))):
            c = Capa(RW, RH, PAL)
            c.tramo(a, b, 1.3, 1.1, 'j')
            for q in (a, b):
                c.disco(q[0], q[1] - 1.2, 1.5, 'J')
                c.disco(q[0] + .6, q[1] + 1.2, 1.5, 'I')
            L.pega_capa(c, 'k')
    for y in range(40, RH):                                 # lo de abajo ya esta dentro de la sangre
        for x in range(RW):
            if L.g[y][x]:
                L.g[y][x] = None if y > 43 or (x + y) % 2 else 'R'
    for y, m in ((43, 26), (45, 18)):                       # anillo de la sangre alrededor
        for x in range(36 - m, 36 + m):
            if (x // 5 + y) % 3 and L.g[y][x] is None:
                L.g[y][x] = 'C'
    return L.imagen()


def corte(lado, f, largo, ancho, ang, sem):
    """Corte limpio. 0 = hilo blanco que cruza, 1 = hoja blanca con filo rojo, 2 = rajada negra con filo rojo, 3 = hilo rojo roto."""
    L = Lienzo(lado, lado, dict(PAL, w='#fcfbf9'))
    m, ca, sa = lado / 2, math.cos(ang), math.sin(ang)

    def hoja(c, l0, l1, a, q):
        n = 12
        arr, aba = [], []
        for i in range(n + 1):
            t = i / n
            d = l0 + (l1 - l0) * t
            g = a * math.sin(math.pi * t) ** .6
            comba = largo * .035 * (1 - (2 * (d / largo)) ** 2)
            arr.append((m + ca * d - sa * (g + comba), m + sa * d + ca * (g + comba)))
            aba.append((m + ca * d + sa * (g - comba), m + sa * d - ca * (g - comba)))
        c.poli(arr + aba[::-1], q)
    h = largo / 2
    c = Capa(lado, lado, L.pal)
    if f == 0:
        hoja(c, -h, h * .5, max(.8, ancho * .4), 'w')
    elif f == 1:
        hoja(c, -h, h, ancho + 1.1, 'q')
        hoja(c, -h * .94, h * .94, ancho, 'w')
    elif f == 2:
        hoja(c, -h, h, ancho * .8 + 1, 'r')
        hoja(c, -h * .9, h * .9, ancho * .8, 'k')
    else:
        hoja(c, -h * .8, h, max(.7, ancho * .35), 'R')
    L.pega_capa(c)
    if f == 1:                                              # astillas de luz junto al filo
        rng = np.random.default_rng(sem)
        for _ in range(int(largo / 14)):
            d, e = (rng.random() - .5) * largo * .8, (ancho + 2.5 + rng.random() * 3) * (1 if rng.random() < .5 else -1)
            x, y = m + ca * d - sa * e, m + sa * d + ca * e
            for i in range(int(rng.integers(2, 5))):
                X, Y = int(x + ca * i), int(y + sa * i)
                if 0 <= X < lado and 0 <= Y < lado:
                    L.g[Y][X] = 'q' if i else 'w'
    if f == 3:
        for y in range(lado):
            for x in range(lado):
                if L.g[y][x] and (x + y) % 5 == 0:
                    L.g[y][x] = None
    return L.imagen()


def salpica(f):
    """La sangre que salta cuando algo sale del charco: gotas en arco y un anillo que se abre."""
    L = Lienzo(44, 34, PAL)
    rng = np.random.default_rng(3)
    u = (f + .6) / 6
    c = Capa(44, 34, PAL)
    for i in range(11):
        vx, vy, r = (i - 5) * 4.2 + rng.random() * 2, 40 + rng.random() * 26, 1.2 + rng.random() * 1.1
        x, y = 22 + vx * u, 29 - vy * u + 58 * u * u
        if y < 31:
            c.disco(x, y, r * (1.15 - u * .6), 'r')
            c.disco(x - .5, y - .5, r * .45 * (1.1 - u * .5), 'q')
    L.pega_capa(c, 'k')
    a = 5 + 16 * u
    for i in range(80):
        t = i / 80 * 2 * math.pi
        if f > 3 and i % 6 < f - 2:
            continue
        x, y = int(round(22 + a * math.cos(t))), int(round(30 + a * .16 * math.sin(t)))
        if L.g[y][x] is None:
            L.g[y][x] = 'q' if f < 3 else 'r'
    return L.imagen()


def tabla(filas):
    w, h = filas[0][0].size
    t = Image.new('RGBA', (w * len(filas[0]), h * len(filas)))
    for j, f in enumerate(filas):
        for i, c in enumerate(f):
            t.paste(c, (i * w, j * h))
    return t


def cortes():
    def dirs(n, lado, largo, ancho, cuadros=4):
        return tabla([[corte(lado, f, largo, ancho, math.pi * (j + .37) / n, j * 7 + lado) for f in range(cuadros)] for j in range(n)])
    return {'corte-chico.png': dirs(8, 48, 44, .9), 'corte-medio.png': dirs(8, 96, 92, 1.4), 'corte-grande.png': dirs(5, 230, 226, 3.4)}


def hojas():
    t = [templo(0), templo(1)]
    return {'santuario-templo.png': _tira(t), 'santuario-reflejo.png': _tira([reflejo(t[0], 0), reflejo(t[0], 1)]),
            'santuario-suelo.png': suelo(), 'santuario-salpica.png': _tira([salpica(k) for k in range(6)]), 'santuario-restos.png': _tira([resto(k) for k in range(6)]), **cortes()}


if __name__ == '__main__':
    for n, im in hojas().items():
        im.save(os.path.join(sys.argv[1], n))
