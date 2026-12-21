# Adivina la Rola: orden de uso

1. **SPOTIFY_SETUP.md**: da de alta la app en Spotify (cuenta Premium) y guarda el Client ID y el Client Secret. Haz la prueba con curl.
2. Crea el repo con esta estructura y copia estos archivos a la raíz:
   ```
   /back
   /front
   CONTEXTO_JUEGO.md
   SPOTIFY_SETUP.md
   ```
3. **PROMPT_1_BACK.md**: pégalo en Claude Code. Construye el back en NestJS (Docker para la Raspberry) y deja la documentación para el front en `back/docs/`.
4. Prueba el back (modo demo y real), sube los cambios a tu rama.
5. **PROMPT_2_FRONT.md**: cambia `<RAMA_DEL_BACK>` y `<URL_DEL_BACK>` (termina en `/api`) y pégalo en Claude Code. Construye el front en Next.js.

`CONTEXTO_JUEGO.md` tiene las reglas; los dos prompts lo leen.
