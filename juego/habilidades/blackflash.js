'use strict';
/* Black Flash: golpe corto que puede volverse destello negro (premio de la marca). Medidas (BF) y sellos (cadena, mayor, recarga). */
registraArte('blackflash', 6, 1);
registraArte('blackflash-normal', 3, 1);
registraArte('boton-blackflash', 2, 1);
registraArte('bf-manga', 1, 1, true);          // rayas de manga de 640x640, una sola imagen sin espejo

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

// Imagen de manga: toda la pantalla en blanco y negro duro, con rayas que apuntan al golpe, mientras el juego está congelado.
CAPAS.encima.push((cx, cy) => {
  const f = J && J.bfFlash;
  if (!f || !(J.pausa > 0)) return;
  const x0 = Math.floor(cx) - 24, y0 = Math.floor(cy) - 24, an = VW + 48, al = VH + 48;
  const capa = (modo, color) => { ctx.globalCompositeOperation = modo; ctx.fillStyle = color; ctx.fillRect(x0, y0, an, al); };
  capa('saturation', '#808080');                         // sin color
  capa('color-dodge', '#8c8c8c');                        // lo claro se va a blanco
  capa('color-burn', '#6e6e6e');                         // lo oscuro se va a negro
  ctx.globalCompositeOperation = 'source-over';
  const sp = ARTE['bf-manga'];
  if (sp) ctx.drawImage(sp.cuad[0].der, Math.round(f.x) - 320, Math.round(f.y) - 320);
});

HABILIDADES.blackflash = {
  nombre: 'Black Flash', texto: 'Paso y golpe corto. Contra marcados sale el destello negro.',
  espera: BF.espera, alcance: BF.alcance, busca: BF.busca, prepara: BF.prepara, pose: BF.pose, poses: [2, 3],
  sellos: SELLOS_BF,
  ejecuta: ejecutaBF,
  avanza: avanzaBF,
  actualiza: actualizaBF,
};
