'use strict';
/* Forma Sukuna (ulti): medidor, entrada, forma de 15 s con zarpazos y 3 habilidades al azar, salida y Santuario.
   Diseño en docs/diseno-forma.md; medidas de los dibujos en docs/noche-medidas.md.
   Se engancha al juego con: CAPAS, AL_MORIR, MULT_VEL, MULT_DANO_RECIBIDO y GANCHOS_PRUEBA (base.js) y unas pocas líneas
   en reglas.js (paso, activaHab, habilidades), dibujo.js (hojas del héroe y botones) y controles.js (ulti, Q). */

// ---------- números (se ajustan jugando) ----------
const FORMA_DANO = 1;                          // multiplica TODO el daño de la forma (ataques, zarpazos, Santuario). Bájalo si se siente muy fuerte.
const FORMA = {
  ulti: 100,                                   // el medidor llega a 100
  entrada: 0.6, dura: 15, tropiezo: 0.3, intocableSalida: 1,
  dano: 1.3,                                   // todo lo que hace la forma pega 30 % más (y crece con el minuto: ver danoForma)
  recibido: 0.5, vel: 1.15,
  viento: { radio: 60, dano: 20, fuerza: 240, tEmp: 0.25 },
  zarpazo: { cada: 0.25, alcance: 30, danos: [12, 12, 20], poses: [0, 1, 3] },
  dedos: { porBaja: 0.05, tope: 5 },
  flecha: { carga: 2.2, vel: 340, rango: 210, minimo: 90, ancho: 6, radio: 72, danoCentro: 70, danoBorde: 40, fuerza: 200, tEmp: 0.25, usos: 2,
    fuegos: 14, fuegoVida: 2.5, fuegoCada: 0.4, fuegoDano: 6 },
  // Domo: círculo de radio rx = ry (250: abarca toda la pantalla alrededor de donde se lanzó). Más cortes que con el
  // domo chico (130) para que el área grande no se vea vacía; cicatrices = tope de cicatrices en el suelo.
  santuario: { rx: 250, ry: 250, dura: 12, tick: 0.15, danoTick: 1.8, danoTickEvo: 3.0, maxFuerte: 0.35, minFuerte: 0.35, cortesPorSeg: 180, tajosPorSeg: 70, tajoGrandeCada: 0.22,
    cruzadoCada: 0.3, cicatrices: 34, rompe: 0.45 },
  // Cinemática de apertura (segundos del reloj ta): todo el mundo congelado.
  cine: { blanco: 0.08, tramado: [0.08, 0.5], sonido: 0.3, campana: 2.17, cinta: [0.5, 3.7], cierre: [3.7, 4.4], negro: [4.4, 4.54], onda: 0.3, suelo: [4.54, 5.2], templo: [4.8, 5.8], musica: 4.4, fin: 5.8, cintaAlto: 122, cintaInc: 0.15, corte: 0.34, entra: 0.4, nombre: 1.3 },
};
const ULTI_MULT = 1.6;                          // el medidor se llena 1.6 veces más rápido (con ~63 bajas; un jugador real llega hacia el minuto 2)
const ULTI_BASE = 250;                          // radio normal del Santuario (el sello «Santuario más grande» lo sube 25 %)
const ULTI_GANA = { comun: 1 * ULTI_MULT, fuerte: 3 * ULTI_MULT, elite: 15 * ULTI_MULT, jefe: 40 * ULTI_MULT };
// Cuántos puntos de ulti da un monstruo al morir.
function puntosUlti(e) {
  const k = (tieneSelloUlti('rapida') ? 1.25 : 1) * ultiTienda();     // sello «Ulti más rápida»
  if (e.jefe) return ULTI_GANA.jefe * k;
  if (e.elite) return ULTI_GANA.elite * k;
  return (e.tipo === 'flaco' || e.tipo === 'bestia' ? ULTI_GANA.fuerte : ULTI_GANA.comun) * k;
}

// ---------- evolución del Santuario y sellos de la ulti (noche v3, entrega C) ----------
// El Santuario solo se puede abrir ya evolucionado: con los 3 dedos de Sukuna (altares.js lleva la cuenta en J.dedos.n).
const ultiEvo = () => !!J && !!J.dedos && J.dedos.n >= 3;
// Sellos de la ulti (máximo ESPACIOS_SELLO por partida). Los del Santuario solo salen ya evolucionado.
const SELLOS_ULTI = {
  larga:  { nombre: 'Forma más larga', texto: '+4 s de Forma Sukuna', icono: 'mejora-aguante', evo: false },
  rapida: { nombre: 'Ulti más rápida', texto: 'El medidor se llena 25 % más rápido', icono: 'mejora-rapido', evo: false },
  grande: { nombre: 'Santuario más grande', texto: '+25 % de radio', icono: 'mejora-alcance', evo: true },
  fuerte: { nombre: 'Santuario más fuerte', texto: '+30 % de daño', icono: 'mejora-fuerza', evo: true },
};
const tieneSelloUlti = (id) => !!J && !!J.sellosUlti && J.sellosUlti.includes(id);
// Una carta de sello de la ulti al azar (o nada si no hay espacio o no queda ninguno).
function cartasSellosUlti() {
  const mios = J.sellosUlti = J.sellosUlti || [];
  if (mios.length >= ESPACIOS_SELLO) return [];
  const libres = Object.keys(SELLOS_ULTI).filter((k) => !mios.includes(k) && (!SELLOS_ULTI[k].evo || ultiEvo()));
  if (!libres.length) return [];
  const id = libres[Math.floor(Math.random() * libres.length)], sd = SELLOS_ULTI[id];
  return [{ tipo: 'sello', nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · ULTI', icono: sd.icono, tira: false,
    llenos: mios.length, aplica: () => { if (mios.length < ESPACIOS_SELLO && !mios.includes(id)) mios.push(id); } }];
}
// El Santuario trata distinto a élites, jefes y a los que tienen vida de bestia o más (pierden como máximo 35 % de su vida total).
function esFuerteSantuario(e) {
  return !!(e.elite || e.jefe || e.tipo === 'bestia' || e.vidaMax >= 80 * (1 + J.t / 200));
}

// ---------- dibujos ----------
registraArte('heroe-forma', 10, 1, false);
registraArte('heroe-forma-golpes', 10, 6, false);
registraArte('heroe-forma-esquivar', 3, 1, false);
registraArte('forma-aura-atras', 4);
registraArte('forma-aura-frente', 4);
registraArte('forma-entrada', 6);
registraArte('forma-viento', 5);
registraArte('zarpazo-arco', 3, 8);
registraArte('zarpazo-cruz', 4);
registraArte('desmantelar', 4, 4);
registraArte('partir', 5);
registraArte('red-cortes', 5);
registraArte('flecha-carga', 6, 8);
registraArte('flecha', 2, 8);
registraArte('flecha-columna', 8);
registraArte('fuego-suelo', 3);
registraArte('santuario-templo', 2);                      // 224x196: la brasa de la boca late
registraArte('santuario-reflejo', 2);                     // 224x118: el templo de cabeza en la sangre
registraArte('santuario-suelo', 1);                       // 640x640, centrado donde se abrió
registraArte('santuario-restos', 6);                      // 72x48 (la sangre les llega en y = 43)
registraArte('santuario-salpica', 6);                     // 44x34 (pie en y = 30)
registraArte('corte-chico', 4, 8);                        // hilo, hoja, rajada negra, resto; un renglón por dirección
registraArte('corte-medio', 4, 8);
registraArte('corte-grande', 4, 5);
registraArte('sukuna-dominio', 2);                        // retrato 96x108: ojos cerrados y abiertos
registraArte('forma-nombre', 1);
for (const id of ['desmantelar', 'partir', 'flecha', 'red', 'dedos']) registraArte('boton-' + id, 2);
registraArte('boton-forma', 2);
registraArte('boton-santuario', 2);

// ---------- estado ----------
// J.ulti (0-100) y J.forma se crean al primer uso (nueva() no los conoce); cada partida empieza limpia.
function fz() {
  if (!J) return null;
  if (J.ulti === undefined) J.ulti = 0;
  if (!J.forma) {
    J.forma = { fase: 'no', entT: 0, rest: 0, ganado: 0, habs: [], santUsado: false, sant: null, tt: 0,
      zf: 0, zr: 0, zSin: 0, carga: null, flechas: [], fuegos: [], fuegoTic: 0, pend: [], cortes: 0, tickS: 0 };
  }
  return J.forma;
}
const enForma = () => !!J && !!J.forma && J.forma.fase === 'forma';
// Aspecto de la forma (los tatuajes salen a media entrada).
const aspectoForma = () => !!J && !!J.forma && (J.forma.fase === 'forma' || (J.forma.fase === 'entrada' && J.forma.entT >= FORMA.entrada / 2));
registraArte('heroe-manos', 1, 1, false);                // 18x28, manos juntas al pecho (seña del Santuario)
registraArte('heroe-forma-manos', 1, 1, false);
const HOJA_FORMA = { heroe: 'heroe-forma', 'heroe-golpes': 'heroe-forma-golpes', 'heroe-esquivar': 'heroe-forma-esquivar', 'heroe-manos': 'heroe-forma-manos' };
// Hoja del héroe que toca pintar (dibujo.js la usa en vez de ARTE.heroe, etc.).
function hojaH(nombre) { return (aspectoForma() && ARTE[HOJA_FORMA[nombre]]) || ARTE[nombre]; }

const danoForma = (base) => base * FORMA.dano * FORMA_DANO * (1 + J.t / 150);
const pecho = () => ({ x: J.heroe.x, y: J.heroe.y - PECHO });
const enemigosEn = (radio) => {
  const o = pecho();
  return J.enemigos.filter((e) => !e.muerto && !e.rompible && Math.hypot(e.x - o.x, centroY(e) - o.y) <= radio);
};
function pend(t, f) { fz().pend.push({ t, f }); }

MULT_VEL.push(() => {
  const F = J && J.forma;
  if (!F) return 1;
  return F.fase === 'forma' ? FORMA.vel : F.fase === 'tropiezo' ? 0.001 : 1;
});
MULT_DANO_RECIBIDO.push(() => (enForma() ? FORMA.recibido : 1));

// ---------- medidor ----------
AL_MORIR.push((e) => {
  const F = fz();
  if (!F) return;
  if (F.fase === 'no') J.ulti = Math.min(FORMA.ulti, J.ulti + puntosUlti(e));
  if (F.fase === 'forma' && F.ganado < FORMA.dedos.tope) {   // Dedos malditos: pasiva, siempre encendida
    const g = Math.min(FORMA.dedos.porBaja, FORMA.dedos.tope - F.ganado);
    F.ganado += g;
    F.rest += g;
  }
});

// ---------- activar ----------
function usaUlti() {
  if (!J || J.estado !== 'jugando') return false;
  if (typeof choqueToque === 'function' && choqueToque()) return true;   // en el choque de dominios cada toque empuja la frontera (choque.js)
  const F = fz();
  if (F.fase === 'forma') return ultiEvo() ? abreSantuario() : false;   // sin los 3 dedos no hay Santuario
  if (F.fase === 'no') return transformaForma();
  return false;
}

// yJuego: altura en pixeles del juego (si no, 24 % de la pantalla); seg: cuánto dura el texto.
function avisaForma(txt, yJuego, seg) {
  let el = document.getElementById('aviso-forma');
  if (!el) {
    el = document.createElement('div');
    el.id = 'aviso-forma';
    el.style.cssText = 'position:fixed;left:0;right:0;top:24%;text-align:center;pointer-events:none;font-weight:700;' +
      'font-size:calc(var(--px) * 7);color:#f4efe6;transition:opacity .5s;opacity:0;' +
      'text-shadow:var(--px) 0 #191622,calc(var(--px) * -1) 0 #191622,0 var(--px) #191622,0 calc(var(--px) * -1) #191622';
    document.body.appendChild(el);
  }
  el.textContent = txt;
  el.classList.remove('evo');
  if (/EVOLUCIONA/.test(txt)) { void el.offsetWidth; el.classList.add('evo'); }   // animación leve de evolución (cartas.css)
  el.style.top = yJuego === undefined ? '24%' : (yJuego * ESC / DPR) + 'px';
  el.style.opacity = '1';
  clearTimeout(avisaForma.t);
  avisaForma.t = setTimeout(() => { el.style.opacity = '0'; }, (seg || 2.8) * 1000);
}

function transformaForma(forzar) {
  if (!J || J.estado !== 'jugando') return false;
  const F = fz(), h = J.heroe, a = J.arma;
  if (F.fase !== 'no') return false;
  if (J.ulti < FORMA.ulti) { if (!forzar) return false; J.ulti = FORMA.ulti; }
  J.ulti = 0;
  F.fase = 'entrada'; F.entT = 0; F.ganado = 0; F.santUsado = false; F.carga = null; F.flechasUsadas = 0;
  F.zf = 0; F.zr = 0; F.zSin = 0;
  F.habs = ORDEN_FORMA.map((id, i) => ({ id, espera: 0.3 + i * 0.3 }));   // los 4 ataques rotando solos
  F.rot = 0; F.gap = 0.3;
  J.hab = null; h.esqT = 0; h.vx = 0; h.vy = 0; h.intocable = Math.max(h.intocable, 0.2);
  a.pose = -1; a.tPose = 0; a.prepara = 0;
  J.sacude = FORMA.entrada;
  vibra([40, 30, 80]);
  avisaForma('Forma Sukuna');
  return true;
}

// Entrada: el juego se congela (no avanza nada salvo este contador). Devuelve true mientras dura.
function pasoEntradaForma(dt) {
  const F = J.forma;
  if (J.apRapida) { pasoAperturaRapida(dt); return true; }       // apertura rápida de dominio
  if (F && F.sant && F.sant.fase === 'abre') { pasoCineSantuario(dt); return true; }
  if (!F || F.fase !== 'entrada') return false;
  F.entT += dt;
  if (J.sacude > 0) J.sacude -= dt;
  if (F.entT >= FORMA.entrada) {
    F.fase = 'forma';
    F.durMax = FORMA.dura + (tieneSelloUlti('larga') ? 4 : 0);   // sello «Forma más larga»
    F.rest = F.durMax;
    const o = pecho(), V = FORMA.viento;
    for (const e of J.enemigos) {
      if (e.muerto) continue;
      const dx = e.x - o.x, dy = centroY(e) - o.y, d = Math.hypot(dx, dy);
      if (d > V.radio + e.radio) continue;
      const m = d || 1;
      golpea(e, dx / m, dy / m, danoForma(V.dano), V.fuerza, V.tEmp, 'entrada');
    }
    efecto('forma-viento', 0, 5, 0.06, o.x, o.y);
    J.sacude = 0.25;
  }
  return true;
}

// ---------- paso de la forma (se llama desde paso() de reglas.js) ----------
function actualizaForma(dt) {
  const F = fz();
  for (const p of F.pend) p.t -= dt;
  const listas = F.pend.filter((p) => p.t <= 0);
  if (listas.length) { F.pend = F.pend.filter((p) => p.t > 0); for (const p of listas) p.f(); }
  actualizaFlechas(dt);
  actualizaFuego(dt);
  actualizaSantuario(dt);
  if (F.fase === 'tropiezo') {
    J.heroe.vx = 0; J.heroe.vy = 0;
    F.tt -= dt;
    if (F.tt <= 0) F.fase = 'no';
    return;
  }
  if (F.fase !== 'forma') return;
  F.rest -= dt;
  if (F.destello > 0) F.destello -= dt;
  if (F.rest <= 0) { saleForma(); return; }
  zarpazos(dt);
  for (const hb of F.habs) if (hb.espera > 0) hb.espera -= dt;
  actualizaCarga(dt);
  // Los 4 ataques salen solos y se turnan: cada uno con su espera, y un respiro entre uno y otro.
  F.gap -= dt;
  if (F.gap <= 0 && J.heroe.esqT <= 0) {
    for (let k = 0; k < F.habs.length; k++) {
      const i = (F.rot + k) % F.habs.length, hb = F.habs[i];
      if (hb.espera <= 0 && HABS_FORMA[hb.id].hay() && activaHabForma(i)) { F.rot = (i + 1) % F.habs.length; F.gap = 0.4; break; }
    }
  }
}

function saleForma() {
  const F = J.forma, h = J.heroe, a = J.arma;
  F.fase = 'tropiezo'; F.tt = FORMA.tropiezo; F.carga = null;
  h.intocable = Math.max(h.intocable, FORMA.tropiezo + FORMA.intocableSalida);
  h.vx = 0; h.vy = 0;
  a.pose = -1; a.tPose = 0; a.fase = 0; a.prepara = 0; a.reloj = 0.4;
}

// ---------- zarpazos ----------
function zarpazos(dt) {
  const F = J.forma, h = J.heroe, a = J.arma, Z = FORMA.zarpazo;
  if (a.tPose > 0) { a.tPose -= dt; if (a.tPose <= 0) a.pose = -1; }
  if (h.esqT > 0) { a.pose = -1; a.tPose = 0; return; }
  F.zr -= dt;
  const b = masCercano(Z.alcance, true);
  if (!b) { F.zSin += dt; if (F.zSin >= 0.8) F.zf = 0; return; }
  F.zSin = 0;
  if (F.zr > 0) return;
  const o = pecho(), vx = b.x - o.x, vy = centroY(b) - o.y, m = Math.hypot(vx, vy) || 1, dx = vx / m, dy = vy / m;
  a.dx = dx; a.dy = dy;
  const k = F.zf, cruz = k === 2;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const ex = e.x - o.x, ey = centroY(e) - o.y, d = Math.hypot(ex, ey);
    if (d - e.radio > Z.alcance) continue;
    if (d > e.radio + 6 && (ex * dx + ey * dy) / d < (cruz ? -0.35 : 0)) continue;     // media luna al frente (la cruz abarca más)
    lastima(e, danoForma(Z.danos[k]), 'zarpazo');
    chispa(e.x, centroY(e), COLOR.blanco, 3);
  }
  if (cruz) {
    efecto('zarpazo-cruz', 0, 4, 0.05, o.x + dx * 18, o.y + dy * 18);
    J.sacude = Math.max(J.sacude, 0.06);
  } else {
    efecto('zarpazo-arco', renglonDireccion(dx, dy), 3, 0.05, o.x + dx * 15, o.y + dy * 15);
  }
  a.pose = Z.poses[k]; a.durPose = a.tPose = 0.18;
  F.zf = cruz ? 0 : k + 1;
  F.zr = Z.cada;
}

// ---------- habilidades de la forma ----------
const hayEn = (r) => enemigosEn(r).length > 0;
const azar = (n) => Math.floor(Math.random() * n);

// Dirección (una de 8) hacia donde hay más monstruos en línea; si no hay, el más cercano o hacia donde mira.
function direccionMasMonstruos() {
  const o = pecho();
  let mejor = 0, mk = -1;
  for (let k = 0; k < 8; k++) {
    const dx = Math.cos(k * Math.PI / 4), dy = Math.sin(k * Math.PI / 4);
    let n = 0;
    for (const e of J.enemigos) {
      if (e.muerto || e.rompible) continue;
      const rx = e.x - o.x, ry = centroY(e) - o.y, along = rx * dx + ry * dy;
      if (along < 0 || along > 220) continue;
      if (Math.abs(-rx * dy + ry * dx) <= 10 + e.radio) n++;
    }
    if (n > mejor) { mejor = n; mk = k; }
  }
  if (mk >= 0) return [Math.cos(mk * Math.PI / 4), Math.sin(mk * Math.PI / 4)];
  const b = masCercano(260);
  if (b) { const vx = b.x - o.x, vy = centroY(b) - o.y, m = Math.hypot(vx, vy) || 1; return [vx / m, vy / m]; }
  return [J.heroe.mira, 0];
}

const HABS_FORMA = {
  desmantelar: {
    nombre: 'Desmantelar', espera: 1.2, hay: () => hayEn(110),
    lanza() {
      const lista = enemigosEn(110);
      if (!lista.length) return false;
      SONIDO.toca('desmantelar');
      for (let i = 0; i < 3 && lista.length; i++) {
        const e = lista.splice(azar(lista.length), 1)[0];
        efecto('desmantelar', azar(4), 4, 0.04, e.x, centroY(e));
        pend(0.06, () => { if (!e.muerto) lastima(e, danoForma(18), 'desmantelar'); });
      }
      return true;
    },
  },
  partir: {
    nombre: 'Partir', espera: 3, hay: () => hayEn(90),
    lanza() {
      let mejor = null;
      for (const e of enemigosEn(90)) if (!mejor || e.vida > mejor.vida) mejor = e;
      if (!mejor) return false;
      const e = mejor;
      SONIDO.toca('partir');
      efecto('partir', 0, 5, 0.05, e.x, centroY(e));
      pend(0.1, () => { if (!e.muerto) { lastima(e, danoForma(Math.min(300, 25 + 0.2 * e.vida)), 'partir'); J.sacude = Math.max(J.sacude, 0.08); } });
      return true;
    },
  },
  flecha: {
    nombre: 'Flecha de fuego', espera: 11, hay: () => hayEn(220),
    lanza() {
      const F = J.forma;
      if (F.carga || (F.flechasUsadas || 0) >= FORMA.flecha.usos) return false;
      F.flechasUsadas = (F.flechasUsadas || 0) + 1;
      const d = direccionMasMonstruos();
      F.carga = { t: 0, dx: d[0], dy: d[1], re: 0 };
      return true;
    },
  },
  red: {
    nombre: 'Red de cortes', espera: 4, hay: () => hayEn(55),
    lanza() {
      const o = pecho();
      efecto('red-cortes', 0, 5, 0.05, o.x, o.y);
      SONIDO.toca('red', { vol: 0.6 });
      pend(0.15, () => {
        for (const e of J.enemigos) {
          if (e.muerto) continue;
          if (Math.abs(e.x - o.x) <= 40 + e.radio * 0.5 && Math.abs(centroY(e) - o.y) <= 40 + e.radio * 0.5) lastima(e, danoForma(22), 'red');
        }
        J.sacude = Math.max(J.sacude, 0.08);
      });
      return true;
    },
  },
};
const ORDEN_FORMA = ['desmantelar', 'partir', 'flecha', 'red'];

// Activa la habilidad de la forma del hueco i (botón o tecla). Devuelve true si salió.
function activaHabForma(i) {
  const F = J && J.forma;
  if (!F || F.fase !== 'forma' || (F.sant && F.sant.fase === 'abre')) return false;
  const hb = F.habs[i];
  if (!hb || hb.espera > 0) return false;
  const def = HABS_FORMA[hb.id];
  if (J.heroe.esqT > 0) return false;
  if (!def.lanza()) return false;
  hb.espera = def.espera;
  return true;
}

// Flecha de fuego: carga 1.5 s caminando, sale la flecha y explota en el primer monstruo (o al final del rango).
function actualizaCarga(dt) {
  const F = J.forma, c = F.carga, P = FORMA.flecha;
  if (!c) return;
  c.t += dt; c.re -= dt;
  if (c.re <= 0) { const d = direccionMasMonstruos(); c.dx = d[0]; c.dy = d[1]; c.re = 0.2; }
  if (c.t < P.carga) return;
  const o = pecho();
  F.flechas.push({ x: o.x + c.dx * 8, y: o.y + c.dy * 8, dx: c.dx, dy: c.dy, rec: 0, t: 0 });
  F.carga = null;
  J.sacude = Math.max(J.sacude, 0.08);
}

function explotaFlecha(x, y) {
  const F = J.forma, P = FORMA.flecha;
  SONIDO.toca('fuego');
  efecto('flecha-columna', 0, 8, [0.05, 0.06, 0.1, 0.1, 0.1, 0.12, 0.14, 0.14], x, y - 124);
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const ey = centroY(e), dx = e.x - x, dy = ey - y, d = Math.hypot(dx, dy);
    if (d > P.radio + e.radio) continue;
    const m = d || 1, dano = danoForma(P.danoCentro + (P.danoBorde - P.danoCentro) * Math.min(1, d / P.radio));
    golpea(e, dx / m, dy / m, dano, P.fuerza, P.tEmp, 'flecha');
  }
  J.sacude = Math.max(J.sacude, 0.3);
  vibra([20, 10, 50]);
  for (let i = 0; i < P.fuegos; i++) {                   // fuegos en el suelo (a la altura de los pies)
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.8 * P.radio;
    F.fuegos.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r + PECHO, t: 0, ph: Math.random() * 3 });
  }
}

function actualizaFlechas(dt) {
  const F = J.forma, P = FORMA.flecha, quedan = [];
  for (const f of F.flechas) {
    const paso = Math.min(P.vel * dt, P.rango - f.rec), nx = f.x + f.dx * paso, ny = f.y + f.dy * paso;
    let choque = null, mejor = 1e9;
    for (const e of J.enemigos) {
      if (e.muerto || f.rec < P.minimo) continue;   // vuela por encima de los cercanos: explota lejos
      if (distSegmento(e.x, centroY(e), f.x, f.y, nx, ny) > P.ancho + e.radio) continue;
      const d = Math.hypot(e.x - f.x, centroY(e) - f.y);
      if (d < mejor) { mejor = d; choque = e; }
    }
    f.t += dt;
    if (choque) { explotaFlecha(choque.x, centroY(choque)); continue; }
    f.rec += paso; f.x = nx; f.y = ny;
    if (f.rec >= P.rango || Math.abs(f.x - J.heroe.x) > 92) { explotaFlecha(f.x, f.y); continue; }   // no se sale de la pantalla
    quedan.push(f);
  }
  F.flechas = quedan;
}

function actualizaFuego(dt) {
  const F = J.forma, P = FORMA.flecha;
  for (const p of F.fuegos) p.t += dt;
  F.fuegos = F.fuegos.filter((p) => p.t < P.fuegoVida);
  if (!F.fuegos.length) { F.fuegoTic = P.fuegoCada; return; }
  F.fuegoTic -= dt;
  if (F.fuegoTic > 0) return;
  F.fuegoTic += P.fuegoCada;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const r = 7 + e.radio * 0.6;
    if (F.fuegos.some((p) => Math.abs(p.x - e.x) <= r && Math.abs(p.y - e.y) <= r)) lastima(e, danoForma(P.fuegoDano), 'flecha');
  }
}

// ---------- Santuario Malévolo incompleto ----------
const dentroDomo = (S, x, y) => ((x - S.x) / FORMA.santuario.rx) ** 2 + ((y - S.y) / FORMA.santuario.ry) ** 2;
// Vista desde adentro (el héroe está en el domo) o desde afuera (se ve la cúpula negra parada en la calle).
const heroeDentro = (S) => S.fase === 'abre' || dentroDomo(S, J.heroe.x, J.heroe.y) <= 1;
const vistaDentro = (S) => (S.fase === 'rompe' ? S.dentroRompe : heroeDentro(S));

// Restos medio hundidos (cráneos de toro, costillares, montones): repartidos, separados y sin tapar el templo ni su reflejo.
function generaHuesos(S) {
  const C = FORMA.santuario, lista = [], total = Math.round(24 * (C.rx / 250) ** 2);
  for (let i = 0; i < total; i++) {
    for (let intento = 0; intento < 40; intento++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 0.88;
      const x = Math.round(S.x + Math.cos(a) * r * C.rx), y = Math.round(S.y + Math.sin(a) * r * C.ry);
      if (Math.abs(x - S.x) < 140 && y > S.y - 214 && y < S.y + 64) continue;
      if (lista.some((o) => Math.hypot(o.x - x, (o.y - y) * 1.3) < 66)) continue;
      const antes = lista.length ? lista[lista.length - 1].v : -1;
      let v = azar(6); if (v === antes) v = (v + 1) % 6;
      lista.push({ x, y, v });
      break;
    }
  }
  return lista.sort((a, b) => a.y - b.y);
}

// ---------- apertura rápida de dominio (2.ª vez en adelante) ----------
// Sin bandas, cintas, letreros ni tinta: el mundo se congela, el héroe hace su seña y suena solo la voz; al terminar, alTerminar()
// abre el dominio y su música. Genérica: la reutiliza también el Vacío infinito de Goyo.
//   voz: nombre del sonido; pose: { hoja, fila, col } cuadro del héroe (hoja = 'heroe-golpes' o la que sea; se usa la versión de forma si existe);
//   dur: segundos que dura (lo que dura la voz); corta/desde: recorte del sonido (s del archivo).
// Mientras dura, pasoEntradaForma() congela todo y dibujo.js pinta la pose del héroe (J.apRapida.pose).
const APERTURA = { voz: 1.5, desde: 0.15, corta: 1.65 };         // la voz «Ryōiki Tenkai» dura ~1.5 s (entre 0.15 y 1.65 s del archivo)
// Pose de la seña del Santuario: manos juntas al pecho (heroe-manos / heroe-forma-manos).
const POSE_SANTUARIO = { hoja: 'heroe-manos', fila: 0, col: 0 };
function aperturaRapida(o) {
  const R = { t: 0, dur: o.dur === undefined ? APERTURA.voz : o.dur, pose: o.pose || POSE_SANTUARIO, alTerminar: o.alTerminar, t0audio: null, tReal: performance.now() / 1000 };
  J.apRapida = R;
  const ok = o.voz && SONIDO.toca(o.voz, { varia: 0, vol: o.vol, desde: o.desde === undefined ? APERTURA.desde : o.desde, corta: o.corta === undefined ? APERTURA.corta : o.corta });
  const a0 = ok ? SONIDO.ahora() : null;
  if (a0 !== null) R.t0audio = a0 + SONIDO.retraso();            // la seña arranca cuando la voz se OYE (no cuando se programa)
  SONIDO.musica(null);
  vibra(30);
  return R;
}
function pasoAperturaRapida(dt) {
  const R = J.apRapida;
  const ahoraR = performance.now() / 1000;
  const aa = R.t0audio !== null ? SONIDO.ahora() : null;
  if (aa !== null) R.t = Math.max(R.t, aa - R.t0audio);          // reloj del audio: seña y voz siempre juntas
  else R.t += window.__pruebaCine ? dt : Math.min(0.25, Math.max(0, ahoraR - R.tReal));
  R.tReal = ahoraR;
  domoAdelanta();                                                 // va preparando las hojas del domo para que salga sin tirón
  if (R.t >= R.dur) { J.apRapida = null; if (R.alTerminar) R.alTerminar(); }
}

// op.completa: fuerza la apertura completa (no la rápida); op.sinChoque: no lanza el choque de dominios (choque.js).
function abreSantuario(op) {
  const F = J.forma, h = J.heroe, C0 = FORMA.santuario;
  if (!F || F.fase !== 'forma' || F.santUsado || F.sant) return false;
  if (!(op && op.sinChoque) && typeof choqueIntercepta === 'function' && choqueIntercepta()) return true;   // con el Ataúd encendido, primero el choque
  F.santUsado = true;
  C0.rx = C0.ry = Math.round(ULTI_BASE * (tieneSelloUlti('grande') ? 1.25 : 1));   // sello «Santuario más grande»
  const corta = !!J.santVisto && !(op && op.completa);                                   // la primera vez, cinemática completa; después, la corta (~2 s)
  J.santVisto = true;
  if (!corta) F.sant = { evo: ultiEvo(), corta, x: Math.round(h.x), y: Math.round(h.y - 6), fase: 'abre', ta: 0, fx: [], fxT: 0, polvoT: 0, sono: false, t0audio: null, ta0: 0, tReal: null, campanaHecha: false, campanaT: -1, musicaHecha: false,
    t: 0, tick: 0, cortes: 0, tajos: 0, grande: C0.tajoGrandeCada, cruz: C0.cruzadoCada,
    cortesFx: [], cruzados: [], cicatrices: [], huesos: [], tr: 0, dentroRompe: true };
  if (!corta) F.sant.huesos = generaHuesos(F.sant);
  if (corta) {                                                   // desde la 2.ª vez: apertura rápida (solo voz + seña), luego el domo
    aperturaRapida({ voz: 'expansion', pose: POSE_SANTUARIO, dur: APERTURA.voz, alTerminar: () => {
      const S = { evo: ultiEvo(), corta: true, x: Math.round(h.x), y: Math.round(h.y - 6), fase: 'normal', ta: 0, fx: [], fxT: 0, polvoT: 0, sono: true, t0audio: null, ta0: 0, tReal: null, campanaHecha: true, campanaT: -1, musicaHecha: true,
        t: 0, tick: 0, cortes: 0, tajos: 0, grande: C0.tajoGrandeCada, cruz: C0.cruzadoCada, cortesFx: [], cruzados: [], cicatrices: [], huesos: [], tr: 0, dentroRompe: true, nombreT: FORMA.cine.nombre };
      S.huesos = generaHuesos(S);
      F.sant = S;
      SONIDO.musica('dominio', { entra: 0.05, desde: 0.4 });     // la música del dominio, de inmediato
      cortePropio(S, 'corte-grande', azar(5), 4, [0.03, 0.06, 0.06, 0.09], S.x, S.y - 10);
      J.sacude = 0.35;
      vibra([30, 20, 60]);
    } });
  }
  F.carga = null;
  return true;
}

// Sonido de la expansión: el archivo lo pone el dueño (si no existe, no pasa nada).
function suenaSantuario() {
  SONIDO.musica(null);
  return SONIDO.toca('expansion', { varia: 0 });
}

const easeOut = (k) => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;
const easeIn = (k) => Math.max(0, Math.min(1, k)) ** 3;
const efectoCine = (S, hoja, renglon, cuadros, dur, x, y) => {
  S.fx.push({ hoja, renglon, cuadros, t: 0, dur, total: Array.isArray(dur) ? dur.reduce((a, b) => a + b, 0) : dur * cuadros, x, y });
};

// Cinemática de apertura: solo avanza su propio reloj (el juego está congelado). Devuelve nada; paso() ya se corta.
function pasoCineSantuario(dt) {
  const F = J.forma, S = F.sant, C = FORMA.santuario, K = FORMA.cine;
  domoAdelanta();                                          // el domo se va pintando por partes mientras dura la cinemática
  // Reloj: el del audio si suena; si no, tiempo real (sin el tope del dt). En la captura de pruebas se usa dt.
  const ahoraR = performance.now() / 1000;
  let d = window.__pruebaCine ? dt : Math.min(0.25, S.tReal === null ? dt : Math.max(0, ahoraR - S.tReal));
  S.tReal = ahoraR;
  const taAnt = S.ta;
  const aa = S.t0audio !== null ? SONIDO.ahora() : null;
  if (aa !== null) S.ta = Math.max(taAnt, S.ta0 + (aa - S.t0audio));
  else S.ta += d;
  d = S.ta - taAnt;
  const ta = S.ta;
  for (const f of S.fx) f.t += d;
  S.fx = S.fx.filter((f) => f.t < f.total);
  if (!S.sono && ta >= K.sonido) {
    S.sono = true;
    const ok = suenaSantuario(), a0 = SONIDO.ahora();
    if (ok && a0 !== null) { S.t0audio = a0 + SONIDO.retraso(); S.ta0 = Math.max(ta, K.sonido); }
  }
  if (!S.campanaHecha && ta >= K.campana) { S.campanaHecha = true; S.campanaT = ta; }
  if (!S.musicaHecha && ta >= K.musica) { S.musicaHecha = true; SONIDO.musica('dominio', { entra: 0.05, desde: 0.4 }); }  // sin el arranque callado: suena ya con el negro, antes del domo
  let sacude = ta >= K.cierre[0] + 0.5 && ta < K.negro[1];
  if (ta >= K.suelo[0] && ta < K.fin) {                    // adentro: tajos en el frente de la elipse que crece
    const e = easeOut((ta - K.suelo[0]) / (K.suelo[1] - K.suelo[0]));
    S.fxT -= d;
    while (S.fxT <= 0) {
      S.fxT += 0.03;
      if (e >= 1) continue;
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * Math.PI * 2;
        efectoCine(S, 'corte-medio', azar(8), 4, [0.03, 0.05, 0.05, 0.07], S.x + Math.cos(a) * C.rx * e, S.y + Math.sin(a) * C.ry * e - 6);
      }
    }
    if (ta >= K.templo[0]) {                               // el templo sube: sacudida suave y sangre que salta en la base
      sacude = true;
      S.polvoT -= d;
      while (S.polvoT <= 0) {
        S.polvoT += 0.08;
        const lado = Math.random() < 0.5 ? -1 : 1;
        efectoCine(S, 'santuario-salpica', 0, 6, 0.07, S.x + lado * (20 + Math.random() * 88), S.y - 20 + Math.random() * 6);
      }
    }
  }
  J.sacude = sacude ? 0.04 : 0;
  if (S.campanaT >= 0 && ta < S.campanaT + 0.15) J.sacude = Math.max(J.sacude, 0.12);
  if (ta >= K.fin) {                                       // termina: el mundo se descongela y empieza a contar el Santuario
    S.fase = 'normal'; S.fx = []; S.t = 0;
    for (const e of J.enemigos) { e.atrapado = false; e.sdano = 0; }
    cortePropio(S, 'corte-grande', azar(5), 4, [0.03, 0.06, 0.06, 0.09], S.x, S.y - 10);
    J.sacude = 0.35;
    vibra([30, 20, 60]);
  }
}

// Cortes del Santuario: lista propia (se pintan recortados dentro del domo).
const cortePropio = (S, hoja, renglon, cuadros, dur, x, y) => {
  S.cortesFx.push({ hoja, renglon, cuadros, t: 0, dur, total: Array.isArray(dur) ? dur.reduce((a, b) => a + b, 0) : dur * cuadros, x, y });
};
let ULT_CX = null, ULT_CY = null;                        // último cuadro de cámara que se pintó (qué se ve en pantalla)
// Punto al azar que se ve en pantalla y cae dentro de la elipse (radio normalizado <= rmax); null si no lo halla en 6 intentos.
function puntoVisible(S, rmax) {
  const cx = ULT_CX === null ? S.x - VW / 2 : ULT_CX, cy = ULT_CY === null ? S.y - VH / 2 : ULT_CY;
  for (let i = 0; i < 6; i++) {
    const x = cx + Math.random() * VW, y = cy + Math.random() * VH;
    if (dentroDomo(S, x, y) <= rmax * rmax) return [x, y];
  }
  return null;
}
// Los cortes salen en ráfagas: durante un momento casi todos llevan la misma dirección (y unos cuantos la cruzan).
function dirRafaga(S) {
  const r = Math.floor(S.t / 0.4);
  if (S.rafN !== r) { S.rafN = r; S.raf = ((S.raf || 0) + 2 + azar(4)) % 8; }
  const u = Math.random();
  return (S.raf + (u < 0.45 ? 0 : u < 0.7 ? 1 : u < 0.92 ? 4 : azar(8))) % 8;
}
function avanzaCortes(S, dt) {
  for (const f of S.cortesFx) f.t += dt;
  S.cortesFx = S.cortesFx.filter((f) => f.t < f.total);
  for (const c of S.cruzados) c.t += dt;
  S.cruzados = S.cruzados.filter((c) => c.t < 0.28);
  for (const c of S.cicatrices) c.t += dt;
  S.cicatrices = S.cicatrices.filter((c) => c.t < 0.8);
}

function actualizaSantuario(dt) {
  const F = J.forma, S = F.sant, C = FORMA.santuario;
  if (!S || S.fase === 'abre') return;
  domoAdelanta();
  avanzaCortes(S, dt);
  if (S.fase === 'rompe') {                              // se deshace con tramado: sin daño ni cortes nuevos
    S.tr += dt;
    if (S.tr >= C.rompe) F.sant = null;
    return;
  }
  S.t += dt;
  if (S.nombreT > 0) S.nombreT -= dt;
  if (S.t >= C.dura) {                                   // se rompe
    S.fase = 'rompe'; S.tr = 0;
    SONIDO.musica('partida', { entra: 1.2 });
    S.dentroRompe = heroeDentro(S);
    for (let i = 0; i < 3; i++) {
      const p = puntoVisible(S, 0.92);
      if (p) cortePropio(S, 'corte-grande', azar(5), 4, [0.03, 0.06, 0.06, 0.09], p[0], p[1]);
    }
    J.sacude = 0.3;
    for (const e of J.enemigos) e.atrapado = false;
    vibra(60);
    return;
  }
  // los de dentro no salen: se quedan atrapados; los de fuera entran libremente
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const q = dentroDomo(S, e.x, e.y);
    if (!e.atrapado) { if (q <= 1) { e.atrapado = true; e.sdano = e.sdano || 0; } continue; }
    if (q > 1) { const k = 0.98 / Math.sqrt(q); e.x = S.x + (e.x - S.x) * k; e.y = S.y + (e.y - S.y) * k; }
  }
  // cortes constantes
  S.tick -= dt;
  while (S.tick <= 0) {
    S.tick += C.tick;
    const base = (S.evo ? C.danoTickEvo : C.danoTick) * (tieneSelloUlti('fuerte') ? 1.3 : 1) * FORMA_DANO * (1 + J.t / 150);
    for (const e of J.enemigos) {
      if (e.muerto || dentroDomo(S, e.x, e.y) > 1) continue;
      // Todo monstruo dentro recibe cada corte. Los fuertes tienen tope (35 % de su vida): al llegar a él ya no se les
      // acaba el daño (antes quedaban sin recibir nada, "inmortales"); siguen recibiendo un corte chico.
      let d = base;
      if (esFuerteSantuario(e)) d = Math.max(base * C.minFuerte, Math.min(d, C.maxFuerte * e.vidaMax - (e.sdano || 0)));
      e.sdano = (e.sdano || 0) + d;
      lastima(e, d, 'santuario');
    }
  }
  // cortes pequeños que aparecen sin parar en lo que se ve del domo (solo se ven)
  S.cortes += C.cortesPorSeg * dt * (OPC.ligero ? 0.5 : 1);
  while (S.cortes >= 1) {
    S.cortes -= 1;
    const p = puntoVisible(S, 0.92);
    if (p) cortePropio(S, 'corte-chico', dirRafaga(S), 4, 0.04, p[0], p[1] - 6);
  }
  // tajos (dejan cicatriz que se borra sola)
  S.tajos += C.tajosPorSeg * dt * (OPC.ligero ? 0.5 : 1);
  while (S.tajos >= 1) {
    S.tajos -= 1;
    const p = puntoVisible(S, 0.92);
    if (!p) continue;
    const r = dirRafaga(S), y = p[1] - 6;
    cortePropio(S, 'corte-medio', r, 4, [0.03, 0.05, 0.05, 0.07], p[0], y);
    S.cicatrices.push({ x: p[0], y, renglon: r, t: -0.2 });
    if (S.cicatrices.length > (OPC.ligero ? C.cicatrices >> 1 : C.cicatrices)) S.cicatrices.shift();
  }
  // tajo gigante
  S.grande -= dt;
  if (S.grande <= 0) {
    S.grande += C.tajoGrandeCada;
    const p = puntoVisible(S, 0.92);
    if (p) cortePropio(S, 'corte-grande', azar(5), 4, [0.03, 0.06, 0.06, 0.09], p[0], p[1]);
    J.sacude = Math.max(J.sacude || 0, 0.08);
  }
  // corte cruzado: línea de borde a borde de la elipse, dibujada con código
  S.cruz -= dt;
  while (S.cruz <= 0) {
    S.cruz += C.cruzadoCada * (OPC.ligero ? 2 : 1);
    const a = Math.random() * Math.PI * 2, b = a + Math.PI + (Math.random() * 1.2 - 0.6);
    S.cruzados.push({ x0: S.x + Math.cos(a) * C.rx * 0.9, y0: S.y + Math.sin(a) * C.ry * 0.9,
      x1: S.x + Math.cos(b) * C.rx * 0.9, y1: S.y + Math.sin(b) * C.ry * 0.9, t: 0 });
    if ((J.sacude || 0) < 0.06) J.sacude = 0.06;
  }
}

// ---------- pintar ----------
// Todo el interior: negro afuera del círculo, sangre como espejo, reflejo, rajadas, restos y templo. x: lienzo en coordenadas del mundo.
function pintaInterior(x, S, cx, cy) {
  const C = FORMA.santuario, K = FORMA.cine, te = ARTE['santuario-templo'], re = ARTE['santuario-reflejo'], su = ARTE['santuario-suelo'];
  const abre = S.fase === 'abre', ck = abre ? S.ta : S.t + S.tr, k = Math.floor(ck / 0.22) % 2;
  const pie = S.y - 8, tx = S.x - (te.w >> 1);
  x.fillStyle = '#13111b';
  x.fillRect(cx, cy, VW, VH);
  x.save();
  x.beginPath();
  x.ellipse(S.x, S.y, C.rx, C.ry, 0, 0, Math.PI * 2);
  x.clip();
  for (const mx of [-1, 0, 1]) for (const my of [-1, 0, 1]) {
    const px = S.x - (su.w >> 1) + mx * su.w, py = S.y - (su.h >> 1) + my * su.h;
    if (px < cx + VW && px + su.w > cx && py < cy + VH && py + su.h > cy) x.drawImage(su.cuad[0].der, px, py);
  }
  let dy = 0;                                             // el templo sube desde la sangre (recortado en su línea de suelo)
  if (abre) dy = S.ta < K.templo[0] ? te.h : Math.round(te.h * (1 - easeOut((S.ta - K.templo[0]) / (K.templo[1] - K.templo[0]))));
  const sy = Math.round(dy / 1.5);
  if (sy < re.h) x.drawImage(re.cuad[k].der, 0, sy, re.w, re.h - sy, tx, pie, re.w, re.h - sy);
  const ci = ARTE['corte-medio'];
  for (const c of S.cicatrices) {                         // rajadas negras que se borran solas
    if (c.t < 0) continue;
    x.drawImage(ci.cuad[c.renglon * ci.n + (c.t < 0.4 ? 2 : 3)].der, Math.round(c.x) - (ci.w >> 1), Math.round(c.y) - (ci.h >> 1));
  }
  const hu = ARTE['santuario-restos'];
  for (const o of S.huesos) {
    if (o.x + 36 < cx || o.x - 36 > cx + VW || o.y + 6 < cy || o.y - 43 > cy + VH) continue;
    x.drawImage(hu.cuad[o.v].der, o.x - 36, o.y - 43);
  }
  if (dy < te.h) x.drawImage(te.cuad[k].der, 0, 0, te.w, te.h - dy, tx, pie - te.h + dy, te.w, te.h - dy);
  x.restore();
}
function pintaSantuarioSuelo(cx, cy) {
  const S = J.forma && J.forma.sant;
  if (!S) return;
  const K = FORMA.cine, C = FORMA.santuario, abre = S.fase === 'abre', h = J.heroe;
  if (abre && S.ta < K.negro[0]) return;                  // visto desde afuera: todavía no hay suelo
  if (!vistaDentro(S)) return;                            // desde afuera no se ve nada del interior
  cx = cx || 0; cy = cy || 0;
  const enMancha = (p, x0, y0) => pintaManchaCon(p, x0 - cx, y0 - cy, ['#a01d2b', 3], (x) => { x.save(); x.translate(-cx, -cy); pintaInterior(x, S, cx, cy); x.restore(); }, cx, cy);
  if (S.fase === 'rompe') { enMancha(0.8 * (1 - S.tr / C.rompe), h.x, h.y); return; }   // la sangre regresa en manchas a sus pies
  if (abre) {                                             // la sangre se derrama desde el héroe sobre el negro
    ctx.fillStyle = '#13111b';
    ctx.fillRect(cx, cy, VW, VH);
    const e = (S.ta - K.suelo[0]) / (K.suelo[1] - K.suelo[0]);
    if (e < 1) { if (e > 0) enMancha(easeOut(e), S.x, S.y); return; }
  } else if (S.corta && S.t < K.entra) { enMancha(easeOut(S.t / K.entra), S.x, S.y); return; }
  pintaInterior(ctx, S, cx, cy);
  const t = abre ? S.ta : S.t;                            // ondas que hacen sus pies en la sangre
  for (let i = 0; i < 2; i++) { const u = (t / 1.3 + i / 2) % 1; anilloFino(h.x, h.y - 1, 6 + u * 26, 0.34, u < 0.35 ? '#d62b33' : u < 0.7 ? '#a01d2b' : '#5c1030', u < 0.35 ? 0 : 5); }
}
function pintaFuego() {
  const F = J.forma, sp = ARTE['fuego-suelo'];
  if (!F || !F.fuegos.length) return;
  for (const p of F.fuegos) {
    if (FORMA.flecha.fuegoVida - p.t < 0.3 && Math.floor(p.t / 0.06) % 2 === 1) continue;
    ctx.drawImage(sp.cuad[Math.floor(p.t / 0.1 + p.ph) % 3].der, Math.round(p.x) - 6, Math.round(p.y) - 10);
  }
}
CAPAS.suelo.push((cx, cy) => { if (!J || !J.forma) return; pintaSantuarioSuelo(cx, cy); pintaFuego(); });

CAPAS.heroeAtras.push((hx, hy) => {
  if (!enForma()) return;
  ctx.drawImage(ARTE['forma-aura-atras'].cuad[Math.floor(J.t / 0.1) % 4].der, hx - 16, hy - 38);
});
CAPAS.heroeFrente.push((hx, hy) => {
  const F = J.forma;
  if (!F) return;
  if (F.fase === 'forma') ctx.drawImage(ARTE['forma-aura-frente'].cuad[Math.floor(J.t / 0.1) % 4].der, hx - 16, hy - 38);
  if (F.fase === 'entrada') ctx.drawImage(ARTE['forma-entrada'].cuad[Math.min(5, Math.floor(F.entT / 0.1))].der, hx - 20, hy - 46);
  if (F.carga) {
    const c = F.carga;
    const T = FORMA.flecha.carga * 0.66, k = Math.max(0, Math.min(5, c.t < T ? Math.floor(c.t / T * 4) : 4 + Math.floor(c.t / 0.08) % 2));
    ctx.drawImage(ARTE['flecha-carga'].cuad[renglonDireccion(c.dx, c.dy) * 6 + k].der, Math.round(hx + c.dx * 10 - 24), Math.round(hy - PECHO + c.dy * 10 - 24));
  }
});
// Tramado de oscurecimiento (sin transparencia): patrones de puntos 4×4 hechos una vez (25, 50 y 75 %).
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
let TRAMADOS = null;
function tramado(dens) {
  if (!TRAMADOS) {
    TRAMADOS = {};
    for (const [nom, n] of [[25, 4], [50, 8], [75, 12]]) {
      const c = document.createElement('canvas');
      c.width = 4; c.height = 4;
      const g = c.getContext('2d');
      g.fillStyle = '#13111b';
      for (let i = 0; i < 16; i++) if (BAYER4[i] < n) g.fillRect(i % 4, i >> 2, 1, 1);
      TRAMADOS[nom] = ctx.createPattern(c, 'repeat');
    }
  }
  return TRAMADOS[dens];
}
const densidadCine = (ta) => {
  const K = FORMA.cine;
  if (ta < K.tramado[0] || ta >= K.cierre[1]) return 0;
  if (ta >= K.cierre[0]) return 25;
  return ta < 0.22 ? 25 : ta < 0.36 ? 50 : 75;
};
function pintaHeroeCine() {                                  // el héroe encima del tramado: él solo queda visible
  const h = J.heroe, hx = Math.round(h.x), hy = Math.round(h.y), sp = hojaH('heroe'), cu = sp.cuad[h.cuadro];
  if (ARTE['forma-aura-atras']) ctx.drawImage(ARTE['forma-aura-atras'].cuad[Math.floor(J.t / 0.1) % 4].der, hx - 16, hy - 38);
  if (esItadoriNuevo()) itaDibuja('ita-m-quieto', 0, h.mira, hx, hy);   // antes de que salgan los tatuajes: Itadori nuevo
  else ctx.drawImage(h.mira > 0 ? cu.der : cu.izq, hx - (sp.w >> 1), hy - sp.h + 1);
  if (ARTE['forma-aura-frente']) ctx.drawImage(ARTE['forma-aura-frente'].cuad[Math.floor(J.t / 0.1) % 4].der, hx - 16, hy - 38);
}
// Corte cruzado: línea de 1 px por tramos (los colores y el tramado de desvanecer son por código).
function pintaCruzado(c) {
  const t = c.t, cre = t < 0.04 ? t / 0.04 : 1, X0 = Math.round(c.x0), Y0 = Math.round(c.y0), dx = Math.round((c.x1 - c.x0) * cre), dy = Math.round((c.y1 - c.y0) * cre);
  const acost = Math.abs(dx) >= Math.abs(dy), n = Math.max(1, acost ? Math.abs(dx) : Math.abs(dy)), m = acost ? dy / n : dx / n, s = (acost ? dx : dy) < 0 ? -1 : 1;
  const linea = (lado, col, salto, punta) => {                  // punta: cuánto se acorta en cada extremo, para que el corte acabe afilado
    ctx.fillStyle = col;
    const ini = Math.round(n * (punta || 0)), fin = n - ini;
    for (let i = ini, g; i <= fin; i = g) {
      const v = Math.round(m * i);
      for (g = i + 1; g <= fin && (!salto || g - i < salto) && Math.round(m * g) === v;) g++;
      const l = g - i;
      if (acost) ctx.fillRect(X0 + (s > 0 ? i : -i - l + 1), Y0 + v + lado, l, 1); else ctx.fillRect(X0 + v + lado, Y0 + (s > 0 ? i : -i - l + 1), 1, l);
      if (salto) g += salto;
    }
  };
  if (t < 0.04) linea(0, '#f04848');
  else if (t < 0.12) { linea(-2, '#a01d2b', 0, 0.2); linea(2, '#a01d2b', 0, 0.2); linea(-1, '#f04848', 0, 0.08); linea(1, '#f04848', 0, 0.08); linea(0, '#fcfbf9'); }
  else if (t < 0.2) { linea(-1, '#a01d2b', 0, 0.2); linea(1, '#a01d2b', 0, 0.2); linea(0, '#f04848', 0, 0.06); }
  else linea(0, '#a01d2b', 2);
}
// ---------- Domo del Santuario ----------
// Círculo perfecto de radio R = FORMA.santuario.rx, centrado donde se lanzó (el mismo círculo que hace daño: dentroDomo).
// Se pinta pixel a pixel UNA vez por radio, en lienzos aparte (sin suavizado, colores de la paleta). Es negro del todo:
//   adentro: negro sólido fuera del círculo y un tramado que oscurece hacia el borde, con la orilla apenas marcada;
//   afuera: disco negro plano con la orilla apenas marcada y una sombra tramada alrededor, sobre la calle.
const DOMO = { R: 0, M: 6, dentro: null, fuera: null };
function colorU32(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}
let DC = null;                                              // colores del domo en el formato del lienzo
// Color de un pixel del domo: d = cuánto está por dentro del borde (negativo = afuera), b = tramado 0-15.
function colorDomo(dentro, d, b) {
  const C = DC;
  if (dentro) {
    if (d < 0) return C.N;                                  // todo lo de afuera: negro
    if (d < 1) return C.G1;                                 // orilla apenas marcada
    if (d < 9) return C.N;
    if (d < 14) return b < 12 ? C.N : 0;                    // tramado que oscurece hacia el borde
    if (d < 20) return b < 8 ? C.N : 0;
    if (d < 26) return b < 4 ? C.N : 0;
    return 0;
  }
  if (d < -4) return 0;
  if (d < -2) return b < 4 ? C.N : 0;                       // sombra tramada sobre la calle
  if (d < 0) return b < 8 ? C.N : 0;
  if (d < 2) return C.N;                                    // contorno
  if (d < 3) return C.G1;
  if (d < 5) return b < 8 ? C.G1 : C.N;
  return C.N;                                               // la cúpula: negro plano, sin brillo de pelota
}
// Cada hoja (de adentro y de afuera) se pinta la primera vez que hace falta; durante la cinemática se adelantan de una en una
// (una por cuadro) para que el botón no se trabe. Solo se calcula pixel a pixel la franja del aro; lo de muy afuera y
// muy adentro se llena de un solo color.
function domoRadio() {
  const R = FORMA.santuario.rx;
  if (DOMO.R !== R) Object.assign(DOMO, { R, dentro: null, fuera: null });
  if (!DC) DC = { N: colorU32('#13111b'), G1: colorU32('#2c2933') };
}
function hojaDomo(den) {
  domoRadio();
  const cual = den ? 'dentro' : 'fuera';
  if (DOMO[cual]) return DOMO[cual];
  const R = DOMO.R, M = DOMO.M, L = 2 * (R + M), c0 = R + M, ro = R + 4.5, ri = R - 26.5;
  const fuera = den ? DC.N : 0, centro = den ? 0 : DC.N;
  const lz = document.createElement('canvas'); lz.width = L; lz.height = L;
  const g = lz.getContext('2d'), img = g.createImageData(L, L), u = new Uint32Array(img.data.buffer);
  for (let y = 0; y < L; y++) {
    const dy = y + 0.5 - c0, dy2 = dy * dy, fila = (y & 3) << 2, f0 = y * L;
    const xo = ro * ro > dy2 ? Math.sqrt(ro * ro - dy2) : -1, xi = ri * ri > dy2 ? Math.sqrt(ri * ri - dy2) : -1;
    if (xo < 0) { u.fill(fuera, f0, f0 + L); continue; }
    const xL = Math.max(0, Math.floor(c0 - xo) - 1), xR = Math.min(L - 1, Math.ceil(c0 + xo) + 1);
    let iL = L, iR = -1;
    if (xi > 0) { iL = Math.ceil(c0 - xi) + 1; iR = Math.floor(c0 + xi) - 1; }
    if (xL > 0) u.fill(fuera, f0, f0 + xL);
    if (xR < L - 1) u.fill(fuera, f0 + xR + 1, f0 + L);
    if (iL <= iR) u.fill(centro, f0 + iL, f0 + iR + 1);
    for (let x = xL; x <= xR; x++) {
      if (x === iL && iL <= iR) { x = iR; continue; }
      const dx = x + 0.5 - c0;
      u[f0 + x] = colorDomo(den, R - Math.sqrt(dx * dx + dy2), BAYER4[fila | (x & 3)]);
    }
  }
  g.putImageData(img, 0, 0);
  return (DOMO[cual] = lz);
}
function domoAdelanta() {                                   // pinta la siguiente hoja que falte (como mucho una por llamada)
  domoRadio();
  if (!DOMO.dentro) hojaDomo(true); else if (!DOMO.fuera) hojaDomo(false);
}
// Pinta el domo (adentro o afuera). Al romperse visto desde la calle, el negro se va en manchas.
function pintaDomo(S, dentro, cx, cy) {
  const lz = hojaDomo(dentro), R = DOMO.R, M = DOMO.M, L = 2 * (R + M), ox = Math.round(S.x) - R - M, oy = Math.round(S.y) - R - M;
  if (S.fase === 'rompe') {
    const u = S.tr / FORMA.santuario.rompe;
    if (!dentro) pintaManchaCon(1 - easeIn(u * 0.94 + 0.06), S.x - cx, S.y - cy, null, (x) => { x.clearRect(0, 0, VW, VH); x.drawImage(lz, ox - cx, oy - cy); }, cx, cy);
    return;                                                  // desde adentro lo pinta pintaSantuarioSuelo
  }
  if (dentro) {                                              // lo que queda fuera del cuadro del domo: negro
    ctx.fillStyle = '#13111b';
    ctx.beginPath();
    ctx.rect(cx, cy, VW, VH);
    ctx.rect(ox, oy, L, L);
    ctx.fill('evenodd');
  }
  ctx.drawImage(lz, ox, oy);
}
// Cierre de tinta del Santuario: se pinta en vivo, pixel por pixel, en cada cuadro (sin dibujo pegado). La tinta entra por
// abajo y los lados con dedos que se adelantan, borde con brillo, espesor tramado y sombra sobre el suelo; se cierra justo
// sobre el héroe. Después, una onda sale del héroe sobre el negro.
const TINTA = { lz: null, g: null, img: null, u32: null, ang: null, rho: null, w: 0, h: 0, cx: -999, cy: -999, ini: null, R: new Float32Array(721), luz: new Uint8Array(721) };
const TINTA_ASP = 1, TINTA_M = 4, TINTA_B = 720;
const TC = { N: 0xff1b1113, K: 0xff221619, G1: 0xff33292c, G2: 0xff473a3e, G3: 0xff857c77 };
const DEDOS = [[1.57, 1.0], [0.95, 0.85], [2.25, 0.9], [0.35, 0.6], [2.8, 0.65], [1.25, 0.5], [1.95, 0.55], [-0.2, 0.45], [3.35, 0.45], [-0.9, 0.3], [4.1, 0.3]];
function preparaTinta(cx, cy) {                              // tabla de ángulo y distancia por pixel (una vez por apertura)
  const w = VW + TINTA_M * 2, h = VH + TINTA_M * 2;
  if (TINTA.w === w && TINTA.h === h && Math.abs(TINTA.cx - cx) <= 2 && Math.abs(TINTA.cy - cy) <= 2) return;
  const lz = document.createElement('canvas'); lz.width = w; lz.height = h;
  const g = lz.getContext('2d'), img = g.createImageData(w, h);
  const ang = new Float32Array(w * h), rho = new Float32Array(w * h), borde = new Float32Array(TINTA_B + 1);
  let rs = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x - cx, v = (y - cy) / TINTA_ASP, i = y * w + x;
    let a = Math.atan2(v, u); if (a < 0) a += Math.PI * 2;
    ang[i] = a / (Math.PI * 2) * TINTA_B; rho[i] = Math.sqrt(u * u + v * v);
    const b = Math.floor(ang[i]) % TINTA_B;
    if (rho[i] > borde[b]) borde[b] = rho[i];
    if (rho[i] > rs) rs = rho[i];
  }
  const ini = new Float32Array(TINTA_B + 1);                 // de dónde sale el frente en cada ángulo: un poco fuera de la orilla
  for (let b = 0; b <= TINTA_B; b++) ini[b] = (borde[b % TINTA_B] + 16) * 0.4 + (rs + 16) * 0.6;
  Object.assign(TINTA, { lz, g, img, u32: new Uint32Array(img.data.buffer), ang, rho, w, h, cx, cy, ini });
}
function frenteTinta(p, tau) {                               // radio de la abertura por ángulo (0 = cerrado)
  const R = TINTA.R, L = TINTA.luz, ini = TINTA.ini;
  for (let b = 0; b <= TINTA_B; b++) {
    const th = b / TINTA_B * Math.PI * 2, s = Math.sin(th);
    const del = 0.22 * (1 - s) / 2;                          // abajo arranca primero, arriba al final
    const q = Math.max(0, Math.min(1, (p - del) / (1 - del)));
    const E = q < 0.82 ? 0.88 * (1 - (1 - q / 0.82) ** 1.6) : 0.88 + 0.12 * ((q - 0.82) / 0.18) ** 2;  // barre, frena sobre el héroe y se cierra de golpe
    let r = ini[b] * (1 - E);
    const k = Math.pow(Math.max(0, r) / ini[b], 0.6);
    r *= 1 + 0.045 * Math.sin(6 * th + tau * 4) + 0.03 * Math.sin(13 * th - tau * 6) + 0.015 * Math.sin(23 * th + tau * 9);
    for (let d = 0; d < DEDOS.length; d++) {                 // dedos de tinta que se adelantan y se los traga el frente
      const qd = Math.max(0, Math.min(1, (p - del - d * 0.018) / 0.75));
      let dt = th - (DEDOS[d][0] + 0.05 * Math.sin(tau * 3 + d));
      dt = Math.atan2(Math.sin(dt), Math.cos(dt));
      r -= DEDOS[d][1] * 38 * Math.sin(Math.PI * qd) * k * Math.exp(-((dt / 0.045) ** 2));
    }
    R[b] = r;
    L[b] = Math.cos(th - 1.05) > 0.3 ? 1 : 0;                // borde con luz (abajo y a la derecha del héroe)
  }
}
function pintaTinta(S, cx, cy, p, onda) {
  const sx = Math.round(S.x) - cx + TINTA_M, sy = Math.round(S.y) - cy + TINTA_M;
  preparaTinta(sx, sy);
  const T = TINTA, u = T.u32, w = T.w, h = T.h, R = T.R, L = T.luz, tau = S.ta;
  if (onda < 0) frenteTinta(p, tau);
  const paso = Math.floor(tau * 30);
  for (let y = 0; y < h; y++) {
    const fila = (y & 3) << 2;
    for (let x = 0; x < w; x++) {
      const i = y * w + x, rho = T.rho[i], bayer = BAYER4[fila | (x & 3)];
      let col = 0;
      if (onda >= 0) {                                       // la onda que sale del héroe al cerrarse
        const d = rho - onda;
        if (d > -1 && d < 0.9) col = TC.G2;
        else if (d <= -1 && d > -4 && bayer < 8) col = TC.G1;
      } else {
        const a = T.ang[i], b0 = a | 0, f = a - b0, r = R[b0] + (R[b0 + 1] - R[b0]) * f, d = rho - r;
        if (d >= 0) {
          const lit = L[b0];
          if (d < 1) col = lit ? (((b0 + paso) % 70) < 7 ? TC.G3 : TC.G2) : TC.G1;   // filo con luz
          else if (d < 2) col = lit ? TC.G1 : TC.K;
          else if (d < 4) col = lit && bayer < 8 ? TC.G1 : TC.K;  // espesor angosto
          else if (d >= 7 && d < 8 && lit && ((b0 + paso) % 48) < 12) col = TC.G2;  // reflejo que corre
          else col = TC.N;
        } else if (d > -4) {                                 // sombra corta de la tinta sobre el suelo
          if (bayer < 8) col = TC.N;
        }
      }
      u[i] = col;
    }
  }
  T.g.putImageData(T.img, 0, 0);
  ctx.drawImage(T.lz, Math.round(S.x) - T.cx, Math.round(S.y) - T.cy);
}
CAPAS.encima.push((cx, cy) => {
  const F = J.forma;
  if (!F) return;
  ULT_CX = cx; ULT_CY = cy;
  const S = F.sant, K = FORMA.cine, C = FORMA.santuario;
  const visible = S && (S.fase !== 'abre' || S.ta >= K.negro[0]);
  const dentro = S && vistaDentro(S);
  if (visible && dentro && S.fase !== 'abre') {              // cortes y cruzados, recortados dentro del domo (debajo del aro)
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(S.x, S.y, C.rx - 9, C.ry - 9, 0, 0, Math.PI * 2);
    ctx.clip();
    for (const f of S.cortesFx) {
      const sp = ARTE[f.hoja];
      ctx.drawImage(sp.cuad[f.renglon * sp.n + cuadroEfecto(f)].der, Math.round(f.x) - (sp.w >> 1), Math.round(f.y) - (sp.h >> 1));
    }
    for (const c of S.cruzados) pintaCruzado(c);
    ctx.restore();
  }
  // Adentro: todo lo de afuera, negro sólido, con el aro del domo (debajo de los botones); en la apertura la onda sale del
  // héroe y llega justo al aro. Afuera: la cúpula negra parada en la calle.
  if (visible && !(S.corta && S.fase === 'normal' && dentro && S.t < K.entra)) pintaDomo(S, dentro, cx, cy);   // en la rápida, la mancha trae el negro
  for (const f of F.flechas) {
    ctx.drawImage(ARTE.flecha.cuad[renglonDireccion(f.dx, f.dy) * 2 + (Math.floor(f.t / 0.05) & 1)].der, Math.round(f.x) - 16, Math.round(f.y) - 16);
  }
  if (!S) return;
  if (S.fase === 'abre') {
    const dens = densidadCine(S.ta);
    if (dens) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = tramado(dens);
      ctx.fillRect(0, 0, VW, VH);
      ctx.restore();
      pintaHeroeCine();
    }
    if (S.ta >= K.cierre[0] && S.ta < K.cierre[1]) pintaTinta(S, cx, cy, (S.ta - K.cierre[0]) / (K.cierre[1] - K.cierre[0]), -1);
    else if (S.ta >= K.negro[0] && S.ta < K.negro[0] + K.onda) pintaTinta(S, cx, cy, 1, 12 + (C.rx - 12) * easeOut((S.ta - K.negro[0]) / K.onda));   // la onda llega justo al aro del domo
    for (const f of S.fx) {
      const sp = ARTE[f.hoja];
      ctx.drawImage(sp.cuad[f.renglon * sp.n + cuadroEfecto(f)].der, Math.round(f.x) - (sp.w >> 1), Math.round(f.y) - (sp.h >> 1));
    }
  }
});

// La cinta de la expansión (y los destellos blancos): encima de todo, en pantalla.
// Listón en diagonal (sube de izquierda a derecha) con la sangre corriendo por dentro. Sukuna con los ojos cerrados y
// «RYŌIKI TENKAI»; con el campanazo los abre y sale el nombre del dominio; un corte lo parte y las mitades se van.
let CINTA = null;
function pintaCintaCine(S) {
  const K = FORMA.cine, ta = S.ta, H = K.cintaAlto, yc = Math.round(VH * 0.42), t0 = ta - K.cinta[0];
  const arriba = (x) => Math.round(yc + (VW / 2 - x) * K.cintaInc - H / 2);
  if (!CINTA || CINTA.width !== VW || CINTA.height !== VH) { CINTA = document.createElement('canvas'); CINTA.width = VW; CINTA.height = VH; }
  const x = CINTA.getContext('2d'), su = ARTE['santuario-suelo'];
  x.imageSmoothingEnabled = false;
  x.clearRect(0, 0, VW, VH);
  const abiertos = S.campanaT >= 0, tc = abiertos ? ta - S.campanaT : -1;
  const fin = t0 < 0.2 ? Math.round(VW * easeOut(t0 / 0.2)) : VW;       // entra desde la izquierda
  for (let i = 0, g; i < fin; i = g) {                      // por tramos: las columnas que caen a la misma altura van juntas
    const t = arriba(i);
    for (g = i + 1; g < fin && arriba(g) === t;) g++;
    const l = g - i;
    x.fillStyle = '#0b0a18'; x.fillRect(i, t - 1, l, H + 2);
    x.fillStyle = '#d62b33'; x.fillRect(i, t, l, 3); x.fillRect(i, t + H - 3, l, 3);
    x.fillStyle = '#5c1030'; x.fillRect(i, t + 5, l, 1); x.fillRect(i, t + H - 6, l, 1);
    const sx = (((i - Math.floor(ta * 190)) % su.w) + su.w) % su.w, l1 = Math.min(l, su.w - sx);
    x.drawImage(su.cuad[0].der, sx, 250, l1, H - 14, i, t + 7, l1, H - 14);
    if (l1 < l) x.drawImage(su.cuad[0].der, 0, 250, l - l1, H - 14, i + l1, t + 7, l - l1, H - 14);
  }
  for (let i = 0; i < 16; i++) {                            // rayas de velocidad que siguen la diagonal
    const l = 26 + (i * 13) % 50, u = ((i * 97 + ta * (520 + (i * 53) % 400)) % (VW + l)) - l, ly = 10 + (i * 37) % (H - 20);
    x.fillStyle = i % 4 ? (i & 1 ? '#a01d2b' : '#5c1030') : '#ff6a52';
    const a = Math.max(0, Math.round(u)), b = Math.min(fin, Math.round(u) + l);
    for (let px = a, g; px < b; px = g) { const t = arriba(px); for (g = px + 1; g < b && arriba(g) === t;) g++; x.fillRect(px, t + ly, g - px, 1); }
  }
  const re = ARTE['sukuna-dominio'], le = ARTE[abiertos ? 'letrero-santuario' : 'letrero-ryoiki'];
  const ancho = re.w + 4 + ARTE['letrero-santuario'].w, x0 = Math.round((VW - ancho) / 2), rx = x0 - Math.round((1 - golpeEntra(t0 - 0.08, 0.18)) * 90);
  if (t0 > 0.08) {                                          // el retrato asoma por arriba del listón y se corta en su orilla de abajo
    const ry = arriba(x0 + re.w) + H - 3 - re.h, sp = re.cuad[abiertos ? 1 : 0].der;
    for (let i = Math.max(0, -rx), g; i < re.w && rx + i < VW; i = g) {
      const t = arriba(rx + i), alto = Math.min(re.h, t + H - 3 - ry);
      for (g = i + 1; g < re.w && rx + g < VW && arriba(rx + g) === t;) g++;
      if (alto > 0) x.drawImage(sp, i, 0, g - i, alto, rx + i, ry, g - i, alto);
    }
  }
  const lt = abiertos ? tc : t0 - 0.24;
  if (lt >= 0) {
    const cx = x0 + re.w + 4 + (ARTE['letrero-santuario'].w >> 1), g = lt < 0.04 ? 7 : lt < 0.08 ? 3 : 0;
    x.drawImage(le.cuad[0].der, cx - (le.w >> 1) + g, arriba(cx) + ((H - le.h) >> 1) - g);
  }
  const q = ta - (K.cinta[1] - K.corte);
  const y0 = Math.max(0, arriba(VW) - 40), y1 = Math.min(VH, arriba(0) + H + 4);
  if (q < 0) { ctx.drawImage(CINTA, 0, y0, VW, y1 - y0, 0, y0, VW, y1 - y0); return; }
  // el corte: una raya blanca lo cruza y las dos mitades se separan
  const d = q < 0.1 ? 0 : Math.round(VW * 0.75 * easeIn(0.18 + 0.82 * (q - 0.1) / (K.corte - 0.1))), corteX = (y) => Math.round(VW * 0.47 - (y - yc) * 0.8);
  for (let y = y0; y < y1; y++) {
    const c = Math.max(0, Math.min(VW, corteX(y)));
    if (c > 0) ctx.drawImage(CINTA, 0, y, c, 1, -d, y + Math.round(d * 0.5), c, 1);
    if (c < VW) ctx.drawImage(CINTA, c, y, VW - c, 1, c + d, y - Math.round(d * 0.5), VW - c, 1);
  }
  if (q < 0.2) {
    const a = y0 - 40, b = y1 + 40, hasta = a + (b - a) * Math.min(1, q / 0.05), an = q < 0.1 ? 2 : 1;
    for (let y = a; y < hasta; y++) {
      const m = Math.sin(Math.PI * (y - a) / (b - a)), w = Math.max(1, Math.round(an * 2 * m)), c = corteX(y);
      ctx.fillStyle = '#d62b33'; ctx.fillRect(c - w - 1, y, w * 2 + 3, 1);
      ctx.fillStyle = '#fcfbf9'; ctx.fillRect(c - w, y, w * 2 + 1, 1);
    }
  }
}
CAPAS.interfaz.push(() => {
  const S = J.forma && J.forma.sant;
  if (!S) return;
  if (S.nombreT > 0) {                                        // apertura rápida: solo el nombre, un momento, sin tapar al héroe
    const le = ARTE['letrero-santuario'], tn = FORMA.cine.nombre - S.nombreT, y = Math.min(VH - 170, Math.round(VH * 0.62));
    if (S.nombreT > 0.16 || Math.floor(S.nombreT / 0.04) & 1) ctx.drawImage(le.cuad[0].der, ((VW - le.w) >> 1) - (tn < 0.03 ? 8 : 0), y + (tn < 0.06 ? 6 : 0));
  }
  if (S.fase !== 'abre') return;
  const K = FORMA.cine, ta = S.ta;
  if (ta < K.blanco || (S.campanaT >= 0 && ta >= S.campanaT && ta < S.campanaT + 0.06)) { ctx.fillStyle = '#fcfbf9'; ctx.fillRect(0, 0, VW, VH); if (ta < K.blanco) return; }
  if (ta >= K.cinta[0] && ta < K.cinta[1]) pintaCintaCine(S);
});

// Cifras de 3×5 pixeles (para los segundos de Dedos malditos).
const CIFRAS = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001',
  5: '111100111001111', 6: '111100111101111', 7: '111001001001001', 8: '111101111101111', 9: '111101111001111',
  '+': '000010111010000', '.': '000000000000010' };
function pintaCifras(txt, x, y) {                          // (x, y) = esquina de arriba a la izquierda
  const pinta1 = (dx, dy, color) => {
    ctx.fillStyle = color;
    let cx = x + dx;
    for (const ch of txt) {
      const g = CIFRAS[ch];
      for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(cx + (i % 3), y + dy + Math.floor(i / 3), 1, 1);
      cx += ch === '.' ? 2 : 4;
    }
  };
  pinta1(1, 1, COLOR.oscuro);
  pinta1(0, 0, COLOR.blanco);
}
const anchoCifras = (txt) => { let w = -1; for (const ch of txt) w += ch === '.' ? 2 : 4; return w; };

// Botón grande de la ulti: medidor (forma) o Santuario (durante la forma).
const PUNTOS_ARCO = (() => {
  const l = [];
  for (let i = 0; i < 150; i++) {
    const a = -Math.PI / 2 + i / 150 * Math.PI * 2;
    const x = Math.round(Math.cos(a) * 21), y = Math.round(Math.sin(a) * 21);
    if (!l.length || l[l.length - 1][0] !== x || l[l.length - 1][1] !== y) l.push([x, y]);
  }
  return l;
})();
const ANILLO_ULTI = circulo(22, false, COLOR.oroClaro);
function pintaBotonUlti() {
  const F = fz(), cx = VW - 26, cy = VH - 44;
  if (F.fase === 'forma') {                                   // en la forma el botón es el del Santuario (solo con los 3 dedos); si no, el de la forma apagado
    const evo = ultiEvo(), sp = ARTE[evo ? 'boton-santuario' : 'boton-forma'];
    pintaBoton(sp, cx - (sp.w >> 1), cy - (sp.h >> 1), evo && !F.santUsado ? 1 : 0);
    return;
  }
  const sp = ARTE['boton-forma'], frac = Math.min(1, J.ulti / FORMA.ulti);
  pintaBoton(sp, cx - (sp.w >> 1), cy - (sp.h >> 1), frac);
  if (frac >= 1) {
    ctx.globalAlpha = 0.45 + 0.45 * Math.sin(performance.now() / 160);
    ctx.drawImage(ANILLO_ULTI, cx - 22, cy - 22);
    ctx.globalAlpha = 1;
  } else if (frac > 0) {
    ctx.fillStyle = COLOR.oro;
    const n = Math.floor(PUNTOS_ARCO.length * frac);
    for (let i = 0; i < n; i++) ctx.fillRect(cx + PUNTOS_ARCO[i][0], cy + PUNTOS_ARCO[i][1], 1, 1);
  }
}

CAPAS.interfaz.push(() => {
  const F = J.forma;
  if (!F) return;
  if (F.fase === 'entrada') {                                 // la pantalla se oscurece
    const k = F.entT / FORMA.entrada;
    ctx.globalAlpha = 0.6 * Math.min(1, k / 0.25, (1 - k) / 0.25 + 0.2);
    ctx.fillStyle = COLOR.sombra;
    ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = 1;
  }
  if (F.fase === 'forma') {                                   // barra grande del tiempo que queda (debajo del reloj)
    const tot = (F.durMax || FORMA.dura) + F.ganado, frac = Math.max(0, Math.min(1, F.rest / tot));
    if (F.ganadoVisto === undefined || F.ganadoVisto > F.ganado) F.ganadoVisto = F.ganado;
    if (F.ganado > F.ganadoVisto) { F.destello = 0.4; F.ganadoVisto = F.ganado; }
    let w = 150;
    if (((VW - w) >> 1) < 46) w = 120;                          // en pantallas angostas no cabe el letrero a la izquierda
    const x = (VW - w) >> 1, y = 30, h = 10;
    ctx.fillStyle = COLOR.oscuro;
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = COLOR.sombra;
    ctx.fillRect(x, y, w, h);
    const rw = Math.round(w * frac), dest = F.destello > 0;
    let c1 = '#d62b33', c2 = '#f04848';
    if (dest) { c1 = COLOR.oro; c2 = COLOR.oroClaro; }
    else if (F.rest <= 3 && Math.floor(F.rest / 0.15) % 2 === 1) { c1 = c2 = '#fcfbf9'; }
    if (rw > 0) {
      ctx.fillStyle = c1; ctx.fillRect(x, y, rw, h);
      ctx.fillStyle = c2; ctx.fillRect(x, y, rw, 2);
    }
    const nom = ARTE['forma-nombre'];
    ctx.drawImage(nom.cuad[0].der, x - 1 - 4 - nom.w, y + ((h - nom.h) >> 1));
    const txt = String(Math.ceil(Math.max(0, F.rest)));
    pintaCifras(txt, x + w + 4, y + 2);
    if (F.ganado >= 1) pintaCifras('+' + Math.floor(F.ganado), x + w + 4, y + 11);   // lo que han alargado los Dedos malditos
  }
});

// ---------- pruebas ----------
Object.assign(GANCHOS_PRUEBA, {
  llenaUlti: () => { fz(); J.ulti = FORMA.ulti; },
  // Prueba del Santuario: llena la ulti, da 3 dedos, entra a la forma y abre el Santuario. vecesVisto > 0 = ya vio la cinemática (versión rápida).
  santuarioYa: (vecesVisto) => {
    fz();
    J.ulti = FORMA.ulti;
    while (J.dedos && J.dedos.n < 3) darDedo();
    J.santVisto = vecesVisto > 0;
    if (J.forma.fase === 'no') transformaForma(true);
    J.forma.fase = 'forma'; J.forma.rest = J.forma.durMax = FORMA.dura; J.forma.santUsado = false; J.forma.sant = null;
    return abreSantuario();
  },
  transforma: () => { fz(); return transformaForma(true); },
  santuario: () => { fz(); return abreSantuario(); },
  estadoForma: () => {
    const F = fz();
    return { activa: F.fase === 'forma', fase: F.fase, tiempo: Math.max(0, F.rest), ulti: J.ulti, habs: F.habs.map((x) => x.id),
      ganado: F.ganado, santuario: { abierto: !!F.sant, usado: F.santUsado, t: F.sant ? F.sant.t : 0 } };
  },
});
