'use strict';
/* Puño divergente = la estrella (botón): sus medidas (DIV), el golpe y su eco; el Black Flash y su evolución (EST) van abajo.
   Los sellos, el golpe y las ondas viejos (SELLOS_DIV, golpeDivergente, actualizaDivergente) quedan sin usar. */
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
    golpea(e, dx, dy, DIV.dano, DIV.fuerza, DIV.tEmp, 'divergente');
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
    vibra(12);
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
  let estalla = false, sacudeMax = 0.10, vibraMax = 15;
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
      golpea(e2, d > 0.001 ? vx / d : c.dx, d > 0.001 ? vy / d : c.dy, c.dano, c.fuerza, DIV.ecoEmp, 'divergente');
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
    if (c.grande) { sacudeMax = Math.max(sacudeMax, SELLOS_DIV.retardado.sacude); vibraMax = SELLOS_DIV.retardado.vibra; }
  }
  if (estalla) {
    J.ecos = J.ecos.filter((c) => c.t > 0).concat(J.ecosNuevos);
    J.ecosNuevos = [];
    J.sacude = sacudeMax;
    vibra(vibraMax);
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
      golpea(e2, m > 0.001 ? vx / m : 1, m > 0.001 ? vy / m : 0, S.dano, S.fuerza, S.tEmp, 'divergente');
      if (!e2.muerto) e2.marca = DIV.marca;
    }
  }
  J.ondas = J.ondas.filter((o) => o.t < S.t);
}

// ====================== Estrella (noche v3, entrega B): Puño divergente -> Black Flash ======================
// Hojas nuevas (medidas en docs/noche-medidas.md, «Entrega B»).
registraArte('divergente-eco-oscuro', 5, 1);
registraArte('anillo-dominado', 8, 1);
registraArte('rayo-bf', 1, 1);

const EST = {
  dano1: 25, dano2: 40,              // Puño: primer impacto y golpe retrasado
  retraso: 0.25,                     // s entre los dos
  solo: 1.0,                         // s después de cargarse para que salga solo
  ventana: 0.12, ventanaFacil: 0.25, // ventana de «golpe a tiempo» (centrada en la caída del retrasado) y del anillo; la 2.ª con «Black Flash fácil»
  bfDano: 180, bfAlrededor: 50, bfRadio: 32, congela: 0.12,
  debil1: 15, debil2: 10,            // golpe débil si falla el anillo
  anilloCuadro: 0.075, anilloCuadros: 7,   // cuadros 0-6 a 0.075 s; el cuadro 7 se queda la ventana
  recargaAcierta: 2, recargaFalla: 5, conteo: 5,
  masDano: 1.35, masArea: 1.4, menosRecarga: 0.75,   // sellos
};
// Probabilidad de Black Flash. `solo`: sale solo o presionado sin atinar; `tiempo`: golpe a tiempo. Con el sello Concentración, la segunda tabla.
const BF_PROB = { solo: 1 / 25, tiempo: 1 / 8 };
const BF_PROB_CONC = { solo: 1 / 17, tiempo: 1 / 5 };
// La mejora de tienda «Suerte» (entrega D) sumará aquí.
function probBF(aTiempo) {
  return probBFBase(aTiempo) + suerteBF();
}
function probBFBase(aTiempo) {
  const t = selloEst('est-concentra') ? BF_PROB_CONC : BF_PROB;
  return aTiempo ? t.tiempo : t.solo;
}

const SELLOS_EST = {
  'est-dano': { nombre: 'Más daño', texto: '+35 % de daño del Puño y del Black Flash.' },
  'est-area': { nombre: 'Destello mayor', texto: '+40 % de área del golpe y del Black Flash.' },
  'est-recarga': { nombre: 'Recarga rápida', texto: 'La estrella se recarga 25 % más rápido.' },
  'est-concentra': { nombre: 'Concentración', texto: 'El Black Flash sale más seguido: 1/17 solo y 1/5 a tiempo.' },
};

const hbEst = () => (J ? J.habs.find((x) => x.id === 'divergente') : null);
const selloEst = (id) => { const hb = hbEst(); return !!hb && hb.sellos.includes(id); };
const mulDanoEst = () => (selloEst('est-dano') ? EST.masDano : 1);
const mulAreaEst = () => (selloEst('est-area') ? EST.masArea : 1);
const esperaEst = (base) => base * (selloEst('est-recarga') ? EST.menosRecarga : 1);
const ventanaEst = () => (OPC.facil ? EST.ventanaFacil : EST.ventana);
// Estado de la estrella en la partida (se crea la primera vez).
function est() { return J.est || (J.est = { bf: 0, domina: false, listoT: 0, ecos: [], anillo: null }); }

// Pone la estrella en marcha: el héroe da el golpe (J.hab). modo: 'normal', 'seguro' (Black Flash seguro) o 'debil' (anillo fallido).
function lanzaEstrella(solo, modo) {
  const i = J.habs.findIndex((x) => x.id === 'divergente'), hb = J.habs[i], S = est();
  const espera = esperaEst(modo === 'seguro' ? EST.recargaAcierta : modo === 'debil' ? EST.recargaFalla : DIV.espera);
  S.listoT = 0;
  const ok = activaHab(i);
  if (ok) { J.hab.solo = solo; J.hab.modo = modo; }
  hb.espera = espera;                                    // aunque no pudiera golpear, la recarga corre
  hb.esperaTotal = espera;
  return ok;
}

// El botón de la estrella (E, B del control, botón en pantalla).
function pulsaEstrella() {
  if (!J || J.estado !== 'jugando' || enForma()) return false;
  const hb = hbEst(), S = est();
  if (!hb) return false;
  const v = ventanaEst() / 2;
  let dentro = false;
  for (const c of S.ecos) if (!c.debil && !c.resuelto && !c.pulsa && Math.abs(c.t) <= v) { c.pulsa = true; dentro = true; }
  if (dentro) { SONIDO.toca('boton', { vol: 1 }); return true; }          // golpe a tiempo
  if (S.anillo) { resuelveAnillo(); return true; }                       // estrella dominada: presiona en el cuadro final
  if (hb.espera > 0 || J.hab || J.heroe.esqT > 0) return false;
  if (S.domina) { S.anillo = { t: 0 }; S.listoT = 0; return true; }
  return lanzaEstrella(false, 'normal');
}

function resuelveAnillo() {
  const S = est(), t = S.anillo.t, ini = EST.anilloCuadro * EST.anilloCuadros;
  const bien = t >= ini && t <= ini + ventanaEst();
  S.anillo = null;
  lanzaEstrella(false, bien ? 'seguro' : 'debil');
}

// Un golpe del héroe: primer impacto en línea y, 0.25 s después, el retrasado (sale de aquí la lista S.ecos).
function golpeEstrella(hab) {
  const h = J.heroe, S = est(), dx = hab.dx, dy = hab.dy, ox = h.x, oy = h.y - PECHO;
  const modo = hab.modo || 'normal', debil = modo === 'debil', k = mulDanoEst(), ar = mulAreaEst();
  const rd = renglonDireccion(dx, dy), ra = rd * Math.PI / 4, lejos = 18 + DIV.avance;
  efecto('divergente-puno', rd, 3, 0.05, ox + Math.cos(ra) * lejos, oy + Math.sin(ra) * lejos);
  if (modo === 'seguro') {                               // Black Flash seguro contra el más cercano
    const e = masCercano(DIV.busca);
    if (e) disparaBF(e.x, centroY(e), e);
    else { const hb = hbEst(); if (hb) hb.espera = Math.min(hb.espera, 0.5); }
    return;
  }
  let dados = 0;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const rx = e.x - ox, ry = centroY(e) - oy;
    const p = rx * dx + ry * dy, lado = Math.abs(rx * -dy + ry * dx);
    if (p < -4 || p > DIV.largo * ar + e.radio || lado > DIV.medio * ar + e.radio) continue;
    golpea(e, dx, dy, (debil ? EST.debil1 : EST.dano1) * k, DIV.fuerza, DIV.tEmp, 'divergente');
    if (dados === 0) SONIDO.toca('golpe', { vol: 0.8 });
    efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
    if (!e.rompible) {
      S.ecos.push({ e, x: e.x, y: centroY(e), t: EST.retraso, dx, dy, debil, dano: (debil ? EST.debil2 : EST.dano2) * k,
        radio: DIV.ecoRadio * ar, cae: false, resuelto: debil, pulsa: false });
    }
    dados++;
  }
  if (dados > 0) { J.pausa = 0.04; J.sacude = 0.08; vibra(12); }
}

// Black Flash: congela, sacude, destello, 180 al golpeado y 50 alrededor. e puede ser null o estar muerto (se usa x, y).
function disparaBF(x, y, e) {
  const S = est(), k = mulDanoEst(), ar = mulAreaEst();
  SONIDO.toca('blackflash', { vol: 1 });                 // el más contundente que hay (con el sísmico encima)
  SONIDO.toca('sismico', { vol: 1 });
  if (e && !e.muerto) golpea(e, J.heroe.x < x ? 1 : -1, 0, EST.bfDano * k, 40, 0.08, 'blackflash');
  for (const o of J.enemigos) {
    if (o === e || o.muerto || Math.hypot(o.x - x, centroY(o) - y) > EST.bfRadio * ar + o.radio) continue;
    golpea(o, o.x < x ? -1 : 1, 0, EST.bfAlrededor * k, 80, 0.08, 'blackflash');
  }
  efecto('blackflash', 0, 6, 0.05, x, y);
  chispa(x, y, COLOR.rojo, 10);
  chispa(x, y, COLOR.oscuro, 6);
  J.pausa = Math.max(J.pausa, EST.congela);
  J.sacude = Math.max(J.sacude, 0.22);
  J.bfFlash = { x, y };
  vibra([30, 20, 30]);
  letrero('bf');
  sumaBF();
}
function sumaBF() {
  const S = est();
  S.bf += 1;
  if (S.bf >= EST.conteo && !S.domina) dominaEstrella();
}
// Con 5 Black Flash: la estrella se domina (botón nuevo, anillo).
function dominaEstrella() {
  if (!J) return;
  const S = est();
  if (S.domina) return;
  S.domina = true;
  S.bf = Math.max(S.bf, EST.conteo);
  SONIDO.toca('explosion', { vol: 1 });
  J.sacude = Math.max(J.sacude, 0.3);
  vibra([40, 30, 80]);
  letreroEvolucion(1);
}

// Cada cuadro: caída del golpe retrasado, ventana de golpe a tiempo, anillo y salida sola.
function actualizaEstrella(dt) {
  const hb = hbEst();
  if (!hb) return;
  const S = est(), v = ventanaEst() / 2;
  for (const c of S.ecos) {
    if (!c.e.muerto) { c.x = c.e.x; c.y = centroY(c.e); }
    c.t -= dt;
    if (!c.cae && c.t <= 0) {                            // cae el retrasado: destello blanco en el puño
      c.cae = true;
      SONIDO.toca('divergente');
      efecto('divergente-eco-oscuro', 0, 5, 0.06, c.x, c.y);
      if (!c.debil) efecto('blackflash-normal', 0, 3, 0.04, c.x, c.y);
      for (const e2 of J.enemigos) {
        if (e2.muerto) continue;
        const vx = e2.x - c.x, vy = centroY(e2) - c.y, d = Math.hypot(vx, vy);
        if (d > c.radio + e2.radio) continue;
        golpea(e2, d > 0.001 ? vx / d : c.dx, d > 0.001 ? vy / d : c.dy, c.dano, DIV.ecoFuerza, DIV.ecoEmp, 'divergente');
      }
      J.sacude = Math.max(J.sacude, 0.10);
      vibra(15);
    }
    if (c.cae && !c.resuelto && (c.pulsa || -c.t >= v)) {   // se decide al presionar (a tiempo) o al cerrarse la ventana (sin atinar)
      c.resuelto = true;
      if (Math.random() < probBF(c.pulsa)) disparaBF(c.x, c.y, c.e);
    }
  }
  S.ecos = S.ecos.filter((c) => !(c.cae && c.resuelto));
  if (S.anillo) {
    S.anillo.t += dt;
    if (S.anillo.t > EST.anilloCuadro * EST.anilloCuadros + ventanaEst()) resuelveAnillo();   // se pasó: golpe débil
  } else if (hb.espera <= 0 && !J.hab && J.heroe.esqT <= 0 && !enForma()) {   // lista: si no la presionas, sale sola
    S.listoT += dt;
    if (S.listoT >= EST.solo && masCercano(DIV.alcance)) lanzaEstrella(true, 'normal');
  } else if (hb.espera > 0) S.listoT = 0;
}

// Chispas de espera del golpe retrasado y anillo de la estrella dominada (encima de todo, en el mundo).
CAPAS.encima.push(() => {
  if (!J || !J.est) return;
  const S = J.est;
  for (const c of S.ecos) {
    if (c.cae || c.debil) continue;
    const sp = ARTE['divergente-espera'], k = Math.max(0, Math.min(2, Math.floor((1 - c.t / EST.retraso) * 3)));
    ctx.drawImage(sp.cuad[k].der, Math.round(c.x) - (sp.w >> 1), Math.round(c.y) - (sp.h >> 1));
  }
  if (S.anillo) {
    const sp = ARTE['anillo-dominado'], h = J.heroe, k = Math.min(EST.anilloCuadros, Math.floor(S.anillo.t / EST.anilloCuadro));
    ctx.drawImage(sp.cuad[k].der, Math.round(h.x) - (sp.w >> 1), Math.round(h.y) - PECHO - (sp.h >> 1));
  }
});

// Botón de la estrella (se llena como recarga) y debajo el contador «rayo 2/5».
function pintaBotonEstrella() {
  const hb = hbEst();
  if (!hb) return;
  const S = est(), cx = VW - 48, cy = VH - 96;
  const sp = ARTE[S.domina ? 'boton-blackflash' : 'boton-divergente'];
  const frac = S.anillo || !(hb.espera > 0) ? 1 : Math.max(0, 1 - hb.espera / (hb.esperaTotal || DIV.espera));
  pintaBoton(sp, cx - (sp.w >> 1), cy - (sp.h >> 1), frac);
  const txt = Math.min(S.bf, EST.conteo) + '/' + EST.conteo, ry = ARTE['rayo-bf'], ancho = ry.w + 2 + txt.length * 8;
  const x0 = Math.round(cx - ancho / 2), y0 = cy + 14;
  ctx.drawImage(ry.cuad[0].der, x0, y0 - 1);
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const tx = x0 + ry.w + 2, ty = y0 + 1;
  ctx.fillStyle = COLOR.oscuro;
  for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) ctx.fillText(txt, tx + ox, ty + oy);
  ctx.fillStyle = COLOR.blanco;
  ctx.fillText(txt, tx, ty);
}

// Ganchos para las pruebas automáticas.
Object.assign(GANCHOS_PRUEBA, {
  pulsaEstrella,
  dominaEstrella,
  estrella: () => (J ? est() : null),
  // Black Flash +1: uno de verdad sobre el monstruo más cercano (o delante del héroe si no hay).
  bfMas1() {
    if (!J) return;
    const e = masCercano(120);
    if (e) disparaBF(e.x, centroY(e), e);
    else disparaBF(J.heroe.x + J.heroe.ux * 24, J.heroe.y - PECHO + J.heroe.uy * 24, null);
  },
});

HABILIDADES.divergente = {
  nombre: 'Puño divergente', texto: 'Golpe fuerte y un segundo impacto que llega tarde. Con 5 Black Flash se domina.',
  estrella: true,                                        // botón propio: no sale en el ciclo automático de habilidades
  espera: DIV.espera, alcance: DIV.alcance, busca: DIV.busca, prepara: DIV.prepara, pose: DIV.pose, poses: [2, 3],
  sellos: SELLOS_EST,
  ejecuta: (hab) => golpeEstrella(hab),
  avanza(dt, hab) {                                     // el héroe da un paso adelante durante el golpe
    const h = J.heroe, mover = Math.min(dt, Math.max(0, DIV.tAvance - hab.av));   // avance repartido en tAvance s
    hab.av += dt;
    h.x += hab.dx * DIV.avance / DIV.tAvance * mover;
    h.y += hab.dy * DIV.avance / DIV.tAvance * mover;
  },
  actualiza(dt) { actualizaDivergente(dt); actualizaEstrella(dt); },
};
