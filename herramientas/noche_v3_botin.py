"""Noche v3 — entrega D: monedas, tienda y sangre.

Hojas nuevas en juego/arte/ (medidas en docs/noche-medidas.md):
  moneda.png          4 cuadros de 8×8: moneda de oro que gira, en bucle (0.1 s). Ancla: centro.
  bolsa-monedas.png   1 cuadro de 16×16: bolsa grande de monedas (la sueltan jefes y cajas). Ancla: centro abajo (8, 15).
  icono-moneda.png    1 cuadro de 10×10: moneda para la interfaz (contador y precios).
  sangre-gota.png     4 cuadros de 6×6: gota de sangre que sale del chorro y cae (0.06 s). Ancla: centro.
  mejora-vida.png, mejora-ulti.png, mejora-suerte.png, mejora-revivir.png: íconos 24×24 de la tienda, con la misma
                      insignia que los íconos de cartas (cartas_arte.insignia).

Uso: python3 herramientas/noche_v3_botin.py   (deja una lámina ampliada en assets/demos/noche-v3/)
"""
import os

from PIL import Image

import cartas_arte

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ARTE = os.path.join(RAIZ, 'juego', 'arte')


def _c(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


COL = {
    'K': _c('#140f1d'),
    '1': _c('#a8501e'), '2': _c('#f09030'), '3': _c('#ffd860'), '4': _c('#fff1b8'),
    'r': _c('#5c1030'), 'R': _c('#b0203a'), 'l': _c('#f04848'), 'w': _c('#fcfbf9'),
    'c': _c('#6e3a3a'), 'C': _c('#b56a5a'), 'e': _c('#e8a888'),
    'm': _c('#2e1a4a'), 'M': _c('#5a2e7a'), 'n': _c('#9050b0'), 'N': _c('#c88ae0'),
    'v': _c('#1e4a3a'), 'V': _c('#2f8a4a'), 'g': _c('#7ad860'),
}


def grilla(filas):
    im = Image.new('RGBA', (max(len(f) for f in filas), len(filas)), (0, 0, 0, 0))
    for y, f in enumerate(filas):
        for x, ch in enumerate(f):
            if ch in COL:
                im.putpixel((x, y), COL[ch])
    return im


def tira(cuadros):
    w, h = cuadros[0].size
    hoja = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        hoja.alpha_composite(c, (i * w, 0))
    return hoja


# ---------------------------------------------------------------- moneda que gira (8×8)
MONEDA = [
    [  # de frente
        "..KKKK..",
        ".K3344K.",
        "K332233K",
        "K323323K",
        "K323323K",
        "K332233K",
        ".K1222K.",
        "..KKKK..",
    ],
    [  # girando
        "...KKK..",
        "..K344K.",
        ".K32333K",
        ".K32323K",
        ".K32323K",
        ".K32233K",
        "..K122K.",
        "...KKK..",
    ],
    [  # de canto
        "...KK...",
        "...K4K..",
        "...K3K..",
        "...K3K..",
        "...K2K..",
        "...K2K..",
        "...K1K..",
        "...KK...",
    ],
    [  # girando al otro lado
        "..KKK...",
        ".K443K..",
        "K33323K.",
        "K32323K.",
        "K32323K.",
        "K33223K.",
        ".K221K..",
        "..KKK...",
    ],
]

ICONO_MONEDA = [
    "...KKKK...",
    ".KK3344KK.",
    ".K332233K.",
    "K3323323K.",
    "K3323323K.",
    "K3323323K.",
    ".K332233K.",
    ".K122222K.",
    "..KK11KK..",
    "....KK....",
]
# (se corrige abajo para que sea simétrica: el borde derecho se calca del izquierdo)

BOLSA = [
    "......KKKK......",
    ".....K2332K.....",
    "......KllK......",
    ".....KRRRRK.....",
    "....KC3334CK....",
    "...KCe3333eCK...",
    "..KCee32233eCK..",
    ".KCeee32323eeCK.",
    ".KCee332323eeCK.",
    "KCeee332233eeeCK",
    "KCeeee33333eeeCK",
    "KCCeeeeeeeeeeCCK",
    "KcCCeeeeeeeeCCcK",
    ".KccCCCCCCCCccK.",
    "..KKcccccccKKK..",
    "....KKKKKKKK....",
]

GOTA = [
    ["..KK..", ".KlwK.", "KlRRK.", "KRRRK.", ".KKK..", "......"],
    ["......", "..KK..", ".KlRK.", ".KRRK.", "..KK..", "......"],
    ["......", "......", "..KK..", ".KlRK.", "..KK..", "......"],
    ["......", "......", "......", "..R...", ".rRr..", "......"],
]

# ---------------------------------------------------------------- íconos de la tienda (sobre la insignia 24×24)
# Vida: corazón con una cruz blanca (no igual al de Aguante: este suma vida para siempre).
VIDA = [
    ".KKK.KKK.",
    "KllRKllRK",
    "KlwwwlRRK",
    "KlwwwRRRK",
    ".KRwRRRK.",
    "..KRRRK..",
    "...KRK...",
    "....K....",
]
VIDA = [
    ".KKKK.KKKK.",
    "KllllKlllRK",
    "KllllwllRRK",
    "KllllwlRRRK",
    "KllwwwwwRRK",
    ".KllRwRRRK.",
    "..KlRwRRK..",
    "...KRRRK...",
    "....KRK....",
    ".....K.....",
]
# Ulti más rápida: llama morada de energía maldita con un rayo.
ULTI = [
    "......K......",
    ".....KNK.....",
    ".....KNNK.K..",
    "....KNNnKKNK.",
    "...KNNnnnKnK.",
    "..KNNnnnnnnK.",
    "..KNnnn3nnnnK",
    ".KNNnn33nnnnK",
    ".KNnn3443nnnK",
    "KNNn334433nnK",
    "KNnn334433nMK",
    "KNnM333333MMK",
    ".KnMM3333MMK.",
    "..KMMMMMMMK..",
    "...KKKKKKK...",
]
# Suerte: trébol de 4 hojas, separadas por una muesca oscura en cruz.
SUERTE = [
    ".KKK...KKK..",
    "KggVK.KggVK.",
    "KgVVVKVgVVK.",
    "KVVVVKVVVvK.",
    ".KVVVKVVvK..",
    "KKKKKVKKKKK.",
    ".KVVVKVVvK..",
    "KgVVVKVVVvK.",
    "KVVVvKVVvvK.",
    "KVVvKVKvvvK.",
    ".KKKKVKKKK..",
    "....KKVK....",
    ".....KKVK...",
    "......KKK...",
]
# Revivir: corazón con alas.
_ALA = ["KK...", "KwKK.", "KwwwK", ".KwwK", "..KK.", ".....", ".....", "....."]
_CORAZON = [".KKK.KKK.", "KllRKllRK", "KlwlRRRRK", "KlRRRRRRK", ".KRRRRRK.", "..KRRRK..", "...KRK...", "....K...."]
REVIVIR = [a + c + a[::-1] for a, c in zip(_ALA, _CORAZON)]


def _sim(filas):
    """Calca la mitad izquierda sobre la derecha (para la moneda de interfaz)."""
    out = []
    for f in filas:
        f = f.ljust(10, '.')
        izq = f[:5]
        out.append(izq + izq[::-1])
    return out


def _icono(filas, dy=0):
    im = cartas_arte.insignia()
    w, h = max(len(f) for f in filas), len(filas)
    g = grilla(filas)
    im.alpha_composite(g, ((24 - w) // 2, (24 - h) // 2 + dy))
    return im


def hojas():
    # moneda de interfaz simétrica con brillo arriba a la izquierda
    icono = grilla(_sim(ICONO_MONEDA))
    icono.putpixel((3, 2), COL['4'])
    return {
        'moneda.png': tira([grilla(f) for f in MONEDA]),
        'bolsa-monedas.png': grilla(BOLSA),
        'icono-moneda.png': icono,
        'sangre-gota.png': tira([grilla(f) for f in GOTA]),
        'mejora-vida.png': _icono(VIDA),
        'mejora-ulti.png': _icono(ULTI, 1),
        'mejora-suerte.png': _icono(SUERTE, 1),
        'mejora-revivir.png': _icono(REVIVIR, 1),
    }


def lamina(ruta, z=6):
    hs = hojas()
    piezas = list(hs.values())
    w = sum(p.width + 4 for p in piezas) + 4
    h = max(p.height for p in piezas) + 4
    chica = Image.new('RGBA', (w, h), (34, 32, 46, 255))
    x = 4
    for p in piezas:
        chica.alpha_composite(p, (x, 2))
        x += p.width + 4
    chica.resize((w * z, h * z), Image.NEAREST).save(ruta)


if __name__ == '__main__':
    for n, im in hojas().items():
        im.save(os.path.join(ARTE, n))
        print(n, im.size)
    dem = os.path.join(RAIZ, 'assets', 'demos', 'noche-v3')
    os.makedirs(dem, exist_ok=True)
    lamina(os.path.join(dem, 'D-arte-lamina.png'))
