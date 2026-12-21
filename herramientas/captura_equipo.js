// Capturas de las pantallas «Elegir personaje» y «Equipamiento» en celular simulado -> assets/demos/entrega2/
// Uso: node herramientas/captura_equipo.js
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
  const celular = devices[process.env.CELULAR || 'Pixel 7'];
  const contexto = await navegador.newContext({ ...celular });
  const pagina = await contexto.newPage();
  if (!fs.existsSync(path.join(RAIZ, 'sonidos', 'expansion.mp3'))) await pagina.route('**/sonidos/expansion.mp3', (r) => r.fulfill({ status: 200, contentType: 'audio/mpeg', body: '' }));
  const fallas = [];
  pagina.on('pageerror', (e) => fallas.push('error: ' + e.message));
  pagina.on('console', (m) => { if (m.type() === 'error') fallas.push('consola: ' + m.text()); });
  pagina.on('response', (r) => { if (r.status() === 404) fallas.push('404: ' + r.url()); });
  pagina.on('requestfailed', (r) => fallas.push('no cargó: ' + r.url()));
  const foto = (n) => pagina.screenshot({ path: path.join(DEMOS, n + '.png') });
  const icono = (i) => pagina.tap(`#panel .eq-icono:nth-of-type(${i})`);

  await pagina.goto(url);
  await pagina.waitForSelector('#panel button');
  await pagina.evaluate(() => localStorage.removeItem('as-equipo'));
  await pagina.tap('#panel button:has-text("Jugar")');
  await pagina.waitForSelector('.eq-ficha');
  await pagina.waitForTimeout(300);
  await foto('1-personaje');
  await pagina.tap('#panel button:has-text("Elegir")');
  await pagina.waitForSelector('.eq-icono');
  await icono(6);                       // Black Flash: la desmarca y muestra su información
  await icono(6);                       // otra vez: la marca
  await icono(7);                       // Ráfaga: marcada (ya hay 6 -> avisa)
  await icono(6);
  await pagina.waitForTimeout(200);
  await foto('2-equipo');
  await icono(7);                       // quita una
  await icono(7);
  await icono(8);                       // con 6 marcadas: «Quita una primero»
  await pagina.waitForTimeout(120);
  await foto('3-equipo-lleno');
  console.log('marcadas:', await pagina.evaluate(() => document.querySelectorAll('.eq-icono.on').length));
  await pagina.waitForTimeout(1100);
  // overflow horizontal
  console.log('ancho:', JSON.stringify(await pagina.evaluate(() => ({ panel: panel.scrollWidth, vista: panel.clientWidth, alto: panel.scrollHeight, altoVista: panel.clientHeight }))));
  await pagina.tap('#panel button:has-text("A pelear")');
  await pagina.waitForTimeout(600);
  console.log('partida:', JSON.stringify(await pagina.evaluate(() => ({ estado: window.__juego.J.estado, equipo: window.__juego.J.equipo, guardado: localStorage.getItem('as-equipo') }))));
  console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
  await navegador.close();
  s.close();
})();
