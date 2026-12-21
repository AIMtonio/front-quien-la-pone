# Prompt 1 para Claude Code: BACKEND de "Adivina la Rola"

> Este va primero. Pega todo lo que está debajo de la línea en Claude Code, con `CONTEXTO_JUEGO.md` y `SPOTIFY_SETUP.md` en la raíz del repo.
> Cuando termine y lo pruebes, sube los cambios a tu rama. Después usas `PROMPT_2_FRONT.md`.

---

Lee `CONTEXTO_JUEGO.md` (reglas del juego) y `SPOTIFY_SETUP.md` (credenciales de Spotify) antes de empezar.

Vas a construir **solo el backend** del juego. El frontend es otro proyecto, separado por completo, que se construirá después **leyendo únicamente lo que tú dejes documentado**. Así que el contrato de la API y el documento de entrega son tan importantes como el código.

## Estructura del repositorio

Monorepo con dos proyectos independientes (cada uno con su propio `package.json`, sin dependencias entre ellos):

```
/back    ← esto construyes ahora
/front   ← NO lo toques; se hace después
CONTEXTO_JUEGO.md
SPOTIFY_SETUP.md
```

Trabaja en etapas y haz un commit por etapa.

## Stack del back

- **NestJS + TypeScript**, solo API (sin vistas). Estructura por módulos:
  - `SongsModule` (controlador `/api/generate` y `/api/replace`, servicio que orquesta OpenAI + Spotify).
  - `OpenAiModule` (cliente de OpenAI).
  - `SpotifyModule` (token y búsqueda).
  - `QrModule` (controlador `/api/qr`).
  - `HealthModule` (`/api/health`).
- Prefijo global `api` (`app.setGlobalPrefix('api')`).
- **`@nestjs/config`** para variables de entorno, validadas al arrancar (si falta una clave, que no levante y diga cuál).
- **DTOs con `class-validator` + `class-transformer`** y `ValidationPipe` global (`whitelist: true`, `transform: true`).
- **`@nestjs/swagger`**: documentación en `/api/docs` y generación del archivo `openapi.yaml` (ver Entrega).
- **OpenAI** (SDK oficial `openai`) para elegir canciones. Modelo configurable con `OPENAI_MODEL`.
- **Spotify Web API** con flujo *Client Credentials* para verificar cada canción y obtener su link real.
- **`qrcode`** (npm) para generar los QR.
- Un **filtro de excepciones global** que convierta todo error al formato uniforme de abajo.
- Despliegue principal en **Raspberry Pi 5 (ARM64)** con **Docker** detrás de un túnel de Cloudflare: `Dockerfile` multi-stage (build y runtime en `node:22-alpine`, compatible con ARM64), `docker-compose.yml` con `restart: unless-stopped`, puerto configurable y `healthcheck` contra `/api/health`.
- Opcional: dejar documentado en el README cómo desplegarlo también en Vercel (función serverless que envuelve la app de Nest), pero sin que eso complique el código principal.

## Variables de entorno (`back/.env.example`)

```
OPENAI_API_KEY=
OPENAI_MODEL=
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_MARKET=MX
ALLOWED_ORIGINS=http://localhost:3001   # orígenes del front, separados por coma (CORS)
DEMO_MODE=false
GAME_PIN=                                # opcional: si existe, se exige en el header x-game-pin
PORT=3000
```

Las claves nunca se exponen en respuestas.

## Diseño

- **Sin base de datos.** No hay salas ni usuarios: la configuración de la partida (jugadores, puntos para ganar, canciones por categoría), el marcador y los turnos viven en el front.

- **Back sin estado**: no guarda partidas. El estado del juego (jugadores, carpetas, marcador, turnos) lo manejará el front. Así funciona igual en Vercel (serverless) y en la Raspberry sin base de datos.
- **CORS** con `app.enableCors()` según `ALLOWED_ORIGINS`.
- Respuesta de error uniforme en todas las rutas:
  ```json
  { "error": { "code": "VALIDATION_ERROR|UNAUTHORIZED|SPOTIFY_QUOTA|SPOTIFY_ERROR|OPENAI_ERROR|INTERNAL", "message": "texto en español", "details": {} } }
  ```

## Endpoints

### `GET /api/health`
Regresa `{ "status": "ok", "version": "x.y.z", "demo": false }`. Sirve para que el front confirme que el back está arriba.

### `POST /api/generate`
Genera la carpeta de un jugador: `songsPerCategory` canciones verificadas por categoría (el mismo número para las tres).

Entrada:
```json
{ "player": { "color": "rojo", "year": "años 80 y 90", "genre": "rock en español", "artist": "Panteón Rococó" },
  "songsPerCategory": 5,
  "exclude": [ { "title": "...", "artist": "..." } ] }
```

Proceso:
1. `songsPerCategory`: entero de 1 a 10, por defecto 5. Pedir a OpenAI **`songsPerCategory + 3` candidatas por categoría** (año, género, artista) con **Structured Outputs / JSON Schema**: `{ year: Song[], genre: Song[], artist: Song[] }`, `Song = { title, artist }`. Prompt del sistema: canciones reales y conocidas, sin repetir, **sin links** (nunca pedirle URLs a la IA), evitando las de `exclude`.
2. Para cada candidata, buscar en Spotify: `GET /v1/search?q=track:<title> artist:<artist>&type=track&limit=5&market=<SPOTIFY_MARKET>` (en el nivel Personal el tope es 10 resultados por consulta).
3. Validar coincidencia: normalizar (minúsculas, sin acentos, quitar "- Remastered", "(Live)", "feat.") y aceptar si el artista coincide y el título es similar. Preferir la versión original sobre en vivo o remasterizada.
4. Quedarse con **`songsPerCategory` verificadas por categoría**, sin duplicados (mismo `spotifyId` o mismo título+artista entre categorías).
5. Si faltan, pedir más a OpenAI (máximo 2 reintentos) excluyendo las ya usadas. Si aún faltan, regresar las que haya con un aviso en `warnings`.

Salida:
```json
{ "color": "rojo",
  "songs": [ { "id": "uuid", "category": "year|genre|artist", "categoryLabel": "años 80 y 90",
               "title": "...", "artist": "...", "spotifyId": "...", "spotifyUrl": "https://open.spotify.com/track/..." } ],
  "warnings": [] }
```

### `POST /api/replace`
Reemplaza **una** canción de una carpeta.
Entrada: `{ "player": {...}, "category": "year|genre|artist", "exclude": [ {title, artist} ] }`.
Salida: un solo objeto `song` con el mismo formato.

### `GET /api/qr?url=<spotifyUrl>&size=512`
Regresa un **PNG** del QR. Solo acepta URLs que empiecen con `https://open.spotify.com/`. Agregar `Cache-Control` largo (el QR de una URL nunca cambia).

### Modo demo
Respeta `songsPerCategory` también en demo. Si `DEMO_MODE=true` (o el header `x-demo: 1`), `/api/generate` y `/api/replace` regresan canciones fijas de ejemplo sin llamar a OpenAI ni a Spotify. Para que el front se pueda construir y probar sin gastar créditos.

## Utilidades

- `SpotifyService`: token de Client Credentials **cacheado en memoria hasta que expire**; 401 → renovar token; 429 → respetar `Retry-After`; si el body trae `"reason": "QUOTA_EXCEEDED"`, responder `SPOTIFY_QUOTA`.
- `OpenAiService`: llamada con schema estricto y timeout.
- Concurrencia limitada en las búsquedas a Spotify (ej. 4 a la vez).
- Si `GAME_PIN` está definido, exigirlo en `x-game-pin` con un **Guard** global, excepto en `/api/health` y `/api/qr` (marcarlas con un decorador `@Public()`).

## Calidad

- Pruebas con **Jest** (el default de Nest): unitarias para normalización y coincidencia de canciones y deduplicación; e2e con `supertest` para las rutas en modo demo y la validación de entradas.
- `back/README.md`: requisitos, variables, `npm run start:dev`, despliegue en Raspberry con Docker + Cloudflare Tunnel (y la opción de Vercel), y un `curl` de ejemplo por endpoint.

## ENTREGA PARA EL FRONT (obligatorio)

El front se construirá en otra sesión que **no verá esta conversación**. Deja todo lo que necesita en `back/docs/`:

1. **`back/docs/openapi.yaml`**: generado desde Swagger con un script (`npm run docs:openapi`), con esquemas, ejemplos y errores de todos los endpoints. Debe quedar **commiteado**.
2. **`back/docs/api-types.ts`**: los tipos TypeScript de entrada y salida (`Player`, `Song`, `Category`, `GenerateRequest`, `GenerateResponse`, `ReplaceRequest`, `ApiError`, etc.), **autocontenidos** (sin imports), listos para copiarse al front.
3. **`back/docs/HANDOFF_FRONT.md`** con:
   - URL base en local (`http://localhost:3000/api`), cómo levantar el back y que la documentación interactiva está en `/api/docs`.
   - Headers requeridos (`x-game-pin`, `x-demo`) y la configuración de CORS que el front debe pedir.
   - Cada endpoint: para qué sirve, cuándo lo llama el front y un ejemplo real de respuesta (sácalo ejecutando el back en modo demo).
   - Códigos de error y qué debe mostrar el front en cada uno.
   - Tiempos esperados (`/api/generate` puede tardar varios segundos: el front debe mostrar carga) y la recomendación de llamar a los jugadores en paralelo.
   - Qué **no** hace el back (estado de la partida, puntuación, turnos) y que eso le toca al front según `CONTEXTO_JUEGO.md`.

Al final, dame un resumen de qué quedó, cómo probarlo con `curl` y confirma que `back/docs/` está completo.
