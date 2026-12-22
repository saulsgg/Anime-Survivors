// Mide el balance del juego sin tocar sus reglas. Simula con paso(dt) (no en tiempo real).
// Uso:  MODO=dps node herramientas/balance.js        (daño por segundo de cada habilidad y sello, 30 s cada una)
//       MODO=partida N=3 MINUTOS=10 node herramientas/balance.js   (partidas completas con un bot)
//       PERSONAJE=goyo|itadori (itadori si no se dice); ESTRELLA=1 = el bot también usa el botón de la estrella (Púrpura / Puño divergente).
// Opciones: SEMILLA=1 (azar repetible), DT=60 (pasos por segundo; 30 = más rápido y menos preciso), SEGS=30 (solo dps), SALIDA=carpeta.
const { chromium, devices } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..');
const SALIDA = process.env.SALIDA || '/tmp/claude-0/s/753286684444/scratchpad/balance';
const MODO = process.env.MODO || 'dps';
const SEMILLA = Number(process.env.SEMILLA || 1);
const DT = 1 / Number(process.env.DT || 60);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };

function servidor() {
  return new Promise((bien) => {
    const s = http.createServer((req, res) => {
      const ruta = path.normalize(decodeURIComponent(req.url.split('?')[0]));
      const archivo = path.join(RAIZ, ruta === path.sep ? 'index.html' : ruta);
      if (!archivo.startsWith(RAIZ) || !fs.existsSync(archivo) || fs.statSync(archivo).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(archivo)] || 'application/octet-stream' });
      fs.createReadStream(archivo).pipe(res);
    });
    s.listen(0, '127.0.0.1', () => bien(s));
  });
}

async function abre() {
  const s = await servidor();
  const navegador = await chromium.launch();
  const contexto = await navegador.newContext({ ...devices['Pixel 7'] });
  const pagina = await contexto.newPage();
  const fallas = [];
  pagina.on('pageerror', (e) => fallas.push('error: ' + e.message));
  await pagina.addInitScript(() => {
    // azar con semilla (mulberry32) y sin ciclo de dibujo: solo avanza lo que pedimos con paso()
    let a = 1;
    window.__semilla = (n) => { a = (n >>> 0) || 1; };
    Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    window.requestAnimationFrame = () => 0;
  });
  await pagina.goto(`http://127.0.0.1:${s.address().port}/`);
  await pagina.waitForFunction(() => window.__juego && window.__juego.J);
  return { pagina, navegador, s, fallas };
}

const fmt = (x, d = 1) => (typeof x === 'number' ? x.toFixed(d) : String(x));
const tabla = (filas, cols) => {
  const w = cols.map((c, i) => Math.max(c.length, ...filas.map((f) => String(f[i]).length)));
  const l = (f) => f.map((v, i) => (i === 0 ? String(v).padEnd(w[i]) : String(v).padStart(w[i]))).join('  ');
  return [l(cols), w.map((n) => '-'.repeat(n)).join('  '), ...filas.map(l)].join('\n');
};

// ---------- tabla de monstruos y ataque normal (leído del código en la página) ----------
async function infoReglas(pagina) {
  return pagina.evaluate(() => {
    const g = window.__juego;
    const tipos = Object.entries(TIPOS).map(([n, t]) => ({ nombre: n, ...t }));
    g.empieza();
    const a = g.J.arma;
    const mej = g.MEJORAS.map((m) => m.nombre + ': ' + m.texto);
    return { tipos, arma: { dano: a.dano, remate: a.remate, ritmo: a.ritmo, alcance: a.alcance }, mejoras: mej, vidaHeroe: g.J.heroe.vidaMax };
  });
}
function imprimeReglas(r) {
  console.log('\n== MONSTRUOS ==  (vida real = vida base x (1 + minuto*60/150) = x(1 + t/150), t en segundos; vel x0.88-1.12 al azar; daño por golpe, el héroe queda 0.6 s invulnerable)');
  console.log(tabla(r.tipos.map((t) => [t.nombre, t.vida, `${t.vida}*(1+t/150)`, fmt(t.vida * (1 + 5 * 60 / 150), 0), t.vel, t.dano, fmt(t.desde / 60, 2), t.peso, t.radio, t.xp]),
    ['tipo', 'vida', 'formula', 'vida@min5', 'vel(px/s)', 'dano', 'desde min', 'peso', 'radio', 'xp']));
  console.log('Aparición: cada max(0.22, 0.7-0.003*t) s salen 1+floor(t/70) monstruos; tope 220 vivos. Héroe: vida ' + r.vidaHeroe + ', vel 52 px/s.');
  const a = r.arma;
  console.log('\n== ATAQUE NORMAL ==');
  console.log(`golpe 1 = ${a.dano}, golpe 2 = ${a.dano}, remate = ${a.dano * a.remate} (dano x ${a.remate}). Combo: golpe cada 0.20 s, remate tras 0.14 s y pausa 0.45 s (x ritmo).`);
  console.log('Mejoras: ' + r.mejoras.join(' | '));
  console.log('Ejemplo con 3 veces "Golpe más fuerte": dano ' + fmt(a.dano * 1.3 ** 3) + ' / remate ' + fmt(a.dano * 1.3 ** 3 * a.remate) + '; con "Remate brutal" x1.3 el multiplicador del remate.');
}

// ---------- A) DPS ----------
async function modoDps() {
  const { pagina, navegador, s, fallas } = await abre();
  const reg = await infoReglas(pagina);
  const ids = await pagina.evaluate(() => Object.keys(window.__juego.HABILIDADES));
  const sellosDe = await pagina.evaluate(() => Object.fromEntries(Object.entries(window.__juego.HABILIDADES).map(([k, v]) => [k, Object.keys(v.sellos)])));
  const SEGS = Number(process.env.SEGS || 30);

  const corre = (id, sello, semilla) => pagina.evaluate(({ id, sello, semilla, SEGS, DT }) => {
    window.__semilla(semilla);
    const g = window.__juego;
    g.ponModo('auto');
    g.empieza();
    const J = g.J, h = J.heroe;
    if (id !== 'basico') {
      g.daHabilidad(id);
      if (sello) g.daSello(sello);
    }
    // 12 monstruos del tipo más común (masa), quietos, 8 a la derecha
    J.enemigos = [];
    for (let i = 0; i < 12; i++) creaEnemigo();
    const es = J.enemigos.slice(0, 12), HUGE = 1e9;
    const sitio = es.map((e, i) => {
      const der = i < 8;
      const ang = der ? (Math.random() - 0.5) * (Math.PI * 1.1) : Math.PI + (Math.random() - 0.5) * (Math.PI * 0.8);
      const d = 20 + Math.random() * 40;
      return { x: h.x + Math.cos(ang) * d, y: h.y + Math.sin(ang) * d };
    });
    es.forEach((e, i) => { e.vida = e.vidaMax = HUGE; e.vel = 0; e.x = sitio[i].x; e.y = sitio[i].y; });
    J.enemigos = es;
    let total = 0, activ = 0, antesHab = null;
    const tocados = new Set();
    const prev = es.map((e) => e.vida);
    const pasos = Math.round(SEGS / DT);
    let k = 0;
    const reponer = Math.round(0.25 / DT);
    for (let n = 0; n < pasos; n++) {
      J.aparece = 1e9; J.xp = 0; h.vida = h.vidaMax; J.estado = 'jugando';
      g.paso(DT);
      if (J.hab && J.hab !== antesHab) activ++;
      antesHab = J.hab;
      es.forEach((e, i) => {
        const d = prev[i] - e.vida;
        if (d > 0) { total += d; tocados.add(i); }
        prev[i] = e.vida;
      });
      if (++k % reponer === 0) es.forEach((e, i) => { e.x = sitio[i].x; e.y = sitio[i].y; e.empuje = 0; e.atur = Math.max(0, e.atur); });
    }
    return { total, activ, tocados: tocados.size, segs: SEGS };
  }, { id, sello, semilla, SEGS, DT });

  const filas = [], res = [];
  const base = await corre('basico', null, SEMILLA);
  const dpsBase = base.total / SEGS;
  res.push({ id: 'basico', sello: null, ...base, dps: dpsBase, dpsHab: 0, porActiv: 0 });
  for (const id of ids) {
    for (const sello of [null, ...sellosDe[id]]) {
      const r = await corre(id, sello, SEMILLA);
      const dps = r.total / SEGS, dpsHab = dps - dpsBase;
      res.push({ id, sello, ...r, dps, dpsHab, porActiv: r.activ ? (r.total - dpsBase * SEGS) / r.activ : 0 });
    }
  }
  for (const r of res) filas.push([r.id + (r.sello ? '+' + r.sello : ''), fmt(r.total, 0), r.activ, fmt(r.dps), fmt(r.dpsHab), r.activ ? fmt(r.porActiv) : '-', r.tocados + '/12']);
  imprimeReglas(reg);
  console.log(`\n== DPS (${SEGS} s, 12 masas quietas a 20-60 px, 8 a la derecha, vida enorme, modo auto, paso 1/${1 / DT}, semilla ${SEMILLA}) ==`);
  console.log(tabla(filas, ['habilidad+sello', 'dano total', 'activ.', 'dps total', 'dps habilidad', 'dano/activ.', 'tocados']));
  fs.mkdirSync(SALIDA, { recursive: true });
  fs.writeFileSync(path.join(SALIDA, 'dps.json'), JSON.stringify({ semilla: SEMILLA, segs: SEGS, dt: DT, reglas: reg, resultados: res }, null, 1));
  console.log('\nguardado en ' + path.join(SALIDA, 'dps.json'));
  if (fallas.length) console.log('FALLAS:\n' + fallas.join('\n'));
  await navegador.close(); s.close();
}

// ---------- B) PARTIDA ----------
async function modoPartida() {
  const { pagina, navegador, s, fallas } = await abre();
  const reg = await infoReglas(pagina);
  const N = Number(process.env.N || 3), MIN = Number(process.env.MINUTOS || 10);
  const PJ = process.env.PERSONAJE === 'goyo' ? 'goyo' : 'itadori', ESTRELLA = !!process.env.ESTRELLA;
  // las cartas se eligen solas (la primera), sin esperar los relojes del panel: así la partida sale igual siempre
  await pagina.evaluate(() => {
    const crea = creaCarta;
    creaCarta = (m, i, cartas) => { if (i === 0) window.__carta = m; return crea(m, i, cartas); };
  });
  const partidas = [];
  for (let p = 0; p < N; p++) {
    const t0 = Date.now();
    await pagina.evaluate(({ semilla, PJ }) => {
      window.__semilla(semilla);
      const g = window.__juego;
      eligePersonaje(PJ);
      g.ponModo('auto');
      g.empieza();
      const J = g.J;
      window.__bal = { reg: [], formas: [], ultiLlena: [], danoRecibido: 0, muerte: null, hpPrev: J.heroe.vida, faseAnt: 'no', cur: null,
        santAbierto: 0, bajasMin: [], danoMin: [], nivMin: [], basMin: [], evo: null, cargando: -1, ult30: -1, niveles: 0, estadoUlti: false, ultiPrev: 0 };
    }, { semilla: SEMILLA + p, PJ });
    const maxT = MIN * 60;
    let fin = false;
    while (!fin) {
      // tramos de 5 s de juego para no colgar la página
      fin = await pagina.evaluate(({ DT, maxT, ESTRELLA }) => {
        const g = window.__juego, B = window.__bal;
        const pasos = Math.round(5 / DT);
        let giro = 0;
        for (let n = 0; n < pasos; n++) {
          const J = g.J, h = J.heroe;
          if (J.estado === 'nivel' && window.__carta) {   // carta: siempre la primera
            elige(window.__carta); window.__carta = null; B.niveles++;
          }
          if (J.estado === 'fin') { B.muerte = J.t; return true; }
          if (J.t >= maxT) return true;
          // bot: cada 6 pasos decide el rumbo
          if (n % 6 === 0) {
            let fx = 0, fy = 0, cerca = 1e9;
            for (const e of J.enemigos) {
              const dx = h.x - e.x, dy = h.y - e.y, d2 = dx * dx + dy * dy + 1;
              if (d2 < 130 * 130) { const w = 1 / d2; fx += dx * w; fy += dy * w; }
              if (d2 < cerca) cerca = d2;
            }
            const fm = Math.hypot(fx, fy);
            if (fm > 0) { fx /= fm; fy /= fm; }
            const w = J.t * 2 * Math.PI / 24;       // vuelta grande cada 24 s
            let dx = fx * 1.0 + Math.cos(w) * 0.55, dy = fy * 1.0 + Math.sin(w) * 0.55;
            const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
            const r = RADIO_PALANCA * ESC / DPR;
            palanca = { id: 1, ox: 0, oy: 0, x: dx * r, y: dy * r };
            if (Math.sqrt(cerca) < 14 && fm > 0) g.esquiva();      // botón de esquivar cuando se pegan
          }
          // ulti: transformar apenas se llena; Santuario a los 2 s de forma
          const F = J.forma;
          if (typeof choqueBloquea === 'function' && choqueBloquea()) { if (n % 4 === 0) ultiBoton(); }   // choque de dominios: tocar
          if (J.ulti >= 100 && (!F || F.fase === 'no')) { if (!B.estadoUlti) { B.ultiLlena.push(J.t); } B.estadoUlti = true; ultiBoton(); }
          else if (J.ulti < 100) B.estadoUlti = false;
          if (F && F.fase === 'forma' && B.cur && !F.santUsado && J.t - B.cur.ini >= 2) { if (usaUlti()) B.santAbierto++; }
          if (ESTRELLA) {
            if (!esGoyo()) { if (n % 6 === 0) pulsaEstrella(); }
            else if (B.cargando < 0) { if (estAbajo()) B.cargando = J.t; }
            else if (J.t - B.cargando >= GY.cargaJunta) { estArriba(); B.cargando = -1; }
          }
          const vAntes = h.vida;
          g.paso(1 / 60 * (DT * 60));
          if (J.estado === 'fin' || J.heroe.vida < vAntes) B.danoRecibido += Math.max(0, vAntes - J.heroe.vida);
          const F2 = J.forma, fase = F2 ? F2.fase : 'no';
          if (fase !== B.faseAnt) {
            if (fase === 'forma') B.cur = { ini: J.t, ganadoIni: 0, habs: F2.habs.map((x) => x.id) };
            if (B.faseAnt === 'forma' && B.cur) { B.cur.dur = J.t - B.cur.ini; B.cur.dedos = F2.ganado; B.cur.santuario = F2.santUsado; B.formas.push(B.cur); B.cur = null; }
            B.faseAnt = fase;
          }
          if (J.ulti === 0 && B.ultiPrev >= 100 && fase === 'no') { /* sigue */ }
          B.ultiPrev = J.ulti;
          // registro cada 30 s
          const k = Math.floor(J.t / 30);
          if (k > B.ult30) {
            B.ult30 = k;
            B.reg.push({ t: Math.round(J.t), nivel: J.nivel, vida: Math.round(h.vida), vidaMax: h.vidaMax, vivos: J.enemigos.length, bajas: J.bajas, ulti: Math.round(J.ulti),
              habs: J.habs.map((x) => x.id + (x.sellos.length ? '[' + x.sellos.join(',') + ']' : '')).join(' '), x: Math.round(h.x), y: Math.round(h.y), forma: fase });
          }
          const mm = Math.floor(J.t / 60);
          B.bajasMin[mm] = J.bajas;
          B.danoMin[mm] = Object.values(J.danoPor).reduce((a, v) => a + v, 0);
          B.nivMin[mm] = J.nivel;
          B.basMin[mm] = esGoyo() ? J.gy.niv + 1 : J.nivelBasico;
          if (B.evo === null && (esGoyo() ? J.gy.niv >= 5 : J.arma.evo)) B.evo = J.t;
        }
        return false;
      }, { DT, maxT, ESTRELLA });
    }
    const r = await pagina.evaluate(() => {
      const J = window.__juego.J, B = window.__bal;
      if (B.cur) { B.cur.dur = J.t - B.cur.ini; B.cur.enCurso = true; B.formas.push(B.cur); }
      return { ...B, danoPor: J.danoPor, t: J.t, nivel: J.nivel, bajas: J.bajas, estado: J.estado, vida: J.heroe.vida, ulti: J.ulti,
        habs: J.habs.map((x) => ({ id: x.id, sellos: x.sellos })), arma: J.arma };
    });
    r.segReales = (Date.now() - t0) / 1000;
    partidas.push(r);
    console.log(`partida ${p + 1}/${N}: ${r.muerte ? 'murio a ' + fmt(r.muerte / 60, 2) + ' min' : 'sobrevivio'} (${fmt(r.segReales, 0)} s reales)`);
  }
  imprimeReglas(reg);
  partidas.forEach((r, i) => {
    console.log(`\n== PARTIDA ${i + 1} (semilla ${SEMILLA + i}) ==`);
    console.log(tabla(r.reg.map((x) => [fmt(x.t / 60, 1) + 'm', x.nivel, x.vida + '/' + x.vidaMax, x.vivos, x.bajas, x.ulti, x.forma, x.habs || '-']),
      ['tiempo', 'nivel', 'vida', 'vivos', 'bajas', 'ulti', 'fase', 'habilidades[sellos]']));
    const bm = [];
    for (let m = 0; m < r.bajasMin.length; m++) bm.push((r.bajasMin[m] || 0) - (m ? r.bajasMin[m - 1] || 0 : 0));
    console.log('ulti llena (min): ' + (r.ultiLlena.length ? r.ultiLlena.map((t) => fmt(t / 60, 2)).join(', ') : 'nunca') + `  (${r.ultiLlena.length} veces)`);
    console.log('formas: ' + (r.formas.length ? r.formas.map((f) => `${fmt(f.ini / 60, 2)}m dur ${fmt(f.dur)} s, dedos +${fmt(f.dedos || 0, 2)} s, santuario ${f.santuario ? 'si' : 'no'} [${f.habs}]`).join(' | ') : 'ninguna'));
    console.log(`dano recibido total: ${fmt(r.danoRecibido, 0)} | ${r.muerte ? 'muerte: min ' + fmt(r.muerte / 60, 2) : 'sobrevivio'} | bajas por minuto: ${bm.join(', ')} | niveles: ${r.nivel} | arma final dano ${fmt(r.arma.dano)} remate x${fmt(r.arma.remate)} ritmo ${fmt(r.arma.ritmo, 2)} alcance ${fmt(r.arma.alcance, 2)}`);
  });
  console.log(`\n== RESUMEN ${PJ}${ESTRELLA ? ' (usando la estrella)' : ''} ==`);
  const porMin = (l, m) => (l[m] === undefined ? '-' : fmt(l[m] - (m ? l[m - 1] || 0 : 0), 0));
  console.log(tabla(partidas.flatMap((r, i) => r.bajasMin.slice(0, MIN).map((_, m) => [SEMILLA + i, m + 1, porMin(r.bajasMin, m), porMin(r.danoMin, m), r.nivMin[m], r.basMin[m]])),
    ['semilla', 'minuto', 'bajas', 'dano', 'nivel', 'basico']));
  partidas.forEach((r, i) => {
    const total = Object.values(r.danoPor).reduce((a, v) => a + v, 0), min = r.t / 60;
    console.log(`semilla ${SEMILLA + i}: ${fmt(min, 2)} min, ${r.muerte ? 'murio' : 'vivo'}, bajas ${r.bajas} (${fmt(r.bajas / min, 0)}/min), dano ${fmt(total, 0)} (${fmt(total / min, 0)}/min), nivel ${r.nivel}, evoluciona ${r.evo === null ? 'nunca' : 'min ' + fmt(r.evo / 60, 2)}`);
    console.log('  dano por fuente: ' + Object.entries(r.danoPor).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + fmt(v, 0)).join(', '));
  });
  fs.mkdirSync(SALIDA, { recursive: true });
  const archivo = `partida-${PJ}${ESTRELLA ? '-estrella' : ''}.json`;
  fs.writeFileSync(path.join(SALIDA, archivo), JSON.stringify({ semilla: SEMILLA, dt: DT, minutos: MIN, personaje: PJ, estrella: ESTRELLA, reglas: reg, partidas }, null, 1));
  console.log('\nguardado en ' + path.join(SALIDA, archivo));
  if (fallas.length) console.log('FALLAS:\n' + fallas.join('\n'));
  await navegador.close(); s.close();
}

(MODO === 'partida' ? modoPartida() : modoDps()).catch((e) => { console.error(e); process.exit(1); });
