"""Entrega 2 de Itadori: Barrido y Embestida (poses del héroe, efectos y botones).

Mismo héroe de siempre (cabeza y torso aprobados); aquí se le cambian piernas y brazos.
Los efectos van en blanco y los azules del héroe, como los golpes (biblia, sección 7).

Hojas que deja en juego/arte/ (las usa herramientas/arte_juego.py):
  heroe-barrido.png     4 cuadros de 36×28: patada giratoria (0 pierna a la derecha, 1 por delante,
                        2 a la izquierda, 3 atrás). Ancla: centro abajo, como el héroe. Mira a la derecha.
  barrido-arco.png      5 cuadros de 72×44: el arco del giro (cuarto, media, tres cuartos, entera, tramada).
                        Centro (36,22) = pies del héroe 6 px arriba. Mitad de arriba debajo de los personajes,
                        mitad de abajo encima.
  barrido-jala.png      5 cuadros de 128×72: el giro grande del sello Jala hacia ti, con rayas que van hacia adentro.
  boton-barrido.png     2 celdas de 24×24 (listo / en espera): pie con estela circular.
  heroe-embestida.png   5 cuadros de 30×28: 0 agachado, 1 y 2 carrera, 3 estela tramada, 4 estela rala.
  embestida-golpe.png   4 cuadros de 32×32: estallido del golpe final.
  embestida-estela.png  3 cuadros de 12×8: manchita de energía en el suelo (sello Deja estela).
  boton-embestida.png   2 celdas de 24×24: silueta corriendo con líneas de velocidad.

Uso: python3 herramientas/entrega2_arte.py   (deja una lámina ampliada en assets/demos/)
"""
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import heroe_v2 as V           # noqa: E402
import animaciones as A        # noqa: E402
import golpes as G             # noqa: E402
import habilidades as H        # noqa: E402

ALTO = A.ALTO          # 28
CAB = A._filas(V.CABEZA)
TOR = A._filas(A.TORSO)

# De espaldas (para el giro del Barrido): la nuca toda de pelo, la capucha roja colgando sobre la espalda.
CABEZA_ESPALDA = """
..........AA......
....AA.AAABAAA....
....ABABBBBBBAAA..
..AAABBBBBBBBBBA..
..ABBBBBBBBBBCDAAA
AAADBCBBBBBCBBBBBA
ADDBBBBBBBBBDBBDA.
.ADDDBBBBBBBBBDBDA
ADDDBBDBBBDBBBBDA.
.ADDBBBDBBBBDBDAA.
..ADDBBBBDBBBDDA..
..ADDDBDBBDBDDDA..
..AEADDDDDDDDAEA..
...AADDDAADDDAA...
...AAAAAAAAAAAA...
..AHHIIHAAHIIHHA..
"""
TORSO_ESPALDA = """
..AHIIIIHAHIIIIHA.
..APHHIIHAHIIHHQA.
....AAHHHAHHHAA...
.....APQAAAQQA....
.....APQQQQQQA....
.....APPQQQQQA....
....APPAAAAAPA....
"""
CAB_E = A._filas(CABEZA_ESPALDA)
TOR_E = A._filas(TORSO_ESPALDA)


def _rgba(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


# ---------- poses del héroe ----------
def pose(ancho, cuerpo_x, baja, capas, filo=True, adelanta=0, espalda=False):
    """Héroe sin brazos ni piernas (cabeza y torso) en una celda de `ancho`×28, con capas encima.

    `capas`: lista de (renglón, columna, pixeles) en coordenadas de la celda; '.' deja lo que había
    y ',' borra (transparente)."""
    filas = [['.'] * ancho for _ in range(ALTO)]
    for y, f in enumerate(CAB_E + TOR_E if espalda else CAB + TOR):
        dx = adelanta if y < len(CAB) else 0
        for x, c in enumerate(f):
            if c != '.':
                filas[baja + y][cuerpo_x + dx + x] = c
    for r, col, pix in capas:
        for i, c in enumerate(pix):
            if c == '.':
                continue
            filas[r][col + i] = '.' if c == ',' else c
    im = C.dibuja('\n'.join(''.join(f) for f in filas))
    return A.con_filo(im, baja + len(CAB)) if filo else im


def _bloque(r0, c0, texto):
    """Un bloque de texto como capas: cada renglón empieza en (r0 + i, c0)."""
    return [(r0 + i, c0, f) for i, f in enumerate(texto.strip('\n').split('\n'))]


def _brazo(lista, r0, c0):
    """Brazo de golpes.py (renglón del torso, columna del cuerpo) pasado a la celda."""
    return [(r0 + r, c0 + c, p) for r, c, p in lista]


# brazo izquierdo estirado hacia la izquierda (espejo del directo): equilibrio en el giro
IZQ_ESTIRADO = [(1, -2, 'AAAAA'), (2, -3, 'AFFWWQQ'), (3, -3, 'AFEWRPQ'), (4, -2, 'AAAAAA')]
# brazo derecho estirado hacia la derecha (el directo tal cual, un poco más bajo)
DER_ESTIRADO = [(2, 15, 'AAAAA'), (3, 14, 'QQWWFFA'), (4, 14, 'QPRWEFA'), (5, 14, 'AAAAAA')]

# --- Barrido: piernas de cada cuadro (celda de 36, cuerpo en la columna indicada) ---
# 0: pierna derecha estirada a la derecha a la altura de la cadera; se apoya en la izquierda (cuerpo en la col. 8).
PATADA_DER = [
    (21, 29, 'AAA'),
    (22, 22, 'AAAAAAA' + 'AHHA'),
    (23, 12, 'APPQPPQQQQQQQQQQQ' + 'NHHA'),
    (24, 12, 'APQPA' + 'N' * 12 + 'NHHA'),
    (25, 12, 'ANNA.' + 'A' * 12 + 'AAAA'),
    (26, 11, 'AHHNA'),
    (27, 11, 'AAAAA'),
]
# 1: la pierna pasa por delante, barriendo bajo hacia la derecha (cuerpo en la col. 9, 1 px abajo).
PATADA_FRENTE = [
    (24, 13, 'APPQPAPQQQQAA'),
    (25, 13, 'ANNA.APQQQQNNNAA'),
    (26, 12, 'AHHNA..AAAANNNHHHHA'),
    (27, 12, 'AAAAA.....AAAAAAAAA'),
]
# 3: la pierna pasa por atrás: el cuerpo la tapa, solo asoma el zapato a la izquierda (cuerpo en la col. 10).
PATADA_ATRAS = [
    (20, 5, 'AAAA'),
    (21, 5, 'AHHHA'),
    (22, 5, 'AHHNNAAAA'),
    (23, 6, 'AANNNNNNA'),
    (23, 14, 'APPQPAPQQA'),
    (24, 14, 'AAAAA.APQA'),
    (25, 20, 'ANNA'),
    (26, 20, 'ANHHA'),
    (27, 20, 'AAAAA'),
]


def _corre(capas, dc):
    return [(r, c + dc, p) for r, c, p in capas]


def barrido_cuadros():
    """El cuerpo gira con la pierna: de frente (pierna a la derecha y luego por delante) y de espaldas
    (pierna a la izquierda y luego por detrás). El cuerpo queda siempre en la misma columna (no tiembla)."""
    a, cx = 36, 9
    espejo = Image.FLIP_LEFT_RIGHT
    patada = _corre(PATADA_DER, 1) + _brazo(IZQ_ESTIRADO, 16, cx) + _brazo(G.DER_GUARDIA, 16, cx)
    f0 = pose(a, cx, 0, patada)
    f1 = pose(a, cx, 1, PATADA_FRENTE + _brazo(IZQ_ESTIRADO, 17, cx) + _brazo(G.DER_NORMAL, 17, cx))
    f2 = pose(a, cx, 0, patada, espalda=True).transpose(espejo)
    atras = _corre(PATADA_ATRAS, -1) + _brazo(DER_ESTIRADO, 16, cx) + _brazo(IZQ_GUARDIA, 16, cx)
    f3 = pose(a, cx, 0, atras, espalda=True).transpose(espejo)
    return [f0, f1, f2, f3]


# brazo derecho hacia atrás y abajo (se va quedando en el giro)
A_DER_ATRAS = [(2, 14, 'QA'), (3, 14, 'RQA'), (4, 15, 'RWA'), (5, 15, 'AEFA'), (6, 16, 'AA')]
# guardia del brazo izquierdo (espejo de la guardia derecha)
IZQ_GUARDIA = [(-1, 0, 'AA'), (0, 0, 'AFFA'), (1, 0, 'AFEA'), (2, 2, 'QQ')]


# ---------- efectos ----------
EF = G.EFECTO      # w blanco, 4 azul muy claro, 3 azul claro, 2 azul, 1 azul oscuro


def _pon(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), _rgba(EF[c]))


def _giro(w, h, rx, ry, cabeza, tramo, grueso, blanco=True, ralo=False):
    """Arco elíptico que gira como el reloj desde la derecha. `cabeza`: ángulo de la punta (grados);
    `tramo`: cuánto arco queda detrás. Grueso en la punta y se adelgaza hacia la cola; más grueso por
    delante (abajo) que por detrás (arriba), por la perspectiva."""
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    cx, cy = w / 2, h / 2
    for y in range(h):
        for x in range(w):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            u, v = dx / rx, dy / ry
            r = math.hypot(u, v)
            if r < 0.6 or r > 1.4:
                continue
            a = math.degrees(math.atan2(v, u)) % 360
            atras = (cabeza - a) % 360
            if atras > tramo:
                continue
            f = atras / max(tramo, 1)
            g = grueso * (1 - 0.6 * f) * (1 + 0.35 * math.sin(math.radians(a)))
            # el canto de afuera es el borde; el arco crece hacia adentro
            hondo = (1 - r) * rx
            if not (-0.5 <= hondo <= max(g, 0.8) - 0.5):
                continue
            if f < 0.10 and blanco:
                c = 'w'
            elif f < 0.32:
                c = '4' if hondo < g * 0.6 else '3'
            elif f < 0.62:
                c = '3' if hondo < g * 0.5 else '2'
            else:
                c = '2'
            if ralo and (x + y) % 2:
                continue
            if ralo:
                c = '3' if c in 'w4' else '2'
            _pon(im, x, y, c)
    return G._sin_sueltos(im)


def _rayas_dentro(im, rx, ry, k, n=8):
    """Rayas que van hacia el centro (sello Jala hacia ti): en cada cuadro están más adentro y más largas."""
    cx, cy = im.width / 2, im.height / 2
    largo = 4 + 2 * k
    for i in range(n):
        a = math.radians(i * 45 + 22.5)
        ca, sa = math.cos(a), math.sin(a)
        r0 = 1.08 - 0.15 * k            # empiezan afuera y se meten
        x0, y0 = cx + ca * rx * r0, cy + sa * ry * r0
        L = math.hypot(ca * rx, sa * ry)
        ux, uy = -ca * rx / L, -sa * ry / L
        for j in range(largo):
            c = '2' if j < 2 else '3' if j < largo - 2 else '4'
            _pon(im, int(round(x0 + ux * j)), int(round(y0 + uy * j)), c)


def barrido_arco(w=72, h=44, rx=30, ry=17, grueso=5.0):
    pasos = [(90, 90, True, False), (180, 170, True, False), (270, 245, False, False),
             (360, 330, False, False), (400, 300, False, True)]
    return [_giro(w, h, rx, ry, c, t, grueso, b, r) for c, t, b, r in pasos]


def barrido_jala():
    cuadros = barrido_arco(128, 72, 56, 32, 6.0)
    for k, im in enumerate(cuadros[:4]):
        _rayas_dentro(im, 56, 32, k)
    return cuadros


# ---------- botón del Barrido: zapato pateando con una estela que lo rodea ----------
ZAPATO = """
.www.......
.www.......
.wwww......
.wwwwwwww..
wwwwwwwwww.
wwwwwwwwwww
sssssssssss
"""


def _icono(im, texto, x0, y0, col):
    for y, f in enumerate(texto.strip('\n').split('\n')):
        for x, ch in enumerate(f):
            if ch != '.':
                im.putpixel((x0 + x, y0 + y), H._rgba(col[ch]))


def _estela_circular(im, col, r=9.3, desde=200, hasta=500):
    """Tres cuartos de vuelta alrededor del centro: claro en la punta, tramado en la cola."""
    c = 12
    for y in range(24):
        for x in range(24):
            dx, dy = x + 0.5 - c, y + 0.5 - c
            d = math.hypot(dx, dy)
            if not (r - 1.9 <= d <= r + 0.1):
                continue
            a = math.degrees(math.atan2(dy, dx)) % 360
            k = ((a - desde) % 360) / (hasta - desde)
            if k > 1:
                continue
            if k > 0.55:
                if (x + y) % 2:
                    continue
                im.putpixel((x, y), H._rgba(col['b']))
            else:
                im.putpixel((x, y), H._rgba(col['a']))


def boton_barrido():
    def uno(aro, fondo, col):
        im = H._aro(24, 1.3, aro, dentro=fondo)
        _estela_circular(im, col)
        _icono(im, ZAPATO, 7, 8, col)
        return im
    return A.tira([uno('2', '1', dict(w='w', s='4', a='3', b='2')),
                   uno('h', 'g', dict(w='h', s='h', a='h', b='h'))])


# ---------- Embestida: el héroe sale disparado ----------
def _piernas(nombre, r0, c0):
    return [(r0 + i, c0, f) for i, f in enumerate(A._filas(A.PIERNAS[nombre]))]


def embestida_cuadros():
    a, cx = 30, 6
    # 0: se agacha y recoge los brazos antes de salir
    f0 = pose(a, cx, 1, _piernas('agachado', 24, cx) + _brazo(G.IZQ_CORTO, 17, cx)
              + _brazo(G.DER_RECOGIDO, 17, cx))
    # 1 y 2: carrera con zancada larga, hombro por delante (brazo de guardia) y el otro brazo atrás
    f1 = pose(a, cx, 1, _piernas('zancada_a', 24, cx) + _brazo(G.IZQ_CORTO, 17, cx)
              + _brazo(G.DER_GUARDIA, 17, cx), adelanta=1)
    f2 = pose(a, cx, 0, _piernas('junta_a', 23, cx) + _brazo(G.IZQ_NORMAL, 16, cx)
              + _brazo(G.DER_GUARDIA, 16, cx), adelanta=1)
    return [f0, f1, f2, G._silueta(f1, EF['2']), _rayas_silueta(f1, EF['2'])]


def _rayas_silueta(im, color):
    """Estela que se va: la silueta en rayas horizontales (renglón sí, renglón no), como líneas de velocidad."""
    r = _rgba(color)
    sal = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for y in range(0, im.height, 3):
        for x in range(im.width):
            if im.getpixel((x, y))[3]:
                sal.putpixel((x, y), r)
    return sal


def embestida_golpe(t=32):
    """Estallido del golpe final: núcleo blanco con puntas, que se abre en aro y se deshace."""
    pasos = [  # (radio del aro, grueso, largo de las puntas, colores)
        (4.0, 4.0, 6, 'w4'), (8.0, 3.0, 5, '43'), (11.5, 2.0, 3, '32'), (14.0, 1.2, 0, '21')]
    sal = []
    c = t / 2
    for n, (r, g, puntas, cols) in enumerate(pasos):
        im = Image.new('RGBA', (t, t), (0, 0, 0, 0))
        for y in range(t):
            for x in range(t):
                dx, dy = x + 0.5 - c, y + 0.5 - c
                d = math.hypot(dx, dy)
                if n == 0 and d <= r:
                    _pon(im, x, y, 'w' if d < r - 1.3 else '4')
                    continue
                if r - g <= d <= r:
                    ang = math.degrees(math.atan2(dy, dx)) % 360
                    if n in (1, 2) and any(abs((ang - h0 + 180) % 360 - 180) < 11 for h0 in (35 + 60 * n, 250 - 40 * n)):
                        continue
                    col = cols[0] if d > r - g / 2 else cols[1]
                    if n == 3 and (x + y) % 2:
                        continue
                    _pon(im, x, y, col)
        if puntas:
            for i in range(8):
                ang = math.radians(i * 45 + (22.5 if n == 1 else 0))
                ca, sa = math.cos(ang), math.sin(ang)
                largo = max(1, puntas + (2, -2, 0, -3, 1, -1, -2, 0)[(i + n * 3) % 8])
                for j in range(largo):
                    rr = r + 1 + j
                    _pon(im, int(c + ca * rr), int(c + sa * rr), cols[0] if j < largo / 2 else cols[1])
        sal.append(G._sin_sueltos(im))
    return sal


def embestida_estela():
    """Manchita de energía en el suelo que titila (3 cuadros en bucle) con una chispa que sube."""
    chispas = [(3, 2), (7, 1), (9, 3)]
    sal = []
    for n in range(3):
        im = Image.new('RGBA', (12, 8), (0, 0, 0, 0))
        for y in range(8):
            for x in range(12):
                u, v = (x + 0.5 - 6) / 5.5, (y + 0.5 - 5.5) / 2.4
                d = math.hypot(u, v)
                if d > 1:
                    continue
                if d < 0.45:
                    c = '4' if (x + n) % 3 else '3'
                elif d < 0.8:
                    c = '3'
                else:
                    if (x + y + n) % 2:
                        continue
                    c = '2'
                _pon(im, x, y, c)
        cx, cy = chispas[n]
        _pon(im, cx, cy, 'w')
        _pon(im, cx, cy + 1, '4')
        sal.append(im)
    return sal


# ---------- botón de la Embestida: flecha doble con líneas de velocidad ----------
FLECHA = """
s....ww...ww....
.....www..www...
s.....www..www..
.......www..www.
s.....www..www..
.....www..www...
s....ww...ww....
"""
RAYAS = """
sssss
.....
..sss
.....
sssss
"""


def boton_embestida():
    def uno(aro, fondo, col):
        im = H._aro(24, 1.3, aro, dentro=fondo)
        _icono(im, FLECHA.replace('s', '.'), 4, 8, col)
        _icono(im, RAYAS, 3, 9, col)
        return im
    return A.tira([uno('2', '1', dict(w='w', s='3')), uno('h', 'g', dict(w='h', s='h'))])


def hojas():
    return {
        'heroe-barrido.png': A.tira(barrido_cuadros()),
        'barrido-arco.png': A.tira(barrido_arco()),
        'barrido-jala.png': A.tira(barrido_jala()),
        'boton-barrido.png': boton_barrido(),
        'heroe-embestida.png': A.tira(embestida_cuadros()),
        'embestida-golpe.png': A.tira(embestida_golpe()),
        'embestida-estela.png': A.tira(embestida_estela()),
        'boton-embestida.png': boton_embestida(),
    }


def lamina(cuadros, z=8, fondo=(46, 51, 61)):
    w = sum(c.width for c in cuadros) * z + 10 * (len(cuadros) + 1)
    h = max(c.height for c in cuadros) * z + 20
    L = Image.new('RGB', (w, h), fondo)
    x = 10
    for c in cuadros:
        g = c.resize((c.width * z, c.height * z), Image.NEAREST)
        L.paste(g, (x, 10), g)
        x += g.width + 10
    return L


if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else '/tmp/claude-0/s/690705299665/scratchpad/barrido.png'
    lamina(barrido_cuadros()).save(sal)
    lamina(barrido_arco(), 6).save(sal.replace('.png', '-arco.png'))
    lamina(barrido_jala(), 4).save(sal.replace('.png', '-jala.png'))
    lamina(embestida_cuadros()).save(sal.replace('.png', '-emb.png'))
    lamina(embestida_golpe() + embestida_estela() + [boton_barrido(), boton_embestida()], 8).save(
        sal.replace('.png', '-varios.png'))
    print('listo:', sal)
