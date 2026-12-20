"""Muestra barata: dos caras nuevas para el héroe (etapa 0).

El dueño aprobó mapa, enemigos y cámara A, pero la cara del héroe no lo convence. Su dibujo es la base
(pelo rosa en picos, lados oscuros, capucha roja, uniforme casi negro, puños cerrados), no la regla.

  Opción 1: cabeza grande como la de su dibujo, cara nueva (ojos más grandes, ceja fina, lados oscuros).
  Opción 2: cabeza más chica y cara seria (ceja gruesa, ojo oscuro sin blanco), menos «muñeco».

Hace:
  assets/kit/caras/heroe-1.png, heroe-2.png     los dos héroes
  assets/kit/caras/escena-1.png, escena-2.png   cada uno en la pantalla (cámara A)
  assets/demos/e0-heroe-caras.png               lámina para el dueño

Uso: python3 herramientas/heroe_caras.py
"""
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import muestra_detallada as M  # noqa: E402

KIT = os.path.join(C.RAIZ, 'assets', 'kit', 'caras')

# Colores del dibujo del dueño + dos nuevos: blanco del ojo y luz del uniforme.
C.COLORES.update({
    'W': '#f4efe6',  # blanco del ojo
    'M': '#46507a',  # luz del uniforme (hombros)
})

# Opción 1: el pelo de su dibujo tal cual (filas 0–6); cara nueva de frente: ceja marcada, ojos grandes
# con brillo, flequillo en puntas y mechones oscuros a los lados.
CABEZA_1 = """
..........AA......
....AA..AABAAA....
....ABAABBBABAAA..
..AAABBBBBBBBBBA..
..ABBBBBBBBBBCDAAA
AAADBCBBBBBCBBBBBA
ADDBBBBBBBBBDBBDA.
.ADDBDDBBDBBDBDDA.
..AGGDFDFFDFDGGA..
..AGAAAFFFFAAAGA..
..AGFFWAFFWAFFGA..
..AFEFGAFFGAFFFA..
...AEFFFFFFFFEA...
....AEFFEEFFFA....
.....AAEFFFAA.....
....AHIAAAAAA.....
"""

# Opción 2: cabeza más chica (16×15), pelo en picos, ceja gruesa y ojo oscuro sin blanco: cara seria.
CABEZA_2 = """
.........AA.......
....AA..ABBA.AA...
....ABAABBBAABA...
..AAABBBBBBBBBAA..
..ABBCBBBBBBCBDA..
.AADBBBBBBBBBBBAA.
.ADDBBBBBBBBBBDDA.
..ADDBDBBDBBDBDA..
...AGDFDFFDFDGA...
...AGAAAFFAAAGA...
...AGFGAFFAGFGA...
...AFFGAFFAGFFA...
....AEFFFFFFEA....
.....AEFEEFFA.....
....AHIAAAAAA.....
"""

# El cuerpo de la muestra corregida, con luz en el hombro.
CUERPO = """
....AKHIIIHIHA....
...AMMKAAAAAKLA...
...AMLAKLLALAKA...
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

OPCIONES = {
    '1': (CABEZA_1, CUERPO),
    '2': (CABEZA_2, CUERPO),
}
NOTAS = {
    '1': ('OPCIÓN 1', 'Tu pelo tal cual.', 'Cara de anime: ojos', 'grandes con brillo.'),
    '2': ('OPCIÓN 2', 'Cabeza más chica.', 'Cara seria: ceja', 'gruesa, ojo oscuro.'),
}


def heroe(n):
    cab, cue = OPCIONES[n]
    im = C.dibuja(cab.strip() + '\n' + cue.strip())
    return im.crop(im.getbbox())


def recorte(esc):
    """Trozo de la pantalla A alrededor del héroe (270 de ancho × 300 de alto)."""
    y0 = C.PIES[1] - 190
    return esc.crop((0, y0, 270, y0 + 300))


def lamina(dueno, heroes, escenas):
    m, cab, tit = 40, 560, 50
    pw, ph = 1080, 1200
    w = 2 * pw + 3 * m
    L = Image.new('RGB', (w, cab + tit + ph + m), (16, 15, 22))
    d = ImageDraw.Draw(L)
    grande, media, chica = M.letra(46), M.letra(34), M.letra(28)
    d.rectangle((m, m, w - m - 1, cab - m), fill=(46, 50, 66))
    z = 12
    x = m + 50
    for im, textos in [(dueno, ('TU DIBUJO', '%d × %d' % dueno.size))] + [
            (heroes[n], NOTAS[n] + ('%d × %d' % heroes[n].size,)) for n in OPCIONES]:
        g = im.resize((im.width * z, im.height * z), Image.NEAREST)
        L.paste(g, (x, cab - m - 24 - g.height), g)
        tx = x + g.width + 24
        d.text((tx, 150), textos[0], font=media, fill=(244, 239, 230))
        for i, linea in enumerate(textos[1:]):
            d.text((tx, 204 + i * 40), linea, font=chica, fill=(200, 208, 216) if i < len(textos) - 2
                   else (138, 156, 172))
        x += g.width + 24 + 420
    for i, n in enumerate(OPCIONES):
        x = m + i * (pw + m)
        d.text((x + 6, cab - 26), 'Opción %s — en la pantalla (cámara A)' % n, font=grande, fill=(244, 239, 230))
        L.paste(recorte(escenas[n]).resize((pw, ph), Image.NEAREST), (x, cab + tit))
    return L


def actualiza_paleta(heroes):
    import json
    ruta = os.path.join(C.RAIZ, 'assets', 'referencia', 'paleta.json')
    with open(ruta) as f:
        p = json.load(f)
    p['heroe'] = sorted(set(sum((M.colores_de(h) for h in heroes.values()), [])))
    with open(ruta, 'w') as f:
        f.write('{\n' + ',\n'.join('  %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False))
                                     for k, v in p.items()) + '\n}\n')


def todo():
    os.makedirs(KIT, exist_ok=True)
    dueno = C.heroe_dueno()
    piso = C.suelo(C.mapa_mitad())
    en = C.enemigos_juego()
    heroes, escenas = {}, {}
    for n in OPCIONES:
        heroes[n] = heroe(n)
        heroes[n].save(os.path.join(KIT, 'heroe-%s.png' % n))
        escenas[n] = C.escena(piso, heroes[n], en)
        escenas[n].save(os.path.join(KIT, 'escena-%s.png' % n))
    actualiza_paleta(heroes)
    lamina(dueno, heroes, escenas).save(os.path.join(C.DEMOS, 'e0-heroe-caras.png'))


if __name__ == '__main__':
    todo()
    print('listo: assets/demos/e0-heroe-caras.png')
