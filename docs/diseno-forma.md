# Forma Sukuna (la ulti de Itadori) — diseño escrito (2.ª versión, ESPERA EL «SÍ» DEL DUEÑO)

Parte de lo ya aprobado en `docs/diseno-juego.md` (sección 7, «Ulti: forma Sukuna»). Aquí van las reglas exactas.
Hoy el botón de ulti existe pero no hace nada.

Medidas en pixeles del juego (la pantalla mide 270 de ancho). Referencia: el Puño divergente hace 20 + 30 cada 4 s;
un monstruo normal aguanta 10–40 al principio y los monstruos ganan vida con el tiempo.

---

## 0. Aspecto y nombres (corregido con el dueño)

**Nombres: los originales** (decisión del dueño): Forma Sukuna, Desmantelar, Partir, Flecha de fuego, Red de cortes,
Dedos malditos y Santuario Malévolo incompleto.

**Aspecto: sigue siendo él, transformado.** Pelo **rosa igual** (no gris). Se toman rasgos generales del personaje,
dibujados por nosotros y sin copiar arte oficial (igual que con Itadori): **tatuajes negros** en la cara (rayas bajo
los ojos y en la frente), **segundo par de ojos** que se abre bajo los suyos al transformarse, mirada más fiera y
**aura** oscura a su alrededor mientras dura la forma. La cabeza del dibujo del dueño se respeta: solo se le agregan
encima los tatuajes y los ojos.

**Dos opciones para la muestra:**

| | Opción 1 — con uniforme | Opción 2 — sin camisa |
|---|---|---|
| Qué se ve | Uniforme igual; tatuajes en cara y manos | Se quita la camisa: torso con tatuajes en pecho y brazos |
| Costo | Barato: solo se pintan encima de los cuadros que ya existen | Más caro: hay que redibujar el torso en caminar, zarpazos y esquivar (+~1 h y ~400 mil tokens en la entrega 1) |

Colores de sus efectos: cortes **blancos con filo negro**; aura negra con chispas rojas. El rojo se permite solo en la
entrada y en el aura (como la excepción que ya tenía el destello negro); los ataques enemigos siguen siendo el rojo
más vivo.

---

## 1. Cómo se llena y cómo se activa

- **Se llena matando:** cada monstruo da 1 punto, los fuertes 3, élites 15 y jefes 40. Se llena con 100.
  Meta: la primera vez cerca del minuto 2 y después cada 1.5 min más o menos (se ajusta jugando).
- El botón de ulti se llena de abajo hacia arriba; lleno, brilla y late. **No se llena mientras dura la forma.**
- **Solo con el botón, siempre manual**, también cuando el juego está en automático (PC: tecla Q). Nunca se activa sola.

## 2. La transformación (entrada, duración, salida)

- **Entrada (0.6 s):** el juego se congela un instante, la pantalla se oscurece, le salen los tatuajes, se abren los
  ojos, estalla el aura y sale un viento que **empuja a todos** alrededor (radio 60) y hace 20 de daño. Temblor y vibración.
  No le hacen daño mientras se transforma.
- **Duración: por decidir.** Recomendado: **15 s pero más fuerte** (+30 % a todo lo de abajo) y que Dedos malditos la
  alargue (hasta 25 s). Alternativa: 20 s con los números de abajo. Se deja fácil de cambiar para ajustarlo jugando.
  Arriba, junto al reloj, una barrita negra que se vacía.
- **Mientras dura:**
  - Recibe **la mitad de daño** y camina un 15 % más rápido.
  - El básico y las 4 habilidades de Itadori se cambian por los de la forma.
  - Las habilidades de Itadori **siguen recargándose** por dentro: al volver, salen listas.
  - Los golpes de la forma ganan fuerza con el minuto de la partida igual que los monstruos ganan vida, así la forma
    se siente igual de fuerte en el minuto 2 que en el 18.
- **Salida:** al acabarse el tiempo el héroe vuelve a ser Itadori con un tropezón
  corto (0.3 s) y **1 s sin recibir daño**.

## 3. Básico de la forma: zarpazos

- Combo automático de 3 zarpazos al monstruo más cercano, **más rápido que los puños** (un zarpazo cada 0.25 s).
- Alcance un poco mayor que el puño: media luna de 30 al frente. Daño: 12, 12 y el 3.º es una **cruz** (dos cortes)
  de 20 que corta más ancho. Sin empuje (los cortes no avientan; por eso conviene juntar con el Barrido antes).
- **Dibujos:** 3 poses de brazos con la mano abierta tipo garra (sobre las poses de golpe que ya existen), media
  luna de corte en sus 8 direcciones, la cruz.

## 4. Sus 5 habilidades (eliges 3)

Como en el diseño aprobado: antes de jugar se eligen 3 de 5. **La pantalla de equipamiento todavía no existe**
(es el punto 5 del orden), así que mientras tanto **el juego toma 3 al azar en cada partida** y las anuncia al
transformarse; así las pruebas todas. Cuando exista el equipamiento, las eliges tú.

En la forma, el arco de botones muestra **las 3 elegidas**; el 4.º hueco queda vacío. En automático salen solas.

| Habilidad | Qué hace | Números |
|---|---|---|
| **Desmantelar** | Cortes que aparecen de golpe sobre monstruos a distancia, sin viajar: una línea fina blanca y negra sobre cada uno y se abren. | Cada 1.2 s, 3 cortes a 3 monstruos al azar hasta 110. 18 cada uno. |
| **Partir** | Un solo corte grande al monstruo con más vida cercano; hace más daño cuanta más vida tenga (para fuertes, élites y jefes). | Cada 3 s, hasta 90. 25 + 20 % de su vida actual (en jefes, tope de 300). |
| **Flecha de fuego** | Junta fuego en la mano (1 s, se puede caminar) y dispara una flecha que atraviesa todo en línea hacia donde hay más monstruos. Deja la línea ardiendo. | Cada 6 s. 80 a todo lo que toca; el fuego dura 2 s y hace 6 cada 0.4 s. |
| **Red de cortes** | Una cuadrícula de cortes aparece alrededor del héroe y se cierra de golpe. | Cada 4 s. Cuadro de 80×80, 22 a todo lo que esté dentro. |
| **Dedos malditos** | Sin botón (siempre activa): cada baja alarga la forma. Su hueco muestra cuántos segundos lleva ganados. | +0.15 s por baja, máximo +10 s por forma. |

**Dibujos nuevos:** el corte fino del Tajo (3 cuadros), el corte grande que parte (4 cuadros), la mano con fuego y la
flecha (2 + 2 cuadros), el fuego en el suelo, la cuadrícula cerrándose (3 cuadros) y 5 botones nuevos.

## 5. Remate fijo: Santuario Malévolo incompleto

- **Solo con el botón** (decisión del dueño): durante la forma, el botón de ulti se cambia por el Santuario. Una vez por
  forma. Si se acaba la forma sin usarlo, se pierde.
- Pendiente: ¿usarlo **acaba la forma** en ese momento o la forma sigue? Recomendado: **la forma sigue** (así nunca
  castiga usarlo pronto).
- Zona de radio 60 donde está el héroe: un templo incompleto, unas columnas y un techo roto que se levantan del
  suelo. Dura 4 s y se queda en su lugar.
- **Daño (recomendado, mezcla):** a los monstruos **comunes los mata al instante** al tocar la zona (se deshacen en
  cortes); **fuertes, élites y jefes** reciben 12 cada 0.2 s (con 4 s dentro, unos 240, y sube con el minuto). Así barre
  la horda pero no borra un jefe de un golpe.
- **Dibujos:** el templo levantándose (3 cuadros) y quieto, cortes al azar dentro de la zona, el borde de la zona.

## 6. Cómo se arma con Itadori
- **Juntar y cortar:** Barrido con «Jala hacia ti» o Golpe sísmico (aturde) justo antes de transformarte; la Red de
  cortes y el Santuario se comen al grupo entero.
- **Contra jefes:** Partir pega más cuanta más vida tenga el jefe.
- **Alargar:** Dedos malditos + Desmantelar y Red de cortes (matan muchos chicos) = forma mucho más larga.
- Al volver, las 5 habilidades de Itadori salen listas para usarse.

---

## 7. Orden de trabajo y costo aproximado

1. **Muestra barata del aspecto (A y B)** en el juego, capturas en celular. ~20 min, ~150 mil tokens.
2. **Entrega 1 (núcleo):** barra que se llena, entrada y salida, aspecto elegido en todas sus poses, zarpazos,
   Santuario, Desmantelar, Partir y Red de cortes. ~2 h, ~1.2 millones de tokens.
3. **Entrega 2:** Flecha de fuego, Dedos malditos y la elección al azar de 3 de 5. ~1 h, ~600 mil tokens.

En cada entrega: yo dibujo mientras los ejecutores programan; revisor y verificador en cada pieza; al final
capturas en celular y el enlace del juego para que la pruebes.

## Preguntas para el dueño
1. ¿Muestra con las dos opciones (con uniforme / sin camisa)?
2. Duración: ¿15 s más fuerte (recomendado) o 20 s?
3. Santuario: ¿la forma sigue después de usarlo (recomendado) o se acaba?
4. Daño del Santuario: ¿mata al instante a los comunes y daño fuerte al resto (recomendado)?
