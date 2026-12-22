# Progreso

## Plan de etapas
| # | Etapa | Qué se ve al final |
|---|---|---|
| 0 | Preparación y tema | Forma de trabajar lista, tema y orientación elegidos |
| 1 | Prototipo jugable | Moverse, enemigos, ataque automático, con figuras simples. Instalable, pantalla completa y fluido en celular |
| 2 | Arte base | Héroe, 3 enemigos, 1 escenario e interfaz en pixel art final |
| 3 | Progresión | Experiencia, subir de nivel, elegir mejoras, primeras 6 armas |
| 4 | Partida completa | Evoluciones de armas, jefes, oleadas por minuto, partidas de 15–30 min |
| 5 | Contenido | Más personajes y escenarios, menú, progreso guardado |
| 6 | Todos los dispositivos | Teclado, control, Fold abierto/cerrado, sonidos del usuario |
| 7 | Pulido | Equilibrio, efectos y ajustes finales |

## Etapa 0 — Preparación y tema (en curso)
- Hecho: `CLAUDE.md`, `docs/forma-de-trabajar.md`, ayudantes en `.claude/agents/` (lector, verificador, ejecutor), `.claude/settings.json` (compactación cerca de 200 mil tokens).
- Muestras baratas de tema: `assets/demos/e0-tema-a-neon.png`, `assets/demos/e0-tema-b-santuario.png`.
- Recomendación: celular en **vertical**; en Fold abierto y PC la vista se ensancha sola.

### Decisiones del usuario
- Tema: **lugares icónicos del anime** (cada escenario es uno). Primero: Shibuya (estilo Jujutsu Kaisen). Se descartan A y B como temas únicos.
- Formato **vertical** con **cámara más alejada** (resolución base 270×480, 50 % más de mapa que la primera muestra).
- El juego tendrá **ultis** (botón abajo a la derecha que se carga).

### Muestra 2
- `assets/demos/e0-shibuya-ulti.png`: Shibuya jugando y con la ulti «Expansión de dominio».
- El usuario aprobó la **Expansión de dominio**: «es justo lo que buscaba».
- Pendiente: hablar de cómo se carga la ulti (recomendado: con enemigos derrotados) y la lista de escenarios (Shibuya, Aldea de la Hoja, Shiganshina, Namek, Distrito de los placeres).

### Sistema de calidad del pixel art (hecho)
- Skills `pixel-art` y `pixel-art-sprites` instaladas solo en este proyecto, leídas completas (nada raro). Origen y licencias: `.claude/ORIGEN-SKILLS.md`, `.claude/licencias/`.
- Ayudante `revisor-pixel` adaptado del de Pactaria. Programa propio `herramientas/revisar_pixel.py` (paleta, tamaño de pixel, transparencias y lámina de vistas: real, ×4, silueta y grises).
- Biblia de estilo `docs/estilo.md` con las lecciones de Pactaria. Paleta v1 de 31 colores en `assets/referencia/paleta.json` (se fija con el kit).

### Kit de estilo v0 (mostrado, no aprobado tal cual)
- Lámina: `assets/demos/e0-kit.png`; generador `herramientas/kit_estilo.py` (cada dibujo es una cuadrícula de letras, una por color de la paleta). Revisión: héroe 77, enemigo 76, captura 76.
- Lo que sí se queda: suelo oscuro de asfalto con paso de cebra (el claro se descartó), tamaños, captura de 90 enemigos, barra de experiencia y reloj arriba.
- Aclarado en la biblia: el héroe lleva contorno oscuro completo.

### Decisiones del usuario sobre el kit (aprobado el plan)
- **Héroe = Itadori**: pelo rosa con la parte de abajo oscura, uniforme azul marino con botones dorados y **sudadera roja con capucha** asomando (excepción al rojo, solo la capucha; anotarla en la biblia). Orillas azules más claras en el uniforme para que no se pierda en el suelo oscuro.
- **Ataque = golpes divergentes**: puño corto al frente con destello blanco y, medio segundo después, un aro de energía azul en el mismo lugar (segundo daño). Se descarta el tajo.
- **Ulti = Black Flash**: congelar un instante, colores invertidos, rayos negros con chispas rojas, golpe a todo lo que está en pantalla y temblor. El rojo se permite porque dura un segundo. **Se carga conectando golpes.**
- **Enemigo común = cabezas de mosca** (ojos saltones, alas, piel gris verdosa). La maldición deforme (carnosa, varios ojos, boca de dientes) queda para enemigos fuertes más adelante. Se descarta la maldición morada de un ojo.
- **Experiencia = residuos de energía maldita** en dorado. **Dedos de Sukuna** = premio raro (por ejemplo, de jefes).

### Cambio de rumbo: todo original
- No se dibujan personajes, técnicas, criaturas ni objetos tomados de un anime existente. El juego lleva **personajes y criaturas propios**, con nombre, forma y colores propios, en estilo anime. Lo de arriba (Itadori, Black Flash, cabezas de mosca, dedos de Sukuna) queda sin efecto como dibujo; se conservan las **mecánicas**.
- Se conserva: golpe en dos tiempos (puño + eco medio segundo después), ulti que se carga conectando golpes y pega a toda la pantalla, experiencia dorada, premio raro de jefes, suelo de cruce peatonal de noche.
- Escenarios: lugares reales o inventados (un cruce de ciudad de noche sí; aldeas o planetas de un anime, no). Lista pendiente.

### Bocetos baratos del kit v1 (mostrados, falta elegir)
- Lámina: `assets/demos/e0-kit-v1-bocetos.png`; generador `herramientas/kit_v1_bocetos.py`; piezas sueltas en `assets/kit/v1-bocetos/`. Revisión automática: todo dentro de la paleta.
- **Héroe A**: coleta alta rosa, chamarra blanca con cierre dorado. **Héroe B**: pelo blanco en picos, chamarra rosa abierta.
- Enemigos: **polilla de sombra** (enjambre, vuela), **paraguas de un ojo** (del folclor japonés, brinca), **glotón** (fuerte, 24×24, varios ojos y boca de dientes).
- Experiencia: **brasa** dorada. Ataque: **golpe doble** (destello blanco y luego eco azul en aro).
- Falta decidir: héroe A o B (y su nombre), si los enemigos van por buen camino, y la idea de la ulti original.

### Héroe aportado por el dueño (mostrado, falta elegir color)
- El dueño dibujó su propio héroe: `assets/aportes/heroe-original.png`. El director **no redibuja** personajes de un anime existente; lo que el dueño trae se mete al juego y se ajusta (tamaño, colores, acomodo). *(Regla vieja, ya no vale: el director sí redibuja a partir de los dibujos del dueño.)*
- `herramientas/heroe_aporte.py` lo reduce a su tamaño real (**18×26**) y hace dos versiones: `assets/aportes/heroe-real.png` (sus colores) y `assets/aportes/heroe-paleta.png` (colores de la paleta del juego). Lámina: `assets/demos/e0-heroe-aporte.png`.
- Falta decidir: versión A (sus colores) o B (paleta). Si se queda, el cuadro del héroe pasa de 16×24 a 18×26 en la biblia.
- Para animarlo (caminar, golpe) hacen falta más cuadros del dueño, o mover partes de su mismo dibujo.
- Los bocetos de héroe A y B originales quedan descartados si se usa este; enemigos, brasa y golpe doble siguen en pie.

**Adaptación al arte del juego (mostrada, falta su «sí»):** `heroe_aporte.py` también arma
`assets/aportes/heroe-juego.png` (paleta del juego + hombros con luz de arriba) y una caminata de
4 cuadros `assets/aportes/heroe-caminata.png`, hecha solo moviendo partes de su dibujo (cuerpo 1 px
abajo en el contacto, un pie levantado en cada paso). Lámina `assets/demos/e0-heroe-caminata.png` y
animación `assets/demos/e0-heroe-caminata.gif`. Si dice «sí»: héroe 18×26 en `docs/estilo.md`.

**Redibujo del director (boceto barato, mostrado, falta su «sí»):** al dueño no le gustó la
adaptación hecha moviendo sus pixeles. Acuerdo nuevo: el director **sí redibuja** tomando como base
los dibujos que el dueño aporte. `herramientas/heroe_redibujo.py` hace el héroe a 16×24 (tamaño de la
guía; sin las chispas rojas, que serían un efecto aparte) con caminata de 4 cuadros con piernas y
brazos: `assets/kit/heroe/`, lámina `assets/demos/e0-heroe-redibujo.png` y animación
`assets/demos/e0-heroe-redibujo.gif`. Aún sin ronda de revisor-pixel (es boceto).

**Cambio de estilo pedido por el dueño: «más pixel», plano y lo más chico posible** (para que
muchos poderes y animaciones salgan baratos). `herramientas/estilo_plano.py` prueba el héroe plano en
10×14 (mínimo elegido por el director; en 8×12 se pierden los picos del pelo) y 12×16, con polilla,
paraguas, brasa y suelo planos: `assets/kit/plano/`, lámina `assets/demos/e0-estilo-plano.png`.
Mostrado, falta su «sí». Al aprobar: reescribir `docs/estilo.md` (tamaños nuevos, colores planos, sin
luz de arriba ni brillos) y rehacer el kit en este estilo; el redibujo 16×24 queda como referencia.

**APROBADO por el dueño: estilo plano y héroe de 10×14** («así se va a quedar»; algún personaje puede
cambiar un poco por su complexión). `docs/estilo.md` ya quedó reescrita con estas reglas (tamaños chicos,
colores planos, contorno K completo, sin luz ni brillos, animaciones de 2–3 dibujos). Caminata del héroe
en plano: `assets/kit/plano/heroe-caminata.png`, lámina `assets/demos/e0-plano-caminata.png` y animación
`assets/demos/e0-plano-caminata.gif` (mostradas). Lo dibujado antes en 16×24 con volumen
(`kit_estilo.py`, `kit_v1_bocetos.py`, `heroe_redibujo.py`) queda solo como referencia.
Acuerdo vigente: el director redibuja a partir de los dibujos que aporte el dueño.

**CAMBIO DE RUMBO — DECISIÓN VIGENTE (manda sobre todo lo anterior de esta etapa):**
el dueño vio los enemigos en plano y el cruce simplificado (`assets/demos/e0-enemigos-cruce.png`) y **no le gustaron**:
todo soso y plano, enemigos todos morados, mapa muy lejos de su referencia. Queda así:
- **Estilo plano descartado.** Vuelven luces y sombras, al nivel de detalle de los dibujos del dueño. Cada personaje y
  enemigo con sus propios colores; la paleta deja de ser cerrada (se le agregan sus colores). `docs/estilo.md` ya está
  reescrita con esto. `herramientas/estilo_plano.py`, `horda_plana.py` y `assets/kit/plano/` quedan solo como referencia.
- **Héroes y personajes**: suben de tamaño y de detalle (cerca de 16 de ancho × 28–30 de alto, en vez de 10×14).
  **Complexión delgada**, como el personaje en que se basan: el dueño dijo que antes quedaron muy anchos. Base: su dibujo
  `assets/aportes/heroe-original.png` (una celda = 32 px de la imagen).
- **Enemigos**: sus cuatro dibujos (`assets/aportes/enemigo-*-original.png`) casi tal cual, a su tamaño y con sus colores.
  Único cambio permitido: aclararlos un poco o borde claro fino para que no se pierdan en el mapa oscuro.
- **Mapa**: su imagen `assets/aportes/mapa-shibuya-referencia.webp` es la base y debe verse como ella. Se reduce (una raya
  de cebra ≈ ancho del héroe), se limpia y se recorta en piezas para armar una ciudad sin fin, con grietas, charcos y
  parches en lugares variados. Sin animación (parpadeo de charcos, opcional después). Falta comprobar que al reducirla
  queda nítida: es lo primero a probar.
- Animación: caminata del héroe 4 dibujos, enemigos 2; los poderes son efectos aparte, sin redibujar al héroe.
- El dueño cree que se mezclaron reglas de otro proyecto suyo: ante la duda, mandan sus dibujos y lo que él diga.
- Trato: avisar y dar costo antes de cada paso; no empezar sin su «sí».

### Muestra detallada (mostrada, falta su «sí» y elegir héroe A o B)
- Lámina: `assets/demos/e0-muestra-detallada.png` (dos pantallas de celular 270×480 a ×4, una por opción de héroe).
  Se arma sola con `python3 herramientas/muestra_detallada.py` (también reescribe la paleta). Piezas en `assets/kit/detallado/`.
- **Mapa**: su imagen ya está al tamaño del juego (una raya de cebra ≈ 17 px ≈ ancho del héroe), no hubo que reducirla.
  Solo se limpió (más nitidez y 64 colores): `assets/kit/detallado/mapa-base.png`. Queda nítida y se parece a la suya.
- **Héroe** (`herramientas/heroe_detallado.py`, cuadrícula de letras): **A** 16×29, cabeza grande como su dibujo;
  **B** 16×30, más alto y esbelto. Los dos delgados (cuerpo de 10 px con contorno), uniforme aclarado con luz en mangas y
  orilla de las piernas, sin las chispas rojas (serán efecto aparte).
- **Enemigos**: sus cuatro dibujos reducidos a 1 pixel por celda, tal cual (`enemigo-*.png`). Para el juego
  (`enemigo-*-juego.png`): relleno aclarado ×1.2 y borde fino de 1 px de su propio color (arriba y a los lados).
  Sin eso el flaco, la masa y la bestia se perdían en el asfalto. Las alas blancas de la mosca no se tocaron.
- **Borde claro del héroe** (QUITADO en el paso 1, segunda ronda: al dueño le parecía calcomanía) (1 px, `#f4efe6`, por fuera de su contorno): con 64 enemigos en pantalla es lo que hace que
  se le encuentre al instante, también en grises. Es propuesta del director; el dueño puede quitarlo.
- **Paleta v2 abierta** en `assets/referencia/paleta.json`: base + colores del héroe, de cada enemigo y del mapa.
- **Ronda de revisor-pixel (la única):** héroe A 71, héroe B 77, pantalla A 72, pantalla B 74, todos «corregir».
  Fallas: A rechoncho y de piernas cortas; B con manos de 1 px; el héroe no resaltaba entre los enemigos. Ya corregido
  (más delgados, piernas más largas, manos de 2 px, borde claro, prueba con 64 enemigos). No se volvió a calificar
  (regla: una ronda). El revisor prefiere la B. Revisión automática: todo dentro de la paleta, pixel de 1×1.
- Costo real del paso: cerca de lo avisado (unos 40 minutos y 250 mil tokens).

### Respuesta del dueño a la muestra detallada (manda sobre lo de arriba)
- **Mapa y enemigos: bien.** Pero los colores se mezclan y algunos bichos pasan desapercibidos; propone contorno de otro color.
- **Héroe: rechazadas las dos opciones (A y B).** No se parecen a su dibujo ni al personaje; las cejas no le gustan y el
  héroe no encaja con el mapa. Causa (del director): se redibujó desde cero y se inventaron cosas que su dibujo no tiene
  (botones dorados, uniforme azul claro, otra cara, otra pose). Su dibujo: 18×26, uniforme casi negro, puños cerrados,
  ceja gruesa pegada al ojo, capucha roja. `herramientas/heroe_detallado.py` queda solo como referencia.
- **Tamaño:** siente todo muy chico frente al mapa, que se ve gigante. El director coincide: una sola raya de cebra mide
  lo mismo que el héroe entero. Salida propuesta: reducir el mapa a la mitad (ya probado: sigue nítido y cabe el cruce
  entero en la pantalla) y, si aún se ve chico, acercar un poco la cámara.

### Muestra corregida (mostrada, falta su «sí» y elegir cámara A o B)
- Imagen: `assets/demos/e0-muestra-corregida.png`. Se arma con `python3 herramientas/muestra_corregida.py`
  (piezas sueltas en `assets/kit/corregida/`). No volver a correr `muestra_detallada.py`: pisa la paleta con el héroe viejo.
- **Héroe (18×33):** la cabeza es su dibujo pixel por pixel (filas 0–15 de `heroe-original.png`, sin tocar). El cuerpo es
  nuevo pero solo con sus 12 colores: uniforme casi negro, capucha roja, puños cerrados; más delgado y con piernas más
  largas. Sin las chispas rojas (irán aparte, como efecto). Conserva el borde claro `#f4efe6`.
- **Mapa:** el suyo a la mitad (672×378), un poco más apagado (color ×0.85, brillo ×0.88), 64 colores. Como a la mitad no
  llena la pantalla a lo alto, en la muestra se repite en espejo hacia abajo; la ciudad sin fin de verdad es paso aparte.
- **Enemigos:** sus dibujos, aclarados ×1.2 y con contorno lila de 1 px (`#9a8ad6`) alrededor de todo el cuerpo.
- **Cámaras:** A = como ahora (270×480, ×4). B = más cerca (216×384, ×5; todo 25 % más grande). B es un recorte de la
  misma escena, por eso muestra menos enemigos.
- **Ronda de revisor-pixel (la única):** héroe 80 («corregir», casi pasa), pantalla A 82 (pasa), pantalla B 78 («corregir»).
  Dijo: cabeza idéntica a la del dueño; faltaría marcar mejor puños, cintura y un brillo en hombros y zapatos; el lila
  cargaba un poco; el mapa aún se ve algo grande; si hay que elegir, cámara B con ~20 % menos enemigos a la vista.
  Arreglo hecho después: lila más oscuro. No se volvió a calificar. Revisión automática: todo dentro de la paleta, pixel 1×1.
- El director recomienda la cámara B. Ideas del revisor para el cuerpo quedan para cuando el dueño apruebe el héroe.
- Costo real del paso: cerca de lo avisado (unos 30 minutos y 150 mil tokens).

### Respuesta del dueño a la muestra corregida (manda sobre lo de arriba)
- **Aprobados: mapa (a la mitad), enemigos (con contorno lila) y cámara A** (270×480). La cámara B queda descartada.
- **Héroe: mejor, pero aún no lo convence**, sobre todo la cara («tal vez no pega»). Aclaró que su dibujo es **base, no
  regla**: el director tiene libertad de probar otras caras. Se mantiene el acuerdo de siempre: se parte de su dibujo
  (pelo rosa en picos con lados oscuros, capucha roja, uniforme casi negro, puños cerrados) y no se copia arte oficial.

### Caras nuevas del héroe (muestra barata, RECHAZADAS las dos)
- Imagen: `assets/demos/e0-heroe-caras.png`. Se arma con `python3 herramientas/heroe_caras.py`
  (piezas en `assets/kit/caras/`). Colores nuevos: blanco del ojo `#f4efe6` y luz del uniforme `#46507a` (hombro).
- **Opción 1 (18×33):** el pelo de su dibujo tal cual; cara de frente con ceja marcada, ojos grandes con brillo,
  flequillo en puntas y mechones oscuros a los lados. Más «anime», más amable.
- **Opción 2 (16×32):** cabeza más chica, ceja gruesa y ojo oscuro sin blanco. Más seria, menos «muñeco».
- **Ronda de revisor-pixel (la única, antes de los arreglos):** opción 1: 72, opción 2: 66, las dos «corregir».
  Pidió cejas marcadas, mechones oscuros a los lados, flequillo en puntas, y en la 2 más picos en el pelo y ojos de
  2×2. Ya aplicado; no se volvió a calificar. Recomienda la 1 (mejor pelo y mejor lectura en la horda).
  Revisión automática: todo dentro de la paleta, pixel 1×1.
- Costo real del paso: unos 20 minutos y 150 mil tokens.

### Respuesta del dueño a las caras nuevas (manda sobre lo de arriba)
- **Rechazó las dos caras nuevas**: «están peores, sigo prefiriendo el que ya estaba». La cabeza del héroe es la de
  su dibujo, pixel por pixel, y **no se toca**. Pide algo mejor en el conjunto.
- Pidió basarse en el modelo original del personaje, **sin calcarlo**: se toman rasgos generales (delgado y
  atlético, postura relajada, capucha roja, forma del uniforme, tenis rojos); nunca se copia arte oficial.

### Cuerpos nuevos del héroe (muestra barata, mostrada, falta elegir 1 o 2)
- Imagen: `assets/demos/e0-heroe-cuerpo.png`. Se arma con `python3 herramientas/heroe_cuerpo.py`
  (piezas en `assets/kit/cuerpo/`). Diagnóstico: el cuerpo anterior era tieso y de frente bajo una cabeza girada.
- Los dos llevan su cabeza intacta, cuerpo girado igual que la cabeza, hombro cercano con un pixel de luz
  (`#46507a`), puños a los lados, cinturón que separa torso y piernas, y tenis rojos (rojos de la capucha).
- **Opción 1 (18×31):** alto y delgado, postura relajada. Más hacia el personaje.
- **Opción 2 (18×28):** compacto. Más cerca de su dibujo.
- **Ronda de revisor-pixel (la única, antes de los arreglos):** opción 1: 72, opción 2: 78, las dos «corregir».
  Pidió acortar piernas en la 1, aclarar el brazo lejano, separar las piernas, luz en la pierna derecha y zapatos
  que no se pierdan en el piso. Ya aplicado; no se volvió a calificar. Recomienda la 2.
  Revisión automática: todo dentro de la paleta, pixel 1×1.
- Costo real del paso: unos 25 minutos y 200 mil tokens.

### Respuesta del dueño a los cuerpos nuevos (manda sobre lo de arriba)
- No eligió ninguno de los dos cuerpos. Mandó **un dibujo nuevo suyo del héroe** con el texto «algo así»:
  `assets/aportes/heroe-v2-original.png`. **Ese dibujo es ahora la base del héroe.**
- Qué trae: mismo pelo rosa en picos, patilla oscura, cejas finas, marca blanca en la mejilla izquierda, capucha roja
  más grande con botón dorado, uniforme gris casi negro con botón dorado, puños vendados, zapatos oscuros con rojo y
  chispas rojo oscuro a los lados (las chispas se dejan para los efectos, no van en el cuerpo).

### Héroe desde su dibujo nuevo (muestra barata, mostrada, falta elegir 1 o 2)
- Lámina: `assets/demos/e0-heroe-v2.png`. Herramienta: `herramientas/heroe_v2.py`. Piezas: `assets/kit/v2/`.
- Su dibujo usa celdas de 32 (18×26 celdas) con detalles de media celda; se pasó a 1 pixel por celda resolviendo a mano
  esos detalles (cejas, ojos de 2 de alto, boca, marca de 1 pixel, vendas, botón).
- **Opción 1:** tal cual, 18×26. **Opción 2:** lo mismo con una fila más de torso y otra de pierna, 18×28
  (la recomendada: cumple mejor la altura de la guía).
- Colores nuevos medidos de su dibujo: patilla `#3a2f35`, uniforme `#3e3a47` y su sombra `#2c2933`, venda `#fcfbf9` y
  su sombra `#b8b4bc`, dorado `#fcc03a`. Paleta actualizada.
- Revisión: dentro de la paleta. Revisor (antes de arreglos): opción 1 72, opción 2 77; se aplicó ojos más altos,
  marca de la mejilla separada del ojo y capucha que baja al centro. Pendiente menor: zapatos poco visibles en suelo oscuro.
- Costo de este paso: unos 20 minutos y 200 mil tokens.

### Respuesta del dueño al héroe nuevo (manda sobre lo de arriba)
- **Eligió la opción 2 (18×28).** Ese es el héroe del juego.
- Preguntó si ya había algo jugable (no había: solo dibujos) y puso **regla nueva**: antes de más arte, una versión
  jugable mínima; desde ahí todo dibujo entra directo al juego y las muestras son capturas del juego corriendo en
  celular. Sin demos sueltas que luego haya que integrar. (Anotado en `CLAUDE.md` y `docs/forma-de-trabajar.md`.)

## Etapa 1 — Versión jugable mínima (hecha, falta que el dueño la pruebe)
- Dónde está: `index.html` (pantalla), `juego/juego.js` (todo el juego, sin librerías ni pasos de armado),
  `juego/arte/` (dibujos que usa el juego), `manifest.webmanifest` y `sw.js` (para instalarlo).
- Qué tiene: moverse arrastrando el dedo (palanca que aparece donde tocas) o con teclado; cuatro enemigos que llegan
  en horda y van apareciendo con el tiempo (masa, mosca a los 20 s, flaco a los 50 s, bestia a los 90 s); ataque
  automático al enemigo más cercano; energía dorada que sueltan al caer; subir de nivel con 3 mejoras a elegir
  (7 mejoras en total); vida, golpe con destello blanco y empujón; pantalla de fin y «Otra vez».
- Se ve con lo aprobado: héroe opción 2 con su halo, enemigos con contorno lila, mapa a mitad de tamaño, cámara 270×480
  a escala entera (en Fold abierto la vista se ensancha sola).
- **Camino único del arte:** `python3 herramientas/arte_juego.py` pasa héroe, enemigos, suelo e íconos a `juego/arte/`.
- **Capturas:** `node herramientas/captura_juego.js [prefijo]` abre el juego en un celular simulado, lo juega con el
  dedo y deja las capturas en `assets/demos/`. Otro celular: `CELULAR="Galaxy Z Fold 6" node ...`.
  Mostradas: `assets/demos/e1-juego-1-inicio.png`, `-2-jugando.png`, `-3-nivel.png`, `-4-fin.png`.
- Probado: carga sin errores, el dedo mueve al héroe, sube de nivel, se elige mejora, cae y reinicia. El jugador de
  prueba llega a nivel 7 en 1:15 y a nivel 9 en 2:30 sin caer. También probado en Fold abierto.
- **Provisional (se cambia por arte final dentro del juego):** letras y botones con letra normal (falta la letra de
  pixeles), suelo = el mapa repetido en espejo (faltan las piezas del mapa sin fin), disparos y energía con figuras
  simples, héroe y enemigos sin animación de caminar, colores de efectos (`#8fd3ff`, `#4f8fe0`, `#fff1b8`) aún fuera
  de la paleta, equilibrio a ojo. Sin sonido (los da el dueño). Sin ulti todavía.
- Para que el dueño lo juegue en su celular: el repositorio es privado y no tiene página pública, así que se sube
  como página privada de Claude (solo la ve él; creada, se llama «Anime Survivors»). Ahí no funciona «instalar»,
  lo demás sí. Tras cada cambio al juego hay que actualizar esa página con los archivos nuevos.
- Costo real del paso: unos 50 minutos y 600 mil tokens.

### Respuesta del dueño tras probarlo (borró la página privada por accidente)
- El arte en general le parece bien. Dos quejas:
  1. **El mapa se ve de baja resolución, como imagen de fondo.** Tiene razón: es su imagen reducida, no pixel art
     hecho al tamaño del pixel del juego. Hay que **recrearlo** en piezas a 1 pixel del juego (es el mapa sin fin).
  2. **Enemigos con movimiento trabado.** Causa: volteaban de lado cada cuadro cuando el héroe estaba justo arriba o
     abajo, temblaban un pixel por los empujones entre ellos y se seguían empujando contra el héroe. Arreglado:
     solo voltean con 4 px de diferencia, la posición dibujada ignora empujones de medio pixel, se quedan quietos al
     tocar al héroe y el brinco de caminar es más lento.
- Pidió **un repositorio** para jugarlo en vez de páginas de Claude.

- Repositorio principal ahora **público**; se quitó su correo del primer cambio (rehecho como «Horda» en `main` y en
  la rama de trabajo). Página del juego: https://saulsgg.github.io/Anime-Survivors/ (sale de la rama de trabajo).

### Mapa redibujado — hecho con Fable (pedido directo del dueño: «lo que habías hecho era poner literal la imagen de fondo»)
- Ya **no se usa su imagen**: el mapa se dibuja pixel por pixel con `herramientas/mapa_piezas.py`, mirando su imagen
  como guía. Sale a `juego/arte/suelo.png` (8 aceras, 8 tramos de calle, 8 cruces) y entra al juego con
  `herramientas/arte_juego.py`. El juego arma con esas piezas una ciudad sin fin (ver `docs/estilo.md` 4b).
- Revisor de dibujos, su única ronda: **«detener», 64 puntos** al primer intento (grano tipo nieve de tele, grietas
  como rayones de lápiz, guía táctil muy chica, charcos grandes y chillones, repetición a la vista). Se rehízo todo
  el dibujo con su lista de arreglos; el segundo intento lo aprobó el director comparándolo con la imagen del dueño.
- Revisión automática: pixeles de 1×1, 44 colores, todos en la paleta. Probado en Pixel 7 (50 s) y Fold abierto
  (30 s): se juega sin fallas. Capturas: `assets/demos/e2-mapa-*.png`.
- **Mapa aprobado por el dueño** («se ve todo bien»).
- Costo real del paso: cerca de 1 hora y unos 550 mil tokens (incluye el intento que se desechó).

### Diseño del juego cerrado (con el dueño) — hecho con Opus
- Todo lo decidido está en **`docs/diseno-juego.md`**: mezcla Vampire Survivors + Path of Exile + Halls of Torment;
  4 habilidades + ulti, 6 elegidas antes de jugar, cartas al azar, mejoras y sellos con lista cerrada, botón
  automático/manual, esquivar de prueba, partidas de 20 min, equipamiento con objetos por rareza, monstruos más
  fuertes, élites y jefes. Itadori completo (10 habilidades, sinergias y forma Sukuna) = plantilla para cada personaje.
- Quejas del dueño sobre lo actual: movimiento «como arrastrar una imagen» y disparos malos.

### Paso 1 — Movimiento natural (muestra hecha, mostrada, falta su «sí»)
- **Dibujos (hechos con Fable):** héroe con 6 cuadros (2 quieto + 4 caminando) en `juego/arte/heroe.png`
  (tira de 6 cuadros de 20×31): el cuerpo sube y baja 2 px, los brazos van al revés de las piernas y el pie que
  avanza se levanta 3 px. Masa con 2 cuadros (normal y aplastada) en `juego/arte/enemigo-masa.png`.
  Todo sale de `herramientas/animaciones.py` (lo usa `herramientas/arte_juego.py`). Colores dentro de la paleta.
- **Revisión independiente (1 ronda):** héroe 78 (faltaba que se notara el paso: se corrigió subiendo el cuerpo
  y levantando más el pie), masa 82 (pasa).
- **Movimiento en el juego (programado por el ayudante):** el héroe arranca y frena suave en vez de moverse de
  golpe; los pasos avanzan según lo que camina (no patina); respira cuando está quieto; levanta polvo al arrancar,
  al girar brusco y en cada pisada; la cámara lo sigue con un poco de peso. Monstruos: cada uno con su velocidad,
  giran poco a poco y con vaivén (ya no van en línea recta todos igual) y no caminan sincronizados; la masa avanza
  a empujones (se estira y se aplasta).
- **Falta (solo con su «sí»):** segundo cuadro de mosca, flaco y bestia (hoy tienen 1 dibujo y solo el movimiento nuevo).
- **Probado:** celular normal, Fold abierto y Fold cerrado, sin fallas.
- **Muestras:** `assets/demos/e3-movimiento-cuadros.png` (de cerca), `e3-movimiento-juego.png` (pantalla) y
  `e3-movimiento.gif` (16 s). Para grabar otro video: `VIDEO=1 SALIDA=carpeta node herramientas/captura_juego.js`
  y luego `python3 herramientas/video_juego.py carpeta salida.gif --zoom 2 --recorte 200x260`.

### Paso 1, segunda ronda — Caminar tranquilo y sin borde blanco (mostrado, falta su «sí»)
- **Lo que dijo el dueño de la primera muestra:** el héroe «camina enojado», no se siente natural; los monstruos
  sí están bien así, con animación ligera; el contorno blanco lo hace ver como calcomanía; le gustó que al mover
  poquito la palanca el héroe se mueva poquito.
- **Caminar más tranquilo (dibujos hechos con Fable):** el cuerpo ya solo baja 1 px cuando pisa (antes subía y
  bajaba 2), el pie que avanza se levanta 2 px (antes 3), los brazos casi no se mueven (solo sube 1 px la mano del
  lado del pie que avanza) y da un paso cada 9 px caminados (antes cada ~7, se veía apurado). Ya no levanta polvo en
  cada pisada: solo al arrancar y al girar brusco. Revisión independiente: 82, pasa («natural y relajado»).
  **Lección:** al dueño le gusta la animación sutil; no exagerar aunque el revisor pida «que se note más».
- **Borde blanco quitado:** el héroe ya no lleva el borde claro `#f4efe6` (cuadros de 18×28, tira de 6 en
  `juego/arte/heroe.png`; íconos también sin borde). Dos opciones enseñadas en `assets/demos/e3b-contorno-opciones.png`:
  **1) sin borde**, solo su línea oscura (es la que está puesta en el juego) y **2) filo azul apagado `#46507a`
  en la ropa** (del cuello para abajo, para que el uniforme oscuro no se pierda en el suelo oscuro). Falta que elija.
  Si elige la 2: poner `BORDE = 'filo'` en `herramientas/animaciones.py`, correr `herramientas/arte_juego.py` y
  agregar `#46507a` a la paleta del héroe.
- **Palanca a medias (revisado y arreglado por el ayudante):** caminando despacio el héroe ahora sí da pasos (antes,
  por debajo de cierta velocidad, se deslizaba con el dibujo de quieto). Los pasos van según lo caminado, así que
  despacio da pasos lentos. Teclado y control sin cambios.
- **Probado:** celular normal, Fold abierto y Fold cerrado, sin fallas; tramo lento a 35 % de la velocidad con pasos.
- **Muestras:** `assets/demos/e3b-contorno-opciones.png` y `e3b-movimiento.gif` (16 s, con la opción 1).
  La herramienta de capturas acepta `HEROE=archivo.png` para grabar el juego con otro dibujo del héroe sin tocarlo.
- **Contorno elegido por el dueño: opción 2, filo azul apagado** («queda con la temática del personaje, los puños
  azules»). Ya está puesto en el juego: `BORDE = 'filo'` en `herramientas/animaciones.py`, `filo_heroe` `#46507a`
  en la paleta (reemplaza a `halo_heroe`), dibujo e íconos regenerados, probado en los 3 tamaños de pantalla.
  Muestra: `assets/demos/e3c-filo-azul-juego.png`. **Idea a conservar:** el azul es el color del héroe (puños,
  filo); usarlo en sus golpes y efectos.
- **Caminar:** el dueño dijo «ya está bien así», que nos estábamos enfocando mucho en eso, que le seguía sin
  convencer del todo y que un último intento quedaba a criterio del director.
- **Último intento (hecho con Fable) — caminar de lado:** el problema de fondo era que el héroe «marchaba en su
  lugar» (alternaba pies mirando al frente) aunque se moviera de lado. Ahora tiene 4 cuadros más (tira de 10 cuadros
  de 18×28: 0–1 quieto, 2–5 caminar de frente, 6–9 caminar de lado): de lado da zancadas hacia donde va (piernas
  abiertas → juntas → abiertas → juntas, los dos pies apuntando al frente); hacia arriba o abajo sigue alternando
  pies. El juego escoge solo según hacia dónde se mueve (con margen para que no parpadee en diagonal). Revisión
  independiente: 81, pasa («tranquilo, sin cojera»). Probado en los 3 tamaños de pantalla, sin fallas.
  Muestras: `assets/demos/e3d-caminar-de-lado-cuadros.png` (arriba de frente, abajo de lado) y
  `e3d-caminar-de-lado.gif` (16 s). Para volver al caminar anterior: en `juego/juego.js` dejar `h.lado = false` siempre.
- **PASO 1 CERRADO, con el «sí» del dueño** («sí mejoró un poquito, ya lo dejamos así»). No volver a pulir el caminar salvo que el dueño lo pida. Pendientes menores anotados, sin
  hacer: segundo dibujo de mosca, flaco y bestia (dijo que así están bien); el héroe no tiene dibujo de espaldas
  (caminando hacia arriba se le ve la cara). Los otros 3 monstruos
  se quedan con 1 dibujo y su movimiento ligero mientras él no pida más (dijo que así están bien).

### Paso 2 — Básico de 3 golpes y esquivar (APROBADO por el dueño)
- **Hecho con Fable:** todo el dibujo (poses, efectos, botón) y las reglas y tiempos del combo y del esquivar.
  La programación la hizo el ayudante; las pruebas, el verificador.
- **Ya no dispara.** El héroe da solo un combo de 3 golpes al monstruo más cercano que tenga a tiro (24 px):
  directo → cruzado (0.20 s entre uno y otro, daño 10) → preparación de 0.14 s con el puño encendido en azul →
  **remate** (daño ×2, área más grande, empuja 170 px/s, sacude la pantalla, pausa de 0.05 s y vibra) → descanso
  de 0.45 s. Si se queda 0.8 s sin monstruo a tiro, el combo vuelve a empezar. Puede pegar caminando.
- **Dibujo:** no se redibujó al héroe, solo se le mueven los brazos (`herramientas/golpes.py`, entra al juego por
  `arte_juego.py`). Hojas nuevas en `juego/arte/`: `heroe-golpes.png` (10 columnas = las mismas piernas de
  `heroe.png` × 4 renglones: directo, cruzado con guardia, preparación, remate; celda de 26×28), `heroe-esquivar.png`
  (pose + 2 estelas tramadas), `golpe-arco.png` y `remate-arco.png` (media luna en 8 direcciones, dibujada
  directo en cada dirección, sin girar), `golpe-impacto.png`, `remate-impacto.png` (estallido de púas desiguales),
  `puno-aura.png` (llama azul del puño) y `boton-esquivar.png`. Efectos solo en blanco y azules del héroe.
- **Revisión independiente (1 ronda):** poses 74 y efectos 76, sin fallas graves. Se corrigió lo que pidió: el
  cruzado parecía cinturón (ahora el brazo cruza doblado, con canto azul, y el otro puño sube en guardia), el
  impacto del remate parecía mira/ojo (ahora es estallido), puño de la preparación 1 px más grande, blanco puro
  solo en un cuadro, gris del botón dentro de la paleta. Además la estela del esquivar se hizo tramada (la
  sólida tapaba demasiado). No se mandó a segunda ronda.
- **Esquivar (de prueba, el dueño decide si se queda):** botón abajo a la derecha (también Espacio o Shift en
  teclado). Salto de 56 px en 0.16 s hacia donde camina (o hacia donde miraba), sin recibir daño durante el salto
  y 0.08 s más, espera de 2.5 s (el botón se pone gris y se va llenando). Funciona con dos dedos a la vez
  (palanca + botón). Constantes `ESQ` y `BOTON` en `juego/juego.js`.
- **Mejoras de nivel cambiadas:** se fueron «Otro disparo» y «Atraviesa»; ahora hay «Más rápido» (ritmo ×0.85),
  «Brazos largos» (+15 % de alcance) y «Remate brutal» (remate y empuje ×1.3). Siguen golpe fuerte, piernas,
  aguante e imán.
- **Probado:** celular normal, Fold abierto y Fold cerrado: arranca sin fallas, mata sin moverse (65–74 bajas en
  60 s), esquivar y botón táctil bien, mejoras sin errores, reinicio limpio. Observación menor sin arreglar: el
  lienzo queda medio pixel más ancho que la pantalla por redondeo (no se nota).
- **Muestras:** `assets/demos/e4-golpes-1-directo`, `-2-cruzado`, `-3-remate`, `-4-esquivar` (pantalla completa
  y `-cerca` ampliado), `e4-golpes-video.gif` (16 s) y `e4-golpes-cuadros.png` (todos los dibujos).
  Capturas nuevas: `GOLPES=1 node herramientas/captura_juego.js e4-golpes`.
- **Pendientes anotados, sin hacer:** el control (gamepad) todavía no existe en el juego; las poses de golpe son
  solo de lado (hacia arriba o abajo pega con la pose de lado y el efecto sí va en su dirección); falta que el
  dueño diga de qué lado quiere el botón y si el esquivar se queda.
- **Respuesta del dueño (lo jugó):** el combo «está bien», le gusta que vibre en el tercer golpe. **El esquivar se
  queda, con el botón a la derecha** (pulgar izquierdo mueve, pulgar derecho esquiva).
- **Anotado para cuando se haga el menú:** opción para **apagar la vibración**.
- **Decidido (dueño, «para ver qué tal»):** se sigue en **vertical**. Modo manual: **ulti grande en la esquina de
  abajo a la derecha, esquivar a su lado, las 4 habilidades más chicas en arco encima** (al alcance del pulgar).
  En automático solo se ven ulti y esquivar. Horizontal queda para después, solo si el arco se siente apretado.

### Paso 3a — Primera habilidad: Puño divergente (hecha y mostrada, falta su «sí»)
- **Hecho con Fable:** todos los dibujos de efectos y botones, y el diseño de reglas y tiempos. La programación la
  hizo el ejecutor; las pruebas, el verificador.
- **Cómo funciona:** el héroe carga el puño (0.16 s), da un golpe fuerte con un pequeño paso al frente (daño 20,
  en línea) y a los 0.45 s llega el **segundo impacto** sobre cada monstruo tocado (daño 30, en un círculo chico,
  con empuje). Los que sobreviven quedan con **marca** 5 s (una llamita azul encima). Espera de 4 s.
  La marca por ahora solo se ve: su efecto llega con Black Flash. Constantes `DIV` en `juego/juego.js`.
- **Cómo se consigue:** al subir de nivel la primera carta es «Puño divergente» con la etiqueta HABILIDAD NUEVA,
  hasta que se tenga. Máximo 4 habilidades (`J.habs`).
- **Automático / manual:** letrero AUTO / MANUAL arriba a la derecha (se toca para cambiar; tecla M). Se recuerda
  entre partidas. En automático la habilidad sale sola cuando está lista y hay un monstruo al alcance. En manual
  se usa con su botón (tecla 1).
- **Botones:** ulti grande en la esquina de abajo a la derecha (por ahora solo el hueco), esquivar a su lado y,
  solo en manual, 4 huecos en arco encima; el de la habilidad se pone gris y se va llenando mientras espera.
- **Dibujos nuevos** (`herramientas/habilidades.py`, entran por `arte_juego.py`): `divergente-puno.png` (estela de
  líneas de velocidad en 8 direcciones), `divergente-espera.png` (cuñas que se cierran mientras llega el segundo
  impacto), `divergente-eco.png` (llamarada azul desigual), `marca.png`, `boton-divergente.png`,
  `boton-vacio.png`, `boton-ulti.png`, `boton-modo.png`. Solo blanco y azules del héroe.
- **Revisión independiente (1 ronda):** pasaron espera, marca, huecos y letrero. Se corrigió lo que pidió: la
  estela parecía bala (ahora son líneas de velocidad), el segundo impacto parecía estrella y luego aro con hueco
  (ahora llamarada de lenguas desiguales) y el botón parecía guante (ahora puño con nudillos y su eco detrás).
  No se mandó a segunda ronda. Duda propia sin resolver: el dibujo del botón todavía puede leerse poco claro.
- **Arreglo en el juego:** la estela salía a la altura de la cabeza; ahora sale del puño.
- **Probado:** celular normal, Fold abierto y Fold cerrado sin fallas; automático, manual, que el modo se recuerde
  al recargar y que la carta salga primero y no se repita. También siguen bien las capturas de pasos anteriores.
- **Muestras:** `assets/demos/e5-divergente-1-preparacion`, `-2-golpe`, `-3-espera`, `-4-eco`, `-5-marca`,
  `-6-manual` (pantalla completa y `-cerca`), `e5-divergente-video.gif` (16 s) y `e5-divergente-cuadros.png`.
  Capturas nuevas: `HABILIDAD=1 node herramientas/captura_juego.js e5-divergente`. Video:
  `VIDEO=1 HABILIDAD=1 SALIDA=carpeta node herramientas/captura_juego.js` y luego `video_juego.py`.
- **Pendiente:** los 3 sellos (Onda, Impacto retardado, Doble eco) se hacen solo con su «sí». Nota menor: las
  capturas de imagen siempre se guardan en `assets/demos/` (no hacen caso a `SALIDA`).

### Respuesta del dueño al Puño divergente (lo probó en su celular)
- No encontró el letrero AUTO/MANUAL ni el botón de la habilidad, y el dibujo del botón le pareció feo. Arreglado:
  el letrero bajó junto a los botones (encima del arco), **el botón de cada habilidad que ya se tiene se ve también
  en automático** (los huecos vacíos siguen solo en manual; tocarlo o la tecla 1 la usa en los dos modos) y el
  dibujo del botón es ahora un puño cerrado de frente, con muñeca. Captura nueva: `e5-divergente-7-auto`.
- **Reglas nuevas del dueño (ya están en `CLAUDE.md`):** Fable ya no se usa en este proyecto, todo con Opus (alto
  para arte desde cero, medio para lo demás); y mandarle el enlace del juego cada vez que tenga algo que probar.
- **El dueño dijo «todo bien»: Puño divergente APROBADO** (con el botón y el letrero ya corregidos).
- **Sigue:** los 3 sellos (Onda, Impacto retardado, Doble eco), con Opus en esfuerzo medio. Al terminar, mandarle
  el enlace del juego.
- Avisado al dueño: cuando toque dibujar un personaje o una forma nueva, será con diseño propio (nombre, figura y
  colores originales); los efectos, reglas y botones siguen como hasta ahora.

### Paso 3b — Los 3 sellos del Puño divergente (hechos y mostrados, falta su «sí»)
- **Hecho con Opus:** dibujos y reglas; programó el ejecutor, probó el verificador; 1 ronda de revisión de dibujos
  (la onda parecía aro y el impacto grande parecía estrella: se corrigieron).
- **Cómo se consiguen:** con Puño divergente ya puesto, al subir de nivel la tercera carta es un sello al azar
  (etiqueta SELLO · PUÑO DIVERGENTE). 2 espacios por habilidad, nunca repetidos. Rombitos bajo el botón: lleno = sello puesto.
- **Onda:** el segundo impacto suelta una onda por el suelo (radio 8→40 en 0.3 s), daño 12, empuja y marca.
- **Impacto retardado:** el segundo impacto llega a 0.70 s (antes 0.45), daño 60, más grande, sacude más.
- **Doble eco:** tercer impacto 0.30 s después con 70 % del daño (también suelta onda si se tiene Onda).
- Constantes en `SELLOS` (`juego/juego.js`). Dibujos nuevos: `divergente-onda.png`, `divergente-eco-grande.png`, `sello.png`.
- Capturas: `assets/demos/e5-sello-*` (`HABILIDAD=1 SELLOS=onda,doble node herramientas/captura_juego.js nombre`).
- Duda propia: los rombitos de sello son muy chiquitos; agrandarlos si el dueño no los ve.
- **El dueño los probó (Onda y Doble eco) y dijo «excelente, está bien»: SELLOS APROBADOS.** Los rombitos de
  sello le parecen bien. Regla confirmada: 3 sellos posibles por habilidad, máximo 2 puestos.


## Paso 4a — Golpe sísmico (muestra, espera el «sí» del dueño)
- 2ª habilidad. Itadori golpea el suelo a sus pies: daño 25 en un óvalo de radio 36, empuje corto, **aturde 1.2 s**
  (no caminan ni hacen daño; estrellitas que dan vueltas sobre la cabeza), sacudida y vibración, recarga 6 s.
  Deja 3 escombros en el suelo (12 s, máximo 12) para los sellos futuros.
- Dibujos: `sismico-golpe.png` (grietas, capa del suelo), `sismico-polvo.png` (destello, bultos de polvo y piedras,
  encima de todos para que se vea entre la horda), `escombros.png`, `aturdido.png` (15×9), `boton-sismico.png`
  (el puño aprobado volteado contra el suelo, con grietas). Revisor: escombros PASS; el resto corregido tras su revisión.
- Constantes en `SIS` (`juego/juego.js`). Cartas al subir de nivel: [habilidad nueva al azar, sello, mejora].
  Cada habilidad lista sale sola en automático con su propio alcance (sísmico 30). El óvalo suma el tamaño del monstruo.
- Capturas: `assets/demos/e6-sismico-*` (`HABILIDAD=sismico` o `HABILIDAD=1,sismico node herramientas/captura_juego.js e6-sismico`).
- Sellos del sísmico (Réplica, Área grande, Grietas que dañan): solo después del «sí».


## Decisiones nuevas (dic 2026) — forma de entregar y plan inmediato
- El dueño aprobó: **diseño escrito primero** + **2 entregas medianas** para lo que le falta a Itadori:
  - Entrega 1: 3 sellos del Golpe sísmico (Réplica, Área grande, Grietas que dañan) + habilidad 3 con sus 3 sellos.
  - Entrega 2: habilidades 4 y 5 con sus sellos.
- El **Golpe sísmico (Paso 4a) sigue SIN PROBAR** por el dueño; lo prueba junto con el juego separado (paso A).
- **Paso A — Separar el juego en partes (aprobado, el dueño dijo: «tómate tu tiempo, que no haya ningún problema»):**
  1. Punto de regreso: etiqueta git `antes-de-separar` en el commit actual, subida al repo.
  2. Solo **mover** código de `juego/juego.js` a varios archivos (p. ej. `juego/base.js` medidas/arte/entrada,
     `juego/habilidades/divergente.js`, `juego/habilidades/sismico.js`, `juego/dibujo.js`…), **sin reescribir ni cambiar
     comportamiento**. Sin herramientas de compilación: scripts normales en orden desde `index.html`, compartiendo un
     objeto común. Cada habilidad en su archivo para que dos ejecutores trabajen en paralelo.
  3. Actualizar `index.html`, la lista de archivos de `sw.js` (y subir su versión) y `window.__juego` igual que antes.
  4. Comparar antes/después: correr TODAS las capturas (`TIRA`, `GOLPES`, `HABILIDAD=1 SELLOS=onda,doble`,
     `HABILIDAD=sismico`, `HABILIDAD=1,sismico`, básico) en la versión vieja y la nueva; sin errores en consola; revisar
     lado a lado; probar teclado y celular; modo instalable sin conexión (caché).
  5. Solo publicar si todo sale igual. Luego el dueño juega 2–3 min (y prueba el sísmico).
- **Paso B (mientras A corre):** escribir el diseño completo: sellos del sísmico + habilidades 3, 4 y 5 de Itadori con
  sus sellos (partir de la lista de habilidades ya aprobada en `docs/diseno-juego.md`), y mandarlo para aprobación.

### Siguiente (orden aprobado)
1. Movimiento natural y animación de caminar (héroe y monstruos). ← HECHO (filo azul, caminar tranquilo, caminar de lado).
2. Básico de 3 golpes y esquivar. ← HECHO y aprobado (esquivar se queda, botón a la derecha).
3. Las 5 habilidades libres de Itadori, una por una. ← HECHO (entregas 1 y 2 aprobadas). Antes: Puño divergente aprobado; sus 3 sellos APROBADOS; Golpe sísmico en muestra; luego las otras 3 (con Opus, esfuerzo alto para los dibujos nuevos) (con Fable, esfuerzo alto: dibujo y diseño desde cero; botones en arco a la derecha).
4. Forma Sukuna.
5. Equipamiento y objetos.
- Para el menú (cuando se haga): apagar vibración.
- Pendiente del dueño: lista de los demás escenarios. Pendiente menor: zapatos del héroe poco visibles en suelo oscuro.

## Paso A — Juego separado en partes (hecho, falta que el dueño lo juegue)
- Punto de regreso: commit `6a39a75` (la etiqueta `antes-de-separar` existe solo en local: el sistema no deja subir etiquetas).
- `juego/juego.js` se repartió, solo moviendo código, en 8 archivos cargados en orden desde `index.html`:
  `base.js`, `controles.js`, `habilidades/divergente.js`, `habilidades/sismico.js`, `reglas.js`, `paneles.js`,
  `dibujo.js`, `arranque.js`. Comparten nombres por ser scripts normales (sin envoltura). `sw.js` sube a v11.
- Comprobado: mismas líneas que el original; 80 capturas con azar fijo idénticas pixel a pixel; prueba con reloj falso
  en celular y Fold abierto/cerrado (teclado, dedo, mejoras, morir, otra vez) idéntica; sin errores; abre sin conexión.
- Nota para después: `habilidades(dt)` en `reglas.js` todavía tiene la parte de ecos/ondas del Puño, y `SELLOS` del Puño
  también está ahí; moverlos a su archivo sería un cambio de código (hacerlo junto con la entrega 1).

## Paso B — Diseño escrito de lo que falta de Itadori (espera el «sí»)
- En `docs/diseno-itadori-habilidades.md`: sellos del Sísmico, Lanzar escombros, Barrido y Embestida con sus sellos,
  sinergias y pregunta sobre la marca (recomendado: +15 % de daño a marcados hasta que exista Black Flash).
- **Respuesta del dueño:** jugó el juego separado («bastante bien», incluye el Golpe sísmico) → **Paso A APROBADO**.
  **Diseño APROBADO completo.** Marca: solo de adorno hasta Black Flash; pendiente hacer que la marca se vea de verdad.
- **Sigue: Entrega 1** = 3 sellos del Golpe sísmico (Réplica, Área grande, Grietas que dañan) + Lanzar escombros con sus
  3 sellos (Se divide en 3, Atraviesa, Usa escombros del suelo). Con Opus, esfuerzo alto (dibujos nuevos). Aprovechar
  para mover a sus archivos la parte del Puño que quedó en `reglas.js` (`SELLOS`, ecos y ondas de `habilidades(dt)`).

## Entrega 1 — Sellos del Golpe sísmico + Lanzar escombros (APROBADA por el dueño: «todo está muy bien»)
- **Golpe sísmico, 3 sellos:** Réplica (segundo temblor más chico al rato, en el mismo sitio), Área grande (dibujo
  136×84 con hueco para no tapar al héroe), Grietas que dañan (grietas con brillo azul que corre a las puntas, dañan a
  quien las pisa). El dibujo aprobado del sísmico normal quedó idéntico.
- **Lanzar escombros:** el héroe arranca una losa del suelo (pose nueva, fila 4 de heroe-golpes) y la lanza (fila 5);
  la roca gira en el aire (4 cuadros dibujados a mano) y al pegar se parte en polvo y astillas. Botón nuevo: losa
  volando con rayas. Sellos: Se divide en 3, Atraviesa, Usa escombros del suelo.
- **Orden del código:** cada habilidad en su propio archivo (`juego/habilidades/divergente.js`, `sismico.js`,
  `escombros.js`); los sellos salen de cualquier habilidad con espacio. El Puño quedó con los mismos números.
- Arte: `herramientas/escombros_arte.py` (entra por `arte_juego.py`), poses en `herramientas/golpes.py`.
- Revisor de dibujos: 1 ronda; arreglados el golpe grande (tapaba al héroe), grietas (más gruesas y con movimiento)
  y el botón (la mano no se leía). Pendientes menores sin tocar: contorno de la roca en la mano al arrancar, luz en
  los pedacitos chicos.
- Capturas: `assets/demos/e7-*` (resumen: `e7-entrega1-resumen.png`, cuadros: `e7-entrega1-cuadros.png`).
- Sin probar: en celular real.
- **Sigue: Entrega 2** (Barrido y Embestida con sus sellos, diseño ya aprobado en `docs/diseno-itadori-habilidades.md`).
  Costo real de la entrega 1: ~50 min y ~400 mil tokens. Estimado entrega 2: ~1.5–2 h y ~1 millón (más poses nuevas).
  Con Opus, esfuerzo alto (dibujos desde cero). Espera el «sí» del dueño por pasar de 1 hora.

## Entrega 2 — Barrido y Embestida con sus sellos (APROBADA por el dueño)
- **Barrido:** patada giratoria (4 cuadros nuevos del héroe: pierna a la derecha, por delante, a la izquierda, por
  atrás) con arco blanco y azul de una vuelta que pasa por detrás y por delante de los personajes. Empuja y daña en
  círculo. Botón: bota con estela circular. Sellos: Doble giro (`giro2`), Jala hacia ti (`jala`, arco grande con rayas
  hacia adentro) y Más empuje (`empuje`: choques entre monstruos y aturdidos). Combinaciones Jala+Doble y Jala+Empuje.
- **Embestida:** se agacha y sale disparado (2 cuadros de carrera inclinada) dejando estelas (silueta tramada y luego
  rayas de velocidad), daña y aparta a los que cruza, golpe final con estallido y marca de adorno. Botón: doble flecha
  con líneas de velocidad. Sellos: Más larga (`larga`), Ida y vuelta (`vuelta`), Deja estela (`estela`: manchitas en el
  suelo que dañan y frenan).
- Decisiones del ayudante que no estaban en el diseño (para que el dueño opine): Jala+Más empuje hace 12 de daño en la
  explosión; Más empuje también aturde en el jalón y en la segunda vuelta; en Ida y vuelta hay remate de 0.10 s antes
  de regresar y la vuelta también es invulnerable; el jalón dura 0.15 s.
- Código: `juego/habilidades/barrido.js`, `embestida.js` (+ ganchos en base, reglas, dibujo, arranque); `sw.js` v13.
  Arte: `herramientas/entrega2_arte.py` (entra por `arte_juego.py`).
- Revisor de dibujos: 1 ronda (6 en «revisar», 2 aprobados); arreglados: arco más grueso y sin pixeles sueltos, rayas
  del jalón, inclinación al correr, estela en rayas, estallido sin simetría de mira, botón del Barrido, zapato del
  cuadro de atrás. La estela de la carrera se juntaba en un bloque: ahora salen menos copias.
- Verificado: todas las habilidades viejas y nuevas sin errores. Una vez la captura «4-marcados» no se logró (azar de
  la prueba, no del juego). Sin probar: en celular real.
- Capturas: `assets/demos/e8-*` (resumen: `e8-resumen.png`, dibujos: `e8-dibujos.png`).
- Costo real: ~1 h y ~600 mil tokens.

### Arreglo del giro del Barrido (después de la revisión del dueño)
El dueño aprobó toda la entrega 2 menos el giro de la patada, que se veía extraño. Cambios:
- El cuerpo gira con la pierna: 2 cuadros de frente y 2 de espaldas (cabeza y torso de espaldas nuevos, con la capucha dibujada como pieza propia).
- El cuerpo ya no tiembla de lado a lado: queda siempre en la misma columna.
- La preparación usa el primer cuadro (antes usaba el último).
- El arco azul va al paso de la pierna: cada cuadro dura 0,0625 s, igual que los del héroe, y empieza un cuarto de vuelta tarde, así que dibuja el camino que la pierna ya barrió (antes se adelantaba un cuarto de vuelta).
- Una ronda del revisor (HOLD por lectura): capucha de espaldas más clara, la pierna sale más en los cuadros 2 y 4.
- Capturas: `assets/demos/e9-giro-antes-despues.png` y `e9-giro-*`. El modo de captura del Barrido ahora toma el arco a la mitad de la vuelta, con el héroe de espaldas. Versión de la caja: v14.
- Costo: ~30 min, ~200 mil tokens.

### Respuesta del dueño al giro nuevo: «me convence el giro nuevo» → **Entrega 2 APROBADA completa.**

## Siguiente etapa
- Itadori ya tiene sus 5 habilidades libres, cada una con sus 3 sellos, todas aprobadas.
- **Sigue el punto 4 del orden aprobado: Forma Sukuna.** Primero el diseño completo por escrito (cómo se activa, cuánto
  dura, qué cambia, sus golpes y dibujos) y el «sí» del dueño. Después vienen las entregas medianas.
  Es diseño nuevo, así que va con Opus y esfuerzo alto.
- Pendientes menores: que la marca se vea de verdad (hoy es solo adorno, hasta Black Flash); zapatos del héroe poco
  visibles en suelo oscuro; apagar vibración cuando exista el menú; lista de escenarios (la da el dueño).

## Paso 4 — Forma Sukuna: diseño escrito (espera el «sí» del dueño)
- En `docs/diseno-forma.md`: aspecto propio con 2 opciones (A «Tinta» recomendada, B «Brasa»; su cabeza no se toca,
  solo colores y marcas), nombres propios (Forma del Rey de Tinta, Tajo invisible, Corte a la medida, Flecha de brasa,
  Red de cortes, Banquete, Templo roto), cómo se llena (matando, 100 puntos) y se activa (siempre con botón),
  entrada/salida, 20 s, mitad de daño, zarpazos, las 5 habilidades con números, Templo roto al final o al tocar ulti.
- Sin equipamiento todavía: 3 de 5 al azar por partida (pregunta al dueño).
- Plan: muestra barata del aspecto → Entrega 1 (núcleo + Tajo, Corte, Red) → Entrega 2 (Flecha, Banquete, azar).
- Costo de este paso: ~15 min, ~120 mil tokens.
- **Respuesta del dueño (1.ª versión):** nombres = los originales (Desmantelar, Partir, Flecha de fuego, Red de cortes,
  Dedos malditos, Santuario Malévolo incompleto). Aspecto: pelo rosa (no gris), tatuajes, ojos que se abren, mucha aura;
  quizá sin camisa. Ulti siempre manual. Santuario solo con botón, nunca automático. Pidió pensar duración contra
  fuerza y si el Santuario mata al instante. **Dijo: «todavía no comiences».** Diseño corregido (2.ª versión) con 4
  preguntas al final de `docs/diseno-forma.md`.
- **Diseño de la forma APROBADO** (3.ª versión): con uniforme; pelo rosa, tatuajes, segundo par de ojos, aura oscura
  con chispas rojas; ulti y Santuario siempre con botón; 15 s y 30 % más fuerte; Dedos malditos +0.05 s por baja
  (máx. +5 s); el Santuario no acaba la forma (tiempos separados); nadie muere de un golpe en el Santuario y a
  élites/jefes les quita como máximo el 20 % de su vida. **Sigue: muestra del aspecto** (Opus, esfuerzo alto).
- **Plan para la muestra del aspecto (aún no empezada):** el héroe mide 18×28; los ojos son el único color `#582c38`
  (2 pixeles de alto por ojo), así que en cada cuadro de todas las hojas (`heroe`, `heroe-golpes`, `heroe-esquivar`,
  `heroe-barrido`, `heroe-embestida`) se ubican los ojos por ese color y se pintan encima: ojos rojos y fieros,
  segundo par de ojos y rayas de tatuaje debajo (los cuadros de espaldas no tienen ojos y quedan igual). Hojas nuevas
  `heroe-forma*.png` desde un script nuevo que entra por `arte_juego.py`; dibujo aparte del aura (oscura, tramada, con
  chispas rojas, detrás y delante del héroe). El ejecutor agrega un modo de captura `FORMA=1` que cambia las hojas
  y dibuja el aura; capturas en celular con `node herramientas/captura_juego.js`.
- **Plan de la noche aprobado** (sin esperar «sí» entre entregas; resumen al final): muestra del aspecto, forma parte 1
  y 2, arreglos chicos (marca visible, zapatos), prueba de rendimiento, las 5 habilidades por conseguir.
- **Las 5 habilidades por conseguir APROBADAS** (`docs/diseno-itadori-por-conseguir.md`). Pide **balancear todo**
  (bajar daño o subir vida de los monstruos: propuesta del director pendiente).
- Santuario en discusión: el dueño no quiere abierto (eso es del Sukuna completo), quiere que sea fijo y que el
  tope de 20 % a jefes es poco.

## PLAN DE LA NOCHE (aprobado por el dueño; empieza cuando él diga)
Reglas: trabajar sin esperar «sí» entre piezas; si algo se atora, **reintentar máximo 2 veces** y si no, dejarlo
pendiente y anotado; no publicar nada que falle; no hace falta llenar las 8 horas. Al final: resumen en este archivo
(qué quedó, qué falló, decisiones del director para que el dueño opine), capturas y videos en `assets/demos/` y el
enlace del juego (solo si ya se publicó). Opus, esfuerzo alto, sin /clear.
1. **Muestra del aspecto** de la forma (tatuajes, ojos rojos, segundo par de ojos, aura oscura con chispas rojas),
   directo al juego, con uniforme. Plan técnico arriba (ojos = color `#582c38`).
2. **Forma parte 1:** botón que se llena matando (siempre manual, también en automático), entrada (congela, aura,
   viento que empuja), 15 s con mitad de daño y +15 % de velocidad, zarpazos, **Santuario** (versión final en
   `docs/diseno-forma.md` §5: domo fijo, entran y no salen, 8 s, jefes máx. 35 %), Desmantelar, Partir, Red de cortes.
3. **Forma parte 2:** Flecha de fuego, Dedos malditos (+0.05 s por baja, máx. +5 s), 3 de 5 al azar por partida.
4. **Las 5 habilidades por conseguir** (`docs/diseno-itadori-por-conseguir.md`), con la marca bien visible.
5. **Las 10 habilidades** pueden salir al azar en las cartas (hasta que exista el equipamiento).
6. **Modo de prueba** para el dueño: menú al empezar para elegir habilidades y sellos con que arrancas y botón de
   llenar la ulti. **Jefe de prueba:** la bestia más grande, con mucha vida y barra de vida (solo en modo de prueba,
   sin dibujo nuevo; base para los jefes).
7. **Arreglos chicos:** marca visible sobre el monstruo; zapatos del héroe que se pierden en el suelo oscuro.
8. **Balance:** comparar daño por segundo, alcance y control de todas las habilidades; partidas de prueba automáticas
   (minuto de la primera ulti ~2, golpes para matar, cuánto alarga Dedos malditos, duración del Santuario, daño
   recibido, horda pesada hacia el minuto 10); subir vida de los monstruos y ajustar lo que se salga. Tabla antes/después.
9. **Prueba de rendimiento** con mucha horda en celular y Fold.
10. **Resumen final.**

## RESUMEN DE LA NOCHE (trabajo solo, sin el dueño)

### Qué quedó en el juego
1. **Forma Sukuna completa** (`juego/forma.js`): botón de ulti que se llena matando (siempre manual, también en
   automático); entrada que congela, aura oscura con chispas rojas y viento que empuja; 15 s, 30 % más daño, mitad
   de daño recibido, más velocidad y zarpazos. Aspecto: pelo rosa, tatuajes, ojos rojos y segundo par de ojos, con
   uniforme. Desmantelar, Partir, Red de cortes, Flecha de fuego y Dedos malditos (+0.05 s por baja, máx. +5 s);
   3 de 5 al azar por partida.
2. **Santuario** (domo fijo, se entra y se sale libre, 8 s para probar, cortes que no paran, templo animado; jefes y
   élites pierden como máximo 35 % de su vida; nadie muere de un golpe).
3. **Las 5 habilidades por conseguir** de Itadori con sus sellos: Black Flash, Ráfaga, Agarre, Patada y Punta de
   sangre, con arte propio, botones y la **marca nueva** (llamita azul sobre el monstruo marcado).
4. **Las 10 habilidades** ya pueden salir en las cartas al subir de nivel (hasta 4 por partida).
5. **Modo de prueba**: menú al empezar para elegir habilidades y sellos, botón «Llenar ulti», héroe que no muere y
   **jefe de prueba** (bestia grande con barra de vida).
6. **Arreglos chicos**: zapatos del héroe visibles (tenis rojos con punta clara); los monstruos parpadean en blanco
   al recibir golpe.
7. **Balance** (tabla abajo) y **herramienta de balance** automática (`herramientas/balance.js`: daño por segundo de
   cada habilidad y sello, y partidas jugadas por un bot).
8. **Prueba de rendimiento**: 220 monstruos + 4 habilidades = 60 cuadros por segundo; con la forma y el Santuario
   abierto en un celular lento simulado, 54 cuadros por segundo (peor cuadro 50 ms). No hizo falta arreglar nada.

### Balance aplicado
- Vida de monstruos: masa 10→14, mosca 6→8, flaco 20→26, bestia 80 (antes 60). Ya no mueren de un solo golpe normal.
  Crecen más lento con el minuto (40 % → 30 % por minuto).
- La horda crece poco a poco: a los 2 min hay ~130 vivos (antes ya estaba llena con 220); se llena hacia el min 5.
- Ulti 1.6 veces más rápida (63 bajas la llenan).
- Más daño a las flojas: Ráfaga ×1.5, Golpe sísmico ×1.5, Escombros ×1.3 (y su sello Atraviesa), Barrido ×1.3.
  Menos a Agarre + Explota (×0.7).

| partida del bot (10 min) | antes | después |
|---|---|---|
| muere en el minuto | 5.6 / vive / vive | 8.9 / 7.7 / vive |
| primera ulti (min) | 2.8 / 4.6 / 3.3 | 4.8 / 2.8 / 3.5 |
| formas por partida | 2 / 2 / 3 | 3 / 3 / 4 |
| monstruos vivos al min 2 | 220 | ~130 |

El bot solo huye y siempre toma la primera carta (nunca mejora el golpe), así que juega mucho peor que una persona:
sirve para comparar, no como medida real. Por eso no subí más la ulti (con 2.2 un jugador real la tendría casi cada
minuto).

### Fallos y cosas que no quedaron
- Ningún paso se atoró: no hubo que dejar nada a medias por reintentos.
- El agarre: el monstruo se lanza bien, pero la caída queda fuera de las capturas (no la confirmé a ojo).
- El Black Flash tapa al héroe un instante cuando el monstruo está pegado a él.
- La pose de la patada hacia abajo está algo suelta.
- Pendientes menores de la forma: arco y flecha diagonal del zarpazo, red de cortes algo recargada, un cuadro de
  1 px en Partir.
- El sello «Usa escombros del suelo» solo sirve si también tienes Golpe sísmico (es quien suelta escombros).
- Blackflash + Cadena solo salta si hay monstruos marcados.

### Decisiones del director (para que el dueño opine)
- **La marca:** el revisor de dibujo dijo que se confunde con «llamas azules», pero esa llamita azul ES la marca. La
  dejé así.
- Los ayudantes ajustaron solos: el daño del agarre al caer, que élites cuenten como jefes en el Santuario, remate
  de Ráfaga de 40 fijos, abanico de sangre de hasta 90, patada que pega en óvalo (por la vista inclinada), tropezón
  sin dibujo propio y una inversión de colores al salir el Black Flash.
- **El héroe no recupera vida nunca** (solo la carta Aguante cura 25). Con la horda más dura, el bot muere hacia el
  minuto 8. Propuesta: que algunos monstruos suelten un corazón chico (cura 10) o una regeneración lenta. Decide tú.

### Ideas para el siguiente personaje (elige una, o ninguna todavía)
1. **Gojo** (mismo mundo): Infinito que frena a los que se acercan, Azul que jala, Rojo que empuja, Púrpura como ulti
   y su dominio. Reusa mucho de lo hecho (Santuario → otro dominio).
2. **Tanjiro**: cortes de agua en arco con 10 formas como habilidades; forma de fuego (Danza del dios del fuego).
3. **Naruto**: clones de sombra que pelean solos (otra forma de jugar: ejército), Rasengan y modo sabio como forma.

### Siguiente
- El dueño prueba en el celular (modo de prueba incluido) y junta correcciones en un mensaje.
- Luego: equipamiento (elegir habilidades antes de la partida), sonidos (los da el dueño), menú, siguiente personaje.

### Capturas y videos de la noche (`assets/demos/noche/`)
`forma-y-prueba.png` (forma, Santuario y modo de prueba en celular), `video-forma.gif` y un video por habilidad
(`video-blackflash/rafaga/agarre/patada/sangre.gif`, 12 s), cuadros seguidos de cada habilidad (`*-cuadros.png`) y
`zapatos.png`.

## Correcciones 1 de la Forma Sukuna (espera revisión del dueño)
Pedido: dominio enorme, barra que diga cuándo se acaba la forma, Flecha de fuego como mini ulti explosiva (2 por forma).
- **Santuario enorme:** domo de unos 224×180 px (casi todo el ancho de la pantalla), 24 cortes por segundo; suelo,
  pared y rotura redibujados al nuevo tamaño.
- **Barra de la forma:** roja y grande arriba, con los segundos que quedan; destello dorado al comer un Dedo maldito;
  parpadea en blanco los últimos 3 s.
- **Flecha de fuego (mini ulti):** carga 1.5 s con bola de fuego creciendo en la mano; vuela por encima de los
  cercanos y explota lejos (110–250 px), radio 72, daño 70 en el centro y 40 en la orilla, empuja, sacude la pantalla
  y deja fuego en el suelo. Máximo 2 por forma (el botón cuenta 2→1→0), espera de 7.5 s. Explosión nueva de 7 cuadros
  (destello, bola de fuego, humo). Valores en `FORMA.flecha` (`juego/forma.js`).
- Capturas: `assets/demos/forma2/` (`hoja-forma2.png`, `video-forma2.gif`).

## Correcciones 2 de la Forma Sukuna (espera revisión del dueño)

Pedido: dominio más grande, suelo sin «rayos rojos», cortes muy vistosos, domo (se entra pero no se sale), flecha con más carga y espera, flecha = columna de fuego.

- **Santuario** de 256×224 de base (rx 128, ry 112). Suelo nuevo: cortes tallados rojos que brillan por turnos (sin rayos).
- **Domo**: cúpula roja de energía encima de todo (borde fuerte, malla de meridianos con brillo que sube, reflejo de vidrio). Monstruos entran pero no salen (ya funcionaba con `atrapado`).
- **Cortes**: 10 tajos grandes por segundo (96 px, 4 cuadros: raya blanca → tajo → se abre → se afina) + 1 tajo gigante (220 px) cada 0.6 s con sacudida.
- **Flecha**: carga 2.2 s, espera 11 s → una al inicio y otra cerca del final (2 por forma). Ahora es **columna de fuego** de 212 px (`flecha-columna`, 8 cuadros). Rango 210, mínimo 90, y explota antes de salirse por los lados de la pantalla.
- Arte en `herramientas/forma_efectos.py` (santuario_suelo, santuario_domo, santuario_pared, santuario_tajo(_grande), flecha_columna). Revisor: domo y tajo pasaron tras arreglos; columna PASS 84.
- Muestras: `assets/demos/forma3/` (hoja-forma3.png, video-forma3.gif). Caja v17.
- Pendiente: prueba de rendimiento en celular con el domo + 10 tajos/s.

## Correcciones 3 de la Forma Sukuna (v18, espera revisión del dueño)

Pedido: dominio más grande con todo lo de afuera en negro, cinemática de expansión, barra «SUKUNA», flecha con arco de fuego y humo con detalle.

- **Santuario** de tamaño fijo rx 190, ry 170 (más grande que la pantalla del Fold cerrado). Dura 12 s y hace +50 % de daño (danoTick 1.8). Afuera queda negro. Suelo nuevo con 64 marcas que dejan libre el templo y al héroe; orilla con cortes rojos que laten (`santuario-borde`).
- **Cinemática (3.4 s, todo congelado):** destello, tramado, cinta diagonal «RYOIKI / TENKAI · SANTUARIO · JUGADOR 1» (rojo = jugador 1; luego habrá un color y un nombre por jugador), domo negro que se cierra desde la orilla (`santuario-cierre`, 6 cuadros, termina agrietado), suelo y templo que salen, tajo gigante. Sonido: `sonidos/expansion.mp3` (lo pone el dueño; si no existe, no suena nada).
- **Barra de la forma** más gruesa, con el letrero «SUKUNA».
- **Flecha de fuego:** al cargar se forma un arco de fuego que apunta hacia donde vas (8 direcciones × 6 cuadros, con la flecha puesta al final). La columna sale directa, sin rayo, y es más grande (190×320). Humo nuevo con volumen, tipo algodón (bolitas con luz arriba a la izquierda y pliegues), que se deshace con tramado.
- Revisor: el arco y la orilla pasaron. El domo y el humo se corrigieron después (anillo más fino, luz con tramado, humo rehecho).
- Muestras en `assets/demos/forma5/`: `correcciones3.png` y `dominio-y-flecha.gif`. Caja v18.
- Pendiente: el sonido de la expansión (lo da el dueño), decidir si sube `maxFuerte`, y quitar el retrato viejo de la cinta (ya no se usa).

## Correcciones 4 de la Forma Sukuna (v19, espera revisión del dueño)

Pedido: la cinta se queda; cúpula totalmente negra; más cortes; suelo de sangre con cráneos y esqueletos; cicatrices que se borran solas; los cortes no salen del domo; el dominio tapa toda la pantalla y es un domo real en el juego; al salir se ve la calle con la cúpula negra parada.

- **Dominio** fijo rx 220, ry 440: desde donde se tira cubre toda la pantalla del Fold cerrado (con margen para la orilla). Es el mismo tamaño para el daño, los monstruos atrapados y la vista.
- **Domo negro** (`santuario-cierre`, 6 cuadros de 448×1081): se cierra como antes, pero sin rojo; solo un brillo gris tenue arriba a la izquierda y un borde gris finito por fuera.
- **Vista:** adentro, lo de afuera es negro con orilla de tramado; afuera, se ve la calle normal y la cúpula negra cerrada (sin mostrar lo de adentro). Al romperse, la cúpula se deshace con tramado (0.45 s).
- **Suelo:** charco de sangre animado (rojo vino y negro, ondas y brillos, mosaico de 192 px) + 34 montones de cráneos y huesos (8 dibujos: montaña, cuatro cráneos, huesos cruzados, esqueleto, cráneo de toro, regados, dos cráneos, cráneo hundido). Se quitaron los cortitos rojos fijos.
- **Cortes:** el doble (96 cortes y 40 tajos por segundo, tajo gigante cada 0.3 s) más líneas finas que cruzan el dominio cada 0.35 s; todo recortado dentro del domo. Cada corte deja una cicatriz que se borra sola en 1.4 s (máximo 60).
- Arte nuevo en `herramientas/forma_dominio.py`. Revisor: cicatriz PASS 84; charco y cráneos se apagaron un poco tras su revisión (color nuevo de hueso oscuro `#7a6c66` en la paleta). No se le pusieron grietas al domo porque el dueño lo quiere totalmente negro.
- Muestras en `assets/demos/forma7/` (capturas `base-*.png` y `dominio-v19.gif`). Caja v19.
- Pendiente: el sonido de la expansión (lo da el dueño), decidir si sube `maxFuerte`, y probar el rendimiento en celular con tantos cortes.

## Correcciones 5 de la Forma Sukuna (v20, espera revisión del dueño)
- La cúpula ahora se arma con 16 cuadros en lugar de 6, cada uno de 0.05 s. El cierre dura 0.8 s y sube de forma pareja.
- Se quitó el destello blanco del final. Cuando la cúpula se cierra, la pantalla queda negra un instante, con el héroe y una sacudida.
- El suelo del dominio sale del héroe como sangre que se derrama, con una orilla ondulada y roja. Ya no se ve la calle dentro del domo.
- El domo que se ve desde la calle tiene ahora su propio dibujo completo (`santuario-domo.png`).
- Capturas y GIF en `assets/demos/forma8/`.

## Correcciones 6 de la Forma Sukuna (v21, APROBADO por el dueño)
- El cierre de la cúpula ya no usa dibujo pegado. El juego lo pinta en vivo, pixel por pixel (`pintaTinta` en `juego/forma.js`), así que va igual de suave que el juego.
- La tinta negra sale primero por abajo y luego por los lados, con dedos que se adelantan. Tiene un filo con brillo que corre, un espesor angosto y una sombra corta sobre el suelo.
- Se cierra justo sobre el héroe, en medio de la pantalla. Barre la pantalla, frena un instante sobre el héroe y se cierra de golpe. Después viene el negro con una onda que sale del héroe, y luego la sangre.
- Tiempos: cierre de 2.0 a 3.0 s, negro de 3.0 a 3.14 s, onda de 0.3 s, suelo de 3.14 a 3.8 s, templo de 3.35 a 4.0 s y fin a los 4.0 s. Se quitó `santuario-cierre.png`.
- Revisor: dio REJECT a la primera versión porque la orilla se veía borrosa. Se arregló con el filo nítido y la sombra corta. Las «grietas» que mencionó son de la calle vista por el hueco.
- Capturas y GIF en `assets/demos/forma9/`.

## Forma Sukuna y Santuario: etapa CERRADA (v21)
- El dueño aprobó todo: «ya se ve líquido», y el domo desde afuera «se ve muy grande, se ve chido».
- **Pendiente para después — Choque de dominios:** si dos dominios se activan a la vez (por ejemplo, en línea con la
  familia, o contra un jefe con dominio), hay una mecánica para ver cuál gana, con su propia animación vistosa (los dos
  domos empujándose). Diseñarlo cuando haya un segundo dominio (Gojo o un jefe).
- Pendientes que siguen: el sonido de la expansión (lo da el dueño), probar el rendimiento en celular con tantos
  cortes, y decidir cómo recupera vida el héroe (hoy casi nunca se cura).
- Siguiente, en orden propuesto: equipamiento (elegir habilidades antes de la partida), menú de inicio, siguiente
  personaje (Gojo reusa el Santuario y abre la puerta al choque de dominios).

## Siguiente etapa: el juego en sí (el dueño dijo que se empieza por la entrega 1)
- El dueño decidió enfocarse en el juego antes del siguiente personaje: título, botón de jugar, opciones, elegir
  habilidades y objetos para curarse.
- Propuesta completa en `docs/diseno-etapa-juego.md`: pantallas, objetos rompibles con temas de anime y 3 entregas.
- El dueño está buscando los sonidos; la lista de lo que conviene buscar está en ese mismo archivo.

## Sonidos y música (v22–v24)
- El dueño pidió buscar sonidos antes de seguir. Se bajaron de Freesound, todos con licencia CC0 (libres), y se
  recortaron y emparejaron de volumen. Lista y enlaces en `sonidos/CREDITOS.md`.
- `sonidos/<nombre>.mp3` es el que suena en el juego; `sonidos/alt/<nombre>.mp3` es la opción B.
- Página para escucharlos: `assets/demos/sonidos/` (en línea: …/Anime-Survivors/assets/demos/sonidos/).
- El juego los toca con `juego/sonido.js` (Web Audio, volumen guardado en `as-vol-efectos`, pausa mínima por sonido).
- `expansion.mp3` (v25) es el audio del dueño rearmado en 5.46 s: voz «Ryoiki Tenkai» (0.2–1.6 s), campanazo (1.87 s,
  se apaga hacia 3.0), silencio corto (3.0–3.4) y la frase final (3.4–5.46); sin el ruido de fondo del original.
  Suena desde 0.3 s de la cinemática. Orden: banner con la voz → campanazo (golpe y destello en el banner) → silencio
  → frase → se cierra la tinta (5.8 s) → negro y entra el tema del dominio (6.6 s) → suelo → templo; fin 7.5 s.
- La cinemática se guía por el reloj del audio (antes por el reloj del juego, que se frena si el celular va lento y
  la desfasaba). Sin audio usa el tiempo real. La mezcla provisional quedó como opción B.
- v24: se quitó el sonido cuando un monstruo le pega al héroe (al dueño no le gustó); los monstruos no suenan al morir
  (como en Vampire Survivors, que solo tiene un golpecito al pegar). Gema nueva: cristal (B: campanita).
- Música (v24): `musica-partida.mp3` (8 bits, bucle; B: batalla de aldea) suena en la partida; durante la expansión se
  apaga y al cerrarse en negro (tras la frase) entra `musica-dominio.mp3` (tema del dueño: intro hasta 2.04 s y luego bucle hasta
  43.42 s). Al acabar el dominio vuelve la de partida con cambio suave. Volumen aparte en `as-vol-musica`.
- Pendiente: música del menú y del jefe. romper/comer/reloj/explosion ya están bajados para los objetos de la entrega 3.

## Estado al cerrar esta parte (v25)
- El dueño aprobó la expansión del dominio al 100 % (audio, silencio tras el campanazo, frase, tema y sincronía).
- Pedidos nuevos de sonido anotados en `docs/diseno-etapa-juego.md` sección 5 (gema bajita y nueva, golpe ligero en
  el ataque básico, todo más bajo, otra música de partida). Van al inicio de la entrega 1.
- Elegir cartas (sonido e interfaz): no le gusta; se rediseña después (sección 6 del mismo archivo).
- Siguiente: entrega 1 = ajustes de sonido + título, opciones, pausa y fin. El dueño pidió preparar todo y no empezar
  todavía. Aviso: pasa de 1 hora (~2 h, ~700 mil tokens).

## Entrega 1: sonido, título, opciones, pausa y fin (v26, espera revisión del dueño)
- Capturas en celular (Fold cerrado): `assets/demos/entrega1/` (1-titulo … 7-fin-sobreviviste). En las de fin, parte
  del daño y el tiempo son inventados solo para la foto.
- Sonido: todos los efectos al 45 % (la expansión igual); gema mucho más bajita (máx. 2 a la vez) y nueva (A gotita,
  B cristal); golpe suave en cada puñetazo del combo `puno.mp3` (A golpe seco, B golpe sordo); música de partida
  más tranquila (A fondo calmado de 78 s, B lofi de 36 s). Elegidos sin escucharlos: el dueño decide en
  `assets/demos/sonidos/` (marcados «Nuevo»). En pausa la música baja a la mitad.
- Letra de pixel Press Start 2P (`juego/letra/`, licencia OFL), tamaños 8 y 16. Mayúsculas con acento llevan un
  acento dibujado (clase `.acento`, la letra los hace chiquitos).
- Título: logo `titulo-logo.png` (225×61, `herramientas/titulo_arte.py`, revisor 88) sobre la calle con monstruos
  cruzando; Jugar, Opciones y «Modo prueba».
- Opciones (`as-opciones`): música y efectos en 10 bloques, vibración, automático/manual, números de daño, efectos
  ligeros (mitad de partículas y cortes).
- Pausa: botón `boton-pausa.png` (16×16, revisor 85) arriba a la derecha, Esc/P, se pausa sola al salir de la app;
  Seguir, Opciones, Salir al menú (con confirmación).
- Fin: a los 20:00 se gana («¡SOBREVIVISTE!»), si no «CAÍSTE»; tiempo, nivel, monstruos, daño por habilidad
  (`J.danoPor`, máx. 8 renglones + «Otros») y récord en `as-record`. Otra vez / Menú.
- Números de daño en pixel (dorados desde 40), apagables.
- Teclado (flechas, Enter, Esc) y control: A esquiva, X ulti, LB/RB/LT/RT habilidades, Y modo, Start pausa,
  B volver. El control no se probó con uno real.
- Pendiente: música del menú y del jefe; rediseño de elegir cartas (sección 6 de `docs/diseno-etapa-juego.md`).
- v27: arreglado el modo prueba (faltaba el botón Jugar por un nombre viejo) y separados los botones Jefe / Llenar ulti.
- v28 (pedido del dueño): música de partida más baja, de fondo (volumen propio 0.45 de la pista en `sonido.js`; el
  tema del dominio igual). El dominio se arma mientras se dice la frase: la tinta cierra a 3.7 s (cuando empieza la
  frase), negro y tema del dominio a 4.4 s, suelo 4.54–5.2, templo 4.8–5.8, fin 5.8 s (antes 7.5). Al dueño le
  gustaron los botones de Itadori.
- v29 (pedido del dueño): dominio aprobado «a perfección»; solo la música del dominio entra ya con el negro (salta
  los 0.4 s callados del arranque del tema, sin fundido) para no llegar después del domo. Música de partida más baja
  aún (volumen propio 0.25). Gema nueva más natural (A «Pop 9», B pop de recoger; mismo volumen, que sí le gusta).
  Subir de nivel sin el aviso «de aeropuerto»: A carga de energía, B golpe de energía metálico.
- v30: el dueño eligió la opción B en gema y subir de nivel; pasan al juego (las anteriores quedan como alternativa).

**Entrega 1 cerrada.** Sigue la entrega 2 (docs/diseno-etapa-juego.md, sección 3): elegir personaje y equipamiento
(las 6 habilidades), con el rediseño de la pantalla de elegir cartas al subir de nivel (sección 6). Sonidos que aún
faltan (los da o aprueba el dueño): música del menú y del jefe; romper objeto, comer, reloj y explosión del talismán
llegan con la entrega 3.

## Entrega 2: personaje, equipamiento y cartas nuevas (v31–v33, APROBADA por el dueño)

Diseño completo en `docs/diseno-etapa-juego.md` sección 7 (aprobado). Capturas en `assets/demos/entrega2/`.
- Recorrido: Título → Jugar → «Elige personaje» → «Equipo» → partida. «Otra vez» empieza directo.
- Elige personaje (`juego/equipo.js`): Itadori grande respirando, nombre, frase, 4 fichas (3 con «?», dicen «Pronto»).
- Equipo: Itadori al centro con 4 espacios de objeto con candado (`candado.png`); cuadrícula 5×2 con las 10
  habilidades (elegida = azul con palomita dorada, sin elegir = gris), contador «HABILIDADES n/6», «Quita una
  primero» si ya hay 6; cuadro con texto y los 3 sellos; «Más adelante: la suelta un jefe» en las 5 de jefe;
  ¡A pelear! (solo con 6), Al azar, Volver. Se guarda en `as-equipo` (de fábrica: 5 base + Black Flash).
- Cartas al subir de nivel (`juego/cartas.js`): la carta de habilidad nueva sale solo de las 6 del equipo (4 a la vez);
  cartas de pixel NUEVA (oro) / SELLO (azul, con sellito y puntitos) / MEJORA (gris, icono ámbar); entran desde la
  derecha, 0.4 s sin responder, destello al elegir, sonido `carta`, fila «TU EQUIPO» abajo.
- Arte (`herramientas/cartas_arte.py`): 7 iconos de mejora en insignia ámbar (puño, cronómetro, flecha doble,
  estallido, tenis con alas, corazón, imán), `sellito.png`, `candado.png`. Revisor: todos PASS tras arreglar
  cronómetro y tenis.
- Sonido elegir carta: A «Starry UI Click 62» (tin con brillo) en el juego, B «flipCard» (carta volteándose) en
  `sonidos/alt/`. El dueño elige en la página de sonidos.
- v32: el dueño eligió el sonido B (carta que se voltea) para elegir carta; pasa al juego y el «tin» queda como alternativa.
- v33: al dueño no le gustó la carta que se voltea (suena a hoja de papel). Dos opciones nuevas: A «8-Bit Powerup» (en el juego) y B «UI Toast Notification»; espera que elija.
- El dueño eligió la A («8-Bit Powerup», campanita de 8 bits); ya estaba en el juego desde v33. El resto de la
  entrega 2 «quedó bien».

**Entrega 2 cerrada.** Sigue la entrega 3 (docs/diseno-etapa-juego.md, sección 3): objetos rompibles de la calle y
los 7 objetos (~1 h 30 min, ~700 mil tokens; primero su diseño completo por escrito y el «sí» del dueño). Con ella
llegan los sonidos de romper, comer, reloj y explosión. Aún faltan la música del menú y la del jefe.

## Entrega 3: cosas que se rompen, objetos y élites (diseño en `docs/diseno-etapa-juego.md` sección 8, aprobado)

### Lote 3a «Curarse» (v34–v36, APROBADO por el dueño)
- Rompibles en la acera (`juego/objetos.js`): máquina de bebidas, bote de basura, cajas y farol; arte en
  `herramientas/objetos_arte.py` (12×12 objetos, tiras de 2 cuadros rompibles). El primero sale a los 25 s, luego
  cada 30–45 s, máximo 3. Cualquier golpe del héroe los rompe (también las áreas, a propósito); sueltan un objeto.
- Objetos que se recogen caminando: onigiri (20 %), bento (50 %), ramen (vida llena), imán (todas las gemas vuelan).
  Con vida llena no se come; con poca vida sale más comida. Número verde «+N». Botones nuevos en modo prueba.
- Revisor: bote roto, farol roto y bento estaban en HOLD; se redibujaron (bote volcado, farol rasgado, bento en charola).
- Capturas en `assets/demos/entrega3/` (guion `herramientas/captura_objetos.js`).
- v35–v36: el dueño pidió efectos de sonido sutiles; todos bajan a un quinto (`SUTIL` en `juego/sonido.js`),
  música igual. En Opciones sale «Versión N» (subirlo junto con `sw.js`).

Sigue el lote 3b «Sorpresas»: reloj, talismán, dedo de Sukuna y monstruos élite (~50 min, ~350 mil tokens).

### Lote 3b «Sorpresas» (v37–v38, APROBADO por el dueño)
- Arte nuevo en `herramientas/objetos_arte.py`: reloj de bolsillo, talismán (tira de papel con sello rojo) y dedo de
  Sukuna (uña, nudillos y corte rojo). Revisor: reloj PASS; talismán y dedo en HOLD, redibujados.
- Reloj: congela a los monstruos 6 s (jefes 3 s), teñidos azul grisáceo, sin moverse ni hacer daño; cuenta atrás
  bajo el reloj de la partida; otro reloj la reinicia.
- Talismán: aro dorado con papelitos que se expande en 0.6 s (radio visual aparte del de daño). Mata comunes y
  fuertes, élites −40 %, jefes −10 %, rompe los rompibles.
- Dedo: llena la ulti, aura roja y «¡ULTI LISTA!» (fuente 3×5 de pixel en `objetos.js`). No sale con la ulti llena
  ni en la forma.
- Élites desde el minuto 2, uno cada 60 s, del tipo con más vida: vida ×10, empuje ×0.3, borde dorado que late,
  barrita de vida, sueltan objeto y gema grande (×3), dan 24 de ulti.
- Modo prueba: botones Reloj, Talismán, Dedo y Élite. Capturas en `assets/demos/entrega3/3b-*` (guion
  `herramientas/captura_objetos3b.js`).
- Detalle menor anotado: con jefe en pantalla la cuenta atrás del reloj queda pegada a su nombre.

**Entrega 3 cerrada y con ella la etapa «El juego en sí»** (título, opciones, pausa, fin, elegir personaje,
equipamiento, cartas, rompibles, 7 objetos y élites). Pendientes: música del menú y del jefe (las da el dueño),
choque de dominios y la propuesta de equilibrio de dificultad. La siguiente etapa la elige el dueño.

## Decisiones nuevas del dueño (plan de la etapa «Jefes»)
- Nada está cerrado al 100 %: lo aprobado puede cambiar cuando el dueño juegue más. Sus notas de juego se anotan y
  se juntan en entregas de ajustes.
- **Fuera las sinergias**: el juego es para el dueño y su sobrino de 10–11 años, que no va a leer combos. Cada
  habilidad funciona sola, con sus sellos. (Quitar marca → Black Flash, aturdir → Ráfaga, escombros del suelo, etc.)
- **2 jefes del mundo de Jujutsu**: minuto 10 y minuto 20, con sus ataques; quizá con dominio propio. El dueño manda
  un modelo del primer jefe y el director lo redibuja y lo adapta al juego.
- Los jefes sueltan una de las habilidades bloqueadas, con su probabilidad, y objetos para los 4 espacios del equipo.
- Después de los jefes (mundo de Jujutsu casi completo): 2 o 3 personajes jugables más.
- **Todo automático** (el dueño nunca usó el modo manual): se quitan los 4 botones de habilidad y el cambio
  automático/manual. Quedan 3 botones: esquivar, **habilidad estrella** del personaje y ulti.
- **Habilidad estrella de Itadori = Black Flash**, con botón y **timing perfecto**: si aciertas, destello negro con
  letras «BLACK FLASH» y muy buen efecto; si fallas, golpe débil con atraso, como en el anime. Difícil, pero se
  domina aprendiendo el ritmo. Cada personaje nuevo tendrá su habilidad estrella con botón.
- El director revisa todos los sellos (sin sinergias). Redibujar la animación de Sangre perforante (hoy parece línea
  de Paint) y la de Black Flash. Ráfaga de puños se ve bien.
- **Orden aprobado:** 1) cambios de habilidades, 2) jefe del minuto 10, 3) jefe del minuto 20 con dominio,
  4) choque de dominios (jefe contra jugador; jugador contra jugador queda para cuando haya modo de 2 jugadores),
  5) 2–3 personajes jugables más.

## Rediseño de Itadori v3 (después de jugar v38–v39)
- v39 (commit af0ba6d) arregló 3 fallas:
  - El combo básico ahora rompe cajas; las habilidades no apuntan a cajas.
  - El Santuario es un círculo perfecto de radio 130.
  - Los monstruos fuertes ya no se quedan «inmortales» dentro del Santuario.
- El dueño pidió evoluciones, menos habilidades, seguir la historia de cada personaje y cartas sencillas para su
  sobrino. Todo quedó escrito en `docs/diseno-itadori-v3.md`, que reemplaza a `docs/diseno-habilidades-v2.md`.
- **Puntos clave:**
  - **Básico:** el combo trae la Patada Manji. Con 5 mejoras evoluciona a puños de fuego azul; las mejoras no
    salen siempre y vencer al jefe no es requisito.
  - **Estrella:** Puño divergente.
    - El Black Flash sale por suerte, y sale más seguido si presionas con un golpe a tiempo (suerte + habilidad).
    - Con 5 Black Flash evoluciona a Black Flash dominado, con anillo.
  - **Ulti:** la forma Sukuna trae siempre los 4 ataques rotando, con Dedos malditos como pasiva.
    - Con 3 dedos el botón de ulti abre el Santuario, una vez por forma.
    - La primera vez sale la cinemática completa y después una corta; el Santuario pega más (unos 20 por segundo).
  - **Dedos:** 3 altares a la vez, cerca, medio y lejos. Cada uno tiene barrera maldita con guardianes, y la
    barrera cae como tinta al morir el último. El jefe del minuto 10 suelta un dedo. La caja «dedo» pasa a ser la
    Esfera de energía maldita.
  - **Movimientos automáticos:** Sangre perforante y Agarre, 2 lugares. Se ganan para siempre con lo que sueltan
    los jefes (20 % y 35 %), con seguro de mala suerte. «Cura al matar», muy poquito.
  - **Cartas:**
    - La primera siempre es la «Recomendada».
    - Opción «Elegir solo».
    - Cartas de números fuertes.
    - Sellos para la estrella, la ulti y los movimientos.
  - **Objetos de equipo quitados:** se cambian por monedas y una tienda de mejoras para siempre (como Vampire
    Survivors), con «Revivir». Los jefes sueltan bolsas de monedas. Los trajes quedan para después.
- Se archivan Barrido, Embestida, Sísmico, Escombros y Ráfaga.
- **Diseño aprobado por el dueño.** Entregas A–D: unas 6 h y unos 3.8 millones de tokens en total. Sigue la
  entrega A (básico y cartas).

**Plan de la noche v3 escrito** en `docs/noche-v3.md`: entregas A–D seguidas y luego la fase E, de pulido de animaciones con el nuevo ayudante `animador` (`.claude/agents/animador.md`). Empieza solo cuando el dueño lo diga, después de /clear.

## Noche v3 (entregas A–D y pulido E) — v40 a v45
Trabajo de una noche sin esperar «sí» entre entregas (autorizado en `docs/noche-v3.md`). Capturas en
`assets/demos/noche-v3/`.
- **A (v40):** combo básico con Patada Manji, niveles del básico y evolución a puños de fuego azul; cartas con
  «Recomendada», «Elegir solo» y cartas de números fuertes.
- **B (v41):** la estrella es un botón: Puño divergente con golpe a tiempo, Black Flash de suerte, contador «x/5» y
  Black Flash dominado con anillo; sellos nuevos. Domo del Santuario redibujado redondo a su tamaño real.
- **C (v42):** forma Sukuna con los 4 ataques rotando; dedos malditos (3 altares con barrera y guardianes, el jefe del
  minuto 10 suelta uno); Santuario con 3 dedos, cinemática completa la primera vez y corta después; Esfera de energía
  maldita; sellos de la ulti.
- **D (v43):** Sangre perforante y Agarre se ganan para siempre con el botín de los jefes (con seguro de mala suerte);
  monedas al final de cada partida; tienda de mejoras para siempre (botón «Tienda» en el título) con «Revivir».
- **E (v44–v45), pulido con el animador**, cada tanda con lámina antes/después y una ronda de revisor:
  - E1: Patada Manji, los 3 golpes del combo y fuego azul.
  - E2: Black Flash y Puño divergente.
  - E3: ataques de la forma Sukuna (zarpazos, Desmantelar, Partir, Flecha de fuego, Red de cortes).
  - E4: Sangre perforante (punta, gota, botón) y Agarre (caída con polvo y grieta).
  - E5: altar, barrera, dedo, esquiva; muertes de monstruos y golpe recibido hechos por código (destello blanco,
    aplastado y desvanecido con chispas; el héroe parpadea blanco y retrocede 2 px al recibir golpe).
- **Arreglos sueltos:** el aviso «MOVIMIENTO NUEVO» ya no queda encima de la pantalla final; la herramienta de
  capturas entra directo a la partida (el título ahora lleva a elegir personaje); la estela roja de la esquiva en
  forma Sukuna ya sale (antes siempre salía la azul).
- **Decisiones que el dueño puede cambiar:** 1 pantalla = 360 px para altares; la estela de la esquiva en forma Sukuna
  pasó de azul a roja; las monedas se suman solo al terminar la partida; sonido de moneda = gema aguda.
- **Sin probar a fondo:** Fold cerrado; la cinemática larga a tiempo real; sellos de Suerte y Sangre en partida.
- **Costo de la noche:** unas 5 h y unos 3.1 millones de tokens (dentro de lo autorizado: 8 h y 5.3 millones).

## Ajustes tras jugar la noche v3 — v46 y v47
Correcciones del dueño en un solo mensaje. Capturas en `assets/demos/noche-v3-ajustes/`.
- **v46:**
  - La Flecha de fuego vuelve a los colores de fuego (naranja y amarillo), con las formas nuevas.
  - La Red de cortes vuelve a la cuadrícula tipo «mosquitero».
  - El domo del Santuario es un círculo perfecto y grande (radio 250, más con el sello), dibujado por código. Además
    hay más cortes y tajos adentro.
  - Los puños evolucionados son de fuego azul pegado a las manos, una hoja por cada animación
    (`herramientas/punos_fuego_arte.py`).
  - El aviso «¡EVOLUCIÓN!» se anima: salta, le pasa un brillo, la etiqueta parpadea y el icono de fuego se mueve.
- **v47, Black Flash nuevo:**
  - Nunca se dispara solo y el botón es más grande (30 px).
  - Al tocar sale un círculo sobre el héroe: un aro rojo se cierra sobre el aro fijo. Si vuelves a tocar justo
    cuando coinciden, sale un Black Flash seguro; si no, es un golpe normal.
  - Al mantener 0.3 s, prueba suerte (1/8).
  - Dominado: el círculo es más lento, la ventana el doble y el Black Flash pega ×1.25.
  - El contador «0/5» siempre se ve. La ayuda «Toca / Mantén» sale las 2 primeras veces.
- **Pendiente posible:**
  - Al empezar la partida, el aviso «Hay 3 dedos de Sukuna» tapa las cartas.
  - La flecha de distancia a los altares puede quedar encima de la ayuda del Black Flash.
  - Sin probar: Fold, control y tecla E con el Black Flash nuevo.
- **v48, Black Flash al impacto** (el círculo era muy fácil; el dueño evolucionó en menos de 30 s):
  - Tocas, el héroe golpea, y si vuelves a tocar justo al pegar, sale Black Flash. No hay ninguna señal visual extra:
    es de timing.
  - Ventana: 0.02 s antes y 0.05 s después del impacto; dominada, 0.04 y 0.10 s (medidas en `EST.antes/despues` de
    `divergente.js`).
  - Si tocas antes de tiempo se echa a perder el intento. Un golpe al aire no cuenta.
  - Racha «En la zona»: los Black Flash seguidos pegan ×1.15 / ×1.3 / ×1.5 y la recarga baja 15 / 30 / 45 %. (v49: tope subido a x6 con ×2 de daño.)
    Se ve «x2–x4» junto al contador y sale «¡EN LA ZONA!» al máximo. La racha se rompe con un golpe sin Black Flash
    o a los 12 s.

## Diseño de Goyo y Yogo — aprobado
- Diseño en `docs/diseno-goyo-yogo.md` (v2, aprobado). Bocetos del dueño en `assets/referencia/`.
- Plan de trabajo en `docs/tanda-goyo-yogo.md`: Yogo, choque de dominios, base para dos personajes y Goyo.
- **Orden de empeño:** choque de dominios → dominios (el Vacío infinito es lo más trabajado) → ultis → estrella →
  básicos.
- **Infinito:** frena muy lento a los 5 enemigos más cercanos, bloquea 3 golpes seguidos y se agrieta 8 s.
- **Pendiente del dueño:** la canción del choque de dominios, que va en `sonidos/choque-dominios.mp3`.
- **Idea guardada:** el juego en Roblox (el dueño no la descarta); dominios que se mezclan, para más adelante.

## Tanda Goyo y Yogo — v51 y v52
Capturas en `assets/demos/goyo-yogo/`. Detalle en «Notas de la tanda» de `docs/tanda-goyo-yogo.md`.
- **Yogo** (jefe) con meteoros, llamarada y muerte; **choque de dominios** Itadori o Goyo contra Yogo.
- **Elegir personaje:** Itadori o Goyo. Las fotos son el mismo muñeco del juego agrandado.
- **Goyo completo:** básicos Azul y Rojo con reversos, Púrpura, teletransporte, Infinito, Vacío infinito (apertura
  larga solo la 1.ª vez), fragmentos de los Seis Ojos y 4 movimientos (relámpago, patada, Azul máximo, inversa).
- **Arte rehecho a media tanda** desde los bocetos del dueño: Goyo delgado con venda gruesa, Yogo calcado de su dibujo.
- **Pulido (v52):** explosión del Rojo, meteoros de Yogo, remolinos del Azul y grieta de muerte de Yogo.
- **Pendiente:**
  - canción del choque (`sonidos/choque-dominios.mp3`, la da el dueño);
  - sin probar en celular real ni en Fold;
  - el revisor dejó 3 efectos en «puede mejorar» (meteoro, Azul reverso, muerte de Yogo).

## Correcciones del dueño a Goyo (tras jugar v52)
- No le gustó Goyo: muñeco, básico, evoluciones, Púrpura, teletransporte y dominios. Todo anotado con el diseño v3
  propuesto en `docs/rehacer-goyo.md`; lo hace la sesión nueva con el modelo nuevo.
- Yogo y el choque aún sin probar por el dueño.

## Documento de traspaso (21 dic)
- `docs/traspaso-del-juego.md` y su PDF: el proyecto completo explicado para otra persona. Capturas en `docs/traspaso/`.
- Dibujo del dueño con banda: hojas de prueba `lista-goyo*.png` en `assets/demos/dibujo-adaptado/`, programas en
  `herramientas/dibujo_dueno/`. Falta su «sí», el caminado y las poses hechos a partir de su dibujo, y publicarlo.
- **Lo que sigue:** el caminado de Goyo desde el dibujo del dueño. Acuerdo y pasos en la sección 0 de `docs/rehacer-goyo.md`.

## Goyo con diseño libre: muestra lista, falta que el dueño elija
- El dueño quitó el ancla de Itadori: diseño nuevo de Goyo, sin atarse al estilo actual. Si gusta, se cambia todo el juego poco a poco.
- Muestra en `assets/demos/goyo-nuevo/`: `comparacion.png`, `tamanos.png`, `caminando.gif` y las escenas completas.
  - **A, mediano (38 px):** contorno negro firme, dos tonos planos de azul, pelo de pocos picos gordos. Junto a un Azul de 132 px.
  - **B, grande (50 px):** más alto, tonos morados, filo de luz de un lado, pelo con más detalle. Junto a un Púrpura de 150 px.
- Revisor: una ronda, las 4 piezas en «puede mejorar»; se corrigieron piernas, brazos, manos, contornos y los dos poderes. No hubo segunda ronda.
- Programas en `herramientas/goyo_nuevo/`. Para rehacer las imágenes, dentro de esa carpeta:
  `python3 escenas.py fondo-cel.png fondo-ancho.png`.
- El juego no se tocó: sigue en v52.
- **Lo que sigue:** el dueño elige A o B (o mezcla). Después, el Goyo elegido entra al juego con su caminado en todas las direcciones y sus poses.

## Goyo nuevo: eligió el A; movimientos, fotos y poderes listos, falta su «sí»
- **Lo que dijo el dueño al ver la muestra:**
  - elige el **A** (mediano, 38 px); «muy buena animación»;
  - Goyo camina con **las dos manos en los bolsillos**, porque su infinito le ayuda en todo;
  - Azul y Púrpura «10 de 10»; no pegan con el juego actual porque son mejores: **marcan el estilo nuevo**;
  - el **rastro del Púrpura** se podía mejorar.
- **Hecho**, en `assets/demos/goyo-movimientos/`:
  - `movimientos.png`: camina de frente y de espaldas, Rojo, Azul, carga y suelta del Púrpura, dominio (se baja la
    banda), patada, golpe y teletransporte. Quieto y herido van en su propia `hoja-*.png`;
  - `fotos.png`: foto con banda y foto con los ojos abiertos (dominio);
  - escenas de Azul, Púrpura y explosión del Rojo, y el video `goyo-en-accion.mp4` (19 s);
  - el rastro del Púrpura ahora es una **zanja**: piso arrancado, piedra rota con morado encendido que se enfría.
- **Ideas del director, por confirmar:** luz del color del poder sobre Goyo, vista de espaldas al subir, segunda foto.
- **Revisor, una ronda:** Rojo 82 y Azul 83 pasan; movimientos 74, fotos 80, explosión 77 y rastro 68 en «puede mejorar».
  Se corrigieron después; no hubo segunda ronda, así que esas notas son de antes de corregir.
- Programas en `herramientas/goyo_nuevo/`: `goyo.py`, `poderes2.py`, `retrato.py`; `python3 pelicula.py` rehace todo (unos 35 s).
- El juego no se tocó: sigue en v52. Las fotos de Itadori, Sukuna y Yogo se verán viejas junto a la nueva.
- **Lo que sigue:** con su «sí», meter este Goyo al juego. El diseño v3 (sección 3 de `docs/rehacer-goyo.md`) aún necesita su «sí».

### Goyo nuevo: manos, cara sin venda y espalda rehechas (falta su «sí»)
- **Lo que dijo el dueño del video:** «abismal, increíble»; le encantaron patada, teletransporte y Púrpura (no se tocan).
  Pidió cambiar: dedos larguísimos o mal doblados, la cara sin venda (fea y chueca) y el caminado de espaldas.
- **Hecho:**
  - manos chicas y a proporción en todos los poderes, y brazos sin codos torcidos;
  - foto: mano con los dedos cruzados cortos y puño con nudillos;
  - cara sin venda de frente, pareja, ojos afilados y **sonrisa confiada**; pelo caído en mechones;
  - de espaldas: nuca con pelo en picos, orejas, cuello del uniforme, costura de la espalda y suelas que se levantan.
- Comparación: `assets/demos/goyo-movimientos/antes-y-ahora.png`. El resto de imágenes y el video ya salen con lo nuevo.
- **Revisor, una ronda:** 71, «puede mejorar», sin fallas graves (la cara pasa). Se corrigieron después sus 6 puntos;
  no hubo segunda ronda.
- **Skills de pixel art: ya no se usan** (decisión del dueño). Siguen instaladas; borrarlas solo si él lo pide.
- El juego no se tocó: sigue en v52.
- **Lo que sigue:** con su «sí», meter este Goyo al juego (200–300 mil tokens, menos de 1 hora) y reescribir
  `docs/estilo.md` con él como modelo del estilo nuevo.

### Goyo nuevo: afinado de dedos, cara y brazo (falta su «sí»)
- **Lo que dijo el dueño:** espalda «10 de 10» (no se toca). Pidió afinar cuatro cosas, y así quedaron:
  - foto, mano: pulgar, anular y meñique con el **mismo contorno oscuro** que los otros dedos;
  - foto, cara: **cejas blancas** separadas del pelo, ojos con párpado recto y sonrisa de lado cerrada;
  - Rojo: brazo estirado **recto** y mano pegada a la manga (también mejoró en Azul, Púrpura y golpe);
  - Dominio chico: quijada normal, ojos juntos bajo una pestaña recta, y seña de dos dedos que se cruzan.
- **Revisor, una ronda:** 79, «puede mejorar», sin fallas graves. Luego se corrigieron la seña chica, la boca chica y las cejas;
  no hubo segunda ronda. No se tocó la sombra de la quijada de la foto (la ve gruesa; al dueño le gustó la foto así).
- Límite: a tamaño de juego la seña mide unos 7 pixeles, no da para más detalle; la seña buena es la de la foto.
- Comparación: `assets/demos/goyo-movimientos/antes-y-ahora.png`. El juego sigue en v52, sin tocar.
- **Lo que sigue:** igual que arriba: con su «sí», meterlo al juego.

### Goyo nuevo: manos del Azul y del Dominio (falta su «sí»)
- **Aprobado por el dueño:** las fotos, el Rojo y el Púrpura. **No tocarlos.**
- Pidió cambiar solo dos manos: la del Dominio («parece maceta») y la del Azul («parece gancho y se sale de la ropa»).
- **Hecho:**
  - Azul: mano abierta con pulgar, alineada con la manga; al subir sigue la línea del brazo y ya no tapa la cara;
  - Dominio: mano frente al pecho con dos dedos hacia arriba, y la manga llega a la muñeca.
- **Revisor, una ronda:** 52 (Azul 63, Dominio 42). Avisó que la seña parecía un solo dedo largo, incluso grosería.
  Se rehicieron las dos manos después; no hubo segunda ronda.
- Límite: en chico son dos dedos **juntos, no cruzados** (cruzados se volvían maceta). El cruce se ve en la foto.
- El juego sigue en v52, sin tocar. **Lo que sigue:** con su «sí», meterlo al juego.

### Goyo nuevo: segunda ronda de manos con el revisor (falta su «sí» para meterlo al juego)

- El dueño pidió hacer los arreglos del revisor. Azul: sin brazo en alto (podía leerse como saludo nazi); ofrece la palma hacia arriba, la esfera flota encima y luego sale. Hombro sin raya negra.
- Dominio: dedos más juntos con sombra en medio, puño de manga, la banda ya no desaparece en el cuadro 3, boca sin punto rojo.
- Notas del revisor: Azul 60 → 78, Dominio 64 → 68, conjunto 76 → 74 (pasa con 80). Después de esa nota solo se limpió la boca del Dominio y se acomodó la esfera del Azul.
- Sin tocar, por aprobados: patada 3–4 (la pierna puede parecer brazo), Púrpura carga 4 (hueco negro en el pecho), Rojo 2–3 (dedo solo hacia arriba; en el juego lo tapa la bola roja: al integrarlo, que la bola salga desde ese cuadro).
- Demos: `assets/demos/goyo-movimientos/` (`antes-y-ahora.png`, `azul-en-la-mano.png`).

### Goyo nuevo ya en el juego (versión 53)

- **Entró:** caminar de frente y de espaldas, quieto, Azul, Rojo, Púrpura (carga y suelta), teletransporte, dominio, herido y los dos retratos. Bolas y explosiones nuevas. Capturas en `assets/demos/goyo-en-el-juego/`.
- **De dónde sale:** `herramientas/goyo_juego_arte.py` (lo llama `arte_juego.py`) hace las hojas `goyo-m-<movimiento>.png`, las bolas y `juego/goyo-hojas.js` (tiempos y puntos de las manos). No editar esos a mano.
- **Sin cambios:** daño, alcance, recargas y golpes son los mismos. Solo cambia cómo se ve.
- **Revisor (1 ronda):** 79, en espera. Se arregló todo lo que pidió: bolas chicas dibujadas a su tamaño, bolas separadas de la cara en la carga, Púrpura más arriba, sombra un pixel más abajo, y la zanja ya no nace bajo los pies (solo dibujo).
- **Fallo viejo arreglado:** al pegarle a un insecto de Yogo (minuto 5 en adelante) el juego fallaba al dibujarlo. `yogo-insecto` ya carga con espejo y versión en blanco. Todo monstruo golpeable debe registrarse así.
- **Pruebas:** 3 partidas simuladas de más de 6 minutos sin fallas; captura con 80 monstruos; Pixel, Fold y PC bien; misma velocidad que antes.
- **Listos sin uso:** la patada y el golpe. Entran con las habilidades nuevas.

**Punto de regreso: versión 53, commit `7b16d15`** (antes de rehacer los dominios).

### Los dos dominios rehechos, ya en el juego (versión 54)

- **Encargo:** «rework completo de ambos dominios y efectos», con permiso para hacerlo de corrido. Diseño en `docs/rehacer-dominios.md`. **Falta que el dueño lo juegue y opine.**
- **Vacío Infinito** (`juego/goyo-vacio.js`, arte en `herramientas/dominios_vacio.py`): letrero con Goyo sin venda y mancha negra sobre blanco, túnel de rayos, agujero negro fijo en el mundo, información sobre los paralizados y cierre en manchas blancas. El Dominio de 0.2 s también es nuevo.
- **Santuario** (`juego/forma.js`, arte en `herramientas/dominios_santuario.py` y `dominios_sukuna.py`): cinta con Sukuna que la parte un corte, templo grande con dientes, cráneos y cuernos, suelo de sangre, cortes finos blancos con filo rojo y cierre en manchas de sangre. Tiempos, sonido y cúpula negra, sin tocar (aprobados).
- **Choque** (`juego/choque.js`): fondos y retratos nuevos de los dos; la frontera los recorta y al perder se rompen en pedazos grandes.
- **Piezas comunes** en `juego/dominios-fx.js`: manchas, letreros y el filo que marca al héroe dentro de un dominio (celeste Goyo, dorado Sukuna, rojo si lo golpean; no se pone blanco como los monstruos).
- **Decidió el director:** el Vacío no lleva cúpula (atrapa toda la pantalla); no se tocaron las gotas redondas del cierre ni los dientes del templo, aunque el revisor los señaló.
- **Revisor:** 1 ronda; se arregló lo demás que pidió, sin segunda ronda.
- **Pruebas:** partidas simuladas de más de 6 minutos con Itadori y con Goyo (también con el Vacío completo) sin fallas; Pixel, Fold y PC bien; choque ganado, perdido y empatado bien; con 80 monstruos, unas 2 milésimas de segundo por cuadro (sobra). Ningún número de juego cambió. Sigue faltando `sonidos/choque-dominios.mp3` (canción del choque, la da el dueño): sin ella el choque va en silencio.
- **Capturas:** `node herramientas/captura_dominios.js <caso> <carpeta> <tiempos>`; láminas en `assets/demos/dominios/`.

### Rework grande: pedido del dueño (22 dic 2026). EN MARCHA

**Regla de arranque:** primero la hoja de diseño por escrito y platicarla. No dibujar ni programar hasta su «sí» (se molestó cuando se empezó antes).

**Lo que decidió:**
- **Itadori y Sukuna:** rehacer los dos modelos juntos. Motivo: «ya no quedan con Goyo, Goyo los opaca muchísimo; hazlo a su nivel». La vara es el Goyo de la v53 (tamaño, detalle, animación, retratos). Incluye todos sus movimientos (caminar, golpes, patada, barrido, embestida, esquivar, fuego, forma, manos).
- **Dominio de Sukuna (Santuario):** «que esté igual al del anime, con todos los efectos increíbles y todo». Se entendió que «su dominio» es el de Sukuna; confirmarlo. Aún no ha visto el de la v54, porque los botones de prueba lo tapaban.
- **Vacío Infinito de Goyo:** está hermoso y bien entendido, pero lo quiere igualito al anime, a otro nivel: falta la pintura blanca y bastante más detalle y efectos.
- **Maldiciones (masa, mosca, flaco, bestia):** las mismas, redibujadas con calidad. Sin cambiar vida ni daño (propuesta del director).
- **Mapa:** el mismo, redibujado con calidad.
- **Ataques de Goyo:** «estaban rotos»; cambiar números y orden, no la animación. Con Azul máximo y Rojo máximo. Está todo en `docs/rehacer-goyo.md`, secciones 3.2 a 3.5; nunca se programó porque faltaba su «sí».
- **Revisor:** hacerle caso. Si el director no está de acuerdo, se deja un punto medio y decide el dueño.

**Orden propuesto (falta su «sí»):** muestra única (Itadori, Sukuna, dos maldiciones y un pedazo de mapa, junto a Goyo) → Itadori y Sukuna → maldiciones → mapa → ataques de Goyo → los dos dominios. Pasa de 1 millón de tokens (solo la v54 gastó cerca de 1.5): poner el costo de cada entrega en la hoja y avisar antes.

**Por qué Goyo está roto (números de hoy, `GY` en `juego/goyo.js`):** alcance 130 contra 24 del golpe de Itadori; Rojo 18 de daño en área, más Azul 2 cada 0.2 s por 0.8 s; con mejoras, dos pares cada 1.15 s y Rojo 27; evolucionado, además un rayo y una explosión de unos 43. Mata masa (14), mosca (8) y flaco (26) casi de un par. Teletransporte: 2 cargas cada 1.2 s, contra 1 cada 2.5 s de Itadori.

**Qué le falta al Vacío contra el anime** (referencias en `assets/referencia/goyo-anime/`: `vacio-cuadros.jpg`, `vacio-fotos.jpg`):
- *Apertura:* en el anime todo el fondo es blanco limpio, con Goyo grande (medio cuerpo, dedos cruzados, la otra mano bajando la venda), y detrás revienta la mancha negra con muchas gotitas y rayos morados. La nuestra es casi toda azul y negra, Goyo se ve chico y la mancha tiene bordes suaves.
- *Túnel:* morado, magenta, rojo y blanco, con centro descentrado, a ratos rayas horizontales, manchas de pintura blanca y nubes volando, el enemigo cayendo y un primer plano de su ojo. El nuestro son rayos parejos y centrados, sin nada de eso.
- *Interior:* aro de luz grueso y doble (dorado, blanco, celeste), remolino gris azulado dentro, halo grande, nube celeste luminosa a un lado y un brochazo de pintura blanca con bordes salpicados que cruza la pantalla. El nuestro: fondo plano azul oscuro, aro delgado, sin pintura.

**Puntos del revisor que el director descartó en la v54 (van en la hoja para que decida el dueño):** gotas redondas del cierre, dientes del templo, reflejo en zigzag, aros de los charcos y letrero «Ryoiki» chico.

**Modo prueba:** cerca de 50 botones tapan la pantalla y no pudo ver el Santuario ni el Morado 200 %. Hay un arreglo a medias en `juego/prueba.js`, `juego/paneles.js` y `sw.js`, **sin probar, sin commit y sin publicar** (un solo botón «Prueba» que abre una hoja con secciones). Preguntarle si se termina o se borra; no subirlo sin eso.

### Después

1. Hoja aprobada: `docs/rework-grande.md` (decisiones al final). Entrega 1, botón «Prueba»: hecha en la v55.
2. Entrega 2, la muestra fija: **hecha, falta su «sí»**. Imágenes en `assets/demos/rework-muestra/`; dibujo en `herramientas/personajes/` (`itadori.py`, `maldiciones.py`, `muestra.py`) y `herramientas/mapa_nuevo.py`. Nada de esto está en el juego todavía.
   - **Lo que dijo el dueño de la primera:** Sukuna «parece sayayin con ese pelo», las bestias no le gustaron, el suelo «medio bien», y pidió convencer al revisor.
   - **Segunda vuelta (mostrada, falta su «sí» y elegir bestia A o B):** pelo de Sukuna bajo y peinado hacia atrás, brazo de una sola pieza y pecho con solapas; flaco = calavera morada en los huesos con sonrisa humana; bestia A = melena, tres ojos hundidos y sonrisa enorme; bestia B = boca vertical, cuatro brazos, color carne; suelo más azul, losas de colores, charcos con reflejo de letrero, bacheo y paso de cebra gastado.
   - **Revisor (esta vez sí calificó a todos, con el contexto de juego personal):** Itadori 79 y Sukuna 68 en espera, flaco 84, bestia A 83 y suelo 81 aprobados, bestia B 74 en espera. Se aplicaron casi todos sus arreglos después; no se volvió a calificar. Pendiente suyo: probar la lectura con 60 enemigos en pantalla (en la entrega 6), y diferenciar más los cuadros de caminar del flaco.
   - Referencias: `assets/referencia/sukuna-anime/cara-y-pelo.jpg` y `assets/referencia/maldiciones-anime/hoja.jpg`.
   - **Respuesta del dueño:** las tres maldiciones aprobadas («están buenísimas»), entran las tres en la entrega 6. Caras de Sukuna (dientes) e Itadori corregidas; falta que opine (`4-caras-antes-y-ahora.png`).
3. Entrega 3, números de Goyo con Azul máximo y Rojo máximo: **hecha en la v56, falta que la juegue y diga «sí»**. Capturas en `assets/demos/goyo-numeros/`. Prueba: `node herramientas/prueba_goyo.js`.
   - Números como en la hoja, salvo la vuelta del Azul máximo: 2.1 s en vez de 1.6. Con 1.6 coincidía con el disparo y el Rojo salía siempre hacia el mismo lado. El Rojo máximo apunta a donde estará la bola.
   - La Púrpura se apunta arrastrando desde su botón; la palanca ya no la apunta.
   - Partidas automáticas de 10 min, bajas por minuto (3 semillas). Sin estrella: Goyo 12/35/31, antes 135/152/122, Itadori 18/19/18. Con estrella: Goyo 86/92/75, antes 177/168/156, Itadori 58/35/30; la Púrpura hace 70–88 % de ese daño. El jugador automático nunca llegó a la evolución, así que esa parte no está medida. (Medido antes de cambiar la vuelta a 2.1 s, que solo afecta a la evolución.)
   - Sin probar: control físico.
   - **Caras, tercera vuelta (22 dic):** al dueño no le convenció Itadori y prefirió el Sukuna de antes, sin dientes. Itadori: cara corta, ojo blanco con pupila oscura y pelo con menos rayas; opciones A (decidido) y B (tranquilo), `VERSION` en `herramientas/personajes/itadori.py`. Sukuna: cara anterior con boca cerrada. Revisor antes de los arreglos: A 76, B 70, Sukuna 74, en espera; se aplicó todo menos quitar el rojo de las mejillas de Sukuna. Imagen: `assets/demos/rework-muestra/5-caras-nuevas.png`. **Eligió Itadori B.**
4. Entrega 4, Itadori completo (cara B): **hecha en la v57 y RECHAZADA por el dueño (22 dic); se rehace. Ver «Rework, segunda vuelta» en `docs/rework-grande.md`.** Capturas en `assets/demos/entrega4-itadori/`.
   - Dibujo: `herramientas/personajes/itadori*.py` (poses en `itadori_movs.py`); hojas del juego en `herramientas/itadori_juego_arte.py`, que corre dentro de `arte_juego.py`. En el juego: `juego/itadori.js` y `juego/itadori-hojas.js` (este se genera solo). No cambió daño, alcance ni velocidad.
   - Nuevo: de frente y de espalda, 20 movimientos, retrato, icono del juego, imagen de manga del Black Flash y caída de rodillas antes del resumen final.
   - Revisor: 78/100, en espera, sin fallas graves; se aplicaron sus 8 arreglos (no hubo segunda ronda). Los rayos del Black Flash ya no tapan a Itadori (`rayosBF`).
   - Pruebas: `node herramientas/prueba_itadori.js` (46) y `prueba_goyo.js` (71). Fotos: `node herramientas/captura_itadori.js salida.png`.
   - Pendiente menor, de antes: `FORMA=1` en `captura_juego.js` no logra la foto del Santuario; en el juego sí abre bien.
   Sigue: que el dueño elija A o B para el Itadori nuevo (`assets/demos/itadori-nuevo/`). Black Flash en blanco y negro solo alrededor del puño: hecho en la v58.
5. Del dueño: `sonidos/choque-dominios.mp3`, y su opinión del Santuario y del Morado 200 %.

### Itadori nuevo: cara rehecha (falta su «sí»)
- El dueño rechazó la cara de la primera muestra. Rehecha y con PASS del revisor (84, cara 82). Sigue siendo muestra, no está en el juego. Detalle en `docs/rework-grande.md`, «Rework, segunda vuelta».
- **Respuesta del dueño:** «algunas expresiones sí y otras no de su cara». Se le numeraron (`7-expresiones-numeradas.png`: 1 quieto y correr, 2 al pegar) y falta que diga cuál no. Opinión del director: la floja es la 2 (parece burlona; al pegar debe verse esfuerzo).
- **Después dijo:** «cámbiale las caras, sí mejoró pero no me gusta aún» (ninguna de las dos). Rehechas con el anime enfrente: cuatro expresiones (quieto, corriendo, prepara el golpe, al pegar) en vez de dos, mirada hacia donde va, cejas en diagonal, dientes y grito. Revisor: PASS 80, justo, tras cinco rondas (62, 64, 74, 78, 80). Imágenes `8-caras-nuevas.png` y `9-caras-en-el-juego.png`; dibujo en `herramientas/muestra_hd/itadori_cara.py` (`R` = expresiones, `ROSTRO` = cuál lleva cada cuadro). **Falta su «sí»** a las caras y a pasar todo el juego a doble definición. Detalles menores que quedan: boca del grito angosta abajo, cejas de quieto pegadas al pelo, ver el golpe en movimiento.
- **El dueño las rechazó:** «bastante feas las caras». Quedan descartadas las cuatro.

### Peleador original (Kaji): RECHAZADO, fue un malentendido
- **Lo que quiso decir el dueño:** sigue siendo Itadori, pero sin buscar que la cara sea idéntica a la del anime. No pidió un héroe nuevo y Kaji no le gustó. Se sigue con los personajes de siempre, en versión propia inspirada en ellos (sin calcar). Esto anula lo que dice abajo sobre dibujar solo personajes propios.
- **En plática (sin decidir):** 1) pixel art más grande, 2) dejar el pixel art por dibujo liso, 3) propuesta del director. No dibujar nada hasta su «sí».
- El dueño pidió: «no, resuelve lo de la cara, no intentes hacerla igual». Desde aquí el dibujo nuevo de personajes es propio, sin copiar a los del anime. Lo que ya está en el juego se queda como está.
- Diseño: pelo verde azulado con mechón crema, ojos ámbar, chamarra corta color arena, faja ámbar, vendas en las muñecas y botas. Mismos golpes, alcance y daño que hoy.
- Dibujo: `herramientas/muestra_hd/peleador.py` (`G` = gestos, `ROSTRO` = cuál lleva cada cuadro); usa las poses de `itadori_cuerpo.py` solo como esqueleto. Imágenes en `assets/demos/peleador-original/`. Es muestra a doble definición; no está en el juego.
- Revisor, primera ronda: 69, en espera. Se aplicaron sus 8 arreglos (nariz, ojos, bocas, cejas, cuello y flequillo). Segunda ronda: **PASS 82**. Después se aplicaron sus 3 detalles (motas del fleco, blanco del ojo en quieto, cejas al pegar), sin otra ronda. El mechón crema se lee más como brillo que como mechón teñido: que decida el dueño.
- Si dice que sí: héroe completo con todos sus movimientos (1 h 15, 800 mil). Después, por escrito: villano original con su propio dominio (banner nuevo y domo a toda pantalla).

## Empezamos de nuevo el arte: dibujo liso tipo anime (22 dic)
- **Decidido por el dueño:** se deja el pixel art. Todo el arte del juego pasa a dibujo liso (contorno grueso, colores planos con una sombra de borde duro). Se rehace todo. Las reglas de pixel art de `docs/estilo.md` se cambiarán cuando el estilo quede fijado; el juego publicado sigue igual mientras.
- **En espera del dueño:** busca estilos, hace un dibujo y explica qué le gusta. Ese dibujo es la referencia para el juego y los personajes. **No empezar nada antes.**
- Cuando llegue: hoja de estilo corta por escrito y su «sí»; luego muestra barata en el juego (Itadori quieto, corriendo y pegando, cara en grande, un monstruo y un pedazo de suelo; unos 40 min y 350 mil tokens); luego plan y costo de todo.
- Acordado para la cara: sencilla al jugar, detallada en retrato y banners, sin buscar que sea idéntica a la del anime.
- **Gusto del dueño (22 dic), en sus palabras:** base Jujutsu Kaisen desde la temporada 2 (dibujo, efectos, dominios de Goyo y Sukuna, pelea de Sukuna contra Mahoraga) y sobre todo el movimiento «súper mega fluido» de la 3. También Bleach Thousand-Year Blood War (elegante, muy trabajado) y Dandadan (fresco, distinto). De Demon Slayer solo el agua de Tanjiro. No: JoJo's, ni nada que parezca hecho con IA (probó láminas de Gemini y las descartó; nada de Gemini entra al juego). Lo que más le importa: **efectos y animación**; detalle que se vea caro.
- **Propuesta del director (falta su «sí»):** personaje limpio y muy fluido al jugar; el detalle fuerte en efectos, poderes máximos, dominios, retratos y banners. Primera muestra en video corto: Itadori en guardia, corre, golpe y Black Flash contra una maldición sobre un pedazo de suelo (1 h, 500 mil tokens). Idea sin probar: que el dueño se grabe pegando y usar sus posturas de guía. Skills: buscarlas y comparar con y sin ellas cuando el estilo guste.

## Siguiente paso: muestra de Goyo en dibujo liso

> **22 dic 2026: muestra detenida.** El dueño vio las capturas de avance y no le gustó «absolutamente nada». No hubo video final ni pasó por el revisor. Falta que diga si falla el estilo entero o los personajes. No seguir ni rehacer la escena completa hasta que responda; propuesta pendiente de su «sí»: una sola imagen fija de Goyo en la calle. Lo hecho quedó en `herramientas/muestra_lisa/` (no toca el juego).
Es Goyo, no Itadori (lo pidió el dueño). Va en **video corto más imágenes**. Lo que más le importa son los **poderes y sus efectos**; el movimiento debe verse fluido, sin ser lo primero. Empieza cuando el dueño pegue el mensaje de arranque.

**Prioridades del dueño (22 dic, mandan sobre todo lo demás):**
1. **Lo máximo:** expansiones de dominio, Púrpura, Azul, Rojo, Black Flash y los poderes en general. «Que queden increíbles».
2. **Muy buena calidad:** jefes (al nivel de un personaje jugable), héroes, maldiciones y mapa.
3. **Fluido, pero sencillo:** caminar y golpes básicos. Se repiten mucho y uno se acostumbra; no gastar de más ahí.
Propuesta del director: el poder que sale cada rato va corto y limpio para no cansar ni tapar la pantalla; el máximo va con todo.

**Qué se ve (8 a 12 s, dentro del juego, tamaño de celular):**
1. Goyo camina fluido y sencillo; lo rodean maldiciones. (Sin esquivas elaboradas.)
2. **Azul:** las jala y las aplasta.
3. **Rojo:** las revienta.
4. **Púrpura:** Azul y Rojo se juntan y barren la pantalla, con un instante congelado. Es lo más trabajado de la muestra.
5. Aparte, 3 imágenes: el Azul, el Rojo y la Púrpura (en una de ellas Goyo se ve de cerca).
Incluye al menos una maldición y un pedazo de calle en el mismo estilo, para que no se vea pegado sobre pixeles. Sin dominio todavía: es lo primero después de su «sí».

**Estilo:** línea que cambia de grosor (gruesa por fuera, fina por dentro), colores planos, sombras negras fuertes de borde duro, pocos colores a la vez. Efectos con forma y contorno, no manchas de luz. Personaje limpio al jugar; el detalle fuerte va en poderes, dominios, retratos y banners. Que parezca hecho por un animador, nada que huela a IA. Goyo con venda, a partir de los dibujos del dueño (`assets/referencia/goyo-boceto.png`, `docs/rehacer-goyo.md`).

**Fluidez (lo necesario, sin exagerar en lo básico):** hoy un golpe son 4 dibujos. En el estilo nuevo las posturas se calculan por articulaciones y se dibujan a 60 por segundo, con impulso antes del golpe, estela al moverse rápido, ropa y pelo que llegan tarde y una pausa en el impacto. Mirar cuadro por cuadro antes de enseñar.

**Referencias del dueño:** Jujutsu T3, Maki contra el clan Zenin, Naoya contra Maki, Naoya contra Choso, Itadori y Yuta; T2, Sukuna contra Mahoraga y los dominios; Bleach TYBW; Dandadan. Se buscó qué técnica usan en la T3 y no hay fuente que lo confirme (ni rotoscopia ni otra). Referencias de Goyo en `assets/referencia/goyo-anime/`.

**Cómo trabajar:**
- El juego publicado (v58) no se toca. La muestra se mete solo al capturar, como hace `herramientas/muestra_hd/captura_hd.js`. Lo mostrado va a `assets/demos/estilo-liso/`.
- Medir que corra bien con 60 maldiciones; si no, dibujar las posturas una vez y guardarlas.
- Revisor antes de enseñar, juzgando contra esta sección y no contra `docs/estilo.md`.
- El director **sí** dibuja a los personajes del juego (Goyo, Itadori, Sukuna) en versión propia, inspirada en ellos y sin calcar. Ya se le dijo así al dueño; no volver a cambiarlo a media obra.
- Costo avisado: 1 h 15 y 600 mil tokens. Si no le gusta, se para ahí.
- Después de su «sí»: biblia de estilo nueva, buscar skills (revisarlas y pedir su «sí» antes de instalar), prueba A y B con y sin skills, y plan con costos para rehacer todo: personajes, maldiciones, mapa, poderes, dominios, banners y botones.
