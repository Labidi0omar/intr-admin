import { useState, useEffect, useRef } from 'react';
import { Activity, Zap } from 'lucide-react';
import { generateStreamEvent, getInitialStreamEvents, type StreamEvent } from '../data/mockData';
import { timeAgo } from '../utils/dateUtils';

const COLOR_MAP: Record<StreamEvent['color'], string> = {
  sage:   '#87A96B',
  blue:   '#60A5FA',
  amber:  '#F59E0B',
  purple: '#A78BFA',
  red:    '#EF4444',
};

const DOT_BG: Record<StreamEvent['color'], string> = {
  sage:   'bg-[#87A96B]/15',
  blue:   'bg-[#60A5FA]/15',
  amber:  'bg-[#F59E0B]/15',
  purple: 'bg-[#A78BFA]/15',
  red:    'bg-[#EF4444]/15',
};

export default function LiveActivityStream() {
  const [events, setEvents] = useState<StreamEvent[]>(() => getInitialStreamEvents());
  const [isPaused, setIsPaused] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Age labels ticker
  useEffect(() => {
    const tick = setInterval(() => {
      setEvents(prev =>
        prev.map(ev => ({ ...ev, age_label: timeAgo(ev.timestamp) }))
      );
    }, 5000);
    return () => clearInterval(tick);
  }, []);

  // New event pump — fires every 2.4–4.8s
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const delay = 2400 + Math.random() * 2400;
      timeout = setTimeout(() => {
        if (!isPaused) {
          const ev = generateStreamEvent();
          ev.age_label = 'just now';
          setEvents(prev => [ev, ...prev].slice(0, 40));
        }
        schedule();
      }, delay);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, [isPaused]);

  // Auto-scroll to top when new event arrives
  useEffect(() => {
    if (!isPaused && listRef.current) {
      listRef.current.scrollTop = 0;
    }
  }, [events, isPaused]);

  return (
    <div className="card flex flex-col" style={{ height: '100%' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#1F2937]">
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-[#87A96B]" />
          <span className="text-[13px] font-semibold text-[#E5E7EB] tracking-wide">Live Activity</span>
          <div className="dot-pulse ml-1" />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPaused(p => !p)}
            className={`text-[11px] font-medium px-2 py-1 rounded border transition-all duration-150 ${
              isPaused
                ? 'border-[#F59E0B]/30 text-[#FCD34D] bg-[#F59E0B]/8 hover:bg-[#F59E0B]/12'
                : 'border-[#1F2937] text-[#4B5563] hover:border-[#2d3748] hover:text-[#9CA3AF]'
            }`}
          >
            {isPaused ? '▶ Resume' : '⏸ Pause'}
          </button>
          <span className="font-mono text-[10px] text-[#4B5563]">{events.length} events</span>
        </div>
      </div>

      {/* Stream */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto px-3 py-2 space-y-[2px]"
        style={{ scrollBehavior: 'smooth' }}
      >
        {events.map((ev, i) => (
          <div
            key={ev.id}
            className={`flex items-start gap-3 px-2 py-[7px] rounded-md transition-all duration-150 hover:bg-white/[0.02] group ${
              i === 0 ? 'stream-item' : ''
            }`}
          >
            {/* Dot */}
            <div className={`mt-[3px] w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${DOT_BG[ev.color]}`}>
              <Zap size={9} style={{ color: COLOR_MAP[ev.color] }} strokeWidth={2.5} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <p
                className="text-[12px] leading-[1.45] text-[#D1D5DB] group-hover:text-[#E5E7EB] transition-colors"
                style={{ wordBreak: 'break-word' }}
              >
                {ev.message}
              </p>
            </div>

            {/* Time */}
            <span className="font-mono text-[10px] text-[#4B5563] mt-[2px] flex-shrink-0 whitespace-nowrap">
              {ev.age_label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
