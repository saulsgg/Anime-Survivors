'use strict';
/* Patada Manji: salta y cae con una patada en área. Medidas (PAT) y sellos (rebote, alto, aturde). */
registraArte('heroe-patada', 3, 1, false);              // con espejo
registraArte('patada-impacto', 5, 1);
registraArte('boton-patada', 2, 1);

const PAT = { espera: 8.0, prepara: 0.05, aire: 0.35, altura: 22, busca: 70, manual: 60, sinBlanco: 40, cluster: 44,
  radio: 44, dano: 40, fuerza: 110, tEmp: 0.12, aturde: 0.0, recupera: 0.08, tCuadro: 0.06, sacude: 0.16 };

// Sellos de la Patada (máximo 2 de los 3).
const SELLOS_PAT = {
  rebote: { nombre: 'Caída doble', texto: 'Rebota y cae otra vez un poco más adelante.', dist: 50, aire: 0.22, altura: 10, dano: 25 },
  alto: { nombre: 'Más alto', texto: 'Salta más alto y la caída cubre mucha más área.', aire: 0.5, altura: 36, radio: 64 },
  aturde: { nombre: 'Aturde', texto: 'La caída deja aturdidos a los monstruos.', aturde: 1.2 },
};

const selloPat = (id) => { const hb = J && J.habs.find((x) => x.id === 'patada'); return !!hb && hb.sellos.includes(id); };
const aireDe = () => selloPat('alto') ? SELLOS_PAT.alto.aire : PAT.aire;
const durPat = () => aireDe() + (selloPat('rebote') ? SELLOS_PAT.rebote.aire : 0) + PAT.recupera;

// Dónde cae: en manual, hacia donde caminas (60); si no, donde hay más monstruos a menos de 70.
function destinoPatada(hab) {
  const h = J.heroe;
  if (J.modo === 'manual') {
    const d = direccion(), m = Math.hypot(d.x, d.y);
    if (m > 0.001) return [h.x + d.x / m * PAT.manual, h.y + d.y / m * PAT.manual];
  }
  let mejor = null, mejorN = 0;
  for (const e of J.enemigos) {
    if (e.muerto || Math.hypot(e.x - h.x, e.y - h.y) > PAT.busca) continue;
    let n = 0;
    for (const o of J.enemigos) if (!o.muerto && Math.hypot(o.x - e.x, o.y - e.y) <= PAT.cluster) n++;
    if (n > mejorN) { mejorN = n; mejor = e; }
  }
  if (mejor) {
    let sx = 0, sy = 0, n = 0;
    for (const o of J.enemigos) if (!o.muerto && Math.hypot(o.x - mejor.x, o.y - mejor.y) <= PAT.cluster) { sx += o.x; sy += o.y; n++; }
    let x = sx / n, y = sy / n;
    const dx = x - h.x, dy = y - h.y, d = Math.hypot(dx, dy);
    if (d > PAT.busca) { x = h.x + dx / d * PAT.busca; y = h.y + dy / d * PAT.busca; }
    return [x, y];
  }
  return [h.x + hab.dx * PAT.sinBlanco, h.y + hab.dy * PAT.sinBlanco];
}

function ejecutaPat(hab) {
  const h = J.heroe;
  const [x1, y1] = destinoPatada(hab);
  const dx = x1 - h.x, dy = y1 - h.y, d = Math.hypot(dx, dy);
  if (d > 0.5) { hab.dx = dx / d; hab.dy = dy / d; }
  const alto = selloPat('alto'), reb = selloPat('rebote'), R = SELLOS_PAT.rebote;
  hab.p = { x0: h.x, y0: h.y, x1, y1, T: aireDe(), altura: alto ? SELLOS_PAT.alto.altura : PAT.altura, aterriza: 0, tramo: 0,
    mira: Math.abs(hab.dx) >= 0.15 ? (hab.dx > 0 ? 1 : -1) : h.mira,
    reb: reb ? { x2: x1 + hab.dx * R.dist, y2: y1 + hab.dy * R.dist, T: R.aire } : null, alturaAct: 0 };
  h.intocable = Math.max(h.intocable, durPat() + 0.05);
  polvo(h, 3);
}

// Caída: daño en óvalo, empuje y (con el sello) aturdir.
function aterrizaPat(x, y, dano) {
  SONIDO.toca('patada');
  const alto = selloPat('alto'), radio = alto ? SELLOS_PAT.alto.radio : PAT.radio;
  const aturde = selloPat('aturde') ? SELLOS_PAT.aturde.aturde : 0;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const dx = e.x - x, dy = e.y - y;
    if (Math.hypot(dx, dy * 2) > radio + e.radio) continue;
    const m = Math.hypot(dx, dy), a = Math.random() * Math.PI * 2;
    golpea(e, m > 0.001 ? dx / m : Math.cos(a), m > 0.001 ? dy / m : Math.sin(a), dano, PAT.fuerza, PAT.tEmp);
    if (!e.muerto && aturde > 0) e.atur = Math.max(e.atur, aturde);
  }
  efecto('patada-impacto', 0, 5, PAT.tCuadro, x, y, { suelo: true, ax: 48, ay: 36 });
  polvo({ vx: 0, vy: 1, x, y }, 3);
  J.sacude = Math.max(J.sacude, PAT.sacude);
  try { if (navigator.vibrate) navigator.vibrate(25); } catch (_) { /* sin vibración */ }
}

function avanzaPat(dt, hab) {
  const p = hab.p, h = J.heroe;
  if (!p) return;
  const t = hab.t;
  if (t < p.T) {                                        // salto hacia el punto de caída
    const k = t / p.T;
    h.x = p.x0 + (p.x1 - p.x0) * k; h.y = p.y0 + (p.y1 - p.y0) * k;
    p.alturaAct = Math.sin(Math.PI * k) * p.altura;
    p.tramo = 0;
    return;
  }
  if (p.aterriza < 1) {
    p.aterriza = 1; h.x = p.x1; h.y = p.y1; p.alturaAct = 0;
    aterrizaPat(p.x1, p.y1, PAT.dano);
  }
  if (p.reb && t < p.T + p.reb.T) {                     // rebote: cae otra vez más adelante
    const k = (t - p.T) / p.reb.T;
    h.x = p.x1 + (p.reb.x2 - p.x1) * k; h.y = p.y1 + (p.reb.y2 - p.y1) * k;
    p.alturaAct = Math.sin(Math.PI * k) * SELLOS_PAT.rebote.altura;
    p.tramo = 1;
    return;
  }
  if (p.reb && p.aterriza < 2) {
    p.aterriza = 2; h.x = p.reb.x2; h.y = p.reb.y2; p.alturaAct = 0;
    aterrizaPat(p.reb.x2, p.reb.y2, SELLOS_PAT.rebote.dano);
  }
  p.tramo = 2;
}

HABILIDADES.patada = {
  nombre: 'Patada Manji', texto: 'Salta y cae con una patada que golpea en área.',
  espera: PAT.espera, alcance: PAT.busca - 10, busca: PAT.busca, prepara: PAT.prepara, get pose() { return durPat(); }, poses: [0, 1], fijaHeroe: true,
  sellos: SELLOS_PAT,
  ejecuta: ejecutaPat,
  avanza: avanzaPat,
  // Despega (0), arriba encogido (1) y patada hacia abajo (2) justo antes de caer y al terminar. `oy`: cuánto sube del suelo.
  cuadroHeroe(hab) {
    const p = hab.p, h = J.heroe;
    if (!p) return { hoja: 'heroe-patada', cuadro: 0, mira: Math.abs(hab.dx) >= 0.15 ? (hab.dx > 0 ? 1 : -1) : h.mira, oy: 0 };
    let cuadro = 2;
    if (p.tramo === 0) { const k = hab.t / p.T; cuadro = k < 0.2 ? 0 : k < 0.7 ? 1 : 2; }
    else if (p.tramo === 1) { cuadro = (hab.t - p.T) / p.reb.T < 0.5 ? 1 : 2; }
    return { hoja: 'heroe-patada', cuadro, mira: p.mira, oy: -Math.round(p.alturaAct) };
  },
};
