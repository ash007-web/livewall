import type { ProjectStatus } from '../types/schedule';
import { formatDisplayDate } from '../lib/dateEngine';

interface ProgressIndicatorProps {
  status: ProjectStatus;
}

export function ProgressIndicator({ status }: ProgressIndicatorProps) {
  const hasCurrentTarget = status.scheduledCompletionTarget !== null;
  const targetHeading = hasCurrentTarget ? 'Scheduled Target:' : 'Next Target:';
  const targetValue = hasCurrentTarget
    ? `${status.scheduledCompletionTarget}%`
    : status.nextCompletionTarget
      ? `${status.nextCompletionTarget.target}% BY ${formatDisplayDate(status.nextCompletionTarget.date).toUpperCase()}`
      : '—';

  return (
    <section className="space-y-2 shrink-0">
      <div className="flex items-baseline justify-between gap-4 font-mono text-[11px] xl:text-xs 2xl:text-sm uppercase tracking-wider">
        <div className="flex items-baseline gap-2.5">
          <span className="font-semibold text-[#171717]/65">
            Timeline Elapsed (01 Dec – 15 Mar)
          </span>
          <span className="font-grotesk font-bold text-sm xl:text-base 2xl:text-lg text-[#703BF1]">
            {status.timelineElapsedPercent.toFixed(1)}%
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-semibold text-[#171717]/65">
            {targetHeading}
          </span>
          <span className="font-grotesk font-bold text-xs xl:text-sm 2xl:text-base text-[#171717]">
            {targetValue}
          </span>
        </div>
      </div>

      <div className="w-full h-1.5 xl:h-2 bg-[#EDE9F4] rounded-[1px] overflow-hidden hairline-inset">
        <div
          className="h-full bg-[#703BF1] transition-all duration-700 ease-out"
          style={{
            width: `${Math.min(100, Math.max(0, status.timelineElapsedPercent))}%`,
          }}
        />
      </div>
    </section>
  );
}
