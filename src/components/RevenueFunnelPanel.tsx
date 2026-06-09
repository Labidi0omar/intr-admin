import { DollarSign, TrendingDown, Users } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { SUBSCRIPTION_FUNNEL, CHURN_BREAKDOWN, MRR_TREND, REVENUE_STATS } from '../data/mockData';

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number; name: string }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card" style={{ padding: '8px 12px', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}>
      <p className="text-[11px] font-mono text-[#4B5563] mb-1">{label}</p>
      {payload.map(p => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="text-[12px] font-semibold text-[#87A96B]">{p.value}{p.name === 'users' ? '' : ''}</span>
          <span className="text-[10px] text-[#4B5563]">{p.name}</span>
        </div>
      ))}
    </div>
  );
};

export default function RevenueFunnelPanel() {
  const maxFunnelCount = SUBSCRIPTION_FUNNEL[0].count;

  return (
    <div className="card flex flex-col" style={{ height: '100%' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1F2937]">
        <div className="flex items-center gap-2">
          <DollarSign size={14} className="text-[#87A96B]" />
          <span className="text-[13px] font-semibold text-[#E5E7EB] tracking-wide">
            Subscription Funnel & Churn
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="font-mono text-[14px] font-bold text-[#87A96B]">
              ${REVENUE_STATS.mrr_usd.toLocaleString('en-US', { minimumFractionDigits: 0 })}
            </div>
            <div className="text-[10px] text-[#4B5563]">MRR</div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">

        {/* MRR Trend Sparkline */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-[#4B5563] font-medium uppercase tracking-widest">MRR Trend (12w)</span>
            <span className={`text-[11px] font-semibold ${REVENUE_STATS.mrr_change_pct > 0 ? 'text-[#87A96B]' : 'text-[#EF4444]'}`}>
              +{REVENUE_STATS.mrr_change_pct}% MoM
            </span>
          </div>
          <div style={{ height: 64 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MRR_TREND} margin={{ top: 0, right: 0, left: -28, bottom: 0 }}>
                <XAxis dataKey="week" hide />
                <YAxis hide domain={['dataMin - 200', 'dataMax + 200']} />
                <Tooltip content={<CustomTooltip />} cursor={false} />
                <Bar dataKey="mrr" name="MRR $" radius={[2, 2, 0, 0]}>
                  {MRR_TREND.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i === MRR_TREND.length - 1 ? '#87A96B' : 'rgba(135,169,107,0.3)'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Funnel */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Users size={11} className="text-[#4B5563]" />
            <span className="text-[11px] text-[#4B5563] font-medium uppercase tracking-widest">Conversion Funnel</span>
          </div>
          <div className="space-y-[6px]">
            {SUBSCRIPTION_FUNNEL.map((stage, i) => {
              const barW = (stage.count / maxFunnelCount) * 100;
              const isTop = i === 0;
              const isPro = stage.stage === 'Pro Converted';
              return (
                <div key={stage.stage} className="group">
                  <div className="flex items-center justify-between mb-[3px]">
                    <span className={`text-[11px] font-medium ${isPro ? 'text-[#87A96B]' : 'text-[#9CA3AF]'}`}>
                      {stage.stage}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-[#E5E7EB]">{stage.count.toLocaleString()}</span>
                      <span className="font-mono text-[10px] text-[#4B5563]">{stage.pct}%</span>
                    </div>
                  </div>
                  <div className="h-[4px] bg-[#111] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${barW}%`,
                        background: isPro
                          ? 'linear-gradient(90deg, #87A96B, #a8c98a)'
                          : isTop
                          ? 'rgba(135,169,107,0.4)'
                          : `rgba(135,169,107,${0.1 + (i * 0.05)})`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#1F2937]" />

        {/* Churn breakdown */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingDown size={11} className="text-[#EF4444]" />
            <span className="text-[11px] text-[#4B5563] font-medium uppercase tracking-widest">
              Cancellation Reasons
            </span>
            <span className="badge badge-red ml-auto">
              {REVENUE_STATS.churned_this_month} this month
            </span>
          </div>
          <div className="space-y-[6px]">
            {CHURN_BREAKDOWN.map(item => (
              <div key={item.reason} className="flex items-center gap-3">
                <span className="text-[11px] text-[#9CA3AF] w-28 flex-shrink-0">{item.reason}</span>
                <div className="flex-1 h-[3px] bg-[#111] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${item.pct}%`,
                      background: 'rgba(239,68,68,0.35)',
                    }}
                  />
                </div>
                <span className="font-mono text-[10px] text-[#4B5563] w-8 text-right">{item.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* KPIs row */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'ARPU', value: `$${REVENUE_STATS.arpu_usd}` },
            { label: 'LTV Est.', value: `$${REVENUE_STATS.ltv_estimated}` },
            { label: 'Churn %', value: `${REVENUE_STATS.churn_rate_pct}%`, danger: true },
          ].map(k => (
            <div key={k.label} className="bg-[#0a0a0a] border border-[#1F2937] rounded-md px-3 py-2 text-center">
              <div className={`font-mono text-[13px] font-bold ${k.danger ? 'text-[#FCA5A5]' : 'text-[#E5E7EB]'}`}>
                {k.value}
              </div>
              <div className="text-[10px] text-[#4B5563] mt-[2px]">{k.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
