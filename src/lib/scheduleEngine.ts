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
import { computeDailyPriority } from './priorityEngine';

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
 * Computes CountdownInfo for a single-day or multi-day event relative to currentDateStr.
 * Handles UPCOMING, STARTS TODAY, ONGOING (DAY X/Y), ENDS TOMORROW, ENDS TODAY, and PAST.
 */
export function buildCountdown(
  event: ScheduleEvent,
  currentDateStr: string
): CountdownInfo {
  const isMultiDay = event.startDate !== event.endDate;
  const isOngoing = isDateInRange(currentDateStr, event.startDate, event.endDate);

  if (currentDateStr > event.endDate) {
    const pastDays = diffCalendarDays(currentDateStr, event.endDate);
    return {
      event,
      daysRemaining: pastDays,
      urgency: 'past',
      isOngoing: false,
      windowState: 'past',
      shortLabel: 'PAST',
      detailLabel: 'PAST',
    };
  }

  if (!isMultiDay) {
    const daysRemaining = diffCalendarDays(currentDateStr, event.startDate);
    const urgency = classifyUrgency(daysRemaining);
    const shortLabel =
      daysRemaining === 0
        ? 'TODAY'
        : daysRemaining === 1
          ? 'TOMORROW'
          : `${daysRemaining}D`;
    const detailLabel = shortLabel;
    return {
      event,
      daysRemaining,
      urgency,
      isOngoing,
      windowState: daysRemaining === 0 ? 'starts_today' : 'upcoming',
      shortLabel,
      detailLabel,
    };
  }

  // Multi-day window logic
  if (isOngoing) {
    const totalDays = diffCalendarDays(event.startDate, event.endDate) + 1;
    const currentDay = diffCalendarDays(event.startDate, currentDateStr) + 1;
    const daysToEnd = diffCalendarDays(currentDateStr, event.endDate);

    if (daysToEnd === 0) {
      return {
        event,
        daysRemaining: 0,
        urgency: 'due_today',
        isOngoing: true,
        windowState: 'ends_today',
        shortLabel: 'ENDS TODAY',
        detailLabel: 'ENDS TODAY',
      };
    }
    if (daysToEnd === 1) {
      return {
        event,
        daysRemaining: 0,
        urgency: 'urgent',
        isOngoing: true,
        windowState: 'ends_tomorrow',
        shortLabel: 'ENDS TOMORROW',
        detailLabel: 'ENDS TOMORROW',
      };
    }
    if (currentDay === 1) {
      return {
        event,
        daysRemaining: 0,
        urgency: 'due_today',
        isOngoing: true,
        windowState: 'starts_today',
        shortLabel: 'STARTS TODAY',
        detailLabel: 'STARTS TODAY',
      };
    }
    return {
      event,
      daysRemaining: 0,
      urgency: 'due_today',
      isOngoing: true,
      windowState: 'ongoing',
      shortLabel: `DAY ${currentDay}/${totalDays}`,
      detailLabel: `ONGOING · DAY ${currentDay}/${totalDays}`,
    };
  }

  // Upcoming multi-day window
  const daysToStart = diffCalendarDays(currentDateStr, event.startDate);
  const urgency = classifyUrgency(daysToStart);
  const shortLabel = daysToStart === 1 ? 'TOMORROW' : `${daysToStart}D`;
  const detailLabel =
    daysToStart === 1 ? 'STARTS TOMORROW' : `STARTS IN ${daysToStart} DAYS`;

  return {
    event,
    daysRemaining: daysToStart,
    urgency,
    isOngoing: false,
    windowState: 'upcoming',
    shortLabel,
    detailLabel,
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
    ? buildCountdown(finalSubEvent, currentDateStr)
    : null;

  const dailyPriority = computeDailyPriority(
    schedule,
    currentDateStr,
    activePhases,
    overlappingEvents,
    nearestDeadline
  );

  const upcomingDeadlines = [...schedule.events]
    .filter((e) => e.endDate >= currentDateStr)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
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
    dailyPriority,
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
