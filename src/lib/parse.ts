import type { Draw, RawMegaData } from './types';

export function isValidDraw(d: Draw): boolean {
  if (!Array.isArray(d.dezenas) || d.dezenas.length !== 6) return false;
  const seen = new Set<number>();
  for (const n of d.dezenas) {
    if (!Number.isInteger(n) || n < 1 || n > 60) return false;
    if (seen.has(n)) return false;
    seen.add(n);
  }
  return true;
}

export function parseMegaData(raw: RawMegaData): Draw[] {
  return raw.concursos.map(([concurso, data, dezenas]) => {
    const draw: Draw = {
      concurso: Number(concurso),
      data: String(data),
      dezenas: dezenas.map((n) => Number(n)),
    };
    if (!isValidDraw(draw)) {
      throw new Error(`Concurso ${concurso} inválido: ${JSON.stringify(draw.dezenas)}`);
    }
    return draw;
  });
}
