import StatCard from '../components/StatCard';
import { formatDate } from '../components/format';
import { delay, frequency, hotCold, megaDaViradaDraws, sumStats } from '../lib/stats';
import type { Draw } from '../lib/types';

interface ViewProps {
  draws: Draw[];
}

export default function OverviewView({ draws }: ViewProps) {
  const last = draws[draws.length - 1];
  const first = draws[0];
  const counts = frequency(draws);
  const { hot, cold } = hotCold(draws);
  const sums = sumStats(draws);
  const delays = delay(draws);
  const atrasadas = [...delays].sort((a, b) => b.current - a.current);
  const recent = draws.slice(-5).reverse();
  const viradas = megaDaViradaDraws(draws).reverse();

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <h1 className="page-title">Visão geral</h1>
          <p className="page-sub">
            Um retrato de {draws.length.toLocaleString('pt-BR')} concursos da Mega-Sena, de{' '}
            {formatDate(first.data)} a {formatDate(last.data)}. Tudo calculado no seu navegador, com a base
            embutida no app.
          </p>
        </div>
        <span className="pill">Base local · sem rede</span>
      </header>

      <section className="hero">
        <div className="hero-main">
          <p className="hero-label">Último concurso na base</p>
          <p className="hero-concurso">
            <span>#{last.concurso}</span> · {formatDate(last.data)}
          </p>
          <div className="balls">
            {last.dezenas.map((d) => (
              <span className="ball" key={d}>
                {String(d).padStart(2, '0')}
              </span>
            ))}
          </div>
        </div>

        <div className="hero-side">
          <StatCard
            label="Concursos analisados"
            value={draws.length.toLocaleString('pt-BR')}
            hint={`Desde ${formatDate(first.data)}`}
          />
          <StatCard
            label="Soma média das 6 dezenas"
            value={sums.mean.toFixed(1)}
            hint={`Faixa observada: ${sums.min} a ${sums.max}`}
          />
          <StatCard
            label="Dezena mais atrasada"
            value={String(atrasadas[0].dezena).padStart(2, '0')}
            hint={`${atrasadas[0].current} concursos sem sair`}
          />
        </div>
      </section>

      <section className="section">
        <div className="card card--dark">
          <h3 className="card-title">Mega da Virada</h3>
          <p className="card-note">
            Sorteios especiais de ano novo desde 2009 — {viradas.length} edições na base, incluindo a de
            2025, apurada em 01/01/2026 após adiamento. Mesmas regras, prêmio maior, a mesma aleatoriedade.
          </p>
          <div className="games-list">
            {viradas.slice(0, 4).map((draw) => (
              <div className="game-head" key={draw.concurso}>
                <span className="game-index" style={{ color: 'var(--muted)' }}>
                  #{draw.concurso} · {formatDate(draw.data)}
                </span>
                <div className="balls">
                  {draw.dezenas.map((d) => (
                    <span className="ball ball--sm" key={d}>
                      {String(d).padStart(2, '0')}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section grid grid-2">
        <div className="card">
          <h3 className="card-title">As 10 mais sorteadas</h3>
          <p className="card-note">Frequência em toda a história da base.</p>
          <div className="chip-row">
            {hot.slice(0, 10).map((d) => (
              <span className="chip" key={d}>
                <b>{String(d).padStart(2, '0')}</b>
                <span className="chip-count">{counts[d]}×</span>
              </span>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">As 10 menos sorteadas</h3>
          <p className="card-note">Dezenas que menos apareceram até hoje.</p>
          <div className="chip-row">
            {cold.slice(0, 10).map((d) => (
              <span className="chip" key={d}>
                <b>{String(d).padStart(2, '0')}</b>
                <span className="chip-count">{counts[d]}×</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="card">
          <h3 className="card-title">Últimos 5 concursos</h3>
          <p className="card-note">Amostra mais recente da base.</p>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="no-sort">Concurso</th>
                  <th className="no-sort">Data</th>
                  <th className="no-sort">Dezenas</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((draw) => (
                  <tr key={draw.concurso}>
                    <td className="num">{draw.concurso}</td>
                    <td>{formatDate(draw.data)}</td>
                    <td className="mono">
                      {draw.dezenas.map((d) => String(d).padStart(2, '0')).join('  ')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
