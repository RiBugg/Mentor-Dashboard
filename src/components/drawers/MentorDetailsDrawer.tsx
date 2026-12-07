import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X, UserCheck, PhoneCall, Calendar, CheckSquare, Square,
  MessageSquare, Star, RefreshCw, Palmtree, Plus, Clock, AlertCircle, Briefcase
} from 'lucide-react';
import { Mentor, MentorType, EmploymentType } from '../../types';
import { getFollowUpReminderStatus } from '../../utils/timelinesAndTemplates';

export const MentorDetailsDrawer: React.FC = () => {
  const {
    mentorDetailsDrawerOpen,
    setMentorDetailsDrawerOpen,
    inspectedMentorId,
    mentors,
    projects,
    role,
    updateMentor,
    toggleFollowUpCheckbox,
    addFollowUpCall,
    syncMentorFeedbackForm,
    setMentorBreakModalOpen,
    endMentorBreak,
    setMessagingInitialTab,
    setMessagingModalOpen
  } = useApp();

  const [newCallLabel, setNewCallLabel] = useState('');
  const [newCallDate, setNewCallDate] = useState('2026-12-10');
  const [isAddingCall, setIsAddingCall] = useState(false);

  if (!mentorDetailsDrawerOpen) return null;

  const mentor: Mentor | undefined = mentors.find(m => m.id === inspectedMentorId) || mentors[0];
  if (!mentor) return null;

  const mentorProjects = projects.filter(p => p.mentorIds.includes(mentor.id));
  const followUpInfo = getFollowUpReminderStatus(mentor);
  const checkboxes = mentor.followUpCheckboxes || [];
  const feedbackList = mentor.feedbackList || [];

  const avgRating = feedbackList.length > 0
    ? (feedbackList.reduce((sum, f) => sum + f.rating, 0) / feedbackList.length).toFixed(1)
    : '—';

  const avgComm = feedbackList.length > 0
    ? (feedbackList.reduce((sum, f) => sum + f.communicationScore, 0) / feedbackList.length).toFixed(1)
    : '—';

  const avgTech = feedbackList.length > 0
    ? (feedbackList.reduce((sum, f) => sum + f.technicalGuidanceScore, 0) / feedbackList.length).toFixed(1)
    : '—';

  const handleAddCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCallLabel.trim()) return;
    addFollowUpCall(mentor.id, newCallLabel.trim(), newCallDate);
    setNewCallLabel('');
    setIsAddingCall(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-xl bg-[#070a1e] border-l border-[rgba(255,255,255,0.1)] shadow-2xl flex flex-col text-xs">

          {/* Header */}
          <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between bg-[#050814]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#3b82f6]/20 text-[#60a5fa] flex items-center justify-center font-bold">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  <span>{mentor.name}</span>
                  <span className={`px-2 py-0.2 rounded-full text-[10px] font-mono border ${
                    mentor.mentorType === 'research'
                      ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                      : 'bg-blue-500/15 text-blue-300 border-blue-500/30'
                  }`}>
                    {mentor.mentorType === 'research' ? 'Research Mentor (2w)' : 'Normal Mentor (1w)'}
                  </span>
                  {mentor.breakInfo?.isOnBreak && (
                    <span className="px-2 py-0.2 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      On Break
                    </span>
                  )}
                </h3>
                <p className="text-slate-400 text-[11px]">
                  Mentor Details • TM Call Cadence • Feedback Form Pipeline
                </p>
              </div>
            </div>
            <button
              onClick={() => setMentorDetailsDrawerOpen(false)}
              className="p-1 rounded-full text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">

            {/* Classification & Cadence Config */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono uppercase tracking-wider text-[10.5px] text-slate-400 font-semibold flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-[#60a5fa]" />
                  Mentor Classification & Cadence
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {mentorProjects.length} active student{mentorProjects.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Mentor Track Type</label>
                  <select
                    value={mentor.mentorType || 'normal'}
                    onChange={(e) => updateMentor(mentor.id, { mentorType: e.target.value as MentorType })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="normal">Normal Mentor (Weekly 7d)</option>
                    <option value="research">Research Mentor (Every 2w)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Employment Type</label>
                  <select
                    value={mentor.employmentType || 'part_time'}
                    onChange={(e) => updateMentor(mentor.id, { employmentType: e.target.value as EmploymentType })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="full_time">Full-time</option>
                    <option value="part_time">Part-time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Primary Domain</label>
                  <div className="px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-800 text-slate-300 font-medium">
                    {mentor.domain || 'Not set'} {role !== 'technical_manager' && '🔒'}
                  </div>
                </div>
              </div>
            </div>

            {/* Technical Manager Follow-Up Call Checkboxes & Reminders */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-emerald-400" />
                  <h4 className="font-mono uppercase tracking-wider text-[10.5px] text-slate-200 font-semibold">
                    Technical Manager Follow-up Calls ({followUpInfo.cadenceLabel})
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  {followUpInfo.status === 'overdue' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30">
                      <AlertCircle className="w-3 h-3" /> {followUpInfo.overdueCount} Call Overdue
                    </span>
                  )}
                  {followUpInfo.status === 'due_today' && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                      <Clock className="w-3 h-3" /> Call Due Today
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsAddingCall(!isAddingCall)}
                    className="text-[11px] font-medium text-[#60a5fa] hover:underline flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Call Reminder
                  </button>
                </div>
              </div>

              {isAddingCall && (
                <form onSubmit={handleAddCall} className="p-2.5 rounded-lg border border-[#3b82f6]/30 bg-[#050814] flex flex-wrap gap-2 items-end">
                  <div className="flex-1 min-w-[160px]">
                    <label className="block text-[10px] text-slate-400 mb-1">Call Label</label>
                    <input
                      type="text"
                      required
                      value={newCallLabel}
                      onChange={(e) => setNewCallLabel(e.target.value)}
                      placeholder={mentor.mentorType === 'research' ? 'Bi-weekly Sync #4' : 'Weekly Follow-up #4'}
                      className="w-full px-2.5 py-1 rounded bg-[#090e24] border border-slate-700 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Due Date</label>
                    <input
                      type="date"
                      value={newCallDate}
                      onChange={(e) => setNewCallDate(e.target.value)}
                      className="px-2 py-1 rounded bg-[#090e24] border border-slate-700 text-slate-200"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded bg-[#3b82f6] text-white font-semibold hover:bg-blue-600"
                  >
                    Save
                  </button>
                </form>
              )}

              <div className="space-y-2">
                {checkboxes.map((cb) => {
                  const isOverdue = !cb.completed && cb.dueDate < '2026-12-03';
                  const isDueToday = !cb.completed && cb.dueDate === '2026-12-03';
                  return (
                    <div
                      key={cb.id}
                      onClick={() => toggleFollowUpCheckbox(mentor.id, cb.id)}
                      className={`p-2.5 rounded-lg border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                        cb.completed
                          ? 'border-emerald-500/30 bg-emerald-500/5'
                          : isOverdue
                          ? 'border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10'
                          : isDueToday
                          ? 'border-amber-500/40 bg-amber-500/5 hover:bg-amber-500/10'
                          : 'border-[rgba(255,255,255,0.06)] bg-[#050814] hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        {cb.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Square className={`w-4 h-4 shrink-0 ${isOverdue ? 'text-rose-400' : isDueToday ? 'text-amber-400' : 'text-slate-500'}`} />
                        )}
                        <div>
                          <div className={`font-medium ${cb.completed ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                            {cb.label}
                          </div>
                          {cb.notes && (
                            <div className="text-[10.5px] text-slate-400 mt-0.5">{cb.notes}</div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 font-mono text-[10.5px]">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {cb.dueDate}
                        </span>
                        {cb.completed ? (
                          <span className="px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 font-semibold">
                            Completed
                          </span>
                        ) : isOverdue ? (
                          <span className="px-2 py-0.2 rounded-full bg-rose-500/15 text-rose-400 font-semibold">
                            Overdue
                          </span>
                        ) : isDueToday ? (
                          <span className="px-2 py-0.2 rounded-full bg-amber-500/15 text-amber-400 font-semibold">
                            Due today
                          </span>
                        ) : (
                          <span className="px-2 py-0.2 rounded-full bg-slate-800 text-slate-400">
                            Scheduled
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Mentor Break Status & Automated Student Group Notice */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Palmtree className="w-4 h-4 text-amber-400" />
                  <h4 className="font-mono uppercase tracking-wider text-[10.5px] text-slate-200 font-semibold">
                    Mentor Break & Student Group Notification
                  </h4>
                </div>
                {mentor.breakInfo?.isOnBreak ? (
                  <button
                    type="button"
                    onClick={() => endMentorBreak(mentor.id)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-medium border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
                  >
                    End Break (Set Active)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMentorDetailsDrawerOpen(false);
                      setMentorBreakModalOpen(true);
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/40 hover:bg-amber-500/25 transition-colors"
                  >
                    Schedule Break & Notify Groups
                  </button>
                )}
              </div>

              {mentor.breakInfo?.isOnBreak ? (
                <div className="p-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 text-[11px] space-y-1">
                  <div className="font-semibold text-amber-300">
                    On Break: {mentor.breakInfo.startDate} → {mentor.breakInfo.endDate}
                  </div>
                  <div className="text-slate-300">Reason: {mentor.breakInfo.reason}</div>
                  {mentor.breakInfo.notifiedGroups && mentor.breakInfo.notifiedGroups.length > 0 && (
                    <div className="text-[10px] font-mono text-emerald-400">
                      ✓ Automated message dispatched to {mentor.breakInfo.notifiedGroups.length} student group(s)
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Mentor is currently active. Scheduling a break automatically sends an announcement to all assigned student groups ({mentorProjects.length} groups).
                </p>
              )}
            </div>

            {/* Mentor-Level Feedback (Pipelined from Feedback Form) */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[#a78bfa]" />
                  <h4 className="font-mono uppercase tracking-wider text-[10.5px] text-slate-200 font-semibold">
                    Mentor-Level Feedback (Feedback Form Pipeline)
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => syncMentorFeedbackForm(mentor.id)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-medium border border-[#8b5cf6]/40 bg-[#8b5cf6]/10 text-[#c084fc] hover:bg-[#8b5cf6]/20 transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Sync Feedback Form</span>
                </button>
              </div>

              {/* Aggregate Scores */}
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 rounded-lg bg-[#050814] border border-[rgba(255,255,255,0.06)] text-center">
                  <div className="text-[10px] text-slate-400 font-mono">OVERALL</div>
                  <div className="text-sm font-bold text-amber-400 font-mono flex items-center justify-center gap-1 mt-0.5">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{avgRating}</span>
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-[#050814] border border-[rgba(255,255,255,0.06)] text-center">
                  <div className="text-[10px] text-slate-400 font-mono">COMMUNICATION</div>
                  <div className="text-sm font-bold text-emerald-400 font-mono mt-0.5">{avgComm}/5</div>
                </div>
                <div className="p-2 rounded-lg bg-[#050814] border border-[rgba(255,255,255,0.06)] text-center">
                  <div className="text-[10px] text-slate-400 font-mono">TECH GUIDANCE</div>
                  <div className="text-sm font-bold text-[#60a5fa] font-mono mt-0.5">{avgTech}/5</div>
                </div>
              </div>

              {/* Feedback Form Responses */}
              {feedbackList.length === 0 ? (
                <div className="py-5 text-center text-slate-500 font-mono text-[11px]">
                  No feedback form submissions yet for {mentor.name}.
                </div>
              ) : (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {feedbackList.map(fb => (
                    <div
                      key={fb.id}
                      className="p-3 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#050814] space-y-1.5"
                    >
                      <div className="flex items-center justify-between font-mono text-[10.5px]">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{fb.studentName}</span>
                          <span className="px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[9px]">
                            {fb.source}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-amber-400 font-bold">★ {fb.rating}.0</span>
                          <span className="text-slate-500">{fb.submittedAt}</span>
                        </div>
                      </div>
                      <p className="text-slate-300 text-[11.5px] leading-relaxed">{fb.comment}</p>
                      <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400 pt-0.5">
                        <span>Comm: {fb.communicationScore}/5</span>
                        <span>Tech: {fb.technicalGuidanceScore}/5</span>
                        <span>Timeliness: {fb.timelinessScore}/5</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick action to send escalation / message to this mentor */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  setMentorDetailsDrawerOpen(false);
                  setMessagingInitialTab('escalations');
                  setMessagingModalOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-full bg-[#3b82f6] text-white font-semibold hover:bg-blue-600 transition-colors"
              >
                Send Escalation / Message to {mentor.name}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

