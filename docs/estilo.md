# Biblia de estilo — Anime Survivors

Todo dibujo del juego se hace y se califica contra este documento. Si algo no está aquí, se decide con el dueño y se agrega.
Herramientas: `herramientas/revisar_pixel.py` (revisión automática), ayudante `revisor-pixel`, skills `pixel-art` y `pixel-art-sprites`.
Si una skill dice otra cosa, **manda esta biblia** (y lo que diga el dueño).

**Estilo elegido por el dueño: plano y chico.** Dibujos lo más pequeños posible, colores planos, sin brillos ni volumen.
Basta con que cada personaje sea reconocible por su silueta y sus colores; la cara casi no lleva detalle.
Así cada cuadro nuevo es barato y caben muchos poderes y animaciones.

## 1. Pantalla y escala

- Medida base del juego: **270 de ancho × 480 de alto** (vertical). En el Fold abierto y en PC se ve más mapa a los lados; el tamaño de pixel no cambia.
- **Siempre escala entera** (×2, ×3, ×4…) con **vecino más cercano**. Nunca 1,5 o 2,5. Lo que sobre se rellena con borde.
- **Un solo tamaño de pixel** en todo: personajes, suelo, ataques, interfaz y letras. Nada se dibuja chico para luego agrandarlo ×2.
- **No se gira** pixel art por código (solo de 90 en 90). Si algo gira (un proyectil), se dibujan sus direcciones aparte (8 o 16).
- Posiciones en pantalla redondeadas a pixel entero, siempre igual, para que nada tiemble.

## 2. Tamaños fijos (en pixeles del juego, cuadro completo)

| Tipo | Cuadro | Notas |
| --- | --- | --- |
| Héroe | **10×14** | Cabeza grande (más de la mitad del alto). Un personaje puede cambiar un poco por su complexión (hasta 12×16). |
| Enemigo común | hasta **10×10** | Enjambre chico: 6×6 a 8×8. |
| Enemigo fuerte (élite) | **16×16** | |
| Mini jefe | **24×24** | |
| Jefe | **32×32** (hasta 48×48 el final) | |
| Proyectil / ataque | **4×4** chico, **8×8** grande | Ataques de área: múltiplos de 8, dibujados en cuadros. |
| Objetos (experiencia, monedas) | **3×4** a **5×5** | Cofre y objetos grandes 8×8. |
| Suelo | Baldosa **16×16** | Un tono con motas sueltas; 3–4 variantes por tipo. Adornos encima, en cuadrícula de 8. |
| Letras de interfaz | Letra de pixel **3×5** (chica) y **5×7** (grande), con contorno de 1 px | |

Mínimos de lectura: el rasgo que identifica al personaje (pelo, prenda, arma) ocupa al menos 3×2 y cambia la silueta; brazos y piernas llevan al menos 1 px de color entre sus contornos; ojos de 1 px.

## 3. Paleta cerrada

- Una sola paleta para todo el juego: `assets/referencia/paleta.json` (31 colores, versión 1, se fija con el kit).
- **Nada fuera de la paleta.** Si de verdad falta un color, se pide al dueño y se agrega al archivo; nunca uno suelto.
- **Colores planos**: cada parte (pelo, piel, prenda) lleva **un solo color**. Se permite un segundo tono solo donde ayuda a reconocer al personaje (por ejemplo, los lados oscuros del pelo). En piezas grandes (jefes, edificios) hasta 2 tonos por material.
- **Sin degradados automáticos, sin desenfoques, sin transparencias a medias.** Cada pixel es totalmente opaco o totalmente transparente. Lo que en otro juego sería transparente aquí es **tramado** (cuadriculado) o cambio de paleta.
- Efectos de pantalla (como la Expansión de dominio) se hacen **cambiando la paleta** (cada color pasa a su versión teñida), no con capas semitransparentes.
- Tramado: solo en áreas grandes (suelo, cielo, sombras grandes, efectos de pantalla), un solo patrón por pieza. Nunca en personajes chicos ni en caras.

| Rampa | Uso principal |
| --- | --- |
| K (contorno) | Contorno de personajes, enemigos y objetos. Es el color más oscuro: nada del suelo es tan oscuro. |
| Asfalto a1–a5 | Suelo y edificios. El suelo jugable usa solo a1–a3. |
| Blanco w | Centro de los ataques, ojos de enemigos, destello al recibir golpe. No se usa como brillo. |
| Piel s1–s4 | Piel de personajes. |
| Rosa p1–p3 | Héroe de Shibuya (pelo). |
| Rojo r1–r3 | **Peligro**: ataques enemigos, avisos, vida. No se usa de adorno. |
| Oro o1–o3 | Experiencia, monedas, recompensas. |
| Verde v1–v3 | Curación, el tren Yamanote. |
| Azul b1–b4 | Ataques del héroe (energía) y brillos fríos. |
| Morado m1–m4 | Maldiciones (enemigos de Shibuya). |

## 4. Contorno y plano

- **Sin volumen**: nada de luz de un lado, brillos, degradados ni sombreado. Si un dibujo «tira a 3D», se aplana.
- **Contorno K completo de 1 px** en héroe, enemigos y objetos con los que se choca. Grosor siempre 1 px.
- El suelo **no lleva contorno**. Recompensas y ataques del héroe tampoco: son manchas de color brillante (ataques: centro blanco, orilla azul).
- **Sin antialias.** Líneas limpias, sin pixeles sueltos (salvo chispas a propósito).
- Sombra en el suelo: una **raya K plana** de 1 px bajo los pies, del ancho del personaje. Se va con el personaje.
- Voltear a izquierda o derecha es solo espejo; no hay nada que resombrear.

## 5. Silueta y lectura

- **Prueba de silueta**: rellena el dibujo de un solo color a tamaño real de celular. Debe reconocerse qué es y hacia dónde mira. Si no, se simplifica.
- Cada personaje tiene **un rasgo que solo él tiene** (pelo, arma, prenda) y que se lee en la silueta.
- Nada debe parecer otra cosa (lecciones de Pactaria: cigarro que parecía nariz, cuchillo que parecía sartén). Si algo se confunde, se separa con contorno o se cambia la silueta.

## 6. Lectura en la horda (lo más importante del juego)

Orden de contraste, del que más resalta al que menos:

1. **Héroe**: el contraste más alto (contorno K completo + colores cálidos saturados).
2. **Peligros** (ataques enemigos, avisos): rojo, siempre.
3. **Ataques del héroe**: blanco y azul claro, brillantes.
4. **Recompensas** (experiencia): oro, chicas, con brillo.
5. **Enemigos**: tonos medios y fríos con contorno K; nunca más brillantes que el héroe ni con su color.
6. **Suelo**: el contraste más bajo (a1–a3, sin blanco, sin colores saturados, sin contorno).

Pruebas obligatorias sobre una captura con muchos enemigos:
- **Prueba en grises**: en escala de grises se siguen distinguiendo el héroe, los ataques y los peligros.
- **Prueba del segundo**: en una captura con 60+ enemigos se encuentra al héroe en menos de un segundo.

## 7. Animación

Muy pocos cuadros, baratos y claros. Se reutiliza todo lo que se pueda (espejo, mover solo brazos y piernas).

| Animación | Dibujos | Tiempo por cuadro | Clave |
| --- | --- | --- | --- |
| Quieto | 1 | — | Sin respiración. |
| Caminar | 2–3 (4 pasos) | 120–150 ms | Paso, quieto, paso al otro lado (espejo), quieto. Solo cambian brazos y piernas. |
| Golpe recibido | 1 | 60–100 ms | Destello blanco (cambio de paleta) y retroceso de 1–2 px. |
| Muerte | 2–3 | 80–120 ms | Se deshace en pixeles (sin transparencia). |
| Ataque / poder | 2–3 | preparación 100 ms, golpe 50 ms | Formas simples y colores brillantes; el golpe es el cuadro más rápido. |

Enemigos comunes: caminar 2 dibujos, golpe 1, muerte 2.

## 8. Proceso por dibujo

1. **Silueta y paleta** primero (un solo color, a tamaño real).
2. **Colores planos** por parte y contorno K.
3. **Rasgo que lo identifica** (lo mínimo para reconocerlo).
4. Correr `python3 herramientas/revisar_pixel.py dibujo.png --vistas vistas.png` y mirar **tamaño real de celular y ×4**, silueta y grises.
5. **Una ronda** con el ayudante `revisor-pixel`. Corregir lo que marque **antes de mostrar**. Si la misma pieza falla tres veces, se corrige a mano y se avisa.
6. Mostrar al dueño (máximo 2 opciones, imágenes fijas, en `assets/demos/`).
7. Lo aprobado entra a la **hoja de referencia** `assets/referencia/hoja-referencia.png`. Todo lo nuevo debe verse del mismo juego que esa hoja.

Antes de dibujar algo grande o nuevo, **confirmar la idea con el dueño** (lección de Pactaria: un dibujo completo hecho sobre un malentendido se tira).

## 9. Lista de calificación (la usa el revisor)

| Punto | Puntos |
| --- | --- |
| Paleta (nada fuera, colores planos) | 15 |
| Tamaño de pixel y escala entera | 10 |
| Tamaños fijos y mínimos | 15 |
| Silueta y lectura (nada parece otra cosa) | 15 |
| Plano: un color por parte, contorno K firme, sin brillos ni volumen | 15 |
| Lectura en la horda (orden de contraste, prueba en grises) | 15 |
| Animación barata y clara (en imagen fija: pose clara) | 10 |
| Se ve del mismo juego que la hoja de referencia | 5 |

Aprueba con **80 o más y sin fallas graves**. Fallas graves (no pasa aunque tenga buen puntaje): color fuera de paleta, transparencia a medias, mezcla de tamaños de pixel, pieza fuera de su tamaño fijo, sombreado con volumen o brillos, héroe que no resalta en la horda.
