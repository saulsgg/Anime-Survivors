'use strict';
/* Arranque (va al final): ciclo del juego, carga de dibujos, instalación y ganchos de prueba. */
// ---------- ciclo ----------
let antes = 0;
function cuadro(ms) {
  const dt = Math.min(0.05, (ms - antes) / 1000 || 0);
  antes = ms;
  sondeaMando();
  if (J.estado === 'jugando' && !document.hidden) paso(dt);
  else if (J.estado === 'titulo') pasoTitulo(dt);
  pinta();
  requestAnimationFrame(cuadro);
}

const IMAGENES = ['heroe', 'enemigo-masa', 'enemigo-mosca', 'enemigo-flaco', 'enemigo-bestia', 'suelo',
  'heroe-golpes', 'heroe-esquivar', 'golpe-arco', 'golpe-impacto', 'remate-arco', 'remate-impacto', 'puno-aura', 'boton-esquivar',
  'divergente-puno', 'divergente-espera', 'divergente-eco', 'divergente-onda', 'divergente-eco-grande', 'sello', 'marca', 'boton-divergente', 'sismico-golpe', 'sismico-polvo', 'escombros', 'aturdido', 'boton-sismico', 'boton-vacio', 'boton-ulti', 'boton-modo',
  'sismico-golpe-grande', 'sismico-polvo-grande', 'sismico-grietas', 'sismico-grietas-grande', 'roca', 'roca-rompe', 'roca-chica', 'boton-escombros',
  'heroe-barrido', 'barrido-arco', 'barrido-jala', 'boton-barrido', 'boton-embestida', 'heroe-embestida', 'embestida-golpe', 'embestida-estela'];
// Los dibujos de ARTE_OPCIONAL (objetos.js) pueden faltar: el juego usa rectángulos de color en su lugar.
const cargaOpcional = (n) => carga(n).catch(() => [n, null]);
Promise.all(IMAGENES.concat(IMAGENES_EXTRA).map(carga).concat(ARTE_OPCIONAL.map(cargaOpcional)))
  .then((lista) => {
    for (const [nombre, im] of lista) {
      if (!im) continue;
      if (nombre === 'suelo') hojaSuelo = im;
      else {
        // La hoja del héroe tiene celdas de 28 px de alto: 4 renglones (vieja) o 6 (con arranca y lanza).
        const filas = nombre === 'heroe-golpes' ? Math.max(1, Math.round(im.height / 28)) : RENGLONES[nombre] || 1;
        ARTE[nombre] = prepara(im, CUADROS[nombre] || 1, filas, SIN_ESPEJO.has(nombre));
      }
    }
    nueva();
    titulo();
    requestAnimationFrame(cuadro);
  })
  .catch((err) => { muestra('No abrió', [String(err.message || err)], []); });

// Si la app pasa a segundo plano durante la partida, se pausa sola.
document.addEventListener('visibilitychange', () => { if (document.hidden) pausa(); });

// Instalable: guarda el juego en el celular (donde el navegador lo permite).
try {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
} catch (_) { /* sin instalación también se juega */ }

// Para las pruebas automáticas.
window.__juego = Object.assign({ get J() { return J; }, get dedos() { return J && J.dedos ? J.dedos.n : 0; }, get altares() { return J ? J.altares : null; }, get nivelBasico() { return J ? J.nivelBasico : 0; }, evolucionaBasico, subeNivel, paso, esquiva, empieza, elige, MEJORAS, DIV, SIS, ROC, BAR, EMB, HABILIDADES,
  daHabilidad, daSello, usaHabilidad: (i) => activaHab(i), ponModo, termina, pausa, seguir, titulo, panelOpciones, panelPausa }, GANCHOS_PRUEBA);
