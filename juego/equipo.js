'use strict';
/* Pantallas «Elegir personaje» y «Equipamiento», y el guardado del equipo (6 habilidades). */
// Noche v3: Barrido, Embestida, Sísmico, Escombros, Ráfaga, Black Flash y Patada Manji están archivados (sus módulos siguen cargados,
// pero no se ofrecen). La pantalla de equipo (panelEquipo) queda sin usar hasta la entrega D, donde se vuelve tienda.
const EQUIPO_FABRICA = HABS_ACTIVAS.slice();
const EQUIPO_ORDEN = ['divergente', 'sismico', 'escombros', 'barrido', 'embestida', 'blackflash', 'rafaga', 'agarre', 'patada', 'sangre'];
const EQUIPO_JEFE = ['blackflash', 'rafaga', 'agarre', 'patada', 'sangre', 'relampago', 'patada-infinito', 'azul-maximo', 'inversa'];   // las que en el futuro soltará un jefe
const EQUIPO_OBJETOS = [['CABEZA', 'cabeza'], ['CUERPO', 'cuerpo'], ['MANOS', 'manos'], ['AMULETO', 'amuleto']];

function equipoValido(lista) {
  return Array.isArray(lista) && lista.length === 6 && new Set(lista).size === 6 && lista.every((id) => typeof id === 'string' && !!HABILIDADES[id]);
}
function cargaEquipo() {
  return EQUIPO_FABRICA.slice();
  try {
    const lista = JSON.parse(localStorage.getItem('as-equipo'));
    if (equipoValido(lista)) return lista.slice();
  } catch (_) { /* sin guardado o dañado */ }
  return EQUIPO_FABRICA.slice();
}
function guardaEquipo(lista) {
  if (!equipoValido(lista)) return;
  try { localStorage.setItem('as-equipo', JSON.stringify(lista)); } catch (_) { /* sin guardado */ }
}

function eqEl(tag, clase, txt) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (txt !== undefined) ponTexto(e, txt);
  return e;
}
function eqHeroe() {
  const d = eqEl('div', 'eq-heroe');
  d.appendChild(eqEl('i'));
  return d;
}
function eqBoton(clase, etiqueta, alTocar) {
  const b = eqEl('button', clase);
  b.type = 'button';
  b.setAttribute('aria-label', etiqueta);
  b.addEventListener('click', () => { SONIDO.toca('boton', { vol: 0.6 }); alTocar(); });
  return b;
}

// ---------- Elegir personaje ----------
function panelPersonaje() {
  const aviso = eqEl('p', 'eq-aviso', '');
  let reloj = 0;
  const DESC = { itadori: 'Pelea a puño limpio. Forma: Sukuna', goyo: 'Azul y Rojo. El Infinito lo protege' };
  const desc = eqEl('p', '', DESC[PJ_ELEGIDO]);
  const fichas = eqEl('div', 'eq-fichas');
  const botonesPj = {};
  for (const [id, nombre] of [['itadori', 'Itadori'], ['goyo', 'Goyo']]) {
    const f = eqBoton('eq-ficha eq-pj' + (PJ_ELEGIDO === id ? ' sel' : ''), nombre, () => {
      eligePersonaje(id);
      for (const k in botonesPj) botonesPj[k].classList.toggle('sel', k === id);
      ponTexto(desc, DESC[id]);
    });
    const ret = eqEl('i', 'retrato');
    ret.style.backgroundImage = 'url(juego/arte/retrato-' + id + '.png)';
    f.append(ret, eqEl('b', 'nom', nombre));
    botonesPj[id] = f;
    fichas.appendChild(f);
  }
  const pronto = eqEl('div', 'eq-fichas');
  for (let k = 0; k < 2; k++) {
    const f = eqBoton('eq-ficha oculta', 'Personaje bloqueado', () => {
      ponTexto(aviso, 'Pronto');
      clearTimeout(reloj);
      reloj = setTimeout(() => ponTexto(aviso, ''), 1200);
    });
    f.appendChild(eqEl('i', 'cara'));
    f.appendChild(eqEl('b', 'duda', '?'));
    pronto.appendChild(f);
  }
  const elegir = boton('Elegir', '', 'principal', () => { pantallaCompleta(); empieza(); });
  const volver = boton('Volver', '', 'chico', panelTitulo);
  muestra('ELIGE PERSONAJE', [], [fichas, desc, pronto, aviso, elegir, volver], 'compacto eq');
  ATRAS = panelTitulo;
}

// ---------- Equipamiento ----------
function panelEquipo() {
  const sel = new Set(cargaEquipo());
  let ultima = null, reloj = 0;
  const botones = {};

  // arriba: espacios de objeto y héroe
  const info = eqEl('div', 'eq-info');
  const muestraObjeto = (nom) => {
    info.textContent = '';
    info.append(eqEl('p', 'oro', nom), eqEl('p', '', 'Pronto: los sueltan los jefes'));
  };
  const hueco = (par) => {
    const b = eqBoton('eq-hueco', par[0], () => muestraObjeto(par[0]));
    b.appendChild(eqEl('i'));
    return b;
  };
  const arriba = eqEl('div', 'eq-arriba');
  const izq = eqEl('div', 'eq-lado'), der = eqEl('div', 'eq-lado');
  izq.append(hueco(EQUIPO_OBJETOS[0]), hueco(EQUIPO_OBJETOS[1]));
  der.append(hueco(EQUIPO_OBJETOS[2]), hueco(EQUIPO_OBJETOS[3]));
  const hz = eqEl('div', 'eq-grande');
  hz.appendChild(eqHeroe());
  arriba.append(izq, hz, der);

  // contador
  const cuenta = eqEl('p', 'eq-cuenta');
  const pintaCuenta = () => {
    cuenta.textContent = '';
    cuenta.append('HABILIDADES ');
    const n = eqEl('b', '', sel.size + '/6');
    cuenta.appendChild(n);
  };

  // información de una habilidad
  const muestraInfo = (id) => {
    const h = HABILIDADES[id];
    info.textContent = '';
    info.append(eqEl('p', 'oro', h.nombre), eqEl('p', '', h.texto), eqEl('p', 'sec', 'SELLOS'));
    for (const s of Object.values(h.sellos || {})) {
      const caja = eqEl('div', 'eq-sello');
      caja.append(eqEl('span', 'nom', s.nombre + ': '), eqEl('span', 'txt', s.texto));
      info.appendChild(caja);
    }
    if (EQUIPO_JEFE.includes(id)) info.appendChild(eqEl('p', 'eq-jefe', 'Más adelante: la suelta un jefe'));
  };

  // cuadrícula 5 × 2
  const rejilla = eqEl('div', 'eq-rejilla');
  const pintaIcono = (id) => {
    const b = botones[id];
    b.classList.toggle('on', sel.has(id));
    b.classList.toggle('ultima', ultima === id);
  };
  const toca = (id) => {
    ultima = id;
    if (sel.has(id)) sel.delete(id);
    else if (sel.size >= 6) {
      cuenta.classList.add('rojo');
      cuenta.textContent = 'Quita una primero';
      clearTimeout(reloj);
      reloj = setTimeout(() => { cuenta.classList.remove('rojo'); pintaCuenta(); }, 1000);
    } else sel.add(id);
    if (!cuenta.classList.contains('rojo')) pintaCuenta();
    EQUIPO_ORDEN.forEach(pintaIcono);
    muestraInfo(id);
    pintaBoton();
  };
  EQUIPO_ORDEN.forEach((id, i) => {
    const b = eqBoton('eq-icono', HABILIDADES[id].nombre, () => toca(id));
    b.style.backgroundImage = 'url(juego/arte/boton-' + id + '.png)';
    b.appendChild(eqEl('b', 'palomita'));
    b.appendChild(eqEl('u'));
    // flechas: izquierda/derecha/arriba/abajo dentro de la cuadrícula (arriba de la fila 1 y abajo de la fila 2 salen a lo demás)
    b.navega = (a) => {
      const f = Math.floor(i / 5), c = i % 5;
      let j = -1;
      if (a === 'izq') j = c > 0 ? i - 1 : -2;
      else if (a === 'der') j = c < 4 ? i + 1 : -2;
      else if (a === 'arr' && f === 1) j = i - 5;
      else if (a === 'aba' && f === 0) j = i + 5;
      if (j === -2) return true;                  // al borde se queda donde está
      if (a === 'aba' && f === 1) { pelear.focus(); return true; }
      if (a === 'arr' && f === 0) { panel.querySelectorAll('.eq-hueco')[c < 2 ? 1 : 3].focus(); return true; }
      if (j < 0) return false;
      botones[EQUIPO_ORDEN[j]].focus();
      return true;
    };
    botones[id] = b;
    rejilla.appendChild(b);
  });

  // botones
  const pelear = boton('¡A pelear!', '', 'principal', () => {
    if (sel.size !== 6) return;
    guardaEquipo(Array.from(sel));
    pantallaCompleta();
    empieza();
  });
  const pintaBoton = () => pelear.classList.toggle('apagado', sel.size !== 6);
  const azar = boton('Al azar', '', '', () => {
    const pool = EQUIPO_ORDEN.slice().sort(() => Math.random() - 0.5);
    if (sel.size >= 6) sel.clear();
    for (const id of pool) { if (sel.size >= 6) break; sel.add(id); }
    pintaCuenta();
    EQUIPO_ORDEN.forEach(pintaIcono);
    pintaBoton();
  });
  const volver = boton('Volver', '', 'chico', panelPersonaje);

  muestra('EQUIPO', [], [arriba, cuenta, rejilla, info, pelear, azar, volver], 'compacto eq');
  ATRAS = panelPersonaje;
  pintaCuenta();
  EQUIPO_ORDEN.forEach(pintaIcono);
  pintaBoton();
  const primera = EQUIPO_ORDEN.find((id) => sel.has(id)) || EQUIPO_ORDEN[0];
  muestraInfo(primera);
  if (panel.classList.contains('teclado')) botones[primera].focus({ preventScroll: true });
}
