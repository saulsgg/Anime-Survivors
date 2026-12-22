# Biblia de estilo — Anime Survivors

Todo dibujo del juego se hace y se califica contra este documento. Si algo no está aquí, se decide con el dueño y se agrega.
Herramientas: `herramientas/revisar_pixel.py` (revisión automática) y ayudante `revisor-pixel`.
Las skills de pixel art ya no se usan (decisión del dueño).

**Estilo elegido por el dueño: detallado, como sus propios dibujos.** El estilo «plano y chico» se probó y quedó
**descartado** (todo se veía soso y los enemigos todos iguales). La vara de calidad son los dibujos que él aporta en
`assets/aportes/` (héroe, enemigos, mapa): luces y sombras, cada personaje con sus propios colores, mapa con mucho detalle.
Los personajes mantienen la **complexión del personaje en que se basan** (delgados si son delgados): nunca anchos ni gordos.
Si una regla de este documento hace que algo se vea más plano o más pobre que sus dibujos, manda el dibujo del dueño.

## 0. El modelo: Goyo nuevo (aprobado por el dueño)

**Todo personaje nuevo o rehecho se hace como este Goyo.** Los que siguen con el estilo de antes (Itadori, enemigos) se
quedan como están hasta que el dueño pida rehacerlos. Verlo: `juego/arte/goyo-m-*.png` y `assets/demos/goyo-movimientos/`.
Se dibuja con `herramientas/goyo_nuevo/` (`motor.py` arma el cuerpo, `goyo.py` los movimientos, `poderes*.py` los poderes).

- **Medida:** 38 px de alto, delgado; cuadro de 72×62 con los pies siempre en (34, 57). Cabeza grande con el pelo como
  silueta propia, torso corto, piernas largas.
- **Contorno** oscuro casi negro (`#0b0a18`) de 1 px por fuera. Por dentro, solo donde separa partes: un brazo no se
  corta con una raya negra y dos manos juntas no dejan un hueco negro.
- **Ropa** en 3–4 tonos del mismo azul (`#1b2150`, `#27307a`, `#4257c0`, `#5f78e0`): el brazo y la pierna de atrás van más oscuros.
- **Pelo** blanco con sombras lila (`#d6defa`, `#9aa6e4`) en mechones, no a puntos. **Piel** en 2 tonos.
- **Luz del poder:** al lanzar, la orilla de ropa, pelo y piel se tiñe del color del poder (azul, rojo o morado) del lado de donde viene.
- **Manos** chicas, de unos 3×3 px, pegadas a la manga y alineadas con el brazo. Una seña con más detalle va en la foto, no en el chico.
- **Brazos** rectos o con un codo claro; nunca un brazo en alto con la palma abierta (se lee como otra cosa).
- **Personalidad:** Goyo camina siempre con las dos manos en las bolsas. Cada personaje tiene su gesto propio.
- **De espaldas** se dibuja aparte (nuca, costura, suelas): no se reusa el de frente.
- **Poderes:** bolas con centro blanco, 4–5 tonos en escalón y brazos en espiral que giran en 12 cuadros. Nacen de la
  mano real y no se ve la mano haciendo la seña sin su poder. Su tamaño cuadra con lo que de verdad golpean.
- **Fotos** (retratos de 96×108): cara pareja, sonrisa confiada, dedos cortos con el mismo contorno.

## 1. Pantalla y escala

- Medida base del juego: **270 de ancho × 480 de alto** (vertical). En el Fold abierto y en PC se ve más mapa a los lados; el tamaño de pixel no cambia.
- **Siempre escala entera** (×2, ×3, ×4…) con **vecino más cercano**. Nunca 1,5 o 2,5. Lo que sobre se rellena con borde.
- **Un solo tamaño de pixel** en todo: personajes, suelo, ataques, interfaz y letras. Nada se dibuja chico para luego agrandarlo ×2.
- **No se gira** pixel art por código (solo de 90 en 90). Si algo gira (un proyectil), se dibujan sus direcciones aparte (8 o 16).
- Posiciones en pantalla redondeadas a pixel entero, siempre igual, para que nada tiemble.

## 2. Tamaños (en pixeles del juego, cuadro completo)

Todo va a la escala de los dibujos del dueño (una celda de su dibujo = un pixel del juego). Son guías, no cajas rígidas:
la complexión del personaje manda.

| Tipo | Cuadro | Notas |
| --- | --- | --- |
| Héroe / personaje nuevo | **38 de alto** en cuadro de 72×62 | Como Goyo (sección 0). Itadori sigue en 28 hasta rehacerlo. |
| Enemigo común | cerca de **20×20** (flaco: 18×26) | El tamaño del dibujo del dueño. |
| Enemigo fuerte | cerca de **26×18** o más | |
| Mini jefe / jefe | **32×32** a **64×64** | |
| Proyectil / ataque | **8×8** chico, **16×16** grande | Ataques de área: en cuadros de 16. |
| Objetos (experiencia, monedas) | **5×5** a **8×8** | Cofre y objetos grandes 16×16. |
| Suelo | Piezas redibujadas a partir del mapa del dueño: acera 116×116, tramo de calle 140×116, cruce 140×140 | Ver sección 4b. |
| Letras de interfaz | Letra de pixel **3×5** (chica) y **5×7** (grande), con contorno de 1 px | |

## 3. Colores

- La paleta **ya no es cerrada**. `assets/referencia/paleta.json` es la base y se le **agregan los colores de los dibujos
  y del mapa del dueño**. Cada personaje y enemigo lleva **sus propios colores**; no se fuerza a nadie a un morado común.
- **Luces y sombras**: 2–3 tonos por parte (base, sombra y, donde ayude, luz), como en los dibujos del dueño.
- **Personajes y objetos: sin transparencias a medias ni desenfoques.** Cada pixel es opaco o transparente.
  El mapa tampoco lleva degradados suaves: donde hace falta transición se usa tramado de cuadritos.
- Significado de color en los **efectos** (no en los personajes): rojo vivo = peligro, oro = recompensa,
  azul claro y blanco = ataques del héroe.

## 4. Contorno, luz y que se vean

- Contorno oscuro de 1 px en héroe, enemigos y objetos, como en los dibujos del dueño.
- Luz de arriba, sombra abajo; sin exagerar el volumen (que no parezca 3D) y sin sombreado de almohada.
- **Enemigos oscuros sobre mapa oscuro**: se aclaran un poco o llevan un borde claro fino. Es el único cambio permitido
  a los dibujos del dueño, y solo lo necesario para que no se pierdan.
- Sombra en el suelo: mancha oscura pequeña bajo los pies.
- Voltear a izquierda o derecha es espejo.

## 4b. Mapa

- Base: la imagen del dueño (`assets/aportes/mapa-shibuya-referencia.webp`, cruce de Shibuya destruido). Debe verse
  **como su imagen**, pero **no se pega la imagen**: se **redibuja pixel por pixel** al tamaño del pixel del juego.
- Lo dibuja `herramientas/mapa_piezas.py` y sale a una sola hoja, `juego/arte/suelo.png` (1120×372):
  **8 aceras** de 116×116 (bordillo, losas de 20 px, guía táctil en L como la del dueño, losas rotas),
  **8 tramos de calle** de 140×116 (6 con paso de cebra, 2 con rayas de carril) y **8 cruces** de 140×140.
- **Sin fin**: el juego arma la ciudad con esas piezas en una cuadrícula de 256 px (acera 116 + calle 140) y a cada
  lugar le toca siempre la misma pieza y el mismo giro o espejo, para que no se note la repetición.
- Como el juego gira y voltea las piezas, **ninguna pieza lleva luz de un lado ni sombras caídas**.
- Reglas del dibujo: asfalto y losas de color plano con pocas marcas puestas a propósito (nada de grano tipo
  «nieve de tele»); rayas planas con mordidas y desgaste desde el borde; grietas de 2 px que se adelgazan, con brillo
  rosa solo en una o dos grandes; charcos chicos y apagados (rosa o azul) en pocas piezas; parches, coladeras y rejillas.
- Sus colores (44) están en la lista `mapa_shibuya` de `assets/referencia/paleta.json`.
- Sin animación. Opcional más adelante: parpadeo de 2 dibujos en charcos.

## 5. Silueta y lectura

- **Prueba de silueta**: rellena el dibujo de un solo color a tamaño real de celular. Debe reconocerse qué es y hacia dónde mira. Si no, se simplifica.
- Cada personaje tiene **un rasgo que solo él tiene** (pelo, arma, prenda) y que se lee en la silueta.
- Nada debe parecer otra cosa (lecciones de Pactaria: cigarro que parecía nariz, cuchillo que parecía sartén). Si algo se confunde, se separa con contorno o se cambia la silueta.

## 6. Lectura en la horda (lo más importante del juego)

Orden de contraste, del que más resalta al que menos:

1. **Héroe**: el contraste más alto (contorno oscuro + colores cálidos saturados).
2. **Peligros** (ataques enemigos, avisos): rojo, siempre.
3. **Ataques del héroe**: blanco y azul claro, brillantes.
4. **Recompensas** (experiencia): oro, chicas, con brillo.
5. **Enemigos**: sus propios colores, con contorno; nunca más brillantes que el héroe.
6. **Mapa**: detallado pero más apagado que todo lo que se mueve encima.

Pruebas obligatorias sobre una captura con muchos enemigos:
- **Prueba en grises**: en escala de grises se siguen distinguiendo el héroe, los ataques y los peligros.
- **Prueba del segundo**: en una captura con 60+ enemigos se encuentra al héroe en menos de un segundo.

## 7. Animación

Con más detalle cada dibujo cuesta más, así que se anima con pocos cuadros y se reutiliza (espejo, mover brazos y piernas).
Los poderes son **efectos aparte**, pero el personaje sí hace un gesto propio para cada uno (como Goyo).
La tabla vale para los personajes de antes y los enemigos; los nuevos llevan los cuadros de Goyo: quieto 6 (170 ms), caminar 8,
poder 5–6 (80–130 ms), teletransporte 7 (45 ms), más quieto y caminar de espaldas.

| Animación | Dibujos | Tiempo por cuadro | Clave |
| --- | --- | --- | --- |
| Quieto | 1–2 | 400 ms | |
| Caminar (héroe) | 4 de frente + 4 de lado | ~170 ms (un paso cada 9 px caminados) | Tranquilo, nada exagerado: el cuerpo baja 1 px al pisar; el pie que avanza se levanta 2 px; los brazos casi quietos. De lado da zancadas (piernas abiertas y juntas) hacia donde va; hacia arriba o abajo alterna pies. El héroe no lleva borde claro por fuera: su ropa lleva un filo azul apagado `#46507a` (del cuello para abajo). |
| Caminar (enemigo) | 2 | 150–200 ms | |
| Golpe recibido | 1 | 60–100 ms | Destello blanco y retroceso de 1–2 px. |
| Muerte | 2–3 | 80–120 ms | |
| Ataque / poder | 2–4 (efecto aparte) | preparación 100 ms, golpe 50 ms | El golpe es el cuadro más rápido. |
| Golpes del héroe | 4 poses (solo brazos) × sus 10 piernas | pose 120–180 ms; efecto 40–50 ms por cuadro | Solo se mueven los brazos; el empujón del cuerpo (1–3 px) lo da el juego. Efectos en blanco y los azules del héroe (`#b8f4ff`, `#5ac8f0`, `#2e6ad8`, `#1c3a78`), blanco puro solo en el primer cuadro. La media luna se dibuja en sus 8 direcciones (no se gira). Los impactos son estallidos desiguales: nada de anillos con punto al centro (parecen mira u ojo). Estelas y desvanecidos: tramado, nunca a medias transparencias. |

## 8. Proceso por dibujo

1. **Partir del dibujo del dueño** si existe; si no, del modelo de la sección 0. Silueta primero a tamaño real.
2. **Colores propios, luces y sombras** y contorno, al nivel de detalle de sus dibujos.
3. **Complexión y rasgos** del personaje en que se basa.
4. Correr `python3 herramientas/revisar_pixel.py dibujo.png --vistas vistas.png` y mirar **tamaño real de celular y ×4**, silueta y grises.
5. **Una ronda** con el ayudante `revisor-pixel`. Corregir lo que marque **antes de mostrar**. Si la misma pieza falla tres veces, se corrige a mano y se avisa.
6. Mostrar al dueño (máximo 2 opciones, imágenes fijas, en `assets/demos/`).
7. Lo aprobado entra a la **hoja de referencia** `assets/referencia/hoja-referencia.png`. Todo lo nuevo debe verse del mismo juego que esa hoja.

Antes de dibujar algo grande o nuevo, **confirmar la idea con el dueño** (lección de Pactaria: un dibujo completo hecho sobre un malentendido se tira).

## 9. Lista de calificación (la usa el revisor)

| Punto | Puntos |
| --- | --- |
| Se parece al dibujo del dueño / al personaje (colores, rasgos, complexión delgada) y al modelo de la sección 0 | 20 |
| Nivel de detalle: luces y sombras como en sus dibujos, nada soso ni plano | 15 |
| Tamaño de pixel único y escala entera | 10 |
| Silueta y lectura (nada parece otra cosa) | 15 |
| Lectura en la horda (el héroe resalta, los enemigos no se pierden en el mapa) | 20 |
| Animación clara (en imagen fija: pose clara) | 10 |
| Todo se ve del mismo juego (personajes, enemigos y mapa) | 10 |

Aprueba con **80 o más y sin fallas graves**. Fallas graves (no pasa aunque tenga buen puntaje): personaje ancho o gordo
que no respeta la complexión, dibujo plano o soso, enemigos todos del mismo color, mezcla de tamaños de pixel,
transparencia a medias en personajes, enemigo que se pierde en el mapa, héroe que no resalta en la horda.
