'use strict';
/* Golpe sísmico: sus medidas (SIS) y su golpe. */
// Golpe sísmico: todas las medidas juntas.
const SIS = { espera: 6.0, prepara: 0.20, pose: 0.20, alcance: 30, radio: 36, dano: 25, fuerza: 60, tEmp: 0.08,
  aturde: 1.2, sacude: 0.18, vibra: 30, tiempos: [0.05, 0.07, 0.08, 0.09, 0.12, 0.25, 0.30],   // segundos por cuadro del dibujo
  escombros: 3, dMin: 14, dMax: 30, duran: 12, parpadea: 1.5, maxEscombros: 12 };

// Golpe sísmico: óvalo alrededor de los pies; daña, empuja, aturde y deja escombros.
function golpeSismico() {
  const h = J.heroe;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const dx = e.x - h.x, dy = e.y - h.y;
    if (Math.hypot(dx, dy * 2) > SIS.radio + e.radio) continue;
    const m = Math.hypot(dx, dy), a = Math.random() * Math.PI * 2;
    golpea(e, m > 0.001 ? dx / m : Math.cos(a), m > 0.001 ? dy / m : Math.sin(a), SIS.dano, SIS.fuerza, SIS.tEmp);
    if (!e.muerto) e.atur = SIS.aturde;
  }
  efecto('sismico-golpe', 0, 7, SIS.tiempos, h.x, h.y, { suelo: true, ax: 48, ay: 36 });
  efecto('sismico-polvo', 0, 7, SIS.tiempos, h.x, h.y - 6);   // polvo y piedras encima de todos (centro del dibujo 6 px arriba del punto del golpe)
  for (let i = 0; i < SIS.escombros; i++) {              // escombros al azar dentro del óvalo
    const a = Math.random() * Math.PI * 2, d = SIS.dMin + Math.random() * (SIS.dMax - SIS.dMin);
    J.escombros.push({ x: h.x + Math.cos(a) * d, y: h.y + Math.sin(a) * d / 2, forma: Math.floor(Math.random() * 3), t: SIS.duran });
  }
  if (J.escombros.length > SIS.maxEscombros) J.escombros.splice(0, J.escombros.length - SIS.maxEscombros);
  J.sacude = SIS.sacude;
  try { if (navigator.vibrate) navigator.vibrate(SIS.vibra); } catch (_) { /* sin vibración */ }
}
