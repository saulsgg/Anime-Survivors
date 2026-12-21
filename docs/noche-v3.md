# Noche v3: plan de trabajo de toda la noche

**Quién marca la lista:** el director, conforme avanza.

**Cuándo empieza:** solo cuando el dueño lo diga. Antes hace /clear, pone el modelo y el esfuerzo, y escribe
«empieza la noche v3 (lee docs/noche-v3.md)».

**Qué se hace:** las 4 entregas del diseño `docs/diseno-itadori-v3.md` (aprobado), en orden A → B → C → D. Después
viene la fase E, de pulido de animaciones con el ayudante **animador**. El dueño lo revisa todo al despertar.

## Reglas de la noche (decisión del dueño)
- **Trabajo seguido toda la noche:** sin esperar el «sí» entre entregas, porque el dueño ya autorizó las 4 y el
  pulido. Hay que trabajar bastante: la vez anterior la noche duró muy poco.
- **Vigías de respaldo:** al empezar, programar avisos para no quedarse parado, con
  `mcp__claude-code-remote__send_later`, cada 2 h, 4 avisos, que digan «sigue con docs/noche-v3.md». Al terminar,
  borrar los que sobren.
- **Cada entrega sigue estos pasos:**
  1. El ejecutor programa (el encargo A ya está escrito abajo).
  2. El director dibuja mientras tanto.
  3. Una ronda del revisor-pixel por dibujo.
  4. El verificador prueba.
  5. Capturas de celular en `assets/demos/noche-v3/`.
  6. Commit como Horda, push y confirmar que se publicó la versión nueva (`sw.js` con el caché nuevo).
- **Si algo se atora:** se anota en «Notas de la noche» y se sigue con lo demás.
- **Al terminar:**
  - Resumen en `docs/progreso.md`.
  - Mensaje al dueño con lo hecho, las capturas, lo dudoso, el enlace https://saulsgg.github.io/Anime-Survivors/
    y la recomendación de modelo y esfuerzo.
- **Costo estimado:** entregas A–D unas 6 h y unos 3.8 millones de tokens; el pulido, unas 2 h y unos 1.5 millones
  más. Todo eso ya está autorizado por el dueño.

## Lista
- [ ] **A. Básico y cartas:** combo con Patada Manji, niveles y fuego azul; cartas con «Recomendada», «Elegir solo»
  y cartas de números.
- [ ] **B. Estrella:** Puño divergente con golpe a tiempo, Black Flash de suerte, contador, Black Flash dominado,
  sellos y arte nuevo.
- [ ] **C. Ulti y dedos:**
  - Forma con todos los ataques rotando y Dedos malditos como pasiva.
  - Altares con barrera y guardianes, y flechas en el borde.
  - Santuario evolucionado, con cinemática corta y más daño.
  - Esfera de energía maldita y sellos de la ulti.
- [ ] **D. Movimientos, tienda y botín:**
  - Sangre perforante (redibujada) y Agarre como desbloqueos.
  - Monedas y tienda de mejoras para siempre.
  - Botín de jefes, probado con el jefe de prueba.
- [ ] **E. Pulido de animaciones** con el ayudante `animador` (`.claude/agents/animador.md`). Va por tandas de 3–4
  animaciones; cada una con lámina antes/después y revisor. Prioridad:
  1. Black Flash y Puño divergente (lo más importante del personaje).
  2. Patada Manji del combo y los 3 golpes del básico; fuego azul.
  3. Sangre perforante y Agarre.
  4. Ataques de la forma Sukuna (zarpazos, Desmantelar, Partir, Flecha de fuego, Red de cortes).
  5. Domo del Santuario: hoy es el dibujo viejo estirado a lo ancho y apachurrado a lo alto. Hay que redibujarlo
     redondo a su tamaño real.
  6. Altar, barrera y dedos; muertes de los monstruos; golpe recibido; esquivar.

## Lo que ya existe
- `herramientas/noche_v3_arte.py`: borrador del director del fuego azul (`fuego-azul`, `golpe-azul`, `quema-azul`
  y `onda-azul`).
  - Todavía no pasa por el revisor ni está en `herramientas/arte_juego.py`.
  - Hay que revisarlo, agregarlo a `arte_juego.py` y correrlo para que entre al juego.

## Encargo A para el ejecutor (listo para mandar tal cual)
Lee §1, §2 y §7 de `docs/diseno-itadori-v3.md` y las medidas de `docs/noche-medidas.md` (función `registraArte` en
`juego/base.js`). No hagas commit ni push. Donde falte un dibujo, haz un borrador PNG simple del tamaño indicado.

1. **Quitar lo archivado:** no borres archivos; deja los módulos apagados.
   - Fuera de las cartas y de la partida: Barrido, Embestida, Sísmico, Escombros, Ráfaga, Black Flash (como
     habilidad suelta) y Patada Manji (como habilidad suelta).
   - Quedan por ahora: Puño divergente automático (hasta B), Sangre perforante y Agarre (hasta D). Máximo 3
     habilidades por partida.
   - Quitar los 4 botones de habilidad y el modo manual (botón de modo y tecla M). Dejar un hueco para el botón
     «estrella» de B.
   - Revisar `equipo.js`: que no ofrezca habilidades archivadas; si queda roto, simplificarlo (en D se vuelve
     tienda).
2. **Combo de 4 golpes** (`reglas.js`, `base.js`):
   - Puño 12, puño 12 y remate 24.
   - El cuarto golpe es la Patada Manji: saltito de 0.25 s; al caer, círculo de radio 34 con 30 de daño (2.5 veces
     el daño base, que sube con las mejoras) y empuje fuerte.
   - Reusar las hojas `heroe-patada` y `patada-impacto` (ver `juego/habilidades/patada.js`).
   - Sigue rompiendo cajas.
3. **Niveles del básico como cartas**, en orden y con una sola carta de básico por subida:
   - Nivel 2: +25 % de daño.
   - Nivel 3: golpea 15 % más seguido.
   - Nivel 4: +20 % de alcance y Manji de radio 44.
   - Nivel 5: +25 % de daño y remate +40 %.
   - Quinta carta: «¡EVOLUCIÓN! Puños de energía maldita», con marco especial.
   - `PROB_BASICO = 0.4`: probabilidad de que salga la carta del básico. Es ajustable; ponerla arriba del archivo
     con un comentario.
   - Quitar las cartas Golpe más fuerte, Más rápido, Brazos largos y Remate brutal.
   - **La evolución:**
     - +50 % de daño del combo.
     - Cada golpe quema 3 de daño cada 0.5 s durante 1.5 s.
     - La Manji deja una onda azul de radio 44 con 20 de daño.
     - Letras «¡EVOLUCIÓN!» y un sonido fuerte (reusar el más contundente de `sonidos/`).
   - **Hojas de dibujo de la evolución** (ya dibujadas en `herramientas/noche_v3_arte.py`, todas con
     `sinEspejo = true`; anotarlas en `docs/noche-medidas.md` en la sección «Entrega A (noche v3)»):
     | Hoja | Cuadros y celda | Uso | Tiempo por cuadro | Ancla |
     |---|---|---|---|---|
     | `fuego-azul` | 4 × 12×12 | En las dos manos todo el tiempo: quieto o caminando en (x−5, y−11) y (x+5, y−11) desde los pies, ajustado a ojo; al golpear, una en pecho + dirección × 10 | 0.08 s | Centro abajo (6, 11) |
     | `golpe-azul` | 4 × 20×20 | Reemplaza al impacto normal cuando está evolucionado | 0.04 s | Centro |
     | `quema-azul` | 3 × 8×8 | Sobre la cabeza del monstruo que se quema | 0.1 s | — |
     | `onda-azul` | 5 × 96×64 | Onda de la Manji; capa del suelo | 0.06 s | (48, 36) |
4. **Cartas** (`cartas.js`, `cartas.css`):
   - Siempre 3. La primera es la recomendada, con brillo y la palabra «Recomendada».
   - Orden para elegir la recomendada: básico > sellos (dejar preparados los de estrella y ulti) > habilidad nueva >
     números.
   - **Cartas de números**, hasta 5 veces cada una, mostrando «x/5»:
     - Fuerza: +20 % de daño a todo.
     - Piernas ligeras: +12 % de velocidad.
     - Aguante: +40 de vida máxima y cura 40.
     - Ritmo: las habilidades se recargan 12 % más rápido.
     - Imán: radio ×1.5.
   - Cuando no quede nada que mejorar: «Onigiri» (cura 30 %).
   - **Opción «Elegir solo»** en `paneles.js`, apagada al inicio y guardada: resalta la recomendada 1 s, la elige
     sola y la partida sigue.
5. **Versión:** 39 → 40, en `paneles.js` y en el caché de `sw.js`. Agregar a la precarga los archivos nuevos.
6. **Modo prueba:** ganchos `evolucionaBasico()` y `nivelBasico` en `window.__juego`, y un botón «Evolución básico»
   en el modo prueba.
7. **Pruebas:**
   - `node --check` en cada archivo tocado.
   - Partida con Playwright: subir de nivel, evolucionar y revisar que no haya errores en la consola.
   - Capturas de celular (Pixel 7, deviceScaleFactor 2) en `assets/demos/noche-v3/`: `A-cartas.png`,
     `A-manji.png` y `A-fuego-azul.png`.

## Notas de la noche
