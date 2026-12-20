"""Enemigos del dueño redibujados en plano y chico, sobre un suelo tipo cruce
de Shibuya (según el mapa de referencia que aportó).

Uso: python3 herramientas/horda_plana.py
"""
import os
import random

from PIL import Image, ImageDraw, ImageOps

from kit_estilo import COLOR, DEMOS, RAIZ, ampliar, fuente
from estilo_plano import BRASA, HEROE_10, SALIDA, pieza, poner

APORTES = os.path.join(RAIZ, 'assets', 'aportes')

MOSCA = pieza('''
.KK.....KK.
KWWK...KWWK
KWWWKKKWWWK
.KKKnnnKKK.
..KyynyyK..
..KyKnKyK..
..KnnnnnK..
...K.K.K...
''')

FLACO = pieza('''
...KKKKK.
...KnnnK.
...KynyK.
...KnKKK.
.KKKnKKK.
KnnnnnnnK
Kn.KnK.nK
Kn.KnK.nK
KK.KnK.KK
..KnKnK..
.KnK.KnK.
.KK...KK.
''')

MASA = pieza('''
.....KKKK.....
....KnnnnK....
...KntnnynK...
..KnnunnnnnK..
..KnnnnnntnK..
.KnnynnnnnnnK.
.KtnnnWKWnnnK.
KnnnnKKKKKnunK
KnnnnnWKWnnnnK
.KKKKKKKKKKKK.
''')

BESTIA = pieza('''
......KKKKKK....
.....KnnnnnnK...
....KnnonnnonK..
...KnnnnnnnnnK..
..KnnnKKKKKKKnK.
.KnnnnKWKWKWKnK.
.KnnnnKKKKKKKnnK
KnnnKnKWKWKWKnnK
KnnKKnnKKKKKnKnK
KnK.KnK....KnKnK
KK..KK.....KKKK.
''')

ENEMIGOS = (('mosca', 'Mosca · enjambre', MOSCA), ('flaco', 'Flaco · común', FLACO),
            ('masa', 'Masa · fuerte', MASA), ('bestia', 'Bestia · fuerte', BESTIA))


def grieta(d, r, x, y, pasos, dx, dy):
    """Grieta negra con un poco de resplandor rosa oscuro."""
    for i in range(pasos):
        d.point((x, y), fill=COLOR['K'])
        if i % 3 == 1:
            d.point((x + r.choice((-1, 1)), y), fill=COLOR['P'])
        x += dx if r.random() < 0.7 else r.choice((-1, 0, 1))
        y += dy if r.random() < 0.7 else r.choice((-1, 0, 1))


def charco(d, x, y, a, b):
    d.ellipse((x, y, x + a, y + b), fill=COLOR['M'])
    d.ellipse((x + a // 3, y - 2, x + a + 3, y + b // 2 + 1), fill=COLOR['M'])
    d.ellipse((x + 2, y + 2, x + a - 3, y + b - 2), fill=COLOR['m'])
    d.point((x + a // 2, y + b // 2), fill=COLOR['N'])
    d.point((x + a // 2 + 2, y + b // 2 - 1), fill=COLOR['n'])
    d.point((x + a // 3, y + b // 2 + 1), fill=COLOR['c'])


def acera(d, x0, y0, x1, y1):
    d.rectangle((x0, y0, x1, y1), fill=COLOR['2'])
    for x in range(x0 - x0 % 8, x1 + 1, 8):
        if x0 < x < x1:
            d.line((x, y0, x, y1), fill=COLOR['1'])
    for y in range(y0 - y0 % 8, y1 + 1, 8):
        if y0 < y < y1:
            d.line((x0, y, x1, y), fill=COLOR['1'])
    d.rectangle((x0, y0, x1, y1), outline=COLOR['3'])


def calle(ancho=150, alto=190, semilla=7):
    """Esquina de un cruce: aceras en las esquinas, pasos de cebra, grietas y charcos."""
    r = random.Random(semilla)
    im = Image.new('RGBA', (ancho, alto), COLOR['1'])
    d = ImageDraw.Draw(im)
    for _ in range(ancho * alto // 70):
        d.point((r.randrange(ancho), r.randrange(alto)), fill=COLOR['2'])
    # parches de asfalto
    d.rectangle((84, 84, 98, 96), fill=COLOR['2'])
    d.rectangle((40, 118, 48, 126), fill=COLOR['2'])
    # aceras en las cuatro esquinas
    for x0, y0, x1, y1 in ((-1, -1, 38, 36), (112, -1, ancho, 36),
                           (-1, 154, 38, alto), (112, 154, ancho, alto)):
        acera(d, x0, y0, x1, y1)
    # pasos de cebra: arriba y abajo (rayas de pie), a la izquierda (rayas acostadas)
    for y0 in (14, 158):
        for x in range(46, 104, 8):
            d.rectangle((x, y0, x + 3, y0 + 17), fill=COLOR['4'])
    for y in range(48, 144, 8):
        d.rectangle((6, y, 27, y + 3), fill=COLOR['4'])
    # desgaste de las rayas
    for _ in range(90):
        x, y = r.randrange(ancho), r.randrange(alto)
        if im.getpixel((x, y)) == COLOR['4']:
            d.point((x, y), fill=COLOR['3'])
    # línea de alto
    d.line((120, 44, 120, 150), fill=COLOR['4'])
    # alcantarilla y coladera
    d.ellipse((100, 122, 108, 130), outline=COLOR['3'])
    d.rectangle((40, 38, 46, 40), fill=COLOR['K'])
    # charcos malditos y grietas
    charco(d, 52, 60, 14, 8)
    charco(d, 78, 134, 16, 9)
    charco(d, 128, 70, 11, 7)
    grieta(d, r, 60, 104, 22, 1, 1)
    grieta(d, r, 70, 112, 10, 1, -1)
    grieta(d, r, 104, 52, 16, -1, 1)
    grieta(d, r, 20, 20, 12, 1, 1)
    grieta(d, r, 126, 170, 12, 1, -1)
    grieta(d, r, 14, 60, 10, 1, 1)
    return im


def de_frente(im, x, centro):
    """Los enemigos miran hacia el héroe."""
    return ImageOps.mirror(im) if x > centro else im


def escena(ancho=150, alto=190, semilla=11):
    r = random.Random(semilla)
    f = calle(ancho, alto)
    cx, cy = ancho // 2, alto // 2 + 6
    cosas = [(cy, cx, HEROE_10), (cy - 44, cx + 40, de_frente(BESTIA, cx + 40, cx)),
             (cy + 46, cx - 38, MASA), (cy - 30, cx - 50, MASA)]
    for im, n in ((MOSCA, 26), (FLACO, 14)):
        hechos = 0
        while hechos < n:
            x, y = r.randrange(8, ancho - 8), r.randrange(14, alto - 2)
            if abs(x - cx) < 16 and abs(y - cy + 6) < 18:
                continue
            if any(abs(x - x2) < 9 and abs(y - y2) < 9 for y2, x2, _ in cosas):
                continue
            cosas.append((y, x, de_frente(im, x, cx)))
            hechos += 1
    for y, x, im in sorted(cosas, key=lambda c: c[0]):
        poner(f, im, x, y)
    for _ in range(7):
        f.alpha_composite(BRASA, (r.randrange(10, ancho - 10), r.randrange(10, alto - 10)))
    return f


def lamina():
    gris, blanco = (170, 170, 185, 255), (255, 255, 255, 255)
    L = Image.new('RGBA', (1300, 1010), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    d.text((40, 20), 'Tus enemigos en plano, sobre el cruce', font=fuente(30), fill=blanco)
    d.text((42, 62), 'Boceto barato. Izquierda: tu dibujo → redibujo grande → tamaño del celular. '
                     'Derecha: horda al tamaño del celular.', font=fuente(15), fill=gris)
    for i, (clave, rotulo, im) in enumerate(ENEMIGOS):
        y = 100 + i * 185
        d.text((40, y), rotulo + '  (%d×%d)' % im.size, font=fuente(18), fill=blanco)
        orig = Image.open(os.path.join(APORTES, 'enemigo-%s-original.png' % clave)).convert('RGBA')
        fondo = Image.new('RGBA', orig.size, (255, 255, 255, 255))
        fondo.alpha_composite(orig)
        L.alpha_composite(fondo.resize((140, 140), Image.LANCZOS), (40, y + 28))
        f = calle().crop((56, 78, 78, 92 if im.height < 12 else 94))
        poner(f, im, 11, f.height - 2)
        L.alpha_composite(ampliar(f, 10), (200, y + 28))
        f = calle().crop((56, 78, 78, 94))
        poner(f, im, 11, 14)
        L.alpha_composite(ampliar(f, 4), (440, y + 28))
    y = 100 + 4 * 185
    d.text((40, y), 'Junto al héroe', font=fuente(18), fill=blanco)
    f = calle().crop((30, 76, 118, 96))
    for x, im in ((8, MOSCA), (22, FLACO), (38, HEROE_10), (56, MASA), (77, BESTIA)):
        poner(f, im, x, 17)
    L.alpha_composite(ampliar(f, 6), (40, y + 26))
    L.alpha_composite(ampliar(escena(), 4), (660, 100))
    d.text((660, 868), 'Aceras, pasos de cebra, grietas y charcos como en tu mapa de referencia.',
           font=fuente(15), fill=gris)
    L.convert('RGB').save(os.path.join(DEMOS, 'e0-enemigos-cruce.png'))


def main():
    os.makedirs(SALIDA, exist_ok=True)
    for clave, _, im in ENEMIGOS:
        im.save(os.path.join(SALIDA, clave + '.png'))
    calle().save(os.path.join(SALIDA, 'suelo-cruce.png'))
    lamina()
    print('listo')


if __name__ == '__main__':
    main()
