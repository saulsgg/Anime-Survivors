# Itadori v3 — evoluciones, estrella, ulti con dedos, cartas sencillas (DISEÑO APROBADO por el dueño)

Reemplaza a `docs/diseno-habilidades-v2.md` (queda obsoleto) y a las partes de habilidades de
`docs/diseno-itadori-habilidades.md` y `docs/diseno-itadori-por-conseguir.md`.

**Ideas que mandan** (decisiones del dueño):
- Cada personaje sigue su historia. Itadori es el sencillo: pocas cosas, pero cada una pega fuerte.
- El juego es para el dueño y su sobrino (10–11 años): nada de combos ni sinergias que haya que leer.
- Todo es automático menos 3 botones: **esquivar**, **estrella** y **ulti**.
- Las animaciones y los sonidos buenos se concentran en la estrella y la ulti.
- Hay 3 evoluciones por partida: **básico**, **estrella** y **ulti**. Se pierden al acabar la partida.
  Pueden llegar pronto, tarde o nunca: hay suerte y también habilidad.
- Todos los números se ajustan después de jugar: lo que importa es la idea.

## 1. Las piezas de cada personaje
| Pieza | Itadori | Cómo evoluciona |
|---|---|---|
| Básico (solo) | Combo de puños + Patada Manji | 5 mejoras del básico → **Puños de energía maldita** (fuego azul) |
| Estrella (botón) | Puño divergente (a veces sale Black Flash) | 5 Black Flash → **Black Flash dominado** |
| Ulti (botón) | Forma Sukuna con todos sus ataques | 3 dedos de Sukuna → **Santuario** |
| Movimientos (solos, hasta 2) | Sangre perforante y Agarre (se ganan de los jefes) | — (idea para después, ver §6) |
| Tienda (entre partidas) | Mejoras para siempre compradas con monedas | — |

Lo que se **archiva** (se guarda apagado por si se usa en otro personaje): Barrido, Embestida, Sísmico, Escombros,
Ráfaga de puños, Black Flash como habilidad suelta (ahora vive en la estrella) y Patada Manji como habilidad suelta
(ahora vive en el combo). Se quitan los botones de habilidades y el modo manual.

**Botones:** esquivar (Espacio/Shift · control A), estrella (E · control B · botón en pantalla), ulti
(Q · control Y · botón en pantalla), pausa (Esc/P · Start).

## 2. Básico: combo con Patada Manji
- El combo pasa a tener 4 golpes: **puño, puño, remate y Patada Manji**.
  - Puños: 12 cada uno (antes 10).
  - Remate: 24.
  - **Patada Manji**: salta un poquito y cae dando un golpe alrededor de 30 de daño en un círculo de radio 34, con
    empuje fuerte.
- Sigue buscando al monstruo más cercano y también rompe cajas (las habilidades no apuntan a cajas).
- **Niveles del básico** (cada uno es una carta; salen en orden):
  | Carta | Qué da |
  |---|---|
  | Básico nivel 2 | +25 % de daño |
  | Básico nivel 3 | Golpeas 15 % más seguido |
  | Básico nivel 4 | +20 % de alcance y la Patada Manji más grande |
  | Básico nivel 5 | +25 % de daño y remate +40 % |
  | **¡EVOLUCIÓN!** | **Puños de energía maldita** (carta con marco especial) |
- La quinta carta es la evolución. Las cartas del básico **no salen en cada nivel**: se busca que la evolución llegue
  en promedio hacia el minuto 10. Con suerte antes del jefe, con mala suerte a mitad de la partida, y a veces nunca.
- **Puños de energía maldita** (dura toda la partida):
  - Suena fuerte al evolucionar y los puños de Itadori se prenden en **fuego azul** para siempre.
  - +50 % de daño del combo.
  - Cada golpe quema: 3 de daño cada 0.5 s durante 1.5 s.
  - La Patada Manji deja una onda azul de radio 44.

## 3. Estrella: Puño divergente → Black Flash
**Puño divergente** (botón):
- Golpe en dos tiempos, como en el anime: un primer impacto de **25** y, un instante después (0.25 s), el golpe de
  energía retrasado de **40**.
- Se recarga en 4 s. Si no lo presionas, **sale solo** 1 s después de cargarse (para cuando hay flojera).
- **Golpe a tiempo** (la parte de habilidad):
  - Justo cuando cae el golpe retrasado, el puño da un destello blanco.
  - Si en ese momento presionas otra vez (ventana de 0.12 s; con la opción «Black Flash fácil», 0.25 s), es un
    golpe a tiempo.
- **Probabilidad de Black Flash:**
  - Si sale solo o lo presionas sin atinarle: **1 de cada 25**.
  - Con golpe a tiempo: **1 de cada 8**.
  - Así, un jugador hábil junta los 5 en unos 4 minutos, y uno que deja que salga solo, en unos 8 minutos. Con mala
    suerte tarda más, o no sale.
- **Black Flash** (cuando sale):
  - Pantalla congelada un instante (0.12 s), destello negro y rojo, y letras grandes «BLACK FLASH».
  - Daño 180 al golpeado y 50 alrededor (radio 32).
  - Contador junto al botón: «⚡ 2/5».
- **Sellos** (máximo 2):
  | Sello | Qué cambia |
  |---|---|
  | Más daño | +35 % de daño del Puño y del Black Flash |
  | Destello mayor | El golpe y el Black Flash alcanzan +40 % de área |
  | Recarga rápida | Se recarga 25 % más rápido |
  | Concentración | El Black Flash sale 50 % más seguido (1/17 solo, 1/5 a tiempo) |

**Evolución: Black Flash dominado** (con 5 Black Flash en la partida):
- Itadori «entra en la zona»: al presionar sale un **anillo que se cierra** en 0.6 s. Si presionas cuando se cierra
  (ventana de 0.12 s, o 0.25 s en fácil), sale **Black Flash seguro**.
- Si aciertas, se recarga en solo 2 s. Si fallas, sale un golpe débil retrasado (15 + 10) y se recarga en 5 s.
- Si no presionas, sigue saliendo solo como Puño divergente, con su probabilidad de siempre.
- Al evolucionar, el botón cambia de dibujo y suena algo grande.

## 4. Ulti: forma Sukuna → Santuario
**Forma Sukuna** (desde el inicio):
- La ulti se llena matando, como hoy. Dura 15 s; recibes la mitad de daño y caminas un poco más rápido.
- **Ya no se eligen ataques**: en la forma siempre van **los 4 ataques rotando solos** (Desmantelar, Partir, Flecha
  de fuego y Red de cortes) más los zarpazos.
- **Dedos malditos es pasiva**: cada baja en forma alarga la forma 0.05 s (hasta 5 s más).
- Como ahora van los 4 juntos, la forma pega más; si se siente demasiado fuerte, se baja su daño general.

**Evolución: Santuario** (con 3 dedos de Sukuna en la partida):
- Mientras dura la forma, **el botón de ulti se vuelve el botón del Santuario**. Tú decides cuándo abrirlo, una vez
  por cada forma.
- La primera vez de la partida sale la **cinemática completa**. Las siguientes, una **versión corta de unos 2 s**.
- Como cuesta más conseguirlo, **pega más**: de unos 12 a unos **20 de daño por segundo** a cada monstruo dentro.
  Sigue durando 12 s, con un círculo de radio 130.

**Sellos de la ulti** (máximo 2; los del Santuario solo salen ya evolucionado):
| Sello | Qué cambia |
|---|---|
| Forma más larga | +4 s de forma |
| Ulti más rápida | El medidor se llena 25 % más rápido |
| Santuario más grande | +25 % de radio |
| Santuario más fuerte | +30 % de daño |

**La caja «dedo»** se cambia por la **Esfera de energía maldita**: llena la ulti igual que hoy, para no confundirla
con los dedos de verdad.

## 5. Caza de dedos (los 3 a la vez)
- Al empezar la partida sale un aviso: **«Hay 3 dedos de Sukuna en la ciudad»**, y al borde de la pantalla aparecen
  **3 flechas** que apuntan a cada uno, con su distancia.
- Cada dedo está en un **altar maldito**, a distinta distancia y con distinta dificultad (cambian de lugar en cada
  partida):
  | Altar | Distancia | Guardianes |
  |---|---|---|
  | Cerca | unas 2 pantallas | 12 monstruos |
  | Medio | unas 4 pantallas | 20 monstruos + 1 élite |
  | Lejos | unas 6 pantallas | 30 monstruos + 2 élites |
- Los guardianes aparecen cuando te acercas al altar, se hacen más fuertes con el minuto como todos, y **se quedan
  cuidando el altar**: no te persiguen por todo el mapa.
- **Barrera maldita:** el altar tiene una cúpula oscura con un sello y el contador «Guardianes 7/12».
  - No deja tomar el dedo hasta que mueren todos los guardianes.
  - Al morir el último, la barrera **se cae como tinta**, igual que se cierra el dominio.
  - Luego se toma el dedo con solo tocarlo: suena, sale «DEDO 2/3» y la flecha de ese altar desaparece.
- **El jefe del minuto 10 siempre suelta un dedo**, que cuenta igual. Si ya tienes los 3, en su lugar suelta una
  Esfera.
- Con 3 dedos: letras «¡LA ULTI EVOLUCIONA!», un sonido grande, y el botón de ulti cambia de dibujo.

## 6. Movimientos que salen solos: Sangre perforante y Agarre
- Itadori tiene **2 lugares** para movimientos automáticos.
- Al empezar no tiene ninguno. Se **ganan para siempre** cuando un jefe los suelta (ver §9). Desde entonces salen
  como carta «NUEVO» en cada partida.
- Historia: Itadori aprende la sangre de su hermano Choso.

**Sangre perforante** (se redibuja: un chorro de sangre con brillo y gotas, no una línea):
- Rayo de sangre de 55 de daño en línea de 160. Cuesta 4 de vida y sale cada 4 s.
- Sellos (máximo 2):
  - **Más fino y rápido:** sale cada 3 s y atraviesa más.
  - **Abanico:** salen 3 rayos.
  - **Cura al matar:** **muy poquito**, 1 de vida cada 5 bajas hechas con la sangre, como máximo 2 por disparo.

**Agarre y lanzamiento:**
- Agarra al más cercano y lo lanza contra los demás: 40 al lanzado y 35 al caer, en radio 28, con aturdimiento de
  1 s. Sale cada 6 s.
- A élites y jefes no los agarra: les da un golpe de 50.
- Sellos (máximo 2): **Lanza más lejos**, **Explota al caer** y **Agarra 2** (como en su diseño anterior, con +30 %
  de daño).

**Otras ideas para después** (no entran en esta etapa):
- **Evolución de movimientos:** Sangre perforante con sus 2 sellos podría evolucionar a **Supernova**, otra técnica
  de sangre que Itadori usa en el anime.
- **Seguro de mala suerte:** si vences 4 jefes seguidos sin que suelten un movimiento, el siguiente lo suelta seguro.
  Este sí lo propongo desde ya: es barato y evita frustración.

## 7. Cartas (más pocas, más fuertes)
- Al subir de nivel salen **3 cartas**.
- **La primera siempre es la recomendada**, con brillo y la palabra «Recomendada». El juego la elige en este orden:
  1. Lo que te acerca a una evolución (nivel del básico).
  2. Sellos de la estrella o de la ulti.
  3. Movimiento nuevo (si ya lo ganaste) o sello de un movimiento.
  4. Números.
- **Opción «Elegir solo»** (en Opciones, apagada al inicio): al subir de nivel el juego toma la recomendada, la
  enseña 1 segundo y sigue. Nadie tiene que tocar nada.
- **Cartas de números** (crudas, que se noten; cada una se puede tomar hasta 5 veces):
  | Carta | Qué da |
  |---|---|
  | Fuerza | +20 % de daño a todo |
  | Piernas ligeras | +12 % de velocidad |
  | Aguante | +40 de vida máxima y cura 40 |
  | Ritmo | La estrella y los movimientos se recargan 12 % más rápido |
  | Imán | Recoges la energía desde 50 % más lejos |
- Las cartas de básico de hoy (Golpe más fuerte, Más rápido, Brazos largos, Remate brutal) se vuelven los niveles
  del básico.
- Cuando ya no queda nada que mejorar sale **Onigiri** (cura 30 %).

## 8. Monedas y tienda de mejoras para siempre (en lugar de objetos de equipo)
Decisión del dueño: los objetos con rareza se quitan (números chiquitos y mucho que administrar). En su lugar, como
en Vampire Survivors, **mejoras permanentes** compradas con monedas.

- **Monedas:**
  - Algunos monstruos sueltan una moneda (poco seguido).
  - Las cajas pueden soltar un montón de monedas.
  - Los jefes sueltan una **bolsa grande**.
  - Al final de la partida te dan más según el tiempo que aguantaste y las bajas.
  - Se guardan para siempre y son las mismas para todos los personajes.
- La pantalla de equipo se vuelve la **Tienda**. Cada mejora tiene niveles y cada nivel cuesta más:
  | Mejora | Por nivel | Niveles |
  |---|---|---|
  | Fuerza | +5 % de daño | 5 |
  | Vida | +10 de vida máxima | 5 |
  | Velocidad | +3 % de velocidad | 3 |
  | Imán | +10 % de alcance del imán | 3 |
  | Ulti más rápida | El medidor se llena 5 % más rápido | 3 |
  | Suerte | Un poco más de Black Flash y más cartas buenas | 3 |
  | **Revivir** | Te levantas una vez por partida con media vida | 1 |
- Precios de partida (se ajustan jugando): el primer nivel cuesta 100 monedas y cada nivel siguiente cuesta el
  doble. Revivir cuesta 1500.
- Botón **«Devolver monedas»** para reiniciar las compras y repartir otra vez.
- **Para después:** trajes de los personajes como premio de jefes, cuando haya más personajes.

## 9. Qué sueltan los jefes
| Jefe | Siempre | Con suerte |
|---|---|---|
| Minuto 10 | 1 dedo de Sukuna y una bolsa grande de monedas | 20 %: un movimiento que no tengas |
| Minuto 20 | Una bolsa de monedas más grande | 35 %: un movimiento que no tengas |
- Más el seguro de mala suerte (§6).
- Mientras no existan los jefes de verdad, todo esto se prueba con el jefe de prueba.

## 10. Arte y sonido nuevos
- **Arte (lo dibuja el director, con revisión):**
  - Puño divergente: dos impactos, el segundo azul oscuro y retrasado.
  - Black Flash redibujado: chispas negras con borde rojo y las letras «BLACK FLASH».
  - Anillo del Black Flash dominado.
  - Itadori con puños de fuego azul.
  - Altar, barrera maldita (con su caída en tinta), dedo, flecha del borde y Esfera.
  - Sangre perforante redibujada.
  - Íconos de cartas, de la moneda, de las mejoras de la tienda y de los botones evolucionados.
- **Sonidos (los da el dueño, o se buscan como los anteriores):** golpe a tiempo, Black Flash, evolución, dedo
  tomado, barrera que se cae y Santuario corto.

## 11. Entregas y costo
| Entrega | Qué incluye | Tiempo | Tokens |
|---|---|---|---|
| **A. Básico y cartas** | Combo con Manji, niveles y evolución de fuego azul, cartas nuevas, «Recomendada», «Elegir solo», quitar lo archivado y los botones de habilidades | ~1 h | ~700 mil |
| **B. Estrella** | Puño divergente con golpe a tiempo, Black Flash de suerte, contador, Black Flash dominado, sellos, arte nuevo | ~1.5 h | ~1 millón |
| **C. Ulti y dedos** | Forma con todo rotando, Dedos pasiva, altares con barrera y guardianes, flechas, Santuario evolucionado con cinemática corta, Esfera, sellos de ulti | ~2 h | ~1.2 millones |
| **D. Movimientos, tienda y botín** | Sangre (redibujada) y Agarre como desbloqueos, monedas, tienda de mejoras para siempre, botín de jefes con el jefe de prueba | ~1.5 h | ~900 mil |

- Total: unas 6 h y unos 3.8 millones de tokens.
- Las entregas B, C y D pasan de 1 hora o de 1 millón de tokens: antes de cada una aviso y espero tu «sí».
- Después siguen las etapas ya aprobadas: jefe del minuto 10 (con tu modelo), jefe del minuto 20 con dominio y
  choque de dominios.
