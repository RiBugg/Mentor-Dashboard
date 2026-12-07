export type Domain = 'Electronics' | 'CS' | 'Wet Lab' | 'Software/AI' | null;

export type MentorStatus = 'Active' | 'On hold' | 'On break' | 'Inactive';

export type MentorType = 'normal' | 'research';

export type EmploymentType = 'full_time' | 'part_time';

export type ReminderFlag = 'Off' | '3d' | '7d';

export type YesNo = 'Yes' | 'No' | null;

export type OrderPlacedStatus = 'Yes' | 'No' | 'Payment Pending' | null;

export type BuildStatus = 'Not started' | 'In progress' | 'Blocked' | 'Completed';

export type ProgressReportStatus = 'Completed' | 'In progress' | 'Blocked' | 'Not started' | 'Pending review';

export type SessionStatus = 'Completed' | 'Scheduled' | 'Cancelled' | 'Missed' | 'Rescheduled';

export type HealthStatus = 'On track' | 'Needs attention' | 'Stalled' | 'Not started' | 'Completed';

export type UserRole = 'technical_manager' | 'program_manager';

export type ViewMode = 'mentors' | 'students';

export type PeriodFilter = 'All time' | 'Today' | 'This week' | 'This month' | 'Last 30d' | 'Custom';

export type SortOrder = 'newest' | 'oldest';

export type CohortFilter = 'all' | 'normal' | 'research' | 'full_time' | 'part_time' | 'on_break' | 'due_calls';

export type ProjectTrack = 'hardware_ppp' | 'software_ppp' | 'rbp';

export type TimelineStageStatus = 'Pending' | 'In progress' | 'Completed' | 'Blocked';

export type TimelineStageCategory =
  | 'scope'
  | 'bom'
  | 'procurement'
  | 'shipping'
  | 'phase'
  | 'deployment'
  | 'research_section'
  | 'experiment'
  | 'paper'
  | 'turnitin'
  | 'journal'
  | 'formatting'
  | 'submission';

export interface TimelineStage {
  id: string;
  label: string;
  category: TimelineStageCategory;
  status: TimelineStageStatus;
  ownerRole?: 'Mentor' | 'Technical Manager / Program Manager';
  autoMappedFrom?: string;
  updatedAt?: string;
  note?: string;
}

export interface FollowUpCheckbox {
  id: string;
  label: string; // e.g. "Week 47 Call", "Bi-weekly Research Sync #2"
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  completedAt?: string;
  notes?: string;
}

export interface MentorFeedbackEntry {
  id: string;
  submittedAt: string;
  studentName: string;
  source: 'Feedback Form';
  rating: number; // 1-5
  communicationScore: number; // 1-5
  technicalGuidanceScore: number; // 1-5
  timelinessScore: number; // 1-5
  comment: string;
  actionRequired?: boolean;
}

export interface MentorBreakInfo {
  isOnBreak: boolean;
  startDate: string;
  endDate: string;
  reason: string;
  coveringMentorId?: string | null;
  automatedMessageSentAt?: string | null;
  notifiedGroups?: string[];
}

export interface SentMessageLog {
  id: string;
  sentAt: string;
  type: 'bulk' | 'escalation' | 'break_notice';
  audienceLabel: string;
  recipientCount: number;
  recipients: string[];
  channel: 'WhatsApp' | 'Slack' | 'Email';
  templateCategory?: string;
  subject: string;
  body: string;
}

export interface SessionLog {
  id: string;
  projectId: string;
  mentorId: string;
  date: string; // e.g. "06 Feb 26"
  time: string; // e.g. "19:30"
  studentName: string;
  mentorName: string;
  status: SessionStatus;
  summary: string;
  homework: string;
  note: string;
  source: 'automated' | 'manual';
  sessionCount?: number;
  topic?: string;
  transcript?: string;
  hostedBy?: string | null;
  recordingUrl?: string | null;
}

export interface CompetitionEntry {
  id: string;
  name: string;
  status: 'Targeted' | 'Drafting' | 'Submitted' | 'Shortlisted' | 'Winner';
  deadline?: string;
  deckUrl?: string;
  notes?: string;
}

export interface CallLogEntry {
  id: string;
  date: string;
  time: string;
  direction: 'Incoming' | 'Outgoing';
  contact: string;
  handledBy: string;
  status: 'Answered' | 'Missed' | 'Unanswered' | 'Answered on another device';
  duration: string;
  hasRecording: boolean;
  summary: string;
  parentWanted?: string;
  agreed?: string;
}

export interface Mentor {
  id: string;
  name: string;
  domain: Domain;
  status: MentorStatus;
  ownerTag: string | null;
  reminder: ReminderFlag;
  statusUpdatedAt: string;
  studentCount?: number;

  // Follow-up cadence & employment classification
  mentorType?: MentorType; // 'normal' (every 1 week) | 'research' (every 2 weeks)
  employmentType?: EmploymentType; // 'full_time' | 'part_time'
  followUpCheckboxes?: FollowUpCheckbox[];
  lastFollowUpCallAt?: string | null;
  nextFollowUpDueAt?: string | null;

  // Pipelined feedback from feedback form
  feedbackList?: MentorFeedbackEntry[];

  // Mentor break & automated student group messaging
  breakInfo?: MentorBreakInfo;
}

export interface CoMentorTab {
  id: string; // e.g. "co-soumya-ashwin"
  name: string; // e.g. "Soumya & Ashwin"
  mentorIds: string[];
  domain: Domain;
  studentCount: number;
}

export interface Project {
  id: string;
  studentName: string;
  projectTitle?: string;
  mentorIds: string[];
  primaryMentorId: string;
  scopeBuilt: YesNo;
  bomDesigned: YesNo;
  orderPlaced: OrderPlacedStatus;
  buildStatus: BuildStatus;
  buildStatusNote: string;
  demoShared: YesNo;
  shipped: YesNo;
  shippedNote: string;
  folderUrl: string | null;
  folderLabel?: string | null;
  remarks: string;
  completed: boolean;
  updatedAt: string;

  // Track & Timeline
  projectTrack?: ProjectTrack;
  detectedRequirementReason?: string;
  timelineStages?: TimelineStage[];

  // Student-specific properties
  progressReportStatus: ProgressReportStatus;
  reminder: ReminderFlag;
  ownerTag: string | null;
  statusUpdatedAt: string;

  sessions: SessionLog[];
  competitions?: CompetitionEntry[];
  calls?: CallLogEntry[];

  // Detailed milestone extras
  scopeDocUrl?: string | null;
  demoMediaUrl?: string | null;
  shippingTracking?: string | null;
}

export interface ScoreWeights {
  milestone: number;
  cadence: number;
  documentation: number;
  freshness: number;
}

export interface MentorScoreBreakdown {
  mentorId: string;
  totalScore: number;
  milestoneProgress: number;
  cadenceScore: number;
  documentationScore: number;
  freshnessScore: number;
  isNudgeDue: boolean;
  totalSessions: number;
  lastActivityDate: string | null;
  health: HealthStatus;
  milestoneStats: {
    students: number;
    scopePct: number;
    bomPct: number;
    orderedPct: number;
    builtPct: number;
    demoPct: number;
    shippedPct: number;
  };
}
