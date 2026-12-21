// Capturas de la entrega 3a (cosas que se rompen y objetos) en un celular simulado. Guarda en assets/demos/entrega3/.
// Uso: node herramientas/captura_objetos.js   (CELULAR=... para otro aparato, DEMOS=... para otra carpeta)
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
  const contexto = await navegador.newContext({ ...devices[process.env.CELULAR || 'Pixel 7'] });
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

  // Limpia la escena: héroe quieto en su sitio, sin combo, sin nada que aparezca solo, y unos monstruos alrededor.
  const prepara = (op) => pagina.evaluate((op) => {
    const J = window.__juego.J, h = J.heroe;
    window.combo = () => {};                             // el héroe no pega solo (no rompe nada por accidente)
    J.aparece = 1e9; J.xp = 0; J.xpMeta = 1e9;                // sin subir de nivel en las fotos
     J.romp.sig = 1e9;
    for (const k of ['enemigos', 'rompibles', 'rotos', 'pedazos', 'objetos', 'gemas', 'chispas', 'numeros']) J[k] = [];
    h.x = INICIO.x; h.y = INICIO.y;
    if (op.calle) { h.x = Math.floor(INICIO.x / PASO) * PASO - 10; h.y = Math.floor(INICIO.y / PASO) * PASO + 50; }   // en la calle, pegado a la acera
    window.__foco = [];
    h.vida = op.vida; h.vidaMax = op.vidaMax; h.inv = 0; h.intocable = 0;
    for (let i = 0; i < op.monstruos; i++) {
      creaEnemigo();
      const e = J.enemigos[J.enemigos.length - 1], a = (i / op.monstruos) * Math.PI * 2 + Math.random() * 0.4, r = op.rMin + Math.random() * (op.rMax - op.rMin);
      e.x = h.x + Math.cos(a) * r; e.y = h.y + Math.sin(a) * r * 0.8;
    }
    return { x: h.x, y: h.y };
  }, op);

  await pagina.goto(url);
  await pagina.waitForSelector('#panel button');
  await pagina.tap('#panel button:has-text("Jugar")');
  await pagina.waitForSelector('#panel button:has-text("Elegir")');
  await pagina.tap('#panel button:has-text("Elegir")');
  await pagina.waitForSelector('#panel button:has-text("Al azar")');
  await pagina.tap('#panel button:has-text("Al azar")');
  await pagina.tap('#panel button:has-text("¡A pelear!")');
  await pagina.waitForFunction(() => window.__juego.J.estado === 'jugando');
  await pagina.waitForTimeout(500);
  const raf = () => pagina.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));

  // 1. Las cuatro cosas de la calle alrededor del héroe
  await prepara({ calle: true, vida: 1e5, vidaMax: 1e5, monstruos: 10, rMin: 80, rMax: 140 });
  const sitios = await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe, res = [];
    const sitio = { maquina: [26, -30], bote: [38, -10], cajas: [28, 12], farol: [24, 34] };
    window.__foco = [];
    for (const k of Object.keys(sitio)) {
      const x = Math.round(h.x + sitio[k][0]), y = Math.round(h.y + sitio[k][1]);
      ponRompible(k, x, y); window.__foco.push([x, y - 10]);
      res.push(k + (enManzana(x, y) ? ' (acera)' : ' (calle)') + ' d=' + Math.round(Math.hypot(x - h.x, y - h.y)));
    }
    res.push('heroe ' + (enManzana(h.x, h.y) ? 'EN ACERA' : 'en calle'));
    return res;
  });
  console.log('rompibles:', sitios.join(', '));
  await raf();
  await foto('1-rompibles.png');

  // 2. Un rompible justo al romperse (~0.08 s después del golpe)
  await prepara({ calle: true, vida: 1e5, vidaMax: 1e5, monstruos: 9, rMin: 80, rMax: 140 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe;
    window.__r = ponRompible('maquina', Math.round(h.x + 30), Math.round(h.y - 4));
    ponRompible('cajas', Math.round(h.x + 30), Math.round(h.y + 26));
    window.__foco = [[h.x + 30, h.y - 14], [h.x + 30, h.y + 16]];
  });
  await pagina.waitForTimeout(300);
  await pagina.evaluate(() => { lastima(window.__r, 99, 'basico'); window.__t0 = performance.now(); });
  await pagina.waitForTimeout(60);
  await foto('2-rompiendo.png');
  console.log('rotos:', await pagina.evaluate(() => ({ rotos: window.__juego.J.rotos.length, pedazos: window.__juego.J.pedazos.length, objetos: window.__juego.J.objetos.length })));

  // 3. Los cuatro objetos asentados junto al héroe
  await prepara({ vida: 1e5, vidaMax: 1e5, monstruos: 9, rMin: 80, rMax: 140 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe;
    [['onigiri', -28, 6], ['bento', -13, 26], ['ramen', 15, 27], ['iman', 29, 5]].forEach(([t, dx, dy]) => {
      const o = sueltaObjeto(t, h.x + dx, h.y + dy, h.x + dx, h.y + dy);
      o.t = 0;
    });
    window.__foco = [[h.x, h.y + 10]];
  });
  await pagina.waitForTimeout(500);
  await foto('3-objetos.png');
  console.log('objetos en suelo:', await pagina.evaluate(() => window.__juego.J.objetos.map((o) => o.tipo).join(',')));

  // 4. Vida baja y recoge un bento: se ve el +50 verde
  await prepara({ vida: 30, vidaMax: 100, monstruos: 8, rMin: 110, rMax: 150 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe, o = sueltaObjeto('bento', h.x + 14, h.y + 2, h.x + 14, h.y + 2);
    o.t = 1;
    h.vx = 0; h.vy = 0;
    setTimeout(() => { h.x += 10; }, 300);               // da el paso hacia el bento
  });
  await pagina.waitForFunction(() => window.__juego.J.numeros.some((n) => n.verde), null, { timeout: 5000, polling: 'raf' });
  await pagina.waitForTimeout(150);
  await foto('4-comer.png');
  console.log('vida tras comer:', await pagina.evaluate(() => Math.round(window.__juego.J.heroe.vida)));

  // 5. Imán: muchas gemas regadas, justo después de recogerlo
  await prepara({ vida: 1e5, vidaMax: 1e5, monstruos: 8, rMin: 100, rMax: 160 });
  await pagina.evaluate(() => {
    const J = window.__juego.J, h = J.heroe;
    for (let i = 0; i < 70; i++) {
      const a = Math.random() * Math.PI * 2, r = 45 + Math.random() * 90;
      J.gemas.push({ x: h.x + Math.cos(a) * r, y: h.y - 8 + Math.sin(a) * r * 0.9, v: 1 + (Math.random() < 0.15 ? 4 : 0) });
    }
    const o = sueltaObjeto('iman', h.x + 6, h.y + 2, h.x + 6, h.y + 2);
    o.t = 0.3;
    window.__n0 = J.gemas.length;
    window.__foco = [];
  });
  await pagina.waitForFunction(() => window.__juego.J.gemas.some((g) => g.iman), null, { timeout: 5000, polling: 'raf' });
  await pagina.waitForTimeout(280);                      // gemas a medio camino
  await foto('5-iman.png');
  console.log('gemas:', await pagina.evaluate(() => ({ al_inicio: window.__n0, ahora: window.__juego.J.gemas.length })));

  await navegador.close();
  s.close();
  console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas');
})();
