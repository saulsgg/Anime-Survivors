"""Prueba del estilo «plano y chico»: colores planos, sin brillos ni volumen,
contorno negro firme. Sirve para elegir el tamaño mínimo del héroe.

Uso: python3 herramientas/estilo_plano.py
"""
import os
import random

from PIL import Image, ImageDraw

from kit_estilo import COLOR, DEMOS, KIT, ampliar, dibujo, fuente

SALIDA = os.path.join(KIT, 'plano')


def pieza(texto):
    filas = texto.strip().split('\n')
    return dibujo('\n'.join(filas), len(filas[0]), len(filas))


HEROE_12 = pieza('''
....K..KK...
.K.KqKKqqK..
KqKqqqqqqKK.
KqqqqqqqqqqK
.KqqqqqqqqK.
KpqKqqKqqqpK
.KpggggggpK.
.KgKggggKgK.
..KggggggK..
.KrttttttrK.
KBBKBBBBKBBK
KggKBBBBKggK
.KKKBBBBKKK.
..KBBKKBBK..
..KBBKKBBK..
..KKK..KKK..
''')

HEROE_10 = pieza('''
..K..KK...
.KqKKqqKK.
KKqqqqqqqK
KqqqqqqqK.
KpqKqKqqpK
.KggggggK.
.KgKggKgK.
..KggggK..
.KrttttrK.
KBKBBBBKBK
KgKBBBBKgK
.KKBBBBKK.
..KBKKBK..
..KK..KK..
''')

HEROE_8 = pieza('''
..K..K..
.KqKKqK.
KqqqqqqK
KqKqqKqK
KgKggKgK
.KggggK.
.KttttK.
KBBBBBBK
KgBBBBgK
.KBBBBK.
.KBKKBK.
.KK..KK.
''')

POLILLA = pieza('''
KK......KK
KnK.KK.KnK
KnnKmmKnnK
.KnmWmWnK.
.KnKmmKnK.
..K.KK.K..
''')

PARAGUAS = pieza('''
...KK...
..KnnK..
..KnnK..
.KnnnnK.
.KnWKnK.
KnnnnnnK
KKKKKKKK
...KK...
...KK...
..KKK...
''')

BRASA = pieza('''
.y.
yyy
yoy
.o.
''')


def piso(ancho, alto, semilla=3):
    """Suelo plano: un solo tono con motas sueltas."""
    r = random.Random(semilla)
    im = Image.new('RGBA', (ancho, alto), COLOR['1'])
    for _ in range(ancho * alto // 60):
        im.putpixel((r.randrange(ancho), r.randrange(alto)), COLOR['2'])
    return im


def poner(lienzo, im, cx, pie):
    """Pega la pieza centrada en cx con los pies en la fila «pie», con sombra plana."""
    d = ImageDraw.Draw(lienzo)
    m = max(2, im.width // 2 - 1)
    d.line((cx - m, pie, cx + m - 1, pie), fill=COLOR['K'])
    x, y = cx - im.width // 2, pie - im.height
    caja = im.crop((max(0, -x), max(0, -y), im.width, im.height))
    lienzo.alpha_composite(caja, (max(0, x), max(0, y)))


def escena(heroe, ancho=90, alto=70, semilla=4):
    r = random.Random(semilla)
    f = piso(ancho, alto, semilla)
    cosas = []
    for _ in range(16):
        x, y = r.randrange(6, ancho - 6), r.randrange(12, alto - 2)
        if abs(x - ancho // 2) < 12 and abs(y - alto // 2 - 6) < 14:
            continue
        cosas.append((y, x, r.choice((POLILLA, POLILLA, PARAGUAS))))
    cosas.append((alto // 2 + 8, ancho // 2, heroe))
    for y, x, im in sorted(cosas, key=lambda c: c[0]):
        poner(f, im, x, y)
    for _ in range(4):
        x, y = r.randrange(4, ancho - 6), r.randrange(4, alto - 6)
        f.alpha_composite(BRASA, (x, y))
    return f


def lamina(opciones, salida, titulo, nota):
    gris, blanco = (170, 170, 185, 255), (255, 255, 255, 255)
    n = len(opciones)
    L = Image.new('RGBA', (60 + n * 400, 800), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    d.text((40, 20), titulo, font=fuente(30), fill=blanco)
    d.text((42, 62), nota, font=fuente(15), fill=gris)
    for i, (rotulo, h) in enumerate(opciones):
        x = 40 + i * 400
        d.text((x, 100), rotulo, font=fuente(20), fill=blanco)
        f = piso(20, 22, 5)
        poner(f, h, 10, 20)
        L.alpha_composite(ampliar(f, 10), (x, 135))
        f = piso(20, 22, 5)                       # tamaño del celular
        poner(f, h, 10, 20)
        L.alpha_composite(ampliar(f, 4), (x + 220, 135))
        d.text((x + 220, 230), 'así se ve\nen el celular', font=fuente(13), fill=gris)
        d.text((x, 375), 'Con enemigos (tamaño del celular)', font=fuente(15), fill=gris)
        L.alpha_composite(ampliar(escena(h), 4), (x, 400))
    L.convert('RGB').save(salida)


# Caminata del héroe 10×14: solo cambian las 5 filas de abajo (brazos y piernas).
ARRIBA = '''
..K..KK...
.KqKKqqKK.
KKqqqqqqqK
KqqqqqqqK.
KpqKqKqqpK
.KggggggK.
.KgKggKgK.
..KggggK..
.KrttttrK.
'''.strip().split('\n')
PASO = '''
KgKBBBBKBK
.KKBBBBKBK
..KBBBBKgK
...KKKBKK.
......KK..
'''.strip().split('\n')


def caminata():
    """4 pasos con 3 dibujos: paso, quieto, paso al otro lado, quieto."""
    paso_a = pieza('\n'.join(ARRIBA + PASO))
    paso_b = pieza('\n'.join(ARRIBA + [f[::-1] for f in PASO]))
    return [paso_a, HEROE_10, paso_b, HEROE_10]


def demo_caminata():
    gris, blanco = (170, 170, 185, 255), (255, 255, 255, 255)
    cuadros = caminata()
    tira = Image.new('RGBA', (10 * 4, 14))
    for i, c in enumerate(cuadros):
        tira.alpha_composite(c, (i * 10, 0))
    tira.save(os.path.join(SALIDA, 'heroe-caminata.png'))

    L = Image.new('RGBA', (860, 430), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    d.text((40, 20), 'Caminata del héroe (estilo plano, 10×14)', font=fuente(30), fill=blanco)
    d.text((42, 62), 'Tres dibujos, cuatro pasos: paso · quieto · paso · quieto. Solo cambian brazos y piernas.',
           font=fuente(15), fill=gris)
    for i, c in enumerate(cuadros):
        f = piso(18, 20, 5)
        poner(f, c, 9, 18)
        L.alpha_composite(ampliar(f, 10), (40 + i * 195, 100))
        f = piso(18, 20, 5)
        poner(f, c, 9, 18)
        L.alpha_composite(ampliar(f, 4), (40 + i * 195, 320))
    d.text((40, 405), 'abajo: tamaño del celular', font=fuente(13), fill=gris)
    L.convert('RGB').save(os.path.join(DEMOS, 'e0-plano-caminata.png'))

    pasos = []
    for n in range(24):
        f = piso(64, 32, 5)
        poner(f, POLILLA, 12, 12)
        poner(f, PARAGUAS, 52, 14)
        f.alpha_composite(BRASA, (40, 24))
        poner(f, cuadros[n % 4], 6 + n * 2, 26)
        pasos.append(ampliar(f, 8).convert('P', palette=Image.ADAPTIVE, colors=32))
    pasos[0].save(os.path.join(DEMOS, 'e0-plano-caminata.gif'), save_all=True,
                  append_images=pasos[1:], duration=140, loop=0)


def main():
    os.makedirs(SALIDA, exist_ok=True)
    demo_caminata()
    for nombre, im in (('heroe-12x16', HEROE_12), ('heroe-10x14', HEROE_10), ('heroe-8x12', HEROE_8),
                       ('polilla', POLILLA), ('paraguas', PARAGUAS), ('brasa', BRASA)):
        im.save(os.path.join(SALIDA, nombre + '.png'))
    lamina([('A · 10×14 (el mínimo, elegido)', HEROE_10), ('B · 12×16 (un escalón más)', HEROE_12)],
           os.path.join(DEMOS, 'e0-estilo-plano.png'), 'Estilo plano y chico',
           'Boceto barato. Colores planos, sin brillos ni volumen. Enemigos y suelo también planos.')
    print('listo')


if __name__ == '__main__':
    main()
