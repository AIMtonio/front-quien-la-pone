'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { generateFolder, getErrorMessage, replaceSong } from '@/lib/api';
import { dedupeExcluded } from '@/lib/exclude';
import { createInitialState, gameReducer, type GameAction } from '@/lib/gameReducer';
import { clearGameState, clearPin, loadGameState, saveGameState } from '@/lib/storage';
import type { Category, Player, Song } from '@/types/api';
import type { GameConfig, GameState, PlayerState } from '@/types/game';

interface GameContextValue {
  state: GameState;
  dispatch: (action: GameAction) => void;
  savedGame: GameState | null;
  continueSavedGame: () => void;
  startNewGame: (config?: GameConfig) => void;
  generatePlayerFolder: (playerId: string) => Promise<void>;
  generateAllFolders: () => Promise<void>;
  replacePlayerSong: (playerId: string, songId: string, category: Category) => Promise<void>;
  requestMoreSongs: () => Promise<void>;
  resetAll: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function toApiPlayer(player: PlayerState): Player {
  return { color: player.color, year: player.year, genre: player.genre, artist: player.artist };
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, () => createInitialState());
  const [savedGame, setSavedGame] = useState<GameState | null>(null);
  const stateRef = useRef(state);
  const readyToPersist = useRef(false);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    // Se lee después del montaje (no en el render inicial) para que el HTML
    // del servidor y el primer render del cliente coincidan; localStorage no
    // existe en el servidor.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSavedGame(loadGameState());
  }, []);

  useEffect(() => {
    if (state.phase !== 'menu') readyToPersist.current = true;
    if (readyToPersist.current) saveGameState(state);
  }, [state]);

  const continueSavedGame = useCallback(() => {
    if (!savedGame) return;
    readyToPersist.current = true;
    dispatch({ type: 'HYDRATE', state: savedGame });
    setSavedGame(null);
  }, [savedGame]);

  const startNewGame = useCallback((config?: GameConfig) => {
    dispatch({ type: 'START_NEW_GAME', config });
  }, []);

  const resetAll = useCallback(() => {
    clearGameState();
    clearPin();
    readyToPersist.current = false;
    setSavedGame(null);
    dispatch({ type: 'RESET_ALL' });
  }, []);

  const generatePlayerFolder = useCallback(async (playerId: string) => {
    const current = stateRef.current;
    const player = current.players.find((p) => p.id === playerId);
    if (!player) return;
    dispatch({ type: 'GENERATE_FOLDER_START', playerId });
    try {
      const response = await generateFolder({
        player: toApiPlayer(player),
        songsPerCategory: current.config.songsPerCategory,
        exclude: dedupeExcluded(current.knownSongs),
      });
      dispatch({ type: 'GENERATE_FOLDER_SUCCESS', playerId, songs: response.songs, warnings: response.warnings });
    } catch (error) {
      dispatch({ type: 'GENERATE_FOLDER_ERROR', playerId, message: getErrorMessage(error) });
    }
  }, []);

  const generateAllFolders = useCallback(async () => {
    const playerIds = stateRef.current.players.map((p) => p.id);
    await Promise.all(playerIds.map((id) => generatePlayerFolder(id)));
  }, [generatePlayerFolder]);

  const replacePlayerSong = useCallback(async (playerId: string, songId: string, category: Category) => {
    const current = stateRef.current;
    const player = current.players.find((p) => p.id === playerId);
    if (!player) return;
    dispatch({ type: 'REPLACE_SONG_START', playerId, songId });
    try {
      const response = await replaceSong({
        player: toApiPlayer(player),
        category,
        exclude: dedupeExcluded(current.knownSongs),
      });
      dispatch({ type: 'REPLACE_SONG_SUCCESS', playerId, oldSongId: songId, song: response.song });
    } catch (error) {
      dispatch({ type: 'REPLACE_SONG_ERROR', playerId, message: getErrorMessage(error) });
    }
  }, []);

  const requestMoreSongs = useCallback(async () => {
    dispatch({ type: 'MORE_SONGS_START' });
    const current = stateRef.current;
    let firstError: string | undefined;
    await Promise.all(
      current.players.map(async (player) => {
        try {
          const response = await generateFolder({
            player: toApiPlayer(player),
            songsPerCategory: current.config.songsPerCategory,
            exclude: dedupeExcluded(stateRef.current.knownSongs),
          });
          const songs: Song[] = response.songs;
          dispatch({ type: 'MORE_SONGS_PLAYER_DONE', playerId: player.id, songs, warnings: response.warnings });
        } catch (error) {
          firstError = firstError ?? getErrorMessage(error);
        }
      }),
    );
    dispatch({ type: 'MORE_SONGS_FINISHED', error: firstError });
  }, []);

  const value = useMemo<GameContextValue>(
    () => ({
      state,
      dispatch,
      savedGame,
      continueSavedGame,
      startNewGame,
      generatePlayerFolder,
      generateAllFolders,
      replacePlayerSong,
      requestMoreSongs,
      resetAll,
    }),
    [
      state,
      savedGame,
      continueSavedGame,
      startNewGame,
      generatePlayerFolder,
      generateAllFolders,
      replacePlayerSong,
      requestMoreSongs,
      resetAll,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame debe usarse dentro de <GameProvider>');
  return ctx;
}
