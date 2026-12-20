'use strict';
/* Paneles: inicio, subir de nivel y fin. */
// ---------- paneles ----------
function boton(titulo, detalle, clase, alTocar) {
  const b = document.createElement('button');
  if (clase) b.className = clase;
  b.textContent = titulo;
  if (detalle) { const s = document.createElement('small'); s.textContent = detalle; b.appendChild(s); }
  b.addEventListener('click', () => { SONIDO.toca('boton', { vol: 0.6 }); alTocar(); });
  return b;
}

function muestra(titulo, lineas, botones) {
  panel.textContent = '';
  panel.classList.remove('prueba');
  const t = document.createElement('h1');
  t.textContent = titulo;
  panel.appendChild(t);
  for (const l of lineas) { const p = document.createElement('p'); p.textContent = l; panel.appendChild(p); }
  for (const b of botones) panel.appendChild(b);
  panel.hidden = false;
  palanca = null;
  teclas.clear();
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
  SONIDO.musica('partida');
}

function panelInicio() {
  muestra('ANIME SURVIVORS', ['Arrastra el dedo para moverte.', 'El héroe ataca solo.'],
    [boton('Jugar', '', 'principal', () => { pantallaCompleta(); empieza(); }),
      boton('Modo prueba', '', '', panelPrueba)]);
}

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

function termina() {
  J.estado = 'fin';
  SONIDO.toca('derrota');
  SONIDO.musica(null);
  muestra('CAÍSTE', ['Aguantaste ' + reloj(J.t), 'Nivel ' + J.nivel + ' · ' + J.bajas + ' enemigos'],
    [boton('Otra vez', '', 'principal', empieza)]);
}
