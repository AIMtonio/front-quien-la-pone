'use client';

import { ColorChip } from '@/components/ColorChip';
import { Button } from '@/components/ui/Button';
import { useGame } from '@/context/GameContext';
import { colorById } from '@/lib/colors';

export function EndScreen() {
  const { state, dispatch, resetAll } = useGame();
  const winner = state.players.find((p) => p.id === state.winnerId) ?? null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-6 px-5 py-10 text-center">
      <p className="text-lg text-muted">¡Tenemos ganador!</p>
      {winner && (
        <div
          className="flex flex-col items-center gap-3 rounded-full border-4 p-10"
          style={{ borderColor: colorById(winner.color).hex }}
        >
          <ColorChip colorId={winner.color} size="lg" label={undefined} />
          <p className="title-font text-3xl font-bold">
            {winner.name || colorById(winner.color).label.toUpperCase()}
          </p>
          <p className="text-muted">{winner.score} puntos</p>
        </div>
      )}

      <div className="flex w-full flex-col gap-3">
        <Button size="lg" onClick={() => dispatch({ type: 'REMATCH' })}>
          Revancha
        </Button>
        <Button size="lg" variant="danger" onClick={resetAll}>
          Reiniciar todo
        </Button>
      </div>
    </div>
  );
}
