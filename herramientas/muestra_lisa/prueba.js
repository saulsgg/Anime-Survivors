// node prueba.js SALIDA ANCHO ALTO "codigo que usa x"  -> dibuja una hoja suelta para revisar
const { chromium } = require('playwright'), fs = require('fs');
(async () => { const [, , sal, W, H, cod] = process.argv; const b = await chromium.launch(), p = await b.newPage({ viewport: { width: +W, height: +H } });
  p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => console.log(m.text()));
  await p.setContent(`<body style="margin:0"><canvas id=c width=${W} height=${H}></canvas>`);
  let js = ''; for (const f of ['base', 'goyo', 'retrato', 'maldiciones', 'calle', 'poderes']) if (fs.existsSync(__dirname + '/' + f + '.js')) js += fs.readFileSync(__dirname + '/' + f + '.js', 'utf8').replace("'use strict';", '') + '\n';
  await p.addScriptTag({ content: js + `\n;{const x=document.getElementById('c').getContext('2d');${cod}}` }); await p.screenshot({ path: sal }); await b.close(); })();
