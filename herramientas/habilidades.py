"""Habilidades de Itadori (paso 3): efectos y botones. Las poses del héroe se reutilizan de golpes.py
(preparación y remate): los poderes son efectos aparte, no se redibuja al héroe.

Idea de color de Puño divergente: el primer golpe es el puño (blanco, físico); la energía maldita llega tarde
(azul): se junta sobre el monstruo y estalla en llamarada azul. Queda una flamita azul encima: la marca.

Hojas que deja en juego/arte/ (las usa herramientas/arte_juego.py):
  divergente-puno.png    3 cuadros × 8 direcciones, celdas de 32×32 (renglón 0 = derecha y sigue como el reloj).
                         Estocada recta: cometa blanco que sale del puño.
  divergente-espera.png  3 cuadros de 24×24: chispas azules que se juntan hacia el monstruo (viene el 2.º impacto).
  divergente-eco.png     5 cuadros de 48×48: el segundo impacto, llamarada azul en remolino.
  divergente-onda.png    5 cuadros de 80×44: sello Onda, onda de choque aplastada que corre por el suelo.
  divergente-eco-grande.png 6 cuadros de 64×64: sello Impacto retardado, llamarada más grande.
  sello.png              2 celdas de 5×5: rombito de espacio de sello (vacío / lleno), va bajo el botón.
  sismico-golpe.png      7 cuadros de 96×60 (grietas, en el suelo)
  sismico-polvo.png      7 cuadros de 96×60 (destello, polvo y piedras, encima); centro en 48,36 = pies.
  escombros.png          3 celdas de 10×6: escombros que quedan en el suelo.
  aturdido.png           3 cuadros de 15×9: estrellitas sobre el monstruo aturdido.
  boton-sismico.png      2 celdas de 24×24 (listo / en espera).
  marca.png              2 cuadros de 7×8: flamita azul que queda sobre el monstruo marcado.
  boton-divergente.png   2 celdas de 24×24 (listo / en espera).
  boton-vacio.png        1 celda de 24×24 (espacio de habilidad sin llenar).
  boton-ulti.png         1 celda de 36×36 (espacio de la ulti, todavía vacío).
  boton-modo.png         2 celdas de 31×11 (AUTO / MANUAL).

Uso: python3 herramientas/habilidades.py   (deja una lámina ampliada para revisar en assets/demos/)
"""
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import animaciones as A        # noqa: E402
import golpes as G             # noqa: E402

EFECTO = G.EFECTO


def _rgba(c):
    h = EFECTO[c]
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


def _rejilla(texto):
    return A._rejilla(texto, EFECTO)


# ---------- primer golpe: estocada recta ----------
def _estocada(tam, ang, lineas, luna=None, trama=False):
    """Ráfaga recta hacia `ang`: líneas de velocidad de largos distintos y una media luna de presión al frente.
    `lineas` = (lado, desde, hasta, medio grosor, colores del frente a la cola). `luna` = (u, radio, medio, grosor, color).
    No lleva cuerpo macizo: una cápsula con punta parece bala."""
    im = Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
    co, se = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    for y in range(tam):
        for x in range(tam):
            px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2
            u, v = px * co + py * se, -px * se + py * co
            c = None
            for lado, u0, u1, medio, cols in lineas:
                if u0 <= u <= u1:
                    k = (u1 - u) / (u1 - u0)                      # 0 = frente, 1 = cola
                    if abs(v - lado) <= medio * (1 - 0.75 * k) + 0.05:
                        c = cols[min(len(cols) - 1, int(k * len(cols)))]
            if luna:
                lu, lrad, lmedio, lgrueso, lcol = luna
                if abs(v) <= lmedio:
                    borde = lu - (lrad - math.sqrt(lrad * lrad - v * v))
                    if abs(u - borde) <= lgrueso * (1 - 0.5 * abs(v) / lmedio):
                        c = lcol
            if c is None or (trama and (x + y) % 2):
                continue
            im.putpixel((x, y), _rgba(c))
    return im if trama else G._sin_sueltos(im)


def divergente_puno():
    cuadros = [
        # 1: chispa de arranque pegada al puño
        dict(lineas=((0, -13, -3, 1.8, 'ww4'), (-3.5, -10, -5, 0.6, '4'), (3.5, -12, -7, 0.6, '4'))),
        # 2: la ráfaga completa: línea central gruesa, cuatro delgadas desiguales y la media luna al frente
        dict(lineas=((0, -13, 11, 2.3, 'ww4432'), (-4, -5, 9, 0.7, '443'), (4.5, -9, 8, 0.7, '4332'),
                     (-8, -11, 3, 0.55, '32'), (8.5, -4, 5, 0.55, '32')),
             luna=(14.5, 10, 9.5, 1.3, '4')),
        # 3: se apaga con trama; la media luna se abre
        dict(lineas=((0, -7, 13, 2.0, '4332'), (-4.5, -2, 11, 0.7, '32'), (5, -5, 10, 0.7, '32'),
                     (-8.5, -6, 5, 0.55, '2'), (9, -1, 7, 0.55, '2')),
             luna=(15.5, 12, 11.5, 1.0, '3'), trama=True),
    ]
    hoja = Image.new('RGBA', (32 * len(cuadros), 32 * 8), (0, 0, 0, 0))
    for d in range(8):
        for i, k in enumerate(cuadros):
            hoja.alpha_composite(_estocada(32, d * 45, **k), (i * 32, d * 32))
    return hoja


# ---------- la energía que llega tarde ----------
_CHISPAS = [20, 97, 158, 232, 301]      # ángulos desiguales a propósito


def divergente_espera():
    """Chispas azules que se van cerrando hacia el monstruo: avisan que viene el segundo impacto.
    Celda de 24: empiezan por fuera del monstruo y se le meten."""
    cuadros = []
    for r0, r1, ancho, color, giro in ((7.0, 11.8, 3.4, '3', 0), (4.6, 9.8, 3.4, '3', 16), (2.0, 7.4, 3.4, '4', 32)):
        im = Image.new('RGBA', (24, 24), (0, 0, 0, 0))
        for ang in _CHISPAS:                       # púa al revés: gruesa afuera, fina adentro (apunta al centro)
            a = ang + giro
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            for y in range(24):
                for x in range(24):
                    px, py = x + 0.5 - 12, y + 0.5 - 12
                    largo = px * ca + py * sa
                    lado = abs(-px * sa + py * ca)
                    if r0 <= largo <= r1 and lado <= ancho / 2 * (0.3 + 0.7 * (largo - r0) / (r1 - r0)):
                        im.putpixel((x, y), _rgba(color))
        cuadros.append(im)
    return A.tira(cuadros)


# ---------- segundo impacto: llamarada azul en remolino ----------
# Lenguas de la llamarada: (ángulo, largo 0–1, ancho en grados). Desiguales a propósito y más largas hacia arriba,
# para que sea fuego y no rueda dentada ni estrella.
_LENGUAS = [(-100, 1.0, 30), (-52, 0.42, 20), (2, 0.84, 28), (70, 0.38, 22), (126, 0.7, 26),
            (-166, 0.94, 25)]


def _llamarada(tam, radio, base, capas, torsion=0.045, hueco=0.0, giro=0.0, sube=0.0, trama=False, alza=0.0):
    """Estallido de lenguas de fuego. `capas` = colores de afuera hacia adentro. `base` = cuánto del radio es cuerpo
    (el resto son lenguas). `hueco` = centro vacío (parte del radio): con hueco grande quedan solo las puntas.
    `sube` corre todo hacia arriba (el fuego sube al apagarse). `alza` dobla las puntas hacia arriba: así se lee
    como fuego que lame hacia arriba y no como una estrella o una sierra que gira."""
    im = Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
    for y in range(tam):
        for x in range(tam):
            px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2 + sube
            py += alza * (px * px + py * py) / radio
            d = math.hypot(px, py)
            if d > radio:
                continue
            t = math.degrees(math.atan2(py, px)) - math.degrees(torsion * d)
            lob = 0.0
            for ang, largo, ancho in _LENGUAS:
                da = (t - ang - giro + 180) % 360 - 180
                if abs(da) < ancho:
                    lob = max(lob, largo * (1 - abs(da) / ancho) ** 1.25)
            lim = radio * (base + (1 - base) * lob)
            if d > lim:
                continue
            # centro vacío desigual (sigue un poco a las lenguas, no es un círculo perfecto)
            if d < radio * hueco * (0.85 + 0.3 * lob):
                continue
            k = d / lim
            n = len(capas)
            c = capas[min(n - 1, int((1 - k) * n * 1.3))]
            if trama and (x + y) % 2:
                continue
            im.putpixel((x, y), _rgba(c))
    return im if trama else G._sin_sueltos(im)


def divergente_eco():
    cuadros = [
        # 1: destello: núcleo blanco, puntas ya desiguales (único cuadro con blanco puro)
        _llamarada(48, 12, 0.56, '34ww', torsion=0.0, giro=20),
        # 2: revienta: llamarada llena, las puntas se doblan hacia arriba
        _llamarada(48, 18, 0.36, '23344', torsion=0.012, giro=5, alza=0.12),
        # 3: se rompe en lenguas sueltas (sin anillo: un aro hueco parece ojo o mira)
        _llamarada(48, 19, 0.2, '2334', torsion=0.012, hueco=0.3, giro=9, alza=0.16, sube=1),
        # 4: las lenguas se achican y suben
        _llamarada(48, 19, 0.2, '223', torsion=0.012, hueco=0.5, giro=12, alza=0.17),
        # 5: brasas tramadas
        _llamarada(48, 19, 0.2, '22', torsion=0.012, hueco=0.6, giro=14, alza=0.17, trama=True),
    ]
    return A.tira(cuadros)


# ---------- sellos de Puño divergente ----------
def _onda(w, h, rx, grueso, capas, cortes=5, giro=0.0, trama=False, polvo=0.0):
    """Onda de choque que corre por el suelo: banda gruesa en óvalo aplastado (el suelo se ve en perspectiva),
    más gruesa adelante que atrás, con picos bajos en la orilla de afuera (la que empuja, más clara) y pocos
    cortes. `polvo` = hasta qué parte del radio se rellena el centro con azul oscuro tramado, para que no quede
    hueco como mira."""
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for y in range(h):
        for x in range(w):
            px, py = x + 0.5 - w / 2, (y + 0.5 - h / 2) * 2
            d = math.hypot(px, py)
            a = math.atan2(py, px)
            frente = max(0.0, math.sin(a))                      # 1 adelante (abajo), 0 atrás
            g = grueso * (0.6 + 0.8 * frente)
            pico = abs(math.sin(4 * a + giro)) ** 4 * 0.16 + abs(math.sin(7 * a - giro * 2)) ** 6 * 0.08
            borde = rx * (1 + pico + 0.03 * math.sin(3 * a + giro))
            k = (borde - d) / (g * 2)
            if k < 0:
                continue
            if k >= 1:
                # centro: polvo oscuro tramado, cada vez menos hacia el medio
                if polvo and d > rx * (1 - polvo) and (x + y) % 2 == 0 and (x * 3 + y) % 4 < 2:
                    im.putpixel((x, y), _rgba('1'))
                continue
            t = (math.degrees(a) + giro * 40) % (360 / cortes)
            if t > 360 / cortes * (0.84 + 0.08 * math.sin(a * 2)) and k > 0.15:
                continue
            if trama and (x + y) % 2:
                continue
            c = capas[min(len(capas) - 1, int(k * len(capas)))]
            if frente > 0.3 and k > 0.75 and c != '1':           # el pie de la banda adelante, en sombra
                c = '1'
            im.putpixel((x, y), _rgba(c))
    return im if trama else G._sin_sueltos(im)


def divergente_onda():
    """Sello Onda: el segundo impacto suelta una onda que corre por el suelo y empuja."""
    cuadros = [
        _onda(80, 44, 12, 3.6, '4321', cortes=6, giro=0.0, polvo=0.5),
        _onda(80, 44, 20, 4.4, '44321', cortes=5, giro=0.3, polvo=0.45),
        _onda(80, 44, 27, 4.2, '43321', cortes=5, giro=0.6, polvo=0.3),
        _onda(80, 44, 32, 3.6, '3221', cortes=4, giro=0.9, polvo=0.15),
        _onda(80, 44, 35, 3.2, '221', cortes=4, giro=1.2, trama=True),
    ]
    return A.tira(cuadros)


def divergente_eco_grande():
    """Sello Impacto retardado: el segundo impacto tarda más pero estalla más grande. Una lengua alta manda,
    el núcleo queda oscuro abajo (sin hueco) y todo sube un poco en cada cuadro."""
    cuadros = [
        _llamarada(64, 17, 0.5, '34ww', torsion=0.03, giro=-6, alza=0.06, sube=-5),
        _llamarada(64, 24, 0.4, '233444', torsion=0.03, giro=-4, alza=0.12, sube=-4),
        _llamarada(64, 25, 0.3, '23343', torsion=0.03, giro=-2, alza=0.16, sube=-1),
        _llamarada(64, 25, 0.24, '2232', torsion=0.03, hueco=0.3, giro=0, alza=0.19, sube=2),
        _llamarada(64, 25, 0.22, '223', torsion=0.03, hueco=0.55, giro=2, alza=0.2, sube=4),
        _llamarada(64, 25, 0.22, '22', torsion=0.03, hueco=0.65, giro=4, alza=0.2, sube=5, trama=True),
    ]
    return A.tira(cuadros)


# Rombito bajo el botón: un espacio de sello (vacío / lleno).
SELLO = ["""
..k..
.kgk.
kg.gk
.kgk.
..k..
""", """
..k..
.k4k.
k434k
.k3k.
..k..
"""]


# ---------- Golpe sísmico (física: polvo crema y gris, piedras del asfalto, grietas oscuras) ----------
# Se ve en el suelo en perspectiva (óvalo aplastado a la mitad). Nada de azul: no es energía maldita.
SIS = {
    'w': (0xf4, 0xef, 0xe6), 'c': (0xcf, 0xc8, 0xba), 'g': (0x8e, 0x8a, 0x82),   # destello, polvo claro, polvo
    'd': (0x5e, 0x5b, 0x57), 'f': (0x2e, 0x2d, 0x2c), 'O': (0xf0, 0x90, 0x30),   # polvo bajo, grieta apagada, sombra estrella
    'p': (0x5a, 0x6e, 0x80), 'q': (0x3a, 0x4a, 0x5c),                            # piedra: cara de arriba / lado
    'K': (0x14, 0x0f, 0x1d), 'n': (0x0b, 0x0e, 0x16), 'l': (0x6c, 0x71, 0x79),   # contorno, grieta, filo de grieta
    'o': (0xfc, 0xc0, 0x3a), 'y': (0xfc, 0xfb, 0xf9),                            # estrellitas de aturdido
}
_SW, _SH = 96, 60                      # celda del golpe
_SCX, _SCY = 48, 36                    # centro (los pies del héroe)


def _pon(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), SIS[c] + (255,))


# Grietas: (ángulo, largo en px a lo ancho, quiebres). Ángulos desiguales a propósito.
_GRIETAS = [(-160, 30, 3), (-95, 15, 2), (-30, 27, 3), (25, 33, 4), (95, 18, 2), (150, 31, 3)]


def _grieta_puntos(ang, largo, quiebres, semilla):
    """Camino quebrado de la grieta, del centro hacia afuera (en el suelo, alto a la mitad)."""
    import random
    r = random.Random(semilla)
    pts, a = [(0.0, 0.0)], math.radians(ang)
    paso = largo / (quiebres + 1)
    x = y = 0.0
    for i in range(quiebres + 1):
        a2 = a + r.uniform(-0.45, 0.45)
        x += math.cos(a2) * paso
        y += math.sin(a2) * paso * 0.5
        pts.append((x, y))
    return pts


def _grietas(im, hasta, trama=False, apagada=False):
    """Dibuja las grietas hasta la parte `hasta` (0–1) de su largo: línea oscura con filo claro abajo."""
    for i, (ang, largo, qb) in enumerate(_GRIETAS):
        pts = _grieta_puntos(ang, largo, qb, i * 7 + 3)
        total = len(pts) - 1
        for s in range(total):
            (x0, y0), (x1, y1) = pts[s], pts[s + 1]
            n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
            for k in range(n + 1):
                t = (s + k / n) / total
                if t > hasta:
                    break
                x, y = round(_SCX + x0 + (x1 - x0) * k / n), round(_SCY + y0 + (y1 - y0) * k / n)
                if trama and t > 0.6:                      # se borra de la punta hacia adentro
                    continue
                _pon(im, x, y, 'f' if apagada else 'n')
                if t < 0.55 and not apagada:               # cerca del centro la grieta es más ancha
                    _pon(im, x, y - 1, 'n')
                if im.getpixel((x, y + 1))[3] == 0:
                    _pon(im, x, y + 1, 'd' if apagada else 'l')


_HUECO = 0   # Área grande: ancho del hueco sin bultos detrás del héroe (0 = sin hueco, como el dibujo aprobado)


def _polvo(im, rx, bulto, n, giro, capas='cgd', faltan=()):
    """Nube de polvo maciza: bultos redondos repartidos en un óvalo de radio `rx` por el suelo, que suben (el de
    atrás queda más alto). Arriba claro, abajo más oscuro, en tonos planos. `faltan` = bultos que ya se deshicieron."""
    bultos = []
    for i in range(n):
        if i in faltan:
            continue
        a = giro + i * 2 * math.pi / n + 0.35 * math.sin(i * 2.3)
        r = bulto * (0.75 + 0.4 * abs(math.sin(i * 1.7 + giro)))
        if _HUECO and math.sin(a) < 0 and abs(math.cos(a) * rx) < _HUECO:
            continue                                         # no tapar al héroe con el polvo de atrás
        bultos.append((_SCX + math.cos(a) * rx, _SCY + math.sin(a) * rx * 0.5 - r * 0.6, r))
    for y in range(im.height):
        for x in range(im.width):
            mejor = None
            for bx, by, r in bultos:
                dy = (y + 0.5 - by) * 1.15
                d = math.hypot(x + 0.5 - bx, dy)
                if d <= r:
                    k = (y + 0.5 - (by - r)) / (2 * r)          # 0 arriba del bulto, 1 abajo
                    mejor = k if mejor is None else min(mejor, k)
            if mejor is None:
                continue
            c = capas[min(len(capas) - 1, 0 if mejor < 0.42 else 1 if mejor < 0.78 else 2)]
            _pon(im, x, y, c)


def _destello(im, rx):
    """Golpe contra el suelo: mancha aplastada blanca y desigual, solo en el primer cuadro."""
    for y in range(im.height):
        for x in range(im.width):
            px, py = x + 0.5 - _SCX, (y + 0.5 - _SCY) * 2
            d, a = math.hypot(px, py), math.atan2(py, px)
            lim = rx * (0.75 + 0.35 * abs(math.sin(3 * a + 0.7)) ** 2)
            if d < lim:
                _pon(im, x, y, 'w' if d < lim * 0.6 else 'c')


# Piedras de asfalto que salen volando: (dx al caer, forma). p = cara de arriba, q = lado, K = orilla.
_PIEDRA_G = [".KKK.", "KcggK", "KgppK", "KpqqK", ".KKK."]
_PIEDRA_M = [".KK.", "KcgK", "KpqK", ".KK."]
_PIEDRA_C = ["KKK", "KgK", "KKK"]
_PIEDRAS = [(-26, _PIEDRA_G), (-12, _PIEDRA_C), (6, _PIEDRA_M), (19, _PIEDRA_C), (29, _PIEDRA_G), (-33, _PIEDRA_M)]


def _piedras(im, t):
    """Piedras en su vuelo: t = 0 salen del centro, 0.5 arriba, 1 en el suelo."""
    for i, (dx, forma) in enumerate(_PIEDRAS):
        alto = 18 + (i % 3) * 5
        x = _SCX + dx * t
        y = _SCY + (2 if i % 2 else -2) * t - alto * 4 * t * (1 - t)
        for fy, fila in enumerate(forma):
            for fx, c in enumerate(fila):
                if c != '.':
                    _pon(im, round(x) + fx - 1, round(y) + fy - len(forma), c)


def sismico_golpe(capa='suelo', escala=1.0, mas=0):
    """capa 'suelo': solo las grietas (van bajo los personajes); capa 'aire': destello, polvo y piedras (encima).
    `escala` y `mas` (bultos de polvo de más) los usa el sello Área grande (escombros_arte.py), que además cambia la
    celda, el centro, las grietas y las piedras; con los valores por omisión sale el dibujo aprobado."""
    cuadros = []
    plan = [  # (destello, polvo (rx, bulto, n, capas, faltan) o None, grietas, piedras t, grieta apagada/borrándose)
        (12, (9, 4.0, 7, 'wcg', ()), 0.35, 0.0, 0),
        (0, (18, 6.0, 9, 'cgd', ()), 0.8, 0.22, 0),
        (0, (27, 6.5, 10, 'cgd', ()), 1.0, 0.5, 0),
        (0, (33, 4.5, 10, 'gd', (1, 4, 8)), 1.0, 0.75, 0),
        (0, (36, 2.6, 10, 'd', (0, 1, 3, 4, 6, 8)), 1.0, 1.0, 0),
        (0, None, 1.0, None, 1),
        (0, None, 1.0, None, 2),
    ]
    for i, (dest, polvo, gr, pt, ap) in enumerate(plan):
        im = Image.new('RGBA', (_SW, _SH), (0, 0, 0, 0))
        if capa == 'suelo':
            _grietas(im, gr, trama=(ap == 2), apagada=(ap >= 1))
            cuadros.append(im)
            continue
        if dest:
            _destello(im, dest * escala)
        if polvo:
            rx, bulto, n, capas, faltan = polvo
            _polvo(im, rx * escala, bulto * (1 + (escala - 1) * 0.5), n + mas, 0.3 * i, capas, faltan)
        if pt is not None:
            _piedras(im, pt)
        cuadros.append(im)
    return A.tira(cuadros)


# Escombros que quedan en el suelo (3 formas). Los recoge después «Lanzar escombros».
ESCOMBROS = ["""
..KKK.....
.KcggKK...
KgppgpKKK.
KpqqppgppK
.KKqqqqqK.
...KKKKK..
""", """
.KK..KKK..
KgpKKggpK.
KqpKKpqqK.
.KK.KKKK..
""", """
...KKK.KK.
..KggpKgK.
.KKppqKqK.
KgpKqqqK..
KqqKKKK...
.KK.......
"""]

# Aturdido: 3 estrellitas que dan vueltas en un óvalo sobre la cabeza (3 cuadros de 15×9). La que pasa por
# atrás es chica y en sombra (una ×); las de adelante, estrellas de 5×5 con su sombra naranja.
_ESTRELLA = ["..o..", ".ooo.", "ooyoo", ".ooo.", ".O.O."]
_ESTRELLA_B = ["..y..", ".yyy.", "yyyyy", ".yyy.", ".c.c."]
_ATRAS = ["O.O", ".O.", "O.O"]


def aturdido():
    cuadros = []
    for f in range(3):
        im = Image.new('RGBA', (15, 9), (0, 0, 0, 0))
        ests = []
        for i in range(3):                                  # 3 estrellas a 120°, avanzan 40° por cuadro (ciclo sin salto)
            a = i * 2 * math.pi / 3 + f * 2 * math.pi / 9 + 0.3
            ests.append((math.sin(a), 7 + math.cos(a) * 5, 4 + math.sin(a) * 1.6))
        for prof, x, y in sorted(ests):
            forma = _ATRAS if prof < -0.3 else _ESTRELLA
            h, w = len(forma), len(forma[0])
            for fy, fila in enumerate(forma):
                for fx, c in enumerate(fila):
                    if c != '.':
                        _pon(im, round(x) - w // 2 + fx, round(y) - h // 2 + fy, c)
        cuadros.append(im)
    return A.tira(cuadros)


def _dibujo(texto):
    filas = [f for f in texto.strip('\n').split('\n')]
    im = Image.new('RGBA', (max(len(f) for f in filas), len(filas)), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c != '.':
                _pon(im, x, y, c)
    return im


def escombros():
    ims = [_dibujo(t) for t in ESCOMBROS]
    w, h = max(i.width for i in ims), max(i.height for i in ims)
    celdas = []
    for i in ims:
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        c.alpha_composite(i, ((w - i.width) // 2, h - i.height))
        celdas.append(c)
    return A.tira(celdas)


# ---------- marca ----------
MARCA = ["""
...3...
..33...
..343..
.3443..
.34443.
.23432.
.22322.
..222..
""", """
....3..
.3.33..
..343..
..3443.
.34443.
.23432.
.22322.
..222..
"""]


# ---------- botones ----------
# Puño cerrado grande visto de frente, con muñeca: cuatro nudillos arriba y el pulgar cruzado.
# Mismo lenguaje que el botón de esquivar: un solo símbolo claro, sin orilla, sobre el azul oscuro.
# w puño · s sombra · r raya entre dedos y del pulgar
PUNO = """
..ww.ww.ww...
..wwrwwrwwrww
..wwrwwrwwrww
..wwrwwrwwrww
.wwwrwwrwwrww
wwwwwwwwwwwww
wwrrrrrrrrwww
wwwwwwwwwwrww
swwwwwwwwwrww
ssrrrrrrrrwww
.sswwwwwwwwww
..sswwwwwwww.
...swwwwwww..
...swwwwwww..
...swwwwwww..
"""


def _aro(tam, grueso, color, dentro=None, guiones=0):
    """Botón redondo dibujado por medida: orilla `k`, aro de `color` y relleno `dentro` (None = hueco)."""
    im = Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
    r = tam / 2
    for y in range(tam):
        for x in range(tam):
            px, py = x + 0.5 - r, y + 0.5 - r
            d = math.hypot(px, py)
            if d > r:
                continue
            if d > r - 1.2:
                c = 'k'
            elif d > r - 1.2 - grueso:
                c = color
                if guiones:
                    a = math.degrees(math.atan2(py, px)) % (360 / guiones)
                    if a > 360 / guiones * 0.55:
                        c = None
            else:
                c = dentro
            if c:
                im.putpixel((x, y), _rgba(c))
    return im


def _boton_puno(aro, fondo, colores, tam=24, luz=None):
    im = _aro(tam, 1.3, aro, dentro=fondo)
    if luz:                                              # luz de arriba: el aro se aclara 1 tono en su parte alta
        for y in range(tam):
            for x in range(tam):
                px, py = x + 0.5 - tam / 2, y + 0.5 - tam / 2
                if im.getpixel((x, y)) == _rgba(aro) and py < -0.75 * math.hypot(px, py):
                    im.putpixel((x, y), luz if isinstance(luz, tuple) else _rgba(luz))
    o = (tam - 13) // 2
    for y, fila in enumerate(PUNO.strip().split('\n')):
        for x, ch in enumerate(fila):
            if ch != '.':
                im.putpixel((o + x, o + y), _rgba(colores[ch]))
    return im


LETRAS = {  # letra de pixel de 3×5
    'A': ['.#.', '#.#', '###', '#.#', '#.#'],
    'U': ['#.#', '#.#', '#.#', '#.#', '###'],
    'T': ['###', '.#.', '.#.', '.#.', '.#.'],
    'O': ['###', '#.#', '#.#', '#.#', '###'],
    'M': ['#.#', '###', '###', '#.#', '#.#'],
    'N': ['##.', '#.#', '#.#', '#.#', '#.#'],
    'L': ['#..', '#..', '#..', '#..', '###'],
}


def _letrero(texto, fondo, orilla, letra, w=31, h=11):
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for y in range(h):
        for x in range(w):
            esquina = (x in (0, w - 1) and y in (0, h - 1))
            if esquina:
                continue
            borde = x in (0, w - 1) or y in (0, h - 1)
            segundo = not borde and (x in (1, w - 2) or y in (1, h - 2))
            im.putpixel((x, y), _rgba('k' if borde else orilla if segundo else fondo))
    ancho = len(texto) * 4 - 1
    x0 = (w - ancho) // 2
    for i, ch in enumerate(texto):
        for yy, fila in enumerate(LETRAS[ch]):
            for xx, p in enumerate(fila):
                if p == '#':
                    im.putpixel((x0 + i * 4 + xx, 3 + yy), _rgba(letra))
    return im


def boton_divergente():
    # 30 px (un 25 % más grande que los 24 de antes): aro nuevo y el mismo puño centrado
    listo = _boton_puno('2', '1', dict(w='w', s='4', r='2', a='3'), 30, luz='3')
    espera = _boton_puno('h', 'g', dict(w='h', s='h', r='g', a='k'), 30, luz=(0x8a, 0x9c, 0xac, 255))
    return A.tira([listo, espera])


# Golpe sísmico: el mismo puño aprobado de Puño divergente, volteado (nudillos abajo, muñeca arriba),
# pegando contra el suelo; debajo salen grietas en abanico desde el punto del golpe.
_GRIETA_BOTON = [(11, 18), (12, 18), (10, 19), (13, 19), (9, 20), (14, 20), (8, 20), (15, 20), (11, 19), (11, 20),
                 (6, 19), (17, 19), (5, 19), (18, 19)]


def boton_sismico():
    def uno(aro, fondo, colores):
        im = _aro(24, 1.3, aro, dentro=fondo)
        filas = PUNO.strip().split('\n')[::-1]
        for y, fila in enumerate(filas):
            for x, ch in enumerate(fila):
                if ch != '.':
                    im.putpixel((5 + x, 2 + y), _rgba(colores[ch]))
        for x, y in _GRIETA_BOTON:
            im.putpixel((x, y), _rgba(colores['a']))
        return im
    return A.tira([uno('2', '1', dict(w='w', s='4', r='2', a='3')),
                   uno('h', 'g', dict(w='h', s='h', r='g', a='k'))])


def hojas():
    """Todas las hojas del paso 3, con el nombre de archivo que llevan en juego/arte/."""
    return {
        'divergente-puno.png': divergente_puno(),
        'divergente-espera.png': divergente_espera(),
        'divergente-eco.png': divergente_eco(),
        'divergente-onda.png': divergente_onda(),
        'divergente-eco-grande.png': divergente_eco_grande(),
        'sello.png': A.tira([_rejilla(t) for t in SELLO]),
        'sismico-golpe.png': sismico_golpe('suelo'),
        'sismico-polvo.png': sismico_golpe('aire'),
        'escombros.png': escombros(),
        'aturdido.png': aturdido(),
        'boton-sismico.png': boton_sismico(),
        'marca.png': A.tira([_rejilla(t) for t in MARCA]),
        'boton-divergente.png': boton_divergente(),
        'boton-vacio.png': _aro(24, 1.4, 'h', guiones=8),
        'boton-ulti.png': _aro(36, 2.2, 'h', guiones=10),
        'boton-modo.png': A.tira([_letrero('AUTO', '1', '2', '4'), _letrero('MANUAL', 'g', 'h', 'w')]),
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
    sal = sys.argv[1] if len(sys.argv) > 1 else os.path.join(C.DEMOS, 'e5-divergente-cuadros.png')
    lamina().save(sal)
    print('listo:', sal)
