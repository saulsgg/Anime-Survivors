'use strict';
/* Elegir carta al subir de nivel: cartas de pixel (nueva, sello, mejora), entrada animada, tu equipo abajo. */
const CARTAS = { bloqueo: 0.4, destello: 0.25 };   // segundos: toques ignorados al aparecer; tiempo del destello al elegir
let cartasReloj = null;                            // el temporizador de la carta elegida

const urlArte = (n) => 'url(juego/arte/' + n + '.png)';

// Caja de icono: `tira` = dibujo de 2 cuadros (se ve el primero); esc = tamaño (2 = 48x48, 1 = 24x24).
function cajaIcono(arch, tira, esc) {
  const c = document.createElement('span');
  c.className = 'ico' + (esc === 1 ? ' x1' : '');
  const i = document.createElement('i');
  i.style.backgroundImage = urlArte(arch);
  if (tira) i.classList.add('tira');
  c.appendChild(i);
  return c;
}

// Puntitos de sellos: `llenos` ya puestos, `nuevo` = uno más parpadeando, hasta ESPACIOS_SELLO.
function puntitos(llenos, nuevo, clase) {
  const d = document.createElement('span');
  d.className = 'puntos ' + (clase || '');
  for (let k = 0; k < ESPACIOS_SELLO; k++) {
    const p = document.createElement('i');
    if (k < llenos) p.className = 'on';
    else if (nuevo && k === llenos) p.className = 'on nuevo';
    d.appendChild(p);
  }
  return d;
}

function armaCartas(forzar) {
  const cartas = [];
  const pool = Array.isArray(J.equipo) && J.equipo.length ? J.equipo.filter((k) => HABILIDADES[k]) : Object.keys(HABILIDADES);
  const faltan = pool.filter((k) => !J.habs.some((x) => x.id === k));
  if (faltan.length && J.habs.length < 4) {
    const id = faltan[Math.floor(Math.random() * faltan.length)], hd = HABILIDADES[id];
    cartas.push({ tipo: 'nueva', nombre: hd.nombre, texto: hd.texto, etiqueta: 'NUEVA', icono: 'boton-' + id, tira: true, aplica: () => { daHabilidad(id); } });
  }
  const conEspacio = J.habs.filter((hb) => hb.sellos.length < ESPACIOS_SELLO && Object.keys(HABILIDADES[hb.id].sellos).some((k) => !hb.sellos.includes(k)));
  if (conEspacio.length) {
    const hb = conEspacio[Math.floor(Math.random() * conEspacio.length)], hd = HABILIDADES[hb.id];
    const libres = Object.keys(hd.sellos).filter((k) => !hb.sellos.includes(k));
    const id = libres[Math.floor(Math.random() * libres.length)], sd = hd.sellos[id];
    cartas.push({ tipo: 'sello', nombre: sd.nombre, texto: sd.texto, etiqueta: 'SELLO · ' + hd.nombre.toUpperCase(), icono: 'boton-' + hb.id, tira: true,
      llenos: hb.sellos.length, aplica: () => { daSello(id); } });
  }
  const mejoras = MEJORAS.slice().sort(() => Math.random() - 0.5);
  const hechas = cartas.map((c) => ({ tipo: c.tipo, nombre: c.nombre, texto: c.texto, etiqueta: c.etiqueta, icono: c.icono, tira: c.tira, llenos: c.llenos, aplica: c.aplica }));
  const mej = (m) => ({ tipo: 'mejora', nombre: m.nombre, texto: m.texto, etiqueta: 'MEJORA', icono: m.icono, tira: false, aplica: (j) => m.aplica(j) });
  const todas = hechas.concat(mejoras.map(mej));
  if (forzar) {                                    // para pruebas: una de cada tipo si se puede
    const sal = ['nueva', 'sello', 'mejora'].map((t) => todas.find((c) => c.tipo === t)).filter(Boolean);
    return sal.concat(todas.filter((c) => !sal.includes(c))).slice(0, 3);
  }
  return todas.slice(0, 3);
}

function creaCarta(m, i, cartas) {
  const b = document.createElement('button');
  b.className = 'carta ' + m.tipo;
  b.style.setProperty('--ret', (0.1 * i + 0.1).toFixed(1) + 's');
  const ico = cajaIcono(m.icono, m.tira, 2);
  if (m.tipo === 'sello') { const s = document.createElement('i'); s.className = 'sellito'; ico.appendChild(s); }
  const tx = document.createElement('span');
  tx.className = 'tx';
  const et = document.createElement('span'), no = document.createElement('span'), te = document.createElement('span');
  et.className = 'et'; no.className = 'no'; te.className = 'te';
  et.textContent = m.etiqueta; no.textContent = m.nombre; te.textContent = m.texto;
  tx.append(et, no);
  if (m.tipo === 'sello') tx.appendChild(puntitos(m.llenos, true));
  tx.appendChild(te);
  b.append(ico, tx);
  b.addEventListener('click', () => {
    if (!panel.classList.contains('cartas') || panel.classList.contains('bloqueada') || panel.classList.contains('elegida') || !J || J.estado !== 'nivel') return;
    eligeCarta(b, m, cartas);
  });
  return b;
}

function equipoAbajo() {
  const caja = document.createElement('div');
  caja.className = 'equipo';
  const t = document.createElement('p');
  t.className = 'sec';
  t.textContent = 'TU EQUIPO';
  const fila = document.createElement('div');
  fila.className = 'fila';
  for (let i = 0; i < 4; i++) {
    const hb = J.habs[i], c = document.createElement('div');
    c.className = 'hueco';
    c.appendChild(cajaIcono(hb ? 'boton-' + hb.id : 'boton-vacio', !!hb, 1));
    c.appendChild(puntitos(hb ? hb.sellos.length : 0, false, 'chicos'));
    fila.appendChild(c);
  }
  caja.append(t, fila);
  return caja;
}

function subeNivel(forzar) {
  J.xp -= J.xpMeta;
  J.nivel += 1;
  SONIDO.toca('nivel');
  J.xpMeta = Math.round(J.xpMeta * 1.2 + 3);
  J.estado = 'nivel';
  if (cartasReloj) { clearTimeout(cartasReloj); cartasReloj = null; }
  const datos = armaCartas(forzar);
  const botones = datos.map((m, i) => creaCarta(m, i, datos));
  muestra('¡NIVEL ' + J.nivel + '!', [], botones, 'compacto cartas bloqueada');
  panel.appendChild(equipoAbajo());
  setTimeout(() => panel.classList.remove('bloqueada'), CARTAS.bloqueo * 1000);
}

// La carta elegida destella, las otras se apagan; a los 0.25 s se aplica y vuelve el juego (en pausa mientras tanto).
function eligeCarta(btn, m, cartas) {
  panel.classList.add('elegida');
  btn.classList.add('esta');
  SONIDO.toca('carta');
  cartasReloj = setTimeout(() => {
    cartasReloj = null;
    if (!J || J.estado !== 'nivel') return;
    elige(m);
  }, CARTAS.destello * 1000);
}

function elige(mejora) {
  mejora.aplica(J);
  J.estado = 'jugando';
  panel.hidden = true;
  panel.classList.remove('cartas', 'elegida', 'bloqueada');
}
