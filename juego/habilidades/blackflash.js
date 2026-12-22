'use strict';
/* Black Flash: golpe corto que puede volverse destello negro (premio de la marca). Medidas (BF) y sellos (cadena, mayor, recarga). */
registraArte('blackflash', 6, 1);
registraArte('blackflash-normal', 3, 1);
registraArte('boton-blackflash', 2, 1);

const BF = { espera: 6.0, prepara: 0.10, pose: 0.25, alcance: 50, busca: 60, paso: 30, tPaso: 0.08, pegado: 8,
  dano: 30, danoDestello: 150, probabilidad: 0.25, pausa: 0.08, sacude: 0.22, tNormal: 0.04, tDestello: 0.05,
  corre: 12, cerca: 44 };                       // solo dibujo: de cerca, los rayos salen 12 px hacia delante para no tapar al héroe

// Sellos del Black Flash (máximo 2 de los 3).
const SELLOS_BF = {
  cadena: { nombre: 'Cadena', texto: 'Si sale el destello, salta a otro marcado y de ahí a un tercero.',
    alcance: 80, danos: [110, 80], retraso: 0.10 },
  mayor: { nombre: 'Destello mayor', texto: 'El destello pega más fuerte y estalla alrededor.',
    dano: 220, radio: 24, danoEstalla: 40 },
  recarga: { nombre: 'Recarga al acertar', texto: 'Si sale el destello, la recarga baja a la mitad.', espera: 3.0 },
};

const selloBF = (id) => { const hb = J && J.habs.find((x) => x.id === 'blackflash'); return !!hb && hb.sellos.includes(id); };

// Blanco: el marcado más cercano a menos de 60; si no hay marcados, el más cercano.
function blancoBF() {
  const h = J.heroe, ox = h.x, oy = h.y - PECHO;
  let marcado = null, dm = BF.busca, cerca = null, dc = BF.busca;
  for (const e of J.enemigos) {
    if (e.muerto || e.rompible) continue;
    const d = Math.hypot(e.x - ox, centroY(e) - oy) - e.radio;
    if (d > BF.busca) continue;
    if (d < dc) { dc = d; cerca = e; }
    if (e.marca > 0 && d < dm) { dm = d; marcado = e; }
  }
  return marcado || cerca;
}

function ejecutaBF(hab) {
  const h = J.heroe, e = blancoBF();
  hab.bf = { e, paso: 0, hecho: false };
  if (!e) { hab.bf.hecho = true; const hb = J.habs.find((x) => x.id === 'blackflash'); if (hb) hb.espera = Math.min(hb.espera, 0.5); return; }
  const vx = e.x - h.x, vy = centroY(e) - (h.y - PECHO), d = Math.hypot(vx, vy) || 1;
  hab.dx = vx / d; hab.dy = vy / d;
  hab.bf.paso = Math.min(BF.paso, Math.max(0, d - e.radio - BF.pegado));
}

// Dibujo de los rayos: de cerca salen un poco hacia delante y detrás del héroe, para que se vea quién pega.
function rayosBF(x, y) {
  const ax = x - J.heroe.x, ay = y - (J.heroe.y - PECHO), d = Math.hypot(ax, ay), k = d > 0 && d < BF.cerca ? BF.corre / d : 0;
  efecto('blackflash', 0, 6, BF.tDestello, x + ax * k, y + ay * k, { tras: d < BF.cerca });
}

// Un golpe del Black Flash sobre un monstruo (normal o destello). `dano`: daño del destello.
function destelloEn(e, dano, vol) {
  SONIDO.toca('blackflash', { vol: vol === undefined ? 1 : vol });
  const x = e.x, y = centroY(e);
  golpea(e, J.heroe.x < x ? 1 : -1, 0, dano, 40, 0.08, 'blackflash');
  if (!e.muerto) e.marca = 0;
  rayosBF(x, y);
  chispa(x, y, COLOR.rojo, 10);
  chispa(x, y, COLOR.oscuro, 6);
}

function golpeaBF(hab) {
  const h = J.heroe, b = hab.bf, S = SELLOS_BF;
  let e = b.e;
  if (!e || e.muerto) e = blancoBF();
  if (!e) return;
  const vx = e.x - h.x, vy = centroY(e) - (h.y - PECHO), d = Math.hypot(vx, vy) || 1;
  hab.dx = vx / d; hab.dy = vy / d;
  const destello = e.marca > 0 || Math.random() < BF.probabilidad;
  if (!destello) {
    golpea(e, hab.dx, hab.dy, BF.dano, 60, 0.08, 'blackflash');
    SONIDO.toca('golpe', { vol: 0.8 });
    efecto('blackflash-normal', 0, 3, BF.tNormal, e.x, centroY(e));
    vibra(10);
    return;
  }
  const mayor = selloBF('mayor');
  destelloEn(e, mayor ? S.mayor.dano : BF.danoDestello);
  if (mayor) {                                          // estalla alrededor
    for (const o of J.enemigos) {
      if (o === e || o.muerto || Math.hypot(o.x - e.x, centroY(o) - centroY(e)) > S.mayor.radio + o.radio) continue;
      golpea(o, o.x < e.x ? -1 : 1, 0, S.mayor.danoEstalla, 80, 0.08, 'blackflash');
    }
  }
  if (selloBF('cadena')) {                              // salta
    if (!J.bfPend) J.bfPend = [];                       // salta a otros marcados
    let desde = e;
    const tocados = new Set([e]);
    for (let k = 0; k < S.cadena.danos.length; k++) {
      let mejor = null, mejorD = S.cadena.alcance;
      for (const o of J.enemigos) {
        if (o.muerto || tocados.has(o) || !(o.marca > 0)) continue;
        const dd = Math.hypot(o.x - desde.x, centroY(o) - centroY(desde));
        if (dd <= mejorD) { mejorD = dd; mejor = o; }
      }
      if (!mejor) break;
      tocados.add(mejor);
      J.bfPend.push({ e: mejor, t: S.cadena.retraso * (k + 1), dano: S.cadena.danos[k] });
      desde = mejor;
    }
  }
  if (selloBF('recarga')) {
    const hb = J.habs.find((x) => x.id === 'blackflash');
    if (hb) hb.espera = Math.min(hb.espera, S.recarga.espera);
  }
  J.pausa = Math.max(J.pausa, BF.pausa);
  J.sacude = Math.max(J.sacude, BF.sacude);
  J.bfFlash = { x: e.x, y: centroY(e) };
  vibra([30, 20, 30]);
}

function avanzaBF(dt, hab) {
  const b = hab.bf, h = J.heroe;
  if (!b) return;
  if (b.paso > 0 && hab.t < BF.tPaso + 0.0001) {        // paso corto hacia el blanco
    const mover = Math.min(dt, Math.max(0, BF.tPaso - hab.av));
    hab.av += dt;
    h.x += hab.dx * b.paso / BF.tPaso * mover;
    h.y += hab.dy * b.paso / BF.tPaso * mover;
  }
  if (!b.hecho && hab.t >= (b.paso > 0 ? BF.tPaso : 0)) { b.hecho = true; golpeaBF(hab); }
}

function actualizaBF(dt) {
  if (J.bfPend === undefined) J.bfPend = [];
  if (J.bfFlash && !(J.pausa > 0)) J.bfFlash = null;
  for (const p of J.bfPend) {
    p.t -= dt;
    if (p.t > 0) continue;
    if (!p.e.muerto) destelloEn(p.e, p.dano, 0.8);
    else { efecto('blackflash', 0, 6, BF.tDestello, p.e.x, centroY(p.e)); }
    J.sacude = Math.max(J.sacude, 0.12);
  }
  J.bfPend = J.bfPend.filter((p) => p.t > 0);
}

// Estallido de manga: blanco y negro duro SOLO alrededor del puño, mientras el juego está congelado.
// La forma (16 puntas alternadas, radio 19 a 34) sale de la posición del golpe y se calcula una vez por golpe.
function estallidoBF(px, py) {
  let sem = (Math.imul(px, 73856093) ^ Math.imul(py, 19349663)) >>> 0;
  const azar = () => { sem = (Math.imul(sem, 1664525) + 1013904223) >>> 0; return sem / 4294967296; };
  const R = 34, L = R * 2 + 1, giro = azar() * Math.PI * 2, puntas = [];
  for (let i = 0; i < 16; i++) {
    const a = giro + (i + (azar() - 0.5) * 0.5) * Math.PI / 8;
    const r = i % 2 ? 20 + azar() * 3 : 28 + azar() * 6;          // el valle no baja de 19
    puntas.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  // relleno por renglones (centro de cada pixel): bordes duros
  const dentro = new Uint8Array(L * L), tramos = [];
  for (let y = -R; y <= R; y++) {
    const xs = [];
    for (let i = 0; i < 16; i++) {
      const [ax, ay] = puntas[i], [bx, by] = puntas[(i + 1) % 16];
      if ((ay <= y) !== (by <= y)) xs.push(ax + (y - ay) * (bx - ax) / (by - ay));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.ceil(xs[i]), x1 = Math.floor(xs[i + 1]);
      if (x1 < x0) continue;
      tramos.push([x0, y, x1 - x0 + 1]);
      dentro.fill(1, (y + R) * L + x0 + R, (y + R) * L + x1 + R + 1);
    }
  }
  // lado del cuerpo del héroe: ahí no van rayas
  const cuerpo = Math.atan2(J.heroe.y - PECHO - py, J.heroe.x - px);
  const c = document.createElement('canvas');
  c.width = c.height = L;
  const g = c.getContext('2d');
  const punto = (x, y, color) => {
    x = Math.round(x) + R; y = Math.round(y) + R;
    if (x < 0 || y < 0 || x >= L || y >= L || !dentro[y * L + x]) return;
    g.fillStyle = color; g.fillRect(x, y, 1, 1);
  };
  for (let i = 0; i < 26; i++) {                           // rayas de tinta que salen del puño hasta la orilla
    const a = (i + azar() * 0.7) * Math.PI / 13;
    const ini = 11 + azar() * 10, color = i % 2 ? COLOR.blanco : COLOR.oscuro;
    if (Math.cos(a - cuerpo) > 0.35) continue;
    const ux = Math.cos(a), uy = Math.sin(a);
    for (let r = ini; r <= R; r++) {
      punto(ux * r, uy * r, color);
      if (r > ini + 8) punto(ux * r - uy, uy * r + ux, color);       // más gruesa hacia fuera
    }
  }
  // orilla: 1 px rojo por fuera y 1 px negro por dentro
  const es = (m, x, y) => x >= 0 && y >= 0 && x < L && y < L && m[y * L + x];
  const borde = (m, color) => {
    const queda = m.slice();
    g.fillStyle = color;
    for (let y = 0; y < L; y++) {
      for (let x = 0; x < L; x++) {
        if (!m[y * L + x] || (es(m, x - 1, y) && es(m, x + 1, y) && es(m, x, y - 1) && es(m, x, y + 1))) continue;
        g.fillRect(x, y, 1, 1);
        queda[y * L + x] = 0;
      }
    }
    return queda;
  };
  borde(borde(dentro, COLOR.rojo), COLOR.oscuro);
  return { R, tramos, tinta: c };
}

CAPAS.encima.push(() => {
  const f = J && J.bfFlash;
  if (!f || !(J.pausa > 0)) return;
  const px = Math.round(f.x), py = Math.round(f.y);
  const e = f.forma || (f.forma = estallidoBF(px, py)), lado = e.R * 2 + 1;
  ctx.save();
  ctx.beginPath();
  for (const [x, y, an] of e.tramos) ctx.rect(px + x, py + y, an, 1);
  ctx.clip();
  const capa = (modo, color) => { ctx.globalCompositeOperation = modo; ctx.fillStyle = color; ctx.fillRect(px - e.R, py - e.R, lado, lado); };
  capa('saturation', '#808080');                         // sin color
  capa('color-dodge', '#8c8c8c');                        // lo claro se va a blanco
  capa('color-burn', '#6e6e6e');                         // lo oscuro se va a negro
  ctx.restore();                                         // vuelve el modo normal y se quita el recorte
  ctx.drawImage(e.tinta, px - e.R, py - e.R);
  // Itadori se vuelve a pintar a color encima: que el estallido no lo tape
  if (esItadoriNuevo()) pintaItadori(Math.round(J.heroe.x), Math.round(J.heroe.y));
});

HABILIDADES.blackflash = {
  nombre: 'Black Flash', texto: 'Paso y golpe corto. Contra marcados sale el destello negro.',
  espera: BF.espera, alcance: BF.alcance, busca: BF.busca, prepara: BF.prepara, pose: BF.pose, poses: [2, 3],
  sellos: SELLOS_BF,
  ejecuta: ejecutaBF,
  avanza: avanzaBF,
  actualiza: actualizaBF,
};
