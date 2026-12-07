import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Folder, AlertTriangle, Plus, ChevronDown, 
  ChevronUp, CheckCircle, Edit3, Trash2, Users, Megaphone
} from 'lucide-react';
import { Project, YesNo, OrderPlacedStatus, BuildStatus } from '../types';
import { deriveProjectHealth } from '../utils/scoring';
import { isHardwareTrack } from '../utils/timelinesAndTemplates';
import { StudentTimelineCompact, StudentTimelineFull } from './StudentTimelineBar';

export const MentorTableView: React.FC = () => {
  const {
    selectedTabId,
    mentors,
    projects,
    coMentorTabs,
    activeStudentProjectId,
    setActiveStudentProjectId,
    updateProject,
    deleteProject,
    toggleProjectCompleted,
    setSessionsDrawerOpen,
    setProjectDetailsDrawerOpen,
    setTimelineModalOpen,
    setMessagingInitialTab,
    setEscalationPreselectProjectId,
    setMessagingModalOpen,
    searchQuery,
    statusFilter,
    cohortFilter,
    sortOrder
  } = useApp();

  const isCoMentor = selectedTabId.startsWith('co-');
  const currentCoMentor = isCoMentor ? coMentorTabs.find(c => c.id === selectedTabId) : null;
  const currentMentor = !isCoMentor ? mentors.find(m => m.id === selectedTabId) : null;

  const [expandedSessionsProjId, setExpandedSessionsProjId] = useState<string | null>(null);
  const [expandedTimelineProjId, setExpandedTimelineProjId] = useState<string | null>(null);

  // Filter projects belonging to this mentor or co-mentor tab
  const mentorProjects = React.useMemo(() => {
    let list = projects.filter(p => {
      if (isCoMentor && currentCoMentor) {
        return currentCoMentor.mentorIds.every(mId => p.mentorIds.includes(mId));
      }
      if (currentMentor) {
        return p.mentorIds.includes(currentMentor.id);
      }
      return false;
    });

    if (cohortFilter && cohortFilter !== 'all') {
      list = list.filter(p => {
        const m = mentors.find(x => x.id === p.primaryMentorId);
        if (!m) return true;
        if (cohortFilter === 'normal') return (m.mentorType || 'normal') === 'normal';
        if (cohortFilter === 'research') return m.mentorType === 'research';
        if (cohortFilter === 'full_time') return m.employmentType === 'full_time';
        if (cohortFilter === 'part_time') return (m.employmentType || 'part_time') === 'part_time';
        if (cohortFilter === 'on_break') return m.status === 'On break' || m.breakInfo?.isOnBreak;
        return true;
      });
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p => 
        p.studentName.toLowerCase().includes(q) ||
        p.buildStatusNote.toLowerCase().includes(q) ||
        p.remarks.toLowerCase().includes(q) ||
        p.sessions.some(s => s.summary.toLowerCase().includes(q) || s.homework.toLowerCase().includes(q) || s.note.toLowerCase().includes(q))
      );
    }

    // Status filter
    if (statusFilter && statusFilter !== 'All') {
      list = list.filter(p => {
        const health = deriveProjectHealth(p);
        if (statusFilter === 'On track') return health === 'On track';
        if (statusFilter === 'Needs attention') return health === 'Needs attention';
        if (statusFilter === 'Stalled') return health === 'Stalled';
        if (statusFilter === 'Completed') return p.completed || p.buildStatus === 'Completed' || health === 'Completed';
        if (statusFilter === 'Not started') return p.buildStatus === 'Not started' || health === 'Not started';
        return true;
      });
    }

    // Sort
    list.sort((a, b) => {
      const timeA = new Date(a.updatedAt || 0).getTime();
      const timeB = new Date(b.updatedAt || 0).getTime();
      return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
    });

    return list;
  }, [projects, mentors, selectedTabId, isCoMentor, currentCoMentor, currentMentor, searchQuery, statusFilter, cohortFilter, sortOrder]);

  const domain = currentMentor?.domain || currentCoMentor?.domain;
  const isCSorAI = domain === 'CS' || domain === 'Software/AI';

  const toggleYesNo = (proj: Project, field: 'scopeBuilt' | 'bomDesigned' | 'demoShared') => {
    const current = proj[field];
    const nextVal: YesNo = current === 'Yes' ? 'No' : current === 'No' ? null : 'Yes';
    updateProject(proj.id, { [field]: nextVal });
  };

  const getYesNoPill = (val: YesNo, onClick: () => void, disabled = false) => {
    if (disabled) {
      return (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-mono text-slate-500 bg-[#141824] border border-white/[0.06]">
          N/A
        </span>
      );
    }
    if (val === 'Yes') {
      return (
        <button
          onClick={onClick}
          className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-[#0e221b] text-[#52bd94] border border-[#214f3e] hover:bg-[#122b22] transition-colors"
        >
          Yes
        </button>
      );
    }
    if (val === 'No') {
      return (
        <button
          onClick={onClick}
          className="px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono bg-[#241216] text-[#dc7784] border border-[#54232d] hover:bg-[#2d161b] transition-colors"
        >
          No
        </button>
      );
    }
    return (
      <button
        onClick={onClick}
        className="px-2.5 py-0.5 rounded-full text-xs font-mono text-slate-500 border border-white/[0.08] hover:bg-white/[0.05] transition-colors"
      >
        —
      </button>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse text-xs">
        <thead className="sticky top-0 z-10 bg-[#0b0e16] border-b border-white/[0.08] text-[10px] uppercase font-mono tracking-wider text-slate-500">
          <tr className="divide-x divide-white/[0.04]">
            <th className="py-2.5 px-4 font-semibold">STUDENT</th>
            <th className="py-2.5 px-3 font-semibold">TIMELINE (SCOPE FIRST)</th>
            <th className="py-2.5 px-3 font-semibold text-center">SCOPE BUILT</th>
            <th className="py-2.5 px-3 font-semibold text-center">BOM DESIGNED</th>
            <th className="py-2.5 px-3 font-semibold text-center">ORDER PLACED</th>
            <th className="py-2.5 px-3 font-semibold">BUILD STATUS</th>
            <th className="py-2.5 px-3 font-semibold text-center">SESSIONS</th>
            <th className="py-2.5 px-3 font-semibold text-center">DEMO VIDEO</th>
            <th className="py-2.5 px-3 font-semibold text-center">SHIPPED</th>
            <th className="py-2.5 px-3 font-semibold text-center">FOLDER</th>
            <th className="py-2.5 px-3 font-semibold">REMARKS</th>
            <th className="py-2.5 px-3 font-semibold">LAST UPDATED</th>
            <th className="py-2.5 px-4 font-semibold text-right">ACTIONS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.05] font-sans">
          {mentorProjects.length === 0 ? (
            <tr>
              <td colSpan={13} className="py-12 text-center text-slate-500 font-mono">
                No student project records found under this tab.
              </td>
            </tr>
          ) : (
            mentorProjects.map((proj) => {
              const coMentorIds = proj.mentorIds.filter(id => id !== selectedTabId);
              const coMentorNames = coMentorIds.map(id => mentors.find(m => m.id === id)?.name || id);
              const isSelected = activeStudentProjectId === proj.id;
              const formattedDate = new Date(proj.updatedAt || Date.now()).toLocaleDateString('en-GB', {
                day: '2-digit',
                month: 'short'
              });
              const isExpanded = expandedSessionsProjId === proj.id;
              const isTimelineExpanded = expandedTimelineProjId === proj.id;
              const isNonHw = !isHardwareTrack(proj.projectTrack, domain);

              return (
                <React.Fragment key={proj.id}>
                  <tr 
                    onClick={() => setActiveStudentProjectId(proj.id)}
                    className={`transition-colors cursor-pointer divide-x divide-white/[0.04] ${
                      isSelected ? 'bg-[#171d2c]' : 'odd:bg-[#0b0e16] even:bg-[#0f131d] hover:bg-[#151a28]'
                    }`}
                  >
                    {/* Student Name, Project Title & Co-mentor Badge */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-0.5">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveStudentProjectId(proj.id);
                            setProjectDetailsDrawerOpen(true);
                          }}
                          className="font-semibold text-slate-200 hover:text-[#60a5fa] text-left transition-colors flex items-center gap-1.5"
                        >
                          <span>{proj.studentName}</span>
                          {proj.completed && (
                            <span className="text-[10px] text-emerald-400 font-normal">✓</span>
                          )}
                        </button>
                        {proj.projectTitle && (
                          <span className="text-[10.5px] text-slate-400 truncate max-w-[190px]" title={proj.projectTitle}>
                            {proj.projectTitle}
                          </span>
                        )}
                        {coMentorNames.length > 0 && (
                          <div className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-full text-[9.5px] font-medium bg-[#8b5cf6]/15 text-[#c084fc] border border-[#8b5cf6]/30 max-w-max">
                            <Users className="w-2.5 h-2.5" />
                            <span>Co-mentors: {coMentorNames.join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Per-Student Timeline (Directly visible + Popup Box button) */}
                    <td className="py-2 px-3" onClick={(e) => e.stopPropagation()}>
                      <StudentTimelineCompact
                        project={proj}
                        isInlineExpanded={isTimelineExpanded}
                        onToggleInline={() => {
                          setActiveStudentProjectId(proj.id);
                          setExpandedTimelineProjId(isTimelineExpanded ? null : proj.id);
                        }}
                        onOpenPopup={() => {
                          setActiveStudentProjectId(proj.id);
                          setTimelineModalOpen(true);
                        }}
                      />
                    </td>

                    {/* Scope built */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      {getYesNoPill(proj.scopeBuilt, () => toggleYesNo(proj, 'scopeBuilt'))}
                    </td>

                    {/* BOM designed (Mainly for Hardware & Electronics) */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      {getYesNoPill(proj.bomDesigned, () => toggleYesNo(proj, 'bomDesigned'), isNonHw)}
                    </td>

                    {/* Order placed */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      {isNonHw ? (
                        <span className="px-2 py-0.5 rounded-full text-xs font-mono text-slate-500 bg-slate-900 border border-slate-800">
                          N/A
                        </span>
                      ) : (
                        <select
                          value={proj.orderPlaced || ''}
                          onChange={(e) => updateProject(proj.id, { orderPlaced: (e.target.value || null) as OrderPlacedStatus })}
                          className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-medium border focus:outline-none cursor-pointer ${
                            proj.orderPlaced === 'Yes'
                              ? 'bg-[#0e221b] text-[#52bd94] border-[#214f3e]'
                              : proj.orderPlaced === 'Payment Pending'
                              ? 'bg-[#221c10] text-[#d4aa57] border-[#4f3f1d] font-bold'
                              : proj.orderPlaced === 'No'
                              ? 'bg-[#241216] text-[#dc7784] border-[#54232d]'
                              : 'bg-transparent text-slate-500 border-white/[0.08]'
                          }`}
                        >
                          <option value="" className="bg-[#121622] text-slate-400">—</option>
                          <option value="Yes" className="bg-[#121622] text-[#52bd94]">Yes</option>
                          <option value="No" className="bg-[#121622] text-[#dc7784]">No</option>
                          <option value="Payment Pending" className="bg-[#121622] text-[#d4aa57]">Payment Pending</option>
                        </select>
                      )}
                    </td>

                    {/* Build status */}
                    <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                      <div className="flex flex-col gap-1 max-w-[200px]">
                        <select
                          value={proj.buildStatus}
                          onChange={(e) => updateProject(proj.id, { buildStatus: e.target.value as BuildStatus })}
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border focus:outline-none cursor-pointer max-w-max ${
                            proj.buildStatus === 'Completed'
                              ? 'bg-[#0e221b] text-[#52bd94] border-[#214f3e]'
                              : proj.buildStatus === 'Blocked'
                              ? 'bg-[#241216] text-[#dc7784] border-[#54232d]'
                              : proj.buildStatus === 'In progress'
                              ? 'bg-[#132038] text-[#76a4f8] border-[#274478]'
                              : 'bg-[#141824] text-slate-400 border-white/[0.08]'
                          }`}
                        >
                          <option value="Not started" className="bg-[#121622]">Not started</option>
                          <option value="In progress" className="bg-[#121622]">In progress</option>
                          <option value="Blocked" className="bg-[#121622]">Blocked</option>
                          <option value="Completed" className="bg-[#121622]">Completed</option>
                        </select>
                        <input
                          type="text"
                          value={proj.buildStatusNote || ''}
                          onChange={(e) => updateProject(proj.id, { buildStatusNote: e.target.value })}
                          placeholder="— add build note"
                          className="bg-transparent text-[11px] text-slate-300 placeholder-slate-500 focus:outline-none focus:border-b border-[#3668c9] truncate"
                        />
                      </div>
                    </td>

                    {/* Sessions count with tracking range */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => {
                            setActiveStudentProjectId(proj.id);
                            setSessionsDrawerOpen(true);
                          }}
                          className="font-mono font-semibold text-xs px-2.5 py-0.5 rounded-full bg-[#141d33] text-[#76a4f8] hover:bg-[#1a2540] transition-colors border border-[#2c4a82] flex items-center gap-1"
                          title="Open session records"
                        >
                          <span className="font-bold">{proj.sessions?.length || 0}</span>
                          <span className="text-[10px] opacity-80">
                            {proj.sessions?.length === 1 ? 'session' : 'sessions'}
                          </span>
                          {proj.sessions && proj.sessions.length > 0 && (
                            <span className="text-[9.5px] text-slate-200 bg-[#254582] px-1 rounded font-mono">
                              S#1–{proj.sessions.length}
                            </span>
                          )}
                        </button>
                        {proj.sessions && proj.sessions.length > 0 && (
                          <button
                            onClick={() => setExpandedSessionsProjId(isExpanded ? null : proj.id)}
                            className="p-0.5 text-slate-500 hover:text-slate-300"
                            title="Expand sessions clump inline"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Demo video */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      {getYesNoPill(proj.demoShared, () => toggleYesNo(proj, 'demoShared'))}
                    </td>

                    {/* Shipped */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          const next = proj.shipped === 'Yes' ? 'No' : proj.shipped === 'No' ? null : 'Yes';
                          updateProject(proj.id, { shipped: next });
                        }}
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono border ${
                          proj.shipped === 'Yes'
                            ? 'bg-[#0e221b] text-[#52bd94] border-[#214f3e]'
                            : proj.shipped === 'No'
                            ? 'bg-[#241216] text-[#dc7784] border-[#54232d]'
                            : 'text-slate-500 border-white/[0.08]'
                        }`}
                      >
                        {proj.shipped || '—'}
                      </button>
                    </td>

                    {/* Folder */}
                    <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                      {proj.folderUrl ? (
                        <a
                          href={proj.folderUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#141d33] text-[#76a4f8] hover:bg-[#1a2540]"
                        >
                          <Folder className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <div
                          className="inline-flex items-center text-[#d4aa57] cursor-pointer"
                          onClick={() => {
                            setActiveStudentProjectId(proj.id);
                            setProjectDetailsDrawerOpen(true);
                          }}
                          title={proj.folderLabel ? `Missing link: ${proj.folderLabel}` : 'Missing Drive link'}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </td>

                    {/* Remarks */}
                    <td className="py-3 px-3" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={proj.remarks || ''}
                        onChange={(e) => updateProject(proj.id, { remarks: e.target.value })}
                        placeholder="— add remarks"
                        className="bg-transparent text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:border-b border-[#3668c9] w-full min-w-[100px]"
                      />
                    </td>

                    {/* Last updated */}
                    <td className="py-3 px-3 font-mono text-slate-500 text-[11px] whitespace-nowrap">
                      {formattedDate}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEscalationPreselectProjectId(proj.id);
                            setMessagingInitialTab('escalations');
                            setMessagingModalOpen(true);
                          }}
                          className="p-1 rounded text-[#d4aa57] hover:bg-[#221c10]"
                          title="Send escalation template (Scope / Materials / Project / RBP)"
                        >
                          <Megaphone className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setActiveStudentProjectId(proj.id);
                            setProjectDetailsDrawerOpen(true);
                          }}
                          className="p-1 rounded text-slate-500 hover:text-[#76a4f8] hover:bg-white/[0.06]"
                          title="Open project details"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => toggleProjectCompleted(proj.id)}
                          className={`p-1 rounded ${proj.completed ? 'text-[#52bd94]' : 'text-slate-500 hover:text-[#52bd94]'}`}
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(`Delete project for ${proj.studentName}?`)) {
                              deleteProject(proj.id);
                            }
                          }}
                          className="p-1 rounded text-[#dc7784]/80 hover:text-[#dc7784] hover:bg-[#241216]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {/* Inline Expanded Student Timeline */}
                  {isTimelineExpanded && (
                    <tr className="bg-[#070b20] border-b border-[rgba(255,255,255,0.08)]">
                      <td colSpan={13} className="p-4 pl-8" onClick={(e) => e.stopPropagation()}>
                        <StudentTimelineFull project={proj} />
                      </td>
                    </tr>
                  )}

                  {/* Inline Expanded Sessions (Clumped per student with sequential session numbers) */}
                  {isExpanded && (
                    <tr className="bg-[#070b20] border-b border-[rgba(255,255,255,0.06)]">
                      <td colSpan={13} className="p-3.5 pl-8">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-semibold text-slate-300 font-mono">
                            <div className="flex items-center gap-2">
                              <span className="text-[#60a5fa] font-bold">
                                Sessions for {proj.studentName} ({proj.sessions?.length || 0})
                              </span>
                              {proj.sessions && proj.sessions.length > 0 && (
                                <span className="text-[10px] text-slate-400 font-normal">
                                  Tracked as Session #1 through Session #{proj.sessions.length}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  setActiveStudentProjectId(proj.id);
                                  setSessionsDrawerOpen(true);
                                }}
                                className="text-[#60a5fa] hover:underline flex items-center gap-1 font-sans text-xs font-medium"
                              >
                                <Plus className="w-3.5 h-3.5" /> Log Session #{(proj.sessions?.length || 0) + 1}
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {(proj.sessions || []).map((s, idx) => (
                              <div
                                key={s.id}
                                className="p-3 rounded-lg border border-[rgba(255,255,255,0.08)] bg-[#090e24] text-[11px] space-y-1.5"
                              >
                                <div className="flex items-center justify-between font-mono">
                                  <div className="flex items-center gap-1.5">
                                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-[#3b82f6]/20 text-[#60a5fa] border border-[#3b82f6]/40">
                                      Session #{idx + 1}
                                    </span>
                                    <span className="text-slate-300 text-[10.5px]">{s.date} • {s.time}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    {s.source === 'automated' ? (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 font-mono">
                                        Automated
                                      </span>
                                    ) : (
                                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                                        Manual
                                      </span>
                                    )}
                                    <span className={`px-2 py-0.2 rounded-full text-[10px] font-semibold ${
                                      s.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-400' :
                                      s.status === 'Scheduled' ? 'bg-blue-500/15 text-blue-400' :
                                      'bg-amber-500/15 text-amber-400'
                                    }`}>
                                      {s.status}
                                    </span>
                                  </div>
                                </div>
                                {s.summary && (
                                  <div className="text-slate-200">
                                    <span className="text-slate-400">Summary: </span>
                                    {s.summary}
                                  </div>
                                )}
                                {s.homework && (
                                  <div className="text-slate-300 font-mono text-[10px]">
                                    <span className="text-purple-400 font-semibold">HW: </span>
                                    {s.homework}
                                  </div>
                                )}
                                {s.note && (
                                  <div className="text-amber-400 font-mono text-[10px]">
                                    ★ {s.note}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
