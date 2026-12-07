import React from 'react';
import { useApp } from '../context/AppContext';
import { calculateMentorScore } from '../utils/scoring';
import { getFollowUpReminderStatus } from '../utils/timelinesAndTemplates';
import {
  Bell, ArrowRight, CheckSquare, Square, MessageSquare, Palmtree
} from 'lucide-react';
import { HealthStatus, Mentor } from '../types';

export const AllMentorsView: React.FC = () => {
  const {
    mentors,
    projects,
    setSelectedTabId,
    setInspectedMentorId,
    setMentorDetailsDrawerOpen,
    toggleFollowUpCheckbox,
    searchQuery,
    statusFilter,
    cohortFilter,
    scoreWeights
  } = useApp();

  const mentorRows = React.useMemo(() => {
    return mentors.map((m: Mentor) => {
      const stats = calculateMentorScore(m, projects, scoreWeights);
      const studentProjects = projects.filter(p => p.mentorIds.includes(m.id));
      const followUp = getFollowUpReminderStatus(m);
      return {
        mentor: m,
        stats,
        followUp,
        studentCount: studentProjects.length,
        projects: studentProjects
      };
    });
  }, [mentors, projects, scoreWeights]);

  const filteredRows = React.useMemo(() => {
    return mentorRows.filter(({ mentor, stats, followUp, projects: mProjects }) => {
      if (statusFilter && statusFilter !== 'All') {
        if (stats.health !== statusFilter) return false;
      }
      if (cohortFilter && cohortFilter !== 'all') {
        if (cohortFilter === 'normal' && (mentor.mentorType || 'normal') !== 'normal') return false;
        if (cohortFilter === 'research' && mentor.mentorType !== 'research') return false;
        if (cohortFilter === 'full_time' && mentor.employmentType !== 'full_time') return false;
        if (cohortFilter === 'part_time' && (mentor.employmentType || 'part_time') !== 'part_time') return false;
        if (cohortFilter === 'on_break' && mentor.status !== 'On break' && !mentor.breakInfo?.isOnBreak) return false;
        if (cohortFilter === 'due_calls' && followUp.status !== 'overdue' && followUp.status !== 'due_today') return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesMentor =
          mentor.name.toLowerCase().includes(q) ||
          (mentor.domain && mentor.domain.toLowerCase().includes(q)) ||
          (mentor.mentorType || 'normal').includes(q);
        const matchesStudents = mProjects.some(p =>
          p.studentName.toLowerCase().includes(q) ||
          (p.projectTitle && p.projectTitle.toLowerCase().includes(q)) ||
          p.buildStatusNote.toLowerCase().includes(q)
        );
        if (!matchesMentor && !matchesStudents) return false;
      }
      return true;
    });
  }, [mentorRows, searchQuery, statusFilter, cohortFilter]);

  const getHealthBadge = (health: HealthStatus) => {
    switch (health) {
      case 'On track':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#0e221b] text-[#52bd94] border border-[#214f3e]">On track</span>;
      case 'Needs attention':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#221c10] text-[#d4aa57] border border-[#4f3f1d]">Needs attention</span>;
      case 'Stalled':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#241216] text-[#dc7784] border border-[#54232d]">Stalled</span>;
      case 'Completed':
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#0e221b] text-[#52bd94] border border-[#214f3e]">Completed</span>;
      default:
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-[#141824] text-slate-400 border border-white/[0.08]">Not started</span>;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-[#52bd94]';
    if (score >= 50) return 'text-[#d4aa57]';
    return 'text-[#dc7784]';
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead className="sticky top-0 z-10 bg-[#0b0e16] border-b border-white/[0.08] text-[10px] uppercase font-mono tracking-wider text-slate-500">
          <tr className="divide-x divide-white/[0.04]">
            <th className="py-2.5 px-4 font-semibold">MENTOR</th>
            <th className="py-2.5 px-3 font-semibold">DOMAIN & TYPE</th>
            <th className="py-2.5 px-3 font-semibold">TM FOLLOW-UP CALLS</th>
            <th className="py-2.5 px-3 font-semibold text-center">STUDENTS</th>
            <th className="py-2.5 px-3 font-semibold text-center">SCOPE %</th>
            <th className="py-2.5 px-3 font-semibold text-center">BOM %</th>
            <th className="py-2.5 px-3 font-semibold text-center">ORDERED %</th>
            <th className="py-2.5 px-3 font-semibold text-center">BUILT %</th>
            <th className="py-2.5 px-3 font-semibold text-center">DEMO %</th>
            <th className="py-2.5 px-3 font-semibold text-center">SHIPPED %</th>
            <th className="py-2.5 px-3 font-semibold text-center">SESSIONS</th>
            <th className="py-2.5 px-3 font-semibold text-center">FEEDBACK</th>
            <th className="py-2.5 px-3 font-semibold text-center">ACCOUNTABILITY</th>
            <th className="py-2.5 px-4 font-semibold text-center">HEALTH</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05] font-sans">
          {filteredRows.length === 0 ? (
            <tr>
              <td colSpan={14} className="py-12 text-center text-slate-500 font-mono">
                No mentors match the current filter.
              </td>
            </tr>
          ) : (
            filteredRows.map(({ mentor, stats, followUp, studentCount }) => {
              const checkboxes = mentor.followUpCheckboxes || [];
              const nextCall = checkboxes.find(c => !c.completed) || checkboxes[checkboxes.length - 1];
              const isHardware = mentor.domain === 'Electronics' || !mentor.domain;
              const feedbackCount = mentor.feedbackList?.length || 0;
              const avgRating = feedbackCount > 0
                ? (mentor.feedbackList!.reduce((sum, f) => sum + f.rating, 0) / feedbackCount).toFixed(1)
                : null;

              return (
                <tr
                  key={mentor.id}
                  onClick={() => setSelectedTabId(mentor.id)}
                  className="group odd:bg-[#0b0e16] even:bg-[#0f131d] hover:bg-[#151a28] cursor-pointer transition-colors divide-x divide-white/[0.04]"
                >
                  {/* Mentor Name + Break / Nudge */}
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200 group-hover:text-[#76a4f8] transition-colors">
                        {mentor.name}
                      </span>
                      <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 text-[#76a4f8] transition-opacity" />
                      {mentor.breakInfo?.isOnBreak && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-mono font-semibold bg-[#221c10] text-[#d4aa57] border border-[#4f3f1d]">
                          <Palmtree className="w-2.5 h-2.5" /> On break
                        </span>
                      )}
                      {stats.isNudgeDue && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-mono font-semibold bg-[#241216] text-[#dc7784] border border-[#54232d]">
                          <Bell className="w-2.5 h-2.5" /> Nudge
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Domain + Mentor Type (Weekly vs 2-Week) & FT/PT */}
                  <td className="py-2.5 px-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.2 rounded-full text-[10.5px] font-medium bg-[#141824] text-slate-300 border border-white/[0.08]">
                          {mentor.domain || 'Not set'}
                        </span>
                        <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded bg-[#141824] text-slate-400 border border-white/[0.06]">
                          {mentor.employmentType === 'full_time' ? 'FT' : 'PT'}
                        </span>
                      </div>
                      <span className={`text-[10px] font-mono ${
                        mentor.mentorType === 'research' ? 'text-[#9a92d8]' : 'text-[#76a4f8]'
                      }`}>
                        {mentor.mentorType === 'research' ? 'Research (Every 2w)' : 'Normal (Weekly)'}
                      </span>
                    </div>
                  </td>

                  {/* TM Follow-Up Call Checkbox + Reminder */}
                  <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                    {nextCall ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleFollowUpCheckbox(mentor.id, nextCall.id)}
                          className="flex items-center gap-1.5 text-left hover:text-white transition-colors"
                          title="Check off Technical Manager follow-up call"
                        >
                          {nextCall.completed ? (
                            <CheckSquare className="w-4 h-4 text-[#52bd94] shrink-0" />
                          ) : (
                            <Square className={`w-4 h-4 shrink-0 ${
                              followUp.status === 'overdue'
                                ? 'text-[#dc7784]'
                                : followUp.status === 'due_today'
                                ? 'text-[#d4aa57]'
                                : 'text-slate-500'
                            }`} />
                          )}
                          <div className="flex flex-col">
                            <span className="text-[11px] text-slate-200 font-medium truncate max-w-[130px]">
                              {nextCall.label}
                            </span>
                            <span className={`text-[9.5px] font-mono ${
                              followUp.status === 'overdue'
                                ? 'text-[#dc7784] font-semibold'
                                : followUp.status === 'due_today'
                                ? 'text-[#d4aa57] font-semibold'
                                : 'text-slate-400'
                            }`}>
                              {nextCall.completed
                                ? 'Done'
                                : followUp.status === 'overdue'
                                ? `Overdue (${nextCall.dueDate})`
                                : followUp.status === 'due_today'
                                ? 'Due today!'
                                : `Due ${nextCall.dueDate}`}
                            </span>
                          </div>
                        </button>
                      </div>
                    ) : (
                      <span className="text-slate-500 font-mono">—</span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono font-bold text-slate-100">
                    {studentCount}
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono text-slate-300">
                    {stats.milestoneStats.scopePct}%
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono text-slate-300">
                    {isHardware ? `${stats.milestoneStats.bomPct}%` : <span className="text-slate-600">N/A</span>}
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono text-slate-300">
                    {isHardware ? `${stats.milestoneStats.orderedPct}%` : <span className="text-slate-600">N/A</span>}
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono text-slate-300">
                    {stats.milestoneStats.builtPct}%
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono text-slate-300">
                    {stats.milestoneStats.demoPct}%
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono text-slate-300">
                    {stats.milestoneStats.shippedPct}%
                  </td>

                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[#76a4f8]">
                    {stats.totalSessions}
                  </td>

                  {/* Feedback Form Pipeline Button */}
                  <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => {
                        setInspectedMentorId(mentor.id);
                        setMentorDetailsDrawerOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono border border-[#3d3770] bg-[#1c1a30] text-[#b4aee8] hover:bg-[#252240] transition-colors"
                      title="View mentor feedback form pipeline & TM call checkboxes"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>{avgRating ? `★${avgRating}` : 'Hub'}</span>
                    </button>
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <span className={`font-mono font-bold text-xs ${getScoreColor(stats.totalScore)}`}>
                      {stats.totalScore}/100
                    </span>
                  </td>

                  <td className="py-2.5 px-4 text-center">
                    {getHealthBadge(stats.health)}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
