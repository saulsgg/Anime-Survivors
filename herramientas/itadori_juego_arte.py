"""Itadori nuevo: hojas para el juego (solo arma las tiras; el dibujo es de personajes/itadori*.py).

Cada cuadro mide 72x62 con los pies en (34, 57). Los golpes del básico llevan 9 renglones: fases 0..7 de la carrera
y el 8 plantado. Los puntos de puños y pies y los tiempos van a juego/itadori-hojas.js (se genera aquí; no editar a mano).
"""
import json
import os
import sys

from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(AQUI, 'personajes'), os.path.join(AQUI, 'goyo_nuevo')]
import itadori as I            # noqa: E402
import itadori_efectos as E    # noqa: E402
import itadori_movs as M       # noqa: E402
import itadori_poderes as P    # noqa: E402
import itadori_retrato as R    # noqa: E402

RAIZ = os.path.dirname(AQUI)
ALTO = 36                                    # alto del personaje de pie (para textos sobre la cabeza)
FASES = [0, 1, 2, 3, 4, 5, 6, 7, None]       # renglones de los golpes: corriendo y plantado


def _rejilla(filas):
    w, h = filas[0][0].size
    t = Image.new('RGBA', (w * len(filas[0]), h * len(filas)), (0, 0, 0, 0))
    for r, fila in enumerate(filas):
        for i, c in enumerate(fila):
            t.paste(c, (i * w, r * h))
    return t


def _puntos(im):
    w, h = im.size
    s = {(x, y) for y in range(h) for x in range(w) if im.getpixel((x, y))[3]}
    orilla = {q for q in s if any((q[0] + a, q[1] + b) not in s for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    return s, orilla


def _estela(pose):
    """Estela de velocidad (esquivar y embestida): contorno azul hueco con rayas de viento dentro, y luego rayones que se van adelgazando."""
    s, orilla = _puntos(pose)
    a, b = Image.new('RGBA', pose.size, (0, 0, 0, 0)), Image.new('RGBA', pose.size, (0, 0, 0, 0))
    azul, medio, claro = (31, 63, 196, 255), (47, 124, 240, 255), (95, 198, 255, 255)
    ys = sorted({y for _, y in s})
    for x, y in s:
        if (x, y) in orilla or y % 3 == 1:
            a.putpixel((x, y), claro if (x + 1, y) not in s else medio if (x, y) in orilla else azul)
    for y in ys[1::3]:                                     # rayones: uno cada 3 renglones, con cola hacia atras
        xs = [x for x, yy in s if yy == y]
        for x in range(max(0, min(xs) - 3 - y * 5 % 7), max(xs) - y * 3 % 4):
            b.putpixel((x, y), medio if x > (min(xs) + max(xs)) // 2 else azul)
    return [a, b]


def _menu():
    """Menú y fichas: dos cuadros de quieto recortados a 27x42 (a x2 llenan el hueco de 54x84)."""
    caja = (I.CX - 13, I.PISO - 41, I.CX + 14, I.PISO + 1)
    return _rejilla([[I.dibuja('ita', 'quieto', i).crop(caja) for i in (0, 3)]])


def busto():
    """Icono de la app: el retrato nuevo."""
    return R.retrato()


def hojas():
    h = {}
    for m, (n, _, _) in M.MOVS.items():
        fases = FASES if m in M.CORRIENDO else [None]
        h[f'ita-m-{m}.png'] = _rejilla([[I.dibuja('ita', m, i, fase=f) for i in range(n)] for f in fases])
    h['ita-fuego.png'] = _rejilla([[E.fuego(i) for i in range(4)]])
    h['ita-aura.png'] = _rejilla([[E.aura(i) for i in range(3)]])
    h['ita-estela-esq.png'] = _rejilla([_estela(I.dibuja('ita', 'esquiva', 1))])
    h['ita-estela-emb.png'] = _rejilla([_estela(I.dibuja('ita', 'embestida', 1))])
    h['ita-menu.png'] = _menu()
    h['retrato-itadori.png'] = R.retrato()
    h.update(P.hojas())
    return h


def escribe_js():
    """Tiempos y puntos (relativos a los pies, y negativa = arriba, mirando a la derecha)."""
    d = {}
    for m, (n, ms, bucle) in M.MOVS.items():
        corre = m in M.CORRIENDO
        d[m] = {'n': n, 'ms': ms, 'bucle': bucle, 'filas': len(FASES) if corre else 1}
        filas = []
        for f in (FASES if corre else [None]):
            filas.append([(I.manos('ita', m, i, fase=f), I._arma('ita', m, i, f)[2]) for i in range(n)])
        for k in ('mcerca', 'mlejos', 'pieC', 'pieL'):
            v = [[[round(q[k][0]), round(q[k][1])] if k in q else None for q, _ in fila] for fila in filas]
            d[m][k] = v if corre else v[0]
        d[m]['espalda'] = [1 if p['espalda'] else 0 for _, p in filas[-1]]
    lineas = ',\n'.join(f"  {json.dumps(m)}: {json.dumps(v, separators=(',', ':'))}" for m, v in d.items())
    with open(os.path.join(RAIZ, 'juego', 'itadori-hojas.js'), 'w') as f:
        f.write("'use strict';\n// Hecho por herramientas/itadori_juego_arte.py: no editar a mano.\n"
                "// Cada cuadro mide 72x62 y los pies están en (34, 57). Los puntos van relativos a los pies, mirando a la derecha.\n"
                "// golpe1..3: 9 renglones (0..7 corriendo, 8 plantado) y sus puntos van por [renglón][cuadro].\n"
                f"const ITA_HOJA = {{ w: {I.W}, h: {I.H}, cx: {I.CX}, piso: {I.PISO}, alto: {ALTO}, fw: {E.W}, fh: {E.H}, fcx: {E.CX}, fcy: {E.CY} }};\n"
                f"const ITA_MOVS = {{\n{lineas},\n}};\n")


if __name__ == '__main__':
    arte = os.path.join(RAIZ, 'juego', 'arte')
    for archivo, hoja in hojas().items():
        hoja.save(os.path.join(arte, archivo))
    escribe_js()
