import { describe, expect, it } from 'vitest';
import { applyRoundScore, getWinner, sortPlayersByScore, undoRoundScore } from './scoring';

const basePlayers = [
  { id: 'p1', score: 0 },
  { id: 'p2', score: 0 },
  { id: 'p3', score: 0 },
];

describe('applyRoundScore', () => {
  it('da 2 puntos a quien adivina la canción y 1 al DJ', () => {
    const result = applyRoundScore(basePlayers, 'p1', 'p2', 'song');
    expect(result.players.find((p) => p.id === 'p2')?.score).toBe(2);
    expect(result.players.find((p) => p.id === 'p1')?.score).toBe(1);
    expect(result.players.find((p) => p.id === 'p3')?.score).toBe(0);
    expect(result.guesserPoints).toBe(2);
    expect(result.djPoints).toBe(1);
  });

  it('da 1 punto a quien solo adivina el artista y 1 al DJ', () => {
    const result = applyRoundScore(basePlayers, 'p1', 'p3', 'artist');
    expect(result.players.find((p) => p.id === 'p3')?.score).toBe(1);
    expect(result.players.find((p) => p.id === 'p1')?.score).toBe(1);
  });

  it('no cambia nada si nadie adivina', () => {
    const result = applyRoundScore(basePlayers, 'p1', null, 'none');
    expect(result.players).toEqual(basePlayers);
    expect(result.guesserPoints).toBe(0);
    expect(result.djPoints).toBe(0);
  });

  it('no mutila el arreglo original', () => {
    applyRoundScore(basePlayers, 'p1', 'p2', 'song');
    expect(basePlayers.every((p) => p.score === 0)).toBe(true);
  });
});

describe('undoRoundScore', () => {
  it('revierte exactamente los puntos que aplicó applyRoundScore (canción)', () => {
    const { players, guesserPoints, djPoints } = applyRoundScore(basePlayers, 'p1', 'p2', 'song');
    const reverted = undoRoundScore(players, 'p1', 'p2', guesserPoints, djPoints);
    expect(reverted).toEqual(basePlayers);
  });

  it('revierte exactamente los puntos que aplicó applyRoundScore (solo artista)', () => {
    const { players, guesserPoints, djPoints } = applyRoundScore(basePlayers, 'p3', 'p1', 'artist');
    const reverted = undoRoundScore(players, 'p3', 'p1', guesserPoints, djPoints);
    expect(reverted).toEqual(basePlayers);
  });

  it('no hace nada si nadie había adivinado', () => {
    const reverted = undoRoundScore(basePlayers, 'p1', null, 0, 0);
    expect(reverted).toEqual(basePlayers);
  });
});

describe('getWinner', () => {
  it('regresa null si nadie llegó a la meta', () => {
    expect(getWinner(basePlayers, 20)).toBeNull();
  });

  it('regresa al jugador que llega exactamente a la meta', () => {
    const players = [
      { id: 'p1', score: 20 },
      { id: 'p2', score: 10 },
    ];
    expect(getWinner(players, 20)?.id).toBe('p1');
  });

  it('si varios pasan la meta, regresa al de más puntos', () => {
    const players = [
      { id: 'p1', score: 21 },
      { id: 'p2', score: 25 },
    ];
    expect(getWinner(players, 20)?.id).toBe('p2');
  });
});

describe('sortPlayersByScore', () => {
  it('ordena de mayor a menor sin mutar el arreglo original', () => {
    const players = [
      { id: 'p1', score: 5 },
      { id: 'p2', score: 15 },
      { id: 'p3', score: 10 },
    ];
    const sorted = sortPlayersByScore(players);
    expect(sorted.map((p) => p.id)).toEqual(['p2', 'p3', 'p1']);
    expect(players.map((p) => p.id)).toEqual(['p1', 'p2', 'p3']);
  });
});
