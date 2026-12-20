# Forma Sukuna (la ulti de Itadori) — diseño escrito (ESPERA EL «SÍ» DEL DUEÑO)

Parte de lo ya aprobado en `docs/diseno-juego.md` (sección 7, «Ulti: forma Sukuna»). Aquí van las reglas exactas.
Hoy el botón de ulti existe pero no hace nada.

Medidas en pixeles del juego (la pantalla mide 270 de ancho). Referencia: el Puño divergente hace 20 + 30 cada 4 s;
un monstruo normal aguanta 10–40 al principio y los monstruos ganan vida con el tiempo.

---

## 0. Aspecto y nombres (diseño propio)

Como quedó avisado, la forma lleva **figura, colores y nombres propios**; se conservan las mecánicas que pediste.
**La cabeza de tu dibujo no se toca**: la forma es tu mismo héroe con otros colores y marcas encima (así además
sirven todos los cuadros de caminar, golpes y esquivar que ya existen).

**Dos opciones de aspecto** (primero una muestra barata con las dos, en el juego):

| | Opción A — «Tinta» (recomendada) | Opción B — «Brasa» |
|---|---|---|
| Pelo | Gris ceniza casi blanco | Negro con puntas naranja brasa |
| Piel | Grietas negras de tinta que suben del cuello a una mejilla (solo un lado) | Grietas que brillan naranja |
| Ojos | Brillo dorado pálido | Brillo naranja |
| Capucha | La roja se vuelve negra | La roja se vuelve gris oscuro |
| Sus cortes | Negro con filo blanco (como pincelada de tinta) | Naranja y blanco |

Recomiendo A: el negro con blanco se distingue de todo lo demás (azul = Itadori, rojo = peligro, oro = premio,
naranja = solo la Flecha de brasa) y en la prueba en grises resalta más.

**Nombres propuestos** (los tuyos quedan como referencia; el juego muestra los nuevos):

| Lo que pediste | Nombre en el juego |
|---|---|
| Forma Sukuna | **Forma del Rey de Tinta** |
| Desmantelar | **Tajo invisible** |
| Partir | **Corte a la medida** |
| Flecha de fuego | **Flecha de brasa** |
| Red de cortes | **Red de cortes** |
| Dedos malditos | **Banquete** |
| Santuario Malévolo incompleto | **Templo roto** |

---

## 1. Cómo se llena y cómo se activa

- **Se llena matando:** cada monstruo da 1 punto, los fuertes 3, élites 15 y jefes 40. Se llena con 100.
  Meta: la primera vez cerca del minuto 2 y después cada 1.5 min más o menos (se ajusta jugando).
- El botón de ulti se llena de abajo hacia arriba; lleno, brilla y late. **No se llena mientras dura la forma.**
- **Se activa siempre con el botón** (también en automático; PC: tecla Q). No se activa sola.

## 2. La transformación (entrada, duración, salida)

- **Entrada (0.6 s):** el juego se congela un instante, la pantalla se oscurece, el héroe se llena de tinta de abajo
  hacia arriba y sale una onda que **empuja a todos** alrededor (radio 60) y hace 20 de daño. Temblor y vibración.
  No le hacen daño mientras se transforma.
- **Dura 20 s.** Arriba, junto al reloj, una barrita negra que se vacía.
- **Mientras dura:**
  - Recibe **la mitad de daño** y camina un 15 % más rápido.
  - El básico y las 4 habilidades de Itadori se cambian por los de la forma.
  - Las habilidades de Itadori **siguen recargándose** por dentro: al volver, salen listas.
  - Los golpes de la forma ganan fuerza con el minuto de la partida igual que los monstruos ganan vida, así la forma
    se siente igual de fuerte en el minuto 2 que en el 18.
- **Salida:** al acabarse el tiempo sale el **Templo roto** (abajo) y el héroe vuelve a ser Itadori con un tropezón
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
| **Tajo invisible** | Cortes que aparecen de golpe sobre monstruos a distancia, sin viajar: una línea fina blanca y negra sobre cada uno y se abren. | Cada 1.2 s, 3 cortes a 3 monstruos al azar hasta 110. 18 cada uno. |
| **Corte a la medida** | Un solo corte grande al monstruo con más vida cercano; hace más daño cuanta más vida tenga (para fuertes, élites y jefes). | Cada 3 s, hasta 90. 25 + 20 % de su vida actual (en jefes, tope de 300). |
| **Flecha de brasa** | Junta fuego en la mano (1 s, se puede caminar) y dispara una flecha que atraviesa todo en línea hacia donde hay más monstruos. Deja la línea ardiendo. | Cada 6 s. 80 a todo lo que toca; el fuego dura 2 s y hace 6 cada 0.4 s. |
| **Red de cortes** | Una cuadrícula de cortes aparece alrededor del héroe y se cierra de golpe. | Cada 4 s. Cuadro de 80×80, 22 a todo lo que esté dentro. |
| **Banquete** | Sin botón (siempre activa): cada baja alarga la forma. Su hueco muestra cuántos segundos lleva ganados. | +0.15 s por baja, máximo +10 s por forma. |

**Dibujos nuevos:** el corte fino del Tajo (3 cuadros), el corte grande que parte (4 cuadros), la mano con fuego y la
flecha (2 + 2 cuadros), el fuego en el suelo, la cuadrícula cerrándose (3 cuadros) y 5 botones nuevos.

## 5. Remate fijo: Templo roto

- Sale **al final de la forma**, o antes si tocas el botón de ulti durante la forma (sirve para usarlo justo cuando
  la horda te rodea; la forma se acaba en ese momento).
- Una zona de radio 60 aparece donde está el héroe: un templo incompleto, solo unas columnas y un techo roto que se
  levantan del suelo en tinta. **Durante 4 s corta a todo lo que esté dentro: 8 de daño cada 0.2 s.**
- Se queda en su lugar; el héroe, ya como Itadori, puede seguir peleando dentro.
- **Dibujos:** el templo levantándose (3 cuadros) y quieto, cortes al azar dentro de la zona, el borde de la zona.

## 6. Cómo se arma con Itadori
- **Juntar y cortar:** Barrido con «Jala hacia ti» o Golpe sísmico (aturde) justo antes de transformarte; la Red de
  cortes y el Templo roto se comen al grupo entero.
- **Contra jefes:** Corte a la medida pega más cuanta más vida tenga el jefe.
- **Alargar:** Banquete + Tajo invisible y Red de cortes (matan muchos chicos) = forma mucho más larga.
- Al volver, las 5 habilidades de Itadori salen listas para usarse.

---

## 7. Orden de trabajo y costo aproximado

1. **Muestra barata del aspecto (A y B)** en el juego, capturas en celular. ~20 min, ~150 mil tokens.
2. **Entrega 1 (núcleo):** barra que se llena, entrada y salida, aspecto elegido en todas sus poses, zarpazos,
   Templo roto, Tajo invisible, Corte a la medida y Red de cortes. ~2 h, ~1.2 millones de tokens.
3. **Entrega 2:** Flecha de brasa, Banquete y la elección al azar de 3 de 5. ~1 h, ~600 mil tokens.

En cada entrega: yo dibujo mientras los ejecutores programan; revisor y verificador en cada pieza; al final
capturas en celular y el enlace del juego para que la pruebes.

## Preguntas para el dueño
1. ¿Aspecto A (Tinta) o B (Brasa)? (Lo verás en la muestra; dime si alguna no te gusta desde ya.)
2. ¿Te quedan los nombres nuevos, o cambias alguno?
3. ¿Está bien que mientras no haya equipamiento salgan 3 al azar por partida?
