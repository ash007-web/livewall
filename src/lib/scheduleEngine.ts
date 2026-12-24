import type {
  CountdownInfo,
  EventCategory,
  OfficialSchedule,
  ProjectPhase,
  ProjectStatus,
  ScheduleEvent,
} from '../types/schedule';
import {
  calculateProjectWeek,
  classifyUrgency,
  diffCalendarDays,
  getKolkataDateParts,
  isDateInRange,
} from './dateEngine';
import {
  calculateTimelineElapsedPercent,
  getNextCompletionTarget,
  getScheduledCompletionTarget,
} from './progressEngine';

/**
 * Runtime validation for schedule.json.
 */
export function isValidOfficialSchedule(data: unknown): data is OfficialSchedule {
  if (!data || typeof data !== 'object') return false;
  const obj = data as Record<string, unknown>;
  return (
    typeof obj.courseCode === 'string' &&
    typeof obj.courseTitle === 'string' &&
    typeof obj.projectStartDate === 'string' &&
    typeof obj.mandatoryCompletionDate === 'string' &&
    typeof obj.finalSubmissionDate === 'string' &&
    Array.isArray(obj.phases) &&
    Array.isArray(obj.events) &&
    obj.phases.length > 0 &&
    obj.events.length > 0
  );
}

/**
 * Computes CountdownInfo for a single event relative to currentDateStr.
 * For ongoing multi-day events (startDate <= current <= endDate), daysRemaining is 0 (Due today / Ongoing).
 */
export function buildCountdown(
  event: ScheduleEvent,
  currentDateStr: string
): CountdownInfo {
  const isOngoing = isDateInRange(currentDateStr, event.startDate, event.endDate);
  const daysRemaining = isOngoing
    ? 0
    : diffCalendarDays(currentDateStr, event.startDate);

  return {
    event,
    daysRemaining,
    urgency: classifyUrgency(daysRemaining),
    isOngoing,
  };
}

/**
 * Finds the next upcoming or ongoing event, optionally filtered by category or predicate.
 */
export function findNextEvent(
  events: ScheduleEvent[],
  currentDateStr: string,
  predicate?: (evt: ScheduleEvent) => boolean
): CountdownInfo | null {
  const sorted = [...events]
    .filter((evt) => (predicate ? predicate(evt) : true))
    .filter((evt) => evt.endDate >= currentDateStr)
    .sort((a, b) => a.startDate.localeCompare(b.startDate));

  if (sorted.length === 0) return null;
  return buildCountdown(sorted[0], currentDateStr);
}

/**
 * Finds all active phases for the given date.
 */
export function getActivePhases(
  phases: ProjectPhase[],
  currentDateStr: string
): ProjectPhase[] {
  return phases.filter((phase) =>
    isDateInRange(currentDateStr, phase.startDate, phase.endDate)
  );
}

/**
 * Finds all events whose date range includes currentDateStr.
 */
export function getOverlappingEvents(
  events: ScheduleEvent[],
  currentDateStr: string
): ScheduleEvent[] {
  return events.filter((evt) =>
    isDateInRange(currentDateStr, evt.startDate, evt.endDate)
  );
}

/**
 * Computes the complete ProjectStatus for a given timestamp and schedule.
 */
export function computeProjectStatus(
  schedule: OfficialSchedule,
  now: Date = new Date()
): ProjectStatus {
  const parts = getKolkataDateParts(now);
  const currentDateStr = parts.dateStr;

  let projectState: ProjectStatus['projectState'] = 'active';
  if (currentDateStr < schedule.projectStartDate) {
    projectState = 'before_start';
  } else if (currentDateStr > schedule.finalSubmissionDate) {
    projectState = 'post_completion';
  }

  const totalProjectWeeks = 18;
  const rawWeek = calculateProjectWeek(
    currentDateStr,
    schedule.projectStartDate
  );
  const projectWeek =
    projectState === 'before_start'
      ? 0
      : Math.min(totalProjectWeeks, Math.max(1, rawWeek));

  const activePhases = getActivePhases(schedule.phases, currentDateStr);
  const overlappingEvents = getOverlappingEvents(schedule.events, currentDateStr);

  const timelineElapsedPercent = calculateTimelineElapsedPercent(
    currentDateStr,
    schedule.projectStartDate,
    schedule.mandatoryCompletionDate
  );
  const scheduledCompletionTarget = getScheduledCompletionTarget(
    currentDateStr,
    schedule
  );
  const nextCompletionTarget = getNextCompletionTarget(
    currentDateStr,
    schedule
  );

  const nearestDeadline = findNextEvent(schedule.events, currentDateStr);
  const nextScrumReview = findNextEvent(
    schedule.events,
    currentDateStr,
    (e) => e.category === ('scrum_review' satisfies EventCategory)
  );
  const nextEvaluation = findNextEvent(
    schedule.events,
    currentDateStr,
    (e) => e.category === ('evaluation' satisfies EventCategory)
  );

  const mandatoryEvent = schedule.events.find(
    (e) => e.startDate === schedule.mandatoryCompletionDate
  );
  const mandatoryCompletionCountdown = mandatoryEvent
    ? buildCountdown(mandatoryEvent, currentDateStr)
    : null;

  const finalSubEvent = schedule.events.find(
    (e) => e.category === 'submission'
  );
  const finalSubmissionCountdown = finalSubEvent
    ? {
        ...buildCountdown(finalSubEvent, currentDateStr),
        daysRemaining: Math.max(
          0,
          diffCalendarDays(currentDateStr, schedule.finalSubmissionDate)
        ),
        urgency: classifyUrgency(
          diffCalendarDays(currentDateStr, schedule.finalSubmissionDate)
        ),
      }
    : null;

  const upcomingDeadlines = [...schedule.events]
    .filter((e) => e.endDate >= currentDateStr)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, 5)
    .map((e) => buildCountdown(e, currentDateStr));

  return {
    currentDateStr,
    currentDayName: parts.weekday,
    currentTimeStr: parts.timeStr,
    projectWeek,
    totalProjectWeeks,
    projectState,
    activePhases,
    overlappingEvents,
    timelineElapsedPercent,
    scheduledCompletionTarget,
    nextCompletionTarget,
    nearestDeadline,
    nextScrumReview,
    nextEvaluation,
    mandatoryCompletionCountdown,
    finalSubmissionCountdown,
    upcomingDeadlines,
  };
}
