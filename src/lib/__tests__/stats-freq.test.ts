import { describe, it, expect } from 'vitest';
import { frequency, frequencyInWindow, hotCold, delay } from '../stats';
import type { Draw } from '../types';

const d = (concurso: number, dezenas: number[]): Draw => ({ concurso, data: '2000-01-01', dezenas });
const draws: Draw[] = [
  d(1, [1, 2, 3, 4, 5, 6]),
  d(2, [1, 2, 3, 7, 8, 9]),
  d(3, [1, 10, 11, 12, 13, 14]),
];

describe('frequency', () => {
  it('conta ocorrências por dezena', () => {
    const f = frequency(draws);
    expect(f).toHaveLength(61);
    expect(f[1]).toBe(3);
    expect(f[2]).toBe(2);
    expect(f[60]).toBe(0);
  });
});

describe('frequencyInWindow', () => {
  it('usa só os últimos N concursos', () => {
    const f = frequencyInWindow(draws, 1);
    expect(f[1]).toBe(1);
    expect(f[10]).toBe(1);
    expect(f[2]).toBe(0);
  });
});

describe('hotCold', () => {
  it('ordena quentes desc e frios asc', () => {
    const { hot, cold } = hotCold(draws);
    expect(hot[0]).toBe(1);
    expect(cold[0]).toBe(15); // menor dezena nunca sorteada (empate por menor)
  });
});

describe('delay', () => {
  it('calcula atraso atual, máximo e média', () => {
    const info = delay(draws);
    expect(info).toHaveLength(60);
    const um = info.find((x) => x.dezena === 1)!;
    expect(um.current).toBe(0); // saiu no último
    const dois = info.find((x) => x.dezena === 2)!;
    expect(dois.current).toBe(1); // última aparição no concurso 2
    const quinze = info.find((x) => x.dezena === 15)!;
    expect(quinze.current).toBe(3); // nunca saiu
    expect(quinze.max).toBe(3);
  });

  it('não quebra com histórico vazio', () => {
    const info = delay([]);
    expect(info).toHaveLength(60);
    expect(info[0]).toEqual({ dezena: 1, current: 0, max: 0, average: 0 });
  });
});
