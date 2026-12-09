import { describe, it, expect } from 'vitest';
import * as s from '../stats';
import type { Draw } from '../types';

const draw: Draw = { concurso: 1, data: '1996-03-11', dezenas: [4, 5, 30, 33, 41, 52] };

describe('estrutura', () => {
  it('soma', () => expect(s.drawSum(draw.dezenas)).toBe(165));

  it('sumStats de 1 concurso', () => {
    const st = s.sumStats([draw]);
    expect(st.mean).toBe(165);
    expect(st.min).toBe(165);
    expect(st.max).toBe(165);
    expect(st.histogram[165]).toBe(1);
  });

  it('sumStats vazio não gera NaN', () => {
    const st = s.sumStats([]);
    expect(st.mean).toBe(0);
    expect(st.histogram).toHaveLength(361);
  });

  it('ímpares', () => {
    expect(s.oddCount(draw.dezenas)).toBe(3);
    expect(s.oddEvenDistribution([draw])[3]).toBe(1);
  });

  it('baixas/altas', () => expect(s.lowHighDistribution([draw])[3]).toBe(1));

  it('décadas', () => {
    expect(s.decadeOf(10)).toBe(0);
    expect(s.decadeOf(11)).toBe(1);
    expect(s.decadeOf(60)).toBe(5);
    expect(s.decadeSpreadDistribution([draw])[5]).toBe(1); // 0,2,3,4,5
    expect(s.decadeOccurrences([draw])).toEqual([2, 0, 1, 1, 1, 1]);
  });

  it('dígito final', () => {
    const f = s.finalDigitDistribution([draw]);
    expect(f[4]).toBe(1);
    expect(f[5]).toBe(1);
    expect(f[0]).toBe(1);
  });

  it('primos/fibonacci', () => {
    expect(s.isPrime(41)).toBe(true);
    expect(s.isPrime(1)).toBe(false);
    expect(s.isFibonacci(5)).toBe(true);
    expect(s.isFibonacci(6)).toBe(false);
    expect(s.specialCounts([draw]).primes).toBe(2); // 5 e 41
  });

  it('consecutivos', () => {
    expect(s.consecutivePairsCount([4, 5, 30, 33, 41, 52])).toBe(1);
    expect(s.consecutiveDistribution([draw])[1]).toBe(1);
  });
});
