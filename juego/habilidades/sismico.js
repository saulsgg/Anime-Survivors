'use strict';
/* Golpe sísmico: sus medidas (SIS), sus sellos, su golpe, la réplica y las grietas. */
// Golpe sísmico: todas las medidas juntas.
const SIS = { espera: 6.0, prepara: 0.20, pose: 0.20, alcance: 30, radio: 36, dano: 37.5, fuerza: 60, tEmp: 0.08,
  aturde: 1.2, sacude: 0.18, vibra: 30, tiempos: [0.05, 0.07, 0.08, 0.09, 0.12, 0.25, 0.30],   // segundos por cuadro del dibujo
  escombros: 3, dMin: 14, dMax: 30, duran: 12, parpadea: 1.5, maxEscombros: 12 };

// Sellos del Golpe sísmico (máximo 2 de los 3).
const SELLOS_SIS = {
  replica: { nombre: 'Réplica', texto: 'Un segundo temblor llega poco después en el mismo lugar.',
    retraso: 0.6, radio: 30, radioGrande: 44, dano: 15, aturde: 0.6, fuerza: 40, escombros: 1, sacude: 0.12, vibra: 20 },
  grande: { nombre: 'Área grande', texto: 'El temblor cubre mucho más y deja más escombros.',
    radio: 52, escombros: 5, dMin: 20, dMax: 44, ax: 68, ay: 50, polvoArriba: 8 },
  grietas: { nombre: 'Grietas que dañan', texto: 'Las grietas se quedan brillando y lastiman a quien las pisa.',
    dur: 3, cada: 0.5, dano: 4, empieza: 0.30, parpadea: 0.6, parp: 0.1, tiempoCuadro: 0.12 },
};

function sueltaEscombros(x, y, n, dMin, dMax) {
  for (let i = 0; i < n; i++) {                          // escombros al azar dentro del óvalo
    const a = Math.random() * Math.PI * 2, d = dMin + Math.random() * (dMax - dMin);
    J.escombros.push({ x: x + Math.cos(a) * d, y: y + Math.sin(a) * d / 2, forma: Math.floor(Math.random() * 3), t: SIS.duran });
  }
  if (J.escombros.length > SIS.maxEscombros) J.escombros.splice(0, J.escombros.length - SIS.maxEscombros);
}

// Daña en óvalo alrededor de (x, y): daño, empuje y aturdir.
function temblor(x, y, radio, dano, fuerza, aturde) {
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const dx = e.x - x, dy = e.y - y;
    if (Math.hypot(dx, dy * 2) > radio + e.radio) continue;
    const m = Math.hypot(dx, dy), a = Math.random() * Math.PI * 2;
    golpea(e, m > 0.001 ? dx / m : Math.cos(a), m > 0.001 ? dy / m : Math.sin(a), dano, fuerza, SIS.tEmp);
    if (!e.muerto) e.atur = Math.max(e.atur, aturde);
  }
}

// Golpe sísmico: óvalo alrededor de los pies; daña, empuja, aturde y deja escombros.
function golpeSismico() {
  const h = J.heroe, sl = J.habs.find((x) => x.id === 'sismico').sellos;
  const grande = sl.includes('grande'), G = SELLOS_SIS.grande, R = SELLOS_SIS.replica, GR = SELLOS_SIS.grietas;
  const radio = grande ? G.radio : SIS.radio;
  SONIDO.toca('sismico');
  temblor(h.x, h.y, radio, SIS.dano, SIS.fuerza, SIS.aturde);
  if (grande) {
    efecto('sismico-golpe-grande', 0, 7, SIS.tiempos, h.x, h.y, { suelo: true, ax: G.ax, ay: G.ay });
    efecto('sismico-polvo-grande', 0, 7, SIS.tiempos, h.x, h.y - G.polvoArriba);
  } else {
    efecto('sismico-golpe', 0, 7, SIS.tiempos, h.x, h.y, { suelo: true, ax: 48, ay: 36 });
    efecto('sismico-polvo', 0, 7, SIS.tiempos, h.x, h.y - 6);   // polvo y piedras encima de todos (centro del dibujo 6 px arriba del punto del golpe)
  }
  sueltaEscombros(h.x, h.y, grande ? G.escombros : SIS.escombros, grande ? G.dMin : SIS.dMin, grande ? G.dMax : SIS.dMax);
  let zona = null;
  if (sl.includes('grietas')) {
    zona = { x: h.x, y: h.y, radio, grande, t: 0, fin: GR.dur, tic: GR.cada };
    J.zonas.push(zona);
  }
  if (sl.includes('replica')) J.replicas.push({ t: R.retraso, x: h.x, y: h.y, grande, zona });
  J.sacude = SIS.sacude;
  try { if (navigator.vibrate) navigator.vibrate(SIS.vibra); } catch (_) { /* sin vibración */ }
}

function actualizaSismico(dt) {
  for (const c of J.escombros) c.t -= dt;
  J.escombros = J.escombros.filter((c) => c.t > 0);
  // réplica: segundo temblor en el mismo punto
  const R = SELLOS_SIS.replica;
  for (const r of J.replicas) {
    r.t -= dt;
    if (r.t > 0) continue;
    temblor(r.x, r.y, r.grande ? R.radioGrande : R.radio, R.dano, R.fuerza, R.aturde);
    if (r.grande) efecto('sismico-polvo-grande', 0, 7, SIS.tiempos, r.x, r.y - SELLOS_SIS.grande.polvoArriba);
    else efecto('sismico-polvo', 0, 7, SIS.tiempos, r.x, r.y - 6);
    sueltaEscombros(r.x, r.y, R.escombros, r.grande ? SELLOS_SIS.grande.dMin : SIS.dMin, r.grande ? SELLOS_SIS.grande.dMax : SIS.dMax);
    if (r.zona) r.zona.fin = r.zona.t + SELLOS_SIS.grietas.dur;   // renueva las grietas otros 3 s
    J.sacude = Math.max(J.sacude, R.sacude);
    try { if (navigator.vibrate) navigator.vibrate(R.vibra); } catch (_) { /* sin vibración */ }
  }
  J.replicas = J.replicas.filter((r) => r.t > 0);
  // grietas: cada 0.5 s lastiman a quien las pisa (sin empuje ni aturdir)
  const GR = SELLOS_SIS.grietas;
  for (const z of J.zonas) {
    z.t += dt;
    while (z.tic <= z.fin + 1e-6 && z.t >= z.tic) {
      z.tic += GR.cada;
      for (const e of J.enemigos) {
        if (e.muerto) continue;
        if (Math.hypot(e.x - z.x, (e.y - z.y) * 2) <= z.radio + e.radio) lastima(e, GR.dano);
      }
    }
  }
  J.zonas = J.zonas.filter((z) => z.tic <= z.fin + 1e-6 || z.t < z.fin);
}

HABILIDADES.sismico = {
  nombre: 'Golpe sísmico', texto: 'Golpea el suelo: daña alrededor, aturde y deja escombros.',
  espera: SIS.espera, alcance: SIS.alcance, busca: DIV.busca, prepara: SIS.prepara, pose: SIS.pose, poses: [2, 3],
  sellos: SELLOS_SIS,
  ejecuta: () => golpeSismico(),
  actualiza: actualizaSismico,
};
