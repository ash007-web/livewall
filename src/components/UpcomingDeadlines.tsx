import { useEffect, useRef } from 'react';
import type { CountdownInfo, DeadlineUrgency, ProjectStatus } from '../types/schedule';
import { formatDateRange } from '../lib/dateEngine';

interface UpcomingDeadlinesProps {
  status: ProjectStatus;
}

const TARGET_SPEED_PX_PER_SEC = 30;

function getUrgencyTextClass(urgency: DeadlineUrgency): string {
  if (urgency === 'due_today') return 'text-[#DC2626] font-extrabold';
  if (urgency === 'urgent') return 'text-[#D97706] font-extrabold';
  if (urgency === 'approaching') return 'text-[#B45309] font-bold';
  if (urgency === 'upcoming') return 'text-[#5422C1] font-bold';
  return 'text-[#703BF1] font-bold';
}

function MilestoneItem({
  item,
  className = '',
}: {
  item: CountdownInfo;
  className?: string;
}) {
  const urgencyColor = getUrgencyTextClass(item.urgency);

  return (
    <div
      className={`border-l border-[#171717]/25 pl-3.5 flex flex-col justify-between gap-1.5 min-w-0 ${className}`}
    >
      <div className="flex items-baseline justify-between gap-2 font-mono text-[clamp(0.8125rem,0.98vw,1.5rem)]">
        <span className="font-semibold text-[#171717]/80 truncate">
          {formatDateRange(item.event.startDate, item.event.endDate)}
        </span>
        <span className={`shrink-0 ${urgencyColor}`}>
          {item.shortLabel}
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
}

export function UpcomingDeadlines({ status }: UpcomingDeadlinesProps) {
  const milestones = status.upcomingDeadlines;
  const shouldMarquee = milestones.length > 3;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!shouldMarquee || !container || !track) return;

    const updateMetrics = () => {
      const containerWidth = container.clientWidth;
      if (containerWidth <= 0) return;
      // Keep ~3 visible milestones across the container width
      const itemWidth = Math.max(220, containerWidth / 3);
      track.style.setProperty('--milestone-item-width', `${itemWidth}px`);

      const singleSetWidth = itemWidth * milestones.length;
      const durationSec = Math.max(12, singleSetWidth / TARGET_SPEED_PX_PER_SEC);
      track.style.setProperty('--marquee-duration', `${durationSec.toFixed(2)}s`);
    };

    updateMetrics();
    const ro = new ResizeObserver(updateMetrics);
    ro.observe(container);
    return () => ro.disconnect();
  }, [shouldMarquee, milestones.length]);

  return (
    <section className="border-t border-[#171717]/20 pt-3 xl:pt-4 shrink-0">
      <div className="font-mono text-[clamp(0.75rem,0.88vw,1.35rem)] font-semibold uppercase tracking-[0.14em] text-[#171717]/60 mb-2.5 xl:mb-3">
        Upcoming Milestones
      </div>

      {milestones.length === 0 ? (
        <div className="text-sm font-medium text-[#171717]/60">
          All scheduled milestones completed.
        </div>
      ) : !shouldMarquee ? (
        <div className="grid grid-cols-3 gap-5 xl:gap-7">
          {milestones.map((item) => (
            <MilestoneItem key={item.event.id} item={item} />
          ))}
        </div>
      ) : (
        <div
          ref={containerRef}
          className="w-full overflow-hidden milestone-marquee-mask"
        >
          <div ref={trackRef} className="milestone-marquee-track">
            {[0, 1].map((copyIdx) => (
              <div key={copyIdx} className="flex shrink-0">
                {milestones.map((item) => (
                  <div
                    key={`${copyIdx}-${item.event.id}`}
                    className="shrink-0 pr-5 xl:pr-7"
                    style={{ width: 'var(--milestone-item-width, 360px)' }}
                  >
                    <MilestoneItem item={item} className="h-full" />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
