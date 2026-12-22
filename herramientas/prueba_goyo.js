// Prueba automática de Goyo: básico por nivel, evolución, teletransporte, Púrpura y apuntar arrastrando.
// Uso: node herramientas/prueba_goyo.js [carpeta-para-capturas]
// El tiempo va controlado (siempre sale igual) y los monstruos son muñecos puestos por la prueba.
const { chromium, devices } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const RAIZ = path.join(__dirname, '..'), FOTOS = process.argv[2] || '';
const TIPOS_MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };

let bien = 0;
const mal = [];
const ve = (cond, texto, dato) => {
  if (cond) bien++;
  else mal.push(texto + (dato === undefined ? '' : ' -> ' + JSON.stringify(dato)));
};

// Ayudas que viven dentro de la página.
function ayudas() {
  window.__pruebaCine = true;
  let reloj = 1000, cola = [];
  performance.now = () => reloj;
  window.requestAnimationFrame = (f) => cola.push(f);
  let sem = 7; Math.random = () => { sem = (sem * 16807) % 2147483647; return sem / 2147483647; };
  window.__avanza = (seg) => { const n = Math.max(1, Math.round(seg * 60)); for (let i = 0; i < n; i++) { reloj += 1000 / 60; const c = cola; cola = []; for (const f of c) f(reloj); } };
  // partida limpia de Goyo: sin monstruos que salgan solos, sin subir de nivel
  window.__nuevo = (niv) => {
    const g = window.__juego;
    g.goyoYa();
    J.aparece = 1e9; J.xpMeta = 1e9; J.enemigos.length = 0; J.rompibles.length = 0;
    J.heroe.vida = J.heroe.vidaMax = 1e9;
    if (niv) g.goyoBasico(niv);
  };
  // muñeco quieto a (dx, dy) del pecho de Goyo
  window.__mono = (dx, dy, mas) => {
    const e = creaEnemigo('masa'), h = J.heroe;
    Object.assign(e, { x: h.x + dx, y: h.y - PECHO + dy + e.sp.h * 0.45, vel: 0, dano: 0, vida: 1e6, vidaMax: 1e6 }, mas || {});
    return e;
  };
  window.__fijo = (e, dx, dy) => { e.x = J.heroe.x + dx; e.y = J.heroe.y - PECHO + dy + e.sp.h * 0.45; e.empuje = 0; e.ex = 0; e.ey = 0; };
}

(async () => {
  const s = http.createServer((q, r) => {
    const a = path.join(RAIZ, path.normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^\/$/, '/index.html'));
    if (!a.startsWith(RAIZ) || !fs.existsSync(a) || fs.statSync(a).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TIPOS_MIME[path.extname(a)] || 'application/octet-stream' }); fs.createReadStream(a).pipe(r);
  });
  await new Promise((b) => s.listen(0, '127.0.0.1', b));
  const url = `http://127.0.0.1:${s.address().port}/`;
  const nav = await chromium.launch();
  const consola = [];
  const abre = async (op) => {
    const pag = await (await nav.newContext({ ...op, serviceWorkers: 'block' })).newPage();
    pag.on('pageerror', (e) => consola.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
    pag.on('console', (m) => { if (m.type() === 'error' && !/\/sonidos\//.test(m.location().url || '')) consola.push(m.text() + ' ' + (m.location().url || '')); });
    await pag.addInitScript(ayudas);
    await pag.goto(url);
    await pag.waitForSelector('#panel button');
    return pag;
  };
  const foto = async (pag, nombre) => {
    if (!FOTOS) return;
    fs.mkdirSync(FOTOS, { recursive: true });
    await pag.screenshot({ path: path.join(FOTOS, nombre + '.png') });
  };

  const pag = await abre(devices['Pixel 7']);

  // ---------- 1. básico por nivel ----------
  const nums = [[18, false, 1.8, 30, 1], [22, false, 1.8, 30, 1], [22, true, 1.8, 30, 1], [22, true, 1.5, 30, 1], [22, true, 1.2, 44, 1.4]];
  for (let niv = 0; niv <= 4; niv++) {
    const r = await pag.evaluate((niv) => {
      __nuevo(niv);
      const P = __juego.goyoP(), e = __mono(60, 0), golpes = [];
      let v = e.vida, azul = false, cuadrosAzul = false, t = 0;
      for (let i = 0; i < 60 * 9; i++) {
        __fijo(e, 60, 0);
        __avanza(1 / 60); t += 1 / 60;
        if (e.vida < v) { golpes.push({ t, d: v - e.vida }); v = e.vida; }
        if (J.gy.pares.some((p) => p.azul)) azul = true;
        if (J.gy.gesto && gyGestoCuadro(J.gy.gesto).mov === 'azul') cuadrosAzul = true;
      }
      return { P, golpes, azul, cuadrosAzul, fuentes: Object.keys(J.danoPor) };
    }, niv);
    const [dano, azul, espera, radio, esc] = nums[niv], n = 'nivel ' + niv + ': ';
    ve(r.P.danoRojo === dano && r.P.azul === azul && r.P.espera === espera && r.P.radioExp === radio && r.P.escExp === esc && !r.P.evo, n + 'números', r.P);
    ve(r.golpes.length >= 4 && r.golpes.every((g) => g.d === dano), n + 'daño por disparo ' + dano, r.golpes.map((g) => g.d));
    const cada = (r.golpes[r.golpes.length - 1].t - r.golpes[0].t) / (r.golpes.length - 1);
    ve(Math.abs(cada - espera) < 0.08, n + 'ritmo ' + espera + ' s', cada);
    ve(r.azul === azul, n + (azul ? 'sale el Azul' : 'no hay Azul'), r.azul);
    ve(r.cuadrosAzul === azul, n + (azul ? 'gesto con palma' : 'gesto solo del Rojo'), r.cuadrosAzul);
    ve(!r.fuentes.includes('azul'), n + 'el Azul no hace daño', r.fuentes);
  }
  const lejos = await pag.evaluate(() => {
    __nuevo(0);
    const e = __mono(100, 0);
    for (let i = 0; i < 60 * 4; i++) { __fijo(e, 100, 0); __avanza(1 / 60); }
    return 1e6 - e.vida;
  });
  ve(lejos === 0, 'alcance 85: a 100 px no dispara', lejos);
  const junta = await pag.evaluate(() => {
    __nuevo(2);
    const e = __mono(60, 0), x0 = e.x, v0 = e.vida;
    const par = { x: e.x + 30, y: centroY(e), ta: 0, durAzul: 1, expl: null, P: __juego.goyoP() };
    for (let i = 0; i < 30; i++) azulJunta(par, 1 / 60);
    return { mueve: e.x - x0, dano: v0 - e.vida };
  });
  ve(junta.mueve > 10 && junta.dano === 0, 'el Azul junta y no lastima', junta);
  const yogo = await pag.evaluate(() => {
    __nuevo(0);
    return gyTiro({ propio: true, yogo: true }) && !gyTiro({ propio: true }) && !gyTiro({ rompible: true });
  });
  ve(yogo, 'el Rojo puede apuntar a jefes (Yogo)');

  // ---------- 2. cartas ----------
  const cartas = await pag.evaluate(() => {
    __nuevo(0);
    const l = [];
    for (let i = 0; i < 6; i++) {
      const c = __juego.goyoCartaBasico();
      if (!c) { l.push(null); break; }
      l.push({ tipo: c.tipo, nombre: c.nombre, niv: J.gy.niv });
      c.aplica(J);
    }
    return { l, niv: J.gy.niv, nb: J.nivelBasico };
  });
  ve(cartas.l.length === 6 && cartas.l.slice(0, 4).every((c) => c.tipo === 'basico') && cartas.l[4].tipo === 'evo' && cartas.l[5] === null && cartas.niv === 5 && cartas.nb === 6,
    '4 cartas y la evolución', cartas);

  // ---------- 3. evolución ----------
  const orbita = await pag.evaluate(() => {
    __nuevo(5);
    __avanza(1 / 60);
    const a0 = J.gy.max.ang, pts = [];
    for (let i = 0; i < 126; i++) { __avanza(1 / 60); pts.push([J.gy.max.x - J.heroe.x, J.gy.max.y - (J.heroe.y - PECHO)]); }
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    let dif = Math.abs(J.gy.max.ang - a0); dif = Math.min(dif, Math.PI * 2 - dif);
    return { dif, x: [Math.min(...xs), Math.max(...xs)], y: [Math.min(...ys), Math.max(...ys)], pares: J.gy.pares.length, gesto: !!J.gy.gesto };
  });
  ve(orbita.dif < 0.05, 'una vuelta cada 2.1 s', orbita.dif);
  ve(Math.abs(orbita.x[1] - 52) < 1 && Math.abs(orbita.x[0] + 52) < 1 && Math.abs(orbita.y[1] - 41.6) < 1, 'órbita de radio 52 y elipse 0.8', orbita);
  ve(orbita.pares === 0 && !orbita.gesto, 'sin monstruos no dispara ni hace el gesto', orbita);
  const jala = await pag.evaluate(() => {
    __nuevo(5);
    J.gy.reloj = 1e9;
    __avanza(1 / 60);
    const M = J.gy.max, o = () => Math.hypot(e.x - M.x, centroY(e) - M.y);
    const e = __mono(0, 0);
    const mide = (mas) => {
      Object.assign(e, { elite: false, jefe: false }, mas);
      M.ang = 0; const b = gyOrbita(Math.PI * 2 / 60 / GY.maxVuelta);
      e.x = b.x + 50; e.y = b.y + e.sp.h * 0.45; e.empuje = 0;
      const x0 = e.x; goyoAzulMaximo(1 / 60); return x0 - e.x;
    };
    return { normal: mide({}), jefe: mide({ jefe: true }), elite: mide({ elite: true }), d: o() };
  });
  ve(jala.normal > 0.8, 'el Azul máximo jala', jala);
  ve(Math.abs(jala.jefe / jala.normal - 0.3) < 0.05 && Math.abs(jala.elite / jala.normal - 0.3) < 0.05, 'jefes y élites se jalan al 30 %', jala);
  const chico = await pag.evaluate(() => {
    __nuevo(5);
    J.gy.reloj = 1e9;
    __avanza(1 / 60);
    const e = __mono(0, 0);
    for (let i = 0; i < 300; i++) {                          // pegado a la bola 5 s
      const b = gyOrbita(J.gy.max.ang + Math.PI * 2 / GY.maxVuelta / 60);
      e.x = b.x; e.y = b.y + e.sp.h * 0.45; e.empuje = 0;
      __avanza(1 / 60);
    }
    return 1e6 - e.vida;
  });
  ve(chico >= 69 && chico <= 81 && chico % 3 === 0, 'Azul máximo: 3 cada 0.2 s', chico);
  const rojo = await pag.evaluate(() => {
    __nuevo(5);
    const a = __mono(70, 0), b = __mono(70, 50), golpes = [], movs = [];
    let t = 0, v = 0, vb = 0;
    for (let i = 0; i < 60 * 9; i++) {
      __fijo(a, 70, 0); __fijo(b, 70, 50);
      __avanza(1 / 60); t += 1 / 60;
      const d = (J.danoPor.rojomax || 0) - v; v += d;
      const db = 1e6 - b.vida - vb; vb += db;
      if (d > 0) golpes.push({ t, d, db });
      if (J.gy.gesto && J.gy.gesto.max) { const m = gyGestoCuadro(J.gy.gesto).mov; if (movs[movs.length - 1] !== m) movs.push(m); }
    }
    return { golpes, movs, fuentes: Object.keys(J.danoPor) };
  });
  ve(rojo.golpes.length >= 5 && rojo.golpes.every((g) => g.d % 44 === 0), 'Rojo máximo: 44 de daño', rojo.golpes);
  const cadaMax = (rojo.golpes[rojo.golpes.length - 1].t - rojo.golpes[0].t) / (rojo.golpes.length - 1);
  ve(Math.abs(cadaMax - 1.6) < 0.2, 'Rojo máximo cada 1.6 s', cadaMax);
  ve(rojo.movs[0] === 'azul' && rojo.movs[1] === 'rojo', 'Goyo guía: gesto azul y luego rojo', rojo.movs);
  ve(!rojo.fuentes.includes('rojo'), 'ya no salen disparos normales', rojo.fuentes);
  const radio = await pag.evaluate(() => {
    __nuevo(5);
    const dentro = __mono(50, 0), fuera = __mono(62, 0);
    const x = dentro.x, y = centroY(dentro);
    gyExplota(x - 50, y, gyPMax().radioExp, gyPMax().danoRojo, 0, 0, 'rojomax');
    return [1e6 - dentro.vida, 1e6 - fuera.vida];
  });
  const lados = await pag.evaluate(() => {
    __nuevo(5);
    const l = [], ms = []; for (let i = 0; i < 12; i++) ms.push([Math.cos(i * Math.PI / 6) * 60, Math.sin(i * Math.PI / 6) * 50]);
    const es = ms.map(([x, y]) => __mono(x, y));
    let antes = null;
    for (let i = 0; i < 60 * 10; i++) {
      es.forEach((e, k) => __fijo(e, ms[k][0], ms[k][1]));
      __avanza(1 / 60);
      const p = J.gy.pares.find((q) => q.expl);
      if (p && p !== antes) { antes = p; const o = gyPecho(); l.push({ a: Math.atan2(p.y - o.y, p.x - o.x), d: Math.hypot(p.x - J.gy.max.x, p.y - J.gy.max.y) }); }
    }
    return l;
  });
  ve(lados.length >= 5 && lados.every((q) => q.d < 10), 'el Rojo máximo le pega a la bola en movimiento', lados);
  ve(new Set(lados.map((q) => Math.round(q.a))).size >= 4, 'el Rojo máximo sale hacia lados distintos', lados);
  ve(radio[0] === 44 && radio[1] === 0, 'explosión de radio 56', radio);
  const rit = await pag.evaluate(() => {
    __nuevo(5);
    J.ritmoHab = 2;
    const e = __mono(60, 0);
    for (let i = 0; i < 60; i++) { __fijo(e, 60, 0); __avanza(1 / 60); }
    return J.gy.reloj <= 0.8;
  });
  ve(rit, 'la carta de ritmo acelera el Rojo máximo');
  await pag.evaluate(() => { __nuevo(5); for (let i = 0; i < 14; i++) __mono(Math.cos(i) * 70, Math.sin(i * 1.7) * 90, { vida: 1e7 }); __avanza(1.62); });
  await foto(pag, 'evolucion-1');
  await pag.evaluate(() => __avanza(0.2));
  await foto(pag, 'evolucion-2');

  // ---------- 4. teletransporte ----------
  const tele = await pag.evaluate(() => {
    __nuevo(0);
    const h = J.heroe, x = h.x, y = h.y, r = { cargas: GY.cargas, uno: __juego.goyoTele(), dos: __juego.goyoTele() };
    __avanza(0.2); r.dist = Math.hypot(h.x - x, h.y - y);
    __avanza(2.2); r.antes = __juego.goyoTele();
    __avanza(0.2); r.despues = __juego.goyoTele();
    return r;
  });
  ve(tele.cargas === 1 && tele.uno && !tele.dos, '1 sola carga de teletransporte', tele);
  ve(!tele.antes && tele.despues, 'recarga de 2.5 s', tele);
  ve(Math.abs(tele.dist - 50) < 1, 'distancia 50', tele.dist);

  // ---------- 5. Púrpura: sale de la pantalla ----------
  const saleDe = () => {
    const l = [];
    for (const perf of [0, 5]) for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      __nuevo(0);
      __juego.goyoPerfectos(perf);
      __avanza(1.5);                                         // que la cámara se asiente
      gyDisparaPur({ t: GY.cargaJunta, ax, ay, manual: true });
      const t = J.gy.tiros[J.gy.tiros.length - 1];
      const sx = (VW >> 1) - Math.round(J.cdx), sy = Math.round(VH * 0.55) - Math.round(J.cdy) - PECHO;
      const fx = sx + ax * t.max, fy = sy + ay * t.max;
      l.push({ perf, ax, ay, max: t.max, VW, VH, fuera: fx < -10 || fx > VW + 10 || fy < -10 || fy > VH + 10, min: perf ? 300 : 220 });
      __avanza(t.max / 300 + 1);
      l[l.length - 1].acaba = J.gy.tiros.length === 0;
    }
    return l;
  };
  const revisaPur = (l, donde) => {
    ve(l.every((t) => t.fuera), donde + ': la Púrpura sale de la pantalla', l.filter((t) => !t.fuera));
    ve(l.every((t) => t.max >= t.min), donde + ': nunca menos que el alcance de antes', l.map((t) => t.max));
    ve(l.every((t) => t.acaba), donde + ': el tiro termina', l);
  };
  revisaPur(await pag.evaluate(saleDe), 'celular');
  for (const [nombre, viewport] of [['Fold abierto', { width: 884, height: 1104 }], ['pantalla ancha', { width: 1600, height: 600 }]]) {
    const ancha = await abre({ viewport, deviceScaleFactor: 2 });
    const l = await ancha.evaluate(saleDe);
    revisaPur(l, nombre);
    if (nombre === 'pantalla ancha') ve(l[0].max > 220, 'en vista ancha llega más lejos', l[0]);
    await ancha.context().close();
  }

  // ---------- 6. apuntar arrastrando (dos dedos) ----------
  const cdp = await pag.context().newCDPSession(pag);
  // los movimientos llegan a la página un instante después; al soltar se nombran los dedos que se levantan
  const dedos = async (type, puntos) => {
    await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: puntos.map((p) => ({ x: p.x, y: p.y, id: p.id })) });
    await pag.waitForTimeout(150);
  };
  const boton = () => pag.evaluate(() => {
    const b = botones().find((x) => x.k === 'est'), r = lienzo.getBoundingClientRect();
    return { x: r.left + b.x / VW * r.width, y: r.top + b.y / VH * r.height };
  });
  await pag.evaluate(() => { __nuevo(0); __mono(-70, 0); __avanza(0.1); });
  const b = await boton(), pal = { id: 1, x: 90, y: 600 }, est = { id: 2, x: b.x, y: b.y };
  const carga = () => pag.evaluate(() => { __avanza(0.05); const c = J.gy.carga; return c && { ax: c.ax, ay: c.ay, x: J.heroe.x }; });

  // sin arrastrar: al más cercano, aunque la palanca apunte a otro lado
  await dedos('touchStart', [pal]);
  await dedos('touchMove', [{ ...pal, x: 150 }]);
  await dedos('touchStart', [{ ...pal, x: 150 }, est]);
  let c = await carga();
  ve(c && c.ax < -0.9, 'sin arrastrar apunta al más cercano (la palanca no apunta)', c);
  await dedos('touchMove', [{ ...pal, x: 150 }, { ...est, x: est.x + 6 }]);
  c = await carga();
  ve(c && c.ax < -0.9, 'arrastre de menos de 10 px no cambia la mira', c);
  // arrastrando hacia arriba, saliendo del botón
  await dedos('touchMove', [{ ...pal, x: 150 }, { ...est, y: est.y - 90 }]);
  c = await carga();
  ve(c && c.ay < -0.99, 'arrastrar arriba apunta arriba', c);
  await pag.evaluate(() => __avanza(0.3));
  await foto(pag, 'apuntando');
  await dedos('touchMove', [{ ...pal, x: 30 }, { ...est, x: est.x - 120 }]);
  c = await carga();
  ve(c && c.ax < -0.99, 'se puede girar mientras carga', c);
  await dedos('touchMove', [{ ...pal, x: 30 }, { ...est, y: est.y + 40 }]);
  c = await carga();
  ve(c && c.ay > 0.99, 'girar hacia abajo', c);
  // soltar el dedo del botón dispara; la palanca sigue
  await dedos('touchEnd', [{ ...est, y: est.y + 40 }]);
  const tiro = await pag.evaluate(() => {
    __avanza(0.05);
    const t = J.gy.tiros[0];
    return { carga: !!J.gy.carga, t: t && { ux: t.ux, uy: t.uy }, palanca: !!palanca, dedoEst };
  });
  ve(!tiro.carga && tiro.t && tiro.t.uy > 0.99 && tiro.palanca && tiro.dedoEst === null, 'soltar dispara hacia donde apunta y la palanca sigue', tiro);
  await dedos('touchEnd', []);

  // teclado: las flechas apuntan
  await pag.evaluate(() => { __nuevo(0); __mono(-70, 0); __avanza(0.1); });
  await pag.keyboard.down('e');
  await pag.keyboard.down('ArrowUp');
  c = await carga();
  ve(c && c.ay < -0.99, 'teclado: las flechas apuntan', c);
  await pag.keyboard.up('ArrowUp');
  await pag.keyboard.up('e');

  // ---------- 7. textos y botones de prueba ----------
  const textos = await pag.evaluate(() => ({
    mov: MOVS_GOYO['azul-maximo'].nombre, fuente: NOMBRES_FUENTE['azul-maximo'], tienda: MOVIMIENTOS['azul-maximo'],
    botones: SECCIONES.flatMap((s) => s.botones.map((x) => x.texto)),
  }));
  ve(textos.mov === 'Azul gigante' && textos.fuente === 'Azul gigante' && textos.tienda === 'AZUL GIGANTE', 'el movimiento se llama «Azul gigante»', textos);
  ve(['Goyo básico +1', 'Goyo evolución', 'Goyo: Azul y Rojo máximos'].every((x) => textos.botones.includes(x)), 'botones de prueba', textos.botones);
  const panelNivel = await pag.evaluate(() => {
    __nuevo(4);
    let t = '';
    for (let i = 0; i < 12 && !/EVOLUCI/.test(t); i++) { J.estado = 'jugando'; J.xp = J.xpMeta; __juego.subeNivel('basico'); t = panel.textContent; }
    return t;
  });
  if (/EVOLUCI/.test(panelNivel)) { await pag.waitForTimeout(400); await foto(pag, 'carta-evolucion'); }

  ve(consola.length === 0, 'sin errores de consola', consola.slice(0, 6));
  console.log('Goyo: ' + bien + ' bien, ' + mal.length + ' mal');
  for (const m of mal) console.log('  MAL ' + m);
  await nav.close();
  s.close();
  process.exit(mal.length ? 1 : 0);
})();
