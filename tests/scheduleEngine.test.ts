import { describe, expect, it } from 'vitest';
import { FALLBACK_SCHEDULE } from '../src/data/fallbackSchedule';
import {
  computeProjectStatus,
  isValidOfficialSchedule,
} from '../src/lib/scheduleEngine';

describe('scheduleEngine', () => {
  it('validates official schedule JSON schema', () => {
    expect(isValidOfficialSchedule(FALLBACK_SCHEDULE)).toBe(true);
    expect(isValidOfficialSchedule(null)).toBe(false);
    expect(isValidOfficialSchedule({ courseCode: 'X' })).toBe(false);
  });

  it('computes active phase and synopsis evaluation on 2026-12-22 IST', () => {
    const now = new Date('2026-12-22T10:00:00+05:30');
    const status = computeProjectStatus(FALLBACK_SCHEDULE, now);
    expect(status.currentDateStr).toBe('2026-12-22');
    expect(status.currentDayName).toBe('Tuesday');
    expect(status.projectState).toBe('active');
    expect(status.activePhases[0]?.id).toBe('phase-1-inception');
    expect(status.nearestDeadline?.event.id).toBe('evt-synopsis-eval');
    expect(status.nearestDeadline?.daysRemaining).toBe(0);
    expect(status.nearestDeadline?.urgency).toBe('due_today');
    expect(status.nextScrumReview?.event.id).toBe('evt-scrum-1');
  });

  it('handles overlapping events during Interim Evaluation (2027-02-08)', () => {
    const now = new Date('2027-02-08T09:00:00+05:30');
    const status = computeProjectStatus(FALLBACK_SCHEDULE, now);
    const ids = status.overlappingEvents.map((e) => e.id);
    expect(ids).toContain('evt-interim-eval');
    expect(ids).toContain('evt-target-55');
    expect(status.scheduledCompletionTarget).toBe(55);
  });

  it('handles pre-start and post-completion states', () => {
    const before = computeProjectStatus(
      FALLBACK_SCHEDULE,
      new Date('2026-11-15T10:00:00+05:30')
    );
    expect(before.projectState).toBe('before_start');
    expect(before.projectWeek).toBe(0);

    const after = computeProjectStatus(
      FALLBACK_SCHEDULE,
      new Date('2027-04-15T10:00:00+05:30')
    );
    expect(after.projectState).toBe('post_completion');
    expect(after.upcomingDeadlines).toHaveLength(0);
  });

  it('verifies all 13 key milestone dates accurately', () => {
    const cases: Array<{
      date: string;
      phaseId: string | null;
      target: number | null;
      state: 'active' | 'post_completion';
    }> = [
      { date: '2026-12-22', phaseId: 'phase-1-inception', target: null, state: 'active' },
      { date: '2027-01-04', phaseId: 'phase-2-foundation', target: null, state: 'active' },
      { date: '2027-01-12', phaseId: 'phase-2b-ui-sprint1', target: null, state: 'active' },
      { date: '2027-01-27', phaseId: 'phase-3-core-dev', target: 40, state: 'active' },
      { date: '2027-02-05', phaseId: 'phase-3-core-dev', target: 55, state: 'active' },
      { date: '2027-02-08', phaseId: 'phase-3-core-dev', target: 55, state: 'active' },
      { date: '2027-02-22', phaseId: 'phase-4-integration', target: 75, state: 'active' },
      { date: '2027-03-02', phaseId: 'phase-4-integration', target: 85, state: 'active' },
      { date: '2027-03-15', phaseId: 'phase-5-finalization', target: 100, state: 'active' },
      { date: '2027-03-23', phaseId: 'phase-6-evaluation', target: 100, state: 'active' },
      { date: '2027-03-29', phaseId: 'phase-6-evaluation', target: 100, state: 'active' },
      { date: '2027-04-08', phaseId: 'phase-6-evaluation', target: 100, state: 'active' },
      { date: '2027-04-09', phaseId: null, target: 100, state: 'post_completion' },
    ];

    for (const c of cases) {
      const status = computeProjectStatus(
        FALLBACK_SCHEDULE,
        new Date(`${c.date}T10:00:00+05:30`)
      );
      expect(status.currentDateStr).toBe(c.date);
      expect(status.projectState).toBe(c.state);
      expect(status.scheduledCompletionTarget).toBe(c.target);
      expect(status.activePhases[0]?.id ?? null).toBe(c.phaseId);
    }
  });
});
