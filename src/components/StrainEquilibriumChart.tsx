import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { DAILY_METRIC_SERIES } from '../data/mockData';
import { TrendingUp } from 'lucide-react';

const SAGE = '#87A96B';
const BLUE = '#60A5FA';

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="card"
      style={{
        padding: '10px 14px',
        minWidth: 180,
        boxShadow: '0 8px 24px rgba(0,0,0,0.6), 0 0 1px rgba(135,169,107,0.2)',
      }}
    >
      <p className="text-[11px] font-mono text-[#4B5563] mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-[11px] text-[#9CA3AF]">{p.name}</span>
          </div>
          <span className="font-mono text-[12px] font-semibold" style={{ color: p.color }}>
            {p.value}
            {p.name.includes('Completion') ? '%' : ''}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function StrainEquilibriumChart() {
  const avg_strain = Math.round(
    DAILY_METRIC_SERIES.reduce((s, d) => s + d.physical_strain, 0) / DAILY_METRIC_SERIES.length
  );
  const avg_equil = Math.round(
    DAILY_METRIC_SERIES.reduce((s, d) => s + d.mental_equilibrium, 0) / DAILY_METRIC_SERIES.length
  );

  // Show every 5th label to avoid crowding
  const tickFormatter = (_: string, index: number) =>
    index % 5 === 0 ? DAILY_METRIC_SERIES[index]?.label ?? '' : '';

  return (
    <div className="card flex flex-col" style={{ height: '100%' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1F2937]">
        <div className="flex items-center gap-2">
          <TrendingUp size={14} className="text-[#87A96B]" />
          <span className="text-[13px] font-semibold text-[#E5E7EB] tracking-wide">
            Physical Strain vs. Mental Equilibrium
          </span>
          <span className="font-mono text-[10px] text-[#4B5563] ml-1">30d</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-[2px] rounded-full bg-[#87A96B]" />
            <span className="text-[11px] text-[#9CA3AF]">Physical</span>
            <span className="font-mono text-[11px] text-[#87A96B] ml-1">{avg_strain}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-[2px] rounded-full bg-[#60A5FA]" />
            <span className="text-[11px] text-[#9CA3AF]">Mental</span>
            <span className="font-mono text-[11px] text-[#60A5FA] ml-1">{avg_equil}</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="flex-1 p-4 pt-3">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={DAILY_METRIC_SERIES}
            margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="strainGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={SAGE} stopOpacity={0.15} />
                <stop offset="95%" stopColor={SAGE} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="equilGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={BLUE} stopOpacity={0.1} />
                <stop offset="95%" stopColor={BLUE} stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="2 4"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tickFormatter={tickFormatter}
              tick={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', fill: '#4B5563' }}
              axisLine={false}
              tickLine={false}
              interval={0}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 10, fontFamily: 'JetBrains Mono, monospace', fill: '#4B5563' }}
              axisLine={false}
              tickLine={false}
              tickCount={5}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.06)', strokeWidth: 1 }} />

            {/* Bar background: workout completion % */}
            <Bar
              dataKey="workout_completion"
              name="Workout Completion"
              fill="rgba(135,169,107,0.07)"
              radius={[2, 2, 0, 0]}
              maxBarSize={8}
            />
            {/* Bar: checkin completion */}
            <Bar
              dataKey="checkin_completion"
              name="Check-in Completion"
              fill="rgba(96,165,250,0.06)"
              radius={[2, 2, 0, 0]}
              maxBarSize={8}
            />

            {/* Average reference lines */}
            <ReferenceLine
              y={avg_strain}
              stroke={SAGE}
              strokeDasharray="4 4"
              strokeOpacity={0.3}
              strokeWidth={1}
            />
            <ReferenceLine
              y={avg_equil}
              stroke={BLUE}
              strokeDasharray="4 4"
              strokeOpacity={0.25}
              strokeWidth={1}
            />

            {/* Lines */}
            <Line
              type="monotone"
              dataKey="physical_strain"
              name="Physical Strain"
              stroke={SAGE}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: SAGE, stroke: '#000', strokeWidth: 2 }}
            />
            <Line
              type="monotone"
              dataKey="mental_equilibrium"
              name="Mental Equilibrium"
              stroke={BLUE}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: BLUE, stroke: '#000', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
