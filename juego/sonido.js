'use strict';
/* Sonido: efectos cortos con Web Audio. Si algo falla, queda en silencio. */
const SONIDO = (() => {
  const NOMBRES = ['agarre', 'barrido', 'blackflash', 'boton', 'carta', 'cae', 'comer', 'derrota', 'desmantelar', 'divergente', 'embestida',
    'escombros', 'expansion', 'explosion', 'fuego', 'gema', 'golpe', 'nivel', 'partir', 'patada', 'puno', 'rafaga', 'red', 'reloj',
    'romper', 'sangre', 'sismico'];
  const ESPACIO = { golpe: 0.07, rafaga: 0.06, gema: 0.11, puno: 0.05, red: 0.05, escombros: 0.08 };
  // Voces simultáneas máximas por nombre (los demás solo usan MAX_VOCES).
  const MAX_NOMBRE = { gema: 2, puno: 3 };
  // Volumen base: todo bajado a 0.45 menos el dominio. Gema y puño van aún más bajitos.
  const GENERAL = 0.45;
  const BASE = { gema: 0.12 / 0.4, puno: 0.3 };   // gema: con vol 0.4 queda en 0.12 total (ya con GENERAL)
  // Sutiles (pedido del dueño): todos los efectos a un quinto para que no tapen la música. La expansión de dominio no cambia.
  const SUTIL = 0.2;
  const baseDe = (n) => n === 'expansion' ? 1 : SUTIL * (BASE[n] !== undefined ? BASE[n] : GENERAL);
  const activas = {};
  const MAX_VOCES = 14;
  const S = { volEfectos: 0.8, listo: false };
  try { const v = parseFloat(localStorage.getItem('as-vol-efectos')); if (v >= 0 && v <= 1) S.volEfectos = v; } catch (_) { /* sin guardado */ }
  let ctx = null, maestro = null, voces = 0;
  const buffers = {}, ultimo = {};
  const PISTAS = {                                   // base: volumen propio de cada pista (la de partida es de fondo)
    partida: { archivo: 'musica-partida', loopStart: 0, base: 0.25 },
    dominio: { archivo: 'musica-dominio', loopStart: 2.04, base: 1 },
    choque: { archivo: 'choque-dominios', loopStart: 0, base: 1 },   // canción del choque de dominios (la pone el dueño; sin archivo, la escena va en silencio)
  };
  const pistas = {};
  let musicaGain = null, atenGain = null, sonando = null;    // sonando: { nombre, src, g }

  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      ctx = new AC();
      maestro = ctx.createGain();
      maestro.gain.value = S.volEfectos;
      maestro.connect(ctx.destination);
      musicaGain = ctx.createGain();
      musicaGain.gain.value = 0.5;
      atenGain = ctx.createGain();
      musicaGain.connect(atenGain); atenGain.connect(ctx.destination);
    }
  } catch (_) { ctx = null; }

  function carga() {
    if (!ctx) return;
    for (const n of NOMBRES) {
      try {
        fetch('sonidos/' + n + '.mp3').then((r) => r.arrayBuffer()).then((ab) => new Promise((ok, no) => {
          const p = ctx.decodeAudioData(ab, ok, no);
          if (p && p.catch) p.catch(no);
        })).then((b) => { buffers[n] = b; }).catch(() => {});
      } catch (_) { /* sin sonido */ }
    }
    for (const n of Object.keys(PISTAS)) {
      try {
        fetch('sonidos/' + PISTAS[n].archivo + '.mp3').then((r) => r.arrayBuffer()).then((ab) => new Promise((ok, no) => {
          const p = ctx.decodeAudioData(ab, ok, no);
          if (p && p.catch) p.catch(no);
        })).then((b) => { pistas[n] = b; arrancaPedida(); }).catch(() => {});
      } catch (_) { /* sin música */ }
    }
    S.listo = true;
  }

  // Música: una pista en bucle a la vez, con cambio suave.
  function bajaYPara(p, seg) {
    try {
      const t = ctx.currentTime;
      p.g.gain.cancelScheduledValues(t);
      p.g.gain.setValueAtTime(p.g.gain.value, t);
      p.g.gain.linearRampToValueAtTime(0, t + seg);
      p.src.stop(t + seg + 0.05);
      p.src.onended = () => { try { p.g.disconnect(); } catch (_) { /* nada */ } };
    } catch (_) { /* nada */ }
  }
  function arrancaPedida() {
    try {
      const ped = S.pistaPedida;
      if (!ped || !ctx || ctx.state !== 'running' || !pistas[ped.nombre]) return;
      if (sonando && sonando.nombre === ped.nombre) { S.pistaPedida = null; return; }
      if (sonando) { bajaYPara(sonando, 0.6); sonando = null; }
      const def = PISTAS[ped.nombre], b = pistas[ped.nombre];
      const src = ctx.createBufferSource();
      src.buffer = b; src.loop = true; src.loopStart = def.loopStart; src.loopEnd = b.duration;
      const g = ctx.createGain();
      const entra = ped.entra === undefined ? 0.6 : ped.entra, t = ctx.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(def.base, t + Math.max(0.01, entra));
      src.connect(g); g.connect(musicaGain);
      src.start(0, Math.min(ped.desde || 0, b.duration - 0.05));   // desde: salta el arranque callado de la pista
      sonando = { nombre: ped.nombre, src, g };
      S.pistaPedida = null;
    } catch (_) { /* sin música */ }
  }
  S.pistaPedida = null;
  S.musica = (nombre, op) => {
    try {
      if (!ctx) return;
      if (!nombre) {
        S.pistaPedida = null;
        if (sonando) { bajaYPara(sonando, 0.6); sonando = null; }
        return;
      }
      if (sonando && sonando.nombre === nombre) { S.pistaPedida = null; return; }
      S.pistaPedida = { nombre, entra: op && op.entra, desde: (op && op.desde) || 0 };
      arrancaPedida();
    } catch (_) { /* sin música */ }
  };

  // Música a la mitad (p. ej. en la pausa): solo una ganancia temporal, no toca el volumen guardado.
  S.atenua = (si) => { try { if (atenGain) atenGain.gain.value = si ? 0.5 : 1; } catch (_) { /* nada */ } };

  function despierta() {
    if (!ctx) return;
    try { if (ctx.state === 'suspended') { const p = ctx.resume(); if (p && p.then) p.then(arrancaPedida, () => {}); } } catch (_) { /* nada */ }
  }
  for (const ev of ['pointerdown', 'touchstart', 'keydown', 'gamepadconnected']) window.addEventListener(ev, despierta, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch (_) { /* nada */ }
  });

  // Retraso entre lo que se programa y lo que se oye (bocina, bluetooth).
  S.retraso = () => { try { return Math.min(0.4, (ctx && (ctx.outputLatency || ctx.baseLatency)) || 0); } catch (_) { return 0; } };
  S.ahora = () => (ctx && ctx.state === 'running') ? ctx.currentTime : null;
  S.toca = (nombre, op) => {
    try {
      if (!ctx || ctx.state !== 'running') return false;
      const b = buffers[nombre];
      if (!b || voces >= MAX_VOCES) return false;
      if (MAX_NOMBRE[nombre] && (activas[nombre] || 0) >= MAX_NOMBRE[nombre]) return false;
      const ahora = ctx.currentTime;
      if (ahora - (ultimo[nombre] || -1) < (ESPACIO[nombre] || 0.03)) return false;
      ultimo[nombre] = ahora;
      const o = op || {}, vol = o.vol === undefined ? 1 : o.vol, tono = o.tono === undefined ? 1 : o.tono, varia = o.varia === undefined ? 0.06 : o.varia;
      const src = ctx.createBufferSource();
      src.buffer = b;
      src.playbackRate.value = tono * (1 + (Math.random() * 2 - 1) * varia);
      const g = ctx.createGain();
      g.gain.value = vol * baseDe(nombre);
      src.connect(g); g.connect(maestro);
      voces++; activas[nombre] = (activas[nombre] || 0) + 1;
      src.onended = () => { voces--; activas[nombre]--; try { g.disconnect(); } catch (_) { /* nada */ } };
      const desde = Math.max(0, o.desde || 0);           // saltar el silencio del principio (s)
      if (o.corta) {                                     // cortar el sonido a los `corta` s del archivo, con un fundido corto
        const fin = Math.max(0.05, o.corta - desde), f = Math.min(0.1, fin / 2);
        g.gain.setValueAtTime(g.gain.value, ahora + fin - f);
        g.gain.linearRampToValueAtTime(0, ahora + fin);
        src.stop(ahora + fin + 0.02);
      }
      src.start(0, desde);
      return true;
    } catch (_) { /* sin sonido */ return false; }
  };

  Object.defineProperty(S, 'volEfectos', {
    get: () => vol_, set: (v) => {
      vol_ = Math.max(0, Math.min(1, +v || 0));
      if (maestro) maestro.gain.value = vol_;
      try { localStorage.setItem('as-vol-efectos', String(vol_)); } catch (_) { /* nada */ }
    },
  });
  Object.defineProperty(S, 'volMusica', {
    get: () => volM_, set: (v) => {
      volM_ = Math.max(0, Math.min(1, +v || 0));
      if (musicaGain) musicaGain.gain.value = volM_;
      try { localStorage.setItem('as-vol-musica', String(volM_)); } catch (_) { /* nada */ }
    },
  });
  var volM_ = 0.5;
  try { const v = parseFloat(localStorage.getItem('as-vol-musica')); if (v >= 0 && v <= 1) volM_ = v; } catch (_) { /* nada */ }
  if (musicaGain) musicaGain.gain.value = volM_;
  var vol_ = 0.8;
  try { const v = parseFloat(localStorage.getItem('as-vol-efectos')); if (v >= 0 && v <= 1) vol_ = v; } catch (_) { /* nada */ }
  if (maestro) maestro.gain.value = vol_;
  carga();
  return S;
})();
