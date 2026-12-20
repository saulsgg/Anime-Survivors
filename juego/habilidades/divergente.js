'use strict';
/* Puño divergente: sus medidas (DIV) y su golpe. */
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
    efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
    const sl = J.habs.find((x) => x.id === 'divergente').sellos, ret = sl.includes('retardado');
    const dur = ret ? SELLOS.retardado.ecoT : DIV.ecoT;
    J.ecos.push({ e, x: e.x, y: centroY(e), px: e.x, py: e.y, t: dur, dur, dx, dy, espera: true, rep: false,
      dano: ret ? SELLOS.retardado.dano : DIV.ecoDano, radio: ret ? SELLOS.retardado.radio : DIV.ecoRadio,
      fuerza: ret ? SELLOS.retardado.fuerza : DIV.ecoFuerza, grande: ret, onda: sl.includes('onda'), doble: sl.includes('doble') });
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
