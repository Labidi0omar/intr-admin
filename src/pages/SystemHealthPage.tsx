import { useState, useEffect, useRef } from 'react';
import { Server, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { INFRASTRUCTURE_PINGS } from '../data/mockData';
import MetricCard from '../components/MetricCard';

type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';

interface LogEntry {
  id: string;
  ts: string;
  level: LogLevel;
  service: string;
  message: string;
}

const LOG_TEMPLATES: Array<{ level: LogLevel; service: string; message: string }> = [
  { level: 'INFO',  service: 'supabase-auth',    message: 'JWT verified · user session extended' },
  { level: 'INFO',  service: 'daily-reflection',  message: 'Edge function invoked · type=daily · latency 312ms' },
  { level: 'INFO',  service: 'replan-today',       message: 'Plan regenerated · user_id=u_** · week_start=2026-06-09' },
  { level: 'INFO',  service: 'rc-webhook',         message: 'INITIAL_PURCHASE received · product_id=pro_monthly · status=200' },
  { level: 'INFO',  service: 'coach-recap',        message: 'Recap generated · lift_count=4 · session_index=7' },
  { level: 'WARN',  service: 'pending-sync',       message: 'Retry #2 for exercise_log flush · session_id=** stale' },
  { level: 'INFO',  service: 'supabase-db',        message: 'weekly_plans upsert · conflict resolved · plan_version bump' },
  { level: 'INFO',  service: 'ollama',             message: 'phraseObservation() call completed · tokens=214 · 1.2s' },
  { level: 'DEBUG', service: 'gap-detection',      message: 'gapDetection: 0 gaps found for current week plan' },
  { level: 'INFO',  service: 'analytics',          message: 'track(workout_completed) · session_index=3 · energy_score=4' },
  { level: 'WARN',  service: 'rc-webhook',         message: 'RENEWAL_UPCOMING · product_id=pro_annual · renewal_at=+4d' },
  { level: 'INFO',  service: 'delete-account',     message: 'Account deletion flow initiated · all cascade RLS policies applied' },
  { level: 'ERROR', service: 'daily-reflection',   message: 'Anthropic API timeout (>5s) · fallback triggered · status=504' },
  { level: 'INFO',  service: 'sentry',             message: 'reportSilent() captured · context=purchases:getCustomerInfo' },
  { level: 'INFO',  service: 'supabase-auth',      message: 'Google OAuth sign-in · provider=google · new_user=false' },
  { level: 'DEBUG', service: 'plan-sync',          message: 'ensureCurrentWeekPlan() — plan found, no regen needed' },
  { level: 'INFO',  service: 'analytics',          message: 'track(paywall_shown) · paywall_reason=session_gate · session_index=3' },
];

const LEVEL_CFG: Record<LogLevel, { cls: string; bg: string }> = {
  INFO:  { cls: 'text-[#60A5FA]',  bg: 'bg-[#60A5FA]/8' },
  WARN:  { cls: 'text-[#F59E0B]',  bg: 'bg-[#F59E0B]/8' },
  ERROR: { cls: 'text-[#EF4444]',  bg: 'bg-[#EF4444]/8' },
  DEBUG: { cls: 'text-[#4B5563]',  bg: 'bg-transparent' },
};

function genLog(now: Date): LogEntry {
  const t = LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
  const pad = (n: number) => n.toString().padStart(2, '0');
  const ts = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  return { id: Math.random().toString(36).slice(2), ts, ...t };
}

function getInitialLogs(): LogEntry[] {
  const logs: LogEntry[] = [];
  const now = new Date();
  for (let i = 40; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3500 - Math.random() * 2000);
    logs.push(genLog(d));
  }
  return logs;
}

export default function SystemHealthPage() {
  const [logs, setLogs] = useState<LogEntry[]>(getInitialLogs);
  const [filterLevel, setFilterLevel] = useState<LogLevel | 'ALL'>('ALL');
  const [autoScroll, setAutoScroll] = useState(true);
  const logRef = useRef<HTMLDivElement>(null);
  const [pings, setPings] = useState(INFRASTRUCTURE_PINGS);

  // Log pump
  useEffect(() => {
    const t = setInterval(() => {
      const now = new Date();
      setLogs(prev => [genLog(now), ...prev].slice(0, 200));
    }, 1800 + Math.random() * 1200);
    return () => clearInterval(t);
  }, []);

  // Latency jitter
  useEffect(() => {
    const t = setInterval(() => {
      setPings(prev => prev.map(p => ({
        ...p,
        latency_ms: Math.max(8, p.latency_ms + Math.floor((Math.random() - 0.5) * 24)),
      })));
    }, 5000);
    return () => clearInterval(t);
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (autoScroll && logRef.current) logRef.current.scrollTop = 0;
  }, [logs, autoScroll]);

  const filtered = logs.filter(l => filterLevel === 'ALL' || l.level === filterLevel);
  const errorCount = logs.filter(l => l.level === 'ERROR').length;
  const warnCount = logs.filter(l => l.level === 'WARN').length;

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Metrics */}
      <div className="grid grid-cols-4 gap-3 flex-shrink-0">
        <MetricCard label="Services Online" value={`${pings.filter(p => p.status === 'operational').length} / ${pings.length}`} subValue="All systems nominal" icon={Server} accent="sage" />
        <MetricCard label="Log Errors (session)" value={errorCount} subValue="Since dashboard open" icon={AlertCircle} accent="red" />
        <MetricCard label="Warnings (session)" value={warnCount} subValue="Non-critical advisories" icon={CheckCircle} accent="amber" />
        <MetricCard label="Avg Supabase Latency" value={`${pings.find(p => p.name === 'Database')?.latency_ms ?? 18}ms`} subValue="Auth + DB combined" icon={Clock} accent="blue" mono />
      </div>

      {/* Service status grid */}
      <div className="flex gap-3 flex-shrink-0">
        {pings.map(ping => {
          const isOk = ping.status === 'operational';
          return (
            <div key={ping.name} className="card flex-1 p-3 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-[#9CA3AF]">{ping.name}</span>
                <div className={`w-[6px] h-[6px] rounded-full ${isOk ? 'bg-[#87A96B] dot-pulse' : 'bg-[#EF4444]'}`} />
              </div>
              <div className={`text-[11px] font-medium ${isOk ? 'text-[#87A96B]' : 'text-[#FCA5A5]'}`}>
                {isOk ? 'Operational' : 'Down'}
              </div>
              <div className="font-mono text-[12px] text-[#E5E7EB] font-bold">{ping.latency_ms}ms</div>
            </div>
          );
        })}
      </div>

      {/* Log viewer */}
      <div className="card flex flex-col flex-1 min-h-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#1F2937] flex-shrink-0 gap-3">
          <div className="flex items-center gap-2">
            <Server size={13} className="text-[#87A96B]" />
            <span className="text-[13px] font-semibold text-[#E5E7EB]">System Log Stream</span>
            <div className="dot-pulse ml-1" />
            <span className="font-mono text-[10px] text-[#4B5563]">{logs.length} entries</span>
          </div>
          <div className="flex items-center gap-2">
            {(['ALL', 'INFO', 'WARN', 'ERROR', 'DEBUG'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilterLevel(f)}
                className={`text-[10px] font-mono font-medium px-2 py-1 rounded border transition-all ${
                  filterLevel === f
                    ? 'border-[#87A96B]/30 text-[#87A96B] bg-[#87A96B]/8'
                    : 'border-[#1F2937] text-[#4B5563] hover:text-[#9CA3AF]'
                }`}
              >
                {f}
              </button>
            ))}
            <div className="w-px h-4 bg-[#1F2937]" />
            <button
              onClick={() => setAutoScroll(a => !a)}
              className={`text-[10px] font-medium px-2 py-1 rounded border transition-all ${
                autoScroll
                  ? 'border-[#87A96B]/30 text-[#87A96B] bg-[#87A96B]/8'
                  : 'border-[#1F2937] text-[#4B5563]'
              }`}
            >
              Auto-scroll
            </button>
          </div>
        </div>

        {/* Log entries */}
        <div
          ref={logRef}
          className="flex-1 overflow-y-auto font-mono text-[11px] p-3 space-y-[1px]"
          style={{ background: '#040404' }}
        >
          {filtered.map(log => {
            const cfg = LEVEL_CFG[log.level];
            return (
              <div
                key={log.id}
                className={`flex items-start gap-3 px-2 py-[4px] rounded hover:bg-white/[0.02] ${log.level === 'ERROR' ? 'bg-[#EF4444]/[0.04]' : ''}`}
              >
                <span className="text-[#2d3748] w-16 flex-shrink-0">{log.ts}</span>
                <span className={`font-bold w-12 flex-shrink-0 ${cfg.cls}`}>{log.level}</span>
                <span className="text-[#4B5563] w-36 flex-shrink-0 truncate">{log.service}</span>
                <span className="text-[#9CA3AF] flex-1">{log.message}</span>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="flex items-center justify-center h-32 text-[#4B5563]">No logs match filter</div>
          )}
        </div>
      </div>
    </div>
  );
}
