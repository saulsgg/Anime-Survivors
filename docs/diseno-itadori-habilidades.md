# Itadori — diseño de lo que le falta (para aprobar)

Parte de la lista ya aprobada en `docs/diseno-juego.md` (sección 7). Aquí van las reglas exactas.
Puño divergente y sus sellos ya están aprobados; el Golpe sísmico está hecho pero el dueño aún no lo prueba.

Reglas que siguen igual para todo: 3 sellos posibles por habilidad, máximo 2 puestos, nunca repetidos.
En automático cada habilidad sale sola cuando hay un enemigo a su alcance; en manual, con su botón.
Medidas en pixeles del juego (la pantalla mide 270 de ancho). Como referencia: el Puño divergente hace 20 + 30
de daño cada 4 s; un monstruo normal aguanta 10–40 al principio.

---

## Entrega 1

### Golpe sísmico — sus 3 sellos
Hoy: golpea el suelo a sus pies, 25 de daño en un óvalo de 36, aturde 1.2 s, deja 3 escombros, cada 6 s.

| Sello | Qué cambia |
|---|---|
| **Réplica** | 0.6 s después llega un segundo temblor en el mismo lugar: óvalo un poco más chico (30), 15 de daño y vuelve a aturdir 0.6 s. Deja 1 escombro más. |
| **Área grande** | El óvalo crece de 36 a 52 y deja 5 escombros en vez de 3. El daño y el aturdir siguen igual. Grietas y polvo con dibujo propio más grande (no se estira el dibujo, se redibuja). |
| **Grietas que dañan** | Las grietas se quedan 3 s brillando en el suelo; los monstruos que las pisan reciben 4 de daño cada 0.5 s. No aturden. |

Juntos: Réplica + Grietas → el segundo temblor renueva las grietas otros 3 s. Área grande + cualquiera → todo
usa el óvalo grande (la réplica sería 44).

### Habilidad 3 — Lanzar escombros
Itadori arranca un pedazo de suelo y lo lanza en línea recta al monstruo más cercano. Media distancia: llena el
hueco entre los golpes cortos del Puño y del Sísmico.

- **Alcance:** busca monstruos hasta 120; la roca vuela 140 a 220 por segundo.
- **Daño:** 30 al primero que toca; al romperse suelta astillas alrededor (radio 14) que hacen 10.
- **Recarga:** 3.5 s. Pose corta: se agacha, arranca (0.15 s) y lanza (0.10 s).
- **Dibujos nuevos:** Itadori arrancando y lanzando, la roca girando (4 cuadros), roca rompiéndose con astillas,
  botón (una mano con una roca).

| Sello | Qué cambia |
|---|---|
| **Se divide en 3** | Al romperse, la roca se parte en 3 pedazos chicos en abanico que vuelan 50 más y hacen 12 cada uno. |
| **Atraviesa** | La roca no se rompe al tocar: atraviesa hasta 3 monstruos (30, 24, 18 de daño) y se rompe al final de su vuelo. |
| **Usa escombros del suelo** | Al lanzar, recoge hasta 2 escombros que estén a menos de 48 de Itadori (los que deja el Sísmico) y los lanza también, cada uno a un monstruo distinto, con el daño completo. |

Juntos: Atraviesa + Se divide → se divide al final del vuelo. Usa escombros + los otros → cada roca extra también
atraviesa o se divide.

**Sinergia Escombros (ya aprobada):** el Golpe sísmico deja escombros y «Usa escombros del suelo» los convierte en
más rocas. Sin ese sello, los escombros solo son adorno.

---

## Entrega 2

### Habilidad 4 — Barrido
Patada giratoria alrededor de Itadori que avienta a todos hacia afuera. Es la de «sácame de aquí» cuando te rodean.

- **Área:** círculo de 30 alrededor. **Daño:** 18. **Empuje:** fuerte (140).
- **Recarga:** 5 s. En automático sale cuando hay al menos 1 monstruo a menos de 26.
- **Pose:** gira con la pierna estirada (0.25 s), con un arco blanco y azul que da la vuelta completa.
- **Dibujos nuevos:** Itadori girando (patada en 4 direcciones), el arco del giro, botón (pie con estela circular).

| Sello | Qué cambia |
|---|---|
| **Doble giro** | Una segunda vuelta 0.25 s después: 12 de daño y vuelve a empujar. |
| **Jala hacia ti** | La patada llega más lejos (56) y en vez de empujar, **jala** a todos hacia Itadori (los deja pegados a 18). Junta la horda para el Sísmico o el Puño. |
| **Más empuje** | El empuje sube de 140 a 260, y el monstruo aventado que choca con otro les hace 10 de daño a los dos y los aturde 0.5 s. |

Juntos: Jala + Doble giro → la primera vuelta jala y la segunda empuja (combo natural: juntar y aventar).
Jala + Más empuje sin Doble giro → jala y 0.2 s después explota el empuje fuerte.

**Sinergia Aturdir:** con «Más empuje», el Barrido también aturde (sirve para la futura Ráfaga de puños).

### Habilidad 5 — Embestida
Corre en línea recta golpeando todo lo que toca y al final da un golpe que **marca**.

- **Carrera:** 80 en 0.22 s; nadie le hace daño mientras corre. Ancho de golpe: 16.
- **Daño:** 22 a cada monstruo que atraviesa (los avienta a los lados) y 15 en el golpe final (radio 18), que marca 5 s.
- **Recarga:** 7 s.
- **Dirección:** en manual, hacia donde te mueves (si estás quieto, al monstruo más cercano). En automático igual:
  sigue tu dedo si te mueves; si estás quieto, va al monstruo más cercano entre 40 y 100. Así nunca te mete a la
  horda en contra de lo que estás haciendo.
- **Dibujos nuevos:** Itadori corriendo agachado (4 direcciones), estela de velocidad, golpe final, botón
  (silueta corriendo con líneas de velocidad).

| Sello | Qué cambia |
|---|---|
| **Más larga** | La carrera pasa de 80 a 130 (0.32 s). |
| **Ida y vuelta** | Al terminar, regresa corriendo al punto de salida golpeando otra vez (22) y marca también al regresar. |
| **Deja estela** | Deja un rastro de energía maldita 2.5 s: los monstruos encima reciben 5 cada 0.4 s y caminan 40 % más lento. |

Juntos: Ida y vuelta + Deja estela → la estela se dibuja en los dos trayectos (mismo lugar, no se duplica el daño).

**Sinergia Marca (ya aprobada):** Puño divergente y Embestida marcan; cuando exista Black Flash, pegará seguro a los
marcados.

---

## Cómo se arma todo (resumen de sinergias de Itadori libre)
- **Juntar y reventar:** Barrido con «Jala hacia ti» → Golpe sísmico (aturde a todos juntos) → Puño divergente.
- **Escombros:** Golpe sísmico deja piedras → Lanzar escombros con «Usa escombros del suelo» las dispara.
- **Aturdir:** Golpe sísmico, Réplica y Barrido con «Más empuje» aturden (para la Ráfaga, por conseguir).
- **Marca:** Puño divergente y Embestida marcan (para Black Flash, por conseguir).

## Una pregunta para el dueño
La **marca** hoy solo se ve (no hace nada hasta que exista Black Flash, que se consigue después).
- **Opción 1 (recomendada):** mientras tanto, los marcados reciben 15 % más de daño de todo. Así marcar ya sirve.
- **Opción 2:** dejarla solo visual hasta Black Flash.

## Orden de trabajo y costo aproximado
- **Entrega 1:** 3 sellos del Sísmico + Lanzar escombros con sus 3 sellos. Unas 3–4 horas y ~1.5 millones de tokens
  (casi todo en dibujos nuevos: pose, roca, rompimiento, botón, sísmico grande, grietas brillando).
- **Entrega 2:** Barrido y Embestida con sus sellos. Unas 4–5 horas y ~2 millones de tokens.
- En cada entrega: yo dibujo una pieza mientras los ejecutores programan otra; revisor y verificador en cada pieza;
  al final, capturas del juego en celular y el enlace para que lo pruebes.
