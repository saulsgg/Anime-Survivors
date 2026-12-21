# Anime Survivors: todo el proyecto en un documento

Escrito el 21 de diciembre de 2026, con la versión 52 del juego publicada.

Sirve para que una persona que no conoce el proyecto lo entienda completo y pueda opinar o seguir trabajando en él. Las partes 1 a 8 no necesitan conocimientos técnicos. La parte 9 es para quien vaya a programar.

**Juego:** https://saulsgg.github.io/Anime-Survivors/ (se abre en el navegador del celular o de la computadora)

## 1. Resumen

- **Qué es:** un juego del tipo *Vampire Survivors*, en pixel art retro, con personajes inspirados en *Jujutsu Kaisen*. Te mueves, el personaje pega solo, llegan cada vez más monstruos y tienes que aguantar 20 minutos.
- **Para quién:** es un pasatiempo personal del dueño y su sobrino.
- **Dónde se juega:** primero en celular vertical, incluido el Fold abierto y cerrado. También en computadora, con teclado o control. Se puede instalar como aplicación y jugar en pantalla completa.
- **Cómo va:** ya se puede jugar. Tiene 2 personajes, 1 jefe grande, 4 monstruos, un mapa, cartas de mejora, objetos, tienda, música y sonidos.
- **Qué está en discusión:** Goyo, el segundo personaje. Al dueño no le gustó cómo se ve ni cómo se juega, y hay que rehacerlo (parte 6).

![Título, partida, cartas de mejora y tienda](traspaso/1-pantallas.png)

## 2. Cómo se juega

| Acción | Celular | Teclado | Control |
|---|---|---|---|
| Moverse | Arrastrar el dedo en cualquier parte | Flechas o WASD | Palanca |
| Esquivar | Botón de flechas | Espacio o Shift | A |
| Habilidad estrella | Botón de arriba | E | B |
| Ulti | Botón redondo grande | Q | Y |
| Pausa | Botón de arriba a la derecha | Esc o P | Start |

Todo lo demás es automático. El ciclo de una partida es este:

1. Matas monstruos y recoges sus gemas para subir de nivel.
2. En cada nivel eliges 1 de 3 cartas. La primera viene marcada como «Recomendada». Hay una opción para que se elijan solas.
3. Matar llena el medidor de la ulti. Al llenarse, la activas.
4. Desde el minuto 2 sale un monstruo élite cada minuto, con contorno dorado y 10 veces más vida. Siempre suelta un objeto.
5. Por el mapa hay 3 altares con guardianes. Cada uno da una pieza, y con 3 piezas la ulti evoluciona.
6. En el minuto 10 aparece Yogo, el jefe.
7. Si llegas vivo al minuto 20, ganas.
8. Las monedas ganadas se gastan en mejoras permanentes en la tienda.

## 3. Lo que tiene el juego hoy

### 3.1 Itadori (aprobado por el dueño)

Pelea cuerpo a cuerpo. Vida 100.

- **Básico:** dos puñetazos de 12 de daño, un remate de 24 y la Patada Manji, que golpea alrededor. Tiene 5 niveles y evoluciona a *Puños de energía maldita*: fuego azul, 50 % más de daño y quemadura.
- **Estrella, Puño divergente:** pega 25 y luego otros 40 con retraso. Se recarga en 4 s.
  - Si vuelves a tocar justo en el momento del impacto, sale un **Black Flash** de 180 de daño. No hay señal en pantalla: es puro ritmo.
  - Si lo mantienes presionado, el Black Flash es suerte: 1 de cada 8.
  - Con 5 Black Flash se vuelve «dominado», con más margen para acertar.
  - Encadenarlos da la racha «En la zona», hasta x6, con el doble de daño.
- **Ulti, Forma Sukuna:** 15 s. Recibe la mitad del daño, corre más y usa solo zarpazos, Desmantelar, Partir, Flecha de fuego y Red de cortes. Cada muerte alarga la forma un poco, hasta 5 s más.
- **Evolución, Santuario:** con 3 dedos de Sukuna, dentro de la forma puedes abrir el dominio una vez. Es un domo rojo enorme que corta todo durante 12 s. La primera vez se ve la escena completa; después solo la voz y el domo.
- **Movimientos extra (2 espacios):** Sangre perforante y Agarre. Los sueltan los jefes y se quedan para siempre.

### 3.2 Goyo (está en el juego, hay que rehacerlo)

Pelea a distancia. Vida 80. Así funciona **hoy**, antes de las correcciones:

- **Básico:** lanza Azul (jala) y Rojo (explota) cada 1.6 s. Evoluciona a los «reversos», versiones más fuertes.
- **Estrella, Púrpura:** se mantiene para cargar y se suelta. 400 de daño y 25 s de recarga. Soltarla en el instante exacto cuenta como perfecta; con 5 perfectas pasa a Púrpura al 200 %.
- **Esquivar:** teletransporte de 45 píxeles, con 2 cargas.
- **Rasgo, Infinito:** frena a los 5 enemigos más cercanos y bloquea 3 golpes antes de agrietarse.
- **Ulti:** Dominio de 0.2 s, que paraliza a todos 5 s. Con 3 fragmentos de los Seis Ojos evoluciona a **Vacío infinito**, de 10 s.
- **Movimientos extra:** Golpe relámpago, Patada del Infinito, Azul máximo y Técnica inversa (cura).

### 3.3 Yogo, el jefe del minuto 10

- Vida 5000. Ataca con insectos de lava, chorro de fuego, erupciones y llamarada.
- Al 66 % y al 33 % de vida lanza un meteorito gigante. Al 50 % abre su dominio, el Ataúd del Volcán, y te salvas en 3 rocas frías.
- Debajo del 33 % se pone furioso. Al morir se parte y sale «¡YOGO EXORCIZADO!».
- Suelta 250 monedas, una pieza para evolucionar la ulti y puede dar un movimiento extra.

**Choque de dominios:** si tu dominio y el de Yogo coinciden, la pantalla se parte en dos y hay que apretar la ulti lo más rápido posible durante 4 s. Ganar requiere unos 6 o 7 toques por segundo. Si ganas, Yogo queda aturdido; si pierdes, se rompe tu dominio; si empatan, se rompen los dos.

El dueño **todavía no ha probado** a Yogo ni el choque, así que no hay que cambiarlos hasta que opine.

![Forma Sukuna, Santuario, Yogo y choque de dominios](traspaso/2-peleas.png)

### 3.4 Monstruos

| Monstruo | Aparece | Vida | Velocidad | Daño |
|---|---|---|---|---|
| Masa | Desde el inicio | 14 | 20 | 6 |
| Mosca | 20 s | 8 | 37 | 5 |
| Flaco | 50 s | 26 | 27 | 9 |
| Bestia | 1:30 | 80 | 17 | 14 |

Ganan vida con el tiempo y cada vez salen más seguido.

### 3.5 Cartas, objetos y tienda

- **Cartas generales (hasta 5 veces cada una):** Fuerza +20 %, Piernas ligeras +12 % de velocidad, Aguante +40 de vida, Ritmo 12 % menos recarga, Imán +50 %. Además salen las del básico y las mejoras especiales, llamadas «sellos».
- **Cosas que se rompen:** máquina expendedora, bote, cajas y farol. Sueltan estos objetos:
  - *Curan:* onigiri (20 %), bento (50 %) y ramen (toda la vida).
  - *Ayudan:* imán, reloj (congela 6 s), talismán (golpea toda la pantalla) y esfera de energía maldita (llena la ulti).
- **Tienda (permanente):** Fuerza, Vida, Velocidad, Imán, Ulti más rápida, Suerte y Revivir. Se puede devolver todo y recuperar las monedas.

### 3.6 Pantallas y sonido

- Pantallas: título, elegir personaje, equipo, tienda, opciones, pausa, cartas y final.
- «Modo prueba», en el título, sirve para probar cosas sin jugar toda la partida.
- Los efectos y la música de la partida son de Freesound, con licencia libre (lista en `sonidos/CREDITOS.md`). La voz de la expansión y la música del dominio las dio el dueño.

## 4. El arte y los personajes

### 4.1 El tipo de arte

La regla completa está en `docs/estilo.md`. En corto:

- **Pixel art detallado**, como los dibujos del dueño. Se probó un estilo plano y se descartó.
- **Lugar:** cruce de Shibuya de noche, oscuro, para que los personajes resalten.
- **Tamaños:** héroe de unos 16 × 28 píxeles, monstruo común de 20 × 20, jefes de 32 a 64. La pantalla mide 270 × 480 píxeles y se agranda siempre en números enteros.
- **Técnica:** contorno oscuro de 1 píxel, 2 o 3 tonos por parte, luz desde arriba y un filo azul (`#46507a`) en la ropa oscura. No hay transparencias a medias ni dibujos girados por código. Los colores salen de `assets/referencia/paleta.json`.
- **Significado de los colores:** rojo es peligro, dorado es premio, celeste y blanco son ataques del héroe.
- **Animación:** 4 cuadros caminando de frente y 4 de lado; los golpes son rápidos, de 60 a 100 milésimas por cuadro.
- **Calificación:** cada dibujo se califica de 0 a 100 y pasa con 80.

Lo que el dueño ha dejado claro sobre el arte:

- Sus dibujos mandan. Se adaptan al juego quedando muy cerca de su boceto y del anime; no se rehacen a gusto de otro.
- Nada que parezca un muñeco en 3D pequeño.
- Personajes delgados, nunca gordos ni anchos.
- El retrato de un personaje es su mismo muñeco del juego, agrandado.

### 4.2 Cómo hicimos los personajes

El camino es casi siempre el mismo:

1. **El dueño dibuja** al personaje en pixel art, basado en el anime. Es la base de todo.
2. **Se investiga:** cómo se ve en el anime, sus poderes, sus frases y cuadros de sus ataques.
3. **Se adapta al juego:** se pasa a su tamaño real, un cuadrito del dibujo por cada píxel, y se ajustan los colores a la paleta, el contorno y el filo azul de la ropa.
4. **Se anima** a partir de ese muñeco: parado, caminar de frente y de lado, golpes y poses.
5. **Se dibujan los poderes aparte,** como efectos encima del personaje.
6. **Se prueba en el juego,** el dueño lo ve en capturas de celular y da sus correcciones.

![Arriba, los dibujos del dueño. Abajo, cómo quedaron para el juego: Itadori, Goyo (muestra, aún no está puesta), Yogo y el monstruo flaco](traspaso/4-personajes.png)

- **Itadori.** El dueño hizo un primer dibujo. Se intentó redibujarlo desde cero y no le gustó, porque se le inventaron detalles y dejó de parecerse. Entonces mandó un segundo dibujo, con capucha roja, vendas en los puños y botón dorado, y ese es la base del actual. Se le agregó una fila al torso y otra a las piernas para que midiera 18 × 28. Los golpes se hicieron moviendo los brazos del mismo muñeco.
- **Sukuna.** Es el mismo Itadori transformado: se le pintan encima los tatuajes de la cara y las manos y le cambian los ojos. Tiene aura negra con chispas rojas y cortes blancos con filo negro. Sus ataques son los del anime: Desmantelar, Partir, Flecha de fuego y el Santuario.
- **Goyo.** El dueño lo dibujó con pelo blanco en picos, antifaz negro, uniforme azul oscuro y chispas celestes. El que está hoy en el juego se alejó de ese dibujo y no gustó. El nuevo sí parte directamente de él, con el antifaz cambiado por una banda. Para sus poderes se juntaron cuadros del anime de Azul, Rojo, Púrpura y Vacío infinito, en `assets/referencia/goyo-anime/`.
- **Yogo.** La primera versión no gustó: parecía un muñeco 3D. Se rehízo siguiendo de cerca el dibujo del dueño, con un solo ojo, volcán en la cabeza, dientes y ropa verde, al doble de tamaño para que se sienta como jefe.
- **Monstruos.** Masa, mosca, flaco y bestia son los cuatro dibujos del dueño casi tal cual, con sus tamaños y colores. Después se les dio contorno para que no se perdieran en el suelo oscuro.
- **Mapa.** Parte de una imagen de Shibuya que mandó el dueño, redibujada por piezas para que la ciudad no tenga fin.

## 5. Cómo se ha ido haciendo

Todo se hizo entre el 19 y el 21 de diciembre de 2026.

| Etapa | Qué se hizo |
|---|---|
| Inicio | Se eligió el tono, Shibuya de noche, pantalla vertical y el estilo detallado. El dueño dibujó al héroe, 4 monstruos y una referencia del mapa. |
| Primera versión jugable | Mapa, caminar, combo de golpes, esquivar y las primeras habilidades de Itadori. |
| Forma Sukuna | Se corrigió varias veces hasta que el dueño la aprobó en la versión 21. |
| v22 a v25 | Sonidos y música. |
| v26 a v39 | Pantallas, elegir personaje, cartas nuevas, objetos y élites. |
| v40 a v45 | Rediseño completo de Itadori (el que se juega hoy), altares, tienda y pulido. |
| v46 a v49 | Ajustes: domo más grande, puños de fuego azul, Black Flash por ritmo y racha. |
| v50 a v52 | Yogo, choque de dominios, pantalla de elegir y Goyo. |
| Después de v52 | Correcciones del dueño a Goyo y adaptación de su dibujo. Nada de esto está todavía en el juego. |

## 6. Lo que quedó pendiente

### 6.1 El dibujo de Goyo

El dueño dibujó a su propio Goyo y pidió que se adaptara al juego y que el antifaz negro fuera una banda negra. Las dos cosas están hechas como muestra.

![Izquierda: el Goyo que está hoy en el juego. Derecha: el dibujo del dueño adaptado, con banda](traspaso/3-goyo.png)

Falta:

1. El «sí» del dueño a la versión con banda.
2. Meterlo en la partida y en la pantalla de elegir. Quedaron listas dos hojas de prueba, `lista-goyo.png` y `lista-goyo-poses.png`, en `assets/demos/dibujo-adaptado/`. Repiten el dibujo parado; al caminar solo sube y baja.
3. Dibujar, a partir de ese mismo dibujo, el caminado de frente y de lado y las poses: apuntar, lanzar Púrpura, dedos cruzados y teletransporte.
4. Revisarlo y publicarlo como versión 53.

### 6.2 La forma de jugar de Goyo

Lo que dijo el dueño después de jugar y el cambio propuesto. El detalle está en `docs/rehacer-goyo.md`. **La propuesta espera su «sí»; no se ha empezado.**

| Qué no gustó | Propuesta |
|---|---|
| El básico dispara muy rápido y muy lejos, con Azul y Rojo a la vez | Empieza solo con Rojo. Azul se desbloquea en el nivel 3. Dispara cada 1.8 s, que baja a 1.2 s con mejoras, con alcance de 85 en vez de 130 |
| Las evoluciones se ven mal | *Azul máximo:* esfera que gira alrededor y jala enemigos. *Rojo máximo:* proyectil más grande cada 1.6 s. El movimiento de jefe que hoy se llama Azul máximo pasaría a «Azul gigante» |
| Púrpura se apunta mal y llega más allá de la pantalla | Mantener el botón, arrastrar para apuntar y soltar. Sin arrastrar, va al enemigo más cercano. Alcance de unos 600 |
| El teletransporte es demasiado fuerte | 1 sola carga, 2.5 s de recarga, 50 píxeles |
| El dominio de 0.2 s se siente forzado | Escena de 1.5 s: gesto, ojo, túnel de rayos de colores y esfera de luz blanca |
| El Vacío infinito no tiene domo, las líneas siguen al héroe y no se entiende el efecto de «brocha» | Gesto, manchas de tinta negra, túnel de rayos morados y rosas, y un domo que crece como el Santuario, con un hoyo negro de aro brillante fijo en el lugar. 4 s la primera vez y 1.5 s después |

Se haría en 3 entregas: (1) dibujo, básico y teletransporte; (2) evoluciones y Púrpura; (3) dominios.

### 6.3 Cosas por probar o cerrar

- Que el dueño pruebe a Yogo y el choque de dominios.
- Probar en un celular real, en el Fold y con un control de verdad. Hasta ahora se probó con celulares simulados. Falta ver si va fluido cuando hay muchos cortes en pantalla.
- Verificar tres arreglos chicos que en la lista de trabajo siguen sin marcar: el aviso «Hay 3 dedos» tapaba las cartas, la flecha del altar tapaba la ayuda del Black Flash, y la segunda apertura del Santuario debe ser corta.
- Mejorar tres efectos que el revisor dejó como «puede mejorar»: el meteoro, la evolución del Azul y la muerte de Yogo.
- Revisar la dificultad: hay una propuesta pendiente de bajar daño o subir la vida de los monstruos.
- Decidir si se borra «Nara», una heroína original que se dibujó como muestra sin que el dueño la pidiera. No está en el juego. Está en `assets/demos/heroina-original/` y `herramientas/farolera_arte.py`.

### 6.4 Lo que tiene que dar el dueño

- La canción del choque de dominios. Se guarda como `sonidos/choque-dominios.mp3`; mientras no esté, la escena va sin música.
- Música del menú y del jefe.
- Su «sí» o sus cambios a los puntos 6.1 y 6.2.

## 7. Ideas para el futuro

Anotadas, ninguna empezada:

- **Jefe del minuto 20 con su propio dominio.** Hoy ahí no hay jefe: solo ganas.
- **2 o 3 personajes más.** Se mencionaron Tanjiro (cortes de agua y forma de fuego) y Naruto (clones que pelean solos y modo sabio). También hay lugar para personajes propios. En la pantalla de elegir ya hay dos espacios con «?».
- **Más mapas:** Aldea de la Hoja, Shiganshina, Namek y Distrito de los placeres.
- **Dificultades,** por mapa o según cómo juegues.
- **Trajes** como premio de los jefes, y **objetos para equipar** con rareza (cabeza, cuerpo, manos y amuleto).
- **Evolución de los movimientos extra:** por ejemplo, Sangre perforante a Supernova.
- **Modo de 2 jugadores,** con choque de dominios entre ellos.
- **Dominios que se mezclan** cuando haya más personajes.
- **Versión en Roblox:** el dueño no la descarta.

## 8. Reglas del dueño para trabajar

Quien siga con el proyecto debería respetarlas:

1. Hablarle en español y sin tecnicismos. Él no escribe comandos.
2. No empezar a trabajar sin su «sí». Primero el diseño completo por escrito, luego entregas medianas que revisa de una vez.
3. Antes de diseñar un personaje, investigarlo a fondo: wiki, imágenes, videos, poderes y frases.
4. Enseñarle capturas del juego de verdad en celular, no dibujos sueltos. Máximo 2 opciones.
5. Si algo no le gusta dos veces, detenerse y ofrecer 2 o 3 caminos distintos.
6. Decirle cuánto va a tardar y costar cada paso, y avisar antes de algo grande.
7. Mandarle el enlace cuando haya algo nuevo que probar, después de confirmar que ya se publicó.
8. Los sonidos los da él.
9. No poner datos personales en el proyecto ni pedirle claves por el chat.
10. Anotar cada avance en `docs/progreso.md`.

## 9. Parte técnica

### 9.1 Cómo está construido

- JavaScript puro, sin librerías ni compilación. Se dibuja en un lienzo de 270 × 480 y en pantallas anchas se ve más mapa.
- Es una aplicación web instalable: `manifest.webmanifest` y `sw.js`.
- El arte se genera con programas de Python (biblioteca Pillow).
- El progreso se guarda en el propio dispositivo (`localStorage`, claves que empiezan con `as-`). No hay servidor ni cuentas.
- Todo está en el repositorio `saulsgg/Anime-Survivors`, rama `claude/upbeat-rubin-jomo77`. De esa rama sale la página publicada.

| Carpeta | Qué hay |
|---|---|
| `index.html` | La página; carga los archivos en orden |
| `juego/` | El código |
| `juego/arte/` | Dibujos listos para el juego. Se generan, no se editan a mano |
| `herramientas/` | Programas que hacen el arte, capturas y pruebas |
| `assets/aportes/` | Dibujos originales del dueño: héroe, monstruos y mapa |
| `assets/referencia/` | Paleta, bocetos de Goyo y Yogo, y hojas de cuadros del anime |
| `assets/demos/` | Todo lo que se le ha enseñado al dueño |
| `sonidos/` | Efectos y música; `alt/` tiene segundas opciones |
| `docs/` | Diseños, estilo, avance y este documento |

### 9.2 Qué hace cada archivo de `juego/`

| Archivo | Función |
|---|---|
| `base.js` | Monstruos, carga del arte y estado inicial |
| `controles.js` | Dedo, teclado y control |
| `reglas.js` | Partida, combo, esquivar, daño y victoria a los 20:00 |
| `habilidades/` | Un archivo por habilidad de Itadori; la estrella es `divergente.js` |
| `forma.js` | Forma Sukuna y Santuario |
| `goyo.js`, `goyo-vacio.js`, `goyo-movs.js` | Goyo: base, dominio y movimientos extra |
| `yogo.js`, `choque.js` | El jefe y el choque de dominios |
| `objetos.js`, `altares.js`, `tienda.js` | Objetos y élites, altares y tienda |
| `cartas.js`, `equipo.js`, `paneles.js` | Pantallas |
| `dibujo.js` | Lo que se pinta en pantalla |
| `sonido.js` | Audio |
| `prueba.js` | Modo prueba |
| `arranque.js` | Inicio y ciclo del juego. Siempre va al final |

Los números para balancear están juntos al inicio de cada sistema: `TIPOS` en `base.js`, `GY` en Goyo, `YG` en Yogo, `CF` en el choque, `EST` en la estrella y `FORMA` en Sukuna.

### 9.3 Abrirlo en una computadora

Desde la carpeta del proyecto:

```bash
python3 -m http.server 8000
```

Después se abre `http://localhost:8000`. No funciona abriendo `index.html` con doble clic.

### 9.4 Cambiar un dibujo

1. Editar el programa que lo hace en `herramientas/`. Goyo y Yogo están en `goyo_yogo_arte.py`.
2. Pasarlo al juego. Esta es la única entrada; un archivo pegado a mano en `juego/arte/` se pierde la siguiente vez que se corra:

```bash
python3 herramientas/arte_juego.py
```

3. Revisar su calidad:

```bash
python3 herramientas/revisar_pixel.py dibujo.png --vistas vistas.png
```

Medidas de las hojas de personajes:

| Hoja | Cuadros | Orden |
|---|---|---|
| `heroe.png` | 10 de 18 × 28 | Itadori |
| `goyo.png` | 10 de 21 × 30 | 0–1 parado, 2–5 caminar de frente, 6–9 caminar de lado |
| `goyo-poses.png` | 6 de 33 × 30 | 0–1 apuntar, 2 Púrpura, 3 dedos cruzados, 4–5 teletransporte |
| `yogo.png` | 10 de 40 × 54 | Yogo |

La adaptación del dibujo del dueño se hizo con los tres programas de `herramientas/dibujo_dueno/`. Se guardan como registro de los colores usados: dependen de archivos intermedios que no se conservaron. Para seguir, conviene partir del resultado, `assets/demos/dibujo-adaptado/dibujo-con-banda.png` (18 × 26).

### 9.5 Probar

- `node herramientas/captura_juego.js nombre` toma capturas en tamaño de celular. Tarda más de 2 minutos y necesita Playwright.
- `herramientas/balance.js` mide el daño.
- Desde el navegador, `window.__juego` permite provocar situaciones, como soltar a Yogo al instante.

### 9.6 Publicar una versión

1. Subir el número en `sw.js` (`anime-survivors-v52`) y el «Versión N» de Opciones.
2. Guardar y subir los cambios a la rama de trabajo.
3. Esperar a que la página se actualice y confirmar que muestra la versión nueva.

## 10. Dónde está el detalle

| Archivo en `docs/` | Contenido |
|---|---|
| `diseno-juego.md` | Diseño general |
| `diseno-itadori-v3.md` | Itadori, versión vigente |
| `diseno-forma.md` | Forma Sukuna |
| `diseno-goyo-yogo.md` | Goyo, Yogo y choque, como se construyeron |
| `rehacer-goyo.md` | Correcciones pendientes de Goyo |
| `diseno-etapa-juego.md` | Pantallas, objetos y élites |
| `estilo.md` | Reglas del arte |
| `noche-medidas.md` | Medidas de las hojas de dibujo |
| `tanda-goyo-yogo.md` | Lista de trabajo y notas de la última tanda |
| `forma-de-trabajar.md` | Forma de trabajo completa |
| `progreso.md` | Historia detallada, paso por paso |

Aviso: `diseno-habilidades-v2.md` ya no vale. `diseno-itadori-habilidades.md` y `diseno-itadori-por-conseguir.md` quedaron reemplazados en parte por la versión 3: las habilidades Barrido, Embestida, Golpe sísmico, Escombros y Ráfaga están archivadas y no salen en la partida.

## 11. Preguntas para hablar con la otra persona

1. ¿El dibujo de Goyo con banda va bien así, o qué le cambiarías?
2. ¿Convence la propuesta para jugar con Goyo de la parte 6.2?
3. ¿Primero se rehace a Goyo o se prueba a Yogo y el choque?
4. Después de Goyo, ¿qué sigue: otro personaje, otro mapa o el jefe del minuto 20?
