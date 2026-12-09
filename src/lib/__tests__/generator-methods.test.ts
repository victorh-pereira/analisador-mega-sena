import { describe, it, expect } from 'vitest';
import { scoreNumber, generateGames, formatGames } from '../generator';
import type { Draw } from '../types';

const freq = new Array(61).fill(0);
freq[10] = 100;
freq[40] = 1;
const delayArr = Array.from({ length: 60 }, (_, i) => ({
  dezena: i + 1,
  current: i + 1,
  max: i + 1,
  average: i + 1,
}));

describe('scoreNumber', () => {
  it('quentes prefere mais frequente', () => {
    expect(scoreNumber(10, 'quentes', { freq, delay: delayArr })).toBeGreaterThan(
      scoreNumber(40, 'quentes', { freq, delay: delayArr }),
    );
  });

  it('frios prefere mais atrasado', () => {
    expect(scoreNumber(40, 'frios', { freq, delay: delayArr })).toBeGreaterThan(
      scoreNumber(10, 'frios', { freq, delay: delayArr }),
    );
  });

  it('menos-populares prefere dezena alta (>31)', () => {
    expect(scoreNumber(40, 'menos-populares', { freq, delay: delayArr })).toBeGreaterThan(
      scoreNumber(20, 'menos-populares', { freq, delay: delayArr }),
    );
  });
});

describe('métodos e formatação', () => {
  const draws: Draw[] = Array.from({ length: 50 }, (_, i) => ({
    concurso: i + 1,
    data: '2000-01-01',
    dezenas: [
      (i % 60) + 1,
      ((i + 10) % 60) + 1,
      ((i + 20) % 60) + 1,
      ((i + 30) % 60) + 1,
      ((i + 40) % 60) + 1,
      ((i + 50) % 60) + 1,
    ],
  }));

  it('gera com todos os métodos', () => {
    for (const method of ['equilibrado', 'quentes', 'frios', 'menos-populares', 'aleatorio'] as const) {
      const games = generateGames({ draws, method, count: 2, numbersPerGame: 6 });
      expect(games).toHaveLength(2);
      expect(games[0].detail).toHaveLength(6);
      expect(games[0].detail.every((r) => r.reason.length > 0)).toBe(true);
    }
  });

  it('formatGames gera linhas com 2 dígitos', () => {
    const out = formatGames([{ dezenas: [1, 2, 30, 44, 55, 60], detail: [] }]);
    expect(out).toBe('01 02 30 44 55 60');
  });
});
