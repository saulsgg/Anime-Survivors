'use strict';
/* Entrega D: monedas, tienda de mejoras para siempre, movimientos ganados (Sangre y Agarre), botín de jefes y Revivir.
   Guardados: as-desbloqueos, as-monedas, as-tienda, as-seguro. Diseño en docs/diseno-itadori-v3.md (§6, §8, §9). */
registraArte('moneda', 4);                              // 4 cuadros 8x8, bucle 0.1 s; ancla abajo al centro
registraArte('bolsa-monedas', 1);                       // 16x16; ancla abajo al centro
registraArte('icono-moneda', 1);                        // 10x10, para el contador y la tienda

// ---------- guardado ----------
function leeGuardado(clave, defecto) {
  try { const v = JSON.parse(localStorage.getItem(clave)); return v === null || v === undefined ? defecto : v; } catch (_) { return defecto; }
}
function guardaGuardado(clave, valor) { try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (_) { /* sin guardado */ } }

const MOVIMIENTOS = { sangre: 'SANGRE PERFORANTE', agarre: 'AGARRE', relampago: 'GOLPE RELÁMPAGO', 'patada-infinito': 'PATADA DEL INFINITO', 'azul-maximo': 'AZUL GIGANTE', inversa: 'TÉCNICA INVERSA' };   // los que sueltan los jefes
const MOVS_DE = { itadori: ['sangre', 'agarre'], goyo: ['relampago', 'patada-infinito', 'azul-maximo', 'inversa'] };   // cada personaje solo gana los suyos
const DESBLOQUEOS = { sangre: false, agarre: false, relampago: false, 'patada-infinito': false, 'azul-maximo': false, inversa: false };
{ const g = leeGuardado('as-desbloqueos', {}); for (const k in DESBLOQUEOS) DESBLOQUEOS[k] = g && g[k] === true; }
const movGanado = (id) => !MOVIMIENTOS[id] || DESBLOQUEOS[id] === true;      // lo que no es movimiento (la estrella) siempre está
function ganaMovimiento(id) {
  if (!(id in DESBLOQUEOS)) return false;
  DESBLOQUEOS[id] = true;
  guardaGuardado('as-desbloqueos', DESBLOQUEOS);
  return true;
}
function olvidaMovimientos() {
  for (const k in DESBLOQUEOS) DESBLOQUEOS[k] = false;
  guardaGuardado('as-desbloqueos', DESBLOQUEOS);
  guardaGuardado('as-seguro', 0);
}

let MONEDAS = Math.max(0, Math.floor(Number(leeGuardado('as-monedas', 0)) || 0));
function sumaMonedas(n) { MONEDAS = Math.max(0, MONEDAS + Math.round(n)); guardaGuardado('as-monedas', MONEDAS); return MONEDAS; }

// Seguro de mala suerte: jefes vencidos seguidos sin que soltaran un movimiento.
const leeSeguro = () => Math.max(0, Math.floor(Number(leeGuardado('as-seguro', 0)) || 0));

// ---------- tienda ----------
const MEJORAS_TIENDA = [
  { id: 'fuerza', nombre: 'Fuerza', icono: 'mejora-fuerza', max: 5, texto: '+5 % de daño' },
  { id: 'vida', nombre: 'Vida', icono: 'mejora-vida', max: 5, texto: '+10 de vida máxima' },
  { id: 'velocidad', nombre: 'Velocidad', icono: 'mejora-velocidad', max: 3, texto: '+3 % de velocidad' },
  { id: 'iman', nombre: 'Imán', icono: 'mejora-iman', max: 3, texto: '+10 % de alcance del imán' },
  { id: 'ulti', nombre: 'Ulti rápida', icono: 'mejora-ulti', max: 3, texto: 'El medidor se llena 5 % más rápido' },
  { id: 'suerte', nombre: 'Suerte', icono: 'mejora-suerte', max: 3, texto: '+2 % de Black Flash y +5 % de movimiento de jefe' },
  { id: 'revivir', nombre: 'Revivir', icono: 'mejora-revivir', max: 1, texto: 'Una vez por partida te levantas con media vida', precio: 1500 },
];
const TIENDA = {};
{ const g = leeGuardado('as-tienda', {}); for (const m of MEJORAS_TIENDA) TIENDA[m.id] = Math.max(0, Math.min(m.max, Math.floor(Number(g && g[m.id]) || 0))); }
const nivelTienda = (id) => TIENDA[id] || 0;
const precioNivel = (m, n) => m.precio || 100 * Math.pow(2, n);            // 100, 200, 400... (Revivir 1500)
const gastadoEn = (m) => { let s = 0; for (let k = 0; k < nivelTienda(m.id); k++) s += precioNivel(m, k); return s; };
function compraTienda(id) {
  const m = MEJORAS_TIENDA.find((x) => x.id === id);
  if (!m) return false;
  const n = nivelTienda(id), precio = precioNivel(m, n);
  if (n >= m.max || MONEDAS < precio) return false;
  sumaMonedas(-precio);
  TIENDA[id] = n + 1;
  guardaGuardado('as-tienda', TIENDA);
  return true;
}
function devuelveMonedas() {
  let total = 0;
  for (const m of MEJORAS_TIENDA) { total += gastadoEn(m); TIENDA[m.id] = 0; }
  sumaMonedas(total);
  guardaGuardado('as-tienda', TIENDA);
  return total;
}

// Los efectos se aplican al empezar la partida y se multiplican con las cartas (que llegan después).
function aplicaTienda() {
  const h = J.heroe, t = nivelTienda;
  J.fuerza *= 1 + 0.05 * t('fuerza');
  h.vidaMax += 10 * t('vida');
  h.vida = h.vidaMax;
  h.vel *= 1 + 0.03 * t('velocidad');
  h.velBase = h.vel;
  J.iman *= 1 + 0.10 * t('iman');
  J.revivido = false;
}
const ultiTienda = () => 1 + 0.05 * nivelTienda('ulti');          // lo usa puntosUlti (forma.js)
const suerteBF = () => 0.02 * nivelTienda('suerte');              // lo suma probBF (divergente.js)

// ---------- estilos de la tienda ----------
(function () {
  const st = document.createElement('style');
  st.textContent = `
  #panel.tienda { justify-content: flex-start; gap: calc(var(--px) * 3); }
  #panel.tienda .t-total { display: flex; align-items: center; justify-content: center; gap: calc(var(--px) * 3); color: #fcc03a; font-size: calc(var(--px) * 8); line-height: calc(var(--px) * 12); }
  .t-mon { display: inline-block; width: calc(var(--px) * 10); height: calc(var(--px) * 10); background: url(juego/arte/icono-moneda.png) 0 0 / 100% 100% no-repeat;
    image-rendering: pixelated; image-rendering: crisp-edges; flex: none; }
  .t-lista { width: min(100%, calc(var(--px) * 250)); display: flex; flex-direction: column; gap: calc(var(--px) * 3); }
  .t-fila { display: flex; align-items: center; gap: calc(var(--px) * 4); padding: calc(var(--px) * 2); background: #191622; border: var(--px) solid #5c5870; box-sizing: border-box; text-align: left; }
  .t-ico { flex: none; width: calc(var(--px) * 48); height: calc(var(--px) * 48); background-size: 100% 100%; background-repeat: no-repeat; image-rendering: pixelated; image-rendering: crisp-edges; background-color: #0d0b14; }
  .t-tx { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--px) * 1); }
  #panel .t-tx p { margin: 0; font-size: calc(var(--px) * 8); line-height: calc(var(--px) * 10); text-shadow: none; overflow-wrap: anywhere; }
  #panel .t-tx p.n { color: #f4efe6; }
  #panel .t-tx p.v { color: #fcc03a; }
  #panel .t-tx p.d { color: #b8b4bc; }
  .t-compra { flex: none; display: flex; flex-direction: column; align-items: center; gap: calc(var(--px) * 2); width: calc(var(--px) * 62); }
  .t-precio { display: flex; align-items: center; gap: calc(var(--px) * 2); color: #fcc03a; font-size: calc(var(--px) * 8); line-height: calc(var(--px) * 10); }
  .t-precio.no { color: #d62b33; }
  #panel .t-compra button { width: 100%; padding: calc(var(--px) * 3) 0; font-size: calc(var(--px) * 7); line-height: calc(var(--px) * 10); background: #d62b33; }
  #panel .t-compra button.apagado { opacity: .35; box-shadow: none; background: #313757; }
  #panel .t-compra button.apagado:active { transform: none; }
  #panel.tienda .t-pie { display: flex; flex-direction: column; align-items: center; gap: calc(var(--px) * 3); width: 100%; }`;
  document.head.appendChild(st);
})();

function panelTienda(volver) {
  volver = volver || panelTitulo;
  const el = (tag, clase, txt) => { const e = document.createElement(tag); if (clase) e.className = clase; if (txt !== undefined) ponTexto(e, txt); return e; };
  const total = el('p', 't-total');
  const lista = el('div', 't-lista');
  const botones = [];
  const pinta = () => {
    total.textContent = '';
    total.append(el('i', 't-mon'), el('b', '', String(MONEDAS)));
    total.firstChild.nextSibling.style.fontWeight = '400';
    lista.textContent = '';
    botones.length = 0;
    for (const m of MEJORAS_TIENDA) {
      const n = nivelTienda(m.id), tope = n >= m.max, precio = precioNivel(m, n), alcanza = MONEDAS >= precio;
      const fila = el('div', 't-fila');
      const ico = el('div', 't-ico');
      ico.style.backgroundImage = 'url(juego/arte/' + m.icono + '.png)';
      const tx = el('div', 't-tx');
      tx.append(el('p', 'n', m.nombre), el('p', 'v', 'Nivel ' + n + '/' + m.max), el('p', 'd', m.texto));
      const compra = el('div', 't-compra');
      const pr = el('div', 't-precio' + (!tope && !alcanza ? ' no' : ''));
      if (tope) pr.textContent = 'MÁX';
      else pr.append(el('i', 't-mon'), el('span', '', String(precio)));
      const b = el('button', tope || !alcanza ? 'apagado' : '', tope ? 'Listo' : 'Comprar');
      b.type = 'button';
      b.setAttribute('aria-label', 'Comprar ' + m.nombre);
      b.addEventListener('click', () => {
        if (b.classList.contains('apagado')) return;
        if (compraTienda(m.id)) { SONIDO.toca('carta', { vol: 0.8 }); const y = panel.scrollTop; pinta(); panel.scrollTop = y; }
      });
      compra.append(pr, b);
      fila.append(ico, tx, compra);
      lista.appendChild(fila);
    }
  };
  pinta();
  const pie = el('div', 't-pie');
  pie.append(
    boton('Devolver monedas', '', '', () => panelSeguroTienda(volver)),
    boton('Volver', '', 'chico', volver));
  muestra('TIENDA', [], [total, lista, pie], 'compacto tienda');
  ATRAS = volver;
}
function panelSeguroTienda(volver) {
  muestra('¿SEGURO?', ['Se devuelven todas las monedas gastadas y las mejoras vuelven a 0'], [
    boton('No', '', 'principal', () => panelTienda(volver)),
    boton('Sí, devolver', '', '', () => { devuelveMonedas(); panelTienda(volver); })], 'compacto');
  ATRAS = () => panelTienda(volver);
}

// ---------- monedas y botín en la partida ----------
const BOTIN = { prob: 0.03, caja: 0.30, montonMin: 5, montonMax: 10, regado: 22, recoge: 8, recogeMov: 12, salto: 0.25, alturaMoneda: 10, alturaBolsa: 16, rebote: 0.16,
  max: 180, vel: 150, cuadro: 0.1, bolsa10: 100, bolsa20: 200, mov10: 0.20, mov20: 0.35, movSuerte: 0.05, seguroMax: 4, destello: 0.5, textoRevive: 1.5, intocableRevive: 1.5 };

// Pone algo en el suelo: tipo 'moneda' | 'bolsa' | 'mov'. Sale de (x, y) y cae en (cx, cy).
function ponBotin(tipo, x, y, cx, cy, v, id) {
  if (!J) return null;
  const o = { tipo, v: v || 0, id, sx: x, sy: y, x: cx, y: cy, t: 0, fase: Math.random() * 6, iman: false };
  J.botin.push(o);
  if (J.botin.length > BOTIN.max) {                     // pasados del tope se va la moneda más vieja
    const i = J.botin.findIndex((q) => q.tipo === 'moneda');
    if (i >= 0) J.botin.splice(i, 1);
  }
  return o;
}
function sueltaMoneda(x, y) {
  const a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 5;
  return ponBotin('moneda', x, y - 4, x + Math.cos(a) * r, y + Math.abs(Math.sin(a)) * r * 0.6 + 2, 1);
}
function sueltaMonton(x, y) {                          // 5 a 10 monedas regadas
  const n = BOTIN.montonMin + Math.floor(Math.random() * (BOTIN.montonMax - BOTIN.montonMin + 1));
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * BOTIN.regado;
    ponBotin('moneda', x, y - 6, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, 1);
  }
}
function sueltaBolsa(x, y, valor, cx, cy) {
  return ponBotin('bolsa', x, y - 8, cx === undefined ? x : cx, cy === undefined ? y + 8 : cy, valor || BOTIN.bolsa10);
}
function sueltaMovimiento(id, x, y, cx, cy) {
  return ponBotin('mov', x, y - 8, cx === undefined ? x : cx, cy === undefined ? y + 8 : cy, 0, id);
}

// Botín del jefe: siempre una bolsa; con suerte un movimiento que no tengas (con seguro de mala suerte). El dedo lo suelta altares.js.
// El jefe de prueba cuenta como jefe del minuto 10; uno del minuto 20 lleva e.min20 = true (o e.bolsa = valor).
function botinJefe(e) {
  sueltaBolsa(e.x, e.y, e.bolsa || (e.min20 ? BOTIN.bolsa20 : BOTIN.bolsa10), e.x - 16, e.y + 6);
  const libres = MOVS_DE[typeof esGoyo === 'function' && esGoyo() ? 'goyo' : 'itadori'].filter((id) => !DESBLOQUEOS[id]);
  if (!libres.length) return;                          // ya tienes todos los de este personaje: nada extra
  const prob = (e.min20 ? BOTIN.mov20 : BOTIN.mov10) + BOTIN.movSuerte * nivelTienda('suerte');
  const seguro = leeSeguro();
  if (J.botinSeguro || seguro >= BOTIN.seguroMax || Math.random() < prob) {
    guardaGuardado('as-seguro', 0);
    sueltaMovimiento(libres[Math.floor(Math.random() * libres.length)], e.x, e.y, e.x + 16, e.y + 6);
  } else guardaGuardado('as-seguro', seguro + 1);
}
AL_MORIR.push((e) => {
  if (e.rompible) return;
  if (e.jefe) { botinJefe(e); return; }
  if (Math.random() < BOTIN.prob) sueltaMoneda(e.x, e.y);
});

function recogeMovimiento(o) {
  ganaMovimiento(o.id);
  J.recoMov = o.id;                                    // en esta partida sale como carta recomendada en la siguiente subida de nivel
  SONIDO.toca('nivel', { vol: 1 });
  avisaForma('MOVIMIENTO NUEVO: ' + MOVIMIENTOS[o.id], undefined, 3.5);
  chispa(J.heroe.x, J.heroe.y - 12, COLOR.oro, 10);
  chispa(J.heroe.x, J.heroe.y - 12, COLOR.oroClaro, 5);
  vibra([30, 20, 50]);
}

// Revivir: una vez por partida, al llegar a 0 te levantas con media vida. Lo llama paso() (reglas.js).
function intentaRevivir() {
  if (!J || J.revivido || nivelTienda('revivir') < 1) return false;
  const h = J.heroe;
  J.revivido = true;
  h.vida = h.vidaMax * 0.5;
  h.intocable = BOTIN.intocableRevive;
  h.inv = 0;
  J.reviveT = BOTIN.textoRevive;
  J.destelloT = BOTIN.destello;
  SONIDO.toca('explosion', { vol: 0.8 });
  J.sacude = Math.max(J.sacude, 0.2);
  vibra([40, 30, 80]);
  chispa(h.x, h.y - 12, COLOR.blanco, 10);
  return true;
}

// Cada cuadro (lo llama paso() en reglas.js).
function actualizaBotin(dt) {
  const h = J.heroe;
  if (J.reviveT > 0) J.reviveT -= dt;
  if (J.destelloT > 0) J.destelloT -= dt;
  if (J.contT > 0) J.contT -= dt;
  for (const o of J.botin) {
    o.t += dt;
    if (o.t < BOTIN.salto) continue;
    const dx = h.x - o.x, dy = h.y - o.y, d = Math.hypot(dx, dy) || 1;
    if (o.tipo === 'mov') {                            // el movimiento se toca, sin imán
      if (d < BOTIN.recogeMov) { o.fin = true; recogeMovimiento(o); }
      continue;
    }
    if (d < BOTIN.recoge) {
      o.fin = true;
      J.monedas += o.v;
      J.contT = 0.3;
      SONIDO.toca('gema', { vol: o.tipo === 'bolsa' ? 1 : 0.8, tono: o.tipo === 'bolsa' ? 1.3 : 1.8, varia: 0.04 });
      if (o.tipo === 'bolsa') { chispa(h.x, h.y - 10, COLOR.oro, 8); vibra(20); }
      continue;
    }
    if (d < J.iman || o.iman) { o.iman = true; o.x += dx / d * BOTIN.vel * dt; o.y += dy / d * BOTIN.vel * dt; }
  }
  J.botin = J.botin.filter((o) => !o.fin);
}

// ---------- dibujo ----------
// Posición dibujada: arco desde donde cayó; la bolsa da un saltito más al caer; el movimiento flota arriba y abajo.
function posBotin(o) {
  let x = o.x, y = o.y, alto = 0;
  if (o.t < BOTIN.salto) {
    const u = o.t / BOTIN.salto;
    x = o.sx + (o.x - o.sx) * u;
    y = o.sy + (o.y - o.sy) * u - (o.tipo === 'bolsa' ? BOTIN.alturaBolsa : BOTIN.alturaMoneda) * 4 * u * (1 - u);
  } else if (o.tipo === 'bolsa' && o.t - BOTIN.salto < BOTIN.rebote) {
    alto = Math.sin((o.t - BOTIN.salto) / BOTIN.rebote * Math.PI) * 4;
  } else if (o.tipo === 'mov') alto = 3 + Math.round(2 * Math.sin(o.t * 4.2));
  return [Math.round(x), Math.round(y - alto), alto];
}
CAPAS.suelo.push(() => {
  if (!J || !J.botin || !J.botin.length) return;
  const m = ctx.getTransform(), cx = -m.e, cy = -m.f;
  for (const o of J.botin) {
    if (o.x < cx - 30 || o.x > cx + VW + 30 || o.y < cy - 30 || o.y > cy + VH + 40) continue;
    const [x, y, alto] = posBotin(o);
    if (o.tipo === 'moneda') {
      const sp = ARTE.moneda;
      if (o.iman && o.t >= BOTIN.salto) {}
      ctx.drawImage(sp.cuad[Math.floor((o.t + o.fase) / BOTIN.cuadro) % sp.n].der, x - (sp.w >> 1), y - sp.h + 1);
    } else if (o.tipo === 'bolsa') {
      const sp = ARTE['bolsa-monedas'];
      ctx.fillStyle = COLOR.sombra;
      if (o.t >= BOTIN.salto) sombra(Math.round(o.x), Math.round(o.y), 14);
      ctx.drawImage(sp.cuad[0].der, x - (sp.w >> 1), y - sp.h + 1);
      const c = (o.t + o.fase) / 1.2;                   // brillito de 1 px en una esquina, como los objetos
      if (c % 1 < 0.12) { ctx.fillStyle = COLOR.blanco; ctx.fillRect(x - 8 + ((Math.floor(c) & 1) ? 15 : 0), y - 15 + ((Math.floor(c) & 2) ? 15 : 0), 1, 1); }
    } else {
      const sp = ARTE['boton-' + o.id];
      if (o.t >= BOTIN.salto) { ctx.fillStyle = COLOR.sombra; sombra(Math.round(o.x), Math.round(o.y), 16); }
      ctx.drawImage(sp.cuad[0].der, x - (sp.w >> 1), y - sp.h + 1);
      const c = (o.t + o.fase) / 0.9;                   // chispa blanca en una esquina del botón
      if (c % 1 < 0.15) { ctx.fillStyle = COLOR.blanco; ctx.fillRect(x - 12 + ((Math.floor(c) & 1) ? 23 : 0), y - 23 + ((Math.floor(c) & 2) ? 23 : 0), 1, 1); }
    }
  }
});

// Texto grande de la letra de pixel (16 px = 2 pixeles de letra por pixel del juego), con borde oscuro.
function textoGrande(txt, cx, y, color) {
  ctx.font = '16px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.fillStyle = COLOR.oscuro;
  for (const [ox, oy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2], [2, -2], [-2, 2]]) ctx.fillText(txt, cx + ox, y + oy);
  ctx.fillStyle = color;
  ctx.fillText(txt, cx, y);
}

CAPAS.interfaz.push(() => {
  if (!J || J.estado === 'titulo') return;
  // contador de monedas de la partida (arriba a la izquierda, debajo de la barra y los datos)
  if (J.estado !== 'fin') {
    const ic = ARTE['icono-moneda'], txt = String(J.monedas), x = 6, y = 22;
    ctx.drawImage(ic.cuad[0].der, x, y);
    pintaCifras(txt, x + ic.w + 3, y + ((ic.h - 5) >> 1));
    if (J.contT > 0) { ctx.fillStyle = COLOR.oroClaro; ctx.fillRect(x + ic.w + 3, y + ic.h + 1, anchoCifras(txt), 1); }
  }
  if (J.destelloT > 0) {                                // destello blanco al levantarte
    ctx.globalAlpha = Math.min(0.9, J.destelloT / BOTIN.destello);
    ctx.fillStyle = COLOR.blanco;
    ctx.fillRect(0, 0, VW, VH);
    ctx.globalAlpha = 1;
  }
  if (J.reviveT > 0 && !(J.reviveT < 0.3 && Math.floor(J.reviveT / 0.05) % 2)) textoGrande('¡DE PIE!', VW >> 1, Math.round(VH * 0.30), COLOR.blanco);
});

// ---------- fin de la partida ----------
// Suma al total guardado lo recogido más el tiempo (1 por cada 10 s) y las bajas (1 por cada 20). Solo una vez por partida.
function liquidaMonedas() {
  if (J.liquidado) return J.liquidado;
  const rec = J.monedas | 0, tiempo = Math.floor(J.t / 10), bajas = Math.floor(J.bajas / 20), total = rec + tiempo + bajas;
  sumaMonedas(total);
  return (J.liquidado = { rec, tiempo, bajas, total });
}

Object.assign(GANCHOS_PRUEBA, {
  ganaMovimiento, olvidaMovimientos, sumaMonedas, compraTienda, devuelveMonedas, panelTienda, liquidaMonedas, sueltaMoneda, sueltaMonton, sueltaBolsa, sueltaMovimiento,
  monedasTotal: () => MONEDAS,
  desbloqueos: () => Object.assign({}, DESBLOQUEOS),
  tienda: () => Object.assign({}, TIENDA),
  seguro: () => leeSeguro(),
  ponSeguro: (n) => guardaGuardado('as-seguro', n),
  botinSeguro: (si) => { if (J) J.botinSeguro = si === undefined ? !J.botinSeguro : !!si; return J ? !!J.botinSeguro : false; },
});
