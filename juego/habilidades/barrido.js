'use strict';
/* Barrido: patada giratoria que avienta (o jala) a todos los de alrededor. Sus medidas (BAR), sus sellos y el choque de los aventados. */
const BAR = { espera: 5.0, prepara: 0.04, giro: 0.25, radio: 30, auto: 26, dano: 23.4, fuerza: 140, tEmp: 0.12,
  tArco: 0.0625, sacude: 0.08, pausa: 0.03, margenChoque: 0.2 };

// Sellos del Barrido (máximo 2 de los 3).
const SELLOS_BAR = {
  giro2: { nombre: 'Doble giro', texto: 'Una segunda vuelta poco después, que vuelve a empujar.', retraso: 0.25, dano: 12 },
  jala: { nombre: 'Jala hacia ti', texto: 'La patada llega más lejos y jala a todos hacia ti en vez de empujar.',
    radio: 56, pegado: 18, tJala: 0.15, retrasoEmpuje: 0.2, danoEmpuje: 12 },
  empuje: { nombre: 'Más empuje', texto: 'Avienta mucho más fuerte: los que chocan se lastiman y todos quedan aturdidos.',
    fuerza: 260, choque: 10, aturde: 0.5 },
};

const selloBar = (id) => { const hb = J && J.habs.find((x) => x.id === 'barrido'); return !!hb && hb.sellos.includes(id); };

// Un barrido en el momento actual. modo 'jala' o 'empuja'; radio y daño según la vuelta.
function golpeBarrido(modo, radio, dano, mira) {
  const h = J.heroe, oy = h.y - PECHO, S = SELLOS_BAR, fuerte = selloBar('empuje');
  const estado = { t: 0, vol: [], choc: new Set() };
  SONIDO.toca('barrido');
  let n = 0;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    if (Math.hypot(e.x - h.x, centroY(e) - oy) - e.radio > radio) continue;
    let vx = e.x - h.x, vy = e.y - h.y;
    const d = Math.hypot(vx, vy);
    if (d > 0.001) { vx /= d; vy /= d; } else { const a = Math.random() * Math.PI * 2; vx = Math.cos(a); vy = Math.sin(a); }
    if (modo === 'jala') {
      golpea(e, -vx, -vy, dano, Math.max(0, d - S.jala.pegado) / S.jala.tJala, S.jala.tJala);   // llega a 18 del héroe en 0.15 s
    } else {
      golpea(e, vx, vy, dano, fuerte ? S.empuje.fuerza : BAR.fuerza, BAR.tEmp);
      if (fuerte) estado.vol.push(e);
    }
    if (fuerte && !e.muerto) e.atur = Math.max(e.atur, S.empuje.aturde);
    if (++n <= 3) efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
  }
  if (estado.vol.length) J.barridos.push(estado);
  J.arcos.push({ hoja: modo === 'jala' ? 'barrido-jala' : 'barrido-arco', t: -BAR.tArco, mira });   // arranca un cuarto tarde: el arco sigue el camino que ya barrió la pierna
  if (n > 0) { J.sacude = Math.max(J.sacude, BAR.sacude); J.pausa = Math.max(J.pausa, BAR.pausa); }
  try { if (n > 0 && navigator.vibrate) navigator.vibrate(15); } catch (_) { /* sin vibración */ }
}

function ejecutaBarrido(hab) {
  const h = J.heroe, S = SELLOS_BAR;
  const mira = Math.abs(hab.dx) >= 0.15 ? (hab.dx > 0 ? 1 : -1) : h.mira;
  hab.b = { mira };
  if (selloBar('jala')) {
    golpeBarrido('jala', S.jala.radio, BAR.dano, mira);
    if (selloBar('empuje') && !selloBar('giro2')) hab.b.explota = S.jala.retrasoEmpuje;   // jala y luego explota el empuje fuerte
  } else golpeBarrido('empuja', BAR.radio, BAR.dano, mira);
  if (selloBar('giro2')) hab.b.giro2 = S.giro2.retraso;
}

function avanzaBarrido(dt, hab) {
  const b = hab.b, S = SELLOS_BAR;
  if (!b) return;
  if (b.explota !== undefined && hab.t >= b.explota) { b.explota = undefined; golpeBarrido('empuja', BAR.radio, S.jala.danoEmpuje, b.mira); }
  if (b.giro2 !== undefined && hab.t >= b.giro2) { b.giro2 = undefined; golpeBarrido('empuja', BAR.radio, S.giro2.dano, b.mira); }
}

function actualizaBarrido(dt) {
  for (const a of J.arcos) a.t += dt;
  J.arcos = J.arcos.filter((a) => a.t < BAR.tArco * 5);
  const C = SELLOS_BAR.empuje;
  for (const bs of J.barridos) {
    bs.t += dt;
    for (const e of bs.vol) {
      if (e.muerto || e.empuje <= 0 || bs.choc.has(e)) continue;
      for (const o of J.enemigos) {
        if (o === e || o.muerto || bs.choc.has(o)) continue;
        const dx = o.x - e.x, dy = o.y - e.y, r = (e.radio + o.radio) * 0.85;
        if (dx * dx + dy * dy >= r * r) continue;
        const ovx = o.empuje > 0 ? o.ex : 0, ovy = o.empuje > 0 ? o.ey : 0;
        if ((e.ex - ovx) * dx + (e.ey - ovy) * dy <= 0) continue;     // solo si se acerca de verdad (no los vecinos que viajan juntos)
        bs.choc.add(e); bs.choc.add(o);
        lastima(e, C.choque); lastima(o, C.choque);
        if (!e.muerto) e.atur = Math.max(e.atur, C.aturde);
        if (!o.muerto) o.atur = Math.max(o.atur, C.aturde);
        efecto('golpe-impacto', 0, 3, 0.04, (e.x + o.x) / 2, (centroY(e) + centroY(o)) / 2);
        break;
      }
    }
  }
  J.barridos = J.barridos.filter((bs) => bs.t < BAR.tEmp + BAR.margenChoque);
}

HABILIDADES.barrido = {
  nombre: 'Barrido', texto: 'Patada giratoria que avienta a todos los que te rodean.',
  espera: BAR.espera, get alcance() { return selloBar('jala') ? SELLOS_BAR.jala.radio : BAR.auto; }, busca: 60,
  prepara: BAR.prepara, get pose() { return BAR.giro * (selloBar('giro2') ? 2 : 1); }, poses: [0, 1],
  sellos: SELLOS_BAR,
  ejecuta: ejecutaBarrido,
  avanza: avanzaBarrido,
  actualiza: actualizaBarrido,
  // Qué dibujo del héroe toca ahora: preparación = cuadro 0; durante el giro 4 cuadros por vuelta.
  cuadroHeroe(hab) {
    const mira = hab.b ? hab.b.mira : (Math.abs(hab.dx) >= 0.15 ? (hab.dx > 0 ? 1 : -1) : J.heroe.mira);
    if (hab.fase === 0) return { hoja: 'heroe-barrido', cuadro: 0, mira };
    return { hoja: 'heroe-barrido', cuadro: Math.min(3, Math.floor((hab.t % BAR.giro) / BAR.giro * 4)), mira };
  },
};
