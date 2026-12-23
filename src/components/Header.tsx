import type { OfficialSchedule, ProjectStatus } from '../types/schedule';

interface HeaderProps {
  schedule: OfficialSchedule;
  status: ProjectStatus;
  isOnline: boolean;
}

export function Header({ schedule, status, isOnline }: HeaderProps) {
  const weekLabel =
    status.projectState === 'before_start'
      ? 'PRE-START'
      : status.projectState === 'post_completion'
        ? 'COMPLETED'
        : `WEEK ${String(status.projectWeek).padStart(2, '0')} / ${status.totalProjectWeeks}`;

  return (
    <header className="flex items-baseline justify-between gap-4 pb-3 border-b border-[#171717]/20 shrink-0">
      <div className="flex items-baseline gap-3 min-w-0">
        <h1 className="font-grotesk font-bold text-lg xl:text-2xl 2xl:text-3xl tracking-tight uppercase text-[#171717] shrink-0">
          {schedule.courseTitle}.
        </h1>
        <span className="font-mono text-xs xl:text-sm text-[#703BF1] font-semibold">
          /
        </span>
        <span className="font-mono text-xs xl:text-sm 2xl:text-base font-medium tracking-wider uppercase text-[#171717]/75 truncate">
          {schedule.program} · S06
        </span>
      </div>

      <div className="flex items-center gap-4 shrink-0 font-mono text-xs xl:text-sm 2xl:text-base">
        <span className="font-semibold tracking-wider text-[#171717]/75">
          {schedule.courseCode}
        </span>
        <span className="text-[#171717]/30">|</span>
        <span className="font-semibold tracking-wider text-[#171717]">
          {weekLabel}
        </span>
        <span
          className={`w-2 h-2 rounded-[1px] ${
            isOnline ? 'bg-[#703BF1]' : 'bg-amber-600'
          }`}
          title={isOnline ? 'Schedule synced' : 'Offline cached schedule'}
        />
      </div>
    </header>
  );
}
