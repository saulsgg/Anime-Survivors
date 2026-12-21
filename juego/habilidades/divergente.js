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
// Nunca sale sola. Mantener el botón 0.3 s = golpe con suerte de Black Flash; tocar = círculo de tiempo sobre el héroe
// (volver a tocar justo cuando se cierra = Black Flash seguro; si no, golpe normal).
registraArte('divergente-eco-oscuro', 5, 1);
registraArte('rayo-bf', 1, 1);

const EST = {
  dano1: 25, dano2: 40,              // Puño: primer impacto y golpe retrasado
  retraso: 0.25,                     // s entre los dos
  mantener: 0.3,                     // s apretado para que cuente como «mantener» (modo suerte)
  circ: 0.7, circDomina: 0.9,        // s que tarda el círculo en quedar encima del fijo
  ventana: 0.10, ventanaDomina: 0.20, facilMul: 2,   // ventana total para atinar (centrada en el cierre); con «Black Flash fácil», el doble
  radioFijo: 13, radioIni: 44,       // radios (px de juego) del círculo fijo y del que se cierra (el fijo rodea al héroe sin taparle la cara)
  bfDano: 180, bfAlrededor: 50, bfRadio: 32, congela: 0.12, dominaDano: 1.25,
  recargaAcierta: 2, conteo: 5,
  masDano: 1.35, masArea: 1.4, menosRecarga: 0.75,   // sellos
  ayudas: 2, ayudaT: 3,              // la ayuda corta sale las 2 primeras veces que la estrella está lista; dura 3 s
};
// Probabilidad de Black Flash al mantener: antes de dominar / ya dominada. Con el sello Concentración, la segunda tabla.
const BF_PROB = { base: 1 / 8, domina: 1 / 5 };
const BF_PROB_CONC = { base: 1 / 6, domina: 1 / 4 };
// La mejora de tienda «Suerte» suma aquí (suerteBF, tienda.js).
function probBF() {
  return probBFBase() + suerteBF();
}
function probBFBase() {
  const t = selloEst('est-concentra') ? BF_PROB_CONC : BF_PROB;
  return est().domina ? t.domina : t.base;
}

const SELLOS_EST = {
  'est-dano': { nombre: 'Más daño', texto: '+35 % de daño del Puño y del Black Flash.' },
  'est-area': { nombre: 'Destello mayor', texto: '+40 % de área del golpe y del Black Flash.' },
  'est-recarga': { nombre: 'Recarga rápida', texto: 'La estrella se recarga 25 % más rápido.' },
  'est-concentra': { nombre: 'Concentración', texto: 'Al mantener, el Black Flash sale más seguido: 1/6 (1/4 ya dominada).' },
};

const hbEst = () => (J ? J.habs.find((x) => x.id === 'divergente') : null);
const selloEst = (id) => { const hb = hbEst(); return !!hb && hb.sellos.includes(id); };
const mulDanoEst = () => (selloEst('est-dano') ? EST.masDano : 1);
const mulAreaEst = () => (selloEst('est-area') ? EST.masArea : 1);
const esperaEst = (base) => base * (selloEst('est-recarga') ? EST.menosRecarga : 1);
// Estado de la estrella en la partida (se crea la primera vez).
// mano: botón apretado (cuenta el tiempo); circ: círculo de tiempo; fx: destello o círculo roto; pend: golpe esperando poder salir.
function est() { return J.est || (J.est = { bf: 0, domina: false, ecos: [], mano: null, circ: null, fx: null, pend: null, listoPrev: false, ayudaN: 0, ayudaT: 0 }); }
const durCirc = () => (est().domina ? EST.circDomina : EST.circ);
const ventanaEst = () => (est().domina ? EST.ventanaDomina : EST.ventana) * (OPC.facil ? EST.facilMul : 1);
const puedeEst = () => { const hb = hbEst(); return !!hb && hb.espera <= 0 && !J.hab && J.heroe.esqT <= 0; };

// Pone la estrella en marcha: el héroe da el golpe (J.hab). modo: 'normal' o 'seguro' (Black Flash).
function lanzaEstrella(modo) {
  const i = J.habs.findIndex((x) => x.id === 'divergente'), hb = J.habs[i], S = est();
  const espera = esperaEst(modo === 'seguro' ? EST.recargaAcierta : DIV.espera);
  S.pend = null;
  const ok = activaHab(i);
  if (ok) J.hab.modo = modo;
  hb.espera = espera;                                    // aunque no pudiera golpear, la recarga corre
  hb.esperaTotal = espera;
  return ok;
}
// Pide el golpe: sale ya si puede; si el héroe está esquivando o en otro golpe, sale en cuanto pueda.
function pideGolpe(modo) {
  const S = est();
  if (modo === 'suerte') modo = Math.random() < probBF() ? 'seguro' : 'normal';   // mantener: se tira la suerte
  S.pend = modo;
  if (puedeEst()) lanzaEstrella(modo);
}

// Botón apretado (E, B del control, botón en pantalla).
function estrellaAbajo() {
  if (!J || J.estado !== 'jugando' || enForma()) return false;
  const S = est();
  if (!hbEst()) return false;
  if (S.circ) { resuelveCirculo(true); return true; }     // segundo toque: ¿justo cuando se cierra?
  if (S.pend || !puedeEst()) return false;
  S.mano = { t: 0 };
  return true;
}
// Botón soltado: antes de 0.3 s es un toque y aparece el círculo.
function estrellaArriba() {
  if (!J) return;
  const S = est();
  if (!S.mano) return;
  S.mano = null;
  if (J.estado !== 'jugando' || enForma() || !puedeEst()) return;
  S.circ = { t: 0 };
  S.fx = null;
}
// Toque suelto con las dos cosas juntas (teclas, pruebas viejas): toca y suelta.
function pulsaEstrella() { const r = estrellaAbajo(); if (r) estrellaArriba(); return r; }

// Cierra el círculo: tocó = acierta solo si está en la ventana; no tocó = pasó y sale normal.
function resuelveCirculo(toco) {
  const S = est(), c = S.circ, dur = durCirc();
  S.circ = null;
  const bien = toco && Math.abs(c.t - dur) <= ventanaEst() / 2;
  S.fx = { t: 0, bien, rotos: bien ? null : [0, 1, 2, 3, 4, 5].map((k) => ({ a: k / 6 * Math.PI * 2 + 0.3, v: 14 + (k % 2) * 8 })) };
  if (bien) { SONIDO.toca('boton', { vol: 1 }); vibra(10); }
  pideGolpe(bien ? 'seguro' : 'normal');
}

// Un golpe del héroe: primer impacto en línea y, 0.25 s después, el retrasado (sale de aquí la lista S.ecos).
function golpeEstrella(hab) {
  const h = J.heroe, S = est(), dx = hab.dx, dy = hab.dy, ox = h.x, oy = h.y - PECHO;
  const k = mulDanoEst(), ar = mulAreaEst();
  const rd = renglonDireccion(dx, dy), ra = rd * Math.PI / 4, lejos = 18 + DIV.avance;
  efecto('divergente-puno', rd, 3, 0.05, ox + Math.cos(ra) * lejos, oy + Math.sin(ra) * lejos);
  const modo = hab.modo || 'normal';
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
    golpea(e, dx, dy, EST.dano1 * k, DIV.fuerza, DIV.tEmp, 'divergente');
    if (dados === 0) SONIDO.toca('golpe', { vol: 0.8 });
    efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
    if (!e.rompible) {
      S.ecos.push({ e, x: e.x, y: centroY(e), t: EST.retraso, dx, dy, dano: EST.dano2 * k, radio: DIV.ecoRadio * ar, cae: false });
    }
    dados++;
  }
  if (dados > 0) { J.pausa = 0.04; J.sacude = 0.08; vibra(12); }
}

// Black Flash: congela, sacude, destello, 180 al golpeado y 50 alrededor. e puede ser null o estar muerto (se usa x, y).
function disparaBF(x, y, e) {
  const S = est(), k = mulDanoEst() * (S.domina ? EST.dominaDano : 1), ar = mulAreaEst();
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
// Con 5 Black Flash: la estrella se domina (ventana más ancha, más suerte, +25 % de daño del Black Flash).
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

// Cada cuadro: caída del golpe retrasado, botón apretado, círculo de tiempo y ayuda.
function actualizaEstrella(dt) {
  const hb = hbEst();
  if (!hb) return;
  const S = est();
  for (const c of S.ecos) {
    if (!c.e.muerto) { c.x = c.e.x; c.y = centroY(c.e); }
    c.t -= dt;
    if (!c.cae && c.t <= 0) {                            // cae el retrasado: destello blanco en el puño
      c.cae = true;
      SONIDO.toca('divergente');
      efecto('divergente-eco-oscuro', 0, 5, 0.06, c.x, c.y);
      efecto('blackflash-normal', 0, 3, 0.04, c.x, c.y);
      for (const e2 of J.enemigos) {
        if (e2.muerto) continue;
        const vx = e2.x - c.x, vy = centroY(e2) - c.y, d = Math.hypot(vx, vy);
        if (d > c.radio + e2.radio) continue;
        golpea(e2, d > 0.001 ? vx / d : c.dx, d > 0.001 ? vy / d : c.dy, c.dano, DIV.ecoFuerza, DIV.ecoEmp, 'divergente');
      }
      J.sacude = Math.max(J.sacude, 0.10);
      vibra(15);
    }
  }
  S.ecos = S.ecos.filter((c) => !c.cae);
  if (S.fx) { S.fx.t += dt; if (S.fx.t > 0.3) S.fx = null; }
  if (enForma()) { S.mano = null; S.circ = null; S.pend = null; return; }
  if (S.pend && puedeEst()) lanzaEstrella(S.pend);        // el golpe esperaba a que el héroe terminara de esquivar o de golpear
  if (S.mano) {
    S.mano.t += dt;
    if (!puedeEst()) S.mano = null;
    else if (S.mano.t >= EST.mantener) { S.mano = null; pideGolpe('suerte'); }   // mantenido: sale ya, con suerte de Black Flash
  }
  if (S.circ) {
    S.circ.t += dt;
    if (S.circ.t > durCirc() + ventanaEst() / 2) resuelveCirculo(false);          // nadie tocó: sale normal
  }
  // ayuda corta: las 2 primeras veces que la estrella queda lista
  const lista = hb.espera <= 0;
  if (lista && !S.listoPrev && S.ayudaN < EST.ayudas) { S.ayudaN++; S.ayudaT = EST.ayudaT; }
  S.listoPrev = lista;
  if (S.ayudaT > 0) S.ayudaT -= dt;
}

// Aro de pixel limpio: cada pixel va al anillo por su distancia redondeada al centro (simetría de 8, sin escalones
// dobles ni huecos). `grueso` px de color desde r hacia afuera, con contorno oscuro de 1 px por dentro y por fuera.
// Se dibuja una sola vez por medida y color, y luego se reusa.
const AROS = new Map();
function aroLimpio(cx, cy, r, grueso, color) {
  const k = r + '|' + grueso + '|' + color;
  let cv = AROS.get(k);
  if (!cv) {
    const R = r + grueso;
    cv = document.createElement('canvas');
    cv.width = cv.height = 2 * R + 1;
    const c2 = cv.getContext('2d');
    for (let y = -R; y <= R; y++) {
      for (let x = -R; x <= R; x++) {
        const d = Math.round(Math.hypot(x, y));
        if (d === r - 1 || d === r + grueso) c2.fillStyle = COLOR.contorno;
        else if (d >= r && d < r + grueso) c2.fillStyle = color;
        else continue;
        c2.fillRect(x + R, y + R, 1, 1);
      }
    }
    AROS.set(k, cv);
  }
  ctx.drawImage(cv, cx - (cv.width >> 1), cy - (cv.height >> 1));
}
// Puntas del destello de acierto: 8 direcciones pegadas al aro, largos desparejos (estallido, no mira).
const RAYOS_BF = [[1, 0, 3], [1, 1, 5], [0, 1, 2], [-1, 1, 4], [-1, 0, 2], [-1, -1, 5], [0, -1, 3], [1, -1, 2]];
function rayosBF(cx, cy, desde, largo, color) {
  ctx.fillStyle = color;
  for (const [ux, uy, l] of RAYOS_BF) {
    const n = Math.max(1, Math.round(l * largo)), d0 = ux && uy ? Math.round(desde * 0.71) : desde;
    for (let i = 0; i < n; i++) ctx.fillRect(cx + ux * (d0 + i), cy + uy * (d0 + i), 1, 1);
  }
}

// Círculo de tiempo sobre el héroe (encima de todo, en el mundo) y chispas de espera del golpe retrasado.
// El círculo va centrado 1 px arriba del pecho: así rodea parejo del pelo a los pies.
CAPAS.encima.push(() => {
  if (!J || !J.est) return;
  const S = J.est, h = J.heroe, cx = Math.round(h.x), cy = Math.round(h.y - PECHO) - 1;
  for (const c of S.ecos) {
    if (c.cae) continue;
    const sp = ARTE['divergente-espera'], k = Math.max(0, Math.min(2, Math.floor((1 - c.t / EST.retraso) * 3)));
    ctx.drawImage(sp.cuad[k].der, Math.round(c.x) - (sp.w >> 1), Math.round(c.y) - (sp.h >> 1));
  }
  if (S.circ) {
    const dur = durCirc(), dentro = Math.abs(S.circ.t - dur) <= ventanaEst() / 2;
    const r = Math.max(EST.radioFijo, Math.round(EST.radioFijo + (EST.radioIni - EST.radioFijo) * Math.max(0, 1 - S.circ.t / dur)));
    if (dentro) {                                        // ventana: el fijo se enciende (2 px, oro claro) encima del rojo
      aroLimpio(cx, cy, r, 2, COLOR.rojoClaro);
      aroLimpio(cx, cy, EST.radioFijo, 2, COLOR.oroClaro);
    } else {                                             // fuera de la ventana: el fijo es fino y apagado, el rojo pasa por encima
      aroLimpio(cx, cy, EST.radioFijo, 1, COLOR.gris);
      aroLimpio(cx, cy, r, 2, COLOR.rojoClaro);
    }
  } else if (S.fx) {
    const f = S.fx, u = f.t / 0.3;
    if (f.bien) {                                        // acierto: aro blanco grueso que se abre con rayos, luego oro claro que se afina
      const r = EST.radioFijo + Math.round(u * 8);
      if (u < 0.35) { aroLimpio(cx, cy, r, 3, COLOR.blanco); rayosBF(cx, cy, r + 3, 1, COLOR.blanco); }
      else if (u < 0.7) { aroLimpio(cx, cy, r, 2, COLOR.oroClaro); rayosBF(cx, cy, r + 4, 0.5, COLOR.oroClaro); }
      else aroLimpio(cx, cy, r, 1, COLOR.oroClaro);
    } else {                                             // se rompe en gris: trozos de aro que se separan
      ctx.fillStyle = COLOR.gris;
      for (const p of f.rotos) {
        const d = EST.radioFijo + u * p.v;
        for (let q = -2; q <= 2; q++) {
          const a = p.a + q * 0.16;
          ctx.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 2, 2);
        }
      }
    }
  }
});

// Botón de la estrella (se llena como recarga), debajo el contador «rayo 2/5» y arriba la ayuda corta.
function pintaBotonEstrella() {
  const hb = hbEst();
  if (!hb) return;
  const S = est(), cx = VW - 48, cy = VH - 96;
  const sp = ARTE[S.domina ? 'boton-blackflash' : 'boton-divergente'];
  const frac = !(hb.espera > 0) ? 1 : Math.max(0, 1 - hb.espera / (hb.esperaTotal || DIV.espera));
  pintaBoton(sp, cx - (sp.w >> 1), cy - (sp.h >> 1), frac);
  const txt = Math.min(S.bf, EST.conteo) + '/' + EST.conteo, ry = ARTE['rayo-bf'], ancho = ry.w + 2 + txt.length * 8;
  const x0 = Math.round(cx - ancho / 2), y0 = cy + 18;
  ctx.drawImage(ry.cuad[0].der, x0, y0 - 1);
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const tx = x0 + ry.w + 2, ty = y0 + 1;
  ctx.fillStyle = COLOR.oscuro;
  for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) ctx.fillText(txt, tx + ox, ty + oy);
  ctx.fillStyle = COLOR.blanco;
  ctx.fillText(txt, tx, ty);
  if (S.ayudaT > 0 && !(S.ayudaT < 0.4 && Math.floor(S.ayudaT / 0.04) % 2)) {   // ayuda: 2 renglones a la izquierda del botón, parpadea al irse
    const xr = VW - 4, yb = cy - sp.h / 2 - 28;
    // banda oscura escalonada detrás de los dos renglones, con orilla azul apagada: se lee sobre el paso de cebra
    const cajas = [[xr - 22 * 8 - 3, yb - 3, 22 * 8 + 5, 13], [xr - 14 * 8 - 3, yb + 8, 14 * 8 + 5, 13]];
    ctx.fillStyle = '#46507a';
    for (const [x, y, w, hh] of cajas) ctx.fillRect(x - 1, y - 1, w + 2, hh + 2);
    ctx.fillStyle = COLOR.oscuro;
    for (const [x, y, w, hh] of cajas) ctx.fillRect(x, y, w, hh);
    textoPx('Toca: atina al círculo', xr - 22 * 8, yb, COLOR.crema, false);
    textoPx('Mantén: suerte', xr - 14 * 8, yb + 11, COLOR.crema, false);
  }
}

// Ganchos para las pruebas automáticas.
Object.assign(GANCHOS_PRUEBA, {
  pulsaEstrella,
  estrellaAbajo,
  estrellaArriba,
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
  nombre: 'Puño divergente', texto: 'Toca y atina al círculo para un Black Flash seguro; mantén para probar suerte. Con 5 Black Flash se domina.',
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
