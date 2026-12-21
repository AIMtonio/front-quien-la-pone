import type { ExcludedSong, Song } from './api';

export type GamePhase = 'menu' | 'config' | 'players' | 'game' | 'end';

export interface GameConfig {
  numPlayers: number;
  pointsToWin: number;
  songsPerCategory: number;
}

export const DEFAULT_CONFIG: GameConfig = {
  numPlayers: 4,
  pointsToWin: 20,
  songsPerCategory: 5,
};

export const CONFIG_LIMITS = {
  numPlayers: { min: 2, max: 8, default: 4 },
  pointsToWin: { min: 5, max: 100, default: 20 },
  songsPerCategory: { min: 1, max: 10, default: 5 },
} as const;

export type FolderStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PlayerState {
  id: string;
  color: string;
  name: string;
  year: string;
  genre: string;
  artist: string;
  folder: Song[];
  warnings: string[];
  score: number;
  folderStatus: FolderStatus;
  folderError: string | null;
  replacingSongId: string | null;
}

export type GuessOutcome = 'song' | 'artist' | 'none';

export interface RoundRecord {
  id: string;
  song: Song;
  djPlayerId: string;
  guesserPlayerId: string | null;
  outcome: GuessOutcome;
  guesserPoints: number;
  djPoints: number;
  timestamp: number;
}

export interface CurrentDraw {
  song: Song;
  djPlayerId: string;
}

export const GAME_STATE_VERSION = 1 as const;

export interface GameState {
  version: typeof GAME_STATE_VERSION;
  phase: GamePhase;
  config: GameConfig;
  players: PlayerState[];
  currentDraw: CurrentDraw | null;
  answerRevealed: boolean;
  drawnSongIds: string[];
  history: RoundRecord[];
  knownSongs: ExcludedSong[];
  winnerId: string | null;
  moreSongsLoading: boolean;
  globalError: string | null;
}
