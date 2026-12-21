'use client';

import { ConnectionStatus } from '@/components/ConnectionStatus';
import { Button } from '@/components/ui/Button';
import { useGame } from '@/context/GameContext';

const STEPS = [
  'Cada jugador elige un color y 3 categorías: año/época, género y artista favorito.',
  'Se generan canciones verificadas para armar la carpeta de cada jugador.',
  'En cada turno sale una canción al azar; el dueño de ese color es el DJ y no adivina.',
  'El DJ escanea el QR y pone la canción; los demás intentan adivinar el título o el artista.',
  'Canción = 2 puntos, solo artista = 1 punto, y el DJ gana 1 punto si alguien acierta.',
  'Gana quien llegue primero a los puntos configurados.',
];

export function MenuScreen() {
  const { savedGame, continueSavedGame, dispatch } = useGame();

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-5 py-10">
      <div className="text-center">
        <h1 className="title-font text-5xl font-bold">🎵 Quien la pone</h1>
        <p className="mt-2 text-muted">Escanea el QR, adivina la canción y gana puntos.</p>
      </div>

      <ConnectionStatus />

      <div className="card">
        <h2 className="title-font text-lg font-bold">Cómo se juega</h2>
        <ol className="mt-3 flex flex-col gap-2 text-sm text-muted">
          {STEPS.map((step, index) => (
            <li key={step} className="flex gap-2">
              <span className="shrink-0 font-bold text-accent">{index + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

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
          Iniciar partida
        </Button>
      </div>

      <p className="text-center text-xs text-muted">
        Creada por{' '}
        <a
          href="https://cv.antonioalonso.com.mx/"
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-accent underline underline-offset-2"
        >
          Antonio Alonso
        </a>
      </p>
    </div>
  );
}
