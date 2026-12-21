'use strict';
/* Goyo, el segundo personaje (etapa A): Azul y Rojo (básico), teletransporte, Infinito y sus cartas.
   Todos los números están en GY. Funciones que llaman los demás archivos:
     esGoyo(), goyoInicia() (paneles.js: empieza), actualizaGoyo(dt) (reglas.js), goyoTele() (reglas.js: esquiva),
     goyoPuedeGolpear(e, dt) (reglas.js: golpe por contacto), goyoCartaBasico(forzar) / goyoCartaInfinito() (cartas.js),
     pintaGoyo(hx, hy) / pintaGoyoBoton(bx, by) / goyoFracBoton() (dibujo.js), goyoUlti() (controles.js; vacío hasta la etapa C).
   Estado de la partida: J.pj ('itadori' | 'goyo') y J.gy. */

const GY = {
  vida: 80,
  // Azul y Rojo
  espera: 1.6, alcance: 130, radioMonton: 40, separa: 60,
  poseApunta: 0.25, poseBrillo: 0.15,                      // pose 0 y luego pose 1; el Azul sale cuando empieza la 1
  azulDur: 0.8, azulFps: 12, radioJala: 46, vJala: 70, danoAzul: 2, ticAzul: 0.2,
  rojoSale: 0.5, rojoVel: 280, manoX: 10, manoY: 12, danoRojo: 18, radioRojo: 30, empuje: 170, empujeT: 0.16, estallaDur: 0.32,
  // técnicas reversas (evolución)
  revDur: 1.0, revLargo: 100, revAntes: 40, revPega: 26, revDano: 3, revTic: 0.2, rayoSale: 0.75, rayoDur: 0.25, rayoGrueso: 6, rayoSinMonton: 170,
  revRadio: 56, revMas: 1.6, revEmpuje: 260, revEmpujeT: 0.2,
  // teletransporte
  teleDist: 45, teleInv: 0.15, telePose: 0.08, cargas: 2, teleRec: 1.2, sombraDur: 0.4,
  // Infinito
  frenoN: 5, frenoRadio: 24, frenoVel: 0.15, frenoGolpe: 4, frenoVelRoto: 0.575, frenoGolpeRoto: 2, golpeBase: 0.6,
  bloqueosSeguidos: 3, agrietaDur: [8, 5, 3], sinGolpeReinicia: 6, fuerteFrac: 0.25, invBloqueo: 0.4, ondaDur: 0.25, destelloDur: 0.3,
};
const NOMBRES_GOYO_FUENTE = { azul: 'Azul', rojo: 'Rojo' };
Object.assign(NOMBRES_FUENTE, NOMBRES_GOYO_FUENTE);

registraArte('goyo', 10, 1, false);                         // 21x30, mismo orden que heroe.png
registraArte('goyo-poses', 6, 1, false);                    // 33x30, el cuerpo empieza en x=5
registraArte('goyo-azul', 4, 1);                            // 18x18
registraArte('goyo-rojo', 4, 1);                            // 18x18
registraArte('goyo-rojo-estalla', 4, 1);                    // 32x32
registraArte('goyo-azul-reverso', 4, 1);                    // 32x32

// ---------- personaje elegido ----------
let PJ_ELEGIDO = 'itadori';
try { const v = localStorage.getItem('as-personaje'); if (v === 'goyo' || v === 'itadori') PJ_ELEGIDO = v; } catch (_) { /* sin guardado */ }
function eligePersonaje(id) {
  PJ_ELEGIDO = id === 'goyo' ? 'goyo' : 'itadori';
  try { localStorage.setItem('as-personaje', PJ_ELEGIDO); } catch (_) { /* nada */ }
}
const esGoyo = () => !!J && J.pj === 'goyo';

function nuevoGy() {
  return {
    reloj: 0.8, niv: 0, aim: null, pares: [], rayos: [],
    cargas: GY.cargas, rec: 0, tele: null, llega: 0, sombras: [],
    bloq: 0, agriet: 0, sinGolpe: 0, flash: 0, destello: 0, ondas: [], infMas: 0, frenados: [],
    vidaPrev: 0, sacudePrev: 0, nFx: 0,
  };
}
// Se llama al empezar con Goyo, antes de aplicaTienda (la tienda suma sobre 80).
function goyoInicia() {
  const h = J.heroe;
  h.vidaMax = GY.vida; h.vida = GY.vida;
  J.gy = nuevoGy();
  J.gy.vidaPrev = h.vida;
}
function goyoUlti() { /* etapa C */ }

// Números según las cartas tomadas (niv 0 a 5; 6 = evolucionado).
function gyP() {
  const n = J.gy.niv;
  return {
    danoRojo: GY.danoRojo * (n >= 1 ? 1.5 : 1), escRojo: n >= 1 ? 1.25 : 1,
    radioJala: n >= 2 ? 64 : GY.radioJala, vJala: n >= 2 ? 110 : GY.vJala, escAzul: n >= 2 ? 1.4 : 1,
    radioExp: n >= 3 ? 44 : GY.radioRojo, escExp: n >= 3 ? 1.4 : n >= 1 ? 1.2 : 1,
    espera: n >= 4 ? 1.15 : GY.espera, dos: n >= 5, evo: n >= 6,
  };
}

// ---------- ayudas ----------
const gyBlanco = (e) => !e.muerto && !e.rompible && !e.propio && !e.altar && !e.yogo;
const gyPecho = () => ({ x: J.heroe.x, y: J.heroe.y - PECHO });
function gyMano() {
  const h = J.heroe, mira = J.gy.aim ? J.gy.aim.mira : h.mira;
  return { x: h.x + mira * GY.manoX, y: h.y - GY.manoY };
}
// Los montones más grandes cerca: entre los enemigos a ≤ alcance, el punto con más enemigos a ≤ 40 px.
function goyoMontones(cuantos) {
  const o = gyPecho(), todos = J.enemigos.filter(gyBlanco), lista = [];
  for (const c of todos) {
    const cy = centroY(c);
    if (Math.hypot(c.x - o.x, cy - o.y) > GY.alcance) continue;
    let n = 0;
    for (const e of todos) if (Math.hypot(e.x - c.x, centroY(e) - cy) <= GY.radioMonton) n++;
    lista.push({ x: c.x, y: cy, n, d: Math.hypot(c.x - o.x, cy - o.y) });
  }
  lista.sort((a, b) => b.n - a.n || a.d - b.d);
  const sal = [];
  for (const m of lista) {
    if (sal.every((s) => Math.hypot(s.x - m.x, s.y - m.y) >= GY.separa)) sal.push(m);
    if (sal.length >= cuantos) break;
  }
  return sal;
}

// ---------- básico: Azul y Rojo ----------
function nuevoPar(m, P) {
  return { t: 0, x: m.x, y: m.y, P, azul: false, ta: 0, tic: 0, durAzul: GY.azulDur, rojo: null, rojoHecho: false, expl: null, fin: false,
    pegados: [], rayoHecho: false, S: null, E: null, u: null };
}
function goyoBasico(dt) {
  const g = J.gy, h = J.heroe;
  if (g.aim) { g.aim.t += dt; if (g.aim.t >= GY.poseApunta + GY.poseBrillo) g.aim = null; }
  g.reloj -= dt;
  if (g.reloj <= 0) {
    const P = gyP(), ms = goyoMontones(P.dos ? 2 : 1);
    if (ms.length) {
      g.reloj = P.espera * J.arma.ritmo / J.ritmoHab;      // «Ritmo» de las cartas de números lo acelera
      const dx = ms[0].x - h.x, mira = Math.abs(dx) < 2 ? h.mira : dx > 0 ? 1 : -1;
      g.aim = { t: 0, mira };
      h.mira = mira;
      for (const m of ms) g.pares.push(nuevoPar(m, P));
    } else g.reloj = 0.12;
  }
  for (const p of g.pares) actualizaPar(p, dt);
  g.pares = g.pares.filter((p) => !p.fin);
}

function actualizaPar(p, dt) {
  p.t += dt;
  if (!p.azul) {
    if (p.t < GY.poseApunta) return;
    p.azul = true; p.ta = 0;
    if (p.P.evo) preparaReverso(p);
    SONIDO.toca('fuego', { vol: 0.5, tono: 1.4 });
  } else p.ta += dt;
  if (p.P.evo) azulReverso(p, dt); else azulNormal(p, dt);
  if (p.expl) { p.expl.t += dt; if (p.expl.t >= GY.estallaDur) p.fin = true; }
}

function azulNormal(p, dt) {
  const P = p.P, h = J.heroe;
  if (!p.expl && p.ta < p.durAzul) {                         // jala y lastima
    const R = P.radioJala;
    p.tic -= dt;
    const pega = p.tic <= 0;
    if (pega) p.tic += GY.ticAzul;
    for (const e of J.enemigos) {
      if (!gyBlanco(e)) continue;
      const cy = centroY(e), dx = p.x - e.x, dy = p.y - cy, d = Math.hypot(dx, dy);
      if (d > R) continue;
      if (d > 1) {
        const v = P.vJala * (0.4 + 0.6 * d / R) * (e.elite ? 0.3 : 1) * dt, k = Math.min(d, v) / d;
        e.x += dx * k; e.y += dy * k;
      }
      if (pega) lastima(e, GY.danoAzul, 'azul');
    }
  }
  if (!p.rojo && !p.rojoHecho && p.ta >= GY.rojoSale) {      // sale el Rojo de la mano
    const m = gyMano();
    p.rojo = { x: m.x, y: m.y };
    p.durAzul = Math.max(p.durAzul, p.ta + Math.hypot(p.x - m.x, p.y - m.y) / GY.rojoVel + 0.02);   // el Azul espera a que llegue el Rojo
    SONIDO.toca('fuego', { vol: 0.5, tono: 0.8 });
  }
  if (p.rojo) {
    const dx = p.x - p.rojo.x, dy = p.y - p.rojo.y, d = Math.hypot(dx, dy), paso = GY.rojoVel * dt;
    if (d <= paso) {
      p.rojo = null; p.rojoHecho = true;
      p.expl = { t: 0 };
      gyExplota(p.x, p.y, P.radioExp, P.danoRojo, null, GY.empuje, GY.empujeT);
    } else { p.rojo.x += dx / d * paso; p.rojo.y += dy / d * paso; }
  }
}

// Daño y empuje del Rojo en un punto. dir: dirección fija del empuje (si no, hacia afuera).
function gyExplota(x, y, rad, dano, dir, fuerza, tEmp) {
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const dx = e.x - x, dy = centroY(e) - y, m = Math.hypot(dx, dy);
    if (m > rad) continue;
    let ux, uy;
    if (dir) { ux = dir.x; uy = dir.y; } else if (m > 0.001) { ux = dx / m; uy = dy / m; } else { const a = Math.random() * Math.PI * 2; ux = Math.cos(a); uy = Math.sin(a); }
    golpea(e, ux, uy, dano, fuerza, tEmp, 'rojo');
  }
  chispa(x, y, '#ff3b4e', 10);
  chispa(x, y, '#fff3e6', 6);
  polvo({ vx: 0, vy: 1, x, y }, 3);
  J.sacude = Math.max(J.sacude, 0.1);
  SONIDO.toca('explosion', { vol: 0.5 });
  vibra(15);
}

// Azul reverso: viaja en línea recta cruzando el montón y arrastra a los que toca; el rayo rojo sale después.
function preparaReverso(p) {
  const o = gyPecho();
  let ux = p.x - o.x, uy = p.y - o.y;
  const m = Math.hypot(ux, uy);
  if (m < 1) { ux = J.heroe.mira; uy = 0; } else { ux /= m; uy /= m; }
  p.u = { x: ux, y: uy };
  p.S = { x: p.x - ux * GY.revAntes, y: p.y - uy * GY.revAntes };
  p.E = { x: p.S.x + ux * GY.revLargo, y: p.S.y + uy * GY.revLargo };
  p.x = p.S.x; p.y = p.S.y;
}
function azulReverso(p, dt) {
  const P = p.P;
  if (!p.expl && p.ta < GY.revDur) {
    const k = Math.min(1, p.ta / GY.revDur);
    p.x = p.S.x + (p.E.x - p.S.x) * k; p.y = p.S.y + (p.E.y - p.S.y) * k;
    for (const e of J.enemigos) {                            // los que toca se pegan a su posición
      if (!gyBlanco(e) || p.pegados.some((q) => q.e === e)) continue;
      const dx = e.x - p.x, dy = centroY(e) - p.y;
      if (Math.hypot(dx, dy) <= GY.revPega) p.pegados.push({ e, ox: dx * 0.5, oy: dy * 0.5 });
    }
    p.pegados = p.pegados.filter((q) => !q.e.muerto);
    for (const q of p.pegados) {
      q.e.x = p.x + q.ox; q.e.y = p.y + q.oy + q.e.sp.h * 0.45;
      q.e.empuje = Math.max(q.e.empuje || 0, 0.06); q.e.ex = 0; q.e.ey = 0;
    }
    p.tic -= dt;
    while (p.tic <= 0) { p.tic += GY.revTic; for (const q of p.pegados) lastima(q.e, GY.revDano, 'azul'); }
  } else if (p.pegados.length) p.pegados = [];               // al final los suelta juntos
  if (!p.rayoHecho && p.ta >= GY.rayoSale) {                 // el rayo rojo desde la mano hasta el final del recorrido
    p.rayoHecho = true;
    p.ray = { t: 0 };
    const m = gyMano(), E = p.E;
    const sx = E.x - m.x, sy = E.y - m.y, L2 = sx * sx + sy * sy || 1;
    for (const e of J.enemigos) {
      if (e.muerto) continue;
      const px = e.x - m.x, py = centroY(e) - m.y, k = Math.max(0, Math.min(1, (px * sx + py * sy) / L2));
      if (Math.hypot(px - sx * k, py - sy * k) <= GY.rayoGrueso / 2 + e.radio * 0.6) lastima(e, P.danoRojo, 'rojo');
    }
    SONIDO.toca('fuego', { vol: 0.6, tono: 0.7 });
  }
  if (p.ray) {
    p.ray.t += dt;
    if (p.ray.t >= GY.rayoDur) {
      p.ray = null;
      p.expl = { t: 0, rev: true };
      p.pegados = [];
      gyExplota(p.E.x, p.E.y, GY.revRadio, P.danoRojo * GY.revMas, p.u, GY.revEmpuje, GY.revEmpujeT);
    }
  }
}

// ---------- teletransporte ----------
function goyoTele() {
  if (!J || J.estado !== 'jugando' || !J.gy) return false;
  if (typeof choqueBloquea === 'function' && choqueBloquea()) return false;
  const g = J.gy, h = J.heroe;
  if (g.cargas < 1 || g.tele) return false;
  const dir = direccion(), m = Math.hypot(dir.x, dir.y);
  let dx = h.ux, dy = h.uy;
  if (m > 0.001) { dx = dir.x / m; dy = dir.y / m; }
  g.cargas -= 1;
  if (g.rec <= 0) g.rec = 0.0001;
  g.tele = { t: 0, dx, dy };
  if (Math.abs(dx) >= 0.15) h.mira = dx > 0 ? 1 : -1;
  h.intocable = Math.max(h.intocable, GY.teleInv);
  g.aim = null;
  return true;
}
function goyoActualizaTele(dt) {
  const g = J.gy, h = J.heroe;
  if (g.cargas < GY.cargas) { g.rec += dt; if (g.rec >= GY.teleRec) { g.cargas += 1; g.rec = g.cargas < GY.cargas ? 0.0001 : 0; } } else g.rec = 0;
  if (g.llega > 0) g.llega -= dt;
  if (g.tele) {
    g.tele.t += dt;
    if (g.tele.t >= GY.telePose) {
      const s = goyoSprite(Math.round(h.x), Math.round(h.y));                 // la sombra: pose 4 en el origen
      g.sombras.push({ im: s.im, x: s.x, y: s.y, t: 0 });
      chispa(h.x, h.y - 12, '#7ee8ff', 5);
      h.x += g.tele.dx * GY.teleDist; h.y += g.tele.dy * GY.teleDist;
      chispa(h.x, h.y - 12, '#bff4ff', 5);
      g.tele = null; g.llega = GY.telePose;
    }
  }
  for (const s of g.sombras) s.t += dt;
  g.sombras = g.sombras.filter((s) => s.t < GY.sombraDur);
}
function goyoFracBoton() {
  const g = J.gy;
  if (!g) return 1;
  if (g.cargas >= 1) return 1;
  return Math.max(0, Math.min(1, g.rec / GY.teleRec));
}
// Dos puntitos bajo el botón de esquivar (lleno = carga lista).
function pintaGoyoBoton(bx, by) {
  const g = J.gy;
  if (!g) return;
  const cx = bx + 14, y = by + 28 + 2;
  for (let i = 0; i < GY.cargas; i++) {
    const x = cx - 7 + i * 8;
    ctx.fillStyle = COLOR.oscuro; ctx.fillRect(x - 1, y - 1, 5, 5);
    ctx.fillStyle = i < g.cargas ? '#7ee8ff' : '#4a4660'; ctx.fillRect(x, y, 3, 3);
  }
}

// ---------- Infinito ----------
function gyAgrieta(nuevo) {
  const g = J.gy;
  g.agriet = GY.agrietaDur[Math.min(g.infMas, GY.agrietaDur.length - 1)];
  g.bloq = 0;
  void nuevo;
}
function goyoInfinito(dt) {
  const g = J.gy, h = J.heroe;
  const cayo = g.vidaPrev - h.vida;
  if (cayo > 0.01 && h.inv >= 0.599) {                      // llegó un golpe (los golpes ponen h.inv = 0.6; la quemada no)
    g.sinGolpe = 0;
    if (g.agriet <= 0 && cayo >= GY.fuerteFrac * h.vidaMax) { gyAgrieta(); g.flash = 0.6; }                 // golpe de jefe: agrieta y pasa
    else if (g.agriet <= 0) {                                                                                  // bloqueo
      h.vida = g.vidaPrev; h.inv = GY.invBloqueo;
      J.sacude = g.sacudePrev;
      if (J.golpesFx.length > g.nFx) J.golpesFx.length = g.nFx;
      g.bloq += 1;
      g.ondas.push({ t: 0, sem: Math.floor(Math.random() * 7) });
      SONIDO.toca('boton', { vol: 0.5, tono: 2.2, varia: 0 });
      if (g.bloq >= GY.bloqueosSeguidos) gyAgrieta();
    } else g.flash = 0.6;
  } else g.sinGolpe += dt;
  if (g.agriet > 0) {
    g.agriet -= dt;
    if (g.agriet <= 0) { g.agriet = 0; g.bloq = 0; g.destello = GY.destelloDur; }
  } else if (g.sinGolpe >= GY.sinGolpeReinicia) g.bloq = 0;
  if (g.flash > 0) g.flash -= dt;
  if (g.destello > 0) g.destello -= dt;
  for (const o of g.ondas) o.t += dt;
  g.ondas = g.ondas.filter((o) => o.t < GY.ondaDur);
  g.vidaPrev = h.vida; g.sacudePrev = J.sacude; g.nFx = J.golpesFx.length;
}
// Freno: los 5 más cercanos a ≤ 24 px van lentos y golpean más despacio (reglas.js lee e.frenoV y e.frenoK).
function goyoFreno() {
  const g = J.gy, o = gyPecho(), roto = g.agriet > 0;
  for (const e of g.frenados) { e.frenoV = 1; e.frenoK = 1; }
  const cerca = [];
  for (const e of J.enemigos) {
    if (e.muerto || e.rompible || e.propio || e.altar) continue;
    const d = Math.hypot(e.x - o.x, centroY(e) - o.y);
    if (d <= GY.frenoRadio) cerca.push([d, e]);
  }
  cerca.sort((a, b) => a[0] - b[0]);
  g.frenados = cerca.slice(0, GY.frenoN).map((c) => c[1]);
  for (const e of g.frenados) { e.frenoV = roto ? GY.frenoVelRoto : GY.frenoVel; e.frenoK = roto ? GY.frenoGolpeRoto : GY.frenoGolpe; }
}
// reglas.js: ¿puede este enemigo en contacto lastimar ya? Los frenados esperan (golpeBase × (K - 1)); si se queda pegado, llega.
function goyoPuedeGolpear(e, dt) {
  if (!esGoyo() || !(e.frenoK > 1)) return true;
  if (J.t - (e.gyContUlt || -9) > 0.12) e.gyCont = 0;
  e.gyContUlt = J.t;
  e.gyCont = (e.gyCont || 0) + dt;
  if (e.gyCont < GY.golpeBase * (e.frenoK - 1)) return false;
  const h = J.heroe;
  if (h.inv <= 0 && h.intocable <= 0) e.gyCont = 0;
  return true;
}

// ---------- el ciclo de Goyo (reglas.js, junto a actualizaYogo) ----------
function actualizaGoyo(dt) {
  if (!esGoyo() || !J.gy) return;
  goyoBasico(dt);
  goyoActualizaTele(dt);
  goyoFreno();
  goyoInfinito(dt);
}

// ---------- cartas ----------
const CARTAS_GOYO = [
  { nombre: 'Rojo más fuerte', texto: 'El Rojo pega 50 % más y se ve más grande', icono: 'mejora-fuerza' },
  { nombre: 'Azul jala más', texto: 'El Azul jala desde más lejos y con más fuerza', icono: 'mejora-alcance' },
  { nombre: 'Rojo más grande', texto: 'La explosión del Rojo abarca más', icono: 'mejora-remate' },
  { nombre: 'Más seguido', texto: 'Lanzas Azul y Rojo más seguido', icono: 'mejora-rapido' },
  { nombre: 'Dos montones', texto: 'Lanzas dos pares a la vez, a los dos montones más grandes', icono: 'mejora-ulti' },
];
function goyoEvoluciona() {
  if (!J || !J.gy || J.gy.niv >= 6) return false;
  J.gy.niv = 6; J.nivelBasico = 6;
  SONIDO.toca('explosion', { vol: 1 });
  J.sacude = Math.max(J.sacude, 0.3);
  vibra([40, 30, 80]);
  letreroEvolucion();
  return true;
}
function goyoCartaBasico(forzar) {
  const g = J.gy;
  if (g.niv > 5 || !(forzar || Math.random() < PROB_BASICO)) return null;
  if (g.niv === 5) {
    return { tipo: 'evo', nombre: '¡EVOLUCIÓN!', texto: 'Técnicas reversas: el Azul arrastra al montón y el Rojo es un rayo', etiqueta: 'EVOLUCIÓN',
      icono: 'goyo-azul', tira: false, aplica: () => { goyoEvoluciona(); } };
  }
  const c = CARTAS_GOYO[g.niv];
  return { tipo: 'basico', nombre: c.nombre, texto: c.texto, etiqueta: 'BÁSICO', icono: c.icono, tira: false,
    aplica: (j) => { j.gy.niv += 1; j.nivelBasico = j.gy.niv + 1; } };
}
function goyoCartaInfinito() {
  const g = J.gy;
  if (!g || g.infMas >= 2) return null;
  return { tipo: 'mejora', nombre: 'Infinito más fuerte', texto: 'Si se agrieta, se arregla en ' + GY.agrietaDur[g.infMas + 1] + ' s', etiqueta: 'INFINITO',
    icono: 'mejora-aguante', tira: false, cuenta: (g.infMas + 1) + '/2', aplica: (j) => { j.gy.infMas += 1; } };
}

// ---------- dibujo ----------
// Qué se pinta de Goyo ahora: caminar/reposo, pose de apuntar o de teletransporte. Devuelve { im, imB, x, y }.
function goyoSprite(hx, hy) {
  const h = J.heroe, g = J.gy;
  let pose = -1, mira = h.mira;
  if (g.tele) { pose = 4; if (Math.abs(g.tele.dx) >= 0.15) mira = g.tele.dx > 0 ? 1 : -1; }
  else if (g.llega > 0) pose = 5;
  else if (g.aim) { pose = g.aim.t < GY.poseApunta ? 0 : 1; mira = g.aim.mira; }
  if (pose >= 0) {
    const sp = ARTE['goyo-poses'], cu = sp.cuad[pose];
    return { im: mira > 0 ? cu.der : cu.izq, imB: mira > 0 ? cu.derB : cu.izqB, x: hx - 10 - (mira > 0 ? 5 : 7), y: hy - sp.h + 1 };
  }
  const sp = ARTE.goyo, cu = sp.cuad[h.cuadro];
  return { im: mira > 0 ? cu.der : cu.izq, imB: mira > 0 ? cu.derB : cu.izqB, x: hx - (sp.w >> 1), y: hy - sp.h + 1 };
}
function pintaGoyo(hx, hy) {
  const g = J.gy, h = J.heroe, s = goyoSprite(hx, hy);
  const blanco = g.flash > 0 && (g.flash > 0.6 - GOLPE_FX.blanco || Math.floor(g.flash / 0.07) % 2 === 1);
  let x = s.x, y = s.y;
  if (g.flash > 0.6 - GOLPE_FX.empuje) { x += Math.round((h.golpeUx || 0) * GOLPE_FX.px); y += Math.round((h.golpeUy || 0) * GOLPE_FX.px); }
  ctx.drawImage(blanco ? s.imB : s.im, x, y);
}

const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
const SOMBRAS = new WeakMap();                              // cuadro -> etapas del tramado (sin transparencias a medias)
function sombraEtapa(im, etapa) {
  let lista = SOMBRAS.get(im);
  if (!lista) {
    const base = document.createElement('canvas');
    base.width = im.width; base.height = im.height;
    const b = base.getContext('2d');
    b.drawImage(im, 0, 0);
    b.globalCompositeOperation = 'source-in';
    b.fillStyle = '#3ea6ff';
    b.fillRect(0, 0, base.width, base.height);
    lista = [base];
    SOMBRAS.set(im, lista);
  }
  while (lista.length <= etapa) {
    const k = lista.length, c = document.createElement('canvas');
    c.width = im.width; c.height = im.height;
    const x = c.getContext('2d');
    x.drawImage(lista[0], 0, 0);
    for (let py = 0; py < c.height; py++) for (let px = 0; px < c.width; px++) if (BAYER[py & 3][px & 3] < k * 2) x.clearRect(px, py, 1, 1);
    lista.push(c);
  }
  return lista[etapa];
}
CAPAS.suelo.push(() => {
  if (!esGoyo() || !J.gy) return;
  for (const s of J.gy.sombras) {
    const etapa = Math.min(7, Math.floor(s.t / GY.sombraDur * 8));
    ctx.drawImage(sombraEtapa(s.im, etapa), s.x, s.y);
  }
});

function gyEscala(sp, im, x, y, esc) {                      // centrado en (x, y); sin suavizado, tamaño redondeado
  const w = Math.round(sp.w * esc), h = Math.round(sp.h * esc);
  ctx.drawImage(im, Math.round(x) - (w >> 1), Math.round(y) - (h >> 1), w, h);
}
function pintaRemolino(x, y, R) {
  const ph = (J.t * 2) % 1;
  for (let a = 0; a < 4; a++) {
    const th0 = a * Math.PI / 2 + J.t * 3;
    for (let j = 0; j < 6; j++) {
      const s = (j + ph) / 6, r = R * (1 - s) + 2, th = th0 + s * 2.6;
      ctx.fillStyle = (a + j) & 1 ? '#7ee8ff' : '#3ea6ff';
      ctx.fillRect(Math.round(x + Math.cos(th) * r), Math.round(y + Math.sin(th) * r * 0.8), 1, 1);
    }
  }
}
function pintaRayo(x0, y0, x1, y1) {
  const dx = x1 - x0, dy = y1 - y0, horiz = Math.abs(dx) >= Math.abs(dy), n = Math.max(1, Math.ceil(horiz ? Math.abs(dx) : Math.abs(dy)));
  const alt = Math.floor(J.t * 30) % 2;                      // parpadeo cada 2 cuadros: se cambian los dos rojos
  const c1 = alt ? '#ff3b4e' : '#c8142f', c2 = alt ? '#c8142f' : '#ff3b4e';
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + dx * i / n), y = Math.round(y0 + dy * i / n);
    if (horiz) {
      ctx.fillStyle = c1; ctx.fillRect(x, y - 3, 1, 6);
      ctx.fillStyle = c2; ctx.fillRect(x, y - 2, 1, 4);
      ctx.fillStyle = '#fff3e6'; ctx.fillRect(x, y - 1, 1, 2);
    } else {
      ctx.fillStyle = c1; ctx.fillRect(x - 3, y, 6, 1);
      ctx.fillStyle = c2; ctx.fillRect(x - 2, y, 4, 1);
      ctx.fillStyle = '#fff3e6'; ctx.fillRect(x - 1, y, 2, 1);
    }
  }
}
CAPAS.encima.push(() => {
  if (!esGoyo() || !J.gy) return;
  for (const p of J.gy.pares) {
    const P = p.P;
    if (p.azul && !p.expl) {
      if (P.evo) {
        if (p.ta < GY.revDur) { const sp = ARTE['goyo-azul-reverso']; ctx.drawImage(sp.cuad[Math.floor(p.ta * GY.azulFps) % sp.n].der, Math.round(p.x) - (sp.w >> 1), Math.round(p.y) - (sp.h >> 1)); }
      } else if (p.ta < p.durAzul) {
        const sp = ARTE['goyo-azul'];
        gyEscala(sp, sp.cuad[Math.floor(p.ta * GY.azulFps) % sp.n].der, p.x, p.y, P.escAzul);
        pintaRemolino(p.x, p.y, P.radioJala);
      }
    }
    if (p.rojo) { const sp = ARTE['goyo-rojo']; gyEscala(sp, sp.cuad[Math.floor(J.t / 0.06) % sp.n].der, p.rojo.x, p.rojo.y, P.escRojo); }
    if (p.ray) { const m = gyMano(); pintaRayo(m.x, m.y, p.E.x, p.E.y); }
    if (p.expl) {
      const sp = ARTE['goyo-rojo-estalla'], k = Math.min(sp.n - 1, Math.floor(p.expl.t / (GY.estallaDur / sp.n)));
      gyEscala(sp, sp.cuad[k].der, p.expl.rev ? p.E.x : p.x, p.expl.rev ? p.E.y : p.y, p.expl.rev ? 2 : P.escExp);
    }
  }
});

// Infinito: ondita al bloquear, grietas y destello al repararse (encima de Goyo).
const GRIETAS = [[[-9, -27], [-7, -24], [-8, -21], [-5, -18]], [[10, -25], [8, -22], [10, -19]], [[-11, -10], [-8, -8], [-9, -5], [-6, -3]], [[9, -9], [11, -6], [8, -4]]];
function gyLinea(x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}
CAPAS.heroeFrente.push((hx, hy) => {
  if (!esGoyo() || !J.gy) return;
  const g = J.gy, cy = hy - 15;
  for (const o of g.ondas) {                                // arco roto de pixeles sueltos
    const r = 14 + 7 * o.t / GY.ondaDur;
    for (let i = 0; i < 48; i++) {
      const pedazo = Math.floor(i / 4);
      if ((pedazo * 5 + o.sem) % 3 === 0) continue;
      const a = i / 48 * Math.PI * 2;
      ctx.fillStyle = i & 1 ? '#bff4ff' : '#7ee8ff';
      ctx.fillRect(Math.round(hx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 1.1), 1, 1);
    }
  }
  if (g.agriet > 0 && J.t % 0.6 < 0.5) {                     // grietas blancas, parpadean
    ctx.fillStyle = '#ffffff';
    for (const c of GRIETAS) for (let i = 0; i < c.length - 1; i++) gyLinea(hx + c[i][0], hy + c[i][1], hx + c[i + 1][0], hy + c[i + 1][1]);
  }
  if (g.destello > 0) {                                     // destello de pixeles celestes
    const k = 1 - g.destello / GY.destelloDur;
    for (let i = 0; i < 20; i++) {
      const a = i * 2.399, r = 6 + k * (14 + (i % 4) * 3);
      ctx.fillStyle = i & 1 ? '#bff4ff' : '#7ee8ff';
      ctx.fillRect(Math.round(hx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 1.1), 1, 1);
    }
  }
});

// ---------- ganchos de prueba ----------
Object.assign(GANCHOS_PRUEBA, {
  goyoYa() { eligePersonaje('goyo'); panel.hidden = true; empieza(); },
  goyoBasico(n) { if (!esGoyo()) return false; J.gy.niv = Math.max(0, Math.min(6, n)); J.nivelBasico = J.gy.niv + 1; return true; },
  goyoInfinito(estado) {
    if (!esGoyo()) return false;
    const g = J.gy;
    if (estado === 'agrietado') { g.agriet = GY.agrietaDur[Math.min(g.infMas, 2)]; g.bloq = 0; } else { g.agriet = 0; g.bloq = 0; }
    return true;
  },
  GY,
});
