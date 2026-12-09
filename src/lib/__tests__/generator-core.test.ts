import { describe, it, expect } from 'vitest';
import { sumBand, targetBalance, generateGames } from '../generator';
import type { Draw } from '../types';

const seed = () => {
  let s = 42;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
};

const draws: Draw[] = Array.from({ length: 100 }, (_, i) => ({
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

describe('alvos', () => {
  it('sumBand(6)', () => {
    const b = sumBand(6);
    expect(b.mean).toBe(183);
    expect(b.min).toBeGreaterThan(140);
    expect(b.min).toBeLessThan(143);
    expect(b.max).toBeGreaterThan(223);
    expect(b.max).toBeLessThan(226);
  });

  it('targetBalance(6) e (15)', () => {
    expect(targetBalance(6)).toEqual({ odd: 3, low: 3 });
    const t = targetBalance(15);
    expect(t.odd + t.low).toBeGreaterThan(0);
  });
});

describe('generateGames (equilibrado)', () => {
  it('respeita quantidade, tamanho, faixa e unicidade', () => {
    const games = generateGames({ draws, method: 'equilibrado', count: 5, numbersPerGame: 6, random: seed() });
    expect(games).toHaveLength(5);
    for (const g of games) {
      expect(g.dezenas).toHaveLength(6);
      expect(new Set(g.dezenas).size).toBe(6);
      for (const n of g.dezenas) expect(n >= 1 && n <= 60).toBe(true);
      expect(g.detail).toHaveLength(6);
    }
    const keys = new Set(games.map((g) => [...g.dezenas].sort((a, b) => a - b).join(',')));
    expect(keys.size).toBe(5);
  });

  it('inclui fixed e exclui excluded', () => {
    const games = generateGames({
      draws,
      method: 'equilibrado',
      count: 3,
      numbersPerGame: 8,
      fixed: [1, 2],
      excluded: [60],
      random: seed(),
    });
    for (const g of games) {
      expect(g.dezenas).toContain(1);
      expect(g.dezenas).toContain(2);
      expect(g.dezenas).not.toContain(60);
    }
  });

  it('lança em configurações impossíveis', () => {
    expect(() => generateGames({ draws, method: 'equilibrado', count: 1, numbersPerGame: 5 })).toThrow();
    expect(() => generateGames({ draws, method: 'equilibrado', count: 51, numbersPerGame: 6 })).toThrow();
    expect(() =>
      generateGames({ draws, method: 'equilibrado', count: 1, numbersPerGame: 6, fixed: [1], excluded: [1] }),
    ).toThrow();
    expect(() =>
      generateGames({ draws, method: 'equilibrado', count: 1, numbersPerGame: 6, fixed: [1, 2, 3, 4, 5, 6, 7] }),
    ).toThrow();
  });

  it('não quebra com histórico vazio', () => {
    const games = generateGames({ draws: [], method: 'equilibrado', count: 1, numbersPerGame: 6, random: seed() });
    expect(games[0].dezenas).toHaveLength(6);
  });
});
