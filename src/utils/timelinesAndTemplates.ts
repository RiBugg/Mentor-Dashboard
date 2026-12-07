import {
  Mentor,
  Project,
  ProjectTrack,
  TimelineStage,
  TimelineStageStatus,
  FollowUpCheckbox,
  MentorFeedbackEntry,
  Domain,
  MentorType,
  EmploymentType
} from '../types';

export function getTrackLabel(track: ProjectTrack): string {
  switch (track) {
    case 'hardware_ppp':
      return 'Hardware PPP';
    case 'software_ppp':
      return 'Software PPP';
    case 'rbp':
      return 'RBP (Research)';
    default:
      return 'Hardware PPP';
  }
}

export function isHardwareTrack(track?: ProjectTrack, domain?: Domain): boolean {
  if (track === 'hardware_ppp') return true;
  if (track === 'software_ppp' || track === 'rbp') return false;
  return domain === 'Electronics' || !domain;
}

export function inferProjectTitle(project: Project, mentor?: Mentor): string {
  if (project.projectTitle && project.projectTitle.trim()) return project.projectTitle;

  const note = `${project.buildStatusNote || ''} ${project.shippedNote || ''} ${(project.sessions || []).map(s => s.topic || s.summary).join(' ')}`.toLowerCase();

  if (note.includes('pcb')) return 'Custom Smart Sensor PCB & Firmware System';
  if (note.includes('mpu6050') || note.includes('mediapipe')) return 'Gesture & IMU Motion Telemetry Prototype';
  if (note.includes('android app') || note.includes('remote')) return 'IoT Rover with Android Remote App';
  if (note.includes('chatbot') || note.includes('dashboard')) return 'Smart Sensor Node & AI Chatbot Dashboard';
  if (note.includes('ml model') || note.includes('flask')) return 'ML Sensor Analytics & Flask Web Platform';
  if (note.includes('seed kit')) return 'Bio-Polymer Seed Germination Wet Lab Study';
  if (note.includes('composite kit')) return 'Sustainable Composite Material Characterization (RBP)';
  if (note.includes('casein') || note.includes('paper')) return 'Casein Biopolymer Synthesis & Research Paper';
  if (note.includes('conrad')) return 'AI Sustainability Solution & Conrad Challenge App';
  if (mentor?.domain === 'Wet Lab') return 'Biomedical Wet Lab Experimental Research Study';
  if (mentor?.domain === 'Software/AI' || mentor?.domain === 'CS') return 'Applied AI & Full-Stack Software Project';
  return 'Embedded Electronics & Sensor Prototype';
}

export function detectProjectRequirement(
  projectTitle: string,
  project: Project,
  mentors: Mentor[]
): { track: ProjectTrack; reason: string } {
  const assignedMentors = (project.mentorIds || [])
    .map(id => mentors.find(m => m.id === id))
    .filter(Boolean) as Mentor[];
  const primaryMentor = mentors.find(m => m.id === project.primaryMentorId) || assignedMentors[0];

  const titleLower = (projectTitle || '').toLowerCase();
  const blob = `${titleLower} ${project.buildStatusNote || ''} ${project.shippedNote || ''} ${project.remarks || ''}`.toLowerCase();

  const isResearchKeyword =
    blob.includes('research') ||
    blob.includes('paper') ||
    blob.includes('journal') ||
    blob.includes('turnitin') ||
    blob.includes('wet lab') ||
    blob.includes('rbp') ||
    blob.includes('biopolymer') ||
    blob.includes('study');

  const isHardwareKeyword =
    blob.includes('pcb') ||
    blob.includes('sensor') ||
    blob.includes('arduino') ||
    blob.includes('esp32') ||
    blob.includes('chassis') ||
    blob.includes('enclosure') ||
    blob.includes('bom') ||
    blob.includes('hardware') ||
    blob.includes('iot') ||
    blob.includes('rover') ||
    blob.includes('mpu6050');

  const isSoftwareKeyword =
    blob.includes('software') ||
    blob.includes('ml model') ||
    blob.includes('ai ') ||
    blob.includes(' app') ||
    blob.includes('web') ||
    blob.includes('flask') ||
    blob.includes('deploy') ||
    blob.includes('chatbot');

  const hasResearchMentor = assignedMentors.some(m => m.domain === 'Wet Lab' || m.mentorType === 'research');
  const hasSoftwareMentor = assignedMentors.some(m => m.domain === 'CS' || m.domain === 'Software/AI');
  const hasElectronicsMentor = assignedMentors.some(m => m.domain === 'Electronics');

  if (isResearchKeyword || primaryMentor?.domain === 'Wet Lab' || (hasResearchMentor && !isHardwareKeyword && !isSoftwareKeyword)) {
    const reasonParts: string[] = [];
    if (isResearchKeyword) reasonParts.push('research keywords in title/notes');
    if (primaryMentor) reasonParts.push(`${primaryMentor.name} (${primaryMentor.domain || 'Research'})`);
    return {
      track: 'rbp',
      reason: `Auto-detected RBP from ${reasonParts.join(' + ')}`
    };
  }

  if ((isSoftwareKeyword && !isHardwareKeyword) || (hasSoftwareMentor && !hasElectronicsMentor && !isHardwareKeyword)) {
    const reasonParts: string[] = [];
    if (isSoftwareKeyword) reasonParts.push('software/AI keywords in title');
    if (primaryMentor) reasonParts.push(`${primaryMentor.name} (${primaryMentor.domain || 'Software/AI'})`);
    return {
      track: 'software_ppp',
      reason: `Auto-detected Software PPP from ${reasonParts.join(' + ')}`
    };
  }

  const reasonParts: string[] = [];
  if (isHardwareKeyword) reasonParts.push('hardware/sensor keywords in title');
  if (primaryMentor) reasonParts.push(`${primaryMentor.name} (${primaryMentor.domain || 'Electronics'})`);
  return {
    track: 'hardware_ppp',
    reason: `Auto-detected Hardware PPP from ${reasonParts.join(' + ') || 'project profile'}`
  };
}

export function inferProjectTrack(project: Project, mentor?: Mentor): ProjectTrack {
  if (project.projectTrack) return project.projectTrack;
  const mentorsList = mentor ? [mentor] : [];
  const title = inferProjectTitle(project, mentor);
  return detectProjectRequirement(title, project, mentorsList).track;
}

function mapYesNoToStageStatus(val: string | null | undefined): TimelineStageStatus {
  if (val === 'Yes') return 'Completed';
  return 'Pending';
}

export function generateDefaultTimeline(project: Project, track: ProjectTrack): TimelineStage[] {
  const scopeStatus: TimelineStageStatus = mapYesNoToStageStatus(project.scopeBuilt);
  const buildCompleted = project.completed || project.buildStatus === 'Completed';
  const buildInProgress = project.buildStatus === 'In progress';
  const buildBlocked = project.buildStatus === 'Blocked';

  if (track === 'hardware_ppp') {
    const bomStatus: TimelineStageStatus = mapYesNoToStageStatus(project.bomDesigned);
    const procStatus: TimelineStageStatus =
      project.orderPlaced === 'Yes'
        ? 'Completed'
        : project.orderPlaced === 'Payment Pending'
        ? 'In progress'
        : 'Pending';
    const shipStatus: TimelineStageStatus = mapYesNoToStageStatus(project.shipped);
    const phase1Status: TimelineStageStatus = buildCompleted
      ? 'Completed'
      : buildBlocked
      ? 'Blocked'
      : buildInProgress
      ? 'In progress'
      : 'Pending';
    const phase2Status: TimelineStageStatus = buildCompleted || project.demoShared === 'Yes'
      ? 'Completed'
      : buildInProgress && (project.sessions?.length || 0) >= 3
      ? 'In progress'
      : 'Pending';
    const phase3Status: TimelineStageStatus =
      buildCompleted || project.demoShared === 'Yes' ? 'Completed' : 'Pending';

    return [
      { id: `${project.id}-tl-scope`, label: 'Scope Built', category: 'scope', status: scopeStatus, ownerRole: 'Mentor' },
      { id: `${project.id}-tl-bom`, label: 'Sharing of BOM', category: 'bom', status: bomStatus, ownerRole: 'Mentor' },
      {
        id: `${project.id}-tl-proc`,
        label: 'Material Procurement',
        category: 'procurement',
        status: procStatus,
        ownerRole: 'Mentor',
        note: project.orderPlaced === 'Payment Pending' ? 'Payment pending' : undefined
      },
      {
        id: `${project.id}-tl-ship`,
        label: 'Shipping to Student',
        category: 'shipping',
        status: shipStatus,
        ownerRole: 'Mentor',
        note: project.shippedNote || undefined
      },
      { id: `${project.id}-tl-p1`, label: 'Phase 1: Hardware & Circuit Build', category: 'phase', status: phase1Status, ownerRole: 'Mentor' },
      { id: `${project.id}-tl-p2`, label: 'Phase 2: Firmware & Testing', category: 'phase', status: phase2Status, ownerRole: 'Mentor' },
      { id: `${project.id}-tl-p3`, label: 'Phase 3: Final Assembly & Demo', category: 'phase', status: phase3Status, ownerRole: 'Mentor' }
    ];
  }

  if (track === 'software_ppp') {
    const sessLen = project.sessions?.length || 0;
    const p1Status: TimelineStageStatus =
      buildCompleted || sessLen >= 2 ? 'Completed' : buildInProgress ? 'In progress' : 'Pending';
    const p2Status: TimelineStageStatus = buildCompleted
      ? 'Completed'
      : buildBlocked
      ? 'Blocked'
      : buildInProgress
      ? 'In progress'
      : 'Pending';
    const p3Status: TimelineStageStatus =
      buildCompleted || project.demoShared === 'Yes'
        ? 'Completed'
        : sessLen >= 4
        ? 'In progress'
        : 'Pending';
    const deployStatus: TimelineStageStatus =
      project.completed || project.demoShared === 'Yes' ? 'Completed' : 'Pending';

    return [
      { id: `${project.id}-tl-scope`, label: 'Scope Built', category: 'scope', status: scopeStatus, ownerRole: 'Mentor' },
      { id: `${project.id}-tl-sw1`, label: 'Phase 1: Architecture & Dataset', category: 'phase', status: p1Status, ownerRole: 'Mentor' },
      { id: `${project.id}-tl-sw2`, label: 'Phase 2: Core Development', category: 'phase', status: p2Status, ownerRole: 'Mentor' },
      { id: `${project.id}-tl-sw3`, label: 'Phase 3: Testing & Validation', category: 'phase', status: p3Status, ownerRole: 'Mentor' },
      { id: `${project.id}-tl-deploy`, label: 'Deployment & Final Demo', category: 'deployment', status: deployStatus, ownerRole: 'Mentor' }
    ];
  }

  // RBP (Research-Based Project) — Turnitin is owned by Technical Manager / Program Manager (NOT Mentor)
  const sessLen = project.sessions?.length || 0;
  const noteLower = `${project.buildStatusNote || ''} ${project.remarks || ''}`.toLowerCase();
  const isPaperPhase = noteLower.includes('paper') || sessLen >= 4;

  return [
    { id: `${project.id}-tl-scope`, label: 'Scope Built', category: 'scope', status: scopeStatus, ownerRole: 'Mentor' },
    {
      id: `${project.id}-tl-rs1`,
      label: 'Research Sec 1: Literature Review',
      category: 'research_section',
      status: sessLen >= 2 || buildCompleted ? 'Completed' : scopeStatus === 'Completed' ? 'In progress' : 'Pending',
      ownerRole: 'Mentor'
    },
    {
      id: `${project.id}-tl-rs2`,
      label: 'Research Sec 2: Methodology',
      category: 'research_section',
      status: sessLen >= 3 || buildCompleted ? 'Completed' : sessLen >= 2 ? 'In progress' : 'Pending',
      ownerRole: 'Mentor'
    },
    {
      id: `${project.id}-tl-exp`,
      label: 'Experiments & Analysis',
      category: 'experiment',
      status: buildCompleted ? 'Completed' : buildBlocked ? 'Blocked' : buildInProgress ? 'In progress' : 'Pending',
      ownerRole: 'Mentor'
    },
    {
      id: `${project.id}-tl-paper`,
      label: 'Paper Finalization',
      category: 'paper',
      status: buildCompleted ? 'Completed' : isPaperPhase ? 'In progress' : 'Pending',
      ownerRole: 'Mentor'
    },
    {
      id: `${project.id}-tl-turnitin`,
      label: 'Turnitin Checked',
      category: 'turnitin',
      status: buildCompleted ? 'Completed' : 'Pending',
      ownerRole: 'Technical Manager / Program Manager',
      note: 'Managed by TM / PM (not Mentor)'
    },
    {
      id: `${project.id}-tl-journal`,
      label: 'Journal Selection',
      category: 'journal',
      status: buildCompleted ? 'Completed' : 'Pending',
      ownerRole: 'Mentor'
    },
    {
      id: `${project.id}-tl-format`,
      label: 'Formatting',
      category: 'formatting',
      status: buildCompleted ? 'Completed' : 'Pending',
      ownerRole: 'Mentor'
    },
    {
      id: `${project.id}-tl-submit`,
      label: 'Submission to Journal',
      category: 'submission',
      status: project.completed ? 'Completed' : 'Pending',
      ownerRole: 'Mentor'
    }
  ];
}

/**
 * Generates synthetic realistic transcript text for seeded sessions that lack a transcript
 */
export function buildDefaultSessionTranscript(sessionTopic: string, studentName: string, sessionIdx: number): string {
  const t = (sessionTopic || 'project review').trim();
  return `[Transcript • Session #${sessionIdx + 1} with ${studentName}]: Discussed ${t}. Reviewed milestone deliverables, verified progress blockers, and aligned next steps for the student timeline.`;
}

/**
 * Auto-maps requirement track and timeline stages from transcripts, project title, and assigned mentors
 */
export function autoMapTimelineFromTranscripts(
  project: Project,
  mentors: Mentor[],
  customTranscript?: string
): {
  track: ProjectTrack;
  reason: string;
  stages: TimelineStage[];
  matchedStageCount: number;
} {
  const title = inferProjectTitle(project, mentors.find(m => m.id === project.primaryMentorId));
  const { track, reason } = detectProjectRequirement(title, project, mentors);

  // Start from existing stages if same track, otherwise generate clean default timeline for detected track
  const baseStages =
    project.projectTrack === track && project.timelineStages && project.timelineStages.length > 0
      ? project.timelineStages.map(st => ({ ...st }))
      : generateDefaultTimeline(project, track);

  const sessionTexts = (project.sessions || []).map((s, idx) => ({
    label: `Session #${idx + 1} transcript`,
    text: `${s.transcript || ''} ${s.summary || ''} ${s.topic || ''} ${s.note || ''}`.toLowerCase()
  }));

  if (customTranscript && customTranscript.trim()) {
    sessionTexts.push({
      label: 'Custom transcript input',
      text: customTranscript.toLowerCase()
    });
  }

  const combinedText = `${title.toLowerCase()} ${(project.buildStatusNote || '').toLowerCase()} ${sessionTexts.map(x => x.text).join(' ')}`;

  const findMatch = (keywords: string[]): string | null => {
    for (let i = sessionTexts.length - 1; i >= 0; i--) {
      if (keywords.some(k => sessionTexts[i].text.includes(k))) {
        return sessionTexts[i].label;
      }
    }
    if (keywords.some(k => combinedText.includes(k))) {
      return 'Project notes & title';
    }
    return null;
  };

  let matchedStageCount = 0;

  const updatedStages = baseStages.map((stage, idx) => {
    let nextStatus: TimelineStageStatus = stage.status;
    let mappedFrom: string | undefined = stage.autoMappedFrom;
    let ownerRole = stage.ownerRole || (stage.category === 'turnitin' ? 'Technical Manager / Program Manager' : 'Mentor');

    if (stage.category === 'scope') {
      const m = findMatch(['scope', 'ideation', 'planning', 'problem statement', 'finalized scope']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = m;
      }
    } else if (stage.category === 'bom') {
      const m = findMatch(['bom', 'bill of materials', 'components list', 'parts list']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = m;
      }
    } else if (stage.category === 'procurement') {
      const mPending = findMatch(['payment pending', 'awaiting payment']);
      const mDone = findMatch(['order placed', 'components have arrived', 'procured', 'ordered', 'purchased']);
      if (mDone) {
        nextStatus = 'Completed';
        mappedFrom = mDone;
      } else if (mPending) {
        nextStatus = 'In progress';
        mappedFrom = mPending;
      }
    } else if (stage.category === 'shipping') {
      const m = findMatch(['shipped', 'dispatched', 'delivered', 'given to the student', 'kit sent']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = m;
      }
    } else if (stage.category === 'phase') {
      const isPhase1 = idx <= 4 && stage.label.toLowerCase().includes('phase 1');
      const isPhase2 = stage.label.toLowerCase().includes('phase 2');
      const isPhase3 = stage.label.toLowerCase().includes('phase 3');

      const mBuildDone = findMatch(['completed', 'assembly done', 'working prototype', 'demo recorded']);
      const mBuildProg = findMatch(['pcb', 'circuit', 'sensor', 'firmware', 'dataset', 'architecture', 'flask', 'ml model', 'simulation', 'android app', 'chassis', 'mpu6050']);

      if (mBuildDone && (isPhase1 || isPhase2 || isPhase3)) {
        nextStatus = 'Completed';
        mappedFrom = mBuildDone;
      } else if (mBuildProg) {
        if (isPhase1) {
          nextStatus = 'Completed';
          mappedFrom = mBuildProg;
        } else if (isPhase2 && nextStatus === 'Pending') {
          nextStatus = 'In progress';
          mappedFrom = mBuildProg;
        }
      }
    } else if (stage.category === 'deployment') {
      const m = findMatch(['deployed', 'deployment', 'hosted', 'production', 'live demo']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = m;
      }
    } else if (stage.category === 'research_section') {
      const m = findMatch(['literature review', 'lit review', 'methodology', 'methods', 'paper phase', 'research']);
      if (m) {
        nextStatus = stage.label.includes('Sec 1') ? 'Completed' : 'In progress';
        mappedFrom = m;
      }
    } else if (stage.category === 'experiment') {
      const m = findMatch(['experiment', 'wet lab', 'data collection', 'trial', 'ablation', 'results']);
      if (m) {
        nextStatus = combinedText.includes('experiments completed') ? 'Completed' : 'In progress';
        mappedFrom = m;
      }
    } else if (stage.category === 'paper') {
      const m = findMatch(['paper final', 'manuscript', 'draft complete', 'paper phase']);
      if (m) {
        nextStatus = combinedText.includes('paper finalized') ? 'Completed' : 'In progress';
        mappedFrom = m;
      }
    } else if (stage.category === 'turnitin') {
      // TM / PM task: only marked if Turnitin report verified in transcript/notes
      const m = findMatch(['turnitin', 'plagiarism check passed', 'similarity checked']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = `${m} (Verified by TM/PM)`;
      }
    } else if (stage.category === 'journal') {
      const m = findMatch(['journal selected', 'target journal', 'ieee', 'springer', 'journal selection']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = m;
      }
    } else if (stage.category === 'formatting') {
      const m = findMatch(['formatted', 'formatting done', 'latex template', 'camera ready']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = m;
      }
    } else if (stage.category === 'submission') {
      const m = findMatch(['submitted to journal', 'paper submitted', 'journal submission']);
      if (m) {
        nextStatus = 'Completed';
        mappedFrom = m;
      }
    }

    if (mappedFrom) matchedStageCount++;

    return {
      ...stage,
      status: nextStatus,
      ownerRole,
      autoMappedFrom: mappedFrom,
      updatedAt: mappedFrom ? new Date().toISOString() : stage.updatedAt
    };
  });

  return { track, reason, stages: updatedStages, matchedStageCount };
}

const SAMPLE_FEEDBACK_COMMENTS = [
  'Very proactive in breaking down technical blockers during sessions and follows up clearly on student homework.',
  'Great domain depth! Would appreciate slightly faster BOM turnaround after scope sign-off.',
  'Consistently shares clear build updates in the student group after every call.',
  'Strong research mentoring and structured guidance on methodology and experimental validation.'
];

export function hydrateMentorDefaults(mentor: Mentor, idx: number): Mentor {
  const inferredType: MentorType =
    mentor.mentorType ||
    (mentor.domain === 'Wet Lab' || mentor.id === 'sankar' || mentor.id === 'rahul' || mentor.id === 'beena'
      ? 'research'
      : 'normal');

  const inferredEmployment: EmploymentType =
    mentor.employmentType || (idx % 3 === 0 ? 'full_time' : 'part_time');

  const defaultCheckboxes: FollowUpCheckbox[] = mentor.followUpCheckboxes || [
    {
      id: `${mentor.id}-fu-1`,
      label: inferredType === 'research' ? 'Bi-weekly Sync #1' : 'Weekly Follow-up #1',
      dueDate: '2026-11-19',
      completed: true,
      completedAt: '2026-11-19T11:00:00Z',
      notes: 'Reviewed active student milestones and blockers.'
    },
    {
      id: `${mentor.id}-fu-2`,
      label: inferredType === 'research' ? 'Bi-weekly Sync #2' : 'Weekly Follow-up #2',
      dueDate: inferredType === 'research' ? '2026-12-03' : '2026-11-26',
      completed: idx % 2 === 0,
      completedAt: idx % 2 === 0 ? '2026-11-26T15:30:00Z' : undefined,
      notes: idx % 2 === 0 ? 'All student scopes on track.' : ''
    },
    {
      id: `${mentor.id}-fu-3`,
      label: inferredType === 'research' ? 'Bi-weekly Sync #3' : 'Weekly Follow-up #3',
      dueDate: inferredType === 'research' ? '2026-12-17' : '2026-12-03',
      completed: false,
      notes: ''
    }
  ];

  const defaultFeedback: MentorFeedbackEntry[] = mentor.feedbackList || (
    (mentor.studentCount || 0) > 0 || idx < 6
      ? [
          {
            id: `${mentor.id}-fb-1`,
            submittedAt: '2026-11-28',
            studentName: idx === 0 ? 'Sara nanda' : idx === 1 ? 'Yuvaan Vaidya' : idx === 2 ? 'Arav Bansal' : 'Student Cohort',
            source: 'Feedback Form',
            rating: idx % 3 === 1 ? 4 : 5,
            communicationScore: 5,
            technicalGuidanceScore: idx % 3 === 1 ? 4 : 5,
            timelinessScore: idx % 2 === 0 ? 5 : 4,
            comment: SAMPLE_FEEDBACK_COMMENTS[idx % SAMPLE_FEEDBACK_COMMENTS.length],
            actionRequired: idx % 4 === 1
          }
        ]
      : []
  );

  const nextPending = defaultCheckboxes.find(c => !c.completed);
  const lastDone = [...defaultCheckboxes].reverse().find(c => c.completed);

  return {
    ...mentor,
    mentorType: inferredType,
    employmentType: inferredEmployment,
    followUpCheckboxes: defaultCheckboxes,
    lastFollowUpCallAt: mentor.lastFollowUpCallAt ?? lastDone?.completedAt ?? null,
    nextFollowUpDueAt: mentor.nextFollowUpDueAt ?? nextPending?.dueDate ?? null,
    feedbackList: defaultFeedback,
    breakInfo: mentor.breakInfo || {
      isOnBreak: mentor.status === 'On break',
      startDate: '',
      endDate: '',
      reason: '',
      coveringMentorId: null,
      automatedMessageSentAt: null,
      notifiedGroups: []
    },
    statusUpdatedAt: mentor.statusUpdatedAt || new Date().toISOString()
  };
}

export function hydrateProjectDefaults(project: Project, mentors: Mentor[]): Project {
  const primaryMentor = mentors.find(m => m.id === project.primaryMentorId);
  const projectTitle = inferProjectTitle(project, primaryMentor);
  const { track, reason } = project.projectTrack
    ? { track: project.projectTrack, reason: project.detectedRequirementReason || `Auto-detected from ${primaryMentor?.name || 'mentor'} & title` }
    : detectProjectRequirement(projectTitle, project, mentors);

  // Hydrate transcripts on sessions if missing
  const hydratedSessions = (project.sessions || []).map((s, idx) => ({
    ...s,
    transcript: s.transcript || buildDefaultSessionTranscript(s.topic || s.summary || 'milestone progress', project.studentName, idx)
  }));

  const projectWithTitle: Project = {
    ...project,
    projectTitle,
    sessions: hydratedSessions
  };

  let timelineStages = project.timelineStages && project.timelineStages.length > 0
    ? project.timelineStages.map(st => ({
        ...st,
        ownerRole: st.ownerRole || (st.category === 'turnitin' ? 'Technical Manager / Program Manager' : 'Mentor')
      }))
    : autoMapTimelineFromTranscripts(projectWithTitle, mentors).stages;

  return {
    ...projectWithTitle,
    projectTrack: track,
    detectedRequirementReason: reason,
    timelineStages
  };
}

export interface FollowUpReminderInfo {
  cadenceLabel: string;
  dueCount: number;
  overdueCount: number;
  nextDueDate: string | null;
  status: 'overdue' | 'due_today' | 'upcoming' | 'all_clear';
}

export function getFollowUpReminderStatus(mentor: Mentor, referenceDateStr = '2026-12-03'): FollowUpReminderInfo {
  const isResearch = mentor.mentorType === 'research';
  const cadenceLabel = isResearch ? 'Every 2 wks (14d)' : 'Weekly (7d)';
  const checkboxes = mentor.followUpCheckboxes || [];
  const pending = checkboxes.filter(c => !c.completed);

  let overdueCount = 0;
  let dueTodayCount = 0;

  pending.forEach(c => {
    if (c.dueDate < referenceDateStr) overdueCount++;
    else if (c.dueDate === referenceDateStr) dueTodayCount++;
  });

  const nextDue = pending.length > 0 ? pending[0].dueDate : null;
  let status: FollowUpReminderInfo['status'] = 'all_clear';
  if (overdueCount > 0) status = 'overdue';
  else if (dueTodayCount > 0) status = 'due_today';
  else if (pending.length > 0) status = 'upcoming';

  return {
    cadenceLabel,
    dueCount: overdueCount + dueTodayCount,
    overdueCount,
    nextDueDate: nextDue,
    status
  };
}

export interface EscalationTemplate {
  id: string;
  category: 'Scope' | 'Project' | 'Materials / BOM' | 'Research / RBP' | 'Follow-up Call';
  title: string;
  subject: string;
  body: string;
}

export const ESCALATION_TEMPLATES: EscalationTemplate[] = [
  {
    id: 'esc-scope',
    category: 'Scope',
    title: 'Scope Pending / Delay Escalation',
    subject: 'Action Required: Scope Finalization for {{studentName}} ({{projectTitle}})',
    body: `Hi {{mentorName}},

This is an escalation regarding the **Project Scope** for **{{studentName}}** ("{{projectTitle}}" • {{trackLabel}} • {{domain}}).
As of today, the Technical Project Scope has not yet been finalized/uploaded to the student folder.

Since Scope is the first timeline gate, please:
1. Finalize and review the scope document with {{studentName}} in your next session.
2. Upload the signed-off Scope PDF to the student Drive folder and mark Scope as "Yes" on the dashboard.

Current Build Note: {{buildNote}}
Please update by EOD tomorrow or flag any student-side blocker.`
  },
  {
    id: 'esc-materials',
    category: 'Materials / BOM',
    title: 'BOM Sharing & Material Procurement Escalation',
    subject: 'Materials / BOM Escalation: {{studentName}} ({{mentorName}})',
    body: `Hi {{mentorName}},

Following up on **BOM & Material Procurement** for **{{studentName}}** ("{{projectTitle}}" • Hardware PPP):
- BOM Designed: {{bomDesigned}}
- Order Placed: {{orderPlaced}}
- Shipped to Student: {{shipped}}

To avoid stalling the hands-on build phase, please confirm:
1. Is the final BOM shared and approved for procurement?
2. If payment/order is pending, please notify the Ops/SRM owner ({{ownerTag}}) immediately.
3. Share tracking details once materials are shipped to {{studentName}}.`
  },
  {
    id: 'esc-project',
    category: 'Project',
    title: 'Stalled Project Progress Update Escalation',
    subject: 'Project Progress Escalation: {{studentName}} — {{currentStage}}',
    body: `Hi {{mentorName}},

We noticed **{{studentName}}**'s project ("{{projectTitle}}" • {{trackLabel}}) needs immediate attention at stage **{{currentStage}}**.
- Last Dashboard Update: {{lastUpdated}}
- Current Status Note: {{buildNote}}
- Logged Sessions: {{sessionCount}}

Kindly share a concrete status update in the student group and ensure the session recording/transcript updates the timeline before the next Technical Manager follow-up call.`
  },
  {
    id: 'esc-rbp',
    category: 'Research / RBP',
    title: 'RBP Research / Journal Escalation (TM/PM Owns Turnitin)',
    subject: 'RBP Timeline Update Needed: {{studentName}}',
    body: `Hi {{mentorName}},

Checking in on the **Research-Based Project (RBP)** timeline for **{{studentName}}** ("{{projectTitle}}"):
Current active stage: **{{currentStage}}**

Please guide {{studentName}} on the mentor-owned milestones:
• Research Sections & Experiments completion
• Paper Finalization (once finalized, notify TM/PM for the Turnitin plagiarism check)
• Journal Selection, Formatting & Submission to Journal

(Note: Turnitin check is handled directly by the Technical Manager / Program Manager team once the draft paper is ready.)`
  },
  {
    id: 'esc-followup',
    category: 'Follow-up Call',
    title: 'Technical Manager Call Follow-up Reminder',
    subject: 'TM Check-in Reminder ({{cadenceLabel}}): {{mentorName}}',
    body: `Hi {{mentorName}},

Reminder for your scheduled **Technical Manager {{cadenceLabel}} follow-up call** ({{mentorType}} Mentor cohort).
Please be ready with updates for your assigned students ({{studentList}}), covering:
- Timeline stage progress & transcript alignment
- Any scope, BOM/procurement, or research journal escalations needed

Please reply with your availability slot today.`
  }
];

export function interpolateEscalationTemplate(
  templateText: string,
  context: {
    mentor?: Mentor | null;
    project?: Project | null;
    mentorProjects?: Project[];
  }
): string {
  const { mentor, project, mentorProjects = [] } = context;
  const track = project?.projectTrack || 'hardware_ppp';
  const activeStage =
    project?.timelineStages?.find(s => s.status === 'Blocked' || s.status === 'In progress') ||
    project?.timelineStages?.find(s => s.status === 'Pending');

  const cadenceLabel = mentor?.mentorType === 'research' ? 'Bi-weekly (14d)' : 'Weekly (7d)';
  const mentorTypeLabel = mentor?.mentorType === 'research' ? 'Research' : 'Normal';
  const studentList = mentorProjects.map(p => p.studentName).join(', ') || project?.studentName || 'Assigned Students';

  const replacements: Record<string, string> = {
    '{{mentorName}}': mentor?.name || 'Mentor',
    '{{domain}}': mentor?.domain || 'General',
    '{{cadenceLabel}}': cadenceLabel,
    '{{mentorType}}': mentorTypeLabel,
    '{{studentName}}': project?.studentName || 'Student',
    '{{projectTitle}}': project?.projectTitle || 'Student Project',
    '{{studentList}}': studentList,
    '{{trackLabel}}': getTrackLabel(track),
    '{{currentStage}}': activeStage?.label || project?.buildStatus || 'In progress',
    '{{bomDesigned}}': project?.bomDesigned || 'Not set',
    '{{orderPlaced}}': project?.orderPlaced || 'Not set',
    '{{shipped}}': project?.shipped || 'Not set',
    '{{ownerTag}}': project?.ownerTag || mentor?.ownerTag || 'Program Manager',
    '{{buildNote}}': project?.buildStatusNote || 'No note added yet',
    '{{sessionCount}}': String(project?.sessions?.length || 0),
    '{{lastUpdated}}': project?.updatedAt
      ? new Date(project.updatedAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
      : 'Recently'
  };

  let out = templateText;
  Object.entries(replacements).forEach(([key, val]) => {
    out = out.split(key).join(val);
  });
  return out;
}
