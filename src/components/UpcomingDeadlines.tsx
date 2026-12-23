import type { DeadlineUrgency, ProjectStatus } from '../types/schedule';
import { formatDateRange } from '../lib/dateEngine';

interface UpcomingDeadlinesProps {
  status: ProjectStatus;
}

function getUrgencyTextClass(urgency: DeadlineUrgency): string {
  if (urgency === 'due_today') return 'text-[#DC2626]';
  if (urgency === 'approaching') return 'text-[#D97706]';
  return 'text-[#703BF1]';
}

export function UpcomingDeadlines({ status }: UpcomingDeadlinesProps) {
  const nearestThree = status.upcomingDeadlines.slice(0, 3);

  return (
    <section className="border-t border-[#171717]/20 pt-3 xl:pt-4 shrink-0">
      <div className="font-mono text-[clamp(0.75rem,0.88vw,1.35rem)] font-semibold uppercase tracking-[0.14em] text-[#171717]/60 mb-2.5 xl:mb-3">
        Next Three Milestones
      </div>

      {nearestThree.length === 0 ? (
        <div className="text-sm font-medium text-[#171717]/60">
          All scheduled milestones completed.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-5 xl:gap-7">
          {nearestThree.map((item) => {
            const urgencyColor = getUrgencyTextClass(item.urgency);
            return (
              <div
                key={item.event.id}
                className="border-l border-[#171717]/25 pl-3.5 flex flex-col justify-between gap-1.5 min-w-0"
              >
                <div className="flex items-baseline justify-between gap-2 font-mono text-[clamp(0.8125rem,0.98vw,1.5rem)]">
                  <span className="font-semibold text-[#171717]/80 truncate">
                    {formatDateRange(item.event.startDate, item.event.endDate)}
                  </span>
                  <span className={`font-bold shrink-0 ${urgencyColor}`}>
                    {item.isOngoing ? 'TODAY' : `${item.daysRemaining}D`}
                  </span>
                </div>

                <h3 className="font-grotesk font-bold text-[clamp(1.0625rem,1.3vw,2rem)] text-[#171717] leading-[1.15] line-clamp-2">
                  {item.event.title}
                </h3>

                <p className="text-[clamp(0.78rem,0.91vw,1.35rem)] text-[#171717]/80 leading-snug line-clamp-2">
                  {item.event.submissionRequirements[0] ??
                    item.event.activities[0] ??
                    ''}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
