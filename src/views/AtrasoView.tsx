import { useMemo } from 'react';
import BarChartCard from '../components/BarChartCard';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import { delay } from '../lib/stats';
import type { Draw } from '../lib/types';

interface ViewProps {
  draws: Draw[];
}

export default function AtrasoView({ draws }: ViewProps) {
  const delays = useMemo(() => delay(draws), [draws]);
  const sorted = [...delays].sort((a, b) => b.current - a.current);
  const chartData = sorted.slice(0, 20).map((x) => ({
    label: String(x.dezena).padStart(2, '0'),
    value: x.current,
  }));
  const rows = delays.map((x) => ({
    dezena: String(x.dezena).padStart(2, '0'),
    current: x.current,
    max: x.max,
    average: Number(x.average.toFixed(1)),
  }));
  const maxCurrent = sorted[0];
  const mediaAtraso = delays.reduce((acc, x) => acc + x.current, 0) / delays.length;

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <h1 className="page-title">Atraso</h1>
          <p className="page-sub">
            Há quantos concursos cada dezena não sai. Atraso é descrição do passado, não dívida com o
            futuro: toda dezena continua com a mesma chance no próximo sorteio.
          </p>
        </div>
      </header>

      <section className="section stat-grid">
        <StatCard
          label="Maior atraso atual"
          value={String(maxCurrent.dezena).padStart(2, '0')}
          hint={`${maxCurrent.current} concursos sem sair`}
        />
        <StatCard
          label="Atraso médio atual"
          value={mediaAtraso.toFixed(1)}
          hint="Média das 60 dezenas"
        />
        <StatCard
          label="Recorde na base"
          value={String(Math.max(...delays.map((x) => x.max)))}
          hint="Maior sequência sem sair já registrada"
        />
      </section>

      <section className="section">
        <BarChartCard title="20 dezenas mais atrasadas" data={chartData} color="#d9a630" />
      </section>

      <section className="section">
        <div className="card">
          <h3 className="card-title">Tabela completa de atrasos</h3>
          <p className="card-note">Clique no cabeçalho para reordenar.</p>
          <DataTable
            columns={[
              { key: 'dezena', label: 'Dezena' },
              { key: 'current', label: 'Atraso atual', numeric: true },
              { key: 'max', label: 'Maior atraso', numeric: true },
              { key: 'average', label: 'Atraso médio', numeric: true },
            ]}
            rows={rows}
            initialSortKey="current"
          />
        </div>
      </section>
    </div>
  );
}
