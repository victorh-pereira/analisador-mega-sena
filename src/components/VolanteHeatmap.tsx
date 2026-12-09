interface VolanteHeatmapProps {
  freq: number[];
}

export default function VolanteHeatmap({ freq }: VolanteHeatmapProps) {
  const max = Math.max(1, ...freq.slice(1));

  return (
    <div className="card">
      <h3 className="card-title">Volante</h3>
      <p className="card-note">Intensidade = quantas vezes a dezena saiu na janela escolhida.</p>
      <div className="volante" role="img" aria-label="Mapa de calor das dezenas de 1 a 60">
        {Array.from({ length: 60 }, (_, i) => i + 1).map((dezena) => {
          const value = freq[dezena] ?? 0;
          const intensity = value / max;
          const alpha = 0.08 + intensity * 0.92;
          return (
            <div
              key={dezena}
              className="volante-cell"
              style={{
                background: `rgba(154, 107, 255, ${alpha.toFixed(3)})`,
                color: intensity > 0.55 ? '#fffdf7' : '#4c3f6a',
              }}
              title={`Dezena ${dezena}: ${value} aparições`}
            >
              {dezena}
            </div>
          );
        })}
      </div>
    </div>
  );
}
