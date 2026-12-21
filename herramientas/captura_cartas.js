// Captura la pantalla de elegir carta (subir de nivel) en un celular simulado. Guarda en assets/demos/entrega2/.
// Uso: node herramientas/captura_cartas.js
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const DEMOS = process.env.DEMOS || path.join(RAIZ, 'assets', 'demos', 'entrega2');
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
  const fallas = [];
  pagina.on('pageerror', (e) => fallas.push('error: ' + e.message));
  // Los dibujos y el sonido que aún no existen (404) no cuentan como falla.
  pagina.on('console', (m) => { if (m.type() === 'error' && !/404/.test(m.text())) fallas.push('consola: ' + m.text()); });
  const foto = (n) => pagina.screenshot({ path: path.join(DEMOS, n) });
  const estado = () => pagina.evaluate(() => { const j = window.__juego.J; return { estado: j.estado, nivel: j.nivel, habs: j.habs.length, sellos: j.habs.map((h) => h.sellos.length) }; });

  await pagina.goto(url);
  await pagina.waitForSelector('#panel button');
  await pagina.tap('#panel button:has-text("Jugar")');
  await pagina.waitForTimeout(300);
  await pagina.evaluate(() => {
    const g = window.__juego, ids = Object.keys(g.HABILIDADES);
    g.daHabilidad(ids[0]); g.daHabilidad(ids[1]);
    g.daSello(Object.keys(g.HABILIDADES[ids[0]].sellos)[0], 0);
    g.J.equipo = ids.slice(0, 6);
    g.J.xp = g.J.xpMeta;
    subeNivel(true);                                   // true = una carta de cada tipo para la captura
  });
  const antes = await estado();
  await pagina.waitForTimeout(150);
  await foto('5-cartas-entrando.png');
  await pagina.waitForTimeout(650);
  await foto('4-cartas.png');

  // Toque a los 0.4 s ya sí responde; elegir la mejora (tercera carta) y ver que el juego sigue en pausa 0.25 s
  await pagina.tap('#panel button.carta >> nth=2');
  await pagina.waitForTimeout(100);
  const durante = await estado();
  await pagina.waitForTimeout(400);
  const despues = await estado();
  await pagina.waitForTimeout(500);
  console.log('antes', JSON.stringify(antes), '\ndurante', JSON.stringify(durante), '\ndespués', JSON.stringify(despues));
  if (durante.estado !== 'nivel') fallas.push('no estaba en pausa mientras destellaba');
  if (despues.estado !== 'jugando') fallas.push('no volvió el juego');

  // Toque accidental en los primeros 0.4 s: no debe elegir
  await pagina.evaluate(() => { const j = window.__juego.J; j.xp = j.xpMeta; subeNivel(true); });
  await pagina.evaluate(() => document.querySelector('#panel button.carta').click());
  await pagina.waitForTimeout(100);
  if ((await estado()).estado !== 'nivel') fallas.push('una carta respondió antes de 0.4 s');
  // Teclado: abajo, abajo, Enter
  await pagina.waitForTimeout(500);
  await pagina.keyboard.press('ArrowDown');
  await pagina.keyboard.press('ArrowDown');
  await pagina.keyboard.press('Enter');
  await pagina.waitForTimeout(600);
  if ((await estado()).estado !== 'jugando') fallas.push('el teclado no eligió');

  await navegador.close();
  s.close();
  console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas');
})();
