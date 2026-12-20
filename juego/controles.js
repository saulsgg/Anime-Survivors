'use strict';
/* Controles: dedo (palanca y botones), modo AUTO/MANUAL y teclado. */
// ---------- controles: dedo (palanca que aparece donde tocas) y teclado ----------
const teclas = new Set();
let palanca = null;

// Botones en pantalla (posiciones en px de juego, ver docs). Cada uno: k = qué es, centro (x, y) y radio r,
// o un rectángulo (x, y, w, h) con `marg` px de margen de toque.
const modoY = () => VH - 134;                           // el letrero va encima del arco de botones de habilidad
const ESPACIOS = [[86, 61], [72, 86], [49, 102], [22, 106]];
function botones() {
  const l = [];
  // Los botones de habilidad van primero para ganarle el toque al margen del letrero.
  ESPACIOS.forEach((p, i) => {
    if (J && (J.modo === 'manual' || J.habs[i] || (enForma() && J.forma.habs[i]))) l.push({ k: 'hab', i, x: VW - p[0], y: VH - p[1], r: 14 });
  });
  l.push({ k: 'ulti', x: VW - 26, y: VH - 44, r: 20 }, { k: 'esq', x: VW - 64, y: VH - 36, r: 18 },
    { k: 'modo', rx: VW - 35, ry: modoY(), w: 31, h: 11, marg: 8 });
  return l;
}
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
function ponModo(m) {
  MODO = m === 'manual' ? 'manual' : 'auto';
  if (J) J.modo = MODO;
  try { localStorage.setItem('as-modo', MODO); } catch (_) { /* sin guardado */ }
}
lienzo.addEventListener('pointerdown', (e) => {
  if (!J || J.estado !== 'jugando') return;
  const b = sobreBoton(e);
  if (b) {                                              // ese dedo es del botón, no de la palanca
    if (b.k === 'esq') esquiva();
    else if (b.k === 'modo') ponModo(J.modo === 'auto' ? 'manual' : 'auto');
    else if (b.k === 'hab') activaHab(b.i);
    else if (b.k === 'ulti') usaUlti();                 // forma Sukuna / Santuario (forma.js); siempre manual
    return;
  }
  if (palanca) return;
  palanca = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY };
  try { lienzo.setPointerCapture(e.pointerId); } catch (_) { /* sin captura también funciona */ }
});
lienzo.addEventListener('pointermove', (e) => {
  if (!palanca || e.pointerId !== palanca.id) return;
  palanca.x = e.clientX;
  palanca.y = e.clientY;
  // Si el dedo se pasa del aro, el aro lo sigue: cambiar de dirección responde al instante.
  const r = RADIO_PALANCA * ESC / DPR;
  const dx = palanca.x - palanca.ox, dy = palanca.y - palanca.oy, d = Math.hypot(dx, dy);
  if (d > r) { palanca.ox += dx / d * (d - r); palanca.oy += dy / d * (d - r); }
});
const suelta = (e) => { if (palanca && e.pointerId === palanca.id) palanca = null; };
lienzo.addEventListener('pointerup', suelta);
lienzo.addEventListener('pointercancel', suelta);
window.addEventListener('contextmenu', (e) => e.preventDefault());

const TECLA = { ArrowLeft: 'izq', a: 'izq', A: 'izq', ArrowRight: 'der', d: 'der', D: 'der', ArrowUp: 'arr', w: 'arr', W: 'arr', ArrowDown: 'aba', s: 'aba', S: 'aba' };
window.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Shift') {
    e.preventDefault();
    if (!e.repeat && J && J.estado === 'jugando') esquiva();
    return;
  }
  if (e.key === 'm' || e.key === 'M') {
    if (!e.repeat && J && J.estado === 'jugando') ponModo(J.modo === 'auto' ? 'manual' : 'auto');
    return;
  }
  if (e.key === 'q' || e.key === 'Q') {
    if (!e.repeat && J && J.estado === 'jugando') usaUlti();
    return;
  }
  if (e.key >= '1' && e.key <= '4') {
    if (!e.repeat && J && J.estado === 'jugando') activaHab(Number(e.key) - 1);
    return;
  }
  if (TECLA[e.key]) { teclas.add(TECLA[e.key]); e.preventDefault(); }
});
window.addEventListener('keyup', (e) => { if (TECLA[e.key]) teclas.delete(TECLA[e.key]); });
window.addEventListener('blur', () => { teclas.clear(); palanca = null; });

function direccion() {
  let x = 0, y = 0;
  if (teclas.has('izq')) x -= 1;
  if (teclas.has('der')) x += 1;
  if (teclas.has('arr')) y -= 1;
  if (teclas.has('aba')) y += 1;
  if (palanca) {
    const r = RADIO_PALANCA * ESC / DPR;
    const dx = palanca.x - palanca.ox, dy = palanca.y - palanca.oy;
    if (Math.hypot(dx, dy) > r * 0.15) { x += dx / r; y += dy / r; }
  }
  const d = Math.hypot(x, y);
  if (d > 1) { x /= d; y /= d; }
  return { x, y };
}
