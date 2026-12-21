// Capturas de la entrega 3b (reloj, talismán, dedo de Sukuna y monstruo élite) en un celular simulado 412x915 a escala 2, en modo prueba.
// Guarda en assets/demos/entrega3/ con prefijo «3b-». Uso: NODE_PATH=/opt/node-tools/node_modules node herramientas/captura_objetos3b.js
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const DEMOS = process.env.DEMOS || path.join(RAIZ, 'assets', 'demos', 'entrega3');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

function servidor() {
  return new Promise((bien) => {
    const s = http.createServer((req, res) => {
      const ruta = path.normalize(decodeURIComponent(req.url.split('?')[0]));
      const archivo = path.join(RAIZ, ruta === path.sep ? 'index.html' : ruta);
      if (!archivo.startsWith(RAIZ) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TIPOS[path.extname(archivo)] || 'application/octet-stream' });
      fs.createReadStream(archivo).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => bien(s));
  });
}

(async () => {
  fs.mkdirSync(DEMOS, { recursive: true });
  const s = await servidor();
  const url = `http://127.0.0.1:${s.address().port}/`;
  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ ...devices['Pixel 7'], viewport: { width: 412, height: 915 }, screen: { width: 412, height: 915 }, deviceScaleFactor: 2 });
  const pagina = await contexto.newPage();
  const aux = await contexto.newPage();                  // solo para ampliar recortes
  const fallas = [];
  pagina.on('pageerror', (e) => fallas.push('error: ' + e.message));
  pagina.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) fallas.push('consola: ' + m.text()); });

  // Foto completa y recorte ampliado x3 (vecino más cercano) de 160x160 px de pantalla centrados entre el héroe y window.__foco.
  async function foto(nombre) {
    await pagina.screenshot({ path: path.join(DEMOS, nombre) });
    const c = await pagina.evaluate(() => {
      const h = window.__juego.J.heroe, f = window.__foco || [];
      let mx = 0, my = 0;                                // punto medio entre el héroe y el centro de lo que se quiere ver
      if (f.length) { mx = (f.reduce((a, p) => a + p[0], 0) / f.length - h.x) / 2; my = (f.reduce((a, p) => a + p[1], 0) / f.length - h.y) / 2; }
      return { x: ((VW >> 1) + mx) * ESC / DPR, y: (Math.round(VH * 0.55) - 12 + my) * ESC / DPR, w: innerWidth, h: innerHeight };
    });
    const T = 160;
    const x = Math.max(0, Math.min(c.w - T, Math.round(c.x - T / 2))), y = Math.max(0, Math.min(c.h - T, Math.round(c.y - T / 2)));
    const buf = await pagina.screenshot({ clip: { x, y, width: T, height: T } });
    await aux.setContent(`<body style="margin:0;background:#000"><canvas id="c"></canvas></body>`);
    const png = await aux.evaluate(async (b64) => {
      const img = new Image();
      await new Promise((ok) => { img.onload = ok; img.src = 'data:image/png;base64,' + b64; });
      const cv = document.getElementById('c'), k = 3;
      cv.width = img.width * k; cv.height = img.height * k;
      const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
      g.drawImage(img, 0, 0, cv.width, cv.height);
      return cv.toDataURL('image/png').split(',')[1];
    }, buf.toString('base64'));
    fs.writeFileSync(path.join(DEMOS, nombre.replace('.png', '-zoom.png')), Buffer.from(png, 'base64'));
  }

  // Limpia la escena: héroe quieto, sin nada que aparezca solo, ni nada congelado/élite de antes, y unos monstruos alrededor.
  const prepara = (op) => pagina.evaluate((op) => {
    window.paso = window.__pasoOrig;                     // descongela
    const J = window.__juego.J, h = J.heroe;
    window.combo = () => {};                             // el héroe no pega solo
    J.aparece = 1e9; J.xp = 0; J.xpMeta = 1e9;           // sin subir de nivel
    J.romp.sig = 1e9;
    J.fx = null;                                         // sin reloj, onda ni aura de antes
    for (const k of ['enemigos', 'rompibles', 'rotos', 'pedazos', 'objetos', 'gemas', 'chispas', 'numeros']) J[k] = [];
    h.x = INICIO.x; h.y = INICIO.y; h.vx = 0; h.vy = 0;
    window.__foco = [];
    h.vida = h.vidaMax = 1e5; h.inv = 0; h.intocable = 0;
    for (let i = 0; i < op.monstruos; i++) {
      creaEnemigo();
      const e = J.enemigos[J.enemigos.length - 1], a = (i / op.monstruos) * Math.PI * 2 + Math.random() * 0.4, r = op.rMin + Math.random() * (op.rMax - op.rMin);
      e.x = h.x + Math.cos(a) * r; e.y = h.y + Math.sin(a) * r * 0.8;
    }
  }, op);
  // Congela el juego (el dibujo sigue): la foto sale exactamente en ese instante.
  const congela = () => pagina.evaluate(() => { window.paso = () => {}; });

  await pagina.goto(url);
  await pagina.waitForSelector('#panel button');
  await pagina.tap('#panel button:has-text("Modo prueba")');
  await pagina.waitForSelector('#panel button:text-is("Jugar")');
  await pagina.tap('#panel button:text-is("Jugar")');
  await pagina.waitForFunction(() => window.__juego.J.estado === 'jugando' && window.__juego.J.prueba);
  await pagina.evaluate(() => { window.__pasoOrig = window.paso; });
  await pagina.waitForTimeout(500);
  const raf = () => pagina.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));

  // 1. Los tres objetos nuevos en el suelo junto al héroe
  await prepara({ monstruos: 8, rMin: 90, rMax: 150 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe;
    [['reloj', -22, 12], ['talisman', 0, 26], ['dedo', 22, 12]].forEach(([t, dx, dy]) => {
      const o = sueltaObjeto(t, h.x + dx, h.y + dy, h.x + dx, h.y + dy);
      o.t = 0;
    });
    window.__foco = [[h.x, h.y + 24]];
  });
  await pagina.waitForTimeout(500);
  await foto('3b-1-objetos.png');
  console.log('objetos en suelo:', await pagina.evaluate(() => window.__juego.J.objetos.map((o) => o.tipo).join(',')));

  // 2. Reloj recién recogido: monstruos helados y cuenta atrás
  await prepara({ monstruos: 26, rMin: 45, rMax: 150 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe;
    const o = sueltaObjeto('reloj', h.x, h.y, h.x, h.y); o.t = 1;
    window.__foco = [[h.x, h.y]];
  });
  await pagina.waitForFunction(() => { const J = window.__juego.J; return J.fx && J.fx.congFin > J.t; }, null, { timeout: 5000, polling: 'raf' });
  await pagina.waitForTimeout(120);
  await congela();
  await raf();
  await foto('3b-2-reloj.png');
  console.log('congelados:', await pagina.evaluate(() => { const J = window.__juego.J; return J.enemigos.filter((e) => e.congHasta > J.t).length + ' de ' + J.enemigos.length + ', cuenta ' + Math.ceil(J.fx.congFin - J.t); }));

  // 3. Talismán: onda dorada. La onda crece hasta ~670 px de juego en 0.6 s, así que a 0.3 s el anillo ya es más ancho que la pantalla
  //    (solo se ven sus arcos arriba y abajo); por eso hay dos fotos: a 0.3 s (pedida) y a 0.12 s (anillo completo en pantalla).
  async function talisman(nombre, tOnda, focoRel, lejos) {
    await prepara({ monstruos: 0, rMin: 0, rMax: 0 });
    await pagina.evaluate(({ foco, lejos }) => {
      const J = window.__juego.J, h = J.heroe;
      for (let i = 0; i < (lejos ? 24 : 34); i++) {
        creaEnemigo();
        const e = J.enemigos[J.enemigos.length - 1];
        if (lejos) {                                     // los de dentro ya cayeron; los de fuera, en las franjas de arriba y abajo
          e.x = h.x + ((i % 8) / 7 - 0.5) * 250 + (Math.random() - 0.5) * 10; e.y = h.y + 270 + Math.floor(i / 8) * 12 + Math.random() * 5;   // en filas, pasado el arco de abajo (arriba lo tapan los botones de prueba)
        } else {
          const a = (i / 34) * Math.PI * 2 + Math.random() * 0.2, r = 50 + Math.random() * 150;
          e.x = h.x + Math.cos(a) * r; e.y = h.y + Math.sin(a) * r * 0.8;
        }
      }
      const o = sueltaObjeto('talisman', h.x, h.y, h.x, h.y); o.t = 1;
      window.__foco = [[h.x + foco[0] * 2, h.y + foco[1] * 2]];   // el zoom queda a medio camino entre el héroe y el foco
    }, { foco: focoRel, lejos });
    await pagina.evaluate((tOnda) => new Promise((ok) => {
      const mira = () => { const T = window.__juego.J.fx && window.__juego.J.fx.talis; if (T && T.t >= tOnda) { window.paso = () => {}; ok(); } else requestAnimationFrame(mira); };
      mira();
    }), tOnda);
    await raf();
    await foto(nombre);
    console.log(nombre, await pagina.evaluate(() => { const J = window.__juego.J; return 't=' + J.fx.talis.t.toFixed(2) + ', radio ' + Math.round(Math.min(1, J.fx.talis.t / 0.6) * J.fx.talis.max) + ', vivos ' + J.enemigos.filter((e) => !e.muerto).length + ' de ' + J.enemigos.length; }));
  }
  await talisman('3b-3-talisman.png', 0.3, [0, 255], true);
  await talisman('3b-3-talisman-temprano.png', 0.12, [62, 92], false);

  // 4. Dedo recién recogido: aura roja y «¡ULTI LISTA!»
  await prepara({ monstruos: 8, rMin: 90, rMax: 150 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe;
    const o = sueltaObjeto('dedo', h.x, h.y, h.x, h.y); o.t = 1;
    window.__foco = [[h.x, h.y - 30]];
  });
  await pagina.evaluate(() => new Promise((ok) => {
    const mira = () => { const F = window.__juego.J.fx; if (F && F.dedoT > 0 && F.dedoT <= 0.45) { window.paso = () => {}; ok(); } else requestAnimationFrame(mira); };
    mira();
  }));
  await raf();
  await foto('3b-4-dedo.png');
  console.log('dedo:', await pagina.evaluate(() => { const J = window.__juego.J; return 'aura ' + J.fx.dedoT.toFixed(2) + ', texto ' + J.fx.textoT.toFixed(2) + ', ulti ' + J.ulti; }));

  // 5. Élite con contorno dorado y barrita de vida, rodeado de comunes
  await prepara({ monstruos: 0, rMin: 0, rMax: 0 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe;
    const el = ponElite();
    el.x = h.x + 80; el.y = h.y + 8; el.vida = el.vidaMax * 0.7;
    for (let i = 0; i < 12; i++) {
      creaEnemigo();
      const e = J.enemigos[J.enemigos.length - 1], a = (i / 12) * Math.PI * 2, r = 34 + Math.random() * 12;
      e.x = el.x + Math.cos(a) * r; e.y = el.y + Math.sin(a) * r * 0.8;
    }
    window.__foco = [[el.x, el.y - 6]];
  });
  await pagina.waitForTimeout(250);
  await congela();
  await raf();
  await foto('3b-5-elite.png');
  console.log('elite:', await pagina.evaluate(() => window.__juego.J.enemigos.filter((e) => e.elite).length + ' élite, ' + window.__juego.J.enemigos.length + ' monstruos'));

  await navegador.close();
  s.close();
  console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas');
})();
