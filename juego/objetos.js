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
const OBJ_ARCHIVOS = ['objeto-onigiri', 'objeto-bento', 'objeto-ramen', 'objeto-iman'];   // 3b: reloj, talisman, dedo
for (const k in ROMPIBLES) CUADROS['rompible-' + k] = 2;
// Los PNG de esta entrega son opcionales: arranque.js los carga sin que un faltante rompa el juego.
const ARTE_OPCIONAL = ROMP_ARCHIVOS.concat(OBJ_ARCHIVOS);
for (const n of ARTE_OPCIONAL) SIN_ESPEJO.add(n);   // se dibujan tal cual, sin espejo

const ROMP = { primera: 25, cada: [30, 45], maximo: 3, cerca: 110, lejos: 140, desaparece: 400, quedaRoto: 2, parpadeo: 0.5, margen: 8 };
const OBJ = { maximo: 8, radioRecoger: 10, salto: 0.25, vidaBaja: 0.4 };

// ---------- tabla de objetos ----------
// peso: probabilidad relativa. comida: curas (duplican peso con vida baja). activo: false = aún no programado (lote 3b).
// recoge(h) devuelve true si se consumió. Los de 3b quedan aquí con activo: false y su función se agrega en ese lote.
const OBJETOS = {
  onigiri:  { peso: 30, activo: true, comida: true, cura: 0.20, color: '#f4efe6', recoge: (h) => curaComida(0.20) },
  iman:     { peso: 22, activo: true, color: '#d84040', recoge: (h) => usaIman() },
  bento:    { peso: 13, activo: true, comida: true, cura: 0.50, color: '#e8a850', recoge: (h) => curaComida(0.50) },
  ramen:    { peso: 7,  activo: true, comida: true, cura: 1.00, color: '#e86a3a', recoge: (h) => curaComida(1.00) },
  reloj:    { peso: 12, activo: false, color: '#fcc03a', recoge: null },    // 3b
  talisman: { peso: 10, activo: false, color: '#fff1b8', recoge: null },    // 3b
  dedo:     { peso: 6,  activo: false, color: '#d62b33', recoge: null },    // 3b
};
const VERDE = '#58d858';

function eligeObjeto() {
  const baja = J.heroe.vida / J.heroe.vidaMax < OBJ.vidaBaja;
  const lista = [];
  let total = 0;
  for (const id in OBJETOS) {
    const o = OBJETOS[id];
    if (!o.activo) continue;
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
  for (const g of J.gemas) g.iman = true;               // vuelan con el código normal de las gemas
  chispa(h.x, h.y - 12, COLOR.oro, 8);
  chispa(h.x, h.y - 12, COLOR.oroClaro, 4);
  return true;
}
// Número «+N» verde sobre el héroe (sale aunque los números de daño estén apagados).
function numeroVerde(n) {
  const h = J.heroe;
  J.numeros.push({ e: null, x: h.x, y: h.y - ARTE.heroe.h - 4, v: '+' + n, t: 0, desvio: 0, oro: false, verde: true });
}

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

function spObjeto(tipo) { return ARTE['objeto-' + tipo]; }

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
    if (sp) ctx.drawImage(sp.cuad[0].der, sx, sy);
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

Object.assign(GANCHOS_PRUEBA, { sueltaObjeto, ponRompible, OBJETOS, ROMPIBLES });
