// Una sola imagen con el Itadori nuevo jugando: celdas de 150x150 px del juego (escala 2) alrededor del héroe.
// Uso: node herramientas/captura_itadori.js salida.png
const fs = require('fs');
const { abreJuego } = require('./itadori_comun');

const LADO = 150, ESCALA = 2, COLUMNAS = 5;

(async () => {
  const salida = process.argv[2] || 'itadori.png';
  const { pag, consola, cierra } = await abreJuego();
  await pag.evaluate(() => {
    // Avanza cuadro a cuadro hasta que se cumpla la condición (lo pintado corresponde a ese momento).
    window.__hasta = (cond, cada) => {
      for (let i = 0; i < 600; i++) { if (cada) cada(); __avanza(1 / 60); if (cond(itaEstado())) return true; }
      return false;
    };
    const pinta = pintaItadori;
    pintaItadori = (hx, hy) => { const t = ctx.getTransform(); window.__pies = [t.e + t.a * hx, t.f + t.d * hy]; pinta(hx, hy); };
    __nuevo(); __avanza(1);
  });
  const usa = (id, cond, extra, lejos) => `__usa('${id}', ${JSON.stringify(extra || {})}, ${lejos || 22}); return __hasta((s) => ${cond});`;
  const golpe = (mov, cuadro) => `const e = __mono(20, 0), o = __mono(32, 14); return __hasta((s) => s.mov === '${mov}' && s.i === ${cuadro}, () => __fijo(e, 20, 0));`;
  const anda = (tecla) => `__mono(55, -25); __mono(-55, 30); teclas.add('${tecla}'); let n = 0; return __hasta((s) => ++n > 30 && s.i === 2);`;
  const casos = [
    ['quieto', `__mono(55, -10); __mono(-55, 20); J.arma.reloj = 1e9; return __hasta((s) => s.mov === 'quieto');`],
    ['corre', `J.arma.reloj = 1e9; ` + anda('der')],
    ['corre de espaldas', `J.arma.reloj = 1e9; ` + anda('arr')],
    ['golpe1', golpe('golpe1', 2)],
    ['golpe2', golpe('golpe2', 2)],
    ['golpe3', golpe('golpe3', 2)],
    ['esquiva', `J.arma.reloj = 1e9; __mono(45, 0); __mono(-45, 10); teclas.add('der'); __avanza(0.1); __juego.esquiva(); __avanza(6 / 60); return true;`],
    ['divergente', usa('divergente', `s.mov === 'divergente' && s.i === 2`)],
    ['blackflash', usa('divergente', `s.mov === 'blackflash' && s.i === 3`, { modo: 'seguro' })],
    ['sismico', usa('sismico', `s.mov === 'sismico' && s.i === 3`)],
    ['escombros: roca', usa('escombros', `s.mov === 'escombros' && s.i === 2`, null, 60)],
    ['escombros: lanza', usa('escombros', `s.mov === 'escombros' && s.i === 4`, null, 60)],
    ['barrido', usa('barrido', `s.mov === 'barrido' && s.i === 3`)],
    ['embestida', usa('embestida', `s.mov === 'embestida' && J.estelasE.length >= 2`, null, 60)],
    ['rafaga', usa('rafaga', `s.mov === 'rafaga' && s.i === 1 && J.hab.t > 0.2`)],
    ['agarre', usa('agarre', `s.mov === 'agarre' && s.i === 4`)],
    ['manji (aire)', usa('patada', `s.mov === 'manji' && s.i === 2 && s.oy < -5`, null, 40)],
    ['sangre', usa('sangre', `s.mov === 'sangre' && s.i === 3`, null, 60)],
    ['herido', `J.arma.reloj = 1e9; const e = __mono(14, 0, { dano: 5 }); e.y = J.heroe.y; e.x = J.heroe.x + 9; J.heroe.vida = J.heroe.vidaMax = 1000; J.heroe.intocable = 0; return __hasta((s) => s.mov === 'herido' && J.heroe.inv < 0.5);`],
    ['basico con fuego', `__juego.evolucionaBasico(); __avanza(2); J.enemigos.length = 0; ` + golpe('golpe1', 2)],
  ];
  const celdas = [];
  for (const [nombre, codigo] of casos) {
    const r = await pag.evaluate(([codigo, LADO, ESCALA, nombre]) => {
      __nuevo();
      const listo = new Function(codigo)();
      const [px, py] = window.__pies, c = document.createElement('canvas');
      c.width = c.height = LADO * ESCALA;
      const g = c.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(lienzo, Math.round(px) - LADO / 2, Math.round(py) - Math.round(LADO * 0.62), LADO, LADO, 0, 0, c.width, c.height);
      g.fillStyle = '#000'; g.fillRect(0, 0, c.width, 22);
      g.fillStyle = '#fff'; g.font = '16px monospace'; g.fillText(nombre, 6, 16);
      teclas.clear();
      return { listo, url: c.toDataURL() };
    }, [codigo, LADO, ESCALA, nombre]);
    if (!r.listo) console.log('No se llegó al momento de: ' + nombre);
    celdas.push(r.url);
  }
  const hoja = await pag.evaluate(async ([celdas, lado, col]) => {
    const c = document.createElement('canvas');
    c.width = col * (lado + 4); c.height = Math.ceil(celdas.length / col) * (lado + 4);
    const g = c.getContext('2d');
    g.fillStyle = '#777'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < celdas.length; i++) {
      const im = new Image(); im.src = celdas[i]; await im.decode();
      g.drawImage(im, (i % col) * (lado + 4), Math.floor(i / col) * (lado + 4));
    }
    return c.toDataURL();
  }, [celdas, LADO * ESCALA, COLUMNAS]);
  fs.writeFileSync(salida, Buffer.from(hoja.split(',')[1], 'base64'));
  for (const e of consola) console.log('ERROR ' + e);
  console.log(salida);
  await cierra();
  process.exit(consola.length ? 1 : 0);
})();
