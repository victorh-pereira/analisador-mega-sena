import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface BarChartCardProps {
  title: string;
  data: Array<{ label: string; value: number }>;
  color?: string;
}

export default function BarChartCard({ title, data, color = '#6b46c1' }: BarChartCardProps) {
  return (
    <div className="card">
      <h3 className="card-title">{title}</h3>
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 4, left: -18 }}>
            <CartesianGrid stroke="rgba(33,22,54,0.10)" vertical={false} />
            <XAxis
              dataKey="label"
              interval={data.length > 24 ? 'preserveStartEnd' : 0}
              tick={{ fontSize: 10.5, fill: '#4c3f6a' }}
              tickLine={false}
              axisLine={{ stroke: 'rgba(33,22,54,0.2)' }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#4c3f6a' }}
              tickLine={false}
              axisLine={false}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(154,107,255,0.08)' }}
              contentStyle={{
                borderRadius: 8,
                border: '1px solid rgba(33,22,54,0.16)',
                background: '#fffdf7',
                color: '#211636',
                fontSize: 12.5,
              }}
            />
            <Bar dataKey="value" fill={color} radius={[3, 3, 0, 0]} maxBarSize={38} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
