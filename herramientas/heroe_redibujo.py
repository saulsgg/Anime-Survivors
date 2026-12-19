"""Héroe redibujado por el director a 16×24, tomando como base el dibujo del
dueño (assets/aportes/heroe-original.png): pelo rosa en picos con los lados
oscuros, cejas firmes, capucha roja, uniforme azul oscuro, zapatos oscuros.

Uso: python3 herramientas/heroe_redibujo.py
"""
import os

from PIL import Image, ImageDraw

from kit_estilo import DEMOS, KIT, ampliar, dibujo, fuente, sombra
from kit_v1_bocetos import franja, suelo

SALIDA = os.path.join(KIT, 'heroe')

CABEZA = '''
.......KK.......
...KK.KqqK.KK...
..KqqKqqqqKqqK..
.KKqqqWWqqqqqKK.
KqqqWqqpqqqWqqqK
KpqqqpqqqqpqqqpK
.KppqqKqqKqqppK.
KPppKfKggKgKppPK
.KPKKggggggKKPK.
.KPggKKggKKggPK.
..KgfdggggdfgK..
..KfggggggggfK..
...KKfggggfKK...
..KrtKKKKKKtrK..
.KKKrttttttrKKK.
'''.strip().split('\n')

# brazos: (izquierdo, derecho) -> 5 filas del torso
TORSO = {
    'quieto': '''
KbbBKbBBBKBKBbbK
KBBBKBBBBKBKBBBK
KggfKBBBBKBKfggK
KggfK1BBBKBKfggK
.KKKK1KKKKKKKKK.
''',
    'izq': '''
KbbBKbBBBKBKBbbK
KBBBKBBBBKBKfggK
KBBBKBBBBKBKfggK
KggfK1BBBKBKKKK.
KggfK1KKKKKKK...
''',
    'der': '''
KbbBKbBBBKBKBbbK
KggfKBBBBKBKBBBK
KggfKBBBBKBKBBBK
.KKKK1BBBKBKfggK
...KK1KKKKKKfggK
''',
}
TORSO = {k: v.strip().split('\n') for k, v in TORSO.items()}

PIERNAS = {
    'quieto': '''
...KBBBKKBBBK...
...KBB1KK1BBK...
..KMMMK..KMMMK..
..KKKKK..KKKKK..
''',
    # pie derecho en el aire (va pasando al frente)
    'paso': '''
...KBBBKKBBBK...
...KBB1KKMMMK...
..KMMMK.KKKKK...
..KKKKK.........
''',
    # contacto: pie izquierdo al frente (grande), derecho atrás (chico). 3 filas
    'contacto': '''
...KBBBKK1B1K...
..KMMMMKKMMK....
..KKKKKK.KK.....
''',
}
PIERNAS = {k: v.strip().split('\n') for k, v in PIERNAS.items()}


def armar(brazo, piernas, espejo=False):
    """brazo: cuál mano va al frente ('quieto', 'izq', 'der'). espejo: voltea las piernas."""
    pr = [f[::-1] if espejo else f for f in PIERNAS[piernas]]
    pr = [list(f) for f in pr]
    if brazo == 'izq':
        pr[0][1:3] = 'KK'
    if brazo == 'der':
        pr[0][13:15] = 'KK'
    pr = [''.join(f) for f in pr]
    filas = CABEZA + TORSO[brazo] + pr
    if len(filas) == 23:                       # contacto: el cuerpo baja 1 px
        filas = ['.' * 16] + filas
    return dibujo('\n'.join(filas), 16, 24)


def cuadros():
    quieto = armar('quieto', 'quieto')
    camina = [
        armar('der', 'contacto'),               # pie izq. al frente, mano der. al frente
        armar('quieto', 'paso'),                # pasa el pie derecho
        armar('izq', 'contacto', espejo=True),  # pie der. al frente, mano izq. al frente
        armar('quieto', 'paso', espejo=True),   # pasa el pie izquierdo
    ]
    return quieto, camina


def main():
    os.makedirs(SALIDA, exist_ok=True)
    quieto, camina = cuadros()
    quieto.save(os.path.join(SALIDA, 'heroe-quieto.png'))
    tira = Image.new('RGBA', (16 * 4, 24))
    for i, c in enumerate(camina):
        tira.alpha_composite(c, (i * 16, 0))
    tira.save(os.path.join(SALIDA, 'heroe-caminata.png'))

    gris = (170, 170, 185, 255)
    L = Image.new('RGBA', (1080, 760), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    d.text((40, 20), 'Tu héroe, redibujado al estilo del juego', font=fuente(32), fill=(255, 255, 255, 255))
    d.text((42, 64), 'Boceto barato. Tamaño de la guía (16×24), colores del juego, luz de arriba.',
           font=fuente(15), fill=gris)

    # tu dibujo (reducido) junto al redibujo
    tuyo = Image.open(os.path.join(os.path.dirname(KIT), 'aportes', 'heroe-real.png')).convert('RGBA')
    for i, (im, nota) in enumerate(((tuyo, 'tu dibujo'), (quieto, 'redibujo, quieto'))):
        f = suelo(26, 34, 5)
        x, y = (26 - im.width) // 2, 34 - 4 - im.height
        sombra(f, 13, 34 - 5, 6, 2)
        f.alpha_composite(im, (x, y))
        L.alpha_composite(ampliar(f, 8), (40 + i * 230, 100))
        d.text((40 + i * 230, 380), nota, font=fuente(15), fill=gris)
    for i, c in enumerate(camina):
        f = suelo(24, 32, 5)
        sombra(f, 12, 4 + 23, 6, 2)
        f.alpha_composite(c, (4, 4))
        L.alpha_composite(ampliar(f, 6), (520 + (i % 4) * 135, 100))
    d.text((520, 300), 'caminata: pisa · pasa · pisa · pasa', font=fuente(15), fill=gris)
    for i, c in enumerate(camina):                # tamaño real ×2, como se ve en el celular
        f = suelo(24, 32, 5)
        f.alpha_composite(c, (4, 4))
        L.alpha_composite(ampliar(f, 2), (520 + i * 60, 330))
    d.text((770, 350), '← como se ve en el celular', font=fuente(13), fill=gris)

    d.text((40, 420), 'En medio de la horda', font=fuente(20), fill=(255, 255, 255, 255))
    L.alpha_composite(ampliar(franja(quieto), 3), (40, 455))
    L.convert('RGB').save(os.path.join(DEMOS, 'e0-heroe-redibujo.png'))

    pasos = []
    for n in range(24):
        f = suelo(96, 48, 5, cebra_y=16)
        x = 8 + n * 2
        sombra(f, x + 8, 12 + 23, 6, 2)
        f.alpha_composite(camina[n % 4], (x, 12))
        pasos.append(ampliar(f, 6).convert('P', palette=Image.ADAPTIVE, colors=32))
    pasos[0].save(os.path.join(DEMOS, 'e0-heroe-redibujo.gif'), save_all=True,
                  append_images=pasos[1:], duration=130, loop=0)
    print('listo')


if __name__ == '__main__':
    main()
