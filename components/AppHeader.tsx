'use client';

import { useGame } from '@/context/GameContext';

export function AppHeader() {
  const { state, dispatch } = useGame();

  const hasProgress =
    state.history.length > 0 || state.players.some((p) => p.score > 0 || p.folder.length > 0);

  function handleNewGame() {
    if (hasProgress) {
      const confirmed = window.confirm('¿Iniciar una partida nueva? Se perderá el progreso actual.');
      if (!confirmed) return;
    }
    dispatch({ type: 'RESET_TO_CONFIG' });
  }

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-border bg-background-elevated/90 px-4 py-3 backdrop-blur">
      <span className="title-font truncate text-lg font-bold">🎵 Quien la pone</span>
      <button type="button" onClick={handleNewGame} className="btn-secondary shrink-0 px-4 py-2 text-sm">
        Nueva partida
      </button>
    </header>
  );
}
