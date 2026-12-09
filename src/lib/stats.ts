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
