'use strict';
/* Goyo, etapa C: Dominio de 0.2 s, fragmentos de los Seis Ojos (altares.js los comparte con los dedos de Itadori),
   Vacío infinito y su lado del choque de dominios (choque.js llama a goyoChoqueGana / goyoChoquePierde).
   Se carga justo después de goyo.js y NO lo edita: redefine goyoUlti() y envuelve unas pocas funciones globales
   (actualizaGoyo, goyoSprite, goyoTele, pasoEntradaForma, lastima, spObjeto, pintaBotonUlti).
   Estado de la partida: J.gv. Los fragmentos usan J.dedos.n (igual que los dedos) y la ulti evoluciona con ultiEvo(). */

registraArte('boton-dominio-goyo', 2);                      // 36x36: 0 lista, 1 gris
registraArte('boton-vacio-infinito', 2);
registraArte('vacio-garabatos', 6);                         // 6 dibujos de 9x9
registraArte('goyo-fragmento', 2);                          // 2 cuadros 12x14
registraArte('goyo-altar', 2);                              // 2 cuadros 28x30: 0 con fragmento, 1 vacío

// ---------- números (se ajustan jugando) ----------
const GV = {
  // Dominio de 0.2 s
  pose: 0.35, parpadeo: 0.6, pOjos: 0.22, pRayos: 0.36, pLuz: 0.44,   // ojos, rayos, luz; el resto son las manchas que se van
  paraliza: 5, parJefe: 2, masDano: 1.5, velMas: 1.25, velDur: 5,
  // Vacío infinito
  apertura: { blanco: 0.14, tunel: [1.15, 1.95], luz: 2.05, fin: 3.0 },   // letrero sobre blanco, túnel, destello y el agujero negro que asoma
  salida: 0.5, entrada: 0.4,                                // manchas blancas al terminar / al abrir rápido (solo dibujo)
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
  if (!J.gv) J.gv = { pose: 0, parp: null, velHasta: 0, ap: null, vac: null, sellos: [], salida: 0, hoyo: null, ch: null };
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
  v.ap = { t: 0 };
  v.hoyo = { x: Math.round(J.heroe.x), y: Math.round(J.heroe.y) };   // donde lo abrió: el agujero negro se queda ahí
  g_sonido('explosion', 0.8);
  vibra([30, 20, 60]);
  J.sacude = 0;
  if (rapida) gvEmpiezaInterior();
}
function gvEmpiezaInterior() {
  const v = gvEstado();
  const dur = GV.dura + (gvSello('dura') ? GV.selloDura : 0);
  const rapida = !v.ap || v.ap.t < GV.apertura.luz;
  v.ap = null;
  v.vac = { t: 0, rapida, dur, fin: J.t + dur, tic: GV.tic, cinta: GV.cintaDentro, cinta0: 0, id: {}, cura: 0 };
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
  v.salida = GV.salida;                                     // el espacio se va en manchas (debajo de los personajes: no tapa nada)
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
  if (v.salida > 0) v.salida -= dt;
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
    if (!a.s2 && a.t >= K.tunel[1]) { a.s2 = true; g_sonido('romper', 0.7); }
    if (!a.s3 && a.t >= K.luz) { a.s3 = true; g_sonido('explosion', 0.7); vibra(30); }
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

// ====================== DIBUJO (la mancha y el túnel están en dominios-fx.js) ======================
const GV_OSC = '#05040f';
const gvPecho = () => [Math.round(J.heroe.x - CAM.x), Math.round(J.heroe.y - GOYO_HOJA.alto / 2 - CAM.y)];
const gvLetrero = (n, y, dx = 0) => { const sp = ARTE[n]; if (sp) ctx.drawImage(sp.cuad[0].der, Math.round((VW - sp.w) / 2) + dx, Math.round(y)); };
const gvHoyoY = () => -Math.min(104, Math.round(VH * 0.22)) - 20;    // el agujero queda arriba de Goyo

// El espacio, fijo en el mundo: polvo de estrellas, agujero negro donde se abrió y ondas de luz en el piso.
function gvPintaEspacio(x, cx, cy, t, ondas) {
  const sp = ARTE['vacio-fondo'], ag = ARTE['vacio-agujero'], L = sp.w, o = J.gv.hoyo || J.heroe;
  const bx = o.x - (L >> 1), by = o.y + gvHoyoY() - (L >> 1);          // el dibujo se acomoda al agujero: siempre sale la misma composición
  for (let y = by + Math.floor((cy - by) / L) * L; y < cy + VH; y += L) for (let xx = bx + Math.floor((cx - bx) / L) * L; xx < cx + VW; xx += L) x.drawImage(sp.cuad[0].der, xx - cx, y - cy);
  if (ondas) ondas();                                       // las ondas van debajo del agujero
  x.drawImage(ag.cuad[Math.floor(t * 9) % ag.n].der, o.x - (ag.w >> 1) - cx, o.y + gvHoyoY() - (ag.h >> 1) - cy);
}
function gvOndas(o, t) {                                    // anillos finos que se abren en el piso desde donde lo abrió
  for (let i = 0; i < 3; i++) {
    const u = (t / 3.6 + i / 3) % 1, r = 14 + u * 230;
    anilloFino(o.x, o.y, r, 0.42, u < 0.25 ? '#7ee8ff' : u < 0.55 ? '#2e6ab8' : '#1b2556', u < 0.25 ? 0 : 7);
  }
}

// Dominio de 0.2 s: los ojos, los rayos, la luz que revienta y las manchas blancas que se van.
function gvPintaParpadeo(t) {
  const [mx, my] = gvPecho();
  if (t < GV.pOjos) {
    const sp = ARTE['goyo-ojos'], k = Math.min(1, t / 0.05), alto = Math.max(2, Math.round((sp.h - 4) * k)), y0 = Math.round(VH * 0.36 - alto / 2);
    ctx.fillStyle = GV_OSC; ctx.fillRect(0, 0, VW, VH);
    for (let i = 0; i < 46; i++) {                          // líneas de velocidad, arriba y abajo de la franja
      const y = (i * 97) % VH, l = 30 + (i * 53) % 90, x = ((i * 71 + t * (900 + (i % 5) * 260)) % (VW + l)) - l;
      ctx.fillStyle = i % 5 === 0 ? '#ffffff' : i % 3 ? '#3b1a78' : '#7a3cf0';
      ctx.fillRect(Math.round(x), y, l, 1);
    }
    const w = Math.min(sp.w, VW), x0 = Math.round((VW - w) / 2), im = sp.cuad[t < 0.07 ? 0 : t < 0.11 ? 1 : 2].der;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 ? x0 - 2 : 0, y0 - 2, x0 ? w + 4 : VW, alto + 4);
    ctx.drawImage(im, (sp.w - w) >> 1, (sp.h - alto) >> 1, w, alto, x0, y0, w, alto);
    return;
  }
  if (t < GV.pRayos) { pintaTunel('vacio', t * 1.3, mx, my, 14 - (t - GV.pOjos) * 90); return; }
  if (t < GV.pLuz) {
    const u = (t - GV.pRayos) / (GV.pLuz - GV.pRayos), R = 20 + Math.hypot(VW, VH) * 0.75 * u;
    pintaTunel('vacio', t * 1.3, mx, my, 0);
    discoDuro(mx, my, R * 1.12 + 5, '#ffb84a'); discoDuro(mx, my, R * 1.12, GV_OSC); discoDuro(mx, my, R + 3, '#7ee8ff'); discoDuro(mx, my, R, '#ffffff');
    return;
  }
  const u = (t - GV.pLuz) / (GV.parpadeo - GV.pLuz);
  pintaMancha(0.12 + u * 0.88, mx, my, '#ffffff', ['#7ee8ff', 3], true);
}

// Apertura completa: letrero sobre blanco con la mancha que revienta, túnel, destello y el agujero negro.
function gvPintaApertura(a) {
  const K = GV.apertura, t = a.t, [mx, my] = gvPecho();
  if (t < K.tunel[0]) {
    if (t < K.blanco) { pintaMancha(t / K.blanco, mx, my, '#ffffff', ['#7ee8ff', 3]); return; }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, VW, VH);
    const u = t - K.blanco, re = ARTE['retrato-goyo-dominio'], cy = Math.round(VH * 0.4), sube = Math.round((1 - golpeEntra(u, 0.16)) * 40);
    const ck = u < 0.22 ? 0.4 * gvOut(u / 0.22) : 0.4 + (u - 0.22) * 0.045;                    // revienta y luego apenas avanza
    pintaManchaCon(ck, VW / 2, cy - 14, ['#7a3cf0', 2], (x) => {
      const f = ARTE['vacio-fondo'];
      for (let y = -((Math.floor(t * 26)) % f.h); y < VH; y += f.h) for (let xx = ((VW - f.w) >> 1) % f.w - (VW > f.w ? f.w : 0); xx < VW; xx += f.w) x.drawImage(f.cuad[0].der, xx, y);
    });
    if (re && u > 0.03) {
      const x0 = Math.round((VW - re.w) / 2) + 4, y0 = cy - 62 + sube;
      ctx.drawImage(re.cuad[0].der, x0, y0);
      if (u > 0.3 && u < 0.52) {                            // brillo en los ojos
        const b = Math.round(9 * (1 - Math.abs((u - 0.41) / 0.11)));
        for (const ox of [40, 57]) { ctx.fillStyle = '#7ee8ff'; ctx.fillRect(x0 + ox - b, y0 + 58, b * 2 + 1, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 + ox - (b >> 1), y0 + 58, (b >> 1) * 2 + 1, 1); ctx.fillRect(x0 + ox, y0 + 58 - (b >> 1), 1, (b >> 1) * 2 + 1); }
      }
    }
    if (u > 0.14) gvLetrero('letrero-expansion', cy + 38 + (u < 0.2 ? 5 : 0), u < 0.17 ? -6 : 0);
    return;
  }
  if (t < K.tunel[1]) {
    const u = (t - K.tunel[0]) / (K.tunel[1] - K.tunel[0]);
    pintaTunel('vacio', t, mx, my, u < 0.75 ? 12 + 8 * u : 0);
    if (u > 0.75) discoDuro(mx, my, 10 + ((u - 0.75) * 4) ** 2 * Math.hypot(VW, VH) * 0.7, '#ffffff');
    return;
  }
  gvPintaEspacio(ctx, CAM.x, CAM.y, t);
  gvAsoma(t - K.luz, (t - K.luz) / (K.fin - K.luz));
}
function gvAsoma(seg, u) {                                  // el blanco se abre y deja ver el espacio (y el letrero con el nombre)
  const o = J.gv.hoyo;
  pintaMancha(seg <= 0 ? 0 : gvOut(u * 1.15), o.x - CAM.x, o.y + gvHoyoY() - CAM.y, '#ffffff', ['#7ee8ff', 3], true);
}

CAPAS.interfaz.push(() => {
  if (!J || !esGoyo() || !J.gv) return;
  const v = J.gv, K = GV.apertura;
  ctx.imageSmoothingEnabled = false;
  if (v.parp) gvPintaParpadeo(v.parp.t);
  if (v.ap) gvPintaApertura(v.ap);
  if (v.vac && v.vac.rapida && v.vac.t < GV.entrada) gvAsoma(v.vac.t, v.vac.t / GV.entrada);
  const tl = v.ap ? v.ap.t - K.luz - 0.2 : v.vac && v.vac.cinta > 0 ? GV.cintaDentro - v.vac.cinta + (v.vac.rapida ? -0.12 : K.fin - K.luz) : -1;
  if (tl >= 0) {                                            // «VACÍO INFINITO»: entra de golpe y se va por partes, sin tapar a Goyo
    const queda = v.vac ? v.vac.cinta : 9, y = Math.min(VH - 170, Math.round(VH * 0.62));
    if (queda > 0.16 || Math.floor(queda / 0.04) & 1) gvLetrero('letrero-vacio', y + (tl < 0.06 ? 6 : 0), tl < 0.03 ? -8 : 0);
  }
});

// Interior. Capa 'fondo': tapa la ciudad y queda debajo de personajes y golpes. Al terminar, se rompe en manchas blancas.
CAPAS.fondo.push((cx, cy) => {
  if (!J || !esGoyo() || !J.gv || !J.gv.hoyo) return;
  const v = J.gv, a = v.vac, o = v.hoyo, hy = gvHoyoY();
  if (a) {
    ctx.save(); ctx.translate(cx, cy); gvPintaEspacio(ctx, cx, cy, a.t + GV.apertura.fin, () => { ctx.save(); ctx.translate(-cx, -cy); gvOndas(o, a.t); ctx.restore(); }); ctx.restore();
    const queda = a.dur - a.t;
    if (queda < 0.3) pintaMancha(1 - queda / 0.3, J.heroe.x - cx, J.heroe.y - cy, '#ffffff', ['#7ee8ff', 3], false, cx, cy);
  } else if (v.salida > 0) pintaMancha(gvOut(1 - v.salida / GV.salida), J.heroe.x - cx, J.heroe.y - cy, '#ffffff', ['#7ee8ff', 3], true, cx, cy);
});

// Los hilitos se dibujan una vez (una tira de 20 cuadros por garabato) y luego solo se pegan.
const GV_HIL = {};
function gvHilitos(gar) {
  const id = gar + (OPC.ligero ? 100 : 0);
  if (GV_HIL[id]) return GV_HIL[id];
  const c = document.createElement('canvas'), x = c.getContext('2d'), n = OPC.ligero ? 2 : 4;
  c.width = 52 * 20; c.height = 44;
  for (let k = 0; k < 20; k++) for (let i = 0; i < n; i++) {
    const u = (k / 20 + i / n) % 1, a = (i * 1.05 + gar * 0.5) - Math.PI + 0.1, r = 20 * (1 - u) + 4, l = u < 0.7 ? 3 : 2;
    for (let q = 0; q < l; q++) { x.fillStyle = q ? (i & 1 ? '#7ee8ff' : '#b98ae0') : '#ffffff'; x.fillRect(k * 52 + Math.round(26 + Math.cos(a) * (r + q * 2)), Math.round(22 + Math.sin(a) * (r + q * 2) * 0.8), 1, 1); }
  }
  return (GV_HIL[id] = c);
}

// Toda la información del universo le entra en la cabeza a cada paralizado: hilitos que llegan de alrededor y un garabato.
CAPAS.encima.push((cx, cy) => {
  if (!J || !J.gv) return;
  const sp = ARTE['vacio-garabatos'];
  if (!sp) return;
  for (const e of J.enemigos) {
    if (!(e.gvPara > J.t) || e.muerto) continue;
    if (e.x < cx - 12 || e.x > cx + VW + 12 || e.y < cy - 6 || e.y > cy + VH + 40) continue;
    const x = Math.round(e.x), y = Math.round(e.y - e.sp.h) + 4;
    ctx.drawImage(gvHilitos(e.gvGar || 0), Math.floor(((J.t * 1.7 + e.fase) % 1) * 20) * 52, 0, 52, 44, x - 26, y - 22, 52, 44);
    const u = ((J.t / GV.garabatoCiclo) + e.fase) % 1;
    ctx.drawImage(sp.cuad[e.gvGar].der, x - 4, y - 16 - Math.floor(u * GV.garabatoSube));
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
