'use strict';
/* Calle de Tokio en liso, vista de arriba. Se dibuja una vez en un lienzo grande. */
const CA = { x0: -190, y0: -330, w: 560, h: 720 };
CA.c = { asf: '#6d7899', asfS: '#5a6486', asfL: '#8590b0', raya: '#e4e7f2', rayaS: '#b4bbd4', acera: '#a5aac4', aceraS: '#8489ab', aceraL: '#c3c7da', borde: '#d3d6e4', bordeS: '#5d6288' };
CA.pinta = (x) => {
  let sem = 0; const r = () => L.az(++sem, 7), c = CA.c, al = (a, b) => L.mez(a, b, r()), X0 = CA.x0, X1 = X0 + CA.w, Y0 = CA.y0, Y1 = Y0 + CA.h; x.lineJoin = 'round'; x.lineCap = 'round';
  x.fillStyle = c.asf; x.fillRect(X0, Y0, CA.w, CA.h);
  const zona = (cx, cy, rx, ry, col, n) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * L.TAU, k = al(0.72, 1.12); p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, r() < 0.35 ? 1 : 0]); } L.forma(x, p, col); return p; };
  for (let i = 0; i < 18; i++) zona(al(X0, X1), al(Y0, Y1), al(20, 60), al(8, 24), i % 3 ? c.asfS : '#7682a4', 11);
  for (let i = 0; i < 260; i++) { const a = al(X0, X1), b = al(Y0, Y1); L.poli(x, [[a, b], [a + al(0.6, 1.8), b - 0.3], [a + 0.9, b + al(0.5, 1.2)]], r() < 0.5 ? c.asfS : c.asfL); }
  // pintura gastada
  const raya = (a, b, w, h) => { const p = []; const N = 7; for (let i = 0; i <= N; i++) p.push([a + w * i / N, b + al(-0.5, 0.5), 1]); for (let i = 1; i < 5; i++) p.push([a + w + al(-0.6, 0.6), b + h * i / 5, 1]); for (let i = N; i >= 0; i--) p.push([a + w * i / N, b + h + al(-0.5, 0.5), 1]); for (let i = 4; i > 0; i--) p.push([a + al(-0.6, 0.6), b + h * i / 5, 1]);
    x.save(); x.translate(0.5, 0.8); L.forma(x, p, c.asfS); x.restore(); L.forma(x, p, c.raya); x.save(); x.beginPath(); L.curva(x, p); x.clip(); for (let i = 0; i < 5; i++) { const q = al(a, a + w), z = al(b, b + h); L.poli(x, [[q, z], [q + al(2, 7), z + al(-2, 2)], [q + al(1, 5), z + al(1, 4)]], r() < 0.55 ? c.asf : c.rayaS); } x.restore(); };
  for (let i = 0; i < 9; i++) raya(-84 + i * 26, 62, 14, 58);
  for (let j = 0; j < 9; j++) if (Y0 + j * 72 + 40 < 44 || Y0 + j * 72 > 124) raya(18, Y0 + j * 72, 5, 40);
  raya(-88, 48, 226, 5);
  // aceras
  const acera = (a, b, lado) => { x.fillStyle = c.acera; x.fillRect(a, Y0, b - a, CA.h); const G = 36, F = 24;
    for (let j = 0; j < CA.h / F; j++) for (let i = -1; i < (b - a) / G + 1; i++) { const u = a + i * G + (j % 2) * G / 2, z = Y0 + j * F, k = r(), u0 = Math.max(a, u), u1 = Math.min(b, u + G); if (u1 - u0 < 4) continue; if (k < 0.12) { x.fillStyle = '#9aa0bd'; x.fillRect(u0, z, u1 - u0, F); } if (k > 0.8) L.poli(x, [[u0 + 1.5, z + 1.6], [Math.min(u1 - 2, u0 + al(9, 22)), z + 1.6], [u0 + 1.5, z + al(4, 9)]], '#b7bbd1'); if (k > 0.45 && k < 0.475) L.trazo(x, [[u0 + 5, z + 3], [u0 + 12, z + 11], [u0 + 11, z + 21]], 1.1, c.bordeS, L.punta); }
    x.fillStyle = c.aceraS; for (let j = 0; j <= CA.h / F; j++) { x.fillRect(a, Y0 + j * F - 0.35, b - a, 0.7); for (let i = -1; i < (b - a) / G + 1; i++) { const u = a + i * G + (j % 2) * G / 2; if (u > a && u < b) x.fillRect(u - 0.35, Y0 + j * F, 0.7, F); } }
    const e = lado > 0 ? b : a; x.fillStyle = 'rgba(20,16,44,.55)'; x.fillRect(lado > 0 ? e : e - 6, Y0, 8, CA.h); x.fillStyle = L.tinta; x.fillRect(e - 5, Y0, 10, CA.h); x.fillStyle = c.borde; x.fillRect(e - 4.1, Y0, 5.2, CA.h); x.fillStyle = c.bordeS; x.fillRect(e + 1.1, Y0, 3, CA.h); for (let j = 0; j < CA.h / 30; j++) L.trazo(x, [[e - 4.2, Y0 + j * 30], [e + 4.4, Y0 + j * 30]], 0.8, L.tinta, () => 1); };
  acera(X0, -98, 1); acera(150, X1, -1);
  // guía amarilla para ciegos, muy de Tokio
  for (let j = 0; j < CA.h / 12; j++) { const z = Y0 + j * 12; x.fillStyle = '#d9b23c'; x.fillRect(-122, z, 11, 11); x.fillStyle = '#f3d568'; for (const u of [-120, -116.8, -113.6]) x.fillRect(u, z + 1.5, 1.6, 8); }
  x.strokeStyle = L.tinta; x.lineWidth = 0.7; x.strokeRect(-122.4, Y0 - 2, 11.8, CA.h + 4);
  // tapa
  const tapa = (a, b) => { x.beginPath(); x.ellipse(a, b, 15, 11.6, 0, 0, L.TAU); x.fillStyle = L.tinta; x.fill(); x.beginPath(); x.ellipse(a, b - 0.6, 13.6, 10.3, 0, 0, L.TAU); x.fillStyle = '#4a5273'; x.fill(); x.save(); x.clip(); x.translate(a, b); x.scale(1, 0.76); for (let i = 0; i < 12; i++) { x.rotate(L.TAU / 12); L.poli(x, [[5, -1.2], [11.4, -2.4], [11.4, 2.4], [5, 1.2]], i % 2 ? '#7a84a8' : '#2f3552'); } x.beginPath(); x.arc(0, 0, 4, 0, L.TAU); x.fillStyle = '#8b95b8'; x.fill(); x.lineWidth = 0.8; x.stroke(); x.restore(); }; tapa(62, 8); tapa(-60, -170);
  // grietas
  const grieta = (a, b, g, n) => { let p = [[a, b]], h = g; for (let i = 0; i < n; i++) { h += al(-0.8, 0.8); a += Math.cos(h) * al(5, 11); b += Math.sin(h) * al(4, 8); p.push([a, b]); if (r() < 0.4) L.trazo(x, [[a, b], [a + Math.cos(h + 1) * 6, b + Math.sin(h + 1) * 5], [a + Math.cos(h + 0.7) * 11, b + Math.sin(h + 0.7) * 9]], 0.8, '#262b48', L.punta); } L.trazo(x, p, 1.4, '#262b48', L.panza); };
  for (const g of [[-70, -40, 0.4, 7], [90, -90, 2.2, 6], [-40, 150, -0.3, 6], [110, 150, 2.8, 6], [-20, -230, 0.9, 6], [40, 250, 0.2, 6]]) grieta(...g);
  // charcos con reflejo de contorno duro
  const charco = (a, b, rx, ry) => { const p = []; for (let i = 0; i < 10; i++) { const t = i / 10 * L.TAU, k = al(0.75, 1.15); p.push([a + Math.cos(t) * rx * k, b + Math.sin(t) * ry * k]); } x.beginPath(); L.curva(x, p); x.fillStyle = '#3f5c94'; x.fill(); x.save(); x.clip(); x.translate(1.4, 2); L.forma(x, p, '#6f9fd6'); L.poli(x, [[a - rx * 0.6, b - ry], [a - rx * 0.1, b - ry], [a - rx * 0.6, b + ry], [a - rx, b + ry]], '#bfe4ff'); L.poli(x, [[a + rx * 0.05, b - ry], [a + rx * 0.2, b - ry], [a - rx * 0.2, b + ry], [a - rx * 0.35, b + ry]], '#bfe4ff'); x.restore(); x.beginPath(); L.curva(x, p); x.lineWidth = 0.9; x.strokeStyle = '#262b48'; x.stroke(); }; charco(-58, 20, 17, 7); charco(118, 34, 14, 6); charco(60, 190, 22, 9); charco(-60, -110, 15, 6); charco(100, -200, 20, 8);
  // cascajo y basura
  for (let i = 0; i < 46; i++) { const s = r() < 0.5 ? -1 : 1, a = s < 0 ? al(-92, -66) : al(118, 144), b = al(Y0, Y1); L.piedra(x, a, b, al(0.8, 2.6), al(0, 6), i * 7 + 3, ['#9aa3c2', '#4b5376'], '#1a1c34'); }
};
CA.prepara = (esc) => { const c = document.createElement('canvas'); c.width = CA.w * esc; c.height = CA.h * esc; const x = c.getContext('2d'); x.scale(esc, esc); x.translate(-CA.x0, -CA.y0); CA.pinta(x); CA.lienzo = c; };
CA.sombra = (x, a, b, rx, ry, col) => { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, L.TAU); x.fillStyle = col || '#343b5e'; x.fill(); };
