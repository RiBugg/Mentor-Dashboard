import { Project, Mentor, HealthStatus, Domain, ScoreWeights, MentorScoreBreakdown } from '../types';

export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = {
  milestone: 40,
  cadence: 25,
  documentation: 20,
  freshness: 15
};

export const REFERENCE_DATE = new Date('2026-11-14T10:00:00Z');

export function getDaysSince(dateString: string | null | undefined): number {
  if (!dateString) return 999;
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return 999;
  const diffMs = REFERENCE_DATE.getTime() - d.getTime();
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Calculates milestone progress for a project (0 to 1) based on applicable milestones
 */
export function calculateProjectMilestoneProgress(project: Project, mentorDomain?: Domain): number {
  if (project.timelineStages && project.timelineStages.length > 0) {
    const total = project.timelineStages.length;
    const score = project.timelineStages.reduce((sum, st) => {
      if (st.status === 'Completed') return sum + 1;
      if (st.status === 'In progress') return sum + 0.5;
      return sum;
    }, 0);
    return Math.min(1, score / total);
  }

  const isHardware =
    project.projectTrack === 'hardware_ppp' ||
    (!project.projectTrack && mentorDomain !== 'CS' && mentorDomain !== 'Software/AI');
  
  let completedCount = 0;
  let totalCount = isHardware ? 6 : 4;

  // Scope
  if (project.scopeBuilt === 'Yes') completedCount++;

  // BOM & Order (only for Hardware / Electronics)
  if (isHardware) {
    if (project.bomDesigned === 'Yes') completedCount++;
    if (project.orderPlaced === 'Yes') completedCount++;
  }

  // Build
  if (project.buildStatus === 'Completed') completedCount++;
  else if (project.buildStatus === 'In progress') completedCount += 0.5;

  // Demo
  if (project.demoShared === 'Yes') completedCount++;

  // Shipped
  if (project.shipped === 'Yes') completedCount++;

  return Math.min(1, completedCount / totalCount);
}

/**
 * Derives health status for an individual project
 */
export function deriveProjectHealth(project: Project): HealthStatus {
  if (project.completed || (project.shipped === 'Yes' && project.demoShared === 'Yes')) {
    return 'Completed';
  }

  if (project.buildStatus === 'Blocked') {
    return 'Stalled';
  }

  const daysSinceUpdate = getDaysSince(project.updatedAt);

  if (daysSinceUpdate > 14) {
    return 'Stalled';
  }

  // Inconsistency check or payment pending
  const hasInconsistency = (project.orderPlaced === 'Yes' && project.bomDesigned === 'No') ||
                           (project.shipped === 'Yes' && project.demoShared === 'No' && project.buildStatus !== 'Completed');

  if (project.orderPlaced === 'Payment Pending' || hasInconsistency || (daysSinceUpdate >= 8 && daysSinceUpdate <= 14)) {
    return 'Needs attention';
  }

  if (project.scopeBuilt === 'No' && (project.buildStatus === 'Not started' || !project.buildStatus)) {
    return 'Not started';
  }

  return 'On track';
}

/**
 * Calculates mentor accountability score and stats
 */
export function calculateMentorScore(
  mentor: Mentor,
  allProjects: Project[],
  weights: ScoreWeights = DEFAULT_SCORE_WEIGHTS
): MentorScoreBreakdown {
  // Find projects mentored by this mentor
  const mentorProjects = allProjects.filter(p => p.mentorIds.includes(mentor.id));
  const studentCount = mentorProjects.length;

  if (studentCount === 0) {
    return {
      mentorId: mentor.id,
      totalScore: 0,
      milestoneProgress: 0,
      cadenceScore: 0,
      documentationScore: 0,
      freshnessScore: 0,
      isNudgeDue: false,
      totalSessions: 0,
      lastActivityDate: null,
      health: 'Not started',
      milestoneStats: {
        students: 0,
        scopePct: 0,
        bomPct: 0,
        orderedPct: 0,
        builtPct: 0,
        demoPct: 0,
        shippedPct: 0
      }
    };
  }

  // 1. Avg milestone progress
  const milestoneProgress = mentorProjects.reduce((acc, p) => {
    return acc + calculateProjectMilestoneProgress(p, mentor.domain);
  }, 0) / studentCount;

  // 2. Session cadence: only sessions belonging to this mentor
  // count sessions in last 30 days
  let mentorTotalSessions = 0;
  let sessionsLast30d = 0;
  let mostRecentSessionDate: string | null = null;

  mentorProjects.forEach(p => {
    const mentorSess = p.sessions.filter(s => s.mentorId === mentor.id || !s.mentorId);
    mentorSess.forEach(s => {
      const count = s.sessionCount || 1;
      mentorTotalSessions += count;
      const days = getDaysSince(s.date || p.updatedAt);
      if (days <= 30) {
        sessionsLast30d += count;
      }
      if (s.date && (!mostRecentSessionDate || new Date(s.date) > new Date(mostRecentSessionDate))) {
        mostRecentSessionDate = s.date;
      }
    });
  });

  const expectedSessions = 2 * studentCount;
  const cadenceScore = expectedSessions > 0 ? Math.min(1, sessionsLast30d / expectedSessions) : 0;

  // 3. Documentation: share of students with demo + valid folder link
  const documentedCount = mentorProjects.filter(p => {
    const hasFolder = Boolean(p.folderUrl && p.folderUrl.startsWith('http'));
    const isDue = p.buildStatus === 'Completed' || p.shipped === 'Yes';
    if (!isDue) {
      // If not finished yet, having either folder link or sessions/notes counts as partial
      return hasFolder;
    }
    return hasFolder && p.demoShared === 'Yes';
  }).length;
  const documentationScore = documentedCount / studentCount;

  // 4. Freshness: 1 - min(1, days since last update / 21)
  let latestUpdate = mentorProjects.reduce((latest, p) => {
    const pDate = p.updatedAt ? new Date(p.updatedAt) : new Date(0);
    return pDate > latest ? pDate : latest;
  }, new Date(0));

  if (mostRecentSessionDate) {
    const sDate = new Date(mostRecentSessionDate);
    if (sDate > latestUpdate) latestUpdate = sDate;
  }

  const latestUpdateStr = latestUpdate.getTime() > 0 ? latestUpdate.toISOString() : mentor.statusUpdatedAt;
  const daysSinceUpdate = getDaysSince(latestUpdateStr);
  const freshnessScore = Math.max(0, 1 - Math.min(1, daysSinceUpdate / 21));

  // Compute composite score (0..100)
  const totalWeight = weights.milestone + weights.cadence + weights.documentation + weights.freshness;
  const rawScore = (
    weights.milestone * milestoneProgress +
    weights.cadence * cadenceScore +
    weights.documentation * documentationScore +
    weights.freshness * freshnessScore
  );
  const totalScore = Math.round((rawScore / (totalWeight || 100)) * 100);

  // Nudge due check
  let isNudgeDue = false;
  if (mentor.reminder === '3d' && daysSinceUpdate >= 3) {
    isNudgeDue = true;
  } else if (mentor.reminder === '7d' && daysSinceUpdate >= 7) {
    isNudgeDue = true;
  }

  // Mentor overall health
  let health: HealthStatus = 'On track';
  if (totalScore >= 75) health = 'On track';
  else if (totalScore >= 50) health = 'Needs attention';
  else health = 'Stalled';

  // If all completed
  const allCompleted = mentorProjects.every(p => p.completed || (p.shipped === 'Yes' && p.demoShared === 'Yes'));
  if (allCompleted) health = 'Completed';

  // Individual milestone percentages for leaderboard
  const scopeCount = mentorProjects.filter(p => p.scopeBuilt === 'Yes').length;
  const bomCount = mentorProjects.filter(p => p.bomDesigned === 'Yes').length;
  const orderCount = mentorProjects.filter(p => p.orderPlaced === 'Yes').length;
  const builtCount = mentorProjects.filter(p => p.buildStatus === 'Completed').length;
  const demoCount = mentorProjects.filter(p => p.demoShared === 'Yes').length;
  const shippedCount = mentorProjects.filter(p => p.shipped === 'Yes').length;

  return {
    mentorId: mentor.id,
    totalScore,
    milestoneProgress,
    cadenceScore,
    documentationScore,
    freshnessScore,
    isNudgeDue,
    totalSessions: mentorTotalSessions,
    lastActivityDate: latestUpdateStr,
    health,
    milestoneStats: {
      students: studentCount,
      scopePct: Math.round((scopeCount / studentCount) * 100),
      bomPct: Math.round((bomCount / studentCount) * 100),
      orderedPct: Math.round((orderCount / studentCount) * 100),
      builtPct: Math.round((builtCount / studentCount) * 100),
      demoPct: Math.round((demoCount / studentCount) * 100),
      shippedPct: Math.round((shippedCount / studentCount) * 100)
    }
  };
}

