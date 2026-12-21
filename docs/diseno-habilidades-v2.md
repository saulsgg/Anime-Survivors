# Habilidades v2 — todo automático, Black Flash con botón y sin sinergias (OBSOLETO: lo reemplaza docs/diseno-itadori-v3.md)

Razón (decisión del dueño): el juego es para él y su sobrino de 10–11 años. Nadie usó el modo manual y nadie va a
leer combos. Cada habilidad funciona sola con sus sellos; el personaje gana una **habilidad estrella** con botón.

Medidas en pixeles del juego (la pantalla mide 270 de ancho). El héroe tiene 100 de vida.

---

## 1. Todo automático

- Las habilidades se lanzan solas cuando hay un monstruo a su alcance (como hoy en automático).
- Se quita: los 4 botones de habilidad, el botón automático/manual, la opción «Automático/Manual» en Opciones,
  las teclas 1–4 y M, y en el control LB/RB/LT/RT (habilidades) e Y (modo).
- Quedan **3 botones** abajo a la derecha: **ulti** (el grande, en la esquina), **Black Flash** (mediano, a su
  izquierda) y **esquivar** (encima de los dos). Se acomodan para el pulgar en el Fold cerrado y abierto.
- Las 4 habilidades se siguen viendo como iconitos chicos con su recarga (no se tocan), para saber qué tienes.
- La Embestida sigue igual: va hacia donde caminas; si estás quieto, al monstruo más cercano.

## 2. Black Flash, la habilidad estrella de Itadori

Como en el anime: si la energía maldita llega **justo** en el instante del golpe, sale el destello negro. Si no,
sale un golpe débil con atraso (el impacto «se retrasa»). Difícil al principio; fácil cuando te aprendes el ritmo.

### Cómo se juega
1. **Primer toque** al botón: Itadori da un paso (hasta 40) hacia el monstruo más cercano a menos de 70 y arma el
   puño. Si no hay ninguno cerca, el botón está gris y no hace nada.
2. Sobre el monstruo aparece un **aro negro con chispas rojas que se cierra** hacia un circulito blanco. Tarda
   **siempre lo mismo (0.6 s)**: así el ritmo «tap… tap» se memoriza.
3. **Segundo toque justo cuando el aro toca el circulito** (ventana de 0.12 s) → **BLACK FLASH**.
4. Si tocas antes, después o no tocas → **golpe con atraso**: el puño pega débil (15) y el impacto llega tarde
   (10, 0.3 s después, con un humito gris). Nada de destello.

### Cuando sale bien
- **180 de daño** al monstruo y una onda alrededor (radio 32) que hace 50 a los demás.
- El juego se congela un instante (0.12 s), los colores se invierten alrededor, **rayos negros con borde rojo**
  que se quiebran como relámpago, chispas rojas, temblor fuerte.
- **Letras grandes «BLACK FLASH»** en pixel (negro con borde rojo, entran de golpe y tiemblan 0.8 s).
- Da 10 de ulti. La recarga queda en **2 s** (si fallas, 5 s).

### «En la zona» (premio por acertar seguido)
- Cada acierto seguido suma racha: la ventana crece un poquito (+0.02 s, hasta +0.06) y el daño sube 15 %
  (hasta 3 veces). Las letras muestran «×2», «×3».
- Mientras dura la racha, Itadori tiene un aura negra con chispitas rojas.
- La racha se pierde si fallas o si pasan 10 s sin intentarlo.

### Otros detalles
- Teclado: **E** (al lado de Q, la ulti). Control: **B** dentro de la partida (en los menús sigue siendo «volver»).
- No lleva sellos (como la ulti). Sube con las cartas de daño generales.
- Opciones: **«Black Flash fácil»** (ventana el doble de grande), para el sobrino o para aprender. Apagado de fábrica.
- Sonido: un golpe seco al primer toque, un «tic» suave cuando el aro empieza a cerrarse y un estallido grande al
  acertar. Uso sonidos libres provisionales hasta que el dueño elija (opción A y B en la página de sonidos).
- Arte nuevo: el aro que se cierra, rayos negros nuevos (los de hoy se ven feos), las letras, el aura de la zona,
  el humito del golpe con atraso y el botón (puño negro con chispa roja).
- Black Flash sale de la lista de habilidades: en el equipo se eligen **6 de 9**. Equipo de fábrica: las 5 libres
  + Ráfaga de puños.

## 3. Cada habilidad, sola (sin sinergias)

| Habilidad | Qué cambia | Sellos |
|---|---|---|
| **Puño divergente** | Ya no marca (se quita la marca del juego). | Igual: Onda, Impacto retardado, Doble eco. |
| **Golpe sísmico** | Sigue aturdiendo (los monstruos se quedan quietos, se entiende solo). Los escombros quedan solo de adorno y se desvanecen. | Igual: Réplica, Área grande, Grietas que dañan. |
| **Lanzar escombros** | Igual. | Se divide en 3, Atraviesa y **Roca gigante (nuevo)**: la roca es el doble de grande y más lenta, golpea más ancho, hace 50 y sus astillas llegan a radio 24. Sustituye a «Usa escombros del suelo». |
| **Barrido** | Igual. | Doble giro, Más empuje y **Anillo de viento (nuevo)**: el giro suelta un anillo que se expande hasta 64 y hace 12 a los que alcanza. Sustituye a «Jala hacia ti» (te juntaba la horda encima; solo servía en combo). |
| **Embestida** | Ya no marca al final; el golpe final queda igual. | Igual: Más larga, Ida y vuelta, Deja estela. |
| **Ráfaga de puños** | Ya no pega doble a aturdidos; a cambio cada golpe sube de 6 a **9** a todos. | Igual: Más golpes, Remate final, Más ancha. |
| **Agarre y lanzamiento** | Igual (ya funcionaba solo). | Igual. |
| **Patada Manji** | Igual. | Igual: Caída doble, Más alto, Aturde. |
| **Sangre perforante** | **Ya no cuesta vida.** Animación nueva (sección 4). | Más fino y rápido, Abanico y Cura al matar (ahora es solo un premio: te cura 2 por monstruo). |

Juntos de dos sellos de la misma habilidad se quedan como estaban (eso no es sinergia entre habilidades).
Cómo se consiguen Ráfaga, Agarre, Patada y Sangre se decide en la etapa de jefes.

## 4. Sangre perforante redibujada

Hoy parece una línea de Paint. Nueva:
- **Pose:** Itadori junta las palmas y apunta (0.15 s); una gota se concentra entre sus manos.
- **Disparo:** el chorro sale de las manos y llega al final en 0.08 s (no aparece de golpe). Tiene **grosor**:
  centro claro rosado, cuerpo rojo oscuro, borde más oscuro, y ondula un poco a lo largo.
- **Gotas:** salpican hacia los lados y caen; **salpicadura** en cada monstruo atravesado y al final del rayo.
- **Final:** se adelgaza y desaparece en 0.25 s, dejando unas gotitas en el suelo que se desvanecen.
- «Más fino y rápido» = chorro más delgado y veloz; «Abanico» = 3 chorros desde las manos.

## 5. Entregas y costo aproximado

| Entrega | Qué lleva | Tiempo | Tokens |
|---|---|---|---|
| **A** | Todo automático, 3 botones nuevos, sin sinergias, sin marca, sellos Roca gigante y Anillo de viento con su dibujo | ~1 h | ~400 mil |
| **B** | Black Flash con botón: aro, timing, zona, letras, rayos nuevos, sonidos y opción «fácil» | ~1 h 30 min | ~600 mil |
| **C** | Sangre perforante redibujada | ~45 min | ~250 mil |

Cada entrega: yo dibujo mientras los ejecutores programan; revisor de dibujo y verificador en cada pieza; al final
capturas del juego en celular (y video corto del Black Flash) y el enlace para probarlo.
