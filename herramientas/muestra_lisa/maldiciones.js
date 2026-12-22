'use strict';
/* Tres maldiciones en liso. Origen = suelo. f = 0..1 ciclo de paso. Miran a la derecha. */
const MA = { N: 20 };
MA.cuerpo = (x, piezas, plano) => {
  x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = plano || L.tinta; x.lineWidth = 2.1;
  for (const q of piezas) { x.beginPath(); L.curva(x, q.p); x.stroke(); }
  for (const q of piezas) { if (plano) { L.forma(x, q.p, plano); continue; }
    x.beginPath(); L.curva(x, q.p); x.fillStyle = q.s; x.fill(); x.save(); x.clip(); x.translate(q.dx == null ? 1.4 : q.dx, q.dy == null ? -1.6 : q.dy); L.forma(x, q.p, q.c); x.translate(-(q.dx == null ? 1.4 : q.dx), -(q.dy == null ? -1.6 : q.dy)); if (q.d) q.d(); x.restore(); x.beginPath(); L.curva(x, q.p); x.lineWidth = 0.42; x.strokeStyle = L.tinta; x.stroke(); }
};
MA.dientes = (x, p, n, w) => { for (let i = 1; i < n; i++) { const k = i / n, a = p(k, 0), b = p(k, 1); L.trazo(x, [a, b], w || 0.4, '#5a2b3c', () => 1); } };

MA.masa = (x, f, o = {}) => {
  const s = Math.sin(f * L.TAU), sal = Math.max(0, s) * 4.2, ap = s < 0 ? -s * 0.13 : -s * 0.07, W = 1 + ap, H = 1 - ap; const q = (a, b) => [a * W, b * H - sal];
  const c = '#4fa089', cs = '#1d4a52', cl = '#9fe0b8', r = Math.sin(f * L.TAU + 1) * 0.8;
  const cue = [q(-13, -2), q(-14.5, -10), q(-11.5, -19), q(-5, -24.5 - r), q(2, -25.5 + r), q(9, -22), q(13.5, -14), q(14.5, -5), q(12.5, -0.5), q(7, 0.6), q(3, -1), q(-1, 1), q(-7, -0.6), q(-10, 0.8)];
  const bz = [q(-11, -12), q(-17, -9 + r), q(-19, -3 + r), q(-16.5, -1), q(-14, -5), q(-10, -7)], bd = [q(11, -11), q(17, -10 - r), q(20.5, -5 - r), q(18.6, -2.4), q(15.6, -5), q(10, -6)];
  MA.cuerpo(x, [{ p: bz, c, s: cs }, { p: bd, c, s: cs }, { p: cue, c, s: cs, dx: 2.2, dy: -2.6, d: () => {
    L.forma(x, [q(-7, -22), q(-1, -24.4), q(5, -23), q(0, -21.6)], cl); L.forma(x, [q(-10.5, -14), q(-8.6, -18), q(-8.8, -13)], cl);
    L.forma(x, [q(-9, -4.5), q(-7.4, -6), q(-6, -4.4), q(-7.4, -3)], cs); L.forma(x, [q(-11, -9), q(-9.8, -10), q(-9, -8.8), q(-10, -7.8)], cs); L.forma(x, [q(11.4, -13), q(12.6, -13.6), q(12.8, -12)], cs); } }], o.plano);
  if (o.plano) return;
  // boca con dientes de gente
  const bo = [q(-6.5, -9.5), q(-3, -8.3), q(3.5, -8), q(10.5, -10.4), q(9.6, -4.8), q(4, -2.4), q(-2.4, -3), q(-6, -6)];
  x.beginPath(); L.curva(x, bo); x.lineWidth = 1.5; x.strokeStyle = L.tinta; x.stroke(); x.fillStyle = '#5a1230'; x.fill(); x.save(); x.clip(); L.poli(x, [q(-8, -12), q(12, -12), q(11, -6.9), q(3, -5.9), q(-7, -7)], '#f6ecd2'); L.poli(x, [q(-7, -4), q(2, -3.8), q(10, -4.9), q(10, 0), q(-7, 0)], '#e2cfae'); MA.dientes(x, (k, b) => q(L.mez(-6.4, 10.4, k), b ? -6.2 : -10), 8); MA.dientes(x, (k, b) => q(L.mez(-6.4, 10.4, k), b ? -2 : -4.2), 7); x.restore();
  // ojo grande
  const ex = 2.8, ey = -16; x.beginPath(); x.ellipse(...q(ex, ey), 5.6 * W, 5.1 * H, -0.08, 0, L.TAU); x.lineWidth = 1.7; x.strokeStyle = L.tinta; x.stroke(); x.fillStyle = '#fbf6e6'; x.fill(); x.save(); x.clip(); L.poli(x, [q(-4, -22), q(10, -22), q(10, -18.6), q(3, -17.6), q(-4, -18.4)], '#b9b2c9'); x.beginPath(); x.ellipse(...q(ex + 1.5, ey + 0.5), 2.5, 2.7, 0, 0, L.TAU); x.fillStyle = '#e8a21c'; x.fill(); x.lineWidth = 0.6; x.stroke(); x.beginPath(); x.ellipse(...q(ex + 1.8, ey + 0.5), 0.9, 1.7, 0, 0, L.TAU); x.fillStyle = L.tinta; x.fill(); x.restore();
  L.trazo(x, [q(-3.4, -19.4), q(2, -21.8), q(8.8, -19)], 1.5, L.tinta, L.panza); L.trazo(x, [q(-7.4, -10.6), q(-6.4, -9.2), q(-5.4, -8.9)], 0.9, L.tinta, L.panza);
};

MA.flaco = (x, f, o = {}) => {
  const w = Math.sin(f * L.TAU), w2 = Math.cos(f * 2 * L.TAU), y = 0.6 + w2 * 0.8, c = '#a48fc4', cs = '#3e2c5e', cl = '#e6d8f4';
  const cad = [-1, -15.5 + y], pec = [1.5, -26 + y], hA = [-1.6, -28.4 + y], hB = [5, -28 + y];
  const pie = (u) => { u = ((u % 1) + 1) % 1; return u < 0.55 ? [L.mez(6.4, -6.4, u / 0.55), 0] : [L.mez(-6.4, 6.4, L.sua((u - 0.55) / 0.45)), -Math.sin((u - 0.55) / 0.45 * Math.PI) * 4]; };
  const pA = pie(f), pB = pie(f + 0.5), mA = [7 + w * 2.2, -17 + w * 1.5 + y], mB = [15.5 - w * 1.6, -25 - w * 1.4 + y];
  const eA = L.codo(hA, mA, 8, 8.6, 1), eB = L.codo(hB, mB, 6.8, 7, 1), rA = L.codo([cad[0] - 1.6, cad[1]], [pA[0], pA[1] - 1.6], 8, 7.6, -1), rB = L.codo([cad[0] + 1.6, cad[1]], [pB[0], pB[1] - 1.6], 8, 7.6, -1);
  const hue = (a, b, t, g, r) => L.miembro(a, b, t, g, g * 0.62, g * 0.8);
  const man = (m, g) => { const C = Math.cos(g), S = Math.sin(g), R = (X, Y, e) => [m[0] + X * C - Y * S, m[1] + X * S + Y * C, e || 0]; return [R(-0.8, -1.2), R(1.4, -1.7), R(5.2, -2.4, 1), R(2.4, -0.8), R(6.2, -0.2, 1), R(2.4, 0.5), R(5, 2.4, 1), R(1.2, 1.7), R(-0.8, 1.2)]; };
  const pata = (t) => [[t[0] - 1.6, t[1] - 2], [t[0] + 1, t[1] - 2.2], [t[0] + 5, t[1] - 0.6, 1], [t[0] + 4.6, t[1] + 0.6], [t[0] - 1.8, t[1] + 0.6]];
  const tro = [[-3.6, -29 + y], [2, -30.6 + y], [6.4, -28.6 + y], [6.8, -24 + y], [4.4, -20.6 + y], [1.8, -17.6 + y], [1.8, -14.4 + y], [-3.4, -14.4 + y], [-3.2, -18 + y], [-4.4, -22 + y]];
  const hx = 6.2, hy = -35 + y + Math.cos(f * 2 * L.TAU - 0.8) * 0.5; const K = (a, b, e) => [hx + a, hy + b, e || 0];
  const cr = [K(-6.6, 1.4), K(-7.6, -3.4), K(-5, -8.4), K(0.6, -10), K(5.8, -7.8), K(7.6, -3), K(6.8, 1), K(6.6, 5.4), K(3.4, 8), K(-0.6, 7.4), K(-2.4, 4), K(-4.4, 3.4)];
  MA.cuerpo(x, [{ p: hue(hB, eB, mB, 2.3), c: '#7f6aa3', s: cs, dx: 0.4, dy: -0.6 }, { p: man(mB, 0.1), c, s: cs, dx: 0.3, dy: -0.6 }, { p: hue([cad[0] + 1.6, cad[1]], rB, [pB[0], pB[1] - 1.6], 2.6), c: '#7f6aa3', s: cs, dx: 0.4, dy: -0.5 }, { p: pata(pB), c: '#7f6aa3', s: cs, dx: 0.3, dy: -0.6 }, { p: hue([cad[0] - 1.6, cad[1]], rA, [pA[0], pA[1] - 1.6], 2.8), c, s: cs, dx: 0.6, dy: -0.5 }, { p: pata(pA), c, s: cs, dx: 0.3, dy: -0.6 },
    { p: tro, c, s: cs, dx: 1, dy: -0.8, d: () => { for (let i = 0; i < 4; i++) L.trazo(x, [[-3.4, -26.4 + i * 2.4 + y], [1.5, -25.2 + i * 2.4 + y], [6.4 - i * 0.7, -26.4 + i * 2.2 + y]], 1.1, cs, L.panza); L.poli(x, [[-3.4, -19.6 + y], [2, -18.6 + y], [1.8, -16.4 + y], [-3, -17 + y]], cs); L.trazo(x, [[0, -29.6 + y], [4.6, -29.2 + y]], 1, cl, L.panza); } },
    { p: cr, c: cl, s: '#8b77ae', dx: 1.8, dy: -1.2, d: () => { L.trazo(x, [K(-3.6, -8), K(-2.4, -5.6), K(-3.4, -4), K(-2.2, -2.4)], 0.7, L.tinta, L.punta); } }], o.plano);
  if (o.plano) return;
  L.forma(x, [K(-3.2, -3.4), K(-0.8, -4.4), K(0.9, -2.8), K(0.2, -0.2), K(-2.2, 0)], L.tinta); L.forma(x, [K(3.2, -3.2), K(5.4, -4), K(6.6, -2.6), K(6, -0.4), K(3.9, -0.4)], L.tinta);
  for (const e of [K(-0.9, -1.9), K(5, -1.9)]) { x.beginPath(); x.arc(e[0], e[1], 0.95, 0, L.TAU); x.fillStyle = '#ffd23e'; x.fill(); } L.poli(x, [K(1.6, 0.2), K(2.6, 0.2), K(2.9, 1.7), K(1.6, 1.7)], L.tinta);
  const bo = [K(-2.4, 2.4), K(2, 3.1), K(6.9, 2), K(6, 5.6), K(2.4, 6.6), K(-1.2, 5.4)]; x.beginPath(); L.curva(x, bo); x.fillStyle = '#fbf4dc'; x.fill(); x.lineWidth = 1.1; x.strokeStyle = L.tinta; x.stroke(); x.save(); x.beginPath(); L.curva(x, bo); x.clip(); L.trazo(x, [K(-2.4, 3.6), K(2.2, 4.8), K(6.8, 3.6)], 0.55, L.tinta, () => 1); MA.dientes(x, (k, b) => K(L.mez(-2.2, 6.8, k), b ? 7 : 2), 7, 0.36); x.restore();
  if (!0) { const bA = hue(hA, eA, mA, 2.6), mm = man(mA, 0.25); MA.cuerpo(x, [{ p: bA, c, s: cs, dx: 0.5, dy: -0.6 }, { p: mm, c: cl, s: '#8b77ae', dx: 0.3, dy: -0.7 }]); }
};

MA.bestia = (x, f, o = {}) => {
  const w = Math.sin(f * L.TAU), y = Math.cos(f * 2 * L.TAU) * 0.9, c = '#b8405a', cs = '#4c1236', cl = '#ff9a7e';
  const pie = (u, X) => { u = ((u % 1) + 1) % 1; return u < 0.5 ? [X + L.mez(4.5, -4.5, u / 0.5), 0] : [X + L.mez(-4.5, 4.5, L.sua((u - 0.5) / 0.5)), -Math.sin((u - 0.5) * L.TAU) * 3.6]; };
  const pata = (h, t, g, l) => { const r = L.codo(h, [t[0], t[1] - 1.5], l, l, l > 8 ? -1 : 1); return [L.miembro(h, r, [t[0], t[1] - 1.5], g, g * 0.75, g * 0.6), [[t[0] - 1.8, t[1] - 2.4], [t[0] + 1.6, t[1] - 2.8], [t[0] + 5, t[1] - 0.5, 1], [t[0] + 3, t[1] - 0.6], [t[0] + 3.6, t[1] + 0.7, 1], [t[0] - 2, t[1] + 0.6]]]; };
  const a = pata([-12, -12 + y], pie(f, -13), 6, 6.6), b = pata([-7, -12 + y], pie(f + 0.5, -7), 5.4, 6.6), d = pata([6, -11 + y], pie(f + 0.55, 6), 5.4, 6.2), e = pata([10, -11 + y], pie(f + 0.05, 11), 5.2, 6.2);
  const cue = [[-18, -11 + y], [-16, -17 + y], [-8, -20.6 + y], [0, -21.4 + y], [7, -22.6 + y], [12, -19 + y], [11, -10 + y], [4, -6.6 + y], [-6, -7.4 + y], [-14, -7 + y]], cola = [[-16, -14 + y], [-22, -17 + y - w], [-27, -23 + y - w * 2.4, 1], [-22, -14 + y - w], [-16, -10 + y]];
  const m = 1.4 + Math.sin(f * L.TAU * 2) * 0.9, hy = -14 + y * 0.6; const K = (X, Y, z) => [14 + X, hy + Y, z || 0];
  const cab = [K(-8, -2), K(-7, -8.6), K(-3.6, -11.6), K(-1.4, -15.4, 1), K(1, -11.4), K(5.4, -10), K(11, -6), K(12.6, -2.6), K(9, -1.2), K(0, -0.6), K(9.4, 3.4 + m), K(8, 6.2 + m), K(1, 7.2 + m), K(-5.4, 4.6)];
  MA.cuerpo(x, [{ p: cola, c, s: cs }, { p: b[0], c: '#83284e', s: cs }, { p: b[1], c: '#83284e', s: cs }, { p: e[0], c: '#83284e', s: cs }, { p: e[1], c: '#83284e', s: cs }, { p: cue, c, s: cs, dx: 0.6, dy: -3.4, d: () => { for (let i = 0; i < 4; i++) L.poli(x, [[-13 + i * 5, -21 + y], [-9.6 + i * 5, -21.6 + y], [-11.4 + i * 5, -14.6 + y]], cs); } }, { p: a[0], c, s: cs }, { p: a[1], c, s: cs }, { p: d[0], c, s: cs }, { p: d[1], c, s: cs }, { p: cab, c, s: cs, dx: 0.6, dy: -2.2, d: () => { L.trazo(x, [K(-4.4, -9.6), K(1, -10.4), K(6, -8.4)], 1.1, cl, L.panza); } }], o.plano);
  if (o.plano) return;
  const boca = [K(-4, -0.4), K(4, -1.2), K(11.6, -2.6), K(9, 3.6 + m), K(1, 4.2 + m), K(-3.4, 2)]; L.forma(x, boca, '#3a0b22'); x.beginPath(); L.curva(x, boca); x.lineWidth = 0.7; x.strokeStyle = L.tinta; x.stroke();
  for (let i = 0; i < 6; i++) L.poli(x, [K(-2 + i * 2.3, -0.7 - i * 0.32), K(0.1 + i * 2.3, -0.9 - i * 0.32), K(-0.8 + i * 2.3, 1.9 - i * 0.3)], '#fbf0d2'); for (let i = 0; i < 5; i++) L.poli(x, [K(-1 + i * 2.1, 3.5 + m), K(1 + i * 2.1, 3.5 + m), K(0.2 + i * 2.1, 1.2 + m * 0.7)], '#fbf0d2');
  for (const [X, Y, R] of [[-1.6, -6.2, 1.7], [3.4, -5.8, 2.2], [7.6, -4.9, 1.3]]) { x.beginPath(); x.arc(...K(X, Y).slice(0, 2), R, 0, L.TAU); x.lineWidth = 1.1; x.strokeStyle = L.tinta; x.stroke(); x.fillStyle = '#fff2b8'; x.fill(); x.beginPath(); x.ellipse(...K(X + R * 0.3, Y).slice(0, 2), R * 0.28, R * 0.75, 0, 0, L.TAU); x.fillStyle = L.tinta; x.fill(); }
};
MA.tipos = ['masa', 'flaco', 'bestia'];
MA.hoja = null;
MA.prepara = (esc) => { MA.esc = esc; MA.hoja = {}; for (const t of MA.tipos) { MA.hoja[t] = []; for (let i = 0; i < MA.N; i++) { const c = document.createElement('canvas'); c.width = 66 * esc; c.height = 56 * esc; const x = c.getContext('2d'); x.scale(esc, esc); x.translate(33, 50); MA[t](x, i / MA.N); MA.hoja[t].push(c); } } };
MA.sella = (x, t, f) => { const c = MA.hoja[t][Math.floor((((f % 1) + 1) % 1) * MA.N)]; x.drawImage(c, -33, -50, 66, 56); };
