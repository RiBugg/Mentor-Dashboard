import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Trash2, Edit3, Plus, Bot, UserCheck, Calendar, Clock, 
  ChevronDown, ChevronUp, Layers, CheckCircle, ExternalLink 
} from 'lucide-react';
import { SessionLog, SessionStatus, Project, Mentor } from '../types';

export const SessionsTableView: React.FC = () => {
  const {
    selectedTabId,
    projects,
    mentors,
    coMentorTabs,
    activeStudentProjectId,
    setActiveStudentProjectId,
    setSessionsDrawerOpen,
    setProjectDetailsDrawerOpen,
    updateSessionInProject,
    deleteSessionFromProject,
    addSessionToProject,
    searchQuery,
    statusFilter,
    sortOrder,
    viewMode
  } = useApp();

  const isCoMentor = selectedTabId.startsWith('co-');
  const currentCoMentor = isCoMentor ? coMentorTabs.find(c => c.id === selectedTabId) : null;

  // Track collapsed clumps (default: all expanded)
  const [collapsedClumps, setCollapsedClumps] = useState<Record<string, boolean>>({});

  const toggleClumpCollapse = (projectId: string) => {
    setCollapsedClumps(prev => ({
      ...prev,
      [projectId]: !prev[projectId]
    }));
  };

  // Filter projects by active tab
  const scopedProjects = React.useMemo(() => {
    let list: Project[] = [];
    if (viewMode === 'students') {
      if (selectedTabId === 'all') list = [...projects];
      else list = projects.filter(p => p.id === selectedTabId || p.studentName.toLowerCase().replace(/[^a-z0-9]/g, '-') === selectedTabId);
    } else {
      if (selectedTabId === 'all') list = [...projects];
      else if (isCoMentor && currentCoMentor) {
        list = projects.filter(p => currentCoMentor.mentorIds.every(mId => p.mentorIds.includes(mId)));
      } else {
        list = projects.filter(p => p.mentorIds.includes(selectedTabId));
      }
    }

    return list;
  }, [projects, selectedTabId, viewMode, isCoMentor, currentCoMentor]);

  // Group / Clump sessions by student with sequential session numbers
  const studentClumps = React.useMemo(() => {
    return scopedProjects.map(project => {
      // Sort sessions chronologically (oldest to newest for session numbering #1, #2, #3...)
      const sortedSessions = [...(project.sessions || [])].sort((a, b) => {
        const timeA = new Date(a.date || 0).getTime();
        const timeB = new Date(b.date || 0).getTime();
        return timeA - timeB;
      });

      // Number each session sequentially for tracking (Session 1, Session 2...)
      const numberedSessions = sortedSessions.map((s, idx) => ({
        session: s,
        sessionNumber: idx + 1
      }));

      // Filter by status if applied
      let filteredSessions = numberedSessions;
      if (statusFilter && statusFilter !== 'All') {
        filteredSessions = numberedSessions.filter(item => item.session.status === statusFilter);
      }

      // Filter by search query if applied
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesStudent = project.studentName.toLowerCase().includes(q);
        if (!matchesStudent) {
          filteredSessions = filteredSessions.filter(item => {
            const s = item.session;
            return (
              s.mentorName.toLowerCase().includes(q) ||
              s.summary.toLowerCase().includes(q) ||
              s.homework.toLowerCase().includes(q) ||
              s.note.toLowerCase().includes(q) ||
              (s.topic && s.topic.toLowerCase().includes(q))
            );
          });
        }
      }

      const primaryMentor = mentors.find(m => m.id === project.primaryMentorId);
      const coMentorNames = project.mentorIds
        .filter(id => id !== project.primaryMentorId)
        .map(id => mentors.find(m => m.id === id)?.name || id);

      return {
        project,
        primaryMentor,
        coMentorNames,
        totalSessionsCount: project.sessions?.length || 0,
        sessions: filteredSessions
      };
    }).filter(clump => {
      // If searching or filtering status, only show clumps with matching sessions or matching student name
      if (searchQuery.trim() || (statusFilter && statusFilter !== 'All')) {
        return clump.sessions.length > 0;
      }
      return true;
    });
  }, [scopedProjects, mentors, statusFilter, searchQuery]);

  const totalTrackedSessions = studentClumps.reduce((sum, c) => sum + c.totalSessionsCount, 0);

  const handleQuickAddSession = (project: Project) => {
    const nextSessionNum = (project.sessions?.length || 0) + 1;
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' });
    const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    addSessionToProject(project.id, {
      mentorId: project.primaryMentorId,
      studentName: project.studentName,
      mentorName: project.mentorIds.map(id => mentors.find(m => m.id === id)?.name || id).join(' & '),
      date: dateStr,
      time: timeStr,
      status: 'Completed',
      summary: `Session ${nextSessionNum} mentoring check-in`,
      homework: 'Follow up on milestone deliverables',
      note: '',
      source: 'manual',
      sessionCount: 1,
      topic: `Session ${nextSessionNum}`
    });
  };

  return (
    <div className="p-4 lg:p-6 space-y-4 max-w-7xl mx-auto">
      
      {/* Top Banner: Clumped Sessions Tracking Overview */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-white/[0.08] bg-[#121622] text-xs">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-[#141d33] text-[#76a4f8] flex items-center justify-center font-bold font-mono">
            #
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-100">Student Session Tracking:</span>
            <span className="text-slate-400 font-mono">
              Sessions clumped by student with sequential session numbers
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
          <div>
            <span>Students: </span>
            <span className="font-bold text-slate-100">{studentClumps.length}</span>
          </div>
          <span className="text-slate-700">•</span>
          <div>
            <span>Total Sessions: </span>
            <span className="font-bold text-[#76a4f8]">{totalTrackedSessions}</span>
          </div>
        </div>
      </div>

      {/* Clumped Student Sessions List */}
      {studentClumps.length === 0 ? (
        <div className="py-16 text-center text-slate-500 font-mono text-xs border border-dashed border-white/[0.1] rounded-xl">
          No student session records found matching your filters.
        </div>
      ) : (
        studentClumps.map(({ project, primaryMentor, coMentorNames, totalSessionsCount, sessions }) => {
          const isCollapsed = collapsedClumps[project.id];
          const isSelected = activeStudentProjectId === project.id;

          return (
            <div
              key={project.id}
              onClick={() => setActiveStudentProjectId(project.id)}
              className={`rounded-xl border transition-colors ${
                isSelected
                  ? 'border-[#3668c9]/60 bg-[#121622]'
                  : 'border-white/[0.08] bg-[#0e121b] hover:border-white/[0.14]'
              }`}
            >
              {/* Clump Header Bar */}
              <div className="p-3.5 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3 bg-[#0b0e16] rounded-t-xl">
                
                {/* Left: Student Name & Mentor & Domain */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleClumpCollapse(project.id);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-white transition-colors"
                    title={isCollapsed ? 'Expand student sessions' : 'Collapse student sessions'}
                  >
                    {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                  </button>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveStudentProjectId(project.id);
                        setProjectDetailsDrawerOpen(true);
                      }}
                      className="font-bold text-sm text-white hover:text-[#60a5fa] transition-colors flex items-center gap-1.5 text-left"
                      title="Open student project details"
                    >
                      <span>{project.studentName}</span>
                      {project.completed && <span className="text-emerald-400 text-xs">✓</span>}
                    </button>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <span>•</span>
                      <span className="text-slate-300">
                        Mentor: <span className="font-medium text-slate-200">{primaryMentor?.name || project.primaryMentorId}</span>
                      </span>
                      {coMentorNames.length > 0 && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          Co: {coMentorNames.join(', ')}
                        </span>
                      )}
                      {primaryMentor?.domain && (
                        <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-800 text-slate-400">
                          {primaryMentor.domain}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right: Session Tracking Badge & Quick Actions */}
                <div className="flex items-center gap-2 font-mono text-xs" onClick={(e) => e.stopPropagation()}>
                  
                  {/* Session tracking number pill */}
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#3b82f6]/40 bg-[#3b82f6]/10 text-[#60a5fa] font-bold">
                    <span>{totalSessionsCount} Sessions Logged</span>
                    {totalSessionsCount > 0 && (
                      <span className="text-[10px] font-normal opacity-80">
                        (Session #1 – #{totalSessionsCount})
                      </span>
                    )}
                  </div>

                  {/* Quick Add Next Session */}
                  <button
                    onClick={() => handleQuickAddSession(project)}
                    className="flex items-center gap-1 px-3 py-1 rounded-full border border-emerald-500/50 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 font-sans font-medium text-xs transition-colors"
                    title={`Add Session #${totalSessionsCount + 1}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Session #{totalSessionsCount + 1}</span>
                  </button>

                  {/* Open Sessions Drawer */}
                  <button
                    onClick={() => {
                      setActiveStudentProjectId(project.id);
                      setSessionsDrawerOpen(true);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-white"
                    title="Open full session manager"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

              {/* Clumped Sessions Body (Table of Sessions for this Student) */}
              {!isCollapsed && (
                <div className="overflow-x-auto">
                  {sessions.length === 0 ? (
                    <div className="p-6 text-center text-slate-500 font-mono text-xs">
                      No sessions recorded yet for {project.studentName}.
                      <button
                        onClick={() => handleQuickAddSession(project)}
                        className="ml-2 text-[#60a5fa] hover:underline font-sans"
                      >
                        + Log Session #1
                      </button>
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[#0b0e16] border-b border-white/[0.06] text-[10px] uppercase font-mono tracking-wider text-slate-500">
                        <tr className="divide-x divide-white/[0.04]">
                          <th className="py-2.5 px-4 font-semibold w-28">SESSION #</th>
                          <th className="py-2.5 px-3 font-semibold w-24">DATE</th>
                          <th className="py-2.5 px-3 font-semibold w-20">TIME</th>
                          <th className="py-2.5 px-3 font-semibold w-24">SOURCE</th>
                          <th className="py-2.5 px-3 font-semibold w-28">STATUS</th>
                          <th className="py-2.5 px-4 font-semibold">SUMMARY / TOPIC</th>
                          <th className="py-2.5 px-4 font-semibold">HOMEWORK</th>
                          <th className="py-2.5 px-4 font-semibold">NOTE</th>
                          <th className="py-2.5 px-4 font-semibold text-right w-20">ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05] font-sans">
                        {sessions.map(({ session: s, sessionNumber }) => (
                          <tr
                            key={s.id}
                            className="odd:bg-[#0b0e16] even:bg-[#0f131d] hover:bg-[#151a28] transition-colors group divide-x divide-white/[0.04]"
                          >
                            {/* SESSION # TRACKING NUMBER */}
                            <td className="py-2.5 px-4 whitespace-nowrap">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-mono font-bold text-xs bg-[#141d33] text-[#76a4f8] border border-[#2c4a82]">
                                <span>Session</span>
                                <span className="font-extrabold text-slate-100">#{sessionNumber}</span>
                              </span>
                            </td>

                            {/* DATE */}
                            <td className="py-2.5 px-3 font-mono text-slate-300 text-[11px] whitespace-nowrap">
                              {s.date || '—'}
                            </td>

                            {/* TIME */}
                            <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                              {s.time || '—'}
                            </td>

                            {/* SOURCE (Automated vs Manual) */}
                            <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[10px]">
                              {s.source === 'automated' ? (
                                <span className="px-2 py-0.5 rounded bg-[#0e221b] text-[#52bd94] border border-[#214f3e]">
                                  Automated
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-[#141824] text-slate-400 border border-white/[0.08]">
                                  Manual
                                </span>
                              )}
                            </td>

                            {/* STATUS */}
                            <td className="py-2.5 px-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                              <select
                                value={s.status}
                                onChange={(e) => updateSessionInProject(project.id, s.id, { status: e.target.value as SessionStatus })}
                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border focus:outline-none cursor-pointer ${
                                  s.status === 'Completed'
                                    ? 'bg-[#0e221b] text-[#52bd94] border-[#214f3e]'
                                    : s.status === 'Scheduled'
                                    ? 'bg-[#132038] text-[#76a4f8] border-[#274478]'
                                    : s.status === 'Missed'
                                    ? 'bg-[#221c10] text-[#d4aa57] border-[#4f3f1d]'
                                    : s.status === 'Cancelled'
                                    ? 'bg-[#241216] text-[#dc7784] border-[#54232d]'
                                    : 'bg-[#1c1a30] text-[#b4aee8] border-[#3d3770]'
                                }`}
                              >
                                <option value="Completed" className="bg-[#0b1020] text-emerald-400">Completed</option>
                                <option value="Scheduled" className="bg-[#0b1020] text-blue-400">Scheduled</option>
                                <option value="Missed" className="bg-[#0b1020] text-amber-400">Missed</option>
                                <option value="Cancelled" className="bg-[#0b1020] text-rose-400">Cancelled</option>
                                <option value="Rescheduled" className="bg-[#0b1020] text-purple-400">Rescheduled</option>
                              </select>
                            </td>

                            {/* TOPIC / SUMMARY */}
                            <td className="py-2.5 px-4" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="text"
                                value={s.summary || ''}
                                onChange={(e) => updateSessionInProject(project.id, s.id, { summary: e.target.value })}
                                placeholder="— add summary / topic"
                                className="bg-transparent text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-b border-[#3b82f6] w-full min-w-[140px]"
                              />
                            </td>

                            {/* HOMEWORK */}
                            <td className="py-2.5 px-4" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="text"
                                value={s.homework || ''}
                                onChange={(e) => updateSessionInProject(project.id, s.id, { homework: e.target.value })}
                                placeholder="— add homework"
                                className="bg-transparent text-xs text-slate-300 font-mono text-[11px] placeholder-slate-500 focus:outline-none focus:border-b border-[#3b82f6] w-full min-w-[120px]"
                              />
                            </td>

                            {/* NOTE */}
                            <td className="py-2.5 px-4" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="text"
                                value={s.note || ''}
                                onChange={(e) => updateSessionInProject(project.id, s.id, { note: e.target.value })}
                                placeholder="— add note"
                                className="bg-transparent text-xs text-amber-400 font-mono text-[11px] placeholder-slate-500 focus:outline-none focus:border-b border-[#3b82f6] w-full min-w-[100px]"
                              />
                            </td>

                            {/* ACTIONS */}
                            <td className="py-2.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => deleteSessionFromProject(project.id, s.id)}
                                  className="p-1 rounded text-slate-500 hover:text-rose-400 transition-colors"
                                  title={`Delete Session #${sessionNumber}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

            </div>
          );
        })
      )}

    </div>
  );
};
