'use strict';
/* Goyo en liso: cuerpo por articulaciones. Origen = suelo entre los pies, y hacia arriba es negativo, mide unas 56 unidades. Mira a la derecha. */
const GO = {};
GO.c = { ropa: '#2b2960', ropaS: '#100e24', ropaL: '#7a68d8', piel: '#ffdcc6', pielS: '#c87f8c', pelo: '#f7f8ff', peloS: '#a7b4ea', peloSS: '#6b78c4', banda: '#15131f', bandaL: '#5a5796', suela: '#0c0b14' };

// Posturas. A = brazo de cerca (izquierda de la imagen), B = brazo del fondo (derecha). Manos medidas desde el suelo.
GO.base = { px: 0, py: 0, tor: 0, cab: 0, ax: -6.6, ay: -22.4, bx: 6.6, by: -22.8, ca: 1, cb: -1, fax: -3.4, fay: 0, faa: 0, fbx: 3.6, fby: -0.8, fba: 0, capa: 0, pelo: 0, hom: 0, ma: 0, mb: 0, giroA: 0, giroB: 0 };
GO.pose = (o) => Object.assign({}, GO.base, o);
GO.poses = {
  quieto: GO.pose({}),
  // Azul: brazo del fondo ofrece la palma; el otro sigue en el bolsillo
  azulPrep: GO.pose({ tor: -0.10, cab: -0.05, bx: 10, by: -29, mb: 1, cb: -1, giroB: -0.2, py: 1.0, fax: -4.6, fbx: 4.6 }),
  azul: GO.pose({ tor: 0.05, cab: 0.03, bx: 21, by: -41.5, mb: 1, cb: 1, giroB: 0.1, fax: -5.4, fbx: 5.4, py: 0.8 }),
  azulCierra: GO.pose({ tor: -0.05, cab: 0.05, bx: 19.6, by: -40.5, mb: 2, cb: 1, giroB: 0.1, fax: -5.6, fbx: 5.6, py: 1.4 }),
  // Rojo: brazo recto y dedo que apunta
  rojoPrep: GO.pose({ tor: -0.14, cab: -0.02, bx: 9, by: -36, mb: 3, cb: -1, giroB: -0.35, fax: -5.8, fbx: 5, py: 1.6 }),
  rojo: GO.pose({ tor: 0.09, cab: 0.02, bx: 23, by: -37.5, mb: 3, cb: 1, giroB: 0, fax: -7.4, fbx: 6.8, py: 2.2 }),
  rojoGolpe: GO.pose({ tor: -0.10, cab: -0.08, bx: 17.5, by: -43, mb: 3, cb: 1, giroB: -0.1, fax: -7.6, fbx: 6.2, py: 1.8 }),
  // Púrpura: las dos manos abiertas, luego juntas frente al pecho, luego el disparo
  dos: GO.pose({ tor: 0, cab: -0.04, ax: -20, ay: -40, bx: 20, by: -40.5, ca: -1, cb: 1, ma: 1, mb: 1, giroA: 0.1, giroB: -0.1, fax: -6.4, fbx: 6.4, py: 1.6 }),
  junta: GO.pose({ tor: 0.03, cab: 0.07, ax: 3.2, ay: -30.5, bx: 12.5, by: -33.4, ca: 1, cb: 1, ma: 1, mb: 1, giroA: 0.2, giroB: -0.5, fax: -6.6, fbx: 6.6, py: 2 }),
  suelta: GO.pose({ tor: 0.12, cab: 0.08, bx: 21, by: -29.5, mb: 1, cb: 1, giroB: -0.15, fax: -8.4, fbx: 7.8, py: 3.2 }),
};
GO.mezcla = (a, b, k) => { const r = {}; for (const q in a) r[q] = (q === 'ma' || q === 'mb' || q === 'ca' || q === 'cb') ? (k < 0.45 ? a[q] : b[q]) : L.mez(a[q], b[q], k); return r; };

// Caminar: f va de 0 a 1 por ciclo completo (dos pasos). Manos en los bolsillos, hombros sueltos.
GO.camina = (f) => {
  const pie = (u) => { u = ((u % 1) + 1) % 1; const Z = 7.6;
    if (u < 0.56) { const k = u / 0.56; return [L.mez(Z, -Z, k), 0, k < 0.14 ? L.mez(-0.42, 0, k / 0.14) : k > 0.66 ? L.mez(0, 0.75, (k - 0.66) / 0.34) : 0]; }
    const k = (u - 0.56) / 0.44, s = L.sua(k); return [L.mez(-Z, Z, s), -Math.sin(k * Math.PI) * 4.4 - (1 - k) * 1.1 * Math.sin(k * 3.14), L.mez(0.95, -0.42, s)]; };
  const a = pie(f), b = pie(f + 0.5), w = Math.sin(f * L.TAU), w2 = Math.cos(f * 2 * L.TAU);
  return GO.pose({ px: 0, py: 0.75 + w2 * 0.7, tor: 0.055 + 0.018 * w2, cab: -0.03 - 0.03 * Math.cos(f * 2 * L.TAU - 0.9), hom: w * 0.9,
    fax: a[0] * 0.92 - 0.8, fay: a[1], faa: a[2], fbx: b[0] * 0.92 + 1.2, fby: b[1] - 0.8, fba: b[2],
    ax: -6.9 - w * 0.7, ay: -22.2 + w2 * 0.6, bx: 6.6 - w * 0.6, by: -22.6 + w2 * 0.6, capa: -Math.sin(f * 2 * L.TAU - 0.6) * 0.8 - 0.9, pelo: -0.7 + Math.cos(f * 2 * L.TAU - 1.6) * 0.7 });
};

// Manos chicas: 0 bolsillo, 1 abierta (palma arriba), 2 puño, 3 dedo que apunta. Origen = muñeca, apunta a +x.
GO.mano = (x, tipo, c, linea) => {
  if (!tipo) return null;
  const f = {
    1: [[-0.6, -1.3], [1.6, -1.7], [3.4, -3.3, 1], [4.0, -2.9], [3.3, -1.3], [5.7, -1.5], [5.9, -0.8], [5.7, 0.1], [5.0, 0.9], [2.6, 1.6], [-0.6, 1.3]],
    2: [[-0.6, -1.3], [1.2, -1.9], [3.4, -1.9], [4.1, -0.6], [3.9, 1.1], [2.6, 1.9], [0.8, 1.7], [-0.6, 1.3]],
    3: [[-0.6, -1.3], [1.2, -1.9], [3.0, -1.75], [6.6, -1.35], [7.1, -0.85], [6.6, -0.35], [3.7, -0.1], [3.8, 1.0], [2.6, 1.9], [0.8, 1.7], [-0.6, 1.3]],
  }[tipo];
  if (linea) { x.beginPath(); L.curva(x, f); x.stroke(); return; }
  x.save(); x.beginPath(); L.curva(x, f); x.fillStyle = c.piel; x.fill(); x.lineWidth = 0.4; x.strokeStyle = L.tinta; x.stroke(); x.clip();
  L.forma(x, [[-1, 0.7], [2, 0.75], [6.5, 0.2], [6, 3], [-1, 3]], c.pielS); x.restore();
  if (tipo === 1) { L.trazo(x, [[3.2, -0.55], [5.6, -0.6]], 0.42, L.tinta, L.puntaI); L.trazo(x, [[3.0, 0.3], [5.2, 0.25]], 0.42, L.tinta, L.puntaI); }
  if (tipo === 2 || tipo === 3) { L.trazo(x, [[2.2, -0.3], [3.7, -0.2]], 0.45, L.tinta, L.puntaI); L.trazo(x, [[2.1, 0.75], [3.5, 0.8]], 0.4, L.tinta, L.puntaI); }
};

GO.puas = [[-6.6, -8.2, -5.3, -9.6], [-9.0, -11.2, -6.6, -12.4], [-9.4, -15.6, -6.3, -15.4], [-7.6, -19.6, -4.4, -17.8], [-3.9, -22.6, -1.7, -18.9], [-0.2, -23.6, 1.6, -19.1], [4.0, -22.2, 4.3, -17.6], [7.6, -19.0, 6.2, -15.3], [9.2, -14.6, 6.7, -12.2], [8.4, -10.4, 5.6, -9.4]];
GO.cabeza = (x, pelo, c, luz, linea) => {
  const cara = [[-4.7, -9], [-4.7, -5.4], [-3.7, -2.5], [-1.2, -0.3], [1.2, 0.75], [2.6, 0.4], [4.4, -2.3], [5.0, -5.2], [5.2, -9]];
  const pk = (px, py) => { const h = L.lim((-py - 8) / 15, 0, 1); return [px + pelo * h * (0.9 + 0.25 * Math.sin(px)), py + Math.abs(pelo) * h * 0.15]; };
  const P = GO.puas.map((q) => [...pk(q[0], q[1]), ...pk(q[2], q[3])]);
  const pelos = () => { x.beginPath(); x.moveTo(-5.1, -8.2); let v = [-5.1, -8.2];
    for (const q of P) { const mx = (v[0] + q[0]) / 2, my = (v[1] + q[1]) / 2, ox = mx * 0.10, oy = (my + 12) * 0.10; x.quadraticCurveTo(mx + ox, my + oy, q[0], q[1]); x.quadraticCurveTo((q[0] + q[2]) / 2 + ox * 1.2, (q[1] + q[3]) / 2 + oy * 1.2, q[2], q[3]); v = [q[2], q[3]]; }
    x.lineTo(5.3, -8.0); x.closePath(); };
  const oreja = [[-4.4, -7.2], [-6.0, -7.4], [-6.3, -5.6], [-5.3, -3.9], [-4.3, -4.2]];
  if (linea) { x.beginPath(); L.curva(x, cara); x.stroke(); x.beginPath(); L.curva(x, oreja); x.stroke(); pelos(); x.stroke(); return; }
  x.lineWidth = 0.4; x.strokeStyle = L.tinta;
  L.forma(x, oreja, c.pielS); x.stroke();
  x.save(); x.beginPath(); L.curva(x, cara); x.fillStyle = c.piel; x.fill(); x.stroke(); x.clip();
  L.forma(x, [[-6, -9], [-2.6, -5.4], [-2.4, -2.8], [0.2, -0.6], [2.4, 0.2], [2, 2], [-6, 2]], c.pielS);           // sombra de quijada
  L.poli(x, [[-6, -6.4], [6, -6.2], [6, -4.9], [3.6, -4.5], [0.6, -4.7], [-6, -4.6]], c.pielS); x.restore();       // sombra de la venda
  L.trazo(x, [[3.3, -4.6], [3.9, -3.5], [3.1, -3.25]], 0.42, L.tinta, L.panza);
  L.trazo(x, [[0.4, -2.0], [2.0, -1.55], [3.7, -2.35]], 0.62, L.tinta, L.puntaI);                                   // sonrisa de lado
  // venda
  const ven = [[-5.3, -10, 1], [-5.2, -5.7, 1], [-1, -4.95], [2.4, -5.0], [3.4, -5.5], [5.45, -5.9, 1], [5.6, -10, 1]];
  L.forma(x, ven, c.banda);
  L.poli(x, [[-1.2, -9.4], [2.4, -9.4], [1.2, -6.4], [-0.6, -6.5]], c.bandaL); L.poli(x, [[3.3, -9.4], [4.1, -9.4], [3.2, -6.9], [2.6, -6.9]], c.bandaL);
  L.trazo(x, [[-5.2, -7.4], [-3.2, -7.0], [-1.6, -7.2]], 0.45, c.bandaL, L.panza);
  // pelo
  pelos(); x.fillStyle = c.pelo; x.fill(); x.lineWidth = 0.45; x.stroke(); x.save(); pelos(); x.clip();
  const s = (p) => p.map((q) => pk(q[0], q[1]));
  L.poli(x, s([[-10, -8], [-10, -15.8], [-6.9, -14.2], [-6.6, -11.6], [-4.4, -13.6], [-3.6, -10.8], [-1.2, -13.2], [-0.4, -10.4], [2.0, -12.4], [2.7, -9.9], [4.6, -11.4], [5.4, -9], [6, -7]]), c.peloS);
  L.poli(x, s([[-10, -8], [-9.4, -11.4], [-6.0, -10.2], [-4.0, -11.0], [-2.6, -9.6], [0, -10.4], [1.4, -9.3], [4, -9.8], [6, -7]]), c.peloSS);
  L.poli(x, s([[-7.6, -19.6], [-6.8, -16.2], [-4.6, -17.6]]), c.peloS); L.poli(x, s([[-3.9, -22.6], [-3.4, -17.4], [-1.5, -18.8]]), c.peloS); L.poli(x, s([[4.0, -22.2], [2.6, -17], [4.4, -17.4]]), c.peloS);
  x.restore();
  L.trazo(x, s([[-4.4, -17.8], [-3.4, -15.4], [-3.2, -13.2]]), 0.55, L.tinta, L.punta); L.trazo(x, s([[1.6, -19.1], [1.4, -16.2], [0.7, -13.9]]), 0.55, L.tinta, L.punta); L.trazo(x, s([[6.2, -15.3], [4.8, -13.8], [4.1, -12.4]]), 0.5, L.tinta, L.punta);
  if (luz) { x.save(); pelos(); x.clip(); L.poli(x, s(luz.lado > 0 ? [[9.8, -9], [9.8, -20], [4, -24], [5.6, -17.4], [7.4, -15.6], [6.4, -13.6], [7.8, -11.4], [5.6, -9]] : [[-9.8, -8], [-9.8, -21], [-4, -24], [-5.2, -18], [-7.6, -15.4], [-6, -13], [-7.4, -10.6], [-5.6, -8]]), luz.c); x.restore(); }
};

/* Dibuja a Goyo. o: {luz:{c,lado,k}, plano:color} plano = silueta de un color (instante congelado). */
GO.dibuja = (x, p, o = {}) => {
  let c = GO.c; const luz = o.luz && o.luz.k > 0.02 ? { c: o.luz.c, lado: o.luz.lado || 1 } : null;
  if (luz) c = Object.assign({}, c, { ropaL: L.col(c.ropaL, o.luz.c, o.luz.k), bandaL: L.col(c.bandaL, o.luz.c, o.luz.k * 0.9), peloS: L.col(c.peloS, o.luz.c, o.luz.k * 0.35), pielS: L.col(c.pielS, o.luz.c, o.luz.k * 0.3) });
  const cad = [p.px, -22.4 + p.py], T = (X, Y) => { const h = L.lim((-Y - 18) / 20, -0.3, 1.2), a = p.tor * L.lim(h * 1.6, 0, 1.15), dx = X, dy = Y + 20, C = Math.cos(a), S = Math.sin(a); return [cad[0] + dx * C - dy * S, cad[1] + dx * S + dy * C]; };
  const hA = T(-5.2 + p.hom * 0.4, -35.0 + p.hom * 0.35), hB = T(4.8 + p.hom * 0.4, -35.3 - p.hom * 0.35), mA = [p.ax + p.px, p.ay + p.py * 0.6], mB = [p.bx + p.px, p.by + p.py * 0.6];
  const eA = L.codo(hA, mA, 7.9, 7.7, p.ca), eB = L.codo(hB, mB, 7.9, 7.7, p.cb);
  const jA = [cad[0] - 2.6, cad[1] + 0.6], jB = [cad[0] + 2.4, cad[1] + 0.4];
  const tob = (fx, fy, an, l) => [fx - Math.sin(an) * 2.2 - 1.0, fy - 2.4 - Math.abs(Math.sin(an)) * 1.4];
  const tA = tob(p.fax + p.px * 0, p.fay, p.faa), tB = tob(p.fbx, p.fby, p.fba);
  const rA = L.codo(jA, tA, 9.9, 9.5, -1), rB = L.codo(jB, tB, 9.9, 9.5, -1);
  const brA = L.miembro(hA, eA, mA, 4.5, 3.7, 3.2), brB = L.miembro(hB, eB, mB, 4.4, 3.6, 3.2), piA = L.miembro(jA, rA, tA, 5.5, 4.2, 3.4), piB = L.miembro(jB, rB, tB, 5.3, 4.1, 3.3);
  const zap = (t, an) => { const C = Math.cos(an), S = Math.sin(an), R = (X, Y) => [t[0] + X * C - Y * S, t[1] + X * S + Y * C]; return [R(-2.1, -0.7), R(1.7, -0.9), R(3.4, 0.6), R(6.0, 1.4), R(6.5, 2.3), R(5.6, 2.6, 1), R(-1.8, 2.6), R(-2.5, 1.4)]; };
  const zA = zap(tA, p.faa), zB = zap(tB, p.fba), k = p.capa;
  const saco = [T(-2.8, -38.4), T(-6.2, -36.9), T(-6.9, -34.2), T(-5.6, -29.5), T(-4.7, -25.4), T(-5.4 + k * 0.4, -20.5), [cad[0] - 6.3 + k, cad[1] + 4.2, 1], [cad[0] - 1.2 + k * 0.8, cad[1] + 5.0], [cad[0] + 1.0 + k * 0.8, cad[1] + 5.0, 1], [cad[0] + 6.0 + k * 0.9, cad[1] + 4.0, 1], T(5.2 + k * 0.3, -20.8), T(4.4, -25.6), T(5.2, -29.8), T(6.3, -34.4), T(5.6, -37.0), T(3.0, -38.5)];
  const cu = T(0.4, -38.2), cab = p.cab + p.tor * 0.55;
  const enCab = (f) => { x.save(); x.translate(cu[0] + 0.2, cu[1] - 1.6); x.rotate(cab); f(); x.restore(); };
  const enMano = (m, e, g, tipo, linea) => { if (!tipo) return; x.save(); x.translate(m[0], m[1]); x.rotate(Math.atan2(m[1] - e[1], m[0] - e[0]) + g); if (o.voltea) x.scale(1, -1); GO.mano(x, tipo, c, linea); x.restore(); };
  // 1) contorno grueso de todo junto
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = o.filo || L.tinta; x.lineWidth = o.filo ? 3.6 : 2.2;
  const partes = [brB, piB, zB, piA, zA, saco, brA];
  for (const q of partes) { x.beginPath(); L.curva(x, q); x.stroke(); }
  enMano(mB, eB, p.giroB, p.mb, true); enMano(mA, eA, p.giroA, p.ma, true); enCab(() => GO.cabeza(x, p.pelo, c, null, true));
  if (o.filo && !o.solo) { const f = o.filo; GO.dibuja(x, p, Object.assign({}, o, { filo: null })); return; }
  if (o.plano) { x.fillStyle = o.plano; x.strokeStyle = o.plano; x.lineWidth = 0.6; for (const q of partes) { x.beginPath(); L.curva(x, q); x.fill(); x.stroke(); } enMano(mB, eB, p.giroB, p.mb, true); x.lineWidth = 3; enMano(mB, eB, p.giroB, p.mb, true); enMano(mA, eA, p.giroA, p.ma, true); enCab(() => { L.forma(x, [[-4.7, -9], [-3.7, -2.5], [1.2, 0.75], [4.4, -2.3], [5.2, -9], [6, -16], [0, -19], [-6, -16]], o.plano); GO.cabeza(x, p.pelo, c, null, true); }); return; }
  // 2) relleno: sombra negra y encima el color corrido hacia la luz (borde duro)
  const pinta = (q, sx, sy, det, base) => { x.beginPath(); L.curva(x, q); x.fillStyle = c.ropaS; x.fill(); x.save(); x.clip(); x.translate(sx, sy); x.beginPath(); L.curva(x, q); x.fillStyle = base || c.ropa; x.fill(); x.translate(-sx, -sy); if (det) det(); x.restore(); x.beginPath(); L.curva(x, q); x.lineWidth = 0.42; x.strokeStyle = L.tinta; x.stroke(); };
  const med = (a, b, t, d) => { const X = L.mez(a[0], b[0], t), Y = L.mez(a[1], b[1], t), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [X - (b[1] - a[1]) / l * d, Y + (b[0] - a[0]) / l * d]; };
  const zapato = (q) => { x.beginPath(); L.curva(x, q); x.fillStyle = '#1b1930'; x.fill(); x.lineWidth = 0.4; x.stroke(); L.trazo(x, [med(q[1], q[2], 0.2, 0.9), med(q[2], q[3], 0.3, 0.6), med(q[2], q[3], 0.9, 0.5)], 0.8, c.ropaL, L.panza); };
  // brazo del fondo
  const sB = (hB[0] < mB[0] - 3) ? -1 : 1;
  pinta(brB, 0.7, -1.1, () => { L.trazo(x, [med(hB, eB, 0.1, -1.2 * sB), med(hB, eB, 0.55, -1.3 * sB), med(hB, eB, 1, -0.6 * sB)], 0.9, c.ropaL, L.panza); L.trazo(x, [med(eB, mB, 0.15, -1.1 * sB), med(eB, mB, 0.75, -1.1 * sB)], 0.75, c.ropaL, L.panza); L.trazo(x, [med(eB, mB, 0.05, 1.6 * sB), med(eB, mB, 0.2, 0)], 0.7, L.tinta, L.punta); });
  if (p.mb) { enMano(mB, eB, p.giroB, p.mb); }
  // piernas y zapatos
  pinta(piB, 0.9, -0.6, () => { L.trazo(x, [med(jB, rB, 0.55, -1.7), med(jB, rB, 0.95, -1.6), med(rB, tB, 0.3, -1.3)], 0.7, c.ropaL, L.panza); }, '#1f1d48'); zapato(zB);
  pinta(piA, 1.2, -0.6, () => { L.trazo(x, [med(jA, rA, 0.4, -1.9), med(jA, rA, 0.9, -1.7), med(rA, tA, 0.35, -1.4)], 1.0, c.ropaL, L.panza); L.trazo(x, [med(rA, tA, -0.05, 2.1), med(rA, tA, 0.12, 0.2)], 0.8, L.tinta, L.punta); L.trazo(x, [med(rA, tA, 0.82, 1.9), med(rA, tA, 0.72, -0.4)], 0.6, L.tinta, L.punta); }); zapato(zA);
  // saco
  pinta(saco, 1.7, -0.5, () => {
    L.poli(x, [T(4.0, -37.6), T(6.6, -36.6), T(6.6, -34.8), T(1.8, -35.6)], c.ropaL); L.poli(x, [T(-6.6, -37), T(-3.0, -37.4), T(-1.4, -35.4), T(-4.6, -35.6)], c.ropaL);
    L.poli(x, [T(-0.6, -34.4), T(0.8, -34.6), T(0.7, -29.2)], c.ropaL); L.trazo(x, [T(5.0, -31.5), T(3.6, -28.4), T(1.4, -26.8)], 0.9, c.ropaL, L.punta); L.trazo(x, [T(5.2, -23.5), T(4.4, -20), [cad[0] + 4.6 + k * 0.8, cad[1] + 3.6]], 0.9, c.ropaL, L.panza);
    L.poli(x, [T(-5.8, -31), T(-1.6, -27.4), T(-5.0, -28.4)], L.tinta); L.poli(x, [T(-5.6, -24.6), T(-0.6, -22.6), T(-5.4, -22.6)], L.tinta);
    L.trazo(x, [T(1.0, -37.6), T(0.9, -30), T(0.6, -22), [cad[0] + 0.6 + k * 0.8, cad[1] + 5.2]], 0.6, L.tinta, () => 1);
  });
  // cabeza y cuello alto
  enCab(() => GO.cabeza(x, p.pelo, c, luz && { c: o.luz.c, lado: luz.lado }));
  const cue = [T(-4.0, -37.2), T(-4.3, -40.6), T(-3.4, -41.4, 1), T(-0.6, -39.3), T(1.7, -38.9), T(4.2, -40.6), T(4.3, -37.4), T(1.4, -36.0), T(-1.6, -36.2)];
  x.beginPath(); L.curva(x, cue); x.fillStyle = c.ropa; x.fill(); x.lineWidth = 0.5; x.strokeStyle = L.tinta; x.stroke();
  L.poli(x, [T(-4.0, -37.4), T(-4.1, -40.4), T(-1.6, -38.6), T(-1.2, -36.4)], c.ropaS); L.poli(x, [T(2.2, -38.6), T(4.0, -40), T(3.9, -37.8)], c.ropaL);
  // brazo de cerca
  pinta(brA, 0.9, -0.9, () => { L.trazo(x, [med(hA, eA, -0.1, -1.1), med(hA, eA, 0.5, -1.4), med(hA, eA, 0.95, -1.0)], 1.0, c.ropaL, L.panza); L.trazo(x, [med(eA, mA, 0.2, -1.0), med(eA, mA, 0.8, -1.0)], 0.8, c.ropaL, L.panza); L.trazo(x, [med(eA, mA, 0.02, 1.9), med(eA, mA, 0.16, 0)], 0.8, L.tinta, L.punta); L.trazo(x, [med(eA, mA, 0.7, 1.8), med(eA, mA, 0.62, -0.2)], 0.6, L.tinta, L.punta); });
  if (p.ma) enMano(mA, eA, p.giroA, p.ma); else L.trazo(x, [[mA[0] - 1.9, mA[1] + 0.9], [mA[0] + 0.6, mA[1] + 1.5], [mA[0] + 2.4, mA[1] + 0.8]], 0.9, L.tinta, L.panza);
  GO.ultimaMano = { a: mA, b: mB };
};
