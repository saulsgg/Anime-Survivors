"""Pulido E4 (noche v3): Sangre perforante y Agarre.

Redibuja hojas que ya existen, con LAS MISMAS medidas, cuadros y anclas (el código del juego no cambia).
Va al final de herramientas/arte_juego.py, así que estas hojas reemplazan a las de conseguir_arte.py
y noche_v3_botin.py.

  sangre-punta.png   3 cuadros de 16×16, centro (0.04 s)    salpicón en la mano y en la punta del chorro
  sangre-gota.png    4 cuadros de 6×6, centro (0.08 s)      gota que sale volando, se estira, se achica y se rompe
  agarre-caida.png   5 cuadros de 64×48, ancla (32, 30)     golpe del monstruo contra el suelo (capa del suelo)
  boton-sangre.png   2 cuadros de 24×24                     gota con luz y sombra (antes, roja plana)

Qué se arregló:
- Punta de la sangre: eran rayitas rojas sueltas en cruz (se leía como mira y no empataba con el chorro).
  Ahora es un salpicón lleno con las mismas capas del chorro (borde r1, medio r2, brillo r3, centro blanco),
  con chorritos desiguales que se despegan en gotas y contorno oscuro. Nada de centro hueco.
- Gota: estaba corrida a la izquierda y la masa saltaba entre cuadros. Ahora está centrada, conserva la masa
  al estirarse (cae), luego se achica y se rompe en dos gotitas.
- Caída del Agarre: el primer cuadro parecía una carita y los siguientes un aro con rayos al centro (mira).
  Ahora es un golpe de cuerpo: destello blanco aplastado, hoyo, grietas desiguales, nubes de polvo con
  contorno que se inflan hacia los lados y piedras que suben y caen. Sin aro de energía (eso es de la Patada).

Uso: python3 herramientas/pulido_e4_arte.py [carpeta]   (deja las hojas para revisar)
"""
import math
import os
import random
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')

COL = {
    'K': '#140f1d',                                      # contorno
    'W': '#fcfbf9',                                      # blanco (el mismo del centro del chorro)
    'r1': '#5c1030', 'r2': '#b0203a', 'r3': '#f04848',   # sangre
    '4': '#b8f4ff',                                      # azul muy claro del héroe (solo en el destello)
    'P': '#f4efe6',                                      # blanco cálido de la paleta: luz del polvo
    'a': '#263240', 'b': '#3a4a5c', 'c': '#5a6e80', 'd': '#8a9cac', 'e': '#c8d0d8',   # asfalto: polvo y piedras
}
RGBA = {k: (int(v[1:3], 16), int(v[3:5], 16), int(v[5:7], 16), 255) for k, v in COL.items()}
V4 = [(1, 0), (-1, 0), (0, 1), (0, -1)]


# ---------------------------------------------------------------- lienzo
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

    def contorno(self, color='K', solo=None):
        nuevos = set()
        for (x, y), c in list(self.px.items()):
            if solo and c not in solo:
                continue
            for dx, dy in V4:
                q = (x + dx, y + dy)
                if q not in self.px and 0 <= q[0] < self.w and 0 <= q[1] < self.h:
                    nuevos.add(q)
        for q in nuevos:
            self.px[q] = color

    def tramar(self, colores, fase=0):
        for (x, y), c in list(self.px.items()):
            if c in colores and (x + y + fase) % 2:
                del self.px[(x, y)]

    def sin_sueltos(self, colores=None):
        for (x, y), c in list(self.px.items()):
            if colores and c not in colores:
                continue
            if not any((x + dx, y + dy) in self.px for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
                del self.px[(x, y)]

    def encima(self, otro):
        for (x, y), c in otro.px.items():
            self.p(x, y, c)

    def imagen(self):
        im = Image.new('RGBA', (self.w, self.h), (0, 0, 0, 0))
        for (x, y), c in self.px.items():
            im.putpixel((x, y), RGBA[c])
        return im


def tira(cuadros):
    w, h = cuadros[0].size
    t = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        t.alpha_composite(c, (i * w, 0))
    return t


def grilla(filas, col):
    im = Image.new('RGBA', (max(len(f) for f in filas), len(filas)), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, ch in enumerate(f):
            if ch in col:
                im.putpixel((x, y), col[ch])
    return im


def mascara_discos(w, h, discos):
    m = set()
    for (cx, cy, rx, ry) in discos:
        if rx <= 0:
            continue
        for y in range(int(cy - ry - 1), int(cy + ry + 2)):
            for x in range(int(cx - rx - 1), int(cx + rx + 2)):
                if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 and 0 <= x < w and 0 <= y < h:
                    m.add((x, y))
    return m


def mascara_chorro(w, h, cx, cy, ang, desde, largo, ancho):
    """Chorrito que sale del centro hacia `ang` (grados): grueso en la base, se afila en la punta."""
    m = set()
    a = math.radians(ang)
    ca, sa = math.cos(a), math.sin(a)
    for y in range(h):
        for x in range(w):
            px, py = x + 0.5 - cx, y + 0.5 - cy
            u, v = px * ca + py * sa, abs(-px * sa + py * ca)
            if desde <= u <= largo and v <= ancho / 2 * (1 - (u - desde) / max(largo - desde, 0.01)) + 0.35:
                m.add((x, y))
    return m


# ---------------------------------------------------------------- sangre: capas como el chorro
def pinta_sangre(c, m, cx, cy, blanco=0.0, brillo=1.0):
    """Rellena la máscara con las capas del chorro: centro blanco, brillo r3, medio r2 y borde r1.
    La luz viene de arriba a la izquierda: el borde de abajo a la derecha queda más oscuro."""
    for (x, y) in m:
        # profundidad: cuántos px hay hasta el borde de la máscara (aprox. por vecinos)
        hondo = 0
        while hondo < 4 and all((x + dx * (hondo + 1), y + dy * (hondo + 1)) in m for dx, dy in V4):
            hondo += 1
        dx, dy = x + 0.5 - (cx - 0.6), y + 0.5 - (cy - 0.6)
        d = math.hypot(dx, dy)
        sombra = (x + 0.5 - cx) + (y + 0.5 - cy) > 1.5           # mitad de abajo a la derecha
        if d <= blanco:
            col = 'W'
        elif hondo == 0:
            col = 'r1'
        elif hondo == 1 and sombra:
            col = 'r1' if brillo < 1 else 'r2'
        elif d <= blanco + 1.6 * brillo and not sombra:
            col = 'r3'
        else:
            col = 'r2'
        c.p(x, y, col)


# Chorritos (ángulo, largo, grueso de la bolita): desiguales a propósito, para que sea salpicón y no estrella ni mira.
_CHORROS = [(-30, 7.0, 1.5), (52, 6.0, 1.1), (122, 6.6, 1.3), (192, 7.2, 1.5), (258, 5.6, 1.0)]


def _bolita(ang, r, cx=8, cy=8, dy=0.0):
    a = math.radians(ang)
    return cx + math.cos(a) * r, cy + math.sin(a) * r + dy


def sangre_punta():
    sal = []
    cx = cy = 8
    # 0: salpicón lleno, centro blanco al rojo; chorritos con bolita en la punta (se asoman por los lados del chorro)
    c = L(16, 16)
    discos = [(cx, cy, 4.6, 4.2), (cx + 0.7, cy - 0.5, 3.9, 4.0)]
    m = mascara_discos(16, 16, discos)
    for a, lg, gr in _CHORROS:
        m |= mascara_chorro(16, 16, cx, cy, a, 3.0, lg, 2.4)
        bx, by = _bolita(a, lg - 0.6)
        m |= mascara_discos(16, 16, [(bx, by, gr, gr)])
    pinta_sangre(c, m, cx, cy, blanco=1.8)
    c.contorno('K')
    sal.append(c.imagen())
    # 1: el centro se oscurece y se achica; las bolitas se despegan y siguen volando
    c = L(16, 16)
    m = mascara_discos(16, 16, [(cx, cy + 0.3, 3.8, 3.5), (cx - 0.5, cy + 0.8, 3.3, 3.2)])
    for a, lg, gr in _CHORROS:
        m |= mascara_chorro(16, 16, cx, cy, a, 2.5, 4.6, 2.2)          # muñoncito que queda pegado
    pinta_sangre(c, m, cx, cy, blanco=0.0)
    c.p(cx - 2, cy - 2, 'W')                                          # brillito
    gotas = L(16, 16)
    for a, lg, gr in _CHORROS:
        bx, by = _bolita(a, lg + 0.4)
        if gr >= 1.3:                                                 # gota de 2×2 con luz arriba
            gotas.p(bx - 0.5, by - 0.5, 'r3'); gotas.p(bx + 0.5, by - 0.5, 'r2')
            gotas.p(bx - 0.5, by + 0.5, 'r2'); gotas.p(bx + 0.5, by + 0.5, 'r1')
        else:
            gotas.p(bx, by, 'r2'); gotas.p(bx + 1, by, 'r1')
    c.encima(gotas)
    c.contorno('K')
    sal.append(c.imagen())
    # 2: queda una mancha chica que escurre hacia abajo; las gotitas se van (sueltas, sin contorno)
    c = L(16, 16)
    m = mascara_discos(16, 16, [(cx - 0.2, cy + 0.8, 3.0, 2.4), (cx + 1.4, cy + 1.6, 1.8, 1.6)])
    pinta_sangre(c, m, cx, cy + 0.8, blanco=0.0, brillo=0.5)
    c.contorno('K')
    for i, (a, lg, gr) in enumerate(_CHORROS):
        bx, by = _bolita(a, lg + 1.3, dy=1.0)
        c.p(bx, by, 'r2' if gr >= 1.3 else 'r1')
        if gr >= 1.3:
            c.p(bx, by + 1, 'r1')
    sal.append(c.imagen())
    return tira(sal)


# ---------------------------------------------------------------- gota (6×6, centro)
_GOTA_COL = {'K': RGBA['K'], '1': RGBA['r1'], '2': RGBA['r2'], '3': RGBA['r3'], 'w': RGBA['W']}
GOTA = [
    # 0 recién salida: redonda, con brillo
    ["..KK..",
     ".K32K.",
     "K3w22K",
     "K2221K",
     ".K11K.",
     "..KK.."],
    # 1 cae: se estira hacia arriba (misma masa: 12 px de sangre)
    ["..KK..",
     ".K32K.",
     ".K32K.",
     "K3w21K",
     "K2211K",
     ".KKKK."],
    # 2 se achica
    ["......",
     "..KK..",
     ".K32K.",
     ".K21K.",
     "..KK..",
     "......"],
    # 3 se rompe en dos gotitas
    ["......",
     "......",
     ".KK...",
     "K21K..",
     ".KK.2.",
     "....1."],
]


def sangre_gota():
    return tira([grilla(f, _GOTA_COL) for f in GOTA])


# ---------------------------------------------------------------- botón de la sangre
def boton_sangre():
    import conseguir_arte as CA
    cx, ancho = 5, [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 3, 2]   # medio ancho por fila (la fila 0 es solo la punta)
    filas = []
    for y, h in enumerate(ancho):
        f = ['.'] * 11
        if y == 0:
            f[cx] = 'k'
        else:
            for x in range(cx - h, cx + h + 1):
                if x == cx + h or y >= len(ancho) - 2 and abs(x - cx) >= h - 1:
                    f[x] = '1'                       # sombra: lado derecho y abajo
                elif x == cx - h and h >= 1:
                    f[x] = '3'                       # luz: lado izquierdo
                else:
                    f[x] = '2'
            f[cx - h - 1] = f[cx + h + 1] = 'k'
        filas.append(f)
    filas.append(['.'] * 11)
    for x in range(cx - ancho[-1], cx + ancho[-1] + 1):
        filas[-1][x] = 'k'
    for x, y in ((cx - 2, 6), (cx - 2, 7), (cx - 1, 5), (cx - 3, 9)):   # brillo blanco arriba a la izquierda
        filas[y][x] = 'w'
    filas[1][cx] = '3'
    celdas = []
    for apagado in (False, True):
        b, _ = CA._base_boton(apagado)
        col = ({'k': (0x19, 0x16, 0x22), '1': (0x3e, 0x3a, 0x47), '2': (0x5f, 0x64, 0x6d), '3': (0x77, 0x7c, 0x85),
                'w': (0x77, 0x7c, 0x85)} if apagado else
               {'k': (0x19, 0x16, 0x22), '1': RGBA['r1'][:3], '2': RGBA['r2'][:3], '3': RGBA['r3'][:3], 'w': RGBA['W'][:3]})
        x0, y0 = 12 - 11 // 2, 12 - len(filas) // 2
        for y, f in enumerate(filas):
            for x, ch in enumerate(f):
                if ch in col:
                    b.putpixel((x0 + x, y0 + y), col[ch] + (255,))
        celdas.append(b)
    return tira(celdas)


# ---------------------------------------------------------------- caída del Agarre (64×48, ancla 32, 30)
CX, CY = 32, 30


def _hoyo(c, ancho=5.0):
    """Hoyo chico y hondo (no una barra): canto de atrás iluminado, fondo negro, labio de adelante gris."""
    ry = ancho * 0.55
    for (x, y) in mascara_discos(c.w, c.h, [(CX, CY + 0.5, ancho, ry), (CX + 1.5, CY + 1.2, ancho * 0.7, ry * 0.8)]):
        c.p(x, y, 'b')
    for (x, y) in mascara_discos(c.w, c.h, [(CX - 0.3, CY + 1.0, ancho - 1.4, ry - 0.9), (CX + 1.4, CY + 1.4, ancho * 0.5, ry * 0.6)]):
        c.p(x, y, 'K')
    for x in range(int(CX - ancho + 2), int(CX + ancho - 1)):     # canto de atrás con luz
        y = int(CY + 0.5 - ry * math.sqrt(max(0.0, 1 - ((x + 0.5 - CX) / ancho) ** 2)))
        if c.g(x, y) == 'b':
            c.p(x, y, 'd' if (x * 7) % 5 else 'c')


# Grietas: pocas, desiguales y cortadas en 2-3 trazos que se adelgazan (nada de rayos parejos ni barra).
_GRIETAS = [(-28, 1.0), (36, 0.5), (130, 0.8), (198, 0.65), (262, 0.3)]


def _grietas(c, largo, semilla=11):
    rnd = random.Random(semilla)
    for n, (ang, f) in enumerate(_GRIETAS):
        a = math.radians(ang)
        x, y = CX + math.cos(a) * 4.5, CY + 1 + math.sin(a) * 2.5
        L_ = largo * f
        huecos = [(L_ * 0.38, L_ * 0.38 + 1.6), (L_ * 0.7, L_ * 0.7 + 1.4)]   # cortes entre trazos
        r = 0
        while r < L_:
            a += rnd.uniform(-0.45, 0.45)
            x += math.cos(a)
            y += math.sin(a) * 0.62
            r += 1
            if any(h0 <= r < h1 for h0, h1 in huecos):
                continue
            c.p(x, y, 'K')
            if r < L_ * 0.25 and n < 2:                   # gruesa solo al salir del hoyo
                c.p(x, y + 1, 'K')
            if r < L_ * 0.6 and c.g(int(x), int(y) - 1) is None:
                c.p(x, y - 1, 'b')                       # canto claro: se lee como raja, no como raya
            if 3 < r < L_ * 0.6 and rnd.random() < 0.10:  # ramita corta
                c.p(x + 1, y + (1 if rnd.random() < 0.5 else -1), 'K')


# Nubes de polvo: (ángulo, tamaño, semilla de forma). Más polvo a los lados, poco atrás.
_NUBES = [(0, 1.25, 1), (30, 0.9, 2), (64, 1.05, 3), (116, 0.8, 4), (150, 1.1, 5), (182, 1.3, 6), (212, 0.75, 7),
          (250, 0.5, 8), (294, 0.62, 9), (334, 0.95, 10)]


def _forma_nube(x, y, rr, sem):
    """Cada nube distinta: 2 a 4 bultos de tamaños y lugares al azar (fijos por nube)."""
    rnd = random.Random(100 + sem)
    discos = [(x, y, rr * rnd.uniform(1.0, 1.4), rr * rnd.uniform(0.8, 1.05))]
    for _ in range(rnd.randint(1, 3)):
        k = rnd.uniform(0.45, 0.95)
        discos.append((x + rnd.uniform(-1.2, 1.2) * rr, y + rnd.uniform(-0.1, 0.6) * rr, rr * k * rnd.uniform(1.0, 1.4), rr * k))
    discos.sort(key=lambda d: d[1])                      # los de abajo tapan a los de arriba
    return discos


def _polvo(c, rx, ry, r, alto, colores, tramado=False, fase=0, quita=()):
    """Nubes en un óvalo de radio (rx, ry): cada bulto con luz arriba y sombra abajo.
    Con `tramado`, el centro queda en tablero y las orillas aún más ralas (se desvanece hacia afuera)."""
    nube = L(c.w, c.h)
    for i, (ang, t, sem) in enumerate(_NUBES):
        if i in quita:
            continue
        a = math.radians(ang)
        x, y = CX + math.cos(a) * rx, CY + math.sin(a) * ry - alto * (0.6 + 0.4 * t)
        for (dx_, dy_, drx, dry) in _forma_nube(x, y, r * t, sem):
            for (px, py) in mascara_discos(c.w, c.h, [(dx_, dy_, drx, dry)]):
                rel = (py + 0.5 - (dy_ - dry)) / (2 * dry)      # 0 arriba, 1 abajo
                k = 0 if rel < 0.22 else 1 if rel < 0.5 else 2 if rel < 0.8 else 3
                col = colores[min(k, len(colores) - 1)]
                nube.p(px, py, col)
    if tramado:
        orilla = {q for q in nube.px if any((q[0] + dx * 2, q[1] + dy * 2) not in nube.px for dx, dy in V4)}
        for (x, y) in list(nube.px):
            if (x, y) in orilla:
                if not ((x + fase) % 2 == 0 and (y + (x // 2) + fase) % 2 == 0):   # una de cada cuatro
                    del nube.px[(x, y)]
            elif (x + y + fase) % 2:
                del nube.px[(x, y)]
    else:
        nube.contorno('K')
    c.encima(nube)


# Piedras con caras planas (no bolitas): luz arriba a la izquierda.
_FORMAS = [
    [(0, 0, 'e'), (1, 0, 'd'), (2, 0, 'd'), (0, 1, 'd'), (1, 1, 'c'), (2, 1, 'b'), (1, 2, 'b')],
    [(0, 0, 'd'), (1, 0, 'c'), (0, 1, 'c'), (1, 1, 'b'), (2, 1, 'b')],
    [(1, 0, 'e'), (0, 1, 'd'), (1, 1, 'c'), (2, 1, 'c'), (0, 2, 'c'), (1, 2, 'b')],
    [(0, 0, 'd'), (1, 0, 'b'), (0, 1, 'c')],
]
_PIEDRAS = [(-20, 1.0, 1.0), (35, 0.8, 0.7), (150, 0.95, 1.1), (200, 0.7, 0.8), (255, 0.45, 1.3), (290, 0.5, 0.9)]


def _piedras(c, dist, alto, chica=False):
    for n, (ang, fd, fa) in enumerate(_PIEDRAS):
        a = math.radians(ang)
        x = int(CX + math.cos(a) * dist * fd)
        y = int(CY + math.sin(a) * dist * fd * 0.5 - alto * fa)
        if chica:
            c.p(x, y, 'c')
            c.p(x + 1, y, 'b')
            continue
        piedra = L(c.w, c.h)
        for dx, dy, col in _FORMAS[n % len(_FORMAS)]:
            piedra.p(x + dx, y + dy, col)
        piedra.contorno('K')
        c.encima(piedra)


def _destello(c, rx, ry, puas, colores):
    """Destello corto contra el suelo: bulto lleno con púas desiguales (blanco al centro, gris claro afuera)."""
    m = mascara_discos(c.w, c.h, [(CX, CY, rx, ry), (CX + 1.5, CY - 0.8, rx * 0.6, ry * 1.1)])
    capas = {}
    for ang, lg, an in puas:
        a = math.radians(ang)
        ca, sa = math.cos(a), math.sin(a)
        for y in range(c.h):
            for x in range(c.w):
                px, py = x + 0.5 - CX, (y + 0.5 - CY) * 1.4       # algo aplastado
                u, v = px * ca + py * sa, abs(-px * sa + py * ca)
                if 0 <= u <= lg and v <= an / 2 * (1 - u / lg) + 0.3:
                    m.add((x, y))
                    capas[(x, y)] = min(capas.get((x, y), 9), int(len(colores) * u / lg))
    for (x, y) in m:
        k = capas.get((x, y), 0)
        if ((x + 0.5 - CX) / rx) ** 2 + ((y + 0.5 - CY) / ry) ** 2 <= 0.5:
            k = 0
        c.p(x, y, colores[min(k, len(colores) - 1)])
    c.contorno('K', solo=set(colores))


POLVO = ['P', 'e', 'd', 'c']     # polvo recién levantado: luz un tono más clara que el gris más claro del mapa


def agarre_caida():
    sal = []
    # 0: el cuerpo pega: destello corto, irregular, blanco y gris claro del polvo; el hoyo ya se ve
    c = L(64, 48)
    _hoyo(c, 4.5)
    _destello(c, 5.5, 2.8, [(-8, 13, 5), (22, 8, 4), (70, 6, 4), (138, 7, 4), (176, 12, 5),
                            (214, 9, 5), (256, 7, 4), (318, 10, 5)], ['W', 'P', 'e', 'd'])
    _piedras(c, 7, 3, chica=True)
    sal.append(c.imagen())
    # 1: el polvo revienta hacia los lados con contorno; piedras suben; grietas
    c = L(64, 48)
    _grietas(c, 12)
    _hoyo(c)
    _polvo(c, 14, 6, 3.0, 1, POLVO)
    _piedras(c, 13, 10)
    sal.append(c.imagen())
    # 2: el polvo se infla y se abre (radio del golpe), las piedras llegan arriba
    c = L(64, 48)
    _grietas(c, 16)
    _hoyo(c)
    _polvo(c, 20, 9, 3.8, 3, POLVO)
    _piedras(c, 19, 15)
    sal.append(c.imagen())
    # 3: el polvo se apaga y se deshace en tramado (más ralo en las orillas); las piedras bajan
    c = L(64, 48)
    _grietas(c, 17)
    _hoyo(c)
    _polvo(c, 24, 11, 3.8, 5, ['e', 'd', 'c', 'b'], tramado=True, fase=0, quita=(7, 8))
    _piedras(c, 23, 6)
    sal.append(c.imagen())
    # 4: quedan el hoyo, las grietas, piedritas en el piso y un velo de polvo muy ralo
    c = L(64, 48)
    _grietas(c, 17)
    _hoyo(c)
    _polvo(c, 26, 12, 2.8, 7, ['d', 'c', 'b', 'b'], tramado=True, fase=1, quita=(1, 4, 7, 8))
    _piedras(c, 25, 0, chica=True)
    sal.append(c.imagen())
    return tira(sal)


def hojas():
    return {
        'sangre-punta.png': sangre_punta(),
        'sangre-gota.png': sangre_gota(),
        'agarre-caida.png': agarre_caida(),
        'boton-sangre.png': boton_sangre(),
    }


if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(sal, exist_ok=True)
    for n, h in hojas().items():
        h.save(os.path.join(sal, n))
        print(n, h.size)
