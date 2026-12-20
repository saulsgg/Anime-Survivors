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
- El dueño dibujó su propio héroe: `assets/aportes/heroe-original.png`. El director **no redibuja** personajes de un anime existente; lo que el dueño trae se mete al juego y se ajusta (tamaño, colores, acomodo).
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

### Siguiente
1. Muestra bien hecha en estilo plano: captura completa de celular (270×480) con horda, héroe, un ataque,
   brasas e interfaz mínima. Decidir ahí el acercamiento: con piezas tan chicas quizá convenga una pantalla
   base más pequeña (por ejemplo 180×320) para que todo se vea más grande; mostrar las 2 opciones.
   Una ronda de `revisor-pixel` antes de mostrar.
2. Con el «sí»: hoja de referencia `assets/referencia/hoja-referencia.png`, fijar paleta v1, cerrar etapa 0.
3. Ulti y poderes: 3–4 imágenes fijas y luego video corto.
- Enemigos del dueño redibujados en plano (boceto, falta su «sí»): `herramientas/horda_plana.py` →
  `assets/kit/plano/{mosca,flaco,masa,bestia}.png` (mosca 11×8, flaco 9×12, masa 14×10, bestia 16×11),
  cuerpo morado claro y ojos brillantes. Reemplazan a polilla y paraguas. Miran hacia el héroe (espejo).
  Lámina: `assets/demos/e0-enemigos-cruce.png`.
- Primer escenario: cruce tipo Shibuya destruido. Referencia del dueño en
  `assets/aportes/mapa-shibuya-referencia.webp`. Boceto del suelo en plano: `assets/kit/plano/suelo-cruce.png`
  (asfalto, aceras de losetas, pasos de cebra, grietas con resplandor rosa oscuro, charcos morados).
- Pendiente del dueño: lista de los demás escenarios.
