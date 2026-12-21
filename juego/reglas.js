'use strict';
/* Reglas: enemigos, daño, combo, esquivar, activar habilidades y el paso del juego. */
// Cada habilidad vive en juego/habilidades/*.js y se registra en HABILIDADES (ver base.js). Máximo 2 sellos por habilidad.
const ESPACIOS_SELLO = 2;

// Noche v3: fuego azul de la evolución del básico (Puños de energía maldita). Medidas en docs/noche-medidas.md.
registraArte('fuego-azul', 4, 1);
registraArte('golpe-azul', 4, 1);
registraArte('quema-azul', 3, 1);
registraArte('onda-azul', 5, 1);
// Puños de fuego azul: una hoja por cada hoja del héroe, mismos cuadros × 4 parpadeos (herramientas/punos_fuego_arte.py).
registraArte('fuego-heroe', 10, 4);
registraArte('fuego-heroe-golpes', 10, 24);
registraArte('fuego-heroe-patada', 3, 4);
registraArte('fuego-heroe-barrido', 4, 4);
registraArte('fuego-heroe-embestida', 5, 4);
// Combo de 4 golpes: puño, puño, remate y Patada Manji (saltito + caída con golpe en círculo).
const COMBO = { manjiAire: 0.25, manjiRecupera: 0.08, manjiAltura: 10, manjiAvance: 12, manjiVeces: 2.5, manjiEmpuje: 170, manjiTEmp: 0.16,
  evoMas: 1.5, quemaDano: 3, quemaCada: 0.5, quemaDur: 1.5, ondaRadio: 44, ondaDano: 20 };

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

function creaEnemigo(nombre, elite) {
  nombre = nombre || elegirTipo();
  const tp = TIPOS[nombre], a = Math.random() * Math.PI * 2, r = radioAparicion();
  const x = J.heroe.x + Math.cos(a) * r, y = J.heroe.y - 14 + Math.sin(a) * r;
  const vida = tp.vida * (1 + J.t / 200) * (elite ? 10 : 1);
  const e = {
    tipo: nombre, sp: ARTE['enemigo-' + nombre],
    x, y,
    vida, vidaMax: vida, vel: tp.vel * (0.88 + Math.random() * 0.24), dano: tp.dano, radio: tp.radio, xp: elite ? tp.xp * 3 : tp.xp,
    mira: 1, golpe: 0, empuje: 0, ex: 0, ey: 0, fase: Math.random(), muerto: false, marca: 0, atur: 0,
    ang: Math.atan2(J.heroe.y - y, J.heroe.x - x), cuadro: 0,
  };
  if (elite) e.elite = true;
  J.enemigos.push(e);
  return e;
}

function apareceEnemigos(dt) {
  J.aparece -= dt;
  if (J.aparece > 0 || J.enemigos.length - J.rompibles.length >= 220) return;
  J.aparece = Math.max(0.25, 0.9 - J.t * 0.0011) * (typeof yogoFactorAparece === 'function' ? yogoFactorAparece() : 1);   // con Yogo, la mitad de monstruos
  const lote = 1 + Math.floor(J.t / 150);
  for (let i = 0; i < lote; i++) creaEnemigo();
}

function chispa(x, y, color, cuantas) {
  if (OPC.ligero) cuantas = Math.ceil(cuantas / 2);
  for (let i = 0; i < cuantas; i++) {
    const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40;
    J.chispas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.18 + Math.random() * 0.14, color });
  }
}

// Polvo de los pies: cuadritos de 1 px que suben un poco y se van.
const COLOR_POLVO = ['#8a8794', '#6b6876'];
function polvo(h, cuantas) {
  if (OPC.ligero) cuantas = Math.ceil(cuantas / 2);
  const rap = Math.hypot(h.vx, h.vy) || 1, ux = h.vx / rap, uy = h.vy / rap;
  for (let i = 0; i < cuantas; i++) {
    J.polvo.push({ x: h.x - ux * 4 + (Math.random() - 0.5) * 4, y: h.y - uy * 2 + Math.random() * 2, t: 0, color: COLOR_POLVO[i & 1] });
  }
}

// Nombre para mostrar de cada fuente de daño (pantalla de fin).
const NOMBRES_FUENTE = { basico: 'Combo básico', manji: 'Patada Manji', quema: 'Fuego azul', otro: 'Otros', zarpazo: 'Zarpazos', desmantelar: 'Desmantelar', partir: 'Partir', red: 'Red de cortes', flecha: 'Flecha de fuego', santuario: 'Santuario', entrada: 'Entrada de la forma', talisman: 'Talismán' };
function nombreFuente(id) {
  if (HABILIDADES[id]) return HABILIDADES[id].nombre;
  return NOMBRES_FUENTE[id] || id;
}

// Números de daño flotantes (se dibujan en CAPAS.encima, ver abajo).
const NUM = { dur: 0.6, sube: 10, parpadeo: 0.15, repite: 0.12 };
function numeroDano(e, dano) {
  const lista = J.numeros, v = Math.round(dano);
  const previo = lista.find((n) => n.e === e && n.t < NUM.repite);
  if (previo) { previo.v += v; previo.oro = previo.v >= 40; return; }
  const max = OPC.ligero ? 15 : 40;
  while (lista.length >= max) lista.shift();             // el más viejo
  lista.push({ e, x: e.x, y: e.y - e.sp.h - 2, v, t: 0, desvio: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 4), oro: v >= 40 });
}

// Solo daño (sin empuje): quita vida, destello blanco y, si muere, suelta energía.
function lastima(e, dano, fuente) {
  if (e.rompible) { rompe(e); return; }               // cosa de la calle: se rompe y nada más (objetos.js)
  if (e.yogo) { dano = yogoDano(e, dano); if (dano <= 0) return; }   // Yogo: inmune al entrar, +daño si está aturdido (yogo.js)
  if (fuente !== 'talisman') dano *= J.fuerza;        // carta «Fuerza»: +20 % a todo (cada vez)
  const util = Math.max(0, Math.min(dano, e.vida));      // no cuenta daño de más sobre monstruos muertos
  if (util > 0) { const k = fuente || 'otro'; J.danoPor[k] = (J.danoPor[k] || 0) + util; }
  if (OPC.numeros && dano >= 1) numeroDano(e, dano);
  e.vida -= dano;
  // destello blanco como parpadeo: con daño seguido (Santuario, zarpazos) no se queda blanco
  if (!(e.blancoT > J.t)) { e.golpe = 0.09; e.blancoT = J.t + 0.22; }
  if (e.vida <= 0 && !e.muerto) {
    e.muerto = true;
    J.bajas += 1;
    J.gemas.push({ x: e.x, y: e.y - 3, v: e.xp });
    if (!e.sinFantasma) creaFantasma(e);               // muerte visual: blanco, aplastado con tramado y chispas (abajo)
    for (const f of AL_MORIR) f(e);
  }
}

// ---------- muerte visual: «fantasma» de dibujo (no choca ni recibe daño; el monstruo ya está muerto para el juego) ----------
const FANT = { blanco: 0.07, aplasta: 0.15, dur: 0.3, maxVivos: 40, maxLigero: 20, gravedad: 220 };
const COLORES_MONSTRUO = new WeakMap();
// Los dos colores más usados del dibujo (sin los oscuros); si no hay, morado de la paleta.
function coloresDe(im) {
  let r = COLORES_MONSTRUO.get(im);
  if (r) return r;
  r = ['#9a8ad6', '#6a58a8'];
  try {
    const d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data, cuenta = {};
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 200 || d[i] + d[i + 1] + d[i + 2] < 180) continue;
      const k = '#' + ((1 << 24) | (d[i] << 16) | (d[i + 1] << 8) | d[i + 2]).toString(16).slice(1);
      cuenta[k] = (cuenta[k] || 0) + 1;
    }
    const orden = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a]);
    if (orden.length >= 2) r = [orden[0], orden[1]]; else if (orden.length === 1) r = [orden[0], '#9a8ad6'];
  } catch (err) { /* sin lectura de pixeles: se queda el morado */ }
  COLORES_MONSTRUO.set(im, r);
  return r;
}
function creaFantasma(e) {
  const sp = e.sp, cu = sp.cuad[e.cuadro] || sp.cuad[0];
  const im = e.mira > 0 ? cu.der : cu.izq;
  const px = e.px === undefined ? Math.round(e.x) : e.px, py = e.py === undefined ? Math.round(e.y) : e.py;
  const brinco = sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2;
  const col = coloresDe(cu.der), n = e.jefe ? 10 : OPC.ligero ? 3 : 5, esc = e.jefe ? 2 : 1;
  const chis = [];
  for (let i = 0; i < n; i++) {
    chis.push({ x: px + (Math.random() - 0.5) * sp.w * 0.6, y: py - sp.h * (0.2 + Math.random() * 0.5),
      vx: (Math.random() - 0.5) * 60 * esc, vy: -(25 + Math.random() * 35) * esc, c: col[i & 1] });
  }
  const lim = OPC.ligero ? FANT.maxLigero : FANT.maxVivos;
  while (J.fantasmas.length >= lim) J.fantasmas.shift();        // el más viejo
  J.fantasmas.push({ im, sil: silueta(im, COLOR.crema), px, py, w: sp.w, h: sp.h, brinco, t: 0, etapa: 0, lienzo: null, chis });
}
function actualizaFantasmas(dt) {
  for (const g of J.fantasmas) {
    g.t += dt;
    for (const c of g.chis) { c.x += c.vx * dt; c.y += c.vy * dt; c.vy += FANT.gravedad * dt; }
  }
  J.fantasmas = J.fantasmas.filter((g) => g.t < FANT.dur);
}

// Daño y empuje a un enemigo. (dx, dy): dirección del golpe; fuerza en px/s durante `tEmp` s.
function golpea(e, dx, dy, dano, fuerza, tEmp, fuente) {
  lastima(e, dano, fuente);
  if (e.rompible) return;
  const k = e.elite ? 0.3 : 1;                          // los élites casi no se mueven
  e.ex = dx * fuerza * k;
  e.ey = dy * fuerza * k;
  e.empuje = tEmp;
}

// ---------- combo cuerpo a cuerpo ----------
const PECHO = 12;                                       // el pecho del héroe: y - 12
const centroY = (e) => e.y - e.sp.h * 0.45;

// Enemigo vivo más cercano (distancia del pecho al centro menos su radio); null si ninguno está a tiro.
// conRomp = true: los rompibles (cajas, bote...) también cuentan; solo lo usan los ataques básicos, no las habilidades.
function masCercano(tiro, conRomp) {
  const h = J.heroe, ox = h.x, oy = h.y - PECHO;
  let mejor = null, mejorD = tiro;
  for (const e of J.enemigos) {
    if (e.muerto || (e.rompible && !conRomp)) continue;
    const d = Math.hypot(e.x - ox, centroY(e) - oy) - e.radio;
    if (d <= mejorD) { mejorD = d; mejor = e; }
  }
  return mejor;
}
function blancoCerca(apunta) {
  const h = J.heroe, ox = h.x, oy = h.y - PECHO;
  const mejor = masCercano(24 * J.arma.alcance, true);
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
    golpea(e, dx, dy, dano, fuerza, tEmp, 'basico');
    if (a.evo) quema(e);
    if (++dados <= maxFx) { if (a.evo) efecto('golpe-azul', 0, 4, 0.04, e.x, centroY(e)); else efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e)); }
  }
  SONIDO.toca('puno', { vol: remate ? 1 : 0.7 });
  const fila = renglonDireccion(dx, dy);
  if (remate) {
    efecto('remate-arco', fila, 4, 0.045, ox + dx * 17 * al, oy + dy * 17 * al);
    efecto('remate-impacto', 0, 4, 0.05, ox + dx * 22 * al, oy + dy * 22 * al);
    if (dados > 0) {
      J.sacude = 0.10;
      J.pausa = 0.05;
      vibra(15);
    }
  } else {
    efecto('golpe-arco', fila, 3, 0.04, ox + dx * 13 * al, oy + dy * 13 * al);
  }
  a.pose = remate ? 3 : fase;
  a.durPose = a.tPose = remate ? 0.18 : 0.12;
}

// ---------- evolución: quemadura azul ----------
function quema(e) {
  if (e.rompible || e.muerto) return;
  if (!(e.quemaT > 0)) e.quemaTic = COMBO.quemaCada;
  e.quemaT = COMBO.quemaDur;
}
function actualizaQuema(dt) {
  for (const e of J.enemigos) {
    if (!(e.quemaT > 0)) continue;
    if (e.muerto) { e.quemaT = 0; continue; }
    e.quemaT -= dt;
    e.quemaTic -= dt;
    while (e.quemaTic <= 0 && !e.muerto) { e.quemaTic += COMBO.quemaCada; lastima(e, COMBO.quemaDano, 'quema'); }
  }
}

// ---------- Patada Manji (cuarto golpe) ----------
function empiezaManji() {
  const h = J.heroe, a = J.arma, b = blancoCerca(true);
  let x1 = h.x, y1 = h.y;
  if (b) {                                              // un saltito hacia el monstruo
    const vx = b.x - h.x, vy = b.y - h.y, m = Math.hypot(vx, vy);
    if (m > 0.001) { const d = Math.min(COMBO.manjiAvance, Math.max(0, m - b.radio)); x1 = h.x + vx / m * d; y1 = h.y + vy / m * d; }
  }
  a.manji = { t: 0, x0: h.x, y0: h.y, x1, y1, alt: 0, cae: false, mira: Math.abs(a.dx) >= 0.15 ? (a.dx > 0 ? 1 : -1) : h.mira };
  h.intocable = Math.max(h.intocable, COMBO.manjiAire + COMBO.manjiRecupera + 0.05);
  polvo(h, 2);
}
function aterrizaManji(x, y) {
  const a = J.arma, dano = a.dano * COMBO.manjiVeces, R = a.manjiRadio;
  SONIDO.toca('patada');
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const dx = e.x - x, dy = centroY(e) - y;
    if (Math.hypot(dx, dy) > R + e.radio) continue;
    const m = Math.hypot(dx, dy), ang = Math.random() * Math.PI * 2;
    golpea(e, m > 0.001 ? dx / m : Math.cos(ang), m > 0.001 ? dy / m : Math.sin(ang), dano, COMBO.manjiEmpuje * a.empuje, COMBO.manjiTEmp, 'manji');
    if (a.evo) quema(e);
  }
  efecto('patada-impacto', 0, 5, 0.06, x, y, { suelo: true, ax: 48, ay: 36 });
  if (a.evo) {                                          // onda azul de la evolución
    for (const e of J.enemigos) {
      if (e.muerto) continue;
      if (Math.hypot(e.x - x, centroY(e) - y) > COMBO.ondaRadio + e.radio) continue;
      lastima(e, COMBO.ondaDano, 'quema');
      quema(e);
    }
    efecto('onda-azul', 0, 5, 0.06, x, y, { suelo: true, ax: 48, ay: 36 });
  }
  polvo({ vx: 0, vy: 1, x, y }, 3);
  J.sacude = Math.max(J.sacude, 0.14);
  vibra(20);
}
function avanzaManji(dt) {
  const a = J.arma, h = J.heroe, m = a.manji;
  m.t += dt;
  const T = COMBO.manjiAire;
  if (m.t < T) {
    const k = m.t / T;
    h.x = m.x0 + (m.x1 - m.x0) * k; h.y = m.y0 + (m.y1 - m.y0) * k;
    m.alt = Math.sin(Math.PI * k) * COMBO.manjiAltura;
    h.vx = h.vy = 0; h.moviendo = false;
    return;
  }
  if (!m.cae) { m.cae = true; h.x = m.x1; h.y = m.y1; m.alt = 0; aterrizaManji(h.x, h.y); }
  if (m.t >= T + COMBO.manjiRecupera) { a.manji = null; a.fase = 0; a.reloj = 0.45 * a.ritmo; a.pose = -1; a.tPose = 0; }
}
// Qué dibujo del héroe toca durante el salto (dibujo.js).
function cuadroManji() {
  const m = J.arma.manji;
  if (!m) return null;
  let cuadro = 2;
  if (m.t < COMBO.manjiAire) { const k = m.t / COMBO.manjiAire; cuadro = k < 0.2 ? 0 : k < 0.7 ? 1 : 2; }
  return { hoja: 'heroe-patada', cuadro, mira: m.mira, oy: -Math.round(m.alt) };
}

function combo(dt) {
  if (esGoyo()) return;                                  // Goyo ataca con Azul y Rojo (goyo.js)
  const h = J.heroe, a = J.arma;
  if (a.manji) { avanzaManji(dt); return; }            // en el aire: el combo espera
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
    if (a.prepara <= 0) { a.prepara = 0; blancoCerca(true); pega(2); a.fase = 3; a.reloj = 0.28 * a.ritmo; }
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
  if (a.fase === 3) { empiezaManji(); return; }          // cuarto golpe: Patada Manji
  if (a.fase < 2) { pega(a.fase); a.fase += 1; a.reloj = 0.20 * a.ritmo; }
  else { a.prepara = 0.14 * a.ritmo; a.pose = 2; a.tPose = 1; a.durPose = 1; }
}

// ---------- esquivar ----------
const ESQ = { dist: 56, dur: 0.16, despues: 0.08, espera: 2.5 };
function esquiva() {
  if (!J || J.estado !== 'jugando') return false;
  if (esGoyo()) return goyoTele();                       // Goyo: teletransporte (goyo.js)
  const h = J.heroe;
  if (typeof choqueBloquea === 'function' && choqueBloquea()) return false;   // sin esquivar en el choque ni inmóvil por el empate
  if (h.esqT > 0 || h.esqEspera > 0 || J.hab || J.arma.manji) return false;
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
  if (!J || !HABILIDADES[id] || J.habs.some((x) => x.id === id) || J.habs.length >= MAX_HABS) return false;
  J.habs.push({ id, espera: 0, sellos: [] });
  return true;
}

// Pone un sello en la habilidad dueña de ese sello (si hay espacio y no lo tiene). `i`: espacio de la habilidad (opcional).
function daSello(id, i) {
  if (!J) return false;
  const hb = i === undefined ? J.habs.find((x) => HABILIDADES[x.id].sellos[id]) : J.habs[i];
  if (!hb || !HABILIDADES[hb.id].sellos[id] || hb.sellos.includes(id) || hb.sellos.length >= ESPACIOS_SELLO) return false;
  hb.sellos.push(id);
  return true;
}

// Activa la habilidad del espacio i (si se puede ahora).
function activaHab(i) {
  if (!J || J.estado !== 'jugando') return false;
  if (typeof choqueBloquea === 'function' && choqueBloquea()) return false;
  if (enForma()) return activaHabForma(i);              // en la forma los botones son los de la forma
  const hb = J.habs[i], h = J.heroe;
  if (!hb || hb.espera > 0 || h.esqT > 0 || J.hab) return false;
  const def = HABILIDADES[hb.id];
  const b = masCercano(def.busca);
  let dx = h.ux, dy = h.uy;
  if (b) {
    const vx = b.x - h.x, vy = centroY(b) - (h.y - PECHO), m = Math.hypot(vx, vy);
    if (m > 0.001) { dx = vx / m; dy = vy / m; }
  }
  hb.espera = def.espera;
  J.hab = { id: hb.id, t: 0, fase: 0, dx, dy, av: 0 };
  return true;
}

function habilidades(dt) {
  const h = J.heroe, a = J.arma;
  for (const hb of J.habs) if (hb.espera > 0) hb.espera -= dt * J.ritmoHab;   // carta «Ritmo»
  const hab = J.hab;
  if (hab) {
    const def = HABILIDADES[hab.id];
    hab.t += dt;
    a.dx = hab.dx; a.dy = hab.dy;                       // hacia dónde mira el héroe
    if (hab.fase === 0) {
      a.pose = def.poses[0]; a.tPose = 1; a.durPose = 1;
      if (hab.t >= def.prepara) { hab.fase = 1; hab.t = 0; def.ejecuta(hab); }
    }
    if (hab.fase === 1) {
      a.pose = def.poses[1]; a.durPose = def.pose; a.tPose = Math.max(0.001, def.pose - hab.t);
      if (def.avanza) def.avanza(dt, hab);
      if (hab.t >= def.pose) {
        J.hab = null;
        a.pose = -1; a.tPose = 0; a.fase = 0; a.prepara = 0; a.reloj = Math.max(a.reloj, 0.25);
      }
    }
  } else if (J.modo === 'auto' && h.esqT <= 0 && !enForma()) {          // cada habilidad lista sale sola si hay monstruo en SU alcance
    for (let i = 0; i < J.habs.length; i++) {
      if (HABILIDADES[J.habs[i].id].estrella) continue;   // la estrella es un botón (divergente.js: actualizaEstrella)
      if (J.habs[i].espera <= 0 && masCercano(HABILIDADES[J.habs[i].id].alcance)) { activaHab(i); break; }
    }
  }
  for (const id in HABILIDADES) if (HABILIDADES[id].actualiza) HABILIDADES[id].actualiza(dt);   // ecos, ondas, escombros, grietas, rocas...
}

// ---------- golpe recibido: solo dibujo (blanco fijo, empuje de 2 px y chispa roja) ----------
const GOLPE_FX = { blanco: 0.08, empuje: 0.08, dur: 0.12, px: 2 };
function golpeVisual(e, h) {
  const dx = h.x - e.x, dy = h.y - e.y, m = Math.hypot(dx, dy);
  if (m > 0.001) { h.golpeUx = dx / m; h.golpeUy = dy / m; } else { h.golpeUx = 0; h.golpeUy = 0; }   // lado contrario al enemigo
  J.golpesFx.push({ x: (h.x + e.x) / 2, y: (h.y - PECHO + centroY(e)) / 2, t: 0, v: Math.random() < 0.5 ? 1 : -1 });
}

function paso(dt) {
  if (J.pausa > 0) { J.pausa -= dt; return; }         // pausa de impacto: el mundo se detiene un instante
  if (typeof pasoChoque === 'function' && pasoChoque(dt)) return;   // choque de dominios: todo congelado (choque.js)
  if (pasoEntradaForma(dt)) return;                   // entrada de la forma: todo congelado (forma.js)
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
  else if ((J.arma.manji && !enForma()) || (J.hab && HABILIDADES[J.hab.id].fijaHeroe) || (esGoyo() && J.gy && J.gy.carga)) {   // la habilidad mueve al héroe (Embestida): la palanca no cuenta
    h.vx = 0; h.vy = 0; h.moviendo = false;
  }
  else {
  const quiere = dir.x !== 0 || dir.y !== 0, tope = h.vel * producto(MULT_VEL);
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
    if (e.rompible || e.propio) continue;             // quietos, sin daño (objetos.js) / Yogo y sus insectos se mueven solos (yogo.js)
    let dx = h.x - e.x, dy = h.y - e.y, d = Math.hypot(dx, dy) || 1;
    const dReal = d;                                   // distancia de verdad al héroe (para el daño)
    if (e.guardia) {                                   // guardián de un altar: no persigue lejos; si el héroe se va, vuelve al altar (altares.js)
      const o = guardiaRumbo(e, h);
      if (o) { dx = o.dx; dy = o.dy; d = o.d; }
    }
    if (d > lejos && !e.guardia) {            // se quedó muy atrás: vuelve a entrar por la orilla
      const a = Math.random() * Math.PI * 2, r = radioAparicion();
      e.x = h.x + Math.cos(a) * r;
      e.y = h.y - 14 + Math.sin(a) * r;
      e.ang = Math.atan2(h.y - e.y, h.x - e.x);
      continue;
    }
    if (!e.congInit) iniciaCongelado(e);               // nace congelado si hay un reloj activo (objetos.js)
    const helado = e.congHasta > J.t;
    if (helado) { if (e.empuje > 0) e.empuje -= dt; }   // congelado: ni se mueve ni empujado
    else if (e.empuje > 0) { e.empuje -= dt; e.x += e.ex * dt; e.y += e.ey * dt; }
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
        const v = e.vel * (e.tipo === 'masa' ? (e.cuadro === 0 ? 1.5 : 0.5) : 1) * (e.lento > 0 ? 1 - SELLOS_EMB.estela.lento : 1) * (e.frenoV || 1) * dt;   // frenoV: el Infinito de Goyo
        e.x += Math.cos(e.ang) * v;
        e.y += Math.sin(e.ang) * v;
      }
    }
    if (dx > 4) e.mira = 1; else if (dx < -4) e.mira = -1;   // no voltea si lo tiene justo arriba o abajo
    if (e.golpe > 0) e.golpe -= dt;
    if (e.marca > 0) e.marca -= dt;
    if (e.atur > 0) e.atur -= dt;
    if (e.lento > 0) e.lento -= dt;
    if (!helado && e.atur <= 0 && dReal < e.radio + 5 && goyoPuedeGolpear(e, dt) && h.inv <= 0 && h.intocable <= 0) {
      h.vida -= e.dano * producto(MULT_DANO_RECIBIDO);
      h.inv = 0.6;
      golpeVisual(e, h);
      J.sacude = 0.15;
      vibra(30);
    }
  }
  // que no se encimen
  const en = J.enemigos;
  for (let i = 0; i < en.length; i++) {
    const a = en[i];
    if (a.rompible) continue;
    for (let k = i + 1; k < en.length; k++) {
      const b = en[k];
      if (b.rompible) continue;
      if (a.congHasta > J.t || b.congHasta > J.t) continue;
      const dx = b.x - a.x, dy = b.y - a.y, r = (a.radio + b.radio) * 0.75;
      if (dx > r || dx < -r || dy > r || dy < -r) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 >= r * r || d2 === 0) continue;
      const d = Math.sqrt(d2), m = (r - d) / d * 0.25;
      a.x -= dx * m; a.y -= dy * m;
      b.x += dx * m; b.y += dy * m;
    }
  }

  // ataque automático: combo de 3 golpes
  if (!enForma()) combo(dt); else J.arma.manji = null;                          // en la forma el básico son los zarpazos (forma.js)
  habilidades(dt);
  actualizaQuema(dt);
  actualizaForma(dt);
  actualizaObjetos(dt);
  actualizaBotin(dt);                                   // monedas, bolsas y movimientos del suelo (tienda.js)
  actualizaAltares(dt);                                 // altares, guardianes y dedos (altares.js)
  if (typeof actualizaYogo === 'function') actualizaYogo(dt);   // jefe Yogo (yogo.js)
  actualizaGoyo(dt);                                    // Goyo: Azul y Rojo, teletransporte, Infinito (goyo.js)
  for (const f of J.efectos) f.t += dt;
  J.efectos = J.efectos.filter((f) => f.t < f.total);
  J.enemigos = en.filter((e) => !e.muerto);

  // energía (experiencia)
  for (const g of J.gemas) {
    const dx = h.x - g.x, dy = h.y - 8 - g.y, d = Math.hypot(dx, dy) || 1;
    if (d < 7) { SONIDO.toca('gema', { vol: 0.4, varia: 0.1 }); g.v = -g.v; J.xp += -g.v; continue; }
    if (d < J.iman || g.iman) { g.iman = true; g.x += dx / d * 150 * dt; g.y += dy / d * 150 * dt; }
  }
  J.gemas = J.gemas.filter((g) => g.v > 0);
  if (J.gemas.length > 400) J.gemas.splice(0, J.gemas.length - 400);

  actualizaFantasmas(dt);
  for (const g of J.golpesFx) g.t += dt;
  J.golpesFx = J.golpesFx.filter((g) => g.t < GOLPE_FX.dur);
  for (const c of J.chispas) { c.x += c.vx * dt; c.y += c.vy * dt; c.vida -= dt; }
  J.chispas = J.chispas.filter((c) => c.vida > 0);
  for (const n of J.numeros) { n.t += dt; }
  J.numeros = J.numeros.filter((n) => n.t < NUM.dur);
  for (const p of J.polvo) p.t += dt;
  J.polvo = J.polvo.filter((p) => p.t < 0.25);

  if (h.vida <= 0 && !intentaRevivir()) { h.vida = 0; termina(); return; }
  if (J.t >= 1200 && !J.ganado) { J.ganado = true; termina(true); return; }
  if (J.xp >= J.xpMeta) subeNivel();
}

// ---------- dibujo de los números de daño: letra 3x5 con contorno de 1 px, un pixel de letra = un pixel del juego ----------
const DIGITOS = {
  10: ['000', '010', '111', '010', '000'],              // el «+»
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'],
  3: ['111', '001', '111', '001', '111'], 4: ['101', '101', '111', '001', '001'], 5: ['111', '100', '111', '001', '111'],
  6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'],
  9: ['111', '101', '111', '001', '111'],
};
const HOJA_NUM = {};                                      // color -> 10 canvas (cada dígito con su contorno, 5x7)
function digitosColor(color) {
  if (HOJA_NUM[color]) return HOJA_NUM[color];
  const lista = [];
  for (let d = 0; d <= 10; d++) {
    const c = document.createElement('canvas'), x = c.getContext('2d');
    c.width = 5; c.height = 7;
    const m = DIGITOS[d];
    x.fillStyle = COLOR.oscuro;
    for (let py = 0; py < 5; py++) for (let px = 0; px < 3; px++) {
      if (m[py][px] !== '1') continue;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) x.fillRect(px + 1 + ox, py + 1 + oy, 1, 1);
    }
    x.fillStyle = color;
    for (let py = 0; py < 5; py++) for (let px = 0; px < 3; px++) if (m[py][px] === '1') x.fillRect(px + 1, py + 1, 1, 1);
    lista.push(c);
  }
  return (HOJA_NUM[color] = lista);
}
CAPAS.encima.push(() => {
  if (!J || !J.numeros.length) return;
  for (const n of J.numeros) {
    if (!OPC.numeros && !n.verde) continue;             // los «+N» de curación salen siempre
    if (n.t > NUM.dur - NUM.parpadeo && Math.floor(n.t / 0.04) % 2) continue;   // parpadeo final, sin transparencias
    const k = n.t / NUM.dur, txt = String(n.v), hoja = digitosColor(n.verde ? VERDE : n.oro ? COLOR.oro : COLOR.crema);
    const ancho = txt.length * 4 + 1;                   // 3 de letra + 1 de espacio por dígito, más el contorno
    const x = Math.round(n.x + n.desvio * k - ancho / 2), y = Math.round(n.y - NUM.sube * k);
    for (let i = 0; i < txt.length; i++) ctx.drawImage(hoja[txt[i] === '+' ? 10 : txt.charCodeAt(i) - 48], x + i * 4, y);
  }
});
