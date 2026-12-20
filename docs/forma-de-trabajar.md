# Forma de trabajar (detalle)

## Idioma y trato
- Todo en español, sin tecnicismos. Si hace falta un término técnico, se explica con palabras simples.
- El usuario no escribe comandos. El director ejecuta todo (instalar, probar, subir al repo).

## Roles
| Rol | Modelo | Esfuerzo | Qué hace |
|---|---|---|---|
| Director | Opus | según etapa | Decide, diseña y aprueba el pixel art, habla con el usuario, revisa el trabajo de los ayudantes. |
| lector | Haiku | bajo | Lee archivos o documentación y devuelve un resumen corto. No cambia nada. |
| verificador | Haiku | bajo | Corre las pruebas y revisiones. Reporta solo lo que falla. |
| ejecutor | Sonnet | medio | Programa exactamente lo que el director decidió. No toma decisiones de diseño. |
| revisor-pixel | Sonnet (o mayor si el director lo pide) | — | Califica cada dibujo contra `docs/estilo.md` sin saber cómo se hizo. Da PASS, HOLD o REJECT con arreglos. |

Los ayudantes viven en `.claude/agents/`. El pixel art nunca se delega: lo hace y aprueba el director.

## Pixel art: cómo se hace cada dibujo
Reglas completas en `docs/estilo.md` (la biblia de estilo, manda sobre todo lo demás). Paleta en `assets/referencia/paleta.json`.
1. Silueta y paleta → volumen y sombras → detalles y antialias a mano.
2. Revisar con `python3 herramientas/revisar_pixel.py dibujo.png --vistas vistas.png`: tamaño real de celular, ×4, silueta y grises.
3. **Una ronda** con `revisor-pixel` y corregir antes de mostrar. Comprobar lo que diga contra la biblia (en Pactaria se equivocó una vez). Si la misma pieza falla 3 veces, se corrige a mano y se avisa.
4. Lo aprobado por el dueño va a la hoja de referencia `assets/referencia/hoja-referencia.png`.
- Antes de dibujar algo grande, confirmar la idea con el dueño.
- Si algo no le gusta al dueño **dos veces**, parar y proponer 2 o 3 direcciones distintas en vez de seguir parchando.

## Cómo avanzamos
1. **Muestra barata**: imagen fija rápida para elegir dirección (máximo 2 opciones).
2. **Muestra pequeña bien hecha**: una parte reducida pero con calidad final.
3. **Completar**: solo después del «sí» del usuario.

- Imágenes fijas antes que videos. Si hace falta video: 15 a 20 segundos.
- Todo lo que se le muestra al usuario se sube al repo en `assets/demos/` (nombre con número de etapa, p. ej. `e0-tema-a.png`).
- Cada avance que valga la pena se muestra y se espera el «sí».
- **Regla del dueño (manda sobre lo anterior): el juego primero.** Desde que existe la versión jugable, ningún
  dibujo se hace como lámina suelta: entra directo al juego (`herramientas/arte_juego.py` lo pasa a `juego/arte/`)
  y la muestra que se le enseña es una **captura del juego corriendo en un celular**
  (`node herramientas/captura_juego.js <prefijo>` las deja en `assets/demos/`). Sin demos que luego haya que integrar.

## Costos y avisos
- Avisar **antes** de cualquier tarea que tome más de 1 hora o más de 1 millón de tokens.
- Dar el costo aproximado de cada paso (tiempo y tokens), solo como dato informativo.

## Cierre de etapa
1. Anotar en `docs/progreso.md`: qué se hizo, decisiones, pendientes y archivos de demo.
2. Decir «listo para /clear» con la línea de esfuerzo a escribir:
   - **medio**: programar o ajustar.
   - **alto**: diseño nuevo.
   - **ultrathink**: algo difícil (rendimiento, sistemas complejos).
   - Explicar en una frase por qué.

## Repositorio
- Autor de commits: `Horda <saulsgg@users.noreply.github.com>`.
- Mensajes de commit sin mencionar IA y sin líneas Co-Authored-By.
- Sin datos personales (correos, nombres reales, rutas de la computadora).

## Sonidos, claves y herramientas
- Los sonidos de anime los proporciona el usuario. Mientras no lleguen, se usan silencios o pitidos de prueba.
- Nunca pedir claves ni contraseñas por el chat.
- No instalar skills ni plugins de terceros. Única excepción autorizada: las skills `pixel-art` y `pixel-art-sprites` (solo en este proyecto) y el ayudante `revisor-pixel` (adaptado de Pactaria). Origen y licencias en `.claude/ORIGEN-SKILLS.md`.

## Configuración
- `.claude/settings.json`: compactación automática del contexto cerca de 200 mil tokens.
