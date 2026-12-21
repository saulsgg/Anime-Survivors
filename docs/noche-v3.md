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
- [x] **A. Básico y cartas:** combo con Patada Manji, niveles y fuego azul; cartas con «Recomendada», «Elegir solo»
  y cartas de números.
- [x] **B. Estrella:** Puño divergente con golpe a tiempo, Black Flash de suerte, contador, Black Flash dominado,
  sellos y arte nuevo.
- [x] **C. Ulti y dedos:**
  - Forma con todos los ataques rotando y Dedos malditos como pasiva.
  - Altares con barrera y guardianes, y flechas en el borde.
  - Santuario evolucionado, con cinemática corta y más daño.
  - Esfera de energía maldita y sellos de la ulti.
- [x] **D. Movimientos, tienda y botín:**
  - Sangre perforante (redibujada) y Agarre como desbloqueos.
  - Monedas y tienda de mejoras para siempre.
  - Botín de jefes, probado con el jefe de prueba.
- [x] **E. Pulido de animaciones** con el ayudante `animador` (`.claude/agents/animador.md`). Va por tandas de 3–4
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
- Todo A–E quedó hecho y publicado (v40 a v45). Nada se atoró.
- La herramienta de capturas ahora entra directo a la partida (el título lleva a elegir personaje).
- El aviso «MOVIMIENTO NUEVO» se quedaba encima de la pantalla final: arreglado.
- La estela roja de la esquiva en forma Sukuna nunca salía (el código usaba siempre la azul): arreglado.
- Dudas para el dueño: estela de la forma en rojo (antes azul); la Patada Manji tapada por el destello blanco del
  héroe; Desmantelar se ve chico en celular; el dedo en el suelo es nuevo (diagonal, con uña y corte rojo).
- Sin probar a fondo: Fold cerrado, la cinemática larga a tiempo real, sellos de Suerte y Sangre en partida.

## Encargo B para el ejecutor (estrella)
Lee §3 y §7 de `docs/diseno-itadori-v3.md`, `docs/noche-medidas.md` y lo que dejó la entrega A (hueco del botón
«estrella», cartas con «Recomendada»). Base: `juego/habilidades/divergente.js` y `juego/habilidades/blackflash.js`.
No hagas commit ni push.

1. **La estrella es un botón** (E · control B · botón en pantalla en el hueco que dejó A). Ya no es una habilidad
   automática ni sale en las cartas como habilidad: Itadori la tiene desde el inicio.
   - Dibujo del botón: `boton-divergente` (normal) y `boton-blackflash` (cuando ya es Black Flash dominado). Se llena
     como recarga. Junto al botón, el contador: `rayo-bf` + «2/5» (letra del juego, blanca con orilla oscura).
2. **Puño divergente:** primer impacto de 25 (como hoy) y 0.25 s después el retrasado de 40, con la hoja nueva
   `divergente-eco-oscuro` (en lugar de `divergente-eco`). Recarga 4 s. Si no se presiona, sale solo 1 s después de
   cargarse, contra el más cercano.
3. **Golpe a tiempo:** justo cuando cae el retrasado, destello blanco en el puño (`blackflash-normal`, 3 cuadros,
   0.04 s, sobre el monstruo). Si se presiona en esa ventana (0.12 s; 0.25 s con la opción «Black Flash fácil» en
   Opciones, apagada al inicio y guardada) es golpe a tiempo. Ponle un sonidito propio (reusa uno corto de `sonidos/`).
4. **Probabilidad de Black Flash:** solo o sin atinar 1/25; a tiempo 1/8. Constantes arriba del archivo, comentadas.
   La mejora de tienda «Suerte» de D sumará aquí: deja una función `probBF(aTiempo)`.
5. **Black Flash:** congela 0.12 s, sacude, hoja `blackflash` (6 × 64×64, 0.05 s) sobre el golpeado, 180 de daño al
   golpeado y 50 alrededor (radio 32). Letras `bf-letras` (2 cuadros de 156×24) arriba al centro de la pantalla: cuadro
   0 durante 0.06 s, luego cuadro 1 con un pequeño salto de tamaño (×1.3 → ×1, en enteros: escala 3 → 2 del pixel
   del juego si así se pinta la interfaz; si no, lo más cercano sin estirar a medias) durante 1 s y se va. Sonido fuerte
   (el más contundente de `sonidos/` que no sea el de la evolución del básico). Suma al contador.
6. **Sellos** (cartas de sello de la estrella, máximo 2, entran al orden de «Recomendada» de A como sellos): Más daño
   (+35 % Puño y Black Flash), Destello mayor (+40 % de área), Recarga rápida (−25 %), Concentración (1/17 solo, 1/5
   a tiempo). Icono de carta: `boton-divergente` con `sellito` como ya se hace con los sellos. Quita los sellos viejos
   del divergente de las cartas (Onda, Impacto retardado, etc.), sin borrar su código.
7. **Black Flash dominado** (con 5 Black Flash):
   - Letras «¡EVOLUCIÓN!» como en A, sonido grande, el botón cambia a `boton-blackflash`.
   - Al presionar: anillo `anillo-dominado` (8 × 64×64, centrado en el pecho del héroe) que se cierra en 0.6 s
     (0.075 s por cuadro). El cuadro 7 se queda 0.12 s (0.25 s en fácil): esa es la ventana. Si presiona ahí, Black
     Flash seguro contra el más cercano y recarga 2 s. Si falla o se pasa: golpe débil retrasado (15 + 10) y recarga 5 s.
   - Si no presiona nada, sigue saliendo solo como Puño divergente con su probabilidad normal.
8. **Ritmo** (carta de números de A) y el sello Recarga rápida bajan la recarga de la estrella.
9. **Modo prueba:** botones «Black Flash +1» y «Dominar estrella»; ganchos en `window.__juego`.
10. **Versión** 40 → 41 en `paneles.js` y caché de `sw.js`; precarga de las hojas nuevas (`divergente-eco-oscuro`,
    `bf-letras`, `anillo-dominado`, `rayo-bf`). Anota las 4 hojas en `docs/noche-medidas.md`, sección «Entrega B».
11. **Pruebas:** `node --check`, partida con Playwright sin errores en consola (forzar un Black Flash y el dominado
    con los ganchos), y capturas Pixel 7 ×2 en `assets/demos/noche-v3/`: `B-boton.png` (botón con contador),
    `B-blackflash.png` (letras en pantalla) y `B-anillo.png` (anillo cerrándose).

12. **Letras «¡EVOLUCIÓN!» en pixel art.** Cambia las letras de HTML de la evolución del básico (entrega A) por la
    hoja `evo-letras` (144×28, 3 renglones: 0 azul = básico, 1 rojo = Black Flash dominado, 2 morado = ulti). Ancla
    centro; se pinta a escala del juego, con el mismo aparecer/pop que ya tiene y ~1.2 s. Black Flash dominado usa el
    renglón 1.
13. Nota: `sw.js` no tiene lista de precarga (guarda al pedir), así que solo sube la versión del caché.

## Encargo C para el ejecutor (ulti y caza de dedos)
Diseño completo: `docs/diseno-itadori-v3.md` secciones 4 y 5. Código de la forma y el Santuario: `juego/forma.js`;
objetos y élites: `juego/objetos.js`. Medidas de las hojas nuevas: agrégalas a `docs/noche-medidas.md` («Entrega C»).
1. **Forma Sukuna sin elegir ataques.** Al entrar en la forma van **los 4 ataques rotando solos** (Desmantelar,
   Partir, Flecha de fuego, Red de cortes) más los zarpazos. Quita la elección de ataques y sus 3 botones; en la forma
   solo queda el botón de ulti (o de Santuario, punto 4). Deja una constante `FORMA_DANO = 1` arriba de `forma.js`
   que multiplique todo el daño de la forma (para bajarlo si se siente muy fuerte).
2. **Dedos malditos pasiva.** Cada baja en forma alarga la forma 0.05 s, hasta 5 s más (usa lo que ya existe de
   «dedos», ahora siempre encendido; deja el contador de segundos que ya se pinta).
3. **Caza de dedos.**
   - Al empezar: aviso «Hay 3 dedos de Sukuna en la ciudad» (como los otros avisos de texto del juego).
   - 3 altares a ~2, ~4 y ~6 pantallas del inicio, en direcciones al azar distintas (lugar nuevo cada partida).
     Hoja `altar` 2 cuadros 32×32 (0 con dedo, 1 vacío), ancla centro abajo (16,31). Son sólidos como las cajas.
   - Guardianes: 12 / 20 + 1 élite / 30 + 2 élites. Aparecen en anillo cuando el héroe entra a ~1 pantalla del
     altar, se hacen fuertes con el minuto como todos y **no persiguen lejos**: si se alejan más de ~180 del altar
     regresan a él (si el héroe está dentro de ese radio sí lo atacan).
   - Barrera: hoja `barrera` 4 cuadros 64×56 en bucle 0.12 s, ancla (32,53), encima del altar. Contador
     «Guardianes 7/12» arriba de la cúpula (texto pixel del juego). Mientras haya barrera el dedo no se puede tomar
     y la barrera empuja al héroe hacia fuera (círculo radio 30).
   - Muere el último guardián → `barrera-cae` 6 cuadros a 0.08 s, una vez, misma ancla. Luego tocar el altar toma
     el dedo: sonido de recoger fuerte, texto «DEDO 2/3», el altar pasa al cuadro 1 y su flecha desaparece.
   - Flechas: hoja `flecha-borde` 1×8 renglones 12×12 (renglón = dirección, igual que `renglonDireccion`). Una por
     altar con dedo todavía, pegada al borde de la pantalla (margen 18) apuntando al altar, con la distancia en metros
     abajo en letra chica (1 metro = 16 px). Se ocultan cuando el altar está dentro de la pantalla.
   - El jefe del minuto 10 siempre suelta un dedo (objeto `objeto-dedo`, que ya existe) que cuenta igual; si ya hay
     3, suelta una Esfera.
4. **Santuario evolucionado (con 3 dedos).**
   - Al juntar el 3.er dedo: letras de pixel art `evo-letras` renglón 2 (morado) más un renglón de texto pixel
     «LA ULTI EVOLUCIONA» debajo, sonido grande (`explosion`), y el botón de ulti cambia a `boton-santuario`.
   - En la forma, el botón de ulti se vuelve el del Santuario: tú decides cuándo abrirlo, una vez por forma.
   - Primera vez de la partida: la cinemática completa que ya existe. Siguientes: versión corta de ~2 s (sáltate la
     parte larga, deja el cierre del domo y el primer corte).
   - Daño de ~12 a **20 por segundo** a cada monstruo dentro (respeta la regla existente de élites/jefes 35 %).
     Dura 12 s, radio 130.
5. **Esfera de energía maldita.** La caja/objeto «dedo» que llena la ulti se cambia por la Esfera: hoja `esfera`
   4 cuadros 12×12, bucle 0.12 s, ancla centro; mismo efecto que hoy. Texto de recogida «Esfera maldita».
   El dibujo `objeto-dedo` queda solo para los dedos de verdad.
6. **Sellos de la ulti** (máximo 2, por `cartasSellosExtra()`): Forma más larga (+4 s), Ulti más rápida (medidor
   25 % más rápido), Santuario más grande (+25 % radio) y Santuario más fuerte (+30 % daño). Los 2 del Santuario solo
   salen ya evolucionado. Íconos: usa los `mejora-*` que ya existen (alcance para más grande, fuerza para más fuerte,
   rapido para ulti más rápida, aguante para forma más larga).
7. **Modo prueba y ganchos:** botones «Dedo +1» (da un dedo como si lo tomaras), «Altar cerca» (lleva al héroe junto
   al altar cercano), «Llenar ulti». En `window.__juego`: `dedos`, `altares`, `darDedo()`.
8. Versión 41 → 42 en `paneles.js` y el caché de `sw.js`.
9. Pruebas: `node --check`; Playwright Pixel 7 (deviceScaleFactor 2) sin errores de consola ni 404. Capturas en
   `assets/demos/noche-v3/`: `C-flechas.png` (inicio con aviso y 3 flechas), `C-barrera.png` (altar con barrera y
   guardianes y el contador), `C-dedo.png` (barrera cayendo o «DEDO 1/3»), `C-forma.png` (forma con los ataques),
   `C-santuario.png` (Santuario evolucionado). No hagas commit.

10. **Domo del Santuario (ya hecho por el director):** `santuario-domo` ahora mide 269×324 a tamaño real, con ancla
    (134, 187), y `dibujaDomo` en `forma.js` lo escala con `FORMA.santuario.rx / 130`. Si el sello «Santuario más
    grande» cambia el radio, que cambie `FORMA.santuario.rx` y `ry` (o que `domoEsc` lea el radio con el sello).

## Encargo D para el ejecutor (movimientos, tienda y botín)
Lee §6, §8 y §9 de `docs/diseno-itadori-v3.md`. Dibujos nuevos ya hechos en `juego/arte/`: `moneda` (4×8×8),
`bolsa-monedas` (16×16), `icono-moneda` (10×10), `sangre-gota` (4×6×6), `mejora-vida`, `mejora-ulti`,
`mejora-suerte`, `mejora-revivir` (24×24, mismo aro que `mejora-fuerza`, `mejora-velocidad` y `mejora-iman`, que ya
existen). Anota medidas y anclas en la tabla «Entrega D» de `docs/noche-medidas.md`. No hagas commit ni push.

1. **Movimientos como desbloqueos:**
   - Guardado `as-desbloqueos` = `{ sangre: false, agarre: false }`. Al empezar no tienes ninguno.
   - Solo los movimientos ganados salen como carta «NUEVO». Máximo 2 movimientos por partida (con el Puño
     divergente, 3 habilidades).
   - Botones de prueba: «Ganar Sangre», «Ganar Agarre» y «Olvidar movimientos».
2. **Sangre perforante** (`juego/habilidades/sangre.js`):
   - Daño 55.
   - Sello «Más fino y rápido»: sale cada 3 s, largo 200, daño 45, ancho 2.
   - Sello «Cura al matar»: 1 de vida por cada 5 bajas hechas con la sangre, como máximo 2 por disparo (cuenta
     guardada entre disparos).
   - **Rayo redibujado** (sigue dibujado en código con rectángulos de 1 px, colores de `COLOR_SANGRE` más el rojo
     claro `#f04848`). Dura 0.26 s en 3 etapas; prepara al disparar 6 lienzos (uno cada 0.045 s) y muéstralos en
     orden:
     - **Sale** (0–0.05 s): el rayo crece desde la mano hasta la punta.
     - **Lleno** (0.05–0.14 s), en capas: borde `#5c1030` de 5 px, medio `#b0203a` de 3 px, brillo `#f04848` de 1 px
       pegado al lado de arriba del centro, y centro blanco de 1 px cortado a rayas (6 px sí, 3 px no) que avanzan
       hacia la punta de un lienzo a otro. Bultos que viajan: donde `sin(k·π·6 − cuadro·1.4) > 0.6` (k de 0 a 1 a lo
       largo), el borde mide 7 y el medio 5.
     - **Se seca** (0.14–0.26 s): sin blanco ni brillo; borde 3 y luego 1; el rayo se rompe en trozos (de cada 8 px
       solo se dibujan 5) empezando por la mano.
     - Con «Más fino», todo 2 px más delgado (mínimo 1).
   - **Gotas:** al disparar salen 6 gotas en puntos al azar del rayo y 2 más por cada monstruo golpeado (hasta 3
     monstruos). Cada gota usa `sangre-gota` (cuadros 0→3, 0.08 s cada uno), sale de lado al rayo (±90°) a 60–110
     px/s con un poco de caída (gravedad 300) y desaparece al terminar.
3. **Agarre y lanzamiento:** comprueba que coincide con §6 (40 al lanzado, 35 al caer en radio 28, aturdimiento
   1 s, cada 6 s; a élites y jefes un golpe de 50; sellos Lanza más lejos, Explota al caer, Agarra 2 con +30 % de
   daño). Ajusta solo lo que no coincida.
4. **Monedas:**
   - Monstruo normal: 3 % de soltar 1 moneda.
   - Caja: 30 % de soltar un montón de 5 a 10 monedas que salen regadas.
   - Jefe: una bolsa (`bolsa-monedas`) que vale 100 (jefe del minuto 10 y jefe de prueba) o 200 (minuto 20).
   - `moneda` en el piso: anima en bucle 0.1 s, ancla abajo al centro; la bolsa da un saltito al caer.
   - Se recogen con el imán como la energía, con sonido corto (reusa uno que exista).
   - Contador arriba con `icono-moneda` y el número de la partida.
   - Al terminar la partida: + 1 moneda por cada 10 s aguantados y + 1 por cada 20 bajas. En la pantalla final
     sale «Monedas: +N» (desglose: recogidas, tiempo, bajas).
   - Total guardado para siempre en `as-monedas`, el mismo para todos los personajes.
5. **Tienda** (en lugar de la pantalla de equipo; donde decía «Equipo» ahora dice «Tienda»):
   - No borres archivos: el equipo y los objetos con rareza quedan apagados (que los jefes ya no suelten objetos de
     equipo).
   - Arriba, el total de monedas con `icono-moneda`. Debajo, 7 tarjetas en cuadrícula que quepan en el celular sin
     salirse (Fold cerrado incluido):
     ícono 24×24 dibujado al doble, nombre, «Nivel n/máx», qué da, precio con `icono-moneda` y botón «Comprar»
     (apagado si no alcanza o ya está al máximo).
   - Mejoras (íconos `mejora-…`): Fuerza +5 % de daño (5 niveles, `mejora-fuerza`), Vida +10 de vida máxima (5,
     `mejora-vida`), Velocidad +3 % (3, `mejora-velocidad`), Imán +10 % de alcance (3, `mejora-iman`), Ulti más
     rápida: el medidor se llena 5 % más rápido (3, `mejora-ulti`), Suerte (3, `mejora-suerte`): +2 % de Black
     Flash de suerte por nivel dentro de `probBF` y +5 % por nivel a que un jefe suelte movimiento, y Revivir (1,
     `mejora-revivir`).
   - Precios: 100, y cada nivel siguiente el doble. Revivir cuesta 1500.
   - Botón «Devolver monedas»: pregunta «¿Seguro?» y devuelve todo lo gastado, con los niveles en 0.
   - Guardado en `as-tienda`. Los efectos se aplican al empezar la partida y se multiplican con las cartas.
   - **Revivir:** una vez por partida, al llegar a 0 de vida te levantas con media vida, 1.5 s invulnerable, un
     destello blanco y el texto «¡DE PIE!» en las letras de pixel que ya hay (si no cabe, texto normal grande).
6. **Botín de jefes** (§9), probado con el jefe de prueba, que cuenta como jefe del minuto 10:
   - Siempre: bolsa de monedas (y el dedo, que ya hace C).
   - Con suerte: 20 % (35 % en el jefe del minuto 20), más Suerte de la tienda, de soltar un movimiento que no
     tengas. Cae al piso como su botón (`boton-sangre` o `boton-agarre`, cuadro 0, flotando arriba y abajo).
   - Al tocarlo se gana para siempre, con el texto «MOVIMIENTO NUEVO: SANGRE PERFORANTE» (o AGARRE) y sonido. En
     esa partida sale como carta recomendada en la siguiente subida de nivel.
   - Seguro de mala suerte: guardado `as-seguro` cuenta los jefes vencidos sin movimiento; al llegar a 4, el
     siguiente lo suelta seguro y vuelve a 0. Si ya tienes los 2 movimientos, no suelta nada extra.
   - Botones de prueba: «Monedas +500» y «Botín seguro» (cambia a 100 % mientras esté encendido).
7. **Versión:** sube `sw.js` y Opciones a 43 (solo el número).
8. **Pruebas:**
   - `node --check` en todo y Playwright con Pixel 7: partida de 60 s sin errores; comprar y devolver en la
     tienda; vencer al jefe de prueba con «Botín seguro» y recoger bolsa y movimiento.
   - Capturas en `assets/demos/noche-v3/`: `D-sangre.png` (rayo lleno con gotas), `D-tienda.png`, `D-botin.png`
     (bolsa y movimiento en el piso) y `D-monedas.png` (contador y monedas en el piso).
