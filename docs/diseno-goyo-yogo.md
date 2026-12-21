# Goyo (jugable) y Yogo (jefe del minuto 10) — PLAN DE DISEÑO (falta el «sí» del dueño)

Bocetos del dueño: `assets/referencia/goyo-boceto.png` y `assets/referencia/yogo-boceto.png`.
Se redibujan en el estilo del juego (`docs/estilo.md`, paleta de `assets/referencia/paleta.json`).
Todos los números son para empezar: se ajustan después de jugar.

---

## A. YOGO — maldición de grado especial (jefe del minuto 10)

### A1. Cómo se ve
- Cabeza de **volcán**: cráter con lava naranja-roja que burbujea y echa humo y chispas.
- Cara gris clara con **un solo ojo** naranja-amarillo y dientes grandes.
- Túnica verde olivo, pantalón oscuro, pies descalzos. Brasas de lava en las manos.
- Tamaño: casi el doble que el héroe, para que se lea como jefe.
- Animaciones: caminar, preparar ataque (el cráter brilla más), lanzar, rugir (el volcán escupe lava), recibir
  golpe (parpadeo blanco) y morir (la cabeza explota en brasas).

### A2. Entrada
- Al llegar a 10:00 salen la mitad de enemigos normales y aparece el aviso **«¡Algo caliente se acerca…!»**.
- El suelo se agrieta con luz naranja y Yogo sale de un charco de lava. Cinta con letras grandes **«YOGO»**, en el
  mismo estilo que la cinta del Santuario.
- Barra de vida del jefe arriba: **«Yogo · maldición de grado especial»** (se reutiliza la del jefe de prueba).

### A3. Ataques normales (siempre con aviso claro antes; nada pega sin avisar)
| Ataque | Aviso | Qué hace |
|---|---|---|
| **Insectos de lava** | El cráter suelta 4 bichitos de fuego | Te persiguen despacio y explotan al tocarte. Se pueden matar a golpes |
| **Chorro de lava** | Raya roja en el suelo, 0.8 s | Sale un chorro de lava en línea recta por esa raya |
| **Erupciones** | 3 círculos naranjas cerca de ti, 1 s | Revientan y dejan suelo ardiendo 3 s (quema si lo pisas) |
| **Llamarada** | Yogo se agacha y el cráter brilla | Cono de fuego delante de él. Castiga quedarse pegado |

### A4. Supremo: **Meteorito**
- Sale al bajarle a **66 %** y otra vez al **33 %** de vida.
- Yogo salta hacia atrás y levanta el brazo. El cielo se oscurece y arriba aparece un sol pequeño que crece.
- En el suelo, una **sombra grande** (círculo de unos 70 px) te sigue 2 s y luego se queda fija 1 s: ahí cae.
- Para salvarte: **salir del círculo** o **esquivar justo** cuando cae.
- Si te pega, quita mucho (45 de 100) y deja un cráter de lava que quema 5 s.
- La pantalla tiembla, sale un destello y se oye un golpe fuerte.

### A5. Expansión de dominio: **Ataúd del Volcán**
- Sale una vez, al **50 %** de vida. Yogo junta las manos y aparece la cinta **«EXPANSIÓN DE DOMINIO»**.
- Un **círculo grande y perfecto** cubre la pantalla (como la cúpula del Santuario): adentro hay un volcán por dentro,
  rojo oscuro y con lava en las orillas.
- Dura 8 s. El suelo quema poquito a poquito, salvo encima de **3 rocas frías** que aparecen y se van hundiendo
  (hay que saltar de una a otra). Los volcanes de la orilla escupen bolas de lava con su sombra de aviso.
- **Choque de dominios** (lo que estaba en la lista aprobada): si en ese momento tienes tu dominio listo (Santuario
  de Itadori, o el dominio de Goyo), aparece **«¡CHOQUE DE DOMINIOS!»**:
  - En medio sale una barra que jalan los dos. **Aprieta el botón de ulti lo más rápido que puedas** durante 3 s
    (fácil para el sobrino).
  - Si ganas: el dominio de Yogo se rompe como vidrio, queda **aturdido 4 s** y recibe **+50 % de daño**.
  - Si pierdes: gastas la ulti y sigues dentro de su dominio.
  - Con el dominio ya evolucionado (Santuario o Vacío infinito) la barra arranca a tu favor.
- Si no tienes dominio, sobrevives con las rocas frías. Goyo, gracias al **Infinito**, recibe la mitad de la quemada
  (como en el anime, que camina tranquilo por ese dominio).

### A6. Fase furiosa
- Al bajar de **33 %**: se mueve y ataca 30 % más rápido y los insectos salen de 6 en 6.

### A7. Lo que suelta (como en el diseño aprobado)
- **Seguro:** la pieza de evolución de la ulti (dedo de Sukuna si juegas Itadori; fragmento de los Seis Ojos si
  juegas Goyo, ver B5) y una bolsa grande de monedas.
- **20 %:** un movimiento que no tengas, con el seguro de mala suerte de siempre.
- Al morir: la cabeza revienta en brasas y sale el letrero **«¡YOGO EXORCIZADO!»**.

---

## B. GOYO — el más fuerte (personaje jugable)

### B1. Cómo se ve
- Alto y delgado. Cabello blanco en picos.
- Una **banda negra** que le tapa los ojos, con las puntas ondeando atrás (no el antifaz del boceto).
- Uniforme azul marino oscuro de cuello alto. Piel clara.
- Postura de reposo: **las manos en los bolsillos**, su pose más famosa.
- Al lanzar técnicas: apunta con dos dedos (Rojo y Azul) o cruza los dedos (dominio). Chispas celestes en las manos,
  como en el boceto.
- Animaciones: reposo con las manos en los bolsillos, caminar, apuntar, cargar Púrpura (rojo en una mano, azul en
  la otra), teletransporte (se borra en rayitas y aparece) y dominio (cruza los dedos).

### B2. Cómo se juega (la idea)
- Itadori pega de cerca. **Goyo pega de lejos** y casi no lo tocan: junta enemigos, los revienta y se teletransporta.
- Es el «difícil de tocar»: tiene menos vida (**80**), pero tiene el Infinito.

### B3. Piezas de Goyo
| Pieza | Goyo | Cómo evoluciona |
|---|---|---|
| Básico (solo) | **Azul y Rojo** en combo | 5 mejoras → **Azul reverso y Rojo reverso** (Goyo joven) |
| Estrella (botón) | **Púrpura** (con carga a tiempo) | 5 Púrpuras perfectos → **Púrpura al 200 %** |
| Ulti (botón) | **Dominio de 0.2 segundos** | 3 fragmentos de los Seis Ojos → **Vacío infinito** |
| Esquivar (botón) | **Teletransporte** (2 cargas) | — |
| Rasgo (siempre activo) | **Infinito** | Se mejora con cartas |
| Movimientos (solos, hasta 2) | Golpe relámpago y Patada del Infinito (se ganan de los jefes) | — |

### B4. Básico: Azul y Rojo (automático)
- **Azul:** cada 1.6 s lanza una bolita azul al grupo más grande cercano (hasta 110 px). Se queda ahí 0.8 s,
  **jalando** a los enemigos hacia el centro y haciéndoles daño poquito a poco.
- **Rojo:** medio segundo después dispara un punto rojo a ese mismo montón: **explota y los avienta** lejos con
  daño fuerte. Junta y revienta, sin que tengas que pensar en nada.
- Las 5 mejoras (cartas de básico): más daño · el Azul jala más fuerte · el Rojo explota más grande · más seguido
  · 2 montones a la vez.
- **Evolución: técnicas reversas (Goyo joven)**:
  - **Azul reverso:** la bolita azul viaja en línea arrastrando a todos los que toca.
  - **Rojo reverso:** sale como un rayo rojo que atraviesa y revienta al final, aventando todo en línea.
  - El cuerpo de Goyo brilla un momento con la animación de luz de «EVOLUCIÓN», igual que con Itadori.

### B5. Estrella: Púrpura → Púrpura al 200 %
- Dispara hacia **donde caminas** (si estás quieto, hacia el enemigo más cercano). Esa es la puntería: muy fácil.
- **Toque rápido:** Púrpura normal. Junta rojo y azul (0.4 s) y sale una esfera morada que cruza toda la pantalla
  **borrando** lo que toca. Recarga 12 s.
- **Púrpura perfecto (habilidad de tiempo, como el Black Flash):** mantén el botón. El rojo y el azul giran y se van
  acercando; **suelta justo cuando se tocan**.
  - Si aciertas: +50 % de daño, esfera más grande y recarga más corta.
  - Si sueltas antes: sale débil. Si te pasas: sale normal sola.
  - El momento se ve en la animación, pero sin círculos ni marcas de ayuda.
- **Evolución:** 5 Púrpuras perfectos → **Púrpura al 200 %**. La esfera es el doble de ancha, deja una zanja morada
  que hace daño unos segundos, y la ventana para el perfecto es más amplia.
- Sellos de la estrella (máximo 2): **Más ancho** · **Recarga más corta** · **Rebota una vez** en la orilla de la
  pantalla.

### B6. Ulti: Dominio de 0.2 s → Vacío infinito
- **Dominio de 0.2 s** (la barra de ulti se llena igual que con Itadori):
  - Goyo cruza los dedos. La pantalla destella en negro con estrellas solo un instante (0.2 s).
  - Todos los enemigos de la pantalla se quedan **paralizados 3 s** (jefes 1 s) y reciben +50 % de daño.
  - Cuenta como dominio para el choque de dominios contra Yogo.
- **Fragmentos de los Seis Ojos** (la pieza de evolución): se consiguen igual que los dedos de Itadori.
  - Hay altares con barrera y guardianes, pero con otro dibujo: un ojo celeste.
  - El jefe del minuto 10 suelta uno.
  - Al juntar 3 se evoluciona. Se reutiliza todo lo que ya existe de los dedos.
- **Evolución: Vacío infinito** (8 s):
  - Cinemática corta con la cinta **«VACÍO INFINITO»**.
  - Un círculo grande y perfecto: adentro está el espacio, con estrellas y ríos de luz.
  - Todos los enemigos de adentro quedan congelados todo el tiempo y reciben daño constante.
  - El básico de Goyo dispara el doble de rápido.
- Sellos de la ulti (máximo 2): **Dura más** · **Más daño a los paralizados** · **Cura un poco al usarla**.

### B7. Teletransporte (su esquivar)
- Salta 45 px hacia donde caminas, **invencible** durante el salto. Deja una sombra suya que se desvanece.
- Tiene **2 cargas**; cada una se recarga en 1.2 s. Así «se teletransporta mucho», como pediste.

### B8. Infinito (rasgo, siempre activo)
- Los enemigos que se acercan a menos de 14 px **se frenan casi hasta detenerse**: «nunca llegan».
- Cada 6 s **bloquea un golpe completo**. Se ve una ondita transparente y suena un «tin».
- Cuando está listo se ve un brillo muy leve alrededor de Goyo.
- Carta propia: **Infinito más fuerte** (bloquea cada 4.5 s; hasta 2 veces).

### B9. Movimientos que salen solos (se ganan de los jefes jugando con Goyo)
- **Golpe relámpago:** cada 6 s se teletransporta junto al élite o enemigo más fuerte, le da un golpe de 60 y vuelve.
  - Sellos: **Pega 2 veces** · **Aturde 1 s**.
- **Patada del Infinito:** cuando lo rodean 6 o más enemigos, suelta una ráfaga de golpes y patadas alrededor
  (Goyo también pelea cuerpo a cuerpo).
  - Sellos: **Más grande** · **Avienta más lejos**.

### B10. Lo demás
- **Pantalla de elegir personaje** al empezar: dos retratos grandes, **Itadori** y **Goyo**. Goyo viene
  desbloqueado desde el principio.
- Las cartas de números, la tienda y las monedas son las mismas para los dos.
- La flecha de los altares y los avisos cambian de texto según el personaje.

---

## C. Arreglos chicos que entran en la tanda
1. El aviso «Hay 3 dedos de Sukuna» tapa las cartas al empezar.
2. La flecha del altar se dibuja encima de la ayuda del Black Flash.
3. Probar el Black Flash en el Fold, con control y con la tecla E.

## D. Orden de trabajo y costo
**Paso 0. Muestras de arte** (~20 min, ~250 mil tokens):
- Dibujo a Goyo y a Yogo quietos dentro del juego y te mando la captura.
- Sigo trabajando sin esperar. Si corriges algo, lo ajusto al final.

**Tanda 1. Yogo** (~3 h, ~2.5 millones):
- Sprite con todas sus animaciones, la entrada y los 4 ataques con aviso.
- El Meteorito, el Ataúd del Volcán y el choque de dominios con el Santuario.
- La fase furiosa, el botín y los arreglos chicos.

**Tanda 2. Goyo** (~4.5 h, ~3.5 millones):
- La pantalla de elegir personaje y su sprite con animaciones.
- Azul/Rojo y sus reversos, el Púrpura (perfecto y al 200 %), el teletransporte y el Infinito.
- El dominio de 0.2 s, los fragmentos y altares de ojo, el Vacío infinito, los 2 movimientos, sellos y cartas.
- El choque de dominios con Goyo.

**Total de la tanda gigante: ~8 h y ~6 millones de tokens.** Pasa el aviso de 1 hora y de 1 millón.
Al final de cada tanda se publica, con capturas en `assets/demos/goyo-yogo/` y el enlace del juego.
