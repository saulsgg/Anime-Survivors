"""Muestra del estilo detallado (etapa 0): el mapa del dueño ya limpio a tamaño de juego,
el héroe redibujado en dos complexiones y sus cuatro enemigos a su tamaño y con sus colores.

Hace:
  assets/kit/detallado/mapa-base.png        mapa del dueño limpio (mismo tamaño, colores reducidos, nítido)
  assets/kit/detallado/enemigo-*.png        sus enemigos a tamaño real (una celda de su dibujo = 1 pixel)
  assets/kit/detallado/enemigo-*-juego.png  igual, con el ajuste para que no se pierdan en el mapa oscuro
  assets/kit/detallado/escena-a.png / -b    pantalla de celular 270×480 con cada opción de héroe
  assets/demos/e0-muestra-detallada.png     lámina para el dueño (las dos pantallas ×4 y los héroes ampliados)

Uso: python3 herramientas/muestra_detallada.py
"""
import json
import os
import sys
from collections import Counter

from PIL import Image, ImageDraw, ImageFilter, ImageFont

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroe_detallado import heroes  # noqa: E402

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
APORTES = os.path.join(RAIZ, 'assets', 'aportes')
KIT = os.path.join(RAIZ, 'assets', 'kit', 'detallado')
DEMOS = os.path.join(RAIZ, 'assets', 'demos')
ANCHO, ALTO = 270, 480
SOMBRA = (19, 17, 27)
ENEMIGOS = ['mosca', 'flaco', 'masa', 'bestia']


# ---------- mapa ----------
def mapa_base(colores=64):
    """El mapa del dueño al tamaño del juego (una raya de cebra ≈ ancho del héroe: ya viene a esa medida),
    con los bordes afilados y los colores reducidos para que cada pixel quede nítido."""
    im = Image.open(os.path.join(APORTES, 'mapa-shibuya-referencia.webp')).convert('RGB')
    im = im.filter(ImageFilter.UnsharpMask(radius=1, percent=120, threshold=2))
    return im.quantize(colors=colores, method=Image.MEDIANCUT, dither=Image.NONE, kmeans=3).convert('RGB')


# ---------- enemigos ----------
def enemigo(nombre, celda=32, tolerancia=14):
    """Pasa el dibujo del dueño a tamaño real: un pixel por cada celda de su dibujo, con sus colores."""
    im = Image.open(os.path.join(APORTES, 'enemigo-%s-original.png' % nombre)).convert('RGBA')
    px = im.load()
    n = im.width // celda
    g = []
    for cy in range(n):
        fila = []
        for cx in range(n):
            vals = [px[x, y] for y in range(cy * celda + 10, cy * celda + 22, 2)
                    for x in range(cx * celda + 10, cx * celda + 22, 2)]
            c = tuple(sorted(v[i] for v in vals)[len(vals) // 2] for i in range(4))
            fila.append(None if c[3] < 128 or min(c[:3]) > 236 else c[:3])
        g.append(fila)
    # los tonos casi iguales (ruido de la imagen) se juntan en uno
    cuenta = Counter(c for f in g for c in f if c)
    reps, mapa = [], {}
    for c, _ in cuenta.most_common():
        for r in reps:
            if sum((a - b) ** 2 for a, b in zip(c, r)) ** .5 < tolerancia:
                mapa[c] = r
                break
        else:
            reps.append(c)
            mapa[c] = c
    ys = [y for y, f in enumerate(g) if any(f)]
    xs = [x for f in g for x, c in enumerate(f) if c]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    sal = Image.new('RGBA', (x1 - x0 + 1, y1 - y0 + 1), (0, 0, 0, 0))
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if g[y][x]:
                sal.putpixel((x - x0, y - y0), mapa[g[y][x]] + (255,))
    return sal


def luminancia(c):
    return 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]


def para_juego(im, aclarar=1.0, borde=None):
    """Único cambio permitido a los enemigos del dueño: aclarar un poco el relleno y/o un borde claro fino
    (solo alrededor del cuerpo, no de las chispas sueltas) para que no se pierdan en el mapa oscuro."""
    w, h = im.size
    px = im.load()
    sal = Image.new('RGBA', (w + 2, h + 2), (0, 0, 0, 0))
    for y in range(h):
        for x in range(w):
            c = px[x, y]
            if not c[3]:
                continue
            if aclarar != 1.0 and 30 < luminancia(c) < 110:   # relleno oscuro; ni contorno ni ojos ni dientes
                c = tuple(min(255, round(v * aclarar + 6)) for v in c[:3]) + (255,)
            sal.putpixel((x + 1, y + 1), c)
    if borde == 'propio':     # el borde toma el color del propio enemigo, aclarado
        rellenos = Counter(px[x, y][:3] for y in range(h) for x in range(w)
                           if px[x, y][3] and 30 < luminancia(px[x, y]) < 110)
        base = rellenos.most_common(1)[0][0]
        f = 92 / max(1.0, luminancia(base))            # todos los bordes con la misma claridad, cada uno de su color
        borde = tuple(min(255, round(v * f)) for v in base)
    if borde:
        spx = sal.load()
        # el cuerpo = pixeles con al menos 2 vecinos opacos (así las chispas sueltas no llevan borde)
        def opaco(x, y):
            return 0 <= x < w + 2 and 0 <= y < h + 2 and spx[x, y][3] and spx[x, y][:3] != borde
        cuerpo = set()
        for y in range(h + 2):
            for x in range(w + 2):
                if opaco(x, y) and sum(opaco(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) >= 2:
                    cuerpo.add((x, y))
        nuevos = set()
        for (x, y) in cuerpo:
            for dx, dy in ((1, 0), (-1, 0), (0, -1)):      # arriba y a los lados; abajo queda la sombra
                q = (x + dx, y + dy)
                if 0 <= q[0] < w + 2 and 0 <= q[1] < h + 2 and not spx[q][3]:
                    nuevos.add(q)
        for q in nuevos:
            sal.putpixel(q, borde + (255,))
    return sal


# ---------- escena ----------
def horda(cuantos=64, semilla=7):
    """Lugares de los enemigos respecto a los pies del héroe (dx, dy) y si van en espejo. Siempre igual (semilla fija)."""
    import random
    r = random.Random(semilla)
    puestos, sal = [], []
    orden = ['mosca', 'flaco', 'masa', 'bestia', 'mosca', 'flaco', 'masa', 'mosca']
    while len(sal) < cuantos:
        dx, dy = r.randint(-128, 128), r.randint(-236, 216)
        if dx * dx + dy * dy < 34 * 34:                       # hueco alrededor del héroe
            continue
        if any(abs(dx - a) < 22 and abs(dy - b) < 18 for a, b in puestos):   # sin encimarse
            continue
        puestos.append((dx, dy))
        sal.append((orden[len(sal) % len(orden)], dx, dy, dx > 0))    # todos miran hacia el héroe
    return sal


HORDA = horda()
HALO = (244, 239, 230)   # borde claro del héroe: el más claro de la pantalla, para encontrarlo en un segundo


def con_halo(im, color=HALO):
    """El héroe con un borde claro de 1 px por fuera de su contorno oscuro."""
    w, h = im.size
    sal = Image.new('RGBA', (w + 2, h + 2), (0, 0, 0, 0))
    sal.alpha_composite(im, (1, 1))
    px = sal.load()
    nuevos = [(x, y) for y in range(h + 2) for x in range(w + 2) if not px[x, y][3] and any(
        0 <= x + dx < w + 2 and 0 <= y + dy < h + 2 and px[x + dx, y + dy][3]
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for q in nuevos:
        sal.putpixel(q, color + (255,))
    return sal


def sombra(d, cx, pies, ancho):
    r = max(3, ancho // 2 - 1)
    d.ellipse((cx - r, pies - 2, cx + r, pies + 2), fill=SOMBRA)


def escena(mapa, heroe, enemigos, origen=(200, 60), halo=True):
    im = mapa.crop((origen[0], origen[1], origen[0] + ANCHO, origen[1] + ALTO)).convert('RGBA')
    d = ImageDraw.Draw(im)
    hx, hy = ANCHO // 2, ALTO // 2 + 14          # pies del héroe
    piezas = [(hy + 1, con_halo(heroe) if halo else heroe, hx, False)]
    for nombre, dx, dy, espejo in HORDA:
        piezas.append((hy + dy, enemigos[nombre], hx + dx, espejo))
    for pies, sp, cx, _ in piezas:
        sombra(d, cx, pies, sp.width)
    for pies, sp, cx, espejo in sorted(piezas, key=lambda p: p[0]):   # el de más abajo tapa al de arriba
        s = sp.transpose(Image.FLIP_LEFT_RIGHT) if espejo else sp
        im.alpha_composite(s, (cx - s.width // 2, pies - s.height + 1))
    return im.convert('RGB')


def letra(t):
    for ruta in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
        if os.path.exists(ruta):
            return ImageFont.truetype(ruta, t)
    return ImageFont.load_default()


def lamina(esc_a, esc_b, h_a, h_b):
    z, m, cab = 4, 40, 400
    w = 2 * ANCHO * z + 3 * m
    L = Image.new('RGB', (w, cab + ALTO * z + m), (16, 15, 22))
    d = ImageDraw.Draw(L)
    grande, chica = letra(44), letra(30)
    for i, (esc, h, nombre, nota) in enumerate(((esc_a, h_a, 'OPCIÓN A', 'cabeza grande, como tu dibujo'),
                                                (esc_b, h_b, 'OPCIÓN B', 'más alto y esbelto'))):
        x = m + i * (ANCHO * z + m)
        g = h.resize((h.width * 10, h.height * 10), Image.NEAREST)
        d.rectangle((x, m, x + ANCHO * z - 1, cab - m), fill=(46, 50, 66))
        L.paste(g, (x + 60, (cab - g.height) // 2), g)
        d.text((x + 300, 110), nombre, font=grande, fill=(244, 239, 230))
        d.text((x + 300, 176), nota, font=chica, fill=(200, 208, 216))
        d.text((x + 300, 222), '%d × %d pixeles' % h.size, font=chica, fill=(138, 156, 172))
        L.paste(esc.resize((ANCHO * z, ALTO * z), Image.NEAREST), (x, cab))
    return L


def hexa(c):
    return '#%02x%02x%02x' % tuple(c[:3])


def colores_de(im):
    im = im.convert('RGBA')
    return sorted({hexa(c) for _, c in im.getcolors(1 << 20) if c[3]})


def actualiza_paleta(mapa, enemigos, hs):
    """Agrega a la paleta los colores del héroe, de los enemigos y del mapa del dueño (la paleta ya no es cerrada)."""
    ruta = os.path.join(RAIZ, 'assets', 'referencia', 'paleta.json')
    with open(ruta) as f:
        p = json.load(f)
    p['nombre'] = 'Paleta Anime Survivors v2 (abierta: base + colores de los dibujos y del mapa del dueño)'
    p['nota'] = ('La paleta ya no es cerrada. La base de arriba sirve para efectos e interfaz; cada personaje, enemigo y '
                 'mapa agrega aquí sus propios colores. Estas listas las escribe herramientas/muestra_detallada.py.')
    p['heroe'] = sorted({c for h in hs.values() for c in colores_de(h)})
    p['enemigos'] = {n: colores_de(e) for n, e in enemigos.items()}
    p['mapa_shibuya'] = colores_de(mapa)
    p['sombra_suelo'] = hexa(SOMBRA)
    p['halo_heroe'] = hexa(HALO)
    with open(ruta, 'w') as f:
        f.write('{\n' + ',\n'.join('  %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False))
                                    for k, v in p.items()) + '\n}\n')


def todo(aclarar=1.2, borde='propio'):
    os.makedirs(KIT, exist_ok=True)
    mapa = mapa_base()
    mapa.save(os.path.join(KIT, 'mapa-base.png'))
    enemigos = {}
    for n in ENEMIGOS:
        e = enemigo(n)
        e.save(os.path.join(KIT, 'enemigo-%s.png' % n))
        enemigos[n] = para_juego(e, aclarar, borde)
        enemigos[n].save(os.path.join(KIT, 'enemigo-%s-juego.png' % n))
    hs = heroes()
    for k, h in hs.items():
        h.save(os.path.join(KIT, 'heroe-%s.png' % k))
    ea, eb = escena(mapa, hs['a'], enemigos), escena(mapa, hs['b'], enemigos)
    ea.save(os.path.join(KIT, 'escena-a.png'))
    eb.save(os.path.join(KIT, 'escena-b.png'))
    lamina(ea, eb, hs['a'], hs['b']).save(os.path.join(DEMOS, 'e0-muestra-detallada.png'))
    actualiza_paleta(mapa, enemigos, hs)
    return mapa, enemigos, hs


if __name__ == '__main__':
    todo()
    print('listo: assets/demos/e0-muestra-detallada.png')
