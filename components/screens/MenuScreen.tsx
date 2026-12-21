'use client';

import { ConnectionStatus } from '@/components/ConnectionStatus';
import { PinField } from '@/components/PinField';
import { Button } from '@/components/ui/Button';
import { useGame } from '@/context/GameContext';

export function MenuScreen() {
  const { savedGame, continueSavedGame, dispatch } = useGame();

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-5 py-10">
      <div className="text-center">
        <h1 className="title-font text-5xl font-bold">🎵 Adivina la Rola</h1>
        <p className="mt-2 text-muted">Escanea el QR, adivina la canción y gana puntos.</p>
      </div>

      <ConnectionStatus />

      <div className="flex flex-col gap-3">
        {savedGame && (
          <Button size="lg" onClick={continueSavedGame}>
            Continuar partida
          </Button>
        )}
        <Button
          size="lg"
          variant={savedGame ? 'secondary' : 'primary'}
          onClick={() => dispatch({ type: 'OPEN_CONFIG' })}
        >
          Nueva partida
        </Button>
      </div>

      <PinField />
    </div>
  );
}
