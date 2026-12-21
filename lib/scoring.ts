export interface ScorePlayer {
  id: string;
  score: number;
}

export const POINTS = {
  song: 2,
  artistOnly: 1,
  djBonus: 1,
} as const;

export type GuessOutcome = 'song' | 'artist' | 'none';

export interface ScoreResult<T extends ScorePlayer> {
  players: T[];
  guesserPoints: number;
  djPoints: number;
}

/** Aplica los puntos de una ronda. Si nadie adivinó, no cambia nada. */
export function applyRoundScore<T extends ScorePlayer>(
  players: T[],
  djPlayerId: string,
  guesserPlayerId: string | null,
  outcome: GuessOutcome,
): ScoreResult<T> {
  if (outcome === 'none' || guesserPlayerId === null) {
    return { players, guesserPoints: 0, djPoints: 0 };
  }

  const guesserPoints = outcome === 'song' ? POINTS.song : POINTS.artistOnly;
  const djPoints = POINTS.djBonus;

  const players2 = players.map((player) => {
    if (player.id === guesserPlayerId) {
      return { ...player, score: player.score + guesserPoints };
    }
    if (player.id === djPlayerId) {
      return { ...player, score: player.score + djPoints };
    }
    return player;
  });

  return { players: players2, guesserPoints, djPoints };
}

/** Revierte los puntos de la última ronda aplicada con applyRoundScore. */
export function undoRoundScore<T extends ScorePlayer>(
  players: T[],
  djPlayerId: string,
  guesserPlayerId: string | null,
  guesserPoints: number,
  djPoints: number,
): T[] {
  if (guesserPlayerId === null) return players;

  return players.map((player) => {
    if (player.id === guesserPlayerId) {
      return { ...player, score: player.score - guesserPoints };
    }
    if (player.id === djPlayerId) {
      return { ...player, score: player.score - djPoints };
    }
    return player;
  });
}

/** Regresa al primero en llegar (o pasar) la meta; si varios la pasaron, al de más puntos. */
export function getWinner<T extends ScorePlayer>(players: T[], pointsToWin: number): T | null {
  const winners = players.filter((p) => p.score >= pointsToWin);
  if (winners.length === 0) return null;
  return winners.reduce((best, p) => (p.score > best.score ? p : best), winners[0]);
}

export function sortPlayersByScore<T extends ScorePlayer>(players: T[]): T[] {
  return [...players].sort((a, b) => b.score - a.score);
}
