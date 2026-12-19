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

Los ayudantes viven en `.claude/agents/`. El pixel art nunca se delega: lo hace y aprueba el director.

## Cómo avanzamos
1. **Muestra barata**: imagen fija rápida para elegir dirección (máximo 2 opciones).
2. **Muestra pequeña bien hecha**: una parte reducida pero con calidad final.
3. **Completar**: solo después del «sí» del usuario.

- Imágenes fijas antes que videos. Si hace falta video: 15 a 20 segundos.
- Todo lo que se le muestra al usuario se sube al repo en `assets/demos/` (nombre con número de etapa, p. ej. `e0-tema-a.png`).
- Cada avance que valga la pena se muestra y se espera el «sí».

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
- No instalar skills ni plugins de terceros.

## Configuración
- `.claude/settings.json`: compactación automática del contexto cerca de 200 mil tokens.
