"""Kit de estilo de Anime Survivors (etapa 0).

Los dibujos están hechos a mano, pixel por pixel, como cuadrículas de letras.
Cada letra es un color de la paleta cerrada (assets/referencia/paleta.json).

Genera:
- assets/kit/*.png            piezas sueltas a tamaño real
- assets/kit/escena-<op>.png  captura del juego a 270×480 (solo colores de paleta)
- assets/demos/e0-kit-<op>.png  lámina para mostrar al dueño

Uso: python3 herramientas/kit_estilo.py
"""
import json
import math
import os
import random

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
KIT = os.path.join(RAIZ, 'assets', 'kit')
DEMOS = os.path.join(RAIZ, 'assets', 'demos')

with open(os.path.join(RAIZ, 'assets', 'referencia', 'paleta.json')) as f:
    _p = json.load(f)

# Una letra por color de la paleta.
LETRAS = {
    'K': _p['contorno']['K'],
    '1': _p['asfalto']['a1'], '2': _p['asfalto']['a2'], '3': _p['asfalto']['a3'],
    '4': _p['asfalto']['a4'], '5': _p['asfalto']['a5'],
    'W': _p['blanco']['w'],
    'd': _p['piel']['s1'], 'e': _p['piel']['s2'], 'f': _p['piel']['s3'], 'g': _p['piel']['s4'],
    'P': _p['rosa']['p1'], 'p': _p['rosa']['p2'], 'q': _p['rosa']['p3'],
    'R': _p['rojo']['r1'], 'r': _p['rojo']['r2'], 't': _p['rojo']['r3'],
    'O': _p['oro']['o1'], 'o': _p['oro']['o2'], 'y': _p['oro']['o3'],
    'V': _p['verde']['v1'], 'v': _p['verde']['v2'], 'u': _p['verde']['v3'],
    'B': _p['azul']['b1'], 'b': _p['azul']['b2'], 'c': _p['azul']['b3'], 'C': _p['azul']['b4'],
    'M': _p['morado']['m1'], 'm': _p['morado']['m2'], 'n': _p['morado']['m3'], 'N': _p['morado']['m4'],
}


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


COLOR = {k: rgb(v) for k, v in LETRAS.items()}
COLOR['.'] = (0, 0, 0, 0)


def dibujo(texto, ancho, alto):
    """Convierte una cuadrícula de letras en imagen. Revisa la medida exacta."""
    filas = [f for f in texto.strip('\n').split('\n')]
    assert len(filas) == alto, f'alto {len(filas)} != {alto}'
    im = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    px = im.load()
    for y, fila in enumerate(filas):
        assert len(fila) == ancho, f'fila {y}: ancho {len(fila)} != {ancho}: {fila!r}'
        for x, c in enumerate(fila):
            px[x, y] = COLOR[c]
    return im


# ---------------------------------------------------------------- héroe 16×24
# Mira a la derecha (se voltea por código para la izquierda). Pelo rosa en
# picos, uniforme azul, cuello blanco, tenis rosas. Contorno K completo.
HEROE = dibujo('''
................
.....K....K.....
..K.KqK..KqK.K..
.KqKKqqKKqqqKqK.
.KpqWWqqqqWqqpK.
.KpqpqqqpqqpqpK.
.KPpppfpffpffpK.
.KPPpggggggggpK.
.KPPpfgKgggKgpK.
..KPpfgKgggKgK..
..KPfggggggggK..
...KKffggggfK...
..KKcWWWWWWcKK..
.KccbWWWWWWbccK.
.KbbKbWWWybKbbK.
.KbBKbbWWbbKBbK.
.KggKBbbbbBKggK.
..KKKBBBBBBKKK..
...KbbbKKbbbK...
...KBBBKKBBBK...
...KBBK..KBBK...
...KppqK.KppqK..
...KKKKK.KKKKK..
................
''', 16, 24)

# ------------------------------------------------------------- enemigo 16×16
# Maldición: bulto morado con cuernos, un solo ojo grande y boca con dientes.
# Mira a la derecha. Contorno selectivo: arriba M (morado oscuro), abajo K.
ENEMIGO = dibujo('''
..M.............
.MNM........MM..
.MnnM.MMMM.MNnM.
.MnnnMNNNNMnnnM.
..MnNNnnnnnnnM..
..MNnn4544nnnnM.
.Mnnn444KK4nnnM.
.KnnnK44KK4nnnK.
.KnnnnK444nnnnK.
.KnnnnnKKnnnnnK.
.KnnK4K4K4K4nnK.
..KmKKKKKKKKmK..
..KmK4K4K4K4mK..
...KmmmmmmmmK...
...KmmKKKKmmK...
...KKK....KKK...
''', 16, 16)

# --------------------------------------------------------------- suelo 16×16
# Asfalto de noche. Solo a1–a3, sin contorno. Tres variantes + paso de cebra.
SUELO_A = dibujo('''
1111111111111111
1111111111111111
1111112111111111
1111111111111111
1111111111111111
1211111111111211
1111111111111111
1111111111111111
1111111111111111
1111111121111111
1111111111111111
1111111111111111
1111111111111111
1112111111111111
1111111111112111
1111111111111111
''', 16, 16)

SUELO_B = dibujo('''
1111111111111111
1111111111111111
1111111111111111
1111111111211111
1111111111111111
1111111111111111
1111211111111111
1111111111111111
1111111111111121
1111111111111111
1111111111111111
1111111211111111
1111111111111111
1111111111111111
1111111111111111
1211111111111111
''', 16, 16)

SUELO_GRIETA = dibujo('''
1111111111111111
1111111111111111
1111111111111111
1111122111111111
1111111211111111
1111111211111111
1111111122111111
1111111111211111
1111111111211111
1111111111121111
1111111111111111
1111111111111111
1121111111111111
1111111111111111
1111111111111111
1111111111111111
''', 16, 16)

# Paso de cebra: franjas a2 (gastadas) sobre a1; brillo a3 arriba de cada franja.
CEBRA_V = dibujo('''
1111111111111111
1111111111111111
1111333333331111
1111222222221111
1111222222221111
1111222212221111
1111222222221111
1111222222221111
1111222222221111
1111222222221111
1111221222221111
1111222222221111
1111222222221111
1111222222121111
1111222222221111
1111222222221111
''', 16, 16)

# ------------------------------------------------------- ataque 16×32 (área)
# Tajo de energía: media luna. Centro blanco, orilla azul, sin contorno negro.
# Sale hacia la derecha (se voltea por código para la izquierda).
ATAQUE = dibujo('''
................
..b.............
...bb...........
....bcb.........
.....bccb.......
......bcCcb.....
.......bcCCc....
........bcWCc...
.........bCWCc..
.........bcWWCc.
..........bCWCc.
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bcWWCc
..........bCWCc.
.........bcWWCc.
.........bCWCc..
........bcWCc...
.......bcCCc....
......bcCcb.....
.....bccb.......
....bcb.........
...bb...........
..b.............
................
''', 16, 32)

# Chispa de impacto 8×8
CHISPA = dibujo('''
...C....
...W....
.c.W.c..
CWWWWWC.
.c.W.c..
...W....
...C....
........
''', 8, 8)

# ------------------------------------------------- experiencia 8×8 (recompensa)
GEMA = dibujo('''
...KK...
..KyyK..
.KyWyoK.
KyWyyooK
KyyyooOK
.KyooOK.
..KoOK..
...KK...
''', 8, 8)

# ------------------------------------------------------ números 5×7 (interfaz)
_NUM = {
    '0': '.WWW.|W...W|W..WW|W.W.W|WW..W|W...W|.WWW.',
    '1': '..W..|.WW..|..W..|..W..|..W..|..W..|.WWW.',
    '2': '.WWW.|W...W|....W|...W.|..W..|.W...|WWWWW',
    '3': 'WWWW.|....W|....W|.WWW.|....W|....W|WWWW.',
    '4': '...W.|..WW.|.W.W.|W..W.|WWWWW|...W.|...W.',
    '5': 'WWWWW|W....|WWWW.|....W|....W|W...W|.WWW.',
    '6': '.WWW.|W....|W....|WWWW.|W...W|W...W|.WWW.',
    '7': 'WWWWW|....W|...W.|..W..|..W..|..W..|..W..',
    '8': '.WWW.|W...W|W...W|.WWW.|W...W|W...W|.WWW.',
    '9': '.WWW.|W...W|W...W|.WWWW|....W|....W|.WWW.',
    ':': '.....|..W..|..W..|.....|..W..|..W..|.....',
}


def texto_pixel(s, color='W'):
    """Texto con letra 5×7 y contorno K de 1 px."""
    ancho = len(s) * 6 - 1 + 2
    im = Image.new('RGBA', (ancho, 9), (0, 0, 0, 0))
    px = im.load()
    puntos = []
    for i, ch in enumerate(s):
        for y, fila in enumerate(_NUM[ch].split('|')):
            for x, c in enumerate(fila):
                if c == 'W':
                    puntos.append((1 + i * 6 + x, 1 + y))
    for (x, y) in puntos:
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                px[x + dx, y + dy] = COLOR['K']
    for (x, y) in puntos:
        px[x, y] = COLOR[color]
    return im


# ------------------------------------------------------------------- utilidades
def voltear(im):
    return im.transpose(Image.FLIP_LEFT_RIGHT)


def destello(im):
    """Golpe recibido: todo el dibujo pasa a blanco, el contorno K se queda."""
    sal = im.copy()
    px = sal.load()
    for y in range(sal.height):
        for x in range(sal.width):
            if px[x, y][3] and px[x, y] != COLOR['K']:
                px[x, y] = COLOR['W']
    return sal


def sombra(lienzo, cx, cy, rx, ry):
    """Elipse K tramada al 50 % (cuadriculado), bajo los pies."""
    px = lienzo.load()
    for y in range(cy - ry, cy + ry + 1):
        for x in range(cx - rx, cx + rx + 1):
            if 0 <= x < lienzo.width and 0 <= y < lienzo.height:
                if ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1 and (x + y) % 2 == 0:
                    px[x, y] = COLOR['K']


def pegar(lienzo, im, x, y):
    lienzo.alpha_composite(im, (int(x), int(y)))


# ----------------------------------------------------------------------- escena
ANCHO, ALTO = 270, 480


def escena(semilla=7, claro=False):
    rnd = random.Random(semilla)
    lienzo = Image.new('RGBA', (ANCHO, ALTO), COLOR['1'])

    # Suelo: asfalto con variantes al azar. El cruce de Shibuya: pasos de cebra.
    variantes = [SUELO_A, SUELO_A, SUELO_B, SUELO_B, SUELO_GRIETA]
    arriba, abajo = CEBRA_V, CEBRA_V.transpose(Image.FLIP_TOP_BOTTOM)
    izq, der = arriba.transpose(Image.ROTATE_90), abajo.transpose(Image.ROTATE_90)  # giro de 90°, permitido
    for ty in range(0, ALTO + 16, 16):
        for tx in range(-8, ANCHO + 16, 16):
            pegar_seguro(lienzo, rnd.choice(variantes), tx, ty)
    for tx in range(-8, ANCHO + 16, 16):  # dos pasos de cebra que cruzan la pantalla
        for ty in (144, 336):
            pegar_seguro(lienzo, arriba, tx, ty)
            pegar_seguro(lienzo, abajo, tx, ty + 16)
    for ty in range(192, 320, 16):        # dos pasos de cebra a los lados
        for tx in (8, 216):
            pegar_seguro(lienzo, izq, tx, ty)
            pegar_seguro(lienzo, der, tx + 16, ty)
    if claro:  # opción B: el mismo suelo un escalón más claro (a1→a2, a2→a3)
        px = lienzo.load()
        sube = {COLOR['1']: COLOR['2'], COLOR['2']: COLOR['3'], COLOR['3']: COLOR['3']}
        for y in range(ALTO):
            for x in range(ANCHO):
                px[x, y] = sube[px[x, y]]

    hx, hy = 127, 228  # esquina del cuadro del héroe (pies en y+22)

    # Enemigos: horda que se cierra sobre el héroe.
    enemigos = []
    intentos = 0
    while len(enemigos) < 90 and intentos < 8000:
        intentos += 1
        ex = rnd.randint(-4, ANCHO - 12)
        ey = rnd.randint(26, ALTO - 20)
        d = math.hypot(ex - hx, (ey - hy - 6))
        if d < 30:
            continue
        # más juntos cerca del héroe, sin amontonarse del todo
        if any(abs(ex - a) < 11 and abs(ey - b) < 9 for a, b, _ in enemigos):
            continue
        if d > 150 and rnd.random() < 0.3:
            continue
        enemigos.append((ex, ey, False))

    # Tajo a la derecha del héroe y dos enemigos golpeados (destello blanco).
    ax, ay = hx + 17, hy - 5
    golpeados = [(hx + 31, hy - 2), (hx + 29, hy + 13)]
    enemigos = [e for e in enemigos
                if not (hx + 12 < e[0] < hx + 48 and hy - 18 < e[1] < hy + 30)]
    enemigos += [(golpeados[0][0], golpeados[0][1], False), (golpeados[1][0], golpeados[1][1], False)]

    # Experiencia en el suelo
    gemas = [(60, 120), (200, 96), (36, 300), (180, 380), (98, 410), (230, 250),
             (150, 140), (76, 214), (112, 268), (168, 300)]
    gemas = [(gx, gy) for gx, gy in gemas
             if not any(abs(gx - e[0] - 4) < 10 and abs(gy - e[1] - 6) < 10 for e in enemigos)]

    # Sombras primero
    for (ex, ey, _) in enemigos:
        sombra(lienzo, ex + 8, ey + 15, 6, 1)
    sombra(lienzo, hx + 8, hy + 22, 6, 2)

    for gx, gy in gemas:
        pegar_seguro(lienzo, GEMA, gx, gy)

    # Personajes ordenados de arriba hacia abajo (el de más abajo tapa al de arriba)
    cosas = [(ey + 16, 'e', ex, ey, g) for ex, ey, g in enemigos] + [(hy + 24, 'h', hx, hy, False)]
    for _, tipo, x, y, g in sorted(cosas):
        if tipo == 'h':
            pegar_seguro(lienzo, HEROE, x, y)
        else:
            im = ENEMIGO if x < hx else voltear(ENEMIGO)
            if g:
                im = destello(im)
            pegar_seguro(lienzo, im, x, y)

    # Ataque y chispas, por encima
    pegar_seguro(lienzo, ATAQUE, ax, ay)
    pegar_seguro(lienzo, CHISPA, hx + 43, hy - 6)

    # Interfaz mínima: barra de experiencia y reloj
    d = ImageDraw.Draw(lienzo)
    d.rectangle([0, 0, ANCHO - 1, 6], fill=COLOR['K'])
    d.rectangle([1, 1, 150, 5], fill=COLOR['b'])
    d.rectangle([1, 1, 150, 1], fill=COLOR['c'])
    d.rectangle([151, 1, ANCHO - 2, 5], fill=COLOR['B'])
    reloj = texto_pixel('03:27')
    pegar_seguro(lienzo, reloj, (ANCHO - reloj.width) // 2, 10)
    return lienzo


def pegar_seguro(lienzo, im, x, y):
    """Pega recortando lo que se sale del lienzo."""
    x, y = int(x), int(y)
    x0, y0 = max(0, -x), max(0, -y)
    x1, y1 = min(im.width, lienzo.width - x), min(im.height, lienzo.height - y)
    if x1 <= x0 or y1 <= y0:
        return
    lienzo.alpha_composite(im.crop((x0, y0, x1, y1)), (x + x0, y + y0))


# ----------------------------------------------------------------------- lámina
def fuente(t):
    for ruta in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
                 '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if os.path.exists(ruta):
            return ImageFont.truetype(ruta, t)
    return ImageFont.load_default()


def ampliar(im, n):
    return im.resize((im.width * n, im.height * n), Image.NEAREST)


def sobre_suelo(im, margen=4):
    """Pieza sobre un fondo de asfalto, para verla como en el juego."""
    f = Image.new('RGBA', (im.width + margen * 2, im.height + margen * 2), COLOR['1'])
    f.alpha_composite(im, (margen, margen))
    return f


def lamina(esc, salida):
    """Lámina para el dueño: captura de celular a la izquierda y piezas ampliadas a la derecha."""
    L = Image.new('RGBA', (1320, 1150), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    blanco, gris = (255, 255, 255, 255), (170, 170, 185, 255)
    d.text((40, 20), 'Kit de estilo — Shibuya de noche', font=fuente(38), fill=blanco)
    d.text((42, 70), 'A la izquierda, dentro del juego en celular (90 enemigos). A la derecha, cada pieza ampliada.',
           font=fuente(18), fill=gris)

    # celular
    x, y = 40, 110
    cap = ampliar(esc, 2)
    d.rounded_rectangle([x, y, x + cap.width + 40, y + cap.height + 40], radius=40,
                        fill=(8, 8, 12, 255), outline=(90, 90, 105, 255), width=3)
    L.alpha_composite(cap, (x + 20, y + 20))

    def pieza(im, x, y, rotulo, nota, n, margen=4):
        g = ampliar(sobre_suelo(im, margen), n)
        L.alpha_composite(g, (x, y))
        d.text((x, y + g.height + 6), rotulo, font=fuente(19), fill=blanco)
        d.text((x, y + g.height + 31), nota, font=fuente(14), fill=gris)

    pieza(HEROE, 670, 120, 'Héroe', '16×24', 8)
    pieza(ENEMIGO, 885, 120, 'Maldición', 'enemigo común, 16×16', 8)
    pieza(destello(ENEMIGO), 1100, 120, 'Al recibir golpe', 'destello de un instante', 8)

    pieza(ATAQUE, 670, 460, 'Tajo de energía', 'ataque, 16×32', 6)
    suelo = Image.new('RGBA', (48, 32))
    for i, t in enumerate((SUELO_A, SUELO_GRIETA, SUELO_B)):
        suelo.alpha_composite(t, (i * 16, 16))
        suelo.alpha_composite(CEBRA_V, (i * 16, 0))
    pieza(suelo, 850, 460, 'Suelo', 'asfalto y paso de cebra, 16×16', 5, margen=0)
    pieza(GEMA, 1130, 460, 'Experiencia', '8×8', 10, margen=3)

    # prueba en grises: recorte alrededor del héroe
    rec = esc.crop((0, 165, 270, 315)).convert('L').convert('RGBA')
    g = ampliar(rec, 2)
    L.alpha_composite(g, (670, 780))
    d.text((670, 780 + g.height + 6), 'Prueba en grises', font=fuente(19), fill=blanco)
    d.text((670, 780 + g.height + 31), 'sin color, el héroe y su ataque siguen siendo lo más claro de la pantalla',
           font=fuente(14), fill=gris)
    L.convert('RGB').save(salida)


def hoja_piezas(salida):
    """Todas las piezas juntas a tamaño real sobre asfalto (para el revisor)."""
    h = Image.new('RGBA', (96, 40), COLOR['1'])
    x = 4
    for im in (HEROE, ENEMIGO, destello(ENEMIGO), ATAQUE, GEMA, CHISPA):
        h.alpha_composite(im, (x, 4))
        x += im.width + 4
    h.save(salida)


def main():
    os.makedirs(KIT, exist_ok=True)
    for nombre, im in (('heroe', HEROE), ('enemigo', ENEMIGO), ('ataque', ATAQUE),
                       ('gema', GEMA), ('chispa', CHISPA), ('suelo-a', SUELO_A),
                       ('suelo-b', SUELO_B), ('suelo-grieta', SUELO_GRIETA),
                       ('suelo-cebra', CEBRA_V)):
        im.save(os.path.join(KIT, nombre + '.png'))
    esc = escena()
    esc.save(os.path.join(KIT, 'escena.png'))
    lamina(esc, os.path.join(DEMOS, 'e0-kit.png'))
    hoja_piezas(os.path.join(KIT, 'piezas.png'))
    print('listo')


if __name__ == '__main__':
    main()
