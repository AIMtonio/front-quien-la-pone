# Contexto del juego: "Adivina la Rola" (nombre provisional)

Juego de mesa musical para 4 jugadores o más. Se juega con un teléfono para escanear QRs de Spotify y una página web que genera las canciones y los QRs.

## Concepto

- Cada jugador tiene un color (ej. rojo, azul, negro, blanco; agregar más colores si hay más de 4 jugadores).
- Al iniciar la partida, cada jugador elige **3 categorías**:
  1. **Un año o época** (ej. "1985" o "años 80 y 90").
  2. **Un género** (ej. "rock en español").
  3. **Un artista favorito** (ej. "Panteón Rococó").
- Con esas categorías se generan **N canciones por categoría** (el mismo N para las tres). Por defecto N = 5, o sea 15 canciones por jugador.
- Esas canciones forman la **carpeta** del jugador, identificada por su color.

## Configuración de la partida

Al iniciar una partida nueva se eligen solo tres cosas:

| Parámetro | Por defecto | Rango |
|---|---|---|
| Número de jugadores | 4 | 2 a 8 |
| Puntos para ganar | 20 | 5 a 100 |
| Canciones por categoría | 5 | 1 a 10 |

Todo vive en la sesión del navegador donde se juega (un solo dispositivo hace de tablero). No hay base de datos ni salas compartidas.

## Cómo se juega un turno

1. Se saca una canción al azar de entre todas las carpetas (que no haya salido antes).
2. Se ve de qué color es. **El dueño de ese color es el DJ** de la ronda.
3. El DJ escanea el QR con su teléfono, pone la canción y voltea el teléfono boca abajo para que nadie vea el título (Spotify muestra el nombre al abrir).
4. **El DJ no adivina** en esa ronda (él eligió las categorías, tiene ventaja).
5. Los demás compiten: el primero que adivina gana los puntos.

## Puntuación

| Qué adivinas | Puntos |
|---|---|
| El nombre de la canción | 2 |
| Solo el artista (sin el nombre) | 1 |
| DJ: si alguien adivina su canción (2 o 1 punto) | 1 para el DJ |
| Nadie adivina | 0 para todos |

- Esto equilibra el juego: al DJ le conviene elegir categorías que los demás sí puedan adivinar, no rarezas.
- Gana el **primero en llegar a los puntos configurados** (20 por defecto).

## Fin y reinicio

- Al llegar a la meta, termina la partida.
- Para la revancha, cada jugador elige **nuevas categorías** (año, género, artista), se generan carpetas nuevas y se reinicia el marcador. La configuración (jugadores, puntos, canciones por categoría) se conserva, pero se puede cambiar.

## Versión física (sin página)

- Cada canción en una tarjetita: QR por un lado, respuesta (canción, artista, categoría, color) por el otro.
- Las tarjetas se revuelven en una bolsa o caja; el color de la tarjeta indica quién es el DJ.
- Puntos con papelitos o en una hoja.
