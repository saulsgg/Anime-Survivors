'use strict';
/* Muestra de estilo liso: herramientas de dibujo (línea que cambia de grosor, manchas, humo, rayos). Todo se dibuja con curvas, nada de imágenes. */
const L = {};
L.TAU = Math.PI * 2;
L.tinta = '#0a0912';
L.lim = (v, a, b) => v < a ? a : v > b ? b : v;
L.mez = (a, b, k) => a + (b - a) * k;
L.k = (t, a, b) => L.lim((t - a) / (b - a), 0, 1);                // avance de 0 a 1 entre dos tiempos
L.sua = (k) => k * k * (3 - 2 * k);
L.sale = (k, n = 3) => 1 - Math.pow(1 - k, n);                    // rápido y frena
L.entra = (k, n = 3) => Math.pow(k, n);                           // lento y acelera
L.rebota = (k) => { const c = 2.2; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
L.az = (n, s = 0) => { let h = (Math.imul(n | 0, 374761393) ^ Math.imul((s | 0) + 7, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
L.ruido = (v, s = 0) => { const i = Math.floor(v), f = v - i; return L.mez(L.az(i, s), L.az(i + 1, s), f * f * (3 - 2 * f)) * 2 - 1; };
L.hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
L.col = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const p = L.hex(a), q = L.hex(b); return '#' + p.map((v, i) => Math.round(L.mez(v, q[i], k)).toString(16).padStart(2, '0')).join(''); };

// Curva suave que pasa por los puntos [[x,y],...]. Un punto con tercer valor 1 es esquina.
L.curva = (x, p, cerrada = true) => {
  const n = p.length, g = (i) => cerrada ? p[(i + n) % n] : p[L.lim(i, 0, n - 1)];
  x.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (cerrada ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), kb = b[2] ? 0 : 1 / 6, kc = c[2] ? 0 : 1 / 6;
    x.bezierCurveTo(b[0] + (c[0] - a[0]) * kb, b[1] + (c[1] - a[1]) * kb, c[0] - (d[0] - b[0]) * kc, c[1] - (d[1] - b[1]) * kc, c[0], c[1]);
  }
  if (cerrada) x.closePath();
};
L.forma = (x, p, color) => { x.fillStyle = color; x.beginPath(); L.curva(x, p); x.fill(); };
L.poli = (x, p, color) => { x.fillStyle = color; x.beginPath(); x.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]); x.closePath(); x.fill(); };

// Trazo de pincel: grosor que crece y se afila. `perfil`(k) da el grosor de 0 a 1; por omisión, fino-grueso-fino.
L.panza = (k) => Math.pow(Math.sin(Math.PI * L.lim(k, 0, 1)), 0.8);
L.punta = (k) => Math.pow(1 - k, 0.8);                            // grueso al inicio, afilado al final
L.puntaI = (k) => Math.pow(k, 0.8);
L.gota = (k) => k < 0.86 ? Math.pow(k / 0.86, 0.9) : Math.sqrt(Math.max(0, 1 - Math.pow((k - 0.86) / 0.14, 2)));   // cola fina y cabeza redonda
L.trazoPuntos = (p, w, perfil, pasos) => {
  const n = p.length, res = [], m = pasos || Math.max(8, (n - 1) * 5);
  for (let j = 0; j <= m; j++) {
    const u = j / m * (n - 1), i = Math.min(n - 2, Math.floor(u)), f = u - i;
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n - 1, i + 2)], f2 = f * f, f3 = f2 * f;
    const q = (e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f3);
    res.push([q(0), q(1)]);
  }
  const iz = [], de = [];
  for (let j = 0; j <= m; j++) {
    const a = res[Math.max(0, j - 1)], b = res[Math.min(m, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, g = w * (perfil || L.panza)(j / m) / 2;
    iz.push([res[j][0] - dy / l * g, res[j][1] + dx / l * g]); de.push([res[j][0] + dy / l * g, res[j][1] - dx / l * g]);
  }
  return iz.concat(de.reverse());
};
L.trazo = (x, p, w, color, perfil, borde, colorBorde) => {
  const q = L.trazoPuntos(p, w, perfil);
  if (borde) { x.lineJoin = 'round'; x.strokeStyle = colorBorde || L.tinta; x.lineWidth = borde * 2; x.beginPath(); x.moveTo(q[0][0], q[0][1]); for (const a of q) x.lineTo(a[0], a[1]); x.closePath(); x.stroke(); }
  L.poli(x, q, color);
};
// Brazo o pierna: tres puntos y tres anchos.
L.miembro = (a, b, c, wa, wb, wc) => {
  const ang = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), a1 = ang(a, b), a2 = ang(b, c);
  let am = a1 + Math.atan2(Math.sin(a2 - a1), Math.cos(a2 - a1)) / 2;
  const n = (p, t, w) => [p[0] - Math.sin(t) * w / 2, p[1] + Math.cos(t) * w / 2];
  const m1 = [L.mez(a[0], b[0], 0.5), L.mez(a[1], b[1], 0.5)], m2 = [L.mez(b[0], c[0], 0.5), L.mez(b[1], c[1], 0.5)];
  const w1 = L.mez(wa, wb, 0.45), w2 = L.mez(wb, wc, 0.4);
  return [n(a, a1, wa), n(m1, a1, w1), n(b, am, wb), n(m2, a2, w2), n(c, a2, wc), n(c, a2, -wc), n(m2, a2, -w2), n(b, am, -wb), n(m1, a1, -w1), n(a, a1, -wa),
    [a[0] - Math.cos(a1) * wa * 0.42, a[1] - Math.sin(a1) * wa * 0.42]];
};
// Dos huesos: dónde queda el codo o la rodilla. lado = 1 o -1.
L.codo = (a, c, l1, l2, lado) => {
  let dx = c[0] - a[0], dy = c[1] - a[1], d = Math.hypot(dx, dy) || 0.01; const m = (l1 + l2) * 0.999;
  if (d > m) { c[0] = a[0] + dx / d * m; c[1] = a[1] + dy / d * m; dx = c[0] - a[0]; dy = c[1] - a[1]; d = m; }
  const p = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - p * p));
  return [a[0] + dx / d * p - dy / d * h * lado, a[1] + dy / d * p + dx / d * h * lado];
};

// ---------- piezas de los efectos ----------
// Estrella de golpe: picos desiguales, uno de cada tres muy largo.
L.estrella = (x, cx, cy, r, picos, sem, color, borde, largo = 1) => {
  const p = [];
  for (let i = 0; i < picos; i++) {
    const a = (i + (L.az(i, sem) - 0.5) * 0.7) / picos * L.TAU, l = r * (i % 3 === 0 ? 1.25 + L.az(i, sem + 1) * 0.75 * largo : 0.6 + L.az(i, sem + 2) * 0.4), v = a + Math.PI / picos;
    p.push([cx + Math.cos(a) * l, cy + Math.sin(a) * l], [cx + Math.cos(v) * r * 0.36, cy + Math.sin(v) * r * 0.36]);
  }
  if (borde) { x.lineJoin = 'miter'; x.miterLimit = 4; x.strokeStyle = L.tinta; x.lineWidth = borde * 2; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.stroke(); }
  L.poli(x, p, color);
};
// Aro de choque: grueso de un lado, delgado del otro, con dientes por dentro.
L.aro = (x, cx, cy, r, g, color, sem = 0, ap = 1, borde = 0) => {
  const giro = L.az(sem, 3) * 6;
  for (let q = 0; q < 3; q++) {   // tres medias lunas de largo distinto
    const a0 = giro + q * L.TAU / 3 + L.az(q, sem) * 0.5, la = 1.35 + L.az(q, sem + 1) * 0.65, G = g * (0.55 + L.az(q, sem + 2) * 0.6), f = [], d = [], N = 15;
    for (let i = 0; i <= N; i++) { const k = i / N, a = a0 + la * k, w = G * Math.pow(Math.sin(Math.PI * k), 0.8) * (i % 2 ? 0.8 + L.az(i, sem + q) * 0.35 : 1); f.push([cx + Math.cos(a) * (r + w * 0.12), cy + Math.sin(a) * (r + w * 0.12) * ap]); d.push([cx + Math.cos(a) * (r - w), cy + Math.sin(a) * (r - w) * ap]); }
    const p = f.concat(d.reverse()); if (borde > 0.05) { x.strokeStyle = L.tinta; x.lineWidth = borde * 2; x.lineJoin = 'round'; x.beginPath(); p.forEach((c, i) => i ? x.lineTo(c[0], c[1]) : x.moveTo(c[0], c[1])); x.closePath(); x.stroke(); }
    L.poli(x, p, color);
  }
};
// Líneas de velocidad afiladas. dentro=true: apuntan al centro.
L.lineas = (x, cx, cy, r0, r1, n, w, color, sem, dentro) => {
  x.fillStyle = color; x.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i + L.az(i, sem)) / n * L.TAU, a0 = r0 * (0.85 + L.az(i, sem + 1) * 0.6), a1 = a0 + (r1 - r0) * (0.3 + 0.7 * L.az(i, sem + 2)), g = w * (0.4 + L.az(i, sem + 3)) / 2;
    const c = Math.cos(a), s = Math.sin(a), p = dentro ? a0 : a1, b = dentro ? a1 : a0;
    x.moveTo(cx + c * p, cy + s * p); x.lineTo(cx + c * b - s * g, cy + s * b + c * g); x.lineTo(cx + c * (b + (b - p) * 0.35), cy + s * (b + (b - p) * 0.35)); x.lineTo(cx + c * b + s * g, cy + s * b - c * g); x.closePath();
  }
  x.fill();
};
// Humo de caricatura: bolas [x,y,r]; contorno de tinta por fuera, sombra de borde duro y luz de un lado.
L.humo = (x, bolas, c, borde, lx = -0.28, ly = -0.34) => {
  const v = bolas.filter((b) => b[2] > 0.3).sort((p, q) => p[1] - q[1]);
  const disco = (X, Y, r, i, am) => { for (let j = 0; j <= 14; j++) { const a = j / 14 * L.TAU, l = r * (1 + (L.az(j % 14, i + 40) - 0.5) * am); j ? x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l) : x.moveTo(X + l, Y); } };
  x.fillStyle = L.tinta; x.beginPath(); for (const b of v) { x.moveTo(b[0] + b[2] + borde, b[1]); x.arc(b[0], b[1], b[2] + borde, 0, L.TAU); } x.fill();
  if (!v.length) return; let mx = 0, my = 0, R = 0; for (const b of v) { mx += b[0] / v.length; my += b[1] / v.length; } for (const b of v) R = Math.max(R, Math.hypot(b[0] - mx, b[1] - my));
  const capa = (color, k, o, dentro) => { x.fillStyle = color; x.beginPath(); for (const b of v) { const r = b[2] * k * (dentro ? 1.12 - 0.62 * Math.hypot(b[0] - mx - lx * R * 0.6, b[1] - my - ly * R * 0.6) / (R + 1) : 1); if (r <= 0.2) continue; const X = b[0] + b[2] * lx * o, Y = b[1] + b[2] * ly * o; x.moveTo(X + r, Y); x.arc(X, Y, r, 0, L.TAU); } x.fill(); };
  capa(c[0], 1, 0); capa(c[1], 0.88, 0.6); if (c[2]) capa(c[2], 0.78, 1.1, 1);
  v.forEach((b, i) => { if (i % 2 || b[2] < 2) return; const p = [], a0 = -0.5 + L.az(i, 3) * 0.6; for (let j = 0; j <= 5; j++) { const a = a0 + j / 5 * 1.7; p.push([b[0] + Math.cos(a) * b[2] * 0.93, b[1] + Math.sin(a) * b[2] * 0.93]); } L.trazo(x, p, b[2] * 0.17, c[0]); });
};
// Rayo quebrado de grosor variable.
L.rayo = (x, a, b, w, color, sem, desv = 0.22, borde = 0, cb) => {
  const n = 7, p = [], dx = b[0] - a[0], dy = b[1] - a[1];
  for (let i = 0; i <= n; i++) { const k = i / n, d = (i === 0 || i === n) ? 0 : (L.az(i, sem) - 0.5) * 2 * desv; p.push([a[0] + dx * k - dy * d, a[1] + dy * k + dx * d]); }
  const l = Math.hypot(dx, dy) || 1, iz = [], de = [];
  p.forEach((q, i) => { const g = w * (i === 0 ? 0.5 : i === n ? 0 : 0.35 + L.az(i, sem + 9) * 0.65) / 2; iz.push([q[0] - dy / l * g, q[1] + dx / l * g]); de.push([q[0] + dy / l * g, q[1] - dx / l * g]); });
  const q = iz.concat(de.reverse());
  if (borde) { x.strokeStyle = cb || L.tinta; x.lineWidth = borde * 2; x.lineJoin = 'miter'; x.miterLimit = 3; x.beginPath(); q.forEach((r, i) => i ? x.lineTo(r[0], r[1]) : x.moveTo(r[0], r[1])); x.closePath(); x.stroke(); }
  L.poli(x, q, color);
};
// Pedazo de calle o piedra: dos caras y contorno.
L.piedra = (x, cx, cy, r, g, sem, c, borde) => {
  const n = 5 + Math.floor(L.az(sem, 1) * 3), p = [];
  for (let i = 0; i < n; i++) { const a = g + (i + L.az(i, sem) * 0.6) / n * L.TAU, l = r * (0.7 + L.az(i, sem + 1) * 0.5); p.push([cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.85]); }
  x.lineJoin = 'round'; x.strokeStyle = L.tinta; x.lineWidth = borde * 2; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.stroke(); x.fillStyle = c[0]; x.fill();
  const m = [cx - r * 0.12, cy - r * 0.1], u = p.map((q) => q).sort((A, B) => (A[1] + A[0] * 0.5) - (B[1] + B[0] * 0.5)).slice(0, 3).sort((A, B) => Math.atan2(A[1] - cy, A[0] - cx) - Math.atan2(B[1] - cy, B[0] - cx));
  L.poli(x, [m, ...u], c[1]);
};
// Mancha de tinta con gotas.
L.mancha = (x, cx, cy, r, sem, color, ap = 0.6, gotas = 8) => {
  const n = 15, p = [];
  for (let i = 0; i < n; i++) { const a = i / n * L.TAU, l = r * (i % 2 ? 0.55 + L.az(i, sem) * 0.2 : 0.75 + L.az(i, sem) * 0.55); p.push([cx + Math.cos(a) * l, cy + Math.sin(a) * l * ap]); }
  L.forma(x, p, color); x.beginPath();
  for (let i = 0; i < gotas; i++) { const a = L.az(i, sem + 5) * L.TAU, l = r * (1.1 + L.az(i, sem + 6) * 0.8), g = r * (0.05 + L.az(i, sem + 7) * 0.1), X = cx + Math.cos(a) * l, Y = cy + Math.sin(a) * l * ap; x.moveTo(X + g, Y); x.ellipse(X, Y, g * 1.5, g, a, 0, L.TAU); }
  x.fill();
};
