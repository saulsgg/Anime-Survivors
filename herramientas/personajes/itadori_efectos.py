"""Efectos chicos de Itadori: fuego azul y energia celeste que rodean el puno o el pie.

Celda de 15x17 con el centro del puno en (7, 11). Llevan un hueco en medio para que el puno se vea."""
import math
import os
import sys

sys.path[:0] = [os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'goyo_nuevo')]
from motor import Capa, Lienzo      # noqa: E402

W, H, CX, CY = 15, 17, 7, 11
PAL = {'k': '#0b1238', '1': '#1f3fc4', '2': '#2f7cf0', '3': '#5fc6ff', '4': '#c8f4ff', '5': '#ffffff'}


def _hueco(L):
    for y in range(CY - 2, CY + 3):
        for x in range(CX - 2, CX + 3):
            if abs(x - CX) + abs(y - CY) < 4:
                L.g[y][x] = None
    return L.imagen()


def fuego(i):
    """Llama azul (basico evolucionado): lenguas hacia arriba y atras, 4 parpadeos."""
    L, c = Lienzo(W, H, PAL), Capa(W, H, PAL)
    a, b = [(0, 0), (-1, -1.6), (.8, .4), (-.4, -1)][i], [(0, -1), (.6, .6), (-.6, -1.4), (.4, 0)][i]
    c.disco(CX, CY, 3.7, '1')
    for x, q, r in ((-2.2, (-4 + b[0], -4.6 + b[1] * .8), 1.4), (.4, (-1 + a[0], -6.6 + a[1] * .6), 1.7), (2.4, (2.2 - b[0], -4 - b[1] * .5), 1.2)):
        c.tramo((CX + x, CY - 1.6), (CX + q[0], CY + q[1]), r, .25, '2')
        c.tramo((CX + x, CY - 1.4), (CX + q[0] * .6 + x * .3, CY + q[1] * .6), r * .55, .3, '3')
    c.disco(CX, CY, 3.1, '3')
    c.disco(CX, CY + .3, 2.5, '4')
    L.pega_capa(c)
    if i % 2:
        L.g[3 + i][3 + 2 * i] = '3'
    return _hueco(L)


def aura(i):
    """Energia del Puno divergente: anillo celeste con pinceladas negras que giran, 3 cuadros."""
    L, c = Lienzo(W, H, PAL), Capa(W, H, PAL)
    c.disco(CX, CY - .5, 4.4, '2')
    c.disco(CX, CY - .5, 3.7, '3')
    c.disco(CX, CY - .3, 2.9, '5')
    g = i * 2 * math.pi / 9
    for j in range(3):
        t = g + j * 2 * math.pi / 3
        for d, r1 in ((0, .8), (.35, .65), (.7, .4)):
            c.disco(CX + math.cos(t + d) * (4.3 + d), CY - .5 + math.sin(t + d) * (4.3 + d), r1, 'k')
        c.tramo((CX + math.cos(t + 1.2) * 4, CY - .5 + math.sin(t + 1.2) * 4), (CX + math.cos(t + 1.5) * 6.2, CY - .5 + math.sin(t + 1.5) * 6.2), .7, .3, '3')
    L.pega_capa(c)
    return _hueco(L)
