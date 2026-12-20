"""Muestra barata: la cabeza que el dueño prefiere (la de su dibujo, intacta) con dos cuerpos nuevos (etapa 0).

El dueño rechazó las dos caras nuevas y se queda con la de la muestra corregida, pero pide algo mejor.
Lo que fallaba era el cuerpo: tieso y de frente bajo una cabeza girada. Aquí el cuerpo va girado igual que
la cabeza, con hombro cercano iluminado, puños a los lados y piernas con peso, como en su dibujo.

  Opción 1: alto y delgado, postura relajada (más hacia el personaje en que se inspira).
  Opción 2: compacto (más cerca de su dibujo).
  Las dos llevan tenis rojos, rasgo del personaje; ayudan a encontrarlo sobre el piso oscuro.

Hace:
  assets/kit/cuerpo/heroe-1.png, heroe-2.png     los dos héroes
  assets/kit/cuerpo/escena-1.png, escena-2.png   cada uno en la pantalla (cámara A)
  assets/demos/e0-heroe-cuerpo.png               lámina para el dueño

Uso: python3 herramientas/heroe_cuerpo.py
"""
import os
import sys

from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C  # noqa: E402
import muestra_detallada as M  # noqa: E402
import heroe_caras as H  # noqa: E402  (recorte de pantalla y guardado de paleta)

KIT = os.path.join(C.RAIZ, 'assets', 'kit', 'cuerpo')

C.COLORES.update({'M': '#46507a'})  # luz del uniforme (un pixel en el hombro)

# Opción 1: alto y delgado. Hombros caídos, brazos pegados, puños abajo, pantalón recto, tenis rojos.
CUERPO_1 = """
...AAKHIIIHIHAA...
...AMLKAAAAAAKLA..
..AMLLAKLLLALALA..
..ALLKAKLLLALAKA..
..ALKAAKLLLALAKA..
..AFFEAKKLLALAEFA.
..AFFEAAAAAAAAEFA.
...AAAALLKAKLAAA..
.....AKLLKAKLA....
.....ALLKAALKA....
....AKLKA.ALKA....
....ALLKA.AKKA....
....ALKA..AKKA....
...AIIHA..AHIIA...
...AAAAA..AAAAA...
"""

# Opción 2: compacto. El cuerpo de su dibujo con una fila más de torso y otra de pierna; tenis rojos.
CUERPO_2 = """
...AAKHIIIHIHAA...
..AMLLKAAAAAAKLA..
..ALLAKLLLLALALA..
.AALKAKKLLLALAKAA.
.AFFEAKLLLLALAEFA.
.AFFEAAAAAAAAAEFA.
..AAAAKLLKALKAAA..
.....ALLKAALKA....
....AKLLKA.ALKA...
....ALLKA..AKKA...
...AIIHA...AHIIA..
...AAAAA...AAAAA..
"""

OPCIONES = {'1': CUERPO_1, '2': CUERPO_2}
NOTAS = {
    '1': ('OPCIÓN 1', 'Alto y delgado,', 'postura relajada,', 'tenis rojos.'),
    '2': ('OPCIÓN 2', 'Compacto, cerca', 'de tu dibujo,', 'tenis rojos.'),
}


def heroe(n):
    im = C.dibuja(C.CABEZA.strip() + '\n' + OPCIONES[n].strip())
    return im.crop(im.getbbox())


def lamina(dueno, anterior, heroes, escenas):
    m, cab, tit = 40, 560, 50
    pw, ph = 1080, 1200
    w = 2 * pw + 3 * m
    L = Image.new('RGB', (w, cab + tit + ph + m), (16, 15, 22))
    d = ImageDraw.Draw(L)
    grande, media, chica = M.letra(46), M.letra(34), M.letra(28)
    d.rectangle((m, m, w - m - 1, cab - m), fill=(46, 50, 66))
    z = 12
    x = m + 40
    fichas = [(dueno, ('TU DIBUJO',)), (anterior, ('EL ANTERIOR', 'Tu cabeza con', 'cuerpo tieso.'))]
    fichas += [(heroes[n], NOTAS[n]) for n in OPCIONES]
    for im, textos in fichas:
        g = im.resize((im.width * z, im.height * z), Image.NEAREST)
        L.paste(g, (x, cab - m - 24 - g.height), g)
        tx = x + g.width + 24
        d.text((tx, 150), textos[0], font=media, fill=(244, 239, 230))
        for i, linea in enumerate(textos[1:]):
            d.text((tx, 204 + i * 40), linea, font=chica, fill=(200, 208, 216))
        d.text((tx, 204 + (len(textos) - 1) * 40), '%d × %d' % im.size, font=chica, fill=(138, 156, 172))
        x += g.width + 24 + 310
    for i, n in enumerate(OPCIONES):
        x = m + i * (pw + m)
        d.text((x + 6, cab - 26), 'Opción %s — en la pantalla (cámara A)' % n, font=grande, fill=(244, 239, 230))
        L.paste(H.recorte(escenas[n]).resize((pw, ph), Image.NEAREST), (x, cab + tit))
    return L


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
    H.actualiza_paleta(heroes)
    lamina(dueno, C.heroe(), heroes, escenas).save(os.path.join(C.DEMOS, 'e0-heroe-cuerpo.png'))


if __name__ == '__main__':
    todo()
    print('listo: assets/demos/e0-heroe-cuerpo.png')
