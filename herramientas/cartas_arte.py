"""Entrega 2: iconos de las cartas de mejora, sellito de las cartas de sello y candado del equipamiento.

Mismo lenguaje que los botones de habilidad (habilidades.py): insignia redonda de 24×24 con orilla oscura, aro y
relleno, y un solo símbolo claro sin orilla. Las habilidades son azules; las mejoras van en ámbar para no confundirse.

  mejora-fuerza.png     puño (Golpe más fuerte)
  mejora-rapido.png     cronómetro (Más rápido)
  mejora-alcance.png    flecha doble (Brazos largos)
  mejora-remate.png     estallido (Remate brutal)
  mejora-velocidad.png  tenis con ala (Piernas ligeras)
  mejora-aguante.png    corazón (Aguante)
  mejora-iman.png       imán (Imán)
  sellito.png           10×10, gema azul que va en la esquina del icono de las cartas de sello
  candado.png           12×14, espacios de objeto bloqueados

Uso: python3 herramientas/cartas_arte.py   (escribe en juego/arte/ y deja una lámina en el scratch si se da ruta)
"""
import math
import os
import sys

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

COL = {
    'k': '#191622',   # orilla (igual que los botones)
    'A': '#f09030',   # aro ámbar (o2)
    'D': '#582c38',   # relleno vino oscuro (paleta: heroe)
    'E': '#6e3a3a',   # relleno, media luna de luz arriba (paleta: s1)
    'w': '#fcfbf9',   # símbolo
    'y': '#fff1b8',   # sombra clara del símbolo (o4)
    'o': '#ffd860',   # oro (o3)
    'n': '#f09030',   # líneas internas (o2)
    'r': '#f04848',   # rojo (r3)
    'R': '#b0203a',   # rojo sombra (r2)
    'q': '#fbb3a6',   # rosa claro, brillo del corazón
    'g': '#b8b4bc',   # gris claro
    'h': '#777c85',   # gris
    'G': '#3e3a47',   # gris oscuro
    'b': '#2e6ad8',   # azul
    'c': '#5ac8f0',   # azul claro
    'l': '#b8f4ff',   # azul muy claro
    'B': '#1c3a78',   # azul oscuro
}


def rgba(c):
    h = COL[c]
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


def insignia():
    """Insignia redonda de 24×24: orilla k, aro ámbar y relleno café con una media luna más clara arriba."""
    im = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
    r = 12
    for y in range(24):
        for x in range(24):
            px, py = x + 0.5 - r, y + 0.5 - r
            d = math.hypot(px, py)
            if d > r:
                continue
            if d > r - 1.2:
                c = 'k'
            elif d > r - 2.5:
                c = 'A'
            else:
                c = 'E' if (py < -4 and math.hypot(px, py + 2.2) > r - 4.6) else 'D'
            im.putpixel((x, y), rgba(c))
    return im


def pon(im, texto, x0, y0):
    for y, fila in enumerate(texto.strip('\n').split('\n')):
        for x, ch in enumerate(fila):
            if ch != '.':
                im.putpixel((x0 + x, y0 + y), rgba(ch))


def centrado(texto, dy=0):
    filas = texto.strip('\n').split('\n')
    w, h = max(len(f) for f in filas), len(filas)
    im = insignia()
    pon(im, texto, (24 - w) // 2, (24 - h) // 2 + dy)
    return im


# Puño aprobado (habilidades.PUNO) con las líneas en ámbar.
PUNO = """
..ww.ww.ww...
..wwnwwnwwnww
..wwnwwnwwnww
..wwnwwnwwnww
.wwwnwwnwwnww
wwwwwwwwwwwww
wwnnnnnnnnwww
wwwwwwwwwwnww
ywwwwwwwwwnww
yynnnnnnnnwww
.yywwwwwwwwww
..yywwwwwwww.
...ywwwwwww..
...ywwwwwww..
...ywwwwwww..
"""

# Cronómetro: botón de oro, aro ámbar, esfera blanca, aguja oscura hacia arriba a la derecha y marcas a las 12, 3, 6 y 9.
CRONO = """
....ooo....
.....o.....
...nnnnn...
..nwwkwwn..
.nwwwwwkwn.
.nwwwwkwwn.
.nkwwkwwkn.
.nywwwwwwn.
.nywwwwwwn.
..nywkwwn..
...nnnnn...
"""

# Flecha doble: brazo que se estira hacia los dos lados.
ALCANCE = """
...w.........w...
..ww.........ww..
.wwwwwwwwwwwwwww.
wwwwwwwwwwwwwwwww
.yyyyyyyyyyyyyyy.
..yy.........yy..
...y.........y...
"""

# Estallido de golpe: ocho puntas blancas y centro de oro.
REMATE = """
......w......
......w......
..w..www..w..
...wwwwwww...
...wwnnnww...
.wwwnooonwww.
wwwwnooonwwww
.wwwnooonwww.
...wwnnnww...
...yywwwyy...
..y..yyy..y..
......y......
......y......
"""

# Tenis de bota alta mirando a la derecha, agujetas oscuras, suela ámbar y ala de 3 plumas en el talón.
TENIS = """
.....wwww........
www..wkwkw.......
.wwwwwwkwkw......
.....wwwkwkw.....
www..wwwwwwwww...
.wwwwwwwwwwwwwww.
.....wwwwwwwwwwww
yyy..nnnnnnnnnnnn
.yyyynnnnnnnnnnn.
"""

# Corazón rojo con brillo.
CORAZON = """
.rrr...rrr.
rqqrr.rrrrr
rqrrrrrrrrR
rrrrrrrrrrR
rrrrrrrrrRR
.rrrrrrrRR.
..rrrrrRR..
...rrrRR...
....rRR....
.....R.....
"""

# Imán de herradura rojo con puntas blancas.
IMAN = """
www.....www
www.....www
yyy.....yyy
rrr.....rrR
rrr.....rrR
rrr.....rrR
rrrr...rrRR
.rrrrrrrRR.
..rrrrRRR..
"""

SELLITO = """
....kk....
...kllk...
..kllcck..
.klccccbk.
klcccccbbk
kccccbbbBk
.kcbbbbBk.
..kbbbBk..
...kbBk...
....kk....
"""

CANDADO = """
...kkkkkk...
..khhhhhhk..
.khkkkkkkhk.
.khk....khk.
.khk....khk.
kkkkkkkkkkkk
kgggggggggGk
kgggggggggGk
kggggkkgggGk
kggggkkgggGk
kgggggkggGGk
kgggggkggGGk
kGGGGGGGGGGk
.kkkkkkkkkk.
"""


def grilla(texto):
    filas = texto.strip('\n').split('\n')
    im = Image.new('RGBA', (max(len(f) for f in filas), len(filas)), (0, 0, 0, 0))
    pon(im, texto, 0, 0)
    return im


def hojas():
    fuerza = insignia()
    pon(fuerza, PUNO, 5, 5)
    return {
        'mejora-fuerza.png': fuerza,
        'mejora-rapido.png': centrado(CRONO),
        'mejora-alcance.png': centrado(ALCANCE),
        'mejora-remate.png': centrado(REMATE),
        'mejora-velocidad.png': centrado(TENIS, 1),
        'mejora-aguante.png': centrado(CORAZON, 1),
        'mejora-iman.png': centrado(IMAN, 1),
        'sellito.png': grilla(SELLITO),
        'candado.png': grilla(CANDADO),
    }


def lamina(ruta):
    """Todas las piezas a ×1 y ×6 sobre el fondo del panel, para revisar."""
    piezas = list(hojas().values())
    fondo = (34, 32, 46, 255)
    w = sum(p.width + 4 for p in piezas) + 4
    chica = Image.new('RGBA', (w, 28), fondo)
    x = 4
    for p in piezas:
        chica.alpha_composite(p, (x, 2))
        x += p.width + 4
    grande = chica.resize((w * 6, 28 * 6), Image.NEAREST)
    out = Image.new('RGBA', (grande.width, grande.height + 28 * 2 + 8), fondo)
    out.alpha_composite(chica.resize((w * 2, 56), Image.NEAREST), (0, 0))
    out.alpha_composite(grande, (0, 64))
    out.save(ruta)


if __name__ == '__main__':
    arte = os.path.join(RAIZ, 'juego', 'arte')
    for nombre, im in hojas().items():
        im.save(os.path.join(arte, nombre))
        print(nombre, im.size)
    if len(sys.argv) > 1:
        lamina(sys.argv[1])
