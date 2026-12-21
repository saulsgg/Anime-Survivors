# Medidas de los dibujos nuevos (noche de la forma)

Lista fija de hojas que dibuja el director. Los ayudantes programan contra estas medidas.
Mientras el dibujo final no esté, en `juego/arte/` hay un borrador del mismo tamaño (formas simples):
el código no cambia cuando llega el dibujo final.

Cómo registrarlas: desde el archivo del módulo, `registraArte(nombre, cuadros, renglones, sinEspejo)`
(ver `juego/base.js`). Las hojas del héroe van con `sinEspejo = false` (necesitan espejo y versión blanca);
todo lo demás con `true`. Hoja con renglones: el cuadro (renglón r, columna k) es `cuad[r * n + k]`.

"Ancla" = qué punto del dibujo va en la posición indicada. Si no se dice, es el centro del cuadro.

## Forma Sukuna (`juego/forma.js`)

| Hoja | Cuadros × renglones | Celda | Uso y ancla |
|---|---|---|---|
| `heroe-forma` | 10 × 1 | 18×28 | Igual que `heroe` (mismos cuadros: quieto 0-1, caminar 2-9) con tatuajes y ojos rojos. Espejo sí. |
| `heroe-forma-golpes` | 10 × 6 | 26×28 | Igual que `heroe-golpes` (mismas poses y columnas). Espejo sí. Los zarpazos usan las poses 0, 1 y 3. |
| `heroe-forma-esquivar` | 3 × 1 | 26×28 | Igual que `heroe-esquivar`. Espejo sí. |
| `forma-aura-atras` | 4 × 1 | 32×40 | Aura oscura detrás del héroe, en bucle (0.1 s por cuadro). Ancla: (16, 38) = pies del héroe. |
| `forma-aura-frente` | 4 × 1 | 32×40 | Chispas rojas delante del héroe, en bucle (0.1 s). Misma ancla. |
| `forma-entrada` | 6 × 1 | 40×48 | Estallido de aura sobre el héroe al transformarse (0.6 s, 0.1 s por cuadro). Ancla (20, 46) = pies. |
| `forma-viento` | 5 × 1 | 128×128 | Anillo de viento oscuro que sale (radio 60). Centro = pecho del héroe (y − 12). 0.06 s por cuadro. |
| `zarpazo-arco` | 3 × 8 | 32×32 | Media luna del zarpazo. Renglón = dirección (`renglonDireccion`). Centro = pecho + dirección × 15. 0.05 s por cuadro. |
| `zarpazo-cruz` | 4 × 1 | 40×40 | La cruz del tercer zarpazo. Centro = pecho + dirección × 18. 0.05 s por cuadro. |
| `desmantelar` | 4 × 4 | 24×24 | Un corte instantáneo sobre el monstruo. Renglón = inclinación al azar (0 a 3). Centro = centro del monstruo. 0.04 s por cuadro. También se usa dentro del Santuario. |
| `partir` | 5 × 1 | 24×48 | Corte vertical grande sobre el monstruo. Centro = centro del monstruo. 0.05 s por cuadro. |
| `red-cortes` | 5 × 1 | 88×88 | Cuadro de 80×80 de cortes alrededor del héroe. Centro = pecho. 0.05 s por cuadro. |
| `flecha-carga` | 4 × 1 | 24×24 | Fuego que se junta en la mano mientras carga (1 s, en bucle). Centro = pecho + dirección × 8. |
| `flecha` | 2 × 8 | 32×32 | La flecha volando. Renglón = dirección. Centro = posición de la flecha. 0.05 s por cuadro. |
| `fuego-suelo` | 3 × 1 | 12×12 | Fuego en el suelo (2 s, en bucle 0.1 s). Ancla (6, 10). Se pinta en la capa `suelo`. |
| `santuario-templo` | 8 × 1 | 96×80 | Templo roto. Cuadros 0-5: se levanta (0.08 s cada uno); 6-7: quieto, en bucle (0.2 s). Ancla (48, 78) = 10 px arriba del centro del domo. Va detrás de todo (capa `suelo`). |
| `santuario-suelo` | 2 × 1 | 128×100 | Suelo oscurecido con tramado, óvalo de 120×96. Centro = centro del domo. Capa `suelo`, en bucle 0.25 s. |
| `santuario-pared` | 4 × 1 | 128×100 | Pared ovalada de cortes (borde del óvalo 120×96). Centro = centro del domo. En bucle 0.08 s. Mitad de arriba en la capa `suelo` (detrás de los personajes); mitad de abajo en la capa `encima` (como el arco del Barrido). |
| `santuario-rompe` | 6 × 1 | 136×108 | Estallido al terminar. Centro = centro del domo. 0.07 s por cuadro. |

Botones (24×24 por celda, 2 celdas: 0 = listo, 1 = en espera/gris; se pintan con `pintaBoton`):
`boton-desmantelar`, `boton-partir`, `boton-flecha`, `boton-red`, `boton-dedos` (Dedos malditos es pasiva: siempre celda 0).

Botón grande de la ulti (36×36 por celda, 2 celdas: 0 = lleno, 1 = vacío/gris; se llena de abajo arriba con `pintaBoton`):
`boton-forma` (llenándose y listo para transformarse) y `boton-santuario` (durante la forma, se cambia por este).

## Habilidades por conseguir (`juego/habilidades/*.js`)

| Hoja | Cuadros × renglones | Celda | Uso y ancla |
|---|---|---|---|
| `blackflash` | 6 × 1 | 64×64 | Destello negro con rayos y chispas rojas. Centro = centro del monstruo golpeado. 0.05 s por cuadro. |
| `blackflash-normal` | 3 × 1 | 24×24 | Golpe normal (sin destello). Centro = centro del monstruo. 0.04 s. |
| `rafaga` | 4 × 8 | 40×40 | Lluvia de puños al frente, en bucle mientras dura (0.05 s). Renglón = dirección. Centro = pecho + dirección × 20. |
| `agarre-caida` | 5 × 1 | 64×48 | Golpe al caer el lanzado (radio 28). Ancla (32, 30) = donde cae. 0.06 s. |
| `heroe-patada` | 3 × 1 | 26×32 | Héroe en el aire: 0 despega, 1 arriba (encogido), 2 patada hacia abajo. Espejo sí. Ancla: centro abajo (13, 31) = pies. |
| `patada-impacto` | 5 × 1 | 96×64 | Golpe en el suelo al caer (radio 44). Ancla (48, 36) = donde cae. 0.06 s. Capa `suelo`. |
| `sangre-punta` | 3 × 1 | 16×16 | Destello en la punta y en el origen del rayo. Centro = punto. 0.04 s. El rayo mismo se pinta por código en pixeles enteros (rectángulos de 1 px: borde `#5c1030`, medio `#b0203a`, centro `#fcfbf9`). |

Botones (24×24, 2 celdas): `boton-blackflash`, `boton-rafaga`, `boton-agarre`, `boton-patada`, `boton-sangre`.

`marca` se redibuja más grande para que se vea mejor: pasa a 2 cuadros de 11×11. Se pinta igual que hoy (encima de la cabeza).

## Entrega A (noche v3)

Hojas del fuego azul de la evolución del básico (ya dibujadas en `herramientas/noche_v3_arte.py`; todas `sinEspejo = true`; registradas en `juego/reglas.js`).

| Hoja | Cuadros y celda | Uso | Tiempo por cuadro | Ancla |
|---|---|---|---|---|
| `fuego-azul` | 4 × 12×12 | En las dos manos todo el tiempo: quieto o caminando en (x−5, y−11) y (x+5, y−11) desde los pies, ajustado a ojo; al golpear, una en pecho + dirección × 10 | 0.08 s | Centro abajo (6, 11) |
| `golpe-azul` | 4 × 20×20 | Reemplaza al impacto normal cuando está evolucionado | 0.04 s | Centro |
| `quema-azul` | 3 × 8×8 | Sobre la cabeza del monstruo que se quema | 0.1 s | — |
| `onda-azul` | 5 × 96×64 | Onda de la Manji; capa del suelo | 0.06 s | (48, 36) |

## Entrega B (noche v3)

Hojas ya dibujadas (todas `sinEspejo = true`). Las registra `juego/habilidades/divergente.js` (eco, anillo, rayo) y `juego/cartas.js` (letras).

| Hoja | Cuadros y celda | Uso | Tiempo por cuadro | Ancla |
|---|---|---|---|---|
| `divergente-eco-oscuro` | 5 × 48×48 (240×48) | Golpe retrasado del Puño divergente (reemplaza a `divergente-eco`) | 0.06 s | Centro, sobre el monstruo |
| `bf-letras` | 2 × 156×24 (312×24) | «BLACK FLASH» arriba al centro: cuadro 0 por 0.06 s, luego cuadro 1 por 1 s | — | Arriba al centro (y = 48), a 1 pixel del juego |
| `anillo-dominado` | 8 × 64×64 (512×64) | Anillo que se cierra (estrella dominada); el cuadro 7 es la ventana de acierto | 0.075 s (cuadro 7: 0.12 s, 0.25 s en fácil) | Centro = pecho del héroe |
| `rayo-bf` | 1 × 10×12 | Icono del contador «2/5» junto al botón de la estrella | — | Esquina superior izquierda del contador |
| `evo-letras` | 1 × 3 renglones de 144×28 (144×84) | «¡EVOLUCIÓN!»: 0 azul (básico), 1 rojo (Black Flash dominado), 2 morado (ulti) | — | Centro, a 32 % de la altura |

## Entrega C (ulti y caza de dedos)

Medidas con PIL de las hojas usadas por `juego/altares.js` (y `forma.js` / `objetos.js`). Todas son tiras horizontales; el renglón es la dirección de `renglonDireccion` cuando hay varios.

| Hoja | Archivo (px) | Cuadro | Cuadros | Ancla / uso |
|---|---|---|---|---|
| `altar` | 64×32 | 32×32 | 2 (0 con dedo, 1 vacío) | (16, 31), sólido |
| `barrera` | 256×56 | 64×56 | 4, en bucle cada 0,12 s | (32, 53), sobre el altar |
| `barrera-cae` | 384×56 | 64×56 | 6, una vez a 0,08 s | (32, 53) |
| `flecha-borde` | 12×96 | 12×12 | 1 por renglón, 8 renglones | centro del cuadro, pegada al borde (margen 18) |
| `esfera` | 48×12 | 12×12 | 4, en bucle cada 0,12 s | centrada (en el suelo, como los demás objetos) |
| `evo-letras` | 144×84 | 144×28 | 3 renglones (el 2 es el morado) | letrero(`'evo'`, 2) |
| `boton-santuario` | 72×36 | 36×36 | 2 (color / gris) | botón de la ulti ya evolucionada |
| `objeto-dedo` | 12×12 | 12×12 | 1 | dedo de verdad que suelta el jefe del minuto 10 |

Decisiones de la entrega C: 1 pantalla = 360 px (altares a ~2, ~4 y ~6 pantallas); el altar «sólido» es un círculo de 11 px (la barrera, de 30 px); el contador muestra «vivos/total»; los avisos «DEDO n/3» y «LA ULTI EVOLUCIONA» salen con el aviso de texto de la forma; sin los 3 dedos el botón de la ulti en forma queda apagado (no hay Santuario).

## Entrega D (monedas, tienda, botín, sangre)

| Hoja | Archivo (px) | Cuadro | Cuadros | Ancla / uso |
|---|---|---|---|---|
| `moneda` | 32×8 | 8×8 | 4, bucle cada 0,1 s | abajo al centro (suelo) |
| `bolsa-monedas` | 16×16 | 16×16 | 1 | abajo al centro; salta un poco al caer; vale 100 (jefe min. 10 y de prueba) o 200 (min. 20) |
| `icono-moneda` | 10×10 | 10×10 | 1 | contador de la partida y precios de la tienda |
| `sangre-gota` | 24×6 | 6×6 | 4, a 0,08 s | centro; sale de los puntos del rayo y de los monstruos golpeados |
| `mejora-fuerza/vida/velocidad/iman/ulti/suerte/revivir` | 24×24 | 24×24 | 1 | tienda, dibujada al doble (48×48) |
| `boton-sangre`, `boton-agarre` | 48×24 | 24×24 | 2 (cuadro 0 = color) | cuadro 0 flota en el suelo como botín de movimiento |

El rayo de sangre se dibuja en código (6 lienzos, cada 0,045 s): sale, lleno (borde 5, medio 3, brillo 1, centro blanco a rayas) y se seca (borde 3, luego 1, cortado).
