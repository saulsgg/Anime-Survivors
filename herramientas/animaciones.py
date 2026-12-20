"""Animaciones del juego: caminar y estar quieto (héroe) y andar (enemigos).

Todo sale del dibujo aprobado moviendo sus partes, pixel por pixel (biblia de estilo, sección 7):
no se redibuja al personaje, se mueven piernas, brazos y cuerpo.

Héroe (opción 2, 18×28) — 6 cuadros de 20×31 en una tira, cada uno con su borde claro. El cuerpo rebota\n2 px al caminar: baja 1 px en la pisada y sube 1 px al pasar el pie.
  0 quieto            1 quieto, respira (cuerpo 1 px abajo)
  2 paso: pie izquierdo al frente, cuerpo abajo      3 pasa: pie derecho en el aire, cuerpo arriba
  4 paso: pie derecho al frente, cuerpo abajo        5 pasa: pie izquierdo en el aire, cuerpo arriba
Los brazos van al revés que las piernas (uno se alarga 1 px, el otro se acorta 1 px).

Enemigos — 2 cuadros en una tira (el dibujo aprobado y su segundo paso).

Uso: python3 herramientas/animaciones.py   (deja una lámina ampliada para revisar en assets/demos/)
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import muestra_detallada as M  # noqa: E402
import heroe_v2 as V           # noqa: E402

ANCHO = 18

# Torso sin brazos (filas 16–22 del héroe): capucha, hombros y chaqueta.
TORSO = """
...AAHHIIHIIIHA...
..APQQPAAIIAAQQA..
.....APQQQQYQA....
.....APPQQQAQA....
.....APQQQQAQA....
.....APPQQQAQA....
....APPAAAAAPA....
"""

# Brazo izquierdo (columnas 0–4) y derecho (columnas 14–17), desde la fila 2 del torso.
BRAZO_IZQ = {
    'normal': ['..AQQ', '..ARQ', '.AWWR', '.AFFE', '..AAA'],
    'largo':  ['..AQQ', '..AQQ', '..ARQ', '.AWWR', '.AFFE', '..AAA'],
    'corto':  ['..ARQ', '.AWWR', '.AFFE', '..AAA'],
}
BRAZO_DER = {
    'normal': ['QA..', 'RA..', 'RWA.', 'EFA.', 'AA..'],
    'largo':  ['QA..', 'QA..', 'RA..', 'RWA.', 'EFA.', 'AA..'],
    'corto':  ['RA..', 'RWA.', 'EFA.', 'AA..'],
}

PIERNAS = {
    'de_pie': """
....APPQPAPQQA....
....APQPA.APQA....
....ANNA..ANNA....
...AHHNA..ANHHA...
...AAAAA..AAAAA...
""",
    'agachado': """
....APPQPAPQQA....
....ANNA..ANNA....
...AHHNA..ANHHA...
...AAAAA..AAAAA...
""",
    # pie izquierdo al frente y plantado; el derecho atrás, despegando
    'paso_izq': """
....APPQPAPQQA....
....ANNA..ANHHA...
...AHHNA..AAAAA...
...AAAAA..........
""",
    # pierna izquierda estirada (cuerpo arriba); la derecha cruza en el aire, 3 px sobre el suelo
    'pasa_der': """
....APPQPAPQQA....
....APQPAANHHA....
....APQA.AAAAA....
....ANNA..........
...AHHNA..........
...AAAAA..........
""",
    'paso_der': """
....APPQPAPQQA....
...AHHNA..ANNA....
...AAAAA..ANHHA...
..........AAAAA...
""",
    'pasa_izq': """
....APPQPAPQQA....
....AHHNA.APQA....
....AAAAA.APQA....
..........ANNA....
..........ANHHA...
..........AAAAA...
""",
}

# cuadro: (piernas, brazo izquierdo, brazo derecho, cuánto baja el cuerpo)
CUADROS_HEROE = [
    ('de_pie', 'normal', 'normal', 1),
    ('agachado', 'normal', 'normal', 2),
    ('paso_izq', 'corto', 'largo', 2),
    ('pasa_der', 'normal', 'normal', 0),
    ('paso_der', 'largo', 'corto', 2),
    ('pasa_izq', 'normal', 'normal', 0),
]
ALTO = 29        # 28 del héroe + 1 de aire arriba: al pasar el pie, el cuerpo sube 1 px sobre su altura de quieto


def _filas(texto):
    return [list(f) for f in texto.strip().split('\n')]


def cuadro_heroe(piernas, izq, der, baja):
    cabeza = _filas(V.CABEZA)
    torso = _filas(TORSO)
    pies = _filas(PIERNAS[piernas])
    vacia = lambda: ['.'] * ANCHO
    filas = [vacia() for _ in range(baja)] + cabeza + torso + pies
    assert len(filas) == ALTO, (piernas, len(filas))
    y0 = baja + len(cabeza) + 2
    for i, f in enumerate(BRAZO_IZQ[izq]):
        for x, c in enumerate(f):
            if c != '.':
                filas[y0 + i][x] = c
    for i, f in enumerate(BRAZO_DER[der]):
        for x, c in enumerate(f):
            if c != '.':
                filas[y0 + i][14 + x] = c
    return C.dibuja('\n'.join(''.join(f) for f in filas))


def heroe_cuadros():
    """Los 6 cuadros del héroe, cada uno con su borde claro (20×31)."""
    return [M.con_halo(cuadro_heroe(*c)) for c in CUADROS_HEROE]


# ---------- enemigos ----------
# Segundo paso de cada enemigo, dibujado a mano sobre su dibujo aprobado (mismos colores).
COLORES_MASA = {
    'a': '#171321', 'b': '#543c64', 'c': '#6c6798', 'd': '#372b48', 'e': '#f34450', 'f': '#fde26f',
    'g': '#aecd80', 'h': '#474872', 'i': '#ece8d1', 'j': '#b7b1a2', 'k': '#a2364f',
}
# La masa se aplasta: 1 px más baja y 1 px más ancha de cada lado; la boca y las patas no se mueven.
MASA_APLASTADA = """
......................
........aaaaaa........
......aabbbbccaa......
....aabdedbbdfccaa....
....adgdbbbbbdbbca....
...abddbbbbbbcbbbba.b.
..ahddbbbddbbbdebba.b.
b.ahdbbbdfdbbbbdbba...
..adedbbddbbdbbbbbca.b
...adbbbbbbiaiabbbba..
..addbdbbajaaaabbgda..
.ahdkdddaaaiaiabdddda.
ahdddddddcabbbbdbbbbca
addddacbbdbbbbcaaddbda
.aaaaabbdaaaadbcaaaaa.
......aaa....aaa......
"""


def _rejilla(texto, colores):
    filas = texto.strip().split('\n')
    assert len({len(f) for f in filas}) == 1, [len(f) for f in filas]
    im = Image.new('RGBA', (len(filas[0]), len(filas)), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c != '.':
                h = colores[c]
                im.putpixel((x, y), (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255))
    return im


def _base_enemigo(nombre):
    """El dibujo aprobado del enemigo, sin su borde (apenas aclarado, como en el juego)."""
    e = M.para_juego(M.enemigo(nombre), 1.2, None)
    return e.crop(e.getbbox())


def _en_lienzo(im, w, h):
    """Centrado a lo ancho y pegado abajo: los pies siempre en el mismo renglón."""
    sal = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    sal.alpha_composite(im, ((w - im.width) // 2, h - im.height))
    return sal


def enemigo_cuadros(nombre):
    """Cuadros de andar de un enemigo, con su contorno lila. Los que aún no tienen segundo paso dan 1 cuadro."""
    base = _base_enemigo(nombre)
    if nombre == 'masa':
        b = _rejilla(MASA_APLASTADA, COLORES_MASA)
        return [C.con_borde(_en_lienzo(base, b.width, b.height)), C.con_borde(b)]
    return [C.con_borde(base)]


def tira(cuadros):
    w, h = cuadros[0].size
    assert all(c.size == (w, h) for c in cuadros)
    t = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        t.alpha_composite(c, (i * w, 0))
    return t


def lamina(tiras, z=10, fondo=(74, 76, 86)):
    w = max(t.width for t in tiras) * z + 20
    h = sum(t.height * z + 10 for t in tiras) + 10
    L = Image.new('RGB', (w, h), fondo)
    y = 10
    for t in tiras:
        g = t.resize((t.width * z, t.height * z), Image.NEAREST)
        L.paste(g, (10, y), g)
        y += g.height + 10
    return L


if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else os.path.join(C.DEMOS, 'e3-cuadros.png')
    lamina([tira(heroe_cuadros())] + [tira(enemigo_cuadros(n)) for n in C.ENEMIGOS]).save(sal)
    print('listo:', sal)
