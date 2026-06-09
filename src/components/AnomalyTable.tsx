import { useState } from 'react';
import { AlertTriangle, Eye, EyeOff, ChevronUp, ChevronDown } from 'lucide-react';
import { SELF_AWARENESS_ANOMALIES, type AnomalySeverity } from '../data/mockData';
import { formatTimestamp } from '../utils/dateUtils';

const SEVERITY_CONFIG: Record<AnomalySeverity, {
  badge: string;
  dot: string;
  row: string;
  label: string;
}> = {
  critical: {
    badge: 'badge badge-red',
    dot: 'bg-[#EF4444]',
    row: 'hover:bg-[#EF4444]/[0.03]',
    label: 'CRITICAL',
  },
  warning: {
    badge: 'badge badge-amber',
    dot: 'bg-[#F59E0B]',
    row: 'hover:bg-[#F59E0B]/[0.03]',
    label: 'WARNING',
  },
  watch: {
    badge: 'badge badge-blue',
    dot: 'bg-[#60A5FA]',
    row: 'hover:bg-[#60A5FA]/[0.03]',
    label: 'WATCH',
  },
};

const ANOMALY_LABELS: Record<string, string> = {
  streak_drop: 'Streak Drop',
  consecutive_negative_mood: 'Neg. Mood Streak',
  energy_collapse: 'Energy Collapse',
  churn_signal: 'Churn Signal',
  engagement_gap: 'Engagement Gap',
};

type SortKey = 'severity' | 'flagged_at' | 'avg_mood_score';

const SEVERITY_RANK: Record<AnomalySeverity, number> = { critical: 0, warning: 1, watch: 2 };

function MoodBar({ score }: { score: number }) {
  const pct = (score / 5) * 100;
  const color = score < 2 ? '#EF4444' : score < 3.5 ? '#F59E0B' : '#87A96B';
  return (
    <div className="flex items-center gap-2">
      <div className="w-16 h-[4px] bg-[#111] rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="font-mono text-[11px]" style={{ color }}>{score.toFixed(1)}</span>
    </div>
  );
}

export default function AnomalyTable() {
  const [anomalies, setAnomalies] = useState(SELF_AWARENESS_ANOMALIES);
  const [sortKey, setSortKey] = useState<SortKey>('severity');
  const [sortAsc, setSortAsc] = useState(true);
  const [filterSeverity, setFilterSeverity] = useState<AnomalySeverity | 'all'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const sorted = [...anomalies]
    .filter(a => filterSeverity === 'all' || a.severity === filterSeverity)
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'severity') cmp = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
      else if (sortKey === 'flagged_at') cmp = a.flagged_at.localeCompare(b.flagged_at);
      else cmp = a.avg_mood_score - b.avg_mood_score;
      return sortAsc ? cmp : -cmp;
    });

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(a => !a);
    else { setSortKey(key); setSortAsc(true); }
  };

  const markReviewed = (id: string) =>
    setAnomalies(prev => prev.map(a => a.id === id ? { ...a, reviewed: !a.reviewed } : a));

  const SortIcon = ({ col }: { col: SortKey }) =>
    sortKey === col
      ? (sortAsc ? <ChevronUp size={10} className="text-[#87A96B]" /> : <ChevronDown size={10} className="text-[#87A96B]" />)
      : <ChevronDown size={10} className="text-[#2d3748]" />;

  const unreviewedCritical = anomalies.filter(a => a.severity === 'critical' && !a.reviewed).length;

  return (
    <div className="card flex flex-col" style={{ height: '100%' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1F2937] flex-shrink-0">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} className="text-[#F59E0B]" />
          <span className="text-[13px] font-semibold text-[#E5E7EB] tracking-wide">
            Self-Awareness Anomalies
          </span>
          {unreviewedCritical > 0 && (
            <span className="badge badge-red animate-pulse ml-1">
              {unreviewedCritical} critical
            </span>
          )}
        </div>
        {/* Severity filter */}
        <div className="flex items-center gap-1">
          {(['all', 'critical', 'warning', 'watch'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterSeverity(f)}
              className={`text-[10px] font-medium px-2 py-1 rounded border transition-all duration-150 capitalize ${
                filterSeverity === f
                  ? 'border-[#87A96B]/30 text-[#87A96B] bg-[#87A96B]/8'
                  : 'border-[#1F2937] text-[#4B5563] hover:border-[#2d3748] hover:text-[#9CA3AF]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        {/* Column headers */}
        <div className="grid gap-0 px-4 py-2 border-b border-[#1F2937] bg-[#0a0a0a]"
          style={{ gridTemplateColumns: '1fr 100px 90px 80px 70px 60px' }}>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#4B5563]">User / Detail</span>
          <button
            onClick={() => toggleSort('severity')}
            className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-[#4B5563] hover:text-[#9CA3AF] cursor-pointer transition-colors"
          >
            Severity <SortIcon col="severity" />
          </button>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#4B5563]">Type</span>
          <button
            onClick={() => toggleSort('avg_mood_score')}
            className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-[#4B5563] hover:text-[#9CA3AF] cursor-pointer transition-colors"
          >
            Mood <SortIcon col="avg_mood_score" />
          </button>
          <button
            onClick={() => toggleSort('flagged_at')}
            className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-widest text-[#4B5563] hover:text-[#9CA3AF] cursor-pointer transition-colors"
          >
            Flagged <SortIcon col="flagged_at" />
          </button>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-[#4B5563] text-right">Ack</span>
        </div>

        {/* Rows */}
        {sorted.map(anomaly => {
          const cfg = SEVERITY_CONFIG[anomaly.severity];
          const isExpanded = expandedId === anomaly.id;
          return (
            <div
              key={anomaly.id}
              className={`border-b border-[#111] transition-all duration-150 ${cfg.row} ${anomaly.reviewed ? 'opacity-50' : ''}`}
            >
              <div
                className="grid items-center px-4 py-[9px] cursor-pointer"
                style={{ gridTemplateColumns: '1fr 100px 90px 80px 70px 60px' }}
                onClick={() => setExpandedId(isExpanded ? null : anomaly.id)}
              >
                {/* User */}
                <div className="flex items-center gap-2 min-w-0">
                  <div className={`w-[6px] h-[6px] rounded-full flex-shrink-0 ${cfg.dot}`} />
                  <div className="min-w-0">
                    <div className="font-mono text-[12px] text-[#E5E7EB] font-medium truncate">
                      @{anomaly.username}
                    </div>
                    <div className="text-[10px] text-[#4B5563] truncate">
                      Streak {anomaly.streak_before} → {anomaly.streak_now}
                    </div>
                  </div>
                </div>

                {/* Severity */}
                <span className={cfg.badge}>{cfg.label}</span>

                {/* Type */}
                <span className="text-[11px] text-[#9CA3AF]">
                  {ANOMALY_LABELS[anomaly.anomaly_type]}
                </span>

                {/* Mood bar */}
                <MoodBar score={anomaly.avg_mood_score} />

                {/* Flagged */}
                <span className="font-mono text-[10px] text-[#4B5563]">
                  {formatTimestamp(anomaly.flagged_at)}
                </span>

                {/* Reviewed toggle */}
                <div className="flex justify-end">
                  <button
                    onClick={e => { e.stopPropagation(); markReviewed(anomaly.id); }}
                    className={`p-1 rounded transition-all duration-150 ${
                      anomaly.reviewed
                        ? 'text-[#87A96B] hover:text-[#a8c98a]'
                        : 'text-[#2d3748] hover:text-[#4B5563]'
                    }`}
                    title={anomaly.reviewed ? 'Mark unreviewed' : 'Mark reviewed'}
                  >
                    {anomaly.reviewed ? <Eye size={13} /> : <EyeOff size={13} />}
                  </button>
                </div>
              </div>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="px-4 pb-3 ml-8 animate-slide-in">
                  <div className="bg-[#0a0a0a] border border-[#1F2937] rounded-md p-3 text-[11px] text-[#9CA3AF] leading-relaxed">
                    {anomaly.detail}
                    <div className="flex gap-3 mt-2">
                      <span className="text-[10px] text-[#4B5563]">
                        Last check-in: <span className="text-[#9CA3AF] font-mono">{anomaly.last_checkin_date}</span>
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {sorted.length === 0 && (
          <div className="flex items-center justify-center h-32 text-[#4B5563] text-[12px]">
            No anomalies match the current filter
          </div>
        )}
      </div>
    </div>
  );
}
