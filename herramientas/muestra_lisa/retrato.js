'use strict';
/* Goyo de cerca, para el instante de Púrpura. Espacio de 206 x 420. */
const RE = {};
RE.pal = { fI: '#0d2f9e', fD: '#a10f2c', tinta: '#0a0912', piel: '#ffe2cf', pielS: '#b56c8a', pielN: '#5d2f66', pelo: '#ffffff', peloS: '#aab8f0', peloSS: '#5f69bd', banda: '#141220', bandaS: '#07060c', bandaL: '#6d68b8', ropa: '#2b2960', ropaS: '#0e0c20', luzI: '#4fc8ff', luzD: '#ff4258', diente: '#ffffff', hilo: '#0a0912' };
RE.frio = { fI: '#0a0912', fD: '#0a0912', tinta: '#0a0912', piel: '#ffffff', pielS: '#a02bff', pielN: '#0a0912', pelo: '#ffffff', peloS: '#b94bff', peloSS: '#0a0912', banda: '#0a0912', bandaS: '#0a0912', bandaL: '#a02bff', ropa: '#0a0912', ropaS: '#0a0912', luzI: '#ffffff', luzD: '#ffffff', diente: '#ffffff', hilo: '#ffffff' };

// mechones: valle, punta, valle...  (se cierran por abajo contra la venda)
RE.atras = [[50, 128], [22, 116], [46, 104], [10, 82], [42, 80], [18, 44], [54, 58], [44, 10], [76, 42], [84, -8], [100, 36], [122, -12], [124, 38], [158, 4], [148, 52], [188, 36], [160, 76], [198, 78], [160, 100], [186, 116], [156, 128]];
RE.frente = [[56, 132], [34, 128], [54, 112], [26, 100], [54, 92], [34, 66], [62, 74], [56, 32], [82, 60], [92, 14], [104, 54], [132, 16], [126, 62], [162, 40], [144, 78], [178, 74], [150, 98], [176, 104], [152, 114], [168, 128], [151, 132]];
RE.fleco = [[56, 120], [57, 137], [66, 124], [73, 134], [80, 122], [90, 132], [97, 121], [107, 138], [113, 121], [122, 131], [128, 122], [139, 135], [143, 124], [153, 138], [153, 120]];

RE.mecha = (x, m, v, amp) => { // contorno de picos con curva
  const q = m.map((p, i) => i % 2 ? [p[0] + v * amp * (0.6 + 0.4 * Math.sin(i * 1.7)), p[1] + v * amp * 0.25 * Math.cos(i)] : p);
  x.beginPath(); x.moveTo(q[0][0], q[0][1]);
  for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = mx - 104, dy = my - 128, k = i % 2 ? 0.075 : -0.02; x.quadraticCurveTo(mx + dx * k + dy * 0.05 * (b[0] < 104 ? 1 : -1), my + dy * k, b[0], b[1]); }
  x.lineTo(150, 124); x.lineTo(58, 124); x.closePath(); return q; };

RE.pelo = (x, m, v, P, tonos, grosor) => {
  const amp = 5; let q = RE.mecha(x, m, v, amp); x.fillStyle = tonos[0]; x.fill(); x.save(); x.clip();
  for (let i = 1; i < q.length - 1; i += 2) { const t = q[i], a = q[i - 1], b = q[i + 1], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h = [L.mez(c[0], 104, 0.42), L.mez(c[1], 132, 0.42)], izq = t[0] < 104;
    // cara en sombra de cada mechón y filo de luz del color que le toca
    const s = izq ? b : a, f = izq ? a : b;
    L.poli(x, [t, [L.mez(t[0], s[0], 0.5), L.mez(t[1], s[1], 0.5)], s, h, [L.mez(c[0], t[0], 0.25), L.mez(c[1], t[1], 0.25)]], tonos[1]);
    L.poli(x, [t, [L.mez(t[0], s[0], 0.8), L.mez(t[1], s[1], 0.8)], s, [L.mez(s[0], 104, 0.3), L.mez(s[1], 132, 0.3)]], tonos[2]);
    const lz = izq ? P.luzI : P.luzD, far = Math.abs(t[0] - 104) / 80; if (far > 0.12) L.poli(x, [t, [L.mez(t[0], f[0], 0.55) , L.mez(t[1], f[1], 0.55)], f, [L.mez(f[0], t[0], 0.45) + (c[0] - f[0]) * 0.42 * Math.min(1, far), L.mez(f[1], t[1], 0.45) + (c[1] - f[1]) * 0.42 * Math.min(1, far)]], lz); }
  x.restore(); RE.mecha(x, m, v, amp); x.lineWidth = grosor; x.lineJoin = 'miter'; x.miterLimit = 6; x.strokeStyle = P.tinta; x.stroke(); x.lineJoin = 'round';
  for (let i = 2; i < q.length - 1; i += 2) { const b = q[i]; L.trazo(x, [b, [L.mez(b[0], 104, 0.2) + (b[0] < 104 ? 2 : -2), L.mez(b[1], 132, 0.26)], [L.mez(b[0], 104, 0.3), L.mez(b[1], 132, 0.5)]], grosor * 1.25, P.tinta, L.punta); }
};

RE.manoDos = (x, P) => { // índice y medio juntos hacia arriba; los otros dos recogidos con el pulgar encima. Origen: muñeca.
  const dedo = (p, s) => { x.beginPath(); L.curva(x, p); x.fillStyle = P.piel; x.fill(); x.save(); x.clip(); L.forma(x, s, P.pielS); x.restore(); x.beginPath(); L.curva(x, p); x.lineWidth = 1.5; x.strokeStyle = P.tinta; x.stroke(); };
  // contorno gordo
  const pal = [[-14, 8, 1], [-15, -8], [-18, -24], [-16.5, -41], [-6, -45], [8, -43], [19, -36], [20, -20], [14, -6], [13, 8, 1]];
  const ind = [[-16.4, -36], [-16.2, -56], [-15.0, -74], [-12.8, -84], [-9.6, -87], [-6.6, -84], [-5.6, -73], [-5.4, -56], [-5.2, -36]];
  const med = [[-5.6, -38], [-5.6, -60], [-4.4, -80], [-2.0, -90], [1.4, -92.5], [4.4, -89], [5.0, -76], [5.0, -58], [5.4, -38]];
  const anu = [[4.6, -28], [4.4, -44], [7.0, -50], [11.4, -49.6], [13.8, -44], [13.6, -30], [10.6, -25], [6.6, -25]], men = [[13.0, -28], [13.0, -40], [15.4, -45], [19.4, -43.6], [21.2, -38], [20.6, -27], [17.6, -22.6], [14.4, -24]];
  const pul = [[-17, -13], [-15.6, -24], [-8, -29], [2, -32.4], [10, -35.4], [14.8, -34.6], [15.6, -30.6], [12, -27.2], [4, -23.4], [-3, -18.6], [-9, -9]];
  x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = P.tinta; for (const p of [pal, ind, med, anu, men]) { x.beginPath(); L.curva(x, p); x.stroke(); }
  dedo(pal, [[-20, 12], [-19, -22], [-10, -14], [2, -10], [16, -22], [24, -30], [24, 12]]);
  dedo(med, [[-7, -36], [-6, -60], [-3.4, -80], [-1.8, -78], [-2.4, -58], [-1.6, -36]]);
  dedo(ind, [[-8.8, -36], [-9, -56], [-8, -74], [-6.4, -82], [-3, -80], [-3, -36]]);
  dedo(anu, [[3, -24], [6, -31], [15, -32], [15, -22]]); dedo(men, [[12, -20], [14, -29], [22, -31], [23, -20]]);
  L.trazo(x, [[-15.2, -58.5], [-11.6, -57.6], [-8, -58.4]], 1.2, P.pielS, L.panza); L.trazo(x, [[-4.4, -62], [-0.6, -61], [3.4, -62]], 1.2, P.pielS, L.panza);
  dedo(pul, [[-18, -10], [-12, -19], [-2, -22.4], [8, -27.4], [15, -31], [16, -22], [-6, -4]]);
  L.trazo(x, [[9.4, -33.2], [12.8, -32.8], [14.2, -31.2]], 1.1, P.tinta, L.punta);
  // luz del poder en los filos
  L.trazo(x, [[-14.8, -40], [-14.6, -58], [-13.2, -76]], 2.2, P.luzI, L.panza); L.trazo(x, [[3.8, -48], [3.8, -70], [3.2, -84]], 2.2, P.luzD, L.panza); L.trazo(x, [[20, -38], [19.6, -28]], 1.8, P.luzD, L.panza);
};

/* o: {v viento -1..1, mano 0..1 (sube), sonrisa 0..1} */
RE.dibuja = (x, P, o = {}) => {
  const v = o.v || 0, son = o.sonrisa == null ? 1 : o.sonrisa; x.lineJoin = 'round'; x.lineCap = 'round';
  const lin = (p, w) => { x.beginPath(); L.curva(x, p); x.lineWidth = w; x.strokeStyle = P.tinta; x.stroke(); };
  RE.pelo(x, RE.atras, v, P, [P.peloS, P.peloSS, P.peloSS], 4.5);
  // hombros y saco
  const cuerpo = [[66, 236], [40, 262], [2, 280], [-24, 306], [-40, 440, 1], [250, 440, 1], [236, 306], [206, 280], [166, 260], [146, 236]];
  L.forma(x, cuerpo, P.ropaS); x.save(); x.beginPath(); L.curva(x, cuerpo); x.clip();
  L.poli(x, [[60, 262], [98, 300], [92, 440], [20, 440], [10, 340], [26, 300]], P.ropa); L.poli(x, [[150, 262], [116, 302], [118, 440], [176, 440], [196, 340], [184, 300]], P.ropa);
  L.poli(x, [[-30, 440], [-22, 330], [4, 292], [40, 268], [62, 252], [40, 280], [16, 304], [4, 350], [2, 440]], P.luzI); L.poli(x, [[240, 440], [230, 330], [204, 292], [168, 268], [148, 252], [168, 280], [190, 304], [202, 350], [206, 440]], P.luzD);
  L.poli(x, [[26, 330], [58, 352], [90, 396], [50, 368], [24, 352]], P.tinta); L.poli(x, [[182, 330], [156, 352], [124, 392], [160, 366], [186, 350]], P.tinta); L.poli(x, [[34, 384], [70, 420], [30, 404]], P.tinta);
  L.poli(x, [[62, 300], [84, 330], [90, 372], [74, 336]], P.luzI); L.poli(x, [[150, 298], [128, 330], [122, 368], [138, 334]], P.luzD);
  L.trazo(x, [[106, 286], [105, 340], [106, 440]], 3, P.hilo, () => 1); x.restore(); lin(cuerpo, 5);
  // orejas
  const oI = [[60, 146], [50, 142], [46, 154], [49, 172], [58, 184], [64, 180]], oD = [[148, 146], [157, 142], [161, 154], [158, 172], [150, 184], [144, 180]];
  for (const q of [oI, oD]) { L.forma(x, q, P.pielS); lin(q, 3.6); } L.trazo(x, [[52, 150], [55, 160], [54, 172]], 1.8, P.pielN, L.panza); L.trazo(x, [[156, 150], [153, 160], [154, 172]], 1.8, P.pielN, L.panza);
  // cara
  const cara = [[59, 130], [60, 162], [64, 188], [76, 212], [92, 230], [104, 237], [112, 236], [126, 226], [140, 208], [147, 186], [150, 160], [151, 130]];
  lin(cara, 5.5); L.forma(x, cara, P.piel); x.save(); x.beginPath(); L.curva(x, cara); x.clip();
  L.poli(x, [[50, 150], [160, 150], [160, 168], [136, 172], [118, 170], [112, 176], [100, 172], [78, 176], [66, 178], [50, 172]], P.pielS);          // sombra bajo la venda
  L.poli(x, [[50, 160], [66, 172], [72, 192], [84, 212], [98, 226], [110, 230], [124, 222], [138, 202], [142, 180], [152, 166], [170, 180], [150, 250], [60, 250]], P.pielS); // quijada
  L.poli(x, [[52, 164], [61, 176], [66, 194], [80, 216], [70, 226], [50, 200]], P.luzI); L.poli(x, [[158, 162], [147, 176], [142, 194], [128, 216], [140, 226], [160, 196]], P.luzD);
  L.poli(x, [[106, 172], [115, 184], [113.5, 191], [106, 192], [109, 187]], P.pielS); x.restore();
  L.trazo(x, [[113.6, 180], [116, 187], [111, 190.4], [106, 189.4]], 2.2, P.tinta, L.panza);
  // sonrisa
  const a = [L.mez(92, 85, son), L.mez(208, 203, son)], b = [L.mez(120, 129, son), L.mez(206, 197, son)];
  const boca = [[a[0], a[1], 1], [97, 206.5], [112, 205.5], [b[0], b[1], 1], [124, 208 + son], [110, 214 + 2 * son], [96, 213 + son]];
  L.forma(x, boca, P.diente); x.save(); x.beginPath(); L.curva(x, boca); x.clip(); L.poli(x, [[80, 200], [92, 204], [94, 220], [80, 220]], P.pielN); L.poli(x, [[134, 194], [123, 200], [121, 220], [136, 220]], P.pielN);
  for (const u of [99, 105.5, 112, 118]) L.trazo(x, [[u, 204], [u + 0.3, 209]], 0.9, P.pielS, L.puntaI); x.restore(); lin(boca, 1.8);
  L.trazo(x, [[a[0] - 1.5, a[1] - 3.6], [a[0] + 1, a[1] + 0.8], [97, 206.6], [112, 205.6], [b[0] - 1, b[1] + 0.6], [b[0] + 2.4, b[1] - 4]], 3, P.tinta, L.panza); L.trazo(x, [[102, 221], [109, 222.4], [116, 220.4]], 2, P.pielN, L.panza);
  // venda
  const ven = [[53, 112, 1], [54, 150], [58, 163, 1], [80, 166], [98, 164], [106, 159], [114, 164], [132, 165.5], [151.5, 161, 1], [155, 148], [155, 112, 1]];
  L.forma(x, ven, P.banda); x.save(); x.beginPath(); L.curva(x, ven); x.clip();
  L.poli(x, [[50, 154], [82, 158], [106, 152], [130, 157], [160, 152], [160, 172], [50, 172]], P.bandaS);
  L.poli(x, [[53, 126], [63, 130], [62, 148], [53, 150]], P.luzI); L.poli(x, [[156, 126], [146, 130], [147, 148], [156, 150]], P.luzD);
  L.poli(x, [[72, 124], [96, 122], [88, 146], [76, 146]], P.bandaL); L.poli(x, [[99, 122], [103, 122], [94, 146], [91, 146]], P.bandaL); L.poli(x, [[120, 124], [136, 126], [128, 144], [122, 144]], P.bandaL);
  for (const q of [[[54, 140], [74, 150], [98, 150]], [[152, 138], [134, 150], [114, 149]], [[54, 151], [78, 158], [100, 156]], [[153, 152], [134, 158], [116, 156]]]) L.trazo(x, q, 1.5, P.bandaL, L.panza); x.restore(); lin(ven, 3);
  RE.pelo(x, RE.frente, v * 1.2, P, [P.pelo, P.peloS, P.peloSS], 3.4);
  // mechones que tocan la venda
  const f = RE.fleco.map((p, i) => i % 2 ? [p[0] + v * 1.5, p[1]] : [p[0], p[1]]); x.save(); x.beginPath(); x.moveTo(56, 121); x.lineTo(60, 112); x.lineTo(148, 112); x.lineTo(153, 121); for (let i = f.length - 1; i >= 0; i--) x.lineTo(f[i][0], f[i][1]); x.closePath(); x.fillStyle = P.pelo; x.fill(); x.clip();
  for (let i = 1; i < f.length; i += 2) { const s = f[i][0] < 104 ? 1 : -1, q = f[i + s]; L.poli(x, [f[i], q, [q[0] - s * 1.5, q[1] - 7], [f[i][0] - s * 0.5, f[i][1] - 14]], P.peloS); } x.restore();
  for (let i = 1; i < f.length; i++) L.trazo(x, [f[i - 1], f[i]], 2.6, P.tinta, () => 1);
  // cuello alto por delante
  const cu = [[62, 214, 1], [56, 238], [48, 268], [66, 284], [92, 296], [106, 300], [122, 296], [146, 283], [164, 266], [155, 238], [149, 212, 1], [136, 232], [120, 246], [106, 250], [90, 246], [74, 232]];
  lin(cu, 5); L.forma(x, cu, P.ropaS); x.save(); x.beginPath(); L.curva(x, cu); x.clip();
  L.poli(x, [[74, 236], [92, 252], [102, 256], [102, 306], [74, 294], [66, 262]], P.ropa); L.poli(x, [[138, 236], [122, 250], [111, 256], [111, 306], [136, 292], [146, 260]], P.ropa);
  L.poli(x, [[62, 214], [72, 234], [64, 262], [60, 288], [44, 274], [54, 238]], P.luzI); L.poli(x, [[149, 212], [141, 232], [149, 262], [152, 286], [168, 272], [158, 238]], P.luzD);
  L.poli(x, [[80, 262], [96, 276], [100, 292], [86, 278]], P.tinta); L.poli(x, [[134, 260], [120, 276], [114, 292], [128, 278]], P.tinta); L.trazo(x, [[106, 250], [106, 300]], 2.6, P.hilo, () => 1); x.restore(); lin(cu, 2.6);
};
RE.brazo = (x, P, mx, my, g) => { // manga y mano al frente
  x.save(); x.translate(mx, my); x.rotate(g); x.scale(1.12, 1.12);
  const man = [[-17, 0, 1], [-22, 40], [-28, 150, 1], [40, 150, 1], [24, 40], [17, 0, 1]]; x.beginPath(); L.curva(x, man); x.lineWidth = 6; x.strokeStyle = P.tinta; x.stroke(); L.forma(x, man, P.ropaS); x.save(); x.beginPath(); L.curva(x, man); x.clip();
  L.poli(x, [[-10, 0], [8, 0], [14, 50], [20, 150], [-14, 150], [-12, 50]], P.ropa); L.poli(x, [[-20, 0], [-14, 0], [-18, 50], [-22, 150], [-34, 150]], P.luzI); L.poli(x, [[18, 0], [13, 0], [18, 44], [30, 150], [44, 150]], P.luzD); L.poli(x, [[-18, 26], [2, 38], [16, 34], [0, 46]], P.tinta); L.poli(x, [[20, 58], [-2, 74], [-16, 70], [2, 82]], P.tinta); x.restore();
  RE.manoDos(x, P); const p = [[-18, -2], [0, 2], [18, -2], [18.6, 8], [0, 12], [-18.6, 8]]; L.forma(x, p, P.ropa); x.beginPath(); L.curva(x, p); x.lineWidth = 2; x.strokeStyle = P.tinta; x.stroke(); x.restore(); };
