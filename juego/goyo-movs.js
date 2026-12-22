'use strict';
/* Goyo, etapa D: sus 4 movimientos que salen solos (se ganan de los jefes; 2 lugares). Diseño: docs/diseno-goyo-yogo.md (B9).
   Se carga después de goyo-vacio.js y NO edita goyo.js: envuelve actualizaGoyo y goyoSprite.
   Estado de la partida: J.gm = { movs: [{ id, sellos: [] }], ... }. Los ids se guardan como desbloqueos (tienda.js).
   Funciones que llaman otros archivos: goyoCartasMovs() (cartas.js: cartasSellosExtra). */

for (const id of ['relampago', 'patada-infinito', 'azul-maximo', 'inversa']) registraArte('boton-' + id, 2, 1);   // 48x24: 2 cuadros de 24x24 (normal y gris)

// ---------- números (se ajustan jugando) ----------
const GM = {
  lugares: 2,                                              // movimientos que Goyo puede tener a la vez
  // Golpe relámpago
  rel: { espera: 6, alcance: 120, dano: 60, junto: 16, tSale: 0.08, tGolpe: 0.14, tOtro: 0.26, tVuelve: 0.14, tVuelve2: 0.12, aturde: 1, empuje: 120, empT: 0.1, inv: 0.5 },
  // Patada del Infinito
  pat: { espera: 4, n: 6, gatillo: 40, golpes: 3, entre: 0.12, radio: 44, radioGrande: 64, dano: 12, danoGrande: 18, empuje: 170, empT: 0.16, empujeLejos: 330, empTLejos: 0.28, anilloDur: 0.2 },
  // Azul gigante (id 'azul-maximo'; «Azul máximo» es el de la evolución del básico)
  azul: { espera: 12, alcance: 130, radio: 120, radioGrande: 170, dur: 1.5, vel: 90, tic: 0.25, dano: 1, danoMas: 3, esc: 0.5, escGrande: 1, fps: 12, elite: 0.3, cierra: 0.2 },
  // Técnica inversa
  inv: { cada: 3, cadaRapido: 2, cura: 1, mitad: 0.5, brillo: 0.7 },
};
Object.assign(NOMBRES_FUENTE, { relampago: 'Golpe relámpago', 'patada-infinito': 'Patada del Infinito', 'azul-maximo': 'Azul gigante', inversa: 'Técnica inversa' });

const MOVS_GOYO = {
  relampago: { nombre: 'Golpe relámpago', texto: 'Cada 6 s te teletransportas junto al más fuerte, le das un golpe de 60 y vuelves.',
    sellos: {
      pega2: { nombre: 'Pega 2 veces', texto: 'Da dos golpes seguidos antes de volver.', icono: 'mejora-rapido' },
      aturde: { nombre: 'Aturde 1 s', texto: 'El golpe deja al monstruo aturdido 1 s.', icono: 'mejora-remate' } } },
  'patada-infinito': { nombre: 'Patada del Infinito', texto: 'Si te rodean 6 o más, sueltas una ráfaga de patadas alrededor.',
    sellos: {
      grande: { nombre: 'Más grande', texto: 'La ráfaga llega más lejos y pega más.', icono: 'mejora-alcance' },
      lejos: { nombre: 'Avienta más lejos', texto: 'Los monstruos salen volando mucho más lejos.', icono: 'mejora-fuerza' } } },
  'azul-maximo': { nombre: 'Azul gigante', texto: 'Cada 12 s un Azul gigante jala a media pantalla hacia un punto durante 1.5 s.',
    sellos: {
      grande: { nombre: 'Más grande', texto: 'El Azul es más grande y jala desde más lejos.', icono: 'mejora-alcance' },
      dano: { nombre: 'Daña más', texto: 'El Azul lastima el triple a lo que jala.', icono: 'mejora-fuerza' } } },
  inversa: { nombre: 'Técnica inversa', texto: 'Te curas 1 de vida cada 3 s si nadie te pegó en ese tiempo.',
    sellos: {
      rapida: { nombre: 'Cura más', texto: 'Te curas 1 de vida cada 2 s.', icono: 'mejora-vida' },
      golpeado: { nombre: 'Cura aunque te peguen', texto: 'Si te pegan, igual te curas, pero la mitad.', icono: 'mejora-infinito' } } },
};
const IDS_MOVS_GOYO = Object.keys(MOVS_GOYO);

// ---------- estado ----------
function gmE() {
  if (!J.gm) J.gm = { movs: [], rel: null, relT: 2, patT: 0, pat: null, anillos: [], azulT: 3, azul: null, invT: 0, invGolpe: false, vidaPrev: null, fx: [], brillos: [] };
  return J.gm;
}
const gmMov = (id) => (J && J.gm ? J.gm.movs.find((m) => m.id === id) : null);
const gmSello = (id, s) => { const m = gmMov(id); return !!m && m.sellos.includes(s); };
function gmDa(id) {                                         // da el movimiento a Goyo (cartas y pruebas)
  const m = gmE();
  if (!J || !esGoyo() || !MOVS_GOYO[id] || m.movs.length >= GM.lugares || m.movs.some((x) => x.id === id)) return false;
  m.movs.push({ id, sellos: [] });
  return true;
}
function gmDaSello(id, s) {
  const m = gmMov(id);
  if (!m || !MOVS_GOYO[id].sellos[s] || m.sellos.includes(s) || m.sellos.length >= ESPACIOS_SELLO) return false;
  m.sellos.push(s);
  return true;
}
const gmBlanco = (e) => !e.muerto && !e.rompible && !e.propio && !e.altar;
const gmCerca = (e) => Math.hypot(e.x - J.heroe.x, centroY(e) - (J.heroe.y - PECHO));

// ---------- el ciclo ----------
const _actualizaGoyoMovs = actualizaGoyo;
actualizaGoyo = function (dt) {
  _actualizaGoyoMovs(dt);
  if (!esGoyo() || !J.gy) return;
  const m = gmE(), h = J.heroe, g = J.gy;
  for (const f of m.fx) f.t += dt;
  m.fx = m.fx.filter((f) => f.t < 0.25);
  for (const a of m.anillos) a.t += dt;
  m.anillos = m.anillos.filter((a) => a.t < GM.pat.anilloDur);
  for (const b of m.brillos) b.t += dt;
  m.brillos = m.brillos.filter((b) => b.t < GM.inv.brillo);
  if (m.vidaPrev === null) m.vidaPrev = h.vida;
  if (h.vida < m.vidaPrev - 0.01) m.invGolpe = true;        // le pegaron (los golpes bloqueados por el Infinito no bajan la vida)
  const libre = !g.carga && !g.tele && !(typeof gvActivo === 'function' && gvActivo());
  const r = dt * J.ritmoHab;                                // «Ritmo» de las cartas acelera los enfriamientos
  if (gmMov('relampago')) gmRelampago(dt, r, libre);
  if (gmMov('patada-infinito')) gmPatada(dt, r, libre);
  if (gmMov('azul-maximo')) gmAzul(dt, r, libre);
  if (gmMov('inversa')) gmInversa(dt);
  m.vidaPrev = h.vida;
};

// ---------- Golpe relámpago ----------
function gmBlancoRelampago() {                              // élite o jefe cercano; si no hay, el de más vida
  let mejor = null, mejorV = -1;
  for (const e of J.enemigos) {
    if (!gmBlanco(e) || gmCerca(e) > GM.rel.alcance) continue;
    const v = (e.jefe ? 2e9 : e.elite ? 1e9 : 0) + e.vida;
    if (v > mejorV) { mejorV = v; mejor = e; }
  }
  return mejor;
}
function gmRelampago(dt, r, libre) {
  const m = gmE(), h = J.heroe, R = GM.rel;
  if (!m.rel) {
    if (m.relT > 0) m.relT -= r;
    if (m.relT > 0 || !libre) return;
    const e = gmBlancoRelampago();
    if (!e) return;
    m.relT = R.espera;
    const lado = e.x >= h.x ? -1 : 1;                       // llega por el lado de donde viene
    m.rel = { t: 0, e, ox: h.x, oy: h.y, tx: e.x + lado * R.junto, ty: e.y, mira: -lado, fase: 0, golpes: 0 };
    h.mira = -lado;
    return;
  }
  const o = m.rel, pega2 = gmSello('relampago', 'pega2');
  o.t += dt;
  h.vx = 0; h.vy = 0; h.moviendo = false;
  h.intocable = Math.max(h.intocable, R.inv);
  if (o.fase === 0 && o.t >= R.tSale) {                     // desaparece en rayitas y aparece junto al blanco
    o.fase = 1;
    m.fx.push({ x: h.x, y: h.y - 19, t: 0 });
    if (!o.e.muerto) { o.tx = o.e.x + (o.tx >= o.e.x ? 1 : -1) * R.junto; o.ty = o.e.y; }
    h.x = o.tx; h.y = o.ty;
    m.fx.push({ x: h.x, y: h.y - 19, t: 0 });
    SONIDO.toca('boton', { vol: 0.5, tono: 2.4, varia: 0 });
  }
  if (o.fase >= 1) { h.x = o.tx; h.y = o.ty; }
  if (o.fase === 1 && o.t >= R.tGolpe) { gmGolpeRel(o); o.golpes = 1; o.fase = 2; }
  if (o.fase === 2 && pega2 && o.t >= R.tOtro) { gmGolpeRel(o); o.golpes = 2; o.fase = 3; }
  const finGolpes = o.fase >= 2 && (!pega2 || o.fase === 3);
  if (finGolpes && !o.vuelve) o.vuelve = o.t + (pega2 ? R.tVuelve2 : R.tVuelve);
  if (o.vuelve && o.t >= o.vuelve) {                        // vuelve donde estaba
    m.fx.push({ x: h.x, y: h.y - 19, t: 0 });
    h.x = o.ox; h.y = o.oy;
    m.fx.push({ x: h.x, y: h.y - 19, t: 0 });
    h.intocable = Math.max(h.intocable, 0.15);
    m.rel = null;
  }
}
function gmGolpeRel(o) {
  const e = o.e, R = GM.rel;
  if (e.muerto) return;
  const dx = e.x - J.heroe.x, dy = centroY(e) - (J.heroe.y - PECHO), d = Math.hypot(dx, dy) || 1;
  golpea(e, dx / d, dy / d, R.dano, R.empuje, R.empT, 'relampago');
  if (gmSello('relampago', 'aturde') && !e.muerto) e.atur = Math.max(e.atur || 0, R.aturde);
  efecto('golpe-impacto', 0, 3, 0.04, e.x, centroY(e));
  chispa(e.x, centroY(e), '#bff4ff', 6);
  J.sacude = Math.max(J.sacude, 0.08);
  SONIDO.toca('explosion', { vol: 0.4, tono: 1.3 });
  vibra(12);
}

// ---------- Patada del Infinito ----------
function gmPatada(dt, r, libre) {
  const m = gmE(), h = J.heroe, P = GM.pat;
  if (m.pat) {                                              // la ráfaga en curso
    const o = m.pat;
    o.t += dt;
    while (o.hechos < P.golpes && o.t >= o.hechos * P.entre) { o.hechos++; gmGolpePatada(o.hechos); }
    if (o.hechos >= P.golpes) m.pat = null;
    return;
  }
  if (m.patT > 0) m.patT -= r;
  if (m.patT > 0 || !libre) return;
  let n = 0;
  for (const e of J.enemigos) if (gmBlanco(e) && gmCerca(e) <= P.gatillo) n++;
  if (n < P.n) return;
  m.patT = P.espera;
  m.pat = { t: 0, hechos: 0 };
  void h;
}
function gmGolpePatada(k) {
  const m = gmE(), h = J.heroe, P = GM.pat, grande = gmSello('patada-infinito', 'grande'), lejos = gmSello('patada-infinito', 'lejos');
  const R = grande ? P.radioGrande : P.radio, dano = grande ? P.danoGrande : P.dano;
  const ox = h.x, oy = h.y - PECHO;
  for (const e of J.enemigos) {
    if (e.muerto) continue;
    const dx = e.x - ox, dy = centroY(e) - oy, d = Math.hypot(dx, dy);
    if (d > R + e.radio * 0.5) continue;
    const ux = d > 0.001 ? dx / d : 1, uy = d > 0.001 ? dy / d : 0;
    golpea(e, ux, uy, dano, lejos ? P.empujeLejos : P.empuje, lejos ? P.empTLejos : P.empT, 'patada-infinito');
  }
  m.anillos.push({ x: ox, y: oy, R, t: 0, giro: k * 0.7 });
  chispa(ox, oy, '#7ee8ff', 6);
  chispa(ox, oy, '#ffffff', 3);
  J.sacude = Math.max(J.sacude, 0.1);
  SONIDO.toca('explosion', { vol: 0.35, tono: 1.5 + k * 0.15 });
  vibra(10);
}

// ---------- Azul gigante ----------
function gmAzul(dt, r, libre) {
  const m = gmE(), A = GM.azul, grande = gmSello('azul-maximo', 'grande');
  if (!m.azul) {
    if (m.azulT > 0) m.azulT -= r;
    if (m.azulT > 0 || !libre) return;
    const ms = goyoMontones(1, A.alcance);                  // el montón más grande cerca
    if (!ms.length) return;
    m.azulT = A.espera;
    m.azul = { t: 0, x: ms[0].x, y: ms[0].y, tic: 0, R: grande ? A.radioGrande : A.radio, esc: grande ? A.escGrande : A.esc };
    SONIDO.toca('fuego', { vol: 0.7, tono: 1.0 });
    return;
  }
  const o = m.azul, mas = gmSello('azul-maximo', 'dano') ? A.danoMas : 1;
  o.t += dt;
  if (o.t < A.dur) {
    o.tic -= dt;
    const pega = o.tic <= 0;
    if (pega) o.tic += A.tic;
    for (const e of J.enemigos) {
      if (!gmBlanco(e) || e.yogo) continue;
      const cy = centroY(e), dx = o.x - e.x, dy = o.y - cy, d = Math.hypot(dx, dy);
      if (d > o.R) continue;
      if (d > 1) {
        const v = A.vel * (0.4 + 0.6 * d / o.R) * (e.elite || e.jefe ? A.elite : 1) * dt, k = Math.min(d, v) / d;
        e.x += dx * k; e.y += dy * k;
      }
      if (pega) lastima(e, A.dano * mas, 'azul-maximo');
    }
  } else if (o.t >= A.dur + A.cierra) m.azul = null;
}

// ---------- Técnica inversa ----------
function gmInversa(dt) {
  const m = gmE(), h = J.heroe, I = GM.inv, rapida = gmSello('inversa', 'rapida'), aunque = gmSello('inversa', 'golpeado');
  if (m.invGolpe) {
    m.invGolpe = false;
    if (aunque) m.invPego = true; else m.invT = 0;          // sin el sello, un golpe reinicia la cuenta
  }
  if (h.vida >= h.vidaMax) { m.invT = 0; m.invPego = false; return; }
  m.invT += dt;
  if (m.invT < (rapida ? I.cadaRapido : I.cada)) return;
  m.invT = 0;
  const cura = m.invPego ? I.cura * I.mitad : I.cura;
  m.invPego = false;
  h.vida = Math.min(h.vidaMax, h.vida + cura);
  m.brillos.push({ t: 0, sem: Math.random() * 6 });
  chispa(h.x, h.y - 14, '#7dff9a', 4);
}

// ---------- dibujo de Goyo en el relámpago: cuadros del teletransporte (1-2 desaparece, 4-5 aparece) ----------
const _goyoSpriteMovs = goyoSprite;
goyoSprite = function (hx, hy) {
  const o = J.gm && J.gm.rel;
  if (!o) return _goyoSpriteMovs(hx, hy);
  const R = GM.rel;
  if (o.vuelve && o.t >= o.vuelve - 0.05) return goyoCuadro('tele', o.t < o.vuelve - 0.025 ? 1 : 2, o.mira, hx, hy);
  if (o.fase === 0) return goyoCuadro('tele', o.t < R.tSale / 2 ? 1 : 2, o.mira, hx, hy);
  const t = o.t - R.tSale;
  return t < 0.06 ? goyoCuadro('tele', t < 0.03 ? 4 : 5, o.mira, hx, hy) : goyoCuadro('quieto', 0, o.mira, hx, hy);
};

// ---------- dibujo de los efectos ----------
CAPAS.encima.push(() => {
  if (!esGoyo() || !J.gm) return;
  const m = J.gm;
  for (const f of m.fx) {                                   // destello del relámpago: rayitas que salen y un trazo vertical
    const k = f.t / 0.25, x = Math.round(f.x), y = Math.round(f.y);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, r0 = 3 + k * 8, r1 = r0 + 6 * (1 - k);
      for (let s = 0; s < 4; s++) {
        const rr = r0 + (r1 - r0) * s / 3;
        ctx.fillStyle = (i + s) & 1 ? '#ffffff' : '#7ee8ff';
        ctx.fillRect(Math.round(x + Math.cos(a) * rr), Math.round(y + Math.sin(a) * rr), 1, 1);
      }
    }
    if (k < 0.6) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y - 15 + Math.round(k * 10), 1, 22 - Math.round(k * 20)); }
  }
  for (const a of m.anillos) {                              // anillo de la patada con tres patadas en el borde
    const k = a.t / GM.pat.anilloDur, R = a.R * (0.55 + 0.45 * k), x = Math.round(a.x), y = Math.round(a.y);
    const n = Math.round(R * 1.2);
    for (let i = 0; i < n; i++) {
      if (k > 0.6 && i % 2) continue;                       // se deshace al final
      const t = i / n * Math.PI * 2;
      ctx.fillStyle = i & 1 ? '#bff4ff' : '#3ea6ff';
      ctx.fillRect(Math.round(x + Math.cos(t) * R), Math.round(y + Math.sin(t) * R * 0.8), 1, 1);
    }
    for (let j = 0; j < 4; j++) {                           // las patadas: trazos radiales blancos
      const t = a.giro + j * Math.PI / 2;
      for (let s = 0; s < 8; s++) {
        const rr = R * 0.45 + s * R * 0.07;
        ctx.fillStyle = s > 5 ? '#ffffff' : '#7ee8ff';
        ctx.fillRect(Math.round(x + Math.cos(t) * rr), Math.round(y + Math.sin(t) * rr * 0.8), 1, 1);
      }
    }
  }
  const z = m.azul;
  if (z) {                                                  // el Azul gigante: el dibujo del Azul de Goyo ampliado
    const sp = ARTE['goyo-azul-max'], vivo = z.t < GM.azul.dur;
    // tamaño 0.5 (66 px) o 1 (132 px): crece y se cierra a saltos de 1/8
    const esc = Math.round(8 * (vivo ? z.esc * Math.min(1, 0.4 + z.t * 4) : z.esc * Math.max(0, 1 - (z.t - GM.azul.dur) / GM.azul.cierra))) / 8;
    if (vivo) pintaRemolino(z.x, z.y, z.R, 6);                // un solo remolino de 6 brazos (antes eran dos de 4)
    if (esc >= 0.2) gyEscala(sp, sp.cuad[Math.floor(z.t * GM.azul.fps) % sp.n].der, z.x, z.y, esc);
  }
});
CAPAS.heroeFrente.push((hx, hy) => {                        // brillito verde de la Técnica inversa
  if (!esGoyo() || !J.gm || !J.gm.brillos.length) return;
  for (const b of J.gm.brillos) {
    const k = b.t / GM.inv.brillo;
    for (let i = 0; i < 6; i++) {
      const x = Math.round(hx - 9 + i * 3.6 + Math.sin(b.sem + i) * 2), y = Math.round(hy - 8 - k * 28 - (i % 3) * 5);
      ctx.fillStyle = i & 1 ? '#d8ffe0' : '#7dff9a';
      if ((i + Math.floor(k * 6)) % 3 === 0) { ctx.fillRect(x, y, 1, 1); continue; }
      ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3);   // cruz de 3 px
    }
  }
});

// ---------- cartas (cartas.js las pide en cartasSellosExtra) ----------
function goyoCartasMovs() {
  if (!esGoyo() || !J.gy) return [];
  const m = gmE(), lista = [];
  if (m.movs.length < GM.lugares) {                         // movimientos ganados que aún no tienes
    for (const id of IDS_MOVS_GOYO) {
      if (!movGanado(id) || m.movs.some((x) => x.id === id)) continue;
      const d = MOVS_GOYO[id];
      lista.push({ tipo: 'nueva', nombre: d.nombre, texto: d.texto, etiqueta: 'NUEVO', icono: 'boton-' + id, tira: true, recoMov: J.recoMov === id, aplica: () => { gmDa(id); } });
    }
    if (lista.length > 1) {                                 // una sola carta nueva por subida: la recién ganada o al azar
      const k = lista.findIndex((c) => c.recoMov);
      const una = k >= 0 ? lista[k] : lista[Math.floor(Math.random() * lista.length)];
      lista.length = 0; lista.push(una);
    }
  }
  const conEspacio = m.movs.filter((x) => x.sellos.length < ESPACIOS_SELLO && Object.keys(MOVS_GOYO[x.id].sellos).some((s) => !x.sellos.includes(s)));
  if (conEspacio.length) {
    const mv = conEspacio[Math.floor(Math.random() * conEspacio.length)], d = MOVS_GOYO[mv.id];
    const libres = Object.keys(d.sellos).filter((s) => !mv.sellos.includes(s)), s = libres[Math.floor(Math.random() * libres.length)], sd = d.sellos[s];
    lista.push({ tipo: 'sello', nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · ' + d.nombre.toUpperCase(), icono: sd.icono, tira: false,
      llenos: mv.sellos.length, aplica: () => { gmDaSello(mv.id, s); } });
  }
  return lista;
}

// ---------- ganchos de prueba ----------
Object.assign(GANCHOS_PRUEBA, {
  GM, goyoCartasMovs,
  goyoMovs() {                                              // desbloquea los 4 y da los 2 primeros (relámpago y patada)
    if (!esGoyo()) return false;
    for (const id of IDS_MOVS_GOYO) ganaMovimiento(id);
    gmDa('relampago'); gmDa('patada-infinito');
    return true;
  },
  goyoMov(id, sellos) {                                     // da un movimiento (quita uno si no hay lugar) con sellos
    if (!esGoyo() || !MOVS_GOYO[id]) return false;
    const m = gmE();
    ganaMovimiento(id);
    if (!m.movs.some((x) => x.id === id) && m.movs.length >= GM.lugares) m.movs.shift();
    gmDa(id);
    for (const s of sellos || []) gmDaSello(id, s);
    return true;
  },
  goyoMovsEstado: () => (J && J.gm ? { movs: J.gm.movs.map((x) => ({ id: x.id, sellos: x.sellos.slice() })), relT: J.gm.relT, patT: J.gm.patT, azulT: J.gm.azulT, invT: J.gm.invT } : null),
});
