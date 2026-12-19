"""Revisión de pixel art contra la paleta de Anime Survivors.

Revisa una imagen PNG y dice:
- de qué tamaño es cada pixel del dibujo (1, 2, 4...) y a qué medida real corresponde;
- cuántos colores usa y si todos son de la paleta (assets/referencia/paleta.json);
- cuáles colores no son de la paleta (los más usados primero, con su primer lugar)
  y cuál color de la paleta es el más cercano a cada uno;
- si hay transparencias a medias (prohibidas).

Con --vistas genera una lámina para mirar el dibujo: a medida real, ampliado x4,
en silueta y en grises (siempre con vecino más cercano, sin suavizar).

Código de salida: 1 si hay colores fuera de paleta o transparencias a medias, 0 si todo bien.

Uso: python3 herramientas/revisar_pixel.py imagen.png [--extra '#123456,#abcdef'] [--json] [--vistas salida.png]
"""
import os
import argparse
import json
import sys
from collections import Counter

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
RUTA_PALETA = os.path.join(RAIZ, 'assets', 'referencia', 'paleta.json')


def paleta():
    """Todos los colores #rrggbb del archivo de paleta, con su clave como nombre."""
    with open(RUTA_PALETA) as f:
        d = json.load(f)
    todos = {}

    def junta(o, nombre):
        if isinstance(o, str):
            if o.startswith('#') and len(o) == 7:
                todos.setdefault(o.lower(), nombre)
        elif isinstance(o, dict):
            for k, v in o.items():
                junta(v, k)
        elif isinstance(o, list):
            for v in o:
                junta(v, nombre)
    junta(d, 'paleta')
    return todos


def hexa(c):
    return '#%02x%02x%02x' % c[:3]


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def mas_cercano(c, permitidos):
    r = rgb(c)
    mejor = min(permitidos, key=lambda p: sum((a - b) ** 2 for a, b in zip(r, rgb(p))))
    return mejor, permitidos[mejor]


def tamano_pixel(im):
    """El mayor tamaño de bloque N tal que la imagen está hecha de cuadros de N×N de un solo color."""
    w, h = im.size
    px = im.load()
    for n in (8, 6, 5, 4, 3, 2):
        if w % n or h % n:
            continue
        ok = True
        for y in range(0, h, n):
            for x in range(0, w, n):
                c = px[x, y]
                if px[x + n - 1, y] != c or px[x, y + n - 1] != c or px[x + n - 1, y + n - 1] != c:
                    ok = False
                    break
            if not ok:
                break
        if ok:
            return n
    return 1


def lamina(nativa, salida):
    """Guarda la lámina: x1, x4, silueta y grises, con 8 px de separación sobre #262626."""
    w, h = nativa.size
    x4 = nativa.resize((w * 4, h * 4), Image.NEAREST)
    sil = Image.new('RGBA', nativa.size, (0, 0, 0, 0))
    mascara = nativa.getchannel('A').point(lambda v: 255 if v else 0)
    sil.paste((0xf4, 0xef, 0xe6, 255), mask=mascara)
    sil = sil.resize((w * 4, h * 4), Image.NEAREST)
    gris = nativa.convert('LA').convert('RGBA')
    gris.putalpha(nativa.getchannel('A'))
    gris = gris.resize((w * 4, h * 4), Image.NEAREST)
    vistas = [('x1', nativa), ('x4', x4), ('silueta', sil), ('grises', gris)]

    fuente = ImageFont.load_default()
    sep, alto_rotulo = 8, 14
    ancho = sep + sum(v.width + sep for _, v in vistas)
    # el rótulo puede ser más ancho que la vista x1
    anchos = [max(v.width, int(fuente.getlength(t))) for t, v in vistas]
    ancho = sep + sum(a + sep for a in anchos)
    alto = alto_rotulo + sep * 2 + max(v.height for _, v in vistas)
    fondo = Image.new('RGBA', (ancho, alto), (0x26, 0x26, 0x26, 255))
    d = ImageDraw.Draw(fondo)
    x = sep
    for (t, v), a in zip(vistas, anchos):
        d.text((x, sep // 2), t, font=fuente, fill=(0xf4, 0xef, 0xe6, 255))
        fondo.alpha_composite(v, (x, alto_rotulo + sep))
        x += a + sep
    fondo.convert('RGB').save(salida)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('imagen')
    ap.add_argument('--extra', default='', help="colores permitidos de más, separados por coma")
    ap.add_argument('--json', action='store_true')
    ap.add_argument('--vistas', metavar='SALIDA.png', help='genera la lámina de revisión')
    a = ap.parse_args()

    im = Image.open(a.imagen).convert('RGBA')
    hist = im.getchannel('A').histogram()
    medias = sum(hist[1:255])
    n = tamano_pixel(im)
    nativa = im.resize((im.width // n, im.height // n), Image.NEAREST) if n > 1 else im

    permitidos = paleta()
    for c in filter(None, (s.strip().lower() for s in a.extra.split(','))):
        permitidos[c] = 'extra'

    cuenta = Counter()
    donde = {}
    px = nativa.load()
    for y in range(nativa.height):
        for x in range(nativa.width):
            p = px[x, y]
            if p[3] == 0:
                continue
            c = hexa(p)
            cuenta[c] += 1
            donde.setdefault(c, (x, y))
    total = sum(cuenta.values())
    fuera = {c: k for c, k in cuenta.items() if c not in permitidos}
    lista = []
    for c, k in sorted(fuera.items(), key=lambda t: -t[1])[:20]:
        cc, nombre = mas_cercano(c, permitidos)
        lista.append({'color': c, 'pixeles': k, 'primer_lugar': donde[c],
                      'mas_cercano': cc, 'nombre_mas_cercano': nombre})
    res = {
        'imagen': a.imagen,
        'tamano_pixel': n,
        'medida_nativa': f'{nativa.width}x{nativa.height}',
        'colores_usados': len(cuenta),
        'pixeles_fuera_de_paleta': sum(fuera.values()),
        'porcentaje_fuera': round(100 * sum(fuera.values()) / max(1, total), 2),
        'colores_fuera': lista,
        'transparencias_a_medias': medias,
    }
    if a.vistas:
        lamina(nativa, a.vistas)
        res['vistas'] = a.vistas
    codigo = 1 if fuera or medias else 0
    if a.json:
        print(json.dumps(res, ensure_ascii=False, indent=2))
        sys.exit(codigo)
    print(f"Imagen: {a.imagen}")
    print(f"Cada pixel del dibujo mide {n}×{n}; medida real {res['medida_nativa']}")
    print(f"Colores usados: {res['colores_usados']}")
    if fuera:
        print(f"FUERA DE PALETA: {res['pixeles_fuera_de_paleta']} pixeles ({res['porcentaje_fuera']} %)")
        for f in lista:
            print(f"  {f['color']}  {f['pixeles']} pixeles, primero en {f['primer_lugar']}; "
                  f"más cercano: {f['mas_cercano']} ({f['nombre_mas_cercano']})")
    else:
        print('Paleta: todo dentro de la paleta')
    if medias:
        print(f'TRANSPARENCIAS A MEDIAS: {medias} pixeles')
    if a.vistas:
        print(f'Lámina guardada en {a.vistas}')
    sys.exit(codigo)


if __name__ == '__main__':
    main()
