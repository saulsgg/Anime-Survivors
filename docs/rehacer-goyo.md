# Rehacer a Goyo (correcciones del dueño tras jugarlo, v52)

Esta tanda la hace la sesión nueva con el modelo nuevo. **Léela completa antes de tocar nada.**

Reglas:
- Todo va **basado en el anime, lo más idéntico posible**.
- Yogo y el choque de dominios todavía no los probó el dueño: no se tocan.

## 0. Acuerdo con el dueño y por dónde empezar (21 dic)

**Acuerdo, ya platicado; no volver a discutirlo:**
- El dueño aporta sus dibujos en pixel, hechos por él e inspirados en el anime. El director los redibuja para el juego
  y les hace caminado, golpes, poses, retrato y poderes, igual que con Itadori y Sukuna.
- Las imágenes del anime son solo referencia para estudiar. **Ninguna se mete al juego**: todo se dibuja aquí.
- Es un pasatiempo del dueño y su sobrino: no se vende ni se sube a tiendas. Nada sexual.
- Los audios los pone el dueño. Los videos se revisan partidos en imágenes.
- Si algo no se puede hacer, se le dice en una frase antes de gastar tokens, con otra opción.

**Primer paso: MUESTRA de diseño nuevo (arranca cuando el dueño escriba «empieza la muestra de Goyo»).**
Esto **manda sobre todo lo anterior** y sustituye el muñeco de 3.1 (molde de Itadori).

Lo que pidió:
- **Olvidar el ancla de Itadori.** Diseño nuevo y libre: «experimenta y dame el mejor resultado pixel art».
  Quiere ver de qué es capaz el modelo nuevo. Los poderes hechos con él le gustaron en las muestras.
- Puede salirse del estilo actual. **Si le gusta, se cambia todo el juego poco a poco**; no importa que mientras
  Goyo se vea superior y los demás feos.
- Eligió pixel art porque permite animaciones exageradísimamente buenas.
- Pensó los personajes **chicos para que los poderes se vean enormes y el juego se sienta como un anime**.
  Acepta hacerlos más grandes, pero eso se tiene que conservar.
- Quiere propuestas, contrapropuestas, opiniones y que se le corrija siempre que haga falta.

Lo único fijo: que se reconozca al instante como Goyo (delgado y alto, pelo blanco hacia arriba, banda negra gruesa,
cara visible debajo, uniforme oscuro). Nunca gordo, ni cabeza cuadrada, ni aspecto de muñeco 3D.
Su dibujo (`assets/referencia/goyo-boceto.png`) sigue siendo inspiración.

Qué se hace:
1. **Es solo una muestra sencilla, no el trabajo completo.** 2 diseños distintos de Goyo, cada uno parado y caminando,
   sobre el mapa del juego en tamaño celular.
   - A: mediano, unos 36–38 px de alto. B: grande, unos 45–50 px (hoy mide 28). Que también se distingan en estilo.
   - En la misma imagen, un poder grande junto a cada uno, para comprobar que el poder sigue viéndose enorme.
2. Una ronda de revisor-pixel, guardar en `assets/demos/goyo-nuevo/`, mostrarla y **parar hasta que elija**.
   No tocar `juego/` ni publicar. Costo dicho: 300–400 mil tokens.
3. Con el que elija: el resto de movimientos, foto, poses y poderes (Azul, Rojo, explosión, Púrpura) en ese estilo.
   Se enseñan antes de meterlos al juego. Costo dicho: 400–500 mil tokens.
   - **Eligió el A.** Camina con las dos manos en los bolsillos. Azul y Púrpura «10 de 10»: no cambiarlos; marcan el estilo nuevo.
   - **Hecho, falta su «sí»** para meterlo al juego: `assets/demos/goyo-movimientos/`. Detalle al final de `docs/progreso.md`.
   - Manos, cara sin venda (sonrisa confiada) y espalda ya rehechas como pidió: ver `antes-y-ahora.png`.
4. **Guía para sus dibujos:** no hace falta un manual. Con que le guste el modelo, él se inspira en él, dibuja a los
   demás parecido y el director los adapta.
5. Cambiar el resto (Itadori, Sukuna, enemigos, mapa) poco a poco; dar el costo antes de cada parte.
6. Después, las 3 entregas de la sección 4. El diseño de la sección 3 todavía necesita su «sí».

Modelo: el dueño decidió **Opus en esfuerzo alto, sí o sí**.

## 1. Lo que dijo el dueño (resumen fiel)
1. **El muñeco está horrible:**
   - cabeza cuadrada;
   - en la foto de elegir personaje se ve muy feo;
   - «todavía no lo relacionas con Itadori, con el tipo de modelo que es».
2. **El básico:**
   - dispara muy rápido y con mucho alcance;
   - que el básico sea Azul **y** Rojo «se me hace roto»: **o es Azul o es Rojo**, y más adelante ya los dos.
3. **Las evoluciones de Azul y Rojo están horribles y rotísimas:**
   - Goyo **jamás tira un rayo**;
   - **Azul al máximo** = la bola azul que **gira alrededor de él guiada con su mano** y junta a los enemigos (atrae);
   - **Rojo al máximo** = solo lo dispara, **como proyectil, no como rayo**;
   - además ataca súper rápido: demasiado roto.
4. **El dominio** está «muy forzado, medio segundo y ya»:
   - no sale la transición del inicio, con **muchos rayos de colores**;
   - tiene que ser **idéntico al anime**.
5. **Púrpura:**
   - se mantiene apretado el botón de la habilidad y **con ese mismo botón se apunta**;
   - el alcance «es un chiste»: tiene que ser **muchísimo mayor, que se salga de la pantalla**.
6. **Teletransporte rotísimo** (cada segundo, 2 cargas, recarga rapidísima):
   - **una sola carga y recarga normal**, como el esquivar de Itadori;
   - balanceado.
7. **Vacío infinito:**
   - **no vio armarse la cúpula como la de Sukuna**;
   - dentro, las **líneas blancas lo siguen** en vez de quedarse fijas: horrible;
   - **no se entendió lo de la brocha de pintura**.
8. Pidió **buscar imágenes y videos del dominio de Goyo** y basarse en eso.

## 2. Referencias del anime
**Internet desde aquí:**
- La red ya **permite la wiki de Jujutsu Kaisen y sus imágenes** (el dueño lo aprobó). Se entra por su API, porque la página normal da 403: `api.php?action=parse&page=...&prop=wikitext`, y las imágenes con `prop=images` y `imageinfo`.
- Hojas de cuadros del anime ya bajadas en **`assets/referencia/goyo-anime/`**, 12 cuadros por animación de la wiki. **Míralas antes de dibujar.**
- No se pueden ver videos.
- **Lo mejor:** el dueño manda capturas del anime al chat. Se guardan en `assets/referencia/vacio-01.png`, `vacio-02.png`, etc. Hay que dibujar viéndolas.

Escenas que conviene que mande (de 6 a 10 capturas):
- Temporada 1, episodio 7 (Goyo contra el de la cabeza de volcán):
  - el gesto de dedos cruzados;
  - la apertura;
  - el interior.
- Temporada 2, Shibuya, el **dominio de 0.2 s**:
  - los rayos de colores;
  - las imágenes en destello.
- Azul máximo girando alrededor de él; Rojo disparado; Púrpura.

**Lo que se sabe del anime** (de memoria; confirmar con las capturas):
- **Gesto:** una mano levantada junto a la cara, con el índice y el medio cruzados. Dice «Expansión de dominio: Vacío infinito».
- **Por fuera:** una esfera/cúpula negra. **Por dentro:** espacio negro infinito con estrellas, un gran aro de luz como un eclipse y ríos de luz. El que cae ahí flota inmóvil, con la mente llena de información infinita.
- **0.2 s en Shibuya:** primer plano del ojo y luego un montaje rapidísimo de rayos de colores e imágenes reales en destello (agua, naturaleza, ciudad, galaxias). Todos quedan inconscientes.
- **Azul:** atracción hacia un punto, como un agujero negro. En su forma máxima Goyo la mueve con la mano y jala todo.
- **Rojo:** repulsión, una bolita roja que sale de los dedos y revienta y avienta.
- **Púrpura:**
  - junta el Azul y el Rojo y sale una masa morada enorme;
  - **borra todo en línea recta a muchísima distancia**: en el anime abre un camino de destrucción;
  - el de 200 % es aún más grande.

Datos sacados de búsquedas:
- [gamerant — dominio de 0.2 s](https://gamerant.com/jujutsu-kaisen-jjk-gojo-2-second-domain-expansion-explained/)
- [jjk.guide — Unlimited Void](https://www.jjk.guide/techniques/unlimited-void)
- [comicbook — Hollow Purple](https://comicbook.com/anime/news/jujutsu-kaisen-gojo-hollow-purple-anime-video-watch)
- [gamerant — física de Azul y Rojo](https://gamerant.com/jujutsu-kaisen-physics-behind-gojos-powers/)

## 2b. Los poderes de Goyo en el anime, a fondo
Desde aquí no se pueden abrir las wikis ni los análisis: la red los bloquea, se probaron 6 páginas. Lo de abajo sale de lo que sé del anime.
**Hay que confirmarlo con las capturas del dueño** antes de dibujar.

- **Seis Ojos:**
  - ojos celestes brillantes, con pestañas blancas;
  - la banda los tapa;
  - en las peleas serias (Shibuya, contra Toji, contra Sukuna) se quita la banda o se la sube.
  - *Idea:* que en el dominio se quite la banda y se le vean los ojos en el primer plano.
- **Infinito:**
  - lo que se le acerca se va frenando y nunca lo toca;
  - se ve como el ataque detenido a un palmo de él.
  - Ya está en el juego (B8); se queda.
- **Azul (Lapso):**
  - una bola azul-celeste con el aire torcido alrededor, que **jala** todo hacia ella;
  - con poco poder junta enemigos en un punto;
  - en **salida máxima** (contra Toji) **Goyo mueve la mano y la bola la sigue**, arrancando pilares y juntando todo;
  - también la usa para **jalarse a sí mismo** y moverse de golpe.
  - *Idea:* el teletransporte se ve como un Azul chiquito que lo jala.
- **Rojo (Inversión):**
  - una bolita roja muy brillante en la **punta del dedo** (pose de apuntar con índice y medio);
  - sale disparada y al pegar **revienta y avienta** lejos;
  - es proyectil y explosión, **nunca rayo**.
- **Púrpura (Hueco):**
  - dice el conjuro y pone el **Azul a un lado y el Rojo al otro**;
  - las dos bolas giran y **se juntan** en una esfera morada entre sus dedos;
  - la suelta y avanza en línea recta **borrando todo**, dejando una zanja enorme hasta perderse de vista;
  - la de **200 %** (contra Sukuna) es gigante.
- **Vacío infinito:**
  - **gesto:** índice y medio cruzados frente a la cara;
  - **por fuera:** una esfera negra;
  - **por dentro:** espacio negro sin fin, estrellas y un **gran aro de luz** como un eclipse;
  - el enemigo queda **flotando inmóvil** y Goyo camina tranquilo (contra Jogo, temporada 1, episodio 7).
- **0.2 s en Shibuya:**
  - primer plano de su **ojo**;
  - luego un montaje rapidísimo de **rayos de colores e imágenes reales** (agua, ciudad, naturaleza, galaxias);
  - todos se quedan parados;
  - aprovecha para acabar con cientos de maldiciones.
  - *Idea:* el tiempo de parálisis es una ventana para matar.
- **Teletransporte:** aparece de golpe detrás del enemigo, sin estela larga.

## 2c. Lo que se ve en las imágenes del anime (`assets/referencia/goyo-anime/`)
Visto por el director. **Esto manda sobre lo de memoria.**

- **Vacío infinito, contra Jogo** (`Unlimited_Void.jpg`, temporada 1, episodio 7):
  1. **Gesto:** una mano a la altura de la cara con índice y medio cruzados; con la otra mano se baja la banda y se le ve un ojo celeste.
  2. **Manchas de tinta negra** que revientan alrededor de él sobre fondo blanco, como salpicadura de brocha. Esto es «la brocha de pintura».
  3. **Túnel de rayos:** líneas largas **moradas, magenta, rosas y blancas** que pasan rapidísimo hacia un punto, como viajar a la velocidad de la luz. El enemigo cae por el túnel.
  4. **Primer plano del ojo del enemigo**, con las líneas de fondo.
  5. **Interior:** fondo negro y un **agujero negro con un aro de luz brillante** (blanco con borde dorado y celeste), con nubes de polvo celeste. El enemigo, quieto frente al aro.
  6. **Cierre:** el interior se llena de **manchas blancas** que se comen la imagen.
- **0.2 s en Shibuya** (`fotos.jpg`, 1 y 6):
  - la gente en la estación;
  - una **esfera de luz blanca** revienta en el centro y todos quedan quietos;
  - foto 2: Goyo con el ojo descubierto y **manchas blancas de tinta** alrededor.
- **Azul máximo, contra Toji** (`..._Maximum_..._Blue_(Anime).jpg`):
  - Goyo **barre con el brazo en un arco grande**;
  - una estela azul enorme sigue a su mano y arrastra escombros hacia el centro;
  - deja un **cráter circular** con todo amontonado.
- **Azul contra los clones** (`Satoru_using_Blue_on_the_clones`):
  - sacude la mano;
  - los enemigos **salen volando por el aire hacia un mismo punto** y chocan entre ellos.
- **Rojo, contra Toji** (`Reversal_Red_(Anime).jpg`):
  - un **punto rojo brillante en la punta del dedo**, con líneas rojas cruzadas como mira;
  - al soltarlo, el enemigo sale **volando lejos**;
  - una nube de **explosión** enorme.
- **Púrpura, contra Hanami** (`Hollow_Purple_(Anime).jpg`):
  - gesto frente al pecho y la mano abierta hacia adelante;
  - energía morada con burbujas;
  - una **esfera morada** que avanza en línea recta por el bosque, dejando un **camino recto borrado** con el borde morado;
  - destello blanco.
- **Púrpura, contra Toji** (`Hollow_Technique_Purple_(Anime).jpg`):
  - una bolita azul y una roja **giran una alrededor de la otra** y se juntan;
  - un punto de luz morada en la punta de sus dedos, con un aro morado;
  - destello blanco y túnel morado.
- **Aspecto** (`fotos.jpg` 5, arte oficial):
  - delgado y alto;
  - pelo blanco en picos hacia arriba;
  - **banda negra gruesa**;
  - uniforme negro-azulado con brillos morados y cuello alto;
  - una mano en el bolsillo, la otra con dos dedos levantados.

## 3. Diseño v3 de Goyo (propuesta; necesita el «sí» del dueño)
### 3.1 Muñeco: hecho sobre el de Itadori (SUSTITUIDO por la sección 0: diseño libre)
**Hoy:**
- El de Goyo (`juego/arte/goyo.png`, 10×21×30) tiene una cabeza-bloque.
- La banda le tapa la cara como máscara.
- Las proporciones no son las de Itadori.

**Nuevo:**
- Se parte del **mismo molde de Itadori** (`juego/arte/heroe.png`, 10 cuadros de 18×28): misma cabeza, cara, cuerpo, brazos, piernas y ciclo de caminar. Se cambia solo:
  - **Pelo:** blanco con picos hacia arriba, 2–3 px más alto que el de Itadori, con brillo lila suave. Igual al boceto `assets/referencia/goyo-boceto.png`.
  - **Banda:** negra y **gruesa** (3 px) sobre los ojos, con las puntas ondeando atrás. **Debajo se ve la cara**: piel, nariz y boca como las de Itadori.
  - **Ropa:** uniforme azul marino de cuello alto cerrado, sin la bufanda roja de Itadori.
- **Poses** (también sobre el molde de Itadori):
  - apuntar con dos dedos;
  - mano extendida guiando el Azul;
  - cargar Púrpura con una bola en cada mano;
  - dedos cruzados.
- **Retrato** = el muñeco nuevo agrandado ×4, igual que Itadori.
- Revisor-pixel y captura en celular **junto a Itadori** para comparar.

### 3.2 Básico: empieza con Rojo (decidido por el dueño)
- **Al empezar:** solo **Rojo**. Una bolita roja sale de la punta de sus dedos hacia el enemigo cercano, revienta pequeño y lo avienta.
- **Nivel 3 del básico:** se **desbloquea el Azul**. Antes del Rojo, el Azul junta un montón de enemigos y el Rojo les pega ahí (la combinación de hoy, pero ganada).
- **Al máximo:** las evoluciones de 3.3.

**Ritmo y alcance** (hoy: cada 1.6 s a 130 px, más el Rojo; se sentía rapidísimo):
- cada **1.8 s** al empezar, bajando hasta **1.2 s** con mejoras;
- alcance **85 px**;
- daño parecido al de Itadori en el mismo nivel.

### 3.3 Evolución del básico (5 mejoras): Azul máximo y Rojo máximo
Se **quitan** el «Azul reverso que viaja en línea» y el **rayo** del Rojo reverso.
- **Azul máximo:**
  - Una bola azul grande **gira alrededor de Goyo** (radio ~40 px, una vuelta cada ~1.6 s), y él la guía con la mano (pose de barrer con el brazo, como contra Toji). Deja una estela azul en arco detrás de la bola.
  - **Jala** hacia la bola a los enemigos cercanos (~60 px) y les hace daño bajo constante.
  - Funciona como «aspiradora» alrededor del héroe.
- **Rojo máximo:**
  - **Proyectil** rojo más grande y más rápido, que revienta en explosión grande y avienta.
  - Sale **cada 1.6 s**, nada de metralleta.
  - Tira a donde el Azul juntó.
- Sin pantallas ni efectos que tapen; con la animación de luz de «EVOLUCIÓN».
- El movimiento de jefe que hoy se llama «Azul máximo» (el Azul gigante cada 12 s) se **renombra «Azul gigante»** para no confundirlo.

### 3.4 Púrpura: apuntar con el mismo botón y alcance enorme
- **Mantén el botón de la estrella:** Goyo carga (Rojo en una mano, Azul en la otra, que se acercan).
- **Arrastra el dedo desde el botón** para apuntar, como una palanca sobre el botón. La línea de mira sigue al dedo.
  - Si no arrastras, apunta al enemigo más cercano.
  - Teclado y control, igual que hoy.
- **Suelta para disparar.** El momento perfecto se queda.
- **Alcance:**
  - la esfera avanza **hasta salir de la pantalla** (~600 px) borrando todo a su paso, como en el anime;
  - el Púrpura al 200 % es más ancho y también cruza toda la pantalla.
- Se quedan la recarga larga (25 s) y los sellos.

### 3.5 Teletransporte: una carga
- **1 sola carga**, con recarga de **2.5 s**, igual que el esquivar de Itadori (`ESQ.espera` en `reglas.js`).
- Distancia **50 px**, intocable durante el salto. Desaparece en rayitas y aparece.

### 3.6 Dominio de 0.2 s (ulti sin evolucionar)
Hoy dura medio segundo y se ve forzado. Nuevo, **unos 1.5 s** con el juego pausado, copiando el anime:
1. Goyo cruza los dedos y se le ve el ojo celeste (primer plano corto).
2. **Túnel de rayos** morados, magenta, rosas y blancos hacia el centro (~0.5 s).
3. **Esfera de luz blanca** que revienta desde Goyo y cubre la pantalla.
4. **Manchas blancas de tinta** que se van y dejan ver el juego: los enemigos quedan paralizados con las letras saliéndoles de la cabeza.

### 3.7 Vacío infinito (evolución de la ulti)
La apertura completa dura **unos 4 s** (la primera vez de cada partida), igual que contra Jogo:
1. **Gesto:** dedos cruzados y la banda baja, con el ojo celeste, en un cuadro grande. Cinta «EXPANSIÓN DE DOMINIO».
2. **Salpicaduras de tinta negra** que revientan alrededor de Goyo, como brochazos, y van tapando la pantalla. Esto es «la brocha».
3. **Túnel de rayos** morados, magenta, rosas y blancos, más largo.
4. **Se arma la cúpula como la del Santuario de Sukuna:**
   - el mismo círculo perfecto y grande que crece desde Goyo, reutilizando cómo crece el domo del Santuario;
   - por fuera es negro, por dentro el espacio.
5. **Interior:** fondo negro con estrellas y un **agujero negro con un aro de luz** (blanco, borde dorado y celeste) en el centro de la cúpula, con polvo celeste. Cinta «VACÍO INFINITO».
   - **Todo fijo en el mundo**, pegado a la cúpula; **nunca pegado a la cámara ni al héroe**. Hoy las líneas blancas siguen al jugador: hay que arreglarlo.
6. **Al terminar el dominio:** la cúpula se llena de **manchas blancas** y desaparece.

Las siguientes veces de la misma partida, versión de ~1.5 s: salpicadura de tinta, rayos, cúpula que crece y aro.

## 4. Orden de trabajo, en entregas
Entregas que el dueño revisa:
1. **Entrega 1:**
   - muñeco de Goyo nuevo sobre el molde de Itadori, con poses y retrato;
   - básico de un solo color;
   - teletransporte de 1 carga.
   - Se le enseña en captura junto a Itadori.
2. **Entrega 2:** evoluciones Azul máximo y Rojo máximo, y Púrpura (apuntar con el botón, alcance enorme).
3. **Entrega 3:** dominio de 0.2 s y Vacío infinito con cúpula, brocha y ojo, hechos sobre las capturas del anime.

Archivos:
- arte en `herramientas/goyo_yogo_arte.py` (funciones `goyo_*`), que se regenera con `python3 herramientas/arte_juego.py`;
- código en `juego/goyo.js` (números en `GY`), `juego/goyo-vacio.js`, `juego/goyo-movs.js` y `juego/controles.js` (botón de la estrella);
- domo del Santuario: buscar `santuario` en `juego/`.

**Costo estimado:** unos 5 h y unos 3.5 M de tokens en total (avisar al dueño antes de empezar, porque pasa de 1 h).
