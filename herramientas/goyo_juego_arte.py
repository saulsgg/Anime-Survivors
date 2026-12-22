"""Goyo nuevo (38 px, diseño A aprobado): hojas para el juego.

Cada movimiento es una tira de cuadros de 72x62 con los pies en (34, 57).
Los puntos de las manos y los tiempos van a juego/goyo-hojas.js (se genera aquí; no editar a mano).
"""
import json
import os
import sys

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, 'goyo_nuevo'))
import goyo              # noqa: E402
import poderes as P      # noqa: E402
import poderes2 as Q     # noqa: E402

RAIZ = os.path.dirname(AQUI)
MUESTRAS = os.path.join(RAIZ, 'assets', 'demos', 'goyo-movimientos')


def _tira(cuadros):
    w, h = cuadros[0].size
    t = Image.new('RGBA', (w * len(cuadros), h), (0, 0, 0, 0))
    for i, c in enumerate(cuadros):
        t.paste(c, (i * w, 0))
    return t


def _vacio():
    return Image.new('RGBA', (goyo.W, goyo.H), (0, 0, 0, 0))


def hojas():
    h = {}
    for n, (k, _, _) in goyo.MOVS.items():
        h[f'goyo-m-{n}.png'] = _tira([goyo.dibuja(n, i) or _vacio() for i in range(k)])
    h['goyo-azul.png'] = _tira([Q.azul_chico(f, 30) for f in range(P.N)])
    h['goyo-rojo.png'] = _tira([Q.rojo(f, 30) for f in range(P.N)])
    for t in (16, 22):                        # bolas chicas dibujadas a su tamaño, para las manos
        h[f'goyo-azul-{t}.png'] = _tira([Q.azul_chico(f, t) for f in range(P.N)])
        h[f'goyo-rojo-{t}.png'] = _tira([Q.rojo(f, t) for f in range(P.N)])
    h['goyo-rojo-estalla.png'] = _tira([Q.rojo_estalla(f, 184) for f in range(Q.NE)])   # grande: el juego siempre la achica
    h['goyo-purpura.png'] = _tira([P.purpura(f, 150) for f in range(P.N)])
    h['goyo-azul-max.png'] = _tira([P.azul(f, 132) for f in range(P.N)])
    h['retrato-goyo.png'] = Image.open(os.path.join(MUESTRAS, 'retrato-goyo.png')).convert('RGBA')
    h['retrato-goyo-dominio.png'] = Image.open(os.path.join(MUESTRAS, 'retrato-dominio.png')).convert('RGBA')
    return h


def escribe_js():
    """Tiempos y puntos de las manos, relativos a los pies (y negativa = arriba), mirando a la derecha."""
    d = {}
    for n, (k, ms, bucle) in goyo.MOVS.items():
        d[n] = {'n': k, 'ms': ms, 'bucle': bucle}
        if n != 'tele':
            m = [goyo.manos(n, i) for i in range(k)]
            d[n]['cerca'] = [list(map(int, q['cerca'])) for q in m]
            d[n]['lejos'] = [list(map(int, q['lejos'])) for q in m]
    lineas = ',\n'.join(f"  {json.dumps(n)}: {json.dumps(v)}" for n, v in d.items())
    with open(os.path.join(RAIZ, 'juego', 'goyo-hojas.js'), 'w') as f:
        f.write("'use strict';\n// Hecho por herramientas/goyo_juego_arte.py: no editar a mano.\n"
                "// Cada cuadro mide 72x62 y los pies están en (34, 57). Las manos van relativas a los pies, mirando a la derecha.\n"
                f"const GOYO_HOJA = {{ w: {goyo.W}, h: {goyo.H}, cx: {goyo.CX}, piso: {goyo.PISO}, alto: 38 }};\n"
                f"const GOYO_MOVS = {{\n{lineas},\n}};\n")
