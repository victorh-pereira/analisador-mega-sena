import { useMemo, useState } from 'react';
import raw from './data/mega-sena.json';
import { parseMegaData } from './lib/parse';
import type { RawMegaData } from './lib/types';
import OverviewView from './views/OverviewView';
import FrequenciaView from './views/FrequenciaView';
import AtrasoView from './views/AtrasoView';
import EstruturaView from './views/EstruturaView';
import RelacoesView from './views/RelacoesView';
import GeradorView from './views/GeradorView';
import HistoricoView from './views/HistoricoView';

const TABS = [
  { id: 'visao', label: 'Visão geral' },
  { id: 'frequencia', label: 'Frequência' },
  { id: 'atraso', label: 'Atraso' },
  { id: 'estrutura', label: 'Estrutura' },
  { id: 'relacoes', label: 'Relações' },
  { id: 'gerador', label: 'Gerador' },
  { id: 'historico', label: 'Histórico' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export default function App() {
  const draws = useMemo(() => parseMegaData(raw as RawMegaData), []);
  const [active, setActive] = useState<TabId>('visao');

  if (draws.length === 0) {
    return (
      <div className="app">
        <main className="main">
          <div className="view">
            <div className="card">
              <h1 className="card-title">Nenhum concurso na base</h1>
              <p className="card-note">
                O arquivo de dados está vazio. Rode <code>npm run fetch-data</code> e gere o build de
                novo.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const last = draws[draws.length - 1];
  const first = draws[0];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">MS</span>
          <span className="brand-name">Analisador<br />Mega-Sena</span>
        </div>

        <nav className="nav" aria-label="Seções">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-current={active === tab.id ? 'page' : undefined}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <span>Base local · {draws.length.toLocaleString('pt-BR')} concursos</span>
          <span>
            Último concurso <strong>{last.concurso}</strong> · {last.data}
          </span>
          <span>
            Desde <strong>{first.data}</strong>
          </span>
        </div>
      </aside>

      <main className="main">
        {active === 'visao' && <OverviewView draws={draws} />}
        {active === 'frequencia' && <FrequenciaView draws={draws} />}
        {active === 'atraso' && <AtrasoView draws={draws} />}
        {active === 'estrutura' && <EstruturaView draws={draws} />}
        {active === 'relacoes' && <RelacoesView draws={draws} />}
        {active === 'gerador' && <GeradorView draws={draws} />}
        {active === 'historico' && <HistoricoView draws={draws} />}

        <footer className="disclaimer">
          <p>
            A Mega-Sena é aleatória; estas análises são descritivas e não aumentam a chance de acerto.
            Jogue com responsabilidade.
          </p>
          <p className="credit">Dados: Caixa / ValorFinal · CC BY 4.0</p>
        </footer>
      </main>
    </div>
  );
}
