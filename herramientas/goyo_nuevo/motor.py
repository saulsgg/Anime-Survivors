"""Motor de dibujo de la muestra de Goyo: esqueleto con piezas -> pixeles limpios (sin medias transparencias).

Cada pieza se traza a 8x y cada pixel se queda con UN solo color de la paleta (el que mas area ocupa).
Las caras, la banda y las manos son pixeles puestos a mano (mapas de letras).
"""
import math
import numpy as np
from PIL import Image, ImageDraw

S = 8


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Capa:
    def __init__(self, w, h, pal):
        self.w, self.h, self.pal = w, h, pal
        self.im = Image.new('L', (w * S, h * S), 0)
        self.d = ImageDraw.Draw(self.im)
        self.claves = list(pal)

    def _c(self, k):
        return self.claves.index(k) + 1

    def poli(self, pts, k):
        self.d.polygon([(x * S, y * S) for x, y in pts], fill=self._c(k))

    def disco(self, x, y, r, k):
        self.d.ellipse([(x - r) * S, (y - r) * S, (x + r) * S, (y + r) * S], fill=self._c(k))

    def tramo(self, a, b, ra, rb, k):
        """Miembro que se adelgaza de a (radio ra) a b (radio rb), con puntas redondas."""
        ang = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2
        ca, sa = math.cos(ang), math.sin(ang)
        self.poli([(a[0] + ca * ra, a[1] + sa * ra), (b[0] + ca * rb, b[1] + sa * rb),
                   (b[0] - ca * rb, b[1] - sa * rb), (a[0] - ca * ra, a[1] - sa * ra)], k)
        self.disco(a[0], a[1], ra, k)
        self.disco(b[0], b[1], rb, k)

    def pixeles(self):
        a = np.array(self.im).reshape(self.h, S, self.w, S).transpose(0, 2, 1, 3).reshape(self.h, self.w, S * S)
        n = len(self.claves) + 1
        cuenta = np.stack([(a == i).sum(2) for i in range(n)], 2)
        lleno = cuenta[:, :, 1:].sum(2) >= S * S * 0.5
        return np.where(lleno, cuenta[:, :, 1:].argmax(2) + 1, 0)


class Lienzo:
    """Rejilla final de pixeles, en claves de paleta."""

    def __init__(self, w, h, pal):
        self.w, self.h, self.pal = w, h, pal
        self.g = [[None] * w for _ in range(h)]

    def pega_capa(self, capa, borde=None, solo_fuera=True):
        px = capa.pixeles()
        if borde:
            for y in range(self.h):
                for x in range(self.w):
                    if px[y, x]:
                        continue
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        X, Y = x + dx, y + dy
                        if 0 <= X < self.w and 0 <= Y < self.h and px[Y, X]:
                            b = borde(capa.claves[px[Y, X] - 1], -dx, -dy) if callable(borde) else borde
                            if b:
                                self.g[y][x] = b
                            break
        for y in range(self.h):
            for x in range(self.w):
                if px[y, x]:
                    self.g[y][x] = capa.claves[px[y, x] - 1]

    def sello(self, filas, x0, y0):
        for j, f in enumerate(filas):
            for i, c in enumerate(f):
                if c in '. ':
                    continue
                x, y = x0 + i, y0 + j
                if 0 <= x < self.w and 0 <= y < self.h:
                    self.g[y][x] = c

    def imagen(self):
        im = Image.new('RGBA', (self.w, self.h))
        for y in range(self.h):
            for x in range(self.w):
                k = self.g[y][x]
                if k:
                    im.putpixel((x, y), rgb(self.pal[k]) + (255,))
        return im


def ik(cadera, tobillo, l1, l2, lado=1):
    dx, dy = tobillo[0] - cadera[0], tobillo[1] - cadera[1]
    d = max(1e-6, min(math.hypot(dx, dy), l1 + l2 - 0.01))
    a = math.atan2(dy, dx)
    c = max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))
    b = a - lado * math.acos(c)
    return cadera[0] + l1 * math.cos(b), cadera[1] + l1 * math.sin(b)
