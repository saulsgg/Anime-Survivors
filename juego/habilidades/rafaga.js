'use strict';
/* Ráfaga de puños: muchos golpes rápidos en una franja al frente (el doble a los aturdidos). Medidas (RAF) y sellos. */
registraArte('rafaga', 4, 8);
registraArte('boton-rafaga', 2, 1);

const RAF = { espera: 7.0, prepara: 0.05, dura: 1.0, golpes: 10, largo: 36, ancho: 30, dano: 9, fuerza: 12, tEmp: 0.04,
  velocidad: 0.5, tCuadro: 0.05, remate: 40, remateFuerza: 230, remateEmp: 0.16, atras: 4 };

// Sellos de la Ráfaga (máximo 2 de los 3).
const SELLOS_RAF = {
  golpes: { nombre: 'Más golpes', texto: '16 golpes en vez de 10, durante más tiempo.', golpes: 16, dura: 1.5 },
  remate: { nombre: 'Remate final', texto: 'El último golpe pega muy fuerte y avienta lejos.' },
  ancha: { nombre: 'Más ancha', texto: 'La franja de golpes es mucho más ancha.', ancho: 50 },
};

const selloRaf = (id) => { const hb = J && J.habs.find((x) => x.id === 'rafaga'); return !!hb && hb.sellos.includes(id); };
const durRaf = () => selloRaf('golpes') ? SELLOS_RAF.golpes.dura : RAF.dura;
const golpesRaf = () => selloRaf('golpes') ? SELLOS_RAF.golpes.golpes : RAF.golpes;
const anchoRaf = () => selloRaf('ancha') ? SELLOS_RAF.ancha.ancho : RAF.ancho;

function ejecutaRaf(hab) {
  hab.raf = { n: 0, total: golpesRaf(), dur: durRaf(), ancho: anchoRaf(), remate: selloRaf('remate') };
}

// Un golpe de la ráfaga: daña a todos los de la franja.
function golpeRaf(hab, ultimo) {
  const h = J.heroe, r = hab.raf, dx = hab.dx, dy = hab.dy, ox = h.x, oy = h.y - PECHO;
  const remate = ultimo && r.remate;
  SONIDO.toca('rafaga', { vol: 0.5 });
  let efectos = 0;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const rx = e.x - ox, ry = centroY(e) - oy;
    const p = rx * dx + ry * dy, lado = Math.abs(rx * -dy + ry * dx);
    if (p < -RAF.atras || p > RAF.largo + e.radio || lado > r.ancho / 2 + e.radio * 0.6) continue;
    if (remate) golpea(e, dx, dy, RAF.remate, RAF.remateFuerza, RAF.remateEmp);
    else golpea(e, dx, dy, e.atur > 0 ? RAF.dano * 2 : RAF.dano, RAF.fuerza, RAF.tEmp);
    if (efectos < 2 && (remate || r.n % 2 === 0)) { efectos++; efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e)); }
  }
  if (remate) {
    J.sacude = Math.max(J.sacude, 0.12);
    try { if (navigator.vibrate) navigator.vibrate(20); } catch (_) { /* sin vibración */ }
  }
}

function avanzaRaf(dt, hab) {
  const r = hab.raf;
  if (!r) return;
  const cada = r.dur / r.total;
  while (r.n < r.total && hab.t >= r.n * cada) {
    r.n += 1;
    golpeRaf(hab, r.n === r.total);
  }
}

// Lluvia de puños dibujada en bucle mientras dura (encima de los personajes).
CAPAS.encima.push(() => {
  const hab = J && J.hab;
  if (!hab || hab.id !== 'rafaga' || hab.fase !== 1) return;
  const h = J.heroe, sp = ARTE.rafaga, k = Math.floor(hab.t / RAF.tCuadro) % sp.n;
  const cu = sp.cuad[renglonDireccion(hab.dx, hab.dy) * sp.n + k].der;
  ctx.drawImage(cu, Math.round(h.x + hab.dx * 20) - (sp.w >> 1), Math.round(h.y - PECHO + hab.dy * 20) - (sp.h >> 1));
});

// Camina a la mitad de velocidad mientras pega.
MULT_VEL.push(() => (J && J.hab && J.hab.id === 'rafaga' && J.hab.fase === 1) ? RAF.velocidad : 1);

HABILIDADES.rafaga = {
  nombre: 'Ráfaga de puños', texto: 'Muchos golpes rápidos al frente. A los aturdidos les pega el doble.',
  espera: RAF.espera, alcance: RAF.largo, busca: 60, prepara: RAF.prepara, get pose() { return durRaf(); }, poses: [0, 1],
  sellos: SELLOS_RAF,
  ejecuta: ejecutaRaf,
  avanza: avanzaRaf,
  // Puñetazos alternando los dos primeros renglones del héroe (mismo cuadro de piernas que lleva caminando).
  cuadroHeroe(hab) {
    const h = J.heroe, mira = Math.abs(hab.dx) >= 0.15 ? (hab.dx > 0 ? 1 : -1) : h.mira;
    const fila = hab.fase === 0 ? 0 : Math.floor(hab.t / RAF.tCuadro) % 2;
    return { hoja: 'heroe-golpes', cuadro: fila * ARTE['heroe-golpes'].n + h.cuadro, mira };
  },
};
