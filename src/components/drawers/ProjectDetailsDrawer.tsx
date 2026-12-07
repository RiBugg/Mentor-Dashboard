import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, Layers, ExternalLink, AlertTriangle, Users, 
  CheckCircle2, Plus, Award, BookOpen, Megaphone, Maximize2 
} from 'lucide-react';
import { YesNo, OrderPlacedStatus, BuildStatus, ReminderFlag, Project, Mentor } from '../../types';
import { deriveProjectHealth } from '../../utils/scoring';
import { isHardwareTrack } from '../../utils/timelinesAndTemplates';
import { StudentTimelineFull } from '../StudentTimelineBar';

export const ProjectDetailsDrawer: React.FC = () => {
  const {
    projectDetailsDrawerOpen,
    setProjectDetailsDrawerOpen,
    activeStudentProjectId,
    projects,
    mentors,
    updateProject,
    toggleProjectCompleted,
    setCompetitionsDrawerOpen,
    setSessionsDrawerOpen,
    setTimelineModalOpen,
    setEscalationPreselectProjectId,
    setMessagingInitialTab,
    setMessagingModalOpen
  } = useApp();

  if (!projectDetailsDrawerOpen) return null;

  const currentProject = projects.find((p: Project) => p.id === activeStudentProjectId) || projects[0];
  if (!currentProject) return null;

  const primaryMentor = mentors.find((m: Mentor) => m.id === currentProject.primaryMentorId);
  const health = deriveProjectHealth(currentProject);
  const projectSessions = currentProject.sessions || [];
  const isHw = isHardwareTrack(currentProject.projectTrack, primaryMentor?.domain);

  const handleToggleMentor = (mentorId: string) => {
    let nextMentorIds = [...currentProject.mentorIds];
    if (nextMentorIds.includes(mentorId)) {
      if (nextMentorIds.length === 1) return;
      nextMentorIds = nextMentorIds.filter(id => id !== mentorId);
    } else {
      nextMentorIds.push(mentorId);
    }
    updateProject(currentProject.id, {
      mentorIds: nextMentorIds,
      primaryMentorId: nextMentorIds.includes(currentProject.primaryMentorId) ? currentProject.primaryMentorId : nextMentorIds[0]
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-2xl bg-[#070a1e] border-l border-[rgba(255,255,255,0.1)] shadow-2xl flex flex-col text-xs">
          
          {/* Header */}
          <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between bg-[#050814]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#8b5cf6]/20 text-[#a78bfa] flex items-center justify-center font-bold">
                <Layers className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <span>{currentProject.studentName}</span>
                  <span className={`text-[10px] px-2 py-0.2 rounded-full font-mono font-medium ${
                    health === 'On track' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                    health === 'Needs attention' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                    health === 'Completed' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                    health === 'Stalled' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' :
                    'bg-slate-500/15 text-slate-400'
                  }`}>
                    {health}
                  </span>
                </h3>
                <p className="text-slate-400 text-[11px]">
                  Student-Specific Project Details & Milestone Inspector
                </p>
              </div>
            </div>
            <button
              onClick={() => setProjectDetailsDrawerOpen(false)}
              className="p-1 rounded-full text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            
            {/* Quick shortcuts to Student Sessions, Competitions, & Escalation Templates */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setProjectDetailsDrawerOpen(false);
                  setSessionsDrawerOpen(true);
                }}
                className="p-2.5 rounded-xl border border-[#3b82f6]/40 bg-[#3b82f6]/10 text-[#60a5fa] flex items-center justify-center gap-1.5 font-semibold hover:bg-[#3b82f6]/20 transition-colors"
                title="View and log sessions for this student"
              >
                <BookOpen className="w-4 h-4" />
                <span>Sessions ({projectSessions.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProjectDetailsDrawerOpen(false);
                  setCompetitionsDrawerOpen(true);
                }}
                className="p-2.5 rounded-xl border border-purple-500/40 bg-purple-500/10 text-purple-300 flex items-center justify-center gap-1.5 font-semibold hover:bg-purple-500/20 transition-colors"
              >
                <Award className="w-4 h-4" />
                <span>Competitions ({currentProject.competitions?.length || 0})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProjectDetailsDrawerOpen(false);
                  setEscalationPreselectProjectId(currentProject.id);
                  setMessagingInitialTab('escalations');
                  setMessagingModalOpen(true);
                }}
                className="p-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-300 flex items-center justify-center gap-1.5 font-semibold hover:bg-amber-500/20 transition-colors"
                title="Send Scope / Materials / Project escalation template"
              >
                <Megaphone className="w-4 h-4" />
                <span>Escalate Update</span>
              </button>
            </div>

            {/* Editable Project Title + Timeline Box Trigger */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-[10.5px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                  Project Title (Auto-Detects Hardware / Software / RBP)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setProjectDetailsDrawerOpen(false);
                    setTimelineModalOpen(true);
                  }}
                  className="text-[11px] font-semibold text-[#60a5fa] hover:underline flex items-center gap-1"
                >
                  <Maximize2 className="w-3 h-3" /> Pop Out Timeline Box
                </button>
              </div>
              <input
                type="text"
                value={currentProject.projectTitle || ''}
                onChange={(e) => updateProject(currentProject.id, { projectTitle: e.target.value })}
                placeholder="Enter student project title..."
                className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-100 font-medium focus:outline-none focus:border-[#3b82f6]"
              />
            </div>

            {/* Per-Student Track & Interactive Timeline */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24]">
              <StudentTimelineFull project={currentProject} />
            </div>

            {/* Mentor & Co-Mentorship Assignment */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-[#8b5cf6]" />
                  Assigned Mentor(s) for {currentProject.studentName}
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {currentProject.mentorIds.length > 1 ? 'Co-mentored' : 'Single mentor'}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {mentors.map((m: Mentor) => {
                  const isAssigned = currentProject.mentorIds.includes(m.id);
                  const isPrimary = currentProject.primaryMentorId === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleToggleMentor(m.id)}
                      className={`px-3 py-1 rounded-full text-xs font-medium border transition-all flex items-center gap-1 ${
                        isAssigned
                          ? 'bg-[#8b5cf6]/20 text-[#c084fc] border-[#8b5cf6]/50 font-semibold shadow-sm'
                          : 'bg-[#050814] text-slate-500 border-slate-800 hover:border-slate-700'
                      }`}
                      title={isAssigned ? (isPrimary ? 'Primary Mentor' : 'Co-mentor') : 'Click to add as co-mentor'}
                    >
                      <span>{m.name}</span>
                      {isPrimary && <span className="text-[9px] uppercase tracking-wide opacity-80">(Primary)</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Student Specific Status & Owner */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-3">
              <h4 className="font-mono uppercase tracking-wider text-[10.5px] text-slate-400 font-semibold">
                Project Status & Assignment
              </h4>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Completion</label>
                  <button
                    type="button"
                    onClick={() => toggleProjectCompleted(currentProject.id)}
                    className={`w-full py-1.5 px-2 rounded-lg font-medium text-xs border flex items-center justify-center gap-1.5 transition-colors ${
                      currentProject.completed 
                        ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400' 
                        : 'border-slate-700 bg-[#050814] text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{currentProject.completed ? 'Completed' : 'Mark Completed'}</span>
                  </button>
                </div>

                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Reminder Flag</label>
                  <select
                    value={currentProject.reminder || 'Off'}
                    onChange={(e) => updateProject(currentProject.id, { reminder: e.target.value as ReminderFlag })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="Off">Off</option>
                    <option value="3d">3 Day</option>
                    <option value="7d">7 Day</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">SRM / Owner</label>
                  <select
                    value={currentProject.ownerTag || 'None'}
                    onChange={(e) => updateProject(currentProject.id, { ownerTag: e.target.value })}
                    className="w-full px-2 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="None">None</option>
                    <option value="Riya">Riya</option>
                    <option value="Aashna">Aashna</option>
                    <option value="Dhruv">Dhruv</option>
                    <option value="Jayesh">Jayesh</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Milestones Matrix */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-3">
              <h4 className="font-mono uppercase tracking-wider text-[10.5px] text-slate-400 font-semibold">
                Milestones & Build Status
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Scope Built</label>
                  <select
                    value={currentProject.scopeBuilt || ''}
                    onChange={(e) => updateProject(currentProject.id, { scopeBuilt: (e.target.value || null) as YesNo })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="">Not set</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                {isHw && (
                  <>
                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">BOM Designed (Hardware)</label>
                      <select
                        value={currentProject.bomDesigned || ''}
                        onChange={(e) => updateProject(currentProject.id, { bomDesigned: (e.target.value || null) as YesNo })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                      >
                        <option value="">Not set</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10.5px] text-slate-400 mb-1">Order Placed / Procurement</label>
                      <select
                        value={currentProject.orderPlaced || ''}
                        onChange={(e) => updateProject(currentProject.id, { orderPlaced: (e.target.value || null) as OrderPlacedStatus })}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                      >
                        <option value="">Not set</option>
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                        <option value="Payment Pending">Payment Pending</option>
                      </select>
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Building Status</label>
                  <select
                    value={currentProject.buildStatus}
                    onChange={(e) => updateProject(currentProject.id, { buildStatus: e.target.value as BuildStatus })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="Not started">Not started</option>
                    <option value="In progress">In progress</option>
                    <option value="Blocked">Blocked</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] text-slate-400 mb-1">Build Status Note</label>
                <textarea
                  rows={2}
                  value={currentProject.buildStatusNote || ''}
                  onChange={(e) => updateProject(currentProject.id, { buildStatusNote: e.target.value })}
                  placeholder="Progress update on circuit, code, fabrication..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Demo Video Shared</label>
                  <select
                    value={currentProject.demoShared || ''}
                    onChange={(e) => updateProject(currentProject.id, { demoShared: (e.target.value || null) as YesNo })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="">Not set</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Shipped to Student</label>
                  <select
                    value={currentProject.shipped || ''}
                    onChange={(e) => updateProject(currentProject.id, { shipped: (e.target.value || null) as YesNo })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="">Not set</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] text-slate-400 mb-1">Shipped Note / Kit Type</label>
                <input
                  type="text"
                  value={currentProject.shippedNote || ''}
                  onChange={(e) => updateProject(currentProject.id, { shippedNote: e.target.value })}
                  placeholder="e.g. Seed Kit, Hardware/Casein, Composite Kit"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                />
              </div>
            </div>

            {/* Folder & Drive Links */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2">
              <label className="block text-[10.5px] text-slate-400">Google Drive Folder Link</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={currentProject.folderUrl || ''}
                  onChange={(e) => updateProject(currentProject.id, { folderUrl: e.target.value })}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200 font-mono text-[11px]"
                />
                {currentProject.folderUrl && (
                  <a
                    href={currentProject.folderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-[#3b82f6] text-white flex items-center justify-center hover:bg-blue-600"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
              {(!currentProject.folderUrl || !currentProject.folderUrl.startsWith('http')) && (
                <p className="text-[10px] text-amber-400 font-mono flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Missing Drive link {currentProject.folderLabel ? `("${currentProject.folderLabel}")` : ''}
                </p>
              )}
            </div>

            {/* Student Sessions Clump (Numbered sequentially for tracking) */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2.5">
              <div className="flex items-center justify-between font-mono text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-200">
                    Student Sessions ({projectSessions.length})
                  </span>
                  {projectSessions.length > 0 && (
                    <span className="text-[10px] text-[#60a5fa] bg-[#3b82f6]/15 px-2 py-0.5 rounded-full border border-[#3b82f6]/30 font-semibold">
                      Session #1 – #{projectSessions.length}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProjectDetailsDrawerOpen(false);
                    setSessionsDrawerOpen(true);
                  }}
                  className="text-xs text-[#60a5fa] hover:underline font-sans flex items-center gap-1 font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> + Log Session #{projectSessions.length + 1}
                </button>
              </div>

              {projectSessions.length === 0 ? (
                <div className="py-4 text-center text-slate-500 font-mono text-xs">
                  No sessions logged yet for {currentProject.studentName}.
                </div>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {projectSessions.map((session, idx) => (
                    <div
                      key={session.id}
                      className="p-2.5 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#050814] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.2 rounded-full font-bold text-[10px] bg-[#3b82f6]/20 text-[#60a5fa] border border-[#3b82f6]/30">
                            Session #{idx + 1}
                          </span>
                          <span className="text-slate-300 text-[11px]">{session.date} • {session.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {session.source === 'automated' ? (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 font-mono">
                              Automated
                            </span>
                          ) : (
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                              Manual
                            </span>
                          )}
                          <span className={`px-2 py-0.2 rounded-full text-[10px] font-semibold ${
                            session.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-400' :
                            session.status === 'Scheduled' ? 'bg-blue-500/15 text-blue-400' :
                            'bg-amber-500/15 text-amber-400'
                          }`}>
                            {session.status}
                          </span>
                        </div>
                      </div>
                      {session.summary && (
                        <div className="text-slate-200 text-[11px]">
                          <span className="text-slate-400">Summary: </span>
                          {session.summary}
                        </div>
                      )}
                      {session.homework && (
                        <div className="text-slate-300 font-mono text-[10px]">
                          <span className="text-purple-400 font-semibold">HW: </span>
                          {session.homework}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Remarks */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-1">
              <label className="block text-[10.5px] text-slate-400">Student Remarks & Notes</label>
              <textarea
                rows={2}
                value={currentProject.remarks || ''}
                onChange={(e) => updateProject(currentProject.id, { remarks: e.target.value })}
                placeholder="Parent feedback, hardware procurement notes..."
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
              />
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
