export type EventCategory =
  | 'milestone'
  | 'scrum_review'
  | 'evaluation'
  | 'submission'
  | 'phase';

export type DeadlineUrgency =
  | 'standard'
  | 'upcoming'
  | 'approaching'
  | 'urgent'
  | 'due_today'
  | 'past';

export type WindowState =
  | 'upcoming'
  | 'starts_today'
  | 'ongoing'
  | 'ends_tomorrow'
  | 'ends_today'
  | 'past';

export interface DailyPriority {
  primary: string;
  supporting: string | null;
  urgency: DeadlineUrgency;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  category: EventCategory;
  /** Inclusive start date in YYYY-MM-DD (Asia/Kolkata) */
  startDate: string;
  /** Inclusive end date in YYYY-MM-DD (Asia/Kolkata). Same as startDate for single-day events. */
  endDate: string;
  /** Expected activities or description */
  activities: string[];
  /** Submission or deliverable requirements */
  submissionRequirements: string[];
  /** Official scheduled completion percentage target at this milestone, if any (0-100) */
  scheduledCompletionTarget?: number;
  /** Whether this is a major timeline milestone to highlight on the horizontal timeline */
  isTimelineMilestone?: boolean;
}

export interface ProjectPhase {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  activities: string[];
  submissionRequirements: string[];
  scheduledCompletionTarget?: number;
}

export interface OfficialSchedule {
  courseCode: string;
  courseTitle: string;
  program: string;
  semester: string;
  institution: string;
  timezone: string;
  projectStartDate: string;
  mandatoryCompletionDate: string;
  finalSubmissionDate: string;
  phases: ProjectPhase[];
  events: ScheduleEvent[];
}

export interface VersionInfo {
  version: string;
  buildTime: string;
}

export interface CountdownInfo {
  event: ScheduleEvent;
  daysRemaining: number;
  urgency: DeadlineUrgency;
  isOngoing: boolean;
  windowState: WindowState;
  shortLabel: string;
  detailLabel: string;
}

export interface ProjectStatus {
  currentDateStr: string;
  currentDayName: string;
  currentTimeStr: string;
  projectWeek: number;
  totalProjectWeeks: number;
  projectState: 'before_start' | 'active' | 'post_completion';
  activePhases: ProjectPhase[];
  overlappingEvents: ScheduleEvent[];
  dailyPriority: DailyPriority;
  timelineElapsedPercent: number;
  scheduledCompletionTarget: number | null;
  nextCompletionTarget: { target: number; date: string; title: string } | null;
  nearestDeadline: CountdownInfo | null;
  nextScrumReview: CountdownInfo | null;
  nextEvaluation: CountdownInfo | null;
  mandatoryCompletionCountdown: CountdownInfo | null;
  finalSubmissionCountdown: CountdownInfo | null;
  upcomingDeadlines: CountdownInfo[];
}
