'use strict';
/* Reglas: sellos y lista de habilidades, enemigos, daño, combo, esquivar, activar habilidades y el paso del juego. */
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
