'use strict';
/* Dibujos que comparten los dos dominios (diseño en docs/rehacer-dominios.md): la mancha de tinta que crece y el túnel de
   rayos. Todo a un solo tamaño de pixel. Los usan goyo-vacio.js, forma.js y choque.js. */
registraArte('tinta-niveles', 1);                           // mapa de 640x640: cuanto más claro el pixel, más tarde se mancha
registraArte('vacio-fondo', 1);                             // espacio de 640x640 que cierra en los cuatro lados
registraArte('vacio-agujero', 8);                           // agujero negro 232x232, gira en 8 cuadros
registraArte('goyo-ojos', 3);                               // franja de 300x74: cerrados, a medias, abiertos
registraArte('letrero-expansion', 1);
registraArte('letrero-vacio', 1);
registraArte('letrero-ryoiki', 1);
registraArte('letrero-santuario', 1);

const colorABGR = (h) => (255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
const DFX = { L: 640, niv: null, w: 0, h: 0, cv: null, x: null, img: null, px: null, tun: null };
function dfxPrepara() {
  if (!DFX.niv) {
    const L = DFX.L, c = document.createElement('canvas');
    c.width = c.height = L;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(ARTE['tinta-niveles'].cuad[0].der, 0, 0);
    const d = x.getImageData(0, 0, L, L).data;
    DFX.niv = new Uint8Array(L * L);
    for (let i = 0; i < L * L; i++) DFX.niv[i] = d[i * 4];
  }
  if (DFX.w !== VW || DFX.h !== VH) {
    DFX.w = VW; DFX.h = VH;
    DFX.cv = document.createElement('canvas'); DFX.cv.width = VW; DFX.cv.height = VH;
    DFX.x = DFX.cv.getContext('2d');
    DFX.img = DFX.x.createImageData(VW, VH);
    DFX.px = new Uint32Array(DFX.img.data.buffer);
    DFX.tun = null;
  }
}
const dfxDobla = (k) => { const L = DFX.L; k = k < 0 ? -k : k; return k >= L ? Math.max(0, 2 * L - 2 - k) : k; };   // fuera del mapa: espejo
// Recorre la pantalla y pinta en DFX.px según el nivel de tinta de cada pixel. La mancha nace en (mx, my); p: 0 nada … 1 todo.
function dfxMancha(p, mx, my, dentro, filo, ancho, fuera) {
  dfxPrepara();
  const L = DFX.L, C = L >> 1, N = DFX.niv, w = VW, h = VH, px = DFX.px;
  const dx = Math.max(mx, w - mx), dy = Math.max(my, h - my), lejos = Math.hypot(dx, dy), esc = Math.min(1, 318 / Math.max(dx, dy, 1));   // si el mapa no alcanza se estira (en espejo salen formas simétricas)
  const u = p * Math.min(256, 52 + lejos * esc / 320 * 190) + 1;
  mx = Math.round(mx); my = Math.round(my);
  if (!DFX.col || DFX.col.length !== w) DFX.col = new Int32Array(w);
  for (let x = 0; x < w; x++) DFX.col[x] = dfxDobla(C + Math.floor((x - mx) * esc));
  for (let y = 0, i = 0; y < h; y++) {
    const fila = dfxDobla(C + Math.floor((y - my) * esc)) * L;
    for (let x = 0; x < w; x++, i++) { const v = N[fila + DFX.col[x]]; px[i] = v >= u ? fuera : v >= u - ancho ? filo : dentro; }
  }
  DFX.x.putImageData(DFX.img, 0, 0);
}
// Mancha de un color. orilla: [color, ancho] del filo. Con «hueco» la mancha destapa: se pinta solo lo que falta por manchar.
function pintaMancha(p, mx, my, color, orilla, hueco, ox = 0, oy = 0) {
  if (p <= 0) { if (hueco) { ctx.fillStyle = color; ctx.fillRect(ox, oy, VW, VH); } return; }
  const c = colorABGR(color), co = orilla ? colorABGR(orilla[0]) : c, an = orilla ? orilla[1] : 0;
  if (hueco) dfxMancha(p, mx, my, 0, an ? co : 0, an, c); else dfxMancha(p, mx, my, c, co, an, 0);
  ctx.drawImage(DFX.cv, ox, oy);
}
// Lo mismo, pero dentro de la mancha se ve otro dibujo: pinta(x) lo pone en un lienzo del tamaño de la pantalla.
let dfxCapa = null;
function pintaManchaCon(p, mx, my, orilla, pinta, ox = 0, oy = 0) {
  if (p <= 0) return;
  if (!dfxCapa || dfxCapa.width !== VW || dfxCapa.height !== VH) { dfxCapa = document.createElement('canvas'); dfxCapa.width = VW; dfxCapa.height = VH; }
  const x = dfxCapa.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.globalCompositeOperation = 'source-over';
  pinta(x);
  x.globalCompositeOperation = 'destination-in';
  dfxMancha(p, mx, my, 0xff000000, 0xff000000, 0, 0);
  x.drawImage(DFX.cv, 0, 0);
  ctx.drawImage(dfxCapa, ox, oy);
  if (orilla) { dfxMancha(p, mx, my, 0, colorABGR(orilla[0]), orilla[1], 0); ctx.drawImage(DFX.cv, ox, oy); }
}

// ---------- túnel de rayos ----------
const TUN_B = 900, TUN_Z = 512;                             // rayos alrededor y largo de cada tira
const TUN_PAL = {
  vacio: { fondo: ['#05040f', '#0d0a26', '#1a1040'], rayos: ['#3b1a78', '#5a24b8', '#7a3cf0', '#a45cff', '#d83cc0', '#ff5aa0', '#ff9ae4', '#7ee8ff'], punta: '#ffffff' },
};
function dfxPreparaTunel(pal) {
  if (DFX.tun && DFX.tun.pal === pal) return;
  const P = TUN_PAL[pal], w = VW, h = VH, R = new Uint32Array(TUN_B * TUN_Z);
  let s = 77; const az = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const fo = P.fondo.map(colorABGR), ra = P.rayos.map(colorABGR), pu = colorABGR(P.punta);
  for (let b = 0; b < TUN_B;) {
    const n = az() < 0.62 ? 1 : az() < 0.75 ? 2 : 3 + Math.floor(az() * 3), base = fo[Math.floor(az() ** 1.6 * 3)], tira = new Uint32Array(TUN_Z).fill(base);
    const cuantos = 1 + Math.floor(az() * 3);
    for (let q = 0; q < cuantos; q++) {
      const z0 = Math.floor(az() * TUN_Z), largo = 50 + Math.floor(az() * 170), col = ra[Math.floor(az() * ra.length)];
      for (let k = 0; k < largo; k++) tira[(z0 + k) % TUN_Z] = k > largo - 16 - largo * 0.2 ? pu : col;
    }
    for (let k = 0; k < n && b < TUN_B; k++, b++) R.set(tira, b * TUN_Z);
  }
  DFX.tun = { pal, R, idx: new Uint32Array(w * h), mx: -1, my: -1 };
}
function pintaTunel(pal, t, mx, my, hueco) {                 // t en segundos; hueco: radio del punto de fuga
  dfxPrepara(); dfxPreparaTunel(pal);
  const T = DFX.tun, w = VW, h = VH, px = DFX.px;
  mx = Math.round(mx); my = Math.round(my);
  if (T.mx !== mx || T.my !== my) {
    T.mx = mx; T.my = my;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
      const dx = x + 0.5 - mx, dy = y + 0.5 - my, r = Math.hypot(dx, dy);
      const b = Math.min(TUN_B - 1, Math.floor((Math.atan2(dy, dx) / (Math.PI * 2) + 0.5) * TUN_B)), z = Math.min(TUN_Z - 1, Math.floor(Math.log(r + 1) / 6.7 * TUN_Z));
      T.idx[i] = b * TUN_Z + z;
    }
  }
  const sh = Math.floor(t * 900), R = T.R, I = T.idx, M = TUN_Z - 1;
  for (let i = 0; i < w * h; i++) { const q = I[i]; px[i] = R[(q & ~M) | ((q + TUN_Z * 64 - sh) & M)]; }
  DFX.x.putImageData(DFX.img, 0, 0);
  ctx.drawImage(DFX.cv, 0, 0);
  if (hueco > 0) { discoDuro(mx, my, hueco + 3, '#1a1040'); discoDuro(mx, my, hueco, '#05040f'); }
}
function discoDuro(cx, cy, r, color) {                       // círculo de bordes duros, fila por fila
  ctx.fillStyle = color;
  for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) {
    const w = Math.sqrt(Math.max(0, r * r - (y + 0.5) ** 2));
    if (w > 0) ctx.fillRect(Math.round(cx - w), Math.round(cy + y), Math.round(w * 2), 1);
  }
}
// Anillo de un pixel, elíptico (ry = r * plano), con huecos: cada = se pinta 1 tramo sí y otro no.
function anilloFino(cx, cy, r, plano, color, salto = 0) {
  if (r < 1) return;
  ctx.fillStyle = color;
  const ry = Math.max(1, r * plano), M = Math.round(ry), n = Math.max(8, Math.ceil(r * 6.3)), tope = salto ? 4 : 9999;
  for (let y = -M; y <= M; y++) {                           // renglón por renglón: tramos enteros, no pixel por pixel
    const a = Math.min(1, Math.max(0, Math.abs(y) - 0.5) / ry), b = Math.min(1, (Math.abs(y) + 0.5) / ry);
    const xo = Math.round(r * Math.sqrt(1 - a * a)), xi = Math.min(xo, Math.round(r * Math.sqrt(1 - b * b)) + (b < 1 ? 1 : 0));
    for (let x = xi; x <= xo; x += tope) {
      const l = Math.min(tope, xo - x + 1);
      for (const s of [1, -1]) {
        if (salto && Math.floor((Math.atan2(y * r, s * x * ry) / (Math.PI * 2) + 1) * n / salto) % 3 === 2) continue;
        ctx.fillRect(Math.round(cx) + (s > 0 ? x : -x - l + 1), Math.round(cy) + y, l, 1);
      }
    }
  }
}
// Dibujo que entra de golpe: 0 a 1 en «dur» segundos, con un pasito de más y regreso (en pixeles enteros).
const golpeEntra = (t, dur) => { const k = Math.max(0, Math.min(1, t / dur)); return k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2; };
// ¿Se está abriendo un dominio (o acaba de abrirse)? Los demás letreros esperan su turno.
function dominioAbriendo() {
  const v = J.gv, S = J.forma && J.forma.sant;
  return !!((v && (v.pose || v.parp || v.ap || (v.vac && v.vac.cinta > 0))) || J.apRapida || (S && (S.fase === 'abre' || S.nombreT > 0)));
}

// ---------- el héroe resalta dentro de un dominio ----------
// Filo claro de 1 px (y otro oscuro por fuera) alrededor del héroe, pintado encima de los monstruos: se le encuentra aunque
// esté rodeado. Con un golpe no se pone blanco como ellos: conserva su dibujo y el filo parpadea en rojo.
let DFX_HEROE = null;                                       // último dibujo del héroe en este cuadro
const DFX_FILOS = new WeakMap();
function dfxHeroe(im, x, y, golpe) { DFX_HEROE = { im, x, y, golpe }; }
function dfxFilo(im, col) {
  let m = DFX_FILOS.get(im);
  if (!m) DFX_FILOS.set(im, (m = {}));
  if (m[col]) return m[col];
  const c = document.createElement('canvas'), x = c.getContext('2d'), s = silueta(im, col);
  const o = silueta(im, '#0b0a18');
  c.width = im.width + 4; c.height = im.height + 4;
  for (const [dx, dy] of [[0, 2], [4, 2], [2, 0], [2, 4], [1, 1], [3, 1], [1, 3], [3, 3]]) x.drawImage(o, dx, dy);
  for (const [dx, dy] of [[1, 2], [3, 2], [2, 1], [2, 3]]) x.drawImage(s, dx, dy);
  x.globalCompositeOperation = 'destination-out';
  x.drawImage(im, 2, 2);
  return (m[col] = c);
}
CAPAS.encima.push(() => {
  const d = DFX_HEROE; DFX_HEROE = null;
  if (!d || !J) return;
  const F = J.forma, S = F && F.sant, col = J.gv && J.gv.vac ? '#a8d4ff' : S && S.fase === 'normal' && vistaDentro(S) ? '#ffd9a0' : null;
  if (!col) return;
  ctx.drawImage(d.im, d.x, d.y);
  ctx.drawImage(dfxFilo(d.im, d.golpe ? '#f04848' : col), d.x - 2, d.y - 2);
});
