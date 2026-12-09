import { useMemo } from 'react';
import BarChartCard from '../components/BarChartCard';
import StatCard from '../components/StatCard';
import {
  consecutiveDistribution,
  decadeOccurrences,
  decadeSpreadDistribution,
  finalDigitDistribution,
  lowHighDistribution,
  oddEvenDistribution,
  specialCounts,
  sumStats,
} from '../lib/stats';
import type { Draw } from '../lib/types';

interface ViewProps {
  draws: Draw[];
}

function indexed(values: number[], label: (index: number) => string) {
  return values.map((value, index) => ({ label: label(index), value }));
}

export default function EstruturaView({ draws }: ViewProps) {
  const data = useMemo(() => {
    const sums = sumStats(draws);
    const totalDezenas = draws.length * 6;
    return {
      sums,
      oddEven: oddEvenDistribution(draws),
      lowHigh: lowHighDistribution(draws),
      decades: decadeOccurrences(draws),
      spread: decadeSpreadDistribution(draws),
      finals: finalDigitDistribution(draws),
      special: specialCounts(draws),
      consecutive: consecutiveDistribution(draws),
      totalDezenas,
    };
  }, [draws]);

  const sumBins = useMemo(() => {
    const bins: Array<{ label: string; value: number }> = [];
    for (let start = 20; start <= 340; start += 10) {
      let count = 0;
      for (let sum = start; sum < start + 10; sum++) count += data.sums.histogram[sum] ?? 0;
      bins.push({ label: `${start}`, value: count });
    }
    return bins;
  }, [data.sums]);

  const decadeLabels = ['1–10', '11–20', '21–30', '31–40', '41–50', '51–60'];
  const pct = (value: number) => `${((value / data.totalDezenas) * 100).toFixed(1)}% das dezenas`;

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <h1 className="page-title">Estrutura</h1>
          <p className="page-sub">
            O formato dos sorteios: soma, paridade, faixas, décadas, dígitos e dezenas especiais. São
            padrões do passado — não regras do próximo sorteio.
          </p>
        </div>
      </header>

      <section className="section stat-grid">
        <StatCard
          label="Soma média"
          value={data.sums.mean.toFixed(1)}
          hint={`Mínima ${data.sums.min} · máxima ${data.sums.max}`}
        />
        <StatCard label="Primos sorteados" value={data.special.primes.toLocaleString('pt-BR')} hint={pct(data.special.primes)} />
        <StatCard
          label="Múltiplos de 3"
          value={data.special.multiples3.toLocaleString('pt-BR')}
          hint={pct(data.special.multiples3)}
        />
        <StatCard
          label="Fibonacci"
          value={data.special.fibonacci.toLocaleString('pt-BR')}
          hint={pct(data.special.fibonacci)}
        />
      </section>

      <section className="section">
        <BarChartCard
          title="Distribuição da soma das 6 dezenas (faixas de 10)"
          data={sumBins}
          color="#d9a630"
        />
      </section>

      <section className="section grid grid-2">
        <BarChartCard
          title="Quantidade de ímpares por sorteio"
          data={indexed(data.oddEven, (i) => `${i} ímpares`)}
        />
        <BarChartCard
          title="Dezenas baixas (1–30) por sorteio"
          data={indexed(data.lowHigh, (i) => `${i} baixas`)}
        />
      </section>

      <section className="section grid grid-2">
        <BarChartCard
          title="Ocorrências por década"
          data={indexed(data.decades, (i) => decadeLabels[i])}
          color="#5ad6ab"
        />
        <BarChartCard
          title="Décadas distintas por sorteio"
          data={indexed(data.spread, (i) => `${i} décadas`)}
          color="#5ad6ab"
        />
      </section>

      <section className="section grid grid-2">
        <BarChartCard
          title="Dígito final das dezenas"
          data={indexed(data.finals, (i) => `final ${i}`)}
          color="#9a6bff"
        />
        <BarChartCard
          title="Pares consecutivos por sorteio"
          data={indexed(data.consecutive, (i) => `${i} pares`)}
          color="#9a6bff"
        />
      </section>
    </div>
  );
}
