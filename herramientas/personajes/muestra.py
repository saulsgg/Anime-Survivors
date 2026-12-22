"""Muestra fija del rework: personajes y maldiciones nuevos junto a Goyo sobre el pedazo de mapa nuevo."""
import os
import sys

from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
for d in (AQUI, os.path.join(AQUI, '..'), os.path.join(AQUI, '..', 'goyo_nuevo')):
    sys.path.insert(0, d)
import goyo           # noqa: E402
import itadori        # noqa: E402
import maldiciones    # noqa: E402
import mapa_nuevo     # noqa: E402

SUELO = mapa_nuevo.muestra()


def pon(im, sp, x, y, ancho=12, voltea=False):
    """Pies en (x, y), con la sombra suave del juego."""
    s = Image.new('RGBA', im.size, (0, 0, 0, 0))
    ImageDraw.Draw(s).ellipse((x - ancho, y - 3, x + ancho, y + 3), fill=(6, 7, 14, 120))
    im.alpha_composite(s)
    sp = sp.convert('RGBA')
    if voltea:
        sp = sp.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(sp, (x - (sp.width - 34 if voltea else 34), y - 57))


def escena(cosas, x0, y0, w, h):
    im = SUELO.crop((x0, y0, x0 + w, y0 + h)).convert('RGBA')
    for c in sorted(cosas, key=lambda c: c[2]):
        pon(im, *c)
    return im.convert('RGB')


def juego():
    M, I, G = maldiciones.dibuja, itadori.dibuja, goyo.dibuja
    return escena([(G('quieto', 0), 66, 208), (I('ita', 'golpe', 1), 128, 236), (I('suk', 'quieto', 0), 196, 208),
                   (M('flaco', 0), 176, 268, 10, True), (M('flaco', 2), 44, 300, 10), (M('bestia', 0), 208, 330, 19, True),
                   (M('bestia-b', 3), 60, 120, 19), (M('flaco', 4), 226, 128, 10, True), (M('flaco', 1), 120, 372, 10)], 130, 40, 270, 480)


def fila(quienes, x0, y0, w, h, paso, ini):
    return escena([(sp, ini + k * paso, h - 8, a) for k, (sp, a) in enumerate(quienes)], x0, y0, w, h)


if __name__ == '__main__':
    sal = sys.argv[1]
    os.makedirs(sal, exist_ok=True)
    juego().resize((1080, 1920), 0).save(os.path.join(sal, '1-en-el-celular.png'))
    I, M, G = itadori.dibuja, maldiciones.dibuja, goyo.dibuja
    a = fila([(G('quieto', 0), 11), (I('ita', 'quieto', 0), 11), (I('suk', 'quieto', 0), 11)], 236, 120, 140, 56, 46, 24)
    b = fila([(I('ita', 'golpe', 1), 12), (I('suk', 'corte', 1), 12), (M('flaco', 0), 10)], 236, 160, 140, 56, 46, 22)
    c = fila([(M('bestia', 0), 19), (M('bestia-b', 0), 19), (M('flaco', 3), 10)], 236, 210, 140, 56, 47, 24)
    o = Image.new('RGB', (1120, 448 * 3))
    for k, im in enumerate((a, b, c)):
        o.paste(im.resize((1120, 448), 0), (0, 448 * k))
    o.save(os.path.join(sal, '2-de-cerca.png'))
    import mapa_piezas
    hoy = mapa_piezas.vista_ciudad()                     # arriba el suelo de hoy, abajo el nuevo
    o = Image.new('RGB', (1080, 1300), (240, 240, 245))
    for k, im in enumerate((hoy, SUELO)):
        o.paste(im.convert('RGB').crop((60, 90, 420, 305)).resize((1080, 645), 0), (0, 655 * k))
    o.save(os.path.join(sal, '3-suelo-antes-y-despues.png'))
