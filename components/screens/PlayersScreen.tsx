'use client';

import { PlayerCard } from '@/components/PlayerCard';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { useGame } from '@/context/GameContext';

export function PlayersScreen() {
  const { state, dispatch, generateAllFolders } = useGame();
  const { players, globalError } = state;

  const allFieldsFilled = players.every((p) => p.year.trim() && p.genre.trim() && p.artist.trim());
  const anyLoading = players.some((p) => p.folderStatus === 'loading');
  const totalSongs = players.reduce((n, p) => n + p.folder.length, 0);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-5 py-6">
      <h1 className="title-font text-center text-3xl font-bold">Jugadores y carpetas</h1>
      <p className="text-center text-sm text-muted">
        Cada jugador elige su año/época, género y artista favorito.
      </p>

      {globalError && (
        <Banner tone="error" action={<button className="text-xs underline" onClick={() => dispatch({ type: 'DISMISS_GLOBAL_ERROR' })}>Cerrar</button>}>
          {globalError}
        </Banner>
      )}

      <div className="flex flex-col gap-4">
        {players.map((player) => (
          <PlayerCard key={player.id} player={player} />
        ))}
      </div>

      <div className="sticky bottom-0 flex flex-col gap-3 bg-background/90 pb-2 pt-4 backdrop-blur">
        <Button
          size="lg"
          disabled={!allFieldsFilled || anyLoading}
          loading={anyLoading}
          onClick={() => generateAllFolders()}
        >
          Generar carpetas
        </Button>
        <Button size="lg" variant="secondary" disabled={totalSongs === 0} onClick={() => dispatch({ type: 'START_GAME' })}>
          Empezar a jugar
        </Button>
      </div>
    </div>
  );
}
