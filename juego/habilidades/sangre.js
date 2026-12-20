'use strict';
/* Sangre perforante: rayo de sangre que atraviesa todo en línea y cuesta vida. Medidas (SAN) y sellos (fino, abanico, cura). */
registraArte('sangre-punta', 3, 1);
registraArte('boton-sangre', 2, 1);

const SAN = { espera: 4.0, prepara: 0.08, pose: 0.20, alcance: 120, busca: 160, largo: 160, dano: 45, fuerza: 40, tEmp: 0.06,
  costo: 4, minVida: 10, dura: 0.14, ancho: 3, tPunta: 0.04, salida: 8 };
const COLOR_SANGRE = { borde: '#5c1030', medio: '#b0203a', centro: '#fcfbf9' };

// Sellos de la Sangre perforante (máximo 2 de los 3).
const SELLOS_SAN = {
  fino: { nombre: 'Más fino y rápido', texto: 'Recarga mucho más rápida y rayo más delgado, pero pega menos.', espera: 2.5, dano: 35, ancho: 2 },
  abanico: { nombre: 'Abanico', texto: '3 rayos en abanico por el mismo costo de vida.', dano: 30, angulo: 0.30 },
  cura: { nombre: 'Cura al matar', texto: 'Cada monstruo que mata el rayo te cura un poco.', cura: 2 },
};

const selloSan = (id) => { const hb = J && J.habs.find((x) => x.id === 'sangre'); return !!hb && hb.sellos.includes(id); };

let sangreMata = false;                                 // verdadero mientras el rayo está dañando (para «Cura al matar»)
AL_MORIR.push(() => {
  if (!sangreMata || !selloSan('cura')) return;
  const h = J.heroe;
  h.vida = Math.min(h.vidaMax, h.vida + SELLOS_SAN.cura.cura);
});

// Dibujo del rayo en pixeles enteros: borde, medio y centro (rectángulos de 1 px) en un lienzo propio, hecho una sola vez.
function dibujoRayo(x0, y0, x1, y1, fino) {
  const m = 4, minx = Math.floor(Math.min(x0, x1)) - m, miny = Math.floor(Math.min(y0, y1)) - m;
  const w = Math.ceil(Math.abs(x1 - x0)) + m * 2 + 1, h = Math.ceil(Math.abs(y1 - y0)) + m * 2 + 1;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
  const capas = fino ? [[COLOR_SANGRE.borde, 3], [COLOR_SANGRE.centro, 1]]
    : [[COLOR_SANGRE.borde, 5], [COLOR_SANGRE.medio, 3], [COLOR_SANGRE.centro, 1]];
  for (const [color, grueso] of capas) {
    g.fillStyle = color;
    for (let i = 0; i <= n; i++) {
      const k = n ? i / n : 0, px = Math.round(x0 + (x1 - x0) * k) - minx, py = Math.round(y0 + (y1 - y0) * k) - miny;
      if (horiz) g.fillRect(px, py - (grueso >> 1), 1, grueso);
      else g.fillRect(px - (grueso >> 1), py, grueso, 1);
    }
  }
  return { c, x: minx, y: miny };
}

function disparaRayo(ox, oy, a, dano, fino) {
  const dx = Math.cos(a), dy = Math.sin(a), x1 = ox + dx * SAN.largo, y1 = oy + dy * SAN.largo;
  const medio = SAN.ancho * (fino ? 0.6 : 1);
  sangreMata = true;
  let n = 0;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    if (distSegmento(e.x, centroY(e), ox, oy, x1, y1) > medio + e.radio * 0.8) continue;
    golpea(e, dx, dy, dano, SAN.fuerza, SAN.tEmp);
    if (++n <= 3) efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
  }
  sangreMata = false;
  if (!J.rayos) J.rayos = [];
  J.rayos.push({ ...dibujoRayo(ox, oy, x1, y1, fino), t: 0 });
  efecto('sangre-punta', 0, 3, SAN.tPunta, ox, oy);
  efecto('sangre-punta', 0, 3, SAN.tPunta, x1, y1);
  return n;
}

function ejecutaSan(hab) {
  const h = J.heroe, S = SELLOS_SAN, fino = selloSan('fino'), abanico = selloSan('abanico');
  if (h.vida > SAN.minVida) h.vida = Math.max(SAN.minVida, h.vida - SAN.costo);   // cuesta vida, pero nunca te deja en menos de 10
  SONIDO.toca('sangre');
  const a = Math.atan2(hab.dy, hab.dx), ox = h.x + hab.dx * SAN.salida, oy = h.y - PECHO + hab.dy * SAN.salida;
  const dano = abanico ? S.abanico.dano : fino ? S.fino.dano : SAN.dano;
  let n = 0;
  if (abanico) for (const k of [-1, 0, 1]) n += disparaRayo(ox, oy, a + k * S.abanico.angulo, dano, fino);
  else n = disparaRayo(ox, oy, a, dano, fino);
  J.sacude = Math.max(J.sacude, n ? 0.10 : 0.05);
  try { if (navigator.vibrate) navigator.vibrate(15); } catch (_) { /* sin vibración */ }
}

function actualizaSan(dt) {
  if (!J.rayos) return;
  for (const r of J.rayos) r.t += dt;
  J.rayos = J.rayos.filter((r) => r.t < SAN.dura);
}

CAPAS.encima.push(() => {
  if (!J || !J.rayos) return;
  for (const r of J.rayos) ctx.drawImage(r.c, r.x, r.y);
});

HABILIDADES.sangre = {
  nombre: 'Sangre perforante', texto: 'Rayo de sangre que atraviesa todo en línea. Cuesta un poco de vida.',
  get espera() { return selloSan('fino') ? SELLOS_SAN.fino.espera : SAN.espera; },
  alcance: SAN.alcance, busca: SAN.busca, prepara: SAN.prepara, pose: SAN.pose, poses: [2, 3],
  sellos: SELLOS_SAN,
  ejecuta: ejecutaSan,
  actualiza: actualizaSan,
};
