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
// Nunca sale sola. Mantener el botón 0.3 s = golpe con suerte de Black Flash; tocar (soltar rápido) = golpe normal, y si
// se vuelve a tocar justo en el impacto (ventana en tiempo real) ese golpe es Black Flash seguro. Racha «En la zona».
registraArte('divergente-eco-oscuro', 5, 1);
registraArte('rayo-bf', 1, 1);

const EST = {
  dano1: 25, dano2: 40,              // Puño: primer impacto y golpe retrasado
  retraso: 0.25,                     // s entre los dos
  mantener: 0.3,                     // s apretado para que cuente como «mantener» (modo suerte)
  // Ventana del segundo toque (s REALES, no del juego): antes y después del impacto; ya dominada, más ancha; con «Black Flash fácil», el doble
  antes: 0.02, despues: 0.05, antesDomina: 0.04, despuesDomina: 0.10, facilMul: 2,
  // Racha «En la zona»: indexadas por la racha que había ANTES de este Black Flash (máx. 5)
  zonaDano: [1, 1.15, 1.3, 1.5, 1.75, 2], zonaRecarga: [1, 0.85, 0.7, 0.55, 0.5, 0.45], zonaMax: 5, zonaT: 12, zonaLetreroT: 1.2,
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
// mano: botón apretado (cuenta el tiempo); pend: golpe esperando poder salir; int: intento de toque (armado = segundo toque
// justo antes del impacto, echado = toque temprano); imp: ventana abierta tras el impacto; racha: Black Flash seguidos.
function est() { return J.est || (J.est = { bf: 0, domina: false, ecos: [], mano: null, pend: null, int: null, imp: null, golpeN: 0, racha: 0, rachaT: 0, zonaT: 0, tFrame: 0, listoPrev: false, ayudaN: 0, ayudaT: 0 }); }
const ventEst = () => { const m = OPC.facil ? EST.facilMul : 1, d = est().domina; return { antes: (d ? EST.antesDomina : EST.antes) * m, despues: (d ? EST.despuesDomina : EST.despues) * m }; };
const rompeRacha = () => { const S = est(); S.racha = 0; S.rachaT = 0; };
const puedeEst = () => { const hb = hbEst(); return !!hb && hb.espera <= 0 && !J.hab && J.heroe.esqT <= 0; };

// Pone la estrella en marcha: el héroe da el golpe (J.hab). modo: 'normal' o 'seguro' (Black Flash).
function lanzaEstrella(modo) {
  const i = J.habs.findIndex((x) => x.id === 'divergente'), hb = J.habs[i], S = est();
  const espera = esperaEst(modo === 'seguro' ? EST.recargaAcierta * EST.zonaRecarga[S.racha] : DIV.espera);
  S.pend = null;
  const ok = activaHab(i);
  if (ok) { J.hab.modo = modo; J.hab.tap = !!S.int; J.hab.int = S.int; }
  S.int = null;
  hb.espera = espera;                                    // aunque no pudiera golpear, la recarga corre
  hb.esperaTotal = espera;
  return ok;
}
// Pide el golpe: sale ya si puede; si el héroe está esquivando o en otro golpe, sale en cuanto pueda.
function pideGolpe(modo, tap) {
  const S = est();
  if (modo === 'suerte') modo = Math.random() < probBF() ? 'seguro' : 'normal';   // mantener: se tira la suerte
  S.pend = modo;
  S.int = tap ? { armado: false, echado: false } : null;
  if (puedeEst()) lanzaEstrella(modo);
}

// Segundos REALES que faltan para el impacto del golpe (null si el golpe no está en su preparación).
function restoImpacto() {
  const h = J.hab, S = est();
  if (!h || h.id !== 'divergente' || h.fase !== 0) return null;
  const trans = S.tFrame && !(J.pausa > 0) ? Math.max(0, (performance.now() - S.tFrame) / 1000) : 0;   // lo ya pasado desde el último cuadro
  return HABILIDADES.divergente.prepara - h.t - trans;
}
const cancelaEcos = (id) => { const S = est(); S.ecos = S.ecos.filter((c) => c.golpe !== id); };
// El golpe tocado se vuelve Black Flash: sobre el golpeado más cercano al puño, sin golpes retrasados y con la recarga de la racha.
function convierteImpacto(im) {
  const S = est(), hb = hbEst();
  S.imp = null;
  cancelaEcos(im.id);
  const lejos = 18 + DIV.avance, px = im.ox + im.dx * lejos, py = im.oy + im.dy * lejos;
  let t = null, mejor = 1e9;
  for (const q of im.tocados) {
    const d = Math.hypot((q.e.muerto ? q.x : q.e.x) - px, (q.e.muerto ? q.y : centroY(q.e)) - py);
    if (d < mejor) { mejor = d; t = q; }
  }
  const ri = S.racha;
  if (t) disparaBF(t.e.muerto ? t.x : t.e.x, t.e.muerto ? t.y : centroY(t.e), t.e.muerto ? null : t.e);
  if (hb) { hb.espera = esperaEst(EST.recargaAcierta * EST.zonaRecarga[ri]); hb.esperaTotal = hb.espera; }
}

// Botón apretado (E, B del control, botón en pantalla). Si hay un golpe de toque en marcha, este toque es el «segundo toque».
function estrellaAbajo() {
  if (!J || J.estado !== 'jugando' || enForma()) return false;
  const S = est();
  if (!hbEst()) return false;
  if (S.imp && performance.now() <= S.imp.t + ventEst().despues * 1000) { convierteImpacto(S.imp); return true; }   // dentro de la ventana: Black Flash
  const it = (J.hab && J.hab.fase === 0) ? J.hab.int : (S.pend ? S.int : null);
  if (it) {                                              // golpe de toque todavía sin pegar
    if (!it.armado && !it.echado) {
      const r = J.hab ? restoImpacto() : null;
      if (r !== null && r <= ventEst().antes) it.armado = true; else it.echado = true;   // justo antes del impacto, o temprano: se echa a perder
    }
    return true;                                         // no empieza otro golpe ni cuenta como «mantener»
  }
  if (S.pend || !puedeEst()) return false;
  S.mano = { t: 0 };
  return true;
}
// Botón soltado: antes de 0.3 s es un toque y sale el golpe normal (con su ventana de Black Flash).
function estrellaArriba() {
  if (!J) return;
  const S = est();
  if (!S.mano) return;
  S.mano = null;
  if (J.estado !== 'jugando' || enForma() || !puedeEst()) return;
  pideGolpe('normal', true);
}
// Toque suelto con las dos cosas juntas (teclas, pruebas viejas): toca y suelta.
function pulsaEstrella() { const r = estrellaAbajo(); if (r) estrellaArriba(); return r; }

// Un golpe del héroe: primer impacto en línea y, 0.25 s después, el retrasado (sale de aquí la lista S.ecos).
function golpeEstrella(hab) {
  const h = J.heroe, S = est(), dx = hab.dx, dy = hab.dy, ox = h.x, oy = h.y - PECHO;
  const k = mulDanoEst(), ar = mulAreaEst();
  const rd = renglonDireccion(dx, dy), ra = rd * Math.PI / 4, lejos = 18 + DIV.avance;
  efecto('divergente-puno', rd, 3, 0.05, ox + Math.cos(ra) * lejos, oy + Math.sin(ra) * lejos);
  const modo = hab.modo || 'normal';
  if (modo === 'seguro') {                               // Black Flash seguro (suerte) contra el más cercano
    const e = masCercano(DIV.busca);
    if (e) disparaBF(e.x, centroY(e), e);
    else { rompeRacha(); const hb = hbEst(); if (hb) hb.espera = Math.min(hb.espera, 0.5); }
    return;
  }
  const id = ++S.golpeN, tocados = [], it = hab.int;
  let dados = 0;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const rx = e.x - ox, ry = centroY(e) - oy;
    const p = rx * dx + ry * dy, lado = Math.abs(rx * -dy + ry * dx);
    if (p < -4 || p > DIV.largo * ar + e.radio || lado > DIV.medio * ar + e.radio) continue;
    golpea(e, dx, dy, EST.dano1 * k, DIV.fuerza, DIV.tEmp, 'divergente');
    if (dados === 0) SONIDO.toca('golpe', { vol: 0.8 });
    efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
    tocados.push({ e, x: e.x, y: centroY(e) });
    if (!e.rompible) {
      S.ecos.push({ golpe: id, e, x: e.x, y: centroY(e), t: EST.retraso, dx, dy, dano: EST.dano2 * k, radio: DIV.ecoRadio * ar, cae: false });
    }
    dados++;
  }
  if (dados > 0) { J.pausa = 0.04; J.sacude = 0.08; vibra(12); }
  const im = { id, t: performance.now(), tocados, ox, oy, dx, dy };
  if (hab.tap && dados > 0 && !(it && it.echado)) {
    if (it && it.armado) convierteImpacto(im);           // segundo toque justo antes: el golpe ya es Black Flash
    else S.imp = im;                                     // se abre la ventana (tiempo real) para el segundo toque
  } else rompeRacha();                                   // al aire, echado a perder o suerte que no salió
}

// Black Flash: congela, sacude, destello, 180 al golpeado y 50 alrededor. e puede ser null o estar muerto (se usa x, y).
function disparaBF(x, y, e) {
  const S = est(), k = mulDanoEst() * (S.domina ? EST.dominaDano : 1) * EST.zonaDano[S.racha], ar = mulAreaEst();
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
  S.racha = Math.min(S.racha + 1, EST.zonaMax);          // racha «En la zona»: cuenta el de toque y el de suerte
  S.rachaT = EST.zonaT;
  if (S.racha === EST.zonaMax) S.zonaT = EST.zonaLetreroT;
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

// Cada cuadro: caída del golpe retrasado, botón apretado, ventana del impacto, racha y ayuda.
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
  S.tFrame = performance.now();
  if (S.imp && S.tFrame > S.imp.t + ventEst().despues * 1000) { S.imp = null; rompeRacha(); }   // nadie tocó a tiempo
  if (S.racha > 0 && (S.rachaT -= dt) <= 0) rompeRacha();
  if (S.zonaT > 0) S.zonaT -= dt;
  if (enForma()) { S.mano = null; S.pend = null; S.int = null; S.imp = null; return; }
  if (S.pend && puedeEst()) lanzaEstrella(S.pend);        // el golpe esperaba a que el héroe terminara de esquivar o de golpear
  if (S.mano) {
    S.mano.t += dt;
    if (!puedeEst()) S.mano = null;
    else if (S.mano.t >= EST.mantener) { S.mano = null; pideGolpe('suerte'); }   // mantenido: sale ya, con suerte de Black Flash
  }
  // ayuda corta: las 2 primeras veces que la estrella queda lista
  const lista = hb.espera <= 0;
  if (lista && !S.listoPrev && S.ayudaN < EST.ayudas) { S.ayudaN++; S.ayudaT = EST.ayudaT; }
  S.listoPrev = lista;
  if (S.ayudaT > 0) S.ayudaT -= dt;
}

// Chispas de espera del golpe retrasado (encima de todo, en el mundo).
CAPAS.encima.push(() => {
  if (!J || !J.est) return;
  const S = J.est;
  for (const c of S.ecos) {
    if (c.cae) continue;
    const sp = ARTE['divergente-espera'], k = Math.max(0, Math.min(2, Math.floor((1 - c.t / EST.retraso) * 3)));
    ctx.drawImage(sp.cuad[k].der, Math.round(c.x) - (sp.w >> 1), Math.round(c.y) - (sp.h >> 1));
  }
});
// Letrero breve al llegar a la racha máxima (texto pixel, sin arte nuevo).
CAPAS.interfaz.push(() => {
  if (!J || !J.est || !(J.est.zonaT > 0) || (J.est.zonaT < 0.3 && Math.floor(J.est.zonaT / 0.04) % 2)) return;
  textoPx('¡EN LA ZONA!', VW >> 1, 80, COLOR.rojo, true);
});

// Rectángulo [x, y, ancho, alto] de la ayuda corta mientras se ve (o null). Lo usa la flecha del altar para no pintarse encima.
function ayudaEstRect() {
  const S = J && J.est, hb = S && hbEst();
  if (!S || !hb || !(S.ayudaT > 0)) return null;
  const sp = ARTE[S.domina ? 'boton-blackflash' : 'boton-divergente'];
  if (!sp) return null;
  const yb = VH - 96 - sp.h / 2 - 28;
  return [VW - 4 - 28 * 8 - 5, yb - 5, 28 * 8 + 9, 28];
}

// Botón de la estrella (se llena como recarga), debajo el contador «rayo 2/5» y arriba la ayuda corta.
function pintaBotonEstrella() {
  const hb = hbEst();
  if (!hb) return;
  const S = est(), cx = VW - 48, cy = VH - 96;
  const sp = ARTE[S.domina ? 'boton-blackflash' : 'boton-divergente'];
  const frac = !(hb.espera > 0) ? 1 : Math.max(0, 1 - hb.espera / (hb.esperaTotal || DIV.espera));
  pintaBoton(sp, cx - (sp.w >> 1), cy - (sp.h >> 1), frac);
  const txt = Math.min(S.bf, EST.conteo) + '/' + EST.conteo, ry = ARTE['rayo-bf'], zx = S.racha >= 1 ? 'x' + (S.racha + 1) : '';
  const ancho = ry.w + 2 + txt.length * 8 + (zx ? 4 + zx.length * 8 : 0);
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
  if (zx) textoPx(zx, tx + txt.length * 8 + 4, ty, COLOR.rojo, false);   // racha «En la zona»: x2 … x6
  if (S.ayudaT > 0 && !(S.ayudaT < 0.4 && Math.floor(S.ayudaT / 0.04) % 2)) {   // ayuda: 2 renglones a la izquierda del botón, parpadea al irse
    const xr = VW - 4, yb = cy - sp.h / 2 - 28;
    // banda oscura escalonada detrás de los dos renglones, con orilla azul apagada: se lee sobre el paso de cebra
    const cajas = [[xr - 28 * 8 - 3, yb - 3, 28 * 8 + 5, 13], [xr - 14 * 8 - 3, yb + 8, 14 * 8 + 5, 13]];
    ctx.fillStyle = '#46507a';
    for (const [x, y, w, hh] of cajas) ctx.fillRect(x - 1, y - 1, w + 2, hh + 2);
    ctx.fillStyle = COLOR.oscuro;
    for (const [x, y, w, hh] of cajas) ctx.fillRect(x, y, w, hh);
    textoPx('Toca otra vez justo al pegar', xr - 28 * 8, yb, COLOR.crema, false);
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
  // Estado de la ventana del impacto: medidas (s), si está abierta y cuántos ms lleva, y el intento en curso.
  impactoEst() {
    if (!J) return null;
    const S = est(), v = ventEst(), im = S.imp, ms = im ? performance.now() - im.t : null;
    return { antes: v.antes, despues: v.despues, abierta: !!im && ms <= v.despues * 1000, ms, intento: S.int || (J.hab && J.hab.int) || null, racha: S.racha };
  },
  // Black Flash +1: uno de verdad sobre el monstruo más cercano (o delante del héroe si no hay).
  bfMas1() {
    if (!J) return;
    const e = masCercano(120);
    if (e) disparaBF(e.x, centroY(e), e);
    else disparaBF(J.heroe.x + J.heroe.ux * 24, J.heroe.y - PECHO + J.heroe.uy * 24, null);
  },
});

HABILIDADES.divergente = {
  nombre: 'Puño divergente', texto: 'Toca y vuelve a tocar justo al pegar para un Black Flash seguro; mantén para probar suerte. Los seguidos suben la racha. Con 5 Black Flash se domina.',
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
