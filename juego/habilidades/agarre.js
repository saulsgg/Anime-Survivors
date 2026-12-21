'use strict';
/* Agarre y lanzamiento: agarra al monstruo más cercano y lo avienta contra los demás. Medidas (AGA) y sellos. */
registraArte('agarre-caida', 5, 1);
registraArte('boton-agarre', 2, 1);

const AGA = { espera: 6.0, prepara: 0.10, pose: 0.30, alcance: 24, busca: 40, lanza: 90, vel: 330,
  danoLanzado: 40, danoElite: 50, danoCaida: 35, masAgarra2: 1.3, radioCaida: 28, aturde: 1.0, tCuadro: 0.06,
  radioBusca: 200, cono: 0.55, sacude: 0.14 };

// Sellos del Agarre (máximo 2 de los 3).
const SELLOS_AGA = {
  lejos: { nombre: 'Lanza más lejos', texto: 'Vuela mucho más y golpea a los que cruza.', lanza: 150, danoCruce: 15 },
  explota: { nombre: 'Explota al caer', texto: 'El golpe al caer es más grande y pega más fuerte.', radio: 44, dano: 44 },
  agarra2: { nombre: 'Agarra 2', texto: 'Agarra también al segundo más cercano y los lanza a dos sitios. +30 % de daño.' },
};

const selloAga = (id) => { const hb = J && J.habs.find((x) => x.id === 'agarre'); return !!hb && hb.sellos.includes(id); };

// Hacia dónde hay más monstruos (16 direcciones). `evita`: ángulo ya usado (el nuevo debe ir al menos 60° aparte).
function mejorDireccion(desde, excluir, evita, porDefecto) {
  let mejor = null, mejorN = -1;
  for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8;
    if (evita !== null && Math.abs(((a - evita + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 1.0) continue;
    let n = 0;
    for (const o of J.enemigos) {
      if (o.muerto || o.rompible || excluir.includes(o)) continue;
      const vx = o.x - desde.x, vy = o.y - desde.y, d = Math.hypot(vx, vy);
      if (d > AGA.radioBusca || d < 8) continue;
      const da = Math.abs(((Math.atan2(vy, vx) - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (da < AGA.cono) n++;
    }
    if (n > mejorN) { mejorN = n; mejor = a; }
  }
  if (mejorN <= 0) {                                    // sin monstruos: hacia donde mira el héroe (u opuesto si ya se usó)
    mejor = Math.atan2(porDefecto[1], porDefecto[0]) + (evita !== null ? Math.PI : 0);
  }
  return mejor;
}

function ejecutaAga(hab) {
  const h = J.heroe, ox = h.x, oy = h.y - PECHO;
  // los dos más cercanos a menos de 24 (o uno solo)
  const cerca = J.enemigos.filter((e) => !e.muerto && !e.rompible).map((e) => ({ e, d: Math.hypot(e.x - ox, centroY(e) - oy) - e.radio }))
    .filter((c) => c.d <= AGA.alcance).sort((a, b) => a.d - b.d).map((c) => c.e);
  const n = selloAga('agarra2') ? 2 : 1, mas = n === 2 ? AGA.masAgarra2 : 1;   // Agarra 2: +30 % de daño
  const presas = cerca.slice(0, n);
  if (!presas.length) { const hb = J.habs.find((x) => x.id === 'agarre'); if (hb) hb.espera = Math.min(hb.espera, 0.5); return; }
  if (!J.lanzados) J.lanzados = [];
  const lejos = selloAga('lejos'), dist = lejos ? SELLOS_AGA.lejos.lanza : AGA.lanza;
  let primero = null, hubo = 0;
  for (const e of presas) {
    if (e.jefe || e.elite) {                            // no se dejan agarrar: golpe de 40
      golpea(e, hab.dx, hab.dy, AGA.danoElite * mas, 90, 0.10, 'agarre');
      efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
      hubo++;
      continue;
    }
    const a = mejorDireccion(e, presas, primero, [hab.dx, hab.dy]);
    primero = primero === null ? a : primero;
    const dx = Math.cos(a), dy = Math.sin(a), tv = dist / AGA.vel;
    e.ex = dx * AGA.vel; e.ey = dy * AGA.vel; e.empuje = tv; e.atur = 0;
    J.lanzados.push({ e, t: tv, dx, dy, lejos, mas, cruzados: new Set([e]), x: e.x, y: e.y });
    hubo++;
  }
  if (hubo) { SONIDO.toca('agarre'); J.sacude = Math.max(J.sacude, 0.08); vibra(15); }
}

// Caída: golpe en área, aturde y dibujo.
function caeLanzado(l) {
  SONIDO.toca('cae');
  const e = l.e, x = l.x, y = l.y, ex = selloAga('explota'), S = SELLOS_AGA.explota;
  const mas = l.mas || 1, radio = ex ? S.radio : AGA.radioCaida, dano = (ex ? S.dano : AGA.danoCaida) * mas;
  if (!e.muerto) { lastima(e, AGA.danoLanzado * mas, 'agarre'); if (!e.muerto) e.atur = Math.max(e.atur, AGA.aturde); }
  for (const o of J.enemigos) {
    if (o === e || o.muerto) continue;
    const dx = o.x - x, dy = o.y - y;
    if (Math.hypot(dx, dy * 1.5) > radio + o.radio) continue;
    const m = Math.hypot(dx, dy) || 1;
    golpea(o, dx / m, dy / m, dano, 60, 0.08, 'agarre');
    if (!o.muerto) o.atur = Math.max(o.atur, AGA.aturde);
  }
  const f = { suelo: true, ax: 32, ay: 30 };
  efecto('agarre-caida', 0, 5, AGA.tCuadro, x, y, f);
  if (ex) for (const [ox, oy] of [[-22, -6], [22, -6], [-14, 8], [14, 8]]) efecto('agarre-caida', 0, 5, AGA.tCuadro, x + ox, y + oy, f);
  polvo({ vx: 0, vy: 1, x, y }, 3);
  J.sacude = Math.max(J.sacude, AGA.sacude);
  vibra(ex ? 30 : 18);
}

function actualizaAga(dt) {
  if (!J.lanzados) return;
  for (const l of J.lanzados) {
    l.t -= dt;
    if (!l.e.muerto) { l.x = l.e.x; l.y = l.e.y; }
    if (l.lejos) {                                      // golpea a los que cruza
      for (const o of J.enemigos) {
        if (o.muerto || l.cruzados.has(o)) continue;
        if (Math.hypot(o.x - l.x, o.y - l.y) > (l.e.radio + o.radio) * 0.9) continue;
        l.cruzados.add(o);
        golpea(o, l.dx, l.dy, SELLOS_AGA.lejos.danoCruce * (l.mas || 1), 50, 0.06, 'agarre');
        efecto('golpe-impacto', 0, 3, 0.04, o.x, centroY(o));
      }
    }
    if (l.t <= 0) { l.fin = true; caeLanzado(l); }
  }
  J.lanzados = J.lanzados.filter((l) => !l.fin);
}

HABILIDADES.agarre = {
  nombre: 'Agarre y lanzamiento', texto: 'Agarra un monstruo y lo avienta contra los demás.',
  espera: AGA.espera, alcance: AGA.alcance, busca: AGA.busca, prepara: AGA.prepara, pose: AGA.pose, poses: [2, 3],
  sellos: SELLOS_AGA,
  ejecuta: ejecutaAga,
  actualiza: actualizaAga,
};
