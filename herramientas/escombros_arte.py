"""Entrega 1 de Itadori: sellos del Golpe sísmico y Lanzar escombros (efectos y botón).

Mismo material que el Golpe sísmico (habilidades.py): polvo crema y gris, piedras de asfalto con contorno oscuro.
Las grietas que dañan brillan en azul claro: es la energía maldita de Itadori metida en el suelo (ataque del héroe).

Hojas que deja en juego/arte/ (las usa herramientas/arte_juego.py):
  sismico-golpe-grande.png    7 cuadros de 136×84 (grietas del sello Área grande, en el suelo); centro 68,50.
  sismico-polvo-grande.png    7 cuadros de 136×84 (destello, polvo y piedras, encima).
  sismico-grietas.png         4 cuadros de 96×60 en bucle: las grietas brillando (sello Grietas que dañan).
  sismico-grietas-grande.png  4 cuadros de 136×84: lo mismo con el óvalo grande.
  roca.png                    4 cuadros de 10×10: la roca girando en el aire.
  roca-rompe.png              5 cuadros de 36×36: la roca se rompe y suelta astillas (radio 14).
  roca-chica.png              2 cuadros de 6×6: pedazo chico (sello Se divide en 3).
  boton-escombros.png         2 celdas de 24×24 (listo / en espera): una mano con una roca.

Uso: python3 herramientas/escombros_arte.py   (deja una lámina ampliada en assets/demos/)
"""
import contextlib
import math
import os
import random
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import animaciones as A        # noqa: E402
import habilidades as H        # noqa: E402

COL = dict(H.SIS)
COL.update({
    '4': (0xb8, 0xf4, 0xff), '3': (0x5a, 0xc8, 0xf0), '2': (0x2e, 0x6a, 0xd8), '1': (0x1c, 0x3a, 0x78),
    'u': (0x9a, 0xa4, 0xae),   # piedra: luz de la cara de arriba
})


def _pon(im, x, y, c):
    if 0 <= x < im.width and 0 <= y < im.height:
        im.putpixel((x, y), COL[c] + (255,))


def _vacio(im, x, y):
    return not (0 <= x < im.width and 0 <= y < im.height) or im.getpixel((x, y))[3] == 0


# ---------- Golpe sísmico con el sello Área grande ----------
GR = 52 / 36                                           # el óvalo crece de 36 a 52
_GW, _GH, _GCX, _GCY = 136, 84, 68, 50
# Grietas del grande: las 6 del dibujo aprobado más largas y 3 nuevas entre ellas (más suelo partido).
_GRIETAS_G = [(a, round(l * GR), q + 1) for a, l, q in H._GRIETAS] + [(-128, 26, 3), (-62, 20, 2), (60, 24, 3)]
_PIEDRAS_G = [(round(dx * GR), f) for dx, f in H._PIEDRAS] + [(-44, H._PIEDRA_C), (40, H._PIEDRA_M)]


@contextlib.contextmanager
def medidas_grandes():
    """Cambia por un momento la celda, el centro, las grietas y las piedras del dibujo del sísmico."""
    viejo = (H._SW, H._SH, H._SCX, H._SCY, H._GRIETAS, H._PIEDRAS, H._HUECO)
    H._SW, H._SH, H._SCX, H._SCY, H._GRIETAS, H._PIEDRAS, H._HUECO = _GW, _GH, _GCX, _GCY, _GRIETAS_G, _PIEDRAS_G, 18
    try:
        yield
    finally:
        H._SW, H._SH, H._SCX, H._SCY, H._GRIETAS, H._PIEDRAS, H._HUECO = viejo


def sismico_grande(capa):
    with medidas_grandes():
        return H.sismico_golpe(capa, escala=GR, mas=4)


# ---------- Grietas que dañan: las mismas grietas, con energía azul que corre por dentro ----------
def _camino(ang, largo, qb, semilla, cx, cy):
    """Pixeles de una grieta en orden, del centro hacia afuera (mismo trazo que habilidades._grietas)."""
    pts = H._grieta_puntos(ang, largo, qb, semilla)
    total = len(pts) - 1
    salida, vistos = [], set()
    for s in range(total):
        (x0, y0), (x1, y1) = pts[s], pts[s + 1]
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        for k in range(n + 1):
            t = (s + k / n) / total
            p = (round(cx + x0 + (x1 - x0) * k / n), round(cy + y0 + (y1 - y0) * k / n))
            if p not in vistos:
                vistos.add(p)
                salida.append((p, t))
    return salida


def grietas_brillo(grande=False):
    """4 cuadros en bucle. La grieta queda abierta y oscura; por dentro corre un pulso azul del centro hacia las
    puntas (azul → azul claro → casi blanco), con chispitas que saltan en sitios distintos en cada cuadro."""
    w, h, cx, cy = (_GW, _GH, _GCX, _GCY) if grande else (H._SW, H._SH, H._SCX, H._SCY)
    lista = _GRIETAS_G if grande else H._GRIETAS
    cuadros = []
    for f in range(4):
        im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        rnd = random.Random(40 + f)
        for i, (ang, largo, qb) in enumerate(lista):
            camino = _camino(ang, largo, qb, i * 7 + 3, cx, cy)
            for j, ((x, y), t) in enumerate(camino):
                fase = (t * 1.5 - f / 4.0 - i * 0.11) % 1.0      # un pulso claro que corre hacia afuera
                core = '4' if fase < 0.18 else '3' if fase < 0.42 else '2'
                if t > 0.85 and core == '2':
                    core = '1'                                   # las puntas, más apagadas
                _pon(im, x, y, core)
                if t < 0.7:                                      # 2 px de grueso hasta cerca de la punta
                    _pon(im, x, y - 1, '2' if core != '4' else '3')
            for (x, y), t in camino:                              # orilla oscura: la grieta sigue siendo grieta
                for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
                    if _vacio(im, x + dx, y + dy):
                        _pon(im, x + dx, y + dy, 'n' if dy <= 0 else 'l')
            (x, y), t = camino[rnd.randrange(len(camino) // 3, len(camino))]   # una chispa pegada a la grieta
            _pon(im, x, y - 2, '4')
        cuadros.append(im)
    return A.tira(cuadros)


# ---------- Lanzar escombros ----------
# Roca: un pedazo de asfalto (losa gruesa) dibujado a mano en 4 posiciones de su voltereta: cara de arriba
# clara (c/u), canto oscuro (p/q) y contorno K. La luz siempre viene de arriba; lo que cambia es qué cara se ve.
_ROCA = [
    ["..........",
     "..KKKKK...",
     ".KcccccKK.",
     "KccccuuucK",
     "KuucuupppK",
     "KpppuppqqK",
     ".KqppppqqK",
     "..KqqqqKK.",
     "...KKKK...",
     ".........."],
    ["..........",
     "....KKK...",
     "...KcccK..",
     "..KcccuuK.",
     ".KccuuppK.",
     "KccuupppqK",
     "KuupppqqK.",
     ".KppqqqK..",
     "..KKKKK...",
     ".........."],
    ["..........",
     "..........",
     ".KKKKKKK..",
     "KccccuuuKK",
     "KuuupppppK",
     "KppppqqqqK",
     ".KKqqqqKK.",
     "...KKKK...",
     "..........",
     ".........."],
    ["..........",
     "...KKKK...",
     "..KuuuuK..",
     ".KuppppqK.",
     ".KppppqqK.",
     "KppqqqqqK.",
     "KpqqqqqK..",
     ".KqqqqK...",
     "..KKKK....",
     ".........."],
]


def roca():
    cuadros = []
    for forma in _ROCA:
        im = Image.new('RGBA', (10, 10), (0, 0, 0, 0))
        for y, fila in enumerate(forma):
            for x, c in enumerate(fila):
                if c != '.':
                    _pon(im, x, y, c)
        cuadros.append(im)
    return A.tira(cuadros)


# Pedazos que salen al romperse: (ángulo, distancia final, forma). Trozos angulosos de color plano, con la luz
# arriba y la sombra K abajo a la derecha (sin punto claro encerrado: eso parecía ojito).
_ASTILLA_G = ["ccg.", "cgpK", ".pKK"]
_ASTILLA_M = ["cg", "pK"]
_ASTILLA_C = ["ug", "KK"]
_ASTILLAS = [(-150, 13, _ASTILLA_G), (-100, 11, _ASTILLA_C), (-55, 14, _ASTILLA_M), (-10, 12, _ASTILLA_C),
             (30, 14, _ASTILLA_G), (80, 9, _ASTILLA_M), (125, 12, _ASTILLA_C), (170, 11, _ASTILLA_M)]


def _forma(im, x, y, forma):
    h, w = len(forma), len(forma[0])
    for fy, fila in enumerate(forma):
        for fx, c in enumerate(fila):
            if c != '.':
                _pon(im, round(x) - w // 2 + fx, round(y) - h // 2 + fy, c)


def _bultos(im, cx, cy, rx, bulto, n, giro, capas, faltan=(), trama=False):
    """Polvo macizo como el del sísmico, pero redondo (la roca se rompe en el aire, no en el suelo)."""
    bs = []
    for i in range(n):
        if i in faltan:
            continue
        a = giro + i * 2 * math.pi / n + 0.4 * math.sin(i * 2.1)
        r = bulto * (0.75 + 0.4 * abs(math.sin(i * 1.9 + giro)))
        bs.append((cx + math.cos(a) * rx, cy + math.sin(a) * rx * 0.8, r))
    for y in range(im.height):
        for x in range(im.width):
            if trama and (x + y) % 2:
                continue
            mejor = None
            for bx, by, r in bs:
                d = math.hypot(x + 0.5 - bx, (y + 0.5 - by) * 1.1)
                if d <= r:
                    k = (y + 0.5 - (by - r)) / (2 * r)
                    mejor = k if mejor is None else min(mejor, k)
            if mejor is not None:
                _pon(im, x, y, capas[min(len(capas) - 1, 0 if mejor < 0.45 else 1)])


def _estallido(im, cx, cy, r):
    """Destello desigual de 5 puntas (nada de anillo con punto al centro)."""
    for y in range(im.height):
        for x in range(im.width):
            px, py = x + 0.5 - cx, y + 0.5 - cy
            d, a = math.hypot(px, py), math.atan2(py, px)
            lim = r * (0.55 + 0.6 * abs(math.sin(2.5 * a + 0.9)) ** 3)
            if d < lim:
                _pon(im, x, y, 'w' if d < lim * 0.55 else 'c')


_MITAD_A = [".KKK", "KccK", "KupK", "KqqK", ".KK."]
_MITAD_B = ["KKK.", "KucK", "KppK", "KqK.", ".K.."]


def roca_rompe():
    cuadros = []
    c = 18
    plan = [  # (mitades separadas, polvo (rx, bulto, n, capas, faltan, trama), astillas t)
        (True, None, None),
        (False, (3, 2.6, 5, 'cg', (), False), 0.40),
        (False, (6, 2.6, 6, 'cg', (1,), False), 0.68),
        (False, (9, 2.0, 6, 'gd', (0, 3), True), 0.88),
        (False, None, 1.0),
    ]
    for mitades, polvo, t in plan:
        im = Image.new('RGBA', (36, 36), (0, 0, 0, 0))
        if mitades:                                           # la roca se parte: dos mitades y chispa al centro
            _forma(im, c - 3, c, _MITAD_A)
            _forma(im, c + 3, c, _MITAD_B)
            for x, y in ((c, c - 3), (c, c - 2), (c - 1, c), (c, c), (c + 1, c), (c, c + 1), (c, c + 3)):
                _pon(im, x, y, 'w')
            for x, y in ((c - 1, c - 2), (c + 1, c + 2), (c - 2, c + 1), (c + 2, c - 1)):
                _pon(im, x, y, 'c')
        if polvo:
            rx, bulto, n, capas, faltan, trama = polvo
            _bultos(im, c, c, rx, bulto, n, 0.5, capas, faltan, trama)
        if t is not None:
            for k, (ang, dist, forma) in enumerate(_ASTILLAS):
                if t >= 1.0 and k % 2:                       # al final se van quedando menos
                    continue
                a = math.radians(ang)
                x = c + math.cos(a) * dist * t
                y = c + math.sin(a) * dist * t * 0.9 + 5 * t * t      # caen un poco
                _forma(im, x, y, forma)
        cuadros.append(im)
    return A.tira(cuadros)


_CHICA = [[".KK.", "KccK", "KpqK", ".KK."], ["KK..", "KcuK", "KpqK", ".KKK"]]


def roca_chica():
    cuadros = []
    for forma in _CHICA:
        im = Image.new('RGBA', (6, 6), (0, 0, 0, 0))
        _forma(im, 3, 3, forma)
        cuadros.append(im)
    return A.tira(cuadros)


# Botón: mano abierta de abajo (estilo del puño aprobado: blanco con líneas azules) sosteniendo una roca
# grande de asfalto; tres rayitas de lanzamiento arriba a la derecha.
LOSA = """
...KKKKKKK...
.KKcccccccKK.
KccccccuuuucK
KcccuuuuuuppK
KuuuupppppqqK
KpppppppqqqqK
.KppppqqqqqK.
..KKqqqqqKK..
....KKKKK....
"""
# 3 rayas de lanzamiento detrás de la losa, hacia abajo a la izquierda (x, y, color: w blanco, s azul claro)
_RAYAS = [(6, 12, 'w'), (5, 13, 'w'), (4, 14, 's'),
          (8, 14, 'w'), (7, 15, 'w'), (6, 16, 's'), (5, 17, 's'),
          (11, 15, 'w'), (10, 16, 's'), (9, 17, 's')]


def boton_escombros():
    """Una losa de asfalto (como roca.png, más grande) que sale volando, con rayas de lanzamiento detrás."""
    def uno(aro, fondo, piedra, raya):
        im = H._aro(24, 1.3, aro, dentro=fondo)
        for y, fila in enumerate(LOSA.strip('\n').split('\n')):
            for x, ch in enumerate(fila):
                if ch != '.':
                    im.putpixel((7 + x, 4 + y), piedra[ch] + (255,))
        for x, y, c in _RAYAS:
            im.putpixel((x, y), H._rgba(raya[c]))
        return im
    listo = uno('2', '1', {k: COL[k] for k in 'Kcupq'}, dict(w='w', s='4'))
    gris = {'K': (0x19, 0x16, 0x22), 'c': (0x77, 0x7c, 0x85), 'u': (0x77, 0x7c, 0x85), 'p': (0x3e, 0x3a, 0x47),
            'q': (0x3e, 0x3a, 0x47)}
    espera = uno('h', 'g', gris, dict(w='h', s='h'))
    return A.tira([listo, espera])


def hojas():
    return {
        'sismico-golpe-grande.png': sismico_grande('suelo'),
        'sismico-polvo-grande.png': sismico_grande('aire'),
        'sismico-grietas.png': grietas_brillo(False),
        'sismico-grietas-grande.png': grietas_brillo(True),
        'roca.png': roca(),
        'roca-rompe.png': roca_rompe(),
        'roca-chica.png': roca_chica(),
        'boton-escombros.png': boton_escombros(),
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
    sal = sys.argv[1] if len(sys.argv) > 1 else os.path.join(C.DEMOS, 'e7-entrega1-cuadros.png')
    lamina(z=int(os.environ.get('Z', 6))).save(sal)
    print('listo:', sal)
