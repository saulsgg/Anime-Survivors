"""Muestra barata: el héroe a partir del dibujo NUEVO del dueño (etapa 0).

El dueño mandó `assets/aportes/heroe-v2-original.png` («algo así»): mismo pelo, cara más fina (ceja delgada,
ojo de dos pixeles, boca, marca blanca en la mejilla, patilla oscura), capucha roja con botón dorado,
uniforme gris casi negro con botón, puños vendados y zapato oscuro con rojo. Su dibujo usa celdas de 32 px
con detalles de media celda; aquí cada celda es 1 pixel del juego y los detalles de media celda se
resolvieron a mano.

  Opción 1: su dibujo tal cual, 18×26.
  Opción 2: lo mismo con una fila más de torso y otra de pierna, 18×28.

Hace:
  assets/kit/v2/heroe-1.png, heroe-2.png     los dos héroes
  assets/kit/v2/escena-1.png, escena-2.png   cada uno en la pantalla (cámara A)
  assets/demos/e0-heroe-v2.png               lámina para el dueño

Uso: python3 herramientas/heroe_v2.py
"""
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import muestra_detallada as M  # noqa: E402
import heroe_caras as H  # noqa: E402  (recorte de pantalla y guardado de paleta)

KIT = os.path.join(C.RAIZ, 'assets', 'kit', 'v2')
APORTE = os.path.join(C.RAIZ, 'assets', 'aportes', 'heroe-v2-original.png')

# Colores medidos en el dibujo nuevo (los demás ya estaban: contorno, pelo, piel, ojos, capucha, zapato).
C.COLORES.update({
    'S': '#3a2f35',  # patilla (pelo oscuro del lado)
    'P': '#2c2933',  # sombra del uniforme
    'Q': '#3e3a47',  # uniforme
    'W': '#fcfbf9',  # venda y marca de la mejilla
    'R': '#b8b4bc',  # sombra de la venda
    'Y': '#fcc03a',  # botón dorado
})

CABEZA = """
..........AA......
....AA.AAABAAA....
....ABABBBBBBAAA..
..AAABBBBBBBBBBA..
..ABBBBBBBBBBCDAAA
AAADBCBBBBBCBBBBBA
ADDBBBBBBBBBDBBDA.
.ADDDBBABBDBABDBDA
ADDDABAEAFEAEAADA.
.AASSSEFFFFFFFEAA.
..AAASFSSFFFSSAA..
..AFESFFGFFFFGFA..
..AFEFFFGFFFFGFA..
...AAEWFFFEEFFFA..
...AAHAEFFFFFFA...
...AHHIAAAAAAAA...
"""

# Opción 1: el cuerpo de su dibujo, celda por celda.
CUERPO_1 = """
...AAHHIIHIIIHA...
..APQQPAAIIAAQQA..
..ARQAPQQQQYQARA..
.AWWRAPPQQQAQARWA.
.AFFEAPQQQQAQAEFA.
..AAAPPAAAAAPAAA..
....APPQPAPQQA....
....ANNAA.ANNA....
...AHHNA..ANHHA...
...AAAAA..AAAAA...
"""

# Opción 2: una fila más de torso (manga) y otra de pierna.
CUERPO_2 = """
...AAHHIIHIIIHA...
..APQQPAAIIAAQQA..
..AQQAPQQQQYQAQA..
..ARQAPPQQQAQARA..
.AWWRAPQQQQAQARWA.
.AFFEAPPQQQAQAEFA.
..AAAPPAAAAAPAAA..
....APPQPAPQQA....
....APQPA.APQA....
....ANNA..ANNA....
...AHHNA..ANHHA...
...AAAAA..AAAAA...
"""

OPCIONES = {'1': CUERPO_1, '2': CUERPO_2}
NOTAS = {
    '1': ('OPCIÓN 1', 'Tu dibujo nuevo tal cual,', 'en pixeles del juego.'),
    '2': ('OPCIÓN 2', 'Lo mismo, más alto:', 'una fila más de torso', 'y otra de pierna.'),
}


def heroe(n):
    im = C.dibuja(CABEZA.strip() + '\n' + OPCIONES[n].strip())
    return im.crop(im.getbbox())


def dibujo_dueno(z):
    """Su dibujo nuevo recortado a sus 18×26 celdas, a z pixeles por celda (z par)."""
    a = Image.open(APORTE).convert('RGBA').crop((224, 96, 800, 928))
    return a.resize((18 * z, 26 * z), Image.NEAREST)


def lamina(heroes, escenas):
    m, cab, tit = 40, 640, 50
    pw, ph = 1080, 1200
    w = 2 * pw + 3 * m
    L = Image.new('RGB', (w, cab + tit + ph + m), (16, 15, 22))
    d = ImageDraw.Draw(L)
    grande, media, chica = M.letra(46), M.letra(34), M.letra(28)
    d.rectangle((m, m, w - m - 1, cab - m), fill=(46, 50, 66))
    z = 16
    x = m + 50
    fichas = [(dibujo_dueno(z), ('TU DIBUJO NUEVO',), None)]
    fichas += [(heroes[n].resize((heroes[n].width * z, heroes[n].height * z), Image.NEAREST), NOTAS[n],
                heroes[n].size) for n in OPCIONES]
    for g, textos, medida in fichas:
        L.paste(g, (x, cab - m - 24 - g.height), g)
        tx = x + g.width + 24
        d.text((tx, 170), textos[0], font=media, fill=(244, 239, 230))
        for i, linea in enumerate(textos[1:]):
            d.text((tx, 224 + i * 40), linea, font=chica, fill=(200, 208, 216))
        if medida:
            d.text((tx, 224 + (len(textos) - 1) * 40), '%d × %d' % medida, font=chica, fill=(138, 156, 172))
        x += g.width + 24 + 420
    for i, n in enumerate(OPCIONES):
        x = m + i * (pw + m)
        d.text((x + 6, cab - 26), 'Opción %s — en la pantalla (cámara A)' % n, font=grande, fill=(244, 239, 230))
        L.paste(H.recorte(escenas[n]).resize((pw, ph), Image.NEAREST), (x, cab + tit))
    return L


def todo():
    os.makedirs(KIT, exist_ok=True)
    piso = C.suelo(C.mapa_mitad())
    en = C.enemigos_juego()
    heroes, escenas = {}, {}
    for n in OPCIONES:
        heroes[n] = heroe(n)
        heroes[n].save(os.path.join(KIT, 'heroe-%s.png' % n))
        escenas[n] = C.escena(piso, heroes[n], en)
        escenas[n].save(os.path.join(KIT, 'escena-%s.png' % n))
    H.actualiza_paleta(heroes)
    lamina(heroes, escenas).save(os.path.join(C.DEMOS, 'e0-heroe-v2.png'))


if __name__ == '__main__':
    todo()
    print('listo: assets/demos/e0-heroe-v2.png')
