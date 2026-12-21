"""Ajuste C (noche v3): los puños se vuelven fuego azul cuando el básico evoluciona.

Antes había dos llamas sueltas flotando junto al héroe (parecía que controlaba flamas con las manos abiertas).
Ahora, por cada hoja del héroe que se usa con el básico evolucionado, sale una hoja de fuego del MISMO
número de cuadros, alineada cuadro por cuadro: solo tiene pixeles sobre los puños. Los puños se buscan
leyendo los pixeles de piel que quedan debajo de la bufanda en cada cuadro, así el fuego sigue a la mano
en quieto, caminar, cada pose de golpe, patada, barrido y embestida.

Hojas (todas con espejo, igual que el héroe):
  fuego-<hoja>.png   celda = celda del héroe + 4 px de margen por lado (para que la llama no se corte)
                     renglones = renglones de la hoja × 4 (4 parpadeos, 0.08 s cada uno)
  Cuadro (parpadeo v, cuadro k del héroe) = cuad[v * (cuadros × renglones del héroe) + k].
  Se pinta en (x del héroe − 4, y del héroe − 4).

Cada puño: el puño mismo en azul muy claro (blanco en el puño que pega), rodeado de fuego que se aplasta
contra él (misma masa en los 4 parpadeos) y una o dos lenguas que salen hacia atrás o arriba del movimiento.
Solo cambian las puntas entre parpadeos.
"""
import math
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muestra_corregida as C           # noqa: E402
import pulido_e1_arte as E               # noqa: E402

ARTE = os.path.join(C.RAIZ, 'juego', 'arte')
M = 4                                     # margen por lado
PARPADEOS = 4

PIEL = {(0xfc, 0xd2, 0xa3), (0xe7, 0x98, 0x77)}
BUFANDA = {(0xd6, 0x2b, 0x33), (0xa0, 0x1d, 0x2b)}

# hoja: (cuadros, renglones)
HOJAS = {
    'heroe': (10, 1),
    'heroe-golpes': (10, 6),
    'heroe-patada': (3, 1),
    'heroe-barrido': (4, 1),
    'heroe-embestida': (5, 1),
}

# Por cada parpadeo: cuánto se alarga la lengua, cuánto se mece (grados) y dónde salta una brasa.
PARP = [
    dict(largo=1.00, mece=-10, brasa=None),
    dict(largo=1.22, mece=4, brasa=None),
    dict(largo=0.86, mece=12, brasa=None),
    dict(largo=1.12, mece=-2, brasa=None),
]


def manos(im, x0, y0, w, h):
    """Pixeles de piel debajo de la bufanda, agrupados por mano (4 vecinos)."""
    def px(x, y):
        return im.getpixel((x0 + x, y0 + y))
    piel = {(x, y) for y in range(h) for x in range(w) if px(x, y)[3] and px(x, y)[:3] in PIEL}
    filas = [y for y in range(h) for x in range(w) if px(x, y)[3] and px(x, y)[:3] in BUFANDA]
    if not filas:
        return [], h
    cuello = min(filas)
    sal, visto = [], set()
    for p in sorted(piel):
        if p in visto:
            continue
        pila, grupo = [p], []
        visto.add(p)
        while pila:
            q = pila.pop()
            grupo.append(q)
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                r = (q[0] + dx, q[1] + dy)
                if r in piel and r not in visto:
                    visto.add(r)
                    pila.append(r)
        if min(y for _, y in grupo) >= cuello:
            sal.append(sorted(grupo))
    return sal, cuello


def viento(hoja, renglon, cuadro, mano, otra, w):
    """Hacia dónde salen las lenguas (grados: -90 arriba, 180 atrás), qué tan largas y si es el puño que pega."""
    cx = sum(x for x, _ in mano) / len(mano)
    delante = cx >= sum(x for x, _ in otra) / len(otra) if otra else True
    afuera = -1 if not delante else 1                              # cada mano se abre hacia su lado (no tapa la manga)
    if hoja == 'heroe':
        return -90 + afuera * 25 - (0 if cuadro < 2 else 6), 4.6, False, afuera   # quieto: sube; caminando: un poco atrás
    if hoja == 'heroe-golpes':
        if not delante:
            return -120, 3.2, False, 1                               # la mano de atrás arde tranquila
        return {0: (-160, 6.0, True, 1),     # golpe 1: puño estirado, el fuego se queda atrás
                1: (-150, 5.4, True, 1),     # golpe 2
                2: (-75, 5.0, False, -1),    # carga junto al pecho: sube
                3: (-165, 6.8, True, 1),     # remate: el más largo
                4: (-100, 5.0, False, 1),    # arranca abajo
                5: (-150, 6.0, True, 1)}[renglon]
    if hoja == 'heroe-patada':
        return -90 + afuera * 18, 4.6, False, afuera
    if hoja == 'heroe-barrido':
        return -120, 4.6, False, 1
    return -165, 5.4, delante, 1                                     # embestida: el fuego se va hacia atrás


def _pegados(capa, semillas):
    """Solo los pixeles unidos (8 vecinos) al puño: nada de chispas sueltas flotando."""
    vivos, pila = set(), [q for q in semillas if q in capa.px]
    vivos.update(pila)
    while pila:
        x, y = pila.pop()
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                q = (x + dx, y + dy)
                if q in capa.px and q not in vivos:
                    vivos.add(q)
                    pila.append(q)
    for q in list(capa.px):
        if q not in vivos:
            del capa.px[q]


def fuego_cuadro(im, x0, y0, w, h, hoja, renglon, cuadro, v):
    c = E.L(w + 2 * M, h + 2 * M)
    grupos, cuello = manos(im, x0, y0, w, h)
    nucleos = []
    for i, mano in enumerate(grupos):
        otra = grupos[1 - i] if len(grupos) == 2 else None
        ang, largo, pega, lado = viento(hoja, renglon, cuadro, mano, otra, w)
        pm = PARP[(v + i * 2) % PARPADEOS]                           # las dos manos no parpadean a la vez
        mano = [(x + M, y + M) for x, y in mano]
        cx = sum(x for x, _ in mano) / len(mano) + 0.5
        cy = sum(y for _, y in mano) / len(mano) + 0.5
        a = ang + pm['mece']
        ra = math.radians(a)
        if pega:
            # puño que pega: bola de 5×5 (blanco, azul muy claro, azul claro) con filo oscuro, y la cola atrás
            trazos = [[(cx, cy, 2.6)],
                      E.lengua(cx, cy, largo * pm['largo'], a, 1.9, curva=1.6 if abs(ang) > 120 else 0.0),
                      E.lengua(cx, cy, largo * 0.62 * (2.1 - pm['largo']), a + lado * 36, 1.3, curva=0.8)]
        else:
            # mano que arde quieta: llama ancha y redonda pegada al puño; la punta sale 1-2 px como máximo
            bx, by = cx + math.cos(ra) * 1.3, cy + math.sin(ra) * 1.3
            punta = 1.2 + 0.9 * (pm['largo'] - 0.86) / 0.36                # 1.2 a 2.1 px según el parpadeo
            trazos = [[(x + 0.5, y + 0.5, 1.7) for x, y in mano], [(bx, by, 2.2)],
                      E.lengua(bx + math.cos(ra) * 1.6, by + math.sin(ra) * 1.6, punta, a, 1.0, pasos=6)]
        m = E.mascara_llama(c.w, c.h, trazos)
        capa = E.L(c.w, c.h)
        E.sombrea(capa, m, '234')
        capa.filo('1')
        for (x, y), col in list(capa.px.items()):                   # el filo oscuro solo por fuera del héroe
            hx, hy = x - M, y - M                                    # (sobre la manga se ve la manga, no un guante);
            cerca = pega and (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= 3.6 ** 2   # la bola del golpe lo lleva siempre
            if col == '1' and not cerca and 0 <= hx < w and 0 <= hy < h and im.getpixel((x0 + hx, y0 + hy))[3]:
                del capa.px[(x, y)]
        if pega:                                                     # centro de la bola: blanco y azul muy claro
            for (x, y) in list(capa.px):
                d2 = (x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2
                if d2 <= 1.2 ** 2:
                    capa.px[(x, y)] = 'w'
                elif d2 <= 1.9 ** 2 and capa.px[(x, y)] in ('2', '3'):
                    capa.px[(x, y)] = '4'
        else:
            for x, y in mano:                                        # el puño brilla más que la llama
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if capa.g(x + dx, y + dy) in ('2', '3'):
                        capa.p(x + dx, y + dy, '4')
                capa.p(x, y, '4')
        _pegados(capa, mano)
        nucleos.append(capa)
    for capa in nucleos:
        c.encima(capa)
    return c.imagen()


def hoja_fuego(nombre, n, filas):
    im = Image.open(os.path.join(ARTE, nombre + '.png')).convert('RGBA')
    w, h = im.width // n, im.height // filas
    W, H = w + 2 * M, h + 2 * M
    sal = Image.new('RGBA', (W * n, H * filas * PARPADEOS), (0, 0, 0, 0))
    for v in range(PARPADEOS):
        for r in range(filas):
            for k in range(n):
                cu = fuego_cuadro(im, k * w, r * h, w, h, nombre, r, k, v)
                sal.alpha_composite(cu, (k * W, (v * filas + r) * H))
    return sal


def hojas():
    """Lee las hojas del héroe ya guardadas en juego/arte (por eso va al final de arte_juego.py)."""
    return {f'fuego-{n}.png': hoja_fuego(n, k, f) for n, (k, f) in HOJAS.items()}


def lamina(z=6):
    """Héroe con su fuego encima, todas las hojas, para revisar (parpadeo 0 y 1)."""
    filas = []
    for n, (k, f) in HOJAS.items():
        im = Image.open(os.path.join(ARTE, n + '.png')).convert('RGBA')
        fu = hoja_fuego(n, k, f)
        w, h = im.width // k, im.height // f
        W, H = w + 2 * M, h + 2 * M
        for v in (0, 1):
            for r in range(f):
                fila = Image.new('RGBA', (W * k, H), (44, 40, 56, 255))
                for j in range(k):
                    fila.alpha_composite(im.crop((j * w, r * h, j * w + w, r * h + h)), (j * W + M, M))
                    fila.alpha_composite(fu.crop((j * W, (v * f + r) * H, j * W + W, (v * f + r) * H + H)), (j * W, 0))
                filas.append(fila)
    ancho = max(f.width for f in filas)
    alto = sum(f.height + 2 for f in filas)
    lam = Image.new('RGBA', (ancho, alto), (20, 18, 28, 255))
    y = 0
    for f in filas:
        lam.alpha_composite(f, (0, y))
        y += f.height + 2
    return lam.resize((lam.width * z, lam.height * z), Image.NEAREST)


if __name__ == '__main__':
    sal = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(sal, exist_ok=True)
    for nombre, h in hojas().items():
        h.save(os.path.join(sal, nombre))
        print(nombre, h.size)
    lamina().save(os.path.join(sal, 'lamina-punos.png'))
