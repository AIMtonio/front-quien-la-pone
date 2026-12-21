# Dar de alta la app en Spotify (diciembre 2026)

La app solo necesita **buscar canciones** en el catálogo. Para eso se usa el flujo *Client Credentials*: el backend se autentica con su ID y clave, y **los jugadores no inician sesión**.

## Antes de empezar

- La cuenta de Spotify dueña de la app debe ser **Premium** (requisito de Spotify para apps personales desde 2026).
- Las apps nuevas quedan en el nivel **Personal** (antes "Development Mode"). Alcanza de sobra para este juego.
- En nivel Personal, la búsqueda regresa **máximo 10 resultados por consulta**. No afecta: buscamos una canción a la vez.

## Pasos

1. Entra a https://developer.spotify.com/dashboard e inicia sesión con tu cuenta Premium.
2. Acepta los términos de desarrollador si te los pide.
3. Clic en **Create app**.
4. Llena el formulario:
   - **App name:** `Adivina la Rola`
   - **App description:** `Juego de mesa musical: busca canciones y genera QRs`
   - **Website:** opcional (tu URL de Vercel o `https://<sub>.antonioalonso.com.mx`)
   - **Redirect URI:** el formulario lo pide aunque no lo usemos. Pon `http://127.0.0.1:3000/callback` y dale **Add**.
   - **APIs used:** marca **Web API**.
5. Acepta los términos y clic en **Save**.
6. Entra a la app → **Settings** → **Basic Information**.
7. Copia el **Client ID** y, con **View client secret**, el **Client Secret**.
8. Guárdalos como variables de entorno (nunca en el código ni en el frontend):
   ```
   SPOTIFY_CLIENT_ID=xxxxxxxx
   SPOTIFY_CLIENT_SECRET=xxxxxxxx
   ```
   - **Vercel:** Project → Settings → Environment Variables.
   - **Raspberry (Docker):** en el `.env` del servicio, fuera de git.

## Prueba rápida (desde tu terminal)

```bash
# 1) Obtener token (dura 1 hora)
curl -s -X POST https://accounts.spotify.com/api/token \
  -d grant_type=client_credentials \
  -u "$SPOTIFY_CLIENT_ID:$SPOTIFY_CLIENT_SECRET"

# 2) Buscar una canción con el access_token que te regresó
curl -s "https://api.spotify.com/v1/search?q=track:La%20Dosis%20Perfecta%20artist:Panteon%20Rococo&type=track&limit=1&market=MX" \
  -H "Authorization: Bearer <access_token>"
```

Si el segundo comando regresa un `tracks.items[0].external_urls.spotify`, ya está lista la integración.

## Errores comunes

- **No te deja crear la app:** la cuenta no es Premium.
- **401 en la búsqueda:** token vencido; pedir uno nuevo.
- **429 con `"reason": "QUOTA_EXCEEDED"`:** se acabó la cuota de la cuenta (es compartida entre todas tus apps). Esperar y reintentar.
- **429 sin `reason`:** límite de velocidad; respetar el header `Retry-After`.
