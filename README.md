# Adivina la Rola — Front

Frontend del juego de mesa musical "Adivina la Rola". Next.js (App Router) +
TypeScript + Tailwind CSS. Todo el estado de la partida (jugadores, carpetas,
marcador, turnos) vive en el navegador (`localStorage`); no hay base de datos
ni salas compartidas. Ver `CONTEXTO_JUEGO.md` para las reglas del juego.

El backend es un proyecto aparte ([`back-quien-la-pone`](https://github.com/AIMtonio/back-quien-la-pone),
rama `feature/carga-inicial`), hecho en NestJS. Este repo no lo modifica; solo
copia su contrato (`types/api.ts`) y lo consume por HTTP.

## Requisitos

- Node.js 22+ y npm.
- El back corriendo (local o desplegado) — ver su `README.md` y
  `docs/HANDOFF_FRONT.md` para levantarlo.

## Variables de entorno

Copia `.env.example` a `.env.local` y ajusta:

```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
NEXT_PUBLIC_DEMO=false   # true → manda x-demo: 1 al back (canciones de ejemplo, sin gastar créditos)
```

`NEXT_PUBLIC_API_URL` debe incluir el prefijo `/api` y apuntar a un back con
`ALLOWED_ORIGINS` configurado para aceptar el origen de este front (por
ejemplo `http://localhost:3001` en desarrollo).

El PIN de la partida (si el back tiene `GAME_PIN` configurado) **no** va en
variables de entorno: se pide en pantalla y se guarda en `localStorage` del
dispositivo.

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:3001
```

Para correr front y back juntos en local: levanta el back primero
(`npm run start:dev` en ese repo, puerto 3000) y luego este front
(`npm run dev`, puerto 3001). Con `DEMO_MODE=true` en el back (o
`NEXT_PUBLIC_DEMO=true` aquí) se puede probar todo el flujo sin llamar a
OpenAI ni a Spotify.

## Pruebas

```bash
npm test        # Vitest: lógica de puntuación (lib/scoring.ts)
npm run lint
npm run build
```

## Estructura

- `types/api.ts` — tipos copiados tal cual del back (contrato de la API).
- `types/game.ts` — tipos del estado de la partida (front-only).
- `lib/api.ts` — cliente HTTP del back (headers `x-demo`/`x-game-pin`, manejo de errores).
- `lib/scoring.ts` — puntuación pura, con pruebas.
- `lib/gameReducer.ts` + `context/GameContext.tsx` — máquina de estados de la partida y persistencia en `localStorage`.
- `components/screens/` — las 4 pantallas (menú, configuración, jugadores, juego) y la de fin.

## Despliegue

### Vercel

Importa el repo en Vercel, configura `NEXT_PUBLIC_API_URL` y
`NEXT_PUBLIC_DEMO` en Project → Settings → Environment Variables (son
variables de build, Vercel las vuelve a compilar al cambiarlas).

### Raspberry Pi 5 (ARM64) con Docker

```bash
cp .env.example .env   # con la URL real del back
docker compose up -d --build
```

- `Dockerfile` multi-stage (`node:22-alpine`, build y runtime), salida
  `standalone` de Next.js, compatible con ARM64.
- `docker-compose.yml` corre con `restart: unless-stopped`, puerto
  configurable (`PORT`, 3001 por defecto) y `healthcheck` contra `/`.
- Para exponerlo a internet, usa un
  [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/)
  apuntando a `http://localhost:3001`, igual que el back.

## Qué no hace este front

No guarda nada en un servidor propio: toda la partida vive en el
`localStorage` del dispositivo que hace de tablero. El back (`/api/generate`,
`/api/replace`, `/api/qr`, `/api/health`) es la única dependencia externa.
