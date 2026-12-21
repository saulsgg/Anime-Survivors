'use strict';
/* Base del juego: medidas, colores, tipos de enemigo, mejoras, pantalla, dibujos y estado de la partida.
   Anime Survivors — versión jugable mínima. Los dibujos salen de juego/arte/ (los pone ahí herramientas/arte_juego.py). */
// ---------- medidas y colores (docs/estilo.md) ----------
const BASE_ANCHO = 270, BASE_ALTO = 480;        // cámara A, vertical
const COLOR = {
  oscuro: '#191622', sombra: '#13111b', blanco: '#fcfbf9', crema: '#f4efe6',
  azul: '#8fd3ff', azulFuerte: '#4f8fe0',       // ataques del héroe: blanco y azul claro
  oro: '#fcc03a', oroClaro: '#fff1b8',          // recompensas: oro
  rojo: '#d62b33',
  contorno: '#140f1d', rojoClaro: '#f04848', gris: '#8a9cac',   // (paleta.json)
};

let MODO = 'auto';                                      // noche v3: el modo manual se quitó; todo sale solo
// Opciones del jugador (pantalla Opciones). Se guardan en el celular. vibra: vibración; numeros: números de daño;
// ligero: menos partículas para celulares lentos. El modo al empezar es MODO (arriba) y los volúmenes viven en SONIDO.
const OPC = { vibra: true, numeros: true, ligero: false, solo: false, facil: false };   // solo = «Elegir solo» (cartas); facil = «Black Flash fácil» (ventana de 0.25 s)
try { Object.assign(OPC, JSON.parse(localStorage.getItem('as-opciones') || '{}')); } catch (_) { /* sin guardado */ }
function guardaOpciones() { try { localStorage.setItem('as-opciones', JSON.stringify(OPC)); } catch (_) { /* nada */ } }
// Vibración: todo el juego vibra por aquí, así la opción la apaga de una vez.
function vibra(patron) { if (!OPC.vibra) return; try { if (navigator.vibrate) navigator.vibrate(patron); } catch (_) { /* sin vibración */ } }
const INICIO = { x: 186, y: 186 };              // el centro de un cruce
// Suelo: ciudad sin fin armada con piezas (ver herramientas/mapa_piezas.py; mismas medidas y cuentas).
const MZ = 116, CL = 140, PASO = MZ + CL;       // manzana, calle y cada cuánto se repite la cuadrícula
const N_MANZANAS = 8, N_CEBRAS = 6, N_TRAMOS = 8, N_CRUCES = 8;

const TIPOS = {
  masa:   { vida: 14, vel: 20, dano: 6,  radio: 8,  xp: 1, desde: 0,  peso: 5 },
  mosca:  { vida: 8,  vel: 37, dano: 5,  radio: 8,  xp: 1, desde: 20, peso: 4 },
  flaco:  { vida: 26, vel: 27, dano: 9,  radio: 7,  xp: 2, desde: 50, peso: 3 },
  bestia: { vida: 80, vel: 17, dano: 14, radio: 11, xp: 5, desde: 90, peso: 1 },
};

// Cartas de números (noche v3): cada una se puede tomar hasta MAX_NUM veces. `n` = veces que ya la tomaste (J.nums[id]).
const MAX_NUM = 5;
const MEJORAS = [
  { id: 'fuerza', icono: 'mejora-fuerza', nombre: 'Fuerza', texto: '+20 % de daño a todo', aplica: (j) => { j.fuerza *= 1.2; } },
  { id: 'piernas', icono: 'mejora-velocidad', nombre: 'Piernas ligeras', texto: '+12 % de velocidad', aplica: (j) => { j.heroe.vel *= 1.12; } },
  { id: 'aguante', icono: 'mejora-aguante', nombre: 'Aguante', texto: '+40 de vida máxima y te cura 40', aplica: (j) => { j.heroe.vidaMax += 40; j.heroe.vida = Math.min(j.heroe.vidaMax, j.heroe.vida + 40); } },
  { id: 'ritmo', icono: 'mejora-rapido', nombre: 'Ritmo', texto: 'Tus habilidades se recargan 12 % más rápido', aplica: (j) => { j.ritmoHab *= 1.12; } },
  { id: 'iman', icono: 'mejora-iman', nombre: 'Imán', texto: 'Recoges la energía desde 50 % más lejos', aplica: (j) => { j.iman += 15; } },   // 15 = 50 % del radio base (30)
];
// Habilidades que siguen en juego (noche v3). Las demás están archivadas: sus módulos se cargan pero no salen en cartas ni en la partida.
const HABS_ACTIVAS = ['sangre', 'agarre'];   // la estrella (divergente) ya no sale en cartas: Itadori la tiene desde el inicio (empieza())
const MAX_HABS = 3;

// ---------- pantalla: escala entera, un solo tamaño de pixel ----------
const lienzo = document.getElementById('lienzo');
const ctx = lienzo.getContext('2d', { alpha: false });
const panel = document.getElementById('panel');
const marcador = document.getElementById('marcador');
const elXp = document.querySelector('#barra-xp i');
const elNivel = document.getElementById('nivel');
const elTiempo = document.getElementById('tiempo');
const elBajas = document.getElementById('bajas');
let VW = BASE_ANCHO, VH = BASE_ALTO, ESC = 1, DPR = 1;

function ajusta() {
  DPR = window.devicePixelRatio || 1;
  const fw = Math.max(1, Math.round(window.innerWidth * DPR));
  const fh = Math.max(1, Math.round(window.innerHeight * DPR));
  const corto = Math.min(fw, fh), largo = Math.max(fw, fh);
  ESC = Math.max(1, Math.floor(Math.min(corto / BASE_ANCHO, largo / BASE_ALTO)));
  VW = Math.ceil(fw / ESC);
  VH = Math.ceil(fh / ESC);
  lienzo.width = VW;
  lienzo.height = VH;
  lienzo.style.width = (VW * ESC / DPR) + 'px';
  lienzo.style.height = (VH * ESC / DPR) + 'px';
  document.documentElement.style.setProperty('--px', (ESC / DPR) + 'px');
  ctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', ajusta);
window.addEventListener('orientationchange', ajusta);
ajusta();

// Habilidades del héroe: cada archivo de juego/habilidades/ registra aquí su definición
// { nombre, texto, espera, alcance, busca, prepara, pose, poses, sellos, ejecuta, avanza?, actualiza? }.
const HABILIDADES = {};

// ---------- dibujos ----------
const ARTE = {};
// Dibujos que agregan los módulos nuevos (forma, habilidades nuevas, modo de prueba) sin tocar las listas de abajo.
const IMAGENES_EXTRA = [];
function registraArte(nombre, cuadros = 1, renglones = 1, sinEspejo = true) {
  if (!IMAGENES_EXTRA.includes(nombre)) IMAGENES_EXTRA.push(nombre);
  CUADROS[nombre] = cuadros;
  if (renglones > 1) RENGLONES[nombre] = renglones;
  if (sinEspejo) SIN_ESPEJO.add(nombre);
}
// Ganchos para los módulos: listas de funciones que el juego llama en su momento.
//   CAPAS.fondo(cx, cy)   justo sobre el suelo de la calle, debajo de la energía y los efectos de suelo (mundo)
//   CAPAS.suelo(cx, cy)   encima del suelo y debajo de los personajes (coordenadas del mundo)
//   CAPAS.heroeAtras(hx, hy) / CAPAS.heroeFrente(hx, hy)   justo antes / después de pintar al héroe
//   CAPAS.encima(cx, cy)  encima de personajes y efectos (mundo)
//   CAPAS.interfaz()      encima de todo, en coordenadas de pantalla (después de los botones)
//   AL_MORIR(e)           cada monstruo que muere
//   MULT_VEL()            factores de velocidad del héroe (se multiplican)
//   MULT_DANO_RECIBIDO()  factores del daño que recibe el héroe (se multiplican)
const CAPAS = { fondo: [], suelo: [], heroeAtras: [], heroeFrente: [], encima: [], interfaz: [] };
const AL_MORIR = [], MULT_VEL = [], MULT_DANO_RECIBIDO = [];
// Funciones extra para las pruebas automáticas: cada módulo agrega las suyas con Object.assign(GANCHOS_PRUEBA, {...}).
const GANCHOS_PRUEBA = {};
const producto = (lista) => { let k = 1; for (const f of lista) k *= f(); return k; };
let hojaSuelo = null;

function carga(nombre) {
  return new Promise((bien, mal) => {
    const im = new Image();
    im.onload = () => bien([nombre, im]);
    im.onerror = () => mal(new Error('No se pudo cargar ' + nombre));
    im.src = 'juego/arte/' + nombre + '.png';
  });
}

// Cuántos cuadros tiene cada dibujo (tira horizontal). Los que no están aquí tienen 1.
const CUADROS = { heroe: 10, 'enemigo-masa': 2, 'enemigo-mosca': 1, 'enemigo-flaco': 1, 'enemigo-bestia': 1,
  'heroe-golpes': 10, 'heroe-esquivar': 3, 'golpe-arco': 3, 'golpe-impacto': 3, 'remate-arco': 4, 'remate-impacto': 4,
  'puno-aura': 3, 'boton-esquivar': 2, 'divergente-puno': 3, 'divergente-espera': 3, 'divergente-eco': 5, 'divergente-onda': 5, 'divergente-eco-grande': 6, sello: 2, marca: 2,
  'boton-divergente': 2, 'sismico-golpe': 7, 'sismico-polvo': 7, escombros: 3, aturdido: 3, 'boton-sismico': 2, 'boton-vacio': 1, 'boton-ulti': 1, 'boton-modo': 2,
  'sismico-golpe-grande': 7, 'sismico-polvo-grande': 7, 'sismico-grietas': 4, 'sismico-grietas-grande': 4,
  roca: 4, 'roca-rompe': 5, 'roca-chica': 2, 'boton-escombros': 2,
  'heroe-barrido': 4, 'barrido-arco': 5, 'barrido-jala': 5, 'boton-barrido': 2, 'boton-embestida': 2,
  'heroe-embestida': 5, 'embestida-golpe': 4, 'embestida-estela': 3 };
// Hojas con varios renglones (cuadros por renglón = CUADROS; aquí cuántos renglones).
const RENGLONES = { 'heroe-golpes': 6, 'golpe-arco': 8, 'remate-arco': 8, 'divergente-puno': 8 };
// Los efectos y el botón se dibujan tal cual: sin espejo ni versión blanca.
const SIN_ESPEJO = new Set(['golpe-arco', 'golpe-impacto', 'remate-arco', 'remate-impacto', 'puno-aura', 'boton-esquivar',
  'divergente-puno', 'divergente-espera', 'divergente-eco', 'divergente-onda', 'divergente-eco-grande', 'sello', 'marca', 'boton-divergente', 'sismico-golpe', 'sismico-polvo', 'escombros', 'aturdido', 'boton-sismico', 'boton-vacio', 'boton-ulti', 'boton-modo',
  'sismico-golpe-grande', 'sismico-polvo-grande', 'sismico-grietas', 'sismico-grietas-grande', 'roca', 'roca-rompe', 'roca-chica', 'boton-escombros',
  'boton-barrido', 'boton-embestida', 'embestida-golpe', 'embestida-estela']);

// Cada cuadro en 4 versiones: derecha, izquierda (espejo) y las dos en blanco (destello al recibir golpe).
// `filas` > 1: hoja con renglones; el cuadro (renglón r, columna k) queda en cuad[r * n + k].
function prepara(im, n, filas = 1, simple = false) {
  const fw = Math.floor(im.width / n), fh = Math.floor(im.height / filas);
  const copia = (k, espejo, blanco) => {
    const c = document.createElement('canvas');
    c.width = fw;
    c.height = fh;
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    if (espejo) { x.translate(fw, 0); x.scale(-1, 1); }   // el espejo es por cuadro
    x.drawImage(im, (k % n) * fw, Math.floor(k / n) * fh, fw, fh, 0, 0, fw, fh);
    if (blanco) {
      x.setTransform(1, 0, 0, 1, 0, 0);
      x.globalCompositeOperation = 'source-in';
      x.fillStyle = COLOR.blanco;
      x.fillRect(0, 0, c.width, c.height);
    }
    return c;
  };
  const cuad = [];
  for (let k = 0; k < n * filas; k++) {
    cuad.push(simple ? { der: copia(k, false, false) }
      : { der: copia(k, false, false), izq: copia(k, true, false), derB: copia(k, false, true), izqB: copia(k, true, true) });
  }
  return { w: fw, h: fh, n, filas, cuad };
}

// Círculos de la palanca, hechos de pixeles enteros.
function circulo(radio, relleno, color) {
  const c = document.createElement('canvas');
  c.width = c.height = radio * 2 + 1;
  const x = c.getContext('2d');
  x.fillStyle = color;
  for (let py = -radio; py <= radio; py++) {
    for (let px = -radio; px <= radio; px++) {
      const d = Math.sqrt(px * px + py * py);
      if (relleno ? d <= radio + 0.3 : Math.abs(d - radio) < 0.6) x.fillRect(px + radio, py + radio, 1, 1);
    }
  }
  return c;
}
const RADIO_PALANCA = 22;
const aro = circulo(RADIO_PALANCA, false, COLOR.crema);
const perilla = circulo(8, true, COLOR.crema);

// ---------- estado de la partida ----------
let J = null;

function nueva() {
  J = {
    estado: 'inicio', t: 0, bajas: 0, nivel: 1, xp: 0, xpMeta: 3,
    nivelBasico: 1, fuerza: 1, ritmoHab: 1, nums: {},   // noche v3: nivel del combo (1 a 5), multiplicadores de las cartas de números
    heroe: { x: INICIO.x, y: INICIO.y, vida: 100, vidaMax: 100, vel: 52, velBase: 52, mira: 1, inv: 0, moviendo: false,
      vx: 0, vy: 0, dist: 0, paso: 1, reposo: 0, cuadro: 0, giro: false, lado: true,
      ux: 1, uy: 0,                                     // última dirección en que se movió
      esqT: 0, esqEspera: 0, intocable: 0, esqDx: 1, esqDy: 0, esqMira: 1, estelas: [], estelaReloj: 0 },
    // Combo cuerpo a cuerpo. ritmo/alcance/remate/empuje: 1 = base; las mejoras los cambian.
    arma: { dano: 12, ritmo: 1, alcance: 1, remate: 2, empuje: 1, fase: 0, reloj: 0.4, pose: -1, tPose: 0, durPose: 0.12,
      prepara: 0, dx: 1, dy: 0, sinBlanco: 0, manji: null, manjiRadio: 34, evo: false },
    efectos: [], pausa: 0, danoPor: {}, numeros: [],
    habs: [], hab: null, escombros: [], ecos: [], ecosNuevos: [], ondas: [], replicas: [], zonas: [], rocas: [], barridos: [], arcos: [], rastros: [], estelasE: [], modo: MODO,
    iman: 30, enemigos: [], rompibles: [], rotos: [], pedazos: [], objetos: [], romp: { sig: 25 }, gemas: [], botin: [], gotas: [], monedas: 0, chispas: [], polvo: [], fantasmas: [], golpesFx: [], aparece: 0.5, sacude: 0, cdx: 0, cdy: 0,
  };
}
