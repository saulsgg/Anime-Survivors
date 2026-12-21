"""Pulido E1 (noche v3): golpes del básico, Patada Manji y fuego azul de la evolución.

Redibuja hojas que ya existen, con LAS MISMAS medidas, cuadros y anclas (el código del juego no cambia).
Va al final de herramientas/arte_juego.py, así que estas hojas reemplazan a las de golpes.py,
conseguir_arte.py y noche_v3_arte.py.

  golpe-arco.png      3 × 8 direcciones, 16×16   (0.04 s)  media luna del puño + rayas de velocidad
  golpe-impacto.png   3 cuadros de 16×16          (0.04 s)  estallido desigual con filo azul oscuro
  remate-arco.png     4 × 8 direcciones, 32×32   (0.045 s)
  remate-impacto.png  4 cuadros de 32×32          (0.05 s)
  heroe-patada.png    3 cuadros de 26×32, pies en (13, 31): 0 se agacha, 1 encogido arriba, 2 patada abajo
  patada-impacto.png  5 cuadros de 96×64, ancla (48, 36): golpe en el suelo (capa del suelo)
  fuego-azul.png      4 cuadros de 12×12, ancla (6, 11): llama en la mano, en bucle
  golpe-azul.png      4 cuadros de 20×20: estallido de fuego azul
  quema-azul.png      3 cuadros de 8×8: llamita sobre el monstruo que se quema
  onda-azul.png       5 cuadros de 96×64, ancla (48, 36): anillo de fuego azul de la Manji evolucionada

Qué se arregló (ver el reporte del animador):
- Los impactos se perdían sobre el monstruo, que en ese instante destella en blanco: ahora llevan filo azul oscuro.
- Nada de estrellas simétricas ni anillo con punto (parecían mira): estallidos desiguales.
- Golpe en el suelo: antes el primer cuadro parecía un ojo; ahora es destello aplastado + onda rota + polvo y piedras.
- Fuego azul: la llama ahora se mece y suelta brasas, con la misma base (masa constante).

Uso: python3 herramientas/pulido_e1_arte.py [carpeta]   (deja las hojas ampliadas para revisar)
"""
import math
import os
import random
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import heroe_v2 as V           # noqa: E402
import animaciones as A        # noqa: E402

# Colores de los efectos: blanco y azules del héroe; grises del asfalto para polvo y piedras.
COL = {
    'w': '#fcfbf9',   # blanco (solo en el primer cuadro de cada golpe)
    '4': '#b8f4ff',   # azul muy claro
    '3': '#5ac8f0',   # azul claro
    '2': '#2e6ad8',   # azul
    '1': '#1c3a78',   # azul oscuro (filo)
    'k': '#140f1d',   # contorno / grietas
    'a': '#263240',   # asfalto 1
    'b': '#3a4a5c',   # asfalto 2
    'c': '#5a6e80',   # asfalto 3
    'd': '#8a9cac',   # asfalto 4
    'e': '#c8d0d8',   # asfalto 5
}
RGBA = {k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255) for k, v in COL.items()}
INV = {v: k for k, v in RGBA.items()}


# ---------------------------------------------------------------- lienzo sencillo
class L:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.px = {}

    def p(self, x, y, c):
        x, y = int(math.floor(x)), int(math.floor(y))
        if 0 <= x < self.w and 0 <= y < self.h:
            if c is None:
                self.px.pop((x, y), None)
            else:
                self.px[(x, y)] = c

    def g(self, x, y):
        return self.px.get((x, y))

    def imagen(self):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for (x, y), c in self.px.items():
            im.putpixel((x, y), RGBA[c])
        return im

    def filo(self, color, solo=None, diag=False):
        """Pinta `color` en los huecos que tocan un pixel pintado (de los colores `solo`, si se da)."""
        nuevos = []
        vec = [(1, 0), (-1, 0), (0, 1), (0, -1)] + ([(1, 1), (-1, 1), (1, -1), (-1, -1)] if diag else [])
        for (x, y), c in list(self.px.items()):
            if solo and c not in solo:
                continue
            for dx, dy in vec:
                q = (x + dx, y + dy)
                if q not in self.px and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    nuevos.append(q)
        for q in nuevos:
            self.px[q] = color

    def sin_sueltos(self, colores=None):
        for (x, y), c in list(self.px.items()):
            if colores and c not in colores:
                continue
            if not any((x + dx, y + dy) in self.px for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
                del self.px[(x, y)]

    def tramar(self, colores, fase=0):
        """Quita la mitad de los pixeles de esos colores en tablero (desvanecido sin transparencias)."""
        for (x, y), c in list(self.px.items()):
            if c in colores and (x + y + fase) % 2:
                del self.px[(x, y)]

    def encima(self, otro, ox=0, oy=0):
        for (x, y), c in otro.px.items():
            self.p(x + ox, y + oy, c)


def tira(cuadros):
    return A.tira(cuadros)


# ---------------------------------------------------------------- formas
def mascara_llama(w, h, trazos):
    """Conjunto de pixeles de varios trazos de discos: cada trazo es lista de (x, y, radio)."""
    m = set()
    for trazo in trazos:
        for (cx, cy, r) in trazo:
            if r <= 0:
                continue
            for y in range(int(cy - r - 1), int(cy + r + 2)):
                for x in range(int(cx - r - 1), int(cx + r + 2)):
                    if (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r and 0 <= x < w and 0 <= y < h:
                        m.add((x, y))
    return m


def lengua(x0, y0, largo, ang, r0, curva=0.0, pasos=None):
    """Lengua de fuego: discos que salen de (x0, y0) hacia `ang` (grados, 0 = derecha, -90 = arriba),
    se adelgazan y se tuercen hacia arriba (`curva` en px al final)."""
    a = math.radians(ang)
    n = pasos or max(4, int(largo * 2))
    sal = []
    for i in range(n + 1):
        t = i / n
        x = x0 + math.cos(a) * largo * t
        y = y0 + math.sin(a) * largo * t - curva * t * t
        sal.append((x, y, r0 * (1 - t) + 0.35))
    return sal


def sombrea(c, m, capas):
    """Rellena la máscara `m` por capas: el borde con capas[0], hacia adentro capas[1], capas[2]..."""
    resto = set(m)
    for i, col in enumerate(capas):
        if not resto:
            break
        if i == len(capas) - 1:
            borde = resto
        else:
            borde = {(x, y) for (x, y) in resto
                     if any((x + dx, y + dy) not in resto for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
        for q in borde:
            c.px[q] = col
        resto -= borde


def puas(c, cx, cy, lista, colores, aplasta=1.0, desde=0.0):
    """Púas que salen del centro: (ángulo, largo, ancho). Colores por tramo: cerca, medio, punta."""
    for ang, largo, ancho in lista:
        a = math.radians(ang)
        ca, sa = math.cos(a), math.sin(a)
        for y in range(c.h):
            for x in range(c.w):
                px, py = x + 0.5 - cx, (y + 0.5 - cy) / aplasta
                u = px * ca + py * sa
                v = abs(-px * sa + py * ca)
                if not (desde <= u <= largo):
                    continue
                t = (u - desde) / max(largo - desde, 0.01)
                if v > ancho / 2 * (1 - t) + 0.3:
                    continue
                col = colores[min(len(colores) - 1, int(t * len(colores)))]
                if c.g(x, y) is None or colores.index(col) <= _rango(c.g(x, y), colores):
                    c.p(x, y, col)


def _rango(col, colores):
    return colores.index(col) if col in colores else 99


def disco(c, cx, cy, r, col, ry=None):
    ry = r if ry is None else ry
    for y in range(int(cy - ry - 1), int(cy + ry + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            if ((x + 0.5 - cx) / r) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                c.p(x, y, col)


# ---------------------------------------------------------------- golpes 1 y 2: media luna
def _media_luna(tam, ang, radio, medio, grosor, avance, colores, rayas=(), tramada=False, filo=True):
    """Media luna que avanza hacia `ang` (grados, como el reloj: 0 derecha, 90 abajo).
    `rayas`: (lado, largo, color) rayas de velocidad que salen de atrás de la media luna hacia el héroe."""
    c = L(tam, tam)
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    frente, medio_c, atras = colores
    for y in range(tam):
        for x in range(tam):
            px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2
            u, v = px * co + py * se, -px * se + py * co
            if abs(v) >= medio:
                continue
            borde = avance - (radio - math.sqrt(max(radio * radio - v * v, 0)))
            ancho = grosor * (1 - (v / medio) ** 2)
            hondo = borde - u
            if not (0 <= hondo <= max(ancho, 0.8)):
                continue
            if abs(v) > medio * 0.75:
                col = atras
            elif hondo <= max(ancho * 0.4, 0.9):
                col = frente
            elif hondo <= ancho * 0.75:
                col = medio_c
            else:
                col = atras
            if tramada and col != frente and (x + y) % 2:
                continue
            c.p(x, y, col)
    for lado, largo, col in rayas:            # rayas rectas detrás de la media luna
        for y in range(tam):
            for x in range(tam):
                px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2
                u, v = px * co + py * se, -px * se + py * co
                atras_de = avance - (radio - math.sqrt(max(radio * radio - lado * lado, 0))) - grosor * (1 - (lado / medio) ** 2) - 0.6
                if abs(v - lado) < 0.5 and atras_de - largo <= u <= atras_de:
                    if c.g(x, y) is None:
                        c.p(x, y, col)
    if not tramada:
        c.sin_sueltos()
    if filo:
        c.filo('1', solo=('w', '4', '3'))
    return c.imagen()


def _hoja_lunas(tam, cuadros):
    hoja = Image.new('RGBA', (tam * len(cuadros), tam * 8), (0, 0, 0, 0))
    for d in range(8):
        for i, k in enumerate(cuadros):
            hoja.alpha_composite(_media_luna(tam, d * 45, **k), (i * tam, d * tam))
    return hoja


def golpe_arco():
    """Puño 1 y 2 (0.04 s por cuadro): 0 sale blanca y ancha con 2 rayas; 1 avanza y se enfría; 2 se deshace."""
    return _hoja_lunas(16, [
        dict(radio=6, medio=5.6, grosor=3.0, avance=4, colores='w43', rayas=((-2, 4, '3'), (1.6, 3, '2'))),
        dict(radio=7, medio=6.4, grosor=2.6, avance=5.5, colores='432', rayas=((-2, 2, '2'),)),
        dict(radio=8, medio=6.8, grosor=1.8, avance=6.5, colores='322', tramada=True, filo=False),
    ])


def remate_arco():
    """Remate (0.045 s): media luna grande que se abre, con rayas largas; el último cuadro, tramado."""
    return _hoja_lunas(32, [
        dict(radio=11, medio=9.5, grosor=5.5, avance=7, colores='w43',
             rayas=((-4, 7, '4'), (-1, 9, '3'), (3, 6, '3'), (5.5, 4, '2'))),
        dict(radio=13, medio=12.5, grosor=6.5, avance=11, colores='443',
             rayas=((-4, 5, '3'), (0, 6, '3'), (4, 4, '2'))),
        dict(radio=15, medio=13.5, grosor=4.5, avance=13, colores='332', rayas=((-2, 3, '2'),)),
        dict(radio=16, medio=14.5, grosor=3.0, avance=14, colores='322', tramada=True, filo=False),
    ])


# ---------------------------------------------------------------- chispa de impacto (puños 1 y 2)
# Púas (ángulo, largo, ancho): a propósito desiguales, para que sea estallido y no estrella, mira ni ojo.
_PUAS_CHICA = [(-14, 7.3, 2.6), (32, 4.3, 1.8), (74, 6.2, 2.3), (136, 5.0, 2.0), (186, 7.0, 2.6),
               (238, 4.2, 1.8), (292, 6.4, 2.3)]


def _punta(c, cx, cy, ang, r, col):
    c.p(cx + math.cos(math.radians(ang)) * r, cy + math.sin(math.radians(ang)) * r, col)


def golpe_impacto():
    sal = []
    # 0: destello blanco desigual con filo azul oscuro (se lee aunque el monstruo destelle en blanco)
    c = L(16, 16)
    disco(c, 8, 8, 1.9, 'w')
    puas(c, 8, 8, _PUAS_CHICA, 'w43')
    c.filo('1')
    sal.append(c.imagen())
    # 1: el centro se apaga primero; las púas siguen saliendo, más finas
    c = L(16, 16)
    puas(c, 8, 8, [(a + 5, l + 0.8, w * 0.75) for a, l, w in _PUAS_CHICA if l > 4.5], '443', desde=2.6)
    c.sin_sueltos()
    c.filo('1', solo=('4',))
    sal.append(c.imagen())
    # 2: quedan pedacitos en las puntas, de un pixel o dos
    c = L(16, 16)
    for i, (a, l, w) in enumerate(_PUAS_CHICA):
        _punta(c, 8, 8, a + 9, l + 0.4, '3' if i % 2 == 0 else '2')
        if l > 6:
            _punta(c, 8, 8, a + 9, l + 1.4, '2')
    sal.append(c.imagen())
    return tira(sal)


# ---------------------------------------------------------------- remate: estallido grande
_PUAS_GRANDE = [(-8, 13.5, 4.6), (34, 8.5, 3.0), (77, 12, 3.8), (122, 7.5, 2.8), (160, 10.5, 3.4),
                (196, 13.0, 4.4), (240, 8.5, 3.0), (284, 12.5, 3.8), (326, 9.0, 3.0)]


def remate_impacto():
    sal = []
    # 0: núcleo blanco grande y púas desiguales (es el cuadro que se queda en la pausa de golpe)
    c = L(32, 32)
    disco(c, 16.4, 15.6, 5.4, '4')
    puas(c, 16, 16, _PUAS_GRANDE, 'w43')
    disco(c, 16, 16, 4.2, 'w')
    c.filo('1')
    sal.append(c.imagen())
    # 1: el centro se apaga; las púas salen más lejos, más finas
    c = L(32, 32)
    puas(c, 16, 16, [(a + 4, l + 2.2, w * 0.7) for a, l, w in _PUAS_GRANDE], '443', desde=4.5)
    c.sin_sueltos()
    c.filo('1', solo=('4',))
    sal.append(c.imagen())
    # 2: las púas se despegan y se rompen en rayitas
    c = L(32, 32)
    puas(c, 16, 16, [(a + 7, l + 4, 1.8) for a, l, w in _PUAS_GRANDE], '332', desde=9.5)
    c.sin_sueltos()
    sal.append(c.imagen())
    # 3: chispas en las puntas, tramadas
    c = L(32, 32)
    for i, (a, l, w) in enumerate(_PUAS_GRANDE):
        _punta(c, 16, 16, a + 9, l + 4.5, '3' if i % 3 == 0 else '2')
        if l > 10:
            _punta(c, 16, 16, a + 9, l + 6.5, '1')
        if i % 2:
            _punta(c, 16, 16, a + 25, l + 2.5, '2')
    sal.append(c.imagen())
    return tira(sal)


# ---------------------------------------------------------------- héroe en la Patada Manji
HX = 4   # el cuerpo (18 de ancho) va 4 px adentro de la celda de 26


def _pinta_rejilla(im, texto, x0, y0):
    filas = texto.strip('\n').split('\n')
    for y, f in enumerate(filas):
        for x, ch in enumerate(f):
            if ch != '.' and 0 <= x0 + x < im.width and 0 <= y0 + y < im.height:
                h = C.COLORES[ch] if ch in C.COLORES else COL[ch]
                im.putpixel((x0 + x, y0 + y), (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255))


def _cabeza(im, y0):
    _pinta_rejilla(im, V.CABEZA, HX, y0)


# Torso sin brazos (como animaciones.TORSO). Se puede quitar una fila del pecho para aplastarlo.
TORSO = A.TORSO.strip('\n').split('\n')

# Cada cuadro: (fila de arriba de la cabeza, filas del torso a usar, rejilla de brazos y piernas desde el cuello).
# Rejillas de 26 de ancho (coordenadas de la celda). Letras del héroe: A contorno, P/Q ropa, R/W puño de la manga,
# F/E piel, N calcetín, H tenis rojo, R punta gris del tenis.
PATADA = [
    # 0 se agacha para saltar: cuerpo 2 px más abajo, rodillas dobladas y abiertas, brazos atrás (carga)
    (6, [0, 1, 2, 3, 5, 6], """
..........................
.....AQQA.................
....AQQA..................
...ARQA...................
..AWWRA...................
..AFFEA...........AA......
...AAA...........AFFA.....
.......APPQPPAPQQQA.......
......APQPA...APQQA.......
.....AHRRA.....AHRRA......
.....AAAAA.....AAAAA......
"""),
    # 1 encogido arriba: rodillas al pecho, tenis juntos debajo, puños al frente
    (3, [0, 1, 2, 3, 4, 5, 6], """
..........................
..........................
.....AARQ.......QRWA......
....AWWRA.......AFFEA.....
....AFFEA.......AFFEA.....
.....AAA.........AAA......
.........................
........APPQPAPPQQQQA.....
........APQQQAAPQQQQQA....
.........AAANNAAANNAAA....
..........AHRRA.AHRRA.....
..........AAAAA.AAAAA.....
"""),
    # 2 patada hacia abajo: cuerpo 1 px más abajo (peso), pierna de adelante gruesa y estirada hasta el suelo,
    #   la otra doblada atrás; brazos abiertos hacia abajo para equilibrar; estela azul pegada al pie
    (2, [0, 1, 2, 3, 4, 5, 6], """
..........................
....AAA............AAA....
...AQQ..............QQA...
..AQQA..............AQQA..
.AQQA................AQQA.
.ARA..................ARA.
AFFA..................AFFA
AEFA..................AFEA
.AA..APPPPQPAPQQQA.....AA.
....ANNAAAAA.APQQA........
...AHRRA.....APQQA2.......
...AAAAA....2APQQA3.......
............3ANNNA42......
............AHHHRRA4......
............AAAAAAA.......
"""),
]


def heroe_patada():
    sal = []
    for k, (y0, filas_torso, rejilla) in enumerate(PATADA):
        im = Image.new('RGBA', (26, 32), (0, 0, 0, 0))
        _cabeza(im, y0)
        torso = '\n'.join(TORSO[i] for i in filas_torso)
        yt = y0 + len(V.CABEZA.strip('\n').split('\n'))
        _pinta_rejilla(im, torso, HX, yt)
        # la rejilla empieza en la fila del cuello (= fila del torso 0) menos 1
        _pinta_rejilla(im, rejilla, 0, yt - 1)
        im = A.con_filo(im, yt)
        sal.append(im)
    return tira(sal)


# ---------------------------------------------------------------- golpe de la patada en el suelo
CX, CY = 48, 36     # ancla de patada-impacto y onda-azul


def _anillo_roto(c, rx, ry, grueso, colores, huecos, semilla, tramado=False):
    """Óvalo en el suelo de `grueso` px, partido en tramos (los huecos son (ángulo, ancho) en grados)."""
    for y in range(c.h):
        for x in range(c.w):
            dx, dy = x + 0.5 - CX, (y + 0.5 - CY)
            d = math.hypot(dx / rx, dy / ry)
            prof = (1 - d) * ry          # px hacia adentro desde la orilla (medido en vertical)
            if not (0 <= prof < grueso):
                continue
            ang = math.degrees(math.atan2(dy / ry, dx / rx)) % 360
            if any(abs((ang - a0 + 180) % 360 - 180) < w / 2 for a0, w in huecos):
                continue
            col = colores[min(len(colores) - 1, int(prof * len(colores) / grueso))]
            if tramado and (x + y) % 2:
                continue
            c.p(x, y, col)


def _grietas(c, largo, semilla):
    rnd = random.Random(semilla)
    for ang in (12, 75, 148, 205, 262, 318):
        a = math.radians(ang + rnd.uniform(-8, 8))
        x, y = CX, CY
        L_ = largo * rnd.uniform(0.7, 1.0)
        r = 0
        while r < L_:
            paso = 1.0
            a += rnd.uniform(-0.35, 0.35)
            x += math.cos(a) * paso
            y += math.sin(a) * paso * 0.5
            r += paso
            c.p(x, y, 'k')
            if r < L_ * 0.45:
                c.p(x, y + 1, 'k')       # gruesa cerca del centro, fina en la punta
            if c.g(int(x), int(y) - 1) is None:
                c.p(x, y - 1, 'b')       # canto claro arriba: se lee sobre el asfalto oscuro


def _hoyo(c):
    disco(c, CX, CY + 0.5, 7.5, 'a', 3.4)
    disco(c, CX - 0.5, CY + 0.5, 6.0, 'k', 2.4)
    for x, y in ((CX - 7, CY - 1), (CX + 6, CY - 2), (CX + 7, CY + 2), (CX - 5, CY + 3)):
        c.p(x, y, 'b')


def _polvo(c, rx, ry, r, cols, tramado, semilla, alto=0):
    """Nubecitas de polvo en el borde de la onda (grises del asfalto)."""
    rnd = random.Random(semilla)
    for ang in (20, 70, 115, 160, 205, 250, 300, 340):
        a = math.radians(ang + rnd.uniform(-10, 10))
        x, y = CX + math.cos(a) * rx, CY + math.sin(a) * ry - alto
        rr = r * rnd.uniform(0.8, 1.2)
        for yy in range(int(y - rr), int(y + rr) + 1):
            for xx in range(int(x - rr * 1.4), int(x + rr * 1.4) + 1):
                d = math.hypot((xx + 0.5 - x) / 1.4, yy + 0.5 - y)
                if d > rr:
                    continue
                if tramado and (xx + yy) % 2:
                    continue
                c.p(xx, yy, cols[0] if (yy < y - rr * 0.2) else cols[1])


def _piedras(c, dist, alto, semilla, chica=False):
    rnd = random.Random(semilla)
    for ang in (-30, 40, 150, 215, 280):
        a = math.radians(ang + rnd.uniform(-8, 8))
        x = int(CX + math.cos(a) * dist * rnd.uniform(0.85, 1.1))
        y = int(CY + math.sin(a) * dist * 0.5 - alto * rnd.uniform(0.7, 1.2))
        if chica:
            c.p(x, y, 'c')
            c.p(x + 1, y, 'k')
            continue
        for dx, dy, col in ((0, 0, 'd'), (1, 0, 'c'), (0, 1, 'c'), (1, 1, 'b')):
            c.p(x + dx, y + dy, col)
        for dx, dy in ((-1, 0), (-1, 1), (2, 0), (2, 1), (0, -1), (1, -1), (0, 2), (1, 2)):
            if c.g(x + dx, y + dy) is None:
                c.p(x + dx, y + dy, 'k')


def patada_impacto():
    sal = []
    # 0: destello aplastado contra el suelo, desigual (nada de ojo ni mira)
    c = L(96, 64)
    _hoyo(c)
    puas(c, CX, CY, [(-6, 22, 5), (24, 12, 4), (70, 9, 4), (128, 13, 4), (174, 20, 5), (212, 11, 4),
                     (250, 16, 5), (292, 14, 5), (330, 12, 4)], 'w43', aplasta=0.5)
    disco(c, CX, CY, 6, 'w', 3)
    c.filo('1')
    sal.append(c.imagen())
    # 1: onda rota que sale, polvo, piedras al aire y grietas
    c = L(96, 64)
    _grietas(c, 14, 3)
    _hoyo(c)
    _anillo_roto(c, 24, 12, 3, '443', [(60, 26), (205, 18), (300, 14)], 1)
    c.filo('1', solo=('4', '3'))
    _polvo(c, 24, 12, 2.6, 'dc', False, 5)
    _piedras(c, 20, 9, 7)
    sal.append(c.imagen())
    # 2: la onda llega casi al borde y se enfría; el polvo crece
    c = L(96, 64)
    _grietas(c, 18, 3)
    _hoyo(c)
    _anillo_roto(c, 36, 18, 2.2, '332', [(55, 34), (150, 16), (210, 24), (305, 20)], 2)
    c.filo('1', solo=('3',))
    _polvo(c, 34, 17, 3.4, 'dc', True, 6)
    _piedras(c, 30, 7, 7)
    sal.append(c.imagen())
    # 3: la onda en su radio (44), tramada; el polvo se va
    c = L(96, 64)
    _grietas(c, 20, 3)
    _hoyo(c)
    _anillo_roto(c, 44, 22, 1.6, '22', [(50, 40), (140, 26), (215, 30), (300, 30)], 3, tramado=True)
    _polvo(c, 40, 20, 3.6, 'cb', True, 7, alto=1)
    _piedras(c, 37, 2, 7, chica=True)
    sal.append(c.imagen())
    # 4: quedan las grietas, el hoyo y piedritas
    c = L(96, 64)
    _grietas(c, 20, 3)
    _hoyo(c)
    _polvo(c, 42, 21, 2.4, 'bb', True, 8, alto=2)
    _piedras(c, 38, 0, 7, chica=True)
    sal.append(c.imagen())
    return tira(sal)


# ---------------------------------------------------------------- fuego azul (evolución del básico)
def _fuego(c, trazos, capas='234', filo=True):
    m = mascara_llama(c.w, c.h, trazos)
    sombrea(c, m, capas)
    if filo:
        c.filo('1')


def _lengua_mece(x0, y0, largo, r0, mece, pasos=10):
    """Lengua hacia arriba que se tuerce de lado (`mece` px en la punta)."""
    sal = []
    for i in range(pasos + 1):
        t = i / pasos
        sal.append((x0 + mece * t * t, y0 - largo * t, r0 * (1 - t) + 0.4))
    return sal


def fuego_azul():
    """Llama en la mano, 4 cuadros en bucle (0.08 s). Misma base siempre; la punta se mece y suelta brasas."""
    cuadros = [
        dict(mece=-1.6, extra=None, brasa=None),
        dict(mece=-0.4, extra=(7.6, 7.2, 3.0, 1.1, 0.8), brasa=None),
        dict(mece=1.4, extra=None, brasa=(4, 2)),
        dict(mece=0.6, extra=(4.6, 7.0, 3.2, 1.1, -0.9), brasa=(4, 0)),
    ]
    sal = []
    for k in cuadros:
        c = L(12, 12)
        trazos = [[(6, 8.0, 2.7), (6, 8.6, 2.5)], _lengua_mece(6, 7.6, 6.2, 2.3, k['mece'])]
        if k['extra']:
            x, y, lg, r, mc = k['extra']
            trazos.append(_lengua_mece(x, y, lg, r, mc, 6))
        _fuego(c, trazos)
        if k['brasa']:
            c.p(k['brasa'][0], k['brasa'][1], '3')
        sal.append(c.imagen())
    return tira(sal)


def quema_azul():
    """Llamita de 8×8 sobre el monstruo (0.1 s, en bucle)."""
    sal = []
    for mece, brasa in ((-1.4, None), (0.3, None), (1.4, (1, 1))):
        c = L(8, 8)     # gota con punta: base redonda abajo, punta fina que se mece (nada de caja)
        _fuego(c, [[(3.6, 5.6, 1.9), (4.4, 5.6, 1.9)], _lengua_mece(4, 5.0, 4.6, 1.5, mece, 8)], capas='234')
        if brasa:
            c.p(brasa[0], brasa[1], '3')
        sal.append(c.imagen())
    return tira(sal)


_LENGUAS_GOLPE = [(-90, 7.0), (-130, 5.6), (-55, 6.2), (-165, 4.0), (-15, 4.6), (110, 3.2), (40, 3.4)]


def golpe_azul():
    """Golpe evolucionado (0.04 s): estallido de fuego que sube; distinto de la chispa normal (puntas filosas)."""
    sal = []
    # 0: núcleo blanco con lenguas de fuego que salen y se tuercen hacia arriba
    c = L(20, 20)
    trazos = [[(10, 10.5, 3.2)]] + [lengua(10, 10.5, l, a, 2.0, curva=1.2) for a, l in _LENGUAS_GOLPE]
    _fuego(c, trazos, capas='34w')
    sal.append(c.imagen())
    # 1: las lenguas crecen y suben
    c = L(20, 20)
    trazos = [[(10, 10, 3.0)]] + [lengua(10, 10, l + 1.6, a, 2.0, curva=2.6) for a, l in _LENGUAS_GOLPE]
    _fuego(c, trazos, capas='234')
    sal.append(c.imagen())
    # 2: el centro se apaga y las puntas se sueltan hacia arriba
    c = L(20, 20)
    trazos = []
    for a, l in _LENGUAS_GOLPE[1:5] + [(-90, 3.0)]:   # sueltas y separadas: nada de arco cerrado
        x = 10 + math.cos(math.radians(a)) * (l + 1.8)
        y = 10 + math.sin(math.radians(a)) * (l + 1.0) - 2.0
        trazos.append(_lengua_mece(x, y + 1, 2.2, 1.2, 0.5, 5))
    _fuego(c, trazos, capas='23')
    sal.append(c.imagen())
    # 3: brasas que suben, tramadas
    c = L(20, 20)
    for i, (a, l) in enumerate(_LENGUAS_GOLPE[:6]):
        x = 10 + math.cos(math.radians(a)) * (l + 1.5)
        y = 10 + math.sin(math.radians(a)) * (l + 1.5) - 4.5
        c.p(x, y, '3' if i % 2 == 0 else '2')
        if i % 2 == 0:
            c.p(x, y + 1, '1')
    sal.append(c.imagen())
    return tira(sal)


def onda_azul():
    """Anillo de fuego azul de la Manji evolucionada (5 × 0.06 s), radio 44, en la capa del suelo."""
    sal = []
    etapas = [  # (radio, alto de las lenguas, capas, tramado)
        (12, 4, '34w', False),
        (25, 7, '234', False),
        (35, 7, '234', False),
        (41, 4, '23', True),
        (44, 2, '12', True),
    ]
    for i, (rx, alto, capas, tram) in enumerate(etapas):
        c = L(96, 64)
        ry = rx / 2
        rnd = random.Random(40 + i)
        trazos = []
        base = []
        if i == 0:      # primer cuadro: charco de fuego lleno y aplastado (no un anillo con centro)
            for yy in range(-6, 7):
                ancho = rx * math.sqrt(max(0.0, 1 - (yy / 6.5) ** 2))
                for xx in range(-int(ancho), int(ancho) + 1, 2):
                    base.append((CX + xx, CY + yy, 1.4))
        else:
            for k in range(0, 360, 6):
                a = math.radians(k)
                base.append((CX + math.cos(a) * rx, CY + math.sin(a) * ry, 1.3 if i < 3 else 1.0))
        trazos.append(base)
        for k in range(0, 360, 15):
            a = math.radians(k + rnd.uniform(-5, 5))
            x, y = CX + math.cos(a) * rx, CY + math.sin(a) * ry
            lg = alto * rnd.uniform(0.55, 1.15)
            trazos.append(_lengua_mece(x, y, lg, 1.7 if i < 3 else 1.3, rnd.uniform(-1.4, 1.4), 8))
        _fuego(c, trazos, capas=capas, filo=not tram)
        if tram:
            c.tramar(set(capas), fase=i)
            c.sin_sueltos()
            for k in range(0, 360, 40):            # brasas que suben
                a = math.radians(k + 11 * i)
                c.p(CX + math.cos(a) * rx, CY + math.sin(a) * ry - alto - 3 - (k % 3), '3' if i == 3 else '2')
        sal.append(c.imagen())
    return tira(sal)


def lamina_hoja(hoja, cw, ch, z):
    return hoja.resize((hoja.width * z, hoja.height * z), Image.NEAREST)


def hojas():
    return {
        'golpe-arco.png': golpe_arco(),
        'golpe-impacto.png': golpe_impacto(),
        'remate-arco.png': remate_arco(),
        'remate-impacto.png': remate_impacto(),
        'heroe-patada.png': heroe_patada(),
        'patada-impacto.png': patada_impacto(),
        'fuego-azul.png': fuego_azul(),
        'golpe-azul.png': golpe_azul(),
        'quema-azul.png': quema_azul(),
        'onda-azul.png': onda_azul(),
    }


if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(sal, exist_ok=True)
    for n, h in hojas().items():
        h.save(os.path.join(sal, n))
        print(n, h.size)
