# Analisador da Mega-Sena

App **100% local** para explorar todo o histórico da Mega-Sena e montar jogos com critérios
explicados. Roda no navegador, sem servidor, sem API e sem chamadas de rede em runtime — o build é
um único arquivo HTML com os dados, as fontes e o código embutidos.

> **A Mega-Sena é aleatória.** As análises deste app são descritivas: mostram o que aconteceu no
> passado e **não aumentam a chance de acerto**. Toda combinação de 6 dezenas tem a mesma
> probabilidade em qualquer sorteio. Jogue com responsabilidade.

## O que tem dentro

- **Visão geral** — total de concursos, período coberto, último sorteio, soma média, dezenas mais e
  menos sorteadas e os 5 concursos mais recentes.
- **Frequência** — quantas vezes cada dezena saiu, com janelas de 50, 100 e 500 concursos, gráfico
  de barras e mapa de calor do volante 6×10.
- **Atraso** — há quanto tempo cada dezena não sai, atraso médio e recorde histórico, com tabela
  ordenável.
- **Estrutura** — soma, ímpares/pares, baixas/altas, décadas, dígito final, primos/múltiplos/
  Fibonacci e pares consecutivos.
- **Relações** — repetição em relação ao concurso anterior e os pares de dezenas que mais saíram
  juntos.
- **Gerador** — de 6 a 15 dezenas, de 1 a 50 jogos, com métodos equilibrado, quentes, atrasadas,
  menos populares e aleatório; fixar/excluir dezenas; razão de cada número; checagem de "já saiu"
  e cópia dos jogos.
- **Histórico** — todos os concursos, com busca por número e ordenação.

## Requisitos

- Node.js 20 ou superior (para desenvolvimento e build)

## Como rodar em desenvolvimento

```bash
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente `http://localhost:5173`).

## Como gerar o arquivo final

```bash
npm run build
```

O build gera **`dist/index.html`** — um único arquivo autossuficiente. Basta **dar duplo-clique**
nele para abrir no navegador, mesmo offline e mesmo por `file://`. Não precisa de servidor.

## Como atualizar os dados

```bash
npm run fetch-data
```

O script `scripts/fetch-mega.mjs` baixa o histórico consolidado e regrava
`src/data/mega-sena.json`. Depois disso, rode `npm run build` de novo. Este é o **único** ponto do
projeto que acessa a rede, e ele só roda quando você pede.

## Testes

```bash
npm run test        # executa a suíte uma vez
npm run test:watch  # modo observação
npm run typecheck   # checagem de tipos
```

As funções de análise e geração em `src/lib/` são cobertas por testes (Vitest).

## Estrutura de pastas

```
src/
  App.tsx              # shell, abas e rodapé de aviso
  components/          # StatCard, BarChartCard, VolanteHeatmap, DataTable
  data/mega-sena.json  # base histórica embutida
  lib/                 # parse, estatísticas e gerador (+ testes)
  styles/              # tokens de design e CSS do app
  views/               # uma view por aba
scripts/fetch-mega.mjs # atualização da base (único acesso à rede)
docs/                  # design e plano do projeto
```

## Dados e atribuição

- **Dados históricos:** Caixa Econômica Federal.
- **Dataset consolidado por:** [ValorFinal](https://valorfinal.com.br/) (valorfinal.com.br),
  licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

A atribuição acima é obrigatória ao redistribuir o projeto ou o dataset. O app também exibe o
crédito no rodapé.

Detalhe histórico: a Mega da Virada de 2025 foi adiada e apurada em **01/01/2026** (primeiro
adiamento da história). O app reconhece essa edição especial mesmo fora de 31/12.

## Publicação (GitHub Pages)

O app também está publicado em
**[victorh-pereira.github.io/analisador-mega-sena](https://victorh-pereira.github.io/analisador-mega-sena/)**.
O deploy é automático: a cada push na `main`, a GitHub Action em
`.github/workflows/deploy.yml` roda os testes, gera o build e publica o `dist/`.

Como o build é um único `dist/index.html`, ele continua funcionando por duplo-clique (`file://`)
sem depender do Pages ou de qualquer servidor.

## Licença

- **Código:** [MIT](LICENSE) © 2026 Victor Hugo Pereira — use, modifique e redistribua mantendo o
  aviso de copyright, sem garantia.
- **Dados históricos:** o dataset permanece sob **CC BY 4.0** (Caixa / ValorFinal), com a atribuição
  descrita acima. A licença MIT **não** substitui nem se aplica aos dados.

