import type { DeadlineUrgency } from '../types/schedule';

export const AUTHORITATIVE_TIMEZONE = 'Asia/Kolkata';

export interface KolkataDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  weekday: string;
  dateStr: string;
  timeStr: string;
}

/**
 * Extracts authoritative Asia/Kolkata date & time parts from a Date object.
 */
export function getKolkataDateParts(now: Date = new Date()): KolkataDateParts {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: AUTHORITATIVE_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(now);
  const map: Record<string, string> = {};
  for (const part of parts) {
    if (part.type !== 'literal') {
      map[part.type] = part.value;
    }
  }

  const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
    timeZone: AUTHORITATIVE_TIMEZONE,
    weekday: 'long',
  });

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour === '24' ? '0' : map.hour);
  const minute = Number(map.minute);
  const second = Number(map.second);

  const dateStr = `${map.year}-${map.month}-${map.day}`;
  const timeStr = `${String(hour).padStart(2, '0')}:${map.minute}:${map.second}`;

  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    weekday: weekdayFormatter.format(now),
    dateStr,
    timeStr,
  };
}

/**
 * Parses a YYYY-MM-DD string into UTC midnight epoch milliseconds for exact calendar-day arithmetic.
 */
export function parseCalendarDateUTC(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/**
 * Returns the signed number of calendar days from `fromDateStr` to `toDateStr`.
 * Positive if `toDateStr` is in the future, 0 if same day, negative if past.
 */
export function diffCalendarDays(fromDateStr: string, toDateStr: string): number {
  const msPerDay = 86_400_000;
  return Math.round(
    (parseCalendarDateUTC(toDateStr) - parseCalendarDateUTC(fromDateStr)) / msPerDay
  );
}

/**
 * Checks whether `targetDateStr` falls within [startDateStr, endDateStr] inclusive.
 */
export function isDateInRange(
  targetDateStr: string,
  startDateStr: string,
  endDateStr: string
): boolean {
  return targetDateStr >= startDateStr && targetDateStr <= endDateStr;
}

/**
 * Formats a YYYY-MM-DD string as e.g. "12 Jan 2027".
 */
export function formatDisplayDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

/**
 * Formats a date range. If start === end, returns single formatted date.
 */
export function formatDateRange(startDateStr: string, endDateStr: string): string {
  if (startDateStr === endDateStr) {
    return formatDisplayDate(startDateStr);
  }
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const [ey, em] = endDateStr.split('-').map(Number);
  if (sy === ey && sm === em) {
    const startDay = String(sd).padStart(2, '0');
    return `${startDay}–${formatDisplayDate(endDateStr)}`;
  }
  return `${formatDisplayDate(startDateStr)} – ${formatDisplayDate(endDateStr)}`;
}

/**
 * Calculates the 1-based project week from projectStartDate.
 * Returns 0 if before project commencement.
 */
export function calculateProjectWeek(
  currentDateStr: string,
  projectStartDateStr: string
): number {
  const days = diffCalendarDays(projectStartDateStr, currentDateStr);
  if (days < 0) return 0;
  return Math.floor(days / 7) + 1;
}

/**
 * Classifies deadline urgency based on days remaining:
 * - > 7 days: standard
 * - 4-7 days: upcoming
 * - 2-3 days: approaching
 * - 1 day: urgent
 * - 0 days: due_today
 * - < 0 days: past
 */
export function classifyUrgency(daysRemaining: number): DeadlineUrgency {
  if (daysRemaining < 0) return 'past';
  if (daysRemaining === 0) return 'due_today';
  if (daysRemaining === 1) return 'urgent';
  if (daysRemaining <= 3) return 'approaching';
  if (daysRemaining <= 7) return 'upcoming';
  return 'standard';
}
