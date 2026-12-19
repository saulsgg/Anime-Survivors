# Biblia de estilo — Anime Survivors

Todo dibujo del juego se hace y se califica contra este documento. Si algo no está aquí, se decide con el dueño y se agrega.
Herramientas: `herramientas/revisar_pixel.py` (revisión automática), ayudante `revisor-pixel`, skills `pixel-art` y `pixel-art-sprites`.
Si una skill dice otra cosa, **manda esta biblia** (y lo que diga el dueño).

## 1. Pantalla y escala

- Medida base del juego: **270 de ancho × 480 de alto** (vertical). En el Fold abierto y en PC se ve más mapa a los lados; el tamaño de pixel no cambia.
- **Siempre escala entera** (×2, ×3, ×4…) con **vecino más cercano**. Nunca 1,5 o 2,5. Lo que sobre se rellena con borde.
- **Un solo tamaño de pixel** en todo: personajes, suelo, ataques, interfaz y letras. Nada se dibuja chico para luego agrandarlo ×2.
- **No se gira** pixel art por código (solo de 90 en 90). Si algo gira (un proyectil), se dibujan sus direcciones aparte (8 o 16).
- Posiciones en pantalla redondeadas a pixel entero, siempre igual, para que nada tiemble.

## 2. Tamaños fijos (en pixeles del juego, cuadro completo)

| Tipo | Cuadro | Notas |
| --- | --- | --- |
| Héroe | **16×24** | Cuerpo de unos 14×22. Cabeza grande (estilo anime pequeño, cabeza ≈ 40 % del alto). |
| Enemigo común | **16×16** | Enjambre chico: 12×12 dentro del mismo cuadro. |
| Enemigo fuerte (élite) | **24×24** | |
| Mini jefe | **32×32** | |
| Jefe | **48×48** (hasta 64×64 el final) | |
| Proyectil / ataque | **8×8** chico, **16×16** grande | Ataques de área: múltiplos de 16, dibujados en cuadros. |
| Objetos (experiencia, monedas) | **8×8** | Cofre y objetos grandes 16×16. |
| Suelo | Baldosa **16×16** | 3–4 variantes por tipo. Adornos encima, en cuadrícula de 16. |
| Letras de interfaz | Letra de pixel **3×5** (chica) y **5×7** (grande), con contorno de 1 px | |

Mínimos de lectura (lección de Pactaria): objeto importante ≥ 3 px de grueso; nada de brazos o piernas de 1 px (mínimo 2); un detalle que identifica al personaje (pelo, arma, prenda) ≥ 3×3.

## 3. Paleta cerrada

- Una sola paleta para todo el juego: `assets/referencia/paleta.json` (31 colores, versión 1, se fija con el kit).
- **Nada fuera de la paleta.** Si de verdad falta un color, se pide al dueño y se agrega al archivo; nunca uno suelto.
- Cada material usa 3–4 escalones de su rampa. Las **sombras van hacia azul/morado**, las **luces hacia amarillo** (desplazamiento de tono), nunca «el mismo color más oscuro».
- **Sin degradados automáticos, sin desenfoques, sin transparencias a medias.** Cada pixel es totalmente opaco o totalmente transparente. Lo que en otro juego sería transparente aquí es **tramado** (cuadriculado) o cambio de paleta.
- Efectos de pantalla (como la Expansión de dominio) se hacen **cambiando la paleta** (cada color pasa a su versión teñida), no con capas semitransparentes.
- Tramado: solo en áreas grandes (suelo, cielo, sombras grandes, efectos de pantalla), un solo patrón por pieza. Nunca en personajes chicos ni en caras.

| Rampa | Uso principal |
| --- | --- |
| K (contorno) | Contorno de personajes, enemigos y objetos. Es el color más oscuro: nada del suelo es tan oscuro. |
| Asfalto a1–a5 | Suelo y edificios. El suelo jugable usa solo a1–a3. |
| Blanco w | Brillos del héroe, centro de los ataques, destello al recibir golpe. |
| Piel s1–s4 | Piel de personajes. |
| Rosa p1–p3 | Héroe de Shibuya (pelo). |
| Rojo r1–r3 | **Peligro**: ataques enemigos, avisos, vida. No se usa de adorno. |
| Oro o1–o3 | Experiencia, monedas, recompensas. |
| Verde v1–v3 | Curación, el tren Yamanote. |
| Azul b1–b4 | Ataques del héroe (energía) y brillos fríos. |
| Morado m1–m4 | Maldiciones (enemigos de Shibuya). |

## 4. Contorno y luz

- **Luz siempre desde arriba** (un poco hacia la cámara). Lo de arriba se aclara, lo de abajo se oscurece. Así, cuando el personaje se voltea a la izquierda o a la derecha, la luz no cambia de lado (en Pactaria voltear obligaba a resombrear; aquí no).
- Prohibido el **sombreado de almohada** (oscurecer todas las orillas por igual).
- **Contorno selectivo de 1 px**: K abajo y en las orillas en sombra; arriba, donde pega la luz, el contorno usa el escalón más oscuro del propio material. Grosor siempre 1 px.
- **Excepción: el héroe lleva contorno K completo** (también arriba), para que nunca se pierda entre la horda (ver sección 6).
- El suelo **no lleva contorno**. Los ataques del héroe no llevan contorno negro: centro blanco, orilla azul.
- **Antialias solo a mano**, solo entre colores de adentro del dibujo y solo en curvas largas (de 4 px o más) de dibujos de 16 px o más. **Nunca hacia el fondo** (deja halos).
- Líneas limpias: escalones parejos (1:1, 1:2, 2:1), sin pixeles dobles en las diagonales, sin pixeles sueltos (salvo chispas a propósito).
- Sombra en el suelo: una elipse de pixeles **K tramada al 50 %** justo debajo de los pies. La sombra se va con el personaje.

## 5. Silueta y lectura

- **Prueba de silueta**: rellena el dibujo de un solo color a tamaño real de celular. Debe reconocerse qué es y hacia dónde mira. Si no, se simplifica.
- Cada personaje tiene **un rasgo que solo él tiene** (pelo, arma, prenda) y que se lee en la silueta.
- Nada debe parecer otra cosa (lecciones de Pactaria: cigarro que parecía nariz, cuchillo que parecía sartén). Si algo se confunde, se separa con contorno o se cambia la silueta.

## 6. Lectura en la horda (lo más importante del juego)

Orden de contraste, del que más resalta al que menos:

1. **Héroe**: el contraste más alto (contorno K completo + brillos blancos + colores cálidos saturados).
2. **Peligros** (ataques enemigos, avisos): rojo, siempre.
3. **Ataques del héroe**: blanco y azul claro, brillantes.
4. **Recompensas** (experiencia): oro, chicas, con brillo.
5. **Enemigos**: tonos medios y fríos con contorno K; nunca más brillantes que el héroe ni con su color.
6. **Suelo**: el contraste más bajo (a1–a3, sin blanco, sin colores saturados, sin contorno).

Pruebas obligatorias sobre una captura con muchos enemigos:
- **Prueba en grises**: en escala de grises se siguen distinguiendo el héroe, los ataques y los peligros.
- **Prueba del segundo**: en una captura con 60+ enemigos se encuentra al héroe en menos de un segundo.

## 7. Animación

Pocos cuadros pero bien hechos, con **anticipación y peso**.

| Animación | Cuadros | Tiempo por cuadro | Clave |
| --- | --- | --- | --- |
| Quieto (respirar) | 2–4 | 250–400 ms | El pecho sube 1 px o cambia de color; el contorno casi no se mueve. |
| Caminar | 4 | 100–150 ms | Contacto, paso, contacto, paso. El cuerpo sube 1 px al pasar la pierna. Pierna cercana clara, lejana oscura. Velocidad del paso igual a la del movimiento (que no patine). |
| Golpe recibido | 1–2 | 60–100 ms | Destello blanco (cambio de paleta) y retroceso de 1–2 px. |
| Muerte | 3–4 | 80–120 ms | Retroceso, caída y desaparecer en pixeles (sin transparencia). |
| Ataque | 3–4 | preparación 100 ms, golpe 50 ms, impacto 100 ms | La preparación avisa; el golpe es el cuadro más rápido. |

Enemigos comunes: caminar 2–4 cuadros, golpe 1, muerte 3. Dos enemigos distintos nunca se animan igual.

## 8. Proceso por dibujo

1. **Silueta y paleta** primero (un solo color, a tamaño real).
2. **Volumen y sombras** (luz desde arriba, rampas de la paleta).
3. **Detalles y antialias** a mano.
4. Correr `python3 herramientas/revisar_pixel.py dibujo.png --vistas vistas.png` y mirar **tamaño real de celular y ×4**, silueta y grises.
5. **Una ronda** con el ayudante `revisor-pixel`. Corregir lo que marque **antes de mostrar**. Si la misma pieza falla tres veces, se corrige a mano y se avisa.
6. Mostrar al dueño (máximo 2 opciones, imágenes fijas, en `assets/demos/`).
7. Lo aprobado entra a la **hoja de referencia** `assets/referencia/hoja-referencia.png`. Todo lo nuevo debe verse del mismo juego que esa hoja.

Antes de dibujar algo grande o nuevo, **confirmar la idea con el dueño** (lección de Pactaria: un dibujo completo hecho sobre un malentendido se tira).

## 9. Lista de calificación (la usa el revisor)

| Punto | Puntos |
| --- | --- |
| Paleta (nada fuera, rampas con desplazamiento de tono) | 15 |
| Tamaño de pixel y escala entera | 10 |
| Tamaños fijos y mínimos | 15 |
| Silueta y lectura (nada parece otra cosa) | 15 |
| Luz desde arriba, volumen, contorno selectivo, sin almohada | 15 |
| Lectura en la horda (orden de contraste, prueba en grises) | 15 |
| Animación con anticipación y peso (en imagen fija: pose clara) | 10 |
| Se ve del mismo juego que la hoja de referencia | 5 |

Aprueba con **80 o más y sin fallas graves**. Fallas graves (no pasa aunque tenga buen puntaje): color fuera de paleta, transparencia a medias, mezcla de tamaños de pixel, pieza fuera de su tamaño fijo, sombreado de almohada, héroe que no resalta en la horda.
