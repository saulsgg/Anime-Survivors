"""Entrega 3: cosas de la calle que se rompen y objetos que sueltan (docs/diseno-etapa-juego.md, sección 8).

Cosas que se rompen (tira de 2 cuadros: 0 = entera, 1 = rota; ancla al centro de abajo):
  rompible-maquina.png  16×26  máquina expendedora
  rompible-bote.png     12×16  bote de basura
  rompible-cajas.png    16×14  dos cajas de cartón
  rompible-farol.png    10×16  farol de papel (chōchin)
Objetos (12×12, un cuadro):
  objeto-onigiri.png, objeto-bento.png, objeto-ramen.png, objeto-iman.png,
  objeto-reloj.png, objeto-talisman.png, objeto-dedo.png (lote 3b)

Contorno oscuro de 1 px, luz de arriba a la izquierda, 2–3 tonos por parte. Cada letra es un color (COL).

Uso: python3 herramientas/objetos_arte.py [lamina.png]   (escribe en juego/arte/; con ruta deja una lámina de revisión)
"""
import os
import sys

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

COL = {
    'k': '#191622',   # contorno
    'W': '#fcfbf9',   # blanco puro (brillo)
    'w': '#f4efe6',   # blanco
    'v': '#c8d0d8',   # sombra clara (a5)
    'x': '#8a9cac',   # gris azulado (a4)
    'g': '#b8b4bc',   # gris claro
    'h': '#777c85',   # gris
    'G': '#3e3a47',   # gris oscuro
    'r': '#f04848',   # rojo luz (r3)
    'R': '#b0203a',   # rojo (r2)
    'D': '#5c1030',   # rojo sombra (r1)
    'y': '#fff1b8',   # oro claro (o4)
    'o': '#ffd860',   # oro (o3)
    'n': '#f09030',   # ámbar (o2)
    'O': '#a8501e',   # ámbar oscuro (o1)
    'L': '#7ad860',   # verde luz (v3)
    'e': '#2f8a4a',   # verde (v2)
    'E': '#1e4a3a',   # verde oscuro (v1)
    'N': '#16231e',   # alga nori
    'p': '#f08aa8',   # rosa (p3)
    'P': '#c84a7a',   # rosa fuerte (p2)
    'l': '#b8f4ff',   # azul muy claro (b4)
    'c': '#5ac8f0',   # azul claro (b3)
    'b': '#2e6ad8',   # azul (b2)
    'B': '#1c3a78',   # azul oscuro (b1)
    'z': '#8fb88f',   # verde bote luz
    'q': '#5a8a5a',   # verde bote
    'Q': '#3a5e3e',   # verde bote sombra
    'i': '#d8a868',   # cartón luz
    'm': '#b07a48',   # cartón
    'j': '#7a5030',   # cartón sombra
    't': '#c89058',   # madera / varilla
}


def rgba(c):
    h = COL[c]
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


def dibujo(texto, ancho, alto):
    filas = [f for f in texto.strip('\n').split('\n')]
    filas = [f.strip() for f in filas]
    assert len(filas) == alto, f'alto {len(filas)} != {alto}'
    im = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    for y, fila in enumerate(filas):
        assert len(fila) == ancho, f'fila {y}: {len(fila)} != {ancho}: {fila}'
        for x, ch in enumerate(fila):
            if ch != '.':
                im.putpixel((x, y), rgba(ch))
    return im


def tira(cuadros):
    w, h = cuadros[0].size
    t = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        t.alpha_composite(c, (i * w, 0))
    return t


# ---------------------------------------------------------------- objetos (12×12)

ONIGIRI = """
....kkkk....
...kwWwwk...
..kwWwwwwk..
..kwwwwvwk..
.kwwwwwwwvk.
.kwvwwwwwvk.
kwwwNNNNwvvk
kwwNEENNNvvk
kwvNENNNNvvk
kvvNNNNNNvvk
.kvNNNNNNvk.
..kkkkkkkk..
"""

BENTO = """
............
............
............
.kkkkkkkkkk.
khhhhhhhhhGk
khwWwwGoyoGk
khwrwwGnonGk
khwwwvGLeLGk
khvvvvGeEeGk
kGGGGGGGGGGk
kGDDDDDDDDGk
.kkkkkkkkkk.
"""

RAMEN = """
...kkk..v...
..kENk.v.w..
.kkENkkkwkk.
kwkENkwwwwwk
kOykNNkWnwOk
kyoyoyyPwPOk
kwwwwwwwwwvk
kRrRRRRRRRDk
kRRwRRwRRwDk
.kDRRRRRRDk.
..kDDDDDDk..
...kkkkkk...
"""

IMAN = """
..kkkkkkkk..
.krrrrrrRRk.
krrRRRRRRRDk
krRkkkkkkRDk
krRk....kRDk
krRk....kRDk
kkkk.kk.kkkk
kWgk.yo.kgxk
kwgkkonkkgxk
kwgk.nO.kgxk
kkkk.kk.kkkk
............
"""

# ---------------------------------------------------------------- cosas que se rompen

MAQUINA = """
.kkkkkkkkkkkkkk.
krrrrrrrrrrrrDDk
krkkkkkkkkkkRDDk
krkWlllllllkRDDk
krklllllllckRDDk
krkkkkkkkkkkRDDk
krkBBBBBBBBkRDDk
krklrBoBeBwkRDDk
krkBRBnBEBgkRDDk
krkhhhhhhhhkRDDk
krkBlBrBcBokRDDk
krkBBBRBbBnkRDDk
krkhhhhhhhhkRDDk
krkBwBeBlBrkRDDk
krkBgBEBBlRkRDDk
krkkkkkkkkkkRDDk
krRoRoRoRhkRRDDk
krRRRRRRRhkRRDDk
krRRRRRRRRRRRDDk
krRkkkkkkkkRRDDk
krRkGGGGGGkRRDDk
krRkhhhhhhkRRDDk
krRkkkkkkkkRRDDk
krRRRRRRRRRRRDDk
kDDDDDDDDDDDDDDk
.kkkkkkkkkkkkkk.
"""

MAQUINA_ROTA = """
.kkkkkkkkkk.....
krrrrrrrrrrkk...
krkkkkkkkkkkRk..
krkGhGGhGGGkRDk.
krkGGGhGGhGkRDDk
krkkkkkkkkkkRDDk
krkBkkBBkBBkRDDk
krklkkkkkkwkRDDk
krkBkk.kkBgkRDDk
krkhhk.kkhhkRDDk
krkBlkkkkBokRDDk
krkBBBkkBBnkRDDk
krkhhhhkhhhkRDDk
krkBwBkklBrkRDDk
krkBgBkkkBRkRDDk
krkkkkkkkkkkRDDk
krRGRoRGRhkRRDDk
krRRDRRRRhkRRDDk
krRRDDRRRRRRRDDk
krRkkkkkkkkRRDDk
krRkkkkkkkkRRDDk
krRkhkGGGGkRRDDk
krRkkhkkkkkRRDDk
krRRRRhRRRRRRDDk
kDDDDDDDDDDDDDDk
.kkkkkkkkkkkkkk.
"""

BOTE = """
....kkkk....
....kz.k....
..kkkzqkkk..
.kzzzqqqqQk.
kzqqqqqqqQQk
kkkkkkkkkkkk
kzqQqqQqqQQk
kzqQqqQqqQQk
kzqQwwwwqQQk
kzqQwggwqQQk
kzqQwwwwqQQk
kzqQqqQqqQQk
kzqQqqQqqQQk
kzqQqqQqqQQk
kQQQQQQQQQQk
.kkkkkkkkkk.
"""

BOTE_ROTO = """
............
............
............
............
............
............
............
.kkkkkkkk...
kzzzzzzzzk..
kzqQqqQqkGk.
kqqQqqQqkGGk
kqqQqqQqkGGk
kqqQqqQqkGkk
kQQQQQQQkkWk
.kkkkkkkkrwk
.........kkk
"""

CAJAS = """
..kkkkkkkkkkk...
..kiiiiyiiiik...
..kiiiiyiiiik...
..kmmmmymmmjk...
..kmmmmymmmjk...
..kmmmmmmmmjk...
kkkkkkkkkkkkkkkk
kiiiiiiyiiiiiiik
kmmmmmmymmmmmmjk
kmmjmmmymmmmmmjk
kmjjjmmymmmmmmjk
kmmjmmmmmmmmmmjk
kjjjjjjjjjjjjjjk
.kkkkkkkkkkkkkk.
"""

CAJAS_ROTA = """
................
................
................
................
.kk..........kk.
kiik........kiik
.kiik......kiik.
..kkkkkkkkkkkk..
kiikGGGGGGGGkiik
kmmmkkkkkkkkmmjk
kmmjmmmkkmmmmmjk
kmjjjmmmkmmmmmjk
kjjjjjjjjkjjjjjk
.kkkkkkkkkkkkkk.
"""

FAROL = """
...kkkk...
..kGhhGk..
.kkkkkkkk.
.kRrrrRDk.
kRrrrrrRDk
kDDDDDDDDk
kRryonrRDk
kRrooonRDk
kDDDDDDDDk
kRrynnrRDk
kRrrrrrRDk
kDDDDDDDDk
.kRRRRRDk.
.kkkkkkkk.
..kGhhGk..
...kkkk...
"""

FAROL_ROTO = """
...kkkk...
..kGhhGk..
.kkkkkkkk.
.kRRRk..k.
kRRRRktttk
kDDDDk..kk
kRRRRRkttk
kRRRRRk.k.
kDDDDDDkk.
kRRRRRRRDk
kRkRRRRRDk
kDDkDDDDDk
.kRRRRRDk.
.kkkkkkkk.
..kGhhGk..
...kkkk...
"""


# Lote 3b: reloj de bolsillo (esfera azul hielo = congela), talismán de papel (ofuda) y dedo de Sukuna.
RELOJ = """
....kkkk....
....kyok....
...kkyokk...
..kyoooonk..
.kyolWllonk.
.kolWkllnnk.
.kollkllcnk.
.kollkkkcnk.
.kollllccnk.
.konlcccnOk.
..knnnnnOk..
...kkkkkk...
"""

TALISMAN = """
.....kkk....
....kWwvk...
...kwwwwvk..
...kRRRRDk..
...kwRRRvk..
...kwwRwvk..
...kwRRRvk..
...kwRwRvk..
...kwwwwvk..
...kwwwwvk..
...kvvvvxk..
...kkkkkkk..
"""

DEDO = """
.....kkkk...
....kWggk...
....kgggjk..
....kimmjk..
....kjDDjk..
...kimmjk...
...kimmjk...
...kimmjk...
...kjDDjk...
..kimmjk....
..kRRRDk....
...kkkk.....
"""


def hojas():
    return {
        'objeto-onigiri.png': dibujo(ONIGIRI, 12, 12),
        'objeto-bento.png': dibujo(BENTO, 12, 12),
        'objeto-ramen.png': dibujo(RAMEN, 12, 12),
        'objeto-iman.png': dibujo(IMAN, 12, 12),
        'objeto-reloj.png': dibujo(RELOJ, 12, 12),
        'objeto-talisman.png': dibujo(TALISMAN, 12, 12),
        'objeto-dedo.png': dibujo(DEDO, 12, 12),
        'rompible-maquina.png': tira([dibujo(MAQUINA, 16, 26), dibujo(MAQUINA_ROTA, 16, 26)]),
        'rompible-bote.png': tira([dibujo(BOTE, 12, 16), dibujo(BOTE_ROTO, 12, 16)]),
        'rompible-cajas.png': tira([dibujo(CAJAS, 16, 14), dibujo(CAJAS_ROTA, 16, 14)]),
        'rompible-farol.png': tira([dibujo(FAROL, 10, 16), dibujo(FAROL_ROTO, 10, 16)]),
    }


def lamina(hs, ruta, z=6):
    """Todo junto sobre un trozo de acera del juego: a tamaño real arriba y ampliado abajo."""
    suelo = Image.open(os.path.join(RAIZ, 'juego', 'arte', 'suelo.png')).convert('RGBA')
    piezas = list(hs.values())
    ancho = sum(p.width for p in piezas) + 6 * (len(piezas) + 1)
    alto = max(p.height for p in piezas) + 12
    real = suelo.crop((0, 0, ancho, alto)).copy()
    x = 6
    for p in piezas:
        real.alpha_composite(p, (x, alto - 6 - p.height))
        x += p.width + 6
    grande = real.resize((ancho * z, alto * z), Image.NEAREST)
    out = Image.new('RGBA', (ancho * z, alto * 3 + alto * z + 8), (40, 40, 48, 255))
    out.alpha_composite(real.resize((ancho * 3, alto * 3), Image.NEAREST), (0, 0))
    out.alpha_composite(grande, (0, alto * 3 + 8))
    out.save(ruta)


if __name__ == '__main__':
    hs = hojas()
    destino = os.path.join(RAIZ, 'juego', 'arte')
    for nombre, im in hs.items():
        im.save(os.path.join(destino, nombre))
    if len(sys.argv) > 1:
        lamina(hs, sys.argv[1])
