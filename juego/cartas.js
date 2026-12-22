'use strict';
/* Elegir carta al subir de nivel: cartas de pixel (nueva, sello, mejora), entrada animada, tu equipo abajo. */
const CARTAS = { bloqueo: 0.4, destello: 0.25 };   // segundos: toques ignorados al aparecer; tiempo del destello al elegir
let cartasReloj = null;                            // el temporizador de la carta elegida

const urlArte = (n) => 'url(juego/arte/' + n + '.png)';

// Caja de icono: `tira` = dibujo de 2 cuadros (se ve el primero); esc = tamaño (2 = 48x48, 1 = 24x24).
function cajaIcono(arch, tira, esc) {
  const c = document.createElement('span');
  c.className = 'ico' + (esc === 1 ? ' x1' : '');
  const i = document.createElement('i');
  i.style.backgroundImage = urlArte(arch);
  if (tira) i.classList.add('tira');
  i.classList.add('ico-' + arch);
  c.appendChild(i);
  return c;
}

// Puntitos de sellos: `llenos` ya puestos, `nuevo` = uno más parpadeando, hasta ESPACIOS_SELLO.
function puntitos(llenos, nuevo, clase) {
  const d = document.createElement('span');
  d.className = 'puntos ' + (clase || '');
  for (let k = 0; k < ESPACIOS_SELLO; k++) {
    const p = document.createElement('i');
    if (k < llenos) p.className = 'on';
    else if (nuevo && k === llenos) p.className = 'on nuevo';
    d.appendChild(p);
  }
  return d;
}

// ---------- niveles del básico (noche v3) ----------
const PROB_BASICO = 0.4;   // probabilidad de que en una subida de nivel salga la carta del básico (ajustable: sube = evoluciona antes)
// nivelBasico actual -> carta que toca. La de nivel 5 pasa a ser la evolución.
const NIVELES_BASICO = {
  1: { nombre: 'Básico nivel 2', texto: '+25 % de daño', icono: 'mejora-fuerza', aplica: (j) => { j.arma.dano *= 1.25; } },
  2: { nombre: 'Básico nivel 3', texto: 'Golpeas 15 % más seguido', icono: 'mejora-rapido', aplica: (j) => { j.arma.ritmo *= 0.85; } },
  3: { nombre: 'Básico nivel 4', texto: '+20 % de alcance y la Patada Manji más grande', icono: 'mejora-alcance', aplica: (j) => { j.arma.alcance *= 1.2; j.arma.manjiRadio = 44; } },
  4: { nombre: 'Básico nivel 5', texto: '+25 % de daño y remate +40 %', icono: 'mejora-remate', aplica: (j) => { j.arma.dano *= 1.25; j.arma.remate *= 1.4; } },
};

// La evolución: fuego azul para toda la partida. También la llama el modo prueba.
function evolucionaBasico() {
  if (!J || J.arma.evo) return false;
  J.arma.evo = true;
  J.nivelBasico = 6;
  J.arma.dano *= COMBO.evoMas;
  SONIDO.toca('explosion', { vol: 1 });
  J.sacude = Math.max(J.sacude, 0.3);
  vibra([40, 30, 80]);
  letreroEvolucion();
  return true;
}
// ---------- letreros de pixel (noche v3) ----------
// evo-letras: 144x28, 3 renglones (0 azul = básico, 1 rojo = Black Flash dominado, 2 morado = ulti). bf-letras: 2 cuadros de 156x24.
registraArte('evo-letras', 1, 3);
registraArte('bf-letras', 2, 1);
const LETREROS = { evoDur: 1.2, evoPop: [0.04, 0.10], bfCorto: 0.06, bfDur: 1.0, bfPop: 0.08, parpadeo: 0.2, bfY: 48 };
// tipo 'evo' (renglon 0, 1 o 2) o 'bf'. Se pintan en CAPAS.interfaz a 1 pixel del dibujo = 1 pixel del juego.
function letrero(tipo, renglon) {
  if (!J) return;
  (J.letreros = J.letreros || []).push({ tipo, renglon: renglon || 0, t: 0 });
}
function letreroEvolucion(renglon) { letrero('evo', renglon || 0); }
CAPAS.interfaz.push(() => {
  if (!J || !J.letreros || !J.letreros.length) { if (J) J.letTic = 0; return; }
  const ahora = performance.now(), d = J.letTic ? Math.min(0.1, (ahora - J.letTic) / 1000) : 0;
  J.letTic = ahora;
  if (window.CHOQUE && (window.CHOQUE.act || window.CHOQUE.pend)) return;   // durante el choque de dominios no se pinta ni avanza: sale después
  if (dominioAbriendo()) return;                         // lo mismo mientras se abre un dominio: el letrero del dominio manda
  for (const l of J.letreros) {
    if (J.estado === 'jugando') l.t += d;                // en pausa o en las cartas no avanzan
    const evo = l.tipo === 'evo', dur = evo ? LETREROS.evoDur : LETREROS.bfCorto + LETREROS.bfDur;
    if (l.t >= dur) continue;
    if (l.t > dur - LETREROS.parpadeo && Math.floor(l.t / 0.04) % 2) continue;   // parpadeo final, sin transparencias
    let sp, cu, y, pop = 0;
    if (evo) {
      if (l.t < LETREROS.evoPop[0]) continue;            // aparece de golpe y cae a su lugar
      sp = ARTE['evo-letras']; cu = sp.cuad[l.renglon];
      y = Math.round(VH * 0.32 - sp.h / 2);
      pop = l.t < LETREROS.evoPop[1] ? -6 : 0;
    } else {
      sp = ARTE['bf-letras']; cu = sp.cuad[l.t < LETREROS.bfCorto ? 0 : 1];
      y = LETREROS.bfY;
      pop = l.t >= LETREROS.bfCorto && l.t < LETREROS.bfCorto + LETREROS.bfPop ? -3 : 0;   // el «salto» de tamaño, en pixeles enteros
    }
    ctx.drawImage(cu.der, (VW - sp.w) >> 1, y + pop);
  }
  J.letreros = J.letreros.filter((l) => l.t < (l.tipo === 'evo' ? LETREROS.evoDur : LETREROS.bfCorto + LETREROS.bfDur));
});

// Sellos de estrella y de ulti (devuelven cartas de tipo 'sello'): entrega B = estrella; la entrega C agrega los de la ulti.
function cartasSellosExtra() {
  if (esGoyo()) {                                        // Goyo: sellos de la Púrpura (goyo.js) y del Vacío (goyo-vacio.js); los de Itadori no salen
    const r = [], a = goyoCartaSello(), b = typeof goyoCartasVacio === 'function' ? goyoCartasVacio() : null, c = typeof goyoCartasMovs === 'function' ? goyoCartasMovs() : null;
    for (const x of [a, b, c]) { if (Array.isArray(x)) r.push(...x); else if (x) r.push(x); }
    return r;
  }
  const lista = [], hb = J.habs.find((x) => x.id === 'divergente');
  if (hb && hb.sellos.length < ESPACIOS_SELLO) {
    const hd = HABILIDADES.divergente, libres = Object.keys(hd.sellos).filter((k) => !hb.sellos.includes(k));
    if (libres.length) {
      const id = libres[Math.floor(Math.random() * libres.length)], sd = hd.sellos[id], i = J.habs.indexOf(hb);
      lista.push({ tipo: 'sello', nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · ESTRELLA', icono: 'boton-divergente', tira: true,
        llenos: hb.sellos.length, aplica: () => { daSello(id, i); } });
    }
  }
  lista.push(...cartasSellosUlti());                    // sellos de la ulti (forma.js)
  return lista;
}

function armaCartas(forzar) {
  const hechas = [];                                     // por prioridad: básico > sellos > habilidad nueva > números
  if (esGoyo()) {                                        // Goyo: sus propias cartas del básico (goyo.js)
    const cg = goyoCartaBasico(forzar);
    if (cg) hechas.push(cg);
  } else if (J.nivelBasico <= 5 && (forzar || Math.random() < PROB_BASICO)) {
    if (J.nivelBasico === 5) {
      hechas.push({ tipo: 'evo', nombre: '¡EVOLUCIÓN!', texto: 'Puños de energía maldita: fuego azul, +50 % de daño, quema y onda en la Patada', etiqueta: 'EVOLUCIÓN',
        icono: 'fuego-azul', tira: false, aplica: () => { evolucionaBasico(); } });
    } else {
      const n = NIVELES_BASICO[J.nivelBasico];
      hechas.push({ tipo: 'basico', nombre: n.nombre, texto: n.texto, etiqueta: 'BÁSICO', icono: n.icono, tira: false,
        aplica: (j) => { n.aplica(j); j.nivelBasico += 1; } });
    }
  }
  hechas.push(...cartasSellosExtra());
  { const k = hechas.findIndex((c) => c.recoMov); if (k > 0) hechas.unshift(hechas.splice(k, 1)[0]); }   // movimiento de Goyo recién ganado: sale primero
  const conEspacio = J.habs.filter((hb) => hb.id !== 'divergente' && hb.sellos.length < ESPACIOS_SELLO && Object.keys(HABILIDADES[hb.id].sellos).some((k) => !hb.sellos.includes(k)));
  if (conEspacio.length) {
    const hb = conEspacio[Math.floor(Math.random() * conEspacio.length)], hd = HABILIDADES[hb.id];
    const libres = Object.keys(hd.sellos).filter((k) => !hb.sellos.includes(k));
    const id = libres[Math.floor(Math.random() * libres.length)], sd = hd.sellos[id];
    hechas.push({ tipo: 'sello', nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · ' + hd.nombre.toUpperCase(), icono: 'boton-' + hb.id, tira: true,
      llenos: hb.sellos.length, aplica: () => { daSello(id); } });
  }
  const pool = esGoyo() ? [] : Array.isArray(J.equipo) && J.equipo.length ? J.equipo.filter((k) => HABILIDADES[k] && HABS_ACTIVAS.includes(k) && movGanado(k)) : HABS_ACTIVAS.filter((k) => HABILIDADES[k] && movGanado(k));
  const faltan = pool.filter((k) => !J.habs.some((x) => x.id === k));
  if (faltan.length && J.habs.length < MAX_HABS) {
    const id = faltan[Math.floor(Math.random() * faltan.length)], hd = HABILIDADES[id];
    hechas.push({ tipo: 'nueva', nombre: hd.nombre, texto: hd.texto, etiqueta: 'NUEVO', icono: 'boton-' + id, tira: true, aplica: () => { daHabilidad(id); } });
    if (J.recoMov && faltan.includes(J.recoMov)) {        // movimiento recién ganado: sale primero, recomendado
      const i = hechas.findIndex((c) => c.tipo === 'nueva' && c.icono === 'boton-' + J.recoMov);
      if (i < 0) { const hd2 = HABILIDADES[J.recoMov]; hechas.unshift({ tipo: 'nueva', nombre: hd2.nombre, texto: hd2.texto, etiqueta: 'NUEVO', icono: 'boton-' + J.recoMov, tira: true, aplica: () => { daHabilidad(J.recoMov); } }); }
      else hechas.unshift(hechas.splice(i, 1)[0]);
    }
  }
  const nums = MEJORAS.filter((m) => (J.nums[m.id] || 0) < MAX_NUM).sort(() => Math.random() - 0.5).map((m) => ({
    tipo: 'mejora', nombre: m.nombre, texto: m.texto, etiqueta: 'NÚMEROS', icono: m.icono, tira: false, cuenta: ((J.nums[m.id] || 0) + 1) + '/' + MAX_NUM,
    aplica: (j) => { j.nums[m.id] = (j.nums[m.id] || 0) + 1; m.aplica(j); } }));
  if (esGoyo()) { const ci = goyoCartaInfinito(); if (ci) nums.push(ci); }   // «Infinito más fuerte» entra con los números
  const todas = hechas.concat(nums);
  if (!todas.length) return [{ tipo: 'onigiri', nombre: 'Onigiri', texto: 'Te cura 30 % de la vida', etiqueta: 'COMIDA', icono: 'objeto-onigiri', tira: false,
    aplica: (j) => { j.heroe.vida = Math.min(j.heroe.vidaMax, j.heroe.vida + j.heroe.vidaMax * 0.3); } }];
  // La primera es la recomendada (la de más prioridad); las otras dos al azar entre el resto, y si no alcanza, Onigiri.
  const reco = todas[0], resto = todas.slice(1).sort(() => Math.random() - 0.5);
  const sal = [reco].concat(resto.slice(0, 2));
  if (sal.length < 3 && !todas.some((c) => c.tipo === 'onigiri')) sal.push({ tipo: 'onigiri', nombre: 'Onigiri', texto: 'Te cura 30 % de la vida', etiqueta: 'COMIDA', icono: 'objeto-onigiri', tira: false,
    aplica: (j) => { j.heroe.vida = Math.min(j.heroe.vidaMax, j.heroe.vida + j.heroe.vidaMax * 0.3); } });
  sal[0].reco = true;
  return sal;
}

function creaCarta(m, i, cartas) {
  const b = document.createElement('button');
  b.className = 'carta ' + m.tipo + (m.reco ? ' reco' : '');
  b.style.setProperty('--ret', (0.1 * i + 0.1).toFixed(1) + 's');
  const ico = cajaIcono(m.icono, m.tira, 2);
  if (m.tipo === 'sello') { const s = document.createElement('i'); s.className = 'sellito'; ico.appendChild(s); }
  const tx = document.createElement('span');
  tx.className = 'tx';
  const et = document.createElement('span'), no = document.createElement('span'), te = document.createElement('span');
  et.className = 'et'; no.className = 'no'; te.className = 'te';
  et.textContent = m.etiqueta; no.textContent = m.nombre; te.textContent = m.texto;
  tx.append(et, no);
  if (m.cuenta) { const cu = document.createElement('span'); cu.className = 'cuenta'; cu.textContent = m.cuenta; tx.appendChild(cu); }
  if (m.tipo === 'sello') tx.appendChild(puntitos(m.llenos, true));
  tx.appendChild(te);
  if (m.reco) { const r = document.createElement('span'); r.className = 'recomendada'; ponTexto(r, 'Recomendada'); b.appendChild(r); }
  b.append(ico, tx);
  b.addEventListener('click', () => {
    if (!panel.classList.contains('cartas') || panel.classList.contains('bloqueada') || panel.classList.contains('elegida') || !J || J.estado !== 'nivel') return;
    eligeCarta(b, m, cartas);
  });
  return b;
}

function equipoAbajo() {
  const caja = document.createElement('div');
  caja.className = 'equipo';
  const t = document.createElement('p');
  t.className = 'sec';
  t.textContent = 'TU EQUIPO';
  const fila = document.createElement('div');
  fila.className = 'fila';
  const lista = esGoyo() ? (J.gm ? J.gm.movs : []) : J.habs, lugares = esGoyo() ? GM.lugares : MAX_HABS;   // Goyo: sus movimientos (goyo-movs.js), 2 lugares
  for (let i = 0; i < lugares; i++) {
    const hb = lista[i], c = document.createElement('div');
    c.className = 'hueco';
    c.appendChild(cajaIcono(hb ? 'boton-' + hb.id : 'boton-vacio', !!hb, 1));
    c.appendChild(puntitos(hb ? hb.sellos.length : 0, false, 'chicos'));
    fila.appendChild(c);
  }
  caja.append(t, fila);
  return caja;
}

function subeNivel(forzar) {
  J.xp -= J.xpMeta;
  J.nivel += 1;
  SONIDO.toca('nivel');
  J.xpMeta = Math.round(J.xpMeta * 1.2 + 3);
  J.estado = 'nivel';
  if (cartasReloj) { clearTimeout(cartasReloj); cartasReloj = null; }
  const datos = armaCartas(forzar);
  const botones = datos.map((m, i) => creaCarta(m, i, datos));
  muestra('¡NIVEL ' + J.nivel + '!', [], botones, 'compacto cartas bloqueada');
  panel.appendChild(equipoAbajo());
  setTimeout(() => panel.classList.remove('bloqueada'), CARTAS.bloqueo * 1000);
  if (OPC.solo) {                                         // «Elegir solo»: se resalta la recomendada 1 s y se elige sola
    panel.classList.add('solo');
    cartasReloj = setTimeout(() => {
      cartasReloj = null;
      if (!J || J.estado !== 'nivel' || !panel.classList.contains('cartas')) return;
      eligeCarta(panel.querySelector('button.carta.reco') || panel.querySelector('button.carta'), datos[0], datos);
    }, 1000);
  }
}

// La carta elegida destella, las otras se apagan; a los 0.25 s se aplica y vuelve el juego (en pausa mientras tanto).
function eligeCarta(btn, m, cartas) {
  panel.classList.add('elegida');
  btn.classList.add('esta');
  SONIDO.toca('carta');
  cartasReloj = setTimeout(() => {
    cartasReloj = null;
    if (!J || J.estado !== 'nivel') return;
    elige(m);
  }, CARTAS.destello * 1000);
}

function elige(mejora) {
  mejora.aplica(J);
  J.estado = 'jugando';
  panel.hidden = true;
  panel.classList.remove('cartas', 'elegida', 'bloqueada', 'solo');
}
