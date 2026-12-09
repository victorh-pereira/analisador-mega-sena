import { describe, it, expect } from 'vitest';
import {
  repeatsFromPrevious,
  pairCooccurrence,
  topPairs,
  findExactDraw,
  findContainedDraws,
} from '../stats';
import type { Draw } from '../types';

const d = (concurso: number, dezenas: number[]): Draw => ({ concurso, data: '2000-01-01', dezenas });

describe('repetições', () => {
  it('conta repetidas do concurso anterior', () => {
    const draws = [d(1, [1, 2, 3, 4, 5, 6]), d(2, [1, 2, 7, 8, 9, 10]), d(3, [7, 8, 9, 10, 11, 12])];
    const r = repeatsFromPrevious(draws);
    expect(r[2]).toBe(1); // 1 concurso (o 2º) repetiu 2 dezenas (1 e 2)
    expect(r[4]).toBe(1); // 1 concurso (o 3º) repetiu 4 dezenas (7, 8, 9, 10)
  });

  it('não quebra com 1 concurso', () => {
    expect(repeatsFromPrevious([d(1, [1, 2, 3, 4, 5, 6])])).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(repeatsFromPrevious([])).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});

describe('pares', () => {
  const draws = [d(1, [1, 2, 3, 4, 5, 6]), d(2, [1, 2, 10, 11, 12, 13])];

  it('conta coocorrência', () => {
    const m = pairCooccurrence(draws);
    expect(m.get('1-2')).toBe(2);
    expect(m.get('4-5')).toBe(1);
  });

  it('topPairs ordena por contagem', () => {
    const top = topPairs(draws, 3);
    expect(top[0]).toEqual({ a: 1, b: 2, count: 2 });
    expect(top).toHaveLength(3);
  });
});

describe('já saiu', () => {
  const draws = [d(1, [4, 5, 30, 33, 41, 52]), d(2, [1, 2, 3, 7, 8, 9])];

  it('encontra igualdade exata (ordem indiferente)', () => {
    expect(findExactDraw(draws, [52, 41, 33, 30, 5, 4])?.concurso).toBe(1);
    expect(findExactDraw(draws, [1, 2, 3, 4, 5, 6])).toBeNull();
  });

  it('encontra concurso contido em jogo de 7 dezenas', () => {
    const found = findContainedDraws(draws, [4, 5, 30, 33, 41, 52, 60]);
    expect(found.map((x) => x.concurso)).toContain(1);
  });
});
