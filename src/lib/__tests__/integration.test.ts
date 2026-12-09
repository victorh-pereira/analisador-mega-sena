import { describe, it, expect } from 'vitest';
import raw from '../../data/mega-sena.json';
import { parseMegaData } from '../parse';
import {
  delay,
  findContainedDraws,
  findExactDraw,
  frequency,
  hotCold,
  megaDaViradaDraws,
  pairCooccurrence,
  repeatsFromPrevious,
  sumStats,
  topPairs,
} from '../stats';
import { generateGames, sumBand } from '../generator';
import type { RawMegaData } from '../types';

const draws = parseMegaData(raw as RawMegaData);

describe('base real (3096 concursos)', () => {
  it('carrega e valida todos os concursos', () => {
    expect(draws).toHaveLength(3096);
    expect(draws[0].concurso).toBe(1);
    expect(draws.at(-1)!.concurso).toBe(3096);
    const total = frequency(draws).slice(1).reduce((a, b) => a + b, 0);
    expect(total).toBe(3096 * 6);
  });

  it('estatísticas produzem números finitos', () => {
    const sums = sumStats(draws);
    expect(Number.isFinite(sums.mean)).toBe(true);
    expect(sums.min).toBeGreaterThan(0);
    expect(sums.max).toBeLessThanOrEqual(345);

    const delays = delay(draws);
    expect(delays).toHaveLength(60);
    for (const info of delays) {
      expect(Number.isFinite(info.average)).toBe(true);
      expect(info.current).toBeLessThanOrEqual(draws.length);
    }

    const { hot, cold } = hotCold(draws);
    expect(hot).toHaveLength(60);
    expect(cold).toHaveLength(60);

    const repeats = repeatsFromPrevious(draws);
    expect(repeats.reduce((a, b) => a + b, 0)).toBe(draws.length - 1);

    const pairs = topPairs(draws, 20);
    expect(pairs).toHaveLength(20);
    expect(pairs[0].count).toBeGreaterThanOrEqual(pairs[19].count);
    expect(pairCooccurrence(draws).size).toBeGreaterThan(0);
  });

  it('"já saiu" bate com o primeiro concurso da base', () => {
    const first = draws[0];
    expect(findExactDraw(draws, first.dezenas)?.concurso).toBe(first.concurso);
    expect(findExactDraw(draws, [1, 2, 3, 4, 5, 6])).toBeNull();
    expect(findContainedDraws(draws, first.dezenas).length).toBeGreaterThanOrEqual(1);
  });

  it('reconhece as 17 edições da Mega da Virada (2009–2025)', () => {
    const viradas = megaDaViradaDraws(draws);
    expect(viradas).toHaveLength(17);
    expect(viradas[0].data).toBe('2009-12-31');
    expect(viradas.at(-1)!.concurso).toBe(2955);
    expect(viradas.at(-1)!.data).toBe('2026-01-01');
  });

  it('gera jogos válidos nos 5 métodos com a base real', () => {
    for (const method of ['equilibrado', 'quentes', 'frios', 'menos-populares', 'aleatorio'] as const) {
      const games = generateGames({ draws, method, count: 10, numbersPerGame: 6 });
      expect(games).toHaveLength(10);
      for (const game of games) {
        expect(new Set(game.dezenas).size).toBe(6);
        expect(game.dezenas.every((d) => d >= 1 && d <= 60)).toBe(true);
      }
    }
  });

  it('gera 50 jogos de 15 dezenas sem travar', () => {
    const band = sumBand(15);
    expect(band.mean).toBe(457.5);
    const games = generateGames({
      draws,
      method: 'equilibrado',
      count: 50,
      numbersPerGame: 15,
    });
    expect(games).toHaveLength(50);
    for (const game of games) expect(game.dezenas).toHaveLength(15);
  });
});
