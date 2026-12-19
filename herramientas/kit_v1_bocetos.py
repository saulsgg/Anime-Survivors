"""Bocetos baratos del kit v1 (etapa 0). Personajes y criaturas ORIGINALES.

Cada dibujo es una cuadrícula de letras (una letra = un color de la paleta),
igual que en kit_estilo.py. Genera la lámina assets/demos/e0-kit-v1-bocetos.png.

Uso: python3 herramientas/kit_v1_bocetos.py
"""
import os
import random

from PIL import Image, ImageDraw

from kit_estilo import (COLOR, DEMOS, KIT, SUELO_A, SUELO_B, SUELO_GRIETA, CEBRA_V,
                        ampliar, destello, dibujo, fuente, pegar_seguro, sombra, voltear)

# ------------------------------------------------------------ héroe A 16×24
# Coleta alta rosa (su rasgo), chamarra blanca con cierre dorado, pantalón azul.
HEROE_A = dibujo('''
................
......KKKKKK....
.KK.KKqqqqqqKK..
KqqKqqqWWqqqqqK.
KqqypqqqqqqqqpK.
KqpypqpqqpqqpqK.
KqpKPppfpffpfpK.
KppKPPpggggggpK.
KpPKPPpfKggKgpK.
KpPKKPpfKggKgK..
KPPK.KPfgggggK..
.KK...KffggfK...
...KK5WWWWWW5KK.
..K554WWWyWW455K
..K54K5WWyW5K45K
..K44K555y55K44K
..KggK444y44KggK
...KKKBbbbbBKKK.
....KbbbKKbbbK..
....KBBBKKBBBK..
....KBBK..KBBK..
....K55WK.K55WK.
....KKKKK.KKKKK.
................
''', 16, 24)

# ------------------------------------------------------------ héroe B 16×24
# Pelo blanco en picos (su rasgo), chamarra rosa abierta, playera blanca.
HEROE_B = dibujo('''
................
.....K....K.....
..K.K5K..K5K.K..
.K5KK55KK555K5K.
.K45WW5555W554K.
.K454555455454K.
.K3444f4ff4ff4K.
.K334gggggggg4K.
.K334fgKgggKg4K.
..K34fgKgggKgK..
..K3fggggggggK..
...KKffggggfK...
..KKqqWWWWqqKK..
.KqqpqWWWWqpqqK.
.KppKpqWWqpKppK.
.KpPKppWWppKPpK.
.KggKPppppPKggK.
..KKKBBBBBBKKK..
...KbbbKKbbbK...
...KBBBKKBBBK...
...KBBK..KBBK...
...K55WK.K55WK..
...KKKKK.KKKKK..
................
''', 16, 24)

# ------------------------------------------------- polilla de sombra 16×16
# Enemigo de enjambre: ojos saltones, alas grises, colmillos. Vuela.
POLILLA = dibujo('''
................
....M......M....
.....M....M.....
.MM.MMMMMMMM.MM.
M44MnnNNNNnnM44M
M43M555nn555M34M
M43M5WKnn5WKM34M
K33K545mm545K33K
.KKKmnK4K4KmKKK.
...KmmmmmmmmK...
....KmMmmMmK....
....KMmMMmMK....
.....KMmmMK.....
......KKKK......
................
................
''', 16, 16)

# -------------------------------------------------- paraguas de un ojo 16×16
# Espíritu del folclor japonés (paraguas viejo que cobra vida). Brinca en un pie.
PARAGUAS = dibujo('''
.......MM.......
......MNnM......
......MNnM......
.....MNnnmM.....
....MNnnnnmM....
....MN5555mM....
...MNn5WKKnmM...
...KNn55KKnmK...
..KNnn4554nnmK..
..KnnmKKKKmnmK..
.KmnmmnmmnmmnmK.
..KKKKKeeKKKKK..
......KefK......
......KefK......
.....K3443K.....
.....KKKKKK.....
''', 16, 16)

# ------------------------------------------------------------ glotón 24×24
# Enemigo fuerte: masa deforme con varios ojos y una boca enorme con dientes.
GLOTON = dibujo('''
........................
.........MMMMM..........
.......MMNNNNNMM...MM...
......MnNNNNNNNnMMMNNM..
.....MnnN5555NnnnnNnnnM.
....Mnnn5W5555nnW55nnnM.
...Mnnnn555KK5nn5KKnnnnM
..Mnnnnn455KK4nn4KKnnnnM
..Mnnnnnn4554nnnnnnnnnnM
..Knnnnnnnnnnnnnnn5K5nnK
..Kn5K5nnnnnnnnnnn454nnK
..Kn454nnnnnnnnnnnnnnnnK
..KnnKKKKKKKKKKKKKKKKnmK
..KnmK55K55K55K55K55KmmK
..KnmK4KK4KK4KK4KK4KKmmK
..KmmKKMMMMMMMMMMMMKKmmK
..KmmKK4KK4KK4KK4KK4KmmK
..KmmK55K55K55K55K55KmmK
..KmmKKKKKKKKKKKKKKKKmMK
..KmmmmmmmmmmmmmmmmmmMMK
...KmMmmmmmmmmmmmmmmMMK.
....KMMMMKKKMMMMKKKMMMK.
.....KKKK...KKKK...KKK..
........................
''', 24, 24)

# ------------------------------------------------- brasa (experiencia) 8×8
BRASA = dibujo('''
....KK..
...KyK..
..KyyK..
.KyWyoK.
KyWWyooK
KyyyyoOK
.KyooOK.
..KKKK..
''', 8, 8)

# ----------------------------------------- golpe doble: 1) destello 16×16
GOLPE_1 = dibujo('''
.......bb.......
.......cc.......
..b....CC....b..
...c..cCCc..c...
....C.CWWC.C....
.....cCWWCc.....
...ccCWWWWCcc...
bcCCWWWWWWWWCCcb
bcCCWWWWWWWWCCcb
...ccCWWWWCcc...
.....cCWWCc.....
....C.CWWC.C....
...c..cCCc..c...
..b....CC....b..
.......cc.......
.......bb.......
''', 16, 16)

# ----------------------------------------- golpe doble: 2) eco (aro) 16×16
GOLPE_2 = dibujo('''
.....cCCCCc.....
...cCCccccCCc...
..cCc......cCc..
.cCc........cCc.
.Cc..........cC.
cCc..........cCc
cC............Cc
cC............Cc
cc............cc
bc............cb
bcc..........ccb
.bc..........cb.
.bcc........ccb.
..bcc......ccb..
...bbccccccbb...
.....bbbbbb.....
''', 16, 16)


# ---------------------------------------------------------------------- escenas
def suelo(ancho, alto, semilla, cebra_y=None):
    rnd = random.Random(semilla)
    lienzo = Image.new('RGBA', (ancho, alto), COLOR['1'])
    variantes = [SUELO_A, SUELO_A, SUELO_B, SUELO_B, SUELO_GRIETA]
    for ty in range(0, alto + 16, 16):
        for tx in range(-8, ancho + 16, 16):
            pegar_seguro(lienzo, rnd.choice(variantes), tx, ty)
    if cebra_y is not None:
        for tx in range(-8, ancho + 16, 16):
            pegar_seguro(lienzo, CEBRA_V, tx, cebra_y)
            pegar_seguro(lienzo, CEBRA_V.transpose(Image.FLIP_TOP_BOTTOM), tx, cebra_y + 16)
    return lienzo


def escena_golpe(heroe, cuadro):
    """Recorte chico: el héroe pega a la derecha. cuadro 1 = destello, 2 = eco."""
    L = suelo(72, 44, 3)
    hx, hy = 14, 10
    ex, ey = hx + 24, hy + 5
    sombra(L, hx + 8, hy + 22, 6, 2)
    sombra(L, ex + 8, ey + 17, 5, 1)
    sombra(L, ex + 24, ey + 9, 5, 1)
    pegar_seguro(L, voltear(POLILLA), ex + 16, ey - 8)
    pegar_seguro(L, destello(voltear(POLILLA)) if cuadro == 1 else voltear(POLILLA), ex, ey)
    pegar_seguro(L, heroe, hx, hy)
    pegar_seguro(L, GOLPE_1 if cuadro == 1 else GOLPE_2, hx + 20, hy + 3)
    return L


def franja(heroe, semilla=11):
    """Trozo de pantalla a tamaño de celular con horda mezclada."""
    rnd = random.Random(semilla)
    ancho, alto = 270, 150
    L = suelo(ancho, alto, semilla, cebra_y=96)
    hx, hy = 127, 58
    bichos = []
    intentos = 0
    while len(bichos) < 34 and intentos < 4000:
        intentos += 1
        ex, ey = rnd.randint(-4, ancho - 12), rnd.randint(2, alto - 18)
        if abs(ex - hx) < 26 and abs(ey - hy - 4) < 24:
            continue
        if 148 < ex + 8 < 196 and 20 < ey + 8 < 64:  # hueco del glotón
            continue
        if any(abs(ex - a) < 13 and abs(ey - b) < 11 for a, b, _ in bichos):
            continue
        bichos.append((ex, ey, rnd.random() < 0.6))
    gx, gy = 160, 30
    for bx, by in ((40, 20), (92, 110), (220, 84), (112, 40), (70, 70)):
        pegar_seguro(L, BRASA, bx, by)
    for ex, ey, es_polilla in bichos:
        sombra(L, ex + 8, ey + (17 if es_polilla else 15), 5, 1)
    sombra(L, gx + 12, gy + 22, 10, 2)
    sombra(L, hx + 8, hy + 22, 6, 2)
    cosas = [(ey + 16, 'p' if p else 'u', ex, ey) for ex, ey, p in bichos]
    cosas += [(gy + 24, 'g', gx, gy), (hy + 24, 'h', hx, hy)]
    for _, tipo, x, y in sorted(cosas):
        im = {'p': POLILLA, 'u': PARAGUAS, 'g': GLOTON, 'h': heroe}[tipo]
        if tipo != 'h' and x > hx:
            im = voltear(im)
        pegar_seguro(L, im, x, y)
    return L


def lamina(salida):
    L = Image.new('RGBA', (1320, 1240), (0x12, 0x12, 0x1c, 255))
    d = ImageDraw.Draw(L)
    blanco, gris = (255, 255, 255, 255), (170, 170, 185, 255)
    d.text((40, 20), 'Bocetos del kit v1 — personajes originales', font=fuente(36), fill=blanco)
    d.text((42, 68), 'Bocetos rápidos para elegir dirección (todavía sin pulir). Arriba ampliados, abajo a tamaño de celular.',
           font=fuente(17), fill=gris)

    def pieza(im, x, y, rotulo, nota, n, margen=3):
        f = Image.new('RGBA', (im.width + margen * 2, im.height + margen * 2), COLOR['1'])
        f.alpha_composite(im, (margen, margen))
        g = ampliar(f, n)
        L.alpha_composite(g, (x, y))
        d.text((x, y + g.height + 6), rotulo, font=fuente(18), fill=blanco)
        d.text((x, y + g.height + 30), nota, font=fuente(13), fill=gris)

    pieza(HEROE_A, 40, 110, 'Héroe A', 'coleta rosa', 8)
    pieza(HEROE_B, 250, 110, 'Héroe B', 'pelo blanco en picos', 8)
    pieza(POLILLA, 470, 110, 'Polilla de sombra', 'enjambre, vuela', 8)
    pieza(PARAGUAS, 680, 110, 'Paraguas de un ojo', 'común, brinca', 8)
    pieza(GLOTON, 890, 110, 'Glotón', 'enemigo fuerte, 24×24', 7)
    pieza(BRASA, 1130, 110, 'Brasa', 'experiencia, 8×8', 10)

    y = 400
    d.text((40, y), 'Golpe doble', font=fuente(24), fill=blanco)
    for i, (h, c, txt) in enumerate(((HEROE_A, 1, '1. El puño conecta: destello blanco'),
                                     (HEROE_A, 2, '2. Medio segundo después: eco azul (segundo daño)'))):
        g = ampliar(escena_golpe(h, c), 6)
        L.alpha_composite(g, (40 + i * 470, y + 40))
        d.text((40 + i * 470, y + 40 + g.height + 6), txt, font=fuente(16), fill=gris)
    pieza(GOLPE_1, 1010, y + 40, 'Destello', '16×16', 6)
    pieza(GOLPE_2, 1160, y + 40, 'Eco', '16×16', 6)

    y = 770
    d.text((40, y), 'A tamaño de celular', font=fuente(24), fill=blanco)
    for i, (h, txt) in enumerate(((HEROE_A, 'Con el héroe A'), (HEROE_B, 'Con el héroe B'))):
        g = ampliar(franja(h), 2)
        L.alpha_composite(g, (40 + i * 600, y + 40))
        d.text((40 + i * 600, y + 40 + g.height + 6), txt, font=fuente(16), fill=gris)
        gr = ampliar(franja(h).crop((60, 20, 210, 110)).convert('L').convert('RGBA'), 1)
        L.alpha_composite(gr, (40 + i * 600 + 390, y + 40 + g.height + 6))
    L.convert('RGB').save(salida)


def hoja_piezas(salida):
    """Piezas a tamaño real sobre asfalto, para la revisión automática."""
    h = Image.new('RGBA', (150, 32), COLOR['1'])
    x = 4
    for im in (HEROE_A, HEROE_B, POLILLA, PARAGUAS, GLOTON, BRASA, GOLPE_1, GOLPE_2):
        h.alpha_composite(im, (x, 4))
        x += im.width + 3
    h.save(salida)


def main():
    v1 = os.path.join(KIT, 'v1-bocetos')
    os.makedirs(v1, exist_ok=True)
    for nombre, im in (('heroe-a', HEROE_A), ('heroe-b', HEROE_B), ('polilla', POLILLA),
                       ('paraguas', PARAGUAS), ('gloton', GLOTON), ('brasa', BRASA),
                       ('golpe-1', GOLPE_1), ('golpe-2', GOLPE_2)):
        im.save(os.path.join(v1, nombre + '.png'))
    hoja_piezas(os.path.join(v1, 'piezas.png'))
    franja(HEROE_A).save(os.path.join(v1, 'franja-a.png'))
    franja(HEROE_B).save(os.path.join(v1, 'franja-b.png'))
    lamina(os.path.join(DEMOS, 'e0-kit-v1-bocetos.png'))
    print('listo')


if __name__ == '__main__':
    main()
