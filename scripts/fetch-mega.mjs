import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = 'https://valorfinal.com.br/data/megasena-historico.json';
const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, '../src/data/mega-sena.json');

const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`Falha ao baixar histórico: HTTP ${res.status}`);

const raw = await res.json();
if (!Array.isArray(raw.concursos)) {
  throw new Error('Formato inesperado: "concursos" não é um array');
}
for (const item of raw.concursos) {
  if (!Array.isArray(item) || item.length !== 3) {
    throw new Error('Concurso com formato inválido (esperado [concurso, data, dezenas])');
  }
}

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, JSON.stringify(raw), 'utf8');
console.log(`Gravados ${raw.concursos.length} concursos em ${outPath}`);
