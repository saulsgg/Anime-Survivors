'use strict';
/* Goyo, el segundo personaje (etapa A): Rojo y Azul (básico) y su evolución, teletransporte, Infinito y sus cartas.
   Todos los números están en GY. Funciones que llaman los demás archivos:
     esGoyo(), goyoInicia() (paneles.js: empieza), actualizaGoyo(dt) (reglas.js), goyoTele() (reglas.js: esquiva),
     goyoPuedeGolpear(e, dt) (reglas.js: golpe por contacto), goyoCartaBasico(forzar) / goyoCartaInfinito() (cartas.js),
     pintaGoyo(hx, hy) / pintaGoyoBoton(bx, by) / goyoFracBoton() (dibujo.js), goyoUlti() (controles.js; vacío hasta la etapa C).
   Estado de la partida: J.pj ('itadori' | 'goyo') y J.gy. */

const GY = {
  vida: 80,
  // Rojo (básico) y Azul (se desbloquea; solo junta)
  espera: 1.8, espera3: 1.5, espera4: 1.2, alcance: 85, radioMonton: 40, separa: 60,
  poseApunta: 0.25, poseBrillo: 0.15,                      // pose 0 y luego pose 1; el Azul sale cuando empieza la 1
  azulDur: 0.8, azulFps: 12, rojoFps: 13, radioJala: 46, vJala: 70,
  rojoSale: 0.5, rojoVel: 280, manoX: 10, manoY: 12, danoRojo: 18, danoRojo1: 22, radioRojo: 30, radioRojo4: 44, empuje: 170, empujeT: 0.16, estallaDur: 0.32,
  // solo dibujo: gesto del básico, vuelo del Azul desde la palma y explosión que se alcanza a ver
  gestoAzul: 0.4, gestoCola: 0.3, azulVuela: 0.12, estallaVer: 0.45, pasoCamina: 5, herido: 0.18,
  // evolución: Azul máximo (orbita a Goyo, jala y hace poco daño) y Rojo máximo
  maxVuelta: 2.1, maxOrbita: 52, maxAplasta: 0.8, maxEsc: 0.375, maxRemolino: 34, maxRadioJala: 60, maxVJala: 70, maxFreno: 0.3,
  maxRadioDano: 24, maxDano: 3, maxTic: 0.2,
  maxEspera: 1.6, maxGesto: 0.45, maxRojoVel: 420, maxRojoTam: 2, maxRojoDano: 44, maxRojoRadio: 56, maxEstalla: 0.625, maxSacude: 0.2,
  // teletransporte
  teleDist: 50, teleInv: 0.15, telePose: 0.08, cargas: 1, teleRec: 2.5, sombraDur: 0.4,
  // Infinito
  frenoN: 5, frenoRadio: 24, frenoVel: 0.15, frenoGolpe: 4, frenoVelRoto: 0.575, frenoGolpeRoto: 2, golpeBase: 0.6,
  // Púrpura (estrella)
  cargaJunta: 1.2, ventanaPerfecta: 0.12, ventanaPerfectaEvo: 0.2, cargaMax: 2.5, cargaCancela: 0.2,
  purArriba: 26, purArribaEvo: 36, purPoseSuelta: 0.45,
  purDano: 400, purDebilDano: 0.5, purDebilTam: 0.7, purPerfDano: 1.5, purPerfTam: 1.3,
  purAlcance: 220, purSale: 24, purVel: 360, purRadio: 16, purFps: 12,
  purRecarga: 25, purRecargaPerf: 20, purMira: 220, purMiraPaso: 4,
  purZanja: 10, purZanjaDur: 4, purZanjaFade: 0.8,
  purTemblor: 0.8, purTemblorT: 0.25, purTemblorEvo: 2.2, purTemblorEvoT: 0.4,
  purPerfectos: 5, purEvoTam: 2, purEvoDano: 2, purEvoAlcance: 300, purEvoRecarga: 35, purEvoRecargaPerf: 30,
  purEvoZanjaDano: 20, purEvoZanjaTic: 0.25,
  selloAncho: 1.35, selloRecarga: 0.8, selloRebote: 0.5,
  bloqueosSeguidos: 3, agrietaDur: [8, 5, 3], sinGolpeReinicia: 6, fuerteFrac: 0.25, invBloqueo: 0.4, ondaDur: 0.25, destelloDur: 0.3,
};
const NOMBRES_GOYO_FUENTE = { rojo: 'Rojo', rojomax: 'Rojo máximo', azulmax: 'Azul máximo', purpura: 'Púrpura' };
Object.assign(NOMBRES_FUENTE, NOMBRES_GOYO_FUENTE);

// Movimientos de Goyo: tiras de cuadros de 72x62 (goyo-hojas.js). patada y golpe todavía no se usan.
for (const m of ['quieto', 'camina', 'quieto-espalda', 'camina-espalda', 'rojo', 'azul', 'purpura-carga', 'purpura-suelta', 'dominio', 'tele', 'herido']) {
  registraArte('goyo-m-' + m, GOYO_MOVS[m].n, 1, false);
}
for (const t of ['', '-16', '-22']) { registraArte('goyo-azul' + t, 12, 1); registraArte('goyo-rojo' + t, 12, 1); }   // 30x30; las chicas, para las manos
registraArte('goyo-rojo-estalla', 10, 1);                   // 184x184: siempre se achica
registraArte('goyo-purpura', 12, 1);                        // 150x150: tamaño de la evolucionada; la normal va a la mitad
registraArte('goyo-azul-max', 12, 1);                       // 132x132 (Azul gigante de goyo-movs.js y Azul máximo de la evolución)
registraArte('boton-purpura', 2, 1);                                // 30x30: 0 lista, 1 gris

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
    reloj: 0.8, niv: 0, aim: null, pares: [], max: null,
    cargas: GY.cargas, rec: 0, tele: null, llega: 0, sombras: [],
    bloq: 0, agriet: 0, sinGolpe: 0, flash: 0, destello: 0, ondas: [], infMas: 0, frenados: [],
    vidaPrev: 0, sacudePrev: 0, nFx: 0,
    pRec: 0, pRecTot: GY.purRecarga, carga: null, tiros: [], zanjas: [], perfectos: 0, purEvo: false, sellos: [], textos: [], sueltaT: 0, sueltaMira: 1, gesto: null, dist: 0, paso: 0, espalda: false, tembT: 0, tembV: 0, tembOn: false, zTic: 0,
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

// Números según las cartas tomadas (niv 0 a 4; 5 = evolucionado).
function gyP() {
  const n = J.gy.niv;
  return {
    danoRojo: n >= 1 ? GY.danoRojo1 : GY.danoRojo,
    azul: n >= 2, radioJala: GY.radioJala, vJala: GY.vJala,
    espera: n >= 4 ? GY.espera4 : n >= 3 ? GY.espera3 : GY.espera,
    radioExp: n >= 4 ? GY.radioRojo4 : GY.radioRojo, escExp: n >= 4 ? 1.4 : 1,
    vel: GY.rojoVel, tam: 1, fuente: 'rojo', evo: n >= 5,
  };
}
// El Rojo de la evolución.
const gyPMax = () => ({ danoRojo: GY.maxRojoDano, radioExp: GY.maxRojoRadio, vel: GY.maxRojoVel, tam: GY.maxRojoTam, fuente: 'rojomax', evo: true });

// ---------- ayudas ----------
const gyBlanco = (e) => !e.muerto && !e.rompible && !e.propio && !e.altar && !e.yogo;
const gyPecho = () => ({ x: J.heroe.x, y: J.heroe.y - PECHO });
function gyMano() {
  const h = J.heroe, mira = J.gy.aim ? J.gy.aim.mira : h.mira;
  return { x: h.x + mira * GY.manoX, y: h.y - GY.manoY };
}
// Los montones más grandes cerca: entre los enemigos a ≤ alcance, el punto con más enemigos a ≤ 40 px.
function goyoMontones(cuantos, alcance = GY.alcance) {
  const o = gyPecho(), todos = J.enemigos.filter(gyBlanco), lista = [];
  for (const c of todos) {
    const cy = centroY(c);
    if (Math.hypot(c.x - o.x, cy - o.y) > alcance) continue;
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

// ---------- básico: Rojo (y Azul desde la tercera mejora) ----------
// A quién se le puede disparar: monstruos, élites y jefes (Yogo incluido).
const gyTiro = (e) => !e.muerto && !e.rompible && !e.altar && (!e.propio || e.yogo);
function gyCercano(alcance) {
  const o = gyPecho();
  let mejor = null, md = alcance;
  for (const e of J.enemigos) {
    if (!gyTiro(e)) continue;
    const d = Math.hypot(e.x - o.x, centroY(e) - o.y);
    if (d <= md) { md = d; mejor = e; }
  }
  return mejor;
}
// Dónde pega el Rojo: con Azul, en el montón más grande (ahí junta); sin Azul, en el enemigo más cercano (y lo sigue).
function gyObjetivo(P) {
  if (P.azul) { const m = goyoMontones(1)[0]; if (m) return { x: m.x, y: m.y, e: null }; }
  const e = gyCercano(GY.alcance);
  return e ? { x: e.x, y: centroY(e), e } : null;
}
function nuevoPar(m, P) {
  return { t: 0, x: m.x, y: m.y, e: m.e, P, azul: false, ta: 0, durAzul: GY.azulDur, rojo: null, rojoHecho: false, expl: null, fin: false };
}
function goyoBasico(dt) {
  const g = J.gy, h = J.heroe, P = gyP();
  if (g.aim) { g.aim.t += dt; if (g.aim.t >= GY.poseApunta + GY.poseBrillo) g.aim = null; }
  if (!g.carga) g.reloj -= dt;                               // cargando la Púrpura no lanza disparos nuevos
  if (P.evo) goyoMaximos(dt);
  else {
    if (g.gesto && g.gesto.max) g.gesto = null;              // (modo prueba: se bajó de la evolución)
    if (!g.carga && g.reloj <= 0) {
      const m = gyObjetivo(P);
      if (m) {
        g.reloj = P.espera * J.arma.ritmo / J.ritmoHab;      // «Ritmo» de las cartas de números lo acelera
        const dx = m.x - h.x, mira = Math.abs(dx) < 2 ? h.mira : dx > 0 ? 1 : -1;
        g.aim = { t: 0, mira };
        h.mira = mira;
        const par = nuevoPar(m, P);
        g.pares.push(par);
        // gesto (solo dibujo): sin Azul, solo el del Rojo; con Azul, palma con el Azul y luego dedo con el Rojo (sale en tSale)
        g.gesto = { t: 0, mira, p: par, azul: P.azul, tSale: P.azul ? GY.poseApunta + GY.rojoSale : gySoloSale() };
        g.espalda = false;
      } else g.reloj = 0.12;
    }
    if (g.gesto) { g.gesto.t += dt; if (g.gesto.t >= g.gesto.tSale + GY.gestoCola) g.gesto = null; }
  }
  for (const p of g.pares) actualizaPar(p, dt);
  g.pares = g.pares.filter((p) => !p.fin);
}
const gySoloSale = () => 3 * GOYO_MOVS.rojo.ms / 1000;       // sin Azul, el Rojo sale cuando el brazo llega al frente (cuadro 3)

function actualizaPar(p, dt) {
  p.t += dt;
  if (p.e && !p.rojoHecho) {                                 // sigue a su blanco mientras viva
    if (p.e.muerto) p.e = null; else { p.x = p.e.x; p.y = centroY(p.e); }
  }
  if (p.P.azul) {
    if (!p.azul) {
      if (p.t < GY.poseApunta) return;
      p.azul = true; p.ta = 0;
      p.palma = gyPalma();                                   // de dónde se ve salir el Azul
      SONIDO.toca('fuego', { vol: 0.5, tono: 1.4 });
    } else p.ta += dt;
    azulJunta(p, dt);
    if (!p.rojo && !p.rojoHecho && p.ta >= GY.rojoSale) gyLanzaRojo(p);
  } else if (!p.P.evo && !p.rojo && !p.rojoHecho && p.t >= gySoloSale()) gyLanzaRojo(p);
  gyVuelaRojo(p, dt);
  if (p.expl) { p.expl.t += dt; if (p.expl.t >= GY.estallaVer) p.fin = true; }
}

// El Azul no lastima: solo junta.
function azulJunta(p, dt) {
  const P = p.P;
  if (p.expl || p.ta >= p.durAzul) return;
  for (const e of J.enemigos) {
    if (!gyBlanco(e)) continue;
    const cy = centroY(e), dx = p.x - e.x, dy = p.y - cy, d = Math.hypot(dx, dy);
    if (d > P.radioJala || d <= 1) continue;
    const v = P.vJala * (0.4 + 0.6 * d / P.radioJala) * (e.elite ? 0.3 : 1) * dt, k = Math.min(d, v) / d;
    e.x += dx * k; e.y += dy * k;
  }
}
function gyLanzaRojo(p) {                                    // sale el Rojo del dedo
  const m = gyMano();
  // ox, oy: lo que hay del arranque lógico al dedo dibujado; se desvanece durante el vuelo (solo dibujo)
  const v = gyDedo(gyMiraTiro());
  p.rojo = { x: m.x, y: m.y, ox: v.x - m.x, oy: v.y - m.y, d0: Math.hypot(p.x - m.x, p.y - m.y) || 1 };
  p.durAzul = Math.max(p.durAzul, p.ta + Math.hypot(p.x - m.x, p.y - m.y) / p.P.vel + 0.02);   // el Azul espera a que llegue el Rojo
  SONIDO.toca('fuego', { vol: 0.5, tono: 0.8 });
}
function gyVuelaRojo(p, dt) {
  if (!p.rojo) return;
  const P = p.P, dx = p.x - p.rojo.x, dy = p.y - p.rojo.y, d = Math.hypot(dx, dy), paso = P.vel * dt;
  if (d > paso) { p.rojo.x += dx / d * paso; p.rojo.y += dy / d * paso; return; }
  p.rojo = null; p.rojoHecho = true; p.e = null;
  p.expl = { t: 0 };
  gyExplota(p.x, p.y, P.radioExp, P.danoRojo, GY.empuje, GY.empujeT, P.fuente);
  if (P.evo) {                                               // Rojo máximo: temblor chico y trueno más grave
    J.sacude = Math.max(J.sacude, GY.maxSacude);
    SONIDO.toca('explosion', { vol: 0.5, tono: 0.7 });
  }
}

// Daño y empuje del Rojo en un punto (empuja hacia afuera).
function gyExplota(x, y, rad, dano, fuerza, tEmp, fuente) {
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const dx = e.x - x, dy = centroY(e) - y, m = Math.hypot(dx, dy);
    if (m > rad) continue;
    let ux, uy;
    if (m > 0.001) { ux = dx / m; uy = dy / m; } else { const a = Math.random() * Math.PI * 2; ux = Math.cos(a); uy = Math.sin(a); }
    golpea(e, ux, uy, dano, fuerza, tEmp, fuente);
  }
  chispa(x, y, '#ff3b4e', 10);
  chispa(x, y, '#fff3e6', 6);
  polvo({ vx: 0, vy: 1, x, y }, 3);
  J.sacude = Math.max(J.sacude, 0.1);
  SONIDO.toca('explosion', { vol: 0.5 });
  vibra(15);
}

// ---------- evolución: Azul máximo y Rojo máximo ----------
// La vuelta (2.1 s) no coincide con el disparo (1.6 s) a propósito: así cada Rojo sale hacia un lado distinto.
function gyOrbita(ang) {                                     // dónde está la bola: alrededor del pecho, un poco aplastada
  const o = gyPecho();
  return { x: o.x + Math.cos(ang) * GY.maxOrbita, y: o.y + Math.sin(ang) * GY.maxOrbita * GY.maxAplasta };
}
// Hacia dónde va el Rojo máximo: a la bola si hay monstruos junto a ella; si no, al más cercano; si no hay nadie, a nada.
function gyObjetivoMax(b) {
  for (const e of J.enemigos) if (gyTiro(e) && Math.hypot(e.x - b.x, centroY(e) - b.y) <= GY.maxRadioJala) return { x: b.x, y: b.y, e: null };
  const e = gyCercano(GY.alcance);
  return e ? { x: e.x, y: centroY(e), e } : null;
}
const gyLado = (x) => (Math.abs(x - J.heroe.x) < 2 ? J.heroe.mira : x > J.heroe.x ? 1 : -1);
function goyoAzulMaximo(dt) {
  const g = J.gy, M = g.max || (g.max = { ang: -Math.PI / 2, x: 0, y: 0, t: 0, tic: 0 });
  M.t += dt;
  M.ang = (M.ang + dt * Math.PI * 2 / GY.maxVuelta) % (Math.PI * 2);
  Object.assign(M, gyOrbita(M.ang));
  M.tic -= dt;
  const pega = M.tic <= 0;
  if (pega) M.tic += GY.maxTic;
  for (const e of J.enemigos) {
    if (!gyBlanco(e)) continue;
    const dx = M.x - e.x, dy = M.y - centroY(e), d = Math.hypot(dx, dy);
    if (d > GY.maxRadioJala) continue;
    if (d > 1) {
      const v = GY.maxVJala * (0.4 + 0.6 * d / GY.maxRadioJala) * (e.elite || e.jefe ? GY.maxFreno : 1) * dt, k = Math.min(d, v) / d;
      e.x += dx * k; e.y += dy * k;
    }
    if (pega && d <= GY.maxRadioDano) lastima(e, GY.maxDano, 'azulmax');
  }
  return M;
}
function goyoMaximos(dt) {
  const g = J.gy, h = J.heroe, M = goyoAzulMaximo(dt);
  if (g.gesto && !g.gesto.max) g.gesto = null;
  // Goyo guía con la mano: empieza el gesto un poco antes del disparo
  if (!g.carga && !g.tele && g.reloj <= GY.maxGesto && !(g.gesto && !g.gesto.disparado) && gyObjetivoMax(M)) {
    g.gesto = { max: true, t: 0, mira: gyLado(M.x), tSale: GY.maxGesto, disparado: false, fijo: false };
    g.espalda = false;
  }
  if (!g.carga && g.reloj <= 0) {
    const m = gyObjetivoMax(M);
    if (m) {
      g.reloj = GY.maxEspera * J.arma.ritmo / J.ritmoHab;
      const mira = gyLado(m.x);
      g.aim = { t: 0, mira };
      h.mira = mira;
      if (g.gesto) Object.assign(g.gesto, { disparado: true, mira, t: GY.maxGesto });
      if (!m.e) {                                            // va a donde estará la bola cuando llegue, no a donde estaba
        const o = gyMano();
        for (let i = 0; i < 3; i++) Object.assign(m, gyOrbita(M.ang + Math.hypot(m.x - o.x, m.y - o.y) / GY.maxRojoVel * Math.PI * 2 / GY.maxVuelta));
      }
      const par = nuevoPar(m, gyPMax());
      g.pares.push(par);
      gyLanzaRojo(par);
    } else { g.reloj = GY.maxGesto; g.gesto = null; }
  }
  const G = g.gesto;
  if (!G) return;
  if (G.disparado) { G.t += dt; if (G.t >= G.tSale + GY.gestoCola) g.gesto = null; return; }
  G.t = Math.max(0, G.tSale - g.reloj);
  if (G.t < G.tSale - gySoloSale()) G.mira = gyLado(M.x);    // brazo hacia el lado de la bola
  else if (!G.fijo) {                                        // y al apuntar, hacia donde va a estar en el disparo
    const m = gyObjetivoMax(gyOrbita(M.ang + Math.max(0, g.reloj) * Math.PI * 2 / GY.maxVuelta));
    if (m) G.mira = gyLado(m.x);
    G.fijo = true;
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
  g.carga = null;                                            // si cargaba la Púrpura, se cancela sin gastar recarga
  g.cargas -= 1;
  if (g.rec <= 0) g.rec = 0.0001;
  g.tele = { t: 0, dx, dy };
  g.gesto = null; g.espalda = false;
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
      const s = goyoCuadro('tele', 1, gyMiraTele(), Math.round(h.x), Math.round(h.y));   // la sombra en el origen (un cuadro que se ve)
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
// Puntitos bajo el botón de esquivar (lleno = carga lista); con una sola carga no hacen falta.
function pintaGoyoBoton(bx, by) {
  const g = J.gy;
  if (!g || GY.cargas < 2) return;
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
  goyoPurpura(dt);
  goyoAnda(dt);
}
// Solo dibujo: el paso avanza según lo caminado (para que no patine) y se ve de espaldas al ir hacia arriba.
function goyoAnda(dt) {
  const g = J.gy, h = J.heroe;
  if (!h.moviendo) { g.dist = 0; g.paso = 0; return; }
  g.dist += Math.hypot(h.vx, h.vy) * dt;
  while (g.dist >= GY.pasoCamina) { g.dist -= GY.pasoCamina; g.paso = (g.paso + 1) % GOYO_MOVS.camina.n; }
  const ax = Math.abs(h.vx), ay = -h.vy;                     // margen para que no parpadee en diagonales
  if (ay > ax * 1.15) g.espalda = true; else if (ay < ax * 0.85) g.espalda = false;
}

// ---------- cartas ----------
const CARTAS_GOYO = [
  { nombre: 'Rojo más fuerte', texto: 'El Rojo pasa de 18 a 22 de daño', icono: 'mejora-fuerza' },
  { nombre: 'Azul', texto: 'El Azul junta a los monstruos y el Rojo pega ahí', icono: 'mejora-alcance' },
  { nombre: 'Más seguido', texto: 'Disparas cada 1.5 s (antes 1.8)', icono: 'mejora-rapido' },
  { nombre: 'Más y más grande', texto: 'Disparas cada 1.2 s y la explosión es más grande', icono: 'mejora-remate' },
];
const GY_EVO = 5;                                            // nivel del básico que ya es la evolución
function goyoEvoluciona() {
  if (!J || !J.gy || J.gy.niv >= GY_EVO) return false;
  J.gy.niv = GY_EVO; J.nivelBasico = GY_EVO + 1;
  J.gy.gesto = null;
  SONIDO.toca('explosion', { vol: 1 });
  J.sacude = Math.max(J.sacude, 0.3);
  vibra([40, 30, 80]);
  letreroEvolucion();
  return true;
}
function goyoCartaBasico(forzar) {
  const g = J.gy;
  if (g.niv >= GY_EVO || !(forzar || Math.random() < PROB_BASICO)) return null;
  if (g.niv === GY_EVO - 1) {
    return { tipo: 'evo', nombre: '¡EVOLUCIÓN!', texto: 'Azul máximo gira a tu lado y jala. Rojo máximo: 44 de daño cada 1.6 s', etiqueta: 'EVOLUCIÓN',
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
// Un cuadro de un movimiento con los pies en (hx, hy). Devuelve { im, imB, x, y, mov, i, mira }.
function goyoCuadro(mov, i, mira, hx, hy) {
  const H = GOYO_HOJA, cu = ARTE['goyo-m-' + mov].cuad[i];
  return { im: mira > 0 ? cu.der : cu.izq, imB: mira > 0 ? cu.derB : cu.izqB,
    x: hx - (mira > 0 ? H.cx : H.w - 1 - H.cx), y: hy - H.piso, mov, i, mira };
}
// El punto de una mano ('cerca' o 'lejos') en ese cuadro, relativo a los pies.
function goyoMano(mov, i, mira, cual) {
  const p = GOYO_MOVS[mov][cual][i];
  return { x: mira * p[0], y: p[1] };
}
const gyCuadroDe = (t, dur, n) => Math.max(0, Math.min(n - 1, Math.floor(t / dur * n + 1e-6)));
const gyMiraTele = () => { const g = J.gy; return g.tele && Math.abs(g.tele.dx) >= 0.15 ? (g.tele.dx > 0 ? 1 : -1) : J.heroe.mira; };
// Qué cuadro del gesto del básico toca.
function gyGestoCuadro(G) {
  const ms = GOYO_MOVS.rojo.ms / 1000, ini = G.tSale - 3 * ms;   // el cuadro 3 (brazo al frente) cae justo en el disparo
  // sin Azul solo se usa el gesto del Rojo (la palma es para cuando ya lo tiene y para guiar el Azul máximo)
  if ((G.azul || G.max) && G.t < ini) return { mov: 'azul', i: gyCuadroDe(G.t, G.max ? ini : GY.gestoAzul, GOYO_MOVS.azul.n) };
  return { mov: 'rojo', i: Math.min(GOYO_MOVS.rojo.n - 1, Math.max(0, Math.floor((G.t - ini) / ms + 1e-6))) };
}
const gyMiraTiro = () => (J.gy.gesto ? J.gy.gesto.mira : J.heroe.mira);
// Dónde se ve salir el Rojo: la punta del dedo con el brazo al frente (en el mundo).
function gyDedo(mira) {
  const m = goyoMano('rojo', 3, mira, 'lejos');
  return { x: J.heroe.x + m.x, y: J.heroe.y + m.y };
}
// Dónde flota el Azul antes de salir: un poco arriba de la palma.
function gyPalma() {
  const mira = gyMiraTiro(), m = goyoMano('azul', 3, mira, 'lejos');
  return { x: J.heroe.x + m.x + mira * 2, y: J.heroe.y + m.y - 5 };
}
// Qué se pinta de Goyo ahora (dominio y relámpago lo envuelven en goyo-vacio.js y goyo-movs.js).
function goyoSprite(hx, hy) {
  const h = J.heroe, g = J.gy;
  if (g.tele) return goyoCuadro('tele', gyCuadroDe(g.tele.t, GY.telePose, 4), gyMiraTele(), hx, hy);
  if (g.llega > 0) return goyoCuadro('tele', 4 + gyCuadroDe(GY.telePose - g.llega, GY.telePose, 3), h.mira, hx, hy);
  if (g.carga) {
    const mira = Math.abs(g.carga.ax) >= 0.25 ? (g.carga.ax > 0 ? 1 : -1) : h.mira;
    return goyoCuadro('purpura-carga', gyCuadroDe(g.carga.t, GY.cargaJunta, GOYO_MOVS['purpura-carga'].n), mira, hx, hy);
  }
  if (g.sueltaT > 0) return goyoCuadro('purpura-suelta', gyCuadroDe(GY.purPoseSuelta - g.sueltaT, GY.purPoseSuelta, GOYO_MOVS['purpura-suelta'].n), g.sueltaMira, hx, hy);
  if (g.gesto) { const c = gyGestoCuadro(g.gesto); return goyoCuadro(c.mov, c.i, g.gesto.mira, hx, hy); }
  // golpe que sí entró (goyoInfinito pone g.flash = 0.6; los bloqueados no)
  if (g.flash > 0.6 - GY.herido) return goyoCuadro('herido', gyCuadroDe(0.6 - g.flash, GY.herido, GOYO_MOVS.herido.n), h.mira, hx, hy);
  const mov = (h.moviendo ? 'camina' : 'quieto') + (g.espalda ? '-espalda' : ''), M = GOYO_MOVS[mov];
  return goyoCuadro(mov, h.moviendo ? g.paso % M.n : Math.floor(J.t * 1000 / M.ms) % M.n, h.mira, hx, hy);
}
function pintaGoyo(hx, hy) {
  const g = J.gy, h = J.heroe, s = goyoSprite(hx, hy);
  const blanco = g.flash > 0 && (g.flash > 0.6 - GOLPE_FX.blanco || Math.floor(g.flash / 0.07) % 2 === 1);
  let x = s.x, y = s.y;
  if (g.flash > 0.6 - GOLPE_FX.empuje) { x += Math.round((h.golpeUx || 0) * GOLPE_FX.px); y += Math.round((h.golpeUy || 0) * GOLPE_FX.px); }
  ctx.drawImage(blanco ? s.imB : s.im, x, y);
  dfxHeroe(s.im, x, y, blanco);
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
// Pixeles sueltos juntados por color y pintados en un solo trazo por color (rinde en celular).
// El orden de las claves es el orden de pintado: primero los oscuros (sombra) y luego los claros.
const GY_PIX = {};
for (const c of ['#07061a', '#14164f', '#1f2f96', '#2a5fd9', '#3ea6ff', '#7ee8ff', '#f2fdff', '#3a0717', '#7a0b26', '#c8142f', '#ff3b4e', '#ffa0a8', '#fff3e6', '#ffffff']) GY_PIX[c] = [];
function gyPix(col, x, y, w) { (GY_PIX[col] || (GY_PIX[col] = [])).push(x, y, w || 1); }
function gyPixPinta() {
  for (const col in GY_PIX) {
    const a = GY_PIX[col];
    if (!a.length) continue;
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < a.length; i += 3) ctx.rect(a[i], a[i + 1], a[i + 2], 1);
    ctx.fill();
    a.length = 0;
  }
}
// Remolino del Azul: brazos en espiral hechos de trazos cortos que caen hacia el centro y se aclaran por pasos
// (azul oscuro afuera, celeste y casi blanco adentro), con sombra de 1 px para leerse sobre la horda.
// nb: brazos. Se pinta antes que la bolita, así los trazos se meten debajo de ella.
const REM_COL = ['#2a5fd9', '#3ea6ff', '#7ee8ff', '#f2fdff'];
function pintaRemolino(x, y, R, nb) {
  nb = nb || 4;
  x = Math.round(x); y = Math.round(y);
  const grande = R > 90, nd = grande ? 6 : R > 50 ? 6 : 5, largo = grande ? 16 : 4;
  const giro = J.t * (grande ? 1.4 : 2.4), flujo = (J.t * (grande ? 0.8 : 1.5)) % 1;
  const tot = R * (grande ? 2.2 : 1.5), du = 1 / tot, enrosca = grande ? 3.4 : 2.6;
  for (let b = 0; b < nb; b++) {
    const th0 = b * Math.PI * 2 / nb + giro;
    for (let j = 0; j < nd; j++) {
      const u0 = (j + flujo) / nd;                           // 0 afuera, 1 en el centro
      let px = 1e9, py = 1e9;
      for (let k = 0; k < largo; k++) {
        const u = u0 + k * du;
        if (u >= 0.97) break;
        if (u < 0.12 && (k + j) & 1) continue;                // entra tramado desde la orilla
        const r = R * (1 - u) + 3, th = th0 + enrosca * u * u;
        const qx = Math.round(x + Math.cos(th) * r), qy = Math.round(y + Math.sin(th) * r * 0.8);
        if (qx === px && qy === py) continue;
        px = qx; py = qy;
        const paso = Math.min(3, Math.floor(u * 4) + (k === largo - 1 ? 1 : 0));   // la punta, un paso más clara
        const w = grande && u < 0.8 ? 2 : 1;                 // el grande, trazo de 2 px
        gyPix('#14164f', qx, qy + 1, w);
        gyPix(REM_COL[paso], qx, qy, w);
      }
    }
  }
  gyPixPinta();
}
// Estela del Rojo en vuelo: tres pasos de color detrás de la bolita (hacia donde viene).
function pintaEstelaRojo(x, y, ux, uy, k = 1) {
  const alt = Math.floor(J.t / 0.04) & 1;
  const pasos = [[6, '#ff3b4e', 2], [9, '#c8142f', 2], [12, '#7a0b26', 1 + alt], [15, '#3a0717', alt]];
  for (const [d, col, t] of pasos) {
    if (!t) continue;
    const ex = Math.round(x - ux * d * k), ey = Math.round(y - uy * d * k);
    for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) gyPix(col, ex + a - (t >> 1), ey + b - (t >> 1));
  }
  gyPixPinta();
}
// Explosión del Rojo: anillo de choque roto que llega al radio real del golpe y chispas que salen y se apagan
// por pasos de color (crema, rosa, rojo, rojo oscuro). El dibujo de en medio es goyo-rojo-estalla.
const ROJO_PASOS = ['#fff3e6', '#ffa0a8', '#ff3b4e', '#c8142f', '#7a0b26'];
function gyRojoChispas(ex, rad) {
  const n = rad > 40 ? 16 : 12, lista = [];
  for (let i = 0; i < n; i++) {
    const a = (i + Math.random() * 0.7) / n * Math.PI * 2;
    lista.push({ a, lejos: rad * (0.75 + Math.random() * 0.5), vida: 0.18 + Math.random() * 0.12, l: Math.random() < 0.5 ? 4 : 3 });
  }
  ex.ch = lista;
  ex.sem = (Math.random() * 7) | 0;
}
function pintaOndaRojo(x, y, rad, ex) {
  if (!ex.ch) gyRojoChispas(ex, rad);
  x = Math.round(x); y = Math.round(y);
  const t = ex.t, u = Math.min(1, t / 0.26);
  if (u < 1) {                                               // anillo: crece rápido y se frena, se rompe y se oscurece
    const r = 6 + (rad - 6) * (1 - (1 - u) * (1 - u)), col = ROJO_PASOS[Math.min(3, Math.floor(u * 4))];
    const n = Math.max(24, Math.round(r * 6.3)), grueso = u < 0.4 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const pedazo = Math.floor(i / 5);
      if (((pedazo * 7 + ex.sem) % 11) / 11 < u * 0.55) continue;   // cada vez más huecos
      const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      const qx = Math.round(x + c * r), qy = Math.round(y + s * r * 0.8);
      gyPix(col, qx, qy);
      if (grueso > 1) gyPix(ROJO_PASOS[Math.min(4, Math.floor(u * 4) + 1)], Math.round(x + c * (r - 1)), Math.round(y + s * (r - 1) * 0.8));
    }
  }
  for (const c of ex.ch) {                                   // chispas: rayitas que salen y bajan de color
    if (t >= c.vida) continue;
    const k = t / c.vida, d = 4 + c.lejos * (1 - (1 - k) * (1 - k)), ca = Math.cos(c.a), sa = Math.sin(c.a) * 0.8;
    const paso = Math.min(4, Math.floor(k * 4));
    for (let q = 0; q < c.l; q++) gyPix(ROJO_PASOS[Math.min(4, paso + (q ? 1 : 0))], Math.round(x + ca * (d - q)), Math.round(y + sa * (d - q)));
    if (k < 0.5) gyPix(ROJO_PASOS[paso], Math.round(x + ca * d) + 1, Math.round(y + sa * d));   // cabeza más gruesa al salir
  }
  gyPixPinta();
}
CAPAS.encima.push(() => {
  if (!esGoyo() || !J.gy) return;
  const M = J.gy.max;
  if (M && gyP().evo) {                                      // Azul máximo: remolino y bola que orbita
    const sp = ARTE['goyo-azul-max'];
    pintaRemolino(M.x, M.y, GY.maxRemolino, 4);
    gyEscala(sp, sp.cuad[Math.floor(M.t * GY.azulFps) % sp.n].der, M.x, M.y, GY.maxEsc);
  }
  for (const p of J.gy.pares) {
    const P = p.P;
    // recién nacido, el Azul se ve viajar desde la palma hasta su lugar (el jalón ya está en su lugar)
    const kv = p.azul && p.palma ? Math.min(1, p.ta / GY.azulVuela) : 1;
    const ax = kv < 1 ? p.palma.x + (p.x - p.palma.x) * kv : p.x, ay = kv < 1 ? p.palma.y + (p.y - p.palma.y) * kv : p.y;
    if (p.azul && !p.expl && p.ta < p.durAzul) {
      const sp = ARTE['goyo-azul'];
      if (kv >= 1) pintaRemolino(p.x, p.y, P.radioJala, 4);
      gyEscala(sp, sp.cuad[Math.floor(p.ta * GY.azulFps) % sp.n].der, ax, ay, 1);
    }
    if (p.rojo) {
      const sp = ARTE['goyo-rojo'], dx = p.x - p.rojo.x, dy = p.y - p.rojo.y, d = Math.hypot(dx, dy) || 1;
      const q = Math.min(1, d / p.rojo.d0), rx = p.rojo.x + p.rojo.ox * q, ry = p.rojo.y + p.rojo.oy * q;
      pintaEstelaRojo(rx, ry, dx / d, dy / d, P.tam);
      gyEscala(sp, sp.cuad[Math.floor(J.t * GY.rojoFps) % sp.n].der, rx, ry, P.tam);
    }
    if (p.expl) {                                            // dibujo de en medio; el anillo y las chispas marcan el radio real
      const sp = ARTE['goyo-rojo-estalla'], k = Math.min(sp.n - 1, Math.floor(p.expl.t / (GY.estallaVer / sp.n)));
      // el dibujo llega a unos 88 px de radio: se achica para que cuadre con el golpe (30 normal, 44 mejorado, 56 máximo)
      gyEscala(sp, sp.cuad[k].der, p.x, p.y, P.evo ? GY.maxEstalla : P.escExp >= 1.4 ? 0.5 : 0.35);
      pintaOndaRojo(p.x, p.y, P.radioExp, p.expl);
    }
  }
  // En la mano durante el gesto: el Azul creciendo sobre la palma y el Rojo en la punta del dedo.
  const g = J.gy, G = g.gesto;
  if (!G || g.tele || g.llega > 0 || g.carga || g.sueltaT > 0 || (J.gv && (J.gv.pose > 0 || J.gv.ap)) || (J.gm && J.gm.rel)) return;
  const c = gyGestoCuadro(G);
  if (c.mov === 'azul') {
    if (G.max || G.p.azul || c.i < 1) return;                // con el Azul máximo la bola ya está fuera
    const kc = G.t / GY.poseApunta, sp = ARTE[kc < 0.4 ? 'goyo-azul-16' : kc < 0.75 ? 'goyo-azul-22' : 'goyo-azul'], m = gyPalma();
    gyEscala(sp, sp.cuad[Math.floor(J.t * GY.azulFps) % sp.n].der, m.x, m.y, 1);
  } else if (G.max ? !G.disparado : !G.p.rojoHecho && !G.p.rojo) {
    const sp = ARTE[c.i < 3 ? 'goyo-rojo-16' : 'goyo-rojo'], m = goyoMano('rojo', c.i, G.mira, 'lejos');   // chica en el dedo para no tapar la cara; crece al salir
    gyEscala(sp, sp.cuad[Math.floor(J.t * GY.rojoFps) % sp.n].der, J.heroe.x + m.x, J.heroe.y + m.y, 1);
  }
});

// Infinito: ondita al bloquear, grietas y destello al repararse (encima de Goyo).
const GRIETAS = [[[-11, -35], [-9, -31], [-10, -27], [-6, -23]], [[12, -32], [10, -28], [12, -24]], [[-13, -13], [-10, -10], [-11, -6], [-7, -4]], [[11, -12], [13, -8], [10, -5]]];
function gyLinea(x0, y0, x1, y1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
  for (let i = 0; i <= n; i++) ctx.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);
}
CAPAS.heroeFrente.push((hx, hy) => {
  if (!esGoyo() || !J.gy) return;
  const g = J.gy, cy = hy - GOYO_HOJA.alto / 2;          // centro del cuerpo
  for (const o of g.ondas) {                                // arco roto de pixeles sueltos
    const r = 19 + 8 * o.t / GY.ondaDur;
    for (let i = 0; i < 48; i++) {
      const pedazo = Math.floor(i / 4);
      if ((pedazo * 5 + o.sem) % 3 === 0) continue;
      const a = i / 48 * Math.PI * 2;
      ctx.fillStyle = i & 1 ? '#bff4ff' : '#7ee8ff';
      ctx.fillRect(Math.round(hx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 1.15), 1, 1);
    }
  }
  if (g.agriet > 0 && J.t % 0.6 < 0.5) {                     // grietas blancas, parpadean
    ctx.fillStyle = '#ffffff';
    for (const c of GRIETAS) for (let i = 0; i < c.length - 1; i++) gyLinea(hx + c[i][0], hy + c[i][1], hx + c[i + 1][0], hy + c[i + 1][1]);
  }
  if (g.destello > 0) {                                     // destello de pixeles celestes
    const k = 1 - g.destello / GY.destelloDur;
    for (let i = 0; i < 20; i++) {
      const a = i * 2.399, r = 8 + k * (18 + (i % 4) * 4);
      ctx.fillStyle = i & 1 ? '#bff4ff' : '#7ee8ff';
      ctx.fillRect(Math.round(hx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 1.1), 1, 1);
    }
  }
});

// ---------- Púrpura (la estrella de Goyo) ----------
// Mantener el botón: carga (se queda quieto); arrastrar el mismo dedo apunta. Soltar cerca de cargaJunta = perfecto.
// Cruza la pantalla y deja una zanja en el suelo.
const SELLOS_PUR = {
  ancho: { nombre: 'Más ancho', texto: 'La Púrpura y su zanja son 35 % más anchas', icono: 'mejora-alcance' },
  recarga: { nombre: 'Recarga más corta', texto: 'La Púrpura se recarga 20 % más rápido', icono: 'mejora-rapido' },
  rebote: { nombre: 'Rebota una vez', texto: 'Al terminar su camino rebota hacia el enemigo más cercano y recorre 50 % más', icono: 'mejora-infinito' },
};
const gySello = (id) => !!J.gy && J.gy.sellos.includes(id);
const gyVentana = () => (J.gy.purEvo ? GY.ventanaPerfectaEvo : GY.ventanaPerfecta);
// Hasta dónde llega apuntando a (ux, uy): desde Goyo en pantalla hasta salir del borde, y un poco más; nunca menos que el mínimo.
function gyAlcancePur(ux, uy) {
  const min = J.gy.purEvo ? GY.purEvoAlcance : GY.purAlcance;
  const sx = (VW >> 1) - Math.round(J.cdx), sy = Math.round(VH * 0.55) - Math.round(J.cdy) - PECHO;   // como la cámara de dibujo.js
  const tx = ux > 1e-6 ? (VW - sx) / ux : ux < -1e-6 ? sx / -ux : Infinity;
  const ty = uy > 1e-6 ? (VH - sy) / uy : uy < -1e-6 ? sy / -uy : Infinity;
  const borde = Math.min(tx, ty);
  return borde < Infinity ? Math.max(min, borde + GY.purSale) : min;
}
const gyClase = (t) => (Math.abs(t - GY.cargaJunta) <= gyVentana() + 1e-9 ? 'perfecto' : t < GY.cargaJunta ? 'debil' : 'normal');

// Mira: el dedo arrastrado desde el botón; si no, flechas / stick; si no se toca nada, el enemigo más cercano; si no hay, a la derecha.
// La palanca de la izquierda no apunta.
function gyApunta(c) {
  if (c.dedo) return;                                        // ya apunta con el dedo del botón
  const d = direccion(true), m = Math.hypot(d.x, d.y);
  if (m > 0.15) { c.ax = d.x / m; c.ay = d.y / m; c.manual = true; return; }
  if (c.manual) return;                                      // ya la movió: se queda donde la dejó
  const e = masCercano(600), o = gyPecho();
  if (e) {
    const dx = e.x - o.x, dy = centroY(e) - o.y, mm = Math.hypot(dx, dy);
    if (mm > 0.001) { c.ax = dx / mm; c.ay = dy / mm; return; }
  }
  c.ax = 1; c.ay = 0;
}
// controles.js: el dedo del botón se arrastró (dx, dy) desde donde se puso.
function goyoPurpuraApunta(dx, dy) {
  const c = J && J.gy && J.gy.carga, m = Math.hypot(dx, dy);
  if (!c || m < 0.001) return false;
  c.ax = dx / m; c.ay = dy / m; c.manual = true; c.dedo = true;
  return true;
}
function goyoPurpuraAbajo() {
  if (!J || J.estado !== 'jugando' || !J.gy) return false;
  if (typeof choqueBloquea === 'function' && choqueBloquea()) return false;
  const g = J.gy;
  if (g.carga || g.pRec > 0 || g.tele) return false;
  g.carga = { t: 0, ax: 1, ay: 0, manual: false };
  g.aim = null; g.gesto = null; g.espalda = false;
  gyApunta(g.carga);
  return true;
}
function goyoPurpuraArriba() {
  if (!J || !J.gy || !J.gy.carga) return false;
  const c = J.gy.carga;
  J.gy.carga = null;
  if (J.estado !== 'jugando' || c.t < GY.cargaCancela) return false;   // un toque suelto no gasta la recarga
  gyDisparaPur(c);
  return true;
}

function gyTextoFlota(txt, tipo) { J.gy.textos.push({ txt, tipo, t: 0 }); }
function gyDisparaPur(c, clase) {
  const g = J.gy, h = J.heroe;
  clase = clase || gyClase(c.t);
  const evo = g.purEvo, perf = clase === 'perfecto', debil = clase === 'debil';
  const tam = (evo ? GY.purEvoTam : 1) * (perf ? GY.purPerfTam : debil ? GY.purDebilTam : 1) * (gySello('ancho') ? GY.selloAncho : 1);
  const dano = GY.purDano * (evo ? GY.purEvoDano : 1) * (perf ? GY.purPerfDano : debil ? GY.purDebilDano : 1);
  const alc = gyAlcancePur(c.ax, c.ay), ancho = GY.purZanja * tam;
  const t = { gx: h.x, gy: h.y, ux: c.ax, uy: c.ay, rec: 0, max: alc, tam, radio: GY.purRadio * tam, dano, alc, golpeados: new Set(), rebota: gySello('rebote'), evo, zanja: gyCreaZanja(h.x, h.y, c.ax, c.ay, alc, ancho, 15) };
  g.tiros.push(t);
  g.zanjas.push(t.zanja);
  let rec = perf ? (evo ? GY.purEvoRecargaPerf : GY.purRecargaPerf) : (evo ? GY.purEvoRecarga : GY.purRecarga);
  if (gySello('recarga')) rec *= GY.selloRecarga;
  g.pRec = g.pRecTot = rec;
  g.sueltaT = GY.purPoseSuelta;
  if (Math.abs(c.ax) >= 0.25) h.mira = c.ax > 0 ? 1 : -1;
  g.sueltaMira = h.mira; g.gesto = null; g.espalda = false;
  if (perf) gyTextoFlota('¡PERFECTO!', 'perfecto'); else if (debil) gyTextoFlota('débil', 'debil');
  g.tembT = evo ? GY.purTemblorEvoT : GY.purTemblorT;
  g.tembV = evo ? GY.purTemblorEvo : GY.purTemblor;
  SONIDO.toca('explosion', { vol: 0.9, tono: 0.6 });
  vibra(evo ? [30, 20, 50] : 25);
  chispa(h.x, h.y - PECHO, '#cc84ff', 8);
  if (perf) {
    g.perfectos += 1;
    if (!g.purEvo && g.perfectos >= GY.purPerfectos) gyPurEvoluciona();
  }
}
function gyPurEvoluciona() {
  const g = J.gy;
  if (g.purEvo) return false;
  g.purEvo = true;
  SONIDO.toca('explosion', { vol: 1 });
  J.sacude = Math.max(J.sacude, 0.3);
  vibra([40, 30, 80]);
  letreroEvolucion(2);                                       // renglón morado
  return true;
}

// ----- la zanja: lienzo con pixeles enteros, hecho una vez; se borra con tramado ordenado (Bayer 4x4) -----
function gyCreaZanja(x0, y0, ux, uy, len, ancho, salto = 0) {   // salto: px sin pintar al inicio, para que no nazca bajo los pies
  const hw = ancho / 2, pad = Math.ceil(hw) + 3, x1 = x0 + ux * len, y1 = y0 + uy * len;
  const ox = Math.floor(Math.min(x0, x1)) - pad, oy = Math.floor(Math.min(y0, y1)) - pad;
  const w = Math.ceil(Math.max(x0, x1)) + pad - ox + 1, h = Math.ceil(Math.max(y0, y1)) + pad - oy + 1;
  const grietas = new Set(), n = Math.max(2, Math.round(len / 12));
  for (let i = 0; i < n; i++) {                              // grietas: 3 tramos cortos desde un punto de la banda
    const s0 = Math.random() * len, l0 = (Math.random() * 2 - 1) * Math.max(0, hw - 2);
    let px = x0 + ux * s0 - uy * l0 - ox, py = y0 + uy * s0 + ux * l0 - oy, a = Math.random() * Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const nx = px + Math.cos(a) * (2 + Math.random() * 2), ny = py + Math.sin(a) * (2 + Math.random() * 2), pasos = Math.max(1, Math.round(Math.max(Math.abs(nx - px), Math.abs(ny - py))));
      for (let j = 0; j <= pasos; j++) grietas.add(Math.round(py + (ny - py) * j / pasos) * w + Math.round(px + (nx - px) * j / pasos));
      px = nx; py = ny; a += (Math.random() - 0.5) * 1.6;
    }
  }
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  const poner = (i, r, gg, b) => { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = 255; };
  for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
    const rx = ox + px + 0.5 - x0, ry = oy + py + 0.5 - y0, s = rx * ux + ry * uy, l = -rx * uy + ry * ux;
    if (s < salto - 3 || s > len + 3) continue;
    const hs = hw * Math.min(1, (s - salto + 3) / 6, (len - s + 3) / 6), al = Math.abs(l);
    if (al > hs) continue;
    const i = (py * w + px) * 4;
    if (al > hs - 1) poner(i, 91, 34, 163);                  // borde #5b22a3
    else if (grietas.has(py * w + px)) poner(i, 148, 70, 224);   // grieta #9446e0
    else poner(i, 42, 17, 80);                               // relleno #2a1150
  }
  x.putImageData(im, 0, 0);
  return { x0, y0, ux, uy, len, hw, vivo: 0, listo: false, tf: 0, ox, oy, etapas: [c] };
}
function gyZanjaEtapa(z, k) {
  while (z.etapas.length <= k) {
    const j = z.etapas.length, b = z.etapas[0], c = document.createElement('canvas');
    c.width = b.width; c.height = b.height;
    const x = c.getContext('2d');
    x.drawImage(b, 0, 0);
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let py = 0; py < c.height; py++) for (let px = 0; px < c.width; px++) if (BAYER[(z.oy + py) & 3][(z.ox + px) & 3] < j * 2) d[(py * c.width + px) * 4 + 3] = 0;
    x.putImageData(im, 0, 0);
    z.etapas.push(c);
  }
  return z.etapas[k];
}
function gyEnZanja(z, x, y, margen) {
  const rx = x - z.x0, ry = y - z.y0, s = rx * z.ux + ry * z.uy, l = -rx * z.uy + ry * z.ux;
  return s >= -margen && s <= Math.min(z.vivo, z.len) + margen && Math.abs(l) <= z.hw + margen;
}

// ----- cada cuadro -----
function gyNuevoRumbo(s) {                                   // rebote: al enemigo más cercano, o en reversa
  let mejor = null, md = 1e9;
  for (const e of J.enemigos) {
    if (e.muerto || e.rompible || e.altar) continue;
    const d = Math.hypot(e.x - s.gx, centroY(e) - (s.gy - PECHO));
    if (d < md) { md = d; mejor = e; }
  }
  if (mejor && md > 1) return { x: (mejor.x - s.gx) / md, y: (centroY(mejor) - (s.gy - PECHO)) / md };
  return { x: -s.ux, y: -s.uy };
}
function goyoPurpura(dt) {
  const g = J.gy;
  if (g.pRec > 0) g.pRec = Math.max(0, g.pRec - dt * J.ritmoHab);
  if (g.sueltaT > 0) g.sueltaT -= dt;
  if (g.carga) {
    g.carga.t += dt;
    gyApunta(g.carga);
    if (g.carga.t >= GY.cargaMax) { const c = g.carga; g.carga = null; gyDisparaPur(c, 'normal'); }
  }
  for (const s of g.tiros) {
    const paso = Math.min(GY.purVel * dt, s.max - s.rec);
    s.gx += s.ux * paso; s.gy += s.uy * paso; s.rec += paso;
    s.zanja.vivo = s.zanja.vivo + paso;
    const cx = s.gx, cy = s.gy - PECHO;
    for (const e of J.enemigos) {
      if (e.muerto || e.altar || s.golpeados.has(e)) continue;
      if (Math.hypot(e.x - cx, centroY(e) - cy) > s.radio + e.radio * 0.5) continue;
      s.golpeados.add(e);
      chispa(e.x, centroY(e), '#cc84ff', 4);
      lastima(e, s.dano, 'purpura');
    }
    if (s.rec >= s.max - 0.001) {
      s.zanja.listo = true;
      if (s.rebota) {
        s.rebota = false;
        const r = gyNuevoRumbo(s), largo = s.alc * GY.selloRebote;
        s.ux = r.x; s.uy = r.y; s.rec = 0; s.max = largo; s.golpeados = new Set();
        s.zanja = gyCreaZanja(s.gx, s.gy, s.ux, s.uy, largo, GY.purZanja * s.tam);
        s.zanja.vivo = 0;
        g.zanjas.push(s.zanja);
        chispa(s.gx, s.gy - PECHO, '#cc84ff', 6);
      } else s.fin = true;
    }
  }
  g.tiros = g.tiros.filter((s) => !s.fin);
  for (const z of g.zanjas) if (z.listo) z.tf += dt;
  g.zanjas = g.zanjas.filter((z) => z.tf < GY.purZanjaDur);
  if (g.purEvo && g.zanjas.length) {                         // evolucionada: la zanja lastima a quien la pisa
    g.zTic -= dt;
    if (g.zTic <= 0) {
      g.zTic = GY.purEvoZanjaTic;
      for (const e of J.enemigos) {
        if (e.muerto || e.altar || e.rompible) continue;
        for (const z of g.zanjas) if (gyEnZanja(z, e.x, e.y, e.radio * 0.5)) { lastima(e, GY.purEvoZanjaDano * GY.purEvoZanjaTic, 'purpura'); break; }
      }
    }
  } else g.zTic = 0;
  for (const t of g.textos) t.t += dt;
  g.textos = g.textos.filter((t) => t.t < 1);
  if (g.tembT > 0) { g.tembT -= dt; J.temblor = Math.max(J.temblor || 0, g.tembV); g.tembOn = true; }
  else if (g.tembOn) { g.tembOn = false; if (J.temblor === g.tembV) J.temblor = 0; }
}

// ----- botón y dibujo -----
function pintaBotonPurpura() {
  const g = J.gy;
  if (!g) return;
  const frac = g.pRec > 0 ? Math.max(0, 1 - g.pRec / (g.pRecTot || GY.purRecarga)) : 1;
  pintaBoton(ARTE['boton-purpura'], VW - 48 - 15, VH - 96 - 15, frac);
}
CAPAS.suelo.push(() => {
  if (!esGoyo() || !J.gy) return;
  for (const z of J.gy.zanjas) {
    let etapa = 0;
    const ini = GY.purZanjaDur - GY.purZanjaFade;
    if (z.tf > ini) etapa = Math.min(7, Math.floor((z.tf - ini) / GY.purZanjaFade * 8));
    const im = gyZanjaEtapa(z, etapa);
    if (z.vivo >= z.len) { ctx.drawImage(im, z.ox, z.oy); continue; }
    const hw = z.hw + 4, e = z.vivo + 6, px = -z.uy * hw, py = z.ux * hw;   // aún avanzando: solo se ve hasta donde llegó
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(z.x0 - z.ux * 4 + px, z.y0 - z.uy * 4 + py);
    ctx.lineTo(z.x0 + z.ux * e + px, z.y0 + z.uy * e + py);
    ctx.lineTo(z.x0 + z.ux * e - px, z.y0 + z.uy * e - py);
    ctx.lineTo(z.x0 - z.ux * 4 - px, z.y0 - z.uy * 4 - py);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(im, z.ox, z.oy);
    ctx.restore();
  }
});
function gyTexto(txt, x, y, relleno, borde) {
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = borde;
  for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) ctx.fillText(txt, x + ox, y + oy);
  ctx.fillStyle = relleno;
  ctx.fillText(txt, x, y);
}
CAPAS.encima.push(() => {
  if (!esGoyo() || !J.gy) return;
  const g = J.gy, h = J.heroe, hx = Math.round(h.x), hy = Math.round(h.y);
  const c = g.carga;
  if (c) {
    const largo = gyAlcancePur(c.ax, c.ay), ox = h.x, oy = h.y - PECHO;     // mira: puntitos morados cada 4 px
    for (let d = 8, i = 0; d <= largo; d += GY.purMiraPaso, i++) {
      ctx.fillStyle = i & 1 ? '#5b22a3' : '#cc84ff';
      ctx.fillRect(Math.round(ox + c.ax * d), Math.round(oy + c.ay * d), 1, 1);
    }
    const evo = g.purEvo, k = Math.min(1, c.t / GY.cargaJunta);
    const tx = hx, ty = hy - GOYO_HOJA.alto - (evo ? GY.purArribaEvo : GY.purArriba);
    if (k < 1) {                                             // azul en una mano y roja en la otra; al final suben juntas
      const q = goyoSprite(hx, hy);
      const u = Math.max(0, (k - 0.85) / 0.15), tb = k < 0.5 ? '-16' : '-22';   // chicas en las manos para no tapar la cara
      for (const [cual, nom, fps, lado] of [['cerca', 'goyo-azul', GY.azulFps, -1], ['lejos', 'goyo-rojo', GY.rojoFps, 1]]) {
        const sp = ARTE[nom + tb], m = goyoMano(q.mov, q.i, q.mira, cual), af = q.mira * lado;   // 5 px hacia afuera; suben por los lados y se juntan arriba
        const mx = hx + m.x + af * 5, my = hy + m.y, sep = af * (u < 1 ? 7 : 0);
        gyEscala(sp, sp.cuad[Math.floor(J.t * fps) % sp.n].der, mx + (tx + sep - mx) * u, my + (ty - my) * u, 1);
      }
    } else {
      const pu = ARTE['goyo-purpura'];
      gyEscala(pu, pu.cuad[Math.floor(J.t * GY.purFps) % pu.n].der, tx, ty, (evo ? 0.5 : 0.25) * (1 + 0.2 * Math.min(1, (c.t - GY.cargaJunta) * 2)));
    }
    if (Math.abs(c.t - GY.cargaJunta) <= gyVentana() && Math.floor(J.t / 0.06) % 2) {   // ventana del perfecto: destellos
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.fillRect(Math.round(tx + Math.cos(a) * 24), Math.round(ty + Math.sin(a) * 24), 1, 1); }
    }
  }
  for (const s of g.tiros) {                                 // tamaño nativo; perfecta, débil y sello la agrandan o achican
    const pu = ARTE['goyo-purpura'];
    gyEscala(pu, pu.cuad[Math.floor(J.t * GY.purFps) % pu.n].der, s.gx, s.gy - PECHO, s.tam * 0.5);
  }
  for (const t of g.textos) {
    if (t.t > 0.8 && Math.floor(t.t / 0.04) % 2) continue;       // parpadeo final, sin transparencias
    const y = hy - 62 - Math.round(t.t * 14);
    if (t.tipo === 'perfecto') gyTexto(t.txt, hx, y, Math.floor(t.t / 0.08) % 2 ? '#cc84ff' : '#ffffff', '#5b22a3');
    else gyTexto(t.txt, hx, y, '#a6a2b4', COLOR.oscuro);
  }
});

// ----- sellos de la Púrpura (cartas.js los pide en cartasSellosExtra) -----
function goyoCartaSello() {
  const g = J && J.gy;
  if (!g || g.sellos.length >= ESPACIOS_SELLO) return [];
  const libres = Object.keys(SELLOS_PUR).filter((k) => !g.sellos.includes(k));
  if (!libres.length) return [];
  const id = libres[Math.floor(Math.random() * libres.length)], sd = SELLOS_PUR[id];
  return [{ tipo: 'sello', nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · PÚRPURA', icono: sd.icono, tira: false,
    llenos: g.sellos.length, aplica: (j) => { if (!j.gy.sellos.includes(id)) j.gy.sellos.push(id); } }];
}

// ----- ganchos de prueba -----
function goyoPurpuraTest(tipo) {
  if (!esGoyo() || !J.gy || J.estado !== 'jugando') return false;
  const c = { t: tipo === 'perfecto' ? GY.cargaJunta : tipo === 'debil' ? GY.cargaJunta * 0.5 : GY.cargaJunta + 0.4, ax: 1, ay: 0, manual: false };
  gyApunta(c);
  J.gy.carga = null;
  gyDisparaPur(c, tipo === 'perfecto' || tipo === 'debil' ? tipo : 'normal');
  return true;
}
function goyoPerfectosTest(n) {
  if (!esGoyo() || !J.gy) return false;
  const g = J.gy;
  g.perfectos = n;
  if (n >= GY.purPerfectos) gyPurEvoluciona(); else g.purEvo = false;
  return true;
}
function goyoSelloTest(nombre) {
  if (!esGoyo() || !J.gy) return false;
  const id = Object.keys(SELLOS_PUR).find((k) => k === nombre || SELLOS_PUR[k].nombre === nombre);
  if (!id || J.gy.sellos.includes(id) || J.gy.sellos.length >= ESPACIOS_SELLO) return false;
  J.gy.sellos.push(id);
  return true;
}

// ---------- ganchos de prueba ----------
Object.assign(GANCHOS_PRUEBA, {
  goyoYa() { eligePersonaje('goyo'); panel.hidden = true; empieza(); },
  goyoBasico(n) { if (!esGoyo()) return false; J.gy.niv = Math.max(0, Math.min(GY_EVO, n)); J.nivelBasico = J.gy.niv + 1; J.gy.gesto = null; return true; },
  goyoEvoluciona() { return goyoEvoluciona(); },
  goyoCartaBasico: () => (esGoyo() ? goyoCartaBasico(true) : null),
  goyoP: () => (esGoyo() ? gyP() : null),
  goyoInfinito(estado) {
    if (!esGoyo()) return false;
    const g = J.gy;
    if (estado === 'agrietado') { g.agriet = GY.agrietaDur[Math.min(g.infMas, 2)]; g.bloq = 0; } else { g.agriet = 0; g.bloq = 0; }
    return true;
  },
  goyoTele() { return goyoTele(); },
  goyoPurpura(tipo) { return goyoPurpuraTest(tipo); },
  goyoPerfectos(n) { return goyoPerfectosTest(n); },
  goyoSello(nombre) { return goyoSelloTest(nombre); },
  GY,
});
