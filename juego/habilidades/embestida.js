'use strict';
/* Embestida: carrera en línea recta que golpea todo, remate que marca y sus sellos (más larga, ida y vuelta, estela). */
const EMB = { espera: 7.0, prepara: 0.08, dist: 80, dur: 0.22, ancho: 8, dano: 22, fuerza: 120, tEmp: 0.12, busca: 100, dMin: 40,
  remate: 0.10, tCuadro: 0.06, estelaCada: 0.06, estelaVida: 0.18, sacude: 0.08, pausa: 0.04,
  final: { radio: 18, dano: 15, fuerza: 90, tEmp: 0.10, delante: 14 } };

// Sellos de la Embestida (máximo 2 de los 3).
const SELLOS_EMB = {
  larga: { nombre: 'Más larga', texto: 'La carrera llega mucho más lejos.', dist: 130, dur: 0.32 },
  vuelta: { nombre: 'Ida y vuelta', texto: 'Al terminar, regresa corriendo golpeando otra vez y marcando.' },
  estela: { nombre: 'Deja estela', texto: 'Deja un rastro que lastima y frena a quien lo pisa.',
    dur: 2.5, cada: 0.4, dano: 5, lento: 0.6, sep: 8, parpadea: 0.4, ancho: 6, tCuadro: 0.1 },
};

const selloEmb = (id) => { const hb = J && J.habs.find((x) => x.id === 'embestida'); return !!hb && hb.sellos.includes(id); };
const medidasEmb = () => selloEmb('larga') ? SELLOS_EMB.larga : EMB;                         // { dist, dur } del trayecto
const duraEmb = () => { const T = medidasEmb().dur; return T + EMB.remate + (selloEmb('vuelta') ? T : 0); };

// Distancia de un punto a un segmento.
function distSegmento(px, py, ax, ay, bx, by) {
  const vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy;
  const k = l2 > 0 ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / l2)) : 0;
  return Math.hypot(px - (ax + vx * k), py - (ay + vy * k));
}

// Hacia dónde corre: lo que muevas; si estás quieto, el monstruo más cercano entre 40 y 100; si no, hacia donde miras.
function direccionEmbestida() {
  const h = J.heroe, d = direccion(), m = Math.hypot(d.x, d.y);
  if (m > 0.001) return [d.x / m, d.y / m];
  const ox = h.x, oy = h.y - PECHO;
  let banda = null, bandaD = 1e9, cerca = null, cercaD = 1e9;
  for (const e of J.enemigos) {
    if (e.muerto || e.rompible) continue;
    const dd = Math.hypot(e.x - ox, centroY(e) - oy) - e.radio;
    if (dd >= EMB.busca) continue;
    if (dd < cercaD) { cercaD = dd; cerca = e; }
    if (dd >= EMB.dMin && dd < bandaD) { bandaD = dd; banda = e; }
  }
  const b = banda || cerca;
  if (b) {
    const vx = b.x - ox, vy = centroY(b) - oy, mm = Math.hypot(vx, vy);
    if (mm > 0.001) return [vx / mm, vy / mm];
  }
  return [h.mira, 0];
}

const miraDe = (dx, previa) => dx < -0.15 ? -1 : dx > 0.15 ? 1 : previa;

function ejecutaEmbestida(hab) {
  const h = J.heroe, M = medidasEmb(), vuelta = selloEmb('vuelta');
  const [dx, dy] = direccionEmbestida();
  hab.dx = dx; hab.dy = dy;
  const mira = miraDe(dx, h.mira);
  hab.e = { sx: h.x, sy: h.y, dx, dy, L: M.dist, T: M.dur, vuelta, tocados: new Set(), px: h.x, py: h.y, mira, miraLeg: mira,
    fase: 'ida', final: false, est: 0, ex: h.x + dx * M.dist, ey: h.y + dy * M.dist };
  h.intocable = Math.max(h.intocable, duraEmb() + 0.02);
  SONIDO.toca('embestida');
  if (selloEmb('estela')) {                             // el rastro se queda en el trayecto de ida (la vuelta pasa por el mismo lugar)
    const S = SELLOS_EMB.estela, n = Math.floor(M.dist / S.sep) + 1, manchas = [];
    for (let k = 0; k < n; k++) manchas.push({ x: h.x + dx * k * S.sep, y: h.y + dy * k * S.sep, fase: k * 0.07, nace: k * S.sep / M.dist * M.dur });
    J.rastros.push({ x0: h.x, y0: h.y, x1: h.x + dx * M.dist, y1: h.y + dy * M.dist, T: M.dur, t: 0, tic: S.cada, manchas });
  }
}

// Daña a quien toca el hilo de la carrera de (ax,ay) a (bx,by) (alturas del pecho); los avienta a los lados. `marca`: en la vuelta marca.
function barreEmbestida(e, ax, ay, bx, by, ux, uy, marca) {
  let n = 0;
  for (const m of J.enemigos) {
    if (m.muerto || e.tocados.has(m)) continue;
    if (distSegmento(m.x, centroY(m), ax, ay - PECHO, bx, by - PECHO) > EMB.ancho + m.radio) continue;
    e.tocados.add(m);
    const s = -uy * (m.x - bx) + ux * (centroY(m) - (by - PECHO));    // de qué lado de la carrera está
    const lado = Math.abs(s) < 0.5 ? (Math.random() < 0.5 ? -1 : 1) : (s > 0 ? 1 : -1);
    golpea(m, -uy * lado, ux * lado, EMB.dano, EMB.fuerza, EMB.tEmp, 'embestida');
    if (marca && !m.muerto) m.marca = DIV.marca;
    if (++n <= 3) efecto('golpe-impacto', 0, 3, 0.04, m.x, centroY(m));
  }
  if (n > 0) J.sacude = Math.max(J.sacude, 0.05);
}

// Golpe final al frente del héroe: daña y marca.
function golpeFinalEmbestida(e) {
  const h = J.heroe, F = EMB.final;
  const cx = h.x + e.dx * F.delante, cy = h.y - PECHO + e.dy * F.delante;
  let n = 0;
  for (const m of J.enemigos) {
    if (m.muerto || Math.hypot(m.x - cx, centroY(m) - cy) > F.radio + m.radio) continue;
    golpea(m, e.dx, e.dy, F.dano, F.fuerza, F.tEmp, 'embestida');
    if (!m.muerto) m.marca = DIV.marca;
    n++;
  }
  efecto('embestida-golpe', 0, 4, 0.05, cx, cy);
  if (n > 0) { J.sacude = Math.max(J.sacude, EMB.sacude); J.pausa = Math.max(J.pausa, EMB.pausa); }
  vibra(n > 0 ? 20 : 8);
}

function avanzaEmbestida(dt, hab) {
  const e = hab.e, h = J.heroe;
  if (!e) return;
  const t = hab.t, T = e.T;
  let x, y, corre = false, ux = e.dx, uy = e.dy;
  if (t < T) { const p = t / T; x = e.sx + e.dx * e.L * p; y = e.sy + e.dy * e.L * p; corre = true; e.fase = 'ida'; }
  else {
    x = e.ex; y = e.ey; e.fase = 'remate';
    if (!e.final) { e.final = true; barreEmbestida(e, e.px, e.py, x, y, e.dx, e.dy, false); h.x = x; h.y = y; golpeFinalEmbestida(e); }
    const t2 = t - T - EMB.remate;
    if (e.vuelta && t2 >= 0) {
      const p = Math.min(1, t2 / T);
      x = e.ex - e.dx * e.L * p; y = e.ey - e.dy * e.L * p; corre = true; e.fase = 'vuelta'; ux = -e.dx; uy = -e.dy;
      if (!e.vueltaIni) { e.vueltaIni = true; SONIDO.toca('embestida'); e.tocados = new Set(); e.px = e.ex; e.py = e.ey; e.miraLeg = miraDe(-e.dx, e.mira); }
    }
  }
  if (corre) {
    barreEmbestida(e, e.px, e.py, x, y, ux, uy, e.fase === 'vuelta');
    e.est -= dt;
    while (e.est <= 0) { e.est += EMB.estelaCada; J.estelasE.push({ x, y, t: 0, mira: e.miraLeg }); efecto('ita-polvo', 0, 4, 0.07, x - ux * 6, y - 7); }
  }
  h.x = x; h.y = y; e.px = x; e.py = y;
}

function actualizaEmbestida(dt) {
  for (const s of J.estelasE) s.t += dt;
  J.estelasE = J.estelasE.filter((s) => s.t < EMB.estelaVida);
  const S = SELLOS_EMB.estela;
  for (const r of J.rastros) {
    r.t += dt;
    const p = Math.min(1, r.t / r.T), bx = r.x0 + (r.x1 - r.x0) * p, by = r.y0 + (r.y1 - r.y0) * p;
    const dana = r.t >= r.tic;
    if (dana) r.tic += S.cada;
    for (const m of J.enemigos) {
      if (m.muerto || r.t >= S.dur) continue;
      if (distSegmento(m.x, m.y, r.x0, r.y0, bx, by) > S.ancho + m.radio * 0.5) continue;
      m.lento = 0.1;
      if (dana) lastima(m, S.dano, 'embestida');
    }
  }
  J.rastros = J.rastros.filter((r) => r.t < SELLOS_EMB.estela.dur);
}

HABILIDADES.embestida = {
  nombre: 'Embestida', texto: 'Corre en línea recta golpeando todo y remata marcando.',
  espera: EMB.espera, alcance: EMB.busca, busca: EMB.busca,
  prepara: EMB.prepara, get pose() { return duraEmb(); }, poses: [0, 1], fijaHeroe: true,
  sellos: SELLOS_EMB,
  ejecuta: ejecutaEmbestida,
  avanza: avanzaEmbestida,
  actualiza: actualizaEmbestida,
  // Preparación: agachado; carrera: cuadros 1 y 2 alternando; remate: pose del golpe (hoja heroe-golpes, renglón 3, columna 6).
  cuadroHeroe(hab) {
    const e = hab.e;
    if (!e) return { hoja: 'heroe-embestida', cuadro: 0, mira: miraDe(hab.dx, J.heroe.mira) };
    if (e.fase === 'remate') return { hoja: 'heroe-golpes', cuadro: 3 * 10 + 6, mira: e.mira };
    return { hoja: 'heroe-embestida', cuadro: 1 + Math.floor(hab.t / EMB.tCuadro) % 2, mira: e.miraLeg };
  },
};
