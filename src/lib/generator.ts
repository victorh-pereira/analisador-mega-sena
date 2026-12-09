import type { Draw } from './types';
import { frequency, delay } from './stats';
import type { DelayInfo } from './stats';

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

interface ScoreContext {
  freq: number[];
  delay: DelayInfo[];
}

export function sumBand(n: number): { mean: number; min: number; max: number } {
  const mean = 30.5 * n;
  const sd = Math.sqrt((n * 299.92 * (60 - n)) / 59);
  return { mean, min: mean - sd, max: mean + sd };
}

export function targetBalance(n: number): { odd: number; low: number } {
  return { odd: Math.round(n / 2), low: Math.round(n / 2) };
}

export function scoreNumber(dezena: number, method: Method, ctx: ScoreContext): number {
  switch (method) {
    case 'quentes':
      return ctx.freq[dezena] ?? 0;
    case 'frios':
      return ctx.delay[dezena - 1]?.current ?? 0;
    case 'menos-populares':
      return dezena > 31 ? 10 : -5;
    case 'aleatorio':
      return 0;
    case 'equilibrado':
    default:
      return 0;
  }
}

function reasonFor(dezena: number, method: Method, ctx: ScoreContext): string {
  switch (method) {
    case 'quentes':
      return `quente: saiu ${ctx.freq[dezena] ?? 0}×`;
    case 'frios':
      return `atrasada há ${ctx.delay[dezena - 1]?.current ?? 0} concursos`;
    case 'menos-populares':
      return dezena > 31
        ? 'dezena alta: combinação menos popular'
        : 'evita datas populares';
    case 'aleatorio':
      return 'sorteio aleatório';
    case 'equilibrado':
    default:
      return 'equilibra o jogo (soma, paridade e faixas)';
  }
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
  if (count > 50) {
    throw new Error('A quantidade de jogos deve ser no máximo 50.');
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

function targetScore(dezenas: number[], n: number): number {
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

function evaluateSet(dezenas: number[], n: number, method: Method, ctx: ScoreContext): number {
  if (method === 'aleatorio') return 0;
  const base = targetScore(dezenas, n);
  if (method === 'equilibrado') return base;
  const methodScore = dezenas.reduce((acc, d) => acc + scoreNumber(d, method, ctx), 0);
  return methodScore * 10 + base * 0.1;
}

function buildBatch(
  fixed: number[],
  pool: number[],
  n: number,
  random: () => number,
  size: number,
  method: Method,
  ctx: ScoreContext,
): number[][] {
  const batch: number[][] = [];
  for (let i = 0; i < size; i++) batch.push(buildCandidate(fixed, pool, n, random));
  batch.sort((a, b) => evaluateSet(b, n, method, ctx) - evaluateSet(a, n, method, ctx));
  return batch;
}

export function generateGames(opts: GenerateOptions): GeneratedGame[] {
  validate(opts);
  const { numbersPerGame: n, count, fixed = [], excluded = [], random = Math.random, method } = opts;

  const ctx: ScoreContext = {
    freq: frequency(opts.draws),
    delay: delay(opts.draws),
  };

  const pool: number[] = [];
  for (let d = 1; d <= 60; d++) if (!excluded.includes(d)) pool.push(d);

  const used = new Set<string>();
  const games: GeneratedGame[] = [];
  let safety = 0;

  while (games.length < count && safety < count * 50) {
    safety++;
    const batch = buildBatch(fixed, pool, n, random, 600, method, ctx);
    for (const candidate of batch) {
      if (games.length >= count) break;
      const key = candidate.join(',');
      if (used.has(key)) continue;
      used.add(key);
      games.push({
        dezenas: candidate,
        detail: candidate.map((dezena) => ({ dezena, reason: reasonFor(dezena, method, ctx) })),
      });
    }
  }

  return games;
}

export function formatGames(games: GeneratedGame[]): string {
  return games
    .map((game) => game.dezenas.map((d) => String(d).padStart(2, '0')).join(' '))
    .join('\n');
}
