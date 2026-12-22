'use strict';
/* Azul, Rojo y Púrpura en liso. Todo con contorno, colores planos y borde duro. t = segundos. */
const PO = {};
PO.azul = { b: '#050d3d', s: '#0b2bb4', c: '#1c5cff', l: '#45d4ff', w: '#ffffff' };
PO.rojo = { b: '#33020f', s: '#a80a26', c: '#ff2436', l: '#ff8a5c', w: '#fff3e0' };
PO.mora = { b: '#12022b', s: '#3d0a9c', c: '#7a1dff', l: '#cf6bff', w: '#ffffff' };
PO.paso = (t, v = 15) => Math.floor(t * v);

PO.bola = (cx, cy, r, amp, sem, n = 26) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * L.TAU, l = r * (1 + (L.az(i, sem) - 0.5) * amp); p.push([cx + Math.cos(a) * l, cy + Math.sin(a) * l]); } return p; };

/* Esfera de energía: remolino de pincel dentro de una bola con contorno. g = sentido del giro. */
PO.esfera = (x, cx, cy, R, t, P, o = {}) => {
  if (R < 0.4) return; const s = PO.paso(t), g = o.g || 1, br = o.borde == null ? Math.max(1, R * 0.09) : o.borde;
  L.forma(x, PO.bola(cx, cy, R + br, 0.07, s), L.tinta); L.forma(x, PO.bola(cx, cy, R, 0.045, s), P.b);
  const cu = PO.bola(cx, cy, R * 0.94, 0.03, s); x.save(); x.beginPath(); L.curva(x, cu); x.clip(); x.fillStyle = P.s; x.fillRect(cx - R, cy - R, R * 2, R * 2); L.forma(x, PO.bola(cx - R * 0.16, cy - R * 0.18, R * 0.86, 0.05, s + 3), P.c);
  if (o.lados) { L.forma(x, [[cx - R, cy - R], [cx - R * 0.35, cy - R], [cx - R * 0.72, cy - R * 0.2], [cx - R * 0.62, cy + R * 0.5], [cx - R * 0.2, cy + R], [cx - R, cy + R]], '#1c5cff'); L.forma(x, [[cx + R, cy - R], [cx + R * 0.3, cy - R], [cx + R * 0.7, cy - R * 0.3], [cx + R * 0.66, cy + R * 0.4], [cx + R * 0.25, cy + R], [cx + R, cy + R]], '#ff2436'); }
  const br2 = (n, f, w, col, r0, r1, tw) => { for (let i = 0; i < n; i++) { const p = [], a0 = i / n * L.TAU + f + (L.az(i, 5) - 0.5) * 0.7, q = r1 * (0.8 + L.az(i, 8) * 0.3); for (let j = 0; j <= 7; j++) { const k = j / 7, a = a0 + g * (tw * k + t * (o.vel || 7)), r = R * L.mez(r0, q, Math.pow(k, 0.75)); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } L.trazo(x, p, R * w * (0.7 + 0.6 * L.az(i, 9)), col, (k) => Math.pow(Math.sin(Math.PI * Math.min(1, k * 0.85 + 0.12)), 0.9)); } };
  const m = o.lados ? 1 : 0;
  if (R > 6) br2(7, 0.5, 0.2, P.b, 0.1, 1.05, 2.4); br2(m ? 8 : 6, 0, m ? 0.11 : 0.18, P.l, 0.1, 1.05, 2.6); if (R > 6) br2(6, 0.33, 0.07, P.s, 0.3, 1.0, 2.2); br2(m ? 6 : 5, 0.9, m ? 0.06 : 0.08, P.w, 0.16, 0.98, 2.9); x.restore();
  const n = R * (o.nucleo || 0.24), pic = (r, q, col) => L.estrella(x, cx, cy, r, 11, q, col, 0, 0.8);
  if (R > 6) pic(n * 2.1, s + 1, P.b); pic(n * 1.75, s + 1, P.l); L.forma(x, PO.bola(cx, cy, n * 0.98, 0.14, s + 2, 12), P.l); pic(n * 1.35, s + 1, P.w); L.forma(x, PO.bola(cx, cy, n * 0.8, 0.14, s + 4, 12), P.w);
  L.trazo(x, [[cx - R * 0.8, cy - R * 0.14], [cx - R * 0.6, cy - R * 0.55], [cx - R * 0.16, cy - R * 0.8]], R * 0.12, P.w, L.panza); L.trazo(x, [[cx + R * 0.04, cy - R * 0.82], [cx + R * 0.18, cy - R * 0.79]], R * 0.09, P.w, L.panza);
};

/* Cintas de pincel que orbitan. cual = -1 las de atrás, 1 las de adelante. */
PO.cintas = (x, cx, cy, R, t, P, cual, n = 6, k = 1) => {
  for (let i = 0; i < n; i++) { const inc = L.az(i, 21) * L.TAU, rr = R * (1.35 + L.az(i, 22) * 0.95) * k, ap = 0.2 + L.az(i, 23) * 0.22, v = (5.2 + L.az(i, 24) * 3) , largo = 1.7 + L.az(i, 25) * 1.1, cab = L.az(i, 26) * 6 + t * v, w = R * (0.13 + L.az(i, 27) * 0.13) * k, M = 16, C = Math.cos(inc), S = Math.sin(inc);
    const pt = (j) => { const a = cab - largo * (1 - j / M), X = Math.cos(a) * rr, Y = Math.sin(a) * rr * ap; return [cx + X * C - Y * S, cy + X * S + Y * C, Math.sin(a)]; };
    const pts = []; for (let j = 0; j <= M; j++) pts.push(pt(j));
    const q = L.trazoPuntos(pts, w, (u) => L.panza(0.03 + 0.94 * u), M * 4), h = q.length / 2, iz = q.slice(0, h), de = q.slice(h).reverse(); let a = -1;
    const corta = (b) => { if (a >= 0 && b - a > 1) { const u = iz.slice(Math.max(0, a - 1), b + 1), d = de.slice(Math.max(0, a - 1), b + 1); x.strokeStyle = P.b; x.lineWidth = Math.max(1, R * 0.07); x.lineJoin = 'round'; x.lineCap = 'butt'; for (const l of [u, d]) { x.beginPath(); l.forEach((c, i) => i ? x.lineTo(c[0], c[1]) : x.moveTo(c[0], c[1])); x.stroke(); } L.poli(x, u.concat(d.reverse()), i % 3 === 1 ? P.w : P.l); } a = -1; };
    for (let j = 0; j < h; j++) { const s = Math.sin(cab - largo * (1 - j / (h - 1))) >= 0 ? 1 : -1; if (s === cual) { if (a < 0) a = j; } else corta(j); } corta(h - 1);
  }
};

// Pedazos de calle que giran hacia el centro (Azul)
PO.tragadas = (x, cx, cy, sx, sy, t, n, k) => { for (let i = 0; i < n; i++) { const u = (t * (0.75 + L.az(i, 31) * 0.5) + L.az(i, 32)) % 1, a = L.az(i, 33) * L.TAU + u * u * 4.2, r0 = 46 + L.az(i, 34) * 52, r = r0 * (1 - Math.pow(u, 1.8)), X = cx + Math.cos(a) * r, Y = L.mez(sy, cy, Math.min(1, u * 1.7)) + Math.sin(a) * r * L.mez(0.4, 0.85, u); L.piedra(x, X, Y, (1.4 + L.az(i, 35) * 3.4) * k * Math.min(1, u * 6) * L.mez(1, 0.4, u * u), t * 5 + i, i * 5, ['#aab3d0', '#4c567c'], 0.7); } };

/* Azul. fase: r radio, k intensidad. capa -1 atrás, 1 adelante */
PO.azulVivo = (x, cx, cy, sx, sy, R, t, k, capa) => {
  if (capa < 0) {
    if (k > 0.05) { x.save(); x.translate(sx, sy); x.scale(1, 0.38); for (let i = 0; i < 3; i++) { const u = 1 - ((t * 1.6 + i / 3) % 1); L.aro(x, 0, 0, (14 + u * 62) * k, 7 * (1 - u) + 1.4, i % 2 ? PO.azul.w : PO.azul.l, PO.paso(t) + i, 1, 1.4); } x.restore(); }
    L.lineas(x, cx, cy, R * 1.9, R * 1.9 + 60 * k, 20, 2.6 * k, PO.azul.w, PO.paso(t, 20), true); L.lineas(x, cx, cy, R * 1.7, R * 1.7 + 84 * k, 16, 3.6 * k, PO.azul.l, PO.paso(t, 20) + 40, true);
    PO.tragadas(x, cx, cy, sx, sy, t, 18, k);
    PO.cintas(x, cx, cy, R, t, PO.azul, -1, 7, k);
  } else { PO.esfera(x, cx, cy, R, t, PO.azul, { g: -1 }); PO.cintas(x, cx, cy, R, t, PO.azul, 1, 7, k); }
};
PO.azulCierre = (x, cx, cy, u, t) => { // u desde el estallido
  if (u < 0 || u > 0.62) return; const k = u / 0.62, s = 9;
  if (u < 0.3) { const e = L.sale(u / 0.3, 4), f = 1 - L.k(u, 0.12, 0.3); L.estrella(x, cx, cy, 53 * e * (0.5 + 0.5 * f), 13, s, L.tinta, 0); L.estrella(x, cx, cy, 46 * e * (0.4 + 0.6 * f), 13, s, PO.azul.c, 0); L.estrella(x, cx, cy, 36 * e * f, 11, s + 2, PO.azul.l, 0); L.estrella(x, cx, cy, 25 * e * f, 9, s + 4, PO.azul.w, 0); }
  const ks = L.sale(k, 3); L.aro(x, cx, cy, 24 + 78 * ks, 17 * (1 - k), PO.azul.w, 3, 0.9, 1.6 * (1 - k)); L.aro(x, cx, cy, 12 + 60 * ks, 12 * (1 - k), PO.azul.l, 5, 0.9, 1.2 * (1 - k));
  for (let i = 0; i < 22; i++) { const a = L.az(i, 51) * L.TAU, d = (24 + L.az(i, 52) * 74) * ks, g = (1 + L.az(i, 53) * 3) * (1 - k), X = cx + Math.cos(a) * d, Y = cy + Math.sin(a) * d + 34 * k * k; if (i % 2) L.piedra(x, X, Y, g * 1.2, t * 8 + i, i, ['#aab3d0', '#4c567c'], 0.7); else L.trazo(x, [[X - Math.cos(a) * g * 5, Y - Math.sin(a) * g * 5], [X, Y]], g * 1.4, i % 4 ? PO.azul.l : PO.azul.w, L.gota, 0.6, PO.azul.b); }
};

// Rojo
PO.rojoCarga = (x, cx, cy, k, t) => { if (k <= 0) return; const s = PO.paso(t, 20); L.lineas(x, cx, cy, 9, 9 + 30 * k, 14, 2.2, PO.rojo.w, s, true); L.lineas(x, cx, cy, 8, 8 + 42 * k, 12, 3, PO.rojo.c, s + 9, true); L.aro(x, cx, cy, 17 * (1.4 - k) + 5, 2.2, PO.rojo.c, s, 1, 0.8); for (let i = 0; i < 4; i++) { const a = L.az(i, s) * L.TAU; L.rayo(x, [cx + Math.cos(a) * 5, cy + Math.sin(a) * 5], [cx + Math.cos(a) * (14 + 8 * k), cy + Math.sin(a) * (14 + 8 * k)], 1.8, PO.rojo.l, s + i, 0.3, 0.7, PO.rojo.b); } PO.esfera(x, cx, cy, 3 + 4.4 * k + Math.sin(t * 40) * 0.5, t, PO.rojo, { vel: 11, nucleo: 0.36, borde: 1.1 }); };
PO.rojoTiro = (x, a, b, k, t) => { const X = L.mez(a[0], b[0], k), Y = L.mez(a[1], b[1], k), an = Math.atan2(b[1] - a[1], b[0] - a[0]), s = PO.paso(t, 30); L.trazo(x, [a, [L.mez(a[0], X, 0.5), L.mez(a[1], Y, 0.5) + 1], [X, Y]], 15, PO.rojo.b, L.puntaI, 1.2); L.trazo(x, [a, [X, Y]], 11, PO.rojo.c, L.puntaI); L.trazo(x, [[L.mez(a[0], X, 0.3), L.mez(a[1], Y, 0.3)], [X, Y]], 5, PO.rojo.w, L.puntaI); x.save(); x.translate(X, Y); x.rotate(an); x.scale(1.5, 0.85); PO.esfera(x, 0, 0, 9, t, PO.rojo, { vel: 14, nucleo: 0.4 }); x.restore(); };
PO.rojoGolpe = (x, cx, cy, u, t, an) => {
  if (u < 0 || u > 1.1) return; const k = u / 1.1, R = PO.rojo;
  // humo con contorno: sale disparado y se va encogiendo
  if (u > 0.05) { const b = [], c = [], e = L.sale(L.k(u, 0.05, 0.75), 3.4), q = 1 - Math.pow(L.k(u, 0.42, 1.1), 1.5); for (let i = 0; i < 26; i++) { const a = i / 26 * L.TAU + L.az(i, 61) * 0.5, d = (22 + L.az(i, 62) * 52) * e, g = (9 + L.az(i, 63) * 12) * q * Math.min(1, 0.35 + e); b.push([cx + Math.cos(a) * d + Math.cos(an) * 16 * e, cy + Math.sin(a) * d * 0.74 - 14 * k, g]); if (i % 2) c.push([cx + Math.cos(a + 0.2) * d * 0.62 + Math.cos(an) * 10 * e, cy + Math.sin(a + 0.2) * d * 0.46 - 16 * k, g * 0.92]); }
    L.humo(x, b, ['#1c0512', '#5c1028'], 1.7); L.humo(x, c, ['#8e1230', '#ff3b3a', '#ffb067'], 1.3); }
  if (u < 0.34) { const e = L.sale(L.k(u, 0, 0.16), 4), f = 1 - L.k(u, 0.14, 0.34), s = 14 + (u > 0.08 ? 1 : 0); L.estrella(x, cx, cy, 82 * e, 15, s, L.tinta, 0); L.estrella(x, cx, cy, 72 * e * (0.35 + 0.65 * f), 15, s, R.c, 0); L.estrella(x, cx, cy, 54 * e * f, 13, s + 2, R.l, 0); L.estrella(x, cx, cy, 40 * e * f, 11, s + 4, R.w, 0); }
  const k2 = L.k(u, 0.03, 0.55); if (k2 > 0 && k2 < 1) { L.aro(x, cx, cy, 24 + 100 * L.sale(k2, 3), 26 * (1 - k2), R.w, 4, 0.78, 1.8 * (1 - k2)); L.aro(x, cx, cy, 16 + 72 * L.sale(k2, 3), 16 * (1 - k2), R.c, 7, 0.78, 1.2 * (1 - k2)); }
  for (let i = 0; i < 26; i++) { const v = L.k(u, 0.02, 0.6 + L.az(i, 70) * 0.5); if (v <= 0 || v >= 1) continue; const a = L.az(i, 71) * L.TAU, d = (30 + L.az(i, 72) * 104) * L.sale(v, 2.4), X = cx + Math.cos(a) * d, Y = cy + Math.sin(a) * d * 0.72 - Math.sin(v * Math.PI) * (12 + L.az(i, 73) * 34), g = (1.6 + L.az(i, 74) * 4) * (1 - v * v); if (i % 3 === 0) L.trazo(x, [[X - Math.cos(a) * g * 6, Y - Math.sin(a) * g * 5], [X, Y]], g * 1.2, R.l, L.gota, 0.6, R.b); else L.piedra(x, X, Y, g, t * 9 + i * 2, i * 3, i % 3 === 1 ? ['#aab3d0', '#4c567c'] : ['#ff6a52', '#7c1230'], 0.8); }
};
// Hoyo que queda en la calle
PO.hoyo = (x, cx, cy, r, sem, c, k = 1) => { L.mancha(x, cx, cy, r * 1.12 * k, sem, '#262b48', 0.6, 0); L.mancha(x, cx, cy + 0.8, r * 0.92 * k, sem, c[0], 0.6, 0); L.mancha(x, cx, cy + 2.4, r * 0.66 * k, sem + 3, c[1], 0.58, 0); for (let i = 0; i < 9; i++) { const a = i / 9 * L.TAU + L.az(i, sem), d = r * (1.2 + L.az(i, sem + 1) * 0.9) * k; L.trazo(x, [[cx + Math.cos(a) * r * 0.8, cy + Math.sin(a) * r * 0.48], [cx + Math.cos(a + 0.12) * d * 0.8, cy + Math.sin(a + 0.12) * d * 0.48], [cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.6]], 2.4, '#262b48', L.punta); } for (let i = 0; i < 9; i++) { const a = L.az(i, sem + 20) * L.TAU; L.piedra(x, cx + Math.cos(a) * r * 1.05 * k, cy + Math.sin(a) * r * 0.62 * k, 1.8 + L.az(i, sem + 21) * 3, i, sem + i * 3, ['#aab3d0', '#4c567c'], 0.8); } };

// Púrpura: la esfera grande con su cola de llamas. an = hacia dónde avanza
PO.lenguas = (x, cx, cy, R, an, t, n, l0, l1, base, color, sem) => { const f = PO.paso(t, 18); x.fillStyle = color; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n * 2 - 1, a = an + Math.PI + q * 1.75, l = R * L.mez(l0, l1, L.az(i * 3 + f, sem)) * (1 - 0.5 * q * q), w = R * base, bx = cx + Math.cos(a) * R * 0.82, by = cy + Math.sin(a) * R * 0.82, d = L.mez(a, an + Math.PI, 0.72), sw = (L.az(i + f, sem + 4) - 0.5) * R * 0.3, tx = bx + Math.cos(d) * l - Math.sin(d) * sw, ty = by + Math.sin(d) * l + Math.cos(d) * sw, nx = -Math.sin(a) * w, ny = Math.cos(a) * w; x.beginPath(); x.moveTo(bx + nx, by + ny); x.quadraticCurveTo(bx + nx * 0.9 + Math.cos(d) * l * 0.4, by + ny * 0.9 + Math.sin(d) * l * 0.4, tx, ty); x.quadraticCurveTo(bx - nx * 0.6 + Math.cos(d) * l * 0.45, by - ny * 0.6 + Math.sin(d) * l * 0.45, bx - nx, by - ny); x.closePath(); x.fill(); } };
PO.purpura = (x, cx, cy, R, an, t) => {
  const P = PO.mora, s = PO.paso(t, 18), b = R * 0.05;
  PO.lenguas(x, cx, cy, R * 1.08, an, t, 13, 0.55, 1.9, 0.36, L.tinta, 81); PO.lenguas(x, cx, cy, R * 1.0, an, t, 13, 0.5, 1.72, 0.32, P.s, 81); PO.lenguas(x, cx, cy, R * 0.94, an, t, 12, 0.4, 1.3, 0.27, P.c, 84); PO.lenguas(x, cx, cy, R * 0.9, an, t, 11, 0.2, 0.85, 0.2, P.l, 87); PO.lenguas(x, cx, cy, R * 0.9, an, t, 9, 0.08, 0.46, 0.13, P.w, 90);
  PO.cintas(x, cx, cy, R * 0.72, t * 1.2, P, -1, 6, 1);
  const pua = (r, am, col, q) => { const z = []; for (let i = 0; i < 44; i++) { const a = i / 44 * L.TAU - (i % 2 ? 0.09 : 0), l = R * (i % 2 ? r + L.az(i, q) * am : r); z.push([cx + Math.cos(a) * l, cy + Math.sin(a) * l]); } L.poli(x, z, col); };
  pua(1.1, 0.34, L.tinta, s); pua(1.07, 0.29, P.l, s); pua(1.03, 0.16, P.w, s + 3);
  PO.esfera(x, cx, cy, R, t, P, { vel: 8, lados: 1, borde: b, nucleo: 0.22 });
  PO.cintas(x, cx, cy, R * 0.72, t * 1.2, P, 1, 6, 1);
  for (let i = 0; i < 8; i++) { const a = L.az(i, s) * L.TAU, r0 = R * (0.9 + L.az(i, s + 1) * 0.1), r1 = R * (1.35 + L.az(i, s + 2) * 0.65), a2 = a + (L.az(i, s + 3) - 0.5) * 0.7; L.rayo(x, [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a2) * r1, cy + Math.sin(a2) * r1], R * 0.09, i % 4 === 0 ? '#45d4ff' : i % 4 === 1 ? '#ff4a5c' : P.w, s * 3 + i, 0.3, R * 0.022, P.b); }
};
// Zanja que deja: pts = camino recorrido, viejo = segundos desde que pasó
PO.zanja = (x, pts, W, t, brillo) => { if (pts.length < 2) return; const lado = (w, sem, am) => { const a = [], b = []; pts.forEach((p, i) => { const q = pts[Math.max(0, i - 1)], r = pts[Math.min(pts.length - 1, i + 1)], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1, k = Math.min(1, (i + 0.4) / 4), g1 = w * k * p[2] * (1 + (L.az(i, sem) - 0.5) * am), g2 = w * k * p[2] * (1 + (L.az(i, sem + 1) - 0.5) * am); a.push([p[0] - dy / l * g1, p[1] + dx / l * g1]); b.push([p[0] + dy / l * g2, p[1] - dx / l * g2]); }); return a.concat(b.reverse()); };
  L.poli(x, lado(W * 1.12, 3, 0.35), '#262b48'); L.poli(x, lado(W, 3, 0.35), '#414a72'); L.poli(x, lado(W * 0.8, 5, 0.3), L.col('#23264a', '#a33dff', brillo)); L.poli(x, lado(W * 0.66, 7, 0.3), L.col('#1a1b38', '#4a0fb0', brillo)); L.poli(x, lado(W * 0.42, 9, 0.4), '#0d0a20');
  pts.forEach((p, i) => { if (i % 2) return; for (const s of [-1, 1]) { const g = W * p[2] * (1.02 + L.az(i, 13 + s) * 0.35); L.piedra(x, p[0] + s * g, p[1] + (L.az(i, 15 + s) - 0.5) * 9, 2.4 + L.az(i, 17 + s) * 5.4, i + s, i * 7 + s + 5, ['#aab3d0', brillo > 0.4 ? '#7a3bd0' : '#4c567c'], 0.9); if (L.az(i, 19 + s) < 0.6) L.trazo(x, [[p[0] + s * g * 0.9, p[1]], [p[0] + s * (g + 11), p[1] + 5], [p[0] + s * (g + 15 + L.az(i, 20 + s) * 14), p[1] + (L.az(i, 21) - 0.3) * 20]], 2.2, '#262b48', L.punta); } }); };
