import { Dumbbell, RotateCcw, Layers, Brain } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import { ENGAGEMENT_STATS } from '../data/mockData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const WORKOUT_TYPES = [
  { type: 'Upper Pull', sessions: 412, completion: 84, color: '#87A96B' },
  { type: 'Upper Push', sessions: 389, completion: 81, color: '#87A96B' },
  { type: 'PPL Legs', sessions: 344, completion: 73, color: '#60A5FA' },
  { type: 'PPL Pull', sessions: 312, completion: 78, color: '#60A5FA' },
  { type: 'PPL Push', sessions: 298, completion: 76, color: '#60A5FA' },
  { type: 'Lower', sessions: 267, completion: 70, color: '#A78BFA' },
  { type: 'Full Body', sessions: 241, completion: 87, color: '#A78BFA' },
  { type: 'Ad Hoc', sessions: 124, completion: 91, color: '#F59E0B' },
];

const EXERCISE_FREQ = [
  { name: 'Bench Press', logs: 1241, pr_rate: 12.4, muscle: 'Chest' },
  { name: 'Deadlift', logs: 987, pr_rate: 8.7, muscle: 'Back' },
  { name: 'Squat', logs: 876, pr_rate: 11.2, muscle: 'Quads' },
  { name: 'Pull-up', logs: 812, pr_rate: 14.1, muscle: 'Back' },
  { name: 'OHP', logs: 754, pr_rate: 9.3, muscle: 'Shoulders' },
  { name: 'Barbell Row', logs: 698, pr_rate: 7.8, muscle: 'Back' },
  { name: 'Romanian DL', logs: 643, pr_rate: 6.4, muscle: 'Hamstring' },
  { name: 'Dips', logs: 587, pr_rate: 10.9, muscle: 'Chest' },
  { name: 'Cable Row', logs: 512, pr_rate: 5.2, muscle: 'Back' },
  { name: 'Leg Press', logs: 478, pr_rate: 8.1, muscle: 'Quads' },
];

const MOOD_DIST = [
  { tag: 'sharp', count: 312, color: '#87A96B' },
  { tag: 'solid', count: 541, color: '#60A5FA' },
  { tag: 'flat', count: 389, color: '#F59E0B' },
  { tag: 'off', count: 187, color: '#EF4444' },
];

const CTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{value: number; name: string; color?: string}>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '8px 12px' }}>
      <p className="text-[11px] font-mono text-[#4B5563] mb-1">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="text-[12px] font-semibold text-[#E5E7EB]">{p.value} {p.name}</div>
      ))}
    </div>
  );
};

export default function ContentWorkoutPage() {
  return (
    <div className="flex flex-col gap-4 h-full">

      {/* Metrics */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        <MetricCard label="Session Completion Rate" value={`${ENGAGEMENT_STATS.workout_completion_rate}%`} subValue="of planned sessions completed" change={+2.3} icon={Dumbbell} accent="sage" />
        <MetricCard label="Recovery Sessions" value="1,241" subValue="is_recovery = true · This month" change={+18.4} icon={RotateCcw} accent="blue" />
        <MetricCard label="Prescription Follow Rate" value={`${ENGAGEMENT_STATS.prescription_follow_rate}%`} subValue="RIR engine adherence" change={+4.1} icon={Layers} accent="purple" />
        <MetricCard label="Check-in Completion" value={`${ENGAGEMENT_STATS.checkin_completion_rate}%`} subValue={`Avg mood ${ENGAGEMENT_STATS.avg_mood_score_7d}/5 (7d)`} change={+1.2} icon={Brain} accent="amber" />
      </div>

      {/* Workout type chart + Exercise freq */}
      <div className="flex gap-3 flex-shrink-0" style={{ height: 260 }}>
        {/* Workout sessions by type */}
        <div className="card flex flex-col flex-1">
          <div className="px-4 py-3 border-b border-[#1F2937] flex items-center gap-2">
            <Dumbbell size={13} className="text-[#87A96B]" />
            <span className="text-[13px] font-semibold text-[#E5E7EB]">Sessions by Workout Type</span>
          </div>
          <div className="flex-1 p-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WORKOUT_TYPES} layout="vertical" margin={{ top: 0, right: 40, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.03)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 9, fill: '#4B5563', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="type" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={80} />
                <Tooltip content={<CTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="sessions" name="sessions" radius={[0, 2, 2, 0]}>
                  {WORKOUT_TYPES.map((w, i) => <Cell key={i} fill={w.color} fillOpacity={0.7} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mood distribution */}
        <div className="card flex flex-col" style={{ width: 240 }}>
          <div className="px-4 py-3 border-b border-[#1F2937] flex items-center gap-2">
            <Brain size={13} className="text-[#F59E0B]" />
            <span className="text-[13px] font-semibold text-[#E5E7EB]">Mood Tags (30d)</span>
          </div>
          <div className="flex-1 p-4 space-y-3 flex flex-col justify-center">
            {MOOD_DIST.map(m => {
              const total = MOOD_DIST.reduce((s, x) => s + x.count, 0);
              const pct = ((m.count / total) * 100).toFixed(1);
              return (
                <div key={m.tag}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-medium capitalize" style={{ color: m.color }}>{m.tag}</span>
                    <span className="font-mono text-[11px] text-[#4B5563]">{m.count} · {pct}%</span>
                  </div>
                  <div className="h-[5px] bg-[#111] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: m.color, opacity: 0.6 }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Exercise frequency table */}
      <div className="card flex flex-col flex-1 min-h-0">
        <div className="px-4 py-3 border-b border-[#1F2937] flex items-center gap-2">
          <Layers size={13} className="text-[#87A96B]" />
          <span className="text-[13px] font-semibold text-[#E5E7EB]">Exercise Log Frequency</span>
          <span className="font-mono text-[10px] text-[#4B5563] ml-1">top 10 · all time</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          <div className="grid px-4 py-2 border-b border-[#111] bg-[#0a0a0a]" style={{ gridTemplateColumns: '2fr 1fr 80px 80px 200px' }}>
            {['Exercise', 'Muscle', 'Logs', 'PR Rate', 'Log Freq'].map(h => (
              <span key={h} className="text-[10px] font-semibold uppercase tracking-widest text-[#4B5563]">{h}</span>
            ))}
          </div>
          {EXERCISE_FREQ.map((ex, i) => (
            <div key={ex.name} className="grid px-4 py-[9px] border-b border-[#0d0d0d] hover:bg-white/[0.015] items-center transition-colors" style={{ gridTemplateColumns: '2fr 1fr 80px 80px 200px' }}>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-[#4B5563] w-4">{i + 1}.</span>
                <span className="text-[12px] text-[#E5E7EB] font-medium">{ex.name}</span>
              </div>
              <span className="text-[11px] text-[#9CA3AF]">{ex.muscle}</span>
              <span className="font-mono text-[12px] text-[#E5E7EB]">{ex.logs.toLocaleString()}</span>
              <span className={`font-mono text-[12px] ${ex.pr_rate > 10 ? 'text-[#87A96B]' : 'text-[#9CA3AF]'}`}>
                {ex.pr_rate}%
              </span>
              <div className="h-[4px] bg-[#111] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${(ex.logs / EXERCISE_FREQ[0].logs) * 100}%`,
                    background: 'linear-gradient(90deg, #87A96B, rgba(135,169,107,0.4))',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
