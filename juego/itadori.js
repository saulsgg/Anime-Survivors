'use strict';
/* Itadori nuevo: solo dibujo. Elige el movimiento según lo que ya pasa en la partida (no cambia tiempos ni golpes).
   Las hojas salen de herramientas/itadori_juego_arte.py. La forma Sukuna y Goyo tienen su propio dibujo. */

for (const m in ITA_MOVS) {
  const M = ITA_MOVS[m];
  registraArte('ita-m-' + m, M.n, M.filas, false);
}
registraArte('ita-fuego', 4, 1, false);
registraArte('ita-aura', 3, 1, false);
registraArte('ita-polvo', 4, 1, true);       // polvo de la embestida
registraArte('ita-estela-esq', 2, 1, false);
registraArte('ita-estela-emb', 2, 1, false);

const ITA = { paso: 46 / 8, herido: 0.18, caidaCuadro: 0.13 };
const esItadoriNuevo = () => !esGoyo() && !aspectoForma();
const itaElige = (lista, k) => lista[Math.max(0, Math.min(lista.length - 1, Math.floor(k * lista.length + 1e-6)))];
const itaMira = (dx, antes) => (Math.abs(dx) >= 0.15 ? (dx > 0 ? 1 : -1) : antes);

// Paso por distancia y vista de espaldas (misma regla que goyoAnda).
function itaAnda() {
  if (!J.ita) J.ita = { t: J.t, dist: 0, paso: 0, espalda: false, caida: null };
  const g = J.ita, h = J.heroe, dt = Math.max(0, Math.min(0.1, J.t - g.t));
  g.t = J.t;
  if (!h.moviendo) { g.dist = 0; g.paso = 0; return g; }
  g.dist += Math.hypot(h.vx, h.vy) * dt;
  while (g.dist >= ITA.paso) { g.dist -= ITA.paso; g.paso = (g.paso + 1) % ITA_MOVS.camina.n; }
  const ax = Math.abs(h.vx), ay = -h.vy;                     // margen para que no parpadee en diagonales
  if (ay > ax * 1.15) g.espalda = true; else if (ay < ax * 0.85) g.espalda = false;
  return g;
}

// La habilidad en curso: cuadro según el avance real de cada fase.
function itaHabilidad(hab) {
  const def = HABILIDADES[hab.id], h = J.heroe, pre = hab.fase === 0;
  const k = hab.t / (pre ? def.prepara : def.pose);
  let mira = itaMira(hab.dx, h.mira);
  const r = (mov, lista) => ({ mov, i: itaElige(lista, k), mira });
  switch (hab.id) {
    case 'divergente': case 'blackflash': {
      const negro = hab.id === 'blackflash' || hab.modo === 'seguro' || !!(hab.int && hab.int.armado);
      return r(negro ? 'blackflash' : 'divergente', pre ? [0, 1] : [2, 3, 4, 5]);
    }
    case 'sismico': return r('sismico', pre ? [0, 1, 2] : [3, 4, 5]);
    case 'escombros': return r('escombros', pre ? [0, 1, 2, 3] : [4, 5]);
    case 'sangre': return r('sangre', pre ? [0, 1] : [2, 3, 4]);
    case 'agarre': return r('agarre', pre ? [0, 1, 2, 3] : [4, 4, 5]);      // el monstruo sale volando al empezar la pose: ahí va el brazo estirado
    case 'barrido': {
      if (hab.b) mira = hab.b.mira;
      if (pre) return { mov: 'barrido', i: 0, mira };
      const n = Math.round(def.pose / BAR.giro) * 6, j = Math.floor(k * (n + 1) + 1e-6);
      return { mov: 'barrido', i: j < n ? 1 + (j % 3) : 4, mira };
    }
    case 'embestida': {
      const e = hab.e;
      if (!e) return { mov: 'embestida', i: 0, mira };
      if (e.fase === 'remate') return { mov: 'embestida', i: 4, mira: e.mira };
      return { mov: 'embestida', i: 1 + (Math.floor(hab.t / EMB.tCuadro) % 3), mira: e.miraLeg };
    }
    case 'rafaga': return { mov: 'rafaga', i: pre ? 0 : Math.floor(hab.t / RAF.tCuadro) % 6, mira };
    case 'patada': {
      const p = hab.p;
      if (!p) return { mov: 'manji', i: 0, mira };
      let i = 5;
      if (p.tramo === 0) i = itaManjiAire(hab.t / p.T);
      else if (p.tramo === 1) i = itaElige([1, 2, 3], (hab.t - p.T) / p.reb.T);
      return { mov: 'manji', i, mira: p.mira, oy: -Math.round(p.alturaAct) };
    }
  }
  return null;
}
// Salto de la Manji: prepara 0 · aire 1,2,3 · cae 4.
const itaManjiAire = (k) => (k < 0.15 ? 0 : k < 0.85 ? itaElige([1, 2, 3], (k - 0.15) / 0.7) : 4);

// Qué se pinta ahora: { mov, i, fila, mira, oy }.
function itaEstado() {
  const h = J.heroe, a = J.arma, g = itaAnda();
  if (h.vida <= 0) {                                        // la partida ya está congelada: va con el reloj real
    if (g.caida === null) g.caida = performance.now();
    return { mov: 'caida', i: Math.min(ITA_MOVS.caida.n - 1, Math.floor((performance.now() - g.caida) / 1000 / ITA.caidaCuadro)), mira: h.mira, fila: 0, oy: 0 };
  }
  g.caida = null;
  const m = a.manji, alto = m ? -Math.round(m.alt) : 0;
  let s = J.hab ? itaHabilidad(J.hab) : null;
  if (!s && m) s = { mov: 'manji', i: m.t < COMBO.manjiAire ? itaManjiAire(m.t / COMBO.manjiAire) : 5, mira: m.mira };
  if (!s && J.apRapida) s = { mov: 'manos', i: Math.floor(J.t * 1000 / ITA_MOVS.manos.ms) % 2, mira: h.mira };
  if (!s && h.esqT > 0) s = { mov: 'esquiva', i: itaElige([0, 1, 2], 1 - h.esqT / ESQ.dur), mira: h.esqMira };
  if (!s && a.pose >= 0 && a.pose <= 3) {
    const t = a.durPose - a.tPose, fila = h.moviendo ? g.paso : 8, mira = itaMira(a.dx, h.mira);
    if (a.pose === 2) s = { mov: 'golpe3', i: a.prepara > 0.07 * a.ritmo ? 0 : 1, fila, mira };
    else if (a.pose === 3) s = { mov: 'golpe3', i: 2 + Math.min(2, Math.floor(t / 0.06)), fila, mira };
    else s = { mov: a.pose === 0 ? 'golpe1' : 'golpe2', i: t < 0.045 ? 1 : t < 0.09 ? 2 : 3, fila, mira };
  }
  if (!s && h.inv > 0.6 - ITA.herido) s = { mov: 'herido', i: itaElige([0, 1], (0.6 - h.inv) / ITA.herido), mira: h.mira };
  if (!s) {
    const mov = (h.moviendo ? 'camina' : 'quieto') + (g.espalda ? '-espalda' : ''), M = ITA_MOVS[mov];
    s = { mov, i: h.moviendo ? g.paso % M.n : Math.floor(J.t * 1000 / M.ms) % M.n, mira: h.mira };
  }
  if (s.fila === undefined) s.fila = 0;
  if (s.oy === undefined) s.oy = alto;
  return s;
}

// Un cuadro de una hoja con los pies en (hx, hy).
function itaDibuja(nombre, k, mira, hx, hy, blanco) {
  const H = ITA_HOJA, cu = ARTE[nombre].cuad[k];
  const x = hx - (mira > 0 ? H.cx : H.w - 1 - H.cx), y = hy - H.piso;
  ctx.drawImage(mira > 0 ? (blanco ? cu.derB : cu.der) : (blanco ? cu.izqB : cu.izq), x, y);
  return { im: mira > 0 ? cu.der : cu.izq, x, y };
}

// Fuego de la evolución (puños y pie que patea) o energía del Puño divergente.
function itaLlamas(s, hx, hy) {
  const aura = s.mov === 'divergente' && s.i <= 4;
  if (!aura && !(J.arma.evo && J.heroe.esqT <= 0)) return;
  const M = ITA_MOVS[s.mov];
  let puntos = aura ? ['mcerca'] : ['mcerca', 'mlejos'];
  if (!aura && s.mov === 'barrido' && s.i >= 1 && s.i <= 3) puntos = puntos.concat(s.i === 2 ? 'pieC' : 'pieL');
  if (!aura && s.mov === 'manji' && (s.i === 3 || s.i === 4)) puntos = puntos.concat('pieL');
  const H = ITA_HOJA, sp = ARTE[aura ? 'ita-aura' : 'ita-fuego'];
  const cu = sp.cuad[Math.floor(J.t / (aura ? 0.05 : 0.08)) % sp.n], im = s.mira > 0 ? cu.der : cu.izq;
  for (const k of puntos) {
    const p = M.filas > 1 ? M[k][s.fila][s.i] : M[k][s.i];
    if (p) ctx.drawImage(im, hx + s.mira * p[0] - H.fcx, hy + p[1] - H.fcy);
  }
}

function pintaItadori(hx, hy) {
  const h = J.heroe, s = itaEstado(), M = ITA_MOVS[s.mov], vivo = h.vida > 0;
  const blanco = vivo && h.inv > 0 && (h.inv > 0.6 - GOLPE_FX.blanco || Math.floor(h.inv / 0.07) % 2 === 1);
  if (vivo && h.inv > 0.6 - GOLPE_FX.empuje) { hx += Math.round((h.golpeUx || 0) * GOLPE_FX.px); hy += Math.round((h.golpeUy || 0) * GOLPE_FX.px); }
  hy += s.oy;
  const espalda = M.espalda[s.i] === 1;
  if (espalda) itaLlamas(s, hx, hy);
  const d = itaDibuja('ita-m-' + s.mov, s.fila * M.n + s.i, s.mira, hx, hy, blanco);
  dfxHeroe(d.im, d.x, d.y, blanco);
  if (!espalda) itaLlamas(s, hx, hy);
}
