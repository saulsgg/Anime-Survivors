'use strict';
/* Caza de dedos (noche v3, entrega C): 3 altares lejos del inicio, cada uno con barrera y guardianes.
   Al matar a todos los guardianes cae la barrera y se puede tomar el dedo de Sukuna. Con los 3 dedos la ulti evoluciona
   (el Santuario, ver forma.js). Medidas de los dibujos en docs/noche-medidas.md (Entrega C). */

registraArte('altar', 2);                                  // 2 cuadros 32x32: 0 con dedo, 1 vacío; ancla (16, 31)
registraArte('barrera', 4);                                // 4 cuadros 64x56; ancla (32, 53)
registraArte('barrera-cae', 6);                            // 6 cuadros 64x56, una sola vez; ancla (32, 53)
registraArte('flecha-borde', 1, 8);                        // 1 cuadro, 8 renglones (uno por dirección) de 12x12
registraArte('esfera', 4);                                 // 4 cuadros 12x12, centrada

// ---------- números (se ajustan jugando) ----------
const CAZA = {
  pantalla: 360,                                           // 1 «pantalla» de distancia = 360 px de juego
  pantallas: [2, 4, 6],                                    // a cuántas pantallas del inicio queda cada altar
  guardianes: [{ n: 12, elites: 0 }, { n: 20, elites: 1 }, { n: 30, elites: 2 }],
  activa: 300,                                             // el héroe entra a ~1 pantalla del altar: salen los guardianes
  anilloMin: 110, anilloMax: 150,                          // dónde aparecen (anillo alrededor del altar)
  vuelve: 180,                                             // si el héroe está más lejos del altar, los guardianes vuelven
  radioBarrera: 30,                                        // la barrera empuja al héroe fuera de este círculo
  radioAltar: 11,                                          // el altar es sólido (círculo pequeño)
  radioToma: 20,                                           // distancia para tomar el dedo con la barrera caída
  caeCuadro: 0.08, barreraCuadro: 0.12,
  margen: 18, metro: 16,                                   // flechas: margen al borde; 1 m = 16 px
};

// ---------- inicio de la partida ----------
function iniciaCaza() {
  FORMA.santuario.rx = FORMA.santuario.ry = ULTI_BASE;    // el sello «Santuario más grande» solo vale en la partida donde se toma
  J.dedos = { n: 0 };
  J.altares = [];
  const base = Math.random() * Math.PI * 2;
  for (let i = 0; i < 3; i++) {                            // direcciones distintas: a ~120° una de otra, con algo de azar
    const ang = base + i * (Math.PI * 2 / 3) + (Math.random() - 0.5) * 0.7;
    const dist = (CAZA.pantallas[i] + (Math.random() - 0.5) * 0.3) * CAZA.pantalla;
    const G = CAZA.guardianes[i];
    J.altares.push({ i, x: Math.round(J.heroe.x + Math.cos(ang) * dist), y: Math.round(J.heroe.y + Math.sin(ang) * dist),
      tiene: true, estado: 'espera', total: G.n, elites: G.elites, vivos: G.n, tCae: 0 });
  }
  avisaForma(esGoyo() ? 'Hay 3 fragmentos de los Seis Ojos en la ciudad' : 'Hay 3 dedos de Sukuna en la ciudad', undefined, 4);
}

// ---------- dedos ----------
// Da un dedo (como si se hubiera tomado). Devuelve false si ya hay 3.
function darDedo() {
  if (!J || !J.dedos || J.dedos.n >= 3) return false;
  J.dedos.n += 1;
  SONIDO.toca('nivel', { vol: 1 });
  avisaForma(esGoyo() ? '¡Fragmento de los Seis Ojos! ' + J.dedos.n + '/3' : 'DEDO ' + J.dedos.n + '/3', undefined, 2.5);
  vibra([30, 20, 50]);
  if (J.dedos.n >= 3) evolucionaUlti();
  return true;
}
function evolucionaUlti() {
  letrero('evo', 2);
  avisaForma('LA ULTI EVOLUCIONA', Math.round(VH * 0.32 + 20), 3.5);
  SONIDO.toca('explosion', { vol: 1 });
  J.sacude = Math.max(J.sacude, 0.3);
  vibra([40, 30, 90]);
}

// ---------- guardianes ----------
function apareceGuardianes(a) {
  a.estado = 'activa';
  const n = a.total, tipoEl = tipoFuerte();
  for (let k = 0; k < n; k++) {
    const elite = k < a.elites;
    const e = creaEnemigo(elite ? tipoEl : elegirTipo(), elite);
    const ang = (k + Math.random() * 0.6) / n * Math.PI * 2, r = CAZA.anilloMin + Math.random() * (CAZA.anilloMax - CAZA.anilloMin);
    e.x = a.x + Math.cos(ang) * r; e.y = a.y + Math.sin(ang) * r * 0.8;
    e.ang = Math.atan2(J.heroe.y - e.y, J.heroe.x - e.x);
    e.guardia = a;
  }
}
// Lo llama reglas.js: si el héroe está lejos del altar, el guardián vuelve hacia él; si no, null (persigue normal).
function guardiaRumbo(e, h) {
  const a = e.guardia;
  if (!a || a.estado !== 'activa') return null;
  if (Math.hypot(h.x - a.x, h.y - a.y) <= CAZA.vuelve) return null;
  const dx = a.x - e.x, dy = a.y - e.y, d = Math.hypot(dx, dy);
  return { dx, dy, d: d < 70 ? 1 : d };                    // llegó al altar: se queda quieto cerca
}

AL_MORIR.push((e) => {
  if (e.jefe && J.dedos && !e.yogo) {                                 // el jefe del minuto 10 siempre suelta un dedo (o una Esfera si ya hay 3)
    sueltaObjeto(J.dedos.n >= 3 ? 'esfera' : 'dedo', e.x, e.y - 6);
  }
});

// ---------- cada cuadro ----------
function actualizaAltares(dt) {
  if (!J.altares) return;
  const h = J.heroe;
  for (const a of J.altares) {
    const d = Math.hypot(h.x - a.x, h.y - a.y);
    if (a.estado === 'espera' && d < CAZA.activa && a.tiene) apareceGuardianes(a);
    if (a.estado === 'activa') {
      let vivos = 0;
      for (const e of J.enemigos) if (e.guardia === a && !e.muerto) vivos++;
      a.vivos = vivos;
      if (vivos === 0) { a.estado = 'cae'; a.tCae = 0; SONIDO.toca('romper', { vol: 1 }); J.sacude = Math.max(J.sacude, 0.2); vibra(40); }
    } else if (a.estado === 'cae') {
      a.tCae += dt;
      if (a.tCae >= 6 * CAZA.caeCuadro) a.estado = 'libre';
    }
    // sólido: la barrera empuja al héroe fuera de su círculo; el altar suelto es un círculo pequeño
    const barrera = a.estado === 'espera' || a.estado === 'activa';
    const rr = barrera ? CAZA.radioBarrera : CAZA.radioAltar;
    if (d < rr && (barrera || a.estado !== 'cae')) {
      const ux = d > 0.01 ? (h.x - a.x) / d : 0, uy = d > 0.01 ? (h.y - a.y) / d : 1;
      h.x = a.x + ux * rr; h.y = a.y + uy * rr;
    }
    if (a.estado === 'libre' && a.tiene && d <= CAZA.radioToma) {
      a.tiene = false;
      if (!darDedo()) { SONIDO.toca('nivel', { vol: 1 }); }   // ya había 3 (por el jefe): solo se vacía
    }
  }
}

// ---------- dibujo ----------
// Texto de pixel con borde oscuro (letra del juego, 8 px).
function textoPx(txt, x, y, color, centrado) {
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textAlign = centrado ? 'center' : 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = COLOR.oscuro;
  for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) ctx.fillText(txt, x + ox, y + oy);
  ctx.fillStyle = color || COLOR.blanco;
  ctx.fillText(txt, x, y);
}

// Altar con su barrera y el contador (se pinta ordenado por y, junto a los personajes: ver dibujo.js).
function pintaAltar(e) {
  const a = e.altar, ag = esGoyo() && ARTE['goyo-altar'], sp = ag || ARTE.altar;
  if (!sp) return;
  if (ag) ctx.drawImage(sp.cuad[a.tiene ? 0 : 1].der, a.x - 14, a.y - 29);          // altar de Goyo: 28x30
  else ctx.drawImage(sp.cuad[a.tiene ? 0 : 1].der, a.x - 16, a.y - 31);
  let k = null;
  if (a.estado === 'espera' || a.estado === 'activa') k = ARTE.barrera.cuad[Math.floor(J.t / CAZA.barreraCuadro) % 4];
  else if (a.estado === 'cae') k = ARTE['barrera-cae'].cuad[Math.min(5, Math.floor(a.tCae / CAZA.caeCuadro))];
  if (k) ctx.drawImage(k.der, a.x - 32, a.y - 53);
  if (a.estado === 'activa') textoPx('Guardianes ' + a.vivos + '/' + a.total, a.x, a.y - 53 - 11, COLOR.blanco, true);
}

// Flechas en el borde de la pantalla hacia cada altar con dedo, con la distancia en metros.
let CAM = { x: 0, y: 0 };
CAPAS.suelo.push(() => { const m = ctx.getTransform(); CAM.x = -m.e; CAM.y = -m.f; });
CAPAS.interfaz.push(() => {
  if (!J || !J.altares || J.estado !== 'jugando' || J.dedos.n >= 3) return;
  const sp = ARTE['flecha-borde'];
  if (!sp) return;
  const cx = VW / 2, cy = VH / 2, mg = CAZA.margen, ayuda = typeof ayudaEstRect === 'function' ? ayudaEstRect() : null;
  for (const a of J.altares) {
    if (!a.tiene) continue;
    const sx = a.x - CAM.x, sy = a.y - 14 - CAM.y;          // el centro del altar en pantalla
    if (sx > -16 && sx < VW + 16 && sy > -16 && sy < VH + 16) continue;   // el altar se ve: sin flecha
    const dx = sx - cx, dy = sy - cy;
    const k = Math.min((cx - mg) / Math.abs(dx || 1e-6), (cy - mg) / Math.abs(dy || 1e-6));
    const fx = Math.round(cx + dx * k), fy = Math.max(Math.round(cy + dy * k), typeof jefeVivo === 'function' && jefeVivo() ? 56 : -999);   // con jefe, la flecha y su «55m» quedan debajo del nombre y la barra del jefe
    if (ayuda && fx + 20 > ayuda[0] && fx - 20 < ayuda[0] + ayuda[2] && fy + 20 > ayuda[1] && fy - 20 < ayuda[1] + ayuda[3]) continue;   // no encima de la ayuda del Black Flash
    ctx.drawImage(sp.cuad[renglonDireccion(dx, dy)].der, fx - 6, fy - 6);
    const m = Math.round(Math.hypot(a.x - J.heroe.x, a.y - J.heroe.y) / CAZA.metro) + 'm';
    ctx.font = '8px "Press Start 2P", monospace';
    const w = ctx.measureText(m).width;
    textoPx(m, Math.round(Math.max(w / 2 + 1, Math.min(VW - w / 2 - 1, fx))), fy + 7 > VH - 10 ? fy - 17 : fy + 7, COLOR.crema, true);
  }
});

// Texto flotante en el mundo sobre el héroe (para «Esfera maldita»).
function textoMundo(txt, t, total) {
  const h = J.heroe, u = 1 - t / total;
  ctx.font = '8px "Press Start 2P", monospace';
  textoPx(txt, Math.round(h.x), Math.round(h.y - ARTE.heroe.h - 18 - (esGoyo() ? 10 : esItadoriNuevo() ? 8 : 0) - u * 8), COLOR.crema, true);
}

Object.assign(GANCHOS_PRUEBA, { darDedo });
