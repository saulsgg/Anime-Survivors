'use strict';
/* CHOQUE DE DOMINIOS (docs/diseno-goyo-yogo.md, A6).
   Cuando Yogo abre el Ataúd del Volcán y el héroe tiene su dominio listo (o el héroe abre el suyo con el Ataúd encendido),
   el juego se congela y se pelea el choque: pantalla partida con una frontera en zigzag y a apretar el botón de la ulti.
   Todo se pinta con código en pixeles enteros; sin semitransparencias (los fundidos son tramados).

   Ganchos con el resto del juego:
     window.CHOQUE          todo lo de aquí (cifras en CHOQUE.cf, bandos en CHOQUE.lados, fondos en CHOQUE.fondos)
     pasoChoque(dt)         reglas.js, al inicio de paso(): true = el mundo está congelado por el choque
     choqueToque()          forma.js usaUlti(): cada toque de la ulti empuja la frontera
     choqueIntercepta()     forma.js abreSantuario(): si hay Ataúd encendido, el choque va antes de abrir el Santuario
     choqueBloquea()        reglas.js esquiva(): sin esquivar durante el choque ni mientras estás inmóvil (empate)

   Cómo se enchufa Goyo (cuando exista): en su archivo, después de este,
     CHOQUE.lados.jugador = { retrato: 'retrato-goyo', color: '#8fd3ff', color2: '#f6f4fb', fondo: 'vacio',      // 'vacio' = espacio con estrellas
       evolucionado: () => <Vacío infinito evolucionado>, listo: () => <dominio disponible>, nombre: 'VACÍO INFINITO',
       alGanar() { <abrir su dominio completo> }, alPerder() { <gastar su ulti> }, alEmpatar() { <gastar su ulti> } };
   y llamar registraArte('retrato-goyo', 1) (el dibujo ya existe). El resto (escena, frontera, vidrios) es igual. */

registraArte('sukuna-dominio', 2);                         // 96x108, ojos cerrados / abiertos (el mismo de la cinta del Santuario)
registraArte('retrato-yogo', 1);
registraArte('retrato-goyo-dominio', 1);                    // 96x108, ojos descubiertos (lado de Goyo, mira a la derecha)

(function () {
  const OSC = '#191622', BLA = '#f6f4fb';

  // ---------- cifras (se ajustan jugando) ----------
  const CF = {
    tA: 0.6, tB: 1.0, tC: 4.0, tD: 1.5,                     // franjas y letras / retratos / pelea / final (s)
    inicio: 0.5, bonoEvo: 0.05,                             // dónde arranca la frontera (0 = todo de Yogo, 1 = todo tuyo); con dominio evolucionado arranca más a tu favor
    toque: 0.0175,                                          // lo que empuja cada toque de la ulti
    yogo: 0.092,                                            // lo que empuja Yogo por segundo (6.5 toques/s para ganar)
    ganaDesde: 0.60, pierdeHasta: 0.40,                     // la frontera final: arriba de 60 % ganas, abajo de 40 % pierdes, en medio empatas
    aturdeGana: 4, extraGana: 0.5, aturdeEmpate: 2, inmovilEmpate: 2,
    dientes: { amp: 8, per: 26, vel: 70 },                  // zigzag: alto, largo y velocidad de los dientes
    barra: 0.075,                                           // alto de las franjas negras (fracción de la pantalla)
  };

  // ---------- bandos y fondos (Goyo se agrega aquí) ----------
  const ladoItadori = {                                     // Itadori / Sukuna
      retrato: 'sukuna-dominio', cuadro: 1, boton: 'boton-santuario', color: '#d62b33', color2: BLA, fondo: 'santuario', nombre: 'SANTUARIO',
      liston: ['#1c070d', '#5c1030', '#a01d2b', '#ff6a52'],
      evolucionado: () => typeof ultiEvo === 'function' && ultiEvo(),
      listo: () => { const F = J && J.forma; return !!F && F.fase === 'forma' && ultiEvo() && !F.santUsado && !F.sant && !J.apRapida; },
      alGanar() { abreSantuario({ completa: true, sinChoque: true }); },          // la apertura COMPLETA, no la rápida
      alPerder() { gastaUlti(); },
      alEmpatar() { gastaUlti(); },
    };
  const ladoGoyo = {                                        // Goyo: sin ventaja con el Dominio de 0.2 s; con el Vacío, la misma ventaja que Sukuna evolucionado
    retrato: 'retrato-goyo-dominio', boton: 'boton-vacio-infinito', liston: ['#0d0a26', '#3b1a78', '#7a3cf0', '#ff9ae4'], color: '#7ee8ff', color2: '#f6f4fb', fondo: 'vacio-goyo', nombre: 'VACÍO INFINITO',
    evolucionado: () => typeof ultiEvo === 'function' && ultiEvo(),
    listo: () => false,                                     // Goyo elige cuándo: el choque solo arranca cuando él toca la ulti
    alGanar() { if (typeof goyoChoqueGana === 'function') goyoChoqueGana(); },
    alPerder() { if (typeof goyoChoquePierde === 'function') goyoChoquePierde(); },
    alEmpatar() { if (typeof goyoChoquePierde === 'function') goyoChoquePierde(); },
  };
  const lados = {
    get jugador() { return typeof esGoyo === 'function' && esGoyo() ? ladoGoyo : ladoItadori; },
    rival: {                                                // Yogo
      retrato: 'retrato-yogo', color: '#fc6a20', color2: '#fff1a0', fondo: 'volcan', nombre: 'ATAÚD DEL VOLCÁN',
    },
  };
  function gastaUlti() { const F = J && J.forma; if (F) F.santUsado = true; }

  // ---------- estado ----------
  const CH = { J: null, act: null, usado: false, pend: false, forzado: null, inmovil: 0, cf: CF, lados, fondos: null, ultimo: null };
  function rev() { if (CH.J !== J) { CH.J = J; CH.act = null; CH.usado = false; CH.pend = false; CH.inmovil = 0; } }
  const snd = (n, o) => { try { SONIDO.toca(n, o); } catch (_) { /* sin sonido */ } };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };

  // ---------- ayudas de dibujo ----------
  const patrones = {};
  function trama(c, color, niv, fase) {                     // niv 1 = 25 %, 2 = 50 %, 3 = 75 %
    const k = color + niv + (fase ? 1 : 0);
    if (patrones[k]) return patrones[k];
    const t = document.createElement('canvas'); t.width = t.height = 2;
    const x = t.getContext('2d'); x.fillStyle = color;
    const f = fase ? 1 : 0;
    if (niv === 1) x.fillRect(f, f, 1, 1);
    else if (niv === 2) { x.fillRect(f, 0, 1, 1); x.fillRect(1 - f, 1, 1, 1); }
    else { x.fillRect(0, 0, 2, 2); x.clearRect(f, 1 - f, 1, 1); }
    return (patrones[k] = c.createPattern(t, 'repeat'));
  }
  function linea(c, x0, y0, x1, y1, w) {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) c.fillRect(Math.round(x0 + (x1 - x0) * i / n - w / 2), Math.round(y0 + (y1 - y0) * i / n - w / 2), w, w);
  }
  function texto(c, txt, cx, y, col, tam, borde) {
    c.font = tam + 'px "Press Start 2P", monospace';
    c.textAlign = 'center'; c.textBaseline = 'top';
    c.fillStyle = OSC;
    const o = tam >= 16 ? 2 : 1;
    for (let dx = -o; dx <= o; dx += o) for (let dy = -o; dy <= o; dy += o) if (dx || dy) c.fillText(txt, cx + dx, y + dy);
    if (borde) { c.fillStyle = borde; c.fillText(txt, cx + o, y + o + 1); }
    c.fillStyle = col;
    c.fillText(txt, cx, y);
  }
  // Texto que tiembla letra por letra.
  function textoTiembla(c, txt, cx, y, col, tam, amp, sem) {
    c.font = tam + 'px "Press Start 2P", monospace';
    const w = c.measureText(txt).width / txt.length;
    let x = cx - w * txt.length / 2 + w / 2;
    for (let i = 0; i < txt.length; i++, x += w) {
      if (txt[i] === ' ') continue;
      const a = Math.sin(sem * 97 + i * 12.9898) * 43758.5453, b = Math.sin(sem * 57 + i * 78.233) * 12345.678;
      texto(c, txt[i], Math.round(x + (a - Math.floor(a) - 0.5) * 2 * amp), Math.round(y + (b - Math.floor(b) - 0.5) * 2 * amp), col, tam, '#a11c2f');
    }
  }

  // ---------- ruido (para los fondos) ----------
  function hash(i, j, s) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 2147483647)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function ruido(x, y, esc, s) {
    const gx = x / esc, gy = y / esc, i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  // Cada fondo: gen(W, H, f) -> canvas base (2 cuadros: f = 0 / 1 para que palpite) y anima(c, W, H, t, dt, st, tope) = lo que se mueve encima.
  const fondos = {};
  CH.fondos = fondos;
  function canvasPix(W, H, colorDe) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), im = x.createImageData(W, H), d = im.data;
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const c = colorDe(px, py), i = (py * W + px) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return cv;
  }

  // Santuario: el mismo suelo de sangre, templo y cortes del dominio.
  fondos.santuario = {
    gen(W, H, f) {
      const cv = document.createElement('canvas'), su = ARTE['santuario-suelo'], te = ARTE['santuario-templo'], re = ARTE['santuario-reflejo'], hu = ARTE['santuario-restos'];
      cv.width = W; cv.height = H;
      const c = cv.getContext('2d'), mx = W >> 1, pie = Math.round(H * 0.79);
      for (let y = ((pie % su.h) - (su.h >> 1)) % su.h - su.h; y < H; y += su.h) for (let x = mx - (su.w >> 1) - su.w; x < W; x += su.w) c.drawImage(su.cuad[0].der, x, y);
      c.drawImage(re.cuad[f].der, mx - (re.w >> 1), pie);
      for (const [x, y, v] of [[0.13, 0.93, 0], [0.42, 0.97, 1], [0.68, 0.92, 2], [0.9, 0.98, 3], [0.1, 0.13, 4], [0.85, 0.1, 5]]) c.drawImage(hu.cuad[v].der, Math.round(W * x) - 36, Math.round(H * y) - 43);
      c.drawImage(te.cuad[f].der, mx - (te.w >> 1), pie - te.h);
      return cv;
    },
    anima(c, W, H, t, dt, st, tope) {
      st.cortes = st.cortes || []; st.acu = (st.acu || 0) + dt * (OPC.ligero ? 9 : 18);
      while (st.acu >= 1) {
        st.acu -= 1;
        st.n = (st.n || 0) + 1;
        st.cortes.push({ x: rnd(0, Math.max(30, tope)), y: rnd(0, H), r: (Math.floor(st.n / 7) * 3 + (Math.random() * 2 | 0)) % 8, g: st.n % 4 ? 'corte-medio' : 'corte-grande', t: 0 });
      }
      for (const q of st.cortes) {
        q.t += dt;
        const sp = ARTE[q.g], k = q.t < 0.04 ? 0 : q.t < 0.1 ? 1 : 2;
        c.drawImage(sp.cuad[(q.g === 'corte-grande' ? q.r % 5 : q.r) * sp.n + k].der, Math.round(q.x) - (sp.w >> 1), Math.round(q.y) - (sp.h >> 1));
      }
      st.cortes = st.cortes.filter((q) => q.t < 0.2);
    },
  };
  // Volcán de Yogo: roca negra, ríos de lava que palpitan y brasas que suben.
  {
    const C = { c1: '#fff1a0', c2: '#feab38', c3: '#fc6a20', c4: '#e64928', c5: '#a11c2f', c6: '#3a0f18', r3: '#452a2d', r2: '#6d4032' };
    const R = {}; for (const k in C) R[k] = rgb(C[k]);
    fondos.volcan = {
      gen(W, H, f) {
        return canvasPix(W, H, (px, py) => {
          const n = ruido(px, py, 38, 11) * 0.65 + ruido(px, py, 17, 12) * 0.35, dv = Math.abs(n - 0.5), g = 0.034 + f * 0.012, h = hash(px, py, 21 + f);
          if (dv < g * 0.45) return h < 0.12 ? R.c1 : R.c2;
          if (dv < g * 0.9) return R.c3;
          if (dv < g * 1.4) return R.c4;
          if (dv < g * 1.9) return R.c5;
          if (h < 0.1) return R.r3;
          if (h < 0.115) return R.r2;
          return R.c6;
        });
      },
      anima(c, W, H, t, dt, st) {
        st.b = st.b || []; st.acu = (st.acu || 0) + dt * (OPC.ligero ? 22 : 45);
        while (st.acu >= 1) { st.acu -= 1; st.b.push({ x: rnd(0, W), y: H + 4, vy: rnd(30, 80), f: rnd(0, 6), t: 0, vida: rnd(2, 4.5), col: [C.c1, C.c2, C.c3, C.c4][(Math.random() * 4) | 0], tam: Math.random() < 0.35 ? 3 : 2 }); }
        for (const q of st.b) {
          q.t += dt; q.y -= q.vy * dt;
          c.fillStyle = q.col;
          c.fillRect(Math.round(q.x + Math.sin(q.t * 3 + q.f) * 5), Math.round(q.y), q.tam, q.tam);
        }
        st.b = st.b.filter((q) => q.t < q.vida && q.y > -4);
      },
    };
  }
  // Vacío de Goyo: el mismo espacio y agujero negro del dominio (el agujero gira encima).
  const hoyoY = (H) => Math.round(H * 0.68);
  fondos['vacio-goyo'] = {
    gen(W, H) {
      const cv = document.createElement('canvas'), sp = ARTE['vacio-fondo'], L = sp.w;
      cv.width = W; cv.height = H;
      const c = cv.getContext('2d');
      for (let y = hoyoY(H) - (L >> 1) - L; y < H; y += L) for (let x = (W >> 1) - (L >> 1) - L; x < W; x += L) c.drawImage(sp.cuad[0].der, x, y);
      return cv;
    },
    anima(c, W, H, t) {
      const ag = ARTE['vacio-agujero'];
      c.drawImage(ag.cuad[Math.floor(t * 9) % ag.n].der, (W >> 1) - (ag.w >> 1), hoyoY(H) - (ag.h >> 1));
    },
  };

  // ---------- capas de trabajo ----------
  // LAY: dos capas del tamaño del área (una por bando), la escena armada y la foto para los vidrios. Se rehacen si cambia el tamaño.
  const LAY = { W: 0, H: 0, escena: null, ec: null, izq: null, der: null, snap: null, tex: {} };
  function preparaCapas(W, H) {
    if (LAY.W === W && LAY.H === H && LAY.escena) return;
    LAY.W = W; LAY.H = H; LAY.tex = {};
    const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
    LAY.escena = mk(); LAY.ec = LAY.escena.getContext('2d');
    LAY.izq = mk(); LAY.der = mk(); LAY.snap = mk();
    LAY.ci = LAY.izq.getContext('2d'); LAY.cd = LAY.der.getContext('2d');
    for (const c of [LAY.ec, LAY.ci, LAY.cd]) c.imageSmoothingEnabled = false;
  }
  // Un cuadro de textura por fotograma, una por fotograma de juego (para no trabar al empezar).
  function precarga() {
    const L = [lados.jugador.fondo, lados.rival.fondo];
    for (const nombre of L) for (let f = 0; f < 2; f++) {
      const k = nombre + f;
      if (LAY.tex[k]) continue;
      try { LAY.tex[k] = fondos[nombre].gen(LAY.W, LAY.H, f); } catch (_) { LAY.tex[k] = null; }
      return;
    }
  }
  const texLista = () => [lados.jugador.fondo, lados.rival.fondo].every((n) => LAY.tex[n + '0'] !== undefined && LAY.tex[n + '1'] !== undefined);

  // ---------- el choque ----------
  const T = () => CF.tA + CF.tB + CF.tC + CF.tD;
  function medidas() {
    const bh = Math.max(28, Math.round(VH * CF.barra));
    return { bh, top: bh, H: VH - 2 * bh, W: VW };
  }
  function inicia(origen) {
    rev();
    if (!J || J.estado !== 'jugando' || CH.act || CH.usado) return false;
    CH.usado = true; CH.pend = false;
    const m = medidas();
    preparaCapas(m.W, m.H);
    const evo = !!(lados.jugador.evolucionado && lados.jugador.evolucionado());
    const p0 = CF.inicio + (evo ? CF.bonoEvo : 0);
    CH.act = { t: 0, fase: 'A', tF: 0, p: p0, pd: p0, p0, evo, origen: origen || '', toques: 0, kick: 0, res: null, chispas: [], grietas: [], grietaT: 0,
      vid: [], izq: {}, der: {}, destello: 0, sem: Math.random() * 100, finT: 0, golpeo: 0, titY: 0 };
    J.sacude = 0;
    clearTimeout(avisaForma.t); const av = document.getElementById('aviso-forma'); if (av) av.style.opacity = '0';   // ningún aviso encima de la escena
    if (typeof vibra === 'function') vibra([30, 20, 50]);
    try { SONIDO.musica(null); SONIDO.musica('choque', { entra: 0.05 }); } catch (_) { /* sin canción */ }   // si el archivo no existe, queda en silencio
    snd('explosion', { vol: 0.5 });
    return true;
  }
  function faseDe(t) { return t < CF.tA ? 'A' : t < CF.tA + CF.tB ? 'B' : t < CF.tA + CF.tB + CF.tC ? 'C' : 'D'; }

  // Cada toque de la ulti.
  function toque() {
    const a = CH.act;
    if (!a) return false;
    if (a.fase === 'C' && !a.res && !CH.forzado) {
      a.p = clamp(a.p + CF.toque, 0.03, 0.97);
      a.toques++;
      a.kick = 0.09;
      for (let i = 0; i < 6; i++) chispa(a, rnd(0, 1));
      snd('golpe', { vol: 0.25, varia: 0.15 });
    }
    return true;                                            // durante el choque el botón no hace otra cosa
  }
  function chispa(a, uy) {
    const m = medidas(), y = uy * m.H, bx = fronteraX(a, y, a.pd), lado = Math.random() < 0.5 ? -1 : 1;
    if (a.chispas.length > (OPC.ligero ? 40 : 90)) a.chispas.shift();
    a.chispas.push({ x: bx + lado * 2, y, vx: lado * rnd(15, 95), vy: rnd(-70, 30), t: 0, vida: rnd(0.25, 0.6), col: [lados.jugador.color, lados.rival.color, BLA, lados.rival.color2][(Math.random() * 4) | 0], tam: Math.random() < 0.3 ? 3 : 2 });
  }

  // Frontera en zigzag: x de la frontera en la fila y del área.
  function fronteraX(a, y, pd) {
    const D = CF.dientes, amp = D.amp + 2 * Math.sin(a.t * 6), u = (y + a.t * D.vel) / D.per, f = u - Math.floor(u), tri = (f < 0.5 ? f * 4 - 1 : 3 - f * 4);
    const x = Math.round(pd * LAY.W + tri * amp);
    return clamp(x, 2, LAY.W - 2);
  }

  // ---------- actualización (todo el juego está congelado; solo corre esto) ----------
  function actualiza(dt) {
    const a = CH.act, m = medidas();
    if (LAY.W !== m.W || LAY.H !== m.H) preparaCapas(m.W, m.H);
    a.t += dt;
    const f0 = a.fase;
    a.fase = faseDe(a.t);
    a.tF = a.t - (a.fase === 'A' ? 0 : a.fase === 'B' ? CF.tA : a.fase === 'C' ? CF.tA + CF.tB : CF.tA + CF.tB + CF.tC);
    if (!a.res && !texLista()) precarga();
    if (a.kick > 0) a.kick -= dt;
    if (f0 === 'A' && a.fase === 'B') { snd('explosion', { vol: 0.4 }); if (typeof vibra === 'function') vibra(30); }
    if (f0 === 'B' && a.fase === 'C') a.golpeo = 0;
    if (a.fase === 'C' && !a.res) {
      if (CH.forzado) {                                      // pruebas: la frontera va sola hacia donde se pidió
        const meta = CH.forzado === 'gana' ? 0.9 : CH.forzado === 'pierde' ? 0.1 : 0.5;
        a.p += (meta - a.p) * Math.min(1, dt * 1.8);
      } else {
        const racha = 1 + 0.3 * Math.sin(a.t * 5.3) + 0.15 * Math.sin(a.t * 11.1);
        a.p = clamp(a.p - CF.yogo * racha * dt, 0.03, 0.97);
      }
      a.pd += (a.p - a.pd) * Math.min(1, dt * 16);
      a.grietaT -= dt;
      if (a.grietaT <= 0) {
        a.grietaT = 0.08;
        const pts = []; let o = 0;
        const y0 = rnd(8, m.H - 8), dir = Math.random() < 0.5 ? -1 : 1, n = 4;
        for (let i = 0; i <= n; i++) { pts.push([dir * i * rnd(4, 7), y0 + (i ? rnd(-6, 6) : 0)]); o += 1; }
        a.grietas.push({ pts, t: 0, vida: rnd(0.25, 0.45) });
        if (a.grietas.length > 7) a.grietas.shift();
      }
      if (Math.random() < dt * 14) chispa(a, Math.random());
      J.sacude = 0;
    }
    if (a.fase === 'D' && !a.res) decide(a, m);
    for (const g of a.grietas) g.t += dt;
    a.grietas = a.grietas.filter((g) => g.t < g.vida);
    for (const s of a.chispas) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 160 * dt; }
    a.chispas = a.chispas.filter((s) => s.t < s.vida);
    if (a.res) {
      a.finT += dt;
      if (a.destello > 0) a.destello -= dt;
      for (const v of a.vid) {
        if (a.finT < v.ini) continue;
        v.vy += 780 * dt; v.x += v.vx * dt; v.y += v.vy * dt; v.r += v.vr * dt;
      }
    }
    if (a.t >= T()) termina();
  }

  // Empieza el final: se toma la foto de cada lado y se rompe el que perdió.
  function decide(a, m) {
    const forz = CH.forzado, p = a.p;
    a.res = forz || (p > CF.ganaDesde ? 'gana' : p < CF.pierdeHasta ? 'pierde' : 'empate');
    CH.ultimo = a.res;
    a.pd = a.p;
    if (a.res !== 'empate') a.pd = a.res === 'gana' ? Math.max(a.pd, 0.6) : Math.min(a.pd, 0.4);
    const fase0 = a.fase; a.fase = 'C';                      // se arma el último cuadro de la pelea para sacarle la foto
    dibujaArea(a);
    a.fase = fase0;
    const sn = LAY.snap.getContext('2d');
    sn.clearRect(0, 0, LAY.W, LAY.H); sn.drawImage(LAY.escena, 0, 0);
    const bxs = []; for (let y = 0; y < LAY.H; y++) bxs.push(fronteraX(a, y, a.pd));
    a.vid = [];
    if (a.res === 'gana' || a.res === 'empate') a.vid.push(...vidrios(LAY.snap, bxs, 'der'));
    if (a.res === 'pierde' || a.res === 'empate') a.vid.push(...vidrios(LAY.snap, bxs, 'izq'));
    a.destello = a.res === 'empate' ? 0.45 : 0.2;
    a.finT = 0;
    snd('romper', { vol: 1 }); snd('explosion', { vol: 0.7 });
    J.sacude = 0;
    if (typeof vibra === 'function') vibra([40, 20, 120]);
  }

  // Triángulos (con contorno oscuro y brillo blanco) del lado que se rompe.
  function vidrios(snap, bxs, lado) {
    const W = LAY.W, H = LAY.H, S = Math.max(58, Math.round(W / 4.5)), cols = Math.ceil(W / S) + 1, filas = Math.ceil(H / S) + 1;
    const V = [];
    for (let j = 0; j <= filas; j++) { V[j] = []; for (let i = 0; i <= cols; i++) V[j][i] = [i * S + (i > 0 && i < cols ? rnd(-S * 0.25, S * 0.25) : 0) - (i === 0 ? 0 : S * 0.3), j * S + (j > 0 && j < filas ? rnd(-S * 0.25, S * 0.25) : 0) - (j === 0 ? 0 : S * 0.3)]; }
    for (let i = 0; i <= cols; i++) { V[0][i][1] = -2; V[filas][i][1] = H + 2; }
    for (let j = 0; j <= filas; j++) { V[j][0][0] = -2; V[j][cols][0] = W + 2; }
    const lista = [];
    for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) {
      const a = V[j][i], b = V[j][i + 1], c = V[j + 1][i], d = V[j + 1][i + 1];
      lista.push([a, b, c], [b, d, c]);
    }
    const out = [];
    for (const tri of lista) {
      let y0 = Math.max(0, Math.floor(Math.min(tri[0][1], tri[1][1], tri[2][1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(tri[0][1], tri[1][1], tri[2][1])));
      const filasT = [];
      let xmin = W, xmax = 0;
      for (let y = y0; y <= y1; y++) {
        const yc = y + 0.5; let mn = Infinity, mx = -Infinity;
        for (let k = 0; k < 3; k++) {
          const p = tri[k], q = tri[(k + 1) % 3];
          if ((p[1] <= yc && q[1] > yc) || (q[1] <= yc && p[1] > yc)) { const x = p[0] + (yc - p[1]) / (q[1] - p[1]) * (q[0] - p[0]); if (x < mn) mn = x; if (x > mx) mx = x; }
        }
        if (!(mx > mn)) continue;
        let xa = Math.max(0, Math.round(mn)), xb = Math.min(W, Math.round(mx));
        if (lado === 'der') xa = Math.max(xa, bxs[y]); else xb = Math.min(xb, bxs[y]);
        if (xb - xa < 2) continue;
        filasT.push([y, xa, xb]);
        if (xa < xmin) xmin = xa; if (xb > xmax) xmax = xb;
      }
      if (filasT.length < 2) continue;
      const by0 = filasT[0][0], bh = filasT[filasT.length - 1][0] - by0 + 1, bw = xmax - xmin;
      const cv = document.createElement('canvas'); cv.width = bw; cv.height = bh;
      const x = cv.getContext('2d');
      for (let n = 0; n < filasT.length; n++) {
        const [y, xa, xb] = filasT[n];
        x.drawImage(snap, xa, y, xb - xa, 1, xa - xmin, y - by0, xb - xa, 1);
        x.fillStyle = OSC;
        if (n === 0 || n === filasT.length - 1) x.fillRect(xa - xmin, y - by0, xb - xa, 1);
        else {                                               // orilla continua: tan ancha como lo que se corre el renglón de al lado
          const [, pa, pb] = filasT[n - 1], [, qa, qb] = filasT[n + 1];
          const li = clamp(Math.max(pa, qa) - xa, 1, xb - xa), ld = clamp(xb - Math.min(pb, qb), 1, xb - xa);
          x.fillRect(xa - xmin, y - by0, li, 1); x.fillRect(xb - xmin - ld, y - by0, ld, 1);
          x.fillStyle = BLA;
          if (xb - xa > li + ld + 2) { x.fillRect(xa - xmin + li, y - by0, Math.max(1, li - 1), 1); }
        }
      }
      const cx = xmin + bw / 2, cy = by0 + bh / 2, sale = (lado === 'der' ? 1 : -1);
      out.push({ cv, x: cx, y: cy, w: bw, h: bh, vx: rnd(-30, 30) + sale * rnd(0, 25), vy: rnd(-90, -20), r: 0, vr: rnd(-5, 5), ini: 0.32 + Math.random() * 0.28, lado });
    }
    return out;
  }

  // ---------- fin del choque ----------
  function termina() {
    const a = CH.act;
    CH.act = null;
    if (!a) return;
    const res = a.res || 'empate', est = YOGO.estado();
    const J_ = lados.jugador;
    try { SONIDO.musica(null); } catch (_) { /* nada */ }
    if (res === 'gana') {
      YOGO.rompeDominio(true);                              // el volcán ya se rompió en la escena: sin segundo vidrio
      YOGO.aturde(CF.aturdeGana, CF.extraGana);
      J_.alGanar();
    } else if (res === 'pierde') {
      J_.alPerder();
      YOGO.reanudaDominio();                                // sigues adentro del volcán
      try { SONIDO.musica('partida', { entra: 1.2 }); } catch (_) { /* nada */ }
    } else {
      YOGO.rompeDominio(true);
      YOGO.aturde(CF.aturdeEmpate, 0);
      J_.alEmpatar();
      CH.inmovil = CF.inmovilEmpate;
      try { SONIDO.musica('partida', { entra: 1.2 }); } catch (_) { /* nada */ }
    }
    void est;
  }

  // ---------- gancho en el ciclo de juego ----------
  function pasoChoque(dt) {
    rev();
    if (CH.inmovil > 0 && !CH.act) CH.inmovil -= dt;
    if (!CH.act && CH.pend) inicia('yogo');
    if (!CH.act) return false;
    actualiza(dt);
    return true;
  }
  MULT_VEL.push(() => (CH.inmovil > 0 ? 0.001 : 1));
  function intercepta() {
    rev();
    if (CH.usado || CH.act) return false;
    const e = YOGO.estado(), d = e.dominio;
    if (!d || (d.fase !== 'abre' && d.fase !== 'dentro' && d.fase !== 'espera')) return false;
    return inicia('jugador');
  }
  YOGO.alAbrirDominio.push(() => {
    rev();
    if (CH.usado || CH.act || !lados.jugador.listo()) return false;
    CH.pend = true;                                         // el choque arranca en el siguiente cuadro; el Ataúd espera
    return true;
  });
  window.pasoChoque = pasoChoque;
  window.choqueToque = () => { rev(); return toque(); };
  window.choqueIntercepta = intercepta;
  window.choqueBloquea = () => { rev(); return !!CH.act || CH.pend || CH.inmovil > 0; };

  // ---------- dibujo ----------
  const textura = (nombre, t) => LAY.tex[nombre + (Math.floor(t / 0.28) & 1)] || LAY.tex[nombre + '0'] || LAY.tex[nombre + '1'] || null;
  function pintaCapa(cap, c, nombre, st, a, dt, tope, corre) {       // corre: el dibujo se acomoda para que su centro quede en la mitad que le toca
    const tx = textura(nombre, a.t);
    c.save(); c.translate(corre || 0, 0);
    if (tx) c.drawImage(tx, 0, 0);
    else { c.fillStyle = nombre === 'volcan' ? '#3a0f18' : '#1c070d'; c.fillRect(0, 0, LAY.W, LAY.H); }
    try { fondos[nombre].anima(c, LAY.W, LAY.H, a.t, dt, st, tope); } catch (_) { /* sin movimiento */ }
    c.restore();
  }
  const escRetrato = (W) => clamp(Math.floor((W / 2 - 6) / 96), 1, 2);
  // Listón detrás del retrato del héroe, como el de su cinta: así no queda flotando.
  function pintaListon(c, lado, abajo, esc, t) {
    if (!lado.liston) return;
    const [f, a, b, d] = lado.liston, H = 84 * esc, y = abajo - H, W = LAY.W;
    c.fillStyle = '#0b0a18'; c.fillRect(0, y - 4, W, H + 8);
    c.fillStyle = lado.color; c.fillRect(0, y - 3, W, H + 6);
    c.fillStyle = f; c.fillRect(0, y, W, H);
    for (let i = 0; i < 22; i++) {
      const l = 24 + (i * 13) % 60, u = ((i * 97 + t * (420 + (i * 53) % 420)) % (W + l)) - l;
      c.fillStyle = i % 5 === 0 ? d : i & 1 ? a : b;
      c.fillRect(Math.round(u), y + 3 + (i * 37) % (H - 6), l, i % 3 ? 1 : 2);
    }
  }
  function dibujaRetrato(c, lado, x, y, esc, tr, flash, dirx) {
    const sp = ARTE[lado.retrato];
    if (!sp) return;
    const im = sp.cuad[lado.cuadro || 0].der, w = sp.w * esc, h = sp.h * esc;
    const ox = tr ? Math.round(rnd(-tr, tr)) : 0, oy = tr ? Math.round(rnd(-tr, tr)) : 0;
    x += ox; y += oy;
    c.imageSmoothingEnabled = false;
    if (flash > 0) {                                         // destello de su color: aro de silueta que se abre y se apaga parpadeando
      const k = flash, d = Math.round(2 + (1 - k) * 8), sil = silueta(im, k > 0.8 ? BLA : lado.color);
      if (Math.floor(flash / 0.05) & 1 || k > 0.6) for (const [dx, dy] of [[-d, 0], [d, 0], [0, -d], [0, d]]) c.drawImage(sil, x + dx, y + dy, w, h);
      c.fillStyle = lado.color;
      for (let i = 0; i < 9; i++) { const yy = y + Math.round(hash(i, 5, 3) * h), l = Math.round(20 + (1 - k) * 60 * hash(i, 6, 3)); c.fillRect(dirx > 0 ? x - l - d : x + w + d, yy, l, 1); }
    }
    c.drawImage(im, x, y, w, h);
    if (flash > 0.55) c.drawImage(silueta(im, BLA), x, y, w, h);
  }

  // Arma toda el área (sin franjas) en la escena fuera de pantalla.
  function dibujaArea(a) {
    const c = LAY.ec, W = LAY.W, H = LAY.H, fase = a.fase;
    c.clearRect(0, 0, W, H);
    if (fase === 'A') return;
    const dt = Math.max(0, a.t - (a.tAn === undefined ? a.t : a.tAn)); a.tAn = a.t;       // tiempo de juego que pasó desde la última vez que se movió el fondo
    let lx, rx, fija = false, pd = a.pd;
    if (fase === 'B') {
      const u = ease(a.tF / CF.tB), A0 = CF.dientes.amp + 3, ref = Math.round(a.p0 * W);
      lx = (y) => Math.min(fronteraX(a, y, a.p0), Math.floor(u * (ref + A0)));
      rx = (y) => Math.max(fronteraX(a, y, a.p0), W - Math.floor(u * (W - ref + A0)));
      if (u >= 1) { lx = rx = (y) => fronteraX(a, y, a.p0); }
      pd = a.p0;
    } else if (fase === 'C') { lx = rx = (y) => fronteraX(a, y, pd); }
    else {
      fija = true;
      if (a.res === 'gana') { lx = () => W; rx = () => W; }
      else if (a.res === 'pierde') { lx = () => 0; rx = () => 0; }
      else { lx = () => 0; rx = () => W; }
    }
    // retratos: van dentro de su mitad, así la frontera los recorta junto con su listón
    function retratos() {
      const esc = escRetrato(W), pw = 96 * esc, py = Math.round(H * 0.2), xi = 6, xd = W - 6 - pw;
      const entra = fase === 'B' ? ease(a.tF / (CF.tB * 0.6)) : 1;
      const tf = fase === 'B' ? clamp((a.tF - CF.tB * 0.6) / (CF.tB * 0.4), 0, 1) : 1;
      const flashK = fase === 'B' && entra >= 1 ? 1 - tf : 0;
      let trI = 0, trD = 0, dxI = 0;
      if (fase === 'C') {
        const per = clamp((0.5 - pd) * 2, 0, 1), gan = clamp((pd - 0.5) * 2, 0, 1);
        trI = Math.round(per * 4 + (a.kick > 0 ? 0 : 0)); trD = Math.round(gan * 4);
        if (pd < 0.5) trI = Math.max(trI, 1); else trD = Math.max(trD, 1);
        dxI = a.kick > 0 ? 3 : 0;
      }
      const ocultaI = fase === 'D' && (a.res === 'pierde' || a.res === 'empate');
      const ocultaD = fase === 'D' && (a.res === 'gana' || a.res === 'empate');
      if (!ocultaI) dibujaRetrato(LAY.ci, lados.jugador, Math.round(-pw + (xi + pw) * entra) + dxI, py, esc, trI, flashK, 1);
      if (!ocultaD) dibujaRetrato(LAY.cd, lados.rival, Math.round(W - (W - xd) * entra), py, esc, trD, flashK, -1);
    }
    const verIzq = fase !== 'D' || a.res === 'gana', verDer = fase !== 'D' || a.res === 'pierde';
    if (verIzq) pintaCapa(LAY.izq, LAY.ci, lados.jugador.fondo, a.izq, a, dt, Math.round(pd * W), -Math.round((1 - pd) * W / 2 * (fase === 'D' ? 1 - ease(a.finT / 0.4) : 1)));
    if (verIzq) { const e = escRetrato(W); pintaListon(LAY.ci, lados.jugador, Math.round(H * 0.2) + 108 * e, e, a.t); }
    if (verDer) pintaCapa(LAY.der, LAY.cd, lados.rival.fondo, a.der, a, dt, W);
    retratos();
    if (fija) {
      if (a.res === 'gana') c.drawImage(LAY.izq, 0, 0);
      else if (a.res === 'pierde') c.drawImage(LAY.der, 0, 0);
    } else {
      for (let y = 0; y < H; y++) {
        const l = lx(y), r = rx(y);
        if (l > 0) c.drawImage(LAY.izq, 0, y, l, 1, 0, y, l, 1);
        if (r < W) c.drawImage(LAY.der, r, y, W - r, 1, r, y, W - r, 1);
      }
    }
    if (fase === 'B' || fase === 'C') {
      const seña = fase === 'C' || a.tF / CF.tB >= 1;
      // frontera: borde claro del lado del jugador, línea oscura y borde naranja del lado de Yogo
      if (seña) {
        const flash = a.kick > 0, tic = Math.floor(a.t / 0.06) & 1;
        for (let y = 0; y < H; y++) {
          const x = lx(y);
          c.fillStyle = OSC; c.fillRect(x - 4, y, 1, 1);
          c.fillStyle = flash || (y + tic) % 6 < 2 ? BLA : lados.jugador.color; c.fillRect(x - 3, y, 2, 1);
          c.fillStyle = flash ? BLA : lados.jugador.color2; c.fillRect(x - 1, y, 1, 1);
          c.fillStyle = OSC; c.fillRect(x, y, 1, 1);
          c.fillStyle = flash || (y + tic) % 5 < 2 ? lados.rival.color2 : lados.rival.color; c.fillRect(x + 1, y, 2, 1);
          c.fillStyle = OSC; c.fillRect(x + 3, y, 1, 1);
        }
        // grietas que se abren desde la frontera
        for (const g of a.grietas) {
          if (Math.floor(g.t / 0.05) % 5 === 4) continue;
          const bx = fronteraX(a, g.pts[0][1], pd);
          c.fillStyle = OSC;
          for (let i = 0; i < g.pts.length - 1; i++) linea(c, bx + g.pts[i][0], g.pts[i][1], bx + g.pts[i + 1][0], g.pts[i + 1][1], 2);
          c.fillStyle = BLA;
          for (let i = 0; i < g.pts.length - 1; i++) linea(c, bx + g.pts[i][0], g.pts[i][1], bx + g.pts[i + 1][0], g.pts[i + 1][1], 1);
        }
      }
    }
    // chispas de los dos colores
    for (const s of a.chispas) {
      if (s.vida - s.t < 0.12 && (Math.floor(s.t / 0.04) & 1)) continue;
      c.fillStyle = OSC; c.fillRect(Math.round(s.x) - 1, Math.round(s.y) - 1, s.tam + 2, s.tam + 2);
      c.fillStyle = s.col; c.fillRect(Math.round(s.x), Math.round(s.y), s.tam, s.tam);
    }
  }

  function pintaMarco(c, a, m) {
    const bh = m.bh, W = VW, H = VH;
    const k = a.fase === 'A' ? ease(a.t / 0.3) : 1, h = Math.round(bh * k);
    // franjas de cine
    c.fillStyle = OSC; c.fillRect(0, 0, W, h); c.fillRect(0, H - h, W, h);
    if (h >= 4) {
      c.fillStyle = lados.jugador.color; c.fillRect(0, h - 2, W >> 1, 1); c.fillRect(0, H - h + 1, W >> 1, 1);
      c.fillStyle = lados.rival.color; c.fillRect(W >> 1, h - 2, W - (W >> 1), 1); c.fillRect(W >> 1, H - h + 1, W - (W >> 1), 1);
    }
  }

  function pintaTextos(c, a, m) {
    const bh = m.bh, W = VW, H = VH, ult = ARTE[lados.jugador.boton] || ARTE['boton-santuario'];
    if (a.fase === 'A' || a.fase === 'B') {                 // letras grandes que tiemblan
      const tam = (12 * 24 + 8 <= W) ? 24 : 16, nA = '¡CHOQUE', nB = 'DE DOMINIOS!';
      const yCentro = Math.round(H * 0.42), yTop = bh + 12;
      const u = a.fase === 'A' ? 0 : ease(a.tF / 0.5), y = Math.max(bh + 4, Math.round(yCentro + (yTop - yCentro) * u) - tam - 2);
      const col = Math.floor(a.t / 0.08) & 1 ? BLA : '#fff1a0', sem = Math.floor(a.t / 0.05);
      const apar = a.fase === 'A' ? clamp(a.t / 0.25, 0, 1) : 1;
      if (apar > 0.2) {
        textoTiembla(c, nA, W >> 1, y, col, tam, 2, sem);
        textoTiembla(c, nB, W >> 1, y + tam + 6, col, tam, 2, sem + 3);
      }
    } else if (a.fase === 'C' || a.fase === 'D') {          // arriba: nombre chico y la barra del tira y afloja
      const f = a.fase === 'C' ? 1 : 0;
      const bw = W - 24, bx = 12, by = bh - 13, bh2 = 6, pp = a.fase === 'C' ? a.pd : (a.res === 'gana' ? 1 : a.res === 'pierde' ? 0 : a.pd);
      c.fillStyle = OSC; c.fillRect(bx - 1, by - 1, bw + 2, bh2 + 2);
      const cx = bx + Math.round(bw * clamp(pp, 0, 1));
      c.fillStyle = lados.jugador.color; c.fillRect(bx, by, cx - bx, bh2);
      c.fillStyle = lados.rival.color; c.fillRect(cx, by, bx + bw - cx, bh2);
      c.fillStyle = BLA; c.fillRect(cx - 1, by - 2, 2, bh2 + 4);
      c.fillStyle = OSC; c.fillRect(bx + Math.round(bw * CF.pierdeHasta), by, 1, bh2); c.fillRect(bx + Math.round(bw * CF.ganaDesde), by, 1, bh2);
      void f;
    }
    if (a.fase === 'C' && !a.res) {                         // «¡APRIETA!» con el ícono del botón de ulti
      const on = Math.floor(a.t / 0.2) & 1, x0 = 6, y0 = H - bh - 2;
      if (ult) { const sc = 1; c.drawImage(ult.cuad[on ? 0 : 1].der, x0, y0 - (ult.h >> 1) + 4, ult.w * sc, ult.h * sc); }
      texto(c, '¡APRIETA!', x0 + (ult ? ult.w : 0) + 4 + 36, H - bh + (bh >> 1) - 4, on ? '#fff1a0' : BLA, 8);
    }
    if (a.fase === 'D' && a.res) {                          // lo que pasó
      const txt = a.res === 'gana' ? '¡TU DOMINIO GANA!' : a.res === 'pierde' ? '¡TU DOMINIO SE ROMPE!' : '¡SE ROMPEN LOS DOS!';
      texto(c, txt, W >> 1, H - bh + (bh >> 1) - 4, a.res === 'gana' ? '#fff1a0' : a.res === 'pierde' ? lados.rival.color : BLA, 8);
    }
  }

  CAPAS.interfaz.push(() => {
    const a = CH.act;
    if (!J || CH.J !== J || !a) return;
    const m = medidas(), c = ctx;
    if (LAY.W !== m.W || LAY.H !== m.H) preparaCapas(m.W, m.H);
    c.imageSmoothingEnabled = false;
    // el juego queda atrás, oscurecido con tramado
    c.fillStyle = trama(c, OSC, a.fase === 'A' ? (a.t < 0.15 ? 1 : a.t < 0.3 ? 2 : 3) : 3, 0);
    c.fillRect(0, 0, VW, VH);
    dibujaArea(a);
    c.drawImage(LAY.escena, 0, m.top);
    // vidrios que caen
    if (a.res) {
      c.save();
      c.beginPath(); c.rect(0, m.top, VW, m.H); c.clip();
      const sx = a.finT < 0.32 ? Math.round(rnd(-1, 1) * 2) : 0;
      if (a.finT < 0.32) {                                   // antes de caer: grietas blancas por todo el pedazo y temblor
        c.fillStyle = BLA;
        for (let i = 0; i < 10; i++) {
          const y0 = Math.round(hash(i, 1, 9) * m.H), x0 = Math.round(hash(i, 2, 9) * VW);
          const rr = Math.floor(a.finT / 0.04);
          if (((rr + i) & 3) === 0) continue;
          linea(c, x0, m.top + y0, x0 + (hash(i, 3, 9) - 0.5) * 70, m.top + y0 + (hash(i, 4, 9) - 0.5) * 70, 1);
        }
      }
      for (const v of a.vid) {
        if (v.y > m.H + 80) continue;
        const caido = a.finT >= v.ini;
        const px = v.x + (caido ? 0 : (a.finT < 0.32 ? Math.round(rnd(-1, 1)) : 0)) + sx;
        c.setTransform(1, 0, 0, 1, Math.round(px), Math.round(v.y + m.top));
        if (v.r) c.rotate(v.r);
        c.drawImage(v.cv, -(v.w >> 1), -(v.h >> 1));
        c.setTransform(1, 0, 0, 1, 0, 0);
      }
      c.restore();
      if (a.destello > 0) {                                 // destello blanco que se apaga con tramado
        const k = a.destello / (a.res === 'empate' ? 0.45 : 0.2);
        c.fillStyle = k > 0.75 ? BLA : trama(c, BLA, k > 0.5 ? 3 : k > 0.25 ? 2 : 1, 0);
        c.fillRect(0, m.top, VW, m.H);
      }
    }
    pintaMarco(c, a, m);
    pintaTextos(c, a, m);
    // el botón de la ulti queda a la vista y funcionando encima de las franjas
    if (typeof pintaBotonUlti === 'function') pintaBotonUlti();
  });

  // ---------- pruebas ----------
  function choqueYa() {
    rev();
    if (!J || J.estado !== 'jugando') return false;
    if (typeof sueltaYogo === 'function') sueltaYogo();
    J.ulti = FORMA.ulti;
    while (J.dedos && J.dedos.n < 3) darDedo();
    if (!(typeof esGoyo === 'function' && esGoyo())) {       // la forma Sukuna es solo de Itadori
      const F = fz();
      if (F.fase === 'no') transformaForma(true);
      F.fase = 'forma'; F.rest = F.durMax = FORMA.dura; F.santUsado = false; F.sant = null;
      J.apRapida = null;
    }
    CH.usado = false; CH.act = null; CH.pend = false; CH.inmovil = 0;
    return inicia('prueba');
  }
  function choqueForzar(r) { CH.forzado = (r === 'gana' || r === 'pierde' || r === 'empate') ? r : null; return CH.forzado; }
  function choqueEstado() { const a = CH.act; return { activo: !!a, fase: a ? a.fase : null, t: a ? a.t : 0, p: a ? a.p : null, res: a ? a.res : CH.ultimo, usado: CH.usado, inmovil: CH.inmovil, forzado: CH.forzado, toques: a ? a.toques : 0 }; }
  CH.ya = choqueYa; CH.forzar = choqueForzar; CH.estado = choqueEstado;
  window.CHOQUE = CH;
  Object.assign(GANCHOS_PRUEBA, { choqueYa, choqueForzar, choqueEstado, CHOQUE: CH });
})();
