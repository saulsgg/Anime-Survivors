"""Motor de dibujo a doble detalle: figuras a 6x -> pixeles limpios de paleta (sin medias transparencias).

Capa: una pieza (manga, pierna, pelo). Todo lo que se pinta con dentro=True queda recortado a lo ya pintado.
"""
import math

import numpy as np
from PIL import Image, ImageDraw

S = 6


def rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def curva(a, c, b, n=8):
    return [((1 - t) ** 2 * a[0] + 2 * t * (1 - t) * c[0] + t * t * b[0],
             (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * c[1] + t * t * b[1]) for t in [i / n for i in range(n + 1)]]


class Capa:
    def __init__(self, w, h, claves):
        self.w, self.h, self.claves = w, h, claves
        self.im = Image.new('L', (w * S, h * S), 0)
        self.a = None

    def poli(self, pts, k, dentro=False):
        v = self.claves.index(k) + 1
        q = [(x * S, y * S) for x, y in pts]
        if not dentro:
            ImageDraw.Draw(self.im).polygon(q, fill=v)
            return
        xs, ys = [p[0] for p in q], [p[1] for p in q]
        x0, y0 = max(0, int(min(xs)) - 1), max(0, int(min(ys)) - 1)
        x1, y1 = min(self.w * S, int(max(xs)) + 2), min(self.h * S, int(max(ys)) + 2)
        if x1 <= x0 or y1 <= y0:
            return
        m = Image.new('L', (x1 - x0, y1 - y0), 0)
        ImageDraw.Draw(m).polygon([(x - x0, y - y0) for x, y in q], fill=255)
        caja = self.im.crop((x0, y0, x1, y1))
        lleno = np.array(caja) > 0
        m = np.array(m) > 0
        z = np.array(caja)
        z[m & lleno] = v
        self.im.paste(Image.fromarray(z), (x0, y0))

    def disco(self, x, y, rx, k, ry=None, dentro=False):
        ry = ry or rx
        self.poli([(x + rx * math.cos(t * math.pi / 12), y + ry * math.sin(t * math.pi / 12)) for t in range(24)], k, dentro)

    def tubo(self, pts, radios, k, dentro=False):
        """Miembro de radio variable a lo largo de una linea."""
        for i in range(len(pts) - 1):
            a, b, ra, rb = pts[i], pts[i + 1], radios[i], radios[i + 1]
            g = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2
            c, s = math.cos(g), math.sin(g)
            self.poli([(a[0] + c * ra, a[1] + s * ra), (b[0] + c * rb, b[1] + s * rb),
                       (b[0] - c * rb, b[1] - s * rb), (a[0] - c * ra, a[1] - s * ra)], k, dentro)
            self.disco(b[0], b[1], rb, k, dentro=dentro)
        self.disco(pts[0][0], pts[0][1], radios[0], k, dentro=dentro)

    def mechon(self, base, punta, ancho, k, curvo=0, dentro=False):
        """Pico de pelo o pliegue: ancho en la base, filo en la punta, con panza."""
        dx, dy = punta[0] - base[0], punta[1] - base[1]
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        m = (base[0] + dx * .5 + nx * curvo, base[1] + dy * .5 + ny * curvo)
        A = (base[0] + nx * ancho, base[1] + ny * ancho)
        B = (base[0] - nx * ancho, base[1] - ny * ancho)
        self.poli(curva(A, (m[0] + nx * ancho * .62, m[1] + ny * ancho * .62), punta) +
                  curva(punta, (m[0] - nx * ancho * .62, m[1] - ny * ancho * .62), B), k, dentro)

    def pixeles(self):
        a = np.array(self.im).reshape(self.h, S, self.w, S).transpose(0, 2, 1, 3).reshape(self.h, self.w, S * S)
        usados = [v for v in np.unique(a) if v]
        if not usados:
            return np.zeros((self.h, self.w), np.uint8)
        cuenta = np.stack([(a == v).sum(2) for v in usados], 2)
        return np.where(cuenta.sum(2) >= S * S * .5, np.array(usados, np.uint8)[cuenta.argmax(2)], 0).astype(np.uint8)


class Lienzo:
    def __init__(self, w, h, pal):
        self.w, self.h, self.pal = w, h, pal
        self.claves = list(pal)
        self.g = np.zeros((h, w), np.uint8)
        self.tabla = np.array([(0, 0, 0, 0)] + [rgb(pal[k]) + (255,) for k in self.claves], np.uint8)

    def capa(self):
        return Capa(self.w, self.h, self.claves)

    def v(self, k):
        return self.claves.index(k) + 1

    def pega(self, capa, borde=None, lados='tblr'):
        px = capa.pixeles()
        m = px > 0
        if borde:
            o = np.zeros_like(m)
            if 't' in lados:
                o[:-1] |= m[1:]
            if 'b' in lados:
                o[1:] |= m[:-1]
            if 'l' in lados:
                o[:, :-1] |= m[:, 1:]
            if 'r' in lados:
                o[:, 1:] |= m[:, :-1]
            self.g[o & ~m] = self.v(borde)
        self.g[m] = px[m]
        return m

    def sello(self, filas, x0, y0, espejo=False):
        for j, f in enumerate(filas):
            for i, c in enumerate(f[::-1] if espejo else f):
                x, y = x0 + i, y0 + j
                if c not in '. ' and 0 <= x < self.w and 0 <= y < self.h:
                    self.g[y, x] = self.v(c)

    def imagen(self):
        return Image.fromarray(self.tabla[self.g], 'RGBA')


def ik(a, b, l1, l2, lado):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = max(1e-6, min(math.hypot(dx, dy), l1 + l2 - .01))
    g = math.atan2(dy, dx)
    c = max(-1, min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))
    g -= lado * math.acos(c)
    return a[0] + l1 * math.cos(g), a[1] + l1 * math.sin(g)
