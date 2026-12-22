'use strict';
/* Sangre perforante: rayo de sangre que atraviesa todo en línea y cuesta vida. Medidas (SAN) y sellos (fino, abanico, cura). */
registraArte('sangre-punta', 3, 1);
registraArte('boton-sangre', 2, 1);

const SAN = { espera: 4.0, prepara: 0.08, pose: 0.20, alcance: 120, busca: 160, largo: 160, dano: 55, fuerza: 40, tEmp: 0.06,
  costo: 4, minVida: 10, dura: 0.26, ancho: 3, tPunta: 0.07, salida: 8,
  lienzos: 6, tLienzo: 0.045,                           // el rayo se prepara en 6 lienzos y se muestra uno cada 0.045 s (sale, lleno x2, se seca x3)
  gotasRayo: 6, gotasGolpe: 2, gotasMaxMonstruos: 3, gotaCuadro: 0.08, gotaVel: [60, 110], gotaGrav: 300 };
const COLOR_SANGRE = { borde: '#5c1030', medio: '#b0203a', brillo: '#f04848', centro: '#fcfbf9' };
registraArte('sangre-gota', 4);                         // 4 cuadros 6x6, centro = la gota

// Sellos de la Sangre perforante (máximo 2 de los 3).
const SELLOS_SAN = {
  fino: { nombre: 'Más fino y rápido', texto: 'Sale cada 3 s y llega más lejos, pero más delgado y pega menos.', espera: 3.0, dano: 45, largo: 200, ancho: 2 },
  abanico: { nombre: 'Abanico', texto: '3 rayos en abanico por el mismo costo de vida.', dano: 30, angulo: 0.30 },
  cura: { nombre: 'Cura al matar', texto: '1 de vida por cada 5 monstruos que mata el rayo (máx. 2 por disparo).', bajas: 5, cura: 1, maxDisparo: 2 },
};

const selloSan = (id) => { const hb = J && J.habs.find((x) => x.id === 'sangre'); return !!hb && hb.sellos.includes(id); };

let sangreMata = false;                                 // verdadero mientras el rayo está dañando (para «Cura al matar»)
let sangreCuraDisparo = 0;                              // curas ya dadas en este disparo
AL_MORIR.push(() => {
  if (!sangreMata || !selloSan('cura')) return;
  const h = J.heroe, S = SELLOS_SAN.cura;
  J.sangreBajas = (J.sangreBajas || 0) + 1;             // la cuenta se guarda entre disparos
  if (J.sangreBajas < S.bajas) return;
  J.sangreBajas -= S.bajas;
  if (sangreCuraDisparo >= S.maxDisparo) return;
  sangreCuraDisparo++;
  h.vida = Math.min(h.vidaMax, h.vida + S.cura);
});

// Rayo en 6 lienzos de pixeles enteros (rectángulos de 1 px): 0 sale; 1-2 lleno; 3-5 se seca.
// Capas del lleno: borde 5, medio 3, brillo 1 (arriba del centro) y centro blanco a rayas (6 sí, 3 no) que avanzan; los bultos que viajan
// (donde sin(k·π·6 − cuadro·1.4) > 0.6) hacen el borde de 7 y el medio de 5. Con «Más fino» todo 2 px más delgado (mínimo 1).
function dibujoRayo(x0, y0, x1, y1, fino) {
  const m = 5, minx = Math.floor(Math.min(x0, x1)) - m, miny = Math.floor(Math.min(y0, y1)) - m;
  const w = Math.ceil(Math.abs(x1 - x0)) + m * 2 + 1, h = Math.ceil(Math.abs(y1 - y0)) + m * 2 + 1;
  const horiz = Math.abs(x1 - x0) >= Math.abs(y1 - y0), n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
  const fx = (g) => (fino ? Math.max(1, g - 2) : g);
  const lienzos = [];
  for (let c = 0; c < SAN.lienzos; c++) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d');
    const sale = c === 0, seca = c >= 3;
    const hasta = sale ? Math.floor(n * 0.7) : n;       // al salir, el rayo crece desde la mano
    const rotoHasta = seca ? n * (c - 2) / 3 : 0;       // al secarse se rompe empezando por la mano
    const gb = seca ? (c === 3 ? fx(3) : 1) : fx(5), gm = seca ? (c === 3 ? 1 : 0) : fx(3);
    const gbulto = [fx(7), fx(5)];
    // dibuja una capa: color, grueso (o función del paso), desplazamiento perpendicular
    const capa = (color, grueso, desv, filtro) => {
      g.fillStyle = color;
      for (let i = 0; i <= hasta; i++) {
        if (filtro && !filtro(i)) continue;
        const k = n ? i / n : 0, px = Math.round(x0 + (x1 - x0) * k) - minx, py = Math.round(y0 + (y1 - y0) * k) - miny;
        const gr = typeof grueso === 'function' ? grueso(k) : grueso;
        if (gr <= 0) continue;
        const o = (desv || 0) - (gr >> 1);
        if (horiz) g.fillRect(px, py + o, 1, gr); else g.fillRect(px + o, py, gr, 1);
      }
    };
    const bulto = (k) => !seca && Math.sin(k * Math.PI * 6 - c * 1.4) > 0.6;
    const roto = seca ? (i) => i >= rotoHasta || (i % 8) < 5 : null;
    capa(COLOR_SANGRE.borde, (k) => (bulto(k) ? gbulto[0] : gb), 0, roto);
    if (gm > 0) capa(COLOR_SANGRE.medio, (k) => (bulto(k) ? gbulto[1] : gm), 0, roto);
    if (!seca) {
      capa(COLOR_SANGRE.brillo, 1, -1);                  // brillo pegado al lado de arriba del centro
      const fase = c * 3;
      capa(COLOR_SANGRE.centro, 1, 0, (i) => (((i - fase) % 9) + 9) % 9 < 6);
    }
    lienzos.push(cv);
  }
  return { lienzos, x: minx, y: miny };
}

// Gotas: salen de lado al rayo (±90°), con un poco de caída.
function sueltaGotas(ox, oy, a, x1, y1, golpeados) {
  const reparte = (cx, cy, cuantas) => {
    if (OPC.ligero) cuantas = Math.ceil(cuantas / 2);
    for (let k = 0; k < cuantas; k++) {
      const lado = a + (Math.random() < 0.5 ? -1 : 1) * Math.PI / 2, v = SAN.gotaVel[0] + Math.random() * (SAN.gotaVel[1] - SAN.gotaVel[0]);
      J.gotas.push({ x: cx, y: cy, vx: Math.cos(lado) * v, vy: Math.sin(lado) * v, t: 0 });
    }
  };
  for (let k = 0; k < SAN.gotasRayo; k++) { const u = Math.random(); reparte(ox + (x1 - ox) * u, oy + (y1 - oy) * u, 1); }
  for (const e of golpeados.slice(0, SAN.gotasMaxMonstruos)) reparte(e.x, centroY(e), SAN.gotasGolpe);
}

// Punta de las manos de Itadori en el cuadro del disparo.
function manoSan(ox, oy) {
  const h = J.heroe, p = ITA_MOVS.sangre.mlejos[2];
  if (!esItadoriNuevo() || !J.hab) return [ox, oy];
  return [h.x + itaMira(J.hab.dx, h.mira) * (p[0] + 2), h.y + p[1]];
}

function disparaRayo(ox, oy, a, dano, fino) {
  const largo = fino ? SELLOS_SAN.fino.largo : SAN.largo;
  const dx = Math.cos(a), dy = Math.sin(a), x1 = ox + dx * largo, y1 = oy + dy * largo;
  const medio = (fino ? SELLOS_SAN.fino.ancho : SAN.ancho);
  sangreMata = true;
  const golpeados = [];
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    if (distSegmento(e.x, centroY(e), ox, oy, x1, y1) > medio + e.radio * 0.8) continue;
    golpea(e, dx, dy, dano, SAN.fuerza, SAN.tEmp, 'sangre');
    golpeados.push(e);
    if (golpeados.length <= 3) efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
  }
  sangreMata = false;
  if (!J.rayos) J.rayos = [];
  const [mx, my] = manoSan(ox, oy);                      // solo dibujo: el rayo nace en las manos
  J.rayos.push({ ...dibujoRayo(mx, my, x1, y1, fino), t: 0 });
  if (!J.gotas) J.gotas = [];
  sueltaGotas(mx, my, a, x1, y1, golpeados);
  efecto('sangre-punta', 0, 3, SAN.tPunta, mx, my);
  efecto('sangre-punta', 0, 3, SAN.tPunta, x1, y1);
  return golpeados.length;
}

function ejecutaSan(hab) {
  const h = J.heroe, S = SELLOS_SAN, fino = selloSan('fino'), abanico = selloSan('abanico');
  sangreCuraDisparo = 0;
  if (h.vida > SAN.minVida) h.vida = Math.max(SAN.minVida, h.vida - SAN.costo);   // cuesta vida, pero nunca te deja en menos de 10
  SONIDO.toca('sangre');
  const a = Math.atan2(hab.dy, hab.dx), ox = h.x + hab.dx * SAN.salida, oy = h.y - PECHO + hab.dy * SAN.salida;
  const dano = abanico ? S.abanico.dano : fino ? S.fino.dano : SAN.dano;
  let n = 0;
  if (abanico) for (const k of [-1, 0, 1]) n += disparaRayo(ox, oy, a + k * S.abanico.angulo, dano, fino);
  else n = disparaRayo(ox, oy, a, dano, fino);
  J.sacude = Math.max(J.sacude, n ? 0.10 : 0.05);
  vibra(15);
}

function actualizaSan(dt) {
  if (J.gotas && J.gotas.length) {
    for (const g of J.gotas) { g.t += dt; g.vy += SAN.gotaGrav * dt; g.x += g.vx * dt; g.y += g.vy * dt; }
    J.gotas = J.gotas.filter((g) => g.t < SAN.gotaCuadro * 4);
  }
  if (!J.rayos) return;
  for (const r of J.rayos) r.t += dt;
  J.rayos = J.rayos.filter((r) => r.t < SAN.dura);
}

CAPAS.encima.push(() => {
  if (!J) return;
  if (J.rayos) for (const r of J.rayos) ctx.drawImage(r.lienzos[Math.min(SAN.lienzos - 1, Math.floor(r.t / SAN.tLienzo))], r.x, r.y);
  if (J.gotas && J.gotas.length) {
    const sp = ARTE['sangre-gota'];
    for (const g of J.gotas) ctx.drawImage(sp.cuad[Math.min(3, Math.floor(g.t / SAN.gotaCuadro))].der, Math.round(g.x) - 3, Math.round(g.y) - 3);
  }
});

HABILIDADES.sangre = {
  nombre: 'Sangre perforante', texto: 'Rayo de sangre que atraviesa todo en línea. Cuesta un poco de vida.',
  get espera() { return selloSan('fino') ? SELLOS_SAN.fino.espera : SAN.espera; },
  alcance: SAN.alcance, busca: SAN.busca, prepara: SAN.prepara, pose: SAN.pose, poses: [2, 3],
  sellos: SELLOS_SAN,
  ejecuta: ejecutaSan,
  actualiza: actualizaSan,
};
