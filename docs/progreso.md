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
- Pendiente: «sí» del usuario a esta muestra, a cómo se carga la ulti y a la lista de escenarios.
