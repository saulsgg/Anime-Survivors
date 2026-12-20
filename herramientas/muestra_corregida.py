"""Muestra corregida (etapa 0), tras la respuesta del dueño a la muestra detallada:

  - Héroe: SU dibujo. La cabeza es la suya pixel por pixel (pelo, cejas, ojos, capucha) y el cuerpo lleva
    sus mismos colores y su pose de puños cerrados; solo cambia lo que pidió: más delgado y más alto.
  - Mapa: su imagen reducida a la mitad, para que los personajes se vean grandes junto a él.
  - Enemigos: sus dibujos, con un contorno claro de OTRO color para que no se mezclen con el suelo.
  - Dos cámaras: A (270×480, como hasta ahora) y B (216×384, todo un 25 % más grande).

Hace:
  assets/kit/corregida/heroe.png             el héroe (18×33)
  assets/kit/corregida/heroe-dueno.png       su dibujo a tamaño real, sin las chispas (para comparar)
  assets/kit/corregida/mapa-mitad.png        su mapa a la mitad, limpio
  assets/kit/corregida/enemigo-*-juego.png   sus enemigos con el contorno claro
  assets/kit/corregida/escena-a.png / -b     las dos pantallas
  assets/demos/e0-muestra-corregida.png      lámina para el dueño
y vuelve a escribir las listas de colores de assets/referencia/paleta.json.

Uso: python3 herramientas/muestra_corregida.py
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_detallada as M  # noqa: E402

RAIZ = M.RAIZ
KIT = os.path.join(RAIZ, 'assets', 'kit', 'corregida')
DEMOS = M.DEMOS
ENEMIGOS = M.ENEMIGOS

# ---------- héroe ----------
# Los colores son los de su dibujo (assets/aportes/heroe-original.png), sin tocar.
COLORES = {
    'A': '#191622',  # contorno
    'B': '#e68079',  # pelo
    'C': '#fbb3a6',  # brillo del pelo
    'D': '#c34d55',  # sombra del pelo
    'E': '#e79877',  # sombra de la piel
    'F': '#fcd2a3',  # piel
    'G': '#582c38',  # ojos
    'H': '#a01d2b',  # sombra de la capucha
    'I': '#d62b33',  # capucha
    'K': '#212337',  # sombra del uniforme
    'L': '#313757',  # uniforme
    'N': '#312735',  # zapatos
}

# Filas 0–15: su dibujo tal cual (solo se quitó la chispa roja suelta de la fila 15).
CABEZA = """
..........AA......
....AA..AABAAA....
....ABAABBBABAAA..
..AAABBBBBBBBBBA..
..ABBBBBBBBBBCDAAA
AAADBCBBBBBCBBBBBA
ADDBBBBBBBBBDBBDA.
.ADDDBBABABBABDBDA
ADDDABAEAEAAEAADA.
.AAAAAEFFFFFFFEA..
..AAAAFAAFFFFAAA..
..AFEAFFAAFFAAFA..
..AFEFFFGFFFFGFA..
...AAEFFFFFFFFFA..
....AAAEFFFFFFA...
....AHIAAAAAAA....
"""

# Cuerpo: sus colores, su capucha, la línea del cierre y sus puños cerrados; más delgado y con piernas largas.
CUERPO = """
....AKHIIIHIHA....
...AKLKAAAAAKKA...
...ALLAKLLALAKA...
...ALLAKLLALAKA...
..AALLAKLLALAKAA..
..AFFEAKLLALAEFA..
..AFFEAKLLALAEFA..
..AAAAAKLLALAAAA..
......AAAAAAA.....
......ALKAKLA.....
......ALKAKLA.....
.....ALLKAKKLA....
.....ALKA.AKLA....
.....ALKA.AKLA....
.....ALKA.AKLA....
....ANNNA.ANNNA...
....AAAAA.AAAAA...
"""


def dibuja(rejilla):
    filas = [f for f in rejilla.strip().split('\n')]
    assert len({len(f) for f in filas}) == 1, [len(f) for f in filas]
    im = Image.new('RGBA', (len(filas[0]), len(filas)), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, c in enumerate(f):
            if c != '.':
                h = COLORES[c]
                im.putpixel((x, y), (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255))
    return im


def heroe():
    return dibuja(CABEZA.strip() + '\n' + CUERPO.strip())


def heroe_dueno():
    """Su dibujo a tamaño real (un pixel por celda), sin las chispas rojas: solo para ponerlo al lado."""
    aportes = M.APORTES
    tmp = os.path.join(KIT, '_tmp')
    os.makedirs(tmp, exist_ok=True)
    Image.open(os.path.join(aportes, 'heroe-original.png')).save(os.path.join(tmp, 'enemigo-heroe-original.png'))
    M.APORTES = tmp
    try:
        im = M.enemigo('heroe')
    finally:
        M.APORTES = aportes
        os.remove(os.path.join(tmp, 'enemigo-heroe-original.png'))
        os.rmdir(tmp)
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            if px[x, y][:3] in ((247, 63, 74), (255, 105, 110)):   # chispas
                px[x, y] = (0, 0, 0, 0)
    return im


# ---------- mapa ----------
def mapa_mitad(colores=64, apagar=0.88, color=0.85):
    """Su mapa a la mitad, afilado y con colores reducidos; apenas más apagado para que lo de encima resalte.
    Para la muestra se repite hacia abajo en espejo (la ciudad sin fin de verdad es un paso posterior)."""
    im = Image.open(os.path.join(M.APORTES, 'mapa-shibuya-referencia.webp')).convert('RGB')
    im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1, percent=70, threshold=2))
    im = ImageEnhance.Color(im).enhance(color)
    im = ImageEnhance.Brightness(im).enhance(apagar)
    return im.quantize(colors=colores, method=Image.MEDIANCUT, dither=Image.NONE, kmeans=3).convert('RGB')


def suelo(mapa):
    lienzo = Image.new('RGB', (mapa.width, mapa.height * 2))
    lienzo.paste(mapa, (0, 0))
    lienzo.paste(mapa.transpose(Image.FLIP_TOP_BOTTOM), (0, mapa.height))
    return lienzo


# ---------- enemigos ----------
BORDE_ENEMIGO = (154, 138, 214)   # lila claro: distinto del suelo azul oscuro y del borde crema del héroe


def con_borde(im, color=BORDE_ENEMIGO):
    """Contorno claro de 1 px alrededor del cuerpo (las chispas sueltas no llevan)."""
    w, h = im.size
    sal = Image.new('RGBA', (w + 2, h + 2), (0, 0, 0, 0))
    sal.alpha_composite(im, (1, 1))
    px = sal.load()
    W, H = w + 2, h + 2

    def op(x, y):
        return 0 <= x < W and 0 <= y < H and px[x, y][3] > 0

    cuerpo = {(x, y) for y in range(H) for x in range(W) if op(x, y) and sum(
        op(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) >= 2}
    nuevos = [(x, y) for y in range(H) for x in range(W) if not op(x, y) and any(
        (x + dx, y + dy) in cuerpo for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for q in nuevos:
        px[q] = color + (255,)
    return sal


def enemigos_juego(aclarar=1.2, color=BORDE_ENEMIGO):
    sal = {}
    for n in ENEMIGOS:
        e = M.para_juego(M.enemigo(n), aclarar, None)      # su dibujo, relleno apenas aclarado
        e = e.crop(e.getbbox())
        sal[n] = con_borde(e, color)
    return sal


# ---------- pantallas ----------
PIES = (135, 262)          # dónde pisa el héroe en la pantalla A
ORIGEN = (33, 10)          # esquina del recorte del suelo: el cruce entero queda a la vista


def escena(piso, h, enemigos, cuantos=64):
    im = piso.crop((ORIGEN[0], ORIGEN[1], ORIGEN[0] + 270, ORIGEN[1] + 480)).convert('RGBA')
    hx, hy = PIES
    horda = [e for e in M.horda(cuantos + 12, 7) if e[1] ** 2 + (e[2] + 12) ** 2 > 44 ** 2][:cuantos]
    piezas = [(hy + 1, M.con_halo(h), hx, False)]
    for n, dx, dy, espejo in horda:
        piezas.append((hy + dy, enemigos[n], hx + dx, espejo))
    d = ImageDraw.Draw(im)
    for pies, sp, cx, _ in piezas:
        M.sombra(d, cx, pies, sp.width)
    for pies, sp, cx, espejo in sorted(piezas, key=lambda p: p[0]):
        t = sp.transpose(Image.FLIP_LEFT_RIGHT) if espejo else sp
        im.alpha_composite(t, (cx - t.width // 2, pies - t.height + 1))
    return im.convert('RGB')


def cerca(esc):
    """Cámara B: la misma escena vista más de cerca (216×384, que a ×5 llena el mismo celular)."""
    x0 = PIES[0] - 108
    y0 = round(PIES[1] - PIES[1] / 480 * 384)
    return esc.crop((x0, y0, x0 + 216, y0 + 384))


def lamina(esc_a, esc_b, h, dueno):
    m, cab, tit = 40, 520, 50
    pw, ph = 1080, 1920
    w = 2 * pw + 3 * m
    L = Image.new('RGB', (w, cab + tit + ph + m), (16, 15, 22))
    d = ImageDraw.Draw(L)
    grande, media, chica = M.letra(46), M.letra(34), M.letra(28)
    # cabecera: su dibujo junto al héroe del juego
    d.rectangle((m, m, w - m - 1, cab - m), fill=(46, 50, 66))
    z = 12
    x = m + 50
    for im, titulo, nota in ((dueno, 'TU DIBUJO', '%d × %d' % dueno.size),
                             (h, 'EN EL JUEGO', '%d × %d' % h.size)):
        g = im.resize((im.width * z, im.height * z), Image.NEAREST)
        L.paste(g, (x, cab - m - 20 - g.height), g)
        d.text((x + g.width + 24, 150), titulo, font=media, fill=(244, 239, 230))
        d.text((x + g.width + 24, 198), nota, font=chica, fill=(138, 156, 172))
        x += g.width + 300
    d.text((x + 10, 120), 'La cabeza es la tuya, pixel por pixel.', font=media, fill=(244, 239, 230))
    d.text((x + 10, 172), 'El cuerpo: tus colores y tus puños cerrados,', font=media, fill=(200, 208, 216))
    d.text((x + 10, 218), 'más delgado y más alto.', font=media, fill=(200, 208, 216))
    d.text((x + 10, 300), 'Mapa: el tuyo, a la mitad.', font=media, fill=(200, 208, 216))
    d.text((x + 10, 346), 'Enemigos: los tuyos, con contorno lila.', font=media, fill=(200, 208, 216))
    for i, (esc, nombre) in enumerate(((esc_a, 'A — cámara como ahora'),
                                       (esc_b, 'B — cámara más cerca'))):
        x = m + i * (pw + m)
        d.text((x + 6, cab - 26), nombre, font=grande, fill=(244, 239, 230))
        L.paste(esc.resize((pw, ph), Image.NEAREST), (x, cab + tit))
    return L


def actualiza_paleta(mapa, enemigos, h):
    ruta = os.path.join(RAIZ, 'assets', 'referencia', 'paleta.json')
    with open(ruta) as f:
        p = json.load(f)
    p['heroe'] = M.colores_de(h)
    p['enemigos'] = {n: M.colores_de(e) for n, e in enemigos.items()}
    p['mapa_shibuya'] = M.colores_de(mapa)
    p['sombra_suelo'] = M.hexa(M.SOMBRA)
    p['halo_heroe'] = M.hexa(M.HALO)
    p['borde_enemigos'] = M.hexa(BORDE_ENEMIGO)
    with open(ruta, 'w') as f:
        f.write('{\n' + ',\n'.join('  %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False))
                                    for k, v in p.items()) + '\n}\n')


def todo():
    os.makedirs(KIT, exist_ok=True)
    h = heroe()
    h.save(os.path.join(KIT, 'heroe.png'))
    dueno = heroe_dueno()
    dueno.save(os.path.join(KIT, 'heroe-dueno.png'))
    mapa = mapa_mitad()
    mapa.save(os.path.join(KIT, 'mapa-mitad.png'))
    en = enemigos_juego()
    for n, e in en.items():
        e.save(os.path.join(KIT, 'enemigo-%s-juego.png' % n))
    ea = escena(suelo(mapa), h, en)
    eb = cerca(ea)
    ea.save(os.path.join(KIT, 'escena-a.png'))
    eb.save(os.path.join(KIT, 'escena-b.png'))
    lamina(ea, eb, h, dueno).save(os.path.join(DEMOS, 'e0-muestra-corregida.png'))
    actualiza_paleta(mapa, en, h)
    return h, dueno, mapa, en, ea, eb


if __name__ == '__main__':
    todo()
    print('listo: assets/demos/e0-muestra-corregida.png')
