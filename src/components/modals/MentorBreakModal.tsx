import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Palmtree, Send, Users, CheckSquare, Square, Calendar } from 'lucide-react';
import { Mentor } from '../../types';

export const MentorBreakModal: React.FC = () => {
  const {
    mentorBreakModalOpen,
    setMentorBreakModalOpen,
    inspectedMentorId,
    mentors,
    projects,
    setMentorBreakAndNotify
  } = useApp();

  const mentor: Mentor | undefined = mentors.find(m => m.id === inspectedMentorId) || mentors[0];
  const mentorProjects = mentor ? projects.filter(p => p.mentorIds.includes(mentor.id)) : [];

  const [startDate, setStartDate] = useState('2026-12-05');
  const [endDate, setEndDate] = useState('2026-12-12');
  const [reason, setReason] = useState('Academic exams / scheduled leave');
  const [coveringMentorId, setCoveringMentorId] = useState<string>('');
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [messageBody, setMessageBody] = useState('');

  useEffect(() => {
    if (mentorBreakModalOpen && mentor) {
      setSelectedStudentIds(mentorProjects.map(p => p.id));
      if (mentor.breakInfo?.startDate) setStartDate(mentor.breakInfo.startDate);
      if (mentor.breakInfo?.endDate) setEndDate(mentor.breakInfo.endDate);
      if (mentor.breakInfo?.reason) setReason(mentor.breakInfo.reason);
      setCoveringMentorId(mentor.breakInfo?.coveringMentorId || '');
    }
  }, [mentorBreakModalOpen, inspectedMentorId]);

  useEffect(() => {
    if (!mentor) return;
    const coverMentor = mentors.find(m => m.id === coveringMentorId);
    const coverLine = coverMentor
      ? `During this period, ${coverMentor.name} will be available for urgent technical questions.`
      : `Your Program Manager will ensure sessions are rescheduled smoothly once ${mentor.name} returns.`;

    setMessageBody(
      `Hi everyone! 👋\n\nThis is an automated update to inform you that Mentor ${mentor.name} will be on a scheduled break from ${startDate} to ${endDate} (${reason}).\n\n${coverLine}\nRegular mentoring sessions will resume on ${endDate}. Thank you for your patience!`
    );
  }, [mentor?.id, startDate, endDate, reason, coveringMentorId, mentors]);

  if (!mentorBreakModalOpen || !mentor) return null;

  const toggleStudentGroup = (projId: string) => {
    setSelectedStudentIds(prev =>
      prev.includes(projId) ? prev.filter(id => id !== projId) : [...prev, projId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const groupNames = mentorProjects
      .filter(p => selectedStudentIds.includes(p.id))
      .map(p => `${p.studentName} Group`);

    setMentorBreakAndNotify(
      mentor.id,
      {
        isOnBreak: true,
        startDate,
        endDate,
        reason,
        coveringMentorId: coveringMentorId || null
      },
      groupNames.length > 0 ? groupNames : [`${mentor.name} Cohort Group`],
      messageBody
    );
    setMentorBreakModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl border border-[rgba(255,255,255,0.12)] bg-[#070a1e] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-xs">

        {/* Header */}
        <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between bg-[#050814]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Palmtree className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                Mentor Break & Automated Student Group Notice
              </h3>
              <p className="text-slate-400 text-[11px]">
                Set break dates for <span className="text-amber-300 font-semibold">{mentor.name}</span> & auto-notify student groups
              </p>
            </div>
          </div>
          <button
            onClick={() => setMentorBreakModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10.5px] text-slate-400 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Break Start Date
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-[10.5px] text-slate-400 mb-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" /> Return Date
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10.5px] text-slate-400 mb-1">Break Reason</label>
              <input
                type="text"
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Semester exams, personal leave"
                className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
              />
            </div>

            <div>
              <label className="block text-[10.5px] text-slate-400 mb-1">Covering Mentor (optional)</label>
              <select
                value={coveringMentorId}
                onChange={(e) => setCoveringMentorId(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
              >
                <option value="">None (Reschedule on return)</option>
                {mentors
                  .filter(m => m.id !== mentor.id)
                  .map(m => (
                    <option key={m.id} value={m.id}>{m.name} ({m.domain || 'General'})</option>
                  ))}
              </select>
            </div>
          </div>

          {/* Student Groups Selection */}
          <div className="p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-[#60a5fa]" />
                Target Student Groups ({selectedStudentIds.length} / {mentorProjects.length})
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedStudentIds(
                    selectedStudentIds.length === mentorProjects.length ? [] : mentorProjects.map(p => p.id)
                  )
                }
                className="text-[11px] text-[#60a5fa] hover:underline"
              >
                {selectedStudentIds.length === mentorProjects.length ? 'Deselect all' : 'Select all'}
              </button>
            </div>

            {mentorProjects.length === 0 ? (
              <div className="text-slate-500 font-mono text-[11px] py-1">
                No students currently assigned under {mentor.name}. A general cohort notice will be logged.
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {mentorProjects.map(p => {
                  const isChecked = selectedStudentIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleStudentGroup(p.id)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium border flex items-center gap-1.5 transition-colors ${
                        isChecked
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                          : 'bg-[#050814] text-slate-400 border-slate-800'
                      }`}
                    >
                      {isChecked ? <CheckSquare className="w-3 h-3" /> : <Square className="w-3 h-3" />}
                      <span>{p.studentName} Group</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Automated Student Group Message Preview */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10.5px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Automated Student Group Message (Editable)
              </label>
              <span className="text-[10px] font-mono px-2 py-0.2 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                WhatsApp / Group Auto-Dispatch
              </span>
            </div>
            <textarea
              rows={5}
              required
              value={messageBody}
              onChange={(e) => setMessageBody(e.target.value)}
              className="w-full p-3 rounded-xl bg-[#050814] border border-slate-700 text-slate-200 text-xs leading-relaxed focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[rgba(255,255,255,0.08)]">
            <button
              type="button"
              onClick={() => setMentorBreakModalOpen(false)}
              className="px-4 py-2 rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Set On Break & Send to Student Groups</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

