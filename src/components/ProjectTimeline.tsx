import { Check, Flag, GitCommitHorizontal } from 'lucide-react';
import type { OfficialSchedule, ProjectStatus, ScheduleEvent } from '../types/schedule';
import { formatDisplayDate, isDateInRange } from '../lib/dateEngine';

interface ProjectTimelineProps {
  schedule: OfficialSchedule;
  status: ProjectStatus;
}

function getMilestoneBadgeColor(evt: ScheduleEvent, state: 'past' | 'current' | 'upcoming'): string {
  if (state === 'current') return 'bg-[#FFBE00] text-black';
  if (state === 'past') return 'bg-neutral-200 text-neutral-600';
  if (evt.category === 'scrum_review') return 'bg-[#E8DAFF] text-[#6200EE]';
  if (evt.category === 'evaluation') return 'bg-sky-200 text-black';
  if (evt.category === 'submission') return 'bg-rose-200 text-black';
  return 'bg-white text-black';
}

export function ProjectTimeline({ schedule, status }: ProjectTimelineProps) {
  const milestones = schedule.events.filter((e) => e.isTimelineMilestone);

  return (
    <section className="nb-card bg-white px-4 py-3 flex flex-col justify-between gap-2 shrink-0">
      <div className="flex items-center justify-between">
        <h3 className="text-sm xl:text-base font-bold uppercase tracking-wide text-black flex items-center gap-2">
          <GitCommitHorizontal className="w-4 h-4 text-[#6200EE]" strokeWidth={2.5} />
          Official Project Timeline
        </h3>
        <div className="flex items-center gap-3 text-[11px] font-mono font-bold">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-neutral-300 border border-black inline-block" />
            Past
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#FFBE00] border border-black inline-block" />
            Current
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#E8DAFF] border border-black inline-block" />
            Scrum
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-200 border border-black inline-block" />
            Eval
          </span>
        </div>
      </div>

      <div className="relative pt-1">
        <div className="grid grid-flow-col auto-cols-fr gap-2">
          {milestones.map((evt) => {
            const isCurrent = isDateInRange(
              status.currentDateStr,
              evt.startDate,
              evt.endDate
            );
            const isPast = !isCurrent && evt.endDate < status.currentDateStr;
            const state = isCurrent ? 'current' : isPast ? 'past' : 'upcoming';
            const colorClasses = getMilestoneBadgeColor(evt, state);

            return (
              <div
                key={evt.id}
                className={`nb-card-sm p-2 flex flex-col justify-between gap-1 ${colorClasses} ${
                  isCurrent ? 'ring-2 ring-[#6200EE]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[10px] font-extrabold truncate">
                    {formatDisplayDate(evt.startDate).replace(' 2026', '').replace(' 2027', '')}
                  </span>
                  {isPast ? (
                    <Check className="w-3 h-3 shrink-0" strokeWidth={3} />
                  ) : isCurrent ? (
                    <Flag className="w-3 h-3 shrink-0" strokeWidth={3} />
                  ) : null}
                </div>
                <div className="text-[11px] font-bold leading-tight line-clamp-2">
                  {evt.title}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
