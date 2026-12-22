# Forma de trabajar (detalle)

## Idioma y trato
- Todo en español, sin tecnicismos. Si hace falta un término técnico, se explica con palabras simples.
- El usuario no escribe comandos. El director ejecuta todo (instalar, probar, subir al repo).

## Roles
| Rol | Modelo | Esfuerzo | Qué hace |
|---|---|---|---|
| Director | Opus (Fable ya no se usa en este proyecto) | según el paso | Decide, diseña y aprueba el pixel art, habla con el usuario, revisa el trabajo de los ayudantes. |
| lector | Haiku | bajo | Lee archivos o documentación y devuelve un resumen corto. No cambia nada. |
| verificador | Haiku | bajo | Corre las pruebas y revisiones. Reporta solo lo que falla. |
| ejecutor | Sonnet | medio | Programa exactamente lo que el director decidió. No toma decisiones de diseño. |
| revisor-pixel | Sonnet (o mayor si el director lo pide) | — | Califica cada dibujo contra `docs/estilo.md` sin saber cómo se hizo. Da PASS, HOLD o REJECT con arreglos. |

Los ayudantes viven en `.claude/agents/`. El pixel art nunca se delega: lo hace y aprueba el director.

**Delegar sin preguntar:** todo lo de código, integrar, arreglar, leer muchos archivos y correr pruebas va a los
ayudantes, sin pedir permiso al dueño. El director se queda con el diseño, el arte, las decisiones y revisar el
resultado. Se delega todo lo que se pueda para gastar poco.

## Qué modelo y esfuerzo usar
Al final de cada paso, antes de esperar respuesta, el director recomienda en una frase qué conviene para el siguiente
y por qué. El dueño acepta estas recomendaciones.
- **Siempre Opus.** Fable se descartó por decisión del dueño: gastaba demasiado para lo que se hace aquí.
- **Esfuerzo:** alto para arte desde cero o diseño nuevo; medio para ajustar arte ya aprobado, programar y todo lo
  demás; ultrathink (escrito en un solo mensaje) para algo difícil.
- El cambio de modelo se hace **después de un /clear**. Se le dan al dueño las líneas exactas, en orden, por ejemplo:
  `/clear`, luego `/model opus`, luego `/effort high` (o `medium`).

## Pixel art: cómo se hace cada dibujo
Reglas completas en `docs/estilo.md` (la biblia de estilo, manda sobre todo lo demás). Paleta en `assets/referencia/paleta.json`.
1. Silueta y paleta → volumen y sombras → detalles y antialias a mano.
2. Revisar con `python3 herramientas/revisar_pixel.py dibujo.png --vistas vistas.png`: tamaño real de celular, ×4, silueta y grises.
3. **Una ronda** con `revisor-pixel` y corregir antes de mostrar. Comprobar lo que diga contra la biblia (en Pactaria se equivocó una vez). **Se le hace caso; si el director no está de acuerdo, punto medio y decide el dueño (regla del dueño).** Si la misma pieza falla 3 veces, se corrige a mano y se avisa.
4. Lo aprobado por el dueño va a la hoja de referencia `assets/referencia/hoja-referencia.png`.
- Antes de dibujar algo grande, confirmar la idea con el dueño.
- Si algo no le gusta al dueño **dos veces**, parar y proponer 2 o 3 direcciones distintas en vez de seguir parchando.

## Cómo avanzamos
**Regla del dueño (dic 2026, manda sobre la lista de abajo para habilidades y contenido del juego):**
- Primero el **diseño completo por escrito** (qué hace cada habilidad, sus 3 sellos, sinergias, cómo se ve). El dueño lo
  aprueba o corrige de una vez; así casi no cambia después.
- Luego **entregas medianas**: un lote (p. ej. 2 habilidades con sus sellos) que el dueño prueba y revisa junto.
  Prefiere esperas largas con un solo aviso claro (capturas + enlace + qué probar) a muchas entregas chicas.
- Trabajo en cadena: el director dibuja una pieza mientras uno o dos ejecutores programan las anteriores en paralelo
  (cada habilidad en su propio archivo para no pisarse). Revisor-pixel y verificador revisan cada pieza antes.
- El dueño junta sus correcciones en un mensaje y se corrigen en una sola ronda.
- Avisar costo antes (cada entrega mediana ≈ 2–3 h y ≈ 1.5 M de tokens).
- La lista de abajo (muestra barata → pequeña → completar) queda para arte de **dirección nueva** (un estilo o
  personaje nunca visto), no para cada habilidad.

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
- **Enlace del juego:** cada vez que se termine algo que el dueño tenga que probar jugando, mandarle el enlace en el
  mismo mensaje: https://saulsgg.github.io/Anime-Survivors/ (confirmar antes que ya se publicó la versión nueva).

## Cierre de etapa
1. Anotar en `docs/progreso.md`: qué se hizo, decisiones, pendientes y archivos de demo.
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

## Investigar cada personaje a fondo (regla del dueño)
Antes de diseñar o rehacer a un personaje:
1. **Wiki de Jujutsu Kaisen** por su API (la página normal da 403):
   - texto: `https://jujutsu-kaisen.fandom.com/api.php?action=parse&page=<Página>&prop=wikitext&format=json`;
   - lista de imágenes: `prop=images`;
   - dirección de cada imagen: `action=query&prop=imageinfo&iiprop=url&titles=File:<nombre>`.
2. **Imágenes y animaciones** de cada poder (las de nombre con «(Anime)»):
   - convertir cada animación en una hoja de 12 cuadros en `assets/referencia/<personaje>-anime/`;
   - el director las mira **antes** de dibujar.
3. **Frases y conjuros:** sacarlos de la wiki para letreros y cintas.
4. **Videos del dueño:**
   - los sube al chat o, desde el navegador, a la carpeta `assets/referencia/videos/` de la rama de trabajo en GitHub;
   - se parten en cuadros con ffmpeg (`ffmpeg -i video.mp4 -vf fps=4,scale=480:-1 cuadros/%03d.png`) y se juntan en hojas;
   - el video no se sube al juego.
5. **Audios:** no se pueden escuchar. El dueño los da y dice si quedan bien.
6. Todo se anota en el documento del personaje: qué se vio y en qué imagen.
