'use strict';
/* Dibujo: pintar suelo, personajes, efectos, botones y marcador. */
// ---------- pintar ----------
function sombra(x, y, ancho) {
  const r = Math.max(3, (ancho >> 1) - 1);
  ctx.fillRect(x - r + 2, y - 2, r * 2 - 3, 1);
  ctx.fillRect(x - r, y - 1, r * 2 + 1, 3);
  ctx.fillRect(x - r + 2, y + 2, r * 2 - 3, 1);
}

let marcadorAntes = '';
function pintaMarcador() {
  const clave = J.nivel + '|' + Math.floor(J.t) + '|' + J.bajas + '|' + Math.round(J.xp / J.xpMeta * 100);
  if (clave === marcadorAntes) return;
  marcadorAntes = clave;
  elXp.style.width = Math.min(100, J.xp / J.xpMeta * 100) + '%';
  elNivel.textContent = 'Nv ' + J.nivel;
  elTiempo.textContent = reloj(J.t);
  elBajas.textContent = J.bajas + ' ☠';
}

// Número revuelto pero siempre igual para el mismo lugar: decide qué pieza toca y cómo va volteada.
function revuelve(a, b, k) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 2147483647)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

// Pone una pieza de la hoja en el mundo. `o`: 1 = espejo a lo ancho, 2 = espejo a lo alto, 4 = acostada.
function pieza(sx, sy, sw, sh, x, y, o, cx, cy) {
  const dw = (o & 4) ? sh : sw, dh = (o & 4) ? sw : sh;
  if (x + dw <= cx || y + dh <= cy || x >= cx + VW || y >= cy + VH) return;
  let a = 1, b = 0, c = 0, d = 1, e = x - cx, f = y - cy;
  if (o & 4) { a = 0; b = 1; c = 1; d = 0; }
  if (o & 1) { a = -a; c = -c; e += dw; }
  if (o & 2) { b = -b; d = -d; f += dh; }
  ctx.setTransform(a, b, c, d, e, f);
  ctx.drawImage(hojaSuelo, sx, sy, sw, sh, 0, 0, sw, sh);
}

function pintaSuelo(cx, cy) {
  const i0 = Math.floor(cx / PASO), i1 = Math.floor((cx + VW) / PASO);
  const j0 = Math.floor(cy / PASO), j1 = Math.floor((cy + VH) / PASO);
  for (let j = j0; j <= j1; j++) {
    for (let i = i0; i <= i1; i++) {
      const x = i * PASO, y = j * PASO;
      let h = revuelve(i, j, 1);                                   // manzana (acera)
      pieza((h % N_MANZANAS) * MZ, 0, MZ, MZ, x, y, (h >>> 8) & 7, cx, cy);
      for (let k = 2; k <= 3; k++) {                               // calle a la derecha y calle abajo
        h = revuelve(i, j, k);
        const n = ((h >>> 4) % 4) ? h % N_CEBRAS : N_CEBRAS + (h >>> 6) % (N_TRAMOS - N_CEBRAS);
        const o = (h >>> 8) & 3;
        if (k === 2) pieza(n * CL, MZ, CL, MZ, x + MZ, y, o, cx, cy);
        else pieza(n * CL, MZ, CL, MZ, x, y + MZ, o | 4, cx, cy);
      }
      h = revuelve(i, j, 4);                                       // cruce
      pieza((h % N_CRUCES) * CL, MZ * 2, CL, CL, x + MZ, y + MZ, (h >>> 8) & 7, cx, cy);
    }
  }
}

// Botón con espera: cuadro gris y encima el de color llenándose de abajo hacia arriba.
function pintaBoton(sp, bx, by, frac) {
  if (frac >= 1) { ctx.drawImage(sp.cuad[0].der, bx, by); return; }
  ctx.drawImage(sp.cuad[1].der, bx, by);
  const filas = Math.floor(sp.h * frac);
  if (filas > 0) ctx.drawImage(sp.cuad[0].der, 0, sp.h - filas, sp.w, filas, bx, by + sp.h - filas, sp.w, filas);
}

// Arco del Barrido en dos pasadas: la mitad de arriba va debajo de los personajes y la de abajo encima.
function pintaArco(a, hx, hy, arriba) {
  if (a.t < 0) return;
  const sp = ARTE[a.hoja], k = Math.min(sp.n - 1, Math.floor(a.t / BAR.tArco));
  const cu = sp.cuad[k], im = a.mira > 0 ? cu.der : cu.izq, mitad = sp.h >> 1;
  ctx.drawImage(im, 0, arriba ? 0 : mitad, sp.w, mitad, hx - (sp.w >> 1), hy - 6 - mitad + (arriba ? 0 : mitad), sp.w, mitad);
}

// Muerte de monstruos: 0-70 ms silueta blanca; 70-220 ms aplastado y borrado con tramado (sin transparencia a medias); chispas con contorno.
function pintaFantasmas() {
  for (const g of J.fantasmas) {
    if (g.t < FANT.blanco) {
      ctx.drawImage(g.sil, g.px - (g.w >> 1), g.py - g.h + 1 - g.brinco);
    } else if (g.t < FANT.blanco + FANT.aplasta) {
      const w = Math.round(g.w * 1.3), h = Math.max(1, Math.round(g.h * 0.7));
      if (!g.lienzo) {
        g.lienzo = document.createElement('canvas');
        g.lienzo.width = w; g.lienzo.height = h;
        const x = g.lienzo.getContext('2d');
        x.imageSmoothingEnabled = false;
        x.drawImage(g.im, 0, 0, g.w, g.h, 0, 0, w, h);
      }
      const tt = g.t - FANT.blanco, etapa = tt < 0.05 ? 0 : tt < 0.09 ? 1 : tt < 0.12 ? 2 : 3;
      while (g.etapa < etapa) {                          // cada etapa quita más pixeles, siempre enteros
        g.etapa++;
        const x = g.lienzo.getContext('2d');
        x.globalCompositeOperation = 'destination-out';
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const quita = g.etapa === 1 ? !(i & 1) && !(j & 1) : g.etapa === 2 ? !((i + j) & 1) : !(i & 1) && ((i + j) & 1) === 1;
          if (quita) x.fillRect(i, j, 1, 1);
        }
        x.globalCompositeOperation = 'source-over';
      }
      ctx.drawImage(g.lienzo, g.px - (w >> 1), g.py + 1 - h);
    }
    ctx.fillStyle = COLOR.oscuro;
    for (const c of g.chis) { const x = Math.round(c.x), y = Math.round(c.y); ctx.fillRect(x - 1, y - 1, 4, 4); }
    for (const c of g.chis) { ctx.fillStyle = c.c; ctx.fillRect(Math.round(c.x), Math.round(c.y), 2, 2); }
  }
  // chispa roja del golpe recibido: estallido irregular de 3 cuadros
  for (const f of J.golpesFx) {
    const lista = GOLPE_CUADROS[Math.min(2, Math.floor(f.t / (GOLPE_FX.dur / 3)))], cx = Math.round(f.x), cy = Math.round(f.y);
    ctx.fillStyle = '#140f1d';
    for (const [dx, dy] of lista) { const x = cx + dx * f.v, y = cy + dy; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    for (const [dx, dy, c] of lista) { ctx.fillStyle = c === 3 ? '#f04848' : '#b0203a'; ctx.fillRect(cx + dx * f.v, cy + dy, 1, 1); }
  }
}
const GOLPE_CUADROS = [
  [[0, 0, 3], [1, 0, 3], [-1, 1, 2], [0, -1, 2]],
  [[0, 0, 3], [1, 0, 3], [-1, 0, 3], [2, -1, 2], [-2, 1, 2], [0, 1, 2], [1, -2, 2], [-1, -1, 2], [1, 2, 2]],
  [[2, -1, 2], [-2, 1, 2], [1, -3, 2], [-1, 2, 2], [3, 1, 2]],
];

function pinta() {
  const h = J.heroe;
  const hx = Math.round(h.x), hy = Math.round(h.y);
  let cx = hx + Math.round(J.cdx) - (VW >> 1), cy = hy + Math.round(J.cdy) - Math.round(VH * 0.55);
  if (J.sacude > 0) { cx += Math.random() < 0.5 ? -1 : 1; cy += Math.random() < 0.5 ? -1 : 1; }
  if (J.temblor > 0) { cx += Math.round((Math.random() * 2 - 1) * J.temblor); cy += Math.round((Math.random() * 2 - 1) * J.temblor); }   // temblor fuerte (Yogo)

  pintaSuelo(cx, cy);
  ctx.setTransform(1, 0, 0, 1, -cx, -cy);
  for (const f of CAPAS.fondo) f(cx, cy);

  // quiénes están a la vista, ordenados de arriba a abajo
  const vista = [];
  for (const e of J.enemigos) {
    if (e.x > cx - 20 && e.x < cx + VW + 20 && e.y > cy - 6 && e.y < cy + VH + 34) vista.push(e);
  }
  for (const r of J.rotos) {
    if (r.x > cx - 20 && r.x < cx + VW + 20 && r.y > cy - 6 && r.y < cy + VH + 34) vista.push(r);
  }
  vista.push(h);
  if (J.altares) for (const a of J.altares) {
    if (a.x > cx - 40 && a.x < cx + VW + 40 && a.y > cy - 6 && a.y < cy + VH + 70) vista.push({ altar: a, x: a.x, y: a.y, px: a.x, py: a.y, sp: ARTE.altar });
  }
  vista.sort((a, b) => a.y - b.y);

  ctx.fillStyle = COLOR.sombra;
  for (const e of vista) {
    if (e === h) { sombra(hx, hy + (esGoyo() || esItadoriNuevo() ? 1 : 0), ARTE.heroe.w + 2); continue; }
    // Posición dibujada: solo cambia si se movió más de un pixel; los empujones de medio pixel no la hacen temblar.
    if (e.px === undefined || Math.abs(e.x - e.px) >= 1.5) e.px = Math.round(e.x);
    if (e.py === undefined || Math.abs(e.y - e.py) >= 1.5) e.py = Math.round(e.y);
    sombra(e.px, e.py, e.sp.w);
  }

  // polvo de los pies (debajo de los personajes)
  for (const p of J.polvo) {
    ctx.fillStyle = p.color;
    ctx.fillRect(Math.round(p.x), Math.round(p.y - p.t / 0.25 * 2.5), 1, 1);
  }

  // estelas del esquivar (debajo del héroe)
  for (const st of h.estelas) {
    if (esItadoriNuevo()) { itaDibuja('ita-estela-esq', st.t < 0.06 ? 0 : 1, st.mira, Math.round(st.x), Math.round(st.y)); continue; }
    const cu = hojaH('heroe-esquivar').cuad[st.t < 0.06 ? 1 : 2];
    ctx.drawImage(st.mira > 0 ? cu.der : cu.izq, Math.round(st.x) - 13, Math.round(st.y) - 27);
  }

  // estelas de la Embestida (debajo del héroe): cuadro recién dejado y cuadro ralo
  for (const st of J.estelasE) {
    if (esItadoriNuevo()) { itaDibuja('ita-estela-emb', st.t < 0.06 ? 0 : 1, st.mira, Math.round(st.x), Math.round(st.y)); continue; }
    const sp = ARTE['heroe-embestida'], cu = sp.cuad[st.t < 0.06 ? 3 : 4];
    ctx.drawImage(st.mira > 0 ? cu.der : cu.izq, Math.round(st.x) - (sp.w >> 1), Math.round(st.y) - sp.h + 1);
  }

  // mitad de arriba del arco del Barrido (debajo de los personajes)
  for (const a of J.arcos) pintaArco(a, hx, hy, true);

  // energía en el suelo: rombo dorado
  for (const g of J.gemas) {
    const x = Math.round(g.x), y = Math.round(g.y), r = g.v >= 5 ? 3 : 2;
    ctx.fillStyle = COLOR.oscuro;
    ctx.fillRect(x - r, y - 1, r * 2 + 1, 3);
    ctx.fillRect(x - 1, y - r, 3, r * 2 + 1);
    ctx.fillRect(x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1);
    ctx.fillStyle = COLOR.oro;
    ctx.fillRect(x - r + 1, y, r * 2 - 1, 1);
    ctx.fillRect(x, y - r + 1, 1, r * 2 - 1);
    if (r > 2) ctx.fillRect(x - 1, y - 1, 3, 3);
    ctx.fillStyle = COLOR.oroClaro;
    ctx.fillRect(x, y, 1, 1);
  }

  // escombros y efectos de suelo: encima del suelo, debajo de héroe y monstruos
  for (const c of J.escombros) {
    if (c.t < SIS.parpadea && Math.floor(c.t / 0.1) % 2 === 1) continue;
    const sp = ARTE.escombros;
    ctx.drawImage(sp.cuad[c.forma].der, Math.round(c.x) - (sp.w >> 1), Math.round(c.y) - sp.h + 1);
  }
  for (const f of J.efectos) {
    if (!f.suelo) continue;
    const sp = ARTE[f.hoja];
    ctx.drawImage(sp.cuad[f.renglon * sp.n + cuadroEfecto(f)].der, Math.round(f.x) - f.ax, Math.round(f.y) - f.ay);
  }
  // grietas brillando (sello del Golpe sísmico): encima de los efectos de suelo, debajo de héroe y monstruos
  for (const z of J.zonas) {
    const G = SELLOS_SIS.grietas;
    if (z.t < G.empieza || (z.fin - z.t < G.parpadea && Math.floor(z.t / G.parp) % 2 === 1)) continue;
    const sp = ARTE[z.grande ? 'sismico-grietas-grande' : 'sismico-grietas'], ax = sp.w >> 1, ay = z.grande ? 50 : 36;
    ctx.drawImage(sp.cuad[Math.floor(z.t / G.tiempoCuadro) % sp.n].der, Math.round(z.x) - ax, Math.round(z.y) - ay);
  }

  // rastro de la Embestida: manchas de energía en el suelo, también debajo de los personajes
  for (const r of J.rastros) {
    const S = SELLOS_EMB.estela;
    if (S.dur - r.t < S.parpadea && Math.floor(r.t / 0.08) % 2 === 1) continue;
    const sp = ARTE['embestida-estela'];
    for (const m of r.manchas) {
      if (r.t < m.nace) continue;
      ctx.drawImage(sp.cuad[Math.floor((r.t + m.fase) / S.tCuadro) % sp.n].der, Math.round(m.x) - (sp.w >> 1), Math.round(m.y) - (sp.h >> 1));
    }
  }

  for (const f of CAPAS.suelo) f(cx, cy);

  for (const e of vista) {
    if (e === h) {
      for (const f of CAPAS.heroeAtras) f(hx, hy);
      if (esGoyo()) { pintaGoyo(hx, hy); for (const f of CAPAS.heroeFrente) f(hx, hy); continue; }   // Goyo: su dibujo propio (goyo.js)
      if (!aspectoForma()) { pintaItadori(hx, hy); for (const f of CAPAS.heroeFrente) f(hx, hy); continue; }   // Itadori: itadori.js; aquí abajo, la forma
      const blanco = h.inv > 0 && (h.inv > 0.6 - GOLPE_FX.blanco || Math.floor(h.inv / 0.07) % 2 === 1);   // primero blanco fijo, luego parpadeo
      const empuja = h.inv > 0.6 - GOLPE_FX.empuje;                     // empuje solo de dibujo: la posición real no cambia
      const ar = J.arma;
      let sp, cu, mira = h.mira, ox = 0, oy = 0, col = h.cuadro;
      const defHab = J.hab && HABILIDADES[J.hab.id], gancho = (defHab && defHab.cuadroHeroe ? defHab.cuadroHeroe(J.hab) : null) || cuadroManji();
      if (gancho) {                                     // la habilidad en curso dice qué dibujo del héroe toca
        sp = ARTE[gancho.hoja];
        cu = sp.cuad[gancho.cuadro];
        mira = gancho.mira;
        oy = gancho.oy || 0;                            // la habilidad puede subir al héroe del suelo (Patada)
      } else if (J.apRapida) {                          // apertura rápida de dominio: la pose de la seña (forma.js)
        const po = J.apRapida.pose;
        sp = hojaH(po.hoja);
        cu = sp.cuad[(po.fila || 0) * sp.n + (po.col || 0)];
      } else if (h.esqT > 0) {
        sp = hojaH('heroe-esquivar');
        cu = sp.cuad[0];
        mira = h.esqMira;
      } else if (ar.pose >= 0) {
        sp = hojaH('heroe-golpes');
        if (!h.moviendo) { if (ar.pose === 2 || ar.pose === 4) col = 1; else if (ar.pose === 3 || ar.pose === 5) col = 6; }
        // Mientras la hoja no tenga 6 renglones, arranca y lanza (4 y 5) usan los renglones 2 y 3.
        const fila = ar.pose >= 4 && sp.filas < 6 ? ar.pose - 2 : ar.pose;
        cu = sp.cuad[fila * sp.n + col];
        if (Math.abs(ar.dx) >= 0.15) mira = ar.dx > 0 ? 1 : -1;
        const t = ar.durPose - ar.tPose;                // tiempo desde que empezó la pose
        const k = ar.pose === 2 ? -1 : ar.pose === 3 ? (t < 0.09 ? 3 : 1) : ar.pose === 4 ? 0 : ar.pose === 5 ? 2 : (t < 0.06 ? 2 : 0);
        ox = Math.round(ar.dx * k); oy = Math.round(ar.dy * k);
      } else {
        sp = hojaH('heroe');
        cu = sp.cuad[h.cuadro];
      }
      const im = mira > 0 ? (blanco ? cu.derB : cu.der) : (blanco ? cu.izqB : cu.izq);
      let sx = hx - (sp.w >> 1) + ox, sy = hy - sp.h + 1 + oy;
      if (empuja) { sx += Math.round((h.golpeUx || 0) * GOLPE_FX.px); sy += Math.round((h.golpeUy || 0) * GOLPE_FX.px); }
      ctx.drawImage(im, sx, sy);
      dfxHeroe(mira > 0 ? cu.der : cu.izq, sx, sy, blanco);
      if (ar.evo && h.esqT <= 0 && !aspectoForma()) {     // evolución del básico: los puños son fuego azul
        // Hoja «fuego-<hoja del héroe>»: mismos cuadros que la hoja del héroe (4 parpadeos de 0.08 s, uno tras otro),
        // celda con margen por lado; se pinta encima del héroe, en su mismo lugar y con su mismo espejo.
        const fz = ARTE['fuego-' + (gancho ? gancho.hoja : ar.pose >= 0 ? 'heroe-golpes' : 'heroe')], ic = sp.cuad.indexOf(cu);
        if (fz && ic >= 0) {
          const fc = fz.cuad[(Math.floor(J.t / 0.08) % 4) * sp.cuad.length + ic].der, mg = (fz.w - sp.w) >> 1;
          if (mira > 0) ctx.drawImage(fc, sx - mg, sy - mg);
          else { ctx.save(); ctx.translate(sx - mg + fz.w, sy - mg); ctx.scale(-1, 1); ctx.drawImage(fc, 0, 0); ctx.restore(); }
        }
      }
      if (!ar.evo && !gancho && h.esqT <= 0 && !aspectoForma() && (ar.pose === 2 || ar.pose === 3)) {   // llama azul en el puño
        let px = ar.pose === 2 ? 16 : 19, py = ar.pose === 2 ? 10 : 12;
        if (mira < 0) px = sp.w - px - 10;
        if (col === 1 || col === 2 || col === 4 || col === 6 || col === 8) py += 1;
        ctx.drawImage(ARTE['puno-aura'].cuad[Math.floor(J.t / 0.05) % 3].der, sx + px, sy + py);
      }
      for (const f of CAPAS.heroeFrente) f(hx, hy);
    } else if (e.altar) {
      pintaAltar(e);
    } else if (e.pinta) {
      e.pinta(e);                                       // dibujo propio (Yogo)
    } else if (e.rompible || e.roto) {
      pintaRompible(e);
    } else {
      const sp = e.sp;
      const brinco = sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2;
      const cu = sp.cuad[e.cuadro];
      const blanco = e.golpe > 0;
      const im = e.mira > 0 ? (blanco ? cu.derB : cu.der) : (blanco ? cu.izqB : cu.izq);
      pintaMonstruo(e, im, e.px - (sp.w >> 1), e.py - sp.h + 1 - brinco);
    }
  }

  pintaFantasmas();

  // marcas sobre la cabeza de los monstruos (por encima de todos)
  for (const e of vista) {
    if (e === h || !(e.marca > 0)) continue;
    const brinco = e.sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2;
    const mc = ARTE.marca;
    ctx.drawImage(mc.cuad[Math.floor(J.t / 0.2) % 2].der, e.px - (mc.w >> 1), e.py - e.sp.h + 1 - brinco - 2 - mc.h);
  }

  // fuego azul de los monstruos que se queman (evolución del básico)
  for (const e of vista) {
    if (e === h || !(e.quemaT > 0) || e.muerto) continue;
    const brinco = e.sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2, qa = ARTE['quema-azul'];
    ctx.drawImage(qa.cuad[Math.floor(J.t / 0.1) % qa.n].der, e.px - (qa.w >> 1), e.py - e.sp.h + 1 - brinco - 1 - qa.h);
  }

  // estrellitas de los aturdidos: sobre la cabeza (y sobre la marca si la tiene)
  for (const e of vista) {
    if (e === h || !(e.atur > 0)) continue;
    const brinco = e.sp.n > 1 ? 0 : Math.floor((J.t + e.fase) / 0.26) % 2, st = ARTE.aturdido;
    let arriba = e.py - e.sp.h + 1 - brinco - 2;
    if (e.marca > 0) arriba -= ARTE.marca.h + 2;
    ctx.drawImage(st.cuad[Math.floor(J.t / 0.12) % 3].der, e.px - (st.w >> 1), arriba - st.h);
  }

  // vida del héroe, bajo sus pies (en el título no)
  if (J.estado !== 'titulo') {
    ctx.fillStyle = COLOR.oscuro;
    ctx.fillRect(hx - 10, hy + 5, 20, 4);
    ctx.fillStyle = COLOR.rojo;
    ctx.fillRect(hx - 9, hy + 6, Math.round(18 * h.vida / h.vidaMax), 2);
  }

  // mitad de abajo del arco del Barrido (encima de los personajes)
  for (const a of J.arcos) pintaArco(a, hx, hy, false);

  // rocas lanzadas (encima de los personajes) con su sombrita en el suelo
  for (const r of J.rocas) {
    const sp = ARTE[r.chica ? 'roca-chica' : 'roca'], x = Math.round(r.x), y = Math.round(r.y);
    if (!r.chica) {
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = COLOR.oscuro;
      ctx.fillRect(x - 2, y + ROC.sombraAbajo, 4, 1);
      ctx.fillRect(x - 3, y + ROC.sombraAbajo + 1, 6, 1);
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(sp.cuad[Math.floor(r.t / ROC.tCuadro) % sp.n].der, x - (sp.w >> 1), y - (sp.h >> 1));
  }

  // efectos de los golpes (encima de los personajes)
  const pintaEfecto = (f) => {
    const sp = ARTE[f.hoja], k = cuadroEfecto(f);
    ctx.drawImage(sp.cuad[f.renglon * sp.n + k].der, Math.round(f.x) - (sp.w >> 1), Math.round(f.y) - (sp.h >> 1));
  };
  const tras = J.efectos.filter((f) => f.tras);               // rayos del Black Flash: Itadori se vuelve a pintar encima para que se vea quién pega
  tras.forEach(pintaEfecto);
  if (tras.length && esItadoriNuevo()) pintaItadori(hx, hy);
  for (const f of J.efectos) if (!f.suelo && !f.tras) pintaEfecto(f);
  for (const c of J.ecos) {                                   // chispas juntándose donde va a caer el eco
    if (!c.espera) continue;
    const sp = ARTE['divergente-espera'], k = Math.max(0, Math.min(2, Math.floor((1 - c.t / c.dur) * 3)));
    ctx.drawImage(sp.cuad[k].der, Math.round(c.x) - (sp.w >> 1), Math.round(c.y) - (sp.h >> 1));
  }
  for (const c of J.chispas) {
    ctx.fillStyle = c.color;
    const t = c.vida > 0.12 ? 2 : 1;
    ctx.fillRect(Math.round(c.x), Math.round(c.y), t, t);
  }

  for (const f of CAPAS.encima) f(cx, cy);

  // palanca
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (palanca && J.estado === 'jugando') {
    const k = DPR / ESC;
    const ox = Math.round(palanca.ox * k), oy = Math.round(palanca.oy * k);
    const px = Math.round(palanca.x * k), py = Math.round(palanca.y * k);
    ctx.globalAlpha = 0.45;
    ctx.drawImage(aro, ox - RADIO_PALANCA, oy - RADIO_PALANCA);
    ctx.globalAlpha = 0.6;
    ctx.drawImage(perilla, px - 8, py - 8);
    ctx.globalAlpha = 1;
  }
  if (J.estado === 'jugando') {
    const manual = false;                               // el modo manual y los botones de habilidad se quitaron (noche v3)
    const ult = ARTE['boton-ulti'];
    pintaBotonUlti();                                   // medidor de la forma / Santuario (forma.js)
    const frac = esGoyo() ? goyoFracBoton() : J.heroe.esqEspera > 0 ? Math.max(0, 1 - J.heroe.esqEspera / ESQ.espera) : 1;
    pintaBoton(ARTE['boton-esquivar'], VW - 64 - 14, VH - 36 - 14, frac);
    if (esGoyo()) pintaGoyoBoton(VW - 64 - 14, VH - 36 - 14);   // puntitos de cargas (solo si hay más de una)
    if (esGoyo()) pintaBotonPurpura();                  // Púrpura de Goyo (goyo.js)
    else if (!enForma()) pintaBotonEstrella();               // la estrella con su contador (divergente.js)
  }
  if (J.estado === 'titulo' && ARTE['titulo-logo']) {   // logo del título: 1 pixel del dibujo = 1 pixel del juego
    const lg = ARTE['titulo-logo'];
    ctx.drawImage(lg.cuad[0].der, (VW - lg.w) >> 1, Math.round(VH * 0.18 - lg.h / 2));
  }
  for (const f of CAPAS.interfaz) f();
  if (!marcador.hidden) pintaMarcador();
}
