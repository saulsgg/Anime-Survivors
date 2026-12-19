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

### Siguiente: kit de estilo (con Fable)
- 1 héroe (16×24), 1 enemigo común (16×16), 1 baldosa de suelo (16×16) y 1 ataque, juntos en una captura de celular dentro del juego, con muchos enemigos para la prueba de la horda.
- Máximo 2 opciones, imágenes fijas, a `assets/demos/` (`e0-kit-…png`). Pasa por `revisor-pixel` antes de mostrar. Esperar el «sí».
- El usuario hará /clear y /model fable antes de empezarlo; los ajustes después, con Opus.
