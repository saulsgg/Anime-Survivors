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


def _boton_puno(aro, fondo, colores):
    im = _aro(24, 1.3, aro, dentro=fondo)
    for y, fila in enumerate(PUNO.strip().split('\n')):
        for x, ch in enumerate(fila):
            if ch != '.':
                im.putpixel((5 + x, 5 + y), _rgba(colores[ch]))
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
    listo = _boton_puno('2', '1', dict(w='w', s='4', r='2', a='3'))
    espera = _boton_puno('h', 'g', dict(w='h', s='h', r='g', a='k'))
    return A.tira([listo, espera])


def hojas():
    """Todas las hojas del paso 3, con el nombre de archivo que llevan en juego/arte/."""
    return {
        'divergente-puno.png': divergente_puno(),
        'divergente-espera.png': divergente_espera(),
        'divergente-eco.png': divergente_eco(),
        'divergente-onda.png': divergente_onda(),
        'divergente-eco-grande.png': divergente_eco_grande(),
        'sello.png': A.tira([_rejilla(t) for t in SELLO]),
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
