import { Users, Activity, Gauge, Brain } from 'lucide-react';
import MetricCard from '../components/MetricCard';
import StrainEquilibriumChart from '../components/StrainEquilibriumChart';
import LiveActivityStream from '../components/LiveActivityStream';
import RevenueFunnelPanel from '../components/RevenueFunnelPanel';
import AnomalyTable from '../components/AnomalyTable';
import { USER_STATS, REVENUE_STATS, ENGAGEMENT_STATS } from '../data/mockData';

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-4 h-full">

      {/* Telemetry Grid */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        <MetricCard
          label="Total Registered"
          value={USER_STATS.total_registered.toLocaleString()}
          subValue={`${USER_STATS.active_7d.toLocaleString()} active (7d)`}
          change={+4.2}
          changeLabel="vs last week"
          icon={Users}
          accent="sage"
        />
        <MetricCard
          label="DAU / MAU Ratio"
          value={`${USER_STATS.dau_mau_ratio}%`}
          subValue={`${USER_STATS.dau_today.toLocaleString()} DAU · ${USER_STATS.mau.toLocaleString()} MAU`}
          change={+1.8}
          icon={Activity}
          accent="blue"
        />
        <MetricCard
          label="Monthly Recurring Revenue"
          value={`$${(REVENUE_STATS.mrr_usd / 1000).toFixed(2)}k`}
          subValue={`${REVENUE_STATS.total_pro_subscribers.toLocaleString()} pro · ${REVENUE_STATS.trial_users} trial`}
          change={REVENUE_STATS.mrr_change_pct}
          changeLabel="MoM"
          icon={Gauge}
          accent="purple"
          mono
        />
        <MetricCard
          label="Avg. Mood Score (24h)"
          value={`${ENGAGEMENT_STATS.avg_mood_score_today} / 5`}
          subValue={`7d avg ${ENGAGEMENT_STATS.avg_mood_score_7d} · ${ENGAGEMENT_STATS.checkin_completion_rate}% check-in rate`}
          change={ENGAGEMENT_STATS.mood_trend_pct}
          icon={Brain}
          accent="amber"
        />
      </div>

      {/* Dual Analytics Workspace */}
      <div className="flex gap-3 flex-shrink-0" style={{ height: 300 }}>
        <div style={{ flex: '0 0 65%' }}>
          <StrainEquilibriumChart />
        </div>
        <div style={{ flex: '0 0 35%' }}>
          <LiveActivityStream />
        </div>
      </div>

      {/* Revenue & Anomaly Triage */}
      <div className="flex gap-3 flex-1 min-h-0">
        <div style={{ flex: '0 0 50%' }}>
          <RevenueFunnelPanel />
        </div>
        <div style={{ flex: '0 0 50%' }}>
          <AnomalyTable />
        </div>
      </div>

    </div>
  );
}
