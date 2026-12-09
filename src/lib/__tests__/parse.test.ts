import { describe, it, expect } from 'vitest';
import raw from '../../data/mega-sena.json';
import { parseMegaData, isValidDraw } from '../parse';

describe('parseMegaData', () => {
  it('mapeia todos os concursos', () => {
    const draws = parseMegaData(raw as any);
    expect(draws).toHaveLength(3096);
    expect(draws[0]).toEqual({ concurso: 1, data: '1996-03-11', dezenas: [4, 5, 30, 33, 41, 52] });
    expect(draws.at(-1)).toEqual({ concurso: 3096, data: '2026-12-08', dezenas: [28, 30, 36, 44, 53, 59] });
  });

  it('coage dezenas em string para número', () => {
    const draws = parseMegaData({
      modalidade: 'x',
      atualizadoEm: '',
      ultimoConcurso: 1,
      totalConcursos: 1,
      concursos: [[1, '1996-03-11', ['4', '5', '30', '33', '41', '52'] as any]],
    });
    expect(draws[0].dezenas).toEqual([4, 5, 30, 33, 41, 52]);
  });

  it('lança em dezena fora de 1..60, duplicada ou quantidade != 6', () => {
    const base = { modalidade: 'x', atualizadoEm: '', ultimoConcurso: 1, totalConcursos: 1 } as any;
    expect(() => parseMegaData({ ...base, concursos: [[1, 'd', [0, 1, 2, 3, 4, 5]]] })).toThrow();
    expect(() => parseMegaData({ ...base, concursos: [[1, 'd', [1, 1, 2, 3, 4, 5]]] })).toThrow();
    expect(() => parseMegaData({ ...base, concursos: [[1, 'd', [1, 2, 3, 4, 5]]] })).toThrow();
  });
});

describe('isValidDraw', () => {
  it('aceita 6 dezenas únicas entre 1 e 60', () => {
    expect(isValidDraw({ concurso: 1, data: 'd', dezenas: [1, 2, 3, 4, 5, 60] })).toBe(true);
  });

  it('rejeita duplicada e fora de faixa', () => {
    expect(isValidDraw({ concurso: 1, data: 'd', dezenas: [1, 1, 2, 3, 4, 5] })).toBe(false);
    expect(isValidDraw({ concurso: 1, data: 'd', dezenas: [1, 2, 3, 4, 5, 61] })).toBe(false);
  });
});
