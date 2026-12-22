'use strict';
/* Controles: dedo (palanca y botones), modo AUTO/MANUAL y teclado. */
// ---------- controles: dedo (palanca que aparece donde tocas) y teclado ----------
const teclas = new Set();
let palanca = null;
let dedoEst = null;                                     // el dedo que tiene apretado el botón de la estrella
let dedoOri = null;                                     // dónde se puso ese dedo (arrastrarlo apunta la Púrpura)
const ARRASTRE_APUNTA = 10;                             // px de pantalla que hay que arrastrar para empezar a apuntar

// Botones en pantalla (posiciones en px de juego, ver docs). Cada uno: k = qué es, centro (x, y) y radio r,
// o un rectángulo (x, y, w, h) con `marg` px de margen de toque.
// Noche v3: sin botones de habilidad ni modo manual. Los botones son esquivar y ulti; el hueco de la «estrella» queda para la entrega B.
// En la forma Sukuna los ataques salen solos: solo queda el botón de la ulti (Santuario) y el de esquivar.
function botones() {
  const l = [];
  l.push({ k: 'ulti', x: VW - 26, y: VH - 44, r: 20 }, { k: 'esq', x: VW - 64, y: VH - 36, r: 18 });
  if (!(J && enForma())) l.push({ k: 'est', x: VW - 48, y: VH - 96, r: 20 });   // la estrella (divergente.js)
  return l;
}
// La estrella: Itadori = Puño divergente (divergente.js); Goyo = Púrpura (goyo.js).
const estAbajo = () => (esGoyo() ? goyoPurpuraAbajo() : estrellaAbajo());
const estArriba = () => { if (esGoyo()) goyoPurpuraArriba(); else estrellaArriba(); };
// Qué botón tocó este dedo (o null si ninguno).
function sobreBoton(e) {
  const r = lienzo.getBoundingClientRect();
  const gx = (e.clientX - r.left) / r.width * VW, gy = (e.clientY - r.top) / r.height * VH;
  for (const b of botones()) {
    if (b.w ? (gx >= b.rx - b.marg && gx <= b.rx + b.w + b.marg && gy >= b.ry - b.marg && gy <= b.ry + b.h + b.marg)
      : Math.hypot(gx - b.x, gy - b.y) <= b.r) return b;
  }
  return null;
}
// La ulti: Goyo no entra a la forma Sukuna (su ulti llega en la etapa C: goyo.js).
function ultiBoton() { if (esGoyo()) goyoUlti(); else usaUlti(); }
function ponModo() { MODO = 'auto'; if (J) J.modo = 'auto'; }   // el modo manual ya no existe; se deja por las pruebas viejas
lienzo.addEventListener('pointerdown', (e) => {
  if (!J || J.estado !== 'jugando') return;
  const b = sobreBoton(e);
  if (b) {                                              // ese dedo es del botón, no de la palanca
    if (b.k === 'esq') esquiva();
    else if (b.k === 'est') { if (estAbajo()) { dedoEst = e.pointerId; dedoOri = { x: e.clientX, y: e.clientY }; try { lienzo.setPointerCapture(e.pointerId); } catch (_) { /* sin captura también funciona */ } } }
    else if (b.k === 'hab') activaHab(b.i);
    else if (b.k === 'ulti') ultiBoton();                 // forma Sukuna / Santuario (forma.js); siempre manual
    return;
  }
  if (palanca) return;
  palanca = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  try { lienzo.setPointerCapture(e.pointerId); } catch (_) { /* sin captura también funciona */ }
});
lienzo.addEventListener('pointermove', (e) => {
  if (dedoEst !== null && e.pointerId === dedoEst) {      // el dedo de la estrella: Goyo apunta arrastrando
    const dx = e.clientX - dedoOri.x, dy = e.clientY - dedoOri.y;
    if (esGoyo() && Math.hypot(dx, dy) > ARRASTRE_APUNTA) goyoPurpuraApunta(dx, dy);
    return;
  }
  if (!palanca || e.pointerId !== palanca.id) return;
  palanca.x = e.clientX;
  palanca.y = e.clientY;
  // Si el dedo se pasa del aro, el aro lo sigue: cambiar de dirección responde al instante.
  const r = RADIO_PALANCA * ESC / DPR;
  const dx = palanca.x - palanca.ox, dy = palanca.y - palanca.oy, d = Math.hypot(dx, dy);
  if (d > r) { palanca.ox += dx / d * (d - r); palanca.oy += dy / d * (d - r); }
});
const suelta = (e) => {
  if (dedoEst !== null && e.pointerId === dedoEst) { dedoEst = null; estArriba(); }
  if (palanca && e.pointerId === palanca.id) palanca = null;
};
lienzo.addEventListener('pointerup', suelta);
lienzo.addEventListener('pointercancel', suelta);
window.addEventListener('contextmenu', (e) => e.preventDefault());

const TECLA = { ArrowLeft: 'izq', a: 'izq', A: 'izq', ArrowRight: 'der', d: 'der', D: 'der', ArrowUp: 'arr', w: 'arr', W: 'arr', ArrowDown: 'aba', s: 'aba', S: 'aba' };
window.addEventListener('keydown', (e) => {
  const AM = { ArrowUp: 'arr', w: 'arr', W: 'arr', ArrowDown: 'aba', s: 'aba', S: 'aba', ArrowLeft: 'izq', a: 'izq', A: 'izq', ArrowRight: 'der', d: 'der', D: 'der',
    Enter: 'ok', ' ': 'ok', Escape: 'atras' };
  if (J && (e.key === 'Escape' || e.key === 'p' || e.key === 'P')) {   // pausa / reanudar (en los otros paneles, Esc = volver)
    e.preventDefault();
    if (e.repeat) return;
    if (J.estado === 'jugando') pausa();
    else if (J.estado === 'pausa') { if (e.key === 'Escape' && ATRAS) ATRAS(); else seguir(); }
    else if (e.key === 'Escape' && !panel.hidden) menuTecla('atras');
    return;
  }
  if (!panel.hidden && J && J.estado !== 'jugando' && AM[e.key]) {   // menús: flechas, Enter y Espacio
    e.preventDefault();
    if (!e.repeat || AM[e.key] !== 'ok') menuTecla(AM[e.key]);
    return;
  }
  if (e.key === ' ' || e.key === 'Shift') {
    e.preventDefault();
    if (!e.repeat && J && J.estado === 'jugando') esquiva();
    return;
  }
  if (e.key === 'e' || e.key === 'E') {
    if (!e.repeat && J && J.estado === 'jugando') estAbajo();
    return;
  }
  if (e.key === 'q' || e.key === 'Q') {
    if (!e.repeat && J && J.estado === 'jugando') ultiBoton();
    return;
  }
  if (TECLA[e.key]) { teclas.add(TECLA[e.key]); e.preventDefault(); }
});
window.addEventListener('keyup', (e) => {
  if (TECLA[e.key]) teclas.delete(TECLA[e.key]);
  if (e.key === 'e' || e.key === 'E') estArriba();
  if (e.key === ' ' && !panel.hidden) e.preventDefault();   // que el Espacio no vuelva a apretar el botón con foco
});
window.addEventListener('blur', () => { teclas.clear(); palanca = null; if (J && J.est) J.est.mano = null; if (J && J.gy) J.gy.carga = null; });

// sinPalanca: solo teclado y control (la palanca táctil mueve pero no apunta la Púrpura).
function direccion(sinPalanca) {
  let x = 0, y = 0;
  if (teclas.has('izq')) x -= 1;
  if (teclas.has('der')) x += 1;
  if (teclas.has('arr')) y -= 1;
  if (teclas.has('aba')) y += 1;
  if (palanca && !sinPalanca) {
    const r = RADIO_PALANCA * ESC / DPR;
    const dx = palanca.x - palanca.ox, dy = palanca.y - palanca.oy;
    if (Math.hypot(dx, dy) > r * 0.15) { x += dx / r; y += dy / r; }
  }
  x += MANDO.x; y += MANDO.y;                             // palanca o cruceta del control
  const d = Math.hypot(x, y);
  if (d > 1) { x /= d; y /= d; }
  return { x, y };
}

// ---------- menús con teclado y control ----------
// ENTRADA_TECLADO: true si el último gesto fue de teclado o control (entonces se ve el foco); el dedo lo apaga.
let ENTRADA_TECLADO = false;
window.addEventListener('pointerdown', () => { ENTRADA_TECLADO = false; panel.classList.remove('teclado'); }, true);

// a: 'arr' | 'aba' | 'izq' | 'der' | 'ok' | 'atras'
function menuTecla(a) {
  ENTRADA_TECLADO = true;
  panel.classList.add('teclado');
  if (a === 'atras') { if (ATRAS) ATRAS(); return; }
  const lista = Array.from(panel.querySelectorAll('button:not(.sub), .barra')).filter((el) => el.offsetParent !== null);
  if (!lista.length) return;
  const i = lista.indexOf(document.activeElement);
  if (i < 0) {                                           // todavía sin foco: va al botón principal
    const f = lista.find((el) => el.classList.contains('principal')) || lista[0];
    f.focus();
    if (a === 'ok' && f.classList.contains('principal')) f.click();
    return;
  }
  const act = lista[i];
  if (act.navega && a !== 'ok' && act.navega(a)) return;   // cuadrículas: el propio elemento mueve el foco
  if (a === 'arr' || a === 'aba') lista[(i + (a === 'aba' ? 1 : lista.length - 1)) % lista.length].focus();
  else if (a === 'ok') { if (!act.classList.contains('barra')) act.click(); }
  else if (act.classList.contains('barra') && act.cambia) act.cambia(a === 'der' ? 1 : -1);
}

// ---------- control (Gamepad API), sondeado en cada cuadro ----------
const MANDO = { x: 0, y: 0, prev: [], dirs: { arr: false, aba: false, izq: false, der: false } };
function sondeaMando() {
  let pad = null;
  try { for (const p of (navigator.getGamepads ? navigator.getGamepads() : [])) { if (p && p.connected) { pad = p; break; } } } catch (_) { /* sin control */ }
  if (!pad) { MANDO.x = MANDO.y = 0; MANDO.prev = []; return; }
  const bt = (i) => !!(pad.buttons[i] && pad.buttons[i].pressed);
  const nuevo = (i) => bt(i) && !MANDO.prev[i];           // «recién apretado»: no se repite mientras se mantiene
  let ax = pad.axes[0] || 0, ay = pad.axes[1] || 0;
  if (Math.hypot(ax, ay) < 0.2) { ax = 0; ay = 0; }       // zona muerta
  const cx = (bt(15) ? 1 : 0) - (bt(14) ? 1 : 0), cy = (bt(13) ? 1 : 0) - (bt(12) ? 1 : 0);
  MANDO.x = cx || ax;
  MANDO.y = cy || ay;
  const dirs = { arr: cy < 0 || ay < -0.5, aba: cy > 0 || ay > 0.5, izq: cx < 0 || ax < -0.5, der: cx > 0 || ax > 0.5 };
  if (J && J.estado === 'jugando') {
    if (nuevo(0)) esquiva();
    if (nuevo(2)) ultiBoton();
    if (nuevo(1)) estAbajo();                        // B: mantener = suerte, tocar = golpe + segundo toque en el impacto
    else if (!bt(1) && MANDO.prev[1]) estArriba();
    if (nuevo(9)) pausa();
  } else if (J && !panel.hidden) {
    MANDO.x = MANDO.y = 0;
    for (const k of ['arr', 'aba', 'izq', 'der']) if (dirs[k] && !MANDO.dirs[k]) menuTecla(k);
    if (nuevo(0)) menuTecla('ok');
    else if (nuevo(1)) menuTecla('atras');
    else if (nuevo(9)) { if (J.estado === 'pausa') seguir(); else menuTecla('ok'); }
  }
  MANDO.dirs = dirs;
  MANDO.prev = pad.buttons.map((b) => !!(b && b.pressed));
}
