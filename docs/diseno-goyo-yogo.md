# Goyo (jugable) y Yogo (jefe del minuto 10) — DISEÑO APROBADO v2 (con las correcciones del dueño)

Bocetos del dueño: `assets/referencia/goyo-boceto.png` y `assets/referencia/yogo-boceto.png`.
Se redibujan en el estilo del juego (`docs/estilo.md`, paleta de `assets/referencia/paleta.json`).
Todos los números son para empezar: se ajustan después de jugar.

**Decisiones finales del dueño** (al aprobar):
- **Orden de empeño y presupuesto:**
  1. **Choque de dominios:** máxima prioridad hasta que quede al 100 %. Sale una vez por partida, tiene que lucirse.
  2. **Dominios:** todos los efectos del Ataúd del Volcán, del dominio de 0.2 s y del Vacío infinito.
     El Vacío infinito es lo más trabajado.
  3. **Ultis.**
  4. **Estrella** (Púrpura).
  5. **Básicos:** Azul y Rojo con mucho detalle, porque son todo lo que Goyo lanza.
- **Si ganas el choque, sale tu cinemática de dominio completa:**
  - Con Goyo, la apertura del Vacío infinito; con el dominio de 0.2 s, su destello.
  - Con Itadori, la del Santuario.
  - Luego tu dominio funciona normal.
- **Infinito:** el de la opción A, con este ajuste (ver B8).

**Qué cambió desde la v1** (lo pidió el dueño):
- El Meteorito ahora es gigante.
- El choque de dominios es una escena grande, con retratos y con su canción.
- Puede haber empate en el choque.
- El Púrpura se apunta, carga más y tiene más recarga.
- El dominio de 0.2 s es abierto. El Vacío infinito es una cúpula con su apertura como en el anime.
- El Infinito está siempre activo, pero más débil.
- Goyo tiene 4 movimientos para ganar.

---

## A. YOGO — maldición de grado especial (jefe del minuto 10)

### A1. Cómo se ve
- Cabeza de **volcán** con lava naranja-roja que burbujea, humo y chispas.
- Cara gris clara, **un solo ojo** naranja-amarillo, dientes grandes.
- Túnica verde olivo, pantalón oscuro. Brasas en las manos.
- Casi el doble de alto que el héroe.
- Animaciones: caminar, preparar ataque (el cráter brilla), lanzar, rugir (escupe lava), recibir golpe y morir
  (la cabeza revienta en brasas).

### A2. Entrada (aprobada)
- A las 10:00 baja la cantidad de enemigos normales y aparece **«¡Algo caliente se acerca…!»**.
- El suelo se agrieta con lava y Yogo sale del charco.
- Cinta **«YOGO»** y barra de vida arriba: **«Yogo · maldición de grado especial»**.

### A3. Ataques normales (aprobados, todos con aviso antes de pegar)
| Ataque | Aviso | Qué hace |
|---|---|---|
| **Insectos de lava** | El cráter suelta 4 bichitos de fuego | Te persiguen y explotan al tocarte. Se pueden matar |
| **Chorro de lava** | Raya roja en el suelo, 0.8 s | Chorro de lava por esa raya |
| **Erupciones** | 3 círculos naranjas cerca de ti, 1 s | Revientan y dejan suelo ardiendo 3 s |
| **Llamarada** | Se agacha y el cráter brilla | Cono de fuego delante de él |

### A4. Supremo: **Meteorito GIGANTE**
Sale al bajarle a **66 %** y al **33 %** de vida. Dura unos 4 segundos, en este orden:
1. **Aviso** (1 s):
   - Yogo salta atrás y levanta el brazo. El volcán de su cabeza ruge y escupe lava hacia arriba.
   - El cielo se pone rojo oscuro y la pantalla empieza a temblar poquito.
2. **Aparece** (2 s):
   - Por la esquina de arriba asoma una roca **más grande que media pantalla**.
   - Es roca negra con grietas de lava que brillan, envuelta en fuego, con una cola de llamas y chispas.
   - Crece mientras baja y el temblor sube.
3. **La sombra:**
   - En el suelo crece una sombra enorme, de **casi toda la pantalla de ancho**, con la orilla roja parpadeando.
   - Solo te salvas así:
     - **corriendo a la orilla** de la sombra (te da justo el tiempo si corres desde que aparece); o
     - **esquivando justo** cuando cae: con Itadori, el esquive a tiempo; con Goyo, el teletransporte.
4. **Impacto:**
   - Destello blanco de toda la pantalla y temblor fuerte.
   - Un anillo de choque que se expande, rocas volando y humo.
   - Queda **un cráter de lava** que quema 6 s.
   - Si te pega, quita 55 de 100. A los enemigos normales que estén debajo también los mata: a veces ayuda.

### A5. Expansión de dominio: **Ataúd del Volcán**
- Sale una vez, al **50 %** de vida.
- Yogo junta las manos en su seña y aparece la cinta **«EXPANSIÓN DE DOMINIO»**.
- Un **círculo grande y perfecto** cubre la pantalla. Adentro es el interior de un volcán: paredes de roca negra,
  ríos de lava que brillan y humo que sube.
- Dura 8 s:
  - El suelo quema poquito a poquito, salvo encima de **3 rocas frías** que se van hundiendo.
  - Los volcanes de la orilla escupen bolas de lava con su sombra de aviso.
- Goyo, por el Infinito, recibe la mitad de la quemada.
- Si tienes tu dominio listo, empieza el **choque de dominios** (A6).

### A6. **CHOQUE DE DOMINIOS** (pieza estrella de esta tanda)
Con su **canción de fondo**, que la manda el dueño. Mientras llega, la escena va sin música (el lugar queda listo).

**Quién choca:**
- Itadori choca con el **Santuario** de Sukuna (si ya lo tienes).
- Goyo choca con su dominio de 0.2 s o con el **Vacío infinito**.

**La escena, paso a paso (unos 7 s):**
1. **Se congela todo** (0.6 s):
   - Franjas negras arriba y abajo, como cine.
   - Sale **«¡CHOQUE DE DOMINIOS!»** en letras grandes que tiemblan y empieza la canción.
2. **Entran los retratos** (1 s), en pixel art, de pecho para arriba y grandes:
   - **Tu lado** (izquierda):
     - Con Itadori sale **Sukuna** con las **manos juntas**, haciendo la seña del Santuario.
     - Con Goyo sale **Goyo** con **una mano levantada y los dedos cruzados**.
   - **Lado de Yogo** (derecha): Yogo con las manos juntas en su seña y el volcán echando lava.
   - Cada retrato entra deslizándose con un destello de su color (rojo-negro Sukuna, celeste Goyo, naranja Yogo).
   - **Los retratos se dibujan copiando a los personajes del juego**: el mismo pelo, la misma ropa, las mismas
     marcas y los mismos colores, solo que más grandes y con más detalle. Nada inventado.
   - Primero te mando una muestra de los retratos.
3. **La pelea de dominios** (4 s):
   - La pantalla se parte en dos con una **frontera en zigzag**:
     - tu dominio de un lado (los cortes del Santuario, o el espacio con estrellas de Goyo);
     - el volcán de Yogo del otro.
   - **Aprieta el botón de ulti lo más rápido que puedas.**
     - Cada vez que aprietas, tu dominio **empuja la frontera** y se come pantalla del otro.
     - Yogo empuja solo, sin parar.
   - En la frontera saltan chispas de los dos colores y grietas. Los retratos tiemblan más mientras más pierden.
   - Con el dominio evolucionado (Santuario o Vacío infinito), la frontera arranca un poco de tu lado.
4. **Final** (1.5 s), según dónde quedó la frontera:
   - **Ganas:**
     - Tu dominio se traga la pantalla y el de Yogo se rompe como vidrio, en pedazos que caen.
     - Yogo queda **aturdido 4 s** y recibe **+50 % de daño**.
     - Tu dominio sigue funcionando normal.
   - **Pierdes:** tu dominio se rompe como vidrio, gastas la ulti y sigues dentro del volcán.
   - **Empate** (frontera casi a la mitad):
     - **Se rompen los dos a la vez**, con un destello blanco.
     - Ambos quedan aturdidos 2 s y nadie tiene dominio.
- **Idea guardada para después:** cuando haya más personajes y jefes, dominios que se mezclan (como los 3 dominios
  del final de la temporada). No entra ahora porque ni el anime lo termina de enseñar.

### A7. Fase furiosa
Al bajar de **33 %**: se mueve y ataca 30 % más rápido, y los insectos salen de 6 en 6.

### A8. Lo que suelta
- **Seguro:** la pieza de evolución de la ulti y una bolsa grande de monedas.
  - Con Itadori es un dedo de Sukuna. Con Goyo es un fragmento de los Seis Ojos.
- **20 %:** un movimiento que no tengas, con el seguro de mala suerte.
- Al morir: la cabeza revienta en brasas y sale **«¡YOGO EXORCIZADO!»**.

---

## B. GOYO — el más fuerte (personaje jugable)

### B1. Cómo se ve
- Alto, cabello blanco en picos.
- **Banda negra** sobre los ojos con las puntas ondeando atrás.
- Uniforme azul marino oscuro de cuello alto.
- En reposo, **manos en los bolsillos**.
- Animaciones: reposo, caminar, apuntar con dos dedos (Azul y Rojo), cargar Púrpura (rojo en una mano, azul en la
  otra), teletransporte (se borra en rayitas y aparece) y cruzar los dedos (dominio).

### B2. Cómo se juega
- Itadori pega de cerca. **Goyo pega de lejos**: junta enemigos con Azul, los revienta con Rojo y se teletransporta.
- Vida **80** (Itadori 100), compensada por el Infinito.

### B3. Piezas de Goyo
| Pieza | Goyo | Cómo evoluciona |
|---|---|---|
| Básico (solo) | **Azul y Rojo** en combo, de lejos (sin puños) | 5 mejoras → **Azul reverso y Rojo reverso** (Goyo joven) |
| Estrella (botón) | **Púrpura** que se carga y se apunta | 5 Púrpuras perfectos → **Púrpura al 200 %** |
| Ulti (botón) | **Dominio de 0.2 s** (abierto, sin cúpula) | 3 fragmentos de los Seis Ojos → **Vacío infinito** (cúpula) |
| Esquivar (botón) | **Teletransporte** (2 cargas) | — |
| Siempre activo | **Infinito** (más débil que en la v1) | Carta para mejorarlo |
| Movimientos (solos, hasta 2) | 4 para ganar de los jefes (B9) | — |

### B4. Básico: Azul y Rojo, y cómo se ven al evolucionar
**Respuesta a tu duda:**
- El básico de Goyo es **puro Azul y Rojo**, sin combo de puños.
- Los golpes cuerpo a cuerpo llegan aparte, como movimientos que ganas de los jefes (B9). Son su plan B cuando lo
  rodean.

**Azul y Rojo normales:**
- **Azul:**
  - Cada 1.6 s lanza una **bolita azul** pequeña: un núcleo blanco con un anillo azul que gira.
  - Va al grupo más grande cercano, se queda 0.8 s y **jala** a los enemigos hacia ella con líneas de remolino.
- **Rojo:**
  - Medio segundo después, un **punto rojo** sale de sus dedos y vuela a ese montón.
  - **Explota y los avienta**, con anillo rojo y chispas.

**Las 5 mejoras se notan a la vista:**
- Más daño: el Rojo brilla más.
- El Azul jala más fuerte: un remolino más grande.
- El Rojo explota más grande.
- Más seguido.
- 2 montones a la vez: salen 2 pares.

**Evolución: técnicas reversas (Goyo joven):**
- **Azul reverso:**
  - La bolita crece al doble, más oscura, con 3 anillos girando y estrellitas.
  - Ya no se queda quieta: **viaja en línea** y arrastra a todos los que toca. Al final los suelta en un montón.
- **Rojo reverso:**
  - Ya no es un punto: es un **rayo rojo** que atraviesa la fila de enemigos.
  - Revienta al final con una explosión grande que avienta todo en línea.
- Goyo brilla con la animación de luz de «EVOLUCIÓN».

### B5. Estrella: Púrpura → Púrpura al 200 %
**Cómo se usa:**
1. **Mantén el botón**:
   - Goyo se queda quieto y levanta las manos: **Rojo** en una, **Azul** en la otra.
   - Las dos bolitas giran y se van acercando (1.2 s).
2. **Apuntar mientras cargas:** sale una **línea de mira** delgada desde Goyo.
   - Celular: la mueves con el **joystick de caminar** (Goyo no camina mientras carga, así que el joystick apunta).
   - Teclado: con las flechas.
   - Control: con la palanca.
   - Si no apuntas, mira al enemigo más cercano.
3. Cuando las bolitas **se tocan**, se forma el Púrpura. **Suelta justo ahí** para el **Púrpura perfecto**.
   - Si sueltas antes: sale débil.
   - Si te pasas: sale solo, normal.
   - El momento se ve en la animación, pero sin círculos de ayuda.
4. **Disparo:**
   - Una esfera morada grande, con borde brillante y chispas, avanza **unos 220 px** (casi media pantalla de alto),
     **borrando** lo que toca: daño muy alto.
   - Deja un surco morado en el suelo que se apaga.

**Números:**
- **Recarga larga:** 25 s. El perfecto da +50 % de daño, la esfera más grande y −5 s de recarga.

**Evolución:** 5 Púrpuras perfectos → **Púrpura al 200 %**:
- La esfera es el doble de grande y el doble de dañina, y avanza más (300 px).
- Al pasar hace temblar la pantalla y deja una zanja morada que daña unos segundos.
- **Recarga de 35 s.** La ventana para el perfecto es más amplia.

**Sellos de la estrella** (máximo 2): **Más ancho** · **Recarga más corta** · **Rebota una vez** en la orilla.

### B6. Ulti: Dominio de 0.2 s → Vacío infinito
**Dominio de 0.2 s** (dominio **abierto**, sin cúpula):
- Goyo cruza los dedos.
- Un parpadeo de toda la pantalla: negro con estrellas y un ojo que se abre y se cierra en un instante.
- Todos los enemigos de la pantalla se quedan **paralizados 5 s** (jefes 2 s), con letras blancas saliéndoles de la
  cabeza. Reciben +50 % de daño.
- Goyo camina **+25 % más rápido** esos 5 s.
- Cuenta como dominio para el choque, pero sin ventaja.

**Fragmentos de los Seis Ojos:**
- Altares con barrera y guardianes, con dibujo de ojo celeste.
- Se reutiliza todo lo de los dedos. El jefe del minuto 10 suelta uno.

**Evolución: Vacío infinito** (cúpula, 10 s). La apertura se parece lo más posible al anime, unos 3 s:
1. Goyo cruza los dedos. **Cinta «EXPANSIÓN DE DOMINIO»**.
2. **Torbellino de colores:** franjas de muchos colores (morado, rosa, celeste, verde, amarillo) pasan rapidísimo
   por toda la pantalla, como un túnel.
3. **Escenas en destello:** imágenes de 1–2 cuadros cada una, como el montaje del anime.
   - un río;
   - una galaxia;
   - estrellas;
   - una ciudad de noche;
   - el agua con luz.
4. **La cúpula** (círculo grande y perfecto): se **mancha de blanco**, como pintura que chorrea y se extiende.
5. **El ojo:** en el centro se abre **un ojo enorme**, celeste con brillo.
6. Se queda el interior: **espacio negro con estrellas y ríos de luz**. Sale la cinta **«VACÍO INFINITO»**.

**Mientras dura:**
- Todos los enemigos dentro quedan **congelados los 10 s**. A los jefes los congela 5 s y luego van muy lentos.
  - En el anime, el que cae ahí queda inmóvil por completo; por eso congela tanto.
- Les entran **garabatos y letras blancas a la cabeza**: la información infinita. Reciben daño constante.
- El básico de Goyo dispara el doble de rápido.

**Sellos de la ulti** (máximo 2): **Dura más** · **Más daño a los paralizados** · **Cura un poco al usarla**.

### B7. Teletransporte (aprobado)
- Salta 45 px hacia donde caminas, **invencible** durante el salto, y deja una sombra que se desvanece.
- **2 cargas**; cada una se recarga en 1.2 s.

### B8. Infinito: siempre activo, pero más débil (APROBADO)
- **Freno:**
  - Los enemigos que se acercan a Goyo (unos 24 px) van **muy lentos**, y su golpe también sale muy lento.
  - Frena **como máximo a 5 enemigos a la vez**, los 5 más cercanos. El resto va normal.
  - No los detiene del todo: si te quedas pegado, el golpe llega.
- **Bloqueo:**
  - Cuando un golpe sí llega, el Infinito lo **bloquea**, hasta **3 golpes seguidos**. Cada bloqueo hace una ondita
    transparente y un «tin».
  - Al tercero **se agrieta**: por **8 s** no bloquea y el freno baja a la mitad. Luego vuelve con un brillo.
  - Un golpe muy fuerte de jefe (el Meteorito) lo agrieta de una vez.
- El jugador bueno lo administra alejándose a tiempo. El que no, gasta los 3 bloqueos.
- Carta propia: **Infinito más fuerte** (se agrieta solo 5 s; se toma hasta 2 veces).
- Se vuelve a ajustar cuando lleguen las habilidades grandes.

### B9. Movimientos que salen solos (se ganan de los jefes jugando con Goyo; 2 lugares)
**Respuesta a tu duda:** con 2 movimientos quedaba corto, así que propongo 4. Así siempre hay algo nuevo que ganar.
- **Golpe relámpago:**
  - Cada 6 s se teletransporta junto al élite o enemigo más fuerte, le da un golpe de 60 y vuelve.
  - Sellos: **Pega 2 veces** · **Aturde 1 s**.
- **Patada del Infinito:**
  - Cuando lo rodean 6 o más enemigos, suelta una ráfaga de golpes y patadas alrededor.
  - Sellos: **Más grande** · **Avienta más lejos**.
- **Azul máximo:**
  - Cada 12 s, un **Azul gigante** que jala a media pantalla hacia un punto 1.5 s.
  - Sellos: **Más grande** · **Daña más**.
- **Técnica inversa:**
  - Goyo se cura solo: 1 de vida cada 3 s si nadie le pega, con un brillito.
  - Sellos: **Cura más** · **Cura aunque te peguen** (la mitad).

### B10. Lo demás
- **Pantalla de elegir personaje** al empezar: retratos de **Itadori** y **Goyo**. Goyo viene desbloqueado.
- Las cartas de números, la tienda y las monedas son las mismas para los dos.

---

## C. Arreglos chicos que entran en la tanda
1. El aviso «Hay 3 dedos de Sukuna» tapa las cartas al empezar.
2. La flecha del altar se dibuja encima de la ayuda del Black Flash.
3. Probar el Black Flash en el Fold, con control y con la tecla E.

## D. Orden de trabajo y costo
**Paso 0. Muestras de arte** (~40 min, ~400 mil tokens):
- Goyo y Yogo dentro del juego.
- **Un retrato del choque** (Goyo con la mano levantada), para que apruebes el estilo de los retratos.
- Sigo trabajando sin esperar. Si corriges algo, lo ajusto.

**Tanda 1. Yogo y el choque de dominios** (~4 h, ~3.2 millones):
- Yogo completo, con el Meteorito gigante y el Ataúd del Volcán.
- El choque de dominios con los retratos de Sukuna y Yogo.
- El botín y los arreglos chicos.

**Tanda 2. Goyo** (~5 h, ~4 millones):
- La pantalla de elegir personaje y Goyo con todas sus piezas.
- La apertura del Vacío infinito y el retrato de Goyo en el choque.
- Los 4 movimientos.

**Total: ~9–10 h y ~7.5 millones de tokens.** Pasa el aviso de 1 hora y de 1 millón.
Se publica al final de cada tanda, con capturas en `assets/demos/goyo-yogo/` y el enlace.
**Pendiente del dueño:** la canción del choque de dominios. Cuando la mande, se guarda como
`sonidos/choque-dominios.mp3`; el juego ya la busca ahí.
