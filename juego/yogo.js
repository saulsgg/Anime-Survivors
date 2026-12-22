'use strict';
/* Yogo, jefe del minuto 10 (docs/diseno-goyo-yogo.md, sección A).
   Todo vive dentro de una función para no ensuciar los nombres globales; lo que usan otros archivos se expone abajo:
     window.YOGO, actualizaYogo(dt) (reglas.js), yogoDano(e, dano) (reglas.js), yogoFactorAparece() (reglas.js), piezaEvolucion().
   Los efectos se pintan con código en pixeles enteros y la paleta de lava, sin semitransparencias (el desvanecido es tramado). */

registraArte('yogo', 10, 1, false);          // 10 cuadros 40x54: 0-1 quieto, 2-3 caminar, 4 preparar, 5 lanzar, 6 rugir, 7 manos juntas, 8-9 muerte
registraArte('yogo-insecto', 2, 1, false);    // 2 cuadros 10x10; con espejo y versión en blanco: se pinta como monstruo y recibe golpes
registraArte('yogo-bola', 2);                // 2 cuadros 12x12
registraArte('yogo-meteoro', 8);             // 8 cuadros 140x140: una vuelta de la roca (se pinta escalado)
registraArte('yogo-roca-fria', 3);           // 3 cuadros 24x16: firme, hundiéndose, casi hundida

(function () {
  // ---------- paleta ----------
  const L = { c1: '#fff1a0', c2: '#feab38', c3: '#fc6a20', c4: '#e64928', c5: '#a11c2f', c6: '#3a0f18',
    r1: '#8a5a44', r2: '#6d4032', r3: '#452a2d', h1: '#6f7a78', h2: '#9aa49f', o: '#191622', b: '#f6f4fb' };

  // ---------- números (se ajustan jugando) ----------
  const YG = {
    aparece: 600, vida: 5000, radio: 18, vel: 15, dano: 18, bolsa: 250,
    furia: 0.33, furiaK: 1.3,
    cd: [2.0, 3.2],                                           // espera entre ataques
    ins: { n: 4, nFur: 6, vel: 62, dano: 10, vida: 10, dura: 7 },
    chorro: { aviso: 0.8, bloqueo: 0.45, dura: 0.55, largo: 230, ancho: 12, dano: 22 },
    erup: { n: 3, aviso: 1.0, radio: 22, dano: 20, arde: 3, tic: 0.5, ticDano: 4 },
    llama: { aviso: 0.85, bloqueo: 0.45, dura: 0.7, largo: 95, medio: 0.5, dano: 26 },   // medio = medio ángulo del cono (rad)
    met: { aviso: 1.0, aparece: 2.0, cae: 0.8, dano: 0.55, cráter: 6, ticDano: 3 },
    dom: { dura: 8, abre: 0.6, cierra: 0.5, sena: 1.4, tic: 0.5, ticDano: 2, bolaCada: 0.75, bolaDano: 16 },
  };

  // ---------- estado ----------
  let Y = null;
  const nuevoEstado = () => ({
    J, ya: false, ent: null, e: null, ia: 'nada', cd: 2, ult: '', atq: null, pend: [], hecho: { m66: false, at: false, m33: false },
    furia: false, stun: 0, extra: 0, temb: 0, cielo: 0, flash: 0,
    erup: [], cra: [], met: null, imp: null, dom: null, part: [], cintas: [], muerte: null, vidrios: null, quemaFx: 0, listo: false,
  });
  function est() { if (!Y || Y.J !== J) Y = nuevoEstado(); return Y; }
  const yogoVivo = () => !!(Y && Y.J === J && Y.e && !Y.e.muerto);
  const snd = (n, o) => { try { SONIDO.toca(n, o); } catch (_) { /* sin sonido */ } };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const SF = () => (Y.furia ? YG.furiaK : 1);

  // ---------- ayudas de dibujo (pixeles enteros) ----------
  const patrones = {};
  // Tramado: niv 1 = 25 %, 2 = 50 %, 3 = 75 %; fase 0/1 desplaza el dibujo (para que parpadee).
  function trama(color, niv, fase) {
    const k = color + niv + (fase ? 1 : 0);
    if (patrones[k]) return patrones[k];
    const c = document.createElement('canvas'); c.width = c.height = 2;
    const x = c.getContext('2d');
    x.fillStyle = color;
    const f = fase ? 1 : 0;
    if (niv === 1) x.fillRect(f, f, 1, 1);
    else if (niv === 2) { x.fillRect(f, 0, 1, 1); x.fillRect(1 - f, 1, 1, 1); }
    else { x.fillRect(0, 0, 2, 2); x.clearRect(f, 1 - f, 1, 1); }
    return (patrones[k] = ctx.createPattern(c, 'repeat'));
  }
  const W = (dy, rx, ry) => Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.5))));
  function elip(x, y, rx, ry) {
    x = Math.round(x); y = Math.round(y); rx = Math.max(1, Math.round(rx)); ry = Math.max(1, Math.round(ry));
    for (let dy = -ry; dy <= ry; dy++) { const w = W(dy, rx, ry); ctx.fillRect(x - w, y + dy, 2 * w + 1, 1); }
  }
  function yAro(x, y, rx, ry, g) {
    g = g || 1; x = Math.round(x); y = Math.round(y); rx = Math.max(2, Math.round(rx)); ry = Math.max(2, Math.round(ry));
    for (let dy = -ry; dy <= ry; dy++) {
      const wo = W(dy, rx, ry);
      let wi = Math.abs(dy) <= ry - g ? W(dy, rx - g, ry - g) : -1;
      if (wi < 0) { ctx.fillRect(x - wo, y + dy, 2 * wo + 1, 1); continue; }
      if (wi >= wo) wi = wo - 1;
      ctx.fillRect(x - wo, y + dy, wo - wi, 1);
      ctx.fillRect(x + wi + 1, y + dy, wo - wi, 1);
    }
  }
  // Polígono (casi convexo) por líneas horizontales.
  let YC = { x: 0, y: 0 };
  function poli(p) {
    let y0 = Infinity, y1 = -Infinity;
    for (const q of p) { if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    y0 = Math.max(Math.floor(y0), YC.y - 2); y1 = Math.min(Math.ceil(y1), YC.y + VH + 2);
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      let mn = Infinity, mx = -Infinity;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) {
          const x = a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]);
          if (x < mn) mn = x; if (x > mx) mx = x;
        }
      }
      if (mx > mn) { const xa = Math.round(mn), xb = Math.round(mx); if (xb > xa) ctx.fillRect(xa, y, xb - xa, 1); }
    }
  }
  // Línea gruesa de cuadritos.
  function linea(x0, y0, x1, y1, w, paso) {
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.round(Math.hypot(dx, dy) / (paso || 1)));
    for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + dx * i / n - w / 2), Math.round(y0 + dy * i / n - w / 2), w, w);
  }
  // Rectángulo girado (de largo l y ancho a) desde (x, y) hacia el ángulo ang.
  function rectGiro(x, y, ang, l, a) {
    const ux = Math.cos(ang), uy = Math.sin(ang), px = -uy * a / 2, py = ux * a / 2;
    poli([[x + px, y + py], [x + ux * l + px, y + uy * l + py], [x + ux * l - px, y + uy * l - py], [x - px, y - py]]);
  }
  function texto(txt, cx, y, col, tam) {
    ctx.font = tam + 'px "Press Start 2P", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    const o = tam >= 16 ? 2 : 1;
    ctx.fillStyle = L.o;
    for (let dx = -o; dx <= o; dx += o) for (let dy = -o; dy <= o; dy += o) if (dx || dy) ctx.fillText(txt, cx + dx, y + dy);
    ctx.fillStyle = col;
    ctx.fillText(txt, cx, y);
  }

  // ---------- partículas ----------
  function pc(x, y, z, vx, vy, vz, g, vida, col, tam) {
    const st = est();
    if (st.part.length > (OPC.ligero ? 90 : 200)) st.part.shift();
    st.part.push({ x, y, z, vx, vy, vz, g, vida, t: 0, col, tam: tam || 2 });
  }
  function brasas(x, y, z, n, fuerza) {
    if (OPC.ligero) n = Math.ceil(n / 2);
    const cols = [L.c1, L.c2, L.c3, L.c4];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = rnd(0.3, 1) * fuerza;
      pc(x, y, z, Math.cos(a) * v, Math.sin(a) * v * 0.5, rnd(0.4, 1) * fuerza * 1.1, 150, rnd(0.5, 1.0), cols[(Math.random() * 4) | 0], Math.random() < 0.4 ? 3 : 2);
    }
  }
  function humo(x, y, z, n) {
    if (OPC.ligero) n = Math.ceil(n / 2);
    for (let i = 0; i < n; i++) pc(x + rnd(-6, 6), y, z, rnd(-8, 8), rnd(-3, 3), rnd(14, 34), -4, rnd(0.8, 1.5), Math.random() < 0.5 ? L.h1 : L.h2, 3);
  }
  function rocasVuelan(x, y, n) {
    if (OPC.ligero) n = Math.ceil(n / 2);
    const cols = [L.r1, L.r2, L.r3];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = rnd(30, 95);
      pc(x, y, 6, Math.cos(a) * v, Math.sin(a) * v * 0.45, rnd(70, 170), 260, rnd(0.8, 1.4), cols[(Math.random() * 3) | 0], Math.random() < 0.5 ? 3 : 4);
    }
  }

  // ---------- daño al héroe ----------
  const protegido = (h) => h.intocable > 0 || h.esqT > 0;
  function golpeHeroe(d, x, y) {                                // golpe normal: respeta la invencibilidad de después del golpe
    const h = J.heroe;
    if (h.inv > 0 || protegido(h)) return false;
    h.vida -= d * producto(MULT_DANO_RECIBIDO);
    h.inv = 0.6;
    golpeVisual({ x, y, sp: { h: 10 } }, h);
    J.sacude = Math.max(J.sacude, 0.15);
    vibra(30);
    return true;
  }
  function golpeFuerte(d, x, y) {                               // golpe grande (Meteorito): solo lo evita esquivar a tiempo
    const h = J.heroe;
    if (protegido(h)) return false;
    h.vida -= d * producto(MULT_DANO_RECIBIDO);
    h.inv = 0.6;
    golpeVisual({ x, y, sp: { h: 10 } }, h);
    J.sacude = Math.max(J.sacude, 0.3);
    vibra([60, 30, 90]);
    return true;
  }
  function quemaHeroe(d) {                                      // quemada del suelo: sin parar el parpadeo del golpe
    const h = J.heroe;
    if (protegido(h)) return false;
    h.vida -= d * producto(MULT_DANO_RECIBIDO);
    est().quemaFx = 0.12;
    brasas(h.x, h.y, 4, 3, 30);
    return true;
  }
  const enElip = (px, py, x, y, rx, ry) => ((px - x) / rx) * ((px - x) / rx) + ((py - y) / ry) * ((py - y) / ry) <= 1;

  // ---------- el jefe ----------
  function creaYogo(x, y) {
    const vida = YG.vida * (1 + J.t / 200);
    const e = {
      tipo: 'bestia', sp: ARTE.yogo, x, y, vida, vidaMax: vida, vel: YG.vel, dano: YG.dano, radio: YG.radio, xp: 60,
      mira: 1, golpe: 0, empuje: 0, ex: 0, ey: 0, fase: 0, muerto: false, marca: 0, atur: 0, ang: Math.PI / 2, cuadro: 0,
      jefe: true, yogo: true, propio: true, sinFantasma: true, nombre: 'Yogo · maldición de grado especial', bolsa: YG.bolsa,
      inmune: true, pinta: pintaYogo, sube: 0, salto: 0, brillo: 0, cuadroY: 0,
    };
    J.enemigos.push(e);
    return e;
  }

  // Lo llama reglas.js en lastima(): 0 = no recibe daño.
  function yogoDano(e, dano) {
    if (e.inmune) return 0;
    const st = est();
    return dano * (st.stun > 0 && st.extra ? 1 + st.extra : 1);
  }
  function yogoFactorAparece() { const st = Y && Y.J === J ? Y : null; return st && (st.ent || yogoVivo()) ? 2 : 1; }

  // ---------- entrada: grieta, charco de lava y Yogo saliendo ----------
  const ENT = { aviso: 0, charco: 1.4, sale: 1.4, cinta: 1.8, total: 3.6 };
  function iniciaEntrada(rapido) {
    const st = est(), h = J.heroe;
    st.ya = true;
    st.ent = { t: 0, k: rapido ? 0.5 : 1, x: Math.round(h.x + rnd(-40, 40)), y: Math.round(h.y - 95), creado: false, cinta: false };
    avisaForma('¡Algo caliente se acerca…!', undefined, 3.2);
    snd('explosion', { vol: 0.5 });
    precalienta();
  }
  function actualizaEntrada(dt) {
    const st = est(), n = st.ent;
    n.t += dt / n.k;
    st.temb = Math.max(st.temb, n.t > 0.2 ? 0.6 + (n.t > ENT.charco ? 0.4 : 0) : 0);
    if (n.t > 0.15 && n.t < ENT.charco + ENT.sale && Math.random() < dt * 14) brasas(n.x + rnd(-14, 14), n.y + rnd(-4, 4), 1, 1, 30);
    if (Math.random() < dt * 8) humo(n.x, n.y, 4, 1);
    if (n.t >= ENT.charco && !n.creado) {
      n.creado = true;
      const e = st.e = creaYogo(n.x, n.y);
      st.ia = 'entra';
      st.cintas.push({ l1: 'YOGO', t: 0, dur: 1.8, col: L.c2 });
      snd('explosion', { vol: 0.8 });
      J.sacude = Math.max(J.sacude, 0.3);
      e.mira = J.heroe.x < n.x ? -1 : 1;
    }
    if (n.creado && st.e) {
      const e = st.e, u = Math.min(1, (n.t - ENT.charco) / ENT.sale);
      e.sube = Math.max(0.02, ease(u));
      if (u >= 1 && st.ia === 'entra') { e.sube = 1; e.inmune = false; st.ia = 'camina'; st.cd = 1.4; }
    }
    if (n.t >= ENT.total) st.ent = null;
  }
  function pintaCharco(st) {                                    // grietas y charco (capa del suelo)
    const n = st.ent;
    if (!n) return;
    const u = Math.min(1, n.t / ENT.charco), enc = Math.max(0, (n.t - (ENT.total - 0.7)) / 0.7);
    const rx = Math.round(30 * ease(u) * (1 - enc * 0.6)), ry = Math.round(13 * ease(u) * (1 - enc * 0.6)), x = n.x, y = n.y;
    // grietas: 8 rayos que crecen
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.3, l = 14 + (i * 7 % 13) + 34 * ease(u) * (1 - enc);
      ctx.fillStyle = L.c6; linea(x, y, x + Math.cos(a) * l * 1.2, y + Math.sin(a) * l * 0.5, 3, 2);
      ctx.fillStyle = L.c4; linea(x, y, x + Math.cos(a) * l * 1.2, y + Math.sin(a) * l * 0.5, 1, 2);
    }
    if (rx < 2) return;
    ctx.fillStyle = L.o; elip(x, y, rx + 2, ry + 2);
    ctx.fillStyle = L.c5; elip(x, y, rx, ry);
    ctx.fillStyle = L.c4; elip(x, y, rx - 3, ry - 2);
    ctx.fillStyle = L.c3; elip(x, y + 1, Math.max(1, rx * 0.62), Math.max(1, ry * 0.55));
    ctx.fillStyle = L.c2;
    for (let i = 0; i < 6; i++) {                               // burbujas
      const b = (J.t * 2 + i * 0.37) % 1, bx = x + Math.round(Math.sin(i * 2.4 + J.t) * rx * 0.55), by = y + Math.round(Math.cos(i * 1.7) * ry * 0.4);
      if (b < 0.6) ctx.fillRect(bx, by - Math.round(b * 4), 2, 2);
    }
  }

  // ---------- IA ----------
  function pasoYogo(dt) {
    const st = est(), e = st.e, h = J.heroe;
    if (e.golpe > 0) e.golpe -= dt;
    if (e.atur > 0 && !(st.stun > 0)) e.atur = 0;               // los aturdimientos de las habilidades no valen contra el jefe
    if (e.congHasta > J.t) return;                              // reloj congelador (objetos.js)
    const sf = SF(), dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
    if (st.ia !== 'muere' && st.ia !== 'entra') {
      if (dx > 6) e.mira = 1; else if (dx < -6) e.mira = -1;
    }
    // fase furiosa
    const frac = e.vida / e.vidaMax;
    if (!st.furia && frac < YG.furia && st.ia !== 'entra') {
      st.furia = true;
      brasas(e.x, e.y - 30, 30, 26, 90);
      snd('explosion', { vol: 0.7 });
      J.sacude = Math.max(J.sacude, 0.3);
      avisaForma('¡Yogo se enfurece!', undefined, 2);
    }
    // umbrales: Meteorito al 66 % y al 33 %, Ataúd al 50 %
    if (!st.hecho.m66 && frac <= 0.66) { st.hecho.m66 = true; st.pend.push('meteorito'); }
    if (!st.hecho.at && frac <= 0.5) { st.hecho.at = true; st.pend.push('ataud'); }
    if (!st.hecho.m33 && frac <= 0.33) { st.hecho.m33 = true; st.pend.push('meteorito'); }

    // contacto: quema al tocarlo
    if (st.ia !== 'entra' && st.ia !== 'muere' && d < e.radio + 5 && !(st.stun > 0)) golpeHeroe(e.dano, e.x, e.y);

    if (st.stun > 0) {                                          // aturdido (choque de dominios)
      st.stun -= dt;
      e.atur = st.stun;
      e.cuadroY = 0;
      if (st.stun <= 0) { e.atur = 0; st.extra = 0; st.cd = 1.2; st.ia = 'camina'; }
      return;
    }
    e.brillo = Math.max(0, e.brillo - dt * 3);
    if (st.ia === 'camina') {
      const lejos = d > e.radio + 16;
      if (lejos) {
        const v = e.vel * sf * dt;
        e.x += dx / d * v; e.y += dy / d * v;
      }
      e.cuadroY = lejos ? 2 + (Math.floor(J.t / 0.25) & 1) : (Math.floor(J.t / 0.5) & 1);
      if (st.dom) return;                                       // con el Ataúd abierto no ataca (solo escupen los volcanes)
      st.cd -= dt * sf;
      if (st.pend.length) { const q = st.pend.shift(); empieza(q); return; }
      if (st.cd <= 0) empieza(eligeAtaque(d));
    } else if (st.ia === 'ataque') {
      st.atq.t += dt * sf;
      ATQS[st.atq.tipo](dt, st, e, h, st.atq);
    } else if (st.ia === 'meteoro') {
      pasoMeteoroYogo(dt, st, e, h);
    } else if (st.ia === 'sena') {
      st.sena += dt;
      e.cuadroY = 7;
      if (st.sena >= YG.dom.sena) abreDominio();
    }
  }
  function eligeAtaque(d) {
    const st = est(), op = [['insectos', 1], ['chorro', 1.2], ['erupciones', 1], ['llamarada', d < 120 ? 1.6 : 0.15]];
    let tot = 0;
    for (const o of op) { if (o[0] === st.ult) o[1] *= 0.15; tot += o[1]; }
    let r = Math.random() * tot;
    for (const o of op) { r -= o[1]; if (r <= 0) return o[0]; }
    return 'chorro';
  }
  function empieza(q) {
    const st = est();
    if (q === 'meteorito') return iniciaMeteoro();
    if (q === 'ataud') return iniciaSena();
    st.ia = 'ataque';
    st.atq = { tipo: q, t: 0 };
    st.ult = q;
  }
  function terminaAtaque() {
    const st = est();
    st.ia = 'camina';
    st.atq = null;
    st.cd = rnd(YG.cd[0], YG.cd[1]);
  }
  const mouth = (e) => ({ x: e.x, y: e.y - 4 });

  // --- 1. Insectos de lava
  function atqInsectos(dt, st, e, h, a) {
    if (a.t < 0.55) { e.cuadroY = 4; e.brillo = 1; return; }
    if (!a.listo) {
      a.listo = true;
      const n = st.furia ? YG.ins.nFur : YG.ins.n;
      for (let i = 0; i < n; i++) {
        const ang = (i / n) * Math.PI * 2 + rnd(-0.3, 0.3);
        const vida = YG.ins.vida * (1 + J.t / 200);
        J.enemigos.push({ tipo: 'mosca', sp: ARTE['yogo-insecto'], x: e.x + Math.cos(ang) * 8, y: e.y - 4 + Math.sin(ang) * 4, vida, vidaMax: vida, vel: YG.ins.vel, dano: 0, radio: 5, xp: 1,
          mira: 1, golpe: 0, empuje: 0, ex: 0, ey: 0, fase: Math.random(), muerto: false, marca: 0, atur: 0, ang, cuadro: 0, propio: true, insecto: true, vidaT: YG.ins.dura, arr: 0.5 });
      }
      brasas(e.x, e.y - 40, 36, 10, 60);
      snd('fuego', { vol: 0.7 });
    }
    e.cuadroY = 6;
    if (a.t >= 1.2) terminaAtaque();
  }
  function pasoInsectos(dt) {
    const h = J.heroe;
    for (const e of J.enemigos) {
      if (!e.insecto || e.muerto) continue;
      e.cuadro = Math.floor((J.t + e.fase) / 0.12) % 2;
      if (e.golpe > 0) e.golpe -= dt;
      if (e.atur > 0) e.atur = 0;
      if (e.empuje > 0) { e.empuje -= dt; e.x += e.ex * dt; e.y += e.ey * dt; continue; }
      if (e.arr > 0) e.arr -= dt;
      const dx = h.x - e.x, dy = h.y - 6 - e.y, d = Math.hypot(dx, dy) || 1, v = e.vel * (e.arr > 0 ? 0.4 : 1) * dt;
      e.x += dx / d * v; e.y += dy / d * v;
      e.mira = 1;                                               // sin dibujo espejado
      e.vidaT -= dt;
      if (d < e.radio + 6) {                                    // explota al tocarte
        golpeHeroe(YG.ins.dano, e.x, e.y);
        brasas(e.x, e.y, 6, 8, 50);
        snd('explosion', { vol: 0.35 });
        e.muerto = true;
      } else if (e.vidaT <= 0) { brasas(e.x, e.y, 6, 5, 30); e.muerto = true; }
    }
  }
  AL_MORIR.push((e) => { if (e.insecto) brasas(e.x, e.y, 6, 6, 40); });

  // --- 2. Chorro de lava
  function atqChorro(dt, st, e, h, a) {
    const C = YG.chorro, o = mouth(e);
    if (a.t < C.aviso) {
      e.cuadroY = 4; e.brillo = 1;
      if (a.t < C.bloqueo) a.ang = Math.atan2(h.y - o.y, h.x - o.x);   // apunta hasta casi el final; luego queda fija
      a.o = o;
      return;
    }
    if (!a.listo) { a.listo = true; snd('fuego', { vol: 0.9 }); J.sacude = Math.max(J.sacude, 0.12); }
    a.u = Math.min(1, (a.t - C.aviso) / 0.12);
    e.cuadroY = 6;
    const ux = Math.cos(a.ang), uy = Math.sin(a.ang);
    const px = h.x - a.o.x, py = h.y - 4 - a.o.y, along = px * ux + py * uy, perp = Math.abs(-px * uy + py * ux);
    if (a.t < C.aviso + C.dura && along > 0 && along < C.largo * a.u + 6 && perp < C.ancho / 2 + 4) golpeHeroe(C.dano, a.o.x + ux * along, a.o.y + uy * along);
    if (Math.random() < dt * 30) { const l = Math.random() * C.largo * a.u; brasas(a.o.x + ux * l, a.o.y + uy * l, 2, 1, 40); }
    if (a.t >= C.aviso + C.dura + 0.2) terminaAtaque();
  }
  function pintaChorro(st, a) {
    const C = YG.chorro, ux = Math.cos(a.ang), uy = Math.sin(a.ang), o = a.o, parp = Math.floor(J.t / 0.08) & 1;
    if (a.t < C.aviso) {                                        // aviso: raya roja y huella con tramado
      const lock = a.t >= C.bloqueo;
      ctx.fillStyle = trama(L.c5, 1, parp); rectGiro(o.x, o.y, a.ang, C.largo, C.ancho);
      ctx.fillStyle = lock ? (parp ? L.c4 : L.c3) : L.c5;
      const n = Math.round(C.largo / 6);
      for (let i = 0; i < n; i += 1) { if ((i + (lock ? 0 : (J.t * 20 | 0))) & 1) continue; ctx.fillRect(Math.round(o.x + ux * i * 6 - 1), Math.round(o.y + uy * i * 6 - 1), 3, 3); }
      return;
    }
    if (a.t > C.aviso + C.dura) {                               // se apaga con tramado
      const k = (a.t - C.aviso - C.dura) / 0.2;
      ctx.fillStyle = trama(L.c4, k < 0.5 ? 2 : 1, parp); rectGiro(o.x, o.y, a.ang, C.largo, C.ancho - 2);
      return;
    }
    const l = C.largo * a.u, w = C.ancho + (parp ? 2 : 0);
    ctx.fillStyle = L.c6; rectGiro(o.x, o.y + 1, a.ang, l, w + 4);
    ctx.fillStyle = L.c4; rectGiro(o.x, o.y, a.ang, l, w);
    ctx.fillStyle = L.c3; rectGiro(o.x, o.y, a.ang, l, w - 4);
    ctx.fillStyle = L.c2; rectGiro(o.x, o.y, a.ang, l, Math.max(2, w - 8));
    ctx.fillStyle = L.c1; rectGiro(o.x, o.y, a.ang, l, 2);
  }

  // --- 3. Erupciones
  function atqErup(dt, st, e, h, a) {
    if (!a.listo) {
      a.listo = true;
      const E = YG.erup, pts = [];
      for (let i = 0; i < E.n; i++) {
        let x, y, ok, tries = 0;
        do {
          const ang = Math.random() * Math.PI * 2, r = i === 0 ? rnd(0, 14) : rnd(34, 66);
          x = h.x + Math.cos(ang) * r; y = h.y + Math.sin(ang) * r * 0.75;
          ok = pts.every((p) => Math.hypot(p.x - x, (p.y - y) * 1.3) > E.radio * 1.6);
        } while (!ok && ++tries < 12);
        pts.push({ x: Math.round(x), y: Math.round(y) });
      }
      for (const p of pts) st.erup.push({ x: p.x, y: p.y, r: E.radio, t: 0, fase: 0, tic: E.tic });
      snd('fuego', { vol: 0.6 });
    }
    e.cuadroY = a.t < 0.45 ? 5 : 6;
    e.brillo = a.t < 0.45 ? 1 : 0;
    if (a.t >= 0.9) terminaAtaque();
  }
  function pasoErup(dt, st) {
    const E = YG.erup, h = J.heroe;
    for (const c of st.erup) {
      c.t += dt;
      if (c.fase === 0 && c.t >= E.aviso) {                     // revienta
        c.fase = 1; c.t = 0;
        if (enElip(h.x, h.y, c.x, c.y, c.r + 2, c.r * 0.62 + 1)) golpeHeroe(E.dano, c.x, c.y);
        brasas(c.x, c.y, 4, 16, 90);
        humo(c.x, c.y, 4, 4);
        snd('explosion', { vol: 0.5 });
        J.sacude = Math.max(J.sacude, 0.1);
      } else if (c.fase === 1) {
        c.tic -= dt;
        if (c.tic <= 0) { c.tic += E.tic; if (enElip(h.x, h.y, c.x, c.y, c.r, c.r * 0.62)) quemaHeroe(E.ticDano); }
        if (Math.random() < dt * 12) pc(c.x + rnd(-c.r, c.r) * 0.8, c.y + rnd(-c.r, c.r) * 0.4, 0, 0, 0, rnd(12, 26), -20, 0.5, Math.random() < 0.5 ? L.c3 : L.c2, 2);
        if (c.t >= E.arde) c.muerto = true;
      }
    }
    st.erup = st.erup.filter((c) => !c.muerto);
  }
  function pintaErup(st) {
    const E = YG.erup, parp = Math.floor(J.t / 0.1) & 1;
    for (const c of st.erup) {
      const ry = c.r * 0.62;
      if (c.fase === 0) {                                       // aviso: círculo naranja que late y se llena
        const u = c.t / E.aviso;
        ctx.fillStyle = trama(L.c3, u < 0.5 ? 1 : 2, parp); elip(c.x, c.y, c.r, ry);
        ctx.fillStyle = parp ? L.c3 : L.c2; yAro(c.x, c.y, c.r, ry, 1);
        ctx.fillStyle = trama(L.c2, 1, parp); elip(c.x, c.y, c.r * u, ry * u);
      } else {                                                  // suelo ardiendo
        const resta = E.arde - c.t, fade = resta < 0.6;
        ctx.fillStyle = L.c6; elip(c.x, c.y, c.r + 1, ry + 1);
        ctx.fillStyle = fade ? trama(L.c5, 2, parp) : L.c5; elip(c.x, c.y, c.r, ry);
        ctx.fillStyle = trama(L.c4, fade ? 1 : 3, parp); elip(c.x, c.y, c.r - 2, ry - 1);
        ctx.fillStyle = trama(L.c3, 1, !parp); elip(c.x, c.y, c.r * 0.6, ry * 0.6);
      }
    }
  }

  // --- 4. Llamarada
  function atqLlama(dt, st, e, h, a) {
    const C = YG.llama, o = mouth(e);
    if (a.t < C.aviso) {
      e.cuadroY = 4; e.brillo = 1;
      if (a.t < C.bloqueo) a.ang = Math.atan2(h.y - o.y, h.x - o.x);
      a.o = o;
      return;
    }
    if (!a.listo) { a.listo = true; snd('fuego', { vol: 1 }); J.sacude = Math.max(J.sacude, 0.12); }
    e.cuadroY = 6;
    const px = h.x - a.o.x, py = h.y - 4 - a.o.y, d = Math.hypot(px, py);
    let da = Math.atan2(py, px) - a.ang; da -= Math.PI * 2 * Math.round(da / (Math.PI * 2));
    if (!a.pego && a.t < C.aviso + C.dura && d < C.largo + 4 && Math.abs(da) < C.medio + 0.12) { a.pego = true; golpeHeroe(C.dano, a.o.x, a.o.y); }
    if (Math.random() < dt * 40) { const l = Math.random() * C.largo, an = a.ang + rnd(-C.medio, C.medio) * 0.8; brasas(a.o.x + Math.cos(an) * l, a.o.y + Math.sin(an) * l, 4, 1, 30); }
    if (a.t >= C.aviso + C.dura + 0.25) terminaAtaque();
  }
  function conoPuntos(o, ang, largo, medio, k, jit) {
    const pts = [[o.x, o.y]], n = 8;
    for (let i = 0; i <= n; i++) {
      const an = ang - medio + (2 * medio) * i / n;
      const l = largo * k * (jit ? 0.86 + 0.14 * Math.sin(J.t * 30 + i * 2.1) : 1);
      pts.push([o.x + Math.cos(an) * l, o.y + Math.sin(an) * l]);
    }
    return pts;
  }
  function pintaLlama(st, a) {
    const C = YG.llama, o = a.o, parp = Math.floor(J.t / 0.08) & 1;
    if (a.t < C.aviso) {
      const lock = a.t >= C.bloqueo;
      ctx.fillStyle = trama(L.c5, 1, parp); poli(conoPuntos(o, a.ang, C.largo, C.medio, 1, false));
      ctx.fillStyle = lock ? (parp ? L.c4 : L.c3) : L.c5;
      for (const s of [-1, 1]) { const an = a.ang + s * C.medio; for (let i = 2; i < 16; i += 2) ctx.fillRect(Math.round(o.x + Math.cos(an) * i * C.largo / 16 - 1), Math.round(o.y + Math.sin(an) * i * C.largo / 16 - 1), 3, 3); }
      return;
    }
    const u = Math.min(1, (a.t - C.aviso) / 0.1), resta = C.aviso + C.dura - a.t;
    if (resta < 0) { ctx.fillStyle = trama(L.c4, resta < -0.12 ? 1 : 2, parp); poli(conoPuntos(o, a.ang, C.largo, C.medio, 1, true)); return; }
    ctx.fillStyle = L.c5; poli(conoPuntos(o, a.ang, C.largo, C.medio, u, true));
    ctx.fillStyle = L.c4; poli(conoPuntos(o, a.ang, C.largo * 0.92, C.medio * 0.82, u, true));
    ctx.fillStyle = L.c3; poli(conoPuntos(o, a.ang, C.largo * 0.78, C.medio * 0.6, u, true));
    ctx.fillStyle = L.c2; poli(conoPuntos(o, a.ang, C.largo * 0.58, C.medio * 0.4, u, true));
    ctx.fillStyle = L.c1; poli(conoPuntos(o, a.ang, C.largo * 0.34, C.medio * 0.2, u, true));
  }
  const ATQS = { insectos: atqInsectos, chorro: atqChorro, erupciones: atqErup, llamarada: atqLlama };

  // ---------- Meteorito GIGANTE ----------
  function iniciaMeteoro() {
    const st = est(), e = st.e, h = J.heroe;
    st.ia = 'meteoro';
    st.atq = null;
    const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy) || 1;
    st.met = { t: 0, lado: Math.random() < 0.5 ? -1 : 1, hx: e.x, hy: e.y, ax: e.x + dx / d * 44, ay: e.y + dy / d * 30, listo: false, x: 0, y: 0, rx: 0, ry: 0 };
    snd('fuego', { vol: 1 });
  }
  function pasoMeteoroYogo(dt, st, e, h) {
    const M = YG.met, m = st.met;
    if (!m) { st.ia = 'camina'; st.cd = 1.5; return; }
    m.t += dt;
    const T1 = M.aviso, T2 = M.aviso + M.aparece, T3 = T2 + M.cae;
    // Yogo salta atrás (0.4 s), levanta el brazo y ruge hacia arriba
    const sk = Math.min(1, m.t / 0.4);
    e.x = m.hx + (m.ax - m.hx) * ease(sk); e.y = m.hy + (m.ay - m.hy) * ease(sk);
    e.salto = m.t < 0.4 ? Math.round(Math.sin(Math.PI * sk) * 14) : 0;
    e.cuadroY = m.t < 0.5 ? 5 : 6;
    e.brillo = 1;
    if (m.t >= 0.5 && Math.random() < dt * 40) pc(e.x + rnd(-4, 4), e.y - 6, 50, rnd(-14, 14), rnd(-4, 4), rnd(90, 150), 130, rnd(0.6, 1.0), Math.random() < 0.5 ? L.c2 : L.c3, 3);
    // cielo y temblor
    const u = Math.min(1, m.t / T3);
    st.cielo = m.t < T1 ? m.t / T1 * 0.45 : 0.45 + (m.t - T1) / (T3 - T1) * 0.55;
    st.temb = Math.max(st.temb, m.t < 0.3 ? 0 : m.t < T1 ? 0.6 : m.t < T2 ? 1 + (m.t - T1) : 2.5);
    J.sacude = Math.max(J.sacude, 0.05);
    if (m.t >= T1 && !m.listo) {                                // aparece: la sombra se queda donde estás
      m.listo = true;
      m.x = Math.round(h.x); m.y = Math.round(h.y);
      m.rx = Math.round(VW * 0.45); m.ry = Math.round(m.rx * 0.48);   // la sombra ocupa ~90 % del ancho: para salvarse hay que correr a la orilla, esquivar perfecto o teletransportarse
      m.sx = CAM.x + (m.lado > 0 ? VW + 34 : -34); m.sy = CAM.y - 40;
      snd('cae', { vol: 0.8 });
    }
    if (m.t >= T3) impactoMeteoro(m);
  }
  function impactoMeteoro(m) {
    const st = est(), h = J.heroe, M = YG.met;
    st.met = null;
    st.imp = { t: 0, x: m.x, y: m.y, rx: m.rx, ry: m.ry };
    st.flash = 0.35;
    st.temb = 4;
    st.cielo = Math.min(st.cielo, 0.6);
    J.sacude = Math.max(J.sacude, 0.6);
    st.temb = 4;
    snd('explosion', { vol: 1 });
    snd('romper', { vol: 1 });
    vibra([50, 30, 120]);
    // quien está debajo
    if (enElip(h.x, h.y, m.x, m.y, m.rx + 2, m.ry + 1)) golpeFuerte(M.dano * h.vidaMax, m.x, m.y);
    for (const e of J.enemigos) {
      if (e.muerto || e.jefe || !enElip(e.x, e.y, m.x, m.y, m.rx + 4, m.ry + 3)) continue;
      if (e.elite) lastima(e, e.vidaMax * 0.5, 'otro');
      else lastima(e, e.vidaMax * 10 + 1000, 'otro');
    }
    st.cra.push({ x: m.x, y: m.y, rx: Math.round(m.rx * 0.38), ry: Math.round(m.ry * 0.38), t: 0, tic: YG.dom.tic });
    rocasVuelan(m.x, m.y, 30);
    brasas(m.x, m.y, 4, 28, 120);
    humo(m.x, m.y, 2, 16);
    st.ia = 'camina';
    st.cd = 2.2;
    e0().salto = 0;
  }
  const e0 = () => est().e || {};
  function pasoImpacto(dt, st) {
    const im = st.imp;
    if (!im) return;
    im.t += dt;
    if (im.t > 1) st.imp = null;
  }
  function pasoCraters(dt, st) {
    const h = J.heroe;
    for (const c of st.cra) {
      c.t += dt;
      c.tic -= dt;
      if (c.tic <= 0) { c.tic += YG.dom.tic; if (enElip(h.x, h.y, c.x, c.y, c.rx, c.ry)) quemaHeroe(YG.met.ticDano); }
      if (Math.random() < dt * 10) pc(c.x + rnd(-c.rx, c.rx) * 0.8, c.y + rnd(-c.ry, c.ry) * 0.6, 0, 0, 0, rnd(14, 30), -20, 0.6, Math.random() < 0.5 ? L.c3 : L.c2, 2);
      if (c.t >= YG.met.cráter) c.muerto = true;
    }
    st.cra = st.cra.filter((c) => !c.muerto);
  }
  function pintaCrater(st) {
    const parp = Math.floor(J.t / 0.12) & 1;
    for (const c of st.cra) {
      const resta = YG.met.cráter - c.t, fade = resta < 0.8, rx = c.rx, ry = c.ry;
      ctx.fillStyle = L.o; elip(c.x, c.y, rx + 2, ry + 2);
      ctx.fillStyle = L.r3; elip(c.x, c.y, rx + 1, ry + 1);
      ctx.fillStyle = fade ? trama(L.c5, 2, parp) : L.c5; elip(c.x, c.y, rx - 1, ry - 1);
      ctx.fillStyle = fade ? trama(L.c4, 1, parp) : L.c4; elip(c.x, c.y + 1, rx * 0.8, ry * 0.75);
      ctx.fillStyle = fade ? trama(L.c3, 1, !parp) : L.c3; elip(c.x, c.y + 1, rx * 0.55, ry * 0.5);
      ctx.fillStyle = L.c2;
      for (let i = 0; i < 5; i++) { const b = (J.t * 1.7 + i * 0.4) % 1; if (b < 0.5) ctx.fillRect(Math.round(c.x + Math.sin(i * 3.1) * rx * 0.5), Math.round(c.y + Math.cos(i * 2.3) * ry * 0.4 - b * 3), 2, 2); }
    }
  }
  // Sombra del meteorito (suelo)
  function pintaSombraMeteoro(st) {
    const m = st.met;
    if (!m || !m.listo) return;
    const M = YG.met, T1 = M.aviso, T2 = T1 + M.aparece, T3 = T2 + M.cae;
    const k = 0.8 + 0.2 * ease((m.t - T1) / M.aparece), rx = Math.round(m.rx * k), ry = Math.round(m.ry * k), cae = m.t >= T2;
    const per = cae ? 0.06 : 0.12, tic = Math.floor(J.t / per) & 1;
    ctx.fillStyle = trama(L.c6, 3, tic); elip(m.x, m.y, rx, ry);
    ctx.fillStyle = trama(L.o, 1, !tic); elip(m.x, m.y, rx, ry);
    ctx.fillStyle = tic ? L.c3 : L.c5; yAro(m.x, m.y, rx, ry, 3);                // borde rojo que parpadea
    ctx.fillStyle = tic ? L.c5 : L.c4; yAro(m.x, m.y, rx - 3, ry - 3, 1);
    if (cae && tic) { ctx.fillStyle = L.c2; yAro(m.x, m.y, rx - 5, ry - 4, 1); }
  }
  // Roca gigante (encima de todo)
  function pintaRocaMeteoro(st) {
    const m = st.met;
    if (!m || !m.listo) return;
    const M = YG.met, T1 = M.aviso, T3 = T1 + M.aparece + M.cae;
    const u = Math.min(1, (m.t - T1) / (T3 - T1)), pu = u * u;
    const esc = u < 0.55 ? 1 : 2, tam = 140 * esc, R = tam >> 1;       // escala entera: 1x y luego 2x, sin deformar el dibujo
    const tx = m.x, ty = m.y - 30;
    const x = Math.round(m.sx + (tx - m.sx) * pu), y = Math.round(m.sy + (ty - m.sy) * pu);
    const dx = tx - m.sx, dy = ty - m.sy, dl = Math.hypot(dx, dy) || 1, bx = -dx / dl, by = -dy / dl;   // hacia atrás (rastro)
    const sp = ARTE['yogo-meteoro'];
    if (m.f0 == null) m.f0 = (Math.random() * sp.n) | 0;              // cada meteorito empieza girado distinto
    const cu = sp.cuad[(m.f0 + Math.floor(J.t / 0.09)) % sp.n].der;   // la roca da vueltas y la cola se mueve
    ctx.imageSmoothingEnabled = false;
    if (m.lado > 0) {                                                  // viene de la derecha: la cola va arriba a la derecha
      ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1);
      ctx.drawImage(cu, -R, y - R, tam, tam);
      ctx.restore();
    } else ctx.drawImage(cu, x - R, y - R, tam, tam);
    if (Math.random() < 0.9) pc(x + bx * R * rnd(0.7, 1.5), y + by * R * rnd(0.7, 1.5), 0, bx * 24 + rnd(-8, 8), by * 24 + rnd(-8, 8), 0, 0, 0.7, Math.random() < 0.5 ? L.h1 : L.h2, 3);   // rastro de humo
    if (Math.random() < 0.8) {                                         // brasas que se sueltan de la cola
      const lx = -by, ly = bx, d = R * rnd(0.3, 0.9), l = R * rnd(-0.35, 0.35);
      pc(x + bx * d + lx * l, y + by * d + ly * l, 0, bx * rnd(30, 60), by * rnd(30, 60), 0, 0, rnd(0.25, 0.5), Math.random() < 0.5 ? L.c1 : L.c2, esc + 1);
    }
  }

  // Golpe del meteorito (dura lo mismo que antes: 1 s; la onda llega igual de lejos en 0.6 s)
  const IMP_FUEGO = [L.b, L.c1, L.c2, L.c3, L.c4, L.c5];
  function pintaImpacto(im) {
    const t = im.t, parp = Math.floor(J.t / 0.05) & 1;
    if (!im.lob) {                                                     // bultos de la bola de fuego (cada golpe distinto)
      im.lob = [];
      for (let i = 0; i < 7; i++) im.lob.push({ a: (i / 7) * Math.PI * 2 + rnd(-0.3, 0.3), r: rnd(0.5, 0.75), k: rnd(0.45, 0.62), sube: rnd(0.6, 1.3) });
    }
    // 1) destello en el suelo
    if (t < 0.12) { ctx.fillStyle = t < 0.05 ? L.b : trama(L.c1, 2, parp); elip(im.x, im.y, im.rx * 0.6, im.ry * 0.6); }
    // 2) onda de choque: se enfría por escalones de color y se deshace en trama
    const u = Math.min(1, t / 0.6);
    if (u < 1) {
      const rx = Math.round(10 + 150 * u), ry = Math.round(rx * 0.56);
      const ci = u < 0.12 ? 0 : u < 0.3 ? 1 : u < 0.5 ? 2 : u < 0.75 ? 3 : 4, g = u < 0.3 ? 4 : u < 0.6 ? 3 : 2;
      ctx.fillStyle = u < 0.8 ? IMP_FUEGO[ci] : trama(IMP_FUEGO[ci], 2, parp); yAro(im.x, im.y, rx, ry, g);
      ctx.fillStyle = trama(IMP_FUEGO[Math.min(5, ci + 1)], u < 0.5 ? 3 : 1, parp); yAro(im.x, im.y, rx - g, ry - g + 1, 3);
    }
    // 3) anillo de polvo que va detrás de la onda
    if (t > 0.08) {
      const v = (t - 0.08) / 0.92, rx = 14 + 120 * (1 - (1 - v) * (1 - v)), ry = rx * 0.5, niv = v < 0.4 ? 3 : v < 0.75 ? 2 : 1;
      ctx.fillStyle = trama(L.h2, niv, parp); yAro(im.x, im.y + 2, rx, ry, Math.max(2, Math.round(8 * (1 - v))));
      ctx.fillStyle = trama(L.h1, Math.max(1, niv - 1), !parp); yAro(im.x, im.y + 3, rx - 4, ry - 2, 3);
    }
    // 4) humo que sube detrás de la bola (aparece cuando el fuego se apaga)
    const g0 = Math.min(1, t / 0.18), R = 16 + 40 * (1 - (1 - g0) * (1 - g0)), sube = t * 40, cy = im.y - 8 - sube;
    if (t > 0.4) {
      const v = (t - 0.4) / 0.6, niv = v < 0.45 ? 3 : v < 0.8 ? 2 : 1;
      const hx = (l) => im.x + Math.cos(l.a) * R * l.r * 0.95, hy = (l) => cy - 8 - v * 16 + Math.sin(l.a) * R * l.r * 0.55 - l.sube * t * 22;
      ctx.fillStyle = trama(L.h1, niv, parp);                          // bultos de humo con luz arriba a la izquierda
      for (const l of im.lob) elip(hx(l), hy(l), R * l.k * 0.95, R * l.k * 0.8);
      ctx.fillStyle = trama(L.h2, Math.max(1, niv - 1), !parp);
      for (const l of im.lob) elip(hx(l) - R * l.k * 0.25, hy(l) - R * l.k * 0.25, R * l.k * 0.5, R * l.k * 0.4);
    }
    // 5) bola de fuego en capas: cada capa un escalón más fría; con el tiempo todas bajan un escalón
    if (t < 0.86) {                                                   // va algo más lenta que el destello de pantalla para que se vea
      const paso = t < 0.08 ? 0 : t < 0.2 ? 1 : t < 0.34 ? 2 : t < 0.5 ? 3 : t < 0.66 ? 4 : 5;
      const ESC = [1, 0.78, 0.56, 0.34];
      for (let k = 0; k < 4; k++) {
        const ci = paso + 3 - k;
        if (ci > 5) continue;                                          // la capa ya se apagó
        const s = ESC[k], col = IMP_FUEGO[Math.max(0, ci - (t < 0.08 ? 2 : 0))];
        ctx.fillStyle = paso === 5 ? trama(col, t < 0.76 ? 2 : 1, parp) : t > 0.56 && k === 0 ? trama(col, 3, parp) : col;   // al final la bola se deshace en trama
        elip(im.x, cy, R * s, R * s * 0.8);
        for (const l of im.lob) elip(im.x + Math.cos(l.a) * R * s * l.r, cy + Math.sin(l.a) * R * s * l.r * 0.7 - l.sube * t * 20 * s, R * s * l.k, R * s * l.k * 0.85);
      }
    }
  }

  // ---------- Ataúd del Volcán (expansión de dominio) ----------
  function iniciaSena() {
    const st = est();
    st.ia = 'sena'; st.sena = 0; st.atq = null;
    st.cintas.push({ l1: 'EXPANSIÓN', l2: 'DE DOMINIO', t: 0, dur: YG.dom.sena + 0.3, col: L.c2 });
    snd('explosion', { vol: 0.7 });
    J.sacude = Math.max(J.sacude, 0.2);
  }
  function abreDominio() {
    const st = est(), h = J.heroe, R = radioDominio();
    const d = st.dom = { fase: 'abre', a: 0, t: 0, cx: Math.round(h.x), cy: Math.round(h.y - VH * 0.05), R, esperando: false, rocas: [], volc: [], bolas: [], sig: 0.9, tic: YG.dom.tic, flashQ: 0, tex: 0 };
    const base = Math.random() * Math.PI * 2;
    for (let i = 0; i < 3; i++) {
      const a = base + i * Math.PI * 2 / 3, r = R * rnd(0.22, 0.5);
      d.rocas.push({ x: Math.round(d.cx + Math.cos(a) * r), y: Math.round(d.cy + Math.sin(a) * r * 0.8), ini: 1.2 + i * 1.0, dur: 5.8 });
    }
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; d.volc.push({ x: Math.round(d.cx + Math.cos(a) * R * 0.8), y: Math.round(d.cy + Math.sin(a) * R * 0.8), a }); }
    // Yogo se queda dentro del círculo
    const e = st.e;
    if (Math.hypot(e.x - d.cx, e.y - d.cy) > R - 20) { const a = Math.atan2(e.y - d.cy, e.x - d.cx); e.x = d.cx + Math.cos(a) * (R - 24); e.y = d.cy + Math.sin(a) * (R - 24); }
    st.ia = 'camina'; st.cd = 1.5;
    snd('explosion', { vol: 1 });
    J.sacude = Math.max(J.sacude, 0.3);
    for (const f of YOGO.alAbrirDominio) {
      let r = false;
      try { r = f(YOGO.estado()); } catch (_) { r = false; }
      if (r === true) d.esperando = true;
    }
  }
  function radioDominio() { return Math.round(Math.max(150, VW * 0.56)); }

  // --- textura del interior del volcán (se hace una vez: 2 cuadros que parpadean)
  const texDom = { R: 0, c: [null, null], gen: 0 };
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const RGB = {}; for (const k in L) RGB[k] = rgb(L[k]);
  function hash(i, j, s) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 2147483647)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function ruido(x, y, esc, s) {
    const gx = x / esc, gy = y / esc, i = Math.floor(gx), j = Math.floor(gy), fx = gx - i, fy = gy - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function creaTexDominio(R, f) {
    const S = 2 * R + 1, cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const x = cv.getContext('2d'), im = x.createImageData(S, S), d = im.data;
    const put = (i, c) => { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; };
    for (let py = 0; py < S; py++) for (let px = 0; px < S; px++) {
      const dx = px - R, dy = py - R, r = Math.hypot(dx, dy), i = (py * S + px) * 4;
      if (r > R) { put(i, RGB.o); continue; }
      if (r > R - 1.5) { put(i, RGB.c3); continue; }
      if (r > R - 3.5) { put(i, f ? RGB.c4 : RGB.c5); continue; }
      const ang = Math.atan2(dy, dx), rb = R * 0.8 + (ruido(ang * 9, 3, 1, 3) - 0.5) * 22;   // borde de la pared de roca
      if (r > rb) {                                           // pared: roca oscura con vetas
        const k = ruido(ang * 14, r * 0.5, 2.2, 5), h = hash(px, py, 9);
        let c = RGB.o;
        if (r < rb + 2) c = RGB.o;
        else if (k > 0.62 && h < 0.5) c = RGB.r3;
        else if (k > 0.5 && h < 0.2) c = RGB.c6;
        if (r > rb + 2 && r < rb + 5 && hash(px, py, 4) < 0.45 + (f ? 0.15 : 0)) c = RGB.c5;      // brillo de lava en la base
        if (r > rb + 6 && hash(px, py, 6) < 0.025) c = RGB.r2;
        put(i, c); continue;
      }
      // suelo del volcán: roca con ríos de lava
      const n = ruido(px, py, 38, 1) * 0.65 + ruido(px, py, 17, 2) * 0.35, dv = Math.abs(n - 0.5), grosor = 0.03 + (f ? 0.008 : 0);
      let c;
      if (dv < grosor * 0.45) c = hash(px, py, 11 + f) < 0.12 ? RGB.c1 : RGB.c2;
      else if (dv < grosor * 0.9) c = RGB.c3;
      else if (dv < grosor * 1.4) c = RGB.c4;
      else if (dv < grosor * 1.9) c = RGB.c5;
      else {
        const h = hash(px, py, 7);
        c = RGB.c6;
        if (h < 0.1) c = RGB.r3;
        else if (h < 0.115) c = RGB.r2;
        if (ruido(px, py, 9, 8) > 0.72 && h < 0.5) c = RGB.r3;
      }
      put(i, c);
    }
    x.putImageData(im, 0, 0);
    // volcanes del borde
    x.imageSmoothingEnabled = false;
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2, vx = Math.round(R + Math.cos(a) * R * 0.8), vy = Math.round(R + Math.sin(a) * R * 0.8);
      dibujaVolcan(x, vx, vy, f);
    }
    return cv;
  }
  function dibujaVolcan(x, vx, vy, f) {                          // volcancito de lava: 38 de ancho por 28 de alto
    const H = 26;
    for (let i = 0; i < H; i++) {
      const w = 6 + Math.round(i * 0.62), yy = vy - H + i;
      x.fillStyle = L.o; x.fillRect(vx - w - 1, yy, 2 * w + 3, 1);
      x.fillStyle = L.r3; x.fillRect(vx - w, yy, 2 * w + 1, 1);
      x.fillStyle = L.r2; x.fillRect(vx - w, yy, Math.max(1, Math.round(w * 0.45)), 1);
      x.fillStyle = L.c6; x.fillRect(vx + Math.round(w * 0.35), yy, Math.round(w * 0.65) + 1, 1);
    }
    x.fillStyle = L.o; x.fillRect(vx - 8, vy - H - 3, 17, 5);
    x.fillStyle = L.c5; x.fillRect(vx - 7, vy - H - 2, 15, 3);
    x.fillStyle = f ? L.c2 : L.c3; x.fillRect(vx - 5, vy - H - 2, 11, 2);
    x.fillStyle = L.c1; x.fillRect(vx - 2, vy - H - 2, 5, 1);
    x.fillStyle = L.c4; x.fillRect(vx - 1, vy - H, 3, 10);        // lava que baja
    x.fillStyle = L.c3; x.fillRect(vx, vy - H, 1, 12);
  }
  function precalienta() {
    const R = radioDominio();
    if (texDom.R === R && texDom.c[1]) return;
    texDom.R = R; texDom.c = [null, null];
    setTimeout(() => { try { texDom.c[0] = creaTexDominio(R, 0); } catch (_) { /* sin textura */ } }, 30);
    setTimeout(() => { try { texDom.c[1] = creaTexDominio(R, 1); } catch (_) { /* sin textura */ } }, 90);
  }

  function pasoDominio(dt, st) {
    const d = st.dom, h = J.heroe, DM = YG.dom;
    if (!d) return;
    if (d.fase === 'abre') {
      d.a += dt;
      st.temb = Math.max(st.temb, 1.5);
      if (d.a >= DM.abre) d.fase = d.esperando ? 'espera' : 'dentro';
    } else if (d.fase === 'dentro') {
      d.t += dt;
      if (st.e && st.e.muerto) { d.fase = 'cierra'; d.a = 0; }
      // quema del suelo, salvo sobre las rocas frías
      d.tic -= dt;
      if (d.tic <= 0) {
        d.tic += DM.tic;
        d.flashQ = 0.12;
        if (!rocaBajoHeroe(d)) quemaHeroe(DM.ticDano);
      }
      // volcanes: bolas con sombra de aviso
      d.sig -= dt;
      if (d.sig <= 0) {
        d.sig = DM.bolaCada;
        const v = d.volc[(Math.random() * 4) | 0];
        let tx = h.x + rnd(-24, 24), ty = h.y + rnd(-18, 18);
        if (Math.random() < 0.3) { const a = Math.random() * Math.PI * 2, r = Math.random() * d.R * 0.55; tx = d.cx + Math.cos(a) * r; ty = d.cy + Math.sin(a) * r * 0.8; }
        const dd = Math.hypot(tx - d.cx, ty - d.cy), lim = d.R - 20;
        if (dd > lim) { tx = d.cx + (tx - d.cx) / dd * lim; ty = d.cy + (ty - d.cy) / dd * lim; }
        d.bolas.push({ x0: v.x, y0: v.y - 30, x1: Math.round(tx), y1: Math.round(ty), t: 0, dur: 1.0 });
        brasas(v.x, v.y - 30, 0, 8, 60);
        snd('fuego', { vol: 0.4 });
      }
      if (d.t >= DM.dura) { d.fase = 'cierra'; d.a = 0; }
    } else if (d.fase === 'cierra') {
      d.a += dt;
      if (d.a >= DM.cierra) { st.dom = null; return; }
    } else if (d.fase === 'rompe') {
      d.a += dt;
      for (const s of d.vidrios) { s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
      if (d.a >= 1.1) { st.dom = null; return; }
    }
    if (d.flashQ > 0) d.flashQ -= dt;
    // bolas en vuelo
    for (const b of d.bolas) {
      b.t += dt;
      if (b.t >= b.dur && !b.cae) {
        b.cae = true;
        brasas(b.x1, b.y1, 4, 12, 80);
        humo(b.x1, b.y1, 4, 3);
        snd('explosion', { vol: 0.3 });
        J.sacude = Math.max(J.sacude, 0.08);
        if (enElip(h.x, h.y, b.x1, b.y1, 15, 10)) golpeHeroe(YG.dom.bolaDano, b.x1, b.y1);
      }
    }
    d.bolas = d.bolas.filter((b) => !b.cae);
    // humo que sube del suelo
    if (d.fase === 'dentro' && Math.random() < dt * 6) { const a = Math.random() * Math.PI * 2, r = Math.random() * d.R * 0.7; pc(d.cx + Math.cos(a) * r, d.cy + Math.sin(a) * r * 0.8, 0, 0, 0, rnd(12, 26), -3, 1.3, Math.random() < 0.5 ? L.h1 : L.h2, 2); }
    // el héroe y Yogo no pueden salir del círculo
    if (d.fase !== 'cierra' && d.fase !== 'rompe') {
      for (const q of [h, st.e]) {
        if (!q || q.muerto) continue;
        const dx = q.x - d.cx, dy = q.y - d.cy, dd = Math.hypot(dx, dy), lim = d.R - 8;
        if (dd > lim) { q.x = d.cx + dx / dd * lim; q.y = d.cy + dy / dd * lim; }
      }
    }
  }
  function estadoRoca(d, r) {
    const p = (d.t - r.ini) / r.dur;
    return p < 0 ? 0 : p < 0.38 ? 0 : p < 0.78 ? 1 : p < 1 ? 2 : -1;
  }
  function rocaBajoHeroe(d) {
    const h = J.heroe, rx = [13, 11, 8], ry = [8, 7, 5];
    for (const r of d.rocas) { const s = estadoRoca(d, r); if (s >= 0 && enElip(h.x, h.y, r.x, r.y, rx[s], ry[s])) return true; }
    return false;
  }
  function pintaDominioFondo(st) {
    const d = st.dom;
    if (!d) return;
    const tex = texDom.c[Math.floor(J.t / 0.3) & 1] || texDom.c[0] || texDom.c[1];
    if (!tex || tex.width !== 2 * d.R + 1) return;
    const R = d.R;
    if (d.fase === 'rompe') {
      for (const s of d.vidrios) {
        if (s.y > d.cy + 400 || (d.a > 0.6 && (Math.floor(d.a / 0.06) + s.k) & 1)) continue;
        ctx.drawImage(tex, s.sx, s.sy, s.w, s.h, Math.round(s.x), Math.round(s.y), s.w, s.h);
      }
      return;
    }
    let r = R;
    if (d.fase === 'abre') r = Math.max(1, Math.round(R * ease(d.a / YG.dom.abre)));
    else if (d.fase === 'cierra') r = Math.max(1, Math.round(R * (1 - ease(d.a / YG.dom.cierra))));
    if (r >= R) {
      ctx.drawImage(tex, d.cx - R, d.cy - R);
      ctx.fillStyle = L.o;
      const x0 = d.cx - R, y0 = d.cy - R, x1 = d.cx + R + 1, y1 = d.cy + R + 1;
      if (YC.y < y0) ctx.fillRect(YC.x, YC.y, VW, y0 - YC.y);
      if (YC.y + VH > y1) ctx.fillRect(YC.x, y1, VW, YC.y + VH - y1);
      const ya = Math.max(YC.y, y0), yb = Math.min(YC.y + VH, y1);
      if (YC.x < x0) ctx.fillRect(YC.x, ya, x0 - YC.x, yb - ya);
      if (YC.x + VW > x1) ctx.fillRect(x1, ya, YC.x + VW - x1, yb - ya);
    } else {
      for (let dy = -r; dy <= r; dy++) {
        const yy = d.cy + dy;
        if (yy < YC.y || yy > YC.y + VH) continue;
        const w = Math.min(R, Math.round(Math.sqrt(r * r - dy * dy)));
        ctx.drawImage(tex, R - w, R + dy, 2 * w + 1, 1, d.cx - w, yy, 2 * w + 1, 1);
      }
      ctx.fillStyle = L.c3; yAro(d.cx, d.cy, r, r, 1);
    }
  }
  function pintaDominioSuelo(st) {                               // rocas frías y sombras de las bolas (sobre el interior)
    const d = st.dom;
    if (!d || d.fase === 'abre' || d.fase === 'rompe') return;
    const sp = ARTE['yogo-roca-fria'], parp = Math.floor(J.t / 0.1) & 1;
    if (d.fase !== 'cierra') {
      for (const r of d.rocas) {
        const s = estadoRoca(d, r);
        if (s < 0) continue;
        const hundiendo = s === 2 && parp;
        if (hundiendo) continue;
        if (sp) ctx.drawImage(sp.cuad[s].der, r.x - 12, r.y - 8 + (s === 1 ? 1 : s === 2 ? 3 : 0));
        if (J.heroe && enElip(J.heroe.x, J.heroe.y, r.x, r.y, [13, 11, 8][s], [8, 7, 5][s])) { ctx.fillStyle = L.b; ctx.fillRect(r.x - 1, r.y - 12, 3, 1); ctx.fillRect(r.x, r.y - 13, 1, 3); }
      }
    }
    for (const b of d.bolas) {                                   // sombra de aviso donde va a caer
      const u = Math.min(1, b.t / b.dur), rx = Math.round(5 + 10 * u), ry = Math.round(rx * 0.65);
      ctx.fillStyle = trama(L.o, 2, parp); elip(b.x1, b.y1, rx, ry);
      ctx.fillStyle = parp ? L.c4 : L.c5; yAro(b.x1, b.y1, rx, ry, 1);
    }
  }
  function pintaBolas(st) {
    const d = st.dom;
    if (!d) return;
    const sp = ARTE['yogo-bola'];
    for (const b of d.bolas) {
      const u = Math.min(1, b.t / b.dur), x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u - Math.sin(Math.PI * u) * 70;
      if (sp) ctx.drawImage(sp.cuad[Math.floor(J.t / 0.1) & 1].der, Math.round(x) - 6, Math.round(y) - 6);
      else { ctx.fillStyle = L.c3; elip(x, y, 5, 5); }
    }
  }

  // ---------- Muerte ----------
  function muereYogo(e) {
    const st = est();
    st.muerte = { t: 0, x: Math.round(e.x), y: Math.round(e.y), mira: e.mira, px: 0 };
    st.ia = 'muere'; st.atq = null; st.met = null; st.stun = 0; st.pend.length = 0; st.cielo = 0; st.ent = null;
    if (st.dom && st.dom.fase !== 'rompe') { st.dom.fase = 'cierra'; st.dom.a = 0; }
    for (const q of J.enemigos) if (q.insecto && !q.muerto) { q.muerto = true; brasas(q.x, q.y, 6, 4, 30); }
    snd('explosion', { vol: 1 });
    snd('romper', { vol: 1 });
    J.sacude = Math.max(J.sacude, 0.6);
    st.temb = 3;
    vibra([60, 40, 140]);
    brasas(e.x, e.y - 42, 40, 40, 130);
    humo(e.x, e.y - 40, 40, 10);
    st.cintas.push({ l1: '¡YOGO', l2: 'EXORCIZADO!', t: -0.5, dur: 3.2, col: L.c1, y: 0.32 });
    const mx = st.muerte.x, my = st.muerte.y, JJ = J;
    setTimeout(() => { if (J === JJ) piezaEvolucion(mx, my); }, 700);
  }
  AL_MORIR.push((e) => { if (e.yogo) muereYogo(e); });
  // Pieza de evolución de la ulti: con Itadori, un dedo de Sukuna (o una Esfera si ya tiene los 3). Con Goyo será un fragmento.
  function piezaEvolucion(x, y) {
    if (!J) return null;
    const e = Y && Y.e;
    if (x === undefined) x = e ? e.x : J.heroe.x;
    if (y === undefined) y = e ? e.y : J.heroe.y;
    return sueltaObjeto(J.dedos && J.dedos.n >= 3 ? 'esfera' : 'dedo', x, y - 6);
  }
  function pasoMuerte(dt, st) {
    const m = st.muerte;
    if (!m) return;
    m.t += dt;
    if (m.t < 1.3 && Math.random() < dt * 30) { brasas(m.x + rnd(-8, 8), m.y - rnd(30, 52), 20, 1, 70); if (Math.random() < 0.3) humo(m.x, m.y - 40, 30, 1); }
    if (m.t >= 2.2) st.muerte = null;
  }
  function pintaMuerte(st) {
    const m = st.muerte, sp = ARTE.yogo;
    if (!m || !sp) return;
    if (m.t > 1.5 && (Math.floor(m.t / 0.05) & 1)) return;      // se apaga parpadeando
    const c = m.t < 0.5 ? 8 : 9, cu = sp.cuad[c], im = m.mira > 0 ? cu.der : cu.izq;
    const t = m.t < 0.5 ? Math.round(rnd(-1, 1)) : 0;
    ctx.drawImage(im, m.x - (sp.w >> 1) + t, m.y - sp.h + 1);
  }

  // ---------- pruebas y apariciones ----------
  function sueltaYogo() {
    if (!J || J.estado !== 'jugando') return null;
    const st = est();
    if (yogoVivo()) return st.e;
    iniciaEntrada(true);
    return st.e;
  }
  function yogoVida(frac) {
    const st = est();
    if (!yogoVivo()) return false;
    const e = st.e;
    e.vida = Math.max(1, e.vidaMax * frac);
    const hs = [[0.66, 'm66', 'meteorito'], [0.5, 'at', 'ataud'], [0.33, 'm33', 'meteorito']];
    const cruz = hs.filter((q) => frac <= q[0] && !st.hecho[q[1]]);
    for (const q of cruz) st.hecho[q[1]] = true;
    if (cruz.length) st.pend.push(cruz[cruz.length - 1][2]);    // solo el más cercano: así se prueba un efecto a la vez
    return true;
  }
  function yogoAtaque(nombre) {
    const st = est();
    if (!yogoVivo() || st.ia === 'entra' || st.ia === 'muere') return false;
    if (st.ia !== 'camina') return false;
    if (st.dom && nombre !== 'ataud') return false;
    st.pend.length = 0;
    if (nombre === 'ataud' && st.dom) return false;
    if (['insectos', 'chorro', 'erupciones', 'llamarada', 'meteorito', 'ataud'].indexOf(nombre) < 0) return false;
    empieza(nombre);
    return true;
  }
  // Para el choque de dominios
  function rompeDominio(sinVidrios) {                            // sinVidrios: el choque ya enseñó su propio vidrio; el Ataúd desaparece de golpe
    const st = est(), d = st.dom;
    if (!d || d.fase === 'rompe') return false;
    if (sinVidrios) { st.dom = null; snd('romper', { vol: 0.6 }); J.sacude = Math.max(J.sacude, 0.3); return true; }
    const tex = texDom.c[0] || texDom.c[1];
    d.fase = 'rompe'; d.a = 0; d.vidrios = [];
    const S = 24, R = d.R;
    for (let sy = 0; sy < 2 * R; sy += S) for (let sx = 0; sx < 2 * R; sx += S) {
      if (Math.hypot(sx + S / 2 - R, sy + S / 2 - R) > R) continue;
      const w = Math.min(S, 2 * R + 1 - sx), h = Math.min(S, 2 * R + 1 - sy);
      d.vidrios.push({ sx, sy, w, h, x: d.cx - R + sx, y: d.cy - R + sy, vx: rnd(-25, 25), vy: rnd(-60, -10), k: (sx / S + sy / S) | 0 });
    }
    if (!tex) d.vidrios = [];
    snd('romper', { vol: 1 });
    J.sacude = Math.max(J.sacude, 0.4);
    return true;
  }
  function reanudaDominio() {
    const d = est().dom;
    if (!d || !d.esperando) return false;
    d.esperando = false;
    if (d.fase === 'espera') d.fase = 'dentro';
    return true;
  }
  function aturde(seg, extraDano) {
    const st = est();
    if (!yogoVivo()) return false;
    st.stun = seg; st.extra = extraDano || 0;
    st.atq = null; st.met = null; st.cielo = 0;
    if (st.ia === 'ataque' || st.ia === 'meteoro' || st.ia === 'sena') st.ia = 'camina';
    st.e.atur = seg;
    return true;
  }

  // ---------- ciclo ----------
  function actualiza(dt) {
    const st = est();
    st.temb = 0;
    st.quemaFx = Math.max(0, st.quemaFx - dt);
    if (st.flash > 0) st.flash -= dt;
    if (!st.met && st.cielo > 0) st.cielo = Math.max(0, st.cielo - dt * 3);
    if (!st.ya && J.t >= YG.aparece && J.estado === 'jugando') iniciaEntrada(false);
    if (st.ent) actualizaEntrada(dt);
    if (yogoVivo()) pasoYogo(dt);
    pasoInsectos(dt);
    pasoErup(dt, st);
    pasoCraters(dt, st);
    pasoImpacto(dt, st);
    pasoDominio(dt, st);
    pasoMuerte(dt, st);
    for (const c of st.cintas) c.t += dt;
    st.cintas = st.cintas.filter((c) => c.t < c.dur);
    for (const p of st.part) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt;
      if (p.z < 0) { p.z = 0; p.vz *= -0.3; p.vx *= 0.6; p.vy *= 0.6; }
    }
    st.part = st.part.filter((p) => p.t < p.vida);
    J.temblor = st.temb;
  }
  window.actualizaYogo = actualiza;
  window.yogoDano = yogoDano;
  window.yogoFactorAparece = yogoFactorAparece;
  window.piezaEvolucion = piezaEvolucion;
  window.sueltaYogo = sueltaYogo; window.yogoVida = yogoVida; window.yogoAtaque = yogoAtaque;

  // ---------- dibujo del jefe ----------
  function pintaYogo(e) {
    const st = Y, sp = e.sp, im0 = sp.cuad[e.cuadroY | 0] || sp.cuad[0];
    const blanco = e.golpe > 0, im = e.mira > 0 ? (blanco ? im0.derB : im0.der) : (blanco ? im0.izqB : im0.izq);
    const x = e.px - (sp.w >> 1), y = e.py - sp.h + 1 - (e.salto || 0);
    if (e.sube < 1) {                                           // saliendo del charco
      const vh = Math.max(1, Math.round(sp.h * e.sube));
      ctx.drawImage(im, 0, 0, sp.w, vh, x, e.py - vh + 1, sp.w, vh);
      return;
    }
    if (st && st.furia) {                                       // fase furiosa: contorno de fuego que late
      const col = Math.floor(J.t / 0.1) & 1 ? L.c3 : L.c4, sil = silueta(im, col);
      ctx.drawImage(sil, x - 1, y); ctx.drawImage(sil, x + 1, y); ctx.drawImage(sil, x, y - 1);
    }
    ctx.drawImage(im, x, y);
    if (e.brillo > 0.05) {                                      // el cráter brilla
      const cx = x + (sp.w >> 1), cy = y + 10, k = e.brillo;
      ctx.fillStyle = trama(L.c1, 2, Math.floor(J.t / 0.06) & 1); elip(cx, cy - 1, 8 + 2 * k, 4 + k);
      ctx.fillStyle = L.c1; ctx.fillRect(cx - 2, cy - 3, 5, 2);
      if (Math.random() < 0.5) brasas(cx, e.py, sp.h, 1, 40);
    }
  }

  // ---------- capas ----------
  CAPAS.fondo.push((cx, cy) => {
    YC = { x: cx, y: cy };
    if (!J || !Y || Y.J !== J) return;
    pintaDominioFondo(Y);
  });
  CAPAS.suelo.push((cx, cy) => {
    if (!J || !Y || Y.J !== J) return;
    const st = Y;
    pintaCharco(st);
    pintaCrater(st);
    pintaErup(st);
    pintaDominioSuelo(st);
    pintaSombraMeteoro(st);
    if (st.ia === 'ataque' && st.atq) {
      if (st.atq.tipo === 'chorro' && st.atq.o) pintaChorro(st, st.atq);
      else if (st.atq.tipo === 'llamarada' && st.atq.o) pintaLlama(st, st.atq);
    }
  });
  CAPAS.encima.push((cx, cy) => {
    if (!J || !Y || Y.J !== J) return;
    const st = Y;
    pintaMuerte(st);
    pintaRocaMeteoro(st);
    pintaBolas(st);
    if (st.imp) pintaImpacto(st.imp);                            // golpe del meteorito: destello, onda, polvo, bola de fuego y humo
    for (const p of st.part) {                                  // chispas, rocas y humo
      const x = Math.round(p.x), y = Math.round(p.y - p.z), fin = p.vida - p.t < 0.15;
      if (fin && (Math.floor(p.t / 0.04) & 1)) continue;
      ctx.fillStyle = p.col;
      ctx.fillRect(x, y, p.tam, p.tam);
    }
  });
  CAPAS.interfaz.push(() => {
    if (!J || !Y || Y.J !== J) return;
    const st = Y, W2 = VW, H2 = VH;
    // cielo rojo oscuro (tramado)
    if (st.cielo > 0.02) {
      const par = Math.floor(J.t / 0.12) & 1;
      ctx.fillStyle = trama(L.c5, st.cielo > 0.5 ? 2 : 1, st.cielo > 0.7 ? par : 0); ctx.fillRect(0, 0, W2, H2);
      if (st.cielo > 0.5) { ctx.fillStyle = trama(L.c6, 1, 1); ctx.fillRect(0, 0, W2, H2); }
    }
    // calor del Ataúd
    if (st.dom && st.dom.flashQ > 0) { ctx.fillStyle = trama(L.c4, 1, 0); ctx.fillRect(0, 0, W2, H2); }
    if (st.quemaFx > 0) { ctx.fillStyle = trama(L.c5, 1, 1); ctx.fillRect(0, 0, W2, H2); }
    // destello blanco del impacto: se desvanece con tramado
    if (st.flash > 0) {
      const f = st.flash / 0.35;
      ctx.fillStyle = f > 0.8 ? L.b : trama(L.b, f > 0.55 ? 3 : f > 0.3 ? 2 : 1, 0);
      ctx.fillRect(0, 0, W2, H2);
    }
    // cintas
    for (const c of st.cintas) {
      if (c.t < 0) continue;
      const dos = !!c.l2, bh = dos ? 44 : 28, y0 = Math.round(H2 * (c.y || 0.26));
      const k = Math.min(1, c.t / 0.12) * Math.min(1, (c.dur - c.t) / 0.2), h2 = Math.round(bh * k);
      if (h2 < 2) continue;
      ctx.fillStyle = L.o; ctx.fillRect(0, y0 - (h2 >> 1), W2, h2);
      ctx.fillStyle = L.c4; ctx.fillRect(0, y0 - (h2 >> 1), W2, 2); ctx.fillRect(0, y0 + (h2 >> 1) - 2, W2, 2);
      ctx.fillStyle = L.c2; ctx.fillRect(0, y0 - (h2 >> 1) + 2, W2, 1); ctx.fillRect(0, y0 + (h2 >> 1) - 3, W2, 1);
      if (k >= 1) {
        const col = Math.floor(c.t / 0.1) & 1 ? c.col : L.c1;
        if (dos) { texto(c.l1, W2 >> 1, y0 - 19, col, 16); texto(c.l2, W2 >> 1, y0 + 1, col, 16); }
        else texto(c.l1, W2 >> 1, y0 - 7, col, 16);
      }
    }
  });

  // ---------- lo que ve el resto ----------
  const YOGO = {
    alAbrirDominio: [],                                         // funciones f(estado) al abrir el Ataúd; si alguna devuelve true, el Ataúd espera
    rompeDominio, aturde, reanudaDominio, piezaEvolucion,
    suelta: sueltaYogo, vida: yogoVida, ataque: yogoAtaque,
    get vivo() { return yogoVivo(); },
    get e() { return Y && Y.J === J ? Y.e : null; },
    estado() {
      const st = est(), d = st.dom;
      return { e: st.e, ia: st.ia, furia: st.furia, aturdido: st.stun > 0,
        dominio: d ? { fase: d.fase, cx: d.cx, cy: d.cy, R: d.R, t: d.t, esperando: d.esperando } : null };
    },
  };
  window.YOGO = YOGO;
  Object.assign(GANCHOS_PRUEBA, { sueltaYogo, yogoVida, yogoAtaque, YOGO });
})();
