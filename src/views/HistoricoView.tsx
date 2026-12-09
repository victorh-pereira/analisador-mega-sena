import { useMemo, useState } from 'react';
import DataTable from '../components/DataTable';
import { formatDate } from '../components/format';
import type { Draw } from '../lib/types';

interface ViewProps {
  draws: Draw[];
}

export default function HistoricoView({ draws }: ViewProps) {
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const term = query.trim();
    return draws
      .filter((draw) => (term === '' ? true : String(draw.concurso).includes(term)))
      .map((draw) => ({
        concurso: draw.concurso,
        data: formatDate(draw.data),
        dataOrdenacao: draw.data,
        dezenas: draw.dezenas.map((d) => String(d).padStart(2, '0')).join('  '),
      }));
  }, [draws, query]);

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <h1 className="page-title">Histórico</h1>
          <p className="page-sub">
            Todos os {draws.length.toLocaleString('pt-BR')} concursos da base. Busque pelo número do
            concurso e reordene clicando no cabeçalho.
          </p>
        </div>
        <span className="pill">{rows.length.toLocaleString('pt-BR')} resultados</span>
      </header>

      <section className="section">
        <div className="card">
          <div className="field" style={{ maxWidth: 320, marginBottom: 14 }}>
            <label htmlFor="busca-concurso">Buscar pelo número do concurso</label>
            <input
              id="busca-concurso"
              type="search"
              inputMode="numeric"
              placeholder="Ex.: 3096"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <span className="field-hint">Deixe vazio para ver a lista completa.</span>
          </div>

          <DataTable
            columns={[
              { key: 'concurso', label: 'Concurso', numeric: true },
              { key: 'data', label: 'Data', sortKey: 'dataOrdenacao' },
              { key: 'dezenas', label: 'Dezenas' },
            ]}
            rows={rows}
            initialSortKey="concurso"
          />
        </div>
      </section>
    </div>
  );
}
