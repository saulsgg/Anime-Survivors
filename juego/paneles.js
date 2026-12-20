'use strict';
/* Paneles: título, opciones, pausa, subir de nivel y fin. */
registraArte('titulo-logo');
// ---------- paneles ----------
function boton(titulo, detalle, clase, alTocar) {
  const b = document.createElement('button');
  if (clase) b.className = clase;
  b.textContent = titulo;
  if (detalle) { const s = document.createElement('small'); s.textContent = detalle; b.appendChild(s); }
  b.addEventListener('click', () => { SONIDO.toca('boton', { vol: 0.6 }); alTocar(); });
  return b;
}

// Pone texto; las mayúsculas con acento llevan un acento de pixel (la letra de pantalla no lo trae).
function ponTexto(el, txt) {
  el.textContent = '';
  const mapa = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U' };
  for (const parte of String(txt).split(/([ÁÉÍÓÚ])/)) {
    if (mapa[parte]) { const sp = document.createElement('span'); sp.className = 'acento'; sp.textContent = mapa[parte]; el.appendChild(sp); }
    else if (parte) el.appendChild(document.createTextNode(parte));
  }
}

// Qué hace Esc / B en el panel que está abierto (null = nada).
let ATRAS = null;

// clase: 'compacto' (poco margen arriba), 'titulo' (transparente), etc.
function muestra(titulo, lineas, botones, clase) {
  panel.textContent = '';
  panel.className = clase || '';
  ATRAS = null;
  if (titulo) {
    const t = document.createElement('h1');
    ponTexto(t, titulo);
    panel.appendChild(t);
  }
  for (const l of lineas) { const p = document.createElement('p'); ponTexto(p, l); panel.appendChild(p); }
  for (const b of botones) panel.appendChild(b);
  panel.hidden = false;
  panel.scrollTop = 0;
  palanca = null;
  teclas.clear();
  if (typeof ENTRADA_TECLADO !== 'undefined' && ENTRADA_TECLADO) {   // con teclado o control: el foco va al botón principal
    panel.classList.add('teclado');
    const f = panel.querySelector('button.principal') || panel.querySelector('button:not(.sub), .barra');
    if (f) f.focus({ preventScroll: true });
  }
}

function pantallaCompleta() {
  try {
    const tactil = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    const raiz = document.documentElement;
    if (tactil && !document.fullscreenElement && raiz.requestFullscreen) {
      const p = raiz.requestFullscreen({ navigationUI: 'hide' });
      if (p && p.catch) p.catch(() => {});
    }
  } catch (_) { /* si no se puede, se juega igual */ }
}

function empieza() {
  nueva();
  J.estado = 'jugando';
  panel.hidden = true;
  marcador.hidden = false;
  SONIDO.atenua(false);
  SONIDO.musica('partida');
}

// ---------- título: calle de noche con monstruos cruzando ----------
const TITULO = { cuantos: 8, tipos: ['masa', 'mosca', 'flaco', 'bestia'] };
function cruzaMonstruo(dentro) {
  const nombre = TITULO.tipos[Math.floor(Math.random() * TITULO.tipos.length)], tp = TIPOS[nombre];
  const der = Math.random() < 0.5, cx = J.heroe.x - (VW >> 1);
  const x = dentro ? cx + Math.random() * VW : (der ? cx - 24 : cx + VW + 24);
  const y = J.heroe.y - Math.round(VH * 0.55) + VH * (0.3 + Math.random() * 0.5);   // alturas repartidas por la pantalla
  J.enemigos.push({ tipo: nombre, sp: ARTE['enemigo-' + nombre], x, y, vel: tp.vel * (0.88 + Math.random() * 0.24), dir: der ? 1 : -1,
    mira: der ? 1 : -1, golpe: 0, marca: 0, atur: 0, fase: Math.random(), cuadro: 0, radio: tp.radio });
}
function pasoTitulo(dt) {
  const h = J.heroe;
  J.t += dt;
  h.reposo += dt;                                       // el héroe quieto, respirando
  h.cuadro = h.reposo % 1 < 0.6 ? 0 : 1;
  h.mira = 1;
  const cx = h.x - (VW >> 1);
  for (const e of J.enemigos) {
    e.cuadro = e.sp.n > 1 ? Math.floor((J.t + e.fase) / 0.28) % e.sp.n : 0;
    const v = e.vel * (e.tipo === 'masa' ? (e.cuadro === 0 ? 1.5 : 0.5) : 1) * dt;
    e.x += e.dir * v;
  }
  J.enemigos = J.enemigos.filter((e) => e.x > cx - 40 && e.x < cx + VW + 40);
  J.aparece -= dt;
  if (J.enemigos.length < TITULO.cuantos && J.aparece <= 0) { cruzaMonstruo(false); J.aparece = 0.4 + Math.random() * 1.2; }
}

function titulo() {
  nueva();
  J.estado = 'titulo';
  marcador.hidden = true;
  SONIDO.atenua(false);
  SONIDO.musica(null);
  J.aparece = 0;
  for (let i = 0; i < TITULO.cuantos; i++) cruzaMonstruo(true);
  panelTitulo();
}

function panelTitulo() {
  muestra('', [], [
    boton('Jugar', '', 'principal gran', () => { pantallaCompleta(); empieza(); }),
    boton('Opciones', '', 'gran', () => panelOpciones(panelTitulo)),
    boton('Modo prueba', '', 'chico', () => { panel.className = ''; panelPrueba(); })], 'titulo');
}

// ---------- opciones ----------
function opcBarra(nombre, valor, alCambiar) {
  const caja = document.createElement('div');
  caja.className = 'opc';
  const etq = document.createElement('div');
  etq.className = 'etq';
  const nom = document.createElement('span'), val = document.createElement('b');
  nom.textContent = nombre;
  etq.append(nom, val);
  const barra = document.createElement('div');
  barra.className = 'barra';
  barra.tabIndex = 0;
  const menos = document.createElement('button'), mas = document.createElement('button'), bloques = document.createElement('div');
  menos.className = 'sub'; mas.className = 'sub'; menos.tabIndex = -1; mas.tabIndex = -1;
  menos.textContent = '-'; mas.textContent = '+';
  bloques.className = 'bloques';
  const bl = [];
  for (let i = 1; i <= 10; i++) { const s = document.createElement('span'); s.dataset.i = i; bloques.appendChild(s); bl.push(s); }
  barra.append(menos, bloques, mas);
  let v = Math.max(0, Math.min(10, Math.round(valor * 10)));
  const pinta = () => { bl.forEach((s, i) => s.classList.toggle('on', i < v)); val.textContent = (v * 10) + ' %'; };
  const pon = (n) => { n = Math.max(0, Math.min(10, n)); if (n === v) return; v = n; pinta(); alCambiar(v / 10); };
  menos.addEventListener('click', () => pon(v - 1));
  mas.addEventListener('click', () => pon(v + 1));
  bloques.addEventListener('pointerdown', (e) => {
    const s = e.target.closest('span');
    if (!s) return;
    const n = Number(s.dataset.i);
    pon(n === v && n === 1 ? 0 : n);                    // tocar el primer bloque otra vez lo apaga
  });
  barra.cambia = (d) => pon(v + d);
  pinta();
  caja.append(etq, barra);
  return caja;
}
function opcAlterna(nombre, leeTexto, alTocar) {
  const b = document.createElement('button');
  b.className = 'alterna';
  const n = document.createElement('span'), v = document.createElement('b');
  n.textContent = nombre;
  b.append(n, v);
  const pinta = () => { v.textContent = leeTexto(); };
  b.addEventListener('click', () => { alTocar(); pinta(); SONIDO.toca('boton', { vol: 0.6 }); });
  pinta();
  return b;
}

function panelOpciones(volver) {
  const sino = (x) => (x ? 'Sí' : 'No');
  const ligero = opcAlterna('Efectos ligeros', () => sino(OPC.ligero), () => { OPC.ligero = !OPC.ligero; guardaOpciones(); });
  const nota = document.createElement('p');
  nota.className = 'nota';
  nota.textContent = 'Menos partículas para celulares lentos';
  muestra('OPCIONES', [], [
    opcBarra('Música', SONIDO.volMusica, (v) => { SONIDO.volMusica = v; }),
    opcBarra('Efectos', SONIDO.volEfectos, (v) => { SONIDO.volEfectos = v; SONIDO.toca('boton', { vol: 0.8 }); }),
    opcAlterna('Vibración', () => sino(OPC.vibra), () => { OPC.vibra = !OPC.vibra; guardaOpciones(); if (OPC.vibra) vibra(30); }),
    opcAlterna('Al empezar', () => (MODO === 'manual' ? 'Manual' : 'Automático'), () => ponModo(MODO === 'manual' ? 'auto' : 'manual')),
    opcAlterna('Números de daño', () => sino(OPC.numeros), () => { OPC.numeros = !OPC.numeros; guardaOpciones(); }),
    ligero, nota,
    boton('Volver', '', 'principal', volver)], 'compacto');
  ATRAS = volver;
}

// ---------- pausa ----------
function pausa() {
  if (!J || J.estado !== 'jugando') return;
  J.estado = 'pausa';
  SONIDO.atenua(true);
  palanca = null;
  teclas.clear();
  panelPausa();
}
function panelPausa() {
  muestra('PAUSA', ['Tiempo ' + reloj(J.t), 'Nivel ' + J.nivel], [
    boton('Seguir', '', 'principal', seguir),
    boton('Opciones', '', '', () => panelOpciones(panelPausa)),
    boton('Salir al menú', '', '', panelSalir)], 'compacto');
  ATRAS = seguir;
}
function panelSalir() {
  muestra('¿SALIR?', ['Se pierde la partida'], [
    boton('No', '', 'principal', panelPausa),
    boton('Sí', '', '', titulo)], 'compacto');
  ATRAS = panelPausa;
}
function seguir() {
  if (!J || J.estado !== 'pausa') return;
  J.estado = 'jugando';
  SONIDO.atenua(false);
  panel.hidden = true;
  palanca = null;
  teclas.clear();
}
document.getElementById('btn-pausa').addEventListener('pointerdown', (e) => { e.preventDefault(); pausa(); });

function subeNivel() {
  J.xp -= J.xpMeta;
  J.nivel += 1;
  SONIDO.toca('nivel');
  J.xpMeta = Math.round(J.xpMeta * 1.2 + 3);
  J.estado = 'nivel';
  const baraja = MEJORAS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  const especiales = [];                                   // cartas especiales: van primero
  const faltan = Object.keys(HABILIDADES).filter((k) => !J.habs.some((x) => x.id === k));
  if (faltan.length && J.habs.length < 4) {                // una habilidad nueva al azar entre las que faltan
    const id = faltan[Math.floor(Math.random() * faltan.length)], hd = HABILIDADES[id];
    especiales.push({ nombre: hd.nombre, texto: hd.texto, etiqueta: 'HABILIDAD NUEVA', aplica: (j) => { daHabilidad(id); } });
  }
  // sello: una habilidad con espacio libre al azar y un sello libre al azar
  const conEspacio = J.habs.filter((hb) => hb.sellos.length < ESPACIOS_SELLO && Object.keys(HABILIDADES[hb.id].sellos).some((k) => !hb.sellos.includes(k)));
  if (conEspacio.length) {
    const hb = conEspacio[Math.floor(Math.random() * conEspacio.length)], hd = HABILIDADES[hb.id];
    const libres = Object.keys(hd.sellos).filter((k) => !hb.sellos.includes(k));
    const id = libres[Math.floor(Math.random() * libres.length)], sd = hd.sellos[id];
    especiales.push({ nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · ' + hd.nombre.toUpperCase(), aplica: (j) => { daSello(id); } });
  }
  const cartas = especiales.concat(baraja).slice(0, 3);
  muestra('¡NIVEL ' + J.nivel + '!', ['Elige una mejora'],
    cartas.map((m) => {
      const b = boton(m.nombre, m.texto, '', () => elige(m));
      if (m.etiqueta) {
        const et = document.createElement('small');
        et.className = 'etiqueta';
        et.textContent = m.etiqueta;
        b.insertBefore(et, b.firstChild);
      }
      return b;
    }));
}

function elige(mejora) {
  mejora.aplica(J);
  J.estado = 'jugando';
  panel.hidden = true;
}

function reloj(t) {
  const s = Math.floor(t);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function termina(gano) {
  if (!J || J.estado === 'fin') return;
  J.estado = 'fin';
  palanca = null;
  teclas.clear();
  marcador.hidden = true;
  SONIDO.musica(null);
  SONIDO.toca(gano ? 'nivel' : 'derrota');
  // récord: mejor tiempo (y mejor nivel)
  let rec = null;
  try { rec = JSON.parse(localStorage.getItem('as-record') || 'null'); } catch (_) { /* sin guardado */ }
  const nuevo = !rec || J.t > (rec.t || 0);
  const mejor = { t: Math.max(J.t, rec ? rec.t || 0 : 0), nivel: Math.max(J.nivel, rec ? rec.nivel || 0 : 0) };
  try { localStorage.setItem('as-record', JSON.stringify(mejor)); } catch (_) { /* sin guardado */ }

  const fila = (a, b) => {
    const d = document.createElement('div');
    d.className = 'dato';
    const x = document.createElement('span'), y = document.createElement('b');
    x.textContent = a; y.textContent = b;
    d.append(x, y);
    return d;
  };
  const seccion = (txt) => { const p = document.createElement('p'); p.className = 'sec'; ponTexto(p, txt); return p; };
  const partes = [fila('Tiempo', reloj(J.t)), fila('Nivel', String(J.nivel)), fila('Monstruos derrotados', String(J.bajas))];

  // daño por habilidad: mayor a menor, máximo 8 renglones (lo demás se suma en «Otros»)
  let lista = Object.entries(J.danoPor || {}).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (lista.length) {
    let otros = 0;
    const base = lista.filter(([id]) => id !== 'otro');
    otros = lista.filter(([id]) => id === 'otro').reduce((s, [, v]) => s + v, 0);
    lista = base;
    if (lista.length > 7 || (lista.length === 7 && otros > 0)) {
      otros += lista.slice(7).reduce((s, [, v]) => s + v, 0);
      lista = lista.slice(0, 7);
    }
    const filas = lista.map(([id, v]) => [typeof nombreFuente === 'function' ? nombreFuente(id) : id, v]);
    if (otros > 0) filas.push(['Otros', otros]);
    const mayor = Math.max(...filas.map((f) => f[1])), COL = [COLOR.crema, '#5ac8f0', COLOR.oro], BLOQUES = 20;
    const caja = document.createElement('div');
    caja.className = 'dano';
    filas.forEach(([nom, v], i) => {
      const r = document.createElement('div');
      const cab = document.createElement('div');
      cab.className = 'nom';
      const a = document.createElement('span'), b = document.createElement('b');
      a.textContent = nom; b.textContent = String(Math.round(v)); b.style.fontWeight = '400';
      cab.append(a, b);
      const barra = document.createElement('div');
      barra.className = 'bar';
      const llenos = Math.max(1, Math.round(v / mayor * BLOQUES));
      for (let k = 0; k < BLOQUES; k++) { const s = document.createElement('i'); if (k < llenos) s.style.background = COL[i % 3]; barra.appendChild(s); }
      r.append(cab, barra);
      caja.appendChild(r);
    });
    partes.push(seccion('DAÑO POR HABILIDAD'), caja);
  }
  partes.push(seccion('LO QUE GANASTE'));
  const rp = document.createElement('p');
  if (nuevo) { rp.className = 'oro'; ponTexto(rp, '¡NUEVO RÉCORD!'); } else rp.textContent = 'Récord: ' + reloj(rec.t);
  partes.push(rp);

  muestra(gano ? '¡SOBREVIVISTE!' : 'CAÍSTE', [], [], 'compacto');
  if (gano) panel.querySelector('h1').classList.add('oro');
  for (const el of partes) panel.appendChild(el);
  const b1 = boton('Otra vez', '', 'principal', empieza), b2 = boton('Menú', '', '', titulo);
  b1.style.marginTop = 'calc(var(--px) * 4)';
  panel.append(b1, b2);
  if (typeof ENTRADA_TECLADO !== 'undefined' && ENTRADA_TECLADO) b1.focus({ preventScroll: true });
  ATRAS = null;
}
