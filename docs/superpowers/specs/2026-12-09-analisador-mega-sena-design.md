# Analisador da Mega-Sena — Design

Data: 2026-12-09
Status: proposta para aprovação

## Contexto e intenção

Ferramenta pessoal, 100% local, para explorar o histórico completo da Mega-Sena e,
a partir daí, gerar jogos com um "norte" — não para "ganhar mais", mas para escolher
números de forma consciente, entender os padrões dos sorteios e evitar combinações
populares.

Nasceu da Mega da Virada, mas deve servir para qualquer concurso. O usuário vai
subir o projeto para o próprio git, então o código e os dados precisam ser limpos,
versionáveis e fáceis de rodar.

**Honestidade estatística (regra do projeto):** cada combinação tem a mesma chance,
e sorteios passados não preveem os próximos. Toda análise aqui é **descritiva**, não
preditiva. O único efeito real de "método" é escolher jogos menos populares — isso
não aumenta a chance de acertar, mas se acertar o prêmio é dividido com menos gente.
O app deve deixar isso explícito em algum lugar visível.

## Objetivos

- Analisar **todo** o histórico da Mega-Sena (todas as edições, incluindo a Mega da
  Virada) de forma rica e visual.
- Gerar jogos com métodos explícitos e explicar o porquê de cada número.
- Rodar 100% offline, abrindo a partir dos arquivos locais.
- Base de código organizada, tipada e testável para ir ao git.

## Não-objetivos

- Prever resultados ou prometer melhora de chance.
- Backend, contas, multiusuário, banco de dados, qualquer chamada de rede em runtime.
- Integração com compra de apostas / dinheiro real.
- App mobile nativo.

## Anti-objetivos (o que faria o projeto falhar mesmo funcionando)

- Sugerir, por texto ou UI, que existe uma estratégia que vence a aleatoriedade.
- Números sem explicação ("confia").
- App que quebra ou fica lento com o histórico completo (milhares de concursos).
- Dados desatualizáveis apenas reescrevendo o JSON na mão.

## Restrições

- Stack: React + Vite + TypeScript (caminho escolhido pelo usuário).
- 100% local: dados embutidos no repositório; nenhuma dependência de internet em runtime.
- Idioma da interface: português (Brasil).
- Vai para o git do usuário.

## Abordagens consideradas

1. **Site estático sem build (HTML + JS puro)** — abre com duplo-clique, zero
   instalação; gráficos feitos à mão. Descartado: trabalhoso demais para "máximo de
   análise" e difícil de evoluir.
2. **React + Vite + TypeScript** *(escolhido)* — dashboard rico, várias telas,
   lib de gráficos, testável e fácil de estender. Requer Node/npm (o usuário tem
   Node 24, npm 11, git). Escolhido justamente por aguentar muitas análises sem
   virar bagunça.

## Escopo funcional

A UI é um dashboard com navegação por seções. Um aviso curto de "aleatoriedade" fica
fixo (rodapé ou header).

### 1. Visão geral
- Total de concursos, período coberto, última edição (número + data + dezenas).
- Destaque das edições da Mega da Virada.
- Cards-resumo com os principais achados.

### 2. Frequência
- Contagem de cada dezena (1–60), ranking das mais e menos sorteadas.
- Heatmap do volante (grade 6×10) colorido por frequência.
- Frequência em janela móvel (ex.: últimos 50/100/500 concursos) para ver tendência.

### 3. Atraso
- Atraso atual de cada dezena (quantos concursos sem sair).
- Maior atraso histórico e atraso médio de cada dezena.
- Tabela ordenável.

### 4. Estrutura dos jogos
- Soma das 6 dezenas: histograma, média e faixa mais comum.
- Pares vs. ímpares: distribuição (0–6 ímpares), divisão mais comum.
- Baixas (1–30) vs. altas (31–60).
- Distribuição por faixa do volante (1–10, 11–20, …, 51–60).
- Dezenas primas, múltiplos e Fibonacci (curiosidade popular).
- Dezenas consecutivas (quantos pares consecutivos por sorteio).
- Dígito final (unidade 0–9).

### 5. Relações entre sorteios
- Quantas dezenas repetem do concurso anterior (distribuição).
- Pares de dezenas que mais saem juntos (top pares + matriz de coocorrência).

### 6. Gerador de jogos
- Métodos selecionáveis:
  - **Equilibrado** — pares/ímpares e baixas/altas balanceados, soma na faixa
    central, dezenas espalhadas pelas faixas.
  - **Quentes** — prioriza as mais frequentes.
  - **Frios / atrasados** — prioriza as que mais tempo estão sem sair.
  - **Menos populares** — evita padrões populares (datas 1–31, sequências,
    concentração, cantos/bordas do volante) para reduzir rateio.
  - **Aleatório puro** — referência/honestidade.
- Quantidade de jogos (ex.: 1–50).
- Dezenas por jogo (6 a 15, já que a Mega permite apostar com mais dezenas).
- Fixar e excluir dezenas específicas ("meus números").
- Não repetir jogos já gerados na mesma sessão.
- Cada jogo mostra a **razão** de cada número (ex.: "quente: saiu 312×", "atrasada
  há 47 concursos", "preenche faixa 21–30").
- Checagem divertida: "esse jogo já saiu em algum concurso?". Para jogos de 6
  dezenas, é a igualdade exata com algum concurso; para 7–15 dezenas, é se algum
  concurso histórico está **contido** no jogo gerado ("teria acertado a sena").
- Exportar/copiar os jogos gerados (texto simples).

**Regras de dimensionamento para N dezenas (7–15):** os métodos são definidos por
**alvo + pontuação**, não por regras rígidas:
- Pares/ímpares e baixas (1–30)/altas (31–60): o mais próximo possível de 50/50 para
  o N escolhido.
- Soma: faixa central = média ± 1 desvio-padrão do sorteio de N dezenas sem reposição
  de {1..60}. Média = 30,5·N; desvio = √(N · 299,92 · (60−N)/59). Para N=6 isso dá
  ~142–224, coerente com o histórico.
- Faixas do volante: buscar pelo menos ⌈N/2⌉ faixas representadas, sem concentrar
  demais em uma só.
- As regras acima são alvos de pontuação para escolher os números, não filtros que
  possam inviabilizar a geração.

### 7. Histórico
- Tabela de todos os concursos, com filtro/ordenação por número e data.

## Arquitetura e stack

- **Vite + React + TypeScript.**
- **Recharts** para os gráficos (React-friendly), ou SVG puro onde fizer sentido.
- **CSS com design tokens** (variáveis CSS), sem framework pesado — visual próprio.
- Estado com hooks do React; sem lib de estado global (o app é local e simples).
- Lógica estatística em funções puras isoladas, cobertas por testes.
- Sem backend. Build gera estático em `dist/`.
- **Compatível com `file://`:** o build precisa abrir com duplo-clique no
  `dist/index.html`, sem servidor. Para isso: `base: './'` no Vite, histórico
  importado como módulo (nunca `fetch()` em runtime), navegação por abas/âncoras
  (sem `BrowserRouter`). `npm run dev` continua servindo para desenvolvimento.

### Estrutura de pastas (proposta)

```
.
├─ index.html
├─ package.json
├─ vite.config.ts
├─ tsconfig.json
├─ src/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ data/mega-sena.json        # histórico embutido
│  ├─ lib/
│  │  ├─ parse.ts                # carregar/normalizar dados
│  │  ├─ stats.ts                # frequência, atraso, somas, etc.
│  │  └─ generator.ts            # métodos de geração
│  ├─ components/                # gráficos, cards, tabelas, volante
│  ├─ views/                     # uma view por seção de análise
│  └─ styles/
├─ scripts/fetch-mega.mjs        # atualização da base (manual)
└─ docs/superpowers/specs/
```

## Dados e atualização

- O histórico completo fica embutido em `src/data/mega-sena.json` (concurso, data,
  6 dezenas e, se disponível, informações de prêmio/ganhadores).
- O app **nunca** acessa a rede.
- `scripts/fetch-mega.mjs` (Node) busca/atualiza o histórico a partir de uma fonte
  pública (API da Caixa ou base comunitária consolidada — escolhida na implementação)
  e regrava o JSON. É rodado manualmente pelo usuário quando quiser atualizar.
- O README documenta como atualizar a base.

## Testes

- Testes unitários (Vitest) para as funções puras de estatística e de geração:
  contagem, atraso, soma, pares/ímpares, repetição, e regras de cada método.
- Teste de sanidade dos dados: 6 dezenas por concurso, entre 1 e 60, sem repetição
  dentro do mesmo sorteio.

## Decisões tomadas (podem ser contestadas)

- React + Vite + TypeScript (escolha do usuário).
- Recharts para gráficos.
- CSS próprio com tokens (sem Tailwind) para visual sob medida.
- Dados como JSON embutido + script de atualização manual.
- Interface em pt-BR.
- Testes só das funções puras (UI não testada automatizada nesta fase).

## Decisões tomadas no builder check

Três pontos levantados pelo revisor, resolvidos aqui (o usuário pode contestar):

1. **"Local" = abre com duplo-clique.** O build é compatível com `file://` (sem
   servidor exigido); `npm run dev` só para desenvolvimento. Garante o espírito de
   "abre e usa" sem instalar nada além de Node para buildar.
2. **Gerador escala por alvo + pontuação** para N=7–15, com as fórmulas da seção
   do gerador — em vez de estender regras rígidas pensadas para 6 dezenas.
3. **"Já saiu?"** usa igualdade exata para 6 dezenas e continência (concurso ⊆ jogo)
   para 7–15.

## O que fica para o construtor decidir

- Fonte pública concreta para o histórico e formato exato do JSON.
- Biblioteca de gráficos final (Recharts vs. SVG puro).
- Detalhes visuais (paleta, tipografia, layout).
- Estratégia de deploy opcional (ex.: GitHub Pages), sem afetar o uso local.
