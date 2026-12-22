'use strict';
/* Guion de la muestra: Goyo camina, Azul, Rojo, Púrpura. Se inyecta en el juego real solo al capturar.
   Del juego salen: la partida, el caminar del héroe, las maldiciones que persiguen y el marcador. Los poderes van guiados aquí. */
const ES = {};
ES.T = { azul: 1.9, orbe: 2.2, cierra: 3.62, estalla: 3.86, rojoPrep: 4.35, tiro: 5.02, pega: 5.16, dos: 6.3, junta: 6.95, retrato: 7.08, congela: 7.86, suelta: 8.2, sale: 8.42, fin: 10.1, total: 11.7 };
ES.pausas = [[3.8, 0.06], [5.17, 0.1]];                     // golpe congelado
ES.arranca = (esc) => {
  ES.esc = esc; ES.t = 0; const h = J.heroe; ES.ox = h.x + 66; ES.oy = h.y - 22; CA.prepara(Math.min(4, esc)); MA.prepara(Math.min(8, esc * 1.3));
  const c = ES.c = document.createElement('canvas'); c.id = 'liso'; c.width = Math.round(VW * esc); c.height = Math.round(VH * esc); const r = lienzo.getBoundingClientRect();
  Object.assign(c.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', pointerEvents: 'none' }); lienzo.after(c); lienzo.style.visibility = 'hidden'; ES.x = c.getContext('2d');
  const s = document.createElement('style'); s.textContent = `#aviso-forma{display:none!important} #marcador{z-index:3} #btn-pausa{transform:scale(.72);transform-origin:100% 0;background:#1a1830!important;border:2.5px solid #0a0912!important;border-radius:9px!important;box-shadow:inset 0 2px 0 #5b57a0,0 2px 0 #0a0912!important} #btn-pausa::before,#btn-pausa::after{content:'';position:absolute;top:27%;width:15%;height:46%;background:#fff;border-radius:2px} #btn-pausa::before{left:27%} #btn-pausa::after{right:27%} #marcador *{font-family:'Inter Display',Inter,sans-serif!important;font-weight:900!important;font-style:italic;letter-spacing:0!important;image-rendering:auto} #datos{-webkit-text-stroke:0;text-shadow:-2px -2px 0 #0a0912,2px -2px 0 #0a0912,-2px 2px 0 #0a0912,2px 2px 0 #0a0912,0 3px 0 #0a0912!important}`; document.head.append(s);
  ES.vieja = pinta; pinta = ES.pinta;
};
ES.congelado = (t) => { let q = t; for (const [a, d] of ES.pausas) if (t > a) q -= Math.min(t - a, d); return q; };

// ---------- las maldiciones ----------
// grupo A: las del juego, las jala Azul. grupo B: llegan por la derecha, las revienta Rojo. grupo C: la horda de abajo.
ES.grupoB = [[96, -16, 'bestia'], [112, 6, 'masa'], [126, -22, 'flaco'], [92, 22, 'flaco'], [132, 22, 'masa'], [116, 38, 'bestia'], [142, 0, 'flaco'], [104, -40, 'masa'], [128, -48, 'bestia']];
ES.grupoC = []; for (let i = 0; i < 60; i++) { const f = Math.floor(i / 6); ES.grupoC.push([-84 + (i % 6) * 34 + (f % 2) * 14 + (L.az(i, 1) - 0.5) * 16, 74 + f * 31 + (L.az(i, 2) - 0.5) * 18, MA.tipos[(i * 2 + Math.floor(i / 6) + (L.az(i, 3) > 0.7 ? 1 : 0)) % 3], i]); }

ES.maldicion = (x, m) => { // m: {x,y,tipo,f,mira,plano,ang,ex,ey,k}
  x.save(); x.translate(m.x, m.y); if (m.ang != null) { x.translate(0, -14); x.rotate(m.ang); x.scale(m.ex, m.ey); x.rotate(-m.ang + (m.giro || 0)); x.translate(0, 14); } x.scale((m.mira || 1) * (m.k || 1), m.k || 1);
  if (m.plano) MA[m.tipo](x, m.f, { plano: m.plano }); else MA.sella(x, m.tipo, m.f); x.restore();
};
// Pedazos en que se rompe una maldición; u = segundos desde que la tocó
ES.rompe = (x, X, Y, u, dx, dy, c, sem, vida = 0.6) => { const k = u / vida; if (k < 0 || k >= 1) return; for (let i = 0; i < 8; i++) { const a = L.az(i, sem) * L.TAU, v = 14 + L.az(i, sem + 1) * 34, e = L.sale(k, 2), g = (2.2 + L.az(i, sem + 2) * 4.6) * (1 - k), px = X + (Math.cos(a) * v + dx * (0.5 + L.az(i, sem + 4))) * e, py = Y - 14 + (Math.sin(a) * v + dy * (0.5 + L.az(i, sem + 5))) * e, r = u * 9 + i, p = []; for (let j = 0; j < 4; j++) { const b = r + j / 4 * L.TAU + L.az(i + j, sem) * 0.7, l = g * (0.6 + L.az(j, sem + i) * 0.8); p.push([px + Math.cos(b) * l, py + Math.sin(b) * l]); } x.lineWidth = 1.6; x.strokeStyle = L.tinta; x.lineJoin = 'round'; x.beginPath(); p.forEach((q, j) => j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); x.stroke(); x.fillStyle = c[i % c.length]; x.fill(); } };

// Camino de la Púrpura (depende solo del tiempo)
ES.bola = (t) => { const h = ES.fijo, u = t - ES.T.sale; if (u < 0) return null; const v = L.lim(u / 1.35, 0, 1.25), av = Math.pow(v, 1.75), R = 10 + 60 * L.sale(L.lim(u / 0.75, 0, 1), 2) + 8 * v; return { x: h.x + 21 - 14 * av, y: h.y - 30 + 34 * L.sale(L.lim(u / 0.4, 0, 1), 2) + 330 * av, R, u }; };

ES.pinta = () => {
  if (ES.salta) return;
  const x = ES.x, T = ES.T, tr = ES.t, t = ES.congelado(tr), E = ES.esc, W = VW, H = VH, h = { x: J.heroe.x - ES.ox, y: J.heroe.y - ES.oy };
  x.setTransform(E, 0, 0, E, 0, 0); x.lineCap = 'round';
  J.enemigos = J.enemigos.filter((e) => MA.tipos.includes(e.tipo));
  { const m = t > T.estalla ? 10 : 0, r = t > T.pega ? 9 : 0; let c = 0; if (tr > T.sale) for (let i = 0; i < ES.grupoC.length; i++) if (t > ES['tc' + i]) c++; elNivel.textContent = 'Nv 14'; elTiempo.textContent = '3:' + String(14 + Math.floor(tr)).padStart(2, '0'); elBajas.textContent = 318 + m + r + c; const b = document.getElementById('barra-xp').firstElementChild; if (b) b.style.width = 38 + (m + r + c) * 0.7 + '%'; }
  if (tr >= T.retrato && tr < T.suelta) return ES.retrato(x, tr);
  if (tr >= T.azul && !ES.fijo) { ES.fijo = { x: h.x, y: h.y }; ES.grupoA = J.enemigos.map((e) => ({ x: e.x - ES.ox, y: e.y - ES.oy, tipo: e.tipo, f: e.fase, mira: e.mira })); }
  const F = ES.fijo || h, oA = { x: F.x + 52, y: F.y - 66 }, oR = { x: F.x + 74, y: F.y - 24 };

  // cámara
  const cA = L.sua(L.k(t, 1.9, 2.5)), cR = L.sua(L.k(t, 4.3, 4.9)), cD = L.sua(L.k(t, 6.25, 6.8)), cP = tr >= T.suelta ? 1 : 0, cF = L.sua(L.k(t, 10.2, 11.1));
  let cx = h.x, cy = h.y - 20, z = 1.12;
  cx = L.mez(cx, F.x + 27, cA); cy = L.mez(cy, F.y - 40, cA); z = L.mez(z, 1.5, cA);
  cx = L.mez(cx, F.x + 40, cR); cy = L.mez(cy, F.y - 22, cR); z = L.mez(z, 1.5, cR);
  cx = L.mez(cx, F.x, cD); cy = L.mez(cy, F.y - 34, cD); z = L.mez(z, 1.75, cD);
  if (cP) { const b = L.sua(L.k(t, T.sale, T.sale + 0.5)); cx = F.x + 6; cy = L.mez(F.y + 40, F.y + 96, b); z = L.mez(1.25, 1.0, b); cx = L.mez(cx, F.x, cF); cy = L.mez(cy, F.y + 26, cF); z = L.mez(z, 1.3, cF); }
  let sac = 0; const sc = (a, d, f) => { if (tr > a && tr < a + d) sac = Math.max(sac, f * Math.pow(1 - (tr - a) / d, 1.6)); };
  sc(T.estalla, 0.45, 5); sc(T.pega, 0.7, 9); sc(T.sale, 0.35, 6); if (t > T.sale + 0.2 && t < T.fin) sac = Math.max(sac, 3.4 * (1 - L.k(t, 9.5, T.fin)));
  if (t > 2.4 && t < T.cierra) sac = Math.max(sac, 0.7);
  const q = Math.floor(tr * 40); const sx = (L.az(q, 91) - 0.5) * 2 * sac, sy = (L.az(q, 92) - 0.5) * 2 * sac;
  const vx = CA.x0 + W / 2 / z, vX = CA.x0 + CA.w - W / 2 / z, vy = CA.y0 + H / 2 / z, vY = CA.y0 + CA.h - H / 2 / z; cx = L.lim(cx, vx, vX); cy = L.lim(cy + 0.02 * H / z, vy, vY);
  x.fillStyle = L.tinta; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2 + sx, H / 2 + sy); x.scale(z, z); x.translate(-cx, -cy);
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(CA.lienzo, CA.x0, CA.y0, CA.w, CA.h);

  // marcas que quedan en la calle
  if (t > T.estalla) PO.hoyo(x, oA.x, oA.y + 64, 22, 5, ['#39406a', '#1a1c38'], L.sale(L.k(t, T.estalla, T.estalla + 0.15)));
  if (t > T.pega) PO.hoyo(x, oR.x + 6, oR.y + 26, 36, 9, ['#39406a', '#17162f'], L.sale(L.k(t, T.pega, T.pega + 0.12)));
  const bola = ES.bola(t);
  if (bola) { const pts = [], fin = Math.min(t, T.fin); for (let i = 0; i < 40; i++) { const s = T.sale + 0.12 + i * 0.045; if (s > fin) break; const b = ES.bola(s); pts.push([b.x, b.y + b.R * 0.1, L.lim(b.R / 60, 0.15, 1)]); } PO.zanja(x, pts, 46, t, 1 - L.k(t, 10.2, 11.5) * 0.75); }

  // tinte plano de la escena para que mande el poder
  const tin = (c, k) => { if (k <= 0) return; x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = k; x.fillStyle = c; x.fillRect(cx - W, cy - H, W * 2, H * 2); x.restore(); };
  tin('#5a6fe0', L.k(t, 2.15, 2.35) * (1 - L.k(t, T.estalla, 4.25)) * 0.85); tin('#d0607e', L.k(t, 4.45, 4.8) * (1 - L.k(t, 5.5, 6.2)) * 0.8); tin('#4a3f9a', L.k(t, 6.3, 6.6) * (t < T.suelta ? 1 : 0) * 0.9); if (tr >= T.suelta) tin('#6a4fd0', (1 - L.k(t, 9.7, 10.7)) * 0.9);

  // lista de lo que se dibuja, de atrás hacia adelante
  const lis = [], som = [], enc = []; const pon = (m) => { lis.push(m); if (!m.sinSombra) som.push([m.x, m.y, m.tipo === 'flaco' ? 9 : 14]); };
  if (!ES.fijo) for (const e of J.enemigos) pon({ x: e.x - ES.ox, y: e.y - ES.oy, tipo: e.tipo, f: e.fase + t * 1.3, mira: e.mira });
  else if (t < T.estalla) ES.grupoA.forEach((m, i) => { // jaladas en espiral, estiradas hacia el centro
    const d0 = Math.hypot(m.x - oA.x, m.y - 14 - oA.y), a0 = Math.atan2(m.y - 14 - oA.y, m.x - oA.x), ti = T.orbe + 0.15 + d0 / 520 + L.az(i, 4) * 0.12, k = L.lim((t - ti) / (0.75 + d0 / 420), 0, 1); if (k <= 0) { const w = Math.min(t, ti) - T.azul, l = Math.hypot(F.x - m.x, F.y - m.y) || 1, av = Math.max(0, Math.min(l - 36, 18 * w)); return pon({ ...m, x: m.x + (F.x - m.x) / l * av + (t > T.orbe ? (L.az(Math.floor(t * 40), i) - 0.5) * 1.4 : 0), y: m.y + (F.y - m.y) / l * av, f: m.f + t * 1.3 }); }
    const w = ti - T.azul, l = Math.hypot(F.x - m.x, F.y - m.y) || 1, av = Math.max(0, Math.min(l - 36, 18 * w)), X0 = m.x + (F.x - m.x) / l * av, Y0 = m.y + (F.y - m.y) / l * av, d1 = Math.hypot(X0 - oA.x, Y0 - 14 - oA.y), a1 = Math.atan2(Y0 - 14 - oA.y, X0 - oA.x), kk = Math.pow(k, 1.9), qued = 23 + L.az(i, 6) * 7, ap = L.sua(L.k(t, T.cierra, T.estalla - 0.1)), d = L.mez(L.mez(d1, qued, kk), 4, ap), a = a1 - kk * 2.6 - Math.max(0, t - ti - 0.6) * 5.5 * kk;
    const es = Math.sin(Math.PI * Math.min(1, k * 1.02)) * 0.75; pon({ ...m, x: oA.x + Math.cos(a) * d, y: oA.y + 14 + Math.sin(a) * d * 0.92, f: m.f + t * 2.4, ang: a, ex: 1 + es, ey: 1 - es * 0.42, giro: -kk * 5 - Math.max(0, t - ti) * 4 * kk, k: L.mez(1, 0.66, kk) * (1 - ap * 0.65), sinSombra: k > 0.25, orbita: kk > 0.4 ? (Math.sin(a) > 0 ? 1 : -1) : 0 });
  });
  // B
  if (t > 3.6 && t < T.pega + 0.02) ES.grupoB.forEach((m, i) => { const v = Math.max(0, 5.0 - t); pon({ x: F.x + 74 + (m[0] - 112) * 0.95 + v * 44, y: F.y + m[1] + Math.sin(i) * v * 6, tipo: m[2], f: t * 1.5 + i * 0.37, mira: -1, plano: tr > T.pega && tr < T.pega + 0.12 ? (Math.floor((tr - T.pega) * 30) % 2 ? '#ffffff' : L.tinta) : 0 }); });
  // C
  if (tr > T.suelta) ES.grupoC.forEach((m, i) => { const pos = (s) => [F.x + m[0] * 0.98, F.y + m[1] - (s - T.suelta) * 13]; let tc = ES['tc' + i]; if (tc == null) { tc = 99; for (let s = T.sale; s < T.fin; s += 1 / 120) { const b = ES.bola(s), p = pos(s); if (Math.hypot(p[0] - b.x, p[1] - 14 - b.y) < b.R * 1.02 + 5 || (b.y > p[1] - 14 && s - T.sale > 0.3)) { tc = s + Math.max(0, Math.abs(p[0] - b.x) - b.R) / 420; break; } } ES['tc' + i] = tc; }
    const p = pos(Math.min(t, tc)), u = t - tc; if (u > 0) { const b = ES.bola(tc), l = Math.hypot(p[0] - b.x, p[1] - b.y) || 1; if (u < 0.09) pon({ x: p[0] + (L.az(q, i) - 0.5) * 4, y: p[1], tipo: m[2], f: i, plano: u < 0.05 ? '#ffffff' : L.tinta, sinSombra: 1, enc: 1 }); else enc.push(() => ES.rompe(x, p[0], p[1], u - 0.09, (p[0] - b.x) / l * 58, -30, ['#ffffff', '#cf6bff', '#3d0a9c', '#0d0a20'], i * 11 + 3, 0.62)); return; }
    const cerca = L.k(-u, 0.3, 0); pon({ x: p[0] + (cerca ? (L.az(q, i) - 0.5) * 3 * cerca : 0), y: p[1], tipo: m[2], f: t * (1.5 - cerca) + i * 0.37, mira: p[0] < F.x ? 1 : -1, plano: cerca > 0.75 ? '#3d0a9c' : 0 }); });

  // Goyo
  const P = GO.poses, M = GO.mezcla, tramo = (a, d) => L.k(t, a, a + d); let pose;
  const paso = (t * 1.55) % 1;
  if (!ES.fijo) pose = GO.camina(paso);
  else if (tr < T.suelta) {
    pose = M(GO.camina(ES.paso0 == null ? (ES.paso0 = paso) : ES.paso0), P.quieto, L.sua(tramo(T.azul, 0.14)));
    const va = (b, a, d, f) => { const k = tramo(a, d); if (k > 0) pose = M(pose, b, f ? f(k) : L.sua(k)); }; const reb = (k) => L.sale(k, 4);
    va(P.azulPrep, T.azul + 0.08, 0.18); va(P.azul, T.orbe - 0.02, 0.12, reb); va(P.azulCierra, T.cierra, 0.09, reb); va(P.quieto, 4.05, 0.3); va(P.rojoPrep, T.rojoPrep, 0.2); va(P.rojo, T.tiro - 0.22, 0.13, reb); va(P.rojoGolpe, T.tiro, 0.06, reb); va(P.quieto, 5.75, 0.38); va(P.dos, T.dos, 0.24, reb); va(P.junta, T.junta - 0.07, 0.12);
    if (t > T.orbe + 0.1 && t < T.cierra) { pose = { ...pose, by: pose.by + Math.sin(t * 34) * 0.25, tor: pose.tor + Math.sin(t * 9) * 0.012 }; }
  } else { pose = M(P.junta, P.suelta, L.sale(tramo(T.sale - 0.06, 0.1), 4)); const k = tramo(T.sale, 1.3); pose = { ...pose, px: (pose.px || 0) - 3.4 * L.sale(k, 2), tor: pose.tor - 0.05 * Math.sin(t * 40) * (1 - k) * 0.4 }; pose = M(pose, P.quieto, L.sua(tramo(10.35, 0.5))); }
  const vi = (a, b, m) => (t > a && t < b ? m : 0), vie = vi(T.orbe, T.cierra, 1.0) + vi(T.pega, 5.8, -1.5 * (1 - L.k(t, 5.2, 5.8))) + vi(T.dos + 0.1, T.junta + 1, 1) + (tr > T.suelta ? 2 * (1 - L.k(t, 9.4, 10.3)) : 0);
  if (vie) pose = { ...pose, capa: (pose.capa || 0) + vie * (1.6 + Math.sin(t * 23) * 0.8), pelo: (pose.pelo || 0) + vie * (1.3 + Math.sin(t * 27 + 1) * 0.7) };
  let luz = null; const LU = (c, k, lado) => { if (k > 0) luz = { c, k, lado }; };
  LU('#45d4ff', L.k(t, T.orbe, 2.4) * (1 - L.k(t, 3.9, 4.1)), 1); LU('#ff5a4c', L.k(t, 4.6, 4.9) * (1 - L.k(t, 5.6, 6.0)), 1); LU('#cf6bff', (tr > T.dos + 0.1 && tr < T.suelta) ? 1 : tr >= T.suelta ? 1 - L.k(t, 9.6, 10.2) : 0, 1);

  for (const s of som) CA.sombra(x, s[0], s[1], s[2], s[2] * 0.3, 'rgba(20,18,52,.62)'); CA.sombra(x, F.x === h.x ? h.x : F.x, (ES.fijo ? F.y : h.y) + 0.4, 13, 3.6, 'rgba(20,18,52,.7)');

  // Azul, capa de atrás
  let azulR = 0, aX = oA.x, aY = oA.y; if (ES.fijo && t >= T.orbe && t < T.estalla) { const k = L.k(t, T.orbe, T.orbe + 0.3), m = [F.x + 24, F.y - 45], v = L.sua(k); aX = L.mez(m[0], oA.x, v); aY = L.mez(m[1], oA.y, v) - Math.sin(v * Math.PI) * 6; azulR = L.mez(2, 19, L.sale(k)) + 9 * L.k(t, 2.5, T.cierra) + Math.sin(t * 30) * 0.5; const c = L.k(t, T.cierra, T.estalla - 0.06); azulR = L.mez(azulR, 5, Math.pow(c, 0.5)); const kA = L.k(t, T.orbe + 0.15, 2.7) * (1 - 0.4 * c); PO.azulVivo(x, aX, aY, oA.x, oA.y + 62, azulR, t, kA, -1); }
  const goyo = { y: F.y, dib: () => { x.save(); x.translate(ES.fijo ? F.x : h.x, ES.fijo ? F.y : h.y); GO.dibuja(x, pose, luz ? { luz } : {}); x.restore(); } }; if (!ES.fijo) goyo.y = h.y;
  const frente = lis.filter((m) => m.orbita === 1); lis.filter((m) => m.orbita !== 1).concat([goyo]).sort((a, b) => (a.orbita || 0) - (b.orbita || 0) || a.y - b.y).forEach((m) => m.dib ? m.dib() : ES.maldicion(x, m));
  if (azulR) { PO.azulVivo(x, aX, aY, oA.x, oA.y + 62, azulR, t, L.k(t, T.orbe + 0.15, 2.7), 1); frente.forEach((m) => ES.maldicion(x, m)); }
  if (ES.fijo && t < T.estalla + 0.7) { PO.azulCierre(x, oA.x, oA.y, t - T.estalla + (tr > 3.8 && t >= T.estalla ? 0.02 : 0), t); if (t > T.estalla) ES.grupoA.forEach((m, i) => { const a = i * 2.4; ES.rompe(x, oA.x, oA.y + 14, t - T.estalla, Math.cos(a) * 60, Math.sin(a) * 50, ['#1c5cff', '#45d4ff', '#2a1c4c', '#7a5aa8'], i * 9 + 1, 0.55); }); }

  // Rojo
  if (ES.fijo && t > 4.3 && t < 6.3) { const m = GO.ultimaMano.b, pu = [F.x + m[0] + 6.5, F.y + m[1] - 0.6]; if (t > 4.55 && t < T.tiro) PO.rojoCarga(x, pu[0], pu[1], L.k(t, 4.55, 4.95), t);
    if (t >= T.tiro && t < T.pega) { PO.rojoTiro(x, pu, [oR.x, oR.y + 4], L.k(t, T.tiro, T.pega - 0.02), t); L.estrella(x, pu[0], pu[1], 13, 9, 3, PO.rojo.c); L.estrella(x, pu[0], pu[1], 8, 9, 4, PO.rojo.w); L.aro(x, pu[0] + 6, pu[1], 17, 4, PO.rojo.w, 4, 1.2, 1); }
    if (t >= T.pega) { PO.rojoGolpe(x, oR.x, oR.y + 4, t - T.pega + 0.012, t, 0); ES.grupoB.forEach((e, i) => { const X = F.x + 74 + (e[0] - 112) * 0.95, Y = F.y + e[1], a = Math.atan2(Y - 14 - oR.y, X - oR.x); ES.rompe(x, X, Y, t - T.pega - 0.02, 60 + Math.cos(a) * 70, Math.sin(a) * 70, ['#ff6a52', '#2a1c4c', '#7a5aa8', '#ffb067'], i * 13 + 2, 0.9); }); } }

  // Púrpura: los dos orbes en las manos
  if (t > T.dos + 0.12 && tr < T.retrato) { const a = GO.ultimaMano.a, b = GO.ultimaMano.b, k = L.sale(L.k(t, T.dos + 0.12, T.dos + 0.4)), j = L.sua(L.k(t, T.junta - 0.07, T.retrato)), A = [L.mez(F.x + a[0] - 5, F.x + 12, j), F.y + a[1] - 7], B = [L.mez(F.x + b[0] + 5, F.x + 20, j), F.y + b[1] - 7]; for (const [o, C, p] of [[A, PO.azul, 0], [B, PO.rojo, 1]]) { L.lineas(x, o[0], o[1], 13, 13 + 30 * k, 13, 1.8, p ? C.c : C.l, PO.paso(t, 20) + p * 7, true); PO.cintas(x, o[0], o[1], 6.4 * k, t + p, C, -1, 5, k); PO.esfera(x, o[0], o[1], 6.8 * k, t, C, { g: p ? 1 : -1, vel: 9 }); PO.cintas(x, o[0], o[1], 6.4 * k, t + p, C, 1, 5, k); } for (let i = 0; i < 2; i++) L.rayo(x, A, B, 1.3, i ? PO.mora.l : '#ffffff', PO.paso(t, 24) * 3 + i, 0.13, 0.5, PO.mora.b); }
  if (bola && t < T.fin + 0.1) { if (bola.u < 0.22) { const m = GO.ultimaMano.b, k = bola.u / 0.22; L.estrella(x, F.x + m[0] + 6, F.y + m[1], 78 * L.sale(k) * (1 - k * 0.5), 15, 6, L.tinta); L.estrella(x, F.x + m[0] + 6, F.y + m[1], 70 * L.sale(k) * (1 - k * 0.6), 15, 6, PO.mora.c); L.estrella(x, F.x + m[0] + 6, F.y + m[1], 50 * L.sale(k) * (1 - k), 13, 8, '#ffffff'); }
    PO.purpura(x, bola.x, bola.y, bola.R, Math.PI / 2 + 0.04, t); }
  for (const f of enc) f();
  // cierre: jirones morados y humo que se apaga
  if (t > 9.2 && t < 11.7) for (let g = 0; g < 8; g++) { const s = T.sale + 0.9 + g * 0.125, k = L.lim((t - s) / 1.3, 0, 1); if (k <= 0 || k >= 1) continue; const b = ES.bola(T.sale + 0.42 + g * 0.115), lado = g % 2 ? 1 : -1, r = 13 * Math.sin(Math.PI * Math.pow(k, 0.45)) + 0.01, X = b.x + lado * (37 + k * 9), Y = b.y + 8 - k * 24, bo = []; for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI; bo.push(i === 5 ? [X, Y, r] : [X + Math.cos(a) * r * 1.15, Y - Math.sin(a) * r * 0.55 + r * 0.25, r * (0.5 + L.az(i, g) * 0.35)]); } L.humo(x, bo, ['#2a1760', '#4b2a9c', '#7d52d6'], 1.3); }
  x.restore();
  if (bola && t < T.fin) L.lineas(x, W / 2, H * 0.55, 215, 330, 30, 7, '#ffffff', PO.paso(t, 20), true);
  if (tr > T.pega && tr < T.pega + 0.035) { x.fillStyle = 'rgba(255,240,220,.85)'; x.fillRect(0, 0, W, H); }
};

// ---------- el corte a la cara ----------
ES.retrato = (x, t) => {
  const T = ES.T, W = VW, H = VH, u = (t - T.retrato) / (T.congela - T.retrato), fr = t >= T.congela, s = PO.paso(t, 16), uf = (t - T.congela) / (T.suelta - T.congela), pal = fr ? RE.frio : RE.pal;
  x.save(); x.scale(W / 206, H / 420); const z = 1.06 + 0.05 * L.lim(u, 0, 1) + (fr ? 0.07 + uf * 0.02 : 0), sa = fr ? 0 : 1.4 * u; x.translate(103 + (L.az(s, 1) - 0.5) * sa * 2, 210 + (L.az(s, 2) - 0.5) * sa * 2); x.scale(z, z); x.translate(-103, -210);
  const en = 1 - L.sale(L.lim((t - T.retrato) / 0.12, 0, 1), 3); 
  // fondo partido, borde en zigzag que tiembla
  const zz = []; for (let i = 0; i <= 13; i++) zz.push([112 + (i % 2 ? 15 : -15) * (0.6 + L.az(i, fr ? 3 : s) * 0.8) - (i - 6.5) * 3, -20 + i * 36]);
  x.fillStyle = pal.fI; x.fillRect(-30, -30, 270, 480); L.poli(x, [...zz, [250, 450], [250, -30]], pal.fD);
  const OX = 150, OY = 238;
  if (fr) { L.lineas(x, OX, OY, 60, 420, 46, 15, '#ffffff', 5); L.lineas(x, OX, OY, 70, 420, 30, 11, '#7a1dff', 15); }
  else { x.save(); x.beginPath(); x.rect(-30, -30, 270, 480); x.clip(); L.lineas(x, OX, OY, 70, 400, 26, 11, '#1c5cff', s, true); L.lineas(x, OX, OY, 80, 400, 16, 7, '#45d4ff', s + 5, true); x.beginPath(); [...zz, [250, 450], [250, -30]].forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.clip(); x.fillStyle = pal.fD; x.fillRect(-30, -30, 290, 480); L.lineas(x, OX, OY, 60, 400, 34, 11, '#ff2436', s, true); L.lineas(x, OX, OY, 80, 400, 22, 7, '#ff8a5c', s + 5, true); x.restore(); }
  x.save(); x.translate(-en * 60, 0); RE.dibuja(x, pal, { v: fr ? 1.4 : Math.sin(t * 17) * 0.9 + 0.6, sonrisa: L.sua(L.lim((u - 0.35) / 0.4, 0, 1)) }); RE.brazo(x, pal, 150, 352 + en * 80, 0.08); x.restore();
  if (!fr) { // dos orbes que se buscan
    const k = Math.pow(L.lim(u, 0, 1), 2.1), a = t * (5 + 9 * u), d = 62 * (1 - k) + 3, A = [OX + Math.cos(a + 3.1) * d * 0.95 - en * 80, OY + Math.sin(a + 3.1) * d * 0.5], B = [OX + Math.cos(a) * d * 0.95 + en * 80, OY + Math.sin(a) * d * 0.5], R = 19 + 4 * u;
    const or = (o, C, g) => { PO.cintas(x, o[0], o[1], R * 0.78, t + g, C, -1, 5, 1); PO.esfera(x, o[0], o[1], R, t, C, { g, vel: 9 }); PO.cintas(x, o[0], o[1], R * 0.78, t + g, C, 1, 5, 1); };
    if (Math.sin(a) > 0) { or(A, PO.azul, -1); or(B, PO.rojo, 1); } else { or(B, PO.rojo, 1); or(A, PO.azul, -1); }
    for (let i = 0; i < 2; i++) L.rayo(x, A, B, 3.2, i ? PO.mora.l : '#ffffff', s * 3 + i, 0.2, 1.1, PO.mora.b);
    if (u > 0.9) { L.estrella(x, OX, OY, 60 * L.k(u, 0.9, 1), 13, s, L.tinta); L.estrella(x, OX, OY, 54 * L.k(u, 0.9, 1), 13, s, '#ffffff'); }
  } else { const R = 33 + 5 * L.sale(L.lim(uf * 3, 0, 1)); L.estrella(x, OX, OY, R * 2.5, 17, 4, L.tinta, 0, 1); L.estrella(x, OX, OY, R * 2.25, 17, 4, '#ffffff', 0, 1); L.estrella(x, OX, OY, R * 1.75, 15, 6, '#a02bff'); PO.esfera(x, OX, OY, R, T.congela, { b: '#0a0912', s: '#3d0a9c', c: '#7a1dff', l: '#cf6bff', w: '#ffffff' }, { vel: 8, nucleo: 0.26 }); for (let i = 0; i < 5; i++) { const a = -0.75 + i * 0.62; L.rayo(x, [OX + Math.cos(a) * R, OY + Math.sin(a) * R], [OX + Math.cos(a + 0.3) * R * (2.3 + L.az(i, 3)), OY + Math.sin(a + 0.3) * R * (2.3 + L.az(i, 4))], 4, '#ffffff', i * 5, 0.16, 1.8); } }
  x.restore();
  if (fr && t - T.congela < 0.034) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); }
  if (t > T.suelta - 0.07) { x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H); }
};
