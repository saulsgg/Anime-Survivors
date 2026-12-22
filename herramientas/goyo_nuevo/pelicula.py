"""Goyo en accion sobre la calle del juego (pantalla de celular): fotos fijas, video corto y hojas.
Uso: python3 pelicula.py   (deja todo en assets/demos/goyo-movimientos/)"""
import math
import os
import random
import subprocess
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import goyo
import poderes as P
import poderes2 as Q
from motor import rgb
from retrato import retrato

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(AQUI + '/../..')
SAL = RAIZ + '/assets/demos/goyo-movimientos'
os.makedirs(SAL, exist_ok=True)
cel = Image.open(AQUI + '/fondo-cel.png').convert('RGBA')
cel.paste(cel.crop((100, 336, 150, 350)), (112, 317))
TAM = cel.size
ENE = {n: Image.open(f'{RAIZ}/juego/arte/enemigo-{n}.png').convert('RGBA') for n in ('masa', 'mosca', 'flaco', 'bestia')}
ANC = dict(masa=24, mosca=22, flaco=20, bestia=28)
cache = {}


def pw(fn, f, n, base):
    """poder a otro tamano (se vuelve a muestrear a pixel nativo)"""
    k = (fn.__name__, f, n)
    if k not in cache:
        im = fn(f, base)
        cache[k] = im if n == base else im.resize((n, n), 0)
    return cache[k]


def pega(e, im, x, y):
    x, y = int(round(x - im.width / 2)), int(round(y - im.height / 2))
    sx, sy = max(0, -x), max(0, -y)
    if sx < im.width and sy < im.height and x < e.width and y < e.height:
        e.alpha_composite(im, (max(0, x), max(0, y)), (sx, sy))


def ene(e, nom, x, y, i, esp=False, giro=0):
    w = ANC[nom]
    im = ENE[nom]
    i %= im.width // w
    im = im.crop((i * w, 0, i * w + w, im.height))
    if esp:
        im = im.transpose(0)
    if giro:
        im = im.transpose((None, 4, 3, 2)[giro % 4] or 0) if giro % 4 else im
    pega(e, im, x, y - im.height / 2)


def heroe(e, n, i, x, y, esp=False, sombra=True):
    x, y = int(round(x)), int(round(y))
    if sombra:
        ImageDraw.Draw(e).ellipse([x - 9, y - 2, x + 9, y + 2], fill=(12, 12, 18, 255))
    im = goyo.dibuja(n, i)
    cx = goyo.CX
    if esp:
        im, cx = im.transpose(0), goyo.W - 1 - goyo.CX
    e.alpha_composite(im, (x - cx, y - goyo.PISO - 1))
    d = ImageDraw.Draw(e)
    if n != 'tele' or i in (0, 6):
        d.rectangle([x - 10, y + 5, x + 9, y + 7], fill=(20, 8, 14, 255))
        d.rectangle([x - 9, y + 6, x + 8, y + 6], fill=(216, 48, 64, 255))


def jalon(e, cx, cy, f):
    d, rnd = ImageDraw.Draw(e), random.Random(8)
    for j in range(15):
        an, u = rnd.random() * 2 * math.pi, (rnd.random() + f / 12) % 1
        r, l = 104 - 40 * u, 9 + 9 * u
        g = lambda q: an - 2.0 * math.log((r + q) / r)
        d.line([(cx + math.cos(g(q)) * (r + q), cy + math.sin(g(q)) * (r + q)) for q in (0, l / 3, l * 2 / 3, l)], fill=rgb('#1c62e0' if j % 3 else '#3aa0ff') + (255,), width=2)


def tinte(e, col, k):
    """la calle entera se tine un instante (golpe de luz)"""
    a = np.array(e)
    a[:, :, :3] = (a[:, :, :3] * (1 - k) + np.array(rgb(col)) * k).astype(np.uint8)
    return Image.fromarray(a)


PISO_G = (135, 400)
tomas = []


def toma(pinta, foto=None, mov=(0, 0)):
    tomas.append((pinta, foto, mov, i))


def hace(k):
    """pinta la toma k (se reparten entre los procesadores)"""
    global i
    pinta, foto, mov, i = tomas[k]
    e = cel.copy()
    r = pinta(e)
    e = r or e
    if mov != (0, 0):
        b = Image.new('RGBA', TAM, (24, 26, 34, 255))
        b.paste(e, mov)
        e = b
    return e.convert('RGB')


# --- 1 camina: derecha, sube de espaldas, se para
n = 0
for i in range(26):
    toma(lambda e: heroe(e, 'camina', i % 8, 40 + i * 2.6, 470), 'camina' if i == 13 else None)
for i in range(20):
    toma(lambda e: heroe(e, 'camina-espalda', i % 8, 107.6 + i * .3, 470 - i * 2.4), 'espalda' if i == 10 else None)
for i in range(12):
    toma(lambda e: heroe(e, 'camina', i % 8, 113.6 + i * 1.8, 422 - i * 1.8))
GX, GY = 135, 400
for i in range(8):
    toma(lambda e: heroe(e, 'quieto', i // 2 % 6, GX, GY))

# --- 2 ROJO: apunta, crece en la punta del dedo, sale y truena
grupo = [('bestia', 196, 262, 1), ('masa', 224, 300, 1), ('flaco', 172, 296, 1), ('mosca', 214, 226, 1)]
BX, BY = 200, 268


def grupo_en(e, i, lejos=0, giro=0):
    for j, (nm, x, y, s) in enumerate(grupo):
        an = math.atan2(y - BY - 6, x - BX + 3)
        ene(e, nm, x + math.cos(an) * lejos, y + math.sin(an) * lejos, i // 2 + j, s, giro)


for i in range(16):
    def p(e):
        grupo_en(e, i)
        g = [0, 0, 1, 1, 2, 2, 1, 1, 2, 2, 1, 2, 3, 3, 4, 5][i]
        heroe(e, 'rojo', g, GX, GY)
        if 2 <= i < 13:
            m = goyo.manos('rojo', g)['lejos']
            pega(e, pw(Q.rojo, i % 12, 14 + 3 * i, 30 if i < 7 else 96), GX + m[0] + (2 if i == 12 else 0), GY + m[1] - (4 if i < 12 else 0))
        if i >= 13:
            u = (i - 12) / 4
            x, y = GX + 14 + (BX - GX - 14) * u, GY - 24 + (BY - GY + 24) * u
            for q in range(1, 4):
                pega(e, pw(Q.rojo, (i - q) % 12, 40 - q * 9, 30), x - (BX - GX) * .1 * q, y + (GY - BY) * .1 * q)
            pega(e, pw(Q.rojo, i % 12, 64, 96), x, y)
    toma(p, 'rojo-apunta' if i == 10 else None)
for i in range(10):
    def p(e):
        ex = Q.rojo_estalla(i)
        if i < 8:
            grupo_en(e, i, [0, 8, 26, 44, 58, 70, 80, 88][i], i)
        pega(e, ex, BX, BY)
        heroe(e, 'rojo' if i < 3 else 'quieto', 5 if i < 3 else i // 2 % 6, GX, GY)
        return tinte(e, '#ff5240', .28) if i == 0 else None
    toma(p, 'rojo-estalla' if i == 3 else None, mov=[(0, 0), (3, -2), (-3, 2), (2, 1), (-1, -1), (1, 0), (0, 0), (0, 0), (0, 0), (0, 0)][i])
for i in range(5):
    toma(lambda e: heroe(e, 'quieto', i // 2, GX, GY))

# --- 3 AZUL: lo guia con la mano y se los traga
AX, AY = 176, 250
lej = [('masa', 60, 180), ('flaco', 246, 330), ('mosca', 248, 130), ('bestia', 90, 330), ('flaco', 40, 270)]
for i in range(30):
    def p(e):
        u = max(0, (i - 7) / 20)
        cre = [0, 0, 20, 44, 78, 112, 132][min(i, 6)] if i < 27 else [96, 50, 18][i - 27]
        if i > 5 and i < 27:
            jalon(e, AX, AY, i % 12)
        for j, (nm, x, y) in enumerate(lej):
            r, an = math.hypot(x - AX, y - AY), math.atan2(y - AY, x - AX)
            r2, an = r * (1 - u ** 1.7) if u else r, an + 2.2 * u * u
            if r2 > 24:
                ene(e, nm, AX + math.cos(an) * r2, AY + math.sin(an) * r2, i // 2 + j, x > AX, int(u * 7) if u > .35 else 0)
        if cre:
            pega(e, pw(P.azul, i % 12, cre, 132), AX, AY)
        g = [0, 0, 1, 1, 2, 3][i] if i < 6 else 3 if i < 9 else 4 if i < 27 else 5
        heroe(e, 'azul', g, GX, GY)
        if i in (2, 3):
            m = goyo.manos('azul', g)['lejos']
            pega(e, pw(Q.azul_chico, i, 22, 30), GX + m[0] + 2, GY + m[1] - 5)
    toma(p, 'azul' if i == 14 else None)
for i in range(6):
    toma(lambda e: heroe(e, 'quieto', i // 2, GX, GY))

# --- 4 PURPURA: junta los dos y lo suelta; borra el piso
A0, B1 = (GX + 12, GY - 34), (206, -60)
fila = [('bestia', 176, 230, 1), ('masa', 160, 190, 1), ('flaco', 196, 150, 1), ('mosca', 178, 110, 1), ('masa', 212, 90, 1), ('bestia', 60, 200, 0)]


def rastro_a(e, u, f, edad=0.0):
    b = (A0[0] + (B1[0] - A0[0]) * u, A0[1] + (B1[1] - A0[1]) * u)
    if u > .1:
        e.alpha_composite(Q.rastro(TAM, (A0[0] + 3, A0[1] + 14), b, 9, 9 + 32 * min(1, u * 1.6), f, edad))
    return b


for i in range(26):
    def p(e):
        for j, (nm, x, y, s) in enumerate(fila):
            ene(e, nm, x, y, i // 2 + j, s)
        g = min(5, i // 3) if i < 18 else 5
        if i < 24:
            heroe(e, 'purpura-carga', g, GX, GY)
            m = goyo.manos('purpura-carga', g)
            tb = 18 + min(i, 14)
            if g < 5:
                pega(e, pw(Q.azul_chico, i % 12, tb, 30), GX + m['cerca'][0], GY + m['cerca'][1] - tb * .22)
                pega(e, pw(Q.rojo, i % 12, tb, 30), GX + m['lejos'][0], GY + m['lejos'][1] - tb * .22)
            else:
                k = [16, 64, 40, 34, 44, 54, 62, 70, 76][min(i - 15, 8)]
                pega(e, pw(P.purpura, i % 12, k, 150), GX + 2, GY - 34 - k * .32)
        else:
            heroe(e, 'purpura-suelta', 0, GX, GY)
            pega(e, pw(P.purpura, i % 12, 86, 150), GX + 14, GY - 46)
        return tinte(e, '#d25cff', .35) if i == 16 else None
    toma(p, 'purpura-carga' if i == 10 else None)
for i in range(16):
    def p(e):
        u = .16 + .84 * (i / 15) ** 1.15
        b = rastro_a(e, u, i % 12)
        R = 47 if i > 1 else 36
        for j, (nm, x, y, s) in enumerate(fila):
            if y < b[1] - 30 or j == 5:
                ene(e, nm, x, y, i // 2 + j, s)
        heroe(e, 'purpura-suelta', min(4, 1 + i // 3), GX, GY)
        if u > .3:
            e.alpha_composite(Q.estela(TAM, A0, b, R, i % 12))
        pega(e, pw(P.purpura, i % 12, 150 if i > 1 else 112, 150), *b)
    toma(p, 'purpura' if i == 9 else None, mov=[(0, 3), (-2, -2), (2, 1), (-1, 0), (1, 1)][i % 5] if i < 12 else (0, 0))
for i in range(18):
    def p(e):
        rastro_a(e, 1, i % 12, min(1, i / 14))
        ene(e, 'bestia', 60, 200, i // 2)
        heroe(e, 'quieto', i // 2 % 6, GX, GY)
    toma(p, 'rastro-frio' if i == 17 else None)

# --- 5 teletransporte, patada y golpe
for i in range(24):
    def p(e):
        ox = 60 if i < 14 else 60 - [0, 10, 30, 46, 58, 68, 78, 86, 94, 102][i - 14]
        rastro_a(e, 1, 0, 1)
        if ox > -20:
            ene(e, 'bestia', ox, 200 - (i > 14) * 6 * math.sin(min(1, (i - 14) / 8) * math.pi), i // 2, giro=(i - 14) // 2 if i > 14 else 0)
        if i < 4:
            heroe(e, 'tele', i, GX, GY, sombra=i < 2)
        elif i < 7:
            heroe(e, 'tele', i, 90, 208, True, sombra=i > 4)
        elif i < 9:
            heroe(e, 'quieto', 0, 90, 208, True)
        else:
            heroe(e, *(('patada', min(4, [0, 0, 1, 1, 2, 2, 3, 3, 3, 4][min(9, i - 9)])) if i < 19 else ('quieto', (i - 19) // 2)), 90, 208, True)
        if 13 <= i < 15:
            d = ImageDraw.Draw(e)
            for w, c in ((9, '#1f8fe8'), (6, '#ffffff')):
                for q in range(4):
                    an = q * math.pi / 2 + .5 + (i - 13) * .4
                    x, y = 75, 192
                    d.polygon([(x + math.cos(an) * w * 2.6, y + math.sin(an) * w * 2.6), (x + math.cos(an + 1.57) * w * .4, y + math.sin(an + 1.57) * w * .4), (x - math.cos(an + 1.57) * w * .4, y - math.sin(an + 1.57) * w * .4)], fill=rgb(c) + (255,))
    toma(p, 'patada' if i == 13 else 'tele' if i == 1 else None)
for i in range(14):
    def p(e):
        rastro_a(e, 1, 0, 1)
        heroe(e, 'dominio', min(5, i // 2), 90, 208)
    toma(p, 'dominio' if i == 13 else None)

if __name__ == '__main__':
    with Pool(4) as p:
        cuadros = p.map(hace, range(len(tomas)), chunksize=12)
    fotos = {t[1]: c for t, c in zip(tomas, cuadros) if t[1]}
    F = ImageFont.load_default(size=34)
    Z = 4
    for n in ('rojo-estalla', 'purpura', 'azul'):
        fotos[n].resize((TAM[0] * Z, TAM[1] * Z), 0).save(f'{SAL}/escena-{n}.png')
    # retratos
    o = Image.new('RGB', (2 * 96 * 6 + 60, 108 * 6 + 60), (32, 35, 46))
    for i in (0, 1):
        g = retrato(bool(i))
        g.save(f'{SAL}/retrato-{"dominio" if i else "goyo"}.png')
        g = g.resize((576, 648), 0)
        o.paste(g, (20 + i * 596, 60), g)
    o.save(f'{SAL}/fotos.png')
    # hojas transparentes a tamano real y hoja para mirar
    for n, v in goyo.MOVS.items():
        h = Image.new('RGBA', (goyo.W * v[0], goyo.H))
        for i in range(v[0]):
            h.paste(goyo.dibuja(n, i), (i * goyo.W, 0))
        h.save(f'{SAL}/hoja-{n}.png')
    sel = [('Camina: manos en los bolsillos', 'camina', range(8)), ('De espaldas (cuando sube)', 'camina-espalda', range(8)), ('Rojo', 'rojo', range(6)), ('Azul', 'azul', range(6)),
           ('Junta azul y rojo: morado', 'purpura-carga', range(6)), ('Lo suelta', 'purpura-suelta', range(5)), ('Se baja la banda y abre el dominio', 'dominio', range(6)),
           ('Patada', 'patada', range(5)), ('Golpe', 'golpe', range(4)), ('Teletransporte', 'tele', range(7))]
    Z, cw = 5, 46
    alto = 48 * Z + 46
    o = Image.new('RGB', (cw * 8 * Z, alto * len(sel)), (52, 56, 68))
    d = ImageDraw.Draw(o)
    for r, (t, n, q) in enumerate(sel):
        d.rectangle([0, r * alto, o.width, r * alto + 40], fill=(26, 28, 38))
        d.text((16, r * alto + 20), t, font=F, fill=(235, 238, 250), anchor='lm')
        for c, i in enumerate(q):
            g = goyo.dibuja(n, i).crop((14, 12, 14 + cw, 60)).resize((cw * Z, 48 * Z), 0)
            o.paste(g, (c * cw * Z, r * alto + 46), g)
    o.save(f'{SAL}/movimientos.png')
    # poderes sueltos
    Q.rojo(3).save(f'{SAL}/rojo.png')
    h = Image.new('RGBA', (184 * 10, 184))
    for i in range(10):
        h.paste(Q.rojo_estalla(i), (184 * i, 0))
    h.save(f'{SAL}/rojo-estalla-hoja.png')
    # video
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{TAM[0]}x{TAM[1]}', '-r', '12', '-i', '-', '-vf', 'scale=iw*4:-2:flags=neighbor,crop=iw:trunc(ih/2)*2',
                           '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-r', '24', '-movflags', '+faststart', f'{SAL}/goyo-en-accion.mp4'], stdin=subprocess.PIPE)
    for c in cuadros:
        ff.stdin.write(c.tobytes())
    ff.stdin.close()
    print('ffmpeg', ff.wait(), len(cuadros), 'cuadros', len(cuadros) / 12, 's')
    # tira de control
    S = '/tmp/claude-0/s/118724475428/scratchpad'
    if os.path.isdir(S):
        q = cuadros[::9]
        t = Image.new('RGB', (135 * 14, 293 * math.ceil(len(q) / 14)))
        for i, c in enumerate(q):
            t.paste(c.resize((135, 292), Image.BOX), (i % 14 * 135, i // 14 * 293))
        t.save(S + '/tira.png')
