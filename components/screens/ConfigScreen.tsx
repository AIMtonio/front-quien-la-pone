'use client';

import { Button } from '@/components/ui/Button';
import { Stepper } from '@/components/ui/Stepper';
import { useGame } from '@/context/GameContext';
import { CONFIG_LIMITS } from '@/types/game';

export function ConfigScreen() {
  const { state, dispatch } = useGame();
  const { config } = state;
  const totalPerPlayer = config.songsPerCategory * 3;
  const total = totalPerPlayer * config.numPlayers;

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-5 px-5 py-8">
      <h1 className="title-font text-center text-3xl font-bold">Nueva partida</h1>

      <Stepper
        label="Número de jugadores"
        value={config.numPlayers}
        min={CONFIG_LIMITS.numPlayers.min}
        max={CONFIG_LIMITS.numPlayers.max}
        onChange={(numPlayers) => dispatch({ type: 'SET_CONFIG', config: { numPlayers } })}
      />
      <Stepper
        label="Puntos para ganar"
        value={config.pointsToWin}
        min={CONFIG_LIMITS.pointsToWin.min}
        max={CONFIG_LIMITS.pointsToWin.max}
        onChange={(pointsToWin) => dispatch({ type: 'SET_CONFIG', config: { pointsToWin } })}
      />
      <Stepper
        label="Canciones por categoría"
        value={config.songsPerCategory}
        min={CONFIG_LIMITS.songsPerCategory.min}
        max={CONFIG_LIMITS.songsPerCategory.max}
        onChange={(songsPerCategory) => dispatch({ type: 'SET_CONFIG', config: { songsPerCategory } })}
        hint={`${totalPerPlayer} canciones por jugador, ${total} en total`}
      />

      <Button size="lg" className="mt-2" onClick={() => dispatch({ type: 'GO_TO_PLAYERS' })}>
        Continuar
      </Button>
    </div>
  );
}
