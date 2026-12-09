export interface Draw {
  concurso: number;
  data: string;
  dezenas: number[];
}

export interface RawMegaData {
  modalidade: string;
  atualizadoEm: string;
  ultimoConcurso: number;
  totalConcursos: number;
  concursos: Array<[number, string, number[]]>;
}
