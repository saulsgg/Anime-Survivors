# Itadori — las 5 habilidades por conseguir (APROBADAS por el dueño, dic 2026; falta balance general)

Parten de la tabla aprobada en `docs/diseno-juego.md` (sección 7). Mientras no existan retos ni jefes, salen en las
cartas como las libres (decisión del dueño: lo de conseguirlas se pone después).

Referencia de las libres: Puño divergente 20 + 30 cada 4 s · Golpe sísmico 25 en radio 36, aturde 1.2 s, cada 6 s ·
Lanzar escombros 30 cada 3.5 s · Barrido 18 cada 5 s · Embestida 22 + 15 cada 7 s. El héroe tiene 100 de vida.
Monstruos al principio: 6–60 de vida, y ganan vida con el tiempo.

Reglas de siempre: 3 sellos posibles, máximo 2 puestos; en automático salen solas cuando hay un monstruo a su alcance.

---

## Black Flash
Un golpe corto que puede volverse **destello negro**. Es el premio de la **marca** (Puño divergente y Embestida marcan).

- Da un paso corto (hasta 30) al monstruo **marcado** más cercano a menos de 60; si no hay marcados, al más cercano.
- Golpe normal: 30. **Destello negro:** 150, congela el juego un instante (0.08 s), colores invertidos alrededor,
  rayos negros con chispas rojas y temblor. Siempre sale contra **marcados** (y les quita la marca); contra los
  demás, 1 de cada 4 veces.
- Recarga 6 s.

| Sello | Qué cambia |
|---|---|
| **Cadena** | Si sale el destello, salta a otro marcado a menos de 80 (110 de daño) y de ahí a un tercero (80). |
| **Destello mayor** | El destello sube a 220 y estalla alrededor (radio 24, 40 de daño). |
| **Recarga al acertar** | Si sale el destello, la recarga baja a la mitad (3 s). |

## Ráfaga de puños
Muchos golpes rápidos al frente. Premio del **aturdir** (Sísmico, Réplica y Barrido con «Más empuje» aturden).

- Dura 1 s: 10 golpes en una franja al frente (36 de largo, 30 de ancho), 6 de daño cada uno a todos los que estén
  en ella. **A los aturdidos, el doble.** Camina a la mitad de velocidad mientras pega.
- Recarga 7 s.

| Sello | Qué cambia |
|---|---|
| **Más golpes** | 16 golpes en 1.5 s. |
| **Remate final** | El último golpe hace 40 y avienta fuerte. |
| **Más ancha** | La franja pasa de 30 a 50 de ancho. |

## Agarre y lanzamiento
Agarra un monstruo y lo avienta contra los demás.

- Agarra al más cercano a menos de 24 (élites y jefes no se dejan agarrar: les da un golpe de 40) y lo lanza 90
  hacia donde hay más monstruos. El lanzado recibe 30; al caer hace 25 en radio 28 y **aturde 1 s** a los de ahí.
- Recarga 6 s.

| Sello | Qué cambia |
|---|---|
| **Lanza más lejos** | Vuela 150 y golpea a los que cruza (15). |
| **Explota al caer** | El golpe al caer crece a radio 44 y hace 45. |
| **Agarra 2** | Agarra también al segundo más cercano y los lanza a dos sitios distintos. |

## Patada Manji
Salta y cae con una patada en área.

- Salta 0.35 s (en el aire no le hacen daño) y cae donde hay más monstruos a menos de 70 (en manual: hacia donde
  caminas, 60). Al caer: 40 de daño en radio 44 y empuje medio.
- Recarga 8 s.

| Sello | Qué cambia |
|---|---|
| **Caída doble** | Rebota y cae otra vez 50 más adelante (25 de daño). |
| **Más alto** | 0.5 s en el aire y el área crece a radio 64. |
| **Aturde** | La caída aturde 1.2 s. |

## Sangre perforante
Un rayo de sangre que atraviesa todo en línea. **Cuesta vida.**

- Rayo de 160 de largo hacia el monstruo más cercano: 45 a todo lo que toca. **Cuesta 4 de vida** (no puede
  dejarte en menos de 10). Rojo oscuro con centro blanco, dura un instante (excepción al rojo de peligro, como el
  destello negro).
- Recarga 4 s.

| Sello | Qué cambia |
|---|---|
| **Más fino y rápido** | Recarga 2.5 s, 35 de daño, rayo más delgado. |
| **Abanico** | 3 rayos en abanico, 30 cada uno, por el mismo costo. |
| **Cura al matar** | Cada monstruo que mata el rayo te cura 2. |

---

## Sinergias que se completan
- **Marca → Black Flash:** marcas con Puño o Embestida y Black Flash pega el destello seguro.
- **Aturdir → Ráfaga:** aturdes con Sísmico, Agarre, Patada (sello) o Barrido y la Ráfaga pega doble.
- **Sangre:** Sangre perforante cuesta vida; «Cura al matar» la devuelve.
- La marca deja de ser solo adorno: con Black Flash sirve de verdad, y se dibuja para que se vea bien sobre el monstruo.
