"""Tanda Goyo y Yogo (docs/diseno-goyo-yogo.md): arte de Goyo, Yogo y el choque de dominios.

Dibujado a mano por el director con la paleta de docs/estilo.md. Entra al juego por arte_juego.py.
"""
import math
import os
import random

from PIL import Image, ImageDraw

GOYO_COL = {'A':'#191622','W':'#f6f4fb','w':'#d3d0e3','g':'#a29fbe','h':'#6f6b8e','B':'#2a2633','b':'#4a4560','X':'#ffffff',
'F':'#fcd2a3','E':'#e79877','G':'#c9706a','N':'#2c335e','M':'#1c2142','L':'#414c86','K':'#46507a','Y':'#fcc03a',
'S':'#2a2633','s':'#6a6478','C':'#7ee8ff','m':'#a5534f'}

GOYO_QUIETO = """
........A..A.........
.......AWAAWA..A.....
...A...AWWWWA.AWA....
...AA.AWWWWWWAAWWA...
..AWWAAWWWwWWWWWWWA..
.AAWWWWWWWWWWWWwWWAA.
..AWWwWWWWWWWWWWWwWA.
.AWWXWWWWWwWXWXWWwgA.
..AwWWWWwWWWWWWWwwgA.
.AwgwWWwgWWwgWwWwgA..
.AgAwAAwAAAwAAAwAgA..
..ABbBbbbBBBBBBBBA...
..ABBBBBBBBBBBBBBA...
..ABBBBBBBBBBBBBbA...
..AEFAAAAFFAAAAFEA...
..AEFFFFFFFFFFFFEA...
..AEFFFFFFGGFFFFEA...
...AEEFFFFFFFFEEA....
.....AMMLNNLMMA......
....AMNLNNNNLNMA.....
...AKAMLNNNNLMAKA....
...AKAMLNNNNLMAKA....
...AKAMLNNNNLMAKA....
..AFFAMLNNNNLMAFFA...
..AEFAMMNNNNMMAFEA...
..AAAAMMNNNNMMAAAA...
.....AMNA..ANMA......
.....AMNA..ANMA......
....ASSsA..AsSSA.....
....AAAAA..AAAAA.....
"""


def _hex(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


def mapa(texto, col):
    filas = texto.strip('\n').split('\n')
    w = max(len(f) for f in filas)
    im = Image.new('RGBA', (w, len(filas)))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c != '.':
                im.putpixel((x, y), _hex(col[c]))
    return im


def goyo_quieto():
    return mapa(GOYO_QUIETO, GOYO_COL)

GOYO_LADO = """
..........A..A.......
......A..AWAAWA......
...A.AWAAWWWWWA.A....
...AAWWWWWWWWWWAWA...
..AWWWWWWwWWWWWWWA...
.AAWWwWWWWWWWWWWWWA..
..AWWWWWWWWWXWWWwWA..
.AWWWXWWWwWWWWWWwgA..
..AgWWWWWWWWWWWwwgA..
...AgwWWwgWWwgWwgA...
AA..AAwAAAwAAAwAAAA..
ABBA.ABBbBbbbBBBBBBA.
ABbBAABBBBBBBBBBBBBA.
.AbBBBBBBBBBBBBBBBA..
..AAA.AwEFFFAAAAFFA..
.....AgEEFFFFFFFFFFA.
......AEEFFFFFFGFFA..
.......AEEFFFFFFFA...
........AMLNNMA......
.......AMNNNNNNMA....
.......AMNALLLANA....
.......AMNALKKANA....
.......AMNALKKANA....
.......AMNNAFEANA....
.......AMMNNANNMA....
.......AMMNNNNMMA....
"""


def goyo_lado(dy=0, adelante=0, atras=0, alza=0, cola=0, alza_ad=0):
    """Goyo de perfil (mira a la derecha). adelante/atras = cuánto se corre cada pie (px),
    alza = el pie de atrás se levanta, cola = las puntas de la banda ondean."""
    base = mapa(GOYO_LADO, GOYO_COL)
    im = Image.new('RGBA', (21, 30))
    cuerpo = base.copy()
    if cola:  # las puntas de la banda (x<5, renglones 10-13) suben o bajan 1 px
        punta = cuerpo.crop((0, 10, 5, 14))
        hueco = Image.new('RGBA', (5, 4))
        cuerpo.paste(hueco, (0, 10))
        cuerpo.alpha_composite(punta, (0, 10 + cola))
    def pierna(x0, dx, relleno, sube):
        A = _hex(GOYO_COL['A'])
        for i, r in enumerate((26, 27)):
            o = round(dx * (i + 1) / 3)
            y = r + dy - sube
            for k, c in enumerate(('A', 'N', 'L', 'A') if relleno == 'L' else ('A', relleno, relleno, 'A')):
                im.putpixel((x0 + o + k, y), _hex(GOYO_COL[c]))
        y = 28 + dy - sube
        for k, c in enumerate(('A', 'S', 'S', 's', 'A')):
            im.putpixel((x0 + dx + k, y), _hex(GOYO_COL[c]))
        if sube:  # pie levantado: la punta apunta hacia abajo
            im.putpixel((x0 + dx + 4, y + 1), A)
        if not sube:
            for k in range(5):
                im.putpixel((x0 + dx + k, 29 + dy - sube), A)
        else:
            for k in range(4):
                im.putpixel((x0 + dx + k, 29 + dy - sube), A)
    pierna(8, atras, 'M', alza)
    pierna(11, adelante, 'L', alza_ad)
    im.alpha_composite(cuerpo, (0, dy))
    return im


def goyo_cuadros():
    """Los 10 cuadros de Goyo con el mismo orden que heroe.png:
    0-1 reposo (respira), 2-5 camina de frente, 6-9 camina de lado. Manos en los bolsillos: solo se mueven las piernas."""
    base = goyo_quieto()
    W, H = base.size
    cuerpo = base.crop((0, 0, W, 26))                 # hasta la cadera
    piernas = base.crop((0, 26, W, H))
    izq = piernas.crop((0, 0, 10, piernas.height))    # pierna izquierda (x < 10)
    der = piernas.crop((10, 0, W, piernas.height))    # pierna derecha

    def cuadro(dy_cuerpo=0, pi=(0, 0), pd=(0, 0)):
        im = Image.new('RGBA', (W, H))
        im.alpha_composite(izq, (pi[0], 26 + pi[1]))
        im.alpha_composite(der, (10 + pd[0], 26 + pd[1]))
        im.alpha_composite(cuerpo, (0, dy_cuerpo))
        return im
    respira = cuadro(1)
    frente = [cuadro(0), cuadro(-1, pi=(0, -2)), cuadro(0), cuadro(-1, pd=(0, -2))]
    lado = [goyo_lado(0, adelante=3, atras=-3, cola=0), goyo_lado(-1, 0, 1, alza=2, cola=1),
            goyo_lado(0, adelante=-3, atras=3, cola=0), goyo_lado(-1, 1, 0, alza_ad=2, cola=-1)]
    return [base, respira] + frente + lado


def goyo_poses():
    """Poses de Goyo, cuadros de 33x30 (Goyo en x=5): 0 apunta con dos dedos, 1 apunta (dedos brillan),
    2 carga Púrpura (brazos en V arriba), 3 mano levantada con dedos cruzados (dominio),
    4-5 se borra en rayitas (teletransporte)."""
    C = {k: _hex(v) for k, v in GOYO_COL.items()}
    C['X'] = _hex('#ffffff')
    base = goyo_quieto()
    W, H, OX = 33, 30, 5

    def lienzo():
        im = Image.new('RGBA', (W, H)); im.alpha_composite(base, (OX, 0)); return im

    def pinta(im, pts, k):
        for x, y in pts:
            if 0 <= x < W and 0 <= y < H:
                im.putpixel((x, y), C[k])

    def quita_brazo(im, der):
        # el brazo sale del bolsillo: se cierra el costado del torso
        for y in range(20, 26):
            for x in ((15, 16, 17) if der else (2, 3, 4)):
                im.putpixel((OX + x, y), (0, 0, 0, 0))
            pinta(im, [(OX + (14 if der else 5), y)], 'A')

    def manga(im, a, b):
        """brazo grueso de (x0,y0) a (x1,y1): contorno, luego tela con luz."""
        (x0, y0), (x1, y1) = a, b
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        pts = [(x0 + (x1 - x0) * t / n, y0 + (y1 - y0) * t / n) for t in range(n + 1)]
        for r, k in ((1.9, 'A'), (1.1, 'N')):
            for (x, y) in pts:
                for yy in range(int(y - 2), int(y + 3)):
                    for xx in range(int(x - 2), int(x + 3)):
                        if (xx - x) ** 2 + (yy - y) ** 2 <= r * r:
                            pinta(im, [(xx, yy)], k)
        for (x, y) in pts[::2]:
            pinta(im, [(int(round(x - .6)), int(round(y - .6)))], 'L')

    def mano(im, x, y):
        """mano de 3x3 con contorno (x,y = esquina sup. izq. de la piel)."""
        for yy in range(y - 1, y + 4):
            for xx in range(x - 1, x + 4):
                pinta(im, [(xx, yy)], 'A')
        for yy in range(y, y + 3):
            for xx in range(x, x + 3):
                pinta(im, [(xx, yy)], 'F')
        pinta(im, [(x + 2, y + 2), (x, y + 2)], 'E')

    def apunta(im, brillo):
        quita_brazo(im, True)
        manga(im, (OX + 15, 20), (OX + 19, 19))
        mano(im, OX + 20, 18)
        # índice y medio estirados
        for xx in range(OX + 23, OX + 26):
            pinta(im, [(xx, 17), (xx, 20)], 'A'); pinta(im, [(xx, 18)], 'F'); pinta(im, [(xx, 19)], 'E')
        pinta(im, [(OX + 26, 18), (OX + 26, 19)], 'A')
        if brillo:
            pinta(im, [(OX + 25, 18), (OX + 25, 19), (OX + 26, 18), (OX + 26, 19)], 'X')
            pinta(im, [(OX + 27, 18), (OX + 27, 19), (OX + 28, 18)], 'C')
            pinta(im, [(OX + 25, 16), (OX + 25, 15), (OX + 25, 21), (OX + 25, 22), (OX + 26, 17), (OX + 26, 20)], 'C')
            pinta(im, [(OX + 24, 18)], 'X')

    a0 = lienzo(); apunta(a0, False)
    a1 = lienzo(); apunta(a1, True)

    # 2) Púrpura: brazos en V por encima de la cabeza, palmas abiertas (rojo en una, azul en otra lo pone el juego)
    c0 = lienzo(); quita_brazo(c0, True); quita_brazo(c0, False)
    manga(c0, (OX + 15, 20), (OX + 21, 9)); mano(c0, OX + 21, 5)
    manga(c0, (OX + 4, 20), (OX - 3, 9)); mano(c0, OX - 5, 5)
    pinta(c0, [(OX + 22, 4), (OX + 24, 4), (OX - 4, 4), (OX - 2, 4)], 'A')   # dedos

    # 3) Dominio: mano derecha levantada junto a la cara, índice y medio cruzados
    x0 = lienzo(); quita_brazo(x0, True)
    manga(x0, (OX + 15, 21), (OX + 20, 15))
    hx, hy = OX + 20, 10
    for yy in range(hy - 4, hy + 6):
        for xx in range(hx - 1, hx + 6):
            pass
    # palma 4x4 con contorno
    for yy in range(hy + 1, hy + 7):
        for xx in range(hx - 1, hx + 5):
            pinta(x0, [(xx, yy)], 'A')
    for yy in range(hy + 2, hy + 6):
        for xx in range(hx, hx + 4):
            pinta(x0, [(xx, yy)], 'F')
    pinta(x0, [(hx + 3, hy + 5), (hx, hy + 5), (hx + 1, hy + 4)], 'E')
    # dedos cruzados en X (contorno primero)
    dedo1 = [(hx, hy + 1), (hx + 1, hy), (hx + 2, hy - 1), (hx + 3, hy - 2)]
    dedo2 = [(hx + 3, hy + 1), (hx + 2, hy), (hx + 1, hy - 1), (hx, hy - 2)]
    for (x, y) in dedo1 + dedo2:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in dedo1 + dedo2:
                pinta(x0, [(x + dx, y + dy)], 'A')
    pinta(x0, dedo2, 'E'); pinta(x0, dedo1, 'F')
    pinta(x0, [(hx + 3, hy - 2)], 'X')

    # 4-5) teletransporte: se borra de abajo hacia arriba en rayas gruesas de 2 tonos
    def rayitas(im, n):
        px = im.load()
        corte = 16 if n == 1 else -1      # arriba de esta fila queda entero (cara visible en el 4)
        for y in range(H):
            if y <= corte: continue
            banda = (y // 2) % 3
            for x in range(W):
                if not px[x, y][3]: continue
                if banda == 2:
                    px[x, y] = (0, 0, 0, 0)
                elif n == 1:
                    if banda == 1 and px[x, y][:3] != C['A'][:3]:
                        px[x, y] = C['C']
                else:
                    px[x, y] = C['C'] if banda == 0 else C['L']
        if n == 1:   # las rayas se corren a los lados
            for y in range(corte + 1, H):
                d = (1 if (y // 2) % 2 else -1) * (1 + (y - corte) // 6)
                fila = [px[x, y] for x in range(W)]
                for x in range(W):
                    xx = x - d
                    px[x, y] = fila[xx] if 0 <= xx < W else (0, 0, 0, 0)
        else:
            for y in range(H):
                d = (2 if (y // 2) % 2 else -2)
                fila = [px[x, y] for x in range(W)]
                for x in range(W):
                    xx = x - d
                    px[x, y] = fila[xx] if 0 <= xx < W else (0, 0, 0, 0)
        return im

    t1 = rayitas(lienzo(), 1)
    t2 = rayitas(lienzo(), 2)
    return [a0, a1, c0, x0, t1, t2]

YOGO_POSES = ['quieto0', 'quieto1', 'camina0', 'camina1', 'prepara', 'lanza', 'ruge', 'manos', 'muerte0', 'muerte1']


def yogo_quieto():
    return yogo_cuadro('quieto0')


def _yogo_cuadro_viejo(pose):
    """Yogo 40×54. Poses: ver YOGO_POSES (orden de la tira del juego)."""
    random.seed(7 + YOGO_POSES.index(pose))
    W, H = 40, 54
    P = {}
    st = {'oy': 0}
    oy_cuerpo = {'quieto1': 1, 'camina0': 0, 'camina1': 0, 'prepara': 2, 'manos': 0}.get(pose, 0)

    def put(x, y, c):
        y = y + st['oy']
        if 0 <= x < W and 0 <= y < H:
            P[(x, y)] = c

    def hx(h):
        return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)
    C = dict(o='#191622',
             f1='#e4e9e4', f2='#c5cec7', f3='#9aa49f', f4='#6f7a78',
             r1='#8a5a44', r2='#6d4032', r3='#452a2d',
             l1='#fff1a0', l2='#feab38', l3='#fc6a20', l4='#e64928', l5='#a11c2f',
             e1='#fff7c2', e2='#ffda5f', e3='#f39a2c', ep='#a11c2f', ek='#3a0f18',
             t1='#f4f0de', t2='#d6cfb0', t3='#a79f84', m='#2a1218',
             v1='#9a9a5c', v2='#767547', v3='#525230', v4='#36381f',
             c1='#efe8cc', c2='#cfc4a0',
             p1='#4c5664', p2='#353c48', p3='#232833',
             z1='#6d4032', z2='#452a2d')
    cx = 19.5
    muere = pose.startswith('muerte')
    st['oy'] = oy_cuerpo

    # ---- piernas (sin desplazamiento del cuerpo)
    st['oy'] = 0
    largo = 2 if pose == 'prepara' else 0           # agachado: piernas dobladas
    for lado, xs in ((0, range(12, 18)), (1, range(22, 28))):
        alza = 0
        if pose == 'camina0' and lado == 0: alza = 2
        if pose == 'camina1' and lado == 1: alza = 2
        for y in range(47 + largo, 51 - alza):
            for x in xs:
                put(x, y, 'p2' if x not in (12, 22) else 'p1')
        for y in range(51 - alza, 53 - alza):
            for x in (list(range(11, 18)) if lado == 0 else list(range(22, 29))):
                put(x, y, 'z1' if y == 51 - alza else 'z2')
    st['oy'] = oy_cuerpo

    # ---- cabeza: volcán arriba, domo gris abajo
    def half(y):
        if y < 3: return None
        if y <= 10: return 5.0 + (y - 3) * 1.05
        if y <= 22: return 12.4 + (y - 10) * 0.37
        return 16.8 - (y - 22) * 0.5
    corte = 0
    if pose == 'muerte1':
        corte = 19                                   # la parte de arriba de la cabeza ya reventó
    for y in range(3, 34):
        hw = half(y)
        for x in range(W):
            d = (x + 0.5 - cx)
            if abs(d) <= hw:
                if y < corte + (3 if (x * 7) % 5 < 2 else 0): continue
                s_ = d / hw
                if y <= 8 or (y <= 11 and (x + y) % 2 == 0 and y <= 10):
                    c = 'r1' if s_ < -0.4 else ('r3' if s_ > 0.5 else 'r2')
                else:
                    c = 'f2'
                    if y <= 14 and -0.55 < s_ < 0.1: c = 'f1'
                    if s_ > 0.55: c = 'f3'
                    if s_ > 0.85 or s_ < -0.9: c = 'f4' if s_ > 0 else 'f3'
                    if y >= 31: c = 'f3'
                put(x, y, c)
    if not corte:
        # cráter con lava que burbujea (cambia de cuadro a cuadro)
        brillo = pose in ('prepara', 'muerte0')
        for y in range(1, 7):
            for x in range(W):
                dx = (x + 0.5 - cx) / 5.0; dy = (y + 0.5 - 4.0) / 2.0
                if dx * dx + dy * dy <= 1.0:
                    put(x, y, 'l3' if (dy > 0.2 and not brillo) else 'l2')
                    if (dy < -0.2 and abs(dx) < 0.6) or (brillo and abs(dx) < 0.5): put(x, y, 'l1')
        burbujas = [(15, 4), (22, 3), (19, 5), (24, 5)] if pose != 'quieto1' else [(16, 3), (21, 4), (23, 3), (14, 5)]
        for x, y in burbujas: put(x, y, 'l1')
        for x, y in ([(17, 3), (21, 5)] if pose != 'quieto1' else [(19, 3), (24, 4)]): put(x, y, 'l4')
        for x in range(14, 26):
            dy = abs(x + 0.5 - cx) / 6
            put(x, int(6 + dy * 1.2), 'r1' if x < 18 else 'r2')
        # labio del cráter con picos desiguales (silueta de volcán)
        for x, y, c in [(13, 2, 'r1'), (13, 3, 'r1'), (14, 1, 'r1'), (14, 2, 'r2'), (12, 4, 'r2'), (25, 1, 'r2'), (25, 2, 'r3'),
                        (26, 3, 'r3'), (26, 2, 'r2'), (27, 4, 'r3'), (17, 1, 'r1'), (22, 1, 'r2')]:
            put(x, y, c)
        # chorros de lava por la cabeza
        extra = 1 if pose == 'quieto1' else 0
        for sx, ln, w in [(14, 11 + extra, 2), (19, 4, 2), (24, 7 - extra, 2), (26, 3, 1)]:
            for k in range(ln):
                y = 6 + k
                for j in range(w):
                    put(sx + j, y, 'l2' if (k < 2 and j == 0) else ('l3' if k < ln - 2 else 'l4'))
            put(sx, 6 + ln, 'l5')
        # chispas / humo arriba
        chispas = {'quieto0': [(18, 0, 'l3'), (21, 0, 'l2')], 'quieto1': [(17, 0, 'l2'), (23, 0, 'l3')],
                   'prepara': [(15, 0, 'l1'), (19, 0, 'l2'), (24, 0, 'l1'), (21, 0, 'l3')]}.get(pose, [(19, 0, 'l3')])
        for x, y, c in chispas: put(x, y - (2 if pose == 'prepara' else 0), c)
    # grietas de lava en la cara
    grietas = [(10, 14), (11, 15), (11, 16), (10, 17), (29, 14), (30, 15), (29, 16)]
    if muere:
        grietas += [(12, 9), (13, 10), (13, 11), (14, 12), (26, 9), (26, 10), (27, 11), (8, 20), (9, 21), (9, 22),
                    (31, 20), (30, 21), (31, 22), (15, 24), (16, 24), (24, 24), (25, 23), (6, 18), (33, 18)]
    for x, y in grietas:
        if (x, y + st['oy']) in P: put(x, y, 'l2' if muere else 'l4')
    # ojo grande
    ex, ey = 19.5, 17.5
    alto = {'prepara': 2.6, 'ruge': 5.0, 'manos': 3.4}.get(pose, 4.4)
    for y in range(12, 24):
        for x in range(W):
            if (x, y + st['oy']) not in P: continue
            dx = (x + 0.5 - ex) / 6.2; dy = (y + 0.5 - ey) / alto
            r = dx * dx + dy * dy
            if r <= 1.0:
                c = 'e2'
                if dy < -0.35: c = 'e1' if dx < 0 else 'e2'
                if dy > 0.45 or dx > 0.6: c = 'e3'
                put(x, y, c)
            elif r <= 1.45: put(x, y, 'o')
    if not muere:
        pr = min(3.0, alto - 1.2)
        for y in range(12, 24):
            for x in range(W):
                dx = (x + 0.5 - (ex + 0.5)) / 2.8; dy = (y + 0.5 - ey) / pr
                if dx * dx + dy * dy <= 1: put(x, y, 'ep')
        for y in range(int(ey - pr + 1), int(ey + pr)): put(20, y, 'ek')
        put(18, 15 if alto > 3 else 16, 'e1')
        if alto > 3: put(18, 16, 'e1')
    else:
        for x, y in [(19, 16), (20, 17), (21, 18), (18, 18), (22, 16)]: put(x, y, 'l1')
    # ceja pesada (más baja si se enoja)
    cb = 1 if pose in ('prepara', 'ruge', 'lanza') else 0
    if pose != 'muerte1':
        for x in range(12, 28):
            y = (11 if 15 <= x <= 24 else 12) + cb + (1 if (pose in ('prepara', 'ruge') and 17 <= x <= 22) else 0)
            if (x, y + st['oy']) in P: put(x, y, 'f4')
    # boca con dientes grandes
    abre = pose in ('ruge', 'muerte1')
    by, br = (29.0, 4.4) if abre else (28.5, 3.6)
    for y in range(24, 34):
        for x in range(W):
            dx = (x + 0.5 - cx) / 9.0; dy = (y + 0.5 - by) / br
            if dx * dx + dy * dy <= 1: put(x, y, 'm')

    def inmouth(x, y): return (x + 0.5 - cx) ** 2 / 81 + (y + 0.5 - by) ** 2 / (br * br) <= 1
    arriba = int(by - br) + 1
    for x0, w, lg in ((12, 4, 3), (17, 5, 4), (23, 4, 3)):      # 3 dientes grandes y desiguales, con huecos
        for x in range(x0, x0 + w):
            pico = 1 if x in (x0, x0 + w - 1) else 0
            for y in range(arriba, arriba + lg - pico):
                if inmouth(x, y): put(x, y, 't1' if (x < x0 + w - 1 and y < arriba + lg - 2) else ('t2' if x < x0 + w - 1 else 't3'))
    if abre:
        for x, y, c in [(18, 30, 'l4'), (19, 30, 'l3'), (20, 30, 'l3'), (21, 30, 'l4'), (19, 31, 'l2'), (20, 31, 'l1'),
                        (18, 31, 'l3'), (21, 31, 'l3'), (19, 32, 'l2'), (20, 32, 'l2')]:
            put(x, y, c)
    else:
        abajo = int(by + br) - 1
        for x0, w, lg in ((14, 3, 2), (22, 3, 2)):          # 2 colmillos de abajo
            for x in range(x0, x0 + w):
                for y in range(abajo - lg + (1 if x != x0 + 1 else 0), abajo + 1):
                    if inmouth(x, y): put(x, y, 't2' if x < x0 + 2 else 't3')
    # sombra de dos tonos en la quijada (quita el huevo liso)
    for y in range(31, 34):
        for x in range(W):
            if P.get((x, y + st['oy'])) in ('f2', 'f1'): put(x, y, 'f3')
    for x in range(W):
        if P.get((x, 33 + st['oy'])) == 'f3' and x % 2: put(x, 33, 'f4')
    # ---- cuerpo
    for y in range(33, 47):
        t = (y - 33) / 13
        hw = 9 + t * 3
        for x in range(W):
            d = x + 0.5 - cx
            if abs(d) <= hw:
                c = 'v2'
                if d < -hw + 3: c = 'v1'
                if d > hw - 3: c = 'v3'
                if y >= 44: c = 'v3' if c != 'v1' else 'v2'
                put(x, y, c)
    for k in range(9):
        put(int(cx) - 4 + k, 33 + k, 'c1'); put(int(cx) - 3 + k, 33 + k, 'c2')
    for k in range(5):
        put(int(cx) + 4 - k, 33 + k, 'c1')
    for x in range(9, 31):
        for y in (41, 42):
            if (x, y + st['oy']) in P: put(x, y, 'v4')

    def bola(bx, by_, grande=False):
        pts = [(0, 0, 'l1'), (1, 0, 'l2'), (-1, 0, 'l2'), (0, -1, 'l2'), (0, 1, 'l3'), (1, -1, 'l3'), (-1, -1, 'l3'),
               (0, -2, 'l3'), (1, 1, 'l4'), (-1, 1, 'l4'), (0, -3, 'l4')]
        if grande:
            pts += [(2, 0, 'l3'), (-2, 0, 'l3'), (1, -2, 'l4'), (-1, -2, 'l4'), (2, -1, 'l4'), (-2, -1, 'l4'),
                    (0, 2, 'l4'), (0, -4, 'l5'), (1, -3, 'l5'), (-1, -1, 'l2'), (1, -1, 'l2')]
        for dx_, dy_, c in pts: put(bx + dx_, by_ + dy_, c)

    # brazos: mangas anchas de kimono
    def brazo_abajo(side, fuego=True):
        for y in range(34, 45):
            w = 3 + (y - 34) // 3
            for k in range(w):
                x = int(cx) + side * (10 + k) if side > 0 else int(cx) + 1 + side * (10 + k)
                if side < 0: c = 'v1' if k >= w - 2 else 'v2'
                else: c = 'v3' if k >= w - 2 else 'v2'
                if y == 44: c = 'v4'
                put(x, y, c)
        for y in range(44, 47):
            for k in range(3):
                x = int(cx) + side * (14 + k) if side > 0 else int(cx) + 1 + side * (14 + k)
                put(x, y, 'f2' if k < 2 else 'f3')
        if fuego and not muere:
            bola(int(cx) + 16 if side > 0 else int(cx) - 15, 42, True)

    def brazo_arriba():                               # brazo derecho levantado lanzando
        for i in range(9):
            y = 36 - i; x0 = 29 + i // 2
            for k in range(4):
                put(x0 + k, y, 'v3' if k == 3 else 'v2')
        for y in range(25, 28):
            for k in range(3):
                put(34 + k, y, 'f2' if k < 2 else 'f3')
        bola(35, 22, True)

    def manos_juntas():                               # seña del dominio: manos al frente del pecho
        for side in (-1, 1):
            for y in range(36, 44):
                w = 3 + (y - 36) // 3
                for k in range(w):
                    off = 10 - (y - 36)
                    x = int(cx) + side * (off + k) if side > 0 else int(cx) + 1 + side * (off + k)
                    c = ('v1' if side < 0 else 'v3') if k >= w - 1 else 'v2'
                    put(x, y, c)
        for y in range(38, 45):
            for x in range(16, 24):
                put(x, y, 'f2' if x < 20 else 'f3')
        for x in range(16, 24): put(x, 38, 'f1')
        for y in range(39, 45): put(19, y, 'f4')
        for x, y in [(17, 40), (18, 42), (21, 40), (22, 42)]: put(x, y, 'f4')
        for x in (16, 23):
            for y in (36, 37): put(x, y, 'f2')

    if pose == 'lanza':
        brazo_abajo(-1)
        brazo_arriba()
    elif pose == 'manos':
        manos_juntas()
    elif pose == 'prepara':
        brazo_abajo(-1, False); brazo_abajo(1, False)
    else:
        brazo_abajo(-1); brazo_abajo(1)

    # muerte: trozos de cabeza y brasas que salen volando
    if pose == 'muerte1':
        st['oy'] = 0
        for bx, by_, c in [(6, 6, 'r2'), (7, 6, 'r1'), (6, 7, 'r3'), (31, 4, 'f2'), (32, 4, 'f3'), (32, 5, 'f4'),
                           (12, 2, 'r1'), (13, 2, 'r2'), (26, 10, 'f2'), (27, 10, 'f3'), (3, 14, 'f3'), (35, 13, 'r2'),
                           (36, 13, 'r3'), (20, 3, 'l2'), (17, 8, 'l1'), (23, 6, 'l3'), (9, 11, 'l3'), (29, 7, 'l2'),
                           (15, 13, 'l1'), (25, 14, 'l2'), (19, 11, 'l4'), (2, 4, 'l4'), (37, 8, 'l3')]:
            put(bx, by_, c)
        for x in range(11, 30):
            y = 19 + (3 if (x * 7) % 5 < 2 else 0) + oy_cuerpo
            if (x, y) in P: P[(x, y)] = 'l2' if x % 3 else 'l1'
    # contorno
    im = Image.new('RGBA', (W, H))
    for (x, y), c in P.items(): im.putpixel((x, y), hx(C[c]))
    px = im.load()
    out = []
    for y in range(H):
        for x in range(W):
            if px[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < W and 0 <= yy < H and px[xx, yy][3] and px[xx, yy][:3] != hx(C['o'])[:3]:
                        out.append((x, y)); break
    for x, y in out: px[x, y] = hx(C['o'])
    return im


def retrato_goyo():
    W,H=96,108
    COL={'o':'#191622','W':'#f6f4fb','w':'#d9d6e8','g':'#aaa6c6','h':'#77729a','j':'#55507a','X':'#ffffff',
    'B':'#141219','b':'#34314a','c':'#4e4a6c',
    'F':'#fcd2a3','f':'#ffe3c2','E':'#e79877','e':'#c9706a','m':'#8f4a48',
    'N':'#2c335e','M':'#1c2142','P':'#151933','L':'#414c86','l':'#5a68a8','K':'#46507a','Y':'#fcc03a','y':'#c98a1e',
    'C':'#7ee8ff','c2':'#c8f6ff'}
    keys=list(COL)
    im=Image.new('P',(W,H),0)
    pal=[0,0,0]
    for k in keys:
        h=COL[k]; pal+= [int(h[1:3],16),int(h[3:5],16),int(h[5:7],16)]
    im.putpalette(pal+[0]*(768-len(pal)))
    d=ImageDraw.Draw(im)
    I=lambda k: keys.index(k)+1
    px=im.load()
    def poly(pts,k): d.polygon(pts,fill=I(k))
    def put(x,y,k):
        if 0<=x<W and 0<=y<H: px[x,y]=I(k)
    def get(x,y): return keys[px[x,y]-1] if 0<=x<W and 0<=y<H and px[x,y] else None
    def line(x0,y0,x1,y1,k,solo=None):
        n=max(abs(x1-x0),abs(y1-y0),1)
        for i in range(n+1):
            x=round(x0+(x1-x0)*i/n); y=round(y0+(y1-y0)*i/n)
            if solo is None or get(x,y) in solo: put(x,y,k)
    def inside(pts,x,y):
        c=False; n=len(pts)
        for i in range(n):
            (x1,y1),(x2,y2)=pts[i],pts[(i+1)%n]
            if (y1>y)!=(y2>y) and x < (x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
        return c
    # ===== torso
    poly([(4,108),(8,92),(20,82),(34,78),(60,78),(74,82),(84,94),(88,108)],'N')
    # pliegues y sombra: la luz viene de la derecha (centro de la pantalla)
    poly([(4,108),(8,92),(20,82),(26,84),(18,96),(16,108)],'M')
    poly([(16,108),(18,96),(26,84),(30,86),(24,100),(24,108)],'N')
    line(26,86,22,104,'M'); line(64,84,70,104,'M'); line(66,84,72,100,'L')
    line(74,83,84,95,'l')
    # cuello alto: un cilindro
    poly([(28,64),(62,64),(64,84),(46,88),(26,84)],'N')
    poly([(28,64),(36,64),(36,86),(26,84)],'M')
    line(37,66,37,86,'P')
    line(56,66,58,84,'L')
    line(30,64,62,64,'L')
    line(26,84,46,88,'P'); line(46,88,64,84,'P')
    # cierre del uniforme y botones dorados
    line(45,88,45,108,'P'); line(46,88,46,108,'L')
    for by in (94,103):
        poly([(43,by),(48,by),(48,by+3),(43,by+3)],'Y'); put(48,by+3,'y'); put(47,by+3,'y'); put(43,by,'f')
    # ===== cara (anime: mejilla y barbilla puntiaguda, mira a la derecha)
    cara=[(24,40),(68,40),(68,54),(64,62),(56,70),(48,72),(40,68),(30,60),(24,50)]
    poly(cara,'F')
    poly([(24,40),(31,40),(31,56),(40,68),(30,60),(24,50)],'E')   # sombra del lado lejano
    line(48,72,56,70,'E'); line(56,70,64,62,'E')
    for x in range(26,68): 
        if get(x,41) in ('F','E'): put(x,41,'E')
    for x in range(30,66):
        if get(x,42)=='F' and x%2==0: put(x,42,'E')
    # oreja
    poly([(66,46),(71,45),(71,53),(67,55)],'F'); line(68,47,69,52,'E')
    # nariz y boca (sonrisa de lado)
    put(58,51,'E'); put(58,52,'E'); put(58,53,'E'); put(57,54,'e'); put(56,54,'e'); put(59,51,'f')
    for x in range(30,66):
        if get(x,42)=='F': put(x,42,'E')
        if get(x,43)=='F' and x%2==1: put(x,43,'E')
    line(49,61,55,61,'m'); put(56,60,'m'); put(48,61,'e')
    line(50,62,54,62,'e')
    # brillo de la mejilla
    for x,y in [(60,49),(61,49),(62,50)]: put(x,y,'f')
    # ===== venda negra (con brillo de tela) y puntas que ondean atrás
    poly([(20,30),(72,30),(73,42),(20,42)],'B')
    line(22,32,71,32,'b'); line(24,33,40,33,'c'); line(52,33,66,33,'c')
    line(22,41,72,41,'P')
    tiras=[[(22,32),(10,26),(2,32),(10,34),(4,42),(14,40),(22,42)]]
    for t in tiras: poly(t,'B')
    line(10,27,3,32,'b'); line(9,35,5,41,'b'); line(12,30,18,33,'c')
    # ===== pelo: masa y picos (atrás hacia adelante)
    poly([(16,34),(18,20),(30,10),(48,6),(66,10),(78,22),(78,34),(48,36)],'W')
    picos=[  # (base izq, base der, punta)
     ((14,30),(28,24),(4,14)),
     ((18,22),(32,16),(12,4)),
     ((28,16),(44,12),(28,0)),
     ((40,12),(56,10),(50,0)),
     ((54,12),(68,14),(70,0)),
     ((64,16),(78,24),(86,6)),
     ((72,24),(82,34),(92,22)),
     ((70,32),(80,38),(86,36)),
    ]
    for (b0,b1,t) in picos:
        tri=[b0,t,b1]
        poly(tri,'W')
    for (b0,b1,t) in picos:
        tri=[b0,t,b1]
        mx=((b0[0]+b1[0])/2,(b0[1]+b1[1])/2)
        xs=[p[0] for p in tri]; ys=[p[1] for p in tri]
        for y in range(min(ys),max(ys)+1):
            for x in range(min(xs),max(xs)+1):
                if not inside(tri,x+0.5,y+0.5): continue
                # lado izquierdo del eje punta-base = sombra
                ax,ay=t; bx,by=mx
                cr=(bx-ax)*(y+0.5-ay)-(by-ay)*(x+0.5-ax)
                k='W'
                if cr>0: k='g'
                dist=abs(cr)/math.hypot(bx-ax,by-ay)
                if cr>0 and dist>2.5: k='h'
                if cr<=0 and dist>3.5: k='w'
                put(x,y,k)
        line(t[0],t[1],b0[0],b0[1],'j')
    # masa del pelo: sombreado
    for y in range(H):
        for x in range(W):
            k=get(x,y)
            if k=='W' and y>14:
                if x<30: put(x,y,'g' if x>22 else 'h')
                elif y>26 and (x+y)%4==0: put(x,y,'w')
    # mechones que caen sobre la venda
    for pts,k in [([(26,28),(34,28),(28,40)],'g'),([(38,28),(48,28),(41,42)],'W'),([(52,28),(60,28),(57,40)],'W'),([(62,28),(72,28),(70,38)],'w')]:
        poly(pts,k); line(pts[0][0],pts[0][1],pts[2][0],pts[2][1],'h')
    # brillos
    for x,y in [(50,4),(50,5),(51,7),(69,4),(70,6),(30,4),(84,10),(57,14),(58,15),(44,16)]:
        if get(x,y) in ('W','w'): put(x,y,'X')
    line(40,22,46,30,'w',('W',)); line(60,20,64,28,'w',('W',))
    # ===== mano levantada con dedos cruzados (seña del Vacío infinito)
    poly([(66,108),(68,88),(74,76),(88,76),(92,88),(90,108)],'N')
    poly([(66,108),(68,88),(74,78),(76,108)],'M')
    line(74,77,88,77,'l'); line(88,77,91,88,'L')
    # palma
    poly([(73,76),(88,76),(88,58),(74,58)],'F')
    poly([(73,58),(77,58),(77,76),(73,76)],'E')
    line(74,76,88,76,'E')
    # anular y meñique doblados (nudillos)
    poly([(83,58),(90,58),(90,64),(83,64)],'F')
    line(84,61,89,61,'E'); line(84,64,89,64,'e')
    # índice: recto hacia arriba (detrás)
    poly([(77,58),(82,58),(82,30),(78,30)],'F')
    poly([(78,30),(82,30),(81,27),(79,27)],'F')
    line(78,30,78,58,'E'); line(82,30,82,40,'E')
    # medio: cruza por delante, de abajo-derecha a arriba-izquierda
    poly([(82,58),(88,58),(76,36),(70,36)],'F')
    poly([(70,36),(76,36),(73,32),(71,33)],'F')
    line(82,58,70,36,'o',('F','E'))
    line(88,58,76,36,'o',('F','E'))
    line(70,36,71,33,'o'); line(71,33,73,32,'o'); line(73,32,76,36,'o')
    line(86,56,75,37,'E',('F',))
    put(72,34,'f'); put(73,34,'f'); put(79,28,'f'); put(80,28,'f')
    # pulgar
    poly([(70,64),(74,60),(76,68),(72,72)],'F'); line(70,64,72,71,'E')
    # chispas del Infinito alrededor de los dedos
    for x,y,k in [(76,26,'C'),(77,25,'c2'),(70,29,'C'),(80,22,'c2'),(73,24,'C'),(84,30,'C')]:
        if get(x,y) is None: put(x,y,k)
    # ===== contorno
    out=[]
    for y in range(H):
        for x in range(W):
            if not px[x,y]:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    if get(x+dx,y+dy) not in (None,'o','C','c2'): out.append((x,y)); break
    for x,y in out: put(x,y,'o')
    # contorno de la mano sobre la manga/cara
    for y in range(H):
        for x in range(W):
            if get(x,y) in ('F','E','e','f') and x>=70:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    if get(x+dx,y+dy) in ('N','M','L','l','W','w','g','h','B','b'): put(x+dx,y+dy,'o')
    rgb=im.convert('RGBA'); a=rgb.load()
    for y in range(H):
        for x in range(W):
            if not px[x,y]: a[x,y]=(0,0,0,0)

    return rgb


def retrato_sukuna(itadori=False):
    """Retrato del choque: Sukuna de la forma (96x108), mirando a la derecha, seña del dominio.
    Con itadori=True: Itadori normal (elegir personaje): ojos cafés, sin marcas, sonrisa, puño arriba."""
    W,H=96,108
    COL_S={'o':'#191622',
    'P':'#e68079','p':'#fbb3a6','Q':'#c34d55','q':'#a01d2b','U':'#3a2f35','u':'#312735',
    'F':'#fcd2a3','f':'#fde6c8','E':'#e79877','e':'#c9706a','m':'#6b1d2a',
    'R':'#d62b33','r':'#a01d2b','x':'#f04848',
    'J':'#3e3a47','j':'#2c2933','k':'#191622','K':'#46507a','k2':'#5c6694','Y':'#fcc03a','y':'#c98a1e',
    'T':'#fcfbf9','t':'#b8b4bc','I':'#f04848','i':'#a01d2b','B':'#8a4a3a','b':'#4a2a2a'}
    keys=list(COL_S)
    im=Image.new('P',(W,H),0)
    pal=[0,0,0]
    for k in keys:
        h=COL_S[k]; pal+=[int(h[1:3],16),int(h[3:5],16),int(h[5:7],16)]
    im.putpalette(pal+[0]*(768-len(pal)))
    d=ImageDraw.Draw(im); px=im.load()
    I=lambda k: keys.index(k)+1
    def poly(pts,k): d.polygon(pts,fill=I(k))
    def put(x,y,k):
        if 0<=x<W and 0<=y<H: px[x,y]=I(k)
    def get(x,y): return keys[px[x,y]-1] if 0<=x<W and 0<=y<H and px[x,y] else None
    def line(x0,y0,x1,y1,k,solo=None):
        n=max(abs(x1-x0),abs(y1-y0),1)
        for i in range(n+1):
            x=round(x0+(x1-x0)*i/n); y=round(y0+(y1-y0)*i/n)
            if solo is None or get(x,y) in solo: put(x,y,k)
    def inside(pts,x,y):
        c=False; n=len(pts)
        for i in range(n):
            (x1,y1),(x2,y2)=pts[i],pts[(i+1)%n]
            if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
        return c
    # ===== torso: chaqueta negra con filo azul
    poly([(4,108),(8,92),(20,82),(34,78),(60,78),(74,82),(84,94),(88,108)],'J')
    poly([(4,108),(8,92),(20,82),(26,84),(18,96),(16,108)],'j')
    line(8,92,20,82,'K'); line(74,82,84,94,'K'); line(84,94,88,108,'K'); line(4,108,8,92,'K')
    line(26,86,22,104,'j'); line(66,86,72,104,'j')
    # capucha / bufanda roja alrededor del cuello
    poly([(22,76),(70,76),(74,84),(60,90),(46,92),(32,90),(20,84)],'R')
    poly([(22,76),(32,76),(36,90),(32,90),(20,84)],'r')
    line(24,77,68,77,'x'); line(40,84,58,84,'r'); line(30,82,40,88,'r')
    line(46,92,46,108,'k'); line(47,92,47,108,'K')
    poly([(43,98),(48,98),(48,101),(43,101)],'Y'); put(48,101,'y'); put(43,98,'f')
    # cuello
    poly([(36,64),(58,64),(58,78),(36,78)],'F'); poly([(36,64),(42,64),(42,78),(36,78)],'E')
    line(36,74,58,74,'E')
    # ===== cara
    cara=[(24,38),(68,38),(68,52),(64,62),(56,70),(48,73),(40,69),(30,60),(24,50)]
    poly(cara,'F')
    poly([(24,38),(30,38),(30,56),(40,69),(30,60),(24,50)],'E')
    line(48,73,56,70,'E'); line(56,70,64,62,'E')
    poly([(66,44),(71,43),(71,52),(67,54)],'F'); line(68,45,69,51,'E')
    if itadori:
        # cejas tranquilas
        line(33,43,42,43,'k'); line(33,44,35,44,'k')
        line(52,43,61,43,'k'); line(59,44,61,44,'k')
        # ojos cafés, redondos y amables
        for (x0,x1,yy) in ((34,42,47),(52,61,47)):
            line(x0+1,yy-1,x1-1,yy-1,'k'); put(x0,yy,'k'); put(x1,yy,'k')
            for y2 in range(yy,yy+4):
                for x in range(x0+(1 if y2==yy else 0),x1+(0 if y2==yy else 1)): put(x,y2,'T')
            for y2 in range(yy,yy+4):
                for x in range(x0+3,x0+7): put(x,y2,'B')
            for y2 in (yy+1,yy+2):
                put(x0+4,y2,'b'); put(x0+5,y2,'b')
            put(x0+3,yy,'T'); put(x0+4,yy,'T')
            put(x0+6,yy+3,'b')
            line(x0,yy+4,x1,yy+4,'E')
            put(x0-1,yy+1,'k')
        # nariz
        put(57,54,'E'); put(57,55,'E'); put(56,56,'e')
        # sonrisa grande y alegre
        poly([(43,60),(59,60),(56,66),(46,66)],'m')
        line(44,61,58,61,'T'); poly([(47,64),(55,64),(54,66),(48,66)],'x')
        line(42,59,60,59,'k'); put(41,58,'k'); put(61,58,'k')
        line(46,67,56,67,'E')
    else:
        # cejas fruncidas
        line(33,43,42,46,'k'); line(33,44,41,47,'k')
        line(52,46,62,42,'k'); line(53,47,62,43,'k')
        # ojos rojos afilados (mirada de Sukuna)
        for (x0,x1,yy) in ((33,43,49),(51,62,49)):
            line(x0,yy-1,x1,yy-1,'k')
            for x in range(x0+1,x1):
                put(x,yy,'T'); put(x,yy+1,'T')
            for x in range(x0+3,x0+7): put(x,yy,'I'); put(x,yy+1,'i')
            put(x0+4,yy,'k'); put(x0+4,yy+1,'k')
            line(x0+1,yy+2,x1-1,yy+2,'k')
        # segundos ojos / marcas bajo los ojos (como el sprite)
        for (x0,x1) in ((34,41),(53,60)):
            line(x0,54,x1,54,'k'); put(x0+3,55,'I'); put(x0+4,55,'I'); line(x0+1,56,x1-1,56,'q')
        # marcas en las mejillas
        line(31,58,36,60,'q'); line(60,58,64,56,'q')
        # nariz
        put(57,55,'E'); put(57,56,'E'); put(56,57,'e')
        # sonrisa con dientes (como el sprite de la forma)
        poly([(42,61),(60,60),(58,65),(44,65)],'m')
        line(43,61,59,61,'T'); line(44,62,58,62,'T')
        for x in (46,50,54): put(x,62,'t')
        line(42,61,60,60,'k'); put(41,60,'k'); put(61,59,'k')
        for x,y in [(60,48),(61,48)]: pass
    # ===== pelo rosa en picos, lados rapados oscuros
    poly([(20,40),(22,24),(32,14),(48,10),(64,14),(74,24),(74,40),(48,36)],'P')
    poly([(20,38),(25,30),(27,50),(23,50)],'U'); poly([(69,30),(74,36),(73,46),(70,46)],'U')
    picos=[((18,32),(30,22),(8,18)),((22,24),(36,16),(16,8)),((32,16),(46,12),(30,2)),((42,12),(56,11),(48,0)),
           ((54,12),(66,16),(66,2)),((62,16),(74,26),(80,10)),((70,24),(78,34),(86,22))]
    for b0,b1,t in picos: poly([b0,t,b1],'P')
    for b0,b1,t in picos:
        tri=[b0,t,b1]; mx=((b0[0]+b1[0])/2,(b0[1]+b1[1])/2)
        xs=[p[0] for p in tri]; ys=[p[1] for p in tri]
        for y in range(min(ys),max(ys)+1):
            for x in range(min(xs),max(xs)+1):
                if not inside(tri,x+0.5,y+0.5): continue
                ax,ay=t; bx,by=mx
                cr=(bx-ax)*(y+0.5-ay)-(by-ay)*(x+0.5-ax)
                dist=abs(cr)/math.hypot(bx-ax,by-ay)
                k='P'
                if cr>0: k='Q' if dist>2.0 else 'P'
                if cr>0 and dist>4: k='q'
                if cr<=0 and dist<1.5: k='p'
                put(x,y,k)
        line(t[0],t[1],b0[0],b0[1],'q')
    for y in range(H):
        for x in range(W):
            if get(x,y)=='P' and y>16:
                if x<32: put(x,y,'Q')
                elif y>30 and (x+y)%5==0: put(x,y,'Q')
    # flequillo que cae sobre la frente
    for pts in ([(30,32),(38,32),(33,42)],[(40,32),(48,32),(44,43)],[(50,32),(58,32),(55,42)],[(60,32),(68,32),(66,40)]):
        poly(pts,'P'); line(pts[1][0],pts[1][1],pts[2][0],pts[2][1],'Q'); line(pts[0][0],pts[0][1],pts[2][0],pts[2][1],'q')
    for x,y in [(48,3),(48,4),(66,5),(67,7),(30,6),(31,7),(56,14),(43,15),(79,14)]:
        if get(x,y) in ('P',): put(x,y,'p')
    line(38,20,44,28,'p',('P',)); line(58,20,62,28,'p',('P',))
    def pz(pts,k,o=True): d.polygon(pts,fill=I(k),outline=I('o') if o else None)
    if itadori:
        # puño en alto, listo para pelear
        pz([(60,108),(62,94),(70,88),(82,90),(86,108)],'J'); line(62,94,70,88,'K'); line(66,98,68,108,'j')
        pz([(60,74),(80,72),(84,76),(84,90),(62,92),(58,84)],'F')
        for y in (78,83): line(62,y,82,y-1,'E')
        for x in (66,71,76): line(x,73,x,82,'E')
        line(60,86,74,88,'e'); pz([(58,80),(70,80),(72,84),(58,86)],'f')
        line(58,84,70,82,'E')
        for x in (64,69,74,79): put(x,74,'f')
    else:
        # ===== manos juntas: seña del dominio (índices forman el techo del santuario)
        # antebrazos (mangas negras) que suben desde abajo
        pz([(50,108),(54,96),(62,90),(71,92),(68,108)],'J'); line(54,96,62,90,'K')
        pz([(74,108),(73,92),(82,90),(90,96),(94,108)],'J'); line(82,90,90,96,'K')
        line(56,100,58,108,'j'); line(86,100,88,108,'j')
        # palmas (dorso visible), cada una con su contorno
        pz([(58,76),(66,72),(71,74),(71,92),(60,92)],'F')
        pz([(73,74),(78,72),(86,76),(84,92),(73,92)],'F')
        for y in range(74,92): put(59 if y>77 else 60,y,'E'); put(60,y,'E') if y>79 else None
        line(83,78,83,90,'E'); line(84,78,84,90,'E')
        # dedos doblados (nudillos) en cada mano
        for y in (77,81,85): line(61,y,69,y-1,'E'); line(75,y-1,82,y,'E')
        for y in (78,82,86): put(66,y-1,'f'); put(77,y-1,'f')
        # índices rectos que se tocan arriba: el techo
        pz([(66,74),(69,74),(72,55),(71,55)],'F')
        pz([(75,74),(78,74),(73,55),(72,55)],'F')
        put(71,58,'f'); put(70,62,'f'); put(69,66,'f'); put(74,60,'E'); put(75,64,'E'); put(76,68,'E')
        # pulgares que se juntan abajo (triángulo interior)
        pz([(64,90),(68,88),(72,82),(72,86),(70,92)],'f')
        pz([(80,90),(76,88),(72,82),(72,86),(74,92)],'F')
        line(72,82,72,92,'o')
    # ===== contorno
    out=[]
    for y in range(H):
        for x in range(W):
            if not px[x,y]:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    if get(x+dx,y+dy) not in (None,'o'): out.append((x,y)); break
    for x,y in out: put(x,y,'o')
    for y in range(H):
        for x in range(W):
            if get(x,y) in ('F','E','f','e') and x>=200:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    if get(x+dx,y+dy) in ('J','j','K','R','r','x'): put(x+dx,y+dy,'o')
    rgb=im.convert('RGBA'); a=rgb.load()
    for y in range(H):
        for x in range(W):
            if not px[x,y]: a[x,y]=(0,0,0,0)

    return rgb


def retrato_yogo():
    """Retrato del choque: Yogo (96x108) mirando a la izquierda, volcán en erupción, seña del dominio."""
    random.seed(11)
    W,H=96,108
    COL={'o':'#191622','f1':'#e4e9e4','f2':'#c5cec7','f3':'#9aa49f','f4':'#6f7a78',
         'r1':'#8a5a44','r2':'#6d4032','r3':'#452a2d',
         'l1':'#fff1a0','l2':'#feab38','l3':'#fc6a20','l4':'#e64928','l5':'#a11c2f',
         'e1':'#fff7c2','e2':'#ffda5f','e3':'#f39a2c','ep':'#a11c2f','ek':'#3a0f18',
         't1':'#f4f0de','t2':'#d6cfb0','t3':'#a79f84','m':'#2a1218',
         'v1':'#9a9a5c','v2':'#767547','v3':'#525230','v4':'#36381f','c1':'#efe8cc','c2':'#cfc4a0'}
    keys=list(COL)
    im=Image.new('P',(W,H),0); pal=[0,0,0]
    for k in keys:
        h=COL[k]; pal+=[int(h[1:3],16),int(h[3:5],16),int(h[5:7],16)]
    im.putpalette(pal+[0]*(768-len(pal)))
    d=ImageDraw.Draw(im); px=im.load()
    I=lambda k: keys.index(k)+1
    def put(x,y,k):
        if 0<=x<W and 0<=y<H: px[x,y]=I(k)
    def get(x,y): return keys[px[x,y]-1] if 0<=x<W and 0<=y<H and px[x,y] else None
    def pz(pts,k,o=False): d.polygon(pts,fill=I(k),outline=I('o') if o else None)
    def line(x0,y0,x1,y1,k,solo=None):
        n=max(abs(x1-x0),abs(y1-y0),1)
        for i in range(n+1):
            x=round(x0+(x1-x0)*i/n); y=round(y0+(y1-y0)*i/n)
            if solo is None or get(x,y) in solo: put(x,y,k)
    def elipse(cx,cy,rx,ry,k,solo=None):
        for y in range(int(cy-ry)-1,int(cy+ry)+2):
            for x in range(int(cx-rx)-1,int(cx+rx)+2):
                if ((x+0.5-cx)/rx)**2+((y+0.5-cy)/ry)**2<=1 and (solo is None or get(x,y) in solo): put(x,y,k)
    # ===== túnica verde olivo con cuello cruzado crema
    pz([(2,108),(6,90),(18,80),(36,76),(66,76),(80,80),(90,90),(94,108)],'v2')
    pz([(2,108),(6,90),(18,80),(26,80),(20,96),(18,108)],'v1')
    pz([(70,80),(80,80),(90,90),(94,108),(78,108),(76,92)],'v3')
    line(20,96,18,108,'v3'); line(76,92,78,108,'v4')
    pz([(36,76),(50,96),(64,76),(58,76),(50,88),(42,76)],'c1'); line(50,88,58,76,'c2'); line(50,89,50,96,'c2')
    pz([(44,96),(56,96),(60,108),(40,108)],'v3')
    for x in range(40,61): put(x,100,'v4'); put(x,101,'v4')
    # ===== cabeza: domo gris, cima de volcán
    cx=48.0
    def half(y):
        if y<8: return None
        t=(y-44)/35.0
        if abs(t)>=1: return None
        he=41*math.sqrt(1-t*t)
        return min(he,13+(y-8)*1.25)
    for y in range(8,78):
        hw=half(y)
        if hw is None or hw<=0: continue
        for x in range(W):
            dd=(x+0.5-cx)
            if abs(dd)>hw: continue
            s=dd/hw
            roca = y<=20 or (y<=26 and (x+y)%2==0 and y<=24) or (y<=23)
            if roca:
                c='r1' if s<-0.35 else ('r3' if s>0.5 else 'r2')
            else:
                c='f2'
                if y<=40 and -0.6<s<0.0: c='f1'
                if s>0.5: c='f3'
                if s>0.82 or y>70: c='f4' if s>0 or y>72 else 'f3'
                if s<-0.88: c='f3'
            put(x,y,c)
    # borde de la roca dentado sobre el gris
    for x in range(int(cx-30),int(cx+31)):
        if get(x,24) in ('f1','f2','f3','f4') and (x*5)%7<3: put(x,24,'r2' if x<cx+14 else 'r3')
    # cráter y erupción
    elipse(48,9,12,4,'r3')
    elipse(48,9,10,3,'l4'); elipse(48,8.5,8,2.2,'l3'); elipse(48,8,5,1.5,'l2'); elipse(47,8,2.5,1,'l1')
    for (bx,by) in ((34,7),(36,5),(60,6),(62,8),(42,5),(55,4)):
        pz([(bx-2,by+3),(bx,by-2),(bx+2,by+3)],'r2'); put(bx,by-1,'r1')
    # chorro de lava que sale hacia arriba
    for (ex,ey,r,k) in ((48,4,6,'l3'),(46,1,5,'l2'),(51,2,4,'l2'),(48,0,3,'l1'),(41,2,3,'l3'),(56,1,3,'l3')):
        elipse(ex,ey,r,r*0.8,k)
    for (x,y) in ((30,1),(66,2),(36,0),(62,0),(26,4),(70,5),(58,10),(38,12)):
        put(x,y,'l2')
    # ríos de lava que bajan por la roca
    for (x0,largo,anc) in ((36,16,2),(43,8,2),(52,12,3),(60,7,2),(66,10,2)):
        for y in range(12,12+largo):
            for k in range(anc):
                xx=x0+k+((y//4)%2)
                if get(xx,y) in ('r1','r2','r3','f1','f2','f3','f4'):
                    put(xx,y,'l2' if k==0 and y<12+largo-2 else 'l3')
        put(x0+((12+largo)//4)%2,12+largo,'l4')
    # grietas de lava en el domo
    for pts in (((70,34),(74,40),(72,46)),((22,46),(18,52)),((66,60),(70,64))):
        for a,b in zip(pts,pts[1:]): line(a[0],a[1],b[0],b[1],'l3',('f1','f2','f3','f4'))
    # ===== el ojo grande (mira a la izquierda)
    ox,oy=42,37
    elipse(ox,oy,16,10.5,'o')
    elipse(ox,oy,14.5,9,'e3'); elipse(ox,oy-1,14,8,'e2'); elipse(ox-1,oy-3,10,4.5,'e1',('e2',))
    elipse(ox-5,oy,4,8,'ep'); elipse(ox-5,oy,1.5,7,'ek')
    put(ox-1,oy-5,'e1'); put(ox,oy-5,'e1'); put(ox-1,oy-4,'e1')
    put(ox-9,oy-2,'e1');put(ox-8,oy-3,'e1')
    # ceja de roca enojada que baja hacia el centro
    pz([(24,26),(60,22),(60,26),(30,30)],'r2'); line(24,26,60,22,'r1'); line(30,30,60,26,'o')
    # marcas de furia a los lados
    for (x,y) in ((20,34),(18,38),(21,42),(64,32),(67,36),(65,41)):
        put(x,y,'l4'); put(x+1,y,'l4')
    # ===== boca con dientes grandes y lava al fondo
    pz([(22,56),(68,54),(64,68),(48,72),(28,68)],'m')
    elipse(46,66,10,4,'l5',('m',)); elipse(46,67,6,2.5,'l4',('m',)); elipse(46,68,3,1.5,'l3',('m',))
    for (x0,w,hgt) in ((25,8,8),(35,11,10),(48,9,8),(58,7,6)):
        for y in range(56 if x0!=58 else 55,56+hgt):
            ww=w-(max(0,y-(56+hgt-3))*2)
            for x in range(x0+(w-ww)//2,x0+(w-ww)//2+ww):
                if get(x,y) in ('m','l5','l4','l3','f2','f3','f1','f4'): put(x,y,'t1' if x<x0+w//2+1 else 't2')
        line(x0+w-1,56,x0+w-1,56+hgt-3,'t3')
    for (x0,w) in ((30,5),(54,5)):
        for y in range(62,70):
            ww=max(1,w-(70-y)//2)
            for x in range(x0,x0+ww): put(x,y,'t2')
    d.line([(22,56),(68,54)],fill=I('o')); d.line([(22,56),(28,68),(48,72),(64,68),(68,54)],fill=I('o'))
    # ===== manos: seña del dominio (lado izquierdo, sobre la túnica para que contrasten)
    D=12
    def q(pts): return [(x,y+D) for x,y in pts]
    pz(q([(0,96),(2,86),(10,80),(20,82),(18,96)]),'v2',True); line(2,86+D,10,80+D,'v1')
    pz(q([(22,96),(22,84),(30,80),(36,86),(34,96)]),'v2',True)
    pz(q([(2,63),(10,57),(19,60),(19,83),(4,83)]),'f4',True)
    pz(q([(21,60),(28,57),(37,63),(34,83),(21,83)]),'f4',True)
    for y in range(64+D,84+D): put(5,y,'r3'); put(33,y,'r3')
    for y in (67,72,77): line(7,y+D,17,y-1+D,'r3'); line(23,y-1+D,32,y+D,'r3')
    for y in (68,73,78): line(9,y-1+D,14,y-2+D,'f3'); line(25,y-2+D,29,y-1+D,'f3')
    pz(q([(10,61),(17,61),(20,40),(16,42)]),'f3',True)
    pz(q([(23,61),(30,61),(24,42),(20,40)]),'f4',True)
    line(13,59+D,17,44+D,'f2'); line(28,59+D,24,45+D,'r3')
    pz(q([(10,81),(15,78),(20,70),(20,76),(17,83)]),'f3',True)
    pz(q([(30,81),(25,78),(20,70),(20,76),(23,83)]),'f4',True)
    # llama clara en la punta de los dedos (gota de fuego)
    top=20+D
    for y in range(top,top+20):
        t=(y-top)/20.0
        r=(math.sin(t*math.pi*0.95)*5.5) if t<0.9 else 5.5*(1-t)*5
        for x in range(10,31):
            dd=abs(x+0.5-20-math.sin(y*0.7)*0.8)
            if dd<=r:
                k='l4'
                if dd<r*0.75: k='l3'
                if dd<r*0.5 and y>top+4: k='l2'
                if dd<r*0.25 and y>top+9: k='l1'
                put(x,y,k)
    for (x,y) in ((13,top+3),(27,top+1),(16,top-2),(25,top+10)): put(x,y,'l2')
    # ===== contorno
    out=[]
    for y in range(H):
        for x in range(W):
            if not px[x,y]:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    if get(x+dx,y+dy) not in (None,'o'): out.append((x,y)); break
    for x,y in out: put(x,y,'o')
    rgb=im.convert('RGBA'); a=rgb.load()
    for y in range(H):
        for x in range(W):
            if not px[x,y]: a[x,y]=(0,0,0,0)
    return rgb


# ===== piezas de los ataques de Yogo
_C = dict(o='#191622', f1='#e4e9e4', f2='#c5cec7', f3='#9aa49f', f4='#6f7a78',
          r1='#8a5a44', r2='#6d4032', r3='#452a2d',
          l1='#fff1a0', l2='#feab38', l3='#fc6a20', l4='#e64928', l5='#a11c2f',
          k1='#b9d4dc', k2='#8fa9b8', k3='#647d93', k4='#435468')
def _lienzo(w,h): return Image.new('RGBA',(w,h),(0,0,0,0))
def _rgba(h): return (int(h[1:3],16),int(h[3:5],16),int(h[5:7],16),255)
def _contorno(im):
    px=im.load(); w,h=im.size; o=_rgba(_C['o']); pon=[]
    for y in range(h):
        for x in range(w):
            if px[x,y][3]==0:
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    xx,yy=x+dx,y+dy
                    if 0<=xx<w and 0<=yy<h and px[xx,yy][3] and px[xx,yy]!=o: pon.append((x,y)); break
    for p in pon: px[p]=o
    return im
def insecto(c):
    """Insecto de lava 10x10: caparazón de roca cálida con lomo de lava; patas que alternan."""
    im=_lienzo(10,10); px=im.load()
    def p(x,y,k):
        if 0<=x<10 and 0<=y<10: px[x,y]=_rgba(_C[k])
    for y in range(2,8):
        for x in range(2,9):
            if (x-5)**2/10+(y-5)**2/5<=1: p(x,y,'r1' if y<5 else 'r2')
    for (x,y) in ((3,4),(4,3),(5,3),(6,3),(7,4),(4,4),(5,4),(6,4)): p(x,y,'l3')
    p(5,3,'l1'); p(4,3,'l2'); p(6,3,'l2'); p(5,4,'l2')
    for x in range(3,8): p(x,6,'l4')
    p(1,4,'r2'); p(1,5,'r2'); p(0,4,'l1')               # cabeza con ojo brillante
    patas = ((2,8),(5,9),(8,8)) if c==0 else ((3,9),(5,8),(7,9))
    for (x,y) in patas: p(x,y,'r3'); p(x,y-1,'r3')
    for (x,y) in (((8,2),(9,1)) if c==0 else ((9,3),(9,2))): p(x,y,'l3')   # chispa de la cola
    return _contorno(im)
def bola(c):
    """Bola de lava 12x12 con llama que parpadea."""
    im=_lienzo(12,12); px=im.load()
    def p(x,y,k):
        if 0<=x<12 and 0<=y<12: px[x,y]=_rgba(_C[k])
    cx,cy=6,7
    for y in range(12):
        for x in range(12):
            d=math.hypot(x+0.5-cx,y+0.5-cy)
            if d<=4.3: p(x,y,'l4' if d>3.2 else ('l3' if d>2.0 else 'l2'))
    p(5,6,'l1'); p(6,6,'l1'); p(5,5,'l1')
    llamas=((4,2),(6,1),(8,2),(7,3),(5,3)) if c==0 else ((5,1),(7,2),(3,3),(8,3),(6,2))
    for (x,y) in llamas: p(x,y,'l3'); p(x,y+1,'l2')
    for (x,y) in ((3,9),(8,9),(9,7)) if c==0 else ((2,7),(9,9),(4,10)): p(x,y,'l5')
    return _contorno(im)
def meteoro(c):
    """Meteorito gigante 140x140, 8 cuadros: la roca da una vuelta completa (45° por cuadro: cráteres, grietas y
    bordes giran; la luz se queda arriba a la izquierda), cola de llamas larga hacia arriba-izquierda que cambia en
    cada cuadro y borde de lava en el frente (donde roza el aire). Cae desde arriba-izquierda (el juego lo voltea)."""
    W=H=140; im=_lienzo(W,H); px=im.load()
    def p(x,y,k):
        if 2<=x<W-2 and 2<=y<H-2: px[x,y]=_rgba(_C[k])
    cx,cy,R=84,84,44
    gira=c*math.pi/4
    def rota(x,y):                                   # punto del dibujo de la roca girado alrededor del centro
        dx,dy=x-cx,y-cy; ca,sa=math.cos(gira),math.sin(gira)
        return cx+dx*ca-dy*sa, cy+dx*sa+dy*ca
    # cola de llamas: un cono de fuego hacia arriba-izquierda con lenguas que ondulan distinto en cada cuadro;
    # caliente (amarillo) junto a la roca y en el eje, rojo oscuro y tramado en la punta
    eje=math.radians(225); ex,ey=math.cos(eje),math.sin(eje); L=128.0; fase=c*math.pi/4
    for y in range(H):
        for x in range(W):
            dx,dy=x+0.5-cx,y+0.5-cy
            al=dx*ex+dy*ey; la=-dx*ey+dy*ex
            if al<-R*0.35 or al>L: continue
            w=(R+5)*max(0.0,1-max(0.0,al)/L)**0.75
            w*=1+0.16*math.sin(al*0.17-fase*2+la*0.05)+0.1*math.sin(la*0.3+al*0.06+fase*3)
            if al<0: w-=(-al)*1.4
            if w<=0 or abs(la)>w: continue
            u=al/L; heat=abs(la)/w*0.55+max(0.0,u)*0.8+(0.05 if (x+y)%2 else -0.05)
            if u>0.62 and (x+y+c)%2: continue
            if u>0.85 and (x//2+y//2+c)%2: continue
            p(x,y,'l1' if heat<0.3 else 'l2' if heat<0.5 else 'l3' if heat<0.7 else 'l4' if heat<0.88 else 'l5')
    # roca (la silueta gira con ella)
    random.seed(23)
    pts=[R*(0.88+0.12*random.random()) for i in range(16)]
    def radio(a):
        t=(a%math.tau)/math.tau*16; i=int(t); f=t-i
        return pts[i%16]*(1-f)+pts[(i+1)%16]*f
    for y in range(H):
        for x in range(W):
            dx,dy=x+0.5-cx,y+0.5-cy; d=math.hypot(dx,dy); rr=radio(math.atan2(dy,dx)-gira)
            if d<=rr:
                nx,ny=dx/rr,dy/rr; nz=math.sqrt(max(0,1-nx*nx-ny*ny))
                lum=-nx*0.55-ny*0.65+nz*0.45
                dz=((x+y)%2)*0.08
                if lum+dz>0.78: k='l3'
                elif lum+dz>0.5: k='r1'
                elif lum+dz>0.0: k='r2'
                else: k='r3'
                p(x,y,k)
    # cráteres (giran con la roca; su sombra sigue la luz fija)
    for (bx0,by0,br) in ((70,72,7),(96,70,6),(90,102,8),(66,98,5),(104,88,5),(80,88,4)):
        bx,by=rota(bx0,by0); bx,by=int(round(bx)),int(round(by))
        for y in range(by-br,by+br+1):
            for x in range(bx-br,bx+br+1):
                dd=math.hypot(x-bx,y-by)
                if dd<=br and 0<=x<W and 0<=y<H and px[x,y][3]:
                    p(x,y,'r3' if (x-bx)+(y-by)>0 else 'r1')
                    if dd>br-1.2 and (x-bx)+(y-by)>0: p(x,y,'r1')
    # grietas de lava (giran; brillan más en los cuadros pares)
    random.seed(5)
    caliente=c%2==0
    for g in range(8):
        a=random.uniform(0,math.tau); x,y=cx+math.cos(a)*4,cy+math.sin(a)*4
        for s_ in range(random.randint(14,26)):
            a+=random.uniform(-0.45,0.45); x+=math.cos(a)*1.4; y+=math.sin(a)*1.4
            if math.hypot(x-cx,y-cy)>R*0.8: break
            xr,yr=rota(x,y); xi,yi=int(xr),int(yr)
            p(xi,yi,('l2' if s_<6 else 'l3') if not caliente else ('l1' if s_<4 else 'l2')); p(xi+1,yi+1,'l5' if not caliente else 'l4')
    xr,yr=rota(84,84)
    for (x,y) in ((0,0),(1,0),(0,1),(-1,1)): p(int(xr)+x,int(yr)+y,'l1')
    # borde de lava del frente (abajo-derecha): roza el aire y se pone al rojo
    for y in range(H):
        for x in range(W):
            if not px[x,y][3] or px[x,y]==_rgba(_C['o']): continue
            dx,dy=x+0.5-cx,y+0.5-cy; d=math.hypot(dx,dy); rr=radio(math.atan2(dy,dx)-gira)
            frente=(dx+dy)/max(1,d)
            if d>rr-2.2 and frente>0.55: p(x,y,'l4' if d>rr-1.1 else ('l5' if (x+y+c)%2 else 'r3'))
    random.seed(77+c)
    for i in range(30):                                # chispas sueltas de la cola
        a=eje+random.gauss(0,0.45); d=random.uniform(R+8,R+60)
        p(int(cx+math.cos(a)*d),int(cy+math.sin(a)*d),'l2' if i%2 else 'l1')
    return _contorno(im)
def roca_fria(c):
    """Roca fría 24x16 que se hunde en la lava: 0 entera, 1 media hundida, 2 casi se va."""
    W,H=24,16; im=_lienzo(W,H); px=im.load()
    def p(x,y,k):
        if 0<=x<W and 0<=y<H: px[x,y]=_rgba(_C[k])
    hund=(0,4,8)[c]
    for y in range(2+hund,14):
        for x in range(1,23):
            if ((x-11.5)/11)**2+((y-8-hund*0.3)/6)**2<=1:
                k='k2'
                if y<6+hund: k='k1'
                if x>16 and y>6+hund: k='k3'
                if y>11: k='k4'
                p(x,y,k)
    # escarcha / brillo frío
    for (x,y) in ((6,4),(7,4),(12,3),(9,5),(15,4)):
        if px[x,y+hund][3]: p(x,y+hund,'f1')
    # anillo de lava alrededor de la base (más grande cuanto más se hunde)
    for x in range(0,24):
        if c>0 or x%3==0:
            for y in (13,14):
                if not px[x,y][3] or c>0 and y==14: p(x,y,'l3' if (x+c)%2 else 'l4')
    if c>0:
        for x in range(2,22,3): p(x,12,'l2')
    return _contorno(im)

def heroe_manos():
    """Pose 'juntar manos' (seña del dominio) del héroe: cuadro 0 normal, 1 forma. 18x28 cada uno."""
    L={'A':'#191622','E':'#e79877','F':'#fcd2a3','I':'#fcfbf9','J':'#a01d2b','K':'#d62b33','L':'#46507a',
       'M':'#2c2933','N':'#3e3a47','O':'#fcc03a','P':'#b8b4bc'}
    filas={15:'...AJJAFIIFAAAA...',
           16:'...LNAFFIEFFANL...',
           17:'..LMNAFIFEIFANML..',
           18:'..LNNNAEFFEANNNL..',
           19:'..LNMNNMAAMNONNL..',
           20:'..LMNAMNNNNANANL..',
           21:'..LMMAMMNNNANAML..',
           22:'..LLAMMAAAAAMALL..'}
    out=Image.new('RGBA',(36,28),(0,0,0,0))
    for i,n in enumerate(('heroe.png','heroe-forma.png')):
        c=Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','juego','arte',n)).convert('RGBA').crop((0,0,18,28)); px=c.load()
        for y,f in filas.items():
            assert len(f)==18,(y,len(f))
            for x,ch in enumerate(f):
                px[x,y]=(0,0,0,0) if ch=='.' else tuple(int(L[ch][j:j+2],16) for j in (1,3,5))+(255,)
        out.alpha_composite(c,(18*i,0))
    return out

# ===== técnicas de Goyo
import math as _m
AZUL = ['#f2fdff', '#7ee8ff', '#3ea6ff', '#2a5fd9', '#1f2f96', '#14164f']
ROJO = ['#fff3e6', '#ffa0a8', '#ff3b4e', '#c8142f', '#7a0b26', '#3a0717']
PURP = ['#ffffff', '#f2d2ff', '#cc84ff', '#9446e0', '#5b22a3', '#2a1150']


def _esfera(px, cx, cy, R, ramp, luz=(-0.45, -0.55), dither=True):
    """Esfera sombreada con 4 tonos de la rampa (1..4), trama en los cortes."""
    for y in range(int(cy - R) - 1, int(cy + R) + 2):
        for x in range(int(cx - R) - 1, int(cx + R) + 2):
            dx, dy = (x + .5 - cx) / R, (y + .5 - cy) / R
            d = dx * dx + dy * dy
            if d > 1: continue
            z = _m.sqrt(1 - d)
            l = -(dx * luz[0] + dy * luz[1]) + z * 0.6
            v = l * 2.2 + 1.4
            if dither: v += (0.25 if (x + y) & 1 else -0.25)
            i = 4 - max(0, min(3, int(v)))
            px[x, y] = _rgba(ramp[i])


def _put(px, w, h, x, y, c):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < w and 0 <= y < h: px[x, y] = _rgba(c)


def azul(f):
    """Azul (atrae): 18x18, núcleo oscuro con anillo de luz y chispas que caen girando hacia adentro."""
    W = 18; im = _lienzo(W, W); px = im.load(); c = W / 2
    # halo exterior en espiral (puntos)
    for k in range(3):
        for t in range(9):
            a = f * 1.15 + k * 2.09 + t * 0.30
            r = 8.2 - t * 0.45
            col = AZUL[2] if t < 3 else AZUL[1] if t < 7 else AZUL[0]
            for e in (0, 0.5):
                _put(px, W, W, c - .5 + (r - e) * _m.cos(a + e * .2), c - .5 + (r - e) * _m.sin(a + e * .2), col)
    _esfera(px, c, c, 5.2, [AZUL[0], AZUL[0], AZUL[1], AZUL[2], AZUL[3]])
    # agujero: centro oscuro, borde brillante
    for y in range(W):
        for x in range(W):
            d = _m.hypot(x + .5 - c, y + .5 - c)
            if d < 2.0: px[x, y] = _rgba(AZUL[5])
            elif d < 2.9: px[x, y] = _rgba(AZUL[4])
            elif d < 3.7: px[x, y] = _rgba(AZUL[0] if (x + y + f) % 3 else AZUL[1])
    _contorno(im)
    return im


def rojo(f):
    """Rojo (empuja): 18x18, esfera roja brillante con rayos que salen y laten."""
    W = 18; im = _lienzo(W, W); px = im.load(); c = W / 2
    for k in range(6):
        a = k * _m.pi / 3 + f * 0.26
        for t in range(3):
            r = 5.5 + t + (f % 2) * 2
            _put(px, W, W, c - .5 + r * _m.cos(a), c - .5 + r * _m.sin(a), ROJO[2] if t < 2 else ROJO[1])
    _esfera(px, c, c, 5.4 + (f % 2) * 0.4, ROJO)
    for y in range(W):
        for x in range(W):
            d = _m.hypot(x + .5 - c + 1, y + .5 - c + 1)
            if d < 1.6: px[x, y] = _rgba(ROJO[0])
    _contorno(im)
    return im


def _bulto(rnd, n, lo, hi):
    """Radios desiguales para n lóbulos (borde de explosión que no es un círculo)."""
    return [rnd.uniform(lo, hi) for _ in range(n)]


def _radio_lobulos(lob, a, R):
    n = len(lob); i = (a + _m.pi) / (2 * _m.pi) * n
    j = int(i) % n; t = i - int(i)
    t = t * t * (3 - 2 * t)                                   # lóbulos redondos, no picos rectos
    return R * (lob[j] * (1 - t) + lob[(j + 1) % n] * t)


def _contorno_de(im, col):
    """Contorno de 1 px de un color dado (rojo muy oscuro para el fuego)."""
    px = im.load(); w, h = im.size; o = _rgba(col); pon = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    xx, yy = x + dx, y + dy
                    if 0 <= xx < w and 0 <= yy < h and px[xx, yy][3] and px[xx, yy] != o: pon.append((x, y)); break
    for p in pon: px[p] = o
    return im


def rojo_estalla(f):
    """Estallido del Rojo: 32x32, 4 cuadros de 80 ms que bajan de color por pasos.
    0 destello (estrella blanca con rayos), 1 bola de fuego desigual, 2 se abre y se rompe (humo dentro),
    3 humo rojo oscuro tramado con brasas. El anillo y las chispas que salen hasta el radio real los pinta goyo.js."""
    W = 32; im = _lienzo(W, W); px = im.load(); c = W / 2
    import random
    rnd = random.Random(11)
    BL = '#ffffff'
    if f == 0:                                                # destello: estrella de 8 rayos desiguales
        largos = [14.5, 11, 12.5, 11.5, 15, 10.5, 13, 12]
        for y in range(W):
            for x in range(W):
                dx, dy = x + .5 - c, y + .5 - c; d = _m.hypot(dx, dy); a = _m.atan2(dy, dx)
                k = (a / (2 * _m.pi) * 8) % 8; i = int(round(k)) % 8; off = abs(k - round(k))    # distancia al rayo más cercano
                L = largos[i]
                ancho = 1.9 * (1 - d / L) + 0.35                   # el rayo se adelgaza hacia la punta
                en_rayo = d <= L and off * (2 * _m.pi / 8) * d <= ancho
                if d <= 3.2: px[x, y] = _rgba(BL)
                elif d <= 5.6: px[x, y] = _rgba(ROJO[0])
                elif d <= 7.0 and (x + y) & 1: px[x, y] = _rgba(ROJO[1])
                elif en_rayo: px[x, y] = _rgba(BL if d < 6.5 else ROJO[0] if d < L * 0.62 else ROJO[1] if d < L * 0.85 else ROJO[2])
        _contorno_de(im, ROJO[3])
        return im
    if f == 1:                                                # bola de fuego, borde de lóbulos
        lob = _bulto(rnd, 9, 0.78, 1.12)
        for y in range(W):
            for x in range(W):
                dx, dy = x + .5 - c, y + .5 - c; d = _m.hypot(dx, dy); a = _m.atan2(dy, dx)
                R = _radio_lobulos(lob, a, 12.6)
                if d > R: continue
                q = d / R - (0.05 if (x + y) & 1 else -0.05)          # trama en los cortes de color
                q += (dx * 0.012 + dy * 0.016)                       # luz desde arriba a la izquierda
                px[x, y] = _rgba(ROJO[0] if q < .36 else ROJO[1] if q < .62 else ROJO[2] if q < .86 else ROJO[3])
        for (x, y) in ((13, 12), (14, 12), (13, 13), (15, 11)):    # punto más caliente, corrido hacia la luz
            px[x, y] = _rgba(BL)
        for a, r, t in ((0.4, 14.5, 2), (2.3, 14.2, 2), (4.1, 14.8, 1), (5.4, 14.3, 2)):   # gotas que se despegan
            x0, y0 = c - .5 + r * _m.cos(a), c - .5 + r * _m.sin(a)
            for yy in range(t):
                for xx in range(t): _put(px, W, W, x0 + xx, y0 + yy, ROJO[2] if xx + yy else ROJO[1])
        _contorno_de(im, ROJO[5])
        return im
    if f == 2:                                                # se abre: anillo de fuego roto, humo dentro
        lob = _bulto(rnd, 10, 0.82, 1.1); lob_in = _bulto(rnd, 7, 0.7, 1.15)
        for y in range(W):
            for x in range(W):
                dx, dy = x + .5 - c, y + .5 - c; d = _m.hypot(dx, dy); a = _m.atan2(dy, dx)
                R = _radio_lobulos(lob, a, 14.2)
                di = _m.hypot(dx + 1, dy + 2); Ri = _radio_lobulos(lob_in, _m.atan2(dy + 2, dx + 1) + 0.5, 6.4)
                if d > R: continue
                if di < Ri:                                   # humo tramado que sube por dentro (corrido, no es un ojo)
                    if (x + y) & 1 or di > Ri - 1.5: px[x, y] = _rgba(ROJO[4] if di > Ri * 0.45 else ROJO[3])
                    continue
                q = (d - 5) / max(1, R - 5)
                corte = _m.sin(a * 3 + 0.7) > 0.86 and q > 0.25      # tres mordidas: el anillo se rompe
                if corte: continue
                q += 0.08 if (x + y) & 1 else -0.08
                px[x, y] = _rgba(ROJO[1] if q < .3 else ROJO[2] if q < .62 else ROJO[3])
        for a in (0.2, 1.3, 2.6, 3.5, 4.4, 5.6):              # brasas que salen
            r = 15 + rnd.uniform(-0.5, 0.8)
            _put(px, W, W, c - .5 + r * _m.cos(a), c - .5 + r * _m.sin(a), ROJO[1])
        _contorno_de(im, ROJO[5])
        return im
    # f == 3: humo que se va (tramado, sin contorno) y brasas sueltas
    for (a, r, R) in ((0.3, 11, 3.6), (1.35, 12, 3.2), (2.2, 10.5, 3.8), (3.2, 12.5, 3.0), (4.1, 11, 3.6), (5.15, 12.2, 3.2), (0.9, 6, 2.6), (3.8, 6.5, 2.4)):
        bx, by = c + r * _m.cos(a), c + r * _m.sin(a) * 0.95
        for y in range(int(by - R) - 1, int(by + R) + 2):
            for x in range(int(bx - R) - 1, int(bx + R) + 2):
                d = _m.hypot(x + .5 - bx, y + .5 - by)
                if d > R or not (0 <= x < W and 0 <= y < W): continue
                arriba = (y + .5 - by) < -R * 0.3
                if (x + y) & 1: continue                      # la mitad de los pixeles: se está apagando
                px[x, y] = _rgba(ROJO[3] if arriba else ROJO[4])
    for (x, y) in ((5, 9), (26, 7), (28, 20), (8, 26), (17, 3), (20, 29), (3, 17)):
        px[x, y] = _rgba(ROJO[2])
    return im


def purpura(f):
    """Púrpura: 40x40, esfera violeta enorme con remolino rojo/azul en el borde y relámpagos."""
    W = 40; im = _lienzo(W, W); px = im.load(); c = W / 2
    import random
    rnd = random.Random(31 + f)
    # estela de remolino: arcos rojo y azul que giran
    for k, ramp in ((0, AZUL), (1, ROJO)):
        for t in range(26):
            a = f * 0.7 + k * _m.pi + t * 0.12
            r = 17.5 - t * 0.12
            col = ramp[1] if t < 8 else ramp[2] if t < 18 else ramp[3]
            _put(px, W, W, c - .5 + r * _m.cos(a), c - .5 + r * _m.sin(a), col)
            _put(px, W, W, c - .5 + (r - 1) * _m.cos(a), c - .5 + (r - 1) * _m.sin(a), col)
    _esfera(px, c, c, 13.5, PURP)
    # núcleo blanco que late
    nr = 4.5 + (f % 2)
    for y in range(W):
        for x in range(W):
            d = _m.hypot(x + .5 - c + 2, y + .5 - c + 2)
            if d < nr: px[x, y] = _rgba(PURP[0] if d < nr - 1.5 else PURP[1])
    # relámpagos que recorren la superficie
    for _ in range(2):
        a = rnd.random() * 6.283; r = 4 + rnd.random() * 3
        x, y = c + r * _m.cos(a), c + r * _m.sin(a)
        for s in range(7):
            a += (rnd.random() - .5) * 1.4
            x += 1.3 * _m.cos(a); y += 1.3 * _m.sin(a)
            if _m.hypot(x - c, y - c) > 13: break
            _put(px, W, W, x, y, PURP[0])
    _contorno(im)
    return im


def fragmento(f):
    """Fragmento de los Seis Ojos: 12x14, cristal celeste con un ojo dentro; 2 cuadros (brillo)."""
    t = """
.....AA.....
....AwCA....
...AwCCbA...
..AwCCCCbA..
..ACCAACbA..
.AwCAeIACbA.
.ACCAIIACbA.
.ACbbAAbbbA.
..ACbbbbbA..
..AbCbbbBA..
...AbbbBA...
....AbBA....
.....AA.....
"""
    col = {'A': '#191622', 'w': '#f2fdff', 'C': '#7ee8ff', 'b': '#3ea6ff', 'B': '#2a5fd9', 'e': '#2a5fd9', 'I': '#f2fdff'}
    if f: col = dict(col, C='#b8f4ff', e='#1f2f96')
    im = mapa(t, {k: v for k, v in col.items()})
    out = _lienzo(12, 14); out.alpha_composite(im, (0, 1 - f))
    q = out.load(); hy = 4 - f if not f else 9 - f
    for (x, y) in ((3, 4 + 4 * f), (3, 5 + 4 * f)):
        q[x, y - f] = _rgba('#ffffff')
    return out


def altar_ojo(f):
    """Altar del ojo: 28x30, pedestal de piedra con un ojo de luz celeste flotando; 2 cuadros."""
    W, H = 28, 30; im = _lienzo(W, H); px = im.load()
    g = ['#b9d4dc', '#647d93', '#435468', '#2c3646', '#1b2230']
    # pedestal
    for y in range(18, 29):
        ancho = 7 if y < 21 else 9 if y < 26 else 11
        for x in range(14 - ancho, 14 + ancho):
            sh = 1 if x < 14 - ancho + 2 else 3 if x > 14 + ancho - 3 else 2
            if y in (21, 26): sh = 3
            px[x, y] = _rgba(g[sh])
    for x in range(8, 20): px[x, 18] = _rgba(g[0])
    # runas celestes
    for x, y in ((9, 23), (13, 23), (17, 23)):
        for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
            px[x + dx, y + dy] = _rgba(AZUL[0] if (f and (x // 4) % 2) or (not f and not (x // 4) % 2) else AZUL[2])
    # ojo flotando
    oy = 9 + (2 if f else 0)
    for y in range(oy - 4, oy + 5):
        for x in range(5, 23):
            dx, dy = (x + .5 - 14) / 8.5, (y + .5 - oy) / 4.2
            if abs(dy) <= (1 - dx * dx) * 1.05 and abs(dx) < 1:
                px[x, y] = _rgba(AZUL[0] if abs(dy) < .35 else AZUL[1])
    for y in range(oy - 3, oy + 4):
        for x in range(10, 18):
            d = _m.hypot(x + .5 - 14, y + .5 - oy)
            if d < 3.4: px[x, y] = _rgba(AZUL[3] if d > 2.2 else AZUL[4] if d > 1 else AZUL[5])
    px[13, oy - 2] = _rgba(AZUL[0]); px[12, oy - 1] = _rgba(AZUL[0])
    # chispas
    for x, y in ((4, 4 + f), (23, 6 - f), (6, 15), (21, 14 + f)):
        px[x, y] = _rgba(AZUL[1])
    _contorno(im)
    return im


def estrellas_vacio():
    """Fondo del Vacío infinito: 96x96 que se repite. Negro-azul con nebulosa en trama y estrellas."""
    import random
    W = 96; im = Image.new('RGBA', (W, W), _rgba('#07061a')); px = im.load(); rnd = random.Random(11)
    neb = ['#0e0c2e', '#1a1748', '#2b2366', '#43307f']
    for y in range(W):
        for x in range(W):
            v = (_m.sin(x * 0.131 + _m.sin(y * 0.07) * 2.2) + _m.sin(y * 0.093 + _m.cos(x * 0.05) * 1.7)
                 + _m.sin((x + y) * 0.065)) / 3
            v = v * 2.2 + 1.2 + (0.3 if (x + y) & 1 else -0.3)
            i = int(v)
            if i >= 1: px[x, y] = _rgba(neb[min(3, i - 1)])
    for _ in range(70):
        x, y = rnd.randrange(W), rnd.randrange(W); px[x, y] = _rgba(rnd.choice(['#ffffff', '#b8f4ff', '#cc84ff', '#7ee8ff']))
    for _ in range(6):
        x, y = rnd.randrange(2, W - 2), rnd.randrange(2, W - 2)
        px[x, y] = _rgba('#ffffff')
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): px[x + dx, y + dy] = _rgba('#7ee8ff')
    return im


# ===== Vacío infinito: escenas en destello, ojo, garabatos y Azul reverso
def _nivel(v, x, y, n):
    """v en 0..1 -> índice 0..n-1 con trama ordenada 2x2 (sin semitransparencias)."""
    b = ((0, 2), (3, 1))[y & 1][x & 1] / 4 - 0.375
    return max(0, min(n - 1, int(v * n + b)))


def _banda(v, x, y, n, ancho=0.22):
    """Como _nivel pero con bandas duras: solo tramado en una orilla angosta entre dos tonos."""
    f = max(0.0, min(n - 1e-6, v * n)); i = int(f); r = f - i
    if r > 1 - ancho and i < n - 1 and (x + y) & 1:
        return i + 1
    return i


def vacio_escena(k):
    """5 escenas de 270x480 que pasan en destello: 0 río, 1 galaxia, 2 estrellas, 3 ciudad de noche, 4 agua con luz."""
    import random
    W, H = 270, 480
    im = Image.new('RGBA', (W, H), (0, 0, 0, 255)); px = im.load(); rnd = random.Random(100 + k)
    if k == 0:   # río de noche visto desde arriba, en perspectiva
        R = ['#081226', '#10234a', '#1d3f78', '#3a6fb0', '#7ec0e8', '#e8fbff']
        T = ['#0b0f14', '#142219', '#1f3626', '#2f5236']
        for y in range(H):
            p = y / H
            cx = W / 2 + _m.sin(p * 5.5) * 50 * p
            ancho = 18 + p * 150
            for x in range(W):
                d = abs(x - cx)
                if d < ancho:
                    v = 0.3 + 0.3 * p - 0.25 * (d / ancho) ** 2
                    px[x, y] = _rgba(R[_banda(v, x, y, 4)])
                else:
                    v = 0.2 + 0.25 * _m.sin(x * 0.05 + y * 0.02) + 0.3 * p
                    px[x, y] = _rgba(T[_nivel(v, x, y, 4)])
            for off, hueco in ((-0.45, 37), (0.05, 53), (0.5, 29)):   # reflejos largos que siguen la curva
                if (y + int(off * 100)) % hueco < hueco - 9:
                    xx = int(cx + off * ancho)
                    for i in range(2 + int(p * 2)):
                        if 0 <= xx + i < W: px[xx + i, y] = _rgba(R[5] if i < 1 + int(p * 2) else R[4])
    elif k == 1:  # galaxia espiral morada y rosa
        G = ['#05040f', '#2a1450', '#7a2f9a', '#e070c8', '#fff0fa']
        cx, cy = W / 2, H / 2
        for y in range(H):
            for x in range(W):
                dx, dy = (x - cx) / 120, (y - cy) / 120
                r = _m.hypot(dx, dy) + 1e-6; a = _m.atan2(dy, dx)
                brazo = (_m.cos(2 * (a - 2.6 * _m.log(r + .05))) + 1) / 2
                v = (brazo ** 3) * _m.exp(-r * 1.6) * 1.3 + _m.exp(-r * 7) * 1.1
                px[x, y] = _rgba(G[_banda(min(.99, v * 1.1), x, y, 5)])
        for _ in range(260):
            x, y = rnd.randrange(W), rnd.randrange(H); px[x, y] = _rgba(rnd.choice(['#ffffff', '#f08fd0', '#7ee8ff']))
    elif k == 2:  # estrellas que pasan rápido (túnel)
        S = ['#7ee8ff', '#ffffff', '#cc84ff', '#fff1a0']
        cx, cy = W / 2, H / 2
        for y in range(H):
            for x in range(W):
                px[x, y] = _rgba('#03030a' if (x * 7 + y * 13) % 97 else '#0c0b24')
        for _ in range(240):
            a = rnd.random() * 6.283; r0 = 8 + rnd.random() * 200; ln = 4 + r0 * 0.25
            c = rnd.choice(S)
            for t in range(int(ln)):
                r = r0 + t
                x, y = int(cx + r * _m.cos(a)), int(cy + r * _m.sin(a) * 1.4)
                if 0 <= x < W and 0 <= y < H: px[x, y] = _rgba(c if t > ln * .4 else '#3ea6ff')
    elif k == 3:  # ciudad de noche: edificios con ventanas
        C = ['#0a0a1c', '#13132e', '#1e1d40', '#2c2a55']
        for y in range(H):
            v = y / H
            for x in range(W):
                px[x, y] = _rgba(['#1a1040', '#24145a', '#3a1c6e', '#552a7a'][_nivel(v * .9, x, y, 4)])
        x = -6
        while x < W:
            w = rnd.randint(22, 48); h = rnd.randint(150, 400); top = H - h; col = rnd.randrange(4)
            for yy in range(top, H):
                for xx in range(max(0, x), min(W, x + w)):
                    px[xx, yy] = _rgba(C[col] if xx > x + 2 else C[min(3, col + 1)])
            for yy in range(top + 6, H - 4, 7):
                for xx in range(x + 4, x + w - 3, 5):
                    if 0 <= xx < W - 1 and rnd.random() < 0.55:
                        c = rnd.choice(['#fcc03a', '#fff1a0', '#7ee8ff', '#f08fd0'])
                        px[xx, yy] = _rgba(c); px[xx + 1, yy] = _rgba(c); px[xx, yy + 1] = _rgba(c); px[xx + 1, yy + 1] = _rgba(c)
            for xx in range(max(0, x), min(W, x + w)): px[xx, top] = _rgba('#191622')
            x += w + rnd.randint(1, 6)
    else:  # agua con luz: ondas cáusticas celestes
        A = ['#03142a', '#0c4d80', '#3ea6ff', '#f2fdff']
        for y in range(H):
            for x in range(W):
                u, v = x * 0.045, y * 0.045
                c = abs(_m.sin(u + _m.sin(v * 1.3) * 1.6)) * abs(_m.sin(v + _m.sin(u * 1.1) * 1.4))
                c = 1 - c ** 0.6
                val = 0.15 + c * 0.95 * (0.7 + 0.3 * _m.sin(y * 0.01))
                px[x, y] = _rgba(A[_banda(min(.99, val), x, y, 4)])
    return im


def vacio_ojo(f):
    """El ojo enorme del Vacío infinito: 120x64. 0 cerrado (raya), 1 abriéndose, 2 abierto, 3 abierto con brillo."""
    W, H = 120, 64; im = _lienzo(W, H); px = im.load(); cx, cy = W / 2, H / 2
    abre = [0.13, 0.45, 1.0, 1.0][f]
    I = ['#f2fdff', '#b8f4ff', '#7ee8ff', '#3ea6ff', '#2a5fd9', '#1f2f96', '#14164f', '#07061a']
    for y in range(H):
        for x in range(W):
            dx = (x + .5 - cx) / 56
            if abs(dx) >= 1: continue
            alto = (1 - dx * dx) * 28 * abs(abre)
            dy = y + .5 - cy
            if abs(dy) > max(alto, 0.6): continue
            # blanco del ojo con sombra arriba
            px[x, y] = _rgba(I[0] if dy > -alto * .55 else I[1])
            if abre > .3:
                r = _m.hypot(x + .5 - cx, (y + .5 - cy))
                if r < 24:
                    q = r / 24
                    ang = _m.atan2(y - cy, x - cx)
                    rayo = 0.08 * _m.sin(ang * 14)
                    px[x, y] = _rgba(I[min(5, 1 + int((q + rayo) * 3.6))] if q > .32 else I[7])
                    if q > .9: px[x, y] = _rgba(I[4])
    if abre > .3:
        for (x, y) in ((50, 22), (51, 22), (50, 23), (51, 23), (52, 22), (49, 24), (66, 38), (67, 38)):
            px[x, y] = _rgba('#ffffff')
        if f == 3:
            for i in range(-6, 7):   # estrella de brillo de 4 puntas, más gruesa al centro
                pts = [(50 + i, 23), (51, 23 + i)]
                if abs(i) < 3: pts += [(50 + i, 22), (50 + i, 24), (50, 23 + i), (52, 23 + i)]
                for (x, y) in pts:
                    px[x, y] = _rgba('#ffffff' if abs(i) < 4 else I[1])
    if f == 0:   # brillo en la raya: el ojo está por abrir
        for x in range(46, 75):
            px[x, int(cy)] = _rgba('#ffffff' if 54 < x < 66 else I[2])
    # pestañas / contorno del párpado
    _contorno(im)
    if abre > .3:
        for x in range(8, 112, 7):
            dx = (x + .5 - cx) / 56; alto = (1 - dx * dx) * 28 * abre
            if alto < 2: continue
            y = _m.ceil(cy - alto - .5) - 1
            for t in range(3):
                if 0 <= y - t < H: px[x - t // 2 if dx < 0 else x + t // 2, y - t] = _rgba('#191622')
    return im


def vacio_garabato(k):
    """Letras y garabatos blancos (la información infinita) que salen de las cabezas: 9x9, 6 dibujos."""
    t = [
        ['.WWWWW...', 'W.....W..', 'W.WWW.W..', 'W.W.W.W..', 'W.W...W..', 'W.WWWWW..', 'W........'],
        ['W.....W..', '.W...W.W.', '..W.W...W', '...W.....', '..W.W....', '.W...W...', 'W.....WW.'],
        ['.WW...WW.', 'W..W.W..W', '....W....', '.........', '.WW...WW.', 'W..W.W..W', '....W....'],
        ['..WWW....', '.W...W...', '.W..WWWW.', '..WWW..W.', '....W..W.', '....WWW..', '.........'],
        ['WWWW.....', '...W.WWW.', '..W..W.W.', '.W...W...', '.WWWWW...', '.....W...', '.....WWWW'],
        ['WW....WW.', '..W..W...', '...WW....', '..W..W...', 'WW....WW.', '.........', '.WWWWWWW.'],
    ][k]
    im = _lienzo(9, 9); px = im.load()
    for y, fila in enumerate(t):
        for x, c in enumerate(fila):
            if c == 'W': px[x, y] = _rgba('#ffffff')
    _contorno(im)
    return im


def azul_reverso(f):
    """Azul reverso: 32x32, el doble, más oscuro, 3 anillos girando y estrellitas.
    Pulido: los anillos ya no cambian de forma entre cuadros (antes temblaban y parecía un átomo):
    su mitad de atrás va oscura y detrás de la bola, la de adelante clara y encima, y en cada anillo
    corre una cabeza de luz (90° por cuadro) que dice hacia dónde gira. El remolino de trazos lo pinta goyo.js."""
    W = 32; im = _lienzo(W, W); px = im.load(); c = W / 2
    D = ['#b8f4ff', '#3ea6ff', '#2a5fd9', '#1f2f96', '#14164f', '#07061a']
    anillos = ((14, 4.5, 0.35), (13, 5.5, 1.45), (14.5, 4.0, 2.55))
    def punto(rx, ry, rot, a):
        x0, y0 = rx * _m.cos(a), ry * _m.sin(a)
        return c - .5 + x0 * _m.cos(rot) - y0 * _m.sin(rot), c - .5 + x0 * _m.sin(rot) + y0 * _m.cos(rot)
    N = 90
    for (rx, ry, rot) in anillos:                              # mitad de atrás (sin(a) < 0): oscura, debajo de la bola
        for t in range(N):
            a = t / N * 2 * _m.pi
            if _m.sin(a) < 0:
                x, y = punto(rx, ry, rot, a); _put(px, W, W, x, y, D[3])
    _esfera(px, c, c, 8.5, [D[1], D[1], D[2], D[3], D[4]])
    for y in range(W):
        for x in range(W):
            d = _m.hypot(x + .5 - c, y + .5 - c)
            if d < 4.2: px[x, y] = _rgba(D[5])
            elif d < 5.0 and (x + y) & 1: px[x, y] = _rgba(D[4])
    for k, (rx, ry, rot) in enumerate(anillos):                # mitad de adelante, clara, con la cabeza de luz
        cab = (f * _m.pi / 2 + k * 2.1) % (2 * _m.pi)
        for t in range(N):
            a = t / N * 2 * _m.pi
            if _m.sin(a) < 0: continue
            atras = (cab - a) % (2 * _m.pi)                    # qué tan lejos va detrás de la cabeza
            col = '#ffffff' if atras < 0.4 else D[0] if atras < 1.3 else D[1]
            x, y = punto(rx, ry, rot, a); _put(px, W, W, x, y, col)
        if _m.sin(cab) < 0:                                    # si la cabeza va por detrás, se ve tenue
            x, y = punto(rx, ry, rot, cab); _put(px, W, W, x, y, D[2])
    for i2, (x, y) in enumerate(((4, 6), (27, 4), (29, 25), (3, 26))):
        if (i2 + f) % 2:
            _put(px, W, W, x, y, '#ffffff')
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): _put(px, W, W, x + dx, y + dy, '#7ee8ff')
        else:
            _put(px, W, W, x, y, '#7ee8ff')
    _contorno(im)
    return im


def tira(cuadros):
    w = sum(c.width for c in cuadros)
    h = max(c.height for c in cuadros)
    t = Image.new('RGBA', (w, h))
    x = 0
    for c in cuadros:
        t.alpha_composite(c, (x, h - c.height))
        x += c.width
    return t


def _relleno(w, h, color, n=1, forma='circulo'):
    """Provisional (se reemplaza con el dibujo final, mismo tamaño): figura plana con contorno."""
    cuadros = []
    for i in range(n):
        im = Image.new('RGBA', (w, h))
        d = ImageDraw.Draw(im)
        m = i % 2
        if forma == 'circulo':
            d.ellipse((m, m, w - 1 - m, h - 1 - m), fill=_hex(color), outline=_hex('#191622'))
        else:
            d.rectangle((0, m, w - 1, h - 1), fill=_hex(color), outline=_hex('#191622'))
        cuadros.append(im)
    return tira(cuadros)


# ===== Botones e íconos de Goyo (mismo estilo que los de Itadori: aro de color, relleno oscuro, dibujo claro)
_BCOL = {'o': '#191622', 'w': '#ffffff', 'c': '#bff4ff', 'C': '#7ee8ff', 'b': '#3ea6ff', 'B': '#2a5fd9', 'n': '#1f2f96',
         'r': '#ff3b4e', 'R': '#c8142f', 'p': '#cc84ff', 'P': '#9446e0', 'm': '#5b22a3', 'y': '#fff1a0',
         'F': '#fcd2a3', 'E': '#e79877', 'g': '#7dffb0', 'G': '#2fbf6b', 'k': '#07061a'}


def _boton_goyo(tam, aro_c, fondo, icono, gris, extra=None):
    im = _lienzo(tam, tam); px = im.load(); r = tam / 2
    grueso = 1.3 if tam <= 28 else 2.2
    for y in range(tam):
        for x in range(tam):
            d = _m.hypot(x + .5 - r, y + .5 - r)
            if d > r: continue
            px[x, y] = _rgba('#191622' if d > r - 1.2 else ('#6a6878' if gris else aro_c) if d > r - 1.2 - grueso
                             else ('#46445a' if gris else fondo))
    if extra and not gris: extra(px, tam)
    filas = icono.strip('\n').split('\n'); h = len(filas); w = max(len(f) for f in filas)
    x0, y0 = (tam - w) // 2, (tam - h) // 2
    for yy, f in enumerate(filas):
        for xx, ch in enumerate(f):
            if ch == '.': continue
            col = _BCOL[ch]
            if gris:
                c = _rgba(col); lum = (c[0] * 3 + c[1] * 6 + c[2]) / 10
                col = '#191622' if ch == 'o' else '#a8a6b8' if lum > 150 else '#7a7890'
            px[x0 + xx, y0 + yy] = _rgba(col)
    return im


def _tira2(a, b):
    im = Image.new('RGBA', (a.width * 2, a.height)); im.alpha_composite(a, (0, 0)); im.alpha_composite(b, (a.width, 0))
    return im


def _curva_icono(tipo):
    """Dibuja una curva gruesa (espiral o ∞) en un mapa de letras con contorno 'o'."""
    W, H = (13, 13) if tipo == "espiral" else (17, 10)
    g = [['.'] * W for _ in range(H)]
    n = 400
    for i in range(n):
        t = i / n
        if tipo == "espiral":
            a = t * 3.3 * _m.pi; r = 0.8 + t * 5.0
            x, y = 6 + r * _m.cos(a), 6 + r * _m.sin(a); c = 'w' if t < .3 else 'C' if t < .65 else 'b'
        else:
            a = t * 2 * _m.pi; d = 1 + _m.sin(a) ** 2
            x, y = 8 + 6.8 * _m.cos(a) / d, 4 + 5.6 * _m.sin(a) * _m.cos(a) / d; c = 'C'
        xi, yi = int(round(x)), int(round(y))
        if 0 <= xi < W and 0 <= yi < H: g[yi][xi] = c
        if tipo == "infinito" and 0 <= xi < W and yi + 1 < H and g[yi + 1][xi] == '.': g[yi + 1][xi] = 'b'
    if tipo == "infinito":
        for (xx, yy) in ((8, 4), (8, 5), (7, 4), (9, 5)): g[yy][xx] = 'w'
    for y in range(H):
        for x in range(W):
            if g[y][x] == '.' and any(0 <= x + dx < W and 0 <= y + dy < H and g[y + dy][x + dx] not in '.o'
                                      for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                g[y][x] = 'o'
    return '\n'.join(''.join(f) for f in g)


I_PURPURA = """
....oooooo....
..oopppppPoo..
.oppwwppppPmo.
.opwwcppppPmo.
opppwpppppPPmo
oppppppppPPPmo
opppppppPPPPmo
oPpppppPPPPmmo
oPPpppPPPPmmmo
.oPPPPPPPmmmo.
.ommPPPmmmmmo.
..oommmmmmoo..
....oooooo....
"""

I_DEDOS = """
..oo.....oo...
.oFFo...oFEo..
.oFFo...oFEo..
.oFEFo.oFEo...
..oFEFoFEo....
...oFEFEo.....
....oFEo......
...oFEoFo.....
..oFEo.oFo....
.oFFEo.oFEo...
oFFFFFFFFFFo..
oFFFFFFFFFEo..
oFooooooFFEo..
oFFFFFFFFFEo..
oEFFFFFFFFEo..
.oEFFFFFFEo...
..oFFFFFEo....
..oFFFFFEo....
..oooooooo....
"""

I_OJO_VACIO = """
......oooooooo......
....oowwwwwwwwoo....
..oowwwccccccwwwoo..
.owwwccbbbbbbccwwwo.
owwwcbbBBkkBBbbcwwwo
owwcbbBBkkkkBBbbcwwo
owwcbbBkkwkkkBbbcwwo
owwwcbbBBkkkBBbcwwwo
.owwwccbbbbbbccwwwo.
..oowwwccccccwwwoo..
....oowwwwwwwwoo....
......oooooooo......
"""

I_TELE = """
..b.b...........ooo..
.b.b.b.........owwwo.
..b.b..........owwwo.
...b............owo..
..b.b..........owwwo.
.b.b.b.cc.ccc.owwwwwo
b.b.b.b.......owwwwwo
.b.b.b.ccc.cc.owowowo
..b.b..........owwwo.
..b.b..cc.ccc..owowo.
..b.b..........owowo.
..b.b..........oo.oo.
"""

I_RELAMPAGO = """
......ooo.
.....oyyo.
....oyyo..
...oyyo...
..oyyyyoo.
..oowyyyo.
....oyyo..
...oyyo...
..oyyo....
..oyo.....
..oo......
"""

I_PATADA = """
...........oo......
..........owwo..y..
.........owwwoo...y
........obwwwwwo...
.......obBwwwwwoyy.
......obBBowwwwo...
.....obBBo.oooo...y
....obBBo.......y..
...obBBo...........
..obBBo..cc........
.obBBo.............
obBBo..cc..........
oBBo...............
ooo................
"""

I_AZUL_MAX = _curva_icono("espiral")

I_INVERSA = """
....ooo....
....owo....
....owo....
.oooowoooo.
.owwwwwwwo.
.oooowoooo.
....owo..o.
....owo.ogo
....ooo..o.
"""

I_INFINITO = _curva_icono("infinito")


def _estrellitas(px, tam):
    for (x, y) in ((tam * .28, tam * .3), (tam * .72, tam * .26), (tam * .7, tam * .74), (tam * .3, tam * .72), (tam * .5, tam * .2)):
        px[int(x), int(y)] = _rgba('#ffffff')


def botones_goyo():
    h = {}
    h['boton-purpura.png'] = _tira2(_boton_goyo(30, '#cc84ff', '#2a1150', I_PURPURA, False),
                                    _boton_goyo(30, '#cc84ff', '#2a1150', I_PURPURA, True))
    h['boton-dominio-goyo.png'] = _tira2(_boton_goyo(36, '#7ee8ff', '#14164f', I_DEDOS, False),
                                         _boton_goyo(36, '#7ee8ff', '#14164f', I_DEDOS, True))
    h['boton-vacio-infinito.png'] = _tira2(_boton_goyo(36, '#f2fdff', '#07061a', I_OJO_VACIO, False, _estrellitas),
                                           _boton_goyo(36, '#f2fdff', '#07061a', I_OJO_VACIO, True))
    h['boton-tele.png'] = _tira2(_boton_goyo(28, '#7ee8ff', '#1f2f96', I_TELE, False),
                                 _boton_goyo(28, '#7ee8ff', '#1f2f96', I_TELE, True))
    for n, ic, a, f in (('relampago', I_RELAMPAGO, '#fcc03a', '#3a2a10'), ('patada-infinito', I_PATADA, '#7ee8ff', '#1f2f96'),
                        ('azul-maximo', I_AZUL_MAX, '#3ea6ff', '#14164f'), ('inversa', I_INVERSA, '#7dffb0', '#14402a')):
        h['boton-' + n + '.png'] = _tira2(_boton_goyo(24, a, f, ic, False), _boton_goyo(24, a, f, ic, True))
    h['mejora-infinito.png'] = _boton_goyo(24, '#7ee8ff', '#14164f', I_INFINITO, False)
    return h



# ---------------- Yogo nuevo: calcado del dibujo del dueño (assets/referencia/yogo-boceto.png) ----------------
# El boceto (20×23) se agrandó ×2 suavizando orillas y se le afinaron ojo, dientes y lava a mano.
YOGO_COL = {'A':'#171320','r':'#e64928','o':'#fc6a20','y':'#feaa39','Y':'#ffda5f','R':'#a31c2e','m':'#452a2d',
            'n':'#6d4032','p':'#c5cfc7','H':'#928f93','s':'#3d313f','t':'#ede8d7','u':'#ab9978','v':'#e0d9b8',
            'x':'#634d34','G':'#777447','w':'#774f56','Z':'#414851','z':'#292a36','W':'#fff6d8','F':'#fff1a0'}
YOGO_MAPA = [
    "...............AAAAArrAAA...............",
    ".............AAroyyrrrrorAA.............",
    ".............ArrooyYYyoorrA.............",
    "............ArrroooyYyorrrrA............",
    "............ArrrmooommrrmmmA............",
    "...........ArrrmmmoommrrmmmmA...........",
    "...........ArrrmmmrrnmmrrrmmA...........",
    ".........AAArmmmmmrnnnnmrrmmAAA.........",
    ".........AmmmmmmmnnnnnnnrrnnnnA.........",
    "........AmmmmmmmnnnnnnnnrrnnnnnA........",
    "........AHHmmmmpnnnnppnnnnppnnnA........",
    ".......AAAHHmppnpnnppppnnppppnAAA.......",
    ".......AAAHHppnnnpppppppppHHppHHA.......",
    ".....AAAAAHHppnnppppppppppHHpppHHAA.....",
    ".....AnnppHHppppppHHooooooHHpppHHHA.....",
    "....AnnnppHHpppppHoorRRRRrooHpppHHHA....",
    "....AnnnppppppppHHyrRAAWRRryHHppHHHA....",
    "....AnnnppppppppHHyrRAAARRryHHppHHHA....",
    "....AnnnppHHpppppHYyyrRRryyYHpppHHHA....",
    ".....AnnppHHppppppHYYYYYYYYHppppHHA.....",
    ".....AAnpHHHppppppppppppppppppppAAA.....",
    ".......AAAAHHpppssssssssssssspppA.......",
    "..........AHHpppsttsttsttsttsppAA.......",
    "..........AuAHppsttsttsttsttspA.........",
    ".........AuuAHpAHssssssssssspA..........",
    "........AuuuAAAAHHppssppsspAuA..........",
    "........AuuuvvvAAHppssppsspAuuA.........",
    ".......AAAuuvvvvvAAAAAAAAAAAuuuA........",
    ".......AxxxxmmuvvvvvZZzzvvvvxxxA........",
    "......AxxxxxmmuuvvvvZZzzvvvvxxxA........",
    "......AxxxyyGGGGmmxxAAAAxxmmGGGGA.......",
    ".....ApAAxyyGGGmGmxxAAAAxxmmGGGGAAA.....",
    ".....AppAxxxGGmmmGGGAAAAGGyyxxxGppA.....",
    "....ApppAAAxGGmmGGGAAAAAGGGyxAAApppA....",
    "....ApppHHAAGGGGGGGGAzzzAGGGGAHHpppA....",
    ".....AppHHAAAAAGGGAAzzzzzGGGGAHHppA.....",
    ".....AApHAAAzzAGGAZZZZZZzAGAAAAHpAA.....",
    ".......AAAAAzzAAAZZZZZZZZzAAAAAAA.......",
    ".........AAAzzZZZZZZZAzZZZZAAAA.........",
    "..........AzzzzZZZZAAAAzZZZZZA..........",
    "..........AzzzzzAZA..AzzzzzzzA..........",
    ".........AnAzzzzzA....AzzzzzAnA.........",
    ".........AnnnnmmmA....AmmmnnnnA.........",
    "........AnnnnnmAAA....AAAmnnnnnA........",
    "........AAnnnnmAAA....AAAmnnnnAA........",
    ".........AAAAAAAA......AAAAAAAA.........",
]

_FLAMA = ["...r...", "..rr...", "..ror..", ".royor.", ".oyYyo.", "royFYyr", ".oyFYo.", "..yYy.."]
_FLAMA_CH = ["..r..", ".ror.", "royor", ".yFy.", "..Y.."]

def _yogo_g():
    return [list('.' * 40) for _ in range(8)] + [list(r) for r in YOGO_MAPA]   # lienzo 40×54, mapa en filas 8..53

def _pon(g, x, y, dibujo, solo_vacio=False):
    for j, fila in enumerate(dibujo):
        for i, c in enumerate(fila):
            X, Y = x + i, y + j
            if c != '.' and 0 <= X < 40 and 0 <= Y < 54 and (not solo_vacio or g[Y][X] == '.'):
                g[Y][X] = c

def _contornea(g):
    """Pone contorno a lo que quedó sin él (después de mover piezas)."""
    v = [r[:] for r in g]
    for y in range(54):
        for x in range(40):
            if g[y][x] != '.': continue
            for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)):
                X, Y = x + dx, y + dy
                if 0 <= X < 40 and 0 <= Y < 54 and g[Y][X] not in '.A' and g[Y][X] not in 'roYyF':
                    v[y][x] = 'A'; break
    return v

def _erupcion(g, alto):
    """Lava que brota del cráter (centro x≈20, borde en fila 8)."""
    chorros = [(19, alto), (21, alto - 1), (17, alto // 2), (23, alto // 2 + 1)]
    for x, h in chorros:
        for k in range(h):
            y = 8 - k
            if y < 0: break
            g[y][x] = 'Y' if k < 2 else ('o' if k % 3 else 'r')
            if k < h - 2 and x + 1 < 40: g[y][x + 1] = 'y' if k < 3 else 'r'
    for x, y in ((15, 8 - alto), (25, 8 - alto + 1), (13, 6 - alto // 2), (27, 5 - alto // 2)):
        if 0 <= y < 54: g[y][x] = 'o'

def _baja(g, n, desde=0, hasta=49):
    """Baja n filas el cuerpo (filas desde..hasta) sin mover los pies."""
    seg = g[desde:hasta + 1]
    g[desde:hasta + 1] = [list('.' * 40) for _ in range(n)] + seg[:len(seg) - n]

def _pierna(g, lado, sube):
    """Levanta un pie: la pierna se acorta (rodilla doblada)."""
    xs = range(0, 20) if lado == 0 else range(20, 40)
    filas = [[g[y][x] for x in xs] for y in range(47, 54)]           # filas del mapa 39..45
    nuevas = filas[sube:] + [['.'] * 20 for _ in range(sube)]
    for j, y in enumerate(range(47, 54)):
        for i, x in enumerate(xs): g[y][x] = nuevas[j][i]

def _brazo_lanza(g):
    """Brazo derecho estirado hacia adelante 3 px, con bola de fuego en la mano."""
    for y in range(38, 46):
        f = g[y]; ext = [f[28] if f[28] != 'A' else 'G'] * 3
        if y in (38, 45): ext = ['A'] * 3
        g[y] = f[:29] + ext + f[29:37]
        g[y] = (g[y] + ['.'] * 40)[:40]
    _pon(g, 33, 34, _FLAMA)

def _manos_juntas(g):
    for (x0, x1) in ((4, 10), (30, 37)):
        for y in range(38, 46):
            for x in range(x0, x1):
                if g[y][x] in 'pH': g[y][x] = '.'
    g[:] = _contornea(g)
    _pon(g, 15, 39, [".AAA..AAA.", "AppHAAHppA", "AppHppHppA", "ApHppppHpA", ".AHHHHHHA.", "..AAAAAA.."])
    _pon(g, 17, 34, _FLAMA_CH)
    _pon(g, 13, 36, ["o", ".", "r"]); _pon(g, 25, 35, ["r", ".", ".", "o"])

def _muerto(g, partido):
    apaga = {'r': 'n', 'o': 'x', 'y': 'x', 'Y': 'u', 'F': 'u', 'R': 'm', 'W': 'H'}
    for y in range(54):
        for x in range(40):
            if g[y][x] in apaga: g[y][x] = apaga[g[y][x]]
    for y in range(22, 28):                                   # ojo cerrado
        for x in range(17, 29): g[y][x] = 'p' if x not in (17, 28) else 'H'
    _pon(g, 18, 25, ["AAAAAAAAAA"])
    for x, y in ((14, 14), (15, 15), (15, 16), (16, 17), (16, 18), (17, 19), (30, 18), (29, 19), (29, 20), (30, 21), (31, 22), (12, 24), (12, 25), (11, 26)):
        g[y][x] = 'A'                                         # grietas
    if partido:
        # la cabeza se parte por una grieta en zigzag (no en línea recta): cada mitad cae a su lado
        corte = [21] * 5 + [20] * 3 + [19] * 2 + [20] * 4 + [21] * 3 + [22] * 2 + [21] * 3 + [20] * 4 + [19] * 4 + [20] * 4
        viejo = [[g[y][x] for x in range(40)] for y in range(34)]
        for y in range(0, 34):
            for x in range(40): g[y][x] = '.'
        for y in range(34):
            for x in range(40):
                c = viejo[y][x]
                if c == '.': continue
                if x < corte[y]:
                    if x - 1 >= 0: g[y + 3][x - 1] = c        # mitad izquierda: cae 3 y se abre 1
                elif x + 1 < 40: g[y + 1][x + 1] = c          # mitad derecha: cae 1 y se abre 1
        g[:] = _contornea(g)
        _pon(g, 2, 50, ["AA.", "pHA"]); _pon(g, 34, 51, [".AA", "AHA"]); _pon(g, 30, 49, ["A"])

def yogo_cuadro(pose):
    """Yogo 40×54 a partir del dibujo del dueño. Poses: ver YOGO_POSES (orden de la tira del juego)."""
    g = _yogo_g()
    if pose == 'quieto1':
        _baja(g, 1, 0, 49)
    elif pose == 'camina0':
        _pierna(g, 0, 2)
    elif pose == 'camina1':
        _pierna(g, 1, 2)
    elif pose == 'prepara':
        _baja(g, 2, 0, 49)
        _erupcion(g, 4)
        _pon(g, 2, 33, _FLAMA_CH); _pon(g, 31, 33, _FLAMA_CH)
    elif pose == 'lanza':
        _brazo_lanza(g)
        _erupcion(g, 3)
    elif pose == 'ruge':
        _pon(g, 16, 29, ["sttsttsttstts", "RRrRRRrRRRrRR", "RrRRrRRRrRRrR", ".sstsstsstss."])
        _erupcion(g, 8)
    elif pose == 'manos':
        _manos_juntas(g)
        _erupcion(g, 2)
    elif pose == 'muerte0':
        _muerto(g, False)
    elif pose == 'muerte1':
        _muerto(g, True)
    W, H = 40, 54
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for y in range(H):
        for x in range(W):
            c = g[y][x]
            if c != '.': im.putpixel((x, y), _hex(YOGO_COL[c]) if len(_hex(YOGO_COL[c])) == 4 else _hex(YOGO_COL[c]) + (255,))
    return im

def retrato_de(sprite, escala=4, ancho=96, alto=108):
    """Foto = el mismo muñeco del juego agrandado (cada pixel x4), sin redibujar.
    Se centra a lo ancho y se corta por abajo si no cabe (se ve de la cabeza a las piernas)."""
    bb = sprite.getbbox()
    sp = sprite.crop(bb)
    g = sp.resize((sp.width * escala, sp.height * escala), Image.NEAREST)
    out = Image.new('RGBA', (ancho, alto))
    out.alpha_composite(g.crop((0, 0, min(g.width, ancho), min(g.height, alto))), ((ancho - min(g.width, ancho)) // 2, 0))
    return out


def _heroe(n, cuadro=0):
    c = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'juego', 'arte', n)).convert('RGBA')
    return c.crop((18 * cuadro, 0, 18 * cuadro + 18, 28))


def hojas():
    g = goyo_quieto()
    y = yogo_quieto()
    return {
        'goyo.png': tira(goyo_cuadros()),
        **botones_goyo(),
        'goyo-poses.png': tira(goyo_poses()),     # 0-1 apunta, 2 carga Púrpura, 3 cruza los dedos, 4-5 teletransporte
        'yogo.png': tira([yogo_cuadro(p) for p in YOGO_POSES]),
        'retrato-goyo.png': retrato_de(goyo_poses()[3]),     # cruza los dedos (dominio)
        # provisionales, mismo tamaño que el final
        'yogo-insecto.png': tira([insecto(0), insecto(1)]),
        'yogo-bola.png': tira([bola(0), bola(1)]),
        'yogo-meteoro.png': tira([meteoro(i) for i in range(8)]),   # 8 cuadros: una vuelta
        'yogo-roca-fria.png': tira([roca_fria(i) for i in range(3)]),
        'retrato-sukuna.png': retrato_de(heroe_manos().crop((18, 0, 36, 28))),
        'retrato-itadori.png': retrato_de(_heroe('heroe.png')),
        'retrato-yogo.png': retrato_de(yogo_cuadro('quieto0'), escala=2),
        'goyo-azul.png': tira([azul(i) for i in range(4)]),
        'goyo-rojo.png': tira([rojo(i) for i in range(4)]),
        'goyo-rojo-estalla.png': tira([rojo_estalla(i) for i in range(4)]),
        'goyo-purpura.png': tira([purpura(i) for i in range(4)]),
        'goyo-fragmento.png': tira([fragmento(i) for i in range(2)]),
        'goyo-altar.png': tira([altar_ojo(i) for i in range(2)]),
        'vacio-estrellas.png': estrellas_vacio(),
        'vacio-escenas.png': tira([vacio_escena(i) for i in range(5)]),   # río, galaxia, estrellas, ciudad, agua
        'vacio-ojo.png': tira([vacio_ojo(i) for i in range(4)]),
        'vacio-garabatos.png': tira([vacio_garabato(i) for i in range(6)]),
        'goyo-azul-reverso.png': tira([azul_reverso(i) for i in range(4)]),
        'heroe-manos.png': heroe_manos().crop((0, 0, 18, 28)),         # seña del dominio (Santuario rápido)
        'heroe-forma-manos.png': heroe_manos().crop((18, 0, 36, 28)),
    }


if __name__ == '__main__':
    for k, v in hojas().items():
        print(k, v.size)
