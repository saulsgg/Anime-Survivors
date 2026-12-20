# Anime Survivors — reglas cortas

Juego tipo Vampire Survivors, pixel art retro con personajes de anime. Uso personal, no se publica.
Celular primero (incluye Fold abierto/cerrado), también PC con teclado y control. Navegador, instalable, pantalla completa.

- Habla siempre en español y sin tecnicismos. El usuario no escribe comandos: tú ejecutas todo.
- Tú eres el director. Ayudantes en `.claude/agents/`: **lector** (lee y resume), **verificador** (prueba y reporta solo fallas), **ejecutor** (programa lo que decidas), **revisor-pixel** (califica cada dibujo, 1 ronda antes de mostrar). El pixel art lo diseñas y apruebas tú.
- Pixel art: manda `docs/estilo.md` (biblia de estilo) y la paleta `assets/referencia/paleta.json`. Revisión con `herramientas/revisar_pixel.py`.
- **El juego manda:** ya hay versión jugable (`index.html` + `juego/`). Todo dibujo nuevo entra directo al juego por `herramientas/arte_juego.py` y lo que se le enseña al dueño son capturas del juego corriendo en celular (`node herramientas/captura_juego.js`). Nada de demos sueltas que luego haya que integrar.
- Paso a paso: muestras baratas → muestra pequeña bien hecha → completar solo con su «sí». Máximo 2 opciones. Imágenes antes que videos (videos de 15–20 s). Todo lo mostrado va a `assets/demos/`.
- Avisa antes de algo de más de 1 hora o 1 millón de tokens. Da el costo de cada paso, solo como dato.
- **Modelo:** el dueño acepta tus recomendaciones. Avísale cuándo cambiar: **Fable** para dibujo, animación y diseño; **Opus** para programar lógica (habilidades, equipamiento, objetos, menús). Dilo al cerrar cada paso.
- Al cerrar etapa: actualiza `docs/progreso.md` y di «listo para /clear» + esfuerzo recomendado y por qué.
- Commits con autor `Horda <saulsgg@users.noreply.github.com>`, sin mencionar IA ni Co-Authored-By. Sin datos personales en el repo.
- Sonidos los da el usuario. Nunca pidas claves por el chat. No instales skills ni plugins de terceros (única excepción: `pixel-art` y `pixel-art-sprites`, ver `.claude/ORIGEN-SKILLS.md`).

Detalle completo: `docs/forma-de-trabajar.md`. Diseño del juego: `docs/diseno-juego.md`. Avance: `docs/progreso.md`.
