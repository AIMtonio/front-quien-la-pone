'use client';

import { useEffect, useRef, useState } from 'react';
import { ColorChip } from '@/components/ColorChip';
import { colorById } from '@/lib/colors';
import { sortPlayersByScore } from '@/lib/scoring';
import type { PlayerState } from '@/types/game';

function ScoreNumber({ score }: { score: number }) {
  const prev = useRef(score);
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (prev.current === score) return;
    prev.current = score;
    setBump(true);
    const t = setTimeout(() => setBump(false), 400);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <span
      className={`inline-block tabular-nums text-xl font-bold transition-transform duration-300 ${
        bump ? 'scale-125 text-accent' : ''
      }`}
    >
      {score}
    </span>
  );
}

export function ScoreBoard({
  players,
  pointsToWin,
  djPlayerId,
}: {
  players: PlayerState[];
  pointsToWin: number;
  djPlayerId?: string | null;
}) {
  const sorted = sortPlayersByScore(players);

  return (
    <div className="flex flex-col gap-2">
      {sorted.map((player) => {
        const color = colorById(player.color);
        const pct = Math.max(0, Math.min(100, Math.round((player.score / pointsToWin) * 100)));
        return (
          <div key={player.id} className="card py-3">
            <div className="flex items-center justify-between gap-2">
              <ColorChip colorId={player.color} label={player.name || color.label} />
              <div className="flex items-center gap-2">
                {djPlayerId === player.id && (
                  <span className="badge bg-accent text-accent-foreground">DJ</span>
                )}
                <ScoreNumber score={player.score} />
              </div>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full transition-all duration-500 ease-out"
                style={{ width: `${pct}%`, backgroundColor: color.hex }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
