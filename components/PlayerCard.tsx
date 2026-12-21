'use client';

import { useState } from 'react';
import { ColorChip } from '@/components/ColorChip';
import { Banner } from '@/components/ui/Banner';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useGame } from '@/context/GameContext';
import { CATEGORY_LABELS } from '@/lib/categoryLabels';
import type { PlayerState } from '@/types/game';

export function PlayerCard({ player }: { player: PlayerState }) {
  const { dispatch, generatePlayerFolder, replacePlayerSong } = useGame();
  const [open, setOpen] = useState(false);

  const fieldsFilled = player.year.trim() && player.genre.trim() && player.artist.trim();

  return (
    <div className="card flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <ColorChip colorId={player.color} size="lg" />
        <input
          type="text"
          placeholder="Nombre (opcional)"
          value={player.name}
          onChange={(e) => dispatch({ type: 'UPDATE_PLAYER_FIELD', playerId: player.id, field: 'name', value: e.target.value })}
          className="text-input max-w-[55%] text-right"
        />
      </div>

      <div className="grid gap-3">
        <div>
          <label className="field-label">Año o época</label>
          <input
            type="text"
            placeholder="Ej. años 80 y 90"
            value={player.year}
            onChange={(e) => dispatch({ type: 'UPDATE_PLAYER_FIELD', playerId: player.id, field: 'year', value: e.target.value })}
            className="text-input"
          />
        </div>
        <div>
          <label className="field-label">Género</label>
          <input
            type="text"
            placeholder="Ej. rock en español"
            value={player.genre}
            onChange={(e) => dispatch({ type: 'UPDATE_PLAYER_FIELD', playerId: player.id, field: 'genre', value: e.target.value })}
            className="text-input"
          />
        </div>
        <div>
          <label className="field-label">Artista favorito</label>
          <input
            type="text"
            placeholder="Ej. Panteón Rococó"
            value={player.artist}
            onChange={(e) => dispatch({ type: 'UPDATE_PLAYER_FIELD', playerId: player.id, field: 'artist', value: e.target.value })}
            className="text-input"
          />
        </div>
      </div>

      {player.folderStatus === 'error' && (
        <Banner
          tone="error"
          action={
            <Button size="md" variant="secondary" onClick={() => generatePlayerFolder(player.id)}>
              Reintentar
            </Button>
          }
        >
          {player.folderError ?? 'No se pudo generar la carpeta.'}
        </Banner>
      )}

      {player.warnings.length > 0 && (
        <Banner tone="warning">{player.warnings.join(' ')}</Banner>
      )}

      {player.folderStatus === 'loading' && (
        <div className="flex items-center gap-2 text-sm text-muted">
          <Spinner className="h-4 w-4" /> Generando carpeta…
        </div>
      )}

      {player.folderStatus === 'ready' && (
        <div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="text-sm font-semibold text-accent underline underline-offset-2"
          >
            {open ? 'Ocultar carpeta' : `Ver carpeta (${player.folder.length} canciones)`}
          </button>

          {open && (
            <ul className="mt-3 flex flex-col gap-2">
              {player.folder.map((song) => (
                <li
                  key={song.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{song.title}</p>
                    <p className="truncate text-xs text-muted">
                      {song.artist} · {CATEGORY_LABELS[song.category]}
                    </p>
                  </div>
                  <Button
                    size="md"
                    variant="ghost"
                    loading={player.replacingSongId === song.id}
                    onClick={() => replacePlayerSong(player.id, song.id, song.category)}
                    className="shrink-0 text-xs"
                  >
                    Cambiar
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {!fieldsFilled && player.folderStatus === 'idle' && (
        <p className="text-xs text-muted">Completa las 3 categorías para poder generar su carpeta.</p>
      )}
    </div>
  );
}
