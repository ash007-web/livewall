import type { DeadlineUrgency, ProjectStatus } from '../types/schedule';
import { formatDateRange } from '../lib/dateEngine';

interface ActivePhaseProps {
  status: ProjectStatus;
}

function stripPhasePrefix(name: string): string {
  return name.replace(/^Phase\s+\d+\s*:\s*/i, '');
}

function extractPhaseCode(name: string): string {
  const match = /^Phase\s+(\d+)/i.exec(name);
  return match ? `PHASE ${match[1].padStart(2, '0')}` : 'ACTIVE PHASE';
}

function formatEditorialLines(title: string): string[] {
  const commaParts = title.split(/,\s*/);
  const lines: string[] = [];

  commaParts.forEach((part, idx) => {
    const suffix = idx < commaParts.length - 1 ? ',' : '';
    const ampIdx = part.indexOf(' & ');
    if (ampIdx !== -1) {
      const before = part.slice(0, ampIdx).trim();
      const after = part.slice(ampIdx + 1).trim();
      if (before) lines.push(before);
      if (after) lines.push(`${after}${suffix}`);
    } else {
      lines.push(`${part.trim()}${suffix}`);
    }
  });

  return lines.filter(Boolean);
}

function renderLineWithAccent(line: string) {
  if (!line.startsWith('& ')) {
    return line;
  }
  return (
    <>
      <span className="font-grotesk font-bold text-[#703BF1] mr-[0.14em]">
        &amp;
      </span>
      <span>{line.slice(2)}</span>
    </>
  );
}

function getPriorityTextClass(urgency: DeadlineUrgency): string {
  if (urgency === 'due_today') return 'text-[#DC2626] font-bold';
  if (urgency === 'urgent') return 'text-[#D97706] font-bold';
  if (urgency === 'approaching') return 'text-[#B45309] font-semibold';
  if (urgency === 'upcoming') return 'text-[#5422C1] font-semibold';
  return 'text-[#171717] font-semibold';
}

export function ActivePhase({ status }: ActivePhaseProps) {
  const primaryPhase = status.activePhases[0] ?? null;
  const overlappingPhase = status.activePhases[1] ?? null;
  const phaseKey = primaryPhase?.id ?? status.projectState;

  const rawHeadline = primaryPhase
    ? stripPhasePrefix(primaryPhase.name)
    : status.projectState === 'before_start'
      ? 'Pre-Commencement Preparation'
      : 'Project Cycle Completed';

  const lines = formatEditorialLines(rawHeadline);
  const isDenseHeadline = lines.length >= 3 || rawHeadline.length > 28;

  const phaseCode = primaryPhase
    ? extractPhaseCode(primaryPhase.name)
    : status.projectState === 'before_start'
      ? 'PRE-START'
      : 'COMPLETED';

  const priority = status.dailyPriority;

  return (
    <section
      key={phaseKey}
      className="flex flex-col justify-center gap-4 xl:gap-5 2xl:gap-7 py-2 min-h-0"
    >
      {/* Eyebrow + Official Date Range + Memphis geometric accent */}
      <div className="flex items-center gap-3 flex-wrap animate-editorial-in">
        <span className="inline-block w-3 h-3 bg-[#703BF1] rounded-[1px] shrink-0" />
        <span className="font-mono text-xs xl:text-sm 2xl:text-base font-semibold uppercase tracking-[0.14em] text-[#703BF1]">
          {phaseCode}
        </span>
        {primaryPhase && (
          <>
            <span className="font-mono text-xs text-[#171717]/30">—</span>
            <span className="font-mono text-xs xl:text-sm 2xl:text-base font-medium uppercase tracking-wider text-[#171717]/75">
              {formatDateRange(primaryPhase.startDate, primaryPhase.endDate)}
            </span>
          </>
        )}
        {overlappingPhase && (
          <span className="font-mono text-[11px] xl:text-xs font-semibold uppercase tracking-wider text-[#5422C1] border-l-2 border-[#703BF1] pl-2.5">
            + {stripPhasePrefix(overlappingPhase.name)} (
            {formatDateRange(
              overlappingPhase.startDate,
              overlappingPhase.endDate
            )}
            )
          </span>
        )}
      </div>

      {/* Swiss Editorial Magazine Headline */}
      <h2
        className={`font-display uppercase text-[#171717] tracking-[-0.035em] leading-[0.91] -ml-[0.03em] animate-editorial-stagger-1 ${
          isDenseHeadline
            ? 'text-[clamp(2rem,3.45vw,5.1rem)]'
            : 'text-[clamp(2.35rem,4.1vw,6rem)]'
        }`}
      >
        {lines.map((line, i) => (
          <span key={`${line}-${i}`} className="block">
            {renderLineWithAccent(line)}
          </span>
        ))}
      </h2>

      {/* Essential Activities & Today's Priority */}
      <div className="grid grid-cols-12 gap-6 pt-3 border-t border-[#171717]/15 animate-editorial-stagger-2">
        <div className="col-span-7 border-l-2 border-[#703BF1] pl-3.5 space-y-1">
          <div className="font-mono text-[10px] xl:text-xs font-semibold uppercase tracking-[0.14em] text-[#171717]/55">
            Essential Activities
          </div>
          {primaryPhase ? (
            <ul className="space-y-0.5 text-xs xl:text-sm 2xl:text-lg font-medium text-[#171717]/90 leading-snug">
              {primaryPhase.activities.slice(0, 3).map((act) => (
                <li key={act}>— {act}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs xl:text-sm 2xl:text-lg font-medium text-[#171717]/80 leading-snug">
              {status.projectState === 'before_start'
                ? 'Awaiting official project commencement.'
                : 'Official Mini Project 1 schedule concluded.'}
            </p>
          )}
        </div>

        <div className="col-span-5 border-l border-[#171717]/20 pl-3.5 space-y-1">
          <div className="font-mono text-[10px] xl:text-xs font-semibold uppercase tracking-[0.14em] text-[#171717]/55">
            Today&apos;s Priority
          </div>
          <div
            className={`text-xs xl:text-sm 2xl:text-lg leading-snug ${getPriorityTextClass(
              priority.urgency
            )}`}
          >
            {priority.primary}
          </div>
          {priority.supporting && (
            <p className="text-[11px] xl:text-xs 2xl:text-base font-medium text-[#171717]/75 leading-snug">
              {priority.supporting}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
