# Prompt 2 para Claude Code: FRONTEND de "Adivina la Rola"

> Usa este **después** de que el back esté terminado y subido a tu rama.
> Antes de pegarlo, reemplaza `<RAMA_DEL_BACK>` por el nombre real de la rama, y `<URL_DEL_BACK>` por la URL donde quedó desplegado (o `http://localhost:3000/api` si lo vas a correr local; la URL incluye el prefijo `/api`).

---

Vas a construir **solo el frontend** del juego, en la carpeta `/front` del repositorio. El backend ya existe en `/back` (hecho en **NestJS**) y **no debes modificarlo**.

## Paso 0: sincronizar con el back

1. Trae la rama del back: `git fetch origin && git checkout <RAMA_DEL_BACK> && git pull`.
2. Crea tu rama de trabajo a partir de ella: `git checkout -b feature/front`.
3. Lee, en este orden:
   - `CONTEXTO_JUEGO.md` (reglas del juego).
   - `back/docs/HANDOFF_FRONT.md` (cómo usar el back).
   - `back/docs/openapi.yaml` (contrato de la API).
   - `back/docs/api-types.ts` (tipos).
4. **El contrato del back es la fuente de verdad.** Si algo en este prompt contradice `back/docs/`, gana `back/docs/`. Si falta algo en el back para cumplir una pantalla, no lo inventes: anótalo en `front/PENDIENTES_BACK.md` y sigue con lo demás.

## Stack del front

- **Next.js (App Router) + TypeScript + Tailwind CSS**, proyecto independiente en `/front` con su propio `package.json`. Corre en el puerto **3001** en local.
- Copia `back/docs/api-types.ts` a `front/src/types/api.ts` (no importes nada desde `/back`).
- Un cliente de API en `front/src/lib/api.ts` que use `NEXT_PUBLIC_API_URL` y los headers que pida el handoff.
- Despliegue en **Vercel** o en **Raspberry Pi 5 con Docker** (`Dockerfile` multi-stage `standalone` y `docker-compose.yml`).

Variables (`front/.env.example`):
```
NEXT_PUBLIC_API_URL=<URL_DEL_BACK>
NEXT_PUBLIC_DEMO=false   # true → manda x-demo: 1 al back
```
El PIN del juego (si el back lo usa) se pide en pantalla al iniciar y se guarda en `localStorage`; no va en variables de entorno.

## Estado del juego (todo en el front, sin base de datos)

- El back no guarda partidas y **no hay base de datos ni salas**. Un solo dispositivo hace de tablero. El front maneja configuración, jugadores, carpetas, canciones usadas, marcador, turno e historial de puntos.
- Guardar el estado en `localStorage` en cada cambio (lecturas y escrituras envueltas en try/catch), para que recargar la página no pierda la partida.
- Lógica de puntuación en funciones puras (`src/lib/scoring.ts`) con pruebas en Vitest.

## Pantallas (español, mobile-first, temática musical, visual y grande)

### 0. Menú principal
- Al cargar, llamar `/api/health`; si falla, mostrar "No hay conexión con el servidor" con botón de reintentar.
- Si hay una partida guardada en `localStorage`: botón **"Continuar partida"**.
- Botón **"Nueva partida"** que abre la configuración de la partida, con solo tres parámetros (controles grandes tipo stepper o slider):
  - **Número de jugadores**: 2 a 8, por defecto 4.
  - **Puntos para ganar**: 5 a 100, por defecto 20.
  - **Canciones por categoría**: 1 a 10, por defecto 5 (el mismo número para año, género y artista). Mostrar debajo el total: "X canciones por jugador, Y en total".
- Botón **"Continuar"** → pasa a Jugadores.

### 1. Jugadores y carpetas
- Una tarjeta por jugador (según el número elegido), cada una con su color (rojo, azul, negro, blanco, verde, amarillo, morado, naranja; que no se repitan) y nombre opcional.
- Una tarjeta por jugador, con su color, y tres campos: **Año/época**, **Género**, **Artista**.
- Botón **"Generar carpetas"**: llama `/api/generate` por jugador **en paralelo**, mandando `songsPerCategory` de la configuración, con carga por tarjeta, aviso si llegan `warnings` y botón de reintentar por jugador si falla.
- Ver u ocultar la carpeta de cada jugador (sus canciones) y **cambiar una canción** puntual con `/api/replace`.

### 2. Juego
- **Marcador en tiempo real** siempre visible: una barra por jugador con su color, nombre y puntos, ordenado de mayor a menor, con barra de progreso hacia la meta configurada. Al sumar puntos, animar el cambio (el número sube y la barra crece).
- **"Siguiente canción"**: elige al azar una canción no usada de todas las carpetas.
- Muestra en grande el **color del DJ** ("DJ: ROJO") y el **QR** (imagen de `/api/qr`) **sin título ni artista**.
- **"Revelar respuesta"**: muestra título, artista y categoría.
- **Asignar puntos con un toque** (flujo principal de la pantalla):
  1. Botones grandes con el color y nombre de cada jugador, **excepto el DJ**, para elegir quién adivinó.
  2. Luego dos botones: **"Canción (+2)"** o **"Solo artista (+1)"**.
  3. Se aplica al instante: puntos al jugador y +1 al DJ. Mostrar un aviso breve tipo "+2 Azul, +1 Rojo (DJ)".
  - Botón **"Nadie adivinó"** → 0 y pasa a la siguiente.
- **Historial** de la partida (plegable): canción, DJ, quién adivinó y puntos de cada ronda.
- **Deshacer** la última puntuación.
- Contador de canciones restantes. Si se acaban antes de que alguien llegue a la meta, ofrecer generar más para todos (mandando las ya usadas en `exclude`).

### 3. Fin
- Al llegar a los **puntos configurados**: pantalla de ganador con su color.
- **"Revancha"**: vuelve a Jugadores con los mismos jugadores, colores y configuración (editable desde el menú), categorías vacías y marcador en cero; las canciones ya jugadas se mandan en `exclude`.
- **"Reiniciar todo"**: borra todo, incluido `localStorage`, y regresa al Menú principal.

## Manejo de errores
Mostrar mensajes claros en español según el `code` del error del back (ver handoff). En especial `SPOTIFY_QUOTA`: "Se acabó la cuota de Spotify, intenta en un rato".

## Calidad y entrega
- Pruebas de `scoring.ts` pasando.
- Probar todo el flujo contra el back en **modo demo**.
- `front/README.md`: requisitos, variables, cómo correr front y back juntos en local, despliegue en Vercel y en Raspberry.
- Al final: resumen de qué quedó, cómo probarlo y el contenido de `front/PENDIENTES_BACK.md` si hubo algo.
