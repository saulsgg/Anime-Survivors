'use strict';
/* Anime Survivors — versión jugable mínima.
   Moverse con el dedo (o teclado), enemigos que llegan en horda, ataque automático y subir de nivel.
   Los dibujos salen de juego/arte/ (los pone ahí herramientas/arte_juego.py). */
(() => {
  // ---------- medidas y colores (docs/estilo.md) ----------
  const BASE_ANCHO = 270, BASE_ALTO = 480;        // cámara A, vertical
  const COLOR = {
    oscuro: '#191622', sombra: '#13111b', blanco: '#fcfbf9', crema: '#f4efe6',
    azul: '#8fd3ff', azulFuerte: '#4f8fe0',       // ataques del héroe: blanco y azul claro
    oro: '#fcc03a', oroClaro: '#fff1b8',          // recompensas: oro
    rojo: '#d62b33',
  };
  // Puño divergente: todas las medidas juntas para ajustarlas fácil.
  const DIV = { espera: 4.0, prepara: 0.16, pose: 0.18, alcance: 34, busca: 60, largo: 34, medio: 10,
    avance: 10, tAvance: 0.08, dano: 20, fuerza: 90, tEmp: 0.10,
    ecoT: 0.45, ecoDano: 30, ecoRadio: 16, ecoFuerza: 60, ecoEmp: 0.08, marca: 5.0 };
  // Golpe sísmico: todas las medidas juntas.
  const SIS = { espera: 6.0, prepara: 0.20, pose: 0.20, alcance: 30, radio: 36, dano: 25, fuerza: 60, tEmp: 0.08,
    aturde: 1.2, sacude: 0.18, vibra: 30, tiempos: [0.05, 0.07, 0.08, 0.09, 0.12, 0.25, 0.30],   // segundos por cuadro del dibujo
    escombros: 3, dMin: 14, dMax: 30, duran: 12, parpadea: 1.5, maxEscombros: 12 };
  // Sellos del Puño divergente: cada habilidad tiene 2 espacios (máximo 2 de los 3).
  const SELLOS = {
    onda: { nombre: 'Onda', texto: 'El segundo impacto suelta una onda por el suelo que empuja.',
      dano: 12, fuerza: 120, tEmp: 0.10, rMin: 8, rMax: 40, t: 0.30 },
    retardado: { nombre: 'Impacto retardado', texto: 'El segundo impacto tarda más, pero pega el doble y más grande.',
      ecoT: 0.70, dano: 60, radio: 24, fuerza: 90, sacude: 0.16, vibra: 25 },
    doble: { nombre: 'Doble eco', texto: 'Llega un tercer impacto justo después del segundo.', retraso: 0.30, parte: 0.7 },
  };
  const ESPACIOS_SELLO = 2;
  const HABILIDADES = {
    divergente: { nombre: 'Puño divergente', texto: 'Golpe fuerte y un segundo impacto que llega tarde. Deja marca.', espera: DIV.espera, alcance: DIV.alcance },
    sismico: { nombre: 'Golpe sísmico', texto: 'Golpea el suelo: daña alrededor, aturde y deja escombros.', espera: SIS.espera, alcance: SIS.alcance },
  };
  let MODO = 'auto';                                      // 'auto' o 'manual'; se recuerda entre partidas
  try { if (localStorage.getItem('as-modo') === 'manual') MODO = 'manual'; } catch (_) { /* sin guardado */ }
  const INICIO = { x: 186, y: 186 };              // el centro de un cruce
  // Suelo: ciudad sin fin armada con piezas (ver herramientas/mapa_piezas.py; mismas medidas y cuentas).
  const MZ = 116, CL = 140, PASO = MZ + CL;       // manzana, calle y cada cuánto se repite la cuadrícula
  const N_MANZANAS = 8, N_CEBRAS = 6, N_TRAMOS = 8, N_CRUCES = 8;

  const TIPOS = {
    masa:   { vida: 10, vel: 20, dano: 6,  radio: 8,  xp: 1, desde: 0,  peso: 5 },
    mosca:  { vida: 6,  vel: 37, dano: 5,  radio: 8,  xp: 1, desde: 20, peso: 4 },
    flaco:  { vida: 20, vel: 27, dano: 9,  radio: 7,  xp: 2, desde: 50, peso: 3 },
    bestia: { vida: 60, vel: 17, dano: 14, radio: 11, xp: 5, desde: 90, peso: 1 },
  };

  const MEJORAS = [
    { nombre: 'Golpe más fuerte', texto: '+30 % de daño',                    aplica: (j) => { j.arma.dano *= 1.3; } },
    { nombre: 'Más rápido',       texto: 'Golpeas 15 % más seguido',         aplica: (j) => { j.arma.ritmo *= 0.85; } },
    { nombre: 'Brazos largos',    texto: '+15 % de alcance en tus golpes',   aplica: (j) => { j.arma.alcance *= 1.15; } },
    { nombre: 'Remate brutal',    texto: 'El tercer golpe pega y empuja 30 % más', aplica: (j) => { j.arma.remate *= 1.3; j.arma.empuje *= 1.3; } },
    { nombre: 'Piernas ligeras',  texto: '+12 % de velocidad',               aplica: (j) => { j.heroe.vel *= 1.12; } },
    { nombre: 'Aguante',          texto: '+25 de vida y te cura 25',         aplica: (j) => { j.heroe.vidaMax += 25; j.heroe.vida = Math.min(j.heroe.vidaMax, j.heroe.vida + 25); } },
    { nombre: 'Imán',             texto: 'Recoges energía desde más lejos',  aplica: (j) => { j.iman *= 1.4; } },
  ];

  // ---------- pantalla: escala entera, un solo tamaño de pixel ----------
  const lienzo = document.getElementById('lienzo');
  const ctx = lienzo.getContext('2d', { alpha: false });
  const panel = document.getElementById('panel');
  const marcador = document.getElementById('marcador');
  const elXp = document.querySelector('#barra-xp i');
  const elNivel = document.getElementById('nivel');
  const elTiempo = document.getElementById('tiempo');
  const elBajas = document.getElementById('bajas');
  let VW = BASE_ANCHO, VH = BASE_ALTO, ESC = 1, DPR = 1;

  function ajusta() {
    DPR = window.devicePixelRatio || 1;
    const fw = Math.max(1, Math.round(window.innerWidth * DPR));
    const fh = Math.max(1, Math.round(window.innerHeight * DPR));
    const corto = Math.min(fw, fh), largo = Math.max(fw, fh);
    ESC = Math.max(1, Math.floor(Math.min(corto / BASE_ANCHO, largo / BASE_ALTO)));
    VW = Math.ceil(fw / ESC);
    VH = Math.ceil(fh / ESC);
    lienzo.width = VW;
    lienzo.height = VH;
    lienzo.style.width = (VW * ESC / DPR) + 'px';
    lienzo.style.height = (VH * ESC / DPR) + 'px';
    document.documentElement.style.setProperty('--px', (ESC / DPR) + 'px');
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', ajusta);
  window.addEventListener('orientationchange', ajusta);
  ajusta();

  // ---------- dibujos ----------
  const ARTE = {};
  let hojaSuelo = null;

  function carga(nombre) {
    return new Promise((bien, mal) => {
      const im = new Image();
      im.onload = () => bien([nombre, im]);
      im.onerror = () => mal(new Error('No se pudo cargar ' + nombre));
      im.src = 'juego/arte/' + nombre + '.png';
    });
  }

  // Cuántos cuadros tiene cada dibujo (tira horizontal). Los que no están aquí tienen 1.
  const CUADROS = { heroe: 10, 'enemigo-masa': 2, 'enemigo-mosca': 1, 'enemigo-flaco': 1, 'enemigo-bestia': 1,
    'heroe-golpes': 10, 'heroe-esquivar': 3, 'golpe-arco': 3, 'golpe-impacto': 3, 'remate-arco': 4, 'remate-impacto': 4,
    'puno-aura': 3, 'boton-esquivar': 2, 'divergente-puno': 3, 'divergente-espera': 3, 'divergente-eco': 5, 'divergente-onda': 5, 'divergente-eco-grande': 6, sello: 2, marca: 2,
    'boton-divergente': 2, 'sismico-golpe': 7, 'sismico-polvo': 7, escombros: 3, aturdido: 3, 'boton-sismico': 2, 'boton-vacio': 1, 'boton-ulti': 1, 'boton-modo': 2 };
  // Hojas con varios renglones (cuadros por renglón = CUADROS; aquí cuántos renglones).
  const RENGLONES = { 'heroe-golpes': 4, 'golpe-arco': 8, 'remate-arco': 8, 'divergente-puno': 8 };
  // Los efectos y el botón se dibujan tal cual: sin espejo ni versión blanca.
  const SIN_ESPEJO = new Set(['golpe-arco', 'golpe-impacto', 'remate-arco', 'remate-impacto', 'puno-aura', 'boton-esquivar',
    'divergente-puno', 'divergente-espera', 'divergente-eco', 'divergente-onda', 'divergente-eco-grande', 'sello', 'marca', 'boton-divergente', 'sismico-golpe', 'sismico-polvo', 'escombros', 'aturdido', 'boton-sismico', 'boton-vacio', 'boton-ulti', 'boton-modo']);

  // Cada cuadro en 4 versiones: derecha, izquierda (espejo) y las dos en blanco (destello al recibir golpe).
  // `filas` > 1: hoja con renglones; el cuadro (renglón r, columna k) queda en cuad[r * n + k].
  function prepara(im, n, filas = 1, simple = false) {
    const fw = Math.floor(im.width / n), fh = Math.floor(im.height / filas);
    const copia = (k, espejo, blanco) => {
      const c = document.createElement('canvas');
      c.width = fw;
      c.height = fh;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      if (espejo) { x.translate(fw, 0); x.scale(-1, 1); }   // el espejo es por cuadro
      x.drawImage(im, (k % n) * fw, Math.floor(k / n) * fh, fw, fh, 0, 0, fw, fh);
      if (blanco) {
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = COLOR.blanco;
        x.fillRect(0, 0, c.width, c.height);
      }
      return c;
    };
    const cuad = [];
    for (let k = 0; k < n * filas; k++) {
      cuad.push(simple ? { der: copia(k, false, false) }
        : { der: copia(k, false, false), izq: copia(k, true, false), derB: copia(k, false, true), izqB: copia(k, true, true) });
    }
    return { w: fw, h: fh, n, filas, cuad };
  }

  // Círculos de la palanca, hechos de pixeles enteros.
  function circulo(radio, relleno, color) {
    const c = document.createElement('canvas');
    c.width = c.height = radio * 2 + 1;
    const x = c.getContext('2d');
    x.fillStyle = color;
    for (let py = -radio; py <= radio; py++) {
      for (let px = -radio; px <= radio; px++) {
        const d = Math.sqrt(px * px + py * py);
        if (relleno ? d <= radio + 0.3 : Math.abs(d - radio) < 0.6) x.fillRect(px + radio, py + radio, 1, 1);
      }
    }
    return c;
  }
  const RADIO_PALANCA = 22;
  const aro = circulo(RADIO_PALANCA, false, COLOR.crema);
  const perilla = circulo(8, true, COLOR.crema);

  // ---------- estado de la partida ----------
  let J = null;

  function nueva() {
    J = {
      estado: 'inicio', t: 0, bajas: 0, nivel: 1, xp: 0, xpMeta: 3,
      heroe: { x: INICIO.x, y: INICIO.y, vida: 100, vidaMax: 100, vel: 52, velBase: 52, mira: 1, inv: 0, moviendo: false,
        vx: 0, vy: 0, dist: 0, paso: 1, reposo: 0, cuadro: 0, giro: false, lado: true,
        ux: 1, uy: 0,                                     // última dirección en que se movió
        esqT: 0, esqEspera: 0, intocable: 0, esqDx: 1, esqDy: 0, esqMira: 1, estelas: [], estelaReloj: 0 },
      // Combo cuerpo a cuerpo. ritmo/alcance/remate/empuje: 1 = base; las mejoras los cambian.
      arma: { dano: 10, ritmo: 1, alcance: 1, remate: 2, empuje: 1, fase: 0, reloj: 0.4, pose: -1, tPose: 0, durPose: 0.12,
        prepara: 0, dx: 1, dy: 0, sinBlanco: 0 },
      efectos: [], pausa: 0,
      habs: [], hab: null, escombros: [], ecos: [], ecosNuevos: [], ondas: [], modo: MODO,
      iman: 30, enemigos: [], gemas: [], chispas: [], polvo: [], aparece: 0.5, sacude: 0, cdx: 0, cdy: 0,
    };
  }

  // ---------- controles: dedo (palanca que aparece donde tocas) y teclado ----------
  const teclas = new Set();
  let palanca = null;

  // Botones en pantalla (posiciones en px de juego, ver docs). Cada uno: k = qué es, centro (x, y) y radio r,
  // o un rectángulo (x, y, w, h) con `marg` px de margen de toque.
  const modoY = () => VH - 134;                           // el letrero va encima del arco de botones de habilidad
  const ESPACIOS = [[86, 61], [72, 86], [49, 102], [22, 106]];
  function botones() {
    const l = [];
    // Los botones de habilidad van primero para ganarle el toque al margen del letrero.
    ESPACIOS.forEach((p, i) => {
      if (J && (J.modo === 'manual' || J.habs[i])) l.push({ k: 'hab', i, x: VW - p[0], y: VH - p[1], r: 14 });
    });
    l.push({ k: 'ulti', x: VW - 26, y: VH - 44, r: 20 }, { k: 'esq', x: VW - 64, y: VH - 36, r: 18 },
      { k: 'modo', rx: VW - 35, ry: modoY(), w: 31, h: 11, marg: 8 });
    return l;
  }
  // Qué botón tocó este dedo (o null si ninguno).
  function sobreBoton(e) {
    const r = lienzo.getBoundingClientRect();
    const gx = (e.clientX - r.left) / r.width * VW, gy = (e.clientY - r.top) / r.height * VH;
    for (const b of botones()) {
      if (b.w ? (gx >= b.rx - b.marg && gx <= b.rx + b.w + b.marg && gy >= b.ry - b.marg && gy <= b.ry + b.h + b.marg)
        : Math.hypot(gx - b.x, gy - b.y) <= b.r) return b;
    }
    return null;
  }
  function ponModo(m) {
    MODO = m === 'manual' ? 'manual' : 'auto';
    if (J) J.modo = MODO;
    try { localStorage.setItem('as-modo', MODO); } catch (_) { /* sin guardado */ }
  }
  lienzo.addEventListener('pointerdown', (e) => {
    if (!J || J.estado !== 'jugando') return;
    const b = sobreBoton(e);
    if (b) {                                              // ese dedo es del botón, no de la palanca
      if (b.k === 'esq') esquiva();
      else if (b.k === 'modo') ponModo(J.modo === 'auto' ? 'manual' : 'auto');
      else if (b.k === 'hab') activaHab(b.i);
      return;                                             // la ulti todavía no hace nada
    }
    if (palanca) return;
    palanca = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
    try { lienzo.setPointerCapture(e.pointerId); } catch (_) { /* sin captura también funciona */ }
  });
  lienzo.addEventListener('pointermove', (e) => {
    if (!palanca || e.pointerId !== palanca.id) return;
    palanca.x = e.clientX;
    palanca.y = e.clientY;
    // Si el dedo se pasa del aro, el aro lo sigue: cambiar de dirección responde al instante.
    const r = RADIO_PALANCA * ESC / DPR;
    const dx = palanca.x - palanca.ox, dy = palanca.y - palanca.oy, d = Math.hypot(dx, dy);
    if (d > r) { palanca.ox += dx / d * (d - r); palanca.oy += dy / d * (d - r); }
  });
  const suelta = (e) => { if (palanca && e.pointerId === palanca.id) palanca = null; };
  lienzo.addEventListener('pointerup', suelta);
  lienzo.addEventListener('pointercancel', suelta);
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  const TECLA = { ArrowLeft: 'izq', a: 'izq', A: 'izq', ArrowRight: 'der', d: 'der', D: 'der', ArrowUp: 'arr', w: 'arr', W: 'arr', ArrowDown: 'aba', s: 'aba', S: 'aba' };
  window.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Shift') {
      e.preventDefault();
      if (!e.repeat && J && J.estado === 'jugando') esquiva();
      return;
    }
    if (e.key === 'm' || e.key === 'M') {
      if (!e.repeat && J && J.estado === 'jugando') ponModo(J.modo === 'auto' ? 'manual' : 'auto');
      return;
    }
    if (e.key >= '1' && e.key <= '4') {
      if (!e.repeat && J && J.estado === 'jugando') activaHab(Number(e.key) - 1);
      return;
    }
    if (TECLA[e.key]) { teclas.add(TECLA[e.key]); e.preventDefault(); }
  });
  window.addEventListener('keyup', (e) => { if (TECLA[e.key]) teclas.delete(TECLA[e.key]); });
  window.addEventListener('blur', () => { teclas.clear(); palanca = null; });

  function direccion() {
    let x = 0, y = 0;
    if (teclas.has('izq')) x -= 1;
    if (teclas.has('der')) x += 1;
    if (teclas.has('arr')) y -= 1;
    if (teclas.has('aba')) y += 1;
    if (palanca) {
      const r = RADIO_PALANCA * ESC / DPR;
      const dx = palanca.x - palanca.ox, dy = palanca.y - palanca.oy;
      if (Math.hypot(dx, dy) > r * 0.15) { x += dx / r; y += dy / r; }
    }
    const d = Math.hypot(x, y);
    if (d > 1) { x /= d; y /= d; }
    return { x, y };
  }

  // ---------- reglas ----------
  function elegirTipo() {
    let total = 0;
    const lista = [];
    for (const nombre in TIPOS) {
      const tp = TIPOS[nombre];
      if (J.t >= tp.desde) { total += tp.peso; lista.push([nombre, tp.peso]); }
    }
    let r = Math.random() * total;
    for (const [nombre, peso] of lista) { r -= peso; if (r <= 0) return nombre; }
    return lista[0][0];
  }

  function radioAparicion() { return Math.hypot(VW, VH) / 2 + 26; }

  function creaEnemigo() {
    const nombre = elegirTipo(), tp = TIPOS[nombre], a = Math.random() * Math.PI * 2, r = radioAparicion();
    const x = J.heroe.x + Math.cos(a) * r, y = J.heroe.y - 14 + Math.sin(a) * r;
    J.enemigos.push({
      tipo: nombre, sp: ARTE['enemigo-' + nombre],
      x, y,
      vida: tp.vida * (1 + J.t / 150), vel: tp.vel * (0.88 + Math.random() * 0.24), dano: tp.dano, radio: tp.radio, xp: tp.xp,
      mira: 1, golpe: 0, empuje: 0, ex: 0, ey: 0, fase: Math.random(), muerto: false, marca: 0, atur: 0,
      ang: Math.atan2(J.heroe.y - y, J.heroe.x - x), cuadro: 0,
    });
  }

  function apareceEnemigos(dt) {
    J.aparece -= dt;
    if (J.aparece > 0 || J.enemigos.length >= 220) return;
    J.aparece = Math.max(0.22, 0.7 - J.t * 0.003);
    const lote = 1 + Math.floor(J.t / 70);
    for (let i = 0; i < lote; i++) creaEnemigo();
  }

  function chispa(x, y, color, cuantas) {
    for (let i = 0; i < cuantas; i++) {
      const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40;
      J.chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.18 + Math.random() * 0.14, color });
    }
  }

  // Polvo de los pies: cuadritos de 1 px que suben un poco y se van.
  const COLOR_POLVO = ['#8a8794', '#6b6876'];
  function polvo(h, cuantas) {
    const rap = Math.hypot(h.vx, h.vy) || 1, ux = h.vx / rap, uy = h.vy / rap;
    for (let i = 0; i < cuantas; i++) {
      J.polvo.push({ x: h.x - ux * 4 + (Math.random() - 0.5) * 4, y: h.y - uy * 2 + Math.random() * 2, t: 0, color: COLOR_POLVO[i & 1] });
    }
  }

  // Daño y empuje a un enemigo. (dx, dy): dirección del golpe; fuerza en px/s durante `tEmp` s.
  function golpea(e, dx, dy, dano, fuerza, tEmp) {
    e.vida -= dano;
    e.golpe = 0.09;
    e.ex = dx * fuerza;
    e.ey = dy * fuerza;
    e.empuje = tEmp;
    if (e.vida <= 0 && !e.muerto) {
      e.muerto = true;
      J.bajas += 1;
      J.gemas.push({ x: e.x, y: e.y - 3, v: e.xp });
      chispa(e.x, e.y - e.sp.h * 0.45, '#9a8ad6', 6);
    }
  }

  // ---------- combo cuerpo a cuerpo ----------
  const PECHO = 12;                                       // el pecho del héroe: y - 12
  const centroY = (e) => e.y - e.sp.h * 0.45;

  // Enemigo vivo más cercano (distancia del pecho al centro menos su radio); null si ninguno está a tiro.
  function masCercano(tiro) {
    const h = J.heroe, ox = h.x, oy = h.y - PECHO;
    let mejor = null, mejorD = tiro;
    for (const e of J.enemigos) {
      if (e.muerto) continue;
      const d = Math.hypot(e.x - ox, centroY(e) - oy) - e.radio;
      if (d <= mejorD) { mejorD = d; mejor = e; }
    }
    return mejor;
  }
  function blancoCerca(apunta) {
    const h = J.heroe, ox = h.x, oy = h.y - PECHO;
    const mejor = masCercano(24 * J.arma.alcance);
    if (!mejor) return null;
    const dx = mejor.x - ox, dy = centroY(mejor) - oy, m = Math.hypot(dx, dy);
    if (apunta && m > 0.001) { J.arma.dx = dx / m; J.arma.dy = dy / m; }
    return mejor;
  }

  // dur = segundos por cuadro (un número, o una lista con el tiempo de cada cuadro).
  // extra.suelo: se pinta en la capa del suelo; extra.ax/ay: punto del dibujo que va en (x, y).
  function efecto(hoja, renglon, cuadros, dur, x, y, extra) {
    const total = Array.isArray(dur) ? dur.reduce((a, b) => a + b, 0) : dur * cuadros;
    J.efectos.push({ hoja, renglon, cuadros, t: 0, dur, total, x, y, ...extra });
  }
  // Qué cuadro toca al tiempo t.
  function cuadroEfecto(f) {
    if (!Array.isArray(f.dur)) return Math.min(f.cuadros - 1, Math.floor(f.t / f.dur));
    let acum = 0;
    for (let k = 0; k < f.cuadros; k++) { acum += f.dur[k]; if (f.t < acum) return k; }
    return f.cuadros - 1;
  }

  function renglonDireccion(dx, dy) {
    return ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
  }

  // Un golpe. fase 0/1 = golpes sencillos; 2 = remate.
  function pega(fase) {
    const h = J.heroe, a = J.arma, ox = h.x, oy = h.y - PECHO, dx = a.dx, dy = a.dy, al = a.alcance;
    const remate = fase === 2;
    const cx = ox + dx * (remate ? 18 : 14) * al, cy = oy + dy * (remate ? 18 : 14) * al;
    const rad = (remate ? 19 : 13) * al, dano = remate ? a.dano * a.remate : a.dano;
    const fuerza = remate ? 170 * a.empuje : 45, tEmp = remate ? 0.16 : 0.06, maxFx = remate ? 4 : 3;
    let dados = 0;
    for (const e of J.enemigos) {
      if (e.muerto) continue;
      if (Math.hypot(e.x - cx, centroY(e) - cy) > rad + e.radio) continue;
      golpea(e, dx, dy, dano, fuerza, tEmp);
      if (++dados <= maxFx) efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
    }
    const fila = renglonDireccion(dx, dy);
    if (remate) {
      efecto('remate-arco', fila, 4, 0.045, ox + dx * 17 * al, oy + dy * 17 * al);
      efecto('remate-impacto', 0, 4, 0.05, ox + dx * 22 * al, oy + dy * 22 * al);
      if (dados > 0) {
        J.sacude = 0.10;
        J.pausa = 0.05;
        try { if (navigator.vibrate) navigator.vibrate(15); } catch (_) { /* sin vibración */ }
      }
    } else {
      efecto('golpe-arco', fila, 3, 0.04, ox + dx * 13 * al, oy + dy * 13 * al);
    }
    a.pose = remate ? 3 : fase;
    a.durPose = a.tPose = remate ? 0.18 : 0.12;
  }

  function combo(dt) {
    const h = J.heroe, a = J.arma;
    if (J.hab) {                                          // habilidad en curso: el combo se detiene
      if (a.prepara > 0) a.prepara = 0;
      return;
    }
    if (a.tPose > 0) { a.tPose -= dt; if (a.tPose <= 0 && !a.prepara) a.pose = -1; }
    if (h.esqT > 0) {                                     // esquivando: el combo se detiene
      if (a.prepara > 0) { a.prepara = 0; a.pose = -1; a.tPose = 0; }
      return;
    }
    const b = blancoCerca(false);                         // solo busca: no voltea al héroe a media pose
    if (a.prepara > 0) {                                  // preparación del remate
      a.prepara -= dt;
      a.tPose = 1;
      if (a.prepara <= 0) { a.prepara = 0; blancoCerca(true); pega(2); a.fase = 0; a.reloj = 0.45 * a.ritmo; }
      return;
    }
    a.reloj -= dt;
    if (!b) {
      a.sinBlanco += dt;
      if (a.sinBlanco >= 0.8 * a.ritmo) a.fase = 0;
      return;
    }
    a.sinBlanco = 0;
    if (a.reloj > 0) return;
    blancoCerca(true);                                    // apunta justo al soltar el golpe
    if (a.fase < 2) { pega(a.fase); a.fase += 1; a.reloj = 0.20 * a.ritmo; }
    else { a.prepara = 0.14 * a.ritmo; a.pose = 2; a.tPose = 1; a.durPose = 1; }
  }

  // ---------- esquivar ----------
  const ESQ = { dist: 56, dur: 0.16, despues: 0.08, espera: 2.5 };
  function esquiva() {
    if (!J || J.estado !== 'jugando') return false;
    const h = J.heroe;
    if (h.esqT > 0 || h.esqEspera > 0 || J.hab) return false;
    const dir = direccion(), m = Math.hypot(dir.x, dir.y);
    if (m > 0.001) { h.esqDx = dir.x / m; h.esqDy = dir.y / m; } else { h.esqDx = h.ux; h.esqDy = h.uy; }
    h.esqMira = Math.abs(h.esqDx) >= 0.15 ? (h.esqDx > 0 ? 1 : -1) : h.mira;
    h.esqT = ESQ.dur;
    h.intocable = ESQ.dur + ESQ.despues;
    h.esqEspera = ESQ.espera;
    h.estelaReloj = 0;
    h.vx = h.esqDx * h.vel; h.vy = h.esqDy * h.vel;
    polvo(h, 3);
    return true;
  }

  // ---------- habilidades ----------
  function daHabilidad(id) {
    if (!J || !HABILIDADES[id] || J.habs.some((x) => x.id === id) || J.habs.length >= 4) return false;
    J.habs.push({ id, espera: 0, sellos: [] });
    return true;
  }

  // Pone un sello en la habilidad (si hay espacio y no lo tiene).
  function daSello(id, i) {
    const hb = J && J.habs[i === undefined ? J.habs.findIndex((x) => x.id === 'divergente') : i];
    if (!hb || !SELLOS[id] || hb.sellos.includes(id) || hb.sellos.length >= ESPACIOS_SELLO) return false;
    hb.sellos.push(id);
    return true;
  }

  // Activa la habilidad del espacio i (si se puede ahora).
  function activaHab(i) {
    if (!J || J.estado !== 'jugando') return false;
    const hb = J.habs[i], h = J.heroe;
    if (!hb || hb.espera > 0 || h.esqT > 0 || J.hab) return false;
    const b = masCercano(DIV.busca);
    let dx = h.ux, dy = h.uy;
    if (b) {
      const vx = b.x - h.x, vy = centroY(b) - (h.y - PECHO), m = Math.hypot(vx, vy);
      if (m > 0.001) { dx = vx / m; dy = vy / m; }
    }
    hb.espera = HABILIDADES[hb.id].espera;
    J.hab = { id: hb.id, t: 0, fase: 0, dx, dy, av: 0 };
    return true;
  }

  function golpeDivergente() {
    const h = J.heroe, hb = J.hab, dx = hb.dx, dy = hb.dy, ox = h.x, oy = h.y - PECHO;
    let dados = 0;
    for (const e of J.enemigos) {
      if (e.muerto) continue;
      const rx = e.x - ox, ry = centroY(e) - oy;
      const p = rx * dx + ry * dy, lado = Math.abs(rx * -dy + ry * dx);
      if (p < -4 || p > DIV.largo + e.radio || lado > DIV.medio + e.radio) continue;
      golpea(e, dx, dy, DIV.dano, DIV.fuerza, DIV.tEmp);
      efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
      const sl = J.habs.find((x) => x.id === 'divergente').sellos, ret = sl.includes('retardado');
      const dur = ret ? SELLOS.retardado.ecoT : DIV.ecoT;
      J.ecos.push({ e, x: e.x, y: centroY(e), px: e.x, py: e.y, t: dur, dur, dx, dy, espera: true, rep: false,
        dano: ret ? SELLOS.retardado.dano : DIV.ecoDano, radio: ret ? SELLOS.retardado.radio : DIV.ecoRadio,
        fuerza: ret ? SELLOS.retardado.fuerza : DIV.ecoFuerza, grande: ret, onda: sl.includes('onda'), doble: sl.includes('doble') });
      dados++;
    }
    // La estela solo existe en 8 direcciones: se coloca siguiendo la dirección dibujada para que salga del puño.
    const rd = renglonDireccion(dx, dy), ra = rd * Math.PI / 4, lejos = 18 + DIV.avance;
    efecto('divergente-puno', rd, 3, 0.05, ox + Math.cos(ra) * lejos, oy + Math.sin(ra) * lejos);
    if (dados > 0) {
      J.pausa = 0.04;
      J.sacude = 0.08;
      try { if (navigator.vibrate) navigator.vibrate(12); } catch (_) { /* sin vibración */ }
    }
  }

  // Golpe sísmico: óvalo alrededor de los pies; daña, empuja, aturde y deja escombros.
  function golpeSismico() {
    const h = J.heroe;
    for (const e of J.enemigos) {
      if (e.muerto) continue;
      const dx = e.x - h.x, dy = e.y - h.y;
      if (Math.hypot(dx, dy * 2) > SIS.radio + e.radio) continue;
      const m = Math.hypot(dx, dy), a = Math.random() * Math.PI * 2;
      golpea(e, m > 0.001 ? dx / m : Math.cos(a), m > 0.001 ? dy / m : Math.sin(a), SIS.dano, SIS.fuerza, SIS.tEmp);
      if (!e.muerto) e.atur = SIS.aturde;
    }
    efecto('sismico-golpe', 0, 7, SIS.tiempos, h.x, h.y, { suelo: true, ax: 48, ay: 36 });
    efecto('sismico-polvo', 0, 7, SIS.tiempos, h.x, h.y - 6);   // polvo y piedras encima de todos (centro del dibujo 6 px arriba del punto del golpe)
    for (let i = 0; i < SIS.escombros; i++) {              // escombros al azar dentro del óvalo
      const a = Math.random() * Math.PI * 2, d = SIS.dMin + Math.random() * (SIS.dMax - SIS.dMin);
      J.escombros.push({ x: h.x + Math.cos(a) * d, y: h.y + Math.sin(a) * d / 2, forma: Math.floor(Math.random() * 3), t: SIS.duran });
    }
    if (J.escombros.length > SIS.maxEscombros) J.escombros.splice(0, J.escombros.length - SIS.maxEscombros);
    J.sacude = SIS.sacude;
    try { if (navigator.vibrate) navigator.vibrate(SIS.vibra); } catch (_) { /* sin vibración */ }
  }

  function habilidades(dt) {
    const h = J.heroe, a = J.arma;
    for (const hb of J.habs) if (hb.espera > 0) hb.espera -= dt;
    const hab = J.hab;
    if (hab) {
      hab.t += dt;
      a.dx = hab.dx; a.dy = hab.dy;                       // hacia dónde mira el héroe
      const sis = hab.id === 'sismico', tPrep = sis ? SIS.prepara : DIV.prepara, tPose = sis ? SIS.pose : DIV.pose;
      if (hab.fase === 0) {
        a.pose = 2; a.tPose = 1; a.durPose = 1;
        if (hab.t >= tPrep) { hab.fase = 1; hab.t = 0; if (sis) golpeSismico(); else golpeDivergente(); }
      }
      if (hab.fase === 1) {
        a.pose = 3; a.durPose = tPose; a.tPose = Math.max(0.001, tPose - hab.t);
        if (!sis) {
          const mover = Math.min(dt, Math.max(0, DIV.tAvance - hab.av));   // avance repartido en tAvance s
          hab.av += dt;
          h.x += hab.dx * DIV.avance / DIV.tAvance * mover;
          h.y += hab.dy * DIV.avance / DIV.tAvance * mover;
        }
        if (hab.t >= tPose) {
          J.hab = null;
          a.pose = -1; a.tPose = 0; a.fase = 0; a.prepara = 0; a.reloj = Math.max(a.reloj, 0.25);
        }
      }
    } else if (J.modo === 'auto' && h.esqT <= 0) {          // cada habilidad lista sale sola si hay monstruo en SU alcance
      for (let i = 0; i < J.habs.length; i++) {
        if (J.habs[i].espera <= 0 && masCercano(HABILIDADES[J.habs[i].id].alcance)) { activaHab(i); break; }
      }
    }
    for (const c of J.escombros) c.t -= dt;
    J.escombros = J.escombros.filter((c) => c.t > 0);
    // ecos: segundo impacto retardado
    let estalla = false, sacudeMax = 0.10, vibra = 15;
    for (const c of J.ecos) {
      if (!c.e.muerto) { c.x = c.e.x; c.y = centroY(c.e); c.px = c.e.x; c.py = c.e.y; }
      c.t -= dt;
      if (c.t > 0) continue;
      estalla = true;
      if (c.grande) efecto('divergente-eco-grande', 0, 6, 0.06, c.x, c.y);
      else efecto('divergente-eco', 0, 5, 0.06, c.x, c.y);
      for (const e2 of J.enemigos) {
        if (e2.muerto) continue;
        const vx = e2.x - c.x, vy = centroY(e2) - c.y, d = Math.hypot(vx, vy);
        if (d > c.radio + e2.radio) continue;
        golpea(e2, d > 0.001 ? vx / d : c.dx, d > 0.001 ? vy / d : c.dy, c.dano, c.fuerza, DIV.ecoEmp);
        if (!e2.muerto) e2.marca = DIV.marca;
      }
      if (c.onda) {                                          // sale desde los pies
        J.ondas.push({ x: c.px, y: c.py, t: 0, dados: new Set() });
        efecto('divergente-onda', 0, 5, 0.06, c.px, c.py);
      }
      if (c.doble && !c.rep) {                               // tercer impacto: sin dibujo de espera y sin crear otro
        J.ecosNuevos.push({ ...c, t: SELLOS.doble.retraso, dur: SELLOS.doble.retraso, espera: false, rep: true,
          dano: Math.round(c.dano * SELLOS.doble.parte) });
      }
      if (c.grande) { sacudeMax = Math.max(sacudeMax, SELLOS.retardado.sacude); vibra = SELLOS.retardado.vibra; }
    }
    if (estalla) {
      J.ecos = J.ecos.filter((c) => c.t > 0).concat(J.ecosNuevos);
      J.ecosNuevos = [];
      J.sacude = sacudeMax;
      try { if (navigator.vibrate) navigator.vibrate(vibra); } catch (_) { /* sin vibración */ }
    }
    // ondas: óvalo aplastado que crece por el suelo; cada monstruo la recibe una sola vez
    const S = SELLOS.onda;
    for (const o of J.ondas) {
      o.t += dt;
      const r = S.rMin + (S.rMax - S.rMin) * Math.min(1, o.t / S.t);
      o.r = r;
      for (const e2 of J.enemigos) {
        if (e2.muerto || o.dados.has(e2)) continue;
        const vx = e2.x - o.x, vy = e2.y - o.y, d = Math.hypot(vx, vy * 2);
        if (d > r + e2.radio) continue;
        o.dados.add(e2);
        const m = Math.hypot(vx, vy);
        golpea(e2, m > 0.001 ? vx / m : 1, m > 0.001 ? vy / m : 0, S.dano, S.fuerza, S.tEmp);
        if (!e2.muerto) e2.marca = DIV.marca;
      }
    }
    J.ondas = J.ondas.filter((o) => o.t < S.t);
  }

  function paso(dt) {
    if (J.pausa > 0) { J.pausa -= dt; return; }         // pausa de impacto: el mundo se detiene un instante
    const h = J.heroe;
    J.t += dt;
    if (J.sacude > 0) J.sacude -= dt;

    // héroe: velocidad con arranque y frenado
    const dir = direccion();
    if (dir.x !== 0 || dir.y !== 0) { const m = Math.hypot(dir.x, dir.y); h.ux = dir.x / m; h.uy = dir.y / m; }
    if (h.esqT > 0) {                                     // salto: la palanca no cambia el rumbo
      const t = Math.min(dt, h.esqT);
      h.x += h.esqDx * ESQ.dist / ESQ.dur * t;
      h.y += h.esqDy * ESQ.dist / ESQ.dur * t;
      h.esqT -= dt;
      h.estelaReloj -= dt;
      if (h.estelaReloj <= 0) { h.estelaReloj += 0.04; h.estelas.push({ x: h.x, y: h.y, t: 0, mira: h.esqMira }); }
      h.moviendo = true;
      if (h.esqT <= 0) { h.esqT = 0; h.vx = h.esqDx * h.vel; h.vy = h.esqDy * h.vel; }
    }
    else {
    const quiere = dir.x !== 0 || dir.y !== 0, tope = h.vel;
    const rapAntes = Math.hypot(h.vx, h.vy), dm = Math.hypot(dir.x, dir.y);
    const cambioSentido = quiere && rapAntes > tope * 0.5 && (h.vx * dir.x + h.vy * dir.y) / (rapAntes * dm) < -0.5;
    const acc = (quiere ? tope / 0.10 : tope / 0.14) * dt;
    const ddx = dir.x * tope - h.vx, ddy = dir.y * tope - h.vy, dd = Math.hypot(ddx, ddy);
    if (dd <= acc) { h.vx = dir.x * tope; h.vy = dir.y * tope; }
    else { h.vx += ddx / dd * acc; h.vy += ddy / dd * acc; }
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    const rap = Math.hypot(h.vx, h.vy), movAntes = h.moviendo;
    h.moviendo = rap > 3;
    if (dir.x > dm * 0.25) h.mira = 1; else if (dir.x < -dm * 0.25) h.mira = -1;
    if (cambioSentido) { if (!h.giro) { h.giro = true; polvo(h, 3); } } else h.giro = false;
    if (h.moviendo) {
      if (!movAntes) { h.paso = 1; h.dist = 0; polvo(h, 2); }   // arranca levantando el pie (cuadro 3)
      h.dist += rap * dt;
      const largo = 9;                                          // un cuadro cada 9 px caminados
      while (h.dist >= largo) {
        h.dist -= largo;
        h.paso = (h.paso + 1) & 3;
      }
      const ax = Math.abs(h.vx), ay = Math.abs(h.vy);          // de lado si va más en horizontal; margen para que no parpadee en diagonales
      if (ax > ay * 0.7) h.lado = true; else if (ax < ay * 0.45) h.lado = false;
      h.cuadro = (h.lado ? 6 : 2) + h.paso;
      h.reposo = 0;
    } else {
      h.reposo += dt;
      h.cuadro = h.reposo % 1 < 0.6 ? 0 : 1;
    }
    }
    if (h.inv > 0) h.inv -= dt;
    if (h.intocable > 0) h.intocable -= dt;
    if (h.esqEspera > 0) h.esqEspera -= dt;
    for (const s of h.estelas) s.t += dt;
    h.estelas = h.estelas.filter((s) => s.t < 0.14);

    // cámara con peso: el desfase persigue suavemente a -velocidad × 0,10
    const k = 1 - Math.exp(-8 * dt);
    J.cdx += (-h.vx * 0.10 - J.cdx) * k;
    J.cdy += (-h.vy * 0.10 - J.cdy) * k;

    // enemigos
    apareceEnemigos(dt);
    const lejos = radioAparicion() * 1.7;
    for (const e of J.enemigos) {
      const dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
      if (d > lejos) {            // se quedó muy atrás: vuelve a entrar por la orilla
        const a = Math.random() * Math.PI * 2, r = radioAparicion();
        e.x = h.x + Math.cos(a) * r;
        e.y = h.y - 14 + Math.sin(a) * r;
        e.ang = Math.atan2(h.y - e.y, h.x - e.x);
        continue;
      }
      if (e.empuje > 0) { e.empuje -= dt; e.x += e.ex * dt; e.y += e.ey * dt; }
      else if (e.atur > 0) { /* aturdido: no camina */ }
      else {
        // giro suave: hacia el héroe con un vaivén, como mucho 4 rad/s
        const sp = e.sp;
        e.cuadro = sp.n > 1 ? Math.floor((J.t + e.fase) / 0.28) % sp.n : 0;
        const quiere = Math.atan2(dy, dx) + (d > 40 ? Math.sin(J.t * 1.3 + e.fase * 7) * 0.35 : 0);
        let giro = quiere - e.ang;
        giro -= Math.PI * 2 * Math.round(giro / (Math.PI * 2));
        const tope = 4 * dt;
        e.ang += giro > tope ? tope : giro < -tope ? -tope : giro;
        if (d > e.radio + 3) {                                    // pegado al héroe: se queda quieto
          const v = e.vel * (e.tipo === 'masa' ? (e.cuadro === 0 ? 1.5 : 0.5) : 1) * dt;
          e.x += Math.cos(e.ang) * v;
          e.y += Math.sin(e.ang) * v;
        }
      }
      if (dx > 4) e.mira = 1; else if (dx < -4) e.mira = -1;   // no voltea si lo tiene justo arriba o abajo
      if (e.golpe > 0) e.golpe -= dt;
      if (e.marca > 0) e.marca -= dt;
      if (e.atur > 0) e.atur -= dt;
      if (e.atur <= 0 && d < e.radio + 5 && h.inv <= 0 && h.intocable <= 0) {
        h.vida -= e.dano;
        h.inv = 0.6;
        J.sacude = 0.15;
        try { if (navigator.vibrate) navigator.vibrate(30); } catch (_) { /* sin vibración */ }
      }
    }
    // que no se encimen
    const en = J.enemigos;
    for (let i = 0; i < en.length; i++) {
      const a = en[i];
      for (let k = i + 1; k < en.length; k++) {
        const b = en[k], dx = b.x - a.x, dy = b.y - a.y, r = (a.radio + b.radio) * 0.75;
        if (dx > r || dx < -r || dy > r || dy < -r) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= r * r || d2 === 0) continue;
        const d = Math.sqrt(d2), m = (r - d) / d * 0.25;
        a.x -= dx * m; a.y -= dy * m;
        b.x += dx * m; b.y += dy * m;
      }
    }

    // ataque automático: combo de 3 golpes
    combo(dt);
    habilidades(dt);
    for (const f of J.efectos) f.t += dt;
    J.efectos = J.efectos.filter((f) => f.t < f.total);
    J.enemigos = en.filter((e) => !e.muerto);

    // energía (experiencia)
    for (const g of J.gemas) {
      const dx = h.x - g.x, dy = h.y - 8 - g.y, d = Math.hypot(dx, dy) || 1;
      if (d < 7) { g.v = -g.v; J.xp += -g.v; continue; }
      if (d < J.iman || g.iman) { g.iman = true; g.x += dx / d * 150 * dt; g.y += dy / d * 150 * dt; }
    }
    J.gemas = J.gemas.filter((g) => g.v > 0);
    if (J.gemas.length > 400) J.gemas.splice(0, J.gemas.length - 400);

    for (const c of J.chispas) { c.x += c.vx * dt; c.y += c.vy * dt; c.vida -= dt; }
    J.chispas = J.chispas.filter((c) => c.vida > 0);
    for (const p of J.polvo) p.t += dt;
    J.polvo = J.polvo.filter((p) => p.t < 0.25);

    if (h.vida <= 0) { h.vida = 0; termina(); return; }
    if (J.xp >= J.xpMeta) subeNivel();
  }

  // ---------- paneles ----------
  function boton(titulo, detalle, clase, alTocar) {
    const b = document.createElement('button');
    if (clase) b.className = clase;
    b.textContent = titulo;
    if (detalle) { const s = document.createElement('small'); s.textContent = detalle; b.appendChild(s); }
    b.addEventListener('click', alTocar);
    return b;
  }

  function muestra(titulo, lineas, botones) {
    panel.textContent = '';
    const t = document.createElement('h1');
    t.textContent = titulo;
    panel.appendChild(t);
    for (const l of lineas) { const p = document.createElement('p'); p.textContent = l; panel.appendChild(p); }
    for (const b of botones) panel.appendChild(b);
    panel.hidden = false;
    palanca = null;
    teclas.clear();
  }

  function pantallaCompleta() {
    try {
      const tactil = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
      const raiz = document.documentElement;
      if (tactil && !document.fullscreenElement && raiz.requestFullscreen) {
        const p = raiz.requestFullscreen({ navigationUI: 'hide' });
        if (p && p.catch) p.catch(() => {});
      }
    } catch (_) { /* si no se puede, se juega igual */ }
  }

  function empieza() {
    nueva();
    J.estado = 'jugando';
    panel.hidden = true;
    marcador.hidden = false;
  }

  function panelInicio() {
    muestra('ANIME SURVIVORS', ['Arrastra el dedo para moverte.', 'El héroe ataca solo.'],
      [boton('Jugar', '', 'principal', () => { pantallaCompleta(); empieza(); })]);
  }

  function subeNivel() {
    J.xp -= J.xpMeta;
    J.nivel += 1;
    J.xpMeta = Math.round(J.xpMeta * 1.2 + 3);
    J.estado = 'nivel';
    const baraja = MEJORAS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
    const especiales = [];                                   // cartas especiales: van primero
    const faltan = Object.keys(HABILIDADES).filter((k) => !J.habs.some((x) => x.id === k));
    if (faltan.length && J.habs.length < 4) {                // una habilidad nueva al azar entre las que faltan
      const id = faltan[Math.floor(Math.random() * faltan.length)], hd = HABILIDADES[id];
      especiales.push({ nombre: hd.nombre, texto: hd.texto, etiqueta: 'HABILIDAD NUEVA', aplica: (j) => { daHabilidad(id); } });
    }
    const hdiv = J.habs.find((x) => x.id === 'divergente');
    const libres = hdiv && hdiv.sellos.length < ESPACIOS_SELLO ? Object.keys(SELLOS).filter((k) => !hdiv.sellos.includes(k)) : [];
    if (libres.length) {
      const id = libres[Math.floor(Math.random() * libres.length)], sd = SELLOS[id];
      especiales.push({ nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · PUÑO DIVERGENTE', aplica: (j) => { daSello(id); } });
    }
    const cartas = especiales.concat(baraja).slice(0, 3);
    muestra('¡NIVEL ' + J.nivel + '!', ['Elige una mejora'],
      cartas.map((m) => {
        const b = boton(m.nombre, m.texto, '', () => elige(m));
        if (m.etiqueta) {
          const et = document.createElement('small');
          et.className = 'etiqueta';
          et.textContent = m.etiqueta;
          b.insertBefore(et, b.firstChild);
        }
        return b;
      }));
  }

  function elige(mejora) {
    mejora.aplica(J);
    J.estado = 'jugando';
    panel.hidden = true;
  }

  function reloj(t) {
    const s = Math.floor(t);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  function termina() {
    J.estado = 'fin';
    muestra('CAÍSTE', ['Aguantaste ' + reloj(J.t), 'Nivel ' + J.nivel + ' · ' + J.bajas + ' enemigos'],
      [boton('Otra vez', '', 'principal', empieza)]);
  }

  // ---------- pintar ----------
  function sombra(x, y, ancho) {
    const r = Math.max(3, (ancho >> 1) - 1);
    ctx.fillRect(x - r + 2, y - 2, r * 2 - 3, 1);
    ctx.fillRect(x - r, y - 1, r * 2 + 1, 3);
    ctx.fillRect(x - r + 2, y + 2, r * 2 - 3, 1);
  }

  let marcadorAntes = '';
  function pintaMarcador() {
    const clave = J.nivel + '|' + Math.floor(J.t) + '|' + J.bajas + '|' + Math.round(J.xp / J.xpMeta * 100);
    if (clave === marcadorAntes) return;
    marcadorAntes = clave;
    elXp.style.width = Math.min(100, J.xp / J.xpMeta * 100) + '%';
    elNivel.textContent = 'Nv ' + J.nivel;
    elTiempo.textContent = reloj(J.t);
    elBajas.textContent = J.bajas + ' ☠';
  }

  // Número revuelto pero siempre igual para el mismo lugar: decide qué pieza toca y cómo va volteada.
  function revuelve(a, b, k) {
    let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 2147483647)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  // Pone una pieza de la hoja en el mundo. `o`: 1 = espejo a lo ancho, 2 = espejo a lo alto, 4 = acostada.
  function pieza(sx, sy, sw, sh, x, y, o, cx, cy) {
    const dw = (o & 4) ? sh : sw, dh = (o & 4) ? sw : sh;
    if (x + dw <= cx || y + dh <= cy || x >= cx + VW || y >= cy + VH) return;
    let a = 1, b = 0, c = 0, d = 1, e = x - cx, f = y - cy;
    if (o & 4) { a = 0; b = 1; c = 1; d = 0; }
    if (o & 1) { a = -a; c = -c; e += dw; }
    if (o & 2) { b = -b; d = -d; f += dh; }
    ctx.setTransform(a, b, c, d, e, f);
    ctx.drawImage(hojaSuelo, sx, sy, sw, sh, 0, 0, sw, sh);
  }

  function pintaSuelo(cx, cy) {
    const i0 = Math.floor(cx / PASO), i1 = Math.floor((cx + VW) / PASO);
    const j0 = Math.floor(cy / PASO), j1 = Math.floor((cy + VH) / PASO);
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const x = i * PASO, y = j * PASO;
        let h = revuelve(i, j, 1);                                   // manzana (acera)
        pieza((h % N_MANZANAS) * MZ, 0, MZ, MZ, x, y, (h >>> 8) & 7, cx, cy);
        for (let k = 2; k <= 3; k++) {                               // calle a la derecha y calle abajo
          h = revuelve(i, j, k);
          const n = ((h >>> 4) % 4) ? h % N_CEBRAS : N_CEBRAS + (h >>> 6) % (N_TRAMOS - N_CEBRAS);
          const o = (h >>> 8) & 3;
          if (k === 2) pieza(n * CL, MZ, CL, MZ, x + MZ, y, o, cx, cy);
          else pieza(n * CL, MZ, CL, MZ, x, y + MZ, o | 4, cx, cy);
        }
        h = revuelve(i, j, 4);                                       // cruce
        pieza((h % N_CRUCES) * CL, MZ * 2, CL, CL, x + MZ, y + MZ, (h >>> 8) & 7, cx, cy);
      }
    }
  }

  // Botón con espera: cuadro gris y encima el de color llenándose de abajo hacia arriba.
  function pintaBoton(sp, bx, by, frac) {
    if (frac >= 1) { ctx.drawImage(sp.cuad[0].der, bx, by); return; }
    ctx.drawImage(sp.cuad[1].der, bx, by);
    const filas = Math.floor(sp.h * frac);
    if (filas > 0) ctx.drawImage(sp.cuad[0].der, 0, sp.h - filas, sp.w, filas, bx, by + sp.h - filas, sp.w, filas);
  }

  function pinta() {
    const h = J.heroe;
    const hx = Math.round(h.x), hy = Math.round(h.y);
    let cx = hx + Math.round(J.cdx) - (VW >> 1), cy = hy + Math.round(J.cdy) - Math.round(VH * 0.55);
    if (J.sacude > 0) { cx += Math.random() < 0.5 ? -1 : 1; cy += Math.random() < 0.5 ? -1 : 1; }

    pintaSuelo(cx, cy);
    ctx.setTransform(1, 0, 0, 1, -cx, -cy);

    // quiénes están a la vista, ordenados de arriba a abajo
    const vista = [];
    for (const e of J.enemigos) {
      if (e.x > cx - 20 && e.x < cx + VW + 20 && e.y > cy - 6 && e.y < cy + VH + 34) vista.push(e);
    }
    vista.push(h);
    vista.sort((a, b) => a.y - b.y);

    ctx.fillStyle = COLOR.sombra;
    for (const e of vista) {
      if (e === h) { sombra(hx, hy, ARTE.heroe.w + 2); continue; }
      // Posición dibujada: solo cambia si se movió más de un pixel; los empujones de medio pixel no la hacen temblar.
      if (e.px === undefined || Math.abs(e.x - e.px) >= 1.5) e.px = Math.round(e.x);
      if (e.py === undefined || Math.abs(e.y - e.py) >= 1.5) e.py = Math.round(e.y);
      sombra(e.px, e.py, e.sp.w);
    }

    // polvo de los pies (debajo de los personajes)
    for (const p of J.polvo) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y - p.t / 0.25 * 2.5), 1, 1);
    }

    // estelas del esquivar (debajo del héroe)
    for (const st of h.estelas) {
      const cu = ARTE['heroe-esquivar'].cuad[st.t < 0.06 ? 1 : 2];
      ctx.drawImage(st.mira > 0 ? cu.der : cu.izq, Math.round(st.x) - 13, Math.round(st.y) - 27);
    }

    // energía en el suelo: rombo dorado
    for (const g of J.gemas) {
      const x = Math.round(g.x), y = Math.round(g.y), r = g.v >= 5 ? 3 : 2;
      ctx.fillStyle = COLOR.oscuro;
      ctx.fillRect(x - r, y - 1, r * 2 + 1, 3);
      ctx.fillRect(x - 1, y - r, 3, r * 2 + 1);
      ctx.fillRect(x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1);
      ctx.fillStyle = COLOR.oro;
      ctx.fillRect(x - r + 1, y, r * 2 - 1, 1);
      ctx.fillRect(x, y - r + 1, 1, r * 2 - 1);
      if (r > 2) ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.fillStyle = COLOR.oroClaro;
      ctx.fillRect(x, y, 1, 1);
    }

    // escombros y efectos de suelo: encima del suelo, debajo de héroe y monstruos
    for (const c of J.escombros) {
      if (c.t < SIS.parpadea && Math.floor(c.t / 0.1) % 2 === 1) continue;
      const sp = ARTE.escombros;
      ctx.drawImage(sp.cuad[c.forma].der, Math.round(c.x) - (sp.w >> 1), Math.round(c.y) - sp.h + 1);
    }
    for (const f of J.efectos) {
      if (!f.suelo) continue;
      const sp = ARTE[f.hoja];
      ctx.drawImage(sp.cuad[f.renglon * sp.n + cuadroEfecto(f)].der, Math.round(f.x) - f.ax, Math.round(f.y) - f.ay);
    }

    for (const e of vista) {
      if (e === h) {
        const blanco = h.inv > 0 && Math.floor(h.inv / 0.07) % 2 === 1;
        const ar = J.arma;
        let sp, cu, mira = h.mira, ox = 0, oy = 0, col = h.cuadro;
        if (h.esqT > 0) {
          sp = ARTE['heroe-esquivar'];
          cu = sp.cuad[0];
          mira = h.esqMira;
        } else if (ar.pose >= 0) {
          sp = ARTE['heroe-golpes'];
          if (!h.moviendo) { if (ar.pose === 2) col = 1; else if (ar.pose === 3) col = 6; }
          cu = sp.cuad[ar.pose * sp.n + col];
          if (Math.abs(ar.dx) >= 0.15) mira = ar.dx > 0 ? 1 : -1;
          const t = ar.durPose - ar.tPose;                // tiempo desde que empezó la pose
          const k = ar.pose === 2 ? -1 : ar.pose === 3 ? (t < 0.09 ? 3 : 1) : (t < 0.06 ? 2 : 0);
          ox = Math.round(ar.dx * k); oy = Math.round(ar.dy * k);
        } else {
          sp = ARTE.heroe;
          cu = sp.cuad[h.cuadro];
        }
        const im = mira > 0 ? (blanco ? cu.derB : cu.der) : (blanco ? cu.izqB : cu.izq);
        const sx = hx - (sp.w >> 1) + ox, sy = hy - sp.h + 1 + oy;
        ctx.drawImage(im, sx, sy);
        if (h.esqT <= 0 && (ar.pose === 2 || ar.pose === 3)) {   // llama azul en el puño
          let px = ar.pose === 2 ? 16 : 19, py = ar.pose === 2 ? 10 : 12;
          if (mira < 0) px = sp.w - px - 10;
          if (col === 1 || col === 2 || col === 4 || col === 6 || col === 8) py += 1;
          ctx.drawImage(ARTE['puno-aura'].cuad[Math.floor(J.t / 0.05) % 3].der, sx + px, sy + py);
        }
      } else {
        const sp = e.sp;
        const brinco = sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2;
        const cu = sp.cuad[e.cuadro];
        const blanco = e.golpe > 0;
        const im = e.mira > 0 ? (blanco ? cu.derB : cu.der) : (blanco ? cu.izqB : cu.izq);
        ctx.drawImage(im, e.px - (sp.w >> 1), e.py - sp.h + 1 - brinco);
      }
    }

    // marcas sobre la cabeza de los monstruos (por encima de todos)
    for (const e of vista) {
      if (e === h || !(e.marca > 0)) continue;
      const brinco = e.sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2;
      const mc = ARTE.marca;
      ctx.drawImage(mc.cuad[Math.floor(J.t / 0.2) % 2].der, e.px - (mc.w >> 1), e.py - e.sp.h + 1 - brinco - 2 - mc.h);
    }

    // estrellitas de los aturdidos: sobre la cabeza (y sobre la marca si la tiene)
    for (const e of vista) {
      if (e === h || !(e.atur > 0)) continue;
      const brinco = e.sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2, st = ARTE.aturdido;
      let arriba = e.py - e.sp.h + 1 - brinco - 2;
      if (e.marca > 0) arriba -= ARTE.marca.h + 2;
      ctx.drawImage(st.cuad[Math.floor(J.t / 0.12) % 3].der, e.px - (st.w >> 1), arriba - st.h);
    }

    // vida del héroe, bajo sus pies
    ctx.fillStyle = COLOR.oscuro;
    ctx.fillRect(hx - 10, hy + 5, 20, 4);
    ctx.fillStyle = COLOR.rojo;
    ctx.fillRect(hx - 9, hy + 6, Math.round(18 * h.vida / h.vidaMax), 2);

    // efectos de los golpes (encima de los personajes)
    for (const f of J.efectos) {
      if (f.suelo) continue;
      const sp = ARTE[f.hoja], k = cuadroEfecto(f);
      ctx.drawImage(sp.cuad[f.renglon * sp.n + k].der, Math.round(f.x) - (sp.w >> 1), Math.round(f.y) - (sp.h >> 1));
    }
    for (const c of J.ecos) {                                   // chispas juntándose donde va a caer el eco
      if (!c.espera) continue;
      const sp = ARTE['divergente-espera'], k = Math.max(0, Math.min(2, Math.floor((1 - c.t / c.dur) * 3)));
      ctx.drawImage(sp.cuad[k].der, Math.round(c.x) - (sp.w >> 1), Math.round(c.y) - (sp.h >> 1));
    }
    for (const c of J.chispas) {
      ctx.fillStyle = c.color;
      const t = c.vida > 0.12 ? 2 : 1;
      ctx.fillRect(Math.round(c.x), Math.round(c.y), t, t);
    }

    // palanca
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (palanca && J.estado === 'jugando') {
      const k = DPR / ESC;
      const ox = Math.round(palanca.ox * k), oy = Math.round(palanca.oy * k);
      const px = Math.round(palanca.x * k), py = Math.round(palanca.y * k);
      ctx.globalAlpha = 0.45;
      ctx.drawImage(aro, ox - RADIO_PALANCA, oy - RADIO_PALANCA);
      ctx.globalAlpha = 0.6;
      ctx.drawImage(perilla, px - 8, py - 8);
      ctx.globalAlpha = 1;
    }
    if (J.estado === 'jugando') {
      const manual = J.modo === 'manual';
      const ult = ARTE['boton-ulti'];
      ctx.drawImage(ult.cuad[0].der, VW - 26 - (ult.w >> 1), VH - 44 - (ult.h >> 1));
      const frac = J.heroe.esqEspera > 0 ? Math.max(0, 1 - J.heroe.esqEspera / ESQ.espera) : 1;
      pintaBoton(ARTE['boton-esquivar'], VW - 64 - 14, VH - 36 - 14, frac);
      ctx.drawImage(ARTE['boton-modo'].cuad[manual ? 1 : 0].der, VW - 35, modoY());
      ESPACIOS.forEach((p, i) => {
        const hb = J.habs[i], bx = VW - p[0] - 12, by = VH - p[1] - 12;
        if (!hb) { if (manual) ctx.drawImage(ARTE['boton-vacio'].cuad[0].der, bx, by); }
        else {
          const sp = ARTE['boton-' + hb.id];
          pintaBoton(sp, bx, by, hb.espera > 0 ? Math.max(0, 1 - hb.espera / HABILIDADES[hb.id].espera) : 1);
          const ss = ARTE.sello, sw = ss.w, tot = ESPACIOS_SELLO * sw + (ESPACIOS_SELLO - 1) * 2;
          const sx = bx + ((sp.w - tot) >> 1), sy = by + sp.h + 1;          // rombitos de sello bajo el botón
          for (let k = 0; k < ESPACIOS_SELLO; k++) ctx.drawImage(ss.cuad[k < hb.sellos.length ? 1 : 0].der, sx + k * (sw + 2), sy);
        }
      });
    }
    pintaMarcador();
  }

  // ---------- ciclo ----------
  let antes = 0;
  function cuadro(ms) {
    const dt = Math.min(0.05, (ms - antes) / 1000 || 0);
    antes = ms;
    if (J.estado === 'jugando' && !document.hidden) paso(dt);
    pinta();
    requestAnimationFrame(cuadro);
  }

  const IMAGENES = ['heroe', 'enemigo-masa', 'enemigo-mosca', 'enemigo-flaco', 'enemigo-bestia', 'suelo',
    'heroe-golpes', 'heroe-esquivar', 'golpe-arco', 'golpe-impacto', 'remate-arco', 'remate-impacto', 'puno-aura', 'boton-esquivar',
    'divergente-puno', 'divergente-espera', 'divergente-eco', 'divergente-onda', 'divergente-eco-grande', 'sello', 'marca', 'boton-divergente', 'sismico-golpe', 'sismico-polvo', 'escombros', 'aturdido', 'boton-sismico', 'boton-vacio', 'boton-ulti', 'boton-modo'];
  Promise.all(IMAGENES.map(carga))
    .then((lista) => {
      for (const [nombre, im] of lista) {
        if (nombre === 'suelo') hojaSuelo = im;
        else ARTE[nombre] = prepara(im, CUADROS[nombre] || 1, RENGLONES[nombre] || 1, SIN_ESPEJO.has(nombre));
      }
      nueva();
      panelInicio();
      requestAnimationFrame(cuadro);
    })
    .catch((err) => { muestra('No abrió', [String(err.message || err)], []); });

  // Instalable: guarda el juego en el celular (donde el navegador lo permite).
  try {
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  } catch (_) { /* sin instalación también se juega */ }

  // Para las pruebas automáticas.
  window.__juego = { get J() { return J; }, paso, esquiva, empieza, elige, MEJORAS, DIV, SIS, HABILIDADES,
    daHabilidad, daSello, usaHabilidad: (i) => activaHab(i), ponModo };
})();
