"""Monta la muestra: escenas de celular, comparacion de tamanos, hoja de cuadros y caminado en movimiento.
Uso: python3 escenas.py <fondo_celular.png> <fondo_ancho.png>   (fondos nativos, sacados del juego sin heroe)"""
import math
import random
import sys
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import goyo_a
import goyo_b
import poderes
from motor import rgb

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SAL = os.path.join(RAIZ, 'assets/demos/goyo-nuevo')
ARTE = os.path.join(RAIZ, 'juego/arte')
os.makedirs(SAL, exist_ok=True)
FUENTE = ImageFont.load_default(size=30)
cel = Image.open(sys.argv[1]).convert('RGBA')
ancho = Image.open(sys.argv[2]).convert('RGBA')
ancho.paste(ancho.crop((640, 270, 720, 285)), (660, 290))
ancho.paste(ancho.crop((640, 270, 720, 285)), (660, 298))
A = (goyo_a, 20)
B = (goyo_b, 21)


def viejo(i):
    im = Image.open(ARTE + '/goyo.png').convert('RGBA')
    return im.crop((i * 21, 0, i * 21 + 21, 30))


def enemigo(nom, w, i=0, esp=False):
    im = Image.open(f'{ARTE}/enemigo-{nom}.png').convert('RGBA')
    im = im.crop((i * w, 0, i * w + w, im.height))
    return im.transpose(0) if esp else im


def pon(e, im, x, y):
    """x,y = centro de los pies"""
    e.alpha_composite(im, (int(x - im.width // 2), int(y - im.height)))


def sombra(e, x, y, w):
    d = ImageDraw.Draw(e)
    d.ellipse([x - w, y - 2, x + w, y + 2], fill=(12, 12, 18, 255))


def goyo(e, dis, pose, t, x, y, esp=False):
    m, cx = dis
    im = m.dibuja(pose, t).imagen()
    if esp:
        im = im.transpose(0)
        cx = im.width - 1 - cx
    sombra(e, x, y, 9 if m is goyo_a else 11)
    e.alpha_composite(im, (x - cx, y - m.PISO - 1))


def barra(e, x, y):
    d = ImageDraw.Draw(e)
    d.rectangle([x - 10, y + 5, x + 9, y + 7], fill=(20, 8, 14, 255))
    d.rectangle([x - 9, y + 6, x + 8, y + 6], fill=(216, 48, 64, 255))


def limpia(e):
    """borra la sombra y barra vacias que dejo la captura"""
    e.paste(e.crop((100, 336, 150, 350)), (112, 317))


def zanja(e, a, b, wa, wb):
    d = ImageDraw.Draw(e)
    rnd = random.Random(3)
    ang = math.atan2(b[1] - a[1], b[0] - a[0]) + math.pi / 2
    ca, sa = math.cos(ang), math.sin(ang)
    izq, der = [], []
    for i in range(15):
        u = i / 14
        x, y, w = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, wa + (wb - wa) * u
        izq.append((x + ca * w + rnd.uniform(-2, 2), y + sa * w + rnd.uniform(-2, 2)))
        der.append((x - ca * w + rnd.uniform(-2, 2), y - sa * w + rnd.uniform(-2, 2)))
    med = lambda p, q, k: (p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k)
    for k, col in ((0, '#d25cff'), (.04, '#9a2cf0'), (.1, '#6418b4'), (.19, '#34106a'), (.31, '#1d0a3e'), (.455, '#6418b4'), (.475, '#ff9cf4')):
        d.polygon([med(p, q, k) for p, q in zip(izq, der)] + [med(q, p, k) for p, q in zip(izq, der)][::-1], fill=rgb(col) + (255,))


def jalon(e, cx, cy, f):
    """rayas del suelo que van hacia el Azul"""
    d = ImageDraw.Draw(e)
    rnd = random.Random(8)
    for j in range(15):
        an, u = rnd.random() * 2 * math.pi, (rnd.random() + f / 12) % 1
        r = 104 - 40 * u
        l = 9 + 9 * u
        g = lambda q: an - 2.0 * math.log((r + q) / r)
        p = [(cx + math.cos(g(q)) * (r + q), cy + math.sin(g(q)) * (r + q)) for q in (0, l / 3, l * 2 / 3, l)]
        if max(q[0] for q in p) > 226:
            continue
        d.line(p, fill=rgb('#1c62e0' if j % 3 else '#3aa0ff') + (255,), width=2)


def escena(dis, poder, f=3):
    e = cel.copy()
    limpia(e)
    if poder == 'azul':
        c = (174, 178)
        jalon(e, *c, f)
        for nom, w, x, y, i, s in (('masa', 24, 92, 150, 0, 0), ('mosca', 22, 236, 128, 0, 1), ('flaco', 20, 104, 232, 1, 0), ('bestia', 28, 228, 262, 0, 1)):
            pon(e, enemigo(nom, w, i, s), x, y)
        im = poderes.azul(f)
    else:
        c = (182, 172)
        zanja(e, (147, 290), (180, 180), 9, 40)
        for nom, w, x, y, i, s in (('masa', 24, 78, 130, 0, 0), ('flaco', 20, 88, 214, 1, 0), ('mosca', 22, 246, 88, 0, 1)):
            pon(e, enemigo(nom, w, i, s), x, y)
        im = poderes.purpura(f)
    e.alpha_composite(im, (c[0] - im.width // 2, c[1] - im.height // 2))
    goyo(e, dis, 'quieto', 0, 135, 322)
    barra(e, 135, 322)
    for nom, w, x, y, i, s in (('bestia', 28, 40, 372, 0, 0), ('masa', 24, 214, 384, 1, 1), ('flaco', 20, 30, 300, 0, 0)):
        pon(e, enemigo(nom, w, i, s), x, y)
    goyo(e, dis, 'camina', 1 / 8, 100, 460)
    return e.convert('RGB')


def titulo(im, textos, alto=54):
    o = Image.new('RGB', (im.width, im.height + alto), (16, 17, 24))
    o.paste(im, (0, alto))
    d = ImageDraw.Draw(o)
    for x, t in textos:
        d.text((x, alto // 2), t, font=FUENTE, fill=(235, 238, 250), anchor='mm')
    return o


Z = 4
ea, eb = escena(A, 'azul'), escena(B, 'purpura')
for n, e in (('a', ea), ('b', eb)):
    e.resize((e.width * Z, e.height * Z), 0).save(f'{SAL}/escena-{n}.png')
rec = (0, 90, 270, 480)
par = Image.new('RGB', (552, 390), (16, 17, 24))
par.paste(ea.crop(rec), (0, 0))
par.paste(eb.crop(rec), (282, 0))
par = par.resize((par.width * 3, par.height * 3), 0)
titulo(par, [(405, 'A  mediano'), (1251, 'B  grande')]).save(f'{SAL}/comparacion.png')

# tamanos: hoy / A / B sobre la calle del juego, x8
t = ancho.crop((600, 262, 790, 330)).copy()
for x in (32, 95, 158):
    sombra(t, x, 61, 8)
pon(t, viejo(0), 32, 62)
goyo(t, A, 'quieto', 0, 92, 61)
goyo(t, B, 'quieto', 0, 154, 61)
t = t.convert('RGB').resize((190 * 8, 68 * 8), 0)
titulo(t, [(256, 'Hoy (28)'), (752, 'A (38)'), (1248, 'B (50)')]).save(f'{SAL}/tamanos.png')

# caminado: cada uno con su suelo a su paso
cu = []
for i in range(40):
    pan = Image.new('RGB', (282, 76), (16, 17, 24))
    for j, (dis, v) in enumerate(((A, 2 * 4.7 / .58 / 8), (B, 2 * 6.6 / .58 / 8))):
        x0 = 480 + int(round(i * v))
        p = ancho.crop((x0, 258, x0 + 138, 334))
        goyo(p, dis, 'camina', (i % 8) / 8, 69, 68)
        pan.paste(p.convert('RGB'), (j * 144, 0))
    cu.append(pan.resize((pan.width * 4, pan.height * 4), 0))
q = cu[0].quantize(128)
cu = [c.quantize(palette=q, dither=0) for c in cu]
cu[0].save(f'{SAL}/caminando.gif', save_all=True, append_images=cu[1:], duration=90, loop=0)

# hojas transparentes a tamano real
for n, m in (('a', goyo_a), ('b', goyo_b)):
    h = Image.new('RGBA', (m.W * 10, m.H))
    for i in range(10):
        h.paste(m.dibuja('quieto', i / 2).imagen() if i < 2 else m.dibuja('camina', (i - 2) / 8).imagen(), (i * m.W, 0))
    h.save(f'{SAL}/goyo-{n}-hoja.png')
poderes.azul(3).save(f'{SAL}/azul.png')
poderes.purpura(3).save(f'{SAL}/purpura.png')
