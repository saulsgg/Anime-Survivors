'use strict';
/* Lanzar escombros: sus medidas (ROC), sus sellos y la roca (vuelo, choque, astillas y pedazos). */
const ROC = { espera: 3.5, alcance: 120, prepara: 0.15, pose: 0.10, mano: 8,
  vIni: 220, vFin: 140, vuelo: 150, dano: 39, fuerza: 70, tEmp: 0.08, choque: 4, sombraAbajo: 10,
  astillas: { radio: 14, dano: 10, fuerza: 40, tEmp: 0.08 }, sacude: 0.06, tCuadro: 0.06, cuadrosRompe: 0.05 };

// Sellos de Lanzar escombros (máximo 2 de los 3).
const SELLOS_ROC = {
  divide: { nombre: 'Se divide en 3', texto: 'Al romperse, la roca se parte en 3 pedazos que siguen volando.',
    angulo: 28 * Math.PI / 180, vel: 180, vuelo: 50, dano: 12, choque: 3, fuerza: 40, tEmp: 0.08, ignora: 0.08 },
  atraviesa: { nombre: 'Atraviesa', texto: 'La roca no se rompe: atraviesa hasta 3 monstruos.', danos: [39, 31, 23] },
  recoge: { nombre: 'Usa escombros del suelo', texto: 'Lanza también los escombros que hay cerca de ti.', radio: 48, cuantos: 2, abajo: 8 },
};

function nuevaRoca(x, y, dx, dy, sl) {
  J.rocas.push({ x, y, dx, dy, rec: 0, t: 0, tocados: new Set(), golpes: 0, chica: false, ignora: null, ignoraT: 0,
    atraviesa: sl.includes('atraviesa'), divide: sl.includes('divide') });
}

function lanzaEscombros() {
  const h = J.heroe, hab = J.hab, sl = J.habs.find((x) => x.id === 'escombros').sellos;
  const ox = h.x, oy = h.y - PECHO;
  const mira = Math.abs(hab.dx) >= 0.15 ? (hab.dx > 0 ? 1 : -1) : h.mira;
  const mx = h.x + mira * ROC.mano, my = oy;
  // monstruos a tiro, del más cercano al más lejano
  const lista = J.enemigos.filter((e) => !e.muerto && !e.rompible && Math.hypot(e.x - ox, centroY(e) - oy) - e.radio <= ROC.alcance)
    .sort((a, b) => (Math.hypot(a.x - ox, centroY(a) - oy) - a.radio) - (Math.hypot(b.x - ox, centroY(b) - oy) - b.radio));
  const apunta = (x, y, e) => {
    if (!e) return [hab.dx, hab.dy];
    const vx = e.x - x, vy = centroY(e) - y, m = Math.hypot(vx, vy);
    return m > 0.001 ? [vx / m, vy / m] : [hab.dx, hab.dy];
  };
  const [dx, dy] = apunta(mx, my, lista[0]);
  nuevaRoca(mx, my, dx, dy, sl);
  if (sl.includes('recoge')) {
    const S = SELLOS_ROC.recoge;
    const cerca = J.escombros.filter((c) => Math.hypot(c.x - h.x, c.y - h.y) < S.radio)
      .sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, S.cuantos);
    cerca.forEach((c, k) => {
      const otro = lista.length > 1 ? (lista[1 + k] || lista[1]) : lista[0];
      const x = c.x, y = c.y - S.abajo, [ex, ey] = apunta(x, y, otro);
      nuevaRoca(x, y, ex, ey, sl);
    });
    J.escombros = J.escombros.filter((c) => !cerca.includes(c));
  }
}

// Rompe la roca en su punto: astillas alrededor y, con el sello, 3 pedazos. `tocado`: el monstruo que la hizo romper.
function rompeRoca(r, tocado) {
  const A = ROC.astillas;
  efecto('roca-rompe', 0, 5, ROC.cuadrosRompe, r.x, r.y);
  for (const e of J.enemigos) {
    if (e.muerto || e === tocado) continue;
    const vx = e.x - r.x, vy = centroY(e) - r.y, d = Math.hypot(vx, vy);
    if (d > A.radio + e.radio) continue;
    golpea(e, d > 0.001 ? vx / d : r.dx, d > 0.001 ? vy / d : r.dy, A.dano, A.fuerza, A.tEmp, 'escombros');
  }
  J.sacude = Math.max(J.sacude, ROC.sacude);
  if (r.divide) {
    const D = SELLOS_ROC.divide, base = Math.atan2(r.dy, r.dx);
    for (const da of [-D.angulo, 0, D.angulo]) {
      J.rocas.push({ x: r.x, y: r.y, dx: Math.cos(base + da), dy: Math.sin(base + da), rec: 0, t: 0, tocados: new Set(), golpes: 0,
        chica: true, ignora: tocado || null, ignoraT: tocado ? D.ignora : 0, atraviesa: false, divide: false });
    }
  }
}

// Primer monstruo que toca la roca (o null).
function tocaRoca(r) {
  const rad = r.chica ? SELLOS_ROC.divide.choque : ROC.choque;
  for (const e of J.enemigos) {
    if (e.muerto || r.tocados.has(e) || (e === r.ignora && r.ignoraT > 0)) continue;
    if (Math.hypot(e.x - r.x, centroY(e) - r.y) < rad + e.radio) return e;
  }
  return null;
}

function actualizaEscombros(dt) {
  for (const r of J.rocas) {
    r.t += dt;
    if (r.ignoraT > 0) r.ignoraT -= dt;
    const max = r.chica ? SELLOS_ROC.divide.vuelo : ROC.vuelo;
    const v = r.chica ? SELLOS_ROC.divide.vel : ROC.vIni + (ROC.vFin - ROC.vIni) * Math.min(1, r.rec / max);
    let falta = Math.min(v * dt, max - r.rec);
    const pasos = Math.max(1, Math.ceil(falta / 4));
    for (let i = 0; i < pasos && !r.fin; i++) {            // pasitos de ≤ 4 px para no atravesar a nadie
      const m = falta / pasos;
      r.x += r.dx * m; r.y += r.dy * m; r.rec += m;
      const e = tocaRoca(r);
      if (e) {
        r.tocados.add(e);
        SONIDO.toca('escombros');
        if (r.chica) {
          const D = SELLOS_ROC.divide;
          golpea(e, r.dx, r.dy, D.dano, D.fuerza, D.tEmp, 'escombros');
          r.fin = true;
        } else {
          const lista = SELLOS_ROC.atraviesa.danos;
          golpea(e, r.dx, r.dy, r.atraviesa ? lista[r.golpes] : ROC.dano, ROC.fuerza, ROC.tEmp, 'escombros');
          r.golpes += 1;
          if (!r.atraviesa || r.golpes >= lista.length) { rompeRoca(r, e); r.fin = true; }
        }
      }
    }
    if (!r.fin && r.rec >= max - 1e-6) { r.fin = true; if (!r.chica) rompeRoca(r, null); }
  }
  J.rocas = J.rocas.filter((r) => !r.fin);
}

HABILIDADES.escombros = {
  nombre: 'Lanzar escombros', texto: 'Arranca un pedazo de suelo y lo lanza al monstruo más cercano.',
  espera: ROC.espera, alcance: ROC.alcance, busca: ROC.alcance, prepara: ROC.prepara, pose: ROC.pose, poses: [4, 5],
  sellos: SELLOS_ROC,
  ejecuta: () => lanzaEscombros(),
  actualiza: actualizaEscombros,
};
