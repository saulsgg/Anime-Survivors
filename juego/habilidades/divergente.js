'use strict';
/* Puño divergente: sus medidas (DIV), sus sellos, su golpe y sus ecos y ondas. */
// Puño divergente: todas las medidas juntas para ajustarlas fácil.
const DIV = { espera: 4.0, prepara: 0.16, pose: 0.18, alcance: 34, busca: 60, largo: 34, medio: 10,
  avance: 10, tAvance: 0.08, dano: 20, fuerza: 90, tEmp: 0.10,
  ecoT: 0.45, ecoDano: 30, ecoRadio: 16, ecoFuerza: 60, ecoEmp: 0.08, marca: 5.0 };

function golpeDivergente() {
  const h = J.heroe, hb = J.hab, dx = hb.dx, dy = hb.dy, ox = h.x, oy = h.y - PECHO;
  let dados = 0;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const rx = e.x - ox, ry = centroY(e) - oy;
    const p = rx * dx + ry * dy, lado = Math.abs(rx * -dy + ry * dx);
    if (p < -4 || p > DIV.largo + e.radio || lado > DIV.medio + e.radio) continue;
    golpea(e, dx, dy, DIV.dano, DIV.fuerza, DIV.tEmp);
    if (dados === 0) SONIDO.toca('golpe', { vol: 0.8 });
    efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
    const sl = J.habs.find((x) => x.id === 'divergente').sellos, ret = sl.includes('retardado');
    const dur = ret ? SELLOS_DIV.retardado.ecoT : DIV.ecoT;
    J.ecos.push({ e, x: e.x, y: centroY(e), px: e.x, py: e.y, t: dur, dur, dx, dy, espera: true, rep: false,
      dano: ret ? SELLOS_DIV.retardado.dano : DIV.ecoDano, radio: ret ? SELLOS_DIV.retardado.radio : DIV.ecoRadio,
      fuerza: ret ? SELLOS_DIV.retardado.fuerza : DIV.ecoFuerza, grande: ret, onda: sl.includes('onda'), doble: sl.includes('doble') });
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

// Sellos del Puño divergente (máximo 2 de los 3).
const SELLOS_DIV = {
  onda: { nombre: 'Onda', texto: 'El segundo impacto suelta una onda por el suelo que empuja.',
    dano: 12, fuerza: 120, tEmp: 0.10, rMin: 8, rMax: 40, t: 0.30 },
  retardado: { nombre: 'Impacto retardado', texto: 'El segundo impacto tarda más, pero pega el doble y más grande.',
    ecoT: 0.70, dano: 60, radio: 24, fuerza: 90, sacude: 0.16, vibra: 25 },
  doble: { nombre: 'Doble eco', texto: 'Llega un tercer impacto justo después del segundo.', retraso: 0.30, parte: 0.7 },
};

// Ecos (segundo impacto) y ondas del sello Onda: se actualizan cada cuadro.
function actualizaDivergente(dt) {
  let estalla = false, sacudeMax = 0.10, vibra = 15;
  for (const c of J.ecos) {
    if (!c.e.muerto) { c.x = c.e.x; c.y = centroY(c.e); c.px = c.e.x; c.py = c.e.y; }
    c.t -= dt;
    if (c.t > 0) continue;
    estalla = true;
    SONIDO.toca('divergente', { vol: c.rep ? 0.7 : 1 });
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
      J.ecosNuevos.push({ ...c, t: SELLOS_DIV.doble.retraso, dur: SELLOS_DIV.doble.retraso, espera: false, rep: true,
        dano: Math.round(c.dano * SELLOS_DIV.doble.parte) });
    }
    if (c.grande) { sacudeMax = Math.max(sacudeMax, SELLOS_DIV.retardado.sacude); vibra = SELLOS_DIV.retardado.vibra; }
  }
  if (estalla) {
    J.ecos = J.ecos.filter((c) => c.t > 0).concat(J.ecosNuevos);
    J.ecosNuevos = [];
    J.sacude = sacudeMax;
    try { if (navigator.vibrate) navigator.vibrate(vibra); } catch (_) { /* sin vibración */ }
  }
  // ondas: óvalo aplastado que crece por el suelo; cada monstruo la recibe una sola vez
  const S = SELLOS_DIV.onda;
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

HABILIDADES.divergente = {
  nombre: 'Puño divergente', texto: 'Golpe fuerte y un segundo impacto que llega tarde. Deja marca.',
  espera: DIV.espera, alcance: DIV.alcance, busca: DIV.busca, prepara: DIV.prepara, pose: DIV.pose, poses: [2, 3],
  sellos: SELLOS_DIV,
  ejecuta: () => golpeDivergente(),
  avanza(dt, hab) {                                     // el héroe da un paso adelante durante el golpe
    const h = J.heroe, mover = Math.min(dt, Math.max(0, DIV.tAvance - hab.av));   // avance repartido en tAvance s
    hab.av += dt;
    h.x += hab.dx * DIV.avance / DIV.tAvance * mover;
    h.y += hab.dy * DIV.avance / DIV.tAvance * mover;
  },
  actualiza: actualizaDivergente,
};
