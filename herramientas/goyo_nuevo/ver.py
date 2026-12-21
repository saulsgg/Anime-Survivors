import sys, importlib
from PIL import Image
mod = importlib.import_module(sys.argv[1]); out = sys.argv[2]; Z = int(sys.argv[3]) if len(sys.argv) > 3 else 8
fs = [mod.dibuja('quieto', i / 2) for i in range(1)] + [mod.dibuja('camina', i / 8) for i in range(8)]
fs = [f.imagen() for f in fs]
w, h = fs[0].size
cols = 5
im = Image.new('RGB', (w * cols * Z, h * 2 * Z), (36, 40, 49))
for i, f in enumerate(fs):
    g = f.resize((w * Z, h * Z), 0); im.paste(g, ((i % cols) * w * Z, (i // cols) * h * Z), g)
im.save(out)
