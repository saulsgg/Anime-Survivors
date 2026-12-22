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
  .btn-prueba { position: fixed; z-index: 5; left: calc(env(safe-area-inset-left) + var(--px) * 4); top: calc(env(safe-area-inset-top) + var(--px) * 44);
    font: inherit; font-weight: 400; font-size: calc(var(--px) * 8); color: #f4efe6; background: rgba(49, 55, 87, .9); border: var(--px) solid #f4efe6;
    padding: calc(var(--px) * 4) calc(var(--px) * 5); box-shadow: 0 calc(var(--px) * 2) 0 #191622; cursor: pointer; touch-action: manipulation; }
  .btn-prueba:active { transform: translateY(calc(var(--px) * 2)); box-shadow: none; }
  .btn-prueba[hidden] { display: none; }
  #panel.hoja-prueba { justify-content: flex-end; gap: 0; background: rgba(13, 11, 20, .55);
    padding: calc(env(safe-area-inset-top) + var(--px) * 32) calc(env(safe-area-inset-right) + var(--px) * 4) calc(env(safe-area-inset-bottom) + var(--px) * 4) calc(env(safe-area-inset-left) + var(--px) * 4); }
  #panel.hoja-prueba > .caja-prueba { flex: 0 1 auto; min-height: 0; display: flex; flex-direction: column; gap: calc(var(--px) * 4);
    width: min(100%, calc(var(--px) * 240)); box-sizing: border-box; padding: calc(var(--px) * 5);
    background: #191622; border: var(--px) solid #f4efe6; }
  #panel.hoja-prueba .lista-p { flex: 0 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: flex; flex-direction: column;
    gap: calc(var(--px) * 4); padding-bottom: calc(var(--px) * 2); }
  #panel.hoja-prueba .lista-p > * { flex: none; }
  #panel.hoja-prueba button { width: 100%; box-sizing: border-box; flex: none; padding: calc(var(--px) * 4); }
  #panel.hoja-prueba button.sec-p { background: #22243b; color: #5ac8f0; }
  #panel.hoja-prueba button.sec-p.abierta { background: #4f8fe0; color: #fcfbf9; }
  #panel.hoja-prueba .rejilla-p { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--px) * 4); padding-bottom: calc(var(--px) * 2); }
  #panel.hoja-prueba .rejilla-p[hidden] { display: none; }
  #panel.hoja-prueba .rejilla-p button { min-height: calc(var(--px) * 22); }
  #panel.hoja-prueba button.marcada { background: #fcc03a; color: #191622; border-color: #fff1b8; }
  #panel.hoja-prueba p.estado-p { color: #fcc03a; }
  #panel.hoja-prueba p.estado-p:empty { display: none; }`;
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

// ---------- botón «Prueba» y su hoja ----------
const btnPrueba = document.createElement('button');
btnPrueba.className = 'btn-prueba';
btnPrueba.textContent = 'Prueba';
btnPrueba.hidden = true;
btnPrueba.addEventListener('pointerdown', (e) => e.stopPropagation());
btnPrueba.addEventListener('click', () => { btnPrueba.blur(); abreHoja(); });
document.body.appendChild(btnPrueba);
let btnVisible = false;

const alAzar = () => Math.random() * Math.PI * 2;
const gancho = (n, ...a) => (typeof GANCHOS_PRUEBA[n] === 'function' ? GANCHOS_PRUEBA[n](...a) : false);

// Acciones que se ven: se cierra la hoja, sigue la partida y pasan en ese momento.
const ver = (texto, alTocar) => ({ texto, alTocar });
// Ajustes: cambian un valor, la hoja se queda abierta y devuelven el aviso; marcada() resalta lo que está puesto.
const ajuste = (texto, alTocar, marcada) => ({ texto, alTocar, marcada, queda: true });

const soloGoyo = (f) => () => (esGoyo() && J.gy ? f() : 'Solo con Goyo (entra con «Goyo ya»)');
const forzado = () => (GANCHOS_PRUEBA.choqueEstado ? GANCHOS_PRUEBA.choqueEstado().forzado : null);
const choqueRes = (texto, r, aviso) => ajuste(texto, () => { gancho('choqueForzar', r); return aviso; }, () => forzado() === r);
const perfectos = (n) => ajuste('Perfectos ' + n, soloGoyo(() => { gancho('goyoPerfectos', n); return 'Perfectos: ' + n + (n >= 5 ? ' (Púrpura evolucionada)' : ' (Púrpura normal)'); }),
  () => esGoyo() && !!J.gy && J.gy.perfectos === n);
const selloPur = (nombre) => ajuste('Sello ' + nombre, soloGoyo(() => {
  if (gancho('goyoSello', nombre)) return 'Sello ' + nombre + ' puesto';
  return J.gy.sellos.includes(nombre) ? 'Ese sello ya está puesto' : 'No caben más sellos';
}), () => esGoyo() && !!J.gy && J.gy.sellos.includes(nombre));
const objeto = (texto, id) => ver(texto, () => { const h = J.heroe, a = alAzar(); sueltaObjeto(id, h.x, h.y - 6, h.x + Math.cos(a) * 20, h.y + Math.sin(a) * 20); });

// Escenas listas: partida de prueba nueva con el personaje, unos 30 monstruos alrededor y la acción.
function rodea(n) {
  const h = J.heroe, tipos = ['masa', 'mosca', 'flaco', 'bestia'];
  for (let i = 0; i < n; i++) {
    const e = creaEnemigo(tipos[i % tipos.length]), a = i * 2.4, r = 45 + (i * 37) % 90;
    e.x = h.x + Math.cos(a) * r;
    e.y = h.y + Math.sin(a) * r * 1.4;
    e.ang = Math.atan2(h.y - e.y, h.x - e.x);
  }
}
function escena(personaje, accion) {
  eligePersonaje(personaje);
  iniciaPrueba([], {});
  clearTimeout(avisaForma.t);
  const av = document.getElementById('aviso-forma');
  if (av) av.style.opacity = '0';
  rodea(30);
  accion();
}

const SECCIONES = [
  { id: 'ver', nombre: 'Ver de una vez', botones: [
    ver('Goyo: Vacío completo', () => escena('goyo', () => gancho('goyoVacio'))),
    ver('Goyo: Dominio corto', () => escena('goyo', () => gancho('goyoDominio'))),
    ver('Goyo: Azul y Rojo máximos', () => escena('goyo', () => goyoEvoluciona())),
    ver('Goyo: Púrpura 200%', () => escena('goyo', () => { gancho('goyoPerfectos', 5); gancho('goyoPurpura', 'perfecto'); })),
    ver('Sukuna: Santuario', () => escena('itadori', () => gancho('santuarioYa', 0))),
    ver('Choque con Goyo', () => escena('goyo', () => gancho('choqueYa'))),
    ver('Choque con Sukuna', () => escena('itadori', () => gancho('choqueYa'))),
  ] },
  { id: 'goyo', nombre: 'Goyo', botones: [
    ver('Goyo ya', () => gancho('goyoYa')),                                   // empieza una partida como Goyo (goyo.js)
    ver('Goyo movs', () => gancho('goyoMovs')),                               // desbloquea los 4 movimientos y da los 2 primeros (goyo-movs.js)
    ajuste('Goyo básico +1', soloGoyo(() => {
      if (J.gy.niv === 4) goyoEvoluciona(); else gancho('goyoBasico', J.gy.niv + 1);
      return J.gy.niv >= 5 ? 'Básico: EVOLUCIÓN (Azul y Rojo máximos)' : 'Básico: paso ' + (J.gy.niv + 1) + ' de 5';
    })),
    ver('Goyo evolución', () => (esGoyo() ? goyoEvoluciona() : false)),
    ajuste('Goyo fragm.', () => {
      gancho('goyoFragmentos', ((J.dedos ? J.dedos.n : 0) + 1) % 4);
      return 'Fragmentos: ' + (J.dedos ? J.dedos.n : 0) + ' de 3';
    }),
    ver('Púrpura perfecta', () => gancho('goyoPurpura', 'perfecto')),
    ver('Púrpura débil', () => gancho('goyoPurpura', 'debil')),
    ver('Púrpura normal', () => gancho('goyoPurpura', 'normal')),
    ver('Goyo tele', () => gancho('goyoTele')),
    perfectos(5), perfectos(0),                                               // 5 = evolucionada; 0 = vuelve a la normal
    selloPur('ancho'), selloPur('recarga'), selloPur('rebote'),
    ver('Infinito roto', () => gancho('goyoInfinito', 'agrietado')),
    ver('Infinito sano', () => gancho('goyoInfinito', 'sano')),
  ] },
  { id: 'sukuna', nombre: 'Sukuna e Itadori', botones: [
    ajuste('Dedo +1', () => { darDedo(); return 'Dedos: ' + (J.dedos ? J.dedos.n : 0) + ' de 3'; }),
    ver('Black Flash +1', () => gancho('bfMas1')),
    ver('Dominar estrella', () => gancho('dominaEstrella')),
    ver('Ganar Sangre', () => { ganaMovimiento('sangre'); avisaForma('Ganaste: SANGRE PERFORANTE', undefined, 2); }),
    ver('Ganar Agarre', () => { ganaMovimiento('agarre'); avisaForma('Ganaste: AGARRE', undefined, 2); }),
    ver('Olvidar movimientos', () => { olvidaMovimientos(); avisaForma('Movimientos olvidados', undefined, 2); }),
  ] },
  { id: 'dominios', nombre: 'Dominios y choque', botones: [
    ver('Goyo dominio', () => gancho('goyoDominio')),
    ver('Goyo Vacío', () => gancho('goyoVacio')),
    ver('Goyo Vacío ya', () => gancho('goyoVacioYa')),
    ver('Goyo choque', () => gancho('goyoChoque')),
    ver('Choque ya', () => gancho('choqueYa')),                               // lanza el choque de dominios (choque.js)
    choqueRes('Choque: ganar', 'gana', 'El próximo choque: ganas'),
    choqueRes('Choque: perder', 'pierde', 'El próximo choque: pierdes'),
    choqueRes('Choque: empate', 'empate', 'El próximo choque: empate'),
    choqueRes('Choque: libre', null, 'El choque se decide jugando'),
  ] },
  { id: 'jefes', nombre: 'Yogo y jefes', botones: [
    ver('Jefe', () => sueltaJefe()),
    ver('Yogo', () => gancho('sueltaYogo')),                                  // jefe del minuto 10 (yogo.js)
    ver('Yogo 65%', () => gancho('yogoVida', 0.65)),                          // dispara su Meteorito
    ver('Yogo 49%', () => gancho('yogoVida', 0.49)),                          // dispara el Ataúd del Volcán
    ver('Yogo 30%', () => gancho('yogoVida', 0.3)),                           // furia y 2.º Meteorito
    ver('Yogo ataque', () => gancho('yogoAtaque', ['insectos', 'chorro', 'erupciones', 'llamarada'][(Math.random() * 4) | 0])),
  ] },
  { id: 'objetos', nombre: 'Objetos', botones: [
    objeto('Onigiri', 'onigiri'), objeto('Bento', 'bento'), objeto('Ramen', 'ramen'), objeto('Imán', 'iman'),
    objeto('Reloj', 'reloj'), objeto('Talismán', 'talisman'), objeto('Esfera', 'esfera'), objeto('Dedo real', 'dedo'),
  ] },
  { id: 'partida', nombre: 'Partida', botones: [
    ver('Llenar ulti', llenaUltiPrueba),
    ajuste('Monedas +500', () => { sumaMonedas(500); return 'Monedas: ' + MONEDAS; }),
    ajuste('Botín seguro', () => { J.botinSeguro = !J.botinSeguro; return 'Botín seguro: ' + (J.botinSeguro ? 'SÍ' : 'no'); }, () => !!J.botinSeguro),
    ver('Altar cerca', () => {                                                // te lleva junto al altar con dedo más cercano
      const h = J.heroe;
      const a = (J.altares || []).filter((x) => x.tiene).sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0];
      if (a) { h.x = a.x; h.y = a.y + 70; }
    }),
    ver('Élite', () => ponElite()),
    ver('Poner rompible', () => { const h = J.heroe, a = alAzar(); ponRompible(null, Math.round(h.x + Math.cos(a) * 40), Math.round(h.y + Math.sin(a) * 40)); }),
    ver('Evolución básico', () => (esGoyo() ? goyoEvoluciona() : evolucionaBasico())),
  ] },
];
let seccionAbierta = 'ver';                                 // la última que se abrió (mientras no recargues)

// Abre la hoja y pausa la partida (misma pausa que el menú: música baja y sin moverse).
function abreHoja() {
  if (!J || J.estado !== 'jugando') return;
  J.estado = 'pausa';
  SONIDO.atenua(true);
  btnPrueba.hidden = true; btnVisible = false;
  clearTimeout(avisaForma.t);
  const av = document.getElementById('aviso-forma');
  if (av) av.style.opacity = '0';

  const caja = document.createElement('div'), lista = document.createElement('div'), estado = document.createElement('p');
  caja.className = 'caja-prueba';
  lista.className = 'lista-p';
  estado.className = 'estado-p';
  const marcas = [], partes = [];
  const marca = () => { for (const [b, f] of marcas) b.classList.toggle('marcada', !!f()); };
  const pliega = () => { for (const q of partes) { const si = q.id === seccionAbierta; q.rejilla.hidden = !si; q.cab.classList.toggle('abierta', si); } };
  for (const sec of SECCIONES) {
    const rejilla = document.createElement('div');
    rejilla.className = 'rejilla-p';
    const cab = boton(sec.nombre, '', 'sec-p', () => {
      seccionAbierta = seccionAbierta === sec.id ? '' : sec.id;
      pliega();
      if (seccionAbierta) lista.scrollTop += cab.getBoundingClientRect().top - lista.getBoundingClientRect().top;
    });
    for (const d of sec.botones) {
      const b = boton(d.texto, '', '', () => {
        if (d.queda) { ponTexto(estado, d.alTocar() || ''); marca(); return; }
        cierraHoja();
        if (J && J.estado === 'jugando') d.alTocar();
      });
      if (d.marcada) marcas.push([b, d.marcada]);
      rejilla.appendChild(b);
    }
    partes.push({ id: sec.id, cab, rejilla });
    lista.append(cab, rejilla);
  }
  caja.append(lista, estado, boton('Cerrar', '', 'principal', cierraHoja));
  muestra('', [], [caja], 'hoja-prueba');
  ATRAS = cierraHoja;
  pliega();
  marca();
}
function cierraHoja() {
  seguir();
  panel.className = '';
}
panel.addEventListener('click', (e) => { if (e.target === panel && panel.classList.contains('hoja-prueba') && J.estado === 'pausa') cierraHoja(); });   // tocar fuera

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
  const seVe = !!J.prueba && J.estado === 'jugando';
  if (seVe !== btnVisible) { btnVisible = seVe; btnPrueba.hidden = !seVe; }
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
