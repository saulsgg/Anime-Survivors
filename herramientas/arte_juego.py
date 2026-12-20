"""Pasa las piezas aprobadas a la carpeta del juego (juego/arte/).

Regla del dueño: todo dibujo nuevo entra directo al juego. Este es el único camino:
cada pieza aprobada se agrega aquí y el juego la carga desde juego/arte/.
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import muestra_corregida as C   # noqa: E402
import muestra_detallada as M   # noqa: E402
import heroe_v2 as V            # noqa: E402

ARTE = os.path.join(C.RAIZ, 'juego', 'arte')
FONDO = (25, 22, 34)


def suelo_sin_costura():
    """El mapa aprobado (a la mitad) repetido en espejo a lo ancho y a lo alto: se puede repetir sin que se vea el corte.
    La ciudad sin fin de verdad (piezas) es un paso posterior y sustituye a este archivo."""
    m = C.mapa_mitad()
    w, h = m.size
    t = Image.new('RGB', (w * 2, h * 2))
    t.paste(m, (0, 0))
    t.paste(m.transpose(Image.FLIP_LEFT_RIGHT), (w, 0))
    t.paste(m.transpose(Image.FLIP_TOP_BOTTOM), (0, h))
    t.paste(m.transpose(Image.ROTATE_180), (w, h))
    return t.quantize(colors=64, method=Image.MEDIANCUT, dither=Image.NONE)


def icono(heroe, lado):
    """Icono de la app: la cabeza del héroe, en pixeles enteros, sobre fondo oscuro."""
    cabeza = heroe.crop((0, 0, heroe.width, 19))
    z = max(1, int(lado * 0.62) // cabeza.width)
    g = cabeza.resize((cabeza.width * z, cabeza.height * z), Image.NEAREST)
    im = Image.new('RGBA', (lado, lado), FONDO + (255,))
    im.alpha_composite(g, ((lado - g.width) // 2, (lado - g.height) // 2))
    return im.convert('RGB')


def todo():
    os.makedirs(ARTE, exist_ok=True)
    heroe = M.con_halo(V.heroe('2'))                       # opción 2 aprobada, con su borde claro
    heroe.save(os.path.join(ARTE, 'heroe.png'))
    for nombre, im in C.enemigos_juego().items():        # enemigos aprobados, con contorno lila
        im.save(os.path.join(ARTE, f'enemigo-{nombre}.png'))
    suelo_sin_costura().save(os.path.join(ARTE, 'suelo.png'), optimize=True)
    for lado in (192, 512):
        icono(heroe, lado).save(os.path.join(ARTE, f'icono-{lado}.png'), optimize=True)


if __name__ == '__main__':
    todo()
    for f in sorted(os.listdir(ARTE)):
        print(f, Image.open(os.path.join(ARTE, f)).size, os.path.getsize(os.path.join(ARTE, f)) // 1024, 'KB')
