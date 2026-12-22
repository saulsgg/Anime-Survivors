// Prueba automática del dibujo de Itadori: cada habilidad usa su movimiento, la forma Sukuna sigue con sus hojas,
// y daño y tiempos siguen igual. Uso: node herramientas/prueba_itadori.js
// El tiempo va controlado (siempre sale igual) y los monstruos son muñecos puestos por la prueba.
const { abreJuego } = require('./itadori_comun');

let bien = 0;
const mal = [];
const ve = (cond, texto, dato) => {
  if (cond) bien++;
  else mal.push(texto + (dato === undefined ? '' : ' -> ' + JSON.stringify(dato)));
};

(async () => {
  const { pag, consola, cierra } = await abreJuego();

  // ---------- 1. andar y quieto ----------
  const anda = await pag.evaluate(() => {
    const r = {};
    const prueba = (teclasDe) => {
      __nuevo(); teclas.clear(); for (const t of teclasDe) teclas.add(t);
      const vistos = new Set(); let mov = '';
      for (let i = 0; i < 60; i++) { __avanza(1 / 60); const s = itaEstado(); mov = s.mov; vistos.add(s.i); }
      teclas.clear();
      return { mov, cuadros: vistos.size };
    };
    r.quieto = prueba([]); r.lado = prueba(['der']); r.arriba = prueba(['arr']);
    return r;
  });
  ve(anda.quieto.mov === 'quieto' && anda.quieto.cuadros === 6, 'quieto', anda.quieto);
  ve(anda.lado.mov === 'camina' && anda.lado.cuadros === 8, 'camina', anda.lado);
  ve(anda.arriba.mov === 'camina-espalda', 'camina de espaldas', anda.arriba);

  // ---------- 2. habilidades ----------
  const casos = [
    ['divergente', 'divergente', { 0: [0, 1], 1: [2, 3, 4, 5] }, {}],
    ['divergente', 'blackflash', { 0: [0, 1], 1: [2, 3, 4, 5] }, { modo: 'seguro' }],
    ['blackflash', 'blackflash', { 0: [0, 1], 1: [2, 3, 4, 5] }, {}],
    ['sismico', 'sismico', { 0: [0, 1, 2], 1: [3, 4, 5] }, {}],
    ['escombros', 'escombros', { 0: [0, 1, 2, 3], 1: [4, 5] }, {}],
    ['barrido', 'barrido', { 0: [0], 1: [1, 2, 3, 4] }, {}],
    ['embestida', 'embestida', { 0: [0], 1: [1, 2, 3, 4] }, {}],
    ['rafaga', 'rafaga', { 0: [0], 1: [0, 1, 2, 3, 4, 5] }, {}],
    ['agarre', 'agarre', { 0: [0, 1, 2, 3], 1: [4, 5] }, {}],
    ['patada', 'manji', { 0: [0], 1: [0, 1, 2, 3, 4, 5] }, {}],
    ['sangre', 'sangre', { 0: [0, 1], 1: [2, 3, 4] }, {}],
  ];
  for (const [id, mov, cuadros, extra] of casos) {
    const r = await pag.evaluate(([id, extra]) => {
      __nuevo(); __usa(id, extra);
      const vistos = [new Set(), new Set()], movs = new Set();
      for (let i = 0; i < 240 && J.hab; i++) {
        __avanza(1 / 60);
        if (!J.hab) break;
        const s = itaEstado(); movs.add(s.mov); vistos[J.hab.fase].add(s.i);
      }
      return { movs: [...movs], vistos: vistos.map((v) => [...v].sort()) };
    }, [id, extra]);
    ve(r.movs.length === 1 && r.movs[0] === mov, id + ': usa ' + mov, r.movs);
    for (const f of [0, 1]) ve(r.vistos[f].every((c) => cuadros[f].includes(c)) && r.vistos[f].length > 0, id + ': cuadros de la fase ' + f, r.vistos[f]);
  }

  // ---------- 3. básico, esquivar, herido, seña, caída ----------
  const basico = await pag.evaluate(() => {
    __nuevo();
    const e = __mono(18, 0), vistos = {};
    for (let i = 0; i < 300; i++) {
      __fijo(e, 18, 0); __avanza(1 / 60);
      const s = itaEstado();
      if (s.mov.startsWith('golpe')) { (vistos[s.mov] = vistos[s.mov] || new Set()).add(s.i); if (s.fila !== 8) vistos.fila = s.fila; }
    }
    const r = {}; for (const k in vistos) r[k] = vistos[k] instanceof Set ? [...vistos[k]].sort() : vistos[k];
    return r;
  });
  ve(basico.golpe1 && basico.golpe2 && basico.golpe3 && basico.golpe3.join() === '0,1,2,3,4' && basico.fila === undefined, 'básico plantado: golpe1, golpe2, golpe3', basico);
  const corre = await pag.evaluate(() => {
    __nuevo(); teclas.add('der');
    const e = __mono(18, 0), filas = new Set();
    for (let i = 0; i < 200; i++) { __fijo(e, 18, 0); __avanza(1 / 60); const s = itaEstado(); if (s.mov.startsWith('golpe')) filas.add(s.fila); }
    teclas.clear();
    return [...filas];
  });
  ve(corre.length > 3 && corre.every((f) => f < 8), 'básico corriendo: piernas en carrera', corre);
  const otros = await pag.evaluate(() => {
    const r = {};
    __nuevo(); __juego.esquiva(); __avanza(2 / 60); r.esquiva = itaEstado().mov; r.estelas = J.heroe.estelas.length;
    __nuevo(); J.heroe.inv = 0.59; r.herido = itaEstado().mov; J.heroe.inv = 0.3; r.pasado = itaEstado().mov;
    __nuevo(); J.apRapida = { t: 0, dur: 9, pose: {} }; r.manos = itaEstado().mov; J.apRapida = null;
    __nuevo(); J.heroe.vida = 0; __avanza(2 / 60);
    r.fin = J.estado; r.caida = itaEstado().mov; r.oculto = getComputedStyle(panel).visibility;
    __avanza(1); r.ultimo = itaEstado().i;
    return r;
  });
  ve(otros.esquiva === 'esquiva' && otros.estelas > 0, 'esquivar', otros);
  ve(otros.herido === 'herido' && otros.pasado === 'quieto', 'recién herido', otros);
  ve(otros.manos === 'manos', 'seña de dominio', otros);
  ve(otros.fin === 'fin' && otros.caida === 'caida' && otros.ultimo === 4 && otros.oculto === 'hidden', 'caída antes del resumen', otros);
  await pag.waitForTimeout(800);
  ve(await pag.evaluate(() => getComputedStyle(panel).visibility) === 'visible', 'el resumen aparece solo');

  // ---------- 4. daño y tiempos sin cambios ----------
  const nums = await pag.evaluate(() => ({
    div: [DIV.prepara, DIV.pose, DIV.dano], sis: [SIS.prepara, SIS.pose], roc: [ROC.prepara, ROC.pose], bar: [BAR.prepara, BAR.giro],
    emb: [EMB.prepara, EMB.dur, EMB.remate, EMB.dano], raf: [RAF.prepara, RAF.dura, RAF.tCuadro], aga: [AGA.prepara, AGA.pose, AGA.danoCaida],
    pecho: PECHO, herido: GOLPE_FX.dur, esq: ESQ.dur,
  }));
  const antes = { div: [0.16, 0.18, 20], sis: [0.2, 0.2], roc: [0.15, 0.1], bar: [0.04, 0.25], emb: [0.08, 0.22, 0.1, 22], raf: [0.05, 1, 0.05], aga: [0.1, 0.3, 35], pecho: 12, herido: 0.12, esq: 0.16 };
  ve(JSON.stringify(nums) === JSON.stringify(antes), 'daño y tiempos iguales', nums);

  // ---------- 5. la forma Sukuna sigue con las hojas viejas; Goyo con las suyas ----------
  const forma = await pag.evaluate(() => {
    __nuevo(); __juego.transforma(); __avanza(4);
    const nombres = new Set(), original = ctx.drawImage.bind(ctx);
    ctx.drawImage = (im, ...a) => { for (const n in ARTE) if (ARTE[n].cuad.some((c) => c.der === im || c.izq === im)) nombres.add(n); original(im, ...a); };
    __avanza(0.5);
    ctx.drawImage = original;
    return { enForma: enForma(), hojas: [...nombres].filter((n) => /^(heroe|ita-)/.test(n)) };
  });
  ve(forma.enForma && forma.hojas.some((n) => n.startsWith('heroe-forma')) && !forma.hojas.some((n) => n.startsWith('ita-')), 'forma Sukuna: hojas viejas', forma);

  ve(!consola.length, 'sin errores en consola', consola);
  await cierra();
  console.log(`Itadori: ${bien} bien, ${mal.length} mal`);
  for (const m of mal) console.log('  FALLA ' + m);
  process.exit(mal.length ? 1 : 0);
})();
