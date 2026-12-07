import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Plus, Calendar, Clock, Trash2, BookOpen, Bot, UserCheck } from 'lucide-react';
import { SessionLog, Project, Mentor, SessionStatus } from '../../types';

export const SessionsDrawer: React.FC = () => {
  const {
    sessionsDrawerOpen,
    setSessionsDrawerOpen,
    activeStudentProjectId,
    projects,
    mentors,
    addSessionToProject,
    deleteSessionFromProject
  } = useApp();

  const [isAdding, setIsAdding] = useState(false);
  const [date, setDate] = useState('14 Nov 26');
  const [time, setTime] = useState('18:00');
  const [status, setStatus] = useState<SessionStatus>('Completed');
  const [summary, setSummary] = useState('');
  const [homework, setHomework] = useState('');
  const [note, setNote] = useState('');

  if (!sessionsDrawerOpen) return null;

  const currentProject = projects.find((p: Project) => p.id === activeStudentProjectId) || projects[0];
  if (!currentProject) return null;

  const projectSessions = currentProject.sessions || [];

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();

    addSessionToProject(currentProject.id, {
      mentorId: currentProject.primaryMentorId,
      date,
      time,
      studentName: currentProject.studentName,
      mentorName: currentProject.mentorIds.map(id => mentors.find(m => m.id === id)?.name || id).join(' & '),
      status,
      summary: summary.trim(),
      homework: homework.trim(),
      note: note.trim(),
      source: 'manual',
      sessionCount: 1,
      topic: summary.trim() || 'Mentoring session'
    });

    setIsAdding(false);
    setSummary('');
    setHomework('');
    setNote('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#070a1e] border-l border-[rgba(255,255,255,0.1)] shadow-2xl flex flex-col text-xs">
          
          {/* Header */}
          <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between bg-[#050814]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#3b82f6]/20 text-[#60a5fa] flex items-center justify-center font-bold">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">
                  Session Records & Sync
                </h3>
                <p className="text-slate-400 text-[11px]">
                  {currentProject.studentName}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                setSessionsDrawerOpen(false);
                setIsAdding(false);
              }}
              className="p-1 rounded-full text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Top Summary Banner */}
            <div className="p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Total sessions logged:</span>
                <span className="font-mono font-bold text-[#60a5fa]">
                  {projectSessions.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Assigned mentor(s):</span>
                <span className="font-medium text-slate-200">
                  {currentProject.mentorIds.map(id => mentors.find(m => m.id === id)?.name || id).join(', ')}
                </span>
              </div>
            </div>

            {/* Add Session Trigger / Form */}
            {!isAdding ? (
              <button
                onClick={() => setIsAdding(true)}
                className="w-full py-2 px-3 rounded-xl border border-dashed border-[#3b82f6]/50 text-[#60a5fa] hover:bg-[#3b82f6]/10 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors font-mono"
              >
                <Plus className="w-4 h-4" />
                <span>+ Log Manual Session #{projectSessions.length + 1}</span>
              </button>
            ) : (
              <form onSubmit={handleAddSession} className="p-3.5 rounded-xl border border-[#3b82f6]/30 bg-[#3b82f6]/5 space-y-3">
                <div className="flex items-center justify-between text-[#60a5fa] font-semibold">
                  <span className="font-mono">Log Session #{projectSessions.length + 1}</span>
                  <button type="button" onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-white">
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 text-[10.5px] mb-1">Date</label>
                    <input
                      type="text"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      placeholder="e.g. 14 Nov 26"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[10.5px] mb-1">Time</label>
                    <input
                      type="text"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      placeholder="e.g. 19:30"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Scheduled">Scheduled</option>
                    <option value="Missed">Missed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">Summary</label>
                  <input
                    type="text"
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="e.g. BOM finalization and circuit design"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">Homework</label>
                  <input
                    type="text"
                    value={homework}
                    onChange={(e) => setHomework(e.target.value)}
                    placeholder="e.g. Order components, assemble breadboard"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">Note (optional, e.g. Samsung top 40)</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Samsung top 40"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-1.5 rounded-lg bg-[#3b82f6] text-white font-medium hover:bg-blue-600 shadow-sm"
                >
                  Save Session
                </button>
              </form>
            )}

            {/* List of Sessions */}
            <div className="space-y-2.5 pt-1">
              <h4 className="font-mono uppercase text-[10.5px] text-slate-400 font-semibold tracking-wider">
                Logged Sessions ({projectSessions.length})
              </h4>

              {projectSessions.length === 0 ? (
                <div className="py-8 text-center text-slate-500 font-mono text-xs">
                  No sessions logged yet for this student.
                </div>
              ) : (
                projectSessions.map((session: SessionLog, idx: number) => (
                  <div
                    key={session.id}
                    className="p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] text-xs space-y-1.5 group relative"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-[#3b82f6]/20 text-[#60a5fa] border border-[#3b82f6]/40">
                          Session #{idx + 1}
                        </span>
                        <span className="font-bold text-slate-200">{session.date} • {session.time}</span>
                        {session.source === 'automated' ? (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-400 font-mono" title="Synced from platform">
                            Automated
                          </span>
                        ) : (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                            Manual
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.2 rounded-full text-[10px] font-semibold ${
                          session.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-400' :
                          session.status === 'Scheduled' ? 'bg-blue-500/15 text-blue-400' :
                          'bg-amber-500/15 text-amber-400'
                        }`}>
                          {session.status}
                        </span>
                        <button
                          onClick={() => deleteSessionFromProject(currentProject.id, session.id)}
                          className="opacity-0 group-hover:opacity-100 p-0.5 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {session.summary && (
                      <div className="text-slate-200">
                        <span className="text-slate-400">Summary: </span>
                        {session.summary}
                      </div>
                    )}

                    {session.homework && (
                      <div className="text-slate-300 font-mono text-[11px]">
                        <span className="text-purple-400 font-semibold">HW: </span>
                        {session.homework}
                      </div>
                    )}

                    {session.note && (
                      <div className="text-amber-400 font-mono text-[10.5px]">
                        ★ {session.note}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};
