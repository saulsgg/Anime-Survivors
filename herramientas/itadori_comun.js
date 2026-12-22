// Lo que comparten prueba_itadori.js y captura_itadori.js: servidor local, página de celular con tiempo controlado y muñecos.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const TIPOS_MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

// Ayudas que viven dentro de la página.
function ayudas() {
  window.__pruebaCine = true;
  let reloj = 1000, cola = [];
  performance.now = () => reloj;
  window.requestAnimationFrame = (f) => cola.push(f);
  let sem = 7; Math.random = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  window.__avanza = (seg) => { const n = Math.max(1, Math.round(seg * 60)); for (let i = 0; i < n; i++) { reloj += 1000 / 60; const c = cola; cola = []; for (const f of c) f(reloj); } };
  // partida limpia de Itadori: sin monstruos que salgan solos, sin subir de nivel
  window.__nuevo = () => {
    eligePersonaje('itadori');
    teclas.clear();
    __juego.empieza();
    J.aparece = 1e9; J.xpMeta = 1e9; J.enemigos.length = 0; J.rompibles.length = 0; J.altares = [];
    J.heroe.vida = J.heroe.vidaMax = 1e9;
  };
  // muñeco quieto a (dx, dy) del pecho del héroe
  window.__mono = (dx, dy, mas) => {
    const e = creaEnemigo('masa'), h = J.heroe;
    Object.assign(e, { x: h.x + dx, y: h.y - PECHO + dy + e.sp.h * 0.45, vel: 0, dano: 0, vida: 1e6, vidaMax: 1e6 }, mas || {});
    return e;
  };
  window.__fijo = (e, dx, dy) => { e.x = J.heroe.x + dx; e.y = J.heroe.y - PECHO + dy + e.sp.h * 0.45; e.empuje = 0; e.ex = 0; e.ey = 0; };
  // usa una habilidad contra dos muñecos (sin el básico, para que no estorbe)
  window.__usa = (id, extra, lejos) => {
    J.arma.reloj = 1e9;
    __mono(lejos || 22, 0); __mono((lejos || 22) + 10, 14);
    __juego.daHabilidad(id);
    const i = J.habs.findIndex((x) => x.id === id);
    J.habs[i].espera = 0;
    __juego.usaHabilidad(i);
    Object.assign(J.hab || {}, extra || {});
  };
}

async function abreJuego() {
  const s = http.createServer((q, r) => {
    const a = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/$/, '/index.html'));
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TIPOS_MIME[path.extname(a)] || 'application/octet-stream' }); fs.createReadStream(a).pipe(r);
  });
  await new Promise((b) => s.listen(0, '127.0.0.1', b));
  const nav = await chromium.launch();
  const consola = [];
  const pag = await (await nav.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block' })).newPage();
  pag.on('pageerror', (e) => consola.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  pag.on('console', (m) => { if (m.type() === 'error' && !/\/sonidos\//.test(m.location().url || '')) consola.push(m.text() + ' ' + (m.location().url || '')); });
  await pag.addInitScript(ayudas);
  await pag.goto(`http://127.0.0.1:${s.address().port}/`);
  await pag.waitForSelector('#panel button');
  return { pag, consola, cierra: async () => { await nav.close(); s.close(); } };
}

module.exports = { abreJuego };
