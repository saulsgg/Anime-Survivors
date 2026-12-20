'use strict';
/* Sonido: efectos cortos con Web Audio. Si algo falla, queda en silencio. */
const SONIDO = (() => {
  const NOMBRES = ['agarre', 'barrido', 'blackflash', 'boton', 'cae', 'comer', 'derrota', 'desmantelar', 'divergente', 'embestida',
    'escombros', 'expansion', 'explosion', 'fuego', 'gema', 'golpe', 'herido', 'nivel', 'partir', 'patada', 'rafaga', 'red', 'reloj',
    'romper', 'sangre', 'sismico'];
  const ESPACIO = { golpe: 0.07, rafaga: 0.06, gema: 0.035, red: 0.05, escombros: 0.08, herido: 0.4 };
  const MAX_VOCES = 14;
  const S = { volEfectos: 0.8, listo: false };
  try { const v = parseFloat(localStorage.getItem('as-vol-efectos')); if (v >= 0 && v <= 1) S.volEfectos = v; } catch (_) { /* sin guardado */ }
  let ctx = null, maestro = null, voces = 0;
  const buffers = {}, ultimo = {};

  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) {
      ctx = new AC();
      maestro = ctx.createGain();
      maestro.gain.value = S.volEfectos;
      maestro.connect(ctx.destination);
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
    S.listo = true;
  }

  function despierta() {
    if (!ctx) return;
    try { if (ctx.state === 'suspended') { const p = ctx.resume(); if (p && p.catch) p.catch(() => {}); } } catch (_) { /* nada */ }
  }
  for (const ev of ['pointerdown', 'touchstart', 'keydown', 'gamepadconnected']) window.addEventListener(ev, despierta, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    try { if (document.hidden) ctx.suspend(); else ctx.resume(); } catch (_) { /* nada */ }
  });

  S.toca = (nombre, op) => {
    try {
      if (!ctx || ctx.state !== 'running') return;
      const b = buffers[nombre];
      if (!b || voces >= MAX_VOCES) return;
      const ahora = ctx.currentTime;
      if (ahora - (ultimo[nombre] || -1) < (ESPACIO[nombre] || 0.03)) return;
      ultimo[nombre] = ahora;
      const o = op || {}, vol = o.vol === undefined ? 1 : o.vol, tono = o.tono === undefined ? 1 : o.tono, varia = o.varia === undefined ? 0.06 : o.varia;
      const src = ctx.createBufferSource();
      src.buffer = b;
      src.playbackRate.value = tono * (1 + (Math.random() * 2 - 1) * varia);
      const g = ctx.createGain();
      g.gain.value = vol;
      src.connect(g); g.connect(maestro);
      voces++;
      src.onended = () => { voces--; try { g.disconnect(); } catch (_) { /* nada */ } };
      src.start(0);
    } catch (_) { /* sin sonido */ }
  };

  Object.defineProperty(S, 'volEfectos', {
    get: () => vol_, set: (v) => {
      vol_ = Math.max(0, Math.min(1, +v || 0));
      if (maestro) maestro.gain.value = vol_;
      try { localStorage.setItem('as-vol-efectos', String(vol_)); } catch (_) { /* nada */ }
    },
  });
  var vol_ = 0.8;
  try { const v = parseFloat(localStorage.getItem('as-vol-efectos')); if (v >= 0 && v <= 1) vol_ = v; } catch (_) { /* nada */ }
  if (maestro) maestro.gain.value = vol_;
  carga();
  return S;
})();
