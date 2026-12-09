# Analisador da Mega-Sena — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir um app web 100% local (React + Vite + TypeScript) que analisa todo o histórico da Mega-Sena e gera jogos explicados, com build abrindo por duplo-clique.

**Architecture:** SPA estática sem backend. O histórico completo é embutido como JSON e importado como módulo (nunca `fetch` em runtime). Toda a lógica estatística e de geração vive em funções puras em `src/lib/`, testadas com Vitest. A UI é uma navegação por abas (sem router) que consome essas funções. O build usa `vite-plugin-singlefile` para gerar um `dist/index.html` autocontido que abre via `file://`.

**Tech Stack:** React 19, Vite 7, TypeScript 5, Recharts 3, Vitest 3, `vite-plugin-singlefile`.

**Spec:** `docs/superpowers/specs/2026-12-09-analisador-mega-sena-design.md`

## Global Constraints

- Stack: React + Vite + TypeScript; Node ≥ 20 (máquina tem Node 24, npm 11).
- **100% local:** nenhuma chamada de rede em runtime. Histórico importado como módulo (`import raw from '../data/mega-sena.json'`); o único acesso de rede é o script manual `scripts/fetch-mega.mjs`.
- **Build abre por `file://`:** usar `vite-plugin-singlefile` (inline de JS/CSS num único `index.html`), `base: './'`, sem `BrowserRouter`. Navegação por estado/abas.
- **Fonte dos dados:** `https://valorfinal.com.br/data/megasena-historico.json` (CC BY 4.0, atribuição à ValorFinal e à Caixa). Formato: `{ modalidade, atualizadoEm, ultimoConcurso, totalConcursos, concursos: Array<[concurso, data, dezenas[]]> }`. Dataset atual: 3.096 concursos, de 1996-03-11 a 2026-12-08.
- **Idioma da UI:** português (Brasil).
- **Gerador:** 6 a 15 dezenas por jogo; métodos `equilibrado | quentes | frios | menos-populares | aleatorio`.
- **Soma-alvo para N dezenas:** média `30.5·N`; desvio `√(N·299.92·(60−N)/59)`; faixa central `média ± desvio`.
- **"Já saiu?":** igualdade exata para 6 dezenas; continência (`concurso ⊆ jogo`) para 7–15.
- **Aviso fixo** de que o jogo é aleatório e as análises são descritivas, não preditivas.
- Funções de `src/lib/` cobrem 100% dos testes; UI não tem teste automatizado nesta fase.

## Review Focus

Falhas mais prováveis de escapar dos testes por tarefa (cada linha tem um teste na tarefa dona do código):

1. **Primeiro concurso sem "anterior"** — repetições/relações não podem indexar `-1` nem dividir por zero. Teste em Task 5 com histórico de 1 único concurso.
2. **Histórico vazio ou com 1 concurso** — médias de atraso/soma e scores não podem virar `NaN`/`Infinity`. Teste em Tasks 3, 4 e 6 com `[]` e com 1 concurso.
3. **Conflitos de `fixed`/`excluded` e tamanho impossível** — sobreposição, `fixed.length > numbersPerGame`, ou dezenas disponíveis < N devem lançar erro claro. Teste em Task 6.
4. **Dados malformados (string, duplicada, fora de 1–60, ≠6 dezenas)** — o parser deve coagir tipos numéricos e lançar em dados inválidos. Teste em Task 2.
5. **Build `file://` quebrado por caminho absoluto** — `dist/index.html` deve referenciar `./assets/...` (ou inline) e abrir por duplo-clique. Verificação em Task 1 e Task 14.

---

## File Structure

```
.
├─ index.html
├─ package.json
├─ vite.config.ts
├─ tsconfig.json / tsconfig.node.json
├─ .gitignore
├─ scripts/fetch-mega.mjs          # baixa o JSON da fonte e grava em src/data/
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx                     # shell + navegação por abas
│  ├─ vite-env.d.ts
│  ├─ data/mega-sena.json         # histórico embutido (gerado pelo script)
│  ├─ lib/
│  │  ├─ types.ts                 # Draw, RawMegaData, Method...
│  │  ├─ parse.ts                 # parseMegaData, isValidDraw
│  │  ├─ stats.ts                 # frequência, atraso, estrutura, relações
│  │  ├─ generator.ts             # alvos, scores, generateGames, formatGames
│  │  └─ __tests__/*.test.ts      # testes Vitest
│  ├─ components/
│  │  ├─ BarChartCard.tsx
│  │  ├─ VolanteHeatmap.tsx
│  │  ├─ StatCard.tsx
│  │  └─ DataTable.tsx
│  ├─ views/
│  │  ├─ OverviewView.tsx
│  │  ├─ FrequenciaView.tsx
│  │  ├─ AtrasoView.tsx
│  │  ├─ EstruturaView.tsx
│  │  ├─ RelacoesView.tsx
│  │  ├─ GeradorView.tsx
│  │  └─ HistoricoView.tsx
│  └─ styles/
│     ├─ tokens.css
│     └─ app.css
└─ README.md
```

---

### Task 1: Scaffold do projeto, tooling e build `file://`

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`, `.gitignore`

**Interfaces:**
- Consumes: nada.
- Produces: app React mínimo que builda num único `dist/index.html`; scripts `dev`, `build`, `test`, `typecheck`, `fetch-data`.

- [ ] **Step 1: Inicializar git e package.json**

Run:
```bash
git init
npm init -y
```
Expected: cria `.git` e `package.json`.

- [ ] **Step 2: Instalar dependências**

Run:
```bash
npm install react react-dom recharts
npm install -D vite @vitejs/plugin-react typescript vitest @types/react @types/react-dom vite-plugin-singlefile
```
Expected: instala sem erro e cria `node_modules` e `package-lock.json`.

- [ ] **Step 3: Configurar scripts e `"type": "module"` no `package.json`**

Adicionar em `package.json`:
```json
"type": "module",
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "test": "vitest run",
  "typecheck": "tsc --noEmit",
  "fetch-data": "node scripts/fetch-mega.mjs"
}
```

- [ ] **Step 4: Criar `vite.config.ts` com singlefile + base relativa**

Conteúdo:
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
});
```

- [ ] **Step 5: Criar `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`**

`tsconfig.json` deve ter `resolveJsonModule: true`, `strict: true`, `jsx: "react-jsx"`, `moduleResolution: "bundler"`, e incluir `src`. `index.html` aponta `<script type="module" src="/src/main.tsx">` e um `<div id="root">`. `App.tsx` renderiza `<h1>Analisador da Mega-Sena</h1>`. `main.tsx` monta o App no `#root`.

- [ ] **Step 6: Adicionar `.gitignore`**

Conteúdo:
```
node_modules
dist
```

- [ ] **Step 7: Verificar build e caminhos relativos**

Run:
```bash
npm run build
```
Expected: gera `dist/index.html`. Abrir o arquivo e confirmar que não há `src="/assets/...` absoluto — com singlefile, JS/CSS ficam inline e não há `<script src>` externo.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS com build single-file"
```

---

### Task 2: Tipos, parser e base de dados embutida

**Files:**
- Create: `src/lib/types.ts`, `src/lib/parse.ts`, `scripts/fetch-mega.mjs`, `src/lib/__tests__/parse.test.ts`
- Generated: `src/data/mega-sena.json`

**Interfaces:**
- Consumes: nada.
- Produces:
  - `Draw = { concurso: number; data: string; dezenas: number[] }`
  - `RawMegaData = { modalidade: string; atualizadoEm: string; ultimoConcurso: number; totalConcursos: number; concursos: Array<[number, string, number[]]> }`
  - `parseMegaData(raw: RawMegaData): Draw[]`
  - `isValidDraw(d: Draw): boolean`

- [ ] **Step 1: Criar `scripts/fetch-mega.mjs`**

O script baixa `https://valorfinal.com.br/data/megasena-historico.json` via `fetch` (Node 18+), valida que `raw.concursos` é array e que cada item tem 3 posições, e grava o JSON cru em `src/data/mega-sena.json` com `JSON.stringify(raw)`. Cria a pasta `src/data` se não existir.
Run:
```bash
npm run fetch-data
```
Expected: cria `src/data/mega-sena.json` (~120 KB) com `totalConcursos: 3096`.

- [ ] **Step 2: Escrever os testes que falham**

`src/lib/__tests__/parse.test.ts`:
```ts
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
    const draws = parseMegaData({ modalidade: 'x', atualizadoEm: '', ultimoConcurso: 1, totalConcursos: 1, concursos: [[1, '1996-03-11', ['4', '5', '30', '33', '41', '52'] as any]] });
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
```

- [ ] **Step 3: Rodar e ver falhar**

Run: `npm run test -- src/lib/__tests__/parse.test.ts`
Expected: FAIL porque `../parse` não existe.

- [ ] **Step 4: Implementar `types.ts` e `parse.ts`**

`types.ts`: exportar `Draw` e `RawMegaData` (tipos acima).
`parse.ts`: `isValidDraw` retorna `true` se `dezenas.length === 6`, todas inteiras, `1 <= d <= 60`, sem duplicatas. `parseMegaData` mapeia `raw.concursos` para `Draw` coagindo `Number(d)` em cada dezena, valida cada item e lança `Error` com o número do concurso se inválido.

- [ ] **Step 5: Rodar e ver passar**

Run: `npm run test -- src/lib/__tests__/parse.test.ts`
Expected: PASS (5 testes).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: tipos, parser e base histórica embutida"
```

---

### Task 3: Estatísticas de frequência e atraso

**Files:**
- Create: `src/lib/stats.ts`, `src/lib/__tests__/stats-freq.test.ts`
- Modify: `src/lib/stats.ts` (arquivo cresce nas próximas tarefas)

**Interfaces:**
- Consumes: `Draw` de `types.ts`.
- Produces:
  - `frequency(draws: Draw[]): number[]` — array de tamanho 61; índice `d` (1..60) = ocorrências; índice 0 não usado.
  - `frequencyInWindow(draws: Draw[], windowSize: number): number[]` — mesma forma, usando os últimos `windowSize` concursos.
  - `hotCold(draws: Draw[]): { hot: number[]; cold: number[] }` — dezenas ordenadas por frequência desc/asc (empate: menor dezena primeiro).
  - `DelayInfo = { dezena: number; current: number; max: number; average: number }`
  - `delay(draws: Draw[]): DelayInfo[]` — 60 itens, `dezena` de 1..60 ascendente.

**Semântica de `delay` (fixa para os testes):** para cada dezena, considere os gaps (quantidade de concursos sem sair) no intervalo inteiro, incluindo antes da 1ª aparição e depois da última. `current` = `draws.length - 1 - lastIndex` (ou `draws.length` se nunca saiu). `max` = maior gap. `average` = média dos gaps (se nunca saiu, `draws.length`). Com `draws = []`, tudo `0`.

- [ ] **Step 1: Escrever os testes que falham**

`src/lib/__tests__/stats-freq.test.ts`:
```ts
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
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm run test -- src/lib/__tests__/stats-freq.test.ts`
Expected: FAIL (`../stats` inexistente).

- [ ] **Step 3: Implementar as funções em `src/lib/stats.ts`**

Implementar conforme as assinaturas e a semântica de `delay` acima. `frequencyInWindow` usa `draws.slice(-windowSize)` (tratando `windowSize <= 0` como janela vazia). `hotCold` considera apenas dezenas 1..60 e, no empate, menor dezena primeiro.

- [ ] **Step 4: Rodar e ver passar**

Run: `npm run test -- src/lib/__tests__/stats-freq.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: estatísticas de frequência e atraso"
```

---

### Task 4: Estatísticas estruturais

**Files:**
- Create: `src/lib/__tests__/stats-structure.test.ts`
- Modify: `src/lib/stats.ts`

**Interfaces:**
- Consumes: `Draw`.
- Produces (todas em `stats.ts`):
  - `drawSum(dezenas: number[]): number`
  - `sumStats(draws: Draw[]): { mean: number; min: number; max: number; histogram: number[] }` — `histogram` indexado pela soma (tamanho 361; índice 0..5 zerados); com `draws = []` → `mean: 0, min: 0, max: 0, histogram` de 361 zeros.
  - `oddCount(dezenas: number[]): number`
  - `oddEvenDistribution(draws: Draw[]): number[]` — tamanho 7; índice `k` = nº de concursos com `k` ímpares.
  - `lowHighDistribution(draws: Draw[]): number[]` — tamanho 7; baixa = `<= 30`.
  - `decadeOf(n: number): number` — `0..5` para `1–10 … 51–60`.
  - `decadeOccurrences(draws: Draw[]): number[]` — tamanho 6; total de dezenas por década.
  - `decadeSpreadDistribution(draws: Draw[]): number[]` — tamanho 7; índice `k` = nº de concursos que cobrem `k` décadas distintas.
  - `finalDigitDistribution(draws: Draw[]): number[]` — tamanho 10.
  - `isPrime(n: number): boolean`, `isFibonacci(n: number): boolean`
  - `specialCounts(draws: Draw[]): { primes: number; multiples3: number; multiples5: number; fibonacci: number }`
  - `consecutivePairsCount(dezenas: number[]): number`
  - `consecutiveDistribution(draws: Draw[]): number[]` — tamanho 6; índice `k` = nº de concursos com `k` pares consecutivos.

- [ ] **Step 1: Escrever os testes que falham**

`src/lib/__tests__/stats-structure.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import * as s from '../stats';
import type { Draw } from '../types';

const draw: Draw = { concurso: 1, data: '1996-03-11', dezenas: [4, 5, 30, 33, 41, 52] };

describe('estrutura', () => {
  it('soma', () => expect(s.drawSum(draw.dezenas)).toBe(165));
  it('sumStats de 1 concurso', () => {
    const st = s.sumStats([draw]);
    expect(st.mean).toBe(165);
    expect(st.min).toBe(165);
    expect(st.max).toBe(165);
    expect(st.histogram[165]).toBe(1);
  });
  it('sumStats vazio não gera NaN', () => {
    const st = s.sumStats([]);
    expect(st.mean).toBe(0);
    expect(st.histogram).toHaveLength(361);
  });
  it('ímpares', () => {
    expect(s.oddCount(draw.dezenas)).toBe(3);
    expect(s.oddEvenDistribution([draw])[3]).toBe(1);
  });
  it('baixas/altas', () => expect(s.lowHighDistribution([draw])[3]).toBe(1));
  it('décadas', () => {
    expect(s.decadeOf(10)).toBe(0);
    expect(s.decadeOf(11)).toBe(1);
    expect(s.decadeOf(60)).toBe(5);
    expect(s.decadeSpreadDistribution([draw])[5]).toBe(1); // 0,2,3,4,5
    expect(s.decadeOccurrences([draw])).toEqual([2, 0, 1, 1, 1, 1]);
  });
  it('dígito final', () => {
    const f = s.finalDigitDistribution([draw]);
    expect(f[4]).toBe(1);
    expect(f[5]).toBe(1);
    expect(f[0]).toBe(1);
  });
  it('primos/fibonacci', () => {
    expect(s.isPrime(41)).toBe(true);
    expect(s.isPrime(1)).toBe(false);
    expect(s.isFibonacci(5)).toBe(true);
    expect(s.isFibonacci(6)).toBe(false);
    expect(s.specialCounts([draw]).primes).toBe(2); // 5 e 41
  });
  it('consecutivos', () => {
    expect(s.consecutivePairsCount([4, 5, 30, 33, 41, 52])).toBe(1);
    expect(s.consecutiveDistribution([draw])[1]).toBe(1);
  });
});

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm run test -- src/lib/__tests__/stats-structure.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar em `src/lib/stats.ts`**

`isPrime`: primos > 1 (testar divisores até √n). `isFibonacci`: pertence a 1,2,3,5,8,13,21,34,55 (dentro de 1..60). `finalDigitDistribution`: `n % 10`. `sumStats`: se vazio, retorna zeros; senão média/min/max e histograma de 361 posições.

- [ ] **Step 4: Rodar e ver passar**

Run: `npm run test -- src/lib/__tests__/stats-structure.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: estatísticas estruturais dos sorteios"
```

---

### Task 5: Relações entre sorteios e checagem "já saiu"

**Files:**
- Create: `src/lib/__tests__/stats-relations.test.ts`
- Modify: `src/lib/stats.ts`

**Interfaces:**
- Consumes: `Draw`.
- Produces (em `stats.ts`):
  - `repeatsFromPrevious(draws: Draw[]): number[]` — tamanho 7; índice `k` = nº de concursos (a partir do 2º) com `k` dezenas repetidas do anterior. Com `draws.length <= 1`, retorna `[0,0,0,0,0,0,0]`.
  - `pairKey(a: number, b: number): string` — `"menor-maior"`.
  - `pairCooccurrence(draws: Draw[]): Map<string, number>`
  - `topPairs(draws: Draw[], limit: number): Array<{ a: number; b: number; count: number }>` — ordena por `count` desc, desempate por `a` e `b` asc.
  - `findExactDraw(draws: Draw[], dezenas: number[]): Draw | null` — igualdade de conjunto (ordena antes de comparar).
  - `findContainedDraws(draws: Draw[], dezenas: number[]): Draw[]` — concursos cujo conjunto é subconjunto de `dezenas`.

- [ ] **Step 1: Escrever os testes que falham**

`src/lib/__tests__/stats-relations.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { repeatsFromPrevious, pairCooccurrence, topPairs, findExactDraw, findContainedDraws } from '../stats';
import type { Draw } from '../types';

const d = (concurso: number, dezenas: number[]): Draw => ({ concurso, data: '2000-01-01', dezenas });

describe('repetições', () => {
  it('conta repetidas do concurso anterior', () => {
    const draws = [d(1, [1, 2, 3, 4, 5, 6]), d(2, [1, 2, 7, 8, 9, 10]), d(3, [7, 8, 9, 10, 11, 12])];
    const r = repeatsFromPrevious(draws);
    expect(r[2]).toBe(1); // 1 concurso (o 2º) repetiu 2 dezenas (1 e 2)
    expect(r[4]).toBe(1); // 1 concurso (o 3º) repetiu 4 dezenas (7, 8, 9, 10)
  });
  it('não quebra com 1 concurso', () => {
    expect(repeatsFromPrevious([d(1, [1, 2, 3, 4, 5, 6])])).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(repeatsFromPrevious([])).toEqual([0, 0, 0, 0, 0, 0, 0]);
  });
});

describe('pares', () => {
  const draws = [d(1, [1, 2, 3, 4, 5, 6]), d(2, [1, 2, 10, 11, 12, 13])];
  it('conta coocorrência', () => {
    const m = pairCooccurrence(draws);
    expect(m.get('1-2')).toBe(2);
    expect(m.get('4-5')).toBe(1);
  });
  it('topPairs ordena por contagem', () => {
    const top = topPairs(draws, 3);
    expect(top[0]).toEqual({ a: 1, b: 2, count: 2 });
    expect(top).toHaveLength(3);
  });
});

describe('já saiu', () => {
  const draws = [d(1, [4, 5, 30, 33, 41, 52]), d(2, [1, 2, 3, 7, 8, 9])];
  it('encontra igualdade exata (ordem indiferente)', () => {
    expect(findExactDraw(draws, [52, 41, 33, 30, 5, 4])?.concurso).toBe(1);
    expect(findExactDraw(draws, [1, 2, 3, 4, 5, 6])).toBeNull();
  });
  it('encontra concurso contido em jogo de 7 dezenas', () => {
    const found = findContainedDraws(draws, [4, 5, 30, 33, 41, 52, 60]);
    expect(found.map((x) => x.concurso)).toContain(1);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm run test -- src/lib/__tests__/stats-relations.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar em `src/lib/stats.ts`**

`pairCooccurrence`: para cada concurso, para cada par `a<b`, incrementa `pairKey(a,b)`. `findContainedDraws`: converter `dezenas` em `Set`; retornar concursos cujas 6 dezenas estão todas no set.

- [ ] **Step 4: Rodar e ver passar**

Run: `npm run test -- src/lib/__tests__/stats-relations.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: relações entre sorteios e checagem já saiu"
```

---

### Task 6: Gerador — alvos e método equilibrado

**Files:**
- Create: `src/lib/generator.ts`, `src/lib/__tests__/generator-core.test.ts`

**Interfaces:**
- Consumes: `Draw`, `frequency`, `delay` de `stats.ts`.
- Produces:
  - `Method = 'equilibrado' | 'quentes' | 'frios' | 'menos-populares' | 'aleatorio'`
  - `GenerateOptions = { draws: Draw[]; method: Method; count: number; numbersPerGame: number; fixed?: number[]; excluded?: number[]; random?: () => number }`
  - `NumberReason = { dezena: number; reason: string }`
  - `GeneratedGame = { dezenas: number[]; detail: NumberReason[] }`
  - `sumBand(n: number): { mean: number; min: number; max: number }`
  - `targetBalance(n: number): { odd: number; low: number }`
  - `generateGames(opts: GenerateOptions): GeneratedGame[]`

**Regras de validação (`generateGames` lança `Error` com mensagem clara se):** `numbersPerGame < 6 || > 15`; `count < 1`; `fixed` e `excluded` se sobrepõem; `fixed.length > numbersPerGame`; dezenas disponíveis (`60 − excluded.length`) `< numbersPerGame`; algum número de `fixed`/`excluded` fora de 1..60.

- [ ] **Step 1: Escrever os testes que falham**

`src/lib/__tests__/generator-core.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { sumBand, targetBalance, generateGames } from '../generator';
import type { Draw } from '../types';

const seed = () => { let s = 42; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; };
const draws: Draw[] = Array.from({ length: 100 }, (_, i) => ({ concurso: i + 1, data: '2000-01-01', dezenas: [(i % 60) + 1, ((i + 10) % 60) + 1, ((i + 20) % 60) + 1, ((i + 30) % 60) + 1, ((i + 40) % 60) + 1, ((i + 50) % 60) + 1] }));

describe('alvos', () => {
  it('sumBand(6)', () => {
    const b = sumBand(6);
    expect(b.mean).toBe(183);
    expect(b.min).toBeGreaterThan(140);
    expect(b.min).toBeLessThan(143);
    expect(b.max).toBeGreaterThan(223);
    expect(b.max).toBeLessThan(226);
  });
  it('targetBalance(6) e (15)', () => {
    expect(targetBalance(6)).toEqual({ odd: 3, low: 3 });
    const t = targetBalance(15);
    expect(t.odd + t.low).toBeGreaterThan(0);
  });
});

describe('generateGames (equilibrado)', () => {
  it('respeita quantidade, tamanho, faixa e unicidade', () => {
    const games = generateGames({ draws, method: 'equilibrado', count: 5, numbersPerGame: 6, random: seed() });
    expect(games).toHaveLength(5);
    for (const g of games) {
      expect(g.dezenas).toHaveLength(6);
      expect(new Set(g.dezenas).size).toBe(6);
      for (const n of g.dezenas) expect(n >= 1 && n <= 60).toBe(true);
      expect(g.detail).toHaveLength(6);
    }
    const keys = new Set(games.map((g) => [...g.dezenas].sort((a, b) => a - b).join(',')));
    expect(keys.size).toBe(5);
  });
  it('inclui fixed e exclui excluded', () => {
    const games = generateGames({ draws, method: 'equilibrado', count: 3, numbersPerGame: 8, fixed: [1, 2], excluded: [60], random: seed() });
    for (const g of games) {
      expect(g.dezenas).toContain(1);
      expect(g.dezenas).toContain(2);
      expect(g.dezenas).not.toContain(60);
    }
  });
  it('lança em configurações impossíveis', () => {
    expect(() => generateGames({ draws, method: 'equilibrado', count: 1, numbersPerGame: 5 })).toThrow();
    expect(() => generateGames({ draws, method: 'equilibrado', count: 1, numbersPerGame: 6, fixed: [1], excluded: [1] })).toThrow();
    expect(() => generateGames({ draws, method: 'equilibrado', count: 1, numbersPerGame: 6, fixed: [1, 2, 3, 4, 5, 6, 7] })).toThrow();
  });
  it('não quebra com histórico vazio', () => {
    const games = generateGames({ draws: [], method: 'equilibrado', count: 1, numbersPerGame: 6, random: seed() });
    expect(games[0].dezenas).toHaveLength(6);
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm run test -- src/lib/__tests__/generator-core.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `src/lib/generator.ts` (parte equilibrada)**

`sumBand(n)`: `mean = 30.5*n`, `sd = Math.sqrt(n*299.92*(60-n)/59)`, `min = mean - sd`, `max = mean + sd`. `targetBalance(n)`: `{ odd: Math.round(n/2), low: Math.round(n/2) }` (para 6 → 3/3).
`generateGames` para `equilibrado`: validar; montar pool (`1..60` menos `excluded`); para cada jogo, gerar candidatos aleatórios (best-of-K) respeitando `fixed`, e escolher o conjunto com melhor pontuação contra: distância da soma à faixa de `sumBand`, distância da contagem de ímpares de `targetBalance.odd`, e nº de décadas distintas (alvo `⌈n/2⌉`). Deduplicar jogos. Preencher `detail` com `reason` (por enquanto `"equilibra o jogo"` ou similar, sempre não-vazio).

- [ ] **Step 4: Rodar e ver passar**

Run: `npm run test -- src/lib/__tests__/generator-core.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: gerador de jogos com alvos e método equilibrado"
```

---

### Task 7: Gerador — demais métodos, dedupe, razões e formatação

**Files:**
- Create: `src/lib/__tests__/generator-methods.test.ts`
- Modify: `src/lib/generator.ts`

**Interfaces:**
- Consumes: `generateGames`, `sumBand`, `targetBalance`; `frequency`, `DelayInfo`, `delay`.
- Produces (em `generator.ts`):
  - `scoreNumber(dezena: number, method: Method, ctx: { freq: number[]; delay: DelayInfo[] }): number` — maior = mais desejável.
  - `generateGames` passa a suportar todos os `Method`.
  - `formatGames(games: GeneratedGame[]): string` — uma linha por jogo, dezenas com 2 dígitos separadas por espaço.

- [ ] **Step 1: Escrever os testes que falham**

`src/lib/__tests__/generator-methods.test.ts`:
```ts
import { describe, it, expect } from 'vitest';
import { scoreNumber, generateGames, formatGames } from '../generator';
import type { Draw } from '../types';

const freq = new Array(61).fill(0); freq[10] = 100; freq[40] = 1;
const delayArr = Array.from({ length: 60 }, (_, i) => ({ dezena: i + 1, current: i + 1, max: i + 1, average: i + 1 }));

describe('scoreNumber', () => {
  it('quentes prefere mais frequente', () => {
    expect(scoreNumber(10, 'quentes', { freq, delay: delayArr })).toBeGreaterThan(scoreNumber(40, 'quentes', { freq, delay: delayArr }));
  });
  it('frios prefere mais atrasado', () => {
    expect(scoreNumber(40, 'frios', { freq, delay: delayArr })).toBeGreaterThan(scoreNumber(10, 'frios', { freq, delay: delayArr }));
  });
  it('menos-populares prefere dezena alta (>31)', () => {
    expect(scoreNumber(40, 'menos-populares', { freq, delay: delayArr })).toBeGreaterThan(scoreNumber(20, 'menos-populares', { freq, delay: delayArr }));
  });
});

describe('métodos e formatação', () => {
  const draws: Draw[] = Array.from({ length: 50 }, (_, i) => ({ concurso: i + 1, data: '2000-01-01', dezenas: [(i % 60) + 1, ((i + 10) % 60) + 1, ((i + 20) % 60) + 1, ((i + 30) % 60) + 1, ((i + 40) % 60) + 1, ((i + 50) % 60) + 1] }));
  it('gera com todos os métodos', () => {
    for (const method of ['equilibrado', 'quentes', 'frios', 'menos-populares', 'aleatorio'] as const) {
      const games = generateGames({ draws, method, count: 2, numbersPerGame: 6 });
      expect(games).toHaveLength(2);
      expect(games[0].detail).toHaveLength(6);
      expect(games[0].detail.every((r) => r.reason.length > 0)).toBe(true);
    }
  });
  it('formatGames gera linhas com 2 dígitos', () => {
    const out = formatGames([{ dezenas: [1, 2, 30, 44, 55, 60], detail: [] }]);
    expect(out).toBe('01 02 30 44 55 60');
  });
});
```

- [ ] **Step 2: Rodar e ver falhar**

Run: `npm run test -- src/lib/__tests__/generator-methods.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar em `generator.ts`**

`scoreNumber`: `quentes` = `freq[d]`; `frios` = atraso `current` da dezena; `menos-populares` = bônus para `d > 31`, penalidade para `1..31`, e penalidade extra para sequências/cantos; `aleatorio` = 0 (empate → sorteio uniforme); `equilibrado` delega ao best-of-K já existente. Cada método combina `scoreNumber` com os alvos de `sumBand`/`targetBalance`/décadas ao montar o jogo. Preencher `detail.reason` conforme o método: `"quente: saiu {n}×"`, `"atrasada há {n} concursos"`, `"dezena alta: menos popular"`, `"equilibra par/ímpar"`, `"sorteio aleatório"`. `formatGames` usa `String(n).padStart(2, '0')`.

- [ ] **Step 4: Rodar e ver passar**

Run: `npm run test`
Expected: PASS em todos os arquivos.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: métodos de geração, razões e formatação"
```

---

### Task 8: Shell da UI, design tokens, navegação e aviso

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/app.css`, `src/components/StatCard.tsx`
- Modify: `src/main.tsx`, `src/App.tsx`

**Interfaces:**
- Consumes: `parseMegaData` + `src/data/mega-sena.json`; `delay` (para o card da última edição).
- Produces: `App` com abas `Visão geral | Frequência | Atraso | Estrutura | Relações | Gerador | Histórico`; cabeçalho com último concurso; rodapé com aviso de aleatoriedade e crédito dos dados. `StatCard` = `{ label: string; value: string; hint?: string }`.

- [ ] **Step 1: Criar `tokens.css` e `app.css`**

`tokens.css`: variáveis CSS de cor (fundo escuro/claro coerente), tipografia, espaçamento e raio. `app.css`: layout do header, barra de abas, conteúdo, cards e rodapé; classes reutilizáveis (`.card`, `.grid`, `.tabs`, `.tab--active`).

- [ ] **Step 2: Implementar `StatCard`**

Componente funcional que recebe `label`, `value`, `hint?` e renderiza um card.

- [ ] **Step 3: Implementar `App`**

Carregar e memoizar `parseMegaData(raw)` uma vez; guardar `activeView` em `useState`. Renderizar `<nav>` com botões de aba e a view correspondente. Cabeçalho mostra `último concurso {concurso} — {data}`. Rodapé: aviso "A Mega-Sena é aleatória; estas análises são descritivas e não aumentam a chance de acerto." + crédito "Dados: Caixa / ValorFinal (CC BY 4.0)". Views ainda podem ser placeholders `<h2>` nas Tasks 9–13.

- [ ] **Step 4: Verificar build e tipos**

Run: `npm run typecheck && npm run build`
Expected: sem erros; `dist/index.html` gerado.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: shell da UI, tokens, abas e aviso de aleatoriedade"
```

---

### Task 9: Views Visão geral e Frequência

**Files:**
- Create: `src/components/BarChartCard.tsx`, `src/components/VolanteHeatmap.tsx`, `src/views/OverviewView.tsx`, `src/views/FrequenciaView.tsx`
- Modify: `src/App.tsx` (usar as views reais)

**Interfaces:**
- Consumes: `frequency`, `frequencyInWindow`, `hotCold`, `sumStats`, `delay`, `draws`; `Draw`.
- Produces: `BarChartCard` = `{ title: string; data: Array<{ label: string; value: number }>; color?: string }`; `VolanteHeatmap` = `{ freq: number[] }` (freq tamanho 61).

- [ ] **Step 1: Implementar `BarChartCard` e `VolanteHeatmap`**

`BarChartCard` usa `BarChart` do Recharts (eixo X categórico, Y numérico, tooltip). `VolanteHeatmap` desenha a grade 6×10 (dezenas 1..60), colorindo cada célula por intensidade de `freq[d]` (maior → mais forte), exibindo o número.

- [ ] **Step 2: Implementar `OverviewView`**

Cards: total de concursos, período coberto (primeira e última data), último concurso (dezenas), soma média. Lista curta das dezenas mais e menos sorteadas. Uma amostra recente (últimos 5 concursos) em tabela simples.

- [ ] **Step 3: Implementar `FrequenciaView`**

Seletor de janela (Todos / 50 / 100 / 500). `BarChartCard` com frequência das 60 dezenas. `VolanteHeatmap`. Ranking das 10 mais e 10 menos sorteadas na janela.

- [ ] **Step 4: Verificar build e tipos**

Run: `npm run typecheck && npm run build`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: views de visão geral e frequência"
```

---

### Task 10: View Atraso

**Files:**
- Create: `src/components/DataTable.tsx`, `src/views/AtrasoView.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `delay(draws): DelayInfo[]`.
- Produces: `DataTable` = `{ columns: Array<{ key: string; label: string; numeric?: boolean }>; rows: Array<Record<string, string | number>>; initialSortKey?: string }` (ordenação clicável no cabeçalho).

- [ ] **Step 1: Implementar `DataTable` genérico**

Cabeçalho clicável ordena asc/desc; colunas com `numeric` alinham à direita.

- [ ] **Step 2: Implementar `AtrasoView`**

`BarChartCard` com atraso atual por dezena (ou top atrasadas) e `DataTable` com colunas `Dezena | Atraso atual | Maior atraso | Atraso médio`, ordenável.

- [ ] **Step 3: Verificar build e tipos**

Run: `npm run typecheck && npm run build`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: view de atraso com tabela ordenável"
```

---

### Task 11: View Estrutura

**Files:**
- Create: `src/views/EstruturaView.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `sumStats`, `oddEvenDistribution`, `lowHighDistribution`, `decadeOccurrences`, `decadeSpreadDistribution`, `finalDigitDistribution`, `specialCounts`, `consecutiveDistribution`.
- Produces: view com gráficos de barra dos dados acima.

- [ ] **Step 1: Implementar `EstruturaView`**

Seções em cards: soma (histograma com faixa comum destacada), pares/ímpares (0–6), baixas/altas, ocorrência por década, dispersão por décadas, dígito final (0–9), especiais (primos/múltiplos/Fibonacci, via `StatCard`s), consecutivos (0–5). Cada seção usa `BarChartCard` com dados derivados.

- [ ] **Step 2: Verificar build e tipos**

Run: `npm run typecheck && npm run build`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: view de estrutura dos jogos"
```

---

### Task 12: Views Relações e Histórico

**Files:**
- Create: `src/views/RelacoesView.tsx`, `src/views/HistoricoView.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `repeatsFromPrevious`, `topPairs`, `pairCooccurrence`, `Draw`.
- Produces: `RelacoesView` (gráfico de repetições 0–6 e lista dos top pares); `HistoricoView` (tabela de todos os concursos com busca por número e ordenação por concurso/data, via `DataTable` ou tabela própria).

- [ ] **Step 1: Implementar `RelacoesView`**

`BarChartCard` com distribuição de repetições do concurso anterior (índice 0–6). Lista/tabela dos top 20 pares de dezenas que mais saem juntos (de `topPairs`). Opcional: um `VolanteHeatmap`-like ou matriz simplificada de coocorrência.

- [ ] **Step 2: Implementar `HistoricoView`**

Campo de busca por número do concurso; tabela (concurso, data, dezenas) ordenável, mais recente primeiro por padrão.

- [ ] **Step 3: Verificar build e tipos**

Run: `npm run typecheck && npm run build`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: views de relações e histórico"
```

---

### Task 13: View Gerador

**Files:**
- Create: `src/views/GeradorView.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `generateGames`, `formatGames`, `findExactDraw`, `findContainedDraws`, `Draw`.
- Produces: formulário com `method` (select), `count` (1–50), `numbersPerGame` (6–15), campos de fixar/excluir (texto separado por vírgula, parseado para `number[]`); botão "Gerar"; cards de resultado com dezenas e razão de cada número; checagem "já saiu" por jogo; botão "Copiar" usando `navigator.clipboard.writeText(formatGames(...))` com fallback de seleção de texto.

- [ ] **Step 1: Implementar o formulário e a geração**

Ler os campos, converter listas (`"1, 2, 30"` → `[1,2,30]`) ignorando vazios; chamar `generateGames`; capturar `Error` de validação e exibir mensagem amigável. Estado com `useState`.

- [ ] **Step 2: Implementar a exibição dos jogos**

Para cada jogo: dezenas em destaque (bolinhas), lista de `detail` com `dezena` + `reason`. Mostrar resultado de `findExactDraw` (se 6 dezenas) ou `findContainedDraws` (se >6) como "Esse jogo já saiu no concurso X" ou "Nenhum concurso está contido neste jogo".

- [ ] **Step 3: Implementar copiar/exportar**

Botão "Copiar jogos" usa `formatGames` + clipboard (com fallback de `<textarea>` selecionável, importante para `file://`).

- [ ] **Step 4: Verificar build e tipos**

Run: `npm run typecheck && npm run build`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: view do gerador com razões, já saiu e cópia"
```

---

### Task 14: README, atribuição e verificação final `file://`

**Files:**
- Create: `README.md`
- Modify: `src/App.tsx` (se faltar crédito/aviso)

**Interfaces:**
- Consumes: tudo.
- Produces: documentação e build final verificável.

- [ ] **Step 1: Escrever o `README.md`**

Incluir: o que é; aviso de aleatoriedade; como rodar (`npm install`, `npm run dev`); como buildar (`npm run build`) e abrir `dist/index.html` por duplo-clique; como atualizar os dados (`npm run fetch-data`); como rodar testes (`npm run test`); estrutura de pastas; e **atribuição** obrigatória: "Dados históricos: Caixa Econômica Federal; dataset consolidado por ValorFinal (valorfinal.com.br), licença CC BY 4.0."; deploy opcional (GitHub Pages) mencionado como opção.

- [ ] **Step 2: Verificação final de tipos e testes**

Run: `npm run typecheck && npm run test && npm run build`
Expected: tudo PASS; `dist/index.html` gerado.

- [ ] **Step 3: Verificar `file://`**

Abrir `dist/index.html` por duplo-clique (script `Start-Process dist\index.html` no Windows). Confirmar que: o app carrega, as abas funcionam, as análises aparecem e o gerador gera jogos — sem chamadas de rede no DevTools (aba Network vazia ao navegar). Se o navegador bloquear módulos externos, confirmar que o singlefile inlined tudo (sem `<script src>`).

- [ ] **Step 4: Commit final**

```bash
git add -A
git commit -m "docs: README, atribuição e verificação do build local"
```

---

## Notas de execução

- O repo Git já deve existir (Task 1 faz `git init`); o usuário fará o push depois.
- Se `vite-plugin-singlefile` não suportar a versão do Vite instalada, fixar `vite@6` e refazer o Step de build; o requisito é que o `dist/index.html` abra sem servidor.
- `recharts` deve ser importado normalmente (bundle local); nunca via CDN.
- Não adicionar nenhuma chamada de rede em `src/`.
