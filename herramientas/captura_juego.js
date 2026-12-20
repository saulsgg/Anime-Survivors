// Abre el juego en un celular simulado, lo juega con el dedo y guarda capturas en assets/demos/.
// Uso: node herramientas/captura_juego.js [prefijo]     (por defecto: e1-juego)
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const DEMOS = path.join(RAIZ, 'assets', 'demos');
const prefijo = process.argv[2] || 'e1-juego';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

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
  const s = await servidor();
  const url = `http://127.0.0.1:${s.address().port}/`;
  const navegador = await chromium.launch();
  const celular = devices[process.env.CELULAR || 'Pixel 7'];
  const contexto = await navegador.newContext({ ...celular });
  const pagina = await contexto.newPage();
  const fallas = [];
  pagina.on('pageerror', (e) => fallas.push('error: ' + e.message));
  pagina.on('console', (m) => { if (m.type() === 'error') fallas.push('consola: ' + m.text()); });
  pagina.on('requestfailed', (r) => fallas.push('no cargó: ' + r.url()));

  const foto = (nombre) => pagina.screenshot({ path: path.join(DEMOS, `${prefijo}-${nombre}.png`) });
  const estado = () => pagina.evaluate(() => { const j = window.__juego.J; return { estado: j.estado, t: j.t, nivel: j.nivel, vida: j.heroe.vida, enemigos: j.enemigos.length, bajas: j.bajas, x: j.heroe.x, y: j.heroe.y }; });

  await pagina.goto(url);
  await pagina.waitForSelector('#panel button');
  await foto('1-inicio');
  await pagina.tap('#panel button');

  // Dedo de verdad: tocar y arrastrar, sosteniendo.
  const dedo = await contexto.newCDPSession(pagina);
  const toca = (tipo, x, y) => dedo.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: tipo === 'touchEnd' ? [] : [{ x, y }] });
  const ancho = celular.viewport.width, alto = celular.viewport.height;
  const antes = await estado();
  await toca('touchStart', ancho * 0.5, alto * 0.75);
  for (let i = 1; i <= 10; i++) await toca('touchMove', ancho * 0.5 + i * 6, alto * 0.75 - i * 3);
  await pagina.waitForTimeout(1500);
  const despues = await estado();
  console.log('se movió con el dedo:', (despues.x - antes.x).toFixed(1), (despues.y - antes.y).toFixed(1));
  await toca('touchEnd');

  // Adelantar la partida (mismo juego, sin esperar): pasea en círculos y elige mejoras al azar.
  let fotoNivel = false;
  const hasta = Number(process.env.SEGUNDOS || 75);
  for (let vueltas = 0; vueltas < 400; vueltas++) {
    const e = await estado();
    if (e.estado === 'fin' || e.t >= hasta) break;
    if (e.estado === 'nivel') {
      if (!fotoNivel) { await pagina.waitForTimeout(100); await foto('3-nivel'); fotoNivel = true; }
      await pagina.tap('#panel button');
      continue;
    }
    await pagina.evaluate(() => {
      // Jugador de prueba: huye si tiene enemigos cerca; si no, va por la energía más cercana.
      const g = window.__juego, J = g.J, h = J.heroe;
      for (let i = 0; i < 60 && J.estado === 'jugando'; i++) {
        let fx = 0, fy = 0, peligro = false;
        for (const e of J.enemigos) {
          const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
          if (d < 36) { fx += dx / d / d; fy += dy / d / d; peligro = true; }
        }
        if (!peligro) {
          let mejor = null, dm = 1e9;
          for (const m of J.gemas) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < dm) { dm = d; mejor = m; } }
          if (mejor) { fx = mejor.x - h.x; fy = mejor.y - h.y; }
        }
        const f = Math.hypot(fx, fy);
        if (f > 0.0001) { h.x += fx / f * h.vel / 30; h.y += fy / f * h.vel / 30; }
        g.paso(1 / 30);
      }
    });
  }
  console.log('tras adelantar:', JSON.stringify(await estado()));

  // Captura jugando: dedo puesto, horda encima.
  if ((await estado()).estado === 'nivel') await pagina.tap('#panel button');
  if ((await estado()).estado === 'jugando') {
    await toca('touchStart', ancho * 0.55, alto * 0.78);
    for (let i = 1; i <= 8; i++) await toca('touchMove', ancho * 0.55 - i * 7, alto * 0.78 - i * 4);
    await pagina.waitForTimeout(700);
    await foto('2-jugando');
    await toca('touchEnd');
  }

  // Dejarse alcanzar para ver el final.
  if (process.env.FINAL !== 'no') {
    for (let vueltas = 0; vueltas < 300; vueltas++) {
      const e = await estado();
      if (e.estado === 'fin') break;
      if (e.estado === 'nivel') { await pagina.tap('#panel button'); continue; }
      await pagina.evaluate(() => { const g = window.__juego; for (let i = 0; i < 60 && g.J.estado === 'jugando'; i++) g.paso(1 / 30); });
    }
    await pagina.waitForTimeout(100);
    await foto('4-fin');
    await pagina.tap('#panel button');
    console.log('otra vez:', JSON.stringify(await estado()));
  }

  console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
  await navegador.close();
  s.close();
})().catch((e) => { console.error(e); process.exit(1); });
