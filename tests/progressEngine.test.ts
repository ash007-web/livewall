import { describe, expect, it } from 'vitest';
import { FALLBACK_SCHEDULE } from '../src/data/fallbackSchedule';
import {
  calculateTimelineElapsedPercent,
  getNextCompletionTarget,
  getScheduledCompletionTarget,
} from '../src/lib/progressEngine';

describe('progressEngine', () => {
  it('calculates timeline elapsed percentage from 2026-12-01 to 2027-03-15', () => {
    expect(calculateTimelineElapsedPercent('2026-11-25', '2026-12-01', '2027-03-15')).toBe(0);
    expect(calculateTimelineElapsedPercent('2026-12-01', '2026-12-01', '2027-03-15')).toBe(0);
    expect(calculateTimelineElapsedPercent('2027-03-15', '2026-12-01', '2027-03-15')).toBe(100);
    expect(calculateTimelineElapsedPercent('2027-04-01', '2026-12-01', '2027-03-15')).toBe(100);
    const mid = calculateTimelineElapsedPercent('2027-01-22', '2026-12-01', '2027-03-15');
    expect(mid).toBeGreaterThan(45);
    expect(mid).toBeLessThan(55);
  });

  it('determines scheduled completion target from Scrum Register milestones', () => {
    expect(getScheduledCompletionTarget('2026-12-22', FALLBACK_SCHEDULE)).toBeNull();
    expect(getScheduledCompletionTarget('2027-01-18', FALLBACK_SCHEDULE)).toBe(25);
    expect(getScheduledCompletionTarget('2027-01-25', FALLBACK_SCHEDULE)).toBe(35);
    expect(getScheduledCompletionTarget('2027-01-27', FALLBACK_SCHEDULE)).toBe(40);
    expect(getScheduledCompletionTarget('2027-02-01', FALLBACK_SCHEDULE)).toBe(45);
    expect(getScheduledCompletionTarget('2027-02-08', FALLBACK_SCHEDULE)).toBe(55);
    expect(getScheduledCompletionTarget('2027-02-15', FALLBACK_SCHEDULE)).toBe(65);
    expect(getScheduledCompletionTarget('2027-02-22', FALLBACK_SCHEDULE)).toBe(75);
    expect(getScheduledCompletionTarget('2027-03-01', FALLBACK_SCHEDULE)).toBe(85);
    expect(getScheduledCompletionTarget('2027-03-08', FALLBACK_SCHEDULE)).toBe(95);
    expect(getScheduledCompletionTarget('2027-03-15', FALLBACK_SCHEDULE)).toBe(100);
  });

  it('determines next upcoming percentage target dynamically', () => {
    expect(getNextCompletionTarget('2026-12-24', FALLBACK_SCHEDULE)).toEqual({
      target: 25,
      date: '2027-01-18',
      title: '25% Completion Target',
    });
    expect(getNextCompletionTarget('2027-01-18', FALLBACK_SCHEDULE)).toEqual({
      target: 35,
      date: '2027-01-25',
      title: '35% Completion Target',
    });
    expect(getNextCompletionTarget('2027-04-05', FALLBACK_SCHEDULE)).toBeNull();
  });
});
