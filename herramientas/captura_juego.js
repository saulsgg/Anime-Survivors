// Abre el juego en un celular simulado, lo juega con el dedo y guarda capturas en assets/demos/.
// Uso: node herramientas/captura_juego.js [prefijo]     (por defecto: e1-juego)
// Modos: TIRA=1 (tira del caminar), VIDEO=1 (cuadros para video; pulsa esquivar cada ~4 s),
//        GOLPES=1 (4 capturas del combo y del esquivar, más un recorte ampliado ×6 de cada una),
//        HABILIDAD=sismico (capturas del Golpe sísmico: 1-preparacion, 2-golpe, 3-polvo, 4-aturdidos, 5-manual; con el sello replica
//          añade 3b-replica (0.65 s después) y con grietas añade 4b-grietas (1.2 s después, grietas brillando)),
//        HABILIDAD=escombros (Lanzar escombros: 1-arranca, 2-vuelo, 3-rompe, 4-manual; con recoge deja 2 escombros en el suelo si no hay),
//        HABILIDAD=barrido (Barrido: 1-giro, 2-arco, 3-empuje, 4-manual; rodeado de monstruos; con jala el 3 es el jalón),
//        HABILIDAD=embestida (Embestida: 1-prepara, 2-carrera, 3-golpe-final, 4-marcados, 5-manual; monstruos en línea a la derecha),
//        HABILIDAD=1 (7 capturas del Puño divergente + modo manual, con recortes ampliados; con VIDEO=1 da la habilidad al empezar).
//        HABILIDAD=<cualquier otra id de HABILIDADES> (blackflash, rafaga, agarre, patada, sangre...): monstruos al frente y alrededor (algunos marcados/aturdidos);
//          1-preparacion y 6 capturas seguidas cada 0.15 s desde que arranca (2-uso1 ... 7-uso6), más 8-manual.
//        HABILIDAD acepta combinaciones: HABILIDAD=sismico,escombros (primero una y luego la otra), HABILIDAD=1,sismico, etc.
//        SELLOS=onda,doble,grande,grietas,replica,atraviesa,divide,recoge,giro2,jala,empuje,larga,vuelta,estela: pone esos sellos (de cualquier habilidad que se haya dado) antes de capturar.
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const DEMOS = process.env.DEMOS || path.join(RAIZ, 'assets', 'demos');
const prefijo = process.argv[2] || 'e1-juego';
const HAB = (process.env.HABILIDAD || '').split(',').filter(Boolean);   // 1 = Puño divergente, sismico = Golpe sísmico
const conDiv = HAB.includes('1'), conSis = HAB.includes('sismico'), conEsc = HAB.includes('escombros'), conBar = HAB.includes('barrido'), conEmb = HAB.includes('embestida');
const LEGADO = ['1', 'sismico', 'escombros', 'barrido', 'embestida'];
const GEN = HAB.filter((x) => !LEGADO.includes(x));   // cualquier otra habilidad registrada en HABILIDADES (blackflash, rafaga, agarre, patada, sangre...)
const conHab = conDiv || conSis || conEsc || conBar || conEmb || GEN.length > 0;
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

// Toca la primera carta y espera a que el juego la aplique (destella 0.25 s): si no, se tocaría dos veces.
async function eligeCarta(pagina) {
  await pagina.waitForSelector('#panel:not(.bloqueada):not(.elegida) button');
  await pagina.tap('#panel button');
  await pagina.waitForFunction(() => !document.querySelector('#panel.elegida'));
}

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
  if (process.env.HEROE) {   // comparar otro dibujo del héroe sin tocar el juego
    await pagina.route('**/juego/arte/heroe.png', (r) => r.fulfill({ path: process.env.HEROE, contentType: 'image/png' }));
  }
  // El sonido de la expansión lo pone el dueño; mientras no exista, se responde vacío para que no cuente como falla.
  if (!fs.existsSync(path.join(__dirname, '..', 'sonidos', 'expansion.mp3'))) {
    await pagina.route('**/sonidos/expansion.mp3', (r) => r.fulfill({ status: 200, contentType: 'audio/mpeg', body: '' }));
  }
  // La canción del choque de dominios la pone el dueño; mientras no exista, se responde vacío para que no cuente como falla.
  if (!fs.existsSync(path.join(__dirname, '..', 'sonidos', 'choque-dominios.mp3'))) {
    await pagina.route('**/sonidos/choque-dominios.mp3', (r) => r.fulfill({ status: 200, contentType: 'audio/mpeg', body: '' }));
  }
  const fallas = [];
  pagina.on('pageerror', (e) => fallas.push('error: ' + e.message));
  pagina.on('console', (m) => { if (m.type() === 'error') fallas.push('consola: ' + m.text()); });
  pagina.on('requestfailed', (r) => fallas.push('no cargó: ' + r.url()));

  const foto = (nombre) => pagina.screenshot({ path: path.join(DEMOS, `${prefijo}-${nombre}.png`) });
  const estado = () => pagina.evaluate(() => { const j = window.__juego.J; return { estado: j.estado, t: j.t, nivel: j.nivel, vida: j.heroe.vida, enemigos: j.enemigos.length, bajas: j.bajas, x: j.heroe.x, y: j.heroe.y }; });

  await pagina.goto(url);
  await pagina.waitForSelector('#panel button');
  if (process.env.PRUEBA === '1') {   // modo prueba: panel, 2 habilidades con un sello, jefe y su barra
    await foto('1-inicio');
    await pagina.tap('#panel button:has-text("Modo prueba")');
    await pagina.waitForSelector('#panel.prueba .hab-p');
    await pagina.tap('#panel .hab-p:nth-of-type(1) > button');
    await pagina.tap('#panel .hab-p:nth-of-type(1) .sellos-p button');
    await pagina.tap('#panel .hab-p:nth-of-type(2) > button');
    await pagina.tap('#panel .hab-p:nth-of-type(2) .sellos-p button');
    await foto('2-panel');
    await pagina.tap('#panel .jugar-p button.principal');
    await pagina.waitForTimeout(300);
    await pagina.tap('.btn-prueba:has-text("Llenar ulti")');
    await pagina.tap('.btn-prueba:has-text("Jefe")');
    await pagina.evaluate(() => { const g = window.__juego; for (let i = 0; i < 90 && g.J.estado === 'jugando'; i++) g.paso(1 / 30); });
    await pagina.waitForTimeout(200);
    await foto('3-jefe');
    await pagina.evaluate(() => { const g = window.__juego; for (let i = 0; i < 150 && g.J.estado === 'jugando'; i++) g.paso(1 / 30); });
    await pagina.waitForTimeout(200);
    await foto('4-jefe-herido');
    console.log('prueba:', JSON.stringify(await pagina.evaluate(() => { const j = window.__juego.J; const e = j.enemigos.find((x) => x.jefe); return { estado: j.estado, vida: j.heroe.vida, habs: j.habs.map((h) => h.id + ':' + h.sellos.join('+')), jefe: e && Math.round(e.vida) + '/' + Math.round(e.vidaMax) }; })));
    console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
    await navegador.close();
    s.close();
    return;
  }
  if (process.env.TIRA !== '1' && process.env.VIDEO !== '1' && process.env.GOLPES !== '1' && !conHab) await foto('1-inicio');
  await pagina.evaluate(() => { const g = window.__juego; if (g.J.estado !== 'jugando') g.empieza(); });   // arranca directo (el título ahora pasa por Jugar > personaje)

  // Dedo de verdad: tocar y arrastrar, sosteniendo.
  const dedo = await contexto.newCDPSession(pagina);
  const toca = (tipo, x, y) => dedo.send('Input.dispatchTouchEvent', { type: tipo, touchPoints: tipo === 'touchEnd' ? [] : [{ x, y }] });
  const ancho = celular.viewport.width, alto = celular.viewport.height;
  // Modo TIRA=1: camina con el dedo y guarda un recorte del héroe cada 100 ms (para ver la animación).
  if (process.env.TIRA === '1') {
    const salida = process.env.SALIDA || require('path').join(require('os').tmpdir(), 'horda-tira');
    fs.mkdirSync(salida, { recursive: true });
    const lado = 360, clip = { x: Math.max(0, Math.round(ancho / 2 - lado / 2)), y: Math.max(0, Math.round(alto * 0.55 - lado / 2)), width: lado, height: lado };
    let n = 0;
    const tomar = async (ms) => {
      const fin = Date.now() + ms;
      while (Date.now() < fin) {
        const t0 = Date.now();
        await pagina.screenshot({ path: path.join(salida, String(n++).padStart(2, '0') + '.png'), clip });
        const resto = 100 - (Date.now() - t0);
        if (resto > 0) await pagina.waitForTimeout(resto);
      }
    };
    const mover = async (dx, dy) => {
      await toca('touchStart', ancho * 0.5, alto * 0.75);
      for (let i = 1; i <= 8; i++) await toca('touchMove', ancho * 0.5 + dx * i, alto * 0.75 + dy * i);
    };
    await mover(8, 0);   await tomar(1200); await toca('touchEnd');
    await tomar(600);
    await mover(-6, 4);  await tomar(1200); await toca('touchEnd');
    await tomar(300);
    console.log('capturas guardadas:', n, 'en', salida);
    console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
    await navegador.close();
    s.close();
    return;
  }

  // Modo GOLPES=1: avanza el juego a mano (1/60 s) hasta atrapar cada momento y lo captura con el mundo congelado (J.pausa).
  if (process.env.GOLPES === '1') {
    fs.mkdirSync(DEMOS, { recursive: true });
    const orden = ['1-directo', '2-cruzado', '3-remate', '4-esquivar'];
    const congela = () => pagina.evaluate(() => { window.__juego.J.pausa = 1e6; });
    const descongela = () => pagina.evaluate(() => { window.__juego.J.pausa = 0; });
    // Avanza hasta que `cond` (texto de función dentro de la página) sea cierta; devuelve true si lo logró.
    const avanza = (cond, maxSeg) => pagina.evaluate(([c, max]) => {
      const g = window.__juego, J = g.J, h = J.heroe, f = new Function('J', 'return (' + c + ')');
      for (let i = 0; i < max * 60; i++) {
        if (J.estado === 'nivel') g.elige(g.MEJORAS[0]);
        h.vida = h.vidaMax;                       // el héroe aguanta: solo queremos ver los golpes
        g.paso(1 / 60);
        if (f(J)) return true;
      }
      return false;
    }, [cond, maxSeg]);
    const zoom = (nombre) => pagina.evaluate(async () => {
      const J = window.__juego.J, lienzo = document.getElementById('lienzo');
      const VW = lienzo.width, VH = lienzo.height;
      const sx = (VW >> 1) - Math.round(J.cdx), sy = Math.round(VH * 0.55) - Math.round(J.cdy) - 14;
      const c = document.createElement('canvas');
      c.width = c.height = 540;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      x.drawImage(lienzo, sx - 45, sy - 45, 90, 90, 0, 0, 540, 540);
      return c.toDataURL('image/png');
    }).then((d) => fs.writeFileSync(path.join(DEMOS, `${prefijo}-${nombre}-cerca.png`), Buffer.from(d.split(',')[1], 'base64')));
    const saca = async (nombre) => {
      await congela();
      await pagina.waitForTimeout(150);          // deja que el juego repinte el cuadro congelado
      await foto(nombre);
      await zoom(nombre);
      await descongela();
      console.log('captura', nombre);
    };
    // Primero: que lleguen enemigos (el héroe se queda quieto y deja que vengan).
    await avanza('J.enemigos.length > 6', 40);
    const casos = [
      ['1-directo', 'J.arma.pose === 0 && J.arma.tPose > 0.1'],
      ['2-cruzado', 'J.arma.pose === 1 && J.arma.tPose > 0.1'],
      ['3-remate', 'J.arma.pose === 3 && J.arma.tPose < 0.16 && J.efectos.some((f) => f.hoja === "remate-arco")'],
    ];
    for (const [nombre, cond] of casos) {
      if (!(await avanza(cond, 60))) console.log('no se logró', nombre);
      else await saca(nombre);
      await avanza('true', 0.02);
    }
    // Esquivar: espera a que esté lista y salta a mitad de recorrido.
    await avanza('J.heroe.esqEspera <= 0', 5);
    await pagina.evaluate(() => window.__juego.esquiva());
    if (!(await avanza('J.heroe.esqT > 0 && J.heroe.esqT < 0.09 && J.heroe.estelas.length >= 2', 1))) console.log('no se logró 4-esquivar');
    else await saca('4-esquivar');
    console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
    await navegador.close();
    s.close();
    return;
  }

  // Modo HABILIDAD=1 (sin VIDEO): captura cada momento del Puño divergente con el mundo congelado.
  if (conHab && process.env.VIDEO !== '1') {
    fs.mkdirSync(DEMOS, { recursive: true });
    if (conDiv) await pagina.evaluate(() => window.__juego.daHabilidad('divergente'));
    if (conSis) await pagina.evaluate(() => window.__juego.daHabilidad('sismico'));
    if (conEsc) await pagina.evaluate(() => window.__juego.daHabilidad('escombros'));
    if (conBar) await pagina.evaluate(() => window.__juego.daHabilidad('barrido'));
    if (conEmb) await pagina.evaluate(() => window.__juego.daHabilidad('embestida'));
    for (const id of GEN) await pagina.evaluate((x) => window.__juego.daHabilidad(x), id);
    for (const id of (process.env.SELLOS || '').split(',').filter(Boolean)) await pagina.evaluate((x) => window.__juego.daSello(x), id);   // SELLOS=onda,doble
    const congela = () => pagina.evaluate(() => { const J = window.__juego.J; J.pausa = 1e6; J.sacude = 0; });
    const descongela = () => pagina.evaluate(() => { window.__juego.J.pausa = 0; });
    const avanza = (cond, maxSeg) => pagina.evaluate(([c, max]) => {
      const g = window.__juego, J = g.J, h = J.heroe, f = new Function('J', 'return (' + c + ')');
      for (let i = 0; i < max * 60; i++) {
        if (J.estado === 'nivel') g.elige(g.MEJORAS[0]);
        h.vida = h.vidaMax;
        g.paso(1 / 60);
        if (f(J)) return true;
      }
      return false;
    }, [cond, maxSeg]);
    // Recorte ampliado. `centro`: texto de función (J, VW, VH, cx, cy) que da el punto del mundo o 'esquina'; lado y escala en px de juego.
    const zoom = (nombre, centro, lado, esc) => pagina.evaluate(async ([cen, lado, esc]) => {
      const J = window.__juego.J, lienzo = document.getElementById('lienzo'), h = J.heroe;
      const VW = lienzo.width, VH = lienzo.height;
      const cx = Math.round(h.x) + Math.round(J.cdx) - (VW >> 1), cy = Math.round(h.y) + Math.round(J.cdy) - Math.round(VH * 0.55);
      let sx, sy;
      if (cen === 'esquina') { sx = VW - lado / 2; sy = VH - lado / 2; }
      else { const p = new Function('J', 'return (' + cen + ')')(J); sx = p[0] - cx; sy = p[1] - cy; }
      sx = Math.max(lado / 2, Math.min(VW - lado / 2, Math.round(sx)));
      sy = Math.max(lado / 2, Math.min(VH - lado / 2, Math.round(sy)));
      const c = document.createElement('canvas');
      c.width = c.height = lado * esc;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      x.drawImage(lienzo, sx - lado / 2, sy - lado / 2, lado, lado, 0, 0, lado * esc, lado * esc);
      return c.toDataURL('image/png');
    }, [centro, lado, esc]).then((d) => fs.writeFileSync(path.join(DEMOS, `${prefijo}-${nombre}-cerca.png`), Buffer.from(d.split(',')[1], 'base64')));
    const saca = async (nombre, centro, lado = 90, esc = 6) => {
      await congela();
      await pagina.waitForTimeout(150);
      await foto(nombre);
      await zoom(nombre, centro, lado, esc);
      await descongela();
      console.log('captura', nombre);
    };
    const PECHO_H = '[J.heroe.x, J.heroe.y - 14]';
    await avanza('J.enemigos.length > 6', 40);
    if (GEN.length) {
      const sels = (process.env.SELLOS || '').split(',');
      for (const id of GEN) {
        const ok = await pagina.evaluate((x) => !!window.__juego.HABILIDADES[x], id);
        if (!ok) { console.log('habilidad desconocida:', id); continue; }
        const pre = GEN.length > 1 ? id + '-' : '';
        // Solo esta habilidad sale; monstruos: 5 en fila al frente (derecha) y el resto en anillo cerca; algunos marcados o aturdidos.
        await pagina.evaluate((x) => {
          const J = window.__juego.J, h = J.heroe;
          J.habs.forEach((hb) => { hb.espera = hb.id === x ? 0 : 99; }); J.hab = null; h.intocable = 0; J.efectos.length = 0;
          J.enemigos.forEach((e, i) => {
            if (i >= 12) { e.x = h.x + 400; return; }
            if (i < 5) { e.x = h.x + 28 + i * 14; e.y = h.y - 4 + ((i % 3) - 1) * 5; }
            else { const a = (i - 5) / 7 * Math.PI * 2 + 0.4, d = 22 + (i % 3) * 8; e.x = h.x + Math.cos(a) * d; e.y = h.y + Math.sin(a) * d * 0.7; }
            e.px = undefined; e.py = undefined; e.vida = 500; e.empuje = 0; e.vel = 3; e.atur = i % 4 === 1 ? 3 : 0; e.marca = i % 3 === 0 ? 5 : 0;
          });
        }, id);
        const centro = '[J.heroe.x + 20, J.heroe.y - 10]';
        if (!(await avanza(`J.hab && J.hab.id === "${id}"`, 10))) { console.log('no se logró 1-preparacion de', id, JSON.stringify(await pagina.evaluate(() => { const J = window.__juego.J; return [J.estado, J.modo, J.enemigos.length, J.habs, J.heroe.x, J.enemigos[0] && J.enemigos[0].x]; }))); continue; }
        await saca(pre + '1-preparacion', centro, 120, 4);
        const PASO = Number(process.env.PASO || 0.15), NUM = Number(process.env.NUM || 6);   // PASO=0.05 NUM=16 para ver la habilidad completa
        for (let k = 2; k <= NUM + 1; k++) { await avanza('true', PASO); await saca(pre + k + '-uso' + (k - 1), centro, 120, 4); }
        await avanza('!J.hab', 5);
      }
      await pagina.evaluate(() => { const g = window.__juego; g.J.habs.forEach((hb) => { hb.espera = 99; }); if (g.J.habs.length < 4) g.daHabilidad('divergente'); g.ponModo('manual'); });
      await saca('8-manual', 'esquina', 120, 4);
      await pagina.evaluate(() => window.__juego.ponModo('auto'));
      if (!conSis && !conEsc && !conBar && !conEmb && !conDiv) {
        console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
        await navegador.close();
        s.close();
        return;
      }
      await pagina.evaluate(() => { window.__juego.J.habs.forEach((hb) => { hb.espera = 0; }); window.__juego.J.hab = null; });
    }
    if (conSis) {
      // Recorrido del Golpe sísmico: varios monstruos pegados al héroe (dos con marca, para ver cómo se acomodan las estrellitas).
      await pagina.evaluate(() => {
        const J = window.__juego.J, h = J.heroe, SIS = window.__juego.SIS;
        J.enemigos.forEach((e, i) => {
          if (i >= 8) return;
          const a = i / 8 * Math.PI * 2 + 0.3, d = 18 + (i % 3) * 7;
          e.x = h.x + Math.cos(a) * d; e.y = h.y + Math.sin(a) * d / 2; e.px = undefined; e.py = undefined;
          e.vida = 500; e.empuje = 0;
          if (i % 4 === 1) e.marca = 5;
        });
      });
      const centro = '[J.heroe.x, J.heroe.y - 10]';
      const sels = (process.env.SELLOS || '').split(',');
      if (conEsc) await pagina.evaluate(() => { const J_ = window.__juego.J; J_.habs.find((x) => x.id === 'escombros').espera = 99; });   // que no salga sola mientras tanto
      if (!(await avanza('J.hab && J.hab.id === "sismico" && J.hab.fase === 0 && J.hab.t > 0.1', 10))) console.log('no se logró 1-preparacion');
      else await saca('1-preparacion', centro, 100, 5);
      if (!(await avanza('J.efectos.some((f) => f.hoja.startsWith("sismico-golpe") && f.t >= 0.055 && f.t < 0.12)', 5))) console.log('no se logró 2-golpe');
      else await saca('2-golpe', centro, 100, 5);
      if (!(await avanza('J.efectos.some((f) => f.hoja.startsWith("sismico-golpe") && f.t >= 0.13 && f.t < 0.20)', 5))) console.log('no se logró 3-polvo');
      else await saca('3-polvo', centro, 100, 5);
      if (sels.includes('replica')) {   // el segundo temblor: dos polvos a la vez, el nuevo recién empezado
        if (!(await avanza('J.efectos.filter((f) => f.hoja.startsWith("sismico-polvo")).length >= 2 && J.efectos.some((f) => f.hoja.startsWith("sismico-polvo") && f.t >= 0.1 && f.t < 0.2)', 5))) console.log('no se logró 3b-replica');
        else await saca('3b-replica', centro, 100, 5);
      }
      if (!(await avanza('J.escombros.length >= 1 && J.enemigos.filter((e) => e.atur > 0.1).length >= 3 && J.efectos.every((f) => !f.hoja.startsWith("sismico-golpe"))', 5))) console.log('no se logró 4-aturdidos');
      else await saca('4-aturdidos', centro, 100, 5);
      if (sels.includes('grietas')) {   // grietas brillando, 1.2 s después del golpe
        if (!(await avanza('J.zonas.length > 0 && J.zonas[0].t >= 1.2', 5))) console.log('no se logró 4b-grietas');
        else await saca('4b-grietas', centro, 100, 5);
      }
      if (!conEsc && !conBar && !conEmb) {
        await pagina.evaluate(() => { const g = window.__juego; g.daHabilidad('divergente'); g.ponModo('manual'); });   // las dos en el arco
        await saca('5-manual', 'esquina', 120, 4);
        await pagina.evaluate(() => window.__juego.ponModo('auto'));
        console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
        await navegador.close();
        s.close();
        return;
      }
      await pagina.evaluate(() => { const J = window.__juego.J; J.habs.find((x) => x.id === 'escombros').espera = 0; J.habs.find((x) => x.id === 'sismico').espera = 99; });
    }
    if (conEsc) {
      // Lanzar escombros: monstruos en fila a la derecha y alrededor; se captura arranque, vuelo y rompimiento.
      const sels = (process.env.SELLOS || '').split(',');
      await pagina.evaluate((conSello) => {
        const J = window.__juego.J, h = J.heroe;
        J.enemigos.forEach((e, i) => {
          if (i >= 7) return;
          const lado = i < 4 ? 1 : -1, d = 55 + (i % 4) * 14;
          e.x = h.x + lado * d; e.y = h.y - 8 + (i % 3) * 6; e.px = undefined; e.py = undefined;
          e.vida = 500; e.empuje = 0; e.vel = 3;
        });
        if (conSello && J.escombros.length < 2) for (let i = 0; i < 2; i++) J.escombros.push({ x: h.x - 14 + i * 26, y: h.y + 6, forma: i, t: 12 });
      }, sels.includes('recoge'));
      const centroR = '[J.heroe.x, J.heroe.y - 14]';
      if (!(await avanza('J.hab && J.hab.id === "escombros" && J.hab.fase === 0 && J.hab.t > 0.1', 10))) console.log('no se logró 1-arranca');
      else await saca('1-arranca', centroR, 100, 5);
      if (!(await avanza('J.rocas.some((r) => !r.chica && r.rec > 25 && r.rec < 60)', 5))) console.log('no se logró 2-vuelo');
      else await saca('2-vuelo', '(() => { const r = J.rocas.find((r) => !r.chica && r.rec > 25); return [r.x, r.y]; })()', 100, 5);
      if (!(await avanza('J.efectos.some((f) => f.hoja === "roca-rompe" && f.t >= 0.05 && f.t < 0.12)', 5))) console.log('no se logró 3-rompe');
      else await saca('3-rompe', '(() => { const f = J.efectos.find((f) => f.hoja === "roca-rompe"); return [f.x, f.y]; })()', 100, 5);
      await pagina.evaluate(() => { const g = window.__juego; if (g.J.habs.length < 4) g.daHabilidad('divergente'); g.ponModo('manual'); });
      await saca('4-manual', 'esquina', 120, 4);
      await pagina.evaluate(() => window.__juego.ponModo('auto'));
      if (!conBar && !conEmb) {
        console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
        await navegador.close();
        s.close();
        return;
      }
    }
    // Apaga las demás habilidades (que no salgan solas) y deja lista solo la que se va a captar.
    const soloEsta = (id) => pagina.evaluate((x) => { const J_ = window.__juego.J; J_.estado === 'jugando' && J_.habs.forEach((hb) => { hb.espera = hb.id === x ? 0 : 99; }); J_.hab = null; J_.heroe.intocable = 0; }, id);
    const cierra = async () => {
      console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
      await navegador.close();
      s.close();
    };
    if (conBar) {
      // Barrido: monstruos pegados alrededor del héroe (los más lejanos, hasta 52, para ver el jalón); se capta giro, arco y empuje o jalón.
      const sels = (process.env.SELLOS || '').split(',');
      await soloEsta('barrido');
      await pagina.evaluate((jala) => {
        const J = window.__juego.J, h = J.heroe;
        J.efectos.length = 0;
        J.enemigos.forEach((e, i) => {
          if (i >= 10) return;
          const a = i / 10 * Math.PI * 2 + 0.2, d = jala ? 34 + (i % 3) * 7 : 14 + (i % 3) * 5;
          e.x = h.x + Math.cos(a) * d; e.y = h.y + Math.sin(a) * d * 0.7; e.px = undefined; e.py = undefined;
          e.vida = 500; e.empuje = 0; e.vel = 3; e.atur = 0;
        });
        J.enemigos.slice(10).forEach((e) => { e.x = h.x + 400; });
      }, sels.includes('jala'));
      const centroB = '[J.heroe.x, J.heroe.y - 10]';
      if (!(await avanza('J.hab && J.hab.id === "barrido" && J.hab.fase === 1 && J.hab.t > 0.06', 10))) console.log('no se logró 1-giro');
      else await saca('1-giro', centroB, 100, 5);
      if (!(await avanza('(J.heroe.inv = 0, J.arcos.some((a) => a.t >= 0.07 && a.t < 0.12))', 5))) console.log('no se logró 2-arco');
      else await saca('2-arco', centroB, 100, 5);
      if (!(await avanza('J.enemigos.some((e) => e.empuje > 0 && e.empuje < 0.1)', 5))) console.log('no se logró 3-empuje');
      else await saca('3-empuje', centroB, 130, 4);
      await pagina.evaluate(() => { const g = window.__juego; if (g.J.habs.length < 4) g.daHabilidad('divergente'); g.ponModo('manual'); });
      await saca('4-manual', 'esquina', 120, 4);
      await pagina.evaluate(() => window.__juego.ponModo('auto'));
      if (!conEmb) { await cierra(); return; }
    }
    if (conEmb) {
      // Embestida: monstruos en línea a la derecha (40 a 150) para que los atraviese; el héroe espera quieto.
      await soloEsta('embestida');
      await pagina.evaluate(() => {
        const J = window.__juego.J, h = J.heroe;
        J.efectos.length = 0; J.rocas.length = 0;
        J.enemigos.forEach((e, i) => {
          if (i >= 9) return;
          e.x = h.x + 45 + i * 11; e.y = h.y - 4 + ((i % 3) - 1) * 4; e.px = undefined; e.py = undefined;
          e.vida = 500; e.empuje = 0; e.vel = 3; e.atur = 0; e.marca = 0;
        });
        J.enemigos.slice(9).forEach((e) => { e.x = h.x - 400; });
      });
      const centroE = '[J.heroe.x + 25, J.heroe.y - 10]';
      if (!(await avanza('J.hab && J.hab.id === "embestida" && J.hab.fase === 0 && J.hab.t > 0.05', 10))) console.log('no se logró 1-prepara');
      else await saca('1-prepara', centroE, 120, 4);
      if (!(await avanza('J.hab && J.hab.e && J.hab.e.fase === "ida" && J.hab.t > 0.12', 5))) console.log('no se logró 2-carrera');
      else await saca('2-carrera', '[J.heroe.x + 10, J.heroe.y - 10]', 120, 4);
      if (!(await avanza('J.efectos.some((f) => f.hoja === "embestida-golpe" && f.t >= 0.05 && f.t < 0.1)', 5))) console.log('no se logró 3-golpe-final');
      else await saca('3-golpe-final', '[J.heroe.x + 10, J.heroe.y - 10]', 120, 4);
      if (!(await avanza('J.enemigos.some((e) => e.marca > 4)', 5))) console.log('no se logró 4-marcados');
      else { await avanza('true', 0.4); await saca('4-marcados', '[J.heroe.x + 20, J.heroe.y - 10]', 120, 4); }
      await pagina.evaluate(() => { const g = window.__juego; if (g.J.habs.length < 4) g.daHabilidad('divergente'); g.ponModo('manual'); });
      await saca('5-manual', 'esquina', 120, 4);
      await pagina.evaluate(() => window.__juego.ponModo('auto'));
      await cierra();
      return;
    }
    // 1. preparación; aquí subimos la vida de los monstruos cercanos para que el golpeado siga vivo en las capturas siguientes
    if (!(await avanza('J.hab && J.hab.fase === 0 && J.hab.t > 0.08', 60))) console.log('no se logró 1-preparacion');
    else {
      await pagina.evaluate(() => { const J = window.__juego.J; for (const e of J.enemigos) if (Math.hypot(e.x - J.heroe.x, e.y - J.heroe.y) < 90) e.vida = Math.max(e.vida, 500); });
      await saca('1-preparacion', PECHO_H);
    }
    if (!(await avanza('J.efectos.some((f) => f.hoja === "divergente-puno" && f.t >= 0.05 && f.t < 0.10)', 5))) console.log('no se logró 2-golpe');
    else await saca('2-golpe', PECHO_H);
    if (!(await avanza('J.ecos.some((c) => !c.e.muerto && c.t < 0.28 && c.t > 0.2)', 5))) console.log('no se logró 3-espera');
    else await saca('3-espera', '[(J.heroe.x + J.ecos[0].x) / 2, (J.heroe.y - 14 + J.ecos[0].y) / 2]');
    if (!(await avanza('J.efectos.some((f) => f.hoja.startsWith("divergente-eco") && f.t >= 0.06 && f.t < 0.18)', 5))) console.log('no se logró 4-eco');
    else await saca('4-eco', '(() => { const f = J.efectos.find((f) => f.hoja.startsWith("divergente-eco")); return [(J.heroe.x + f.x) / 2, (J.heroe.y - 14 + f.y) / 2]; })()');
    if (await avanza('J.efectos.some((f) => f.hoja === "divergente-onda" && f.t >= 0.12)', 1)) {   // sello Onda: la onda ya abierta
      await saca('4b-onda', '(() => { const f = J.efectos.find((f) => f.hoja === "divergente-onda"); return [f.x, f.y]; })()');
    }
    if (!(await avanza('J.enemigos.some((e) => e.marca > 3 && e.marca < 4.8 && e.golpe <= 0 && !e.muerto)', 5))) console.log('no se logró 5-marca');
    else await saca('5-marca', '(() => { const e = J.enemigos.find((e) => e.marca > 3 && e.marca < 4.8 && e.golpe <= 0 && !e.muerto); return [(J.heroe.x + e.x) / 2, (J.heroe.y - 14 + e.y - e.sp.h * 0.45) / 2]; })()');
    // 6. modo manual: botones en arco
    await pagina.evaluate(() => window.__juego.ponModo('manual'));
    await saca('6-manual', 'esquina', 120, 4);
    await pagina.evaluate(() => window.__juego.ponModo('auto'));
    // 7. modo automático: se ve el letrero y el botón de la habilidad (pantalla completa)
    await congela();
    await pagina.waitForTimeout(150);
    await foto('7-auto');
    await descongela();
    console.log('captura 7-auto');
    console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
    await navegador.close();
    s.close();
    return;
  }

  // Modo FORMA=1 (sin VIDEO): medidor lleno, entrada, forma con zarpazos y habilidades, botones en forma, Santuario abierto en medio de la horda y roto.
  // Con VIDEO=1 la forma se activa justo al empezar a grabar (y el Santuario se abre a los ~6 s).
  if (process.env.FORMA === '1' && process.env.VIDEO !== '1') {
    fs.mkdirSync(DEMOS, { recursive: true });
    const congela = () => pagina.evaluate(() => { const J = window.__juego.J; J.pausa = 1e6; J.sacude = 0; });
    const descongela = () => pagina.evaluate(() => { window.__juego.J.pausa = 0; });
    const avanza = (cond, maxSeg) => pagina.evaluate(([c, max]) => {
      const g = window.__juego, J = g.J, h = J.heroe, f = new Function('J', 'return (' + c + ')');
      for (let i = 0; i < max * 60; i++) {
        if (J.estado === 'nivel') g.elige(g.MEJORAS[0]);
        h.vida = h.vidaMax;
        g.paso(1 / 60);
        if (f(J)) return true;
      }
      return false;
    }, [cond, maxSeg]);
    const saca = async (nombre) => {
      await congela();
      await pagina.waitForTimeout(150);
      await foto(nombre);
      await descongela();
      console.log('captura', nombre);
    };
    // Monstruos en anillo alrededor del héroe (con mucha vida para que duren en la captura).
    const anillo = (n, d0, d1, vida) => pagina.evaluate(([n, d0, d1, vida]) => {
      const J = window.__juego.J, h = J.heroe;
      J.enemigos.forEach((e, i) => {
        if (i >= n) return;
        const a = i / n * Math.PI * 2 + 0.2, d = d0 + (d1 - d0) * ((i * 7) % 5) / 4;
        e.x = h.x + Math.cos(a) * d; e.y = h.y + Math.sin(a) * d * 0.8; e.px = undefined; e.py = undefined;
        e.vida = Math.max(e.vida, vida); e.empuje = 0; e.vel = 3; e.atur = 0;
      });
    }, [n, d0, d1, vida]);
    await pagina.evaluate(() => { window.__juego.J.t = 120; });          // minuto 2: más monstruos
    await avanza('J.enemigos.length > 45', 60);
    await pagina.evaluate(() => window.__juego.llenaUlti());
    await saca('1-ulti-lleno');
    await pagina.evaluate(() => { const g = window.__juego; if (g.J.estado !== 'jugando') g.empieza(); g.llenaUlti(); });   // desde el título: arrancar la partida
    await pagina.evaluate(() => window.__juego.transforma());
    if (process.env.HABS_FORMA) await pagina.evaluate((l) => { window.__juego.J.forma.habs = l.split(',').map((id) => ({ id, espera: 0.3 })); }, process.env.HABS_FORMA);   // HABS_FORMA=flecha,red,dedos
    if (!(await avanza('J.forma.fase === "entrada" && J.forma.entT > 0.4', 2))) console.log('no se logró 2-entrada');
    else await saca('2-entrada');
    await anillo(10, 16, 44, 400);
    if (!(await avanza('J.forma.fase === "forma" && J.efectos.some((f) => f.hoja === "zarpazo-cruz" || f.hoja === "zarpazo-arco")', 5))) console.log('no se logró 3-zarpazos');
    else await saca('3-zarpazos');
    // Habilidades de la forma una por una (las que salieron), con monstruos cerca.
    await pagina.evaluate(() => window.__juego.ponModo('manual'));
    await avanza('true', 0.5);
    await saca('4-botones-manual');
    await pagina.evaluate(() => window.__juego.ponModo('auto'));
    await avanza('J.efectos.some((f) => f.hoja === "desmantelar" || f.hoja === "partir" || f.hoja === "red-cortes") || J.forma.flechas.length > 0 || J.forma.carga', 4);
    await saca('5-habilidad');
    if ((process.env.HABS_FORMA || '').includes('flecha')) {
      await anillo(30, 60, 150, 300);
      await pagina.evaluate(() => { const F = window.__juego.J.forma; F.habs.forEach((hb) => { hb.espera = hb.id === 'flecha' ? 0 : 99; }); });
      if (await avanza('J.forma.carga && J.forma.carga.t > 1.7', 9)) await saca('5b-carga'); else console.log('no se logró 5b-carga');
      if (await avanza('J.efectos.some((f) => f.hoja === "flecha-columna" && f.t > 0.25)', 4)) await saca('5c-explosion'); else console.log('no se logró 5c-explosion');
      if (await avanza('J.efectos.some((f) => f.hoja === "flecha-columna" && f.t > 0.75)', 2)) await saca('5d-humo');
    }
    console.log('estado forma:', JSON.stringify(await pagina.evaluate(() => window.__juego.estadoForma())));
    // Santuario en medio de la horda
    await anillo(40, 14, 80, 60);
    await pagina.evaluate(() => { window.__pruebaCine = true; window.__juego.santuario(); });
    for (const [nom, ta] of [['6a-santuario-oscuro', 0.3], ['6b-santuario-cinta', 2.5], ['6c-santuario-tinta-sube', 5.9], ['6c1-santuario-tinta-media', 6.1], ['6c2-santuario-tinta-casi', 6.3], ['6c3-santuario-tinta-cierra', 6.5], ['6c4-santuario-onda', 6.7], ['6d-santuario-suelo-sale', 7.0], ['6e-santuario-suelo-templo', 7.3]]) {
      if (await avanza('J.forma.sant && J.forma.sant.fase === "abre" && J.forma.sant.ta >= ' + ta, 4)) await saca(nom); else console.log('no se logró ' + nom);
    }
    if (!(await avanza('J.forma.sant && J.forma.sant.fase === "normal" && J.forma.sant.t > 1', 4))) console.log('no se logró 6-santuario');
    else await saca('6-santuario');
    if (await avanza('J.forma.sant && J.forma.sant.t > 8', 10)) await saca('7-santuario-cortes');
    // Desde afuera: el héroe sale del domo por abajo y se ve la cúpula negra en la calle.
    const tAfuera = await pagina.evaluate(() => { const w = window.__juego, S = w.J.forma.sant; w.J.heroe.x = S.x; w.J.heroe.y = S.y + FORMA.santuario.ry + 50; return S.t; });
    if (await avanza('J.forma.sant && J.forma.sant.fase === "normal" && J.forma.sant.t > ' + (tAfuera + 0.4), 2)) await saca('9-afuera'); else console.log('no se logró 9-afuera');
    if (!(await avanza('J.forma.sant && J.forma.sant.fase === "rompe" && J.forma.sant.tr > 0.2', 12))) console.log('no se logró 8-rompe');
    else await saca('8-rompe');
    await avanza('J.forma.fase === "tropiezo"', 20);
    await avanza('J.forma.fase === "no"', 2);
    console.log('estado final:', JSON.stringify(await pagina.evaluate(() => window.__juego.estadoForma())));
    console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
    await navegador.close();
    s.close();
    return;
  }

  // Modo VIDEO=1: cuadros directo del lienzo del juego (sin screenshot) + tiempos.json con la hora de juego de cada uno.
  if (process.env.VIDEO === '1') {
    const salida = process.env.SALIDA || require('path').join(require('os').tmpdir(), 'horda-video');
    fs.mkdirSync(salida, { recursive: true });
    for (const f of fs.readdirSync(salida)) if (/^\d+\.png$|^tiempos\.json$/.test(f)) fs.unlinkSync(path.join(salida, f));
    if (conDiv) await pagina.evaluate(() => window.__juego.daHabilidad('divergente'));
    if (conSis) await pagina.evaluate(() => window.__juego.daHabilidad('sismico'));
    if (conEsc) await pagina.evaluate(() => window.__juego.daHabilidad('escombros'));
    for (const id of [...(conBar ? ['barrido'] : []), ...(conEmb ? ['embestida'] : []), ...GEN]) await pagina.evaluate((x) => window.__juego.daHabilidad(x), id);   // cualquier otra habilidad
    for (const id of (process.env.SELLOS || '').split(',').filter(Boolean)) await pagina.evaluate((x) => window.__juego.daSello(x), id);   // SELLOS=onda,doble   // modo auto: la usa sola
    if (process.env.MINUTO) await pagina.evaluate((m) => { window.__juego.J.t = m * 60; }, Number(process.env.MINUTO));   // MINUTO=2: más monstruos desde el principio
    const espera = Number(process.env.ESPERA || 14), graba = Number(process.env.SEGUNDOS || 16);
    const revisaNivel = async () => {
      if ((await estado()).estado === 'nivel') { await toca('touchEnd'); await eligeCarta(pagina); return true; }
      return false;
    };
    // Primero, sin grabar: círculos con el dedo para que ya haya monstruos.
    let fin = Date.now() + espera * 1000, ang = 0;
    await toca('touchStart', ancho * 0.5, alto * 0.75);
    while (Date.now() < fin) {
      if (await revisaNivel()) await toca('touchStart', ancho * 0.5, alto * 0.75);
      ang += 0.35;
      await toca('touchMove', ancho * 0.5 + Math.cos(ang) * 30, alto * 0.75 + Math.sin(ang) * 30);
      await pagina.waitForTimeout(100);
    }
    await toca('touchEnd');
    if (process.env.FORMA === '1') {   // FORMA=1: la forma arranca con la grabación; el Santuario se abre a los ~6 s
      await pagina.evaluate(() => { window.__juego.llenaUlti(); window.__juego.transforma(); setTimeout(() => window.__juego.santuario(), 6000); });
      if (process.env.HABS_FORMA) await pagina.evaluate((l) => { window.__juego.J.forma.habs = l.split(',').map((id) => ({ id, espera: 0.3 })); }, process.env.HABS_FORMA);
    }
    // Grabación: cuadros lo más seguido posible (mínimo 66 ms entre uno y otro).
    const tiempos = [];
    let grabando = true;
    const grabador = (async () => {
      while (grabando) {
        const t0 = Date.now();
        const r = await pagina.evaluate(() => ({ t: window.__juego.J.t, png: document.getElementById('lienzo').toDataURL('image/png') }));
        fs.writeFileSync(path.join(salida, String(tiempos.length).padStart(3, '0') + '.png'), Buffer.from(r.png.split(',')[1], 'base64'));
        tiempos.push(r.t);
        const resto = 66 - (Date.now() - t0);
        if (resto > 0) await pagina.waitForTimeout(resto);
      }
    })();
    // Radio de la palanca en px CSS (igual que el juego: 22 px de juego × escala / DPR).
    const dpr = celular.deviceScaleFactor || 1;
    const fw = Math.round(ancho * dpr), fh = Math.round(alto * dpr);
    const esc = Math.max(1, Math.floor(Math.min(Math.min(fw, fh) / 270, Math.max(fw, fh) / 480)));
    const R = 22 * esc / dpr;
    // [dx, dy, ms, fracción del recorrido de la palanca]; (0,0) = soltar
    const RUTA = [[1, 0, 1600, 1], [0, 0, 700, 1], [-1, 1, 1600, 1], [0, -1, 2000, 0.35], [0, 0, 700, 1], [-1, 0, 1600, 1], [1, -1, 1600, 0.35]];
    const NOMBRES = ['derecha', 'quieto', 'diagonal abajo-izquierda', 'arriba despacio', 'quieto', 'izquierda', 'diagonal arriba-derecha despacio'];
    const porTramo = {};
    let abajo = false, aro = null, dedoP = null;   // el aro del juego sigue al dedo si se pasa del radio
    const apunta = async (dx, dy, frac) => {
      const m = Math.hypot(dx, dy);
      if (!abajo) {
        aro = { x: ancho * 0.5, y: alto * 0.75 };
        dedoP = { ...aro };
        await toca('touchStart', dedoP.x, dedoP.y);
        abajo = true;
      }
      const fin = { x: aro.x + dx / m * R * frac, y: aro.y + dy / m * R * frac };
      const ini = dedoP;
      for (let k = 1; k <= 6; k++) {
        const p = { x: ini.x + (fin.x - ini.x) * k / 6, y: ini.y + (fin.y - ini.y) * k / 6 };
        const d = Math.hypot(p.x - aro.x, p.y - aro.y);
        if (d > R) { aro.x += (p.x - aro.x) / d * (d - R); aro.y += (p.y - aro.y) / d * (d - R); }
        await toca('touchMove', p.x, p.y);
        dedoP = p;
      }
    };
    const suelta = async () => { if (abajo) { await toca('touchEnd'); abajo = false; } };
    const muestras = [];
    let proxEsquiva = Date.now() + 2000;            // esquivar más o menos cada 4 s
    fin = Date.now() + graba * 1000;
    for (let i = 0; Date.now() < fin; i++) {
      const [dx, dy, ms, frac] = RUTA[i % RUTA.length];
      const nombre = NOMBRES[i % RUTA.length];
      const hasta = Math.min(fin, Date.now() + ms);
      const lento = frac < 1;
      if (dx === 0 && dy === 0) await suelta(); else await apunta(dx, dy, frac);
      while (Date.now() < hasta) {
        await pagina.waitForTimeout(Math.min(100, Math.max(1, hasta - Date.now())));
        if (Date.now() >= proxEsquiva) { await pagina.evaluate(() => window.__juego.esquiva()); proxEsquiva = Date.now() + 4000; }
        if ((await estado()).estado === 'nivel') {
          await suelta();
          await eligeCarta(pagina);
          if (dx !== 0 || dy !== 0) await apunta(dx, dy, frac);
        } else if (dx !== 0 || dy !== 0) {
          if (hasta - Date.now() < ms - 400) (porTramo[nombre] = porTramo[nombre] || new Set()).add(await pagina.evaluate(() => window.__juego.J.heroe.cuadro));
          if (lento && hasta - Date.now() < ms - 700) {
            muestras.push(await pagina.evaluate(() => { const h = window.__juego.J.heroe; return [Math.hypot(h.vx, h.vy) / h.vel, h.cuadro]; }));
          }
        }
      }
    }
    for (const [n, c] of Object.entries(porTramo)) console.log('tramo', n + ': cuadros vistos', [...c].sort().join(','));
    if (muestras.length) {
      const prom = muestras.reduce((a, m) => a + m[0], 0) / muestras.length;
      console.log('despacio: velocidad media', (prom * 100).toFixed(0) + '% del tope, cuadros vistos:', [...new Set(muestras.map((m) => m[1]))].sort().join(','));
    }
    await suelta();
    grabando = false;
    await grabador;
    fs.writeFileSync(path.join(salida, 'tiempos.json'), JSON.stringify(tiempos));
    console.log('cuadros guardados:', tiempos.length, 'en', salida, '| juego:', (tiempos[tiempos.length - 1] - tiempos[0]).toFixed(1), 's');
    console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
    await navegador.close();
    s.close();
    return;
  }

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
      if (!fotoNivel) { await pagina.waitForTimeout(1200); await foto('3-nivel'); fotoNivel = true; }
      await eligeCarta(pagina);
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
  if ((await estado()).estado === 'nivel') await eligeCarta(pagina);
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
      if (e.estado === 'nivel') { await eligeCarta(pagina); continue; }
      await pagina.evaluate(() => { const g = window.__juego; for (let i = 0; i < 60 && g.J.estado === 'jugando'; i++) g.paso(1 / 30); });
    }
    await pagina.waitForTimeout(900);                    // la caída de Itadori se ve antes del resumen
    await foto('4-fin');
    await eligeCarta(pagina);
    console.log('otra vez:', JSON.stringify(await estado()));
  }

  console.log(fallas.length ? 'FALLAS:\n' + fallas.join('\n') : 'sin fallas en la página');
  await navegador.close();
  s.close();
})().catch((e) => { console.error(e); process.exit(1); });
