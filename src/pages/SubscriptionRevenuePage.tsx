import { DollarSign, CreditCard, TrendingDown, Users } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import RevenueFunnelPanel from '../components/RevenueFunnelPanel';

import { REVENUE_STATS, MOCK_PROFILES } from '../data/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { MRR_TREND } from '../data/mockData';

const CTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{value: number; name: string; color: string}>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '8px 12px' }}>
      <p className="text-[11px] font-mono text-[#4B5563] mb-1">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-[11px] text-[#9CA3AF]">{p.name}:</span>
          <span className="font-mono text-[12px] font-bold" style={{ color: p.color }}>
            {p.name === 'MRR' ? `$${p.value.toLocaleString()}` : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function SubscriptionRevenuePage() {
  const proProfiles = MOCK_PROFILES.filter(p => p.is_pro);

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Metrics */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        <MetricCard label="Monthly Recurring Revenue" value={`$${REVENUE_STATS.mrr_usd.toLocaleString()}`} subValue={`+${REVENUE_STATS.mrr_change_pct}% MoM`} change={REVENUE_STATS.mrr_change_pct} icon={DollarSign} accent="sage" mono />
        <MetricCard label="Pro Subscribers" value={REVENUE_STATS.total_pro_subscribers} subValue={`${REVENUE_STATS.trial_users} trial · ${REVENUE_STATS.paywall_conversion_pct}% paywall CVR`} change={+8.2} icon={CreditCard} accent="purple" />
        <MetricCard label="Churn Rate (MoM)" value={`${REVENUE_STATS.churn_rate_pct}%`} subValue={`${REVENUE_STATS.churned_this_month} cancellations`} change={-1.4} icon={TrendingDown} accent="red" />
        <MetricCard label="ARPU" value={`$${REVENUE_STATS.arpu_usd}`} subValue={`LTV est. $${REVENUE_STATS.ltv_estimated}`} change={+2.1} icon={Users} accent="amber" mono />
      </div>

      {/* MRR trend line */}
      <div className="card flex flex-col flex-shrink-0" style={{ height: 200 }}>
        <div className="px-4 py-3 border-b border-[#1F2937] flex items-center gap-2">
          <DollarSign size={13} className="text-[#87A96B]" />
          <span className="text-[13px] font-semibold text-[#E5E7EB]">MRR & Subscriber Growth (12 weeks)</span>
        </div>
        <div className="flex-1 p-4 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MRR_TREND} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 9, fill: '#4B5563', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="mrr" tick={{ fontSize: 9, fill: '#4B5563', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="subs" orientation="right" tick={{ fontSize: 9, fill: '#4B5563', fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.05)' }} />
              <Line yAxisId="mrr" type="monotone" dataKey="mrr" name="MRR" stroke="#87A96B" strokeWidth={2} dot={false} activeDot={{ r: 4, fill: '#87A96B', stroke: '#000', strokeWidth: 2 }} />
              <Line yAxisId="subs" type="monotone" dataKey="subscribers" name="Subscribers" stroke="#A78BFA" strokeWidth={1.5} dot={false} strokeDasharray="4 3" activeDot={{ r: 4, fill: '#A78BFA', stroke: '#000', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Funnel + Pro roster */}
      <div className="flex gap-3 flex-1 min-h-0">
        <div style={{ flex: '0 0 50%' }}>
          <RevenueFunnelPanel />
        </div>
        {/* Pro subscriber roster */}
        <div className="card flex flex-col flex-1">
          <div className="px-4 py-3 border-b border-[#1F2937] flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#E5E7EB]">Pro Subscribers</span>
            <span className="badge badge-sage">{proProfiles.length} active</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            <div className="grid px-4 py-2 border-b border-[#111] bg-[#0a0a0a]" style={{ gridTemplateColumns: '1fr 80px 80px 70px' }}>
              {['Username', 'Split', 'Streak', 'Entitlement'].map(h => (
                <span key={h} className="text-[10px] font-semibold uppercase tracking-widest text-[#4B5563]">{h}</span>
              ))}
            </div>
            {proProfiles.map(p => (
              <div key={p.id} className="grid px-4 py-[9px] border-b border-[#0d0d0d] hover:bg-white/[0.015] items-center" style={{ gridTemplateColumns: '1fr 80px 80px 70px' }}>
                <span className="font-mono text-[12px] text-[#E5E7EB]">@{p.username}</span>
                <span className="text-[11px] text-[#9CA3AF] capitalize">{p.preferred_split.replace('_', '/')}</span>
                <span className={`font-mono text-[12px] ${p.streak_days > 10 ? 'text-[#87A96B]' : 'text-[#9CA3AF]'}`}>{p.streak_days}d</span>
                <span className="badge badge-sage text-[9px] px-1.5 py-0.5">pro</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
