"""Arma un GIF con los cuadros que deja `VIDEO=1 node herramientas/captura_juego.js`.
Uso: python3 herramientas/video_juego.py CARPETA SALIDA.gif [--zoom 2] [--recorte ANCHOxALTO]
La duración de cada cuadro sale de tiempos.json (hora de juego), no del reloj de la captura."""
import argparse, json, os, sys
from PIL import Image

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('carpeta'); ap.add_argument('salida')
    ap.add_argument('--zoom', type=int, default=2)
    ap.add_argument('--recorte', default=None, help='ANCHOxALTO en pixeles de juego, centrado en (ancho/2, 55%% del alto)')
    a = ap.parse_args()
    tiempos = json.load(open(os.path.join(a.carpeta, 'tiempos.json')))
    n = len(tiempos)
    if n < 2: sys.exit('Hacen falta al menos 2 cuadros')
    cuadros = []
    for i in range(n):
        im = Image.open(os.path.join(a.carpeta, '%03d.png' % i)).convert('RGB')
        if a.recorte:
            cw, ch = (int(v) for v in a.recorte.lower().split('x'))
            x0 = round(im.width / 2 - cw / 2); y0 = round(im.height * 0.55 - ch / 2)
            x0 = max(0, min(x0, im.width - cw)); y0 = max(0, min(y0, im.height - ch))
            im = im.crop((x0, y0, x0 + min(cw, im.width), y0 + min(ch, im.height)))
        if a.zoom > 1:
            im = im.resize((im.width * a.zoom, im.height * a.zoom), Image.NEAREST)
        cuadros.append(im.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE))
    dur = []
    for i in range(n):
        d = (tiempos[i + 1] - tiempos[i]) * 1000 if i + 1 < n else (dur[-1] if dur else 66)
        dur.append(max(20, int(round(d / 10.0)) * 10))
    cuadros[0].save(a.salida, save_all=True, append_images=cuadros[1:], duration=dur, loop=0, optimize=True)
    print('archivo: %.2f MB | cuadros: %d | duración: %.1f s' % (os.path.getsize(a.salida) / 1e6, n, sum(dur) / 1000))

main()
