"""Domo del Santuario a tamaño real (noche v3): la cúpula negra vista desde la calle.

Antes era un dibujo de 448×1081 que el juego encogía a lo ancho y a lo alto (la trama se rompía).
Ahora se dibuja ya a su tamaño en pantalla: base redonda de radio 130 y la cúpula que sube como media esfera.
Ancla en el juego: centro del dominio en (DCX, DCY).
"""
import math

from PIL import Image

R = 130
DCX, DCY = R + 4, int(R * math.sqrt(2)) + 4          # 134, 187
W, H = 2 * R + 9, DCY + R + 7
BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
COL = {'N': '#13111b', 'K': '#191622', 'G1': '#2c2933', 'G2': '#3e3a47', 'G3': '#777c85'}
LUZ = (-0.55, 0.2, 0.8)


def _rgba(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def bayer(x, y):
    return BAYER4[(y % 4) * 4 + x % 4] / 16


def _punto(sx, sy):
    """Punto de la media esfera que se ve en el pixel (sx, sy) relativo al centro; None si es suelo."""
    rho2 = R * R - sx * sx
    if rho2 < 0:
        return None
    d = 2 * rho2 - sy * sy
    if d < 0:
        return None
    z = (-sy + math.sqrt(d)) / 2
    if z < 0:
        return None
    return sx, sy + z, z


def domo():
    n = math.sqrt(sum(c * c for c in LUZ))
    lx, ly, lz = (c / n for c in LUZ)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    dentro = set()
    for y in range(H):
        for x in range(W):
            p = _punto(x - DCX + 0.5, y - DCY + 0.5)
            if p is None:
                continue
            dentro.add((x, y))
            X, Y, Z = p
            luz = (X * lx + Y * ly + Z * lz) / R
            b = bayer(x, y)
            if luz > 0.985:
                col = 'G3' if b < 0.25 else 'G2'
            elif luz > 0.95:
                col = 'G2'
            elif luz > 0.88:
                col = 'G2' if b < (luz - 0.88) / 0.07 else 'G1'
            elif luz > 0.76:
                col = 'G1'
            elif luz > 0.6:
                col = 'G1' if b < (luz - 0.6) / 0.16 else 'N'
            else:
                col = 'N'
            if Z < 3:                                  # pie de la cúpula contra la calle
                col = 'N'
            im.putpixel((x, y), _rgba(COL[col]))
    # borde gris finito alrededor (1 px) y medio px tramado adentro, solo arriba (donde la luz roza la orilla)
    for (x, y) in dentro:
        fuera = [(x + dx, y + dy) not in dentro for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
        if any(fuera) and y < DCY + R - 24:
            im.putpixel((x, y), _rgba(COL['G1']))
    # sombra al pie, sobre la calle, tramada
    for y in range(DCY, H):
        for x in range(W):
            if (x, y) in dentro:
                continue
            dx, dy = x - DCX + 0.5, y - DCY + 0.5
            if dx * dx + dy * dy <= (R + 5) ** 2 and (x + y) % 2 == 0:
                im.putpixel((x, y), _rgba(COL['N']))
    return im


def hojas():
    return {'santuario-domo.png': domo()}


if __name__ == '__main__':
    d = domo()
    print(d.size, DCX, DCY)
    fondo = Image.new('RGBA', d.size, (96, 92, 104, 255))
    fondo.alpha_composite(d)
    fondo.resize((d.width * 2, d.height * 2), Image.NEAREST).save('/tmp/claude-0/s/120709688394/scratchpad/domo2.png')
