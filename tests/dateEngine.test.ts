import { describe, expect, it } from 'vitest';
import {
  calculateProjectWeek,
  classifyUrgency,
  diffCalendarDays,
  formatDateRange,
  getKolkataDateParts,
  isDateInRange,
} from '../src/lib/dateEngine';

describe('dateEngine', () => {
  it('extracts Asia/Kolkata date and time accurately across UTC midnight', () => {
    // 2026-12-22T19:00:00Z is 2026-12-23T00:30:00+05:30 in Asia/Kolkata
    const utcDate = new Date('2026-12-22T19:00:00Z');
    const parts = getKolkataDateParts(utcDate);
    expect(parts.dateStr).toBe('2026-12-23');
    expect(parts.weekday).toBe('Wednesday');
    expect(parts.timeStr).toBe('00:30:00');
  });

  it('calculates exact calendar day differences', () => {
    expect(diffCalendarDays('2026-12-01', '2026-12-22')).toBe(21);
    expect(diffCalendarDays('2026-12-22', '2026-12-22')).toBe(0);
    expect(diffCalendarDays('2026-12-23', '2026-12-22')).toBe(-1);
  });

  it('calculates project week starting from 2026-12-01', () => {
    expect(calculateProjectWeek('2026-11-30', '2026-12-01')).toBe(0);
    expect(calculateProjectWeek('2026-12-01', '2026-12-01')).toBe(1);
    expect(calculateProjectWeek('2026-12-07', '2026-12-01')).toBe(1);
    expect(calculateProjectWeek('2026-12-08', '2026-12-01')).toBe(2);
    expect(calculateProjectWeek('2026-12-22', '2026-12-01')).toBe(4);
  });

  it('handles inclusive date ranges and formatting', () => {
    expect(isDateInRange('2027-02-05', '2027-02-05', '2027-02-09')).toBe(true);
    expect(isDateInRange('2027-02-09', '2027-02-05', '2027-02-09')).toBe(true);
    expect(isDateInRange('2027-02-10', '2027-02-05', '2027-02-09')).toBe(false);
    expect(formatDateRange('2027-02-05', '2027-02-09')).toBe('05–09 Feb 2027');
  });

  it('classifies deadline urgency according to specification', () => {
    expect(classifyUrgency(-1)).toBe('past');
    expect(classifyUrgency(0)).toBe('due_today');
    expect(classifyUrgency(1)).toBe('urgent');
    expect(classifyUrgency(2)).toBe('approaching');
    expect(classifyUrgency(3)).toBe('approaching');
    expect(classifyUrgency(4)).toBe('upcoming');
    expect(classifyUrgency(7)).toBe('upcoming');
    expect(classifyUrgency(8)).toBe('standard');
  });
});
