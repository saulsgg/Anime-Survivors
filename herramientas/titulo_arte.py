"""Pantalla de título: logo «ANIME SURVIVORS» y botón de pausa (entrega 1 de la etapa «el juego en sí»).

Letras hechas con polígonos a tamaño real (1 pixel = 1 pixel del juego), sin agrandar nada.
SURVIVORS: letras de oro en tres tonos con tramado entre tonos, filo claro arriba, contorno oscuro y
un bloque rojo de profundidad abajo a la derecha. ANIME: letras crema sobre un brochazo rojo.
"""
import os
import random

from PIL import Image, ImageDraw

K = (20, 15, 29, 255)          # contorno
ORO3 = (255, 216, 96, 255)
ORO2 = (240, 144, 48, 255)
ORO1 = (168, 80, 30, 255)
ORO_LUZ = (255, 241, 184, 255)
ROJO1 = (92, 16, 48, 255)
ROJO2 = (176, 32, 58, 255)
ROJO3 = (240, 72, 72, 255)
CREMA = (244, 239, 230, 255)
CREMA_S = (184, 180, 188, 255)
BLANCO = (252, 251, 249, 255)

RAIZ = os.path.join(os.path.dirname(__file__), '..')


def chaflan(d, x0, y0, x1, y1, esquinas, c):
    """Corta esquinas en diagonal (borra con transparente). esquinas: dict 'ii','id','si','sd' -> tamaño."""
    T = (0, 0, 0, 0)
    for k, n in esquinas.items():
        for i in range(n):
            for j in range(n - i):
                if k == 'si':
                    d.point((x0 + j, y0 + i), T)
                elif k == 'sd':
                    d.point((x1 - j, y0 + i), T)
                elif k == 'ii':
                    d.point((x0 + j, y1 - i), T)
                elif k == 'id':
                    d.point((x1 - j, y1 - i), T)


def letra_grande(ch):
    """Máscara de una letra grande (20×26, trazo 6). Devuelve imagen 'L'."""
    W, H, t = 20, 26, 6
    if ch == 'I':
        W = 8
    m = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(m)
    F = (255, 255, 255, 255)
    r = lambda x0, y0, x1, y1: d.rectangle((x0, y0, x1 - 1, y1 - 1), fill=F)
    if ch == 'S':
        r(0, 0, W, t); r(0, 0, t, 13); r(0, 10, W, 16); r(W - t, 10, W, H); r(0, H - t, W, H)
        chaflan(d, 0, 0, W - 1, H - 1, {'si': 3, 'id': 3}, F)
        # esquinas interiores suaves
        d.point((t, 10 - 1 + 0), (0, 0, 0, 0)) if False else None
        chaflan(d, 0, 10, W - 1, 15, {'sd': 0}, F)
        # filo de la curva: cortar esquina sup-der y inf-izq un poco
        chaflan(d, 0, 0, W - 1, H - 1, {'sd': 1, 'ii': 1}, F)
        chaflan(d, 0, 10, W - 1, 15, {'ii': 2, 'sd': 2}, F)
    elif ch == 'U':
        r(0, 0, t, H); r(W - t, 0, W, H); r(0, H - t, W, H)
        chaflan(d, 0, 0, W - 1, H - 1, {'ii': 4, 'id': 4}, F)
    elif ch == 'R':
        r(0, 0, t, H); r(0, 0, W - 2, t); r(W - t, 2, W, 14); r(0, 10, W - 2, 16)
        chaflan(d, 0, 0, W - 1, H - 1, {'sd': 4}, F)
        chaflan(d, 0, 10, W - 1, 15, {'id': 3}, F)
        d.polygon([(8, 16), (14, 16), (20, 25), (20, 26), (14, 26), (8, 17)], fill=F)
        d.rectangle((14, 14, 19, 16), fill=F)
        chaflan(d, 0, 0, W - 1, 15, {'id': 2}, F)
    elif ch == 'V':
        d.polygon([(0, 0), (5, 0), (10, 17), (14, 0), (19, 0), (13, 25), (6, 25)], fill=F)
    elif ch == 'I':
        r(1, 0, 7, H)
        r(0, 0, W, 3); r(0, H - 3, W, H)
    elif ch == 'O':
        r(0, 0, W, H)
        d.rectangle((t, t, W - t - 1, H - t - 1), fill=(0, 0, 0, 0))
        chaflan(d, 0, 0, W - 1, H - 1, {'si': 4, 'sd': 4, 'ii': 4, 'id': 4}, F)
        chaflan(d, t, t, W - t - 1, H - t - 1, {'si': 1, 'sd': 1, 'ii': 1, 'id': 1}, F)
    return m


def letra_chica(ch):
    """Letra chica (12×14, trazo 4) para ANIME."""
    W, H, t = 12, 14, 4
    if ch == 'I':
        W = 4
    if ch == 'M':
        W = 16
    m = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(m)
    F = (255, 255, 255, 255)
    r = lambda x0, y0, x1, y1: d.rectangle((x0, y0, x1 - 1, y1 - 1), fill=F)
    if ch == 'A':
        r(0, 3, t, H); r(W - t, 3, W, H); r(0, 0, W, t); r(0, 7, W, 10)
        chaflan(d, 0, 0, W - 1, H - 1, {'si': 3, 'sd': 3}, F)
    elif ch == 'N':
        r(0, 0, t, H); r(W - t, 0, W, H)
        d.polygon([(t, 0), (t + 1, 0), (W - t, 10), (W - t, H - 1), (W - t - 1, H - 1), (t - 1, 3)], fill=F)
    elif ch == 'I':
        r(0, 0, W, H)
    elif ch == 'M':
        r(0, 0, t, H); r(W - t, 0, W, H)
        d.polygon([(t, 0), (8, 6), (W - t, 0), (W - t, 4), (8, 10), (t, 4)], fill=F)
        d.rectangle((7, 6, 8, 10), fill=F)
    elif ch == 'E':
        r(0, 0, t, H); r(0, 0, W, 3); r(0, 6, W - 2, 9); r(0, H - 3, W, H)
    return m


def contorno(m, color=K, grosor=1, diagonal=True):
    """Pone contorno alrededor de la máscara (alpha>0). Devuelve nueva imagen del mismo tamaño + margen."""
    g = grosor
    W, H = m.width + 2 * g, m.height + 2 * g
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    a = m.getchannel('A').load()
    o = out.load()
    for y in range(m.height):
        for x in range(m.width):
            if a[x, y]:
                for dy in range(-g, g + 1):
                    for dx in range(-g, g + 1):
                        if not diagonal and dx and dy:
                            continue
                        o[x + g + dx, y + g + dy] = color
    out.alpha_composite(m, (g, g))
    return out


def pinta_oro(m):
    """Rellena la máscara de una letra grande con la rampa de oro (tramado en los cambios) y filo de luz."""
    W, H = m.size
    a = m.getchannel('A').load()
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    o = out.load()
    for y in range(H):
        for x in range(W):
            if not a[x, y]:
                continue
            if y < 9:
                c = ORO3
            elif y == 9:
                c = ORO3 if (x + y) % 2 else ORO2
            elif y < 18:
                c = ORO2
            elif y == 18:
                c = ORO2 if (x + y) % 2 else ORO1
            else:
                c = ORO1
            o[x, y] = c
    # filo claro: pixeles cuyo vecino de arriba está vacío (y el de la izquierda, en la parte alta)
    for y in range(H):
        for x in range(W):
            if not a[x, y]:
                continue
            arriba = y == 0 or not a[x, y - 1]
            izq = x == 0 or not a[x - 1, y]
            if arriba and y < 17:
                o[x, y] = ORO_LUZ
            elif izq and y < 9:
                o[x, y] = ORO_LUZ
            # sombra interna: borde derecho en la parte baja
            der = x == W - 1 or not a[x + 1, y]
            abajo = y == H - 1 or not a[x, y + 1]
            if der and 10 <= y < 18 and not arriba:
                o[x, y] = ORO1
    return out


def palabra(letras, gen, sep):
    ims = [gen(c) for c in letras]
    W = sum(i.width for i in ims) + sep * (len(ims) - 1)
    H = max(i.height for i in ims)
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    x = 0
    for i in ims:
        out.alpha_composite(i, (x, 0))
        x += i.width + sep
    return out


def extruye(m, dx, dy, color):
    """Bloque de profundidad: copia la silueta corrida (1..d) pixeles abajo a la derecha."""
    out = Image.new('RGBA', (m.width + dx, m.height + dy), (0, 0, 0, 0))
    sil = Image.new('RGBA', m.size, color)
    sil.putalpha(m.getchannel('A'))
    pasos = max(dx, dy)
    for k in range(pasos, 0, -1):
        out.alpha_composite(sil, (round(dx * k / pasos), round(dy * k / pasos)))
    return out


def logo():
    W, H = 244, 82
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))

    # --- SURVIVORS ---
    letras = 'SURVIVORS'
    masc = palabra(letras, letra_grande, 3)
    oro = palabra(letras, lambda c: pinta_oro(letra_grande(c)), 3)
    prof = extruye(masc, 3, 3, ROJO1)
    # luz en la cara de la profundidad: la fila/columna inmediata más clara
    prof2 = extruye(masc, 1, 1, ROJO2)
    capa = Image.new('RGBA', prof.size, (0, 0, 0, 0))
    capa.alpha_composite(prof)
    capa.alpha_composite(prof2)
    capa.alpha_composite(oro)
    # contorno interior oscuro entre letra y profundidad
    sil = Image.new('RGBA', capa.size, (0, 0, 0, 0))
    sil.alpha_composite(capa)
    caja = contorno(sil, K, 1, diagonal=True)
    # separador de 1 px oscuro entre cara de oro y profundidad (para que se lea la letra)
    lin = contorno(masc, K, 1, diagonal=False)
    tmp = Image.new('RGBA', caja.size, (0, 0, 0, 0))
    tmp.alpha_composite(caja)
    # vuelve a pintar el contorno de la letra encima de la profundidad, y la letra encima
    solo_borde = Image.new('RGBA', lin.size, (0, 0, 0, 0))
    la, ma = lin.load(), masc.getchannel('A').load()
    sb = solo_borde.load()
    for y in range(lin.height):
        for x in range(lin.width):
            dentro = 0 <= x - 1 < masc.width and 0 <= y - 1 < masc.height and ma[x - 1, y - 1]
            if la[x, y][3] and not dentro:
                # solo del lado de abajo/derecha (donde está la profundidad)
                sb[x, y] = K
    tmp.alpha_composite(solo_borde, (0, 0))
    tmp.alpha_composite(oro, (1, 1))
    sx = (W - tmp.width) // 2
    sy = 36
    im.alpha_composite(tmp, (sx, sy))

    # --- brochazo rojo detrás de ANIME ---
    chica = palabra('ANIME', letra_chica, 3)
    bw, bh = chica.width + 34, 20
    bx = (W - bw) // 2 - 6
    by = 12
    br = Image.new('RGBA', (bw + 4, bh + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(br)
    rnd = random.Random(7)
    # paralelogramo inclinado con orillas deshilachadas
    pts = [(8, 2), (bw + 2, 0), (bw - 6, bh + 1), (0, bh + 3)]
    d.polygon(pts, fill=ROJO2)
    # luz arriba, sombra abajo (bandas planas)
    for x in range(bw + 4):
        for y in range(bh + 4):
            if br.getpixel((x, y))[3]:
                arriba = y == 0 or not br.getpixel((x, y - 1))[3]
                if arriba or (y > 0 and not br.getpixel((x, max(0, y - 2)))[3]):
                    br.putpixel((x, y), ROJO3)
    for x in range(bw + 4):
        col = [y for y in range(bh + 4) if br.getpixel((x, y))[3]]
        if col:
            for y in col[-3:]:
                br.putpixel((x, y), ROJO1)
    # cerdas: cortes horizontales en los extremos
    for k in range(7):
        y = 3 + k * 3 + rnd.randint(0, 1)
        n = rnd.randint(2, 6)
        for i in range(n):
            for xx in (i, bw + 3 - i):
                if 0 <= y < bh + 4:
                    br.putpixel((xx, y), (0, 0, 0, 0))
    # salpicaduras sueltas
    for (px, py) in [(bw + 1, 6), (bw - 1, 15), (3, 18), (1, 9)]:
        pass
    brc = contorno(br, K, 1, diagonal=False)
    im.alpha_composite(brc, (bx, by))
    # gotitas sueltas del brochazo
    for (px, py) in [(bx + bw + 6, by + 5), (bx + bw + 9, by + 9), (bx - 4, by + bh - 1)]:
        for dx, dy in [(0, 0), (1, 0), (0, 1), (1, 1)]:
            im.putpixel((px + dx, py + dy), ROJO2 if (dx, dy) != (0, 0) else ROJO3)
        for dx, dy in [(-1, 0), (2, 0), (-1, 1), (2, 1), (0, -1), (1, -1), (0, 2), (1, 2)]:
            if im.getpixel((px + dx, py + dy))[3] == 0:
                im.putpixel((px + dx, py + dy), K)

    # letras crema con sombra baja y contorno
    cara = Image.new('RGBA', chica.size, (0, 0, 0, 0))
    ca = chica.getchannel('A').load()
    cc = cara.load()
    for y in range(chica.height):
        for x in range(chica.width):
            if ca[x, y]:
                abajo = y == chica.height - 1 or not ca[x, y + 1]
                cc[x, y] = CREMA_S if (y >= chica.height - 3 or abajo) else (BLANCO if y < 3 else CREMA)
    sombra = extruye(chica, 1, 2, K)
    pal = Image.new('RGBA', sombra.size, (0, 0, 0, 0))
    pal.alpha_composite(sombra)
    pal.alpha_composite(cara)
    pal = contorno(pal, K, 1, diagonal=True)
    im.alpha_composite(pal, ((W - pal.width) // 2, by + (bh + 6 - pal.height) // 2 + 1))

    # --- chispas de energía (azul del héroe) alrededor ---
    def chispa(x, y, n):
        im.putpixel((x, y), BLANCO)
        for i in range(1, n + 1):
            c = (184, 244, 255, 255) if i == 1 else (90, 200, 240, 255)
            for dx, dy in [(i, 0), (-i, 0), (0, i), (0, -i)]:
                im.putpixel((x + dx, y + dy), c)
    chispa(sx + 4, sy - 4, 2)
    chispa(W - 10, sy + 34, 2)
    chispa(sx + tmp.width - 30, sy - 3, 2)
    chispa(14, 20, 2)
    # recorta al contenido
    caja = im.getbbox()
    return im.crop(caja)


def boton_pausa():
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    O = (25, 22, 34, 255)
    BORDE = (119, 124, 133, 255)
    RELL = (62, 58, 71, 255)
    d.rectangle((0, 1, 15, 14), fill=O)
    d.rectangle((1, 0, 14, 15), fill=O)
    d.rectangle((1, 1, 14, 14), fill=BORDE)
    d.rectangle((2, 2, 13, 13), fill=RELL)
    d.line((1, 1, 14, 1), fill=(184, 180, 188, 255))   # luz arriba a la izquierda
    d.line((1, 1, 1, 14), fill=(184, 180, 188, 255))
    for x0 in (5, 9):
        d.rectangle((x0, 4, x0 + 1, 11), fill=BLANCO)
        d.point((x0, 11), (184, 180, 188, 255))
        d.point((x0 + 1, 11), (184, 180, 188, 255))
        d.line((x0 + 2, 5, x0 + 2, 12), fill=O)
        d.line((x0, 12, x0 + 2, 12), fill=O)
    return im


def hojas():
    return {'titulo-logo.png': logo(), 'boton-pausa.png': boton_pausa()}


if __name__ == '__main__':
    import sys
    destino = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'juego', 'arte')
    for n, im in hojas().items():
        im.save(os.path.join(destino, n))
        print(n, im.size)
