"""Pasa las piezas aprobadas a la carpeta del juego (juego/arte/).

Regla del dueño: todo dibujo nuevo entra directo al juego. Este es el único camino:
cada pieza aprobada se agrega aquí y el juego la carga desde juego/arte/.
"""
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(__file__))
import muestra_corregida as C   # noqa: E402
import muestra_detallada as M   # noqa: E402
import heroe_v2 as V            # noqa: E402
import mapa_piezas               # noqa: E402
import animaciones as A          # noqa: E402
import golpes                    # noqa: E402
import habilidades               # noqa: E402
import escombros_arte            # noqa: E402
import entrega2_arte             # noqa: E402
import forma_arte                # noqa: E402
import titulo_arte               # noqa: E402
import cartas_arte               # noqa: E402
import objetos_arte              # noqa: E402
import noche_v3_arte             # noqa: E402
import noche_v3_estrella         # noqa: E402
import noche_v3_ulti             # noqa: E402
import noche_v3_botin            # noqa: E402
import pulido_e1_arte             # noqa: E402
import pulido_e2_arte             # noqa: E402
import pulido_e3_arte             # noqa: E402
import pulido_e4_arte             # noqa: E402
import pulido_e5_arte             # noqa: E402
import punos_fuego_arte           # noqa: E402
import goyo_yogo_arte             # noqa: E402
import goyo_juego_arte            # noqa: E402
import itadori_juego_arte         # noqa: E402
import dominios_vacio             # noqa: E402
import dominios_letras            # noqa: E402
import dominios_santuario         # noqa: E402
import dominios_sukuna            # noqa: E402

ARTE = os.path.join(C.RAIZ, 'juego', 'arte')
FONDO = (25, 22, 34)


def icono(busto, lado):
    """Icono de la app: el retrato del héroe en pixeles enteros, apoyado en la orilla de abajo, sobre fondo oscuro."""
    z = max(1, round(lado * 0.86 / busto.width))
    g = busto.resize((busto.width * z, busto.height * z), Image.NEAREST)
    im = Image.new('RGBA', (lado, lado), FONDO + (255,))
    im.alpha_composite(g, ((lado - g.width) // 2, lado - g.height if g.height <= lado else -3 * z))
    return im.convert('RGB')


def todo():
    os.makedirs(ARTE, exist_ok=True)
    cuadros = A.heroe_cuadros()                          # opción 2 aprobada, con filo azul apagado en la ropa (sin borde claro): quieto y caminar
    A.tira(cuadros).save(os.path.join(ARTE, 'heroe.png'))
    for nombre in C.ENEMIGOS:                            # enemigos aprobados, con contorno lila: cuadros de andar
        A.tira(A.enemigo_cuadros(nombre)).save(os.path.join(ARTE, f'enemigo-{nombre}.png'))
    for archivo, hoja in golpes.hojas().items():         # básico de 3 golpes y esquivar: poses, efectos y botón
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in habilidades.hojas().items():    # habilidades de Itadori: efectos y botones
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in escombros_arte.hojas().items():    # entrega 1: golpe grande, grietas, rocas y botón
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in entrega2_arte.hojas().items():     # entrega 2: Barrido y Embestida
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in forma_arte.hojas().items():        # Forma Sukuna (docs/noche-medidas.md)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in titulo_arte.hojas().items():       # pantalla de título y botón de pausa
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in cartas_arte.hojas().items():       # cartas de subir nivel: iconos de mejora, sellito y candado
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in objetos_arte.hojas().items():      # entrega 3: cosas que se rompen y objetos
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in noche_v3_arte.hojas().items():     # noche v3: fuego azul de la evolución del básico
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in noche_v3_estrella.hojas().items():  # noche v3: estrella (Black Flash)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in noche_v3_ulti.hojas().items():      # noche v3: altares, barrera, flechas, esfera
        hoja.save(os.path.join(ARTE, archivo))
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in noche_v3_botin.hojas().items():     # noche v3: monedas, gotas de sangre, íconos de la tienda
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in pulido_e1_arte.hojas().items():     # pulido E1: golpes, Patada Manji y fuego azul (reemplaza)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in pulido_e2_arte.hojas().items():     # pulido E2: Puño divergente y Black Flash (reemplaza)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in pulido_e3_arte.hojas().items():     # pulido E3: ataques de la Forma Sukuna (reemplaza)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in pulido_e4_arte.hojas().items():     # pulido E4: Sangre perforante y Agarre (reemplaza)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in pulido_e5_arte.hojas().items():     # pulido E5: altar, barrera, dedos y esquiva (reemplaza)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in punos_fuego_arte.hojas().items():   # ajuste C: puños de fuego azul (lee las hojas del héroe ya guardadas: va al final)
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in goyo_yogo_arte.hojas().items():    # tanda Goyo y Yogo: Goyo, Yogo, choque de dominios
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in goyo_juego_arte.hojas().items():   # Goyo nuevo de 38 px: movimientos, poderes y retratos
        hoja.save(os.path.join(ARTE, archivo))
    for archivo, hoja in itadori_juego_arte.hojas().items():  # Itadori nuevo: movimientos, efectos y estelas
        hoja.save(os.path.join(ARTE, archivo))
    for mod in (dominios_vacio, dominios_letras, dominios_santuario, dominios_sukuna):           # los dos dominios rehechos (docs/rehacer-dominios.md)
        for archivo, hoja in mod.hojas().items():
            hoja.save(os.path.join(ARTE, archivo))
    goyo_juego_arte.escribe_js()
    itadori_juego_arte.escribe_js()
    mapa_piezas.guarda()                                 # suelo redibujado en piezas (ciudad sin fin)
    for lado in (192, 512):
        icono(itadori_juego_arte.busto(), lado).save(os.path.join(ARTE, f'icono-{lado}.png'), optimize=True)


if __name__ == '__main__':
    todo()
    for f in sorted(os.listdir(ARTE)):
        print(f, Image.open(os.path.join(ARTE, f)).size, os.path.getsize(os.path.join(ARTE, f)) // 1024, 'KB')
