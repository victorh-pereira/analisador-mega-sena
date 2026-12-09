import { useMemo, useState } from 'react';
import BarChartCard from '../components/BarChartCard';
import VolanteHeatmap from '../components/VolanteHeatmap';
import { frequency, frequencyInWindow } from '../lib/stats';
import type { Draw } from '../lib/types';

interface ViewProps {
  draws: Draw[];
}

const WINDOWS = [
  { id: 'all', label: 'Todos' },
  { id: '50', label: '50' },
  { id: '100', label: '100' },
  { id: '500', label: '500' },
] as const;

type WindowId = (typeof WINDOWS)[number]['id'];

export default function FrequenciaView({ draws }: ViewProps) {
  const [windowId, setWindowId] = useState<WindowId>('all');

  const counts = useMemo(
    () => (windowId === 'all' ? frequency(draws) : frequencyInWindow(draws, Number(windowId))),
    [draws, windowId],
  );

  const dezenas = Array.from({ length: 60 }, (_, i) => i + 1);
  const chartData = dezenas.map((d) => ({
    label: String(d).padStart(2, '0'),
    value: counts[d],
  }));
  const ranked = [...dezenas].sort((a, b) => counts[b] - counts[a] || a - b);
  const scope =
    windowId === 'all'
      ? `${draws.length.toLocaleString('pt-BR')} concursos`
      : `últimos ${windowId} concursos`;

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <h1 className="page-title">Frequência</h1>
          <p className="page-sub">
            Quantas vezes cada dezena apareceu. A janela mostra se o comportamento recente difere do
            histórico completo — sem virar previsão.
          </p>
        </div>
        <div className="segmented" role="group" aria-label="Janela de concursos">
          {WINDOWS.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={windowId === w.id}
              onClick={() => setWindowId(w.id)}
            >
              {w.label}
            </button>
          ))}
        </div>
      </header>

      <section className="section grid grid-2">
        <div className="card">
          <h3 className="card-title">Dezenas mais sorteadas</h3>
          <p className="card-note">Top 10 em {scope}.</p>
          <div className="chip-row">
            {ranked.slice(0, 10).map((d) => (
              <span className="chip" key={d}>
                <b>{String(d).padStart(2, '0')}</b>
                <span className="chip-count">{counts[d]}×</span>
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">Dezenas menos sorteadas</h3>
          <p className="card-note">Bottom 10 em {scope}.</p>
          <div className="chip-row">
            {ranked.slice(-10).map((d) => (
              <span className="chip" key={d}>
                <b>{String(d).padStart(2, '0')}</b>
                <span className="chip-count">{counts[d]}×</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <BarChartCard title={`Frequência por dezena — ${scope}`} data={chartData} />
      </section>

      <section className="section">
        <VolanteHeatmap freq={counts} />
      </section>
    </div>
  );
}
