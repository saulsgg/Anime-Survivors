"""Letreros de los dominios: kanji grande y nombre en español, pixel duro (sin suavizar)."""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

F = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fuentes')
MINCHO, REGGAE = os.path.join(F, 'ShipporiMinchoB1-ExtraBold.ttf'), os.path.join(F, 'ReggaeOne-Regular.ttf')


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def mascara(txt, fuente, tam, sep=0):
    f = ImageFont.truetype(fuente, tam)
    w = sum(int(round(f.getlength(c))) + sep for c in txt) + 8
    im = Image.new('1', (w, tam * 2))
    d = ImageDraw.Draw(im)
    d.fontmode = '1'
    x = 4
    for c in txt:
        d.text((x, tam // 3), c, font=f, fill=1)
        x += int(round(f.getlength(c))) + sep
    a = np.array(im)
    ys, xs = np.where(a)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def crece(m, n):
    m = np.pad(m, n)
    for _ in range(n):
        q = m.copy()
        q[1:] |= m[:-1]
        q[:-1] |= m[1:]
        q[:, 1:] |= m[:, :-1]
        q[:, :-1] |= m[:, 1:]
        m = q
    return m


def letra(m, tonos, borde=None, grosor=2, sombra=None):
    """tonos: colores de arriba a abajo en bandas duras."""
    g = grosor if borde else 0
    h, w = m.shape
    o = np.zeros((h + 2 * g + (2 if sombra else 0), w + 2 * g + (2 if sombra else 0), 4), np.uint8)
    b = crece(m, g) if g else m
    if sombra:
        o[2:2 + b.shape[0], 2:2 + b.shape[1]][b] = rgb(sombra)
    if borde:
        o[:b.shape[0], :b.shape[1]][b] = rgb(borde)
    Y = np.arange(h)[:, None] * len(tonos) // h
    c = np.array([rgb(t) for t in tonos], np.uint8)[np.broadcast_to(Y, (h, w))]
    z = o[g:g + h, g:g + w]
    z[m] = c[m]
    return Image.fromarray(o)


def apila(ims, sep=4):
    w = max(i.width for i in ims)
    o = Image.new('RGBA', (w, sum(i.height for i in ims) + sep * (len(ims) - 1)))
    y = 0
    for i in ims:
        o.alpha_composite(i, ((w - i.width) // 2, y))
        y += i.height + sep
    return o


def hojas():
    NE, AZ, CE, BL = '#0b0a18', '#1f2f96', '#7ee8ff', '#ffffff'
    exp = apila([letra(mascara('領域展開', MINCHO, 60, 2), [NE], BL, 3),
                 letra(mascara('EXPANSIÓN DE DOMINIO', REGGAE, 19, 0), [NE], BL, 3)], -1)
    vac = apila([letra(mascara('無量空処', MINCHO, 60, 2), [BL, BL, '#d8f4ff'], AZ, 2, NE),
                 letra(mascara('VACÍO INFINITO', REGGAE, 27, 1), [BL, '#d8f4ff', CE], AZ, 2, NE)], 2)
    ry = apila([letra(mascara('領域展開', REGGAE, 34, 1), [BL], '#5c1030', 2),
                letra(mascara('RYOIKI TENKAI', REGGAE, 19, 0), [BL], '#5c1030', 2)], 1)
    sa = apila([letra(mascara('伏魔御廚子', REGGAE, 31, 0), ['#ff5a4c', '#f04848', '#d62b33'], '#fff1e6', 2),
                letra(mascara('SANTUARIO', REGGAE, 24, 0), [BL], '#a01d2b', 2),
                letra(mascara('MALÉVOLO', REGGAE, 24, 0), [BL], '#a01d2b', 2)], 0)
    return {'letrero-expansion.png': exp, 'letrero-vacio.png': vac, 'letrero-ryoiki.png': ry, 'letrero-santuario.png': sa}


if __name__ == '__main__':
    y, L = 0, Image.new('RGB', (560, 860), (90, 100, 130))
    for n, im in hojas().items():
        print(n, im.size)
        im.save(os.path.join(sys.argv[1], n))
        z = im.resize((im.width * 2, im.height * 2), 0)
        L.paste(z, (0, y), z)
        y += z.height + 6
    L.crop((0, 0, 560, y)).save(os.path.join(sys.argv[1], 'letras.png'))
