"""Prepara el héroe que dibujó el dueño (assets/aportes/heroe-original.png).

No se redibuja nada: solo se reduce a su tamaño real de pixel (cada cuadro
del original mide 32) y, en la versión «paleta», cada color suyo pasa al color
equivalente de la paleta del juego.

Uso: python3 herramientas/heroe_aporte.py
"""
import os

from PIL import Image, ImageDraw

from kit_estilo import COLOR, DEMOS, RAIZ, ampliar, fuente
from kit_v1_bocetos import franja

APORTES = os.path.join(RAIZ, 'assets', 'aportes')

# color del dueño -> letra de la paleta del juego (ver kit_estilo.LETRAS)
EQUIVALE = [
    ((0x19, 0x16, 0x22), 'K'),   # contorno
    ((0xe6, 0x80, 0x79), 'q'),   # pelo
    ((0xc5, 0x4e, 0x57), 'p'),   # pelo, sombra
    ((0xfb, 0xb3, 0xa5), 'g'),   # pelo, brillo
    ((0xfc, 0xd2, 0xa3), 'g'),   # piel
    ((0xe7, 0x98, 0x77), 'f'),   # piel, sombra
    ((0x59, 0x2c, 0x38), 'd'),   # ojos
    ((0xd7, 0x2c, 0x33), 't'),   # capucha
    ((0xa0, 0x1d, 0x2b), 'r'),   # capucha, sombra
    ((0xf7, 0x3f, 0x4a), 't'),   # chispas
    ((0xff, 0x69, 0x6e), 't'),   # chispas claras
    ((0x31, 0x37, 0x56), 'B'),   # uniforme
    ((0x22, 0x24, 0x38), '1'),   # uniforme, sombra
    ((0x31, 0x27, 0x35), 'M'),   # zapatos
]


def reducir():
    """Un pixel por cada cuadro de 32 del original; recorta lo vacío."""
    im = Image.open(os.path.join(APORTES, 'heroe-original.png')).convert('RGBA')
    chico = Image.new('RGBA', (im.width // 32, im.height // 32))
    for y in range(chico.height):
        for x in range(chico.width):
            r, g, b, a = im.getpixel((x * 32 + 16, y * 32 + 16))
            chico.putpixel((x, y), (r, g, b, 255) if a > 127 else (0, 0, 0, 0))
    return chico.crop(chico.getbbox())


def a_paleta(im):
    sal = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = im.getpixel((x, y))
            if a:
                _, letra = min(EQUIVALE, key=lambda e: sum((u - v) ** 2 for u, v in zip(e[0], (r, g, b))))
                sal.putpixel((x, y), COLOR[letra])
    return sal


def main():
    real = reducir()
    real.save(os.path.join(APORTES, 'heroe-real.png'))
    pal = a_paleta(real)
    pal.save(os.path.join(APORTES, 'heroe-paleta.png'))

    L = Image.new('RGBA', (1320, 760), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    blanco, gris = (255, 255, 255, 255), (170, 170, 185, 255)
    d.text((40, 20), 'Tu héroe dentro del juego', font=fuente(36), fill=blanco)
    d.text((42, 68), f'Tu dibujo tal cual, reducido a su tamaño real ({real.width}×{real.height}). Sin redibujar nada.',
           font=fuente(17), fill=gris)
    for i, (im, titulo, nota) in enumerate(((real, 'A. Con tus colores', 'exactamente como lo hiciste'),
                                            (pal, 'B. Con la paleta del juego', 'mismos pixeles, colores del juego'))):
        x = 40 + i * 640
        f = Image.new('RGBA', (im.width + 6, im.height + 6), COLOR['1'])
        f.alpha_composite(im, (3, 3))
        g = ampliar(f, 8)
        L.alpha_composite(g, (x, 110))
        d.text((x + g.width + 20, 120), titulo, font=fuente(22), fill=blanco)
        d.text((x + g.width + 20, 152), nota, font=fuente(15), fill=gris)
        fr = ampliar(franja(im), 2)
        L.alpha_composite(fr, (x, 400))
        d.text((x, 400 + fr.height + 8), 'a tamaño de celular, entre la horda', font=fuente(15), fill=gris)
    L.convert('RGB').save(os.path.join(DEMOS, 'e0-heroe-aporte.png'))
    print('listo', real.size)


# ------------------------------------------------------------------ adaptación
# Todo se hace moviendo o recoloreando los pixeles del dibujo del dueño.
def adaptar(pal):
    """Luz desde arriba en el uniforme: la fila de los hombros un tono más claro."""
    sal = pal.copy()
    for x in range(sal.width):
        if sal.getpixel((x, 17)) == COLOR['B']:
            sal.putpixel((x, 17), COLOR['b'])
    return sal


def caminata(base):
    """4 cuadros: contacto, paso izquierdo, contacto, paso derecho."""
    w, h = base.size
    torso = base.crop((0, 0, w, 22))            # filas 0–21: cabeza, cuerpo y chispas
    piernas = base.crop((0, 22, w, h))          # filas 22–25
    izq, der = (0, 0, 9, 4), (9, 0, w, 4)        # mitad de cada pierna

    def pierna(caja, modo):
        p = piernas.crop(caja)
        sal = Image.new('RGBA', p.size)
        if modo == 'normal':
            sal.alpha_composite(p)
        else:                                    # sin la fila del muslo
            corta = Image.new('RGBA', (p.width, 3))
            corta.alpha_composite(p.crop((0, 1, p.width, 4)))
            sal.alpha_composite(corta, (0, 1 if modo == 'agachada' else 0))
        return sal

    def cuadro(baja, modo_izq, modo_der):
        c = Image.new('RGBA', (w, h))
        c.alpha_composite(pierna(izq, modo_izq), (0, 22))
        c.alpha_composite(pierna(der, modo_der), (9, 22))
        c.alpha_composite(torso, (0, baja))
        return c

    contacto = cuadro(1, 'agachada', 'agachada')    # cuerpo 1 px abajo, piernas dobladas
    return [contacto, cuadro(0, 'levantada', 'normal'), contacto, cuadro(0, 'normal', 'levantada')]


def demo_caminata():
    from kit_v1_bocetos import suelo
    from kit_estilo import sombra
    base = adaptar(a_paleta(reducir()))
    base.save(os.path.join(APORTES, 'heroe-juego.png'))
    cuadros = caminata(base)
    tira = Image.new('RGBA', (base.width * 4, base.height))
    for i, c in enumerate(cuadros):
        tira.alpha_composite(c, (i * base.width, 0))
    tira.save(os.path.join(APORTES, 'heroe-caminata.png'))

    L = Image.new('RGBA', (1000, 420), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    d.text((40, 20), 'Tu héroe adaptado al juego: caminata', font=fuente(32), fill=(255, 255, 255, 255))
    d.text((42, 64), 'Tus mismos pixeles: colores del juego, hombros con luz de arriba y 4 cuadros moviendo cuerpo y pies.',
           font=fuente(15), fill=(170, 170, 185, 255))
    for i, c in enumerate(cuadros):
        f = suelo(base.width + 8, base.height + 8, 5)
        sombra(f, 4 + 9, 4 + 25, 6, 2)
        f.alpha_composite(c, (4, 4))
        L.alpha_composite(ampliar(f, 8), (40 + i * 230, 110))
        d.text((40 + i * 230, 390), ('1. contacto', '2. paso', '3. contacto', '4. paso')[i],
               font=fuente(15), fill=(170, 170, 185, 255))
    L.convert('RGB').save(os.path.join(DEMOS, 'e0-heroe-caminata.png'))

    # animación corta caminando hacia la derecha sobre el cruce
    pasos = []
    for n in range(24):
        f = suelo(96, 48, 5, cebra_y=16)
        x = 8 + n * 2
        sombra(f, x + 9, 12 + 25, 6, 2)
        f.alpha_composite(cuadros[n % 4], (x, 12))
        pasos.append(ampliar(f, 6).convert('P', palette=Image.ADAPTIVE, colors=32))
    pasos[0].save(os.path.join(DEMOS, 'e0-heroe-caminata.gif'), save_all=True,
                  append_images=pasos[1:], duration=130, loop=0)
    print('caminata lista')


if __name__ == '__main__':
    main()
    demo_caminata()
