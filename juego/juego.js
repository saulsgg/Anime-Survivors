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
    { nombre: 'Más rápido',       texto: 'Ataca 15 % más seguido',           aplica: (j) => { j.arma.cadencia *= 0.85; } },
    { nombre: 'Otro disparo',     texto: '+1 disparo en cada ataque',        aplica: (j) => { j.arma.balas += 1; } },
    { nombre: 'Atraviesa',        texto: 'Cada disparo cruza 1 enemigo más', aplica: (j) => { j.arma.atraviesa += 1; } },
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
  const CUADROS = { heroe: 10, 'enemigo-masa': 2, 'enemigo-mosca': 1, 'enemigo-flaco': 1, 'enemigo-bestia': 1 };

  // Cada cuadro en 4 versiones: derecha, izquierda (espejo) y las dos en blanco (destello al recibir golpe).
  function prepara(im, n) {
    const fw = Math.floor(im.width / n);
    const copia = (k, espejo, blanco) => {
      const c = document.createElement('canvas');
      c.width = fw;
      c.height = im.height;
      const x = c.getContext('2d');
      x.imageSmoothingEnabled = false;
      if (espejo) { x.translate(fw, 0); x.scale(-1, 1); }   // el espejo es por cuadro
      x.drawImage(im, k * fw, 0, fw, im.height, 0, 0, fw, im.height);
      if (blanco) {
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.globalCompositeOperation = 'source-in';
        x.fillStyle = COLOR.blanco;
        x.fillRect(0, 0, c.width, c.height);
      }
      return c;
    };
    const cuad = [];
    for (let k = 0; k < n; k++) cuad.push({ der: copia(k, false, false), izq: copia(k, true, false), derB: copia(k, false, true), izqB: copia(k, true, true) });
    return { w: fw, h: im.height, n, cuad };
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
        vx: 0, vy: 0, dist: 0, paso: 1, reposo: 0, cuadro: 0, giro: false, lado: true },
      arma: { cadencia: 0.7, dano: 10, balas: 1, vel: 170, atraviesa: 0, reloj: 0.5, alcance: 150 },
      iman: 30, enemigos: [], balas: [], gemas: [], chispas: [], polvo: [], aparece: 0.5, sacude: 0, cdx: 0, cdy: 0,
    };
  }

  // ---------- controles: dedo (palanca que aparece donde tocas) y teclado ----------
  const teclas = new Set();
  let palanca = null;

  lienzo.addEventListener('pointerdown', (e) => {
    if (!J || J.estado !== 'jugando' || palanca) return;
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
  window.addEventListener('keydown', (e) => { if (TECLA[e.key]) { teclas.add(TECLA[e.key]); e.preventDefault(); } });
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
      mira: 1, golpe: 0, empuje: 0, ex: 0, ey: 0, fase: Math.random(), muerto: false,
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

  function dispara() {
    const h = J.heroe, ox = h.x, oy = h.y - 12;
    let mejor = null, mejorD = J.arma.alcance * J.arma.alcance;
    for (const e of J.enemigos) {
      const dx = e.x - ox, dy = e.y - e.sp.h * 0.45 - oy, d = dx * dx + dy * dy;
      if (d < mejorD) { mejorD = d; mejor = e; }
    }
    if (!mejor) return false;
    const ang = Math.atan2(mejor.y - mejor.sp.h * 0.45 - oy, mejor.x - ox), n = J.arma.balas;
    for (let k = 0; k < n; k++) {
      const a = ang + (k - (n - 1) / 2) * 0.2;
      J.balas.push({ x: ox, y: oy, vx: Math.cos(a) * J.arma.vel, vy: Math.sin(a) * J.arma.vel, vida: 1.1, dano: J.arma.dano, quedan: J.arma.atraviesa + 1, ya: [] });
    }
    return true;
  }

  function golpea(e, b) {
    e.vida -= b.dano;
    e.golpe = 0.09;
    const v = Math.hypot(b.vx, b.vy) || 1;
    e.ex = b.vx / v * 45;
    e.ey = b.vy / v * 45;
    e.empuje = 0.06;
    chispa(b.x, b.y, COLOR.blanco, 2);
    if (e.vida <= 0 && !e.muerto) {
      e.muerto = true;
      J.bajas += 1;
      J.gemas.push({ x: e.x, y: e.y - 3, v: e.xp });
      chispa(e.x, e.y - e.sp.h * 0.45, '#9a8ad6', 6);
    }
  }

  function paso(dt) {
    const h = J.heroe;
    J.t += dt;
    if (J.sacude > 0) J.sacude -= dt;

    // héroe: velocidad con arranque y frenado
    const dir = direccion();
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
    if (h.inv > 0) h.inv -= dt;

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
      if (d < e.radio + 5 && h.inv <= 0) {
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

    // ataque automático
    J.arma.reloj -= dt;
    if (J.arma.reloj <= 0) J.arma.reloj = dispara() ? J.arma.cadencia : 0.1;
    for (const b of J.balas) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vida -= dt;
      for (const e of en) {
        if (e.muerto || b.ya.includes(e)) continue;
        const dx = e.x - b.x, dy = e.y - e.sp.h * 0.45 - b.y, r = e.radio + 3;
        if (dx * dx + dy * dy < r * r) {
          b.ya.push(e);
          golpea(e, b);
          if (--b.quedan <= 0) { b.vida = 0; break; }
        }
      }
    }
    J.balas = J.balas.filter((b) => b.vida > 0);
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
    muestra('¡NIVEL ' + J.nivel + '!', ['Elige una mejora'],
      baraja.map((m) => boton(m.nombre, m.texto, '', () => elige(m))));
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

    for (const e of vista) {
      if (e === h) {
        const sp = ARTE.heroe;
        const cu = sp.cuad[h.cuadro];
        const blanco = h.inv > 0 && Math.floor(h.inv / 0.07) % 2 === 1;
        const im = h.mira > 0 ? (blanco ? cu.derB : cu.der) : (blanco ? cu.izqB : cu.izq);
        ctx.drawImage(im, hx - (sp.w >> 1), hy - sp.h + 1);
      } else {
        const sp = e.sp;
        const brinco = sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2;
        const cu = sp.cuad[e.cuadro];
        const blanco = e.golpe > 0;
        const im = e.mira > 0 ? (blanco ? cu.derB : cu.der) : (blanco ? cu.izqB : cu.izq);
        ctx.drawImage(im, e.px - (sp.w >> 1), e.py - sp.h + 1 - brinco);
      }
    }

    // vida del héroe, bajo sus pies
    ctx.fillStyle = COLOR.oscuro;
    ctx.fillRect(hx - 10, hy + 5, 20, 4);
    ctx.fillStyle = COLOR.rojo;
    ctx.fillRect(hx - 9, hy + 6, Math.round(18 * h.vida / h.vidaMax), 2);

    // disparos: chispa blanca con borde azul claro
    for (const b of J.balas) {
      const x = Math.round(b.x), y = Math.round(b.y);
      ctx.fillStyle = COLOR.azulFuerte;
      ctx.fillRect(Math.round(b.x - b.vx * 0.035) - 1, Math.round(b.y - b.vy * 0.035) - 1, 2, 2);
      ctx.fillStyle = COLOR.azul;
      ctx.fillRect(x - 2, y - 1, 5, 3);
      ctx.fillRect(x - 1, y - 2, 3, 5);
      ctx.fillStyle = COLOR.blanco;
      ctx.fillRect(x - 1, y - 1, 3, 3);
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

  Promise.all(['heroe', 'enemigo-masa', 'enemigo-mosca', 'enemigo-flaco', 'enemigo-bestia', 'suelo'].map(carga))
    .then((lista) => {
      for (const [nombre, im] of lista) {
        if (nombre === 'suelo') hojaSuelo = im;
        else ARTE[nombre] = prepara(im, CUADROS[nombre] || 1);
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
  window.__juego = { get J() { return J; }, paso, empieza, elige, MEJORAS };
})();
