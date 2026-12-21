/**
 * Tipos de entrada/salida de la API de "Adivina la Rola".
 * Autocontenido (sin imports): copiado tal cual desde back/docs/api-types.ts
 * del repo del backend (rama feature/carga-inicial). Ver docs/HANDOFF_FRONT.md
 * de ese repo para el contrato completo.
 */

export type Category = 'year' | 'genre' | 'artist';

export interface Player {
  /** Color que identifica al jugador y a su carpeta (ej. "rojo"). */
  color: string;
  /** Año o época elegida por el jugador (ej. "años 80 y 90"). */
  year: string;
  /** Género elegido por el jugador (ej. "rock en español"). */
  genre: string;
  /** Artista favorito elegido por el jugador (ej. "Panteón Rococó"). */
  artist: string;
}

export interface ExcludedSong {
  title: string;
  artist: string;
}

export interface Song {
  /** uuid generado por el back, único por canción dentro de la respuesta. */
  id: string;
  category: Category;
  /** Valor de Player correspondiente a `category` (ej. si category="artist", es Player.artist). */
  categoryLabel: string;
  title: string;
  artist: string;
  spotifyId: string;
  spotifyUrl: string;
}

export interface GenerateRequest {
  player: Player;
  /** 1 a 10. Por defecto 5. */
  songsPerCategory?: number;
  /** Canciones ya usadas en la partida, para no repetirlas. */
  exclude?: ExcludedSong[];
}

export interface GenerateResponse {
  color: string;
  songs: Song[];
  /** Avisos no fatales, ej. si no se completó songsPerCategory en alguna categoría. */
  warnings: string[];
}

export interface ReplaceRequest {
  player: Player;
  category: Category;
  exclude?: ExcludedSong[];
}

export interface ReplaceResponse {
  song: Song;
}

export interface HealthResponse {
  status: 'ok';
  version: string;
  /** true si el back corre en modo demo (sin llamar a OpenAI ni a Spotify). */
  demo: boolean;
}

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'SPOTIFY_QUOTA'
  | 'SPOTIFY_ERROR'
  | 'OPENAI_ERROR'
  | 'INTERNAL';

export interface ApiError {
  error: {
    code: ApiErrorCode;
    /** Mensaje en español, listo para mostrarse al usuario o para log. */
    message: string;
    details: Record<string, unknown>;
  };
}
