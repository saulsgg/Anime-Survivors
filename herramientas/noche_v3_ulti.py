"""Noche v3 — entrega C: caza de dedos y ulti.

Se reusa: objeto-dedo (el dedo que se toma del altar o que suelta el jefe), boton-forma y boton-santuario.

Hojas nuevas en juego/arte/ (medidas en docs/noche-medidas.md):
  altar.png          2 cuadros de 32×32: 0 = con el dedo encima, 1 = vacío. Ancla: centro abajo (16, 31).
  barrera.png        4 cuadros de 64×56: cúpula oscura con el sello rojo al frente, en bucle (0.12 s). Va sobre el
                     altar. Ancla: centro abajo (32, 53).
  barrera-cae.png    6 cuadros de 64×56: la cúpula se derrite como tinta y se va (0.08 s). Misma ancla.
  flecha-borde.png   1 cuadro × 8 renglones de 12×12: flecha roja del borde de la pantalla. Renglón = dirección
                     (0 = derecha y sigue como el reloj, igual que renglonDireccion). Ancla: centro.
  esfera.png         4 cuadros de 12×12: Esfera de energía maldita (reemplaza a la caja «dedo»), en bucle (0.12 s).
                     Ancla: centro.

Uso: python3 herramientas/noche_v3_ulti.py   (deja una lámina ampliada en assets/demos/noche-v3/)
"""
import math
import os

from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')


def _c(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


COL = {
    'K': _c('#140f1d'),
    'd': _c('#2c2933'),   # piedra sombra
    'G': _c('#3e3a47'),   # piedra
    'h': _c('#5a6e80'),   # piedra luz (a3)
    'H': _c('#8a9cac'),   # piedra brillo (a4)
    'r': _c('#5c1030'),   # r1
    'R': _c('#b0203a'),   # r2
    'l': _c('#f04848'),   # r3
    'w': _c('#f4efe6'),   # papel
    'o': _c('#ffd860'),   # llama
    'O': _c('#f09030'),
    'a': _c('#e8a888'),   # piel s3
    'b': _c('#b56a5a'),   # piel s2
    'c': _c('#6e3a3a'),   # piel s1
    'm': _c('#2e1a4a'),   # m1
    'M': _c('#5a2e7a'),   # m2
    'n': _c('#9050b0'),   # m3
    'N': _c('#c88ae0'),   # m4
}


def _de_texto(filas, w=None, h=None):
    alto = h or len(filas)
    ancho = w or max(len(f) for f in filas)
    im = Image.new('RGBA', (ancho, alto), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c in COL:
                im.putpixel((x, y), COL[c])
    return im


def _tira(cuadros):
    w, h = cuadros[0].size
    hoja = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        hoja.alpha_composite(c, (i * w, 0))
    return hoja


# ---------------------------------------------------------------- altar (32×32)
ALTAR = [
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "................................",
    "...........KKKKKKKKKK...........",
    "..........KbaaaaaaacK...........",   # dedo acostado (fila 12-13); se borra en el cuadro vacío
    "..........KbbbbbbbbcK...........",
    ".........KKKKKKKKKKKKK..........",
    "........KlllllllllllllK.........",   # cojín rojo
    "........KRRRRRRRRRRRRRK.........",
    ".........KrrrrrrrrrrrK..........",
    ".......KKKKKKKKKKKKKKKKK........",
    ".......KhHhhhhhhhhhhhhhGK.......",   # bloque de arriba
    ".......KGGGGGGwwwwGGGGGdK.......",
    "..KK...KGGGGGGwRRwGGGGGdK...KK..",
    "..Ko...KGGGGGGwlRwGGGGGdK...oK..",
    "..KO...KGGGGGGwRRwGGGGGdK...OK..",
    "..Kw...KGGGGGGwwwwGGGGGdK...wK..",
    "..Kw...KddddddddddddddddK...wK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KhHhhhhhhhhhhhhhhhhhhhhhhhhhGK.",   # escalón de abajo
    ".KGGGGGGGGGGGGGGGGGGGGGGGGGGGdK.",
    ".KGGGdGGGGGGGGGGGGGGGGGGdGGGGdK.",
    ".KddddddddddddddddddddddddddddK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
]


def altar():
    lleno = _de_texto(ALTAR, 32, 32)
    vacio_txt = list(ALTAR)
    vacio_txt[11] = "................................"
    vacio_txt[12] = "................................"
    vacio_txt[13] = "................................"
    vacio_txt[14] = ".........KKKKKKKKKKKKK.........."
    vacio = _de_texto(vacio_txt, 32, 32)
    # la uña y el nudillo del dedo
    for (x, y, c) in [(18, 12, 'w'), (19, 12, 'a'), (14, 12, 'b'), (15, 13, 'c')]:
        lleno.putpixel((x, y), COL[c])
    return _tira([lleno, vacio])


# ---------------------------------------------------------------- barrera (64×56)
def _cupula(i, cae=None):
    """Cúpula: orilla K, piel de tramado morado que gira, sello rojo al frente.
    cae = 0..1: la tinta se escurre hacia abajo (la parte de arriba se vacía y gotea)."""
    im = Image.new('RGBA', (64, 56), (0, 0, 0, 0))
    cx, base = 32, 53
    rx, ry = 29, 46
    pon = lambda x, y, c: im.putpixel((x, y), COL[c])  # noqa: E731
    for y in range(56):
        for x in range(64):
            dx = (x + 0.5 - cx) / rx
            dy = (y + 0.5 - base) / ry
            if dy > 0.02:
                # base aplastada: elipse chica en el suelo
                eb = math.hypot((x + 0.5 - cx) / rx, (y + 0.5 - base) / 3.5)
                if eb <= 1 and cae is None:
                    pon(x, y, 'K' if eb > 0.8 else 'm')
                continue
            d = math.hypot(dx, dy)
            if d > 1:
                continue
            if cae is not None:
                # la tinta baja: queda el tramo de abajo y gotas con largo distinto por columna
                corte = 1 - cae * 1.15
                largo = (math.sin(x * 1.7) * 0.5 + 0.5) * 0.25
                if -dy > corte + largo * cae:
                    continue
            if d > 0.94:
                pon(x, y, 'K')
                continue
            ang = math.atan2(dy, dx)
            ola = math.sin(ang * 6 + d * 9 - i * math.pi / 2)
            if d > 0.86:
                pon(x, y, 'n' if ola > 0.3 else 'M')
            elif ola > 0.55 and (x + y) % 2 == 0:
                pon(x, y, 'M')
            elif (x + y + i) % 4 == 0 or (d < 0.5 and (x * 3 + y) % 7 == 0):
                pon(x, y, 'm')
            # el resto queda vacío: se ve el altar por dentro (sin medias transparencias)
    if cae is None:
        # sello rojo al frente (círculo con cruz), un poco arriba del suelo
        sx, sy = 32, 17
        for y in range(sy - 6, sy + 7):
            for x in range(sx - 6, sx + 7):
                d = math.hypot(x + 0.5 - sx - 0.5, y + 0.5 - sy - 0.5)
                if 4.6 <= d <= 6.0:
                    pon(x, y, 'K' if d > 5.4 else ('l' if i % 2 == 0 else 'R'))
                elif d < 4.6 and (x == sx or y == sy or x - sx == y - sy or x - sx == sy - y):
                    pon(x, y, 'R')
        pon(sx, sy, 'l')
        # chispas moradas que suben por la orilla
        for k in range(3):
            a = -math.pi / 2 + (k - 1) * 0.9 + i * 0.25
            px = int(cx + math.cos(a) * rx * 1.02)
            py = int(base + math.sin(a) * ry * 1.02) - (i * 2 + k) % 5
            if 0 <= px < 64 and 0 <= py < 56:
                pon(px, py, 'N')
    return im


def barrera():
    return _tira([_cupula(i) for i in range(4)])


def barrera_cae():
    cuadros = []
    for k in range(6):
        t = (k + 1) / 6
        im = _cupula(k % 4, cae=t)
        # charco de tinta en el suelo: crece sólido y al final queda una mancha seca delgada
        rx = 18 + 12 * t
        ry = 3.2 if k < 5 else 1.6
        for y in range(48, 56):
            for x in range(64):
                e = math.hypot((x + 0.5 - 32) / rx, (y + 0.5 - 53) / ry)
                if e <= 1:
                    im.putpixel((x, y), COL['K' if e > 0.75 else 'm'])
        if k >= 4:
            # se limpian los pixeles sueltos del tramado que quedan por encima del charco
            for y in range(0, 50):
                for x in range(64):
                    p = im.getpixel((x, y))
                    if p[3] and sum(1 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                                    if 0 <= x + dx < 64 and 0 <= y + dy < 56 and im.getpixel((x + dx, y + dy))[3]) < 2:
                        im.putpixel((x, y), (0, 0, 0, 0))
        cuadros.append(im)
    return _tira(cuadros)


# ---------------------------------------------------------------- flecha del borde (12×12 × 8 direcciones)
FLECHA_DER = [
    "............",
    "......K.....",
    "......KK....",
    "......KlK...",
    "KKKKKKKllK..",
    "KllllllllRK.",
    "KRRRRRRRRRK.",
    "KKKKKKKRRK..",
    "......KRK...",
    "......KK....",
    "......K.....",
    "............",
]


def flecha_borde():
    hoja = Image.new('RGBA', (12, 96), (0, 0, 0, 0))
    der = _de_texto(FLECHA_DER, 12, 12)
    rectas = {0: der, 2: der.transpose(Image.ROTATE_270), 4: der.transpose(Image.FLIP_LEFT_RIGHT),
              6: der.transpose(Image.ROTATE_90)}
    for r, im in rectas.items():
        hoja.alpha_composite(im, (0, r * 12))
    # diagonal abajo-derecha dibujada una vez: palo de 3 px y punta triangular rellena
    dentro = set()
    for y in range(12):
        for x in range(12):
            if (abs(x - y) <= 1 and 1 <= x <= 7 and 1 <= y <= 7) or (x <= 10 and y <= 10 and x + y >= 13):
                dentro.add((x, y))
    diag = Image.new('RGBA', (12, 12), (0, 0, 0, 0))
    for (x, y) in dentro:
        borde = any((x + dx, y + dy) not in dentro for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        diag.putpixel((x, y), COL['K' if borde else ('l' if x > y else 'R')])
    diags = {1: diag, 3: diag.transpose(Image.FLIP_LEFT_RIGHT), 5: diag.transpose(Image.ROTATE_180),
             7: diag.transpose(Image.FLIP_TOP_BOTTOM)}
    for r, im in diags.items():
        hoja.alpha_composite(im, (0, r * 12))
    return hoja


# ---------------------------------------------------------------- Esfera de energía maldita (12×12)
def esfera():
    cuadros = []
    for i in range(4):
        im = Image.new('RGBA', (12, 12), (0, 0, 0, 0))
        r = 4.6 + (0.4 if i in (1, 2) else 0)
        for y in range(12):
            for x in range(12):
                dx, dy = x + 0.5 - 6, y + 0.5 - 6
                d = math.hypot(dx, dy)
                if d > r:
                    continue
                if d > r - 1:
                    c = 'K'
                else:
                    # luz arriba a la izquierda; remolino que gira
                    luz = (-dx - dy) / r
                    giro = math.sin(math.atan2(dy, dx) * 2 + d * 1.3 - i * math.pi / 2)
                    c = 'N' if luz > 0.75 else 'n' if luz > 0.2 else 'M'
                    if giro > 0.7 and c != 'N':
                        c = 'l' if luz > 0 else 'R'
                im.putpixel((x, y), COL[c])
        # brillo blanco de 1 px
        im.putpixel((4, 4), COL['w'])
        # chispa que da vueltas afuera
        a = i * math.pi / 2 + 0.6
        px, py = int(6 + math.cos(a) * 5.6), int(6 + math.sin(a) * 5.6)
        if 0 <= px < 12 and 0 <= py < 12 and im.getpixel((px, py))[3] == 0:
            im.putpixel((px, py), COL['N'])
        cuadros.append(im)
    return _tira(cuadros)


def hojas():
    return {
        'altar.png': altar(),
        'barrera.png': barrera(),
        'barrera-cae.png': barrera_cae(),
        'flecha-borde.png': flecha_borde(),
        'esfera.png': esfera(),
    }


def lamina(ruta, z=5):
    """Lámina: altar con barrera encima, la caída, la flecha en 8 direcciones y la esfera."""
    hs = hojas()
    al, ba, bc = hs['altar.png'], hs['barrera.png'], hs['barrera-cae.png']
    filas = []
    # barrera sobre el altar (4 cuadros) y caída con el altar ya visible
    f1 = Image.new('RGBA', (64 * 6, 56), (0, 0, 0, 0))
    for i in range(4):
        f1.alpha_composite(al.crop((0, 0, 32, 32)), (i * 64 + 16, 56 - 32 - 2))
        f1.alpha_composite(ba.crop((i * 64, 0, i * 64 + 64, 56)), (i * 64, 0))
    f2 = Image.new('RGBA', (64 * 7, 56), (0, 0, 0, 0))
    for i in range(6):
        f2.alpha_composite(al.crop((0, 0, 32, 32)), (i * 64 + 16, 56 - 32 - 2))
        f2.alpha_composite(bc.crop((i * 64, 0, i * 64 + 64, 56)), (i * 64, 0))
    f2.alpha_composite(al.crop((32, 0, 64, 32)), (6 * 64 + 16, 56 - 32 - 2))
    f3 = Image.new('RGBA', (12 * 8 + 7 * 4, 12), (0, 0, 0, 0))
    fb = hs['flecha-borde.png']
    for r in range(8):
        f3.alpha_composite(fb.crop((0, r * 12, 12, r * 12 + 12)), (r * 16, 0))
    filas = [f1, f2, f3, hs['esfera.png']]
    ancho = max(f.width for f in filas) * z + 20
    alto = sum(f.height * z + 14 for f in filas) + 10
    im = Image.new('RGBA', (ancho, alto), (31, 36, 45, 255))
    y = 10
    for f in filas:
        g = f.resize((f.width * z, f.height * z), Image.NEAREST)
        im.alpha_composite(g, (10, y))
        y += g.height + 14
    im.save(ruta)


if __name__ == '__main__':
    for n, h in hojas().items():
        h.save(os.path.join(ARTE, n))
        print(n, h.size)
    dem = os.path.join(RAIZ, 'assets', 'demos', 'noche-v3')
    os.makedirs(dem, exist_ok=True)
    lamina(os.path.join(dem, 'C-arte-lamina.png'))
