import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Mentor, Project, UserRole, ViewMode, HealthStatus,
  PeriodFilter, SortOrder, ScoreWeights, SessionLog, CoMentorTab,
  CompetitionEntry, CallLogEntry, ProgressReportStatus, ReminderFlag,
  ProjectTrack, TimelineStage, TimelineStageCategory, MentorBreakInfo,
  SentMessageLog, MentorFeedbackEntry, CohortFilter
} from '../types';
import seedData from '../data/seed.json';
import { DEFAULT_SCORE_WEIGHTS } from '../utils/scoring';
import {
  hydrateMentorDefaults,
  hydrateProjectDefaults,
  generateDefaultTimeline,
  autoMapTimelineFromTranscripts,
  detectProjectRequirement
} from '../utils/timelinesAndTemplates';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'danger';
}

interface AppContextType {
  // Data
  mentors: Mentor[];
  projects: Project[];
  coMentorTabs: CoMentorTab[];
  sentMessages: SentMessageLog[];

  // App settings & roles
  role: UserRole;
  setRole: (role: UserRole) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;

  // View & navigation
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  // Selected tab (can be 'all', mentorId, coMentorTabId, or in student mode studentId)
  selectedTabId: string;
  setSelectedTabId: (id: string) => void;

  // Selected student project
  activeStudentProjectId: string;
  setActiveStudentProjectId: (id: string) => void;

  // Inspected mentor in MentorDetailsDrawer / MentorBreakModal
  inspectedMentorId: string;
  setInspectedMentorId: (id: string) => void;

  // Active table view: 'milestones' or 'sessions'
  tableViewType: 'sessions' | 'milestones';
  setTableViewType: (t: 'sessions' | 'milestones') => void;

  // Filters & sorting
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  cohortFilter: CohortFilter;
  setCohortFilter: (cohort: CohortFilter) => void;
  periodFilter: PeriodFilter;
  setPeriodFilter: (period: PeriodFilter) => void;
  customDateRange: { from: string; to: string } | null;
  setCustomDateRange: (range: { from: string; to: string } | null) => void;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;

  // Score weights
  scoreWeights: ScoreWeights;
  setScoreWeights: (weights: ScoreWeights) => void;

  // Modals & Drawers
  sessionsDrawerOpen: boolean;
  setSessionsDrawerOpen: (open: boolean) => void;
  projectDetailsDrawerOpen: boolean;
  setProjectDetailsDrawerOpen: (open: boolean) => void;
  mentorDetailsDrawerOpen: boolean;
  setMentorDetailsDrawerOpen: (open: boolean) => void;
  timelineModalOpen: boolean;
  setTimelineModalOpen: (open: boolean) => void;
  mentorBreakModalOpen: boolean;
  setMentorBreakModalOpen: (open: boolean) => void;
  messagingModalOpen: boolean;
  setMessagingModalOpen: (open: boolean) => void;
  messagingInitialTab: 'bulk' | 'escalations';
  setMessagingInitialTab: (tab: 'bulk' | 'escalations') => void;
  escalationPreselectProjectId: string | null;
  setEscalationPreselectProjectId: (id: string | null) => void;
  competitionsDrawerOpen: boolean;
  setCompetitionsDrawerOpen: (open: boolean) => void;
  callsDrawerOpen: boolean;
  setCallsDrawerOpen: (open: boolean) => void;
  completedModalOpen: boolean;
  setCompletedModalOpen: (open: boolean) => void;
  statsModalOpen: boolean;
  setStatsModalOpen: (open: boolean) => void;
  importModalOpen: boolean;
  setImportModalOpen: (open: boolean) => void;
  newMentorModalOpen: boolean;
  setNewMentorModalOpen: (open: boolean) => void;
  newProjectModalOpen: boolean;
  setNewProjectModalOpen: (open: boolean) => void;
  settingsModalOpen: boolean;
  setSettingsModalOpen: (open: boolean) => void;

  // Syncing state
  isSyncingSessions: boolean;
  syncSessionsFromPlatform: () => void;

  // Toasts
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'warning' | 'danger') => void;
  removeToast: (id: string) => void;

  // Project & Timeline actions
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;
  toggleProjectCompleted: (id: string) => void;
  addProject: (project: Omit<Project, 'id'>) => void;
  updateProjectTrack: (projectId: string, track: ProjectTrack) => void;
  updateTimelineStage: (projectId: string, stageId: string, updates: Partial<TimelineStage>) => void;
  addTimelineStage: (projectId: string, label: string, category: TimelineStageCategory) => void;
  deleteTimelineStage: (projectId: string, stageId: string) => void;
  autoMapProjectFromTranscripts: (projectId: string, customTranscript?: string) => void;

  // Mentor actions
  updateMentor: (id: string, updates: Partial<Mentor>) => void;
  addMentor: (mentor: Omit<Mentor, 'id'>) => void;
  deleteMentor: (id: string) => void;
  toggleFollowUpCheckbox: (mentorId: string, checkboxId: string) => void;
  addFollowUpCall: (mentorId: string, label: string, dueDate: string) => void;
  syncMentorFeedbackForm: (mentorId: string) => void;
  setMentorBreakAndNotify: (mentorId: string, breakInfo: MentorBreakInfo, groupNames: string[], messageBody: string) => void;
  endMentorBreak: (mentorId: string) => void;

  // Messaging / Escalations
  sendCommunicationMessage: (msg: Omit<SentMessageLog, 'id' | 'sentAt'>) => void;

  // Session actions
  addSessionToProject: (projectId: string, sessionData: Omit<SessionLog, 'id' | 'projectId'>) => void;
  deleteSessionFromProject: (projectId: string, sessionId: string) => void;
  updateSessionInProject: (projectId: string, sessionId: string, updates: Partial<SessionLog>) => void;

  // Competition & Call actions
  addCompetitionEntry: (projectId: string, entry: Omit<CompetitionEntry, 'id'>) => void;
  addCallEntry: (projectId: string, entry: Omit<CallLogEntry, 'id'>) => void;

  resetToSeedData: () => void;
  commitImportedData: (newMentors: Mentor[], newProjects: Project[]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'mentor_dashboard_v2_';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    root.classList.remove('light');
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const setTheme = (t: 'dark' | 'light') => setThemeState(t);

  // Default to Technical Manager so follow-up checkboxes & domain are immediately visible, still switchable
  const [role, setRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}role`);
    return (saved === 'technical_manager' || saved === 'program_manager') ? saved : 'technical_manager';
  });

  const setRole = (r: UserRole) => {
    setRoleState(r);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}role`, r);
    showToast(`Role switched to ${r === 'technical_manager' ? 'Technical Manager' : 'Program Manager'}`, 'info');
  };

  // Mentors state (hydrated with follow-up cadence, feedback, and break info)
  const [mentors, setMentors] = useState<Mentor[]>(() => {
    let raw: Mentor[] = seedData.mentors as Mentor[];
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}mentors`);
    if (saved) {
      try {
        raw = JSON.parse(saved);
      } catch (e) {}
    }
    return raw.map((m, idx) => hydrateMentorDefaults(m, idx));
  });

  // Projects state (hydrated with projectTrack & track-specific timelineStages)
  const [projects, setProjects] = useState<Project[]>(() => {
    let raw: Project[] = seedData.projects as Project[];
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}projects`);
    if (saved) {
      try {
        raw = JSON.parse(saved);
      } catch (e) {}
    }
    const hydratedMentors = (seedData.mentors as Mentor[]).map((m, idx) => hydrateMentorDefaults(m, idx));
    return raw.map(p => hydrateProjectDefaults(p, hydratedMentors));
  });

  // Sent communication logs (bulk messages, break notices, escalations)
  const [sentMessages, setSentMessages] = useState<SentMessageLog[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}messages`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}mentors`, JSON.stringify(mentors));
  }, [mentors]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}projects`, JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}messages`, JSON.stringify(sentMessages));
  }, [sentMessages]);

  // Co-mentor tabs
  const coMentorTabs = useMemo<CoMentorTab[]>(() => {
    const map = new Map<string, { name: string; mentorIds: string[]; studentCount: number; domain: any }>();

    projects.forEach(p => {
      if (p.mentorIds && p.mentorIds.length >= 2) {
        const sortedIds = [...p.mentorIds].sort();
        const key = sortedIds.join('--');
        if (!map.has(key)) {
          const mObjs = sortedIds.map(id => mentors.find(m => m.id === id) || { name: id, domain: null });
          const name = mObjs.map(m => m.name).join(' & ');
          const domain = mObjs[0]?.domain || 'Electronics';
          map.set(key, { name, mentorIds: sortedIds, studentCount: 1, domain });
        } else {
          map.get(key)!.studentCount++;
        }
      }
    });

    return Array.from(map.entries()).map(([key, data]) => ({
      id: `co-${key}`,
      name: data.name,
      mentorIds: data.mentorIds,
      domain: data.domain,
      studentCount: data.studentCount
    }));
  }, [projects, mentors]);

  const [viewMode, setViewMode] = useState<ViewMode>('mentors');
  const [selectedTabId, setSelectedTabId] = useState<string>('all');
  const [activeStudentProjectId, setActiveStudentProjectId] = useState<string>(() => {
    return projects[0]?.id || '';
  });
  const [inspectedMentorId, setInspectedMentorId] = useState<string>(() => {
    return mentors[0]?.id || '';
  });

  // Default to milestones view (with per-student timeline column)
  const [tableViewType, setTableViewType] = useState<'sessions' | 'milestones'>('milestones');

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [cohortFilter, setCohortFilter] = useState<CohortFilter>('all');
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('All time');
  const [customDateRange, setCustomDateRange] = useState<{ from: string; to: string } | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const [scoreWeights, setScoreWeightsState] = useState<ScoreWeights>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}score_weights`);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return DEFAULT_SCORE_WEIGHTS;
  });

  const setScoreWeights = (weights: ScoreWeights) => {
    setScoreWeightsState(weights);
    localStorage.setItem(`${STORAGE_KEY_PREFIX}score_weights`, JSON.stringify(weights));
    showToast('Accountability weights updated', 'success');
  };

  // Modals & Drawers
  const [sessionsDrawerOpen, setSessionsDrawerOpen] = useState(false);
  const [projectDetailsDrawerOpen, setProjectDetailsDrawerOpen] = useState(false);
  const [mentorDetailsDrawerOpen, setMentorDetailsDrawerOpen] = useState(false);
  const [timelineModalOpen, setTimelineModalOpen] = useState(false);
  const [mentorBreakModalOpen, setMentorBreakModalOpen] = useState(false);
  const [messagingModalOpen, setMessagingModalOpen] = useState(false);
  const [messagingInitialTab, setMessagingInitialTab] = useState<'bulk' | 'escalations'>('bulk');
  const [escalationPreselectProjectId, setEscalationPreselectProjectId] = useState<string | null>(null);
  const [competitionsDrawerOpen, setCompetitionsDrawerOpen] = useState(false);
  const [callsDrawerOpen, setCallsDrawerOpen] = useState(false);
  const [completedModalOpen, setCompletedModalOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [newMentorModalOpen, setNewMentorModalOpen] = useState(false);
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  const [isSyncingSessions, setIsSyncingSessions] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' | 'danger' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3200);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const syncSessionsFromPlatform = () => {
    setIsSyncingSessions(true);
    showToast('Syncing session transcripts & auto-mapping timelines...', 'info');

    setTimeout(() => {
      const newSessionDates = ['03 Dec 26', '02 Dec 26', '01 Dec 26'];
      const newSessionTimes = ['16:00', '18:30', '20:00'];
      const sampleTranscripts = [
        'Mentor & student finalized scope and shared the BOM parts list for procurement.',
        'Order placed for components; PCB assembly and firmware testing in progress.',
        'Trained ML model and completed Phase 2 testing, preparing deployment pipeline.',
        'Completed Literature Review and Methodology sections; starting wet lab experiments.',
        'Paper draft updated after experiment analysis; ready for TM/PM Turnitin check.'
      ];

      setProjects(prev => {
        return prev.map((proj, idx) => {
          if (idx < 5) {
            const transcriptText = sampleTranscripts[idx % sampleTranscripts.length];
            const newSess: SessionLog = {
              id: `sess-platform-${Date.now()}-${idx}`,
              projectId: proj.id,
              mentorId: proj.primaryMentorId,
              date: newSessionDates[idx % newSessionDates.length],
              time: newSessionTimes[idx % newSessionTimes.length],
              studentName: proj.studentName,
              mentorName: mentors.find(m => m.id === proj.primaryMentorId)?.name || 'Mentor',
              status: 'Completed',
              summary: 'Automated platform sync: Transcript captured & timeline updated',
              homework: 'Continue next timeline stage deliverables',
              note: 'Transcript auto-mapped',
              source: 'automated',
              sessionCount: 1,
              topic: 'Automated milestone progress check-in',
              transcript: `[Synced Transcript]: ${transcriptText}`
            };
            const updatedProj: Project = {
              ...proj,
              sessions: [newSess, ...proj.sessions],
              updatedAt: new Date().toISOString()
            };
            const mapped = autoMapTimelineFromTranscripts(updatedProj, mentors);
            return {
              ...updatedProj,
              projectTrack: mapped.track,
              detectedRequirementReason: mapped.reason,
              timelineStages: mapped.stages
            };
          }
          return proj;
        });
      });

      setIsSyncingSessions(false);
      showToast('Synced 5 session transcripts & auto-mapped timelines!', 'success');
    }, 900);
  };

  // Update Project (also detects requirement track from title/mentors & syncs timeline)
  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== id) return p;

      let nextStages = p.timelineStages ? [...p.timelineStages] : [];
      let nextTrack = updates.projectTrack || p.projectTrack;
      let nextReason = p.detectedRequirementReason;

      // Auto-detect requirement type if title or mentors updated
      if (updates.projectTitle !== undefined || updates.mentorIds !== undefined || updates.primaryMentorId !== undefined) {
        const merged = { ...p, ...updates };
        const detected = detectProjectRequirement(merged.projectTitle || '', merged, mentors);
        if (detected.track !== p.projectTrack && !updates.projectTrack) {
          nextTrack = detected.track;
          nextReason = detected.reason;
          nextStages = generateDefaultTimeline(merged, detected.track);
        } else {
          nextReason = detected.reason;
        }
      }

      if (updates.scopeBuilt !== undefined) {
        nextStages = nextStages.map(st =>
          st.category === 'scope'
            ? { ...st, status: updates.scopeBuilt === 'Yes' ? 'Completed' : 'Pending', updatedAt: new Date().toISOString() }
            : st
        );
      }
      if (updates.bomDesigned !== undefined) {
        nextStages = nextStages.map(st =>
          st.category === 'bom'
            ? { ...st, status: updates.bomDesigned === 'Yes' ? 'Completed' : 'Pending', updatedAt: new Date().toISOString() }
            : st
        );
      }
      if (updates.orderPlaced !== undefined) {
        nextStages = nextStages.map(st =>
          st.category === 'procurement'
            ? {
                ...st,
                status:
                  updates.orderPlaced === 'Yes'
                    ? 'Completed'
                    : updates.orderPlaced === 'Payment Pending'
                    ? 'In progress'
                    : 'Pending',
                updatedAt: new Date().toISOString()
              }
            : st
        );
      }
      if (updates.shipped !== undefined) {
        nextStages = nextStages.map(st =>
          st.category === 'shipping'
            ? { ...st, status: updates.shipped === 'Yes' ? 'Completed' : 'Pending', updatedAt: new Date().toISOString() }
            : st
        );
      }

      return {
        ...p,
        ...updates,
        projectTrack: nextTrack,
        detectedRequirementReason: nextReason,
        timelineStages: updates.timelineStages || nextStages,
        updatedAt: new Date().toISOString()
      };
    }));
    showToast('Saved changes', 'success');
  };

  const updateProjectTrack = (projectId: string, track: ProjectTrack) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      const newStages = generateDefaultTimeline(p, track);
      const isHw = track === 'hardware_ppp';
      return {
        ...p,
        projectTrack: track,
        timelineStages: newStages,
        bomDesigned: isHw ? (p.bomDesigned || 'No') : null,
        orderPlaced: isHw ? (p.orderPlaced || 'No') : null,
        updatedAt: new Date().toISOString()
      };
    }));
    showToast(`Switched timeline track to ${track === 'hardware_ppp' ? 'Hardware PPP' : track === 'software_ppp' ? 'Software PPP' : 'RBP (Research)'}`, 'info');
  };

  const updateTimelineStage = (projectId: string, stageId: string, updates: Partial<TimelineStage>) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      const nextStages = (p.timelineStages || []).map(st =>
        st.id === stageId ? { ...st, ...updates, updatedAt: new Date().toISOString() } : st
      );

      // Reflect primary gate updates back onto top-level project milestone fields
      const changed = nextStages.find(s => s.id === stageId);
      const extra: Partial<Project> = {};
      if (changed && updates.status) {
        if (changed.category === 'scope') {
          extra.scopeBuilt = updates.status === 'Completed' ? 'Yes' : 'No';
        } else if (changed.category === 'bom') {
          extra.bomDesigned = updates.status === 'Completed' ? 'Yes' : 'No';
        } else if (changed.category === 'procurement') {
          extra.orderPlaced =
            updates.status === 'Completed'
              ? 'Yes'
              : updates.status === 'In progress'
              ? 'Payment Pending'
              : 'No';
        } else if (changed.category === 'shipping') {
          extra.shipped = updates.status === 'Completed' ? 'Yes' : 'No';
        } else if (changed.category === 'deployment' || changed.category === 'submission') {
          if (updates.status === 'Completed') {
            extra.buildStatus = 'Completed';
          }
        }
        if (updates.status === 'Blocked') {
          extra.buildStatus = 'Blocked';
        }
      }

      return {
        ...p,
        ...extra,
        timelineStages: nextStages,
        updatedAt: new Date().toISOString()
      };
    }));
  };

  const addTimelineStage = (projectId: string, label: string, category: TimelineStageCategory) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      const currentStages = p.timelineStages || [];
      const newStage: TimelineStage = {
        id: `${projectId}-tl-${Date.now()}`,
        label: label.trim(),
        category,
        status: 'Pending',
        updatedAt: new Date().toISOString()
      };
      return {
        ...p,
        timelineStages: [...currentStages, newStage],
        updatedAt: new Date().toISOString()
      };
    }));
    showToast(`Added timeline stage: ${label}`, 'success');
  };

  const deleteTimelineStage = (projectId: string, stageId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        timelineStages: (p.timelineStages || []).filter(st => st.id !== stageId),
        updatedAt: new Date().toISOString()
      };
    }));
  };

  const autoMapProjectFromTranscripts = (projectId: string, customTranscript?: string) => {
    const target = projects.find(p => p.id === projectId);
    if (!target) return;

    let updatedTarget = { ...target };
    if (customTranscript && customTranscript.trim()) {
      const nextNum = (target.sessions?.length || 0) + 1;
      const now = new Date();
      const newSess: SessionLog = {
        id: `sess-transcript-${Date.now()}`,
        projectId,
        mentorId: target.primaryMentorId,
        date: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' }),
        time: now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
        studentName: target.studentName,
        mentorName: mentors.find(m => m.id === target.primaryMentorId)?.name || 'Mentor',
        status: 'Completed',
        summary: `Session #${nextNum} transcript imported & auto-mapped`,
        homework: '',
        note: 'Auto-mapped from transcript',
        source: 'automated',
        sessionCount: 1,
        topic: `Session #${nextNum}`,
        transcript: customTranscript.trim()
      };
      updatedTarget = {
        ...updatedTarget,
        sessions: [newSess, ...updatedTarget.sessions]
      };
    }

    const mapped = autoMapTimelineFromTranscripts(updatedTarget, mentors, customTranscript);

    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...updatedTarget,
        projectTrack: mapped.track,
        detectedRequirementReason: mapped.reason,
        timelineStages: mapped.stages,
        updatedAt: new Date().toISOString()
      };
    }));

    showToast(
      `Auto-mapped ${mapped.matchedStageCount} timeline stage(s) for ${target.studentName} (${mapped.track.replace('_', ' ').toUpperCase()})`,
      'success'
    );
  };

  const deleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    showToast('Project removed', 'info');
  };

  const toggleProjectCompleted = (id: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === id) {
        const nextState = !p.completed;
        return {
          ...p,
          completed: nextState,
          progressReportStatus: nextState ? 'Completed' : 'In progress',
          buildStatus: nextState ? 'Completed' : (p.buildStatus === 'Completed' ? 'In progress' : p.buildStatus),
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    }));
    const proj = projects.find(p => p.id === id);
    const nextVal = proj ? !proj.completed : false;
    showToast(nextVal ? 'Project marked completed!' : 'Project returned to active', 'success');
  };

  const addProject = (projectData: Omit<Project, 'id'>) => {
    const newId = `proj-${Date.now()}`;
    const baseProj: Project = {
      ...projectData,
      id: newId,
      progressReportStatus: projectData.progressReportStatus || 'In progress',
      reminder: projectData.reminder || 'Off',
      ownerTag: projectData.ownerTag || 'None',
      statusUpdatedAt: 'Just now',
      updatedAt: new Date().toISOString()
    };
    const hydrated = hydrateProjectDefaults(baseProj, mentors);
    setProjects(prev => [hydrated, ...prev]);
    setActiveStudentProjectId(newId);
    showToast(`Added project for ${hydrated.studentName}`, 'success');
  };

  const updateMentor = (id: string, updates: Partial<Mentor>) => {
    setMentors(prev => prev.map(m => {
      if (m.id === id) {
        return {
          ...m,
          ...updates,
          statusUpdatedAt: new Date().toISOString()
        };
      }
      return m;
    }));
    showToast('Mentor settings updated', 'success');
  };

  const addMentor = (mentorData: Omit<Mentor, 'id'>) => {
    const newId = mentorData.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    if (mentors.some(m => m.id === newId)) {
      showToast(`Mentor "${mentorData.name}" already exists`, 'warning');
      return;
    }
    const baseMentor: Mentor = {
      ...mentorData,
      id: newId,
      statusUpdatedAt: new Date().toISOString(),
      studentCount: 0
    };
    const hydrated = hydrateMentorDefaults(baseMentor, mentors.length);
    setMentors(prev => [...prev, hydrated]);
    setSelectedTabId(newId);
    showToast(`Created mentor tab: ${hydrated.name}`, 'success');
  };

  const deleteMentor = (id: string) => {
    const mentorToDelete = mentors.find(m => m.id === id);
    if (!mentorToDelete) return;

    setMentors(prev => prev.filter(m => m.id !== id));
    setProjects(prev => prev.map(p => {
      if (p.mentorIds.includes(id)) {
        const nextIds = p.mentorIds.filter(mId => mId !== id);
        return {
          ...p,
          mentorIds: nextIds.length > 0 ? nextIds : ['unassigned'],
          primaryMentorId: p.primaryMentorId === id ? (nextIds[0] || 'unassigned') : p.primaryMentorId
        };
      }
      return p;
    }));

    if (selectedTabId === id) setSelectedTabId('all');
    showToast(`Deleted mentor tab: ${mentorToDelete.name}`, 'info');
  };

  const toggleFollowUpCheckbox = (mentorId: string, checkboxId: string) => {
    setMentors(prev => prev.map(m => {
      if (m.id !== mentorId) return m;
      const nextBoxes = (m.followUpCheckboxes || []).map(cb => {
        if (cb.id !== checkboxId) return cb;
        const nextDone = !cb.completed;
        return {
          ...cb,
          completed: nextDone,
          completedAt: nextDone ? new Date().toISOString() : undefined
        };
      });
      const nextPending = nextBoxes.find(c => !c.completed);
      const lastDone = [...nextBoxes].reverse().find(c => c.completed);
      return {
        ...m,
        followUpCheckboxes: nextBoxes,
        lastFollowUpCallAt: lastDone?.completedAt || null,
        nextFollowUpDueAt: nextPending?.dueDate || null,
        statusUpdatedAt: new Date().toISOString()
      };
    }));
    showToast('Follow-up call status updated', 'success');
  };

  const addFollowUpCall = (mentorId: string, label: string, dueDate: string) => {
    setMentors(prev => prev.map(m => {
      if (m.id !== mentorId) return m;
      const nextBoxes = [
        ...(m.followUpCheckboxes || []),
        {
          id: `${mentorId}-fu-${Date.now()}`,
          label: label.trim(),
          dueDate,
          completed: false,
          notes: ''
        }
      ];
      return {
        ...m,
        followUpCheckboxes: nextBoxes,
        nextFollowUpDueAt: nextBoxes.find(c => !c.completed)?.dueDate || null
      };
    }));
    showToast('Scheduled TM follow-up call reminder', 'success');
  };

  const syncMentorFeedbackForm = (mentorId: string) => {
    const mentor = mentors.find(m => m.id === mentorId);
    if (!mentor) return;
    const mentorStudents = projects.filter(p => p.mentorIds.includes(mentorId));
    const sampleStudent = mentorStudents[0]?.studentName || 'Cohort Student';

    const newEntry: MentorFeedbackEntry = {
      id: `fb-${Date.now()}`,
      submittedAt: new Date().toISOString().slice(0, 10),
      studentName: sampleStudent,
      source: 'Feedback Form',
      rating: 5,
      communicationScore: 5,
      technicalGuidanceScore: 5,
      timelinessScore: 4,
      comment: 'Latest form response: Mentor explained milestones clearly and provided timely feedback on deliverables.',
      actionRequired: false
    };

    setMentors(prev => prev.map(m => {
      if (m.id !== mentorId) return m;
      return {
        ...m,
        feedbackList: [newEntry, ...(m.feedbackList || [])]
      };
    }));
    showToast(`Pulled new Feedback Form response for ${mentor.name}`, 'success');
  };

  const setMentorBreakAndNotify = (
    mentorId: string,
    breakInfo: MentorBreakInfo,
    groupNames: string[],
    messageBody: string
  ) => {
    const mentor = mentors.find(m => m.id === mentorId);
    const nowIso = new Date().toISOString();

    setMentors(prev => prev.map(m => {
      if (m.id !== mentorId) return m;
      return {
        ...m,
        status: breakInfo.isOnBreak ? 'On break' : 'Active',
        breakInfo: {
          ...breakInfo,
          automatedMessageSentAt: nowIso,
          notifiedGroups: groupNames
        },
        statusUpdatedAt: nowIso
      };
    }));

    const logEntry: SentMessageLog = {
      id: `msg-${Date.now()}`,
      sentAt: nowIso,
      type: 'break_notice',
      audienceLabel: `${mentor?.name || mentorId} Student Groups`,
      recipientCount: groupNames.length,
      recipients: groupNames,
      channel: 'WhatsApp',
      templateCategory: 'Mentor Break',
      subject: `Mentor Break Notice: ${mentor?.name || mentorId} (${breakInfo.startDate} to ${breakInfo.endDate})`,
      body: messageBody
    };
    setSentMessages(prev => [logEntry, ...prev]);
    showToast(`Break enabled & automated notice sent to ${groupNames.length} student group(s)!`, 'success');
  };

  const endMentorBreak = (mentorId: string) => {
    setMentors(prev => prev.map(m => {
      if (m.id !== mentorId) return m;
      return {
        ...m,
        status: 'Active',
        breakInfo: {
          isOnBreak: false,
          startDate: '',
          endDate: '',
          reason: '',
          coveringMentorId: null,
          automatedMessageSentAt: null,
          notifiedGroups: []
        },
        statusUpdatedAt: new Date().toISOString()
      };
    }));
    showToast('Mentor returned from break -> Status set to Active', 'info');
  };

  const sendCommunicationMessage = (msg: Omit<SentMessageLog, 'id' | 'sentAt'>) => {
    const entry: SentMessageLog = {
      ...msg,
      id: `msg-${Date.now()}`,
      sentAt: new Date().toISOString()
    };
    setSentMessages(prev => [entry, ...prev]);
    showToast(
      msg.type === 'escalation'
        ? `Escalation sent to ${msg.recipientCount} recipient(s)`
        : `Bulk message sent to ${msg.recipientCount} mentor(s)`,
      'success'
    );
  };

  // Session actions
  const addSessionToProject = (projectId: string, sessionData: Omit<SessionLog, 'id' | 'projectId'>) => {
    const newSessionId = `sess-${Date.now()}`;
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        const newLog: SessionLog = {
          ...sessionData,
          id: newSessionId,
          projectId
        };
        return {
          ...p,
          sessions: [newLog, ...p.sessions],
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    }));
    showToast('Session logged successfully', 'success');
  };

  const deleteSessionFromProject = (projectId: string, sessionId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          sessions: p.sessions.filter(s => s.id !== sessionId),
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    }));
    showToast('Session removed', 'info');
  };

  const updateSessionInProject = (projectId: string, sessionId: string, updates: Partial<SessionLog>) => {
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        return {
          ...p,
          sessions: p.sessions.map(s => s.id === sessionId ? { ...s, ...updates } : s),
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    }));
    showToast('Session updated', 'success');
  };

  const addCompetitionEntry = (projectId: string, entry: Omit<CompetitionEntry, 'id'>) => {
    const newCompId = `comp-${Date.now()}`;
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        const list = p.competitions || [];
        return {
          ...p,
          competitions: [...list, { ...entry, id: newCompId }],
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    }));
    showToast('Competition entry saved', 'success');
  };

  const addCallEntry = (projectId: string, entry: Omit<CallLogEntry, 'id'>) => {
    const newCallId = `call-${Date.now()}`;
    setProjects(prev => prev.map(p => {
      if (p.id === projectId) {
        const list = p.calls || [];
        return {
          ...p,
          calls: [{ ...entry, id: newCallId }, ...list],
          updatedAt: new Date().toISOString()
        };
      }
      return p;
    }));
    showToast('Call logged successfully', 'success');
  };

  const resetToSeedData = () => {
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}mentors`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}projects`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}score_weights`);
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}messages`);
    const hydratedMentors = (seedData.mentors as Mentor[]).map((m, idx) => hydrateMentorDefaults(m, idx));
    const hydratedProjects = (seedData.projects as Project[]).map(p => hydrateProjectDefaults(p, hydratedMentors));
    setMentors(hydratedMentors);
    setProjects(hydratedProjects);
    setSentMessages([]);
    setScoreWeightsState(DEFAULT_SCORE_WEIGHTS);
    setSelectedTabId('all');
    setActiveStudentProjectId(hydratedProjects[0]?.id || '');
    showToast('Reset dashboard to seed dataset', 'info');
  };

  const commitImportedData = (newMentors: Mentor[], newProjects: Project[]) => {
    const hydratedMentors = newMentors.map((m, idx) => hydrateMentorDefaults(m, idx));
    const hydratedProjects = newProjects.map(p => hydrateProjectDefaults(p, hydratedMentors));
    setMentors(hydratedMentors);
    setProjects(hydratedProjects);
    setSelectedTabId('all');
    showToast(`Imported ${hydratedMentors.length} mentors and ${hydratedProjects.length} projects!`, 'success');
  };

  return (
    <AppContext.Provider value={{
      mentors,
      projects,
      coMentorTabs,
      sentMessages,
      role,
      setRole,
      theme,
      setTheme,
      toggleTheme,
      viewMode,
      setViewMode,
      selectedTabId,
      setSelectedTabId,
      activeStudentProjectId,
      setActiveStudentProjectId,
      inspectedMentorId,
      setInspectedMentorId,
      tableViewType,
      setTableViewType,
      searchQuery,
      setSearchQuery,
      statusFilter,
      setStatusFilter,
      cohortFilter,
      setCohortFilter,
      periodFilter,
      setPeriodFilter,
      customDateRange,
      setCustomDateRange,
      sortOrder,
      setSortOrder,
      scoreWeights,
      setScoreWeights,
      sessionsDrawerOpen,
      setSessionsDrawerOpen,
      projectDetailsDrawerOpen,
      setProjectDetailsDrawerOpen,
      mentorDetailsDrawerOpen,
      setMentorDetailsDrawerOpen,
      timelineModalOpen,
      setTimelineModalOpen,
      mentorBreakModalOpen,
      setMentorBreakModalOpen,
      messagingModalOpen,
      setMessagingModalOpen,
      messagingInitialTab,
      setMessagingInitialTab,
      escalationPreselectProjectId,
      setEscalationPreselectProjectId,
      competitionsDrawerOpen,
      setCompetitionsDrawerOpen,
      callsDrawerOpen,
      setCallsDrawerOpen,
      completedModalOpen,
      setCompletedModalOpen,
      statsModalOpen,
      setStatsModalOpen,
      importModalOpen,
      setImportModalOpen,
      newMentorModalOpen,
      setNewMentorModalOpen,
      newProjectModalOpen,
      setNewProjectModalOpen,
      settingsModalOpen,
      setSettingsModalOpen,
      isSyncingSessions,
      syncSessionsFromPlatform,
      toasts,
      showToast,
      removeToast,
      updateProject,
      deleteProject,
      toggleProjectCompleted,
      addProject,
      updateProjectTrack,
      updateTimelineStage,
      addTimelineStage,
      deleteTimelineStage,
      autoMapProjectFromTranscripts,
      updateMentor,
      addMentor,
      deleteMentor,
      toggleFollowUpCheckbox,
      addFollowUpCall,
      syncMentorFeedbackForm,
      setMentorBreakAndNotify,
      endMentorBreak,
      sendCommunicationMessage,
      addSessionToProject,
      deleteSessionFromProject,
      updateSessionInProject,
      addCompetitionEntry,
      addCallEntry,
      resetToSeedData,
      commitImportedData
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
