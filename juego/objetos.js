'use strict';
/* Cosas de la calle que se rompen y objetos que sueltan (entrega 3).
   Los rompibles viven en J.enemigos con la marca `rompible: true` (vida 1) para que cualquier golpe del héroe los alcance
   por el mismo camino que a los monstruos; lastima() los rompe antes de contar nada (ver reglas.js) y paso() no los mueve.
   Al romperse salen de J.enemigos (muerto) y quedan como J.rotos solo para dibujarse. Objetos: tabla OBJETOS abajo. */

// ---------- dibujos (si falta el PNG se pinta un rectángulo de color) ----------
const ROMPIBLES = {
  maquina: { w: 16, h: 26, radio: 7, color: '#b8f4ff', trozos: ['#d84040', '#b8f4ff', '#e8e4dc'] },
  bote:    { w: 12, h: 16, radio: 5, color: '#5a8a5a', trozos: ['#5a8a5a', '#8fb88f', '#e8e4dc'] },
  cajas:   { w: 16, h: 14, radio: 7, color: '#b07a48', trozos: ['#b07a48', '#d8a868', '#7a5030'] },
  farol:   { w: 10, h: 16, radio: 4, color: '#e04030', trozos: ['#e04030', '#ffd860', '#5a2a20'] },
};
const ROMP_ARCHIVOS = ['rompible-maquina', 'rompible-bote', 'rompible-cajas', 'rompible-farol'];
const OBJ_ARCHIVOS = ['objeto-onigiri', 'objeto-bento', 'objeto-ramen', 'objeto-iman', 'objeto-reloj', 'objeto-talisman', 'objeto-dedo'];
for (const k in ROMPIBLES) CUADROS['rompible-' + k] = 2;
// Los PNG de esta entrega son opcionales: arranque.js los carga sin que un faltante rompa el juego.
const ARTE_OPCIONAL = ROMP_ARCHIVOS.concat(OBJ_ARCHIVOS);
for (const n of ARTE_OPCIONAL) SIN_ESPEJO.add(n);   // se dibujan tal cual, sin espejo

const ROMP = { primera: 25, cada: [30, 45], maximo: 3, cerca: 110, lejos: 140, desaparece: 400, quedaRoto: 2, parpadeo: 0.5, margen: 8 };
const OBJ = { maximo: 8, radioRecoger: 10, salto: 0.25, vidaBaja: 0.4 };

// ---------- tabla de objetos ----------
// disponible(): si existe, el objeto solo se sortea cuando devuelve true.
// peso: probabilidad relativa. comida: curas (duplican peso con vida baja). activo: false = aún no programado (lote 3b).
// recoge(h) devuelve true si se consumió. Los de 3b quedan aquí con activo: false y su función se agrega en ese lote.
const OBJETOS = {
  onigiri:  { peso: 30, activo: true, comida: true, cura: 0.20, color: '#f4efe6', recoge: (h) => curaComida(0.20) },
  iman:     { peso: 22, activo: true, color: '#d84040', recoge: (h) => usaIman() },
  bento:    { peso: 13, activo: true, comida: true, cura: 0.50, color: '#e8a850', recoge: (h) => curaComida(0.50) },
  ramen:    { peso: 7,  activo: true, comida: true, cura: 1.00, color: '#e86a3a', recoge: (h) => curaComida(1.00) },
  reloj:    { peso: 12, activo: true, color: '#8fa8c8', recoge: (h) => usaReloj() },
  talisman: { peso: 10, activo: true, color: '#fff1b8', recoge: (h) => usaTalisman() },
  esfera:   { peso: 6,  activo: true, color: '#9a6ad6', recoge: (h) => usaEsfera(), disponible: () => dedoUtil() },   // Esfera de energía maldita: llena la ulti
  dedo:     { peso: 0,  activo: false, color: '#d62b33', recoge: (h) => darDedo() },                                    // dedo de verdad: solo lo suelta el jefe del minuto 10
};
const VERDE = '#58d858';

function eligeObjeto() {
  const baja = J.heroe.vida / J.heroe.vidaMax < OBJ.vidaBaja;
  const lista = [];
  let total = 0;
  for (const id in OBJETOS) {
    const o = OBJETOS[id];
    if (!o.activo || (o.disponible && !o.disponible())) continue;
    const p = o.peso * (o.comida && baja ? 2 : 1);
    lista.push([id, p]);
    total += p;
  }
  let r = Math.random() * total;
  for (const [id, p] of lista) { r -= p; if (r <= 0) return id; }
  return lista[0][0];
}

// ---------- efectos de objeto ----------
function curaComida(frac) {
  const h = J.heroe, cura = h.vidaMax * frac, real = Math.min(cura, h.vidaMax - h.vida);
  if (real < 0.5 && !J.prueba) return false;            // vida llena: se queda en el suelo (en el modo prueba sí se come)
  h.vida = Math.min(h.vidaMax, h.vida + cura);
  numeroVerde(Math.round(real < 0.5 ? cura : real));
  chispa(h.x, h.y - 12, VERDE, 8);
  chispa(h.x, h.y - 12, '#b8f4b8', 4);
  SONIDO.toca('comer');
  return true;
}
function usaIman() {
  const h = J.heroe;
  for (const g of J.gemas) g.iman = true;
  for (const m of J.botin) if (m.tipo !== 'mov') m.iman = true;               // vuelan con el código normal de las gemas
  chispa(h.x, h.y - 12, COLOR.oro, 8);
  chispa(h.x, h.y - 12, COLOR.oroClaro, 4);
  return true;
}
// Número «+N» verde sobre el héroe (sale aunque los números de daño estén apagados).
function numeroVerde(n) {
  const h = J.heroe;
  J.numeros.push({ e: null, x: h.x, y: h.y - ARTE.heroe.h - 4 - (esGoyo() ? 14 : esItadoriNuevo() ? 12 : 0), v: '+' + n, t: 0, desvio: 0, oro: false, verde: true });
}

// ---------- efectos de la entrega 3b: reloj, talismán, dedo de Sukuna ----------
const RELOJ = { dura: 6, jefe: 3 };
const TALIS = { dura: 0.6, elite: 0.4, jefe: 0.1 };
const DEDO = { aura: 0.6, texto: 1.2 };
const ELITE = { desde: 120, cada: 60, vida: 10, empuje: 0.3 };
const fx = () => J.fx || (J.fx = { congFin: 0, talis: null, dedoT: 0, textoT: 0, eliteSig: ELITE.desde });

// Reloj: congela. congHasta = hasta qué segundo de partida (J.t) está helado ese monstruo.
function usaReloj() {
  const F = fx(), h = J.heroe;
  F.congFin = J.t + RELOJ.dura;
  for (const e of J.enemigos) {
    if (e.rompible) continue;
    e.congInit = true;
    e.congHasta = J.t + (e.jefe ? RELOJ.jefe : RELOJ.dura);
  }
  SONIDO.toca('reloj');
  chispa(h.x, h.y - 12, '#8fa8c8', 8);
  chispa(h.x, h.y - 12, '#e8f0fa', 4);
  return true;
}
// Un monstruo que aparece con un reloj activo nace congelado por lo que queda (llamado desde paso en reglas.js).
function iniciaCongelado(e) {
  e.congInit = true;
  const F = J.fx;
  if (!F || F.congFin <= J.t) return;
  e.congHasta = e.jefe ? Math.min(F.congFin, J.t + RELOJ.jefe) : F.congFin;
}

// Talismán: onda dorada. Al alcanzar a cada monstruo lo mata o lo lastima según su clase.
function usaTalisman() {
  const h = J.heroe;
  fx().talis = { t: 0, x: h.x, y: h.y - 12, max: Math.hypot(VW, VH) };
  SONIDO.toca('explosion');
  vibra(20);
  return true;
}
const TALIS_ELIPSE = 0.75;                                // la onda es más baja que ancha (vista de la calle)
function actualizaTalisman(dt) {
  const T = J.fx && J.fx.talis;
  if (!T) return;
  T.t += dt;
  const r = Math.min(1, T.t / TALIS.dura) * T.max;
  for (const e of J.enemigos) {
    if (e.muerto || e.talisT === T) continue;
    const dx = e.x - T.x, dy = (centroY(e) - T.y) / TALIS_ELIPSE;
    if (Math.hypot(dx, dy) > r) continue;
    e.talisT = T;
    if (e.rompible) { rompe(e); continue; }
    if (e.jefe) lastima(e, e.vidaMax * TALIS.jefe, 'talisman');
    else if (e.elite) lastima(e, e.vidaMax * TALIS.elite, 'talisman');
    else lastima(e, e.vida + 1, 'talisman');
    chispa(e.x, centroY(e), COLOR.oro, 3);
  }
  if (T.t >= TALIS.dura + 0.1) J.fx.talis = null;
}

// Dedo de Sukuna: llena la ulti. No sirve con la ulti llena ni en la forma.
function dedoUtil() {
  const F = J.forma;
  return J.ulti !== undefined ? J.ulti < FORMA.ulti && (!F || F.fase === 'no') : true;
}
function usaEsfera() {
  const h = J.heroe;
  if (!dedoUtil() && !J.prueba) return false;
  if (dedoUtil()) { fz(); J.ulti = FORMA.ulti; }
  const F = fx();
  F.dedoT = DEDO.aura;
  F.textoT = DEDO.texto;
  chispa(h.x, h.y - 12, '#d62b33', 10);
  chispa(h.x, h.y - 12, '#ff7a80', 4);
  return true;
}

// ---------- monstruos élite ----------
function tipoFuerte() {
  let mejor = 'masa', v = -1;
  for (const n in TIPOS) if (J.t >= TIPOS[n].desde && TIPOS[n].vida > v) { v = TIPOS[n].vida; mejor = n; }
  return mejor;
}
function ponElite() {
  if (!J) return null;
  const e = creaEnemigo(J.prueba ? 'bestia' : tipoFuerte(), true);
  if (J.prueba) { e.x = J.heroe.x + 50; e.y = J.heroe.y + 10; }     // en el modo prueba sale a la vista
  return e;
}
AL_MORIR.push((e) => {
  if (!e.elite) return;
  sueltaObjeto(null, e.x, e.y - 6);                      // siempre un objeto; la gema grande la deja lastima() con su xp
  chispa(e.x, centroY(e), COLOR.oro, 8);
  chispa(e.x, centroY(e), COLOR.oroClaro, 4);
});

// Siluetas (dorada / teñida de frío) hechas una vez por dibujo y guardadas.
const CACHE_SIL = new WeakMap();
function silueta(im, color, mezcla) {
  let m = CACHE_SIL.get(im);
  if (!m) CACHE_SIL.set(im, (m = {}));
  const k = color + (mezcla || '');
  if (m[k]) return m[k];
  const c = document.createElement('canvas');
  c.width = im.width; c.height = im.height;
  const x = c.getContext('2d');
  x.drawImage(im, 0, 0);
  x.globalCompositeOperation = mezcla ? 'source-atop' : 'source-in';
  if (mezcla) x.globalAlpha = 0.5;
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return (m[k] = c);
}
// Pinta un monstruo: normal, helado (teñido) y/o élite (contorno dorado que late).
function pintaMonstruo(e, im, x, y) {
  if (e.elite) {
    const oro = silueta(im, Math.floor(J.t / 0.25) % 2 ? '#ffe9a0' : '#fcc03a');
    ctx.drawImage(oro, x - 1, y); ctx.drawImage(oro, x + 1, y); ctx.drawImage(oro, x, y - 1); ctx.drawImage(oro, x, y + 1);
  }
  if (e.congHasta > J.t && e.golpe <= 0) im = e.gvPara > J.t ? silueta(im, '#6a7cf0', 'vacio') : silueta(im, '#8fa8c8', 'frio');
  ctx.drawImage(im, x, y);
}
CAPAS.encima.push(() => {
  if (!J) return;
  for (const e of J.enemigos) {
    if (!e.elite || e.muerto || e.px === undefined) continue;
    const brinco = e.sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2;
    const x = e.px - 7, y = e.py - e.sp.h + 1 - brinco - 5, f = Math.max(0, Math.min(1, e.vida / e.vidaMax));
    ctx.fillStyle = COLOR.oscuro;
    ctx.fillRect(x - 1, y - 1, 16, 4);
    ctx.fillStyle = '#58281c';
    ctx.fillRect(x, y, 14, 2);
    ctx.fillStyle = COLOR.rojo;
    ctx.fillRect(x, y, Math.max(1, Math.round(14 * f)), 2);
  }
});

function actualizaElite() {
  const F = fx();
  if (J.prueba || J.t < F.eliteSig) return;
  F.eliteSig += ELITE.cada;
  ponElite();
}

// ---------- dibujo del talismán, el dedo y el reloj ----------
const GLIFOS = { S: '111100111001111', U: '101101101101111', L: '100100100100111', T: '111010010010010', I: '111010010010111', A: '010101111101101',
  '!': '010010010000010', '¡': '010000010010010', ' ': '000000000000000' };
function pintaTexto(txt, cx, y, esc, color) {
  const ancho = txt.length * 4 * esc - esc;
  let x = Math.round(cx - ancho / 2);
  const pasa = (dx, dy, col) => {
    ctx.fillStyle = col;
    let px = x;
    for (const ch of txt) {
      const g = GLIFOS[ch] || GLIFOS[' '];
      for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(px + dx + (i % 3) * esc, y + dy + Math.floor(i / 3) * esc, esc, esc);
      px += 4 * esc;
    }
  };
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [-1, -1], [1, -1]]) pasa(dx, dy, COLOR.oscuro);
  pasa(0, esc, '#a01d2b');
  pasa(0, 0, color);
}
const hashN = (i) => ((Math.imul(i + 1, 2654435761) >>> 0) % 1000) / 1000;

CAPAS.encima.push(() => {
  if (!J || !J.fx) return;
  const F = J.fx, h = J.heroe;
  const T = F.talis;
  if (T && T.t < TALIS.dura) {                           // aro de papeles dorados (solo dibujo; el daño usa T.max)
    const k = T.t / TALIS.dura, u = 1 - k, r = 300 * (1 - u * u * u);
    const al = Math.min(1, (TALIS.dura - T.t) / 0.15);
    if (r >= 3 && al > 0) {
      ctx.globalAlpha = al;
      const paso = 0.8 / r;
      for (let q = 0; q < 2; q++) {                      // aro claro y, justo por dentro, aro dorado
        const rr = r - q;
        ctx.fillStyle = q ? '#ffd860' : '#fff1b8';
        let ux = -9999, uy = -9999;
        for (let ang = 0; ang < 6.2832; ang += paso) {
          const px = Math.round(T.x + Math.cos(ang) * rr), py = Math.round(T.y + Math.sin(ang) * rr * TALIS_ELIPSE);
          if (px < 0 || px >= VW || py < 0 || py >= VH || (px === ux && py === uy)) continue;
          ux = px; uy = py;
          ctx.fillRect(px, py, 1, 1);
        }
      }
      const sal = Math.floor(J.t / 0.12);
      for (let i = 0; i < 40; i++) {
        const ang = (i / 40) * 6.2832;
        const bx = Math.floor(hashN(i + sal * 40) * 3) - 1, by = Math.floor(hashN(i * 3 + sal * 17) * 3) - 1;
        const px = Math.round(T.x + Math.cos(ang) * r) + bx, py = Math.round(T.y + Math.sin(ang) * r * TALIS_ELIPSE) + by;
        if (px < -3 || px > VW + 3 || py < -4 || py > VH + 4) continue;
        if (i & 1) {
          ctx.fillStyle = '#ffd860';
          ctx.fillRect(px - 1, py - 1, 2, 3);
        } else {
          ctx.fillStyle = '#f4efe6';
          ctx.fillRect(px - 1, py - 2, 2, 4);
          ctx.fillStyle = '#b0203a';
          ctx.fillRect(px - 1, py - 1, 1, 1);
        }
      }
      ctx.globalAlpha = 1;
    }
  }
  if (F.dedoT > 0) {                                     // aura roja: chispas que suben del héroe y un aro en los pies
    const hx = Math.round(h.x), hy = Math.round(h.y);
    ctx.fillStyle = COLOR.rojo;
    for (let i = 0; i < 10; i++) {
      const u = ((F.dedoT / DEDO.aura) + i * 0.1) % 1, ang = i * 2.4;
      ctx.fillRect(hx + Math.round(Math.cos(ang) * (8 + 4 * u)), hy - 2 - Math.round(u * 26), 1 + (i & 1), 2);
    }
    ctx.strokeStyle = Math.floor(F.dedoT / 0.1) % 2 ? '#ff7a80' : COLOR.rojo;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(hx, hy, 11, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (F.textoT > 0 && !(F.textoT < 0.25 && Math.floor(F.textoT / 0.05) % 2)) {
    const u = 1 - F.textoT / DEDO.texto;
    textoMundo('Esfera maldita', F.textoT, DEDO.texto);
  }
});

// Cuenta atrás del reloj: relojito y segundos, bajo el reloj de partida (arriba al centro).
CAPAS.interfaz.push(() => {
  if (!J || !J.fx || J.fx.congFin <= J.t || J.estado !== 'jugando') return;
  const rest = String(Math.ceil(J.fx.congFin - J.t));
  const w = 9 + 3 + anchoCifras(rest) + 1, x = Math.round((VW - w) / 2), y = 18;
  ctx.fillStyle = COLOR.oscuro;
  ctx.fillRect(x, y + 1, 9, 7); ctx.fillRect(x + 1, y, 7, 9);
  ctx.fillStyle = '#8fa8c8';
  ctx.fillRect(x + 1, y + 2, 7, 5); ctx.fillRect(x + 2, y + 1, 5, 7);
  ctx.fillStyle = COLOR.oscuro;
  ctx.fillRect(x + 4, y + 3, 1, 3); ctx.fillRect(x + 4, y + 5, 2, 1);
  pintaCifras(rest, x + 12, y + 2);
});

// ---------- objetos en el suelo ----------
// Suelta un objeto (tipo dado o elegido de la tabla) saliendo de (x, y) y cayendo cerca.
function sueltaObjeto(tipo, x, y, caeX, caeY) {
  if (!J) return null;
  tipo = tipo || eligeObjeto();
  const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 5;
  const o = { tipo, sx: x, sy: y, x: caeX !== undefined ? caeX : x + Math.cos(a) * r, y: caeY !== undefined ? caeY : y + Math.abs(Math.sin(a)) * r * 0.6 + 2,
    t: 0, fase: Math.random() * 3 };
  J.objetos.push(o);
  if (J.objetos.length > OBJ.maximo) {                  // un 9.º: se va el más lejano del héroe
    let mal = 0, malD = -1;
    J.objetos.forEach((p, i) => { const d = Math.hypot(p.x - J.heroe.x, p.y - J.heroe.y); if (d > malD) { malD = d; mal = i; } });
    J.objetos.splice(mal, 1);
  }
  return o;
}

// ---------- rompibles ----------
function spRompible(kind) {
  const d = ROMPIBLES[kind];
  return ARTE['rompible-' + kind] || { w: d.w, h: d.h, n: 2, cuad: null, falta: true };
}

function enManzana(x, y) {
  const lx = x - Math.floor(x / PASO) * PASO, ly = y - Math.floor(y / PASO) * PASO;
  return lx >= ROMP.margen && lx <= MZ - ROMP.margen && ly >= ROMP.margen && ly <= MZ - ROMP.margen;
}

// Pone un rompible de tipo `kind` (al azar si no se dice) en (x, y).
function ponRompible(kind, x, y) {
  if (!J) return null;
  if (!kind) { const ks = Object.keys(ROMPIBLES); kind = ks[Math.floor(Math.random() * ks.length)]; }
  const d = ROMPIBLES[kind];
  const e = {
    tipo: 'rompible', rompible: true, kind, sp: spRompible(kind), x, y, x0: x, y0: y,
    vida: 1, vidaMax: 1, vel: 0, dano: 0, radio: d.radio, xp: 0,
    mira: 1, golpe: 0, empuje: 0, ex: 0, ey: 0, fase: 0, muerto: false, marca: 0, atur: 0, ang: 0, cuadro: 0,
  };
  J.enemigos.push(e);
  J.rompibles.push(e);
  return e;
}

// Busca un sitio entre 110 y 140 px del héroe, de preferencia en la acera (dentro de una manzana).
function aparecePie() {
  const h = J.heroe;
  let x = h.x, y = h.y;
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2, r = ROMP.cerca + Math.random() * (ROMP.lejos - ROMP.cerca);
    x = Math.round(h.x + Math.cos(a) * r);
    y = Math.round(h.y + Math.sin(a) * r);
    if (enManzana(x, y)) break;
  }
  return [x, y];
}

function rompe(e) {
  if (e.muerto) return;
  e.muerto = true;
  e.vida = 0;
  J.rompibles = J.rompibles.filter((r) => r !== e);
  const d = ROMPIBLES[e.kind], x = Math.round(e.x0), y = Math.round(e.y0);
  J.rotos.push({ roto: true, kind: e.kind, sp: e.sp, x, y, px: x, py: y, t: 0 });
  SONIDO.toca('romper');
  if (e.kind === 'cajas' && Math.random() < BOTIN.caja) sueltaMonton(x, y);   // entrega D: 30 % de monedas
  chispa(x, y - d.h * 0.5, d.trozos[0], 4);
  chispa(x, y - d.h * 0.5, d.trozos[1], 4);
  let n = 5 + Math.floor(Math.random() * 3);
  if (OPC.ligero) n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) {
    J.pedazos.push({ x, y, z: d.h * (0.3 + Math.random() * 0.4), vx: (Math.random() - 0.5) * 70, vy: (Math.random() - 0.5) * 16,
      vz: 70 + Math.random() * 60, t: 0, color: d.trozos[i % 3], suelo: false });
  }
  sueltaObjeto(null, x, y - d.h * 0.4);
}

function actualizaObjetos(dt) {
  const h = J.heroe;
  const F = fx();
  if (F.dedoT > 0) F.dedoT -= dt;
  if (F.textoT > 0) F.textoT -= dt;
  actualizaTalisman(dt);
  actualizaElite();
  // rompibles: aparecen, se quedan quietos y se van si el héroe se aleja
  const R = J.romp;
  if (J.t >= R.sig) {
    R.sig = J.t + ROMP.cada[0] + Math.random() * (ROMP.cada[1] - ROMP.cada[0]);
    if (J.rompibles.length < ROMP.maximo) { const [x, y] = aparecePie(); ponRompible(null, x, y); }
  }
  for (const e of J.rompibles) {
    e.x = e.x0; e.y = e.y0;                             // nada los mueve (empujes, jalones...)
    if (Math.hypot(e.x - h.x, e.y - h.y) > ROMP.desaparece) e.muerto = true;     // sin soltar nada
  }
  J.rompibles = J.rompibles.filter((e) => !e.muerto);
  for (const r of J.rotos) r.t += dt;
  J.rotos = J.rotos.filter((r) => r.t < ROMP.quedaRoto);

  // pedazos que saltan y caen
  for (const p of J.pedazos) {
    p.t += dt;
    if (p.suelo) continue;
    p.vz -= 320 * dt;
    p.z += p.vz * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.z <= 0) { p.z = 0; p.suelo = true; p.t = 0; }
  }
  J.pedazos = J.pedazos.filter((p) => !p.suelo || p.t < 1.0);

  // objetos: salto corto, recoger pasando encima
  for (let i = J.objetos.length - 1; i >= 0; i--) {
    const o = J.objetos[i];
    o.t += dt;
    if (o.t < OBJ.salto) continue;
    if (Math.hypot(o.x - h.x, o.y - h.y) > OBJ.radioRecoger) continue;
    const def = OBJETOS[o.tipo];
    if (def && def.recoge && def.recoge(h)) J.objetos.splice(i, 1);
  }
}

// ---------- dibujo ----------
// Rompible entero o roto (o.roto), anclado por los pies.
function pintaRompible(e) {
  const sp = e.sp, d = ROMPIBLES[e.kind], roto = !!e.roto;
  if (roto && e.t > ROMP.quedaRoto - ROMP.parpadeo && Math.floor(e.t / 0.06) % 2) return;
  const x = e.px - (sp.w >> 1), y = e.py - sp.h + 1;
  if (sp.cuad) { ctx.drawImage(sp.cuad[roto ? 1 : 0].der, x, y); return; }
  ctx.fillStyle = d.color;                              // sustituto: rectángulo de la medida
  if (roto) ctx.fillRect(x, y + (sp.h >> 1), sp.w, sp.h - (sp.h >> 1));
  else ctx.fillRect(x, y, sp.w, sp.h);
}

function spObjeto(tipo) { return ARTE['objeto-' + tipo] || ARTE[tipo]; }

CAPAS.suelo.push(() => {
  if (!J || !J.objetos) return;
  for (const o of J.objetos) {
    const def = OBJETOS[o.tipo];
    let x = Math.round(o.x), y = Math.round(o.y), alto = 0;
    if (o.t < OBJ.salto) {                              // arco corto desde el rompible
      const u = o.t / OBJ.salto;
      x = Math.round(o.sx + (o.x - o.sx) * u);
      y = Math.round(o.sy + (o.y - o.sy) * u - 10 * 4 * u * (1 - u));
    } else alto = [0, 1, 1, 0][Math.floor(((o.t + o.fase) % 1) * 4)];   // flota 1 px, ciclo de 1 s
    const sp = spObjeto(o.tipo), w = sp ? sp.w : 12, h = sp ? sp.h : 12;
    const sx = x - (w >> 1), sy = y - h + 1 - alto;
    if (sp) ctx.drawImage(sp.cuad[o.tipo === 'esfera' ? Math.floor(o.t / 0.12) % sp.n : 0].der, sx, sy);
    else { ctx.fillStyle = def ? def.color : '#fff'; ctx.fillRect(sx, sy, w, h); }
    if (o.t >= OBJ.salto) {                             // brillito blanco de 1 px en una esquina, cada ~1.2 s
      const c = (o.t + o.fase) / 1.2;
      if (c % 1 < 0.1) {
        const k = Math.floor(c) % 4;
        ctx.fillStyle = COLOR.blanco;
        ctx.fillRect(sx + (k & 1 ? w - 1 : 0), sy + (k & 2 ? h - 1 : 0), 1, 1);
      }
    }
  }
});

// Pedazos de 2x2 con gravedad (encima de los personajes mientras vuelan).
CAPAS.encima.push(() => {
  if (!J || !J.pedazos) return;
  for (const p of J.pedazos) {
    if (p.suelo && p.t > 0.7 && Math.floor(p.t / 0.06) % 2) continue;
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y - p.z) - 2, 2, 2);
  }
});

Object.assign(GANCHOS_PRUEBA, { sueltaObjeto, ponRompible, OBJETOS, ROMPIBLES, ponElite });
