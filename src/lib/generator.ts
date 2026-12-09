import type { Draw } from './types';

export type Method = 'equilibrado' | 'quentes' | 'frios' | 'menos-populares' | 'aleatorio';

export interface GenerateOptions {
  draws: Draw[];
  method: Method;
  count: number;
  numbersPerGame: number;
  fixed?: number[];
  excluded?: number[];
  random?: () => number;
}

export interface NumberReason {
  dezena: number;
  reason: string;
}

export interface GeneratedGame {
  dezenas: number[];
  detail: NumberReason[];
}

export function sumBand(n: number): { mean: number; min: number; max: number } {
  const mean = 30.5 * n;
  const sd = Math.sqrt((n * 299.92 * (60 - n)) / 59);
  return { mean, min: mean - sd, max: mean + sd };
}

export function targetBalance(n: number): { odd: number; low: number } {
  return { odd: Math.round(n / 2), low: Math.round(n / 2) };
}

function shuffled<T>(arr: T[], random: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function validate(opts: GenerateOptions): void {
  const { count, numbersPerGame, fixed = [], excluded = [] } = opts;
  if (!Number.isInteger(numbersPerGame) || numbersPerGame < 6 || numbersPerGame > 15) {
    throw new Error('A quantidade de dezenas por jogo deve ser entre 6 e 15.');
  }
  if (!Number.isInteger(count) || count < 1) {
    throw new Error('A quantidade de jogos deve ser pelo menos 1.');
  }
  for (const d of [...fixed, ...excluded]) {
    if (!Number.isInteger(d) || d < 1 || d > 60) {
      throw new Error(`Dezena inválida: ${d}. Use números de 1 a 60.`);
    }
  }
  const overlap = fixed.filter((d) => excluded.includes(d));
  if (overlap.length > 0) {
    throw new Error(`Dezena(s) fixada(s) e excluída(s) ao mesmo tempo: ${overlap.join(', ')}.`);
  }
  if (fixed.length > numbersPerGame) {
    throw new Error('Você fixou mais dezenas do que o tamanho do jogo.');
  }
  const available = 60 - excluded.length;
  if (available < numbersPerGame) {
    throw new Error('Não há dezenas disponíveis suficientes para o tamanho do jogo.');
  }
}

function buildCandidate(fixed: number[], pool: number[], n: number, random: () => number): number[] {
  const chosen = new Set<number>(fixed);
  const available = shuffled(
    pool.filter((d) => !chosen.has(d)),
    random,
  );
  for (const d of available) {
    if (chosen.size >= n) break;
    chosen.add(d);
  }
  return [...chosen].sort((a, b) => a - b);
}

function evaluate(dezenas: number[], n: number): number {
  const band = sumBand(n);
  const target = targetBalance(n);
  const sum = dezenas.reduce((acc, d) => acc + d, 0);
  let score = 0;
  if (sum >= band.min && sum <= band.max) {
    score += 1000;
  } else {
    const distance = sum < band.min ? band.min - sum : sum - band.max;
    score -= Math.min(500, distance);
  }
  const odd = dezenas.filter((d) => d % 2 === 1).length;
  score -= Math.abs(odd - target.odd) * 40;
  const decades = new Set(dezenas.map((d) => Math.floor((d - 1) / 10)));
  score += decades.size * 15;
  return score;
}

function buildBatch(
  fixed: number[],
  pool: number[],
  n: number,
  random: () => number,
  size: number,
): number[][] {
  const batch: number[][] = [];
  for (let i = 0; i < size; i++) batch.push(buildCandidate(fixed, pool, n, random));
  batch.sort((a, b) => evaluate(b, n) - evaluate(a, n));
  return batch;
}

export function generateGames(opts: GenerateOptions): GeneratedGame[] {
  validate(opts);
  const { numbersPerGame: n, count, fixed = [], excluded = [], random = Math.random } = opts;

  const pool: number[] = [];
  for (let d = 1; d <= 60; d++) if (!excluded.includes(d)) pool.push(d);

  const used = new Set<string>();
  const games: GeneratedGame[] = [];
  let safety = 0;

  while (games.length < count && safety < count * 50) {
    safety++;
    const batch = buildBatch(fixed, pool, n, random, 600);
    for (const candidate of batch) {
      if (games.length >= count) break;
      const key = candidate.join(',');
      if (used.has(key)) continue;
      used.add(key);
      games.push({
        dezenas: candidate,
        detail: candidate.map((dezena) => ({ dezena, reason: 'equilibra o jogo (soma, paridade e faixas)' })),
      });
    }
  }

  return games;
}
