import { useMemo, useRef, useState } from 'react';
import { findContainedDraws, findExactDraw } from '../lib/stats';
import { formatGames, generateGames } from '../lib/generator';
import type { GeneratedGame, Method } from '../lib/generator';
import type { Draw } from '../lib/types';

interface ViewProps {
  draws: Draw[];
}

const METHODS: Array<{ id: Method; label: string; hint: string }> = [
  { id: 'equilibrado', label: 'Equilibrado', hint: 'Soma na faixa comum, paridade e décadas variadas.' },
  { id: 'quentes', label: 'Quentes', hint: 'Prioriza as dezenas mais sorteadas da base.' },
  { id: 'frios', label: 'Atrasadas', hint: 'Prioriza as dezenas há mais tempo sem sair.' },
  { id: 'menos-populares', label: 'Menos populares', hint: 'Favorece dezenas altas, menos usadas em apostas.' },
  { id: 'aleatorio', label: 'Aleatório puro', hint: 'Sorteio uniforme, sem peso histórico.' },
];

const NUMBER_OPTIONS = Array.from({ length: 10 }, (_, i) => i + 6);

function parseList(value: string): number[] {
  const tokens = value
    .split(/[,;\s]+/)
    .map((t) => t.trim())
    .filter(Boolean);
  return tokens.map((token) => {
    const n = Number(token);
    if (!Number.isInteger(n)) {
      throw new Error(`Valor inválido em "${token}": use apenas dezenas de 1 a 60.`);
    }
    return n;
  });
}

function copiedFallback(text: string) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(area);
  return ok;
}

export default function GeradorView({ draws }: ViewProps) {
  const [method, setMethod] = useState<Method>('equilibrado');
  const [count, setCount] = useState(5);
  const [numbersPerGame, setNumbersPerGame] = useState(6);
  const [fixed, setFixed] = useState('');
  const [excluded, setExcluded] = useState('');
  const [games, setGames] = useState<GeneratedGame[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fallbackRef = useRef<HTMLTextAreaElement | null>(null);

  const methodInfo = METHODS.find((m) => m.id === method)!;

  const checks = useMemo(() => {
    if (!games) return [];
    return games.map((game) => {
      if (game.dezenas.length === 6) {
        const exact = findExactDraw(draws, game.dezenas);
        return exact
          ? { type: 'exact' as const, concurso: exact.concurso, data: exact.data }
          : { type: 'none' as const };
      }
      const contained = findContainedDraws(draws, game.dezenas);
      return contained.length > 0
        ? { type: 'contained' as const, count: contained.length, first: contained[0] }
        : { type: 'none' as const };
    });
  }, [games, draws]);

  const handleGenerate = () => {
    setCopied(false);
    try {
      const options = {
        draws,
        method,
        count,
        numbersPerGame,
        fixed: parseList(fixed),
        excluded: parseList(excluded),
      };
      setGames(generateGames(options));
      setError(null);
    } catch (err) {
      setGames(null);
      setError(err instanceof Error ? err.message : 'Não foi possível gerar os jogos.');
    }
  };

  const handleCopy = async () => {
    if (!games || games.length === 0) return;
    const text = formatGames(games);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        return;
      }
    } catch {
      // segue para o fallback
    }
    setCopied(copiedFallback(text));
    fallbackRef.current?.focus();
  };

  return (
    <div className="view">
      <header className="page-head">
        <div>
          <h1 className="page-title">Gerador</h1>
          <p className="page-sub">
            Monte jogos com o critério que quiser e veja a razão de cada dezena. Lembre: nenhum critério
            muda a probabilidade real de acerto.
          </p>
        </div>
        <span className="pill">6 a 15 dezenas</span>
      </header>

      <section className="section">
        <div className="card">
          <form
            className="gen-form"
            onSubmit={(event) => {
              event.preventDefault();
              handleGenerate();
            }}
          >
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label htmlFor="metodo">Método</label>
              <select
                id="metodo"
                value={method}
                onChange={(e) => setMethod(e.target.value as Method)}
              >
                {METHODS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
              <span className="field-hint">{methodInfo.hint}</span>
            </div>

            <div className="field">
              <label htmlFor="qtd-jogos">Quantidade de jogos (1–50)</label>
              <input
                id="qtd-jogos"
                type="number"
                min={1}
                max={50}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              />
            </div>

            <div className="field">
              <label htmlFor="qtd-dezenas">Dezenas por jogo</label>
              <select
                id="qtd-dezenas"
                value={numbersPerGame}
                onChange={(e) => setNumbersPerGame(Number(e.target.value))}
              >
                {NUMBER_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n} dezenas{n > 6 ? ` (${n - 6} a mais)` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="fixas">Fixar dezenas</label>
              <input
                id="fixas"
                type="text"
                inputMode="numeric"
                placeholder="Ex.: 10, 22, 45"
                value={fixed}
                onChange={(e) => setFixed(e.target.value)}
              />
              <span className="field-hint">Separadas por vírgula. Opcional.</span>
            </div>

            <div className="field">
              <label htmlFor="excluidas">Excluir dezenas</label>
              <input
                id="excluidas"
                type="text"
                inputMode="numeric"
                placeholder="Ex.: 1, 2, 60"
                value={excluded}
                onChange={(e) => setExcluded(e.target.value)}
              />
              <span className="field-hint">Separadas por vírgula. Opcional.</span>
            </div>

            <div className="btn-row" style={{ gridColumn: '1 / -1' }}>
              <button type="submit" className="btn">
                Gerar jogos
              </button>
              {games && games.length > 0 ? (
                <button type="button" className="btn btn--ghost" onClick={handleCopy}>
                  {copied ? 'Copiado!' : 'Copiar jogos'}
                </button>
              ) : null}
            </div>
          </form>

          {error ? (
            <p className="alert" role="alert" style={{ marginTop: 14 }}>
              {error}
            </p>
          ) : null}
        </div>
      </section>

      {games && games.length > 0 ? (
        <section className="section">
          <div className="games-list">
            {games.map((game, index) => {
              const check = checks[index];
              return (
                <article className="game" key={game.dezenas.join('-')}>
                  <div className="game-head">
                    <span className="game-index">Jogo {index + 1}</span>
                    <span className={`pill${check?.type === 'none' ? '' : ' pill--hit'}`}>
                      {check?.type === 'exact'
                        ? `Já saiu no concurso ${check.concurso} (${check.data})`
                        : check?.type === 'contained'
                          ? `Contém o concurso ${check.first.concurso}`
                          : 'Combinação inédita na base'}
                    </span>
                  </div>

                  <div className="balls">
                    {game.dezenas.map((d) => (
                      <span className="ball ball--sm" key={d}>
                        {String(d).padStart(2, '0')}
                      </span>
                    ))}
                  </div>

                  <ul className="reasons">
                    {game.detail.map((item) => (
                      <li key={item.dezena}>
                        <span className="reason-badge">{String(item.dezena).padStart(2, '0')}</span>
                        {item.reason}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          {checks.some((c) => c.type === 'contained') ? (
            <p className="card-note" style={{ marginTop: 12 }}>
              “Contém o concurso” significa que todas as 6 dezenas daquele sorteio estão dentro do seu
              jogo de mais dezenas — o que é esperado em jogos grandes.
            </p>
          ) : null}

          <textarea
            ref={fallbackRef}
            readOnly
            value={games ? formatGames(games) : ''}
            aria-label="Jogos gerados para copiar"
            style={{
              position: 'absolute',
              left: -9999,
              top: 0,
              width: 1,
              height: 1,
              opacity: 0,
            }}
          />
        </section>
      ) : null}
    </div>
  );
}
