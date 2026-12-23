import type { OfficialSchedule } from '../types/schedule';
import { diffCalendarDays } from './dateEngine';

/**
 * Calculates the calendar-based overall timeline elapsed percentage
 * from projectStartDate (2026-12-01) to mandatoryCompletionDate (2027-03-15).
 * Clamped to [0, 100].
 */
export function calculateTimelineElapsedPercent(
  currentDateStr: string,
  projectStartDate: string,
  mandatoryCompletionDate: string
): number {
  const totalDays = diffCalendarDays(projectStartDate, mandatoryCompletionDate);
  if (totalDays <= 0) return 100;
  const elapsedDays = diffCalendarDays(projectStartDate, currentDateStr);
  if (elapsedDays <= 0) return 0;
  if (elapsedDays >= totalDays) return 100;
  return Math.round((elapsedDays / totalDays) * 1000) / 10;
}

/**
 * Determines the applicable official scheduled completion target (%)
 * from the Scrum Register for the given date.
 * Returns the highest scheduledCompletionTarget whose startDate <= currentDateStr,
 * or 0 if before any target.
 */
export function getScheduledCompletionTarget(
  currentDateStr: string,
  schedule: OfficialSchedule
): number | null {
  let target: number | null = null;
  for (const evt of schedule.events) {
    if (
      typeof evt.scheduledCompletionTarget === 'number' &&
      evt.scheduledCompletionTarget > 0 &&
      evt.startDate <= currentDateStr
    ) {
      if (target === null || evt.scheduledCompletionTarget > target) {
        target = evt.scheduledCompletionTarget;
      }
    }
  }
  return target;
}
