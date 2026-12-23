import { useMemo } from 'react';
import type { OfficialSchedule, ProjectStatus } from '../types/schedule';
import { computeProjectStatus } from '../lib/scheduleEngine';

export function useProjectStatus(
  schedule: OfficialSchedule,
  now: Date
): ProjectStatus {
  return useMemo(() => computeProjectStatus(schedule, now), [schedule, now]);
}
