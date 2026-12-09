import { useMemo } from 'react';
import BarChartCard from '../components/BarChartCard';
import DataTable from '../components/DataTable';
import { repeatsFromPrevious, topPairs } from '../lib/stats';
import type { Draw } from '../lib/types';

interface ViewProps {
  draws: Draw[];
}

export default function RelacoesView({ draws }: ViewProps) {
  const { repeats, pairs } = useMemo(() => {
    const top = topPairs(draws, 20).map((p) => ({
      par: `${String(p.a).padStart(2, '0')} – ${String(p.b).padStart(2, '0')}`,
      vezes: p.count,
    }));
    return {
      repeats: repeatsFromPrevious(draws),
      pairs: top,
    };
  }, [draws]);

  const repeatData = repeats.map((value, index) => ({
    label: index === 1 ? '1 repetida' : `${index} repetidas`,
    value,
  }));

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <h1 className="page-title">Relações</h1>
          <p className="page-sub">
            Como um sorteio conversa com o anterior e quais dezenas costumam sair juntas. Coincidência
            histórica não é dependência estatística.
          </p>
        </div>
      </header>

      <section className="section">
        <BarChartCard
          title="Dezenas repetidas do concurso anterior"
          data={repeatData}
          color="#5ad6ab"
        />
      </section>

      <section className="section">
        <div className="card">
          <h3 className="card-title">Top 20 pares que mais saíram juntos</h3>
          <p className="card-note">
            Contagem de sorteios em que as duas dezenas apareceram na mesma combinação.
          </p>
          <DataTable
            columns={[
              { key: 'par', label: 'Par de dezenas' },
              { key: 'vezes', label: 'Vezes juntas', numeric: true },
            ]}
            rows={pairs}
            initialSortKey="vezes"
          />
        </div>
      </section>
    </div>
  );
}
