# Tanda gigante: Yogo, choque de dominios y Goyo

**Quién marca la lista:** el director, conforme avanza.

**Cuándo empieza:** cuando el dueño escriba «empieza la tanda Goyo y Yogo (lee docs/tanda-goyo-yogo.md)», después
de /clear.

**Qué se hace:** todo el diseño aprobado de `docs/diseno-goyo-yogo.md` (léelo completo antes de empezar). El dueño
está ocupado a ratos durante el día y revisa al final de cada tanda.

## Reglas de la tanda (decisión del dueño)
- **Trabajo seguido:** sin esperar el «sí» entre pasos. El dueño ya autorizó todo, unas 9–10 h y unos 7.5 millones
  de tokens.
- **Vigías de respaldo:**
  - Al empezar, programa avisos con `mcp__claude-code-remote__send_later` cada 2 h, 5 avisos, que digan «sigue con
    docs/tanda-goyo-yogo.md».
  - Al terminar, borra los que sobren.
- **Orden de empeño y presupuesto** (decisión del dueño; es lo que más importa):
  1. **Choque de dominios:** máxima prioridad hasta que quede al 100 %.
  2. **Dominios:** el Ataúd del Volcán, el dominio de 0.2 s y el **Vacío infinito**, que es lo más trabajado de todo.
  3. **Ultis.**
  4. **Estrella** (Púrpura).
  5. **Básicos:** Azul y Rojo, bonitos y con mucho detalle.

  Más arte, más cuadros de animación y más rondas del animador para lo de arriba de la lista.
- **Arte:**
  - Lo dibuja y aprueba el director, con `docs/estilo.md` y `assets/referencia/paleta.json`.
  - Una ronda del revisor-pixel por pieza.
  - Todo entra al juego por `herramientas/arte_juego.py`.
  - Los retratos del choque se dibujan **copiando a los personajes del juego** (Sukuna de la forma, Goyo, Yogo): el
    mismo pelo, la misma ropa, las mismas marcas y los mismos colores. Nada inventado.
  - El **animador** pule al final de cada tanda, siguiendo la prioridad de arriba.
- **Muestra barata primero:**
  - Al empezar, dibuja Goyo, Yogo y un retrato del choque, captúralos en el juego y mándaselos al dueño con
    `SendUserFile`.
  - **No esperes su respuesta:** sigue. Si corrige algo, se ajusta.
- **Cada pieza:**
  1. El ejecutor programa mientras el director dibuja.
  2. El revisor-pixel revisa los dibujos.
  3. El verificador prueba.
  4. Capturas de celular en `assets/demos/goyo-yogo/`.
- **Al final de cada tanda:**
  - Commit como Horda, push y confirmar que se publicó (`sw.js` sube de versión; la última fue v49).
  - Mensaje corto al dueño con las capturas y el enlace https://saulsgg.github.io/Anime-Survivors/.
- **Canción del choque:**
  - La manda el dueño. El juego la busca en `sonidos/choque-dominios.mp3` y, si no está, la escena va sin música
    (sin errores).
  - Si el dueño la manda durante la tanda, se copia ahí.
- **Si algo se atora:** se anota en «Notas de la tanda» y se sigue con lo demás.
- **Pruebas de jefe:**
  - Gancho para soltar a Yogo al instante (como `sueltaJefe()` en `juego/prueba.js`).
  - Gancho para forzar el choque de dominios ganado, perdido y empatado.
  - Gancho para darse los 3 fragmentos.
- **Al terminar todo:**
  - Resumen en `docs/progreso.md` y mensaje final con lo hecho, lo dudoso y el enlace.
  - Recomendación de modelo y esfuerzo, y «listo para /clear».

## Lista
- [ ] **0. Muestras de arte:** Goyo quieto, Yogo quieto y el retrato de Goyo con la mano levantada, en capturas del
  juego (~40 min).
- [ ] **1. Yogo** (`docs/diseno-goyo-yogo.md` A1–A8; sale de verdad a las 10:00 y reemplaza al jefe de prueba en ese
  minuto):
  - Sprite con todas sus animaciones y la entrada desde la lava.
  - Los 4 ataques con aviso y la fase furiosa.
  - El **Meteorito GIGANTE**, con todos sus efectos.
  - El **Ataúd del Volcán**, con las rocas frías.
  - El botín.
- [ ] **2. Choque de dominios** (A6), con Sukuna contra Yogo:
  - Retratos de Sukuna y Yogo, frontera en zigzag, apretar la ulti y canción.
  - Final ganado, perdido y empatado, con vidrio roto.
  - Si ganas, sale tu cinemática completa del dominio.
- [ ] **3. Arreglos chicos:**
  - El aviso de los dedos tapa las cartas.
  - La flecha del altar queda encima de la ayuda del Black Flash.
  - Probar el Black Flash en Fold, con control y con la tecla E.
  - **Santuario rápido de Itadori** (pedido del dueño). De la segunda vez en adelante, después de la primera
    cinemática:
    - Sin bandas negras, sin cintas y sin letreros.
    - Solo se oye la **voz «Ryōiki Tenkai»**, **a tiempo con la animación** de juntar las manos, sin desfase.
    - Enseguida sale el dominio con su música.
    - Revisa cómo está hoy en `juego/forma.js`.
    - **Lo mismo para el Vacío infinito de Goyo**: la apertura completa solo la primera vez; luego, voz y dominio.
- [x] **Publicar la tanda 1** y avisar al dueño.
- [x] **4. Base para dos personajes:**
  - Pantalla de elegir personaje, con retratos de Itadori y Goyo.
  - El juego carga las piezas del personaje elegido: básico, estrella, ulti, esquivar, rasgo, movimientos y pieza de
    evolución (dedos o fragmentos).
  - Itadori tiene que quedar igual que hoy.
- [x] **5. Goyo, en orden de empeño:**
  1. **Vacío infinito:**
     - La apertura como en el anime: torbellino de colores, escenas en destello, la cúpula se mancha de blanco y se
       abre el ojo.
     - El interior de espacio, el congelado y las letras blancas que entran a la cabeza.
  2. **Dominio de 0.2 s** (abierto) y el **retrato de Goyo** en el choque (Goyo contra Yogo).
  3. **Fragmentos de los Seis Ojos** y altares de ojo.
  4. **Púrpura:** carga, mira con el joystick o las flechas, perfecto y Púrpura al 200 %, con sus sellos.
  5. **Azul y Rojo:** las 5 mejoras visibles y la evolución a los reversos.
  6. **Teletransporte** con 2 cargas y el **Infinito** (B8: freno a 5, 3 bloqueos, grieta).
  7. **Los 4 movimientos:** Golpe relámpago, Patada del Infinito, Azul máximo y Técnica inversa, con sus sellos y
     cartas.
- [x] **6. Pulido** con el animador, en el orden de empeño: choque, dominios, ultis, estrella y básicos.
- [x] **Publicar la tanda 2**, cerrar en `docs/progreso.md` y avisar al dueño.

## Notas de la tanda
- Vigías puestos (borrar los que sobren al final): trig_01YXAP1nLpHYPHSypBU139zq, trig_01HzZ1UYGQ36vhr2iAYVtun3, trig_01KFQUQ2J4XKoAuETXxEjxYd, trig_01NWUZ8rRJCtSqXaevGr3vX4, trig_01Hn9SbDHdddRM1ApYKQea4V.
- Arte nuevo en `herramientas/goyo_yogo_arte.py` (entra por `arte_juego.py`). Muestra en `assets/demos/goyo-yogo/0-muestra-*.png`.
- **Cambio de arte pedido por el dueño a media tanda:** las fotos (retratos) ahora son el mismo muñeco del juego
  agrandado (Itadori, Sukuna y Goyo ×4; Yogo ×2), sin redibujar. Goyo rehecho delgado, venda gruesa y pelo en picos;
  Yogo rehecho calcando `assets/referencia/yogo-boceto.png` (agrandado ×2 con orillas suavizadas, ojo, dientes y lava
  afinados a mano). Las funciones viejas `retrato_*` y `_yogo_cuadro_viejo` quedan en el archivo sin usarse.
- Regla nueva del dueño: todo dibujo suyo se adapta muy pegado a su boceto y al anime, con el estilo de su dibujo.
- Sellos del Vacío conectados en `cartas.js`; el letrero de evolución espera a que acabe el choque.
- Movimientos de Goyo en `juego/goyo-movs.js` (números en `GM`); el botín del jefe suelta los de cada personaje.
- Arreglos de la revisión: la apertura larga del Vacío sale solo la 1.ª vez por partida; con Goyo el choque ya no
  saca «Forma Sukuna».
- Pulido del animador: explosión del Rojo, meteoro de Yogo (8 cuadros girando, impacto con hongo de fuego), remolino
  del Azul reverso/máximo, grieta en zigzag en la muerte de Yogo. Goyo caminando sin cambios (sin falla clara).
- Revisor-pixel del pulido: Rojo PASS; meteoro, Azul reverso y muerte de Yogo en HOLD (notas: el meteoro es grande,
  como ya era; el giro y la grieta podrían leerse mejor). Se dejan así; quedan para la próxima ronda si el dueño lo pide.
