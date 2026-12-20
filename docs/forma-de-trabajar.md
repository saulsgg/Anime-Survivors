# Forma de trabajar (detalle)

## Idioma y trato
- Todo en español, sin tecnicismos. Si hace falta un término técnico, se explica con palabras simples.
- El usuario no escribe comandos. El director ejecuta todo (instalar, probar, subir al repo).

## Roles
| Rol | Modelo | Esfuerzo | Qué hace |
|---|---|---|---|
| Director | Opus o Fable (ver abajo) | según el paso | Decide, diseña y aprueba el pixel art, habla con el usuario, revisa el trabajo de los ayudantes. |
| lector | Haiku | bajo | Lee archivos o documentación y devuelve un resumen corto. No cambia nada. |
| verificador | Haiku | bajo | Corre las pruebas y revisiones. Reporta solo lo que falla. |
| ejecutor | Sonnet | medio | Programa exactamente lo que el director decidió. No toma decisiones de diseño. |
| revisor-pixel | Sonnet (o mayor si el director lo pide) | — | Califica cada dibujo contra `docs/estilo.md` sin saber cómo se hizo. Da PASS, HOLD o REJECT con arreglos. |

Los ayudantes viven en `.claude/agents/`. El pixel art nunca se delega: lo hace y aprueba el director.

**Delegar sin preguntar:** todo lo de código, integrar, arreglar, leer muchos archivos y correr pruebas va a los
ayudantes, sin pedir permiso al dueño. El director se queda con el diseño, el arte, las decisiones y revisar el
resultado. En Fable se delega todavía más, porque es el modelo más caro.

## Qué modelo y esfuerzo usar
Al final de cada paso, antes de esperar respuesta, el director recomienda en una frase qué conviene para el siguiente
y por qué. El dueño acepta estas recomendaciones.
- **Fable:** arte desde cero o definir un estilo nuevo que se va a repetir.
- **Opus:** ajustes de arte ya aprobado, diseño de reglas y todo lo demás.
- **Esfuerzo:** medio para programar o ajustar; alto para diseño nuevo; ultrathink (escrito en un solo mensaje)
  para algo difícil.
- El cambio de modelo se hace **después de un /clear**. Se le dan al dueño las líneas exactas, en orden, por ejemplo:
  `/clear`, luego `/model claude-fable-5-2` (u `/model claude-opus-5-5`), luego `/effort high` (o `medium`).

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
1. Anotar en `docs/progreso.md`: qué se hizo, decisiones, pendientes, archivos de demo y **qué partes se hicieron
   con Fable**.
2. Decir «listo para /clear» con las líneas exactas a escribir (`/clear`, `/model …`, `/effort …`) y en una frase
   por qué ese modelo y ese esfuerzo.

## Repositorio
- Autor de commits: `Horda <saulsgg@users.noreply.github.com>`.
- Mensajes de commit sin mencionar IA y sin líneas Co-Authored-By.
- Sin datos personales (correos, nombres reales, rutas de la computadora).

## Sonidos, claves y herramientas
- Los sonidos de anime los proporciona el usuario. Mientras no lleguen, se usan silencios o pitidos de prueba.
- Nunca pedir claves ni contraseñas por el chat.
- No instalar skills ni plugins de terceros. Única excepción autorizada: las skills `pixel-art` y `pixel-art-sprites` (solo en este proyecto) y el ayudante `revisor-pixel` (adaptado de Pactaria). Origen y licencias en `.claude/ORIGEN-SKILLS.md`.

## Configuración
- `.claude/settings.json`: compactación automática del contexto cerca de 200 mil tokens. Nombres revisados en la
  documentación oficial: `autoCompactWindow: 200000` (el ajuste documentado), más las variables
  `CLAUDE_CODE_AUTO_COMPACT_WINDOW` (tamaño de la ventana) y `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` (95 % de la ventana).
- Ayudantes: en cada archivo de `.claude/agents/` van `model:` (haiku, sonnet…) y `effort:` (low, medium, high…),
  ambos válidos según la documentación oficial.
- Comandos para el dueño: `/model <nombre>` cambia el modelo, `/effort <nivel>` cambia el esfuerzo
  (low, medium, high, xhigh, max) y la palabra `ultrathink` en un mensaje sube el esfuerzo solo en ese mensaje.
