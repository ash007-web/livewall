import type { ReactNode } from 'react';
import type { CountdownInfo, DeadlineUrgency } from '../types/schedule';
import { formatDateRange } from '../lib/dateEngine';

interface CountdownCardProps {
  label: string;
  countdown: CountdownInfo | null;
  icon: ReactNode;
  accentBg: string;
}

const URGENCY_BADGE: Record<DeadlineUrgency, { text: string; classes: string }> = {
  due_today: { text: 'DUE TODAY', classes: 'bg-rose-500 text-white' },
  urgent: { text: 'TOMORROW', classes: 'bg-[#FFBE00] text-black' },
  approaching: { text: 'APPROACHING', classes: 'bg-[#FFBE00] text-black' },
  upcoming: { text: 'UPCOMING', classes: 'bg-sky-300 text-black' },
  standard: { text: 'ON TRACK', classes: 'bg-emerald-300 text-black' },
  past: { text: 'PAST', classes: 'bg-neutral-300 text-black' },
};

export function CountdownCard({
  label,
  countdown,
  icon,
  accentBg,
}: CountdownCardProps) {
  const badge = countdown ? URGENCY_BADGE[countdown.urgency] : null;

  return (
    <div className={`nb-card ${accentBg} p-3 flex flex-col justify-between gap-2`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-extrabold uppercase tracking-wider text-neutral-800 flex items-center gap-1.5 truncate">
          {icon}
          {label}
        </span>
        {badge && (
          <span className={`nb-badge px-1.5 py-0.5 font-mono font-bold text-[10px] shrink-0 ${badge.classes}`}>
            {badge.text}
          </span>
        )}
      </div>

      {countdown ? (
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <div className="text-sm xl:text-base font-bold text-black leading-tight truncate">
              {countdown.event.title}
            </div>
            <div className="font-mono text-xs font-semibold text-neutral-700 mt-0.5">
              {formatDateRange(countdown.event.startDate, countdown.event.endDate)}
            </div>
          </div>

          <div className="nb-card-sm bg-white px-2.5 py-1 text-center shrink-0">
            <div className="font-mono font-extrabold text-lg xl:text-xl leading-none text-black">
              {countdown.isOngoing ? 'NOW' : `${countdown.daysRemaining}d`}
            </div>
            <div className="text-[9px] font-bold uppercase text-neutral-600">
              {countdown.isOngoing ? 'Ongoing' : 'Left'}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-sm font-bold text-neutral-600">No upcoming events</div>
      )}
    </div>
  );
}
