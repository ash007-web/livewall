import type {
  CountdownInfo,
  DailyPriority,
  OfficialSchedule,
  ProjectPhase,
  ScheduleEvent,
} from '../types/schedule';
import { classifyUrgency, diffCalendarDays } from './dateEngine';

/**
 * Determines the most relevant daily priority using the official priority order:
 * 1. Official deadline or evaluation occurring today (single-day or window start/end today).
 * 2. Ongoing Scrum review or evaluation window.
 * 3. Immediately approaching submission deadline (<= 3 days).
 * 4. Current phase's official activities and deliverables.
 * 5. Next relevant scheduled activity (or post-completion fallback).
 */
export function computeDailyPriority(
  schedule: OfficialSchedule,
  currentDateStr: string,
  activePhases: ProjectPhase[],
  overlappingEvents: ScheduleEvent[],
  nearestDeadline: CountdownInfo | null
): DailyPriority {
  // 1. Official deadline or evaluation occurring today (single-day or start/end today)
  const todayExact = overlappingEvents.filter(
    (e) => e.startDate === currentDateStr || e.endDate === currentDateStr
  );
  if (todayExact.length > 0) {
    const primaryEvt = todayExact[0];
    const secondary =
      primaryEvt.submissionRequirements[0] ??
      primaryEvt.activities[0] ??
      null;
    return {
      primary: primaryEvt.title,
      supporting: secondary,
      urgency: 'due_today',
    };
  }

  // 2. Ongoing Scrum review or evaluation window
  if (overlappingEvents.length > 0) {
    const ongoing = overlappingEvents[0];
    const daysToEnd = diffCalendarDays(currentDateStr, ongoing.endDate);
    return {
      primary: ongoing.title,
      supporting:
        ongoing.submissionRequirements[0] ?? ongoing.activities[0] ?? null,
      urgency: daysToEnd <= 1 ? 'urgent' : 'due_today',
    };
  }

  // 3. Immediately approaching submission / milestone deadline (<= 3 days)
  if (nearestDeadline && nearestDeadline.daysRemaining <= 3) {
    const evt = nearestDeadline.event;
    return {
      primary: `${evt.title} (${nearestDeadline.shortLabel})`,
      supporting: evt.submissionRequirements[0] ?? evt.activities[0] ?? null,
      urgency: nearestDeadline.urgency,
    };
  }

  // 4. Current phase's official activities and deliverables
  if (activePhases.length > 0) {
    const phase = activePhases[0];
    return {
      primary: phase.submissionRequirements[0] ?? phase.activities[0] ?? phase.name,
      supporting: phase.submissionRequirements[1] ?? phase.activities[1] ?? null,
      urgency: nearestDeadline ? nearestDeadline.urgency : 'standard',
    };
  }

  // 5. Next relevant scheduled activity or end-of-project state
  if (nearestDeadline) {
    return {
      primary: nearestDeadline.event.title,
      supporting:
        nearestDeadline.event.submissionRequirements[0] ??
        nearestDeadline.event.activities[0] ??
        null,
      urgency: classifyUrgency(nearestDeadline.daysRemaining),
    };
  }

  if (currentDateStr > schedule.finalSubmissionDate) {
    return {
      primary: 'All scheduled Mini Project 1 milestones completed.',
      supporting: 'Final evaluation and documentation cycle concluded.',
      urgency: 'standard',
    };
  }

  return {
    primary: 'Prepare for project commencement.',
    supporting: null,
    urgency: 'standard',
  };
}
