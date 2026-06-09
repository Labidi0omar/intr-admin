import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Users, UserCheck, Calendar, TrendingUp } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import {
  USER_STATS, ENGAGEMENT_STATS, SPLIT_DISTRIBUTION, GOAL_DISTRIBUTION,
  RETENTION_COHORTS, DAILY_METRIC_SERIES, MOCK_PROFILES
} from '../data/mockData';

const CTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{name: string; value: number; payload: {color: string}}> }) => {
  if (!active || !payload?.length) return null;
  const p = payload[0];
  return (
    <div className="card" style={{ padding: '8px 12px' }}>
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full" style={{ background: p.payload.color }} />
        <span className="text-[11px] text-[#9CA3AF]">{p.name}</span>
        <span className="font-mono text-[12px] font-bold text-[#E5E7EB] ml-2">{p.value}</span>
      </div>
    </div>
  );
};

export default function UserAnalyticsPage() {
  // DAU last 30 days estimated from series
  const dauData = DAILY_METRIC_SERIES.map(d => ({
    label: d.label,
    dau: Math.round((d.physical_strain / 100) * USER_STATS.mau * 0.18),
  }));

  return (
    <div className="flex flex-col gap-4 h-full">

      {/* Top metrics */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        <MetricCard label="Total Registered" value={USER_STATS.total_registered.toLocaleString()} subValue={`+${USER_STATS.new_signups_7d} this week`} change={+4.2} icon={Users} accent="sage" />
        <MetricCard label="Active (30d)" value={USER_STATS.active_30d.toLocaleString()} subValue={`${((USER_STATS.active_30d / USER_STATS.total_registered) * 100).toFixed(1)}% of base`} change={+2.1} icon={UserCheck} accent="blue" />
        <MetricCard label="Onboarding Rate" value={`${USER_STATS.onboarding_completion_rate}%`} subValue="Completed onboarding flow" change={+0.8} icon={Calendar} accent="purple" />
        <MetricCard label="Avg. Streak" value={`${ENGAGEMENT_STATS.avg_streak_days}d`} subValue={`${ENGAGEMENT_STATS.workout_completion_rate}% session completion`} change={+3.2} icon={TrendingUp} accent="amber" />
      </div>

      {/* DAU trend + splits */}
      <div className="flex gap-3 flex-shrink-0" style={{ height: 260 }}>
        {/* DAU bar chart */}
        <div className="card flex-1 flex flex-col">
          <div className="px-4 py-3 border-b border-[#1F2937] flex items-center gap-2">
            <TrendingUp size={13} className="text-[#87A96B]" />
            <span className="text-[13px] font-semibold text-[#E5E7EB]">Daily Active Users (30d)</span>
          </div>
          <div className="flex-1 p-4 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dauData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#4B5563', fontFamily: 'JetBrains Mono' }} interval={4} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#4B5563', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                <Bar dataKey="dau" name="DAU" fill="#87A96B" radius={[2, 2, 0, 0]} opacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Split pie */}
        <div className="card flex flex-col" style={{ width: 260 }}>
          <div className="px-4 py-3 border-b border-[#1F2937]">
            <span className="text-[13px] font-semibold text-[#E5E7EB]">Training Splits</span>
          </div>
          <div className="flex-1 flex items-center p-3 gap-2">
            <ResponsiveContainer width={110} height={110}>
              <PieChart>
                <Pie dataKey="count" data={SPLIT_DISTRIBUTION} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={2} strokeWidth={0}>
                  {SPLIT_DISTRIBUTION.map((s, i) => <Cell key={i} fill={s.color} />)}
                </Pie>
                <Tooltip content={<CTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-[5px] flex-1">
              {SPLIT_DISTRIBUTION.map(s => (
                <div key={s.split} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: s.color }} />
                  <span className="text-[10px] text-[#9CA3AF] flex-1 truncate">{s.split}</span>
                  <span className="font-mono text-[10px] text-[#4B5563]">{s.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Goals pie */}
        <div className="card flex flex-col" style={{ width: 260 }}>
          <div className="px-4 py-3 border-b border-[#1F2937]">
            <span className="text-[13px] font-semibold text-[#E5E7EB]">User Goals</span>
          </div>
          <div className="flex-1 flex items-center p-3 gap-2">
            <ResponsiveContainer width={110} height={110}>
              <PieChart>
                <Pie dataKey="count" data={GOAL_DISTRIBUTION} cx="50%" cy="50%" innerRadius={30} outerRadius={50} paddingAngle={2} strokeWidth={0}>
                  {GOAL_DISTRIBUTION.map((g, i) => <Cell key={i} fill={g.color} />)}
                </Pie>
                <Tooltip content={<CTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-[5px] flex-1">
              {GOAL_DISTRIBUTION.map(g => (
                <div key={g.goal} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ background: g.color }} />
                  <span className="text-[10px] text-[#9CA3AF] flex-1 truncate">{g.goal}</span>
                  <span className="font-mono text-[10px] text-[#4B5563]">{g.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Retention cohort table + Users list */}
      <div className="flex gap-3 flex-1 min-h-0">
        {/* Cohort table */}
        <div className="card flex flex-col" style={{ width: 420 }}>
          <div className="px-4 py-3 border-b border-[#1F2937] flex items-center gap-2">
            <span className="text-[13px] font-semibold text-[#E5E7EB]">D7 Retention (Session-3 Cohorts)</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="grid px-4 py-2 border-b border-[#111] bg-[#0a0a0a]" style={{ gridTemplateColumns: '1fr 80px 80px 80px' }}>
              {['Cohort', 'Hit S3', 'D7 Back', 'Ret %'].map(h => (
                <span key={h} className="text-[10px] font-semibold uppercase tracking-widest text-[#4B5563]">{h}</span>
              ))}
            </div>
            {RETENTION_COHORTS.map(c => (
              <div key={c.cohort_week} className="grid px-4 py-[10px] border-b border-[#0d0d0d] hover:bg-white/[0.015] items-center" style={{ gridTemplateColumns: '1fr 80px 80px 80px' }}>
                <span className="font-mono text-[12px] text-[#9CA3AF]">{c.cohort_week}</span>
                <span className="font-mono text-[12px] text-[#E5E7EB]">{c.reached_session_3}</span>
                <span className="font-mono text-[12px] text-[#E5E7EB]">{c.d7_returners}</span>
                <div className="flex items-center gap-2">
                  <span className={`font-mono text-[12px] font-bold ${c.d7_retention_pct >= 68 ? 'text-[#87A96B]' : 'text-[#F59E0B]'}`}>
                    {c.d7_retention_pct}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User roster */}
        <div className="card flex flex-col flex-1">
          <div className="px-4 py-3 border-b border-[#1F2937]">
            <span className="text-[13px] font-semibold text-[#E5E7EB]">User Roster (Sample)</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="grid px-4 py-2 border-b border-[#111] bg-[#0a0a0a]" style={{ gridTemplateColumns: '1fr 80px 80px 70px 60px' }}>
              {['Username', 'Split', 'Goal', 'Streak', 'Tier'].map(h => (
                <span key={h} className="text-[10px] font-semibold uppercase tracking-widest text-[#4B5563]">{h}</span>
              ))}
            </div>
            {MOCK_PROFILES.map(p => (
              <div key={p.id} className="grid px-4 py-[8px] border-b border-[#0d0d0d] hover:bg-white/[0.015] items-center transition-colors" style={{ gridTemplateColumns: '1fr 80px 80px 70px 60px' }}>
                <span className="font-mono text-[12px] text-[#E5E7EB]">@{p.username}</span>
                <span className="text-[11px] text-[#9CA3AF] capitalize">{p.preferred_split.replace('_', '/')}</span>
                <span className="text-[11px] text-[#9CA3AF] capitalize">{p.goal.replace('_', ' ')}</span>
                <span className={`font-mono text-[12px] ${p.streak_days > 10 ? 'text-[#87A96B]' : p.streak_days > 3 ? 'text-[#9CA3AF]' : 'text-[#4B5563]'}`}>
                  {p.streak_days}d
                </span>
                <span className={`badge text-[9px] px-1.5 py-0.5 ${p.is_pro ? 'badge-sage' : 'badge-blue'}`}>
                  {p.is_pro ? 'PRO' : 'FREE'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
