"""Animaciones del juego: caminar y estar quieto (héroe) y andar (enemigos).

Todo sale del dibujo aprobado moviendo sus partes, pixel por pixel (biblia de estilo, sección 7):
no se redibuja al personaje, se mueven piernas, brazos y cuerpo.

Héroe (opción 2, 18×28) — 10 cuadros de 18×28 en una tira (6–9: caminar de lado, con zancadas), SIN borde claro por fuera (al dueño le parecía
calcomanía). Caminar tranquilo, sin pisotones: el cuerpo baja solo 1 px en la pisada.
  0 quieto            1 quieto, respira (cuerpo 1 px abajo)
  2 paso: pie izquierdo al frente, cuerpo 1 px abajo   3 pasa: pie derecho apenas levantado (2 px)
  4 paso: pie derecho al frente, cuerpo 1 px abajo     5 pasa: pie izquierdo apenas levantado (2 px)
Brazos sueltos: en cada paso solo sube 1 px la mano del lado del pie que va al frente.
Borde: 'sin' (solo su contorno oscuro) o 'filo' (el contorno de la ropa, del cuello hacia abajo, en azul apagado
para que el uniforme oscuro no se pierda en el suelo oscuro).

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
    # pierna izquierda plantada; la derecha pasa apenas levantada, 2 px sobre el suelo
    'pasa_der': """
....APPQPAPQQA....
....APQPA.ANHHA...
....ANNA..AAAAA...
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
...AHHNA..APQA....
...AAAAA..ANNA....
..........ANHHA...
..........AAAAA...
""",
    # --- caminar de lado (mirando a la derecha): zancadas hacia donde va, los dos pies apuntan al frente ---
    # zancada larga: un pie adelante y el otro atrás, los dos en el suelo
    'zancada_a': """
....APPQPAPQQA....
...ANNA....ANNA...
..ANHHA....ANHHA..
..AAAAA....AAAAA..
""",
    # las piernas se juntan; el pie de atrás pasa apenas levantado
    'junta_a': """
....APPQPAPQQA....
.....APQAAPQA.....
.....ANHHANNA.....
.....AAAAANHHA....
.........AAAAA....
""",
    # zancada un poco más corta (la pierna de lejos es la que va adelante)
    'zancada_b': """
....APPQPAPQQA....
....ANNA...ANNA...
...ANHHA...ANHHA..
...AAAAA...AAAAA..
""",
    'junta_b': """
....APPQPAPQQA....
.....APQAAPQA.....
.....ANNAANHHA....
.....ANHHAAAAA....
.....AAAAA........
""",
}

# cuadro: (piernas, brazo izquierdo, brazo derecho, cuánto baja el cuerpo)
CUADROS_HEROE = [
    ('de_pie', 'normal', 'normal', 0),
    ('agachado', 'normal', 'normal', 1),
    ('paso_izq', 'corto', 'normal', 1),
    ('pasa_der', 'normal', 'normal', 0),
    ('paso_der', 'normal', 'corto', 1),
    ('pasa_izq', 'normal', 'normal', 0),
    # 6–9: caminar de lado
    ('zancada_a', 'corto', 'normal', 1),
    ('junta_a', 'normal', 'normal', 0),
    ('zancada_b', 'normal', 'corto', 1),
    ('junta_b', 'normal', 'normal', 0),
]
ALTO = 28
BORDE = 'filo'           # 'sin' o 'filo' (ver arriba); el dueño eligió 'filo'
FILO = '#46507a'         # azul apagado del filo de la ropa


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


def con_filo(im, desde, color=FILO):
    """Pinta de `color` el contorno oscuro que da hacia afuera, de la fila `desde` hacia abajo (la ropa)."""
    im = im.copy()
    px = im.load()
    w, h = im.size
    c = C.COLORES['A']                           # el color del contorno
    oscuro = (int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16), 255)
    toca = []
    for y in range(desde, h):
        for x in range(w):
            if px[x, y] != oscuro:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if not (0 <= nx < w and 0 <= ny < h) or px[nx, ny][3] == 0:
                    toca.append((x, y))
                    break
    r = (int(color[1:3], 16), int(color[3:5], 16), int(color[5:7], 16), 255)
    for q in toca:
        px[q] = r
    return im


def heroe_cuadros(borde=None):
    """Los 10 cuadros del héroe (18×28): 0–1 quieto, 2–5 caminar de frente, 6–9 caminar de lado."""
    borde = borde or BORDE
    cuadros = []
    for c in CUADROS_HEROE:
        im = cuadro_heroe(*c)
        if borde == 'filo':
            im = con_filo(im, c[3] + len(_filas(V.CABEZA)))
        cuadros.append(zapatos(im))
    return cuadros


def zapatos(im, desde=23):
    """Zapatos que se lean sobre el suelo oscuro: tenis rojos con punta gris clara (antes casi negros)."""
    im = im.copy(); px = im.load()
    for x in range(im.width):
        for y in range(desde, im.height):
            r, g, b, a = px[x, y]
            if not a: continue
            if (r, g, b) == (0xa0, 0x1d, 0x2b): px[x, y] = (0xb8, 0xb4, 0xbc, a)
            elif (r, g, b) == (0x31, 0x27, 0x35) and y >= desde + 2: px[x, y] = (0xa0, 0x1d, 0x2b, a)
    return im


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
    lamina([tira(heroe_cuadros('sin')), tira(heroe_cuadros('filo'))] + [tira(enemigo_cuadros(n)) for n in C.ENEMIGOS]).save(sal)
    print('listo:', sal)
