// Capturas de los dominios con el tiempo controlado (siempre salen iguales): saca el lienzo del juego pixel por pixel.
// Uso: node herramientas/captura_dominios.js <escena> <carpeta> <t1,t2,...>
//   escena: chico (Dominio de 0.2 s) | vacio (apertura completa) | vacio2 (apertura rápida) | santuario | santuario2 (rápido)
//           | choque-goyo | choque-itadori   (con RESULTADO=gana|pierde|empate)
//   CELULAR='Pixel 7' | 'Galaxy Z Fold 5' | ANCHO=1280 ALTO=800 (PC);  MONSTRUOS=80;  LIGERO=1;  CAMINA=dx,dy (se mueve mientras);
//   ZOOM=3 (amplía cada captura en pixeles enteros);  MIDE=1 (además dice cuánto tarda cada cuadro).
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..');
const [escena, salida, tiempos] = [process.argv[2], process.argv[3], (process.argv[4] || '0.1').split(',').map(Number)];
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
(async () => {
  const s = http.createServer((q, r) => {
    const a = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/$/, '/index.html'));
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(a)] || 'application/octet-stream' }); fs.createReadStream(a).pipe(r);
  });
  await new Promise((b) => s.listen(0, '127.0.0.1', b));
  const nav = await chromium.launch();
  const op = process.env.ANCHO ? { viewport: { width: +process.env.ANCHO, height: +process.env.ALTO } } : devices[process.env.CELULAR || 'Pixel 7'];
  const pag = await (await nav.newContext({ ...op, serviceWorkers: 'block' })).newPage();
  const fallas = [];
  pag.on('pageerror', (e) => fallas.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pag.addInitScript(() => {
    window.__pruebaCine = true;
    let reloj = 1000, cola = [];
    performance.now = () => reloj;
    window.requestAnimationFrame = (f) => cola.push(f);
    let sem = 7; Math.random = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
    window.__avanza = (seg) => { const n = Math.max(0, Math.round(seg * 60)); for (let i = 0; i < n; i++) { reloj += 1000 / 60; const c = cola; cola = []; for (const f of c) f(reloj); } };
  });
  await pag.goto(`http://127.0.0.1:${s.address().port}/`);
  await pag.waitForSelector('#panel button');
  const ok = await pag.evaluate(([esc, n, ligero, res]) => {
    const g = window.__juego, goyo = !/santuario|itadori/.test(esc);
    if (ligero && typeof OPC !== 'undefined') OPC.ligero = true;
    if (goyo) g.goyoYa(); else g.empieza();
    window.__avanza(0.5);
    const h = g.J.heroe; h.vida = h.vidaMax = 1e9;
    window.__avanza(2);
    const tipos = Object.keys(typeof TIPOS !== 'undefined' ? TIPOS : { masa: 1 });
    for (let i = 0; i < n && typeof nuevoEnemigo === 'undefined'; i++) {
      const mod = g.J.enemigos[i % Math.max(1, g.J.enemigos.length)];
      if (!mod) break;
      const a = i * 2.4, r = 45 + (i * 37) % 150;
      g.J.enemigos.push(Object.assign({}, mod, { x: h.x + Math.cos(a) * r, y: h.y + Math.sin(a) * r * 1.3, vida: 9000, vidaMax: 9000, muerto: false, fase: (i * 0.13) % 1 }));
    }
    if (res && g.choqueForzar) g.choqueForzar(res);
    window.__avanza(0.1);
    if (esc === 'chico') return g.goyoDominio();
    if (esc === 'vacio') return g.goyoVacio();
    if (esc === 'vacio2') return g.goyoVacioYa();
    if (esc === 'santuario') return g.santuarioYa(0);
    if (esc === 'santuario2') return g.santuarioYa(1);
    if (esc.startsWith('choque')) return g.choqueYa();
  }, [escena, +(process.env.MONSTRUOS || 25), !!process.env.LIGERO, process.env.RESULTADO || '']);
  if (ok === false) fallas.push('la escena no arrancó');
  fs.mkdirSync(salida, { recursive: true });
  const cam = process.env.CAMINA ? process.env.CAMINA.split(',').map(Number) : null;
  let cdp = null;                                         // PERFIL=1: qué funciones gastan más
  if (process.env.PERFIL) { cdp = await pag.context().newCDPSession(pag); await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
  let t = 0, msTotal = 0, cuadros = 0;
  for (const m of tiempos) {
    const r = await pag.evaluate(([seg, cam, z]) => {
      const n = Math.max(0, Math.round(seg * 60)), t0 = Date.now();
      for (let i = 0; i < n; i++) { if (cam && window.__juego.J.estado === 'jugando') { window.__juego.J.heroe.x += cam[0] / 60; window.__juego.J.heroe.y += cam[1] / 60; } window.__avanza(1 / 60); }
      const ms = Date.now() - t0, l = document.querySelector('canvas'), c = document.createElement('canvas');
      c.width = l.width * z; c.height = l.height * z;
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(l, 0, 0, c.width, c.height);
      return { d: c.toDataURL(), ms, n, est: window.__juego.J.estado };
    }, [m - t, cam, +(process.env.ZOOM || 1)]);
    if (process.env.MIDE) console.log('  hasta', m, (r.ms / Math.max(1, r.n)).toFixed(2));
    msTotal += r.ms; cuadros += r.n; t = m;
    fs.writeFileSync(path.join(salida, `${escena}-${m.toFixed(2)}.png`), Buffer.from(r.d.split(',')[1], 'base64'));
    if (r.est !== 'jugando') console.log('t', m, 'estado', r.est);
  }
  if (cdp) {
    const { profile: q } = await cdp.send('Profiler.stop'), sum = {}, por = {};
    const de = {}; q.nodes.forEach((n) => { por[n.id] = n; (n.children || []).forEach((h) => { de[h] = n; }); });
    q.samples.forEach((id, i) => { const nd = por[id], n = !nd.callFrame.url && de[id] ? de[id].callFrame : nd.callFrame, k = (n === nd.callFrame ? '' : nd.callFrame.functionName + ' en ') + n.functionName + ' ' + n.url.split('/').pop() + ':' + (n.lineNumber + 1); sum[k] = (sum[k] || 0) + q.timeDeltas[i] / 1000; });
    Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, 14).forEach(([k, v]) => console.log('  ', v.toFixed(0) + ' ms', k));
  }
  if (process.env.MIDE) console.log(escena, 'ms por cuadro:', (msTotal / Math.max(1, cuadros)).toFixed(2));
  console.log(fallas.length ? 'FALLAS\n' + [...new Set(fallas)].join('\n') : 'sin fallas');
  await nav.close(); s.close();
})();
