'use client';

import { useRef, useState } from 'react';
import { ColorChip } from '@/components/ColorChip';
import { ScoreBoard } from '@/components/ScoreBoard';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { useGame } from '@/context/GameContext';
import { getQrUrl } from '@/lib/api';
import { CATEGORY_LABELS } from '@/lib/categoryLabels';
import { colorById } from '@/lib/colors';
import { POINTS } from '@/lib/scoring';
import type { GuessOutcome } from '@/types/game';

export function GameScreen() {
  const { state, dispatch, requestMoreSongs } = useGame();
  const { players, config, currentDraw, answerRevealed, drawnSongIds, history, moreSongsLoading, globalError } = state;

  const [selectedGuesserId, setSelectedGuesserId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const totalSongs = players.reduce((n, p) => n + p.folder.length, 0);
  const remaining = Math.max(0, totalSongs - drawnSongIds.length);
  const djPlayer = currentDraw ? (players.find((p) => p.id === currentDraw.djPlayerId) ?? null) : null;

  function showToast(message: string) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }

  function handleAssign(outcome: GuessOutcome, guesserId: string | null) {
    if (currentDraw) {
      const guesser = players.find((p) => p.id === guesserId);
      const dj = players.find((p) => p.id === currentDraw.djPlayerId);
      const djLabel = dj ? dj.name || colorById(dj.color).label : '';
      const message =
        outcome === 'none' || !guesser
          ? 'Nadie adivinó'
          : `+${outcome === 'song' ? POINTS.song : POINTS.artistOnly} ${guesser.name || colorById(guesser.color).label}, +${POINTS.djBonus} ${djLabel} (DJ)`;
      showToast(message);
    }
    dispatch({ type: 'ASSIGN_POINTS', guesserId, outcome });
    setSelectedGuesserId(null);
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-5 py-6">
      <ScoreBoard players={players} pointsToWin={config.pointsToWin} djPlayerId={currentDraw?.djPlayerId} />

      {toast && (
        <div className="rounded-2xl bg-accent px-4 py-2 text-center text-sm font-bold text-accent-foreground shadow-lg">
          {toast}
        </div>
      )}

      {globalError && (
        <Banner tone="error" action={<button className="text-xs underline" onClick={() => dispatch({ type: 'DISMISS_GLOBAL_ERROR' })}>Cerrar</button>}>
          {globalError}
        </Banner>
      )}

      <p className="text-center text-sm text-muted">
        {remaining} canción{remaining === 1 ? '' : 'es'} restante{remaining === 1 ? '' : 's'}
      </p>

      {!currentDraw && remaining > 0 && (
        <Button size="lg" onClick={() => dispatch({ type: 'DRAW_SONG' })}>
          Siguiente canción
        </Button>
      )}

      {!currentDraw && remaining === 0 && (
        <div className="card flex flex-col items-center gap-3 text-center">
          <p>Se acabaron las canciones de esta partida.</p>
          <Button loading={moreSongsLoading} onClick={() => requestMoreSongs()}>
            Generar más canciones
          </Button>
        </div>
      )}

      {currentDraw && djPlayer && (
        <div className="card flex flex-col items-center gap-4 text-center">
          <div>
            <p className="text-sm text-muted">DJ de esta ronda</p>
            <div className="title-font text-2xl font-bold uppercase">
              <ColorChip
                colorId={djPlayer.color}
                label={(djPlayer.name || colorById(djPlayer.color).label).toUpperCase()}
                size="lg"
              />
            </div>
          </div>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={getQrUrl(currentDraw.song.spotifyUrl, 480)}
            alt="Código QR de Spotify"
            width={240}
            height={240}
            className="h-60 w-60 rounded-2xl border border-border bg-white p-2"
          />

          {!answerRevealed ? (
            <Button variant="secondary" onClick={() => dispatch({ type: 'REVEAL_ANSWER' })}>
              Revelar respuesta
            </Button>
          ) : (
            <div>
              <p className="text-xl font-bold">{currentDraw.song.title}</p>
              <p className="text-muted">{currentDraw.song.artist}</p>
              <p className="text-xs uppercase tracking-wide text-muted">
                {CATEGORY_LABELS[currentDraw.song.category]} · {currentDraw.song.categoryLabel}
              </p>
            </div>
          )}

          <div className="w-full border-t border-border pt-4">
            {selectedGuesserId === null ? (
              <>
                <p className="mb-2 text-sm text-muted">¿Quién adivinó?</p>
                <div className="grid grid-cols-2 gap-2">
                  {players
                    .filter((p) => p.id !== djPlayer.id)
                    .map((p) => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedGuesserId(p.id)}
                        className="btn-secondary justify-start"
                      >
                        <ColorChip colorId={p.color} label={p.name || colorById(p.color).label} />
                      </button>
                    ))}
                </div>
                <Button variant="ghost" className="mt-3 w-full" onClick={() => handleAssign('none', null)}>
                  Nadie adivinó
                </Button>
              </>
            ) : (
              <>
                <p className="mb-2 text-sm text-muted">¿Qué adivinó?</p>
                <div className="flex gap-2">
                  <Button className="flex-1" onClick={() => handleAssign('song', selectedGuesserId)}>
                    Canción (+2)
                  </Button>
                  <Button variant="secondary" className="flex-1" onClick={() => handleAssign('artist', selectedGuesserId)}>
                    Solo artista (+1)
                  </Button>
                </div>
                <button
                  className="mt-2 text-xs text-muted underline"
                  onClick={() => setSelectedGuesserId(null)}
                >
                  Cancelar
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <Button variant="ghost" disabled={history.length === 0} onClick={() => dispatch({ type: 'UNDO_LAST' })}>
        Deshacer última puntuación
      </Button>

      <div>
        <button
          type="button"
          className="text-sm font-semibold text-accent underline underline-offset-2"
          onClick={() => setHistoryOpen((v) => !v)}
        >
          {historyOpen ? 'Ocultar historial' : `Ver historial (${history.length})`}
        </button>
        {historyOpen && (
          <ul className="mt-2 flex flex-col gap-2">
            {history.map((r) => {
              const guesser = players.find((p) => p.id === r.guesserPlayerId);
              const dj = players.find((p) => p.id === r.djPlayerId);
              return (
                <li key={r.id} className="card py-2 text-sm">
                  <p className="font-semibold">
                    {r.song.title} — {r.song.artist}
                  </p>
                  <p className="text-muted">
                    DJ: {dj ? dj.name || colorById(dj.color).label : '—'} · Adivinó:{' '}
                    {guesser ? guesser.name || colorById(guesser.color).label : 'Nadie'} ·{' '}
                    {r.outcome === 'song' ? '+2' : r.outcome === 'artist' ? '+1' : '0'}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
