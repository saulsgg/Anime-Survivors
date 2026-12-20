'use strict';
/* Arranque (va al final): ciclo del juego, carga de dibujos, instalación y ganchos de prueba. */
// ---------- ciclo ----------
let antes = 0;
function cuadro(ms) {
  const dt = Math.min(0.05, (ms - antes) / 1000 || 0);
  antes = ms;
  if (J.estado === 'jugando' && !document.hidden) paso(dt);
  pinta();
  requestAnimationFrame(cuadro);
}

const IMAGENES = ['heroe', 'enemigo-masa', 'enemigo-mosca', 'enemigo-flaco', 'enemigo-bestia', 'suelo',
  'heroe-golpes', 'heroe-esquivar', 'golpe-arco', 'golpe-impacto', 'remate-arco', 'remate-impacto', 'puno-aura', 'boton-esquivar',
  'divergente-puno', 'divergente-espera', 'divergente-eco', 'divergente-onda', 'divergente-eco-grande', 'sello', 'marca', 'boton-divergente', 'sismico-golpe', 'sismico-polvo', 'escombros', 'aturdido', 'boton-sismico', 'boton-vacio', 'boton-ulti', 'boton-modo'];
Promise.all(IMAGENES.map(carga))
  .then((lista) => {
    for (const [nombre, im] of lista) {
      if (nombre === 'suelo') hojaSuelo = im;
      else ARTE[nombre] = prepara(im, CUADROS[nombre] || 1, RENGLONES[nombre] || 1, SIN_ESPEJO.has(nombre));
    }
    nueva();
    panelInicio();
    requestAnimationFrame(cuadro);
  })
  .catch((err) => { muestra('No abrió', [String(err.message || err)], []); });

// Instalable: guarda el juego en el celular (donde el navegador lo permite).
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
} catch (_) { /* sin instalación también se juega */ }

// Para las pruebas automáticas.
window.__juego = { get J() { return J; }, paso, esquiva, empieza, elige, MEJORAS, DIV, SIS, HABILIDADES,
  daHabilidad, daSello, usaHabilidad: (i) => activaHab(i), ponModo };
