import type { DeadlineUrgency, OfficialSchedule, ProjectStatus } from '../types/schedule';
import { diffCalendarDays, formatDateRange, formatDisplayDate } from '../lib/dateEngine';

interface TelemetryPanelProps {
  schedule: OfficialSchedule;
  status: ProjectStatus;
}

function urgencyAccent(urgency: DeadlineUrgency | undefined): string {
  if (urgency === 'due_today') return 'text-rose-300';
  if (urgency === 'approaching') return 'text-amber-300';
  return 'text-white';
}

export function TelemetryPanel({ schedule, status }: TelemetryPanelProps) {
  const primaryPhase = status.activePhases[0] ?? null;
  const daysLeftInPhase = primaryPhase
    ? Math.max(0, diffCalendarDays(status.currentDateStr, primaryPhase.endDate))
    : 0;

  const scrum = status.nextScrumReview;
  const evalOrDeadline = status.nextEvaluation ?? status.nearestDeadline;
  const devTarget = status.mandatoryCompletionCountdown;

  return (
    <aside className="violet-panel text-[#F8F7F5] h-full flex flex-col justify-between pl-10 pr-6 py-6 xl:pl-14 xl:pr-9 xl:py-8 2xl:pl-20 2xl:pr-12 2xl:py-12">
      {/* Live Digital Clock & Date */}
      <div className="border-b border-white/20 pb-4 xl:pb-5">
        <div className="font-mono text-[11px] xl:text-xs 2xl:text-sm uppercase tracking-[0.14em] text-white/70">
          {status.currentDayName} · {formatDisplayDate(status.currentDateStr)}
        </div>
        <div className="font-grotesk font-bold tabular-nums tracking-tight leading-none mt-1.5 text-[clamp(2.25rem,3.4vw,5.25rem)]">
          {status.currentTimeStr}
        </div>
      </div>

      {/* Oversized Phase Countdown */}
      <div className="border-b border-white/20 py-4 xl:py-6 flex flex-col justify-center">
        <div className="font-mono text-[10px] xl:text-xs 2xl:text-sm uppercase tracking-[0.14em] text-white/70">
          Phase Countdown
        </div>
        <div className="flex items-baseline gap-3 mt-1">
          <span className="font-grotesk font-bold tabular-nums leading-none tracking-tight text-[clamp(3.5rem,5.5vw,8.5rem)]">
            {String(daysLeftInPhase).padStart(2, '0')}
          </span>
          <span className="font-mono text-xs xl:text-sm 2xl:text-base uppercase tracking-wider text-white/80 leading-tight">
            Days Left
            <br />
            In Phase
          </span>
        </div>
      </div>

      {/* Next Scrum Review & Next Evaluation */}
      <div className="border-b border-white/20 py-4 space-y-4">
        {scrum && (
          <div className="flex items-baseline justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-[10px] xl:text-xs uppercase tracking-[0.12em] text-white/65">
                Next Scrum Review
              </div>
              <div className="font-grotesk font-bold text-sm xl:text-base 2xl:text-xl truncate">
                {scrum.event.title}
              </div>
              <div className="font-mono text-[11px] xl:text-xs text-white/70">
                {formatDisplayDate(scrum.event.startDate)}
              </div>
            </div>
            <div
              className={`font-grotesk font-bold text-xl xl:text-2xl 2xl:text-3xl tabular-nums shrink-0 ${urgencyAccent(
                scrum.urgency
              )}`}
            >
              {scrum.isOngoing ? 'TODAY' : `${scrum.daysRemaining}D`}
            </div>
          </div>
        )}

        {evalOrDeadline && (
          <div className="flex items-baseline justify-between gap-3 pt-2 border-t border-white/10">
            <div className="min-w-0">
              <div className="font-mono text-[10px] xl:text-xs uppercase tracking-[0.12em] text-white/65">
                Next Evaluation
              </div>
              <div className="font-grotesk font-bold text-sm xl:text-base 2xl:text-xl truncate">
                {evalOrDeadline.event.title}
              </div>
              <div className="font-mono text-[11px] xl:text-xs text-white/70">
                {formatDateRange(
                  evalOrDeadline.event.startDate,
                  evalOrDeadline.event.endDate
                )}
              </div>
            </div>
            <div
              className={`font-grotesk font-bold text-xl xl:text-2xl 2xl:text-3xl tabular-nums shrink-0 ${urgencyAccent(
                evalOrDeadline.urgency
              )}`}
            >
              {evalOrDeadline.isOngoing
                ? 'TODAY'
                : `${evalOrDeadline.daysRemaining}D`}
            </div>
          </div>
        )}
      </div>

      {/* Mandatory Development Completion */}
      <div className="pt-3 flex items-baseline justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] xl:text-xs uppercase tracking-[0.12em] text-white/65">
            Mandatory 100% Dev
          </div>
          <div className="font-mono text-xs xl:text-sm 2xl:text-base font-semibold text-white mt-0.5">
            {formatDisplayDate(schedule.mandatoryCompletionDate)}
          </div>
        </div>
        {devTarget && (
          <div className="font-grotesk font-bold text-lg xl:text-xl 2xl:text-2xl tabular-nums text-white/95 shrink-0">
            {devTarget.daysRemaining}D
          </div>
        )}
      </div>
    </aside>
  );
}
