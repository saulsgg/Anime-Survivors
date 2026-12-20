"""Básico de 3 golpes y esquivar: poses del héroe y efectos (paso 2).

Regla de la biblia (sección 7): no se redibuja al héroe, se le mueven los brazos; los golpes son efectos aparte.
El azul es el color del héroe (puños, filo): los efectos van en blanco y azul claro.

Hojas que deja en juego/arte/ (las usa herramientas/arte_juego.py):
  heroe-golpes.png    10 columnas × 6 renglones, celdas de 26×28. El cuerpo va 4 px adentro de la celda
                      (queda espacio a los lados para el brazo estirado). Mira a la derecha; a la izquierda es espejo.
                      Columnas: las mismas 10 piernas de heroe.png (0–1 quieto, 2–5 de frente, 6–9 de lado).
                      Renglones: 0 golpe 1 (directo), 1 golpe 2 (cruzado), 2 preparación del remate, 3 remate,
                      4 arranca la roca y 5 la lanza (Lanzar escombros).
  heroe-esquivar.png  3 celdas de 26×28: pose del salto, estela azul entera, estela azul tramada.
  golpe-arco.png      3 cuadros × 8 direcciones, celdas de 16×16 (renglón 0 = derecha y sigue como el reloj:
                      abajo-derecha, abajo, abajo-izquierda, izquierda, arriba-izquierda, arriba, arriba-derecha).
  golpe-impacto.png   3 cuadros de 16×16 (chispa donde pega).
  remate-arco.png     4 cuadros × 8 direcciones, celdas de 32×32.
  remate-impacto.png  4 cuadros de 32×32 (estallido con onda).
  puno-aura.png       3 cuadros de 10×10 (energía azul en el puño mientras prepara el remate).
  boton-esquivar.png  2 celdas de 28×28 (listo / en espera).

Uso: python3 herramientas/golpes.py   (deja una lámina ampliada para revisar en assets/demos/)
"""
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import heroe_v2 as V           # noqa: E402
import animaciones as A        # noqa: E402

CELDA = 26          # ancho de la celda del héroe golpeando
MARGEN = 4          # el cuerpo (18 de ancho) va 4 px adentro
ALTO = A.ALTO

# Colores de los efectos (paleta base: blanco y azules).
EFECTO = {
    'w': '#fcfbf9',  # blanco
    '4': '#b8f4ff',  # azul muy claro
    '3': '#5ac8f0',  # azul claro
    '2': '#2e6ad8',  # azul
    '1': '#1c3a78',  # azul oscuro
    'k': '#191622',  # contorno (botón)
    'g': '#3e3a47',  # gris del botón en espera
    'h': '#777c85',  # gris claro del botón en espera
}

# ---------- brazos del héroe ----------
# Cada brazo: lista de (renglón del torso, columna, pixeles). Renglón 0 = cuello; -1 = última fila de la cabeza.
# Columnas en las del cuerpo (0–17); el brazo estirado se sale hasta la 21.
IZQ_NORMAL = [(2 + i, 0, f) for i, f in enumerate(A.BRAZO_IZQ['normal'])]
IZQ_CORTO = [(2 + i, 0, f) for i, f in enumerate(A.BRAZO_IZQ['corto'])]
DER_NORMAL = [(2 + i, 14, f) for i, f in enumerate(A.BRAZO_DER['normal'])]
DER_CORTO = [(2 + i, 14, f) for i, f in enumerate(A.BRAZO_DER['corto'])]

# Golpe 1, directo: el brazo del lado del enemigo sale recto a la altura del hombro.
DER_DIRECTO = [
    (1, 15, 'AAAAA'),
    (2, 14, 'QQWWFFA'),
    (3, 14, 'QPRWEFA'),
    (4, 14, 'AAAAAA'),
]
# Golpe 2, cruzado: el otro brazo cruza por delante del pecho, un renglón más abajo que el directo,
# con el canto de arriba en azul filo para que se lea como brazo y no como cinturón.
IZQ_CRUZADO = [
    (2, 2, 'AQQ'),
    (2, 16, 'AAAAA'),
    (3, 2, 'AQQ'),
    (3, 9, 'Z' * 7 + 'WWFFA'),
    (4, 3, 'A' + 'Z' * 5 + 'Q' * 7 + 'RWEFA'),
    (5, 3, 'A' + 'Q' * 5 + 'A' * 11),
    (6, 4, 'AAAAA'),
]
# Mientras cruza, el brazo del lado del enemigo sube en guardia (queda listo para el remate).
DER_GUARDIA = [
    (-1, 16, 'AA'),
    (0, 15, 'AFFA'),
    (1, 15, 'AEFA'),
    (2, 14, 'QQ'),
]
# Preparación del remate: el brazo se recoge, puño arriba junto al cuello (puño de 3 px para que se lea rápido).
DER_RECOGIDO = [
    (-1, 16, 'AAA'),
    (0, 15, 'AFFFA'),
    (1, 15, 'AEFFA'),
    (2, 14, 'QQWWWA'),
    (3, 14, 'QQRWA'),
    (4, 14, 'AQQA'),
    (5, 15, 'AA'),
]
# Remate: brazo estirado al máximo y puño grande.
DER_REMATE = [
    (0, 18, 'AA'),
    (1, 15, 'AAAFFA'),
    (2, 14, 'QQWWFFFA'),
    (3, 14, 'QPRWEFFA'),
    (4, 14, 'AAAAEEA'),
    (5, 18, 'AA'),
]

# Lanzar escombros: arranca un pedazo de suelo (roca en la mano, abajo, junto al pie) y lo lanza (brazo
# estirado hacia arriba y adelante, mano abierta). La roca usa los colores de las piedras del Golpe sísmico.
DER_ARRANCA = [
    (2, 14, 'QA'),
    (3, 14, 'QQA'),
    (4, 15, 'QRA'),
    (5, 15, 'ARWA'),
    (6, 16, 'AWFA'),
    (7, 15, 'AcFFEcA'),
    (8, 15, 'AuucupA'),
    (9, 15, 'ApppqqA'),
    (10, 16, 'AAAAA'),
]
DER_LANZA = [
    (-1, 19, 'AA'),
    (0, 17, 'AAFFA'),
    (1, 15, 'AAQWFFA'),
    (2, 14, 'QQRWWEA'),
    (3, 14, 'QQAAAA'),
]

C.COLORES.setdefault('Z', A.FILO)
C.COLORES.setdefault('c', '#cfc8ba')   # roca: luz
C.COLORES.setdefault('u', '#9aa4ae')   # roca: cara de arriba
C.COLORES.setdefault('p', '#5a6e80')   # roca: canto
C.COLORES.setdefault('q', '#3a4a5c')   # roca: sombra   # canto azul del brazo que cruza por delante del pecho

# renglón de la hoja: los dos brazos, en el orden en que se dibujan
POSES = [
    (IZQ_CORTO, DER_DIRECTO),      # 0 golpe 1
    (DER_GUARDIA, IZQ_CRUZADO),    # 1 golpe 2 (el brazo que cruza se dibuja encima)
    (IZQ_NORMAL, DER_RECOGIDO),    # 2 preparación
    (IZQ_CORTO, DER_REMATE),       # 3 remate
    (IZQ_NORMAL, DER_ARRANCA),     # 4 arranca la roca (Lanzar escombros)
    (IZQ_CORTO, DER_LANZA),        # 5 la lanza
]


def cuadro(piernas, baja, brazos, borde=None):
    """Un cuadro del héroe en celda de 26×28 con los brazos que se le pidan."""
    cabeza = A._filas(V.CABEZA)
    torso = A._filas(A.TORSO)
    pies = A._filas(A.PIERNAS[piernas])
    cuerpo = [['.'] * A.ANCHO for _ in range(baja)] + cabeza + torso + pies
    assert len(cuerpo) == ALTO, (piernas, len(cuerpo))
    filas = [['.'] * CELDA for _ in range(ALTO)]
    for y, f in enumerate(cuerpo):
        for x, c in enumerate(f):
            filas[y][MARGEN + x] = c
    y0 = baja + len(cabeza)
    for brazo in brazos:
        for r, col, pix in brazo:
            for i, c in enumerate(pix):
                if c != '.':
                    filas[y0 + r][MARGEN + col + i] = c
    im = C.dibuja('\n'.join(''.join(f) for f in filas))
    if (borde or A.BORDE) == 'filo':
        im = A.con_filo(im, y0)
    return A.zapatos(im)


def heroe_golpes():
    """Hoja de 10 × 6: cada pose de golpe con cada una de las 10 piernas."""
    hoja = Image.new('RGBA', (CELDA * len(A.CUADROS_HEROE), ALTO * len(POSES)), (0, 0, 0, 0))
    for r, (izq, der) in enumerate(POSES):
        for c, (piernas, _i, _d, baja) in enumerate(A.CUADROS_HEROE):
            hoja.alpha_composite(cuadro(piernas, baja, [izq, der]), (c * CELDA, r * ALTO))
    return hoja


def _silueta(im, color, salto=2):
    """Silueta tramada de un solo color: en tablero (salto 2) o más rala (salto 4)."""
    r = tuple(int(color[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    sal = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for y in range(im.height):
        for x in range(im.width):
            if im.getpixel((x, y))[3] and (x + y) % 2 == 0 and (salto == 2 or (x - y) % 4 == 0):
                sal.putpixel((x, y), r)
    return sal


def heroe_esquivar():
    """Pose del salto (zancada, brazos recogidos) y sus dos estelas azules, tramadas para que no tapen."""
    pose = cuadro('zancada_a', 1, [IZQ_CORTO, DER_CORTO])
    return A.tira([pose, _silueta(pose, EFECTO['2']), _silueta(pose, EFECTO['1'], 4)])


# ---------- efectos ----------
def _rejilla(texto):
    return A._rejilla(texto, EFECTO)


def _arco(tam, ang, radio, medio, grosor, avance, colores, huecos=False):
    """Media luna que abre hacia `ang` (grados, 0 = derecha, como el reloj). Se dibuja directo en cada dirección."""
    im = Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    frente, atras, punta = colores
    for y in range(tam):
        for x in range(tam):
            px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2
            u, v = px * co + py * se, -px * se + py * co
            if abs(v) >= medio:
                continue
            borde = avance - (radio - math.sqrt(radio * radio - v * v))
            ancho = grosor * (1 - (v / medio) ** 2)
            hondo = borde - u
            if not (0 <= hondo <= max(ancho, 0.75)):
                continue
            if abs(v) > medio * 0.72:
                c = punta
            elif hondo <= ancho * 0.45:
                c = frente
            else:
                c = atras
            if huecos and c != frente and (x + y) % 2:
                continue
            h = EFECTO[c]
            im.putpixel((x, y), (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255))
    return im if huecos else _sin_sueltos(im)


def _sin_sueltos(im):
    """Quita los pixeles que quedaron solos (sin ningún vecino)."""
    sal = im.copy()
    for y in range(im.height):
        for x in range(im.width):
            if not im.getpixel((x, y))[3]:
                continue
            vecinos = sum(1 for dx in (-1, 0, 1) for dy in (-1, 0, 1) if (dx or dy)
                          and 0 <= x + dx < im.width and 0 <= y + dy < im.height
                          and im.getpixel((x + dx, y + dy))[3])
            if not vecinos:
                sal.putpixel((x, y), (0, 0, 0, 0))
    return sal


def _hoja_arcos(tam, cuadros):
    hoja = Image.new('RGBA', (tam * len(cuadros), tam * 8), (0, 0, 0, 0))
    for d in range(8):
        for i, k in enumerate(cuadros):
            hoja.alpha_composite(_arco(tam, d * 45, **k), (i * tam, d * tam))
    return hoja


def golpe_arco():
    return _hoja_arcos(16, [
        dict(radio=6, medio=5.2, grosor=2.4, avance=3, colores='w43'),
        dict(radio=7, medio=6.4, grosor=3.2, avance=5, colores='432'),
        dict(radio=8, medio=7.2, grosor=2.4, avance=6.5, colores='322', huecos=True),
    ])


def remate_arco():
    return _hoja_arcos(32, [
        dict(radio=12, medio=9, grosor=4, avance=6, colores='w43'),
        dict(radio=14, medio=12, grosor=6, avance=10, colores='w43'),
        dict(radio=15, medio=14, grosor=5, avance=13, colores='432'),
        dict(radio=16, medio=15, grosor=3.4, avance=14.5, colores='322', huecos=True),
    ])


IMPACTO = ["""
................
................
.......33.......
.......44.......
...3...44...3...
....4..ww..4....
.....4wwww4.....
..344wwwwww443..
..344wwwwww443..
.....4wwww4.....
....4..ww..4....
...3...44...3...
.......44.......
.......33.......
................
................
""", """
................
.......33.......
.......33.......
..3....44....3..
...3........3...
....4......4....
.......44.......
.334..4ww4..433.
.334..4ww4..433.
.......44.......
....4......4....
...3........3...
..3....44....3..
.......33.......
.......33.......
................
""", """
.......22.......
.......33.......
..2..........2..
...3........3...
................
................
................
23............32
23............32
................
................
................
...3........3...
..2..........2..
.......33.......
.......22.......
"""]

AURA = ["""
....3.....
...33.....
...343....
..3443.3..
..34w43...
.234ww43..
.234ww432.
..234432..
...2222...
..........
""", """
.....3....
.3...33...
..3.343...
..33443...
..34w443..
.234ww43..
.234ww432.
..234432..
...2222...
..........
""", """
...3......
...33..3..
..3343.3..
..3443....
.334w43...
.234ww43..
.234ww432.
..234432..
...2222...
..........
"""]


def _anillo(im, radio, grosor, color, sectores=None, giro=0.0, lleno=0.5):
    """Anillo centrado; con `sectores`, solo se pintan rayas (tantas como diga)."""
    tam = im.width
    h = EFECTO[color]
    r = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    for y in range(tam):
        for x in range(tam):
            px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2
            d = math.hypot(px, py)
            if abs(d - radio) > grosor / 2:
                continue
            if sectores:
                a = (math.degrees(math.atan2(py, px)) + giro) % (360 / sectores)
                if a > 360 / sectores * lleno:
                    continue
            im.putpixel((x, y), r)


def _disco(im, radio, color):
    _anillo(im, radio / 2, radio, color)


def _rayos(im, largo, desde, color, diagonales=True):
    """Rayos en cruz (2 px de ancho) y en diagonal (1 px), del radio `desde` al `largo`."""
    tam = im.width
    m = tam // 2
    h = EFECTO[color]
    r = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    for i in range(desde, largo):
        for a, b in ((m + i, m - 1), (m + i, m), (m - 1 - i, m - 1), (m - 1 - i, m),
                     (m - 1, m + i), (m, m + i), (m - 1, m - 1 - i), (m, m - 1 - i)):
            im.putpixel((a, b), r)
    if diagonales:
        for i in range(max(desde - 2, 0), int(largo * 0.6)):
            for a, b in ((m + i, m + i), (m - 1 - i, m + i), (m + i, m - 1 - i), (m - 1 - i, m - 1 - i)):
                im.putpixel((a, b), r)


def _puas(im, puas, color):
    """Púas sueltas hacia afuera: lista de (ángulo, radio de inicio, radio final, ancho en px)."""
    tam = im.width
    h = EFECTO[color]
    r = (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    for ang, r0, r1, ancho in puas:
        ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
        for y in range(tam):
            for x in range(tam):
                px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2
                largo = px * ca + py * sa
                lado = abs(-px * sa + py * ca)
                if r0 <= largo <= r1 and lado <= ancho / 2 * (1 - 0.6 * (largo - r0) / max(r1 - r0, 1)):
                    im.putpixel((x, y), r)


# Púas desiguales (ángulo, largo): a propósito sin simetría, para que sea estallido y no mira ni ojo.
_PUAS = [(8, 13), (52, 9), (101, 12), (148, 8), (197, 13), (243, 10), (291, 12), (333, 8)]


def remate_impacto():
    cuadros = []
    # 1: destello: disco blanco con rayos (el único cuadro con blanco puro)
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    _rayos(im, 12, 0, '3')
    _rayos(im, 9, 0, '4')
    _disco(im, 5.2, '4')
    _disco(im, 3.6, 'w')
    _rayos(im, 6, 0, 'w', False)
    cuadros.append(im)
    # 2: estallido: púas desiguales que salen, centro ya hueco
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    _puas(im, [(a, 3.5, l, 3.2) for a, l in _PUAS], '3')
    _puas(im, [(a, 4.5, l - 3, 1.6) for a, l in _PUAS], '4')
    cuadros.append(im)
    # 3: las púas se alejan y adelgazan
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    _puas(im, [(a + 4, 8, l + 2.5, 2.2) for a, l in _PUAS], '3')
    cuadros.append(im)
    # 4: quedan chispas
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    _puas(im, [(a + 7, l + 1, l + 3.2, 2.0) for a, l in _PUAS], '2')
    cuadros.append(im)
    return A.tira(cuadros)


BOTON = """
..........kkkkkkkk..........
.......kkk22222222kkk.......
.....kk22211111111222kk.....
....k2211111111111111221k...
...k221111111111111111122k..
..k22111111111111111111122k.
..k21111111111111111111112k.
.k2211114411111144111111122k
.k2111111441111114411111112k
.k2111111144111111441111112k
k221111111144111111441111122
k211111111114411111144111112
k211111111111441111114411112
k21111111111114w11111144w112
k21111111111114w11111144w112
k211111111111441111114411112
k211111111114411111144111112
k221111111144111111441111122
.k2111111144111111441111112k
.k2111111441111114411111112k
.k2211114411111144111111122k
..k21111111111111111111112k.
..k22111111111111111111122k.
...k221111111111111111122k..
....k2211111111111111221k...
.....kk22211111111222kk.....
.......kkk22222222kkk.......
..........kkkkkkkk..........
"""


def boton_esquivar():
    listo = _rejilla(BOTON)
    espera = _rejilla(BOTON.replace('2', 'h').replace('1', 'g').replace('4', 'h').replace('w', 'h'))
    return A.tira([listo, espera])


def hojas():
    """Todas las hojas del paso 2, con el nombre de archivo que llevan en juego/arte/."""
    return {
        'heroe-golpes.png': heroe_golpes(),
        'heroe-esquivar.png': heroe_esquivar(),
        'golpe-arco.png': golpe_arco(),
        'golpe-impacto.png': A.tira([_rejilla(t) for t in IMPACTO]),
        'remate-arco.png': remate_arco(),
        'remate-impacto.png': remate_impacto(),
        'puno-aura.png': A.tira([_rejilla(t) for t in AURA]),
        'boton-esquivar.png': boton_esquivar(),
    }


def lamina(z=6, fondo=(46, 51, 61)):
    hs = list(hojas().values())
    w = max(h.width for h in hs) * z + 20
    alto = sum(h.height * z + 10 for h in hs) + 10
    L = Image.new('RGB', (w, alto), fondo)
    y = 10
    for h in hs:
        g = h.resize((h.width * z, h.height * z), Image.NEAREST)
        L.paste(g, (10, y), g)
        y += g.height + 10
    return L


if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else os.path.join(C.DEMOS, 'e4-golpes-cuadros.png')
    lamina().save(sal)
    print('listo:', sal)
