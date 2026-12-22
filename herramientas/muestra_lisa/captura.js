// node captura.js cuadros CARPETA [t1,t2,...|todo]  ·  node captura.js mide
// Abre el juego real, mete el dibujo liso solo en esta página y saca los cuadros.
const fs = require('fs'), path = require('path'), { abreJuego } = require('../itadori_comun');
const [, , modo, sal, cuales] = process.argv;
(async () => {
  const { pag, consola, cierra } = await abreJuego();
  let js = ''; for (const f of ['base', 'goyo', 'retrato', 'maldiciones', 'calle', 'poderes', 'escena']) js += fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8').replace("'use strict';", '') + '\n';
  await pag.addScriptTag({ content: js });
  await pag.evaluate(() => {
    __nuevo(); eligePersonaje('goyo'); __juego.empieza(); J.aparece = 1e9; J.xpMeta = 1e9; J.enemigos.length = 0; J.rompibles.length = 0; J.altares = []; J.heroe.vida = J.heroe.vidaMax = 1e9; J.arma.reloj = 1e9; J.t = 194; J.bajas = 318;
    ES.arranca(lienzo.getBoundingClientRect().width / VW * devicePixelRatio);
    const pon = (t, x, y) => { const e = creaEnemigo(t), h = J.heroe; Object.assign(e, { x: h.x + x, y: h.y + y, dano: 0, vida: 1e6, vidaMax: 1e6, vel: 34 + (x * 7 % 9) }); };
    [['masa', -92, -30], ['bestia', 128, -58], ['flaco', 150, 18], ['masa', 118, 66], ['bestia', -84, 74], ['flaco', 20, -132], ['masa', 86, -120], ['flaco', 60, 126], ['bestia', 160, -20], ['masa', -30, 140]].forEach((e) => pon(...e));
    teclas.add('der');
  });
  // avanza hasta el cuadro n; solo dibuja el último
  let n = 0; const ve = (m) => pag.evaluate(([n, m]) => { while (n < m) { n++; ES.t = n / 60; if (ES.t >= ES.T.azul) { teclas.clear(); for (const e of J.enemigos) e.vel = 0; J.arma.reloj = 1e9; } for (const e of J.enemigos) { let dx = e.x - J.heroe.x, dy = e.y - J.heroe.y, d = Math.hypot(dx * 0.85, dy) || 1; if (d < 38) { e.x += dx / d * (38 - d); e.y += dy / d * (38 - d); } for (const o of J.enemigos) if (o !== e) { const qx = e.x - o.x, qy = e.y - o.y, q = Math.hypot(qx, qy * 1.3) || 1; if (q < 27) { e.x += qx / q * (27 - q) * 0.3; e.y += qy / q * (27 - q) * 0.3; } } } ES.salta = n < m && !(ES.t >= ES.T.azul && !ES.fijo); __avanza(1 / 60); } }, [n, m]).then(() => { n = m; });
  if (modo === 'cuadros') {
    fs.mkdirSync(sal, { recursive: true });
    if (cuales && !/^\d+\/\d+$/.test(cuales)) for (const t of cuales.split(',').map(Number).sort((a, b) => a - b)) { await ve(Math.round(t * 60)); await pag.screenshot({ path: `${sal}/${t.toFixed(2).padStart(6, '0')}.png` }); }
    else { const [p, de] = (cuales || '0/1').split('/').map(Number), tot = Math.round(await pag.evaluate(() => ES.T.total) * 60), a = Math.floor(tot * p / de), b = Math.floor(tot * (p + 1) / de); for (let k = a + 1; k <= b; k++) { await ve(k); await pag.screenshot({ path: `${sal}/${String(k).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95 }); } }
  }
  if (modo === 'mide') { // cuánto tarda cada cuadro con 60 maldiciones (aquí sin tarjeta de video: un celular va más rápido)
    await pag.evaluate(() => { teclas.clear(); J.enemigos.length = 0; for (let i = 0; i < 60; i++) { const e = creaEnemigo(MA.tipos[i % 3]); e.x = J.heroe.x - 95 + (i % 8) * 27; e.y = J.heroe.y - 200 + Math.floor(i / 8) * 48; } ES.pausas = []; ES.t = 1; ES.pinta(); ES.t = 2; ES.pinta(); });
    const r = {}, N = 24; for (const [n, a, d] of [['juego actual, 60', -1, 0], ['camina, 60', 0.2, 1.5], ['azul, 60', 2.2, 1.6], ['rojo', 4.6, 1.3], ['cara', 7.1, 1], ['purpura, 60', 8.5, 1.5]]) {
      const una = (n) => pag.evaluate(([a, d, n]) => { const c = a < 0 ? ctx : ES.x; for (let i = 0; i < n; i++) { if (a < 0) ES.vieja(); else { ES.t = a + d * i / n; if (a < 1.9) ES.fijo = null; ES.pinta(); } c.getImageData(0, 0, 1, 1); } }, [a, d, n]);
      await una(4); const t0 = process.hrtime.bigint(); await una(N); r[n] = +(Number(process.hrtime.bigint() - t0) / 1e6 / N).toFixed(1); }
    console.log(JSON.stringify(r));
  }
  if (consola.length) console.log(consola.slice(0, 4)); await cierra();
})();
