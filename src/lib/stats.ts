import type { Draw } from './types';

export function frequency(draws: Draw[]): number[] {
  const counts = new Array<number>(61).fill(0);
  for (const draw of draws) {
    for (const d of draw.dezenas) counts[d]++;
  }
  return counts;
}

export function frequencyInWindow(draws: Draw[], windowSize: number): number[] {
  const window = windowSize <= 0 ? [] : draws.slice(-windowSize);
  return frequency(window);
}

export function hotCold(draws: Draw[]): { hot: number[]; cold: number[] } {
  const counts = frequency(draws);
  const dezenas = Array.from({ length: 60 }, (_, i) => i + 1);
  const hot = [...dezenas].sort((a, b) => counts[b] - counts[a] || a - b);
  const cold = [...dezenas].sort((a, b) => counts[a] - counts[b] || a - b);
  return { hot, cold };
}

export interface DelayInfo {
  dezena: number;
  current: number;
  max: number;
  average: number;
}

export function delay(draws: Draw[]): DelayInfo[] {
  const result: DelayInfo[] = [];
  for (let dezena = 1; dezena <= 60; dezena++) {
    if (draws.length === 0) {
      result.push({ dezena, current: 0, max: 0, average: 0 });
      continue;
    }

    const appearances: number[] = [];
    for (let i = 0; i < draws.length; i++) {
      if (draws[i].dezenas.includes(dezena)) appearances.push(i);
    }

    if (appearances.length === 0) {
      result.push({ dezena, current: draws.length, max: draws.length, average: draws.length });
      continue;
    }

    const gaps: number[] = [];
    gaps.push(appearances[0]);
    for (let k = 1; k < appearances.length; k++) {
      gaps.push(appearances[k] - appearances[k - 1] - 1);
    }
    const last = appearances[appearances.length - 1];
    const current = draws.length - 1 - last;
    gaps.push(current);

    const max = Math.max(...gaps);
    const average = gaps.reduce((sum, g) => sum + g, 0) / gaps.length;
    result.push({ dezena, current, max, average });
  }
  return result;
}

export function drawSum(dezenas: number[]): number {
  return dezenas.reduce((sum, d) => sum + d, 0);
}

export function sumStats(draws: Draw[]): {
  mean: number;
  min: number;
  max: number;
  histogram: number[];
} {
  const histogram = new Array<number>(361).fill(0);
  if (draws.length === 0) return { mean: 0, min: 0, max: 0, histogram };
  const sums = draws.map((draw) => drawSum(draw.dezenas));
  for (const sum of sums) histogram[sum]++;
  const total = sums.reduce((a, b) => a + b, 0);
  return {
    mean: total / sums.length,
    min: Math.min(...sums),
    max: Math.max(...sums),
    histogram,
  };
}

export function oddCount(dezenas: number[]): number {
  return dezenas.filter((d) => d % 2 === 1).length;
}

export function oddEvenDistribution(draws: Draw[]): number[] {
  const dist = new Array<number>(7).fill(0);
  for (const draw of draws) dist[oddCount(draw.dezenas)]++;
  return dist;
}

export function lowHighDistribution(draws: Draw[]): number[] {
  const dist = new Array<number>(7).fill(0);
  for (const draw of draws) {
    const low = draw.dezenas.filter((d) => d <= 30).length;
    dist[low]++;
  }
  return dist;
}

export function decadeOf(n: number): number {
  return Math.floor((n - 1) / 10);
}

export function decadeOccurrences(draws: Draw[]): number[] {
  const occ = new Array<number>(6).fill(0);
  for (const draw of draws) for (const d of draw.dezenas) occ[decadeOf(d)]++;
  return occ;
}

export function decadeSpreadDistribution(draws: Draw[]): number[] {
  const dist = new Array<number>(7).fill(0);
  for (const draw of draws) {
    const decades = new Set(draw.dezenas.map((d) => decadeOf(d)));
    dist[decades.size]++;
  }
  return dist;
}

export function finalDigitDistribution(draws: Draw[]): number[] {
  const dist = new Array<number>(10).fill(0);
  for (const draw of draws) for (const d of draw.dezenas) dist[d % 10]++;
  return dist;
}

export function isPrime(n: number): boolean {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n < 4) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

const FIBONACCI = new Set([1, 2, 3, 5, 8, 13, 21, 34, 55]);

export function isFibonacci(n: number): boolean {
  return FIBONACCI.has(n);
}

export function specialCounts(draws: Draw[]): {
  primes: number;
  multiples3: number;
  multiples5: number;
  fibonacci: number;
} {
  let primes = 0;
  let multiples3 = 0;
  let multiples5 = 0;
  let fibonacci = 0;
  for (const draw of draws) {
    for (const d of draw.dezenas) {
      if (isPrime(d)) primes++;
      if (d % 3 === 0) multiples3++;
      if (d % 5 === 0) multiples5++;
      if (FIBONACCI.has(d)) fibonacci++;
    }
  }
  return { primes, multiples3, multiples5, fibonacci };
}

export function consecutivePairsCount(dezenas: number[]): number {
  const set = new Set(dezenas);
  let count = 0;
  for (const d of set) if (set.has(d + 1)) count++;
  return count;
}

export function consecutiveDistribution(draws: Draw[]): number[] {
  const dist = new Array<number>(6).fill(0);
  for (const draw of draws) dist[consecutivePairsCount(draw.dezenas)]++;
  return dist;
}

export function repeatsFromPrevious(draws: Draw[]): number[] {
  const dist = new Array<number>(7).fill(0);
  for (let i = 1; i < draws.length; i++) {
    const prev = new Set(draws[i - 1].dezenas);
    const repeated = draws[i].dezenas.filter((d) => prev.has(d)).length;
    dist[repeated]++;
  }
  return dist;
}

export function pairKey(a: number, b: number): string {
  const min = Math.min(a, b);
  const max = Math.max(a, b);
  return `${min}-${max}`;
}

export function pairCooccurrence(draws: Draw[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const draw of draws) {
    const dezenas = [...draw.dezenas].sort((a, b) => a - b);
    for (let i = 0; i < dezenas.length; i++) {
      for (let j = i + 1; j < dezenas.length; j++) {
        const key = pairKey(dezenas[i], dezenas[j]);
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    }
  }
  return map;
}

export function topPairs(
  draws: Draw[],
  limit: number,
): Array<{ a: number; b: number; count: number }> {
  const entries = [...pairCooccurrence(draws).entries()].map(([key, count]) => {
    const [a, b] = key.split('-').map(Number);
    return { a, b, count };
  });
  entries.sort((x, y) => y.count - x.count || x.a - y.a || x.b - y.b);
  return entries.slice(0, limit);
}

function setKey(dezenas: number[]): string {
  return [...dezenas].sort((a, b) => a - b).join(',');
}

export function findExactDraw(draws: Draw[], dezenas: number[]): Draw | null {
  const key = setKey(dezenas);
  for (const draw of draws) {
    if (setKey(draw.dezenas) === key) return draw;
  }
  return null;
}

export function findContainedDraws(draws: Draw[], dezenas: number[]): Draw[] {
  const pool = new Set(dezenas);
  return draws.filter((draw) => draw.dezenas.every((d) => pool.has(d)));
}

/**
 * Sorteios da Mega da Virada a partir de 2009 (a primeira edição).
 * Normalmente ocorrem em 31/12; em 2025 a Caixa adiou a extração para 01/01/2026,
 * então também reconhecemos um sorteio de ano novo quando ele vem depois de um
 * intervalo longo desde o último concurso de dezembro.
 */
export function megaDaViradaDraws(draws: Draw[]): Draw[] {
  const result: Draw[] = [];
  for (let i = 0; i < draws.length; i++) {
    const draw = draws[i];
    if (draw.data >= '2009-12-31' && draw.data.endsWith('-12-31')) {
      result.push(draw);
      continue;
    }
    if (!draw.data.endsWith('-01-01')) continue;
    const prev = draws[i - 1];
    if (!prev) continue;
    const prevYear = Number(draw.data.slice(0, 4)) - 1;
    if (!prev.data.startsWith(`${prevYear}-12`)) continue;
    const gap = (Date.parse(draw.data) - Date.parse(prev.data)) / 86_400_000;
    if (gap >= 10) result.push(draw);
  }
  return result;
}
