'use strict';
/* Goyo, etapa C: Dominio de 0.2 s, fragmentos de los Seis Ojos (altares.js los comparte con los dedos de Itadori),
   Vacío infinito y su lado del choque de dominios (choque.js llama a goyoChoqueGana / goyoChoquePierde).
   Se carga justo después de goyo.js y NO lo edita: redefine goyoUlti() y envuelve unas pocas funciones globales
   (actualizaGoyo, goyoSprite, goyoTele, pasoEntradaForma, lastima, spObjeto, pintaBotonUlti).
   Estado de la partida: J.gv. Los fragmentos usan J.dedos.n (igual que los dedos) y la ulti evoluciona con ultiEvo(). */

registraArte('boton-dominio-goyo', 2);                      // 36x36: 0 lista, 1 gris
registraArte('boton-vacio-infinito', 2);
registraArte('vacio-estrellas', 1);                         // 96x96, mosaico
registraArte('vacio-ojo', 4);                               // OJO: el PNG real (480x64) trae 4 cuadros de 120x64, no 6 de 80: 0 cerrado, 1 medio, 2 abierto, 3 abierto con brillo
registraArte('vacio-garabatos', 6);                         // 6 dibujos de 9x9
registraArte('vacio-escenas', 5);                           // 5 escenas de 270x480
registraArte('goyo-fragmento', 2);                          // 2 cuadros 12x14
registraArte('goyo-altar', 2);                              // 2 cuadros 28x30: 0 con fragmento, 1 vacío

// ---------- números (se ajustan jugando) ----------
const GV = {
  // Dominio de 0.2 s
  pose: 0.35, parpadeo: 0.6, pNegro: 0.1, pEstrellas: 0.15,   // el ojo ocupa el resto (0.35 s)
  paraliza: 5, parJefe: 2, masDano: 1.5, velMas: 1.25, velDur: 5,
  // Vacío infinito
  apertura: { cinta: 0.5, tunel: [0.5, 1.1], escenas: [1.1, 1.9], pintura: [1.9, 2.4], ojo: [2.4, 3.0], fin: 3.0, escena: 0.16 },
  dura: 10, cintaDentro: 1.2, jefeQuieto: 5, jefeVel: 0.3, dps: 6, tic: 0.25, ritmoBasico: 2, selloDura: 3, selloDano: 0.5, selloCura: 2,
  garabatoSube: 6, garabatoCiclo: 0.5,
};
const NOMBRES_VACIO_FUENTE = { vacio: 'Vacío infinito', dominio: 'Dominio de 0.2 s' };
Object.assign(NOMBRES_FUENTE, NOMBRES_VACIO_FUENTE);

const SELLOS_VACIO = {
  dura: { nombre: 'Vacío más largo', texto: 'El Vacío infinito dura +3 s', icono: 'mejora-alcance' },
  dano: { nombre: 'Más daño a paralizados', texto: 'Los paralizados reciben el doble de daño', icono: 'mejora-fuerza' },
  cura: { nombre: 'Vacío que cura', texto: 'Te cura 2 de vida por segundo mientras dura', icono: 'mejora-aguante' },
};

// ---------- estado ----------
function gvEstado() {
  if (!J.gv) J.gv = { pose: 0, parp: null, velHasta: 0, ap: null, vac: null, sellos: [], flash: 0, ch: null };
  return J.gv;
}
const gvActivo = () => !!J && !!J.gv && !!(J.gv.ap || J.gv.vac);                // ya en la apertura o dentro del Vacío
const gvSello = (id) => !!J && !!J.gv && J.gv.sellos.includes(id);
const gvClamp = (v, a, b) => Math.max(a, Math.min(b, v));
const gvOut = (k) => 1 - (1 - gvClamp(k, 0, 1)) ** 3;
const gvEnPantalla = (e) => e.x > CAM.x - 6 && e.x < CAM.x + VW + 6 && e.y > CAM.y - 6 && e.y < CAM.y + VH + 30;
const gvBlanco = (e) => !e.muerto && !e.rompible && !e.propio && !e.altar;

// ---------- la ulti ----------
function goyoUlti() {
  if (!J || J.estado !== 'jugando' || !esGoyo() || !J.gy) return false;
  if (typeof choqueToque === 'function' && choqueToque()) return true;      // en el choque cada toque empuja la frontera
  if (gvActivo()) return false;
  fz();
  if (J.ulti < FORMA.ulti) return false;
  if (typeof choqueIntercepta === 'function' && choqueIntercepta()) return true;   // con el Ataúd abierto, primero el choque (la ulti se gasta según el resultado)
  return gvLanza();
}
function gvLanza() {
  J.ulti = 0;
  if (ultiEvo()) {
    const v = gvEstado();
    gvAbreVacio(!!v.aperturaVista);                         // apertura larga solo la 1.ª vez de la partida; después, directo al dominio
    v.aperturaVista = true;
  } else gvDominio();
  return true;
}
// Lo llama choque.js al terminar el choque.
function goyoChoqueGana() { if (esGoyo() && J.gy) gvLanza(); }
function goyoChoquePierde() { if (esGoyo() && J.gy) { fz(); J.ulti = 0; } }

// ---------- Dominio de 0.2 s ----------
function gvParaliza(e, seg, idVacio) {
  const hasta = J.t + seg;
  e.congInit = true;
  e.congHasta = Math.max(e.congHasta || 0, hasta);
  e.gvPara = Math.max(e.gvPara || 0, hasta);
  if (e.gvGar === undefined) e.gvGar = Math.floor(Math.random() * 6);
  if (idVacio) e.gvVac = idVacio;
}
function gvDominio() {
  const v = gvEstado(), h = J.heroe;
  v.pose = GV.pose;
  J.gy.gesto = null; J.gy.espalda = false;
  v.parp = { t: 0 };
  v.velHasta = J.t + GV.velDur;
  for (const e of J.enemigos) if (gvBlanco(e) && gvEnPantalla(e)) gvParaliza(e, e.jefe ? GV.parJefe : GV.paraliza);
  g_sonido('explosion', 0.6);
  J.sacude = Math.max(J.sacude, 0.12);
  vibra([20, 20, 40]);
  h.mira = h.mira || 1;
}
function g_sonido(n, vol) { try { SONIDO.toca(n, { vol }); } catch (_) { /* sin sonido */ } }
MULT_VEL.push(() => (J && J.gv && J.gv.velHasta > J.t ? GV.velMas : 1));

// +50 % de daño a los paralizados (+100 % con el sello).
const _lastima = lastima;
lastima = function (e, dano, fuente) {
  if (J && J.gv && e && e.gvPara > J.t) dano *= GV.masDano + (gvSello('dano') ? GV.selloDano : 0);
  return _lastima(e, dano, fuente);
};

// ---------- Vacío infinito ----------
function gvAbreVacio(rapida) {
  const v = gvEstado();
  v.ap = { t: 0, gotas: null, puntos: null };
  g_sonido('explosion', 0.8);
  vibra([30, 20, 60]);
  J.sacude = 0;
  if (rapida) gvEmpiezaInterior();
}
function gvEmpiezaInterior() {
  const v = gvEstado();
  const dur = GV.dura + (gvSello('dura') ? GV.selloDura : 0);
  v.ap = null;
  v.vac = { t: 0, dur, fin: J.t + dur, tic: GV.tic, cinta: GV.cintaDentro, cinta0: 0, id: {}, cura: 0 };
  for (const e of J.enemigos) if (gvBlanco(e) && gvEnPantalla(e)) gvCongelaVacio(e);
  J.sacude = Math.max(J.sacude, 0.3);
  g_sonido('explosion', 1);
  vibra([40, 30, 90]);
}
function gvCongelaVacio(e) {
  const v = J.gv.vac;
  if (e.gvVac === v.id) return;
  const hasta = e.jefe ? Math.min(v.fin, J.t + GV.jefeQuieto) : v.fin;
  gvParaliza(e, hasta - J.t, v.id);
  e.gvPara = v.fin;                                         // los garabatos y el daño extra duran todo el Vacío
  if (e.jefe) e.gvJefeLibre = hasta;
}
function gvTerminaVacio() {
  const v = J.gv;
  for (const e of J.enemigos) {
    if (e.gvVac === v.vac.id) { e.gvPara = 0; if (e.jefe && !(J.gy.frenados || []).includes(e)) e.frenoV = 1; }
  }
  v.vac = null;
  v.flash = 0.12;
}
function gvActualizaVacio(dt) {
  const v = J.gv, g = J.gy, a = v.vac;
  if (!a) return;
  a.t += dt;
  if (a.cinta > 0) a.cinta -= dt;
  for (const e of J.enemigos) {                             // los que van entrando a la pantalla también se congelan
    if (!gvBlanco(e) || !gvEnPantalla(e)) continue;
    if (e.gvVac !== a.id) gvCongelaVacio(e);
    if (e.jefe && J.t >= e.gvJefeLibre && e.gvVac === a.id) e.frenoV = Math.min(e.frenoV || 1, GV.jefeVel);   // el jefe sale del hielo, pero lento
  }
  a.tic -= dt;
  while (a.tic <= 0) {                                      // daño constante: 6 por segundo a todos en pantalla
    a.tic += GV.tic;
    for (const e of J.enemigos) if (gvBlanco(e) && gvEnPantalla(e)) _lastima(e.gvPara > J.t ? e : e, GV.dps * GV.tic * (e.gvPara > J.t ? GV.masDano + (gvSello('dano') ? GV.selloDano : 0) : 1), 'vacio');
  }
  if (gvSello('cura')) { const h = J.heroe; h.vida = Math.min(h.vidaMax, h.vida + GV.selloCura * dt); }
  g.reloj -= dt;                                            // el Azul y Rojo salen 2× más rápido: se le resta otro tanto al reloj
  if (a.t >= a.dur) gvTerminaVacio();
}

// ---------- el ciclo (se engancha a actualizaGoyo de goyo.js) ----------
const _actualizaGoyo = actualizaGoyo;
actualizaGoyo = function (dt) {
  _actualizaGoyo(dt);
  if (!esGoyo() || !J.gy) return;
  const v = gvEstado();
  if (v.pose > 0) v.pose -= dt;
  if (v.parp) { v.parp.t += dt; if (v.parp.t >= GV.parpadeo) v.parp = null; }
  if (v.flash > 0) v.flash -= dt;
  gvActualizaVacio(dt);
  gvPruebaChoque();
};

// La apertura: el juego queda congelado (reglas.js llama a pasoEntradaForma al principio de cada cuadro).
const _pasoEntradaForma = pasoEntradaForma;
pasoEntradaForma = function (dt) {
  if (J && J.gv && J.gv.ap) {
    const a = J.gv.ap;
    a.t += dt;
    J.sacude = 0;
    const K = GV.apertura;
    if (!a.s1 && a.t >= K.tunel[0]) { a.s1 = true; g_sonido('explosion', 0.5); }
    if (!a.s2 && a.t >= K.pintura[0]) { a.s2 = true; g_sonido('romper', 0.7); }
    if (!a.s3 && a.t >= K.ojo[0]) { a.s3 = true; g_sonido('explosion', 0.7); vibra(30); }
    if (a.t >= K.fin) gvEmpiezaInterior();
    return true;
  }
  return _pasoEntradaForma(dt);
};
const _goyoTele = goyoTele;
goyoTele = function () { return (J && J.gv && J.gv.ap) ? false : _goyoTele(); };

// ---------- dibujo de Goyo: dominio (se destapa los ojos y cruza los dedos) ----------
const _goyoSprite = goyoSprite;
goyoSprite = function (hx, hy) {
  const v = J.gv;
  if (v && (v.pose > 0 || v.ap)) {
    const n = GOYO_MOVS.dominio.n;
    return goyoCuadro('dominio', v.ap ? n - 1 : gyCuadroDe(GV.pose - v.pose, GV.pose, n), J.heroe.mira, hx, hy);
  }
  return _goyoSprite(hx, hy);
};

// ---------- botón de la ulti ----------
const _pintaBotonUlti = pintaBotonUlti;
pintaBotonUlti = function () {
  if (!esGoyo()) return _pintaBotonUlti();
  fz();
  const evo = ultiEvo(), sp = ARTE[evo ? 'boton-vacio-infinito' : 'boton-dominio-goyo'], cx = VW - 26, cy = VH - 44;
  const frac = Math.min(1, J.ulti / FORMA.ulti);
  if (!sp) return;
  pintaBoton(sp, cx - (sp.w >> 1), cy - (sp.h >> 1), frac);
  if (frac >= 1) {
    if (Math.floor(performance.now() / 160) & 1) ctx.drawImage(ANILLO_ULTI, cx - 22, cy - 22);
  } else if (frac > 0) {
    ctx.fillStyle = '#7ee8ff';
    const n = Math.floor(PUNTOS_ARCO.length * frac);
    for (let i = 0; i < n; i++) ctx.fillRect(cx + PUNTOS_ARCO[i][0], cy + PUNTOS_ARCO[i][1], 1, 1);
  }
};

// ---------- fragmentos de los Seis Ojos (objetos en el suelo) ----------
const _spObjeto = spObjeto;
const SP_FRAGMENTO = { w: 12, h: 14, n: 2, cuad: { get 0() { const sp = ARTE['goyo-fragmento']; return sp.cuad[Math.floor(performance.now() / 300) & 1]; } } };
spObjeto = function (tipo) {
  if (tipo === 'dedo' && esGoyo() && ARTE['goyo-fragmento']) return SP_FRAGMENTO;
  return _spObjeto(tipo);
};

// ---------- sellos del Vacío (cartas.js los conecta con goyoCartasVacio()) ----------
function goyoCartasVacio() {
  if (!esGoyo() || !J.gy || !ultiEvo()) return [];
  const v = gvEstado(), tope = typeof ESPACIOS_SELLO === 'number' ? ESPACIOS_SELLO : 2;
  if (v.sellos.length >= tope) return [];
  const libres = Object.keys(SELLOS_VACIO).filter((k) => !v.sellos.includes(k));
  if (!libres.length) return [];
  const id = libres[Math.floor(Math.random() * libres.length)], sd = SELLOS_VACIO[id];
  return [{ tipo: 'sello', nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · VACÍO', icono: sd.icono, tira: false,
    llenos: v.sellos.length, aplica: () => { if (v.sellos.length < tope && !v.sellos.includes(id)) v.sellos.push(id); } }];
}

// ====================== DIBUJO ======================
const GV_TUNEL = ['#07061a', '#1f2f96', '#3ea6ff', '#7ee8ff', '#cc84ff', '#ffffff'].map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const GV_OSC = '#07061a';
let gvPatron = null;
function gvPatronEstrellas() {
  if (!gvPatron && ARTE['vacio-estrellas']) gvPatron = ctx.createPattern(ARTE['vacio-estrellas'].cuad[0].der, 'repeat');
  return gvPatron;
}
function gvTexto(txt, cx, y, col, tam, borde) {
  ctx.font = tam + 'px "Press Start 2P", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const o = tam >= 16 ? 2 : 1;
  ctx.fillStyle = borde || GV_OSC;
  for (let dx = -o; dx <= o; dx += o) for (let dy = -o; dy <= o; dy += o) if (dx || dy) ctx.fillText(txt, cx + dx, y + dy);
  ctx.fillStyle = col;
  ctx.fillText(txt, cx, y);
}
// Cinta horizontal con letras grandes (en el estilo de las cintas de forma.js, con los colores del Vacío).
function gvCinta(lineas, t, dur, yc) {
  const bh = lineas.length > 1 ? 48 : 30, k = Math.min(1, t / 0.1, (dur - t) / 0.1), h = Math.round(bh * k);
  if (h < 2) return;
  const y0 = Math.round(yc - h / 2);
  ctx.fillStyle = GV_OSC; ctx.fillRect(0, y0, VW, h);
  ctx.fillStyle = '#1f2f96';
  for (let i = 0; i < 12; i++) {                              // líneas de velocidad
    const len = 20 + (i % 3) * 14, x = ((i * 53 + t * (320 + i * 45)) % (VW + len)) - len, y = y0 + 4 + ((i * 11) % Math.max(1, h - 8));
    ctx.fillRect(Math.round(x), y, len, 1);
  }
  ctx.fillStyle = '#3ea6ff'; ctx.fillRect(0, y0, VW, 2); ctx.fillRect(0, y0 + h - 2, VW, 2);
  ctx.fillStyle = '#7ee8ff'; ctx.fillRect(0, y0 + 2, VW, 1); ctx.fillRect(0, y0 + h - 3, VW, 1);
  if (k < 1) return;
  const col = Math.floor(t / 0.1) & 1 ? '#7ee8ff' : '#ffffff';
  if (lineas.length > 1) { gvTexto(lineas[0], VW >> 1, y0 + 5, col, 16, '#1f2f96'); gvTexto(lineas[1], VW >> 1, y0 + 25, col, 16, '#1f2f96'); }
  else gvTexto(lineas[0], VW >> 1, y0 + 7, col, 16, '#1f2f96');
}
function gvOjo(cuadro, esc) {
  const sp = ARTE['vacio-ojo'];
  if (!sp) return;
  const w = sp.w * esc, h = sp.h * esc;
  ctx.drawImage(sp.cuad[gvClamp(cuadro, 0, sp.n - 1)].der, Math.round((VW - w) / 2), Math.round((VH - h) / 2), w, h);
}
function gvFondoEstrellas() {
  const p = gvPatronEstrellas();
  ctx.fillStyle = p || GV_OSC;
  ctx.fillRect(0, 0, VW, VH);
}

// Parpadeo del Dominio de 0.2 s: negro, estrellas y el ojo que abre y cierra.
function gvPintaParpadeo(t) {
  if (t < GV.pNegro) { ctx.fillStyle = GV_OSC; ctx.fillRect(0, 0, VW, VH); return; }
  gvFondoEstrellas();
  if (t >= GV.pNegro + GV.pEstrellas) {
    const k = (t - GV.pNegro - GV.pEstrellas) / (GV.parpadeo - GV.pNegro - GV.pEstrellas);          // 0 a 1 durante el ojo
    const f = k < 0.5 ? k * 2 : (1 - k) * 2;
    gvOjo(Math.floor(f * 3.999), 2);
  }
}

// El túnel: anillos duros que crecen desde el centro y giran (se calcula a media resolución y se amplía ×2).
const GV_TUN = { w: 0, h: 0, r: null, a: null, cv: null, img: null };
function gvPreparaTunel() {
  const w = Math.ceil(VW / 2), h = Math.ceil(VH / 2);
  if (GV_TUN.w === w && GV_TUN.h === h) return;
  GV_TUN.w = w; GV_TUN.h = h;
  GV_TUN.r = new Float32Array(w * h); GV_TUN.a = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = x * 2 + 1 - VW / 2, dy = y * 2 + 1 - VH / 2;
    GV_TUN.r[y * w + x] = Math.hypot(dx, dy);
    GV_TUN.a[y * w + x] = Math.atan2(dy, dx) / (Math.PI * 2) * 6;                               // 6 brazos (múltiplo de 6: sin costura)
  }
  GV_TUN.cv = document.createElement('canvas'); GV_TUN.cv.width = w; GV_TUN.cv.height = h;
  GV_TUN.img = GV_TUN.cv.getContext('2d').createImageData(w, h);
}
function gvPintaTunel(tt) {
  gvPreparaTunel();
  const T = GV_TUN, d = T.img.data, n = T.w * T.h, Rmax = Math.hypot(VW, VH) / 2 * gvOut(tt / 0.18) + 2;
  const sh = tt * 9, rot = tt * 2;
  for (let i = 0; i < n; i++) {
    const o = i * 4, r = T.r[i];
    if (r > Rmax) { d[o + 3] = 0; continue; }
    const idx = (((Math.floor(r / 11 - sh + T.a[i] + rot)) % 6) + 6) % 6, c = GV_TUNEL[idx];
    d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
  }
  T.cv.getContext('2d').putImageData(T.img, 0, 0);
  ctx.drawImage(T.cv, 0, 0, T.w * 2, T.h * 2);
}

// La cúpula se mancha de blanco: círculo que crece desde Goyo, chorreones y estrellas negras.
function gvPreparaPintura(a, cx, cy) {
  const gotas = [], puntos = [];
  const Rmax = Math.max(Math.hypot(cx, cy), Math.hypot(VW - cx, cy), Math.hypot(cx, VH - cy), Math.hypot(VW - cx, VH - cy)) + 6;
  for (let x = 0; x < VW; x += 3 + Math.floor(Math.random() * 3)) {
    const dx = Math.abs(x - cx), u0 = 1 - Math.cbrt(Math.max(0, 1 - Math.min(dx / Rmax, 1)));
    gotas.push({ x, w: Math.random() < 0.5 ? 2 : 3, len: 40 + Math.random() * 260, u0 });
  }
  for (let i = 0; i < 70; i++) puntos.push({ x: Math.floor(Math.random() * VW), y: Math.floor(Math.random() * VH), g: Math.random() < 0.3 ? 2 : 1, ph: Math.random() });
  a.gotas = gotas; a.puntos = puntos; a.Rmax = Rmax;
}
function gvPintaPintura(a, tt, cx, cy) {
  if (!a.gotas) gvPreparaPintura(a, cx, cy);
  const u = gvClamp(tt, 0, 1), R = a.Rmax * gvOut(u);
  ctx.fillStyle = '#ffffff';
  for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(VH - 1, Math.ceil(cy + R)); y++) {   // círculo de bordes duros, fila por fila
    const dy = y + 0.5 - cy, ww = Math.sqrt(Math.max(0, R * R - dy * dy));
    if (ww > 0) ctx.fillRect(Math.round(cx - ww), y, Math.round(ww * 2), 1);
  }
  for (const g of a.gotas) {                                 // chorreones que bajan rápido desde el borde de abajo
    const dx = g.x - cx;
    if (Math.abs(dx) >= R) continue;
    const yb = cy + Math.sqrt(R * R - dx * dx), k = gvOut((u - g.u0) / 0.45);
    if (k <= 0) continue;
    const y0 = Math.round(yb) - 2, y1 = Math.min(VH, Math.round(yb + g.len * k));
    if (y1 > y0) ctx.fillRect(g.x, y0, g.w, y1 - y0);
  }
  ctx.fillStyle = GV_OSC;                                    // estrellas al revés: puntitos negros sobre lo ya blanco
  for (const p of a.puntos) {
    if (Math.hypot(p.x - cx, p.y - cy) > R - 3) continue;
    if (p.ph < 0.35 && Math.floor((a.t * 12 + p.ph * 10)) % 3 === 0) continue;
    ctx.fillRect(p.x, p.y, p.g, p.g);
  }
}

function gvPintaApertura(a) {
  const K = GV.apertura, t = a.t, h = J.heroe;
  if (t < K.cinta) { gvCinta(['EXPANSIÓN', 'DE DOMINIO'], t, K.cinta, VH * 0.34); return; }
  if (t < K.tunel[1]) { gvPintaTunel(t - K.tunel[0]); return; }
  if (t < K.escenas[1]) {
    const sp = ARTE['vacio-escenas'];
    ctx.fillStyle = GV_OSC; ctx.fillRect(0, 0, VW, VH);
    if (sp) {
      const i = Math.min(sp.n - 1, Math.floor((t - K.escenas[0]) / K.escena)), esc = Math.max(VW / sp.w, VH / sp.h), w = Math.ceil(sp.w * esc), hh = Math.ceil(sp.h * esc);
      ctx.drawImage(sp.cuad[i].der, Math.round((VW - w) / 2), Math.round((VH - hh) / 2), w, hh);
    }
    return;
  }
  if (t < K.pintura[1]) { gvPintaPintura(a, (t - K.pintura[0]) / (K.pintura[1] - K.pintura[0]), Math.round(h.x - CAM.x), Math.round(h.y - GOYO_HOJA.alto / 2 - CAM.y)); return; }
  ctx.fillStyle = GV_OSC; ctx.fillRect(0, 0, VW, VH);        // el ojo enorme (×4) abriéndose
  gvOjo(Math.floor(gvClamp((t - K.ojo[0]) / 0.45, 0, 0.999) * 4), 4);
}

CAPAS.interfaz.push(() => {
  if (!J || !esGoyo() || !J.gv) return;
  const v = J.gv;
  ctx.imageSmoothingEnabled = false;
  if (v.parp) gvPintaParpadeo(v.parp.t);
  if (v.ap) gvPintaApertura(v.ap);
  if (v.vac && v.vac.cinta > 0) gvCinta(['VACÍO INFINITO'], GV.cintaDentro - v.vac.cinta, GV.cintaDentro, VH * 0.3);
  if (v.flash > 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, VW, VH); }
});

// Interior: estrellas (se mueven la mitad que el mundo, como algo lejano) y ríos de luz. Capa 'fondo': tapa la ciudad.
const GV_RIOS = [
  { a: -0.25, d: -150, amp: 14, lam: 130, sp: 0.5, grueso: 2, v: false }, { a: 0.1, d: -30, amp: 18, lam: 110, sp: -0.4, grueso: 3, v: false },
  { a: 0.3, d: 110, amp: 12, lam: 150, sp: 0.35, grueso: 2, v: false }, { a: Math.PI / 2 + 0.2, d: -60, amp: 16, lam: 120, sp: 0.45, grueso: 3, v: true },
  { a: Math.PI / 2 - 0.3, d: 70, amp: 12, lam: 140, sp: -0.3, grueso: 2, v: true },
];
CAPAS.fondo.push((cx, cy) => {
  if (!J || !esGoyo() || !J.gv || !J.gv.vac) return;
  const p = gvPatronEstrellas(), t = J.gv.vac.t;
  const tx = Math.round(cx * 0.5), ty = Math.round(cy * 0.5);
  ctx.save();
  ctx.translate(tx, ty);
  ctx.fillStyle = p || GV_OSC;
  ctx.fillRect(cx - tx, cy - ty, VW, VH);
  ctx.restore();
  const R = Math.ceil(Math.hypot(VW, VH) / 2) + 8, paso = OPC.ligero ? 4 : 2;
  GV_RIOS.forEach((r, i) => {
    const ca = Math.cos(r.a), sa = Math.sin(r.a);
    for (let s = -R; s <= R; s += paso) {
      const w = r.amp * Math.sin(s / r.lam * Math.PI * 2 + t * r.sp * 2) + r.amp * 0.5 * Math.sin(s / (r.lam * 0.43) * Math.PI * 2 - t * r.sp * 2.6);
      const px = Math.round(cx + VW / 2 + s * ca - (r.d + w) * sa), py = Math.round(cy + VH / 2 + s * sa + (r.d + w) * ca);
      if (px < cx - 3 || px > cx + VW + 3 || py < cy - 3 || py > cy + VH + 3) continue;
      ctx.fillStyle = (Math.floor(s / 12) + Math.floor(t * 2.5) + i) % 5 === 0 ? '#ffffff' : '#7ee8ff';
      if (r.v) ctx.fillRect(px, py, r.grueso, paso); else ctx.fillRect(px, py, paso, r.grueso);
    }
  });
});

// Garabatos blancos que suben sobre cada paralizado (sube 6 px y se repite).
CAPAS.encima.push((cx, cy) => {
  if (!J || !J.gv) return;
  const sp = ARTE['vacio-garabatos'];
  if (!sp) return;
  for (const e of J.enemigos) {
    if (!(e.gvPara > J.t) || e.muerto) continue;
    if (e.x < cx - 12 || e.x > cx + VW + 12 || e.y < cy - 6 || e.y > cy + VH + 40) continue;
    const u = ((J.t / GV.garabatoCiclo) + e.fase) % 1;
    ctx.drawImage(sp.cuad[e.gvGar].der, Math.round(e.x) - 4, Math.round(e.y - e.sp.h) - 12 - Math.floor(u * GV.garabatoSube));
  }
});

// ====================== PRUEBAS ======================
function gvPruebaChoque() {
  const v = J.gv, c = v.ch;
  if (!c) return;
  const e = YOGO.estado();
  if (c.etapa === 0 && e.ia === 'camina') { if (yogoAtaque('ataud')) c.etapa = 1; }
  else if (c.etapa === 1 && e.dominio && (e.dominio.fase === 'abre' || e.dominio.fase === 'dentro' || e.dominio.fase === 'espera')) {
    v.ch = null;
    fz(); J.ulti = FORMA.ulti;
    goyoUlti();
  }
}
function goyoFragmentos(n) {
  if (!J || !J.dedos) return false;
  n = gvClamp(Math.round(n), 0, 3);
  while (J.dedos.n < n) darDedo();
  if (J.dedos.n > n) J.dedos.n = n;
  return true;
}
function goyoDominio() {                                    // fuerza el Dominio de 0.2 s (sin gastar nada)
  if (!J || J.estado !== 'jugando' || !esGoyo()) return false;
  gvDominio();
  return true;
}
function goyoVacio() {                                      // con apertura completa
  if (!J || J.estado !== 'jugando' || !esGoyo() || gvActivo()) return false;
  goyoFragmentos(3);
  fz(); J.ulti = 0;
  gvAbreVacio(false);
  return true;
}
function goyoVacioYa() {                                    // salta la apertura
  if (!J || J.estado !== 'jugando' || !esGoyo() || gvActivo()) return false;
  goyoFragmentos(3);
  fz(); J.ulti = 0;
  gvAbreVacio(true);
  return true;
}
function goyoChoque() {                                     // saca a Yogo, abre su dominio y lanza la ulti de Goyo
  if (!J || J.estado !== 'jugando' || !esGoyo() || typeof sueltaYogo !== 'function') return false;
  sueltaYogo();
  gvEstado().ch = { etapa: 0 };
  return true;
}
Object.assign(GANCHOS_PRUEBA, { goyoDominio, goyoFragmentos, goyoVacio, goyoVacioYa, goyoChoque, goyoCartasVacio, GV,
  goyoEstadoVacio: () => (J && J.gv ? { ap: J.gv.ap ? J.gv.ap.t : null, vac: J.gv.vac ? J.gv.vac.t : null, sellos: J.gv.sellos.slice() } : null) });
