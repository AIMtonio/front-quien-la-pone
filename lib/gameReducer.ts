import { colorForIndex } from './colors';
import { dedupeExcluded, toExcluded } from './exclude';
import { generateId } from './id';
import { applyRoundScore, getWinner, undoRoundScore } from './scoring';
import type { ExcludedSong, Song } from '@/types/api';
import {
  DEFAULT_CONFIG,
  GAME_STATE_VERSION,
  type GameConfig,
  type GamePhase,
  type GameState,
  type GuessOutcome,
  type PlayerState,
  type RoundRecord,
} from '@/types/game';

export function createPlayer(index: number, overrides: Partial<PlayerState> = {}): PlayerState {
  return {
    id: generateId(),
    color: colorForIndex(index).id,
    name: '',
    year: '',
    genre: '',
    artist: '',
    folder: [],
    warnings: [],
    score: 0,
    folderStatus: 'idle',
    folderError: null,
    replacingSongId: null,
    ...overrides,
  };
}

export function resizePlayers(players: PlayerState[], numPlayers: number): PlayerState[] {
  if (numPlayers === players.length) return players;
  if (numPlayers < players.length) return players.slice(0, numPlayers);
  const extra = Array.from({ length: numPlayers - players.length }, (_, i) => createPlayer(players.length + i));
  return [...players, ...extra];
}

export function createInitialState(config: GameConfig = DEFAULT_CONFIG): GameState {
  return {
    version: GAME_STATE_VERSION,
    phase: 'menu',
    config,
    players: Array.from({ length: config.numPlayers }, (_, i) => createPlayer(i)),
    currentDraw: null,
    answerRevealed: false,
    drawnSongIds: [],
    history: [],
    knownSongs: [],
    winnerId: null,
    moreSongsLoading: false,
    globalError: null,
  };
}

export type GameAction =
  | { type: 'HYDRATE'; state: GameState }
  | { type: 'START_NEW_GAME'; config?: GameConfig }
  | { type: 'OPEN_CONFIG' }
  | { type: 'SET_CONFIG'; config: Partial<GameConfig> }
  | { type: 'GO_TO_PLAYERS' }
  | { type: 'UPDATE_PLAYER_FIELD'; playerId: string; field: 'name' | 'year' | 'genre' | 'artist'; value: string }
  | { type: 'GENERATE_FOLDER_START'; playerId: string }
  | { type: 'GENERATE_FOLDER_SUCCESS'; playerId: string; songs: Song[]; warnings: string[] }
  | { type: 'GENERATE_FOLDER_ERROR'; playerId: string; message: string }
  | { type: 'REPLACE_SONG_START'; playerId: string; songId: string }
  | { type: 'REPLACE_SONG_SUCCESS'; playerId: string; oldSongId: string; song: Song }
  | { type: 'REPLACE_SONG_ERROR'; playerId: string; message: string }
  | { type: 'START_GAME' }
  | { type: 'DRAW_SONG' }
  | { type: 'REVEAL_ANSWER' }
  | { type: 'ASSIGN_POINTS'; guesserId: string | null; outcome: GuessOutcome }
  | { type: 'UNDO_LAST' }
  | { type: 'MORE_SONGS_START' }
  | { type: 'MORE_SONGS_PLAYER_DONE'; playerId: string; songs: Song[]; warnings: string[] }
  | { type: 'MORE_SONGS_FINISHED'; error?: string }
  | { type: 'REMATCH' }
  | { type: 'RESET_ALL' }
  | { type: 'RESET_TO_CONFIG' }
  | { type: 'DISMISS_GLOBAL_ERROR' };

function mapPlayer(state: GameState, playerId: string, fn: (p: PlayerState) => PlayerState): PlayerState[] {
  return state.players.map((p) => (p.id === playerId ? fn(p) : p));
}

function addKnownSongs(state: GameState, songs: Song[]): ExcludedSong[] {
  return dedupeExcluded([...state.knownSongs, ...songs.map(toExcluded)]);
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'HYDRATE':
      return action.state;

    case 'START_NEW_GAME':
      return createInitialState(action.config ?? state.config);

    case 'OPEN_CONFIG':
      return { ...state, phase: 'config' as GamePhase };

    case 'SET_CONFIG': {
      const config = { ...state.config, ...action.config };
      return { ...state, config, players: resizePlayers(state.players, config.numPlayers) };
    }

    case 'GO_TO_PLAYERS':
      return { ...state, phase: 'players' as GamePhase };

    case 'UPDATE_PLAYER_FIELD':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({ ...p, [action.field]: action.value })),
      };

    case 'GENERATE_FOLDER_START':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({
          ...p,
          folderStatus: 'loading',
          folderError: null,
        })),
      };

    case 'GENERATE_FOLDER_SUCCESS':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({
          ...p,
          folder: action.songs,
          warnings: action.warnings,
          folderStatus: 'ready',
          folderError: null,
        })),
        knownSongs: addKnownSongs(state, action.songs),
      };

    case 'GENERATE_FOLDER_ERROR':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({
          ...p,
          folderStatus: 'error',
          folderError: action.message,
        })),
      };

    case 'REPLACE_SONG_START':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({ ...p, replacingSongId: action.songId })),
      };

    case 'REPLACE_SONG_SUCCESS':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({
          ...p,
          folder: p.folder.map((s) => (s.id === action.oldSongId ? action.song : s)),
          replacingSongId: null,
        })),
        knownSongs: addKnownSongs(state, [action.song]),
      };

    case 'REPLACE_SONG_ERROR':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({ ...p, replacingSongId: null })),
        globalError: action.message,
      };

    case 'START_GAME':
      return {
        ...state,
        phase: 'game',
        currentDraw: null,
        answerRevealed: false,
        winnerId: null,
        globalError: null,
      };

    case 'DRAW_SONG': {
      const pool: { song: Song; djPlayerId: string }[] = [];
      for (const player of state.players) {
        for (const song of player.folder) {
          if (!state.drawnSongIds.includes(song.id)) {
            pool.push({ song, djPlayerId: player.id });
          }
        }
      }
      if (pool.length === 0) return state;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      return { ...state, currentDraw: pick, answerRevealed: false };
    }

    case 'REVEAL_ANSWER':
      return { ...state, answerRevealed: true };

    case 'ASSIGN_POINTS': {
      if (!state.currentDraw) return state;
      const { song, djPlayerId } = state.currentDraw;
      const { players, guesserPoints, djPoints } = applyRoundScore(
        state.players,
        djPlayerId,
        action.guesserId,
        action.outcome,
      );
      const record: RoundRecord = {
        id: generateId(),
        song,
        djPlayerId,
        guesserPlayerId: action.guesserId,
        outcome: action.outcome,
        guesserPoints,
        djPoints,
        timestamp: Date.now(),
      };
      const winner = getWinner(players, state.config.pointsToWin);
      return {
        ...state,
        players,
        history: [record, ...state.history],
        drawnSongIds: [...state.drawnSongIds, song.id],
        currentDraw: null,
        answerRevealed: false,
        winnerId: winner ? winner.id : null,
        phase: winner ? 'end' : state.phase,
      };
    }

    case 'UNDO_LAST': {
      const [last, ...rest] = state.history;
      if (!last) return state;
      const players = undoRoundScore(state.players, last.djPlayerId, last.guesserPlayerId, last.guesserPoints, last.djPoints);
      return {
        ...state,
        players,
        history: rest,
        drawnSongIds: state.drawnSongIds.filter((id) => id !== last.song.id),
        currentDraw: { song: last.song, djPlayerId: last.djPlayerId },
        answerRevealed: true,
        winnerId: null,
        phase: state.phase === 'end' ? 'game' : state.phase,
      };
    }

    case 'MORE_SONGS_START':
      return { ...state, moreSongsLoading: true, globalError: null };

    case 'MORE_SONGS_PLAYER_DONE':
      return {
        ...state,
        players: mapPlayer(state, action.playerId, (p) => ({
          ...p,
          folder: [...p.folder, ...action.songs],
          warnings: action.warnings,
        })),
        knownSongs: addKnownSongs(state, action.songs),
      };

    case 'MORE_SONGS_FINISHED':
      return { ...state, moreSongsLoading: false, globalError: action.error ?? state.globalError };

    case 'REMATCH': {
      const knownSongs = addKnownSongs(state, state.history.map((r) => r.song));
      const players = state.players.map((p) => ({
        ...p,
        year: '',
        genre: '',
        artist: '',
        folder: [],
        warnings: [],
        score: 0,
        folderStatus: 'idle' as const,
        folderError: null,
        replacingSongId: null,
      }));
      return {
        ...state,
        phase: 'players',
        players,
        drawnSongIds: [],
        currentDraw: null,
        answerRevealed: false,
        history: [],
        knownSongs,
        winnerId: null,
        globalError: null,
      };
    }

    case 'RESET_ALL':
      return createInitialState();

    case 'RESET_TO_CONFIG':
      return { ...createInitialState(state.config), phase: 'config' as GamePhase };

    case 'DISMISS_GLOBAL_ERROR':
      return { ...state, globalError: null };

    default:
      return state;
  }
}
