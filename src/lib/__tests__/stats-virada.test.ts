import { describe, it, expect } from 'vitest';
import { megaDaViradaDraws } from '../stats';
import type { Draw } from '../types';

const d = (concurso: number, data: string): Draw => ({
  concurso,
  data,
  dezenas: [1, 2, 3, 4, 5, 6],
});

describe('megaDaViradaDraws', () => {
  it('pega os sorteios de 31/12 desde 2009 e ignora os anteriores', () => {
    const draws = [d(1, '2008-12-31'), d(2, '2009-12-31'), d(3, '2010-12-31')];
    expect(megaDaViradaDraws(draws).map((x) => x.concurso)).toEqual([2, 3]);
  });

  it('inclui a Virada adiada para 01/01 quando o sorteio anterior é de dezembro e o intervalo é longo', () => {
    const draws = [d(1, '2024-12-31'), d(2, '2025-12-20'), d(3, '2026-01-01'), d(4, '2026-01-06')];
    expect(megaDaViradaDraws(draws).map((x) => x.concurso)).toEqual([1, 3]);
  });

  it('não confunde um sorteio comum de 01/01 (intervalo curto) com Virada', () => {
    const draws = [d(1, '2027-12-30'), d(2, '2028-01-01')];
    expect(megaDaViradaDraws(draws)).toEqual([]);
  });

  it('não quebra com base vazia ou anterior a 2009', () => {
    expect(megaDaViradaDraws([])).toEqual([]);
    expect(megaDaViradaDraws([d(1, '1998-12-31')])).toEqual([]);
  });
});
