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

### Siguiente: kit v1 (con Fable)
1. Bocetos baratos en una sola imagen: Itadori, cabeza de mosca, maldición deforme, residuo de energía y golpe divergente en 2 cuadros. Unos 30–45 min y 300–400 mil tokens.
2. Muestra bien hecha en captura de celular, una ronda de `revisor-pixel`, esperar el «sí».
3. Black Flash: 3–4 imágenes fijas y luego video corto.
- Al tener el «sí»: piezas a `assets/referencia/hoja-referencia.png`, fijar paleta v1 y cerrar etapa 0.
- Sigue pendiente: la lista de escenarios.
