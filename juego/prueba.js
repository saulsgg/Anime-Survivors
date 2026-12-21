'use strict';
/* Modo de prueba: elegir habilidades y sellos, jefe de prueba, "Llenar ulti" y héroe que no muere.
   Se engancha por CAPAS.interfaz / CAPAS.encima y GANCHOS_PRUEBA; el panel lo abre panelTitulo (paneles.js). */

const NOMBRE_JEFE = 'Jefe de prueba';
const SEL_PRUEBA = { habs: [], sellos: {} };            // lo elegido en el panel (se recuerda mientras no recargues)

// ---------- estilos del panel y de los botones de la partida ----------
(function () {
  const st = document.createElement('style');
  st.textContent = `
  #panel.prueba { justify-content: flex-start; overflow-y: auto; gap: calc(var(--px) * 3);
    padding-top: calc(env(safe-area-inset-top) + var(--px) * 8); padding-bottom: calc(env(safe-area-inset-bottom) + var(--px) * 6); }
  #panel.prueba h1 { font-size: calc(var(--px) * 12); }
  #panel.prueba button { flex: none; }
  #panel.prueba .hab-p { width: min(100%, calc(var(--px) * 200)); display: flex; flex-direction: column; gap: calc(var(--px) * 2); flex: none; }
  #panel.prueba .hab-p > button { width: 100%; padding: calc(var(--px) * 5); font-size: calc(var(--px) * 9); }
  #panel.prueba .hab-p > button.marcada { background: #4f8fe0; color: #fcfbf9; }
  #panel.prueba .sellos-p { display: flex; gap: calc(var(--px) * 2); }
  #panel.prueba .sellos-p button { flex: 1; width: auto; padding: calc(var(--px) * 4) calc(var(--px) * 2); font-size: calc(var(--px) * 8); background: #22243b; }
  #panel.prueba .sellos-p button.marcada { background: #fcc03a; color: #191622; border-color: #fff1b8; }
  #panel.prueba .jugar-p { position: sticky; bottom: 0; margin-top: auto; flex: none; display: flex; flex-direction: column; align-items: center; gap: calc(var(--px) * 3); width: 100%; }
  .btn-prueba { position: fixed; z-index: 5; top: calc(env(safe-area-inset-top) + var(--px) * 44); font: inherit; font-weight: 400;
    font-size: calc(var(--px) * 8); color: #f4efe6; background: rgba(49, 55, 87, .9); border: var(--px) solid #f4efe6;
    padding: calc(var(--px) * 4) calc(var(--px) * 5); box-shadow: 0 calc(var(--px) * 2) 0 #191622; cursor: pointer; touch-action: manipulation; }
  .btn-prueba:active { transform: translateY(calc(var(--px) * 2)); box-shadow: none; }
  .btn-prueba[hidden] { display: none; }
  .cont-prueba { position: fixed; z-index: 5; left: calc(var(--px) * 4); top: calc(env(safe-area-inset-top) + var(--px) * 68);
    display: flex; flex-wrap: wrap; gap: calc(var(--px) * 3); max-width: calc(var(--px) * 250); }
  .cont-prueba[hidden] { display: none; }
  .cont-prueba .btn-prueba { position: static; padding: calc(var(--px) * 3) calc(var(--px) * 4); }`;
  document.head.appendChild(st);
})();

// ---------- panel de modo prueba ----------
function panelPrueba() {
  panel.textContent = '';
  panel.classList.add('prueba');
  const t = document.createElement('h1');
  t.textContent = 'MODO PRUEBA';
  const p = document.createElement('p');
  p.textContent = 'Elige hasta 4 habilidades y 2 sellos de cada una.';
  panel.append(t, p);
  const ids = Object.keys(HABILIDADES);
  SEL_PRUEBA.habs = SEL_PRUEBA.habs.filter((id) => HABILIDADES[id]);
  const cuantas = document.createElement('p');
  const redibuja = () => {
    cuantas.textContent = 'Elegidas: ' + SEL_PRUEBA.habs.length + ' de 4';
    for (const b of panel.querySelectorAll('.hab-p')) b.remove();
    let ant = cuantas;
    for (const id of ids) {
      const def = HABILIDADES[id], on = SEL_PRUEBA.habs.includes(id);
      const caja = document.createElement('div');
      caja.className = 'hab-p';
      const b = boton(def.nombre, '', on ? 'marcada' : '', () => {
        if (on) SEL_PRUEBA.habs = SEL_PRUEBA.habs.filter((x) => x !== id);
        else if (SEL_PRUEBA.habs.length < 4) { SEL_PRUEBA.habs.push(id); SEL_PRUEBA.sellos[id] = SEL_PRUEBA.sellos[id] || []; }
        const y = panel.scrollTop;
        redibuja();
        panel.scrollTop = y;
      });
      caja.appendChild(b);
      if (on) {
        const fila = document.createElement('div');
        fila.className = 'sellos-p';
        const mios = SEL_PRUEBA.sellos[id] = (SEL_PRUEBA.sellos[id] || []).filter((s) => def.sellos[s]);
        for (const sid of Object.keys(def.sellos)) {
          const marc = mios.includes(sid);
          fila.appendChild(boton(def.sellos[sid].nombre, '', marc ? 'marcada' : '', () => {
            if (marc) SEL_PRUEBA.sellos[id] = mios.filter((x) => x !== sid);
            else if (mios.length < ESPACIOS_SELLO) mios.push(sid);
            const y = panel.scrollTop;
            redibuja();
            panel.scrollTop = y;
          }));
        }
        caja.appendChild(fila);
      }
      ant.after(caja);
      ant = caja;
    }
  };
  panel.appendChild(cuantas);
  redibuja();
  const pie = document.createElement('div');
  pie.className = 'jugar-p';
  pie.append(
    boton('Jugar', '', 'principal', () => {
      pantallaCompleta();
      iniciaPrueba(SEL_PRUEBA.habs.slice(), SEL_PRUEBA.sellos);
    }),
    boton('Volver', '', '', () => { panel.classList.remove('prueba'); panelTitulo(); }));
  panel.appendChild(pie);
  panel.hidden = false;
  panel.scrollTop = 0;
  palanca = null;
  teclas.clear();
}

// Arranca la partida de prueba sin tocar menús.
function iniciaPrueba(listaHabs, sellosPorHab) {
  empieza();
  J.prueba = true;
  (listaHabs || []).slice(0, 4).forEach((id) => {
    if (!daHabilidad(id)) return;
    const i = J.habs.findIndex((x) => x.id === id);
    for (const s of ((sellosPorHab && sellosPorHab[id]) || []).slice(0, ESPACIOS_SELLO)) daSello(s, i);
  });
}

// ---------- jefe de prueba ----------
let spJefe = null;
function spGrande() {                                    // la bestia al doble de tamaño (se hace una vez)
  if (spJefe) return spJefe;
  const o = ARTE['enemigo-bestia'], k = 2;
  const amplia = (c) => {
    const n = document.createElement('canvas');
    n.width = c.width * k; n.height = c.height * k;
    const x = n.getContext('2d');
    x.imageSmoothingEnabled = false;
    x.drawImage(c, 0, 0, n.width, n.height);
    return n;
  };
  spJefe = { w: o.w * k, h: o.h * k, n: o.n, filas: o.filas,
    cuad: o.cuad.map((q) => { const r = {}; for (const key in q) r[key] = amplia(q[key]); return r; }) };
  return spJefe;
}

function sueltaJefe() {
  if (!J || J.estado !== 'jugando') return null;
  const h = J.heroe, tp = TIPOS.bestia, vida = 3000 * (1 + J.t / 200);
  const e = {
    tipo: 'bestia', sp: spGrande(), x: h.x, y: h.y - 70,
    vida, vidaMax: vida, vel: 9, dano: 20, radio: 22, xp: 30,
    mira: 1, golpe: 0, empuje: 0, ex: 0, ey: 0, fase: 0, muerto: false, marca: 0, atur: 0,
    ang: Math.PI / 2, cuadro: 0, jefe: true, nombre: NOMBRE_JEFE,
  };
  J.enemigos.push(e);
  return e;
}

function llenaUltiPrueba() {
  if (typeof GANCHOS_PRUEBA.llenaUlti === 'function') GANCHOS_PRUEBA.llenaUlti();
}

Object.assign(GANCHOS_PRUEBA, { modoPrueba: iniciaPrueba, sueltaJefe });

// ---------- botones en la partida ----------
function creaBtn(texto, izq, alTocar) {
  const b = document.createElement('button');
  b.className = 'btn-prueba';
  b.textContent = texto;
  b.hidden = true;
  b.style.left = izq;
  b.addEventListener('pointerdown', (e) => e.stopPropagation());
  b.addEventListener('click', alTocar);
  document.body.appendChild(b);
  return b;
}
const btnJefe = creaBtn('Jefe', 'calc(var(--px) * 4)', sueltaJefe);
const btnUlti = creaBtn('Llenar ulti', 'calc(var(--px) * 54)', llenaUltiPrueba);
// Objetos y rompibles de la entrega 3 (objetos.js): sueltan junto al héroe.
const contObj = document.createElement('div');
contObj.className = 'cont-prueba';
contObj.hidden = true;
contObj.addEventListener('pointerdown', (e) => e.stopPropagation());
document.body.appendChild(contObj);
function btnObj(texto, alTocar) {
  const b = document.createElement('button');
  b.className = 'btn-prueba';
  b.textContent = texto;
  b.addEventListener('click', () => { if (J && J.estado === 'jugando') alTocar(J.heroe); });
  contObj.appendChild(b);
}
for (const [txt, id] of [['Onigiri', 'onigiri'], ['Bento', 'bento'], ['Ramen', 'ramen'], ['Imán', 'iman'], ['Reloj', 'reloj'], ['Talismán', 'talisman'], ['Esfera', 'esfera'], ['Dedo real', 'dedo']]) {
  btnObj(txt, (h) => { const a = Math.random() * Math.PI * 2; sueltaObjeto(id, h.x, h.y - 6, h.x + Math.cos(a) * 20, h.y + Math.sin(a) * 20); });
}
btnObj('Élite', (h) => { ponElite(); });
btnObj('Yogo', () => { if (typeof sueltaYogo === 'function') sueltaYogo(); });                              // jefe del minuto 10 (yogo.js)
btnObj('Yogo 65%', () => { if (typeof yogoVida === 'function') yogoVida(0.65); });                          // dispara su Meteorito
btnObj('Yogo 49%', () => { if (typeof yogoVida === 'function') yogoVida(0.49); });                          // dispara el Ataúd del Volcán
btnObj('Yogo 30%', () => { if (typeof yogoVida === 'function') yogoVida(0.3); });                           // furia y 2.º Meteorito
btnObj('Yogo ataque', () => { const n = ['insectos', 'chorro', 'erupciones', 'llamarada']; if (typeof yogoAtaque === 'function') yogoAtaque(n[(Math.random() * 4) | 0]); });
btnObj('Choque ya', () => { if (GANCHOS_PRUEBA.choqueYa) GANCHOS_PRUEBA.choqueYa(); });                       // lanza el choque de dominios (choque.js)
btnObj('Choque: ganar', () => { if (GANCHOS_PRUEBA.choqueForzar) GANCHOS_PRUEBA.choqueForzar('gana'); });          // fija el resultado del choque
btnObj('Choque: perder', () => { if (GANCHOS_PRUEBA.choqueForzar) GANCHOS_PRUEBA.choqueForzar('pierde'); });
btnObj('Choque: empate', () => { if (GANCHOS_PRUEBA.choqueForzar) GANCHOS_PRUEBA.choqueForzar('empate'); });
btnObj('Choque: libre', () => { if (GANCHOS_PRUEBA.choqueForzar) GANCHOS_PRUEBA.choqueForzar(null); });
btnObj('Dedo +1', () => { darDedo(); });
btnObj('Ganar Sangre', () => { ganaMovimiento('sangre'); avisaForma('Ganaste: SANGRE PERFORANTE', undefined, 2); });   // entrega D
btnObj('Ganar Agarre', () => { ganaMovimiento('agarre'); avisaForma('Ganaste: AGARRE', undefined, 2); });
btnObj('Olvidar movimientos', () => { olvidaMovimientos(); avisaForma('Movimientos olvidados', undefined, 2); });
btnObj('Monedas +500', () => { sumaMonedas(500); avisaForma('Monedas: ' + MONEDAS, undefined, 2); });
btnObj('Botín seguro', () => { J.botinSeguro = !J.botinSeguro; avisaForma('Botín seguro: ' + (J.botinSeguro ? 'SÍ' : 'no'), undefined, 2); });                          // como si se hubiera tomado uno (altares.js)
btnObj('Altar cerca', (h) => {                                   // te lleva junto al altar con dedo más cercano
  const a = (J.altares || []).filter((x) => x.tiene).sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0];
  if (a) { h.x = a.x; h.y = a.y + 70; }
});
btnObj('Evolución básico', () => { evolucionaBasico(); });
btnObj('Goyo ya', () => { GANCHOS_PRUEBA.goyoYa(); });                                                         // empieza una partida como Goyo (goyo.js)
btnObj('Goyo dominio', () => { GANCHOS_PRUEBA.goyoDominio && GANCHOS_PRUEBA.goyoDominio(); });                        // etapa C (goyo-vacio.js)
btnObj('Goyo fragm.', () => { GANCHOS_PRUEBA.goyoFragmentos && GANCHOS_PRUEBA.goyoFragmentos(((J && J.dedos ? J.dedos.n : 0) + 1) % 4); });
btnObj('Goyo Vacío', () => { GANCHOS_PRUEBA.goyoVacio && GANCHOS_PRUEBA.goyoVacio(); });
btnObj('Goyo Vacío ya', () => { GANCHOS_PRUEBA.goyoVacioYa && GANCHOS_PRUEBA.goyoVacioYa(); });
btnObj('Goyo choque', () => { GANCHOS_PRUEBA.goyoChoque && GANCHOS_PRUEBA.goyoChoque(); });
btnObj('Goyo movs', () => { GANCHOS_PRUEBA.goyoMovs && GANCHOS_PRUEBA.goyoMovs(); });                                // desbloquea los 4 movimientos de Goyo y da los 2 primeros (goyo-movs.js)
btnObj('Goyo básico +1', () => { if (esGoyo()) GANCHOS_PRUEBA.goyoBasico(J.gy.niv + 1); });                     // sube el nivel del Azul y Rojo (6 = evolucionado)
btnObj('Púrpura perfecta', () => { GANCHOS_PRUEBA.goyoPurpura('perfecto'); });                                   // dispara la Púrpura en la dirección de la mira (goyo.js)
btnObj('Púrpura débil', () => { GANCHOS_PRUEBA.goyoPurpura('debil'); });
btnObj('Púrpura normal', () => { GANCHOS_PRUEBA.goyoPurpura('normal'); });
btnObj('Perfectos 5', () => { GANCHOS_PRUEBA.goyoPerfectos(5); });                                              // 5 = evolucionada; 0 = vuelve a la normal
btnObj('Perfectos 0', () => { GANCHOS_PRUEBA.goyoPerfectos(0); });
btnObj('Sello ancho', () => { GANCHOS_PRUEBA.goyoSello('ancho'); });
btnObj('Sello recarga', () => { GANCHOS_PRUEBA.goyoSello('recarga'); });
btnObj('Sello rebote', () => { GANCHOS_PRUEBA.goyoSello('rebote'); });
btnObj('Goyo tele', () => { GANCHOS_PRUEBA.goyoTele(); });
btnObj('Infinito roto', () => { GANCHOS_PRUEBA.goyoInfinito('agrietado'); });
btnObj('Infinito sano', () => { GANCHOS_PRUEBA.goyoInfinito('sano'); });
btnObj('Black Flash +1', () => { GANCHOS_PRUEBA.bfMas1(); });
btnObj('Dominar estrella', () => { GANCHOS_PRUEBA.dominaEstrella(); });
btnObj('Poner rompible', (h) => { const a = Math.random() * Math.PI * 2; ponRompible(null, Math.round(h.x + Math.cos(a) * 40), Math.round(h.y + Math.sin(a) * 40)); });
let btnVisible = false;

// ---------- anillo bajo el jefe y barra de vida ----------
function jefeVivo() {
  if (!J) return null;
  for (const e of J.enemigos) if (e.jefe && !e.muerto) return e;
  return null;
}

CAPAS.encima.push(() => {
  const e = jefeVivo();
  if (!e) return;
  const x = Math.round(e.x), y = Math.round(e.y);
  ctx.strokeStyle = COLOR.rojo;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.ellipse(x, y, e.radio + 6, (e.radio + 6) * 0.45, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
});

CAPAS.interfaz.push(() => {
  if (!J) return;
  if (J.prueba && J.heroe.vida < J.heroe.vidaMax) J.heroe.vida = J.heroe.vidaMax;   // no muere
  const ver = !!J.prueba && J.estado === 'jugando';
  if (ver !== btnVisible) { btnVisible = ver; btnJefe.hidden = btnUlti.hidden = contObj.hidden = !ver; }
  const e = jefeVivo();
  if (!e) return;
  const x = 8, w = VW - 16, y = 34, hh = 8, f = Math.max(0, Math.min(1, e.vida / e.vidaMax));
  ctx.font = '700 9px ui-monospace, Menlo, Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLOR.oscuro;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.fillText(e.nombre || NOMBRE_JEFE, VW / 2 + dx, y - 3 + dy);
  ctx.fillStyle = COLOR.crema;
  ctx.fillText(e.nombre || NOMBRE_JEFE, VW / 2, y - 3);
  ctx.fillStyle = COLOR.crema;
  ctx.fillRect(x - 1, y - 1, w + 2, hh + 2);
  ctx.fillStyle = COLOR.oscuro;
  ctx.fillRect(x, y, w, hh);
  ctx.fillStyle = COLOR.rojo;
  ctx.fillRect(x, y, Math.round(w * f), hh);
  ctx.fillStyle = '#ff7a80';
  ctx.fillRect(x, y, Math.round(w * f), 2);
});
