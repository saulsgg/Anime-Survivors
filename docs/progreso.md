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

### Kit de estilo (mostrado, esperando el «sí»)
- Lámina: `assets/demos/e0-kit.png`. Piezas sueltas y captura a tamaño real: `assets/kit/`. Se generan con `herramientas/kit_estilo.py` (cada dibujo es una cuadrícula de letras, una letra por color de la paleta).
- Piezas: héroe 16×24 (pelo rosa, chaqueta azul, pecho blanco), maldición morada de un ojo 16×16, suelo de asfalto + paso de cebra 16×16, tajo de energía 16×32, gema de experiencia 8×8, destello blanco al recibir golpe.
- Una ronda de `revisor-pixel` (héroe 77, enemigo 76, captura 76; nada grave). Corregido antes de mostrar: héroe más claro, enemigo menos cuadrado y sin sombra de almohada, tajo con menos blanco, sin enemigo en blanco pegado al héroe.
- Se probó un suelo más claro y se descartó: el oscuro deja ver mejor al héroe (la captura clara sacó 69).
- Aclarado en la biblia: el héroe lleva contorno oscuro completo.
- Falta al tener el «sí»: pasar las piezas a `assets/referencia/hoja-referencia.png`, fijar la paleta v1 y cerrar la etapa 0.
- Sigue pendiente hablar de: cómo se carga la ulti y la lista de escenarios.
- Los ajustes después del kit, con Opus.
