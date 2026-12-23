import type { OfficialSchedule } from '../types/schedule';
import scheduleData from '../../public/schedule.json';

export const FALLBACK_SCHEDULE: OfficialSchedule = scheduleData as OfficialSchedule;
