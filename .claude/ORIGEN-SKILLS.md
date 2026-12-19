# Origen y revisión de las herramientas de terceros

Solo hay tres cosas de terceros en el proyecto, autorizadas por el dueño. Viven solo aquí (`.claude/skills/` y `.claude/agents/`), copiadas a mano, sin instaladores ni plugins globales. Las licencias están en `.claude/licencias/`.

## Lista

| Carpeta | Repositorio | Versión (commit) | Licencia | Cambios nuestros |
| --- | --- | --- | --- | --- |
| `skills/pixel-art` | omer-metin/skills-for-antigravity (`skills/pixel-art`) | e8dcf4e (2026-01-22) | Apache 2.0 | Ninguno. |
| `skills/pixel-art-sprites` | omer-metin/skills-for-antigravity (`skills/pixel-art-sprites`) | e8dcf4e (2026-01-22) | Apache 2.0 | Ninguno. |
| `agents/revisor-pixel.md` | AnastasiyaW/claude-code-config (`agents/pixel-art-reviewer.md`, commit e8fc1b56372d), tomado de la versión adaptada en el proyecto Pactaria | — | MIT | Reescrito en español. Califica contra `docs/estilo.md`. En vez del script de la skill `pixel-art-studio` (no autorizada aquí) usa `herramientas/revisar_pixel.py`, nuestro y sin conexión a internet. Lista de calificación, fallas graves y formato de respuesta adaptados al juego. |

## Revisión de seguridad (19 de diciembre de 2026)

- **Skills `pixel-art` y `pixel-art-sprites`**: se leyeron completas (4 archivos cada una). Son solo texto de conocimiento: no traen programas, no se conectan a internet, no tienen instrucciones ocultas. Lo único a notar: dicen que si el usuario pide algo distinto a sus reglas, «lo corrija con amabilidad». Aquí **manda `docs/estilo.md` y el dueño**, así que esa línea no aplica. También desconfían del antialias en general; aquí se usa solo a mano y en curvas, lo que es compatible.
- **Revisor**: es solo instrucciones; únicamente lee imágenes y corre nuestro programa local.
- **Pactaria** se agregó como repositorio de solo lectura para copiar el revisor y las lecciones de pixel art. Sus ajustes y skills **no** se cargan en este proyecto.

## Cómo actualizarlas

Volver a descargar el repositorio de origen, repetir la revisión de arriba, copiar encima y anotar el nuevo commit en la tabla.
