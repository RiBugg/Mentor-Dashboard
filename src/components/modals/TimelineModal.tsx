import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X, GitBranch, Sparkles, FileText, Cpu, Code2, FlaskConical, ShieldCheck
} from 'lucide-react';
import { Project, Mentor } from '../../types';
import { getTrackLabel } from '../../utils/timelinesAndTemplates';
import { StudentTimelineFull } from '../StudentTimelineBar';

export const TimelineModal: React.FC = () => {
  const {
    timelineModalOpen,
    setTimelineModalOpen,
    activeStudentProjectId,
    setActiveStudentProjectId,
    projects,
    mentors,
    updateProject,
    autoMapProjectFromTranscripts
  } = useApp();

  const [transcriptInput, setTranscriptInput] = useState('');

  if (!timelineModalOpen) return null;

  const currentProject = projects.find((p: Project) => p.id === activeStudentProjectId) || projects[0];
  if (!currentProject) return null;

  const assignedMentors = (currentProject.mentorIds || [])
    .map(id => mentors.find((m: Mentor) => m.id === id))
    .filter(Boolean) as Mentor[];

  const track = currentProject.projectTrack || 'hardware_ppp';
  const TrackIcon = track === 'hardware_ppp' ? Cpu : track === 'software_ppp' ? Code2 : FlaskConical;

  const handleImportTranscript = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcriptInput.trim()) {
      autoMapProjectFromTranscripts(currentProject.id);
      return;
    }
    autoMapProjectFromTranscripts(currentProject.id, transcriptInput.trim());
    setTranscriptInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-5xl rounded-2xl border border-[rgba(255,255,255,0.12)] bg-[#070a1e] shadow-2xl overflow-hidden flex flex-col max-h-[92vh] text-xs">

        {/* Header */}
        <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex flex-wrap items-center justify-between gap-3 bg-[#050814]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#3b82f6]/20 text-[#60a5fa] flex items-center justify-center">
              <GitBranch className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-white">
                  Project Timeline & Transcript Auto-Mapper
                </h3>
                <select
                  value={currentProject.id}
                  onChange={(e) => setActiveStudentProjectId(e.target.value)}
                  className="px-2.5 py-0.5 rounded-full bg-[#090e24] border border-slate-700 text-xs font-semibold text-[#60a5fa] focus:outline-none"
                >
                  {projects.map((p: Project) => (
                    <option key={p.id} value={p.id}>{p.studentName}</option>
                  ))}
                </select>
              </div>
              <p className="text-slate-400 text-[11px] mt-0.5">
                Requirement type auto-detected from Project Title & Mentors • Stages auto-mapped from Session Transcripts
              </p>
            </div>
          </div>

          <button
            onClick={() => setTimelineModalOpen(false)}
            className="p-1.5 rounded-full text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1">

          {/* Project Title & Auto-Detected Requirement Card */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24]">
            <div className="lg:col-span-2 space-y-1.5">
              <label className="block text-[10.5px] font-mono uppercase tracking-wider text-slate-400 font-semibold">
                Project Title (Used to Auto-Detect Hardware / Software / RBP)
              </label>
              <input
                type="text"
                value={currentProject.projectTitle || ''}
                onChange={(e) => updateProject(currentProject.id, { projectTitle: e.target.value })}
                placeholder="e.g. ESP32 Sensor PCB Prototype, ML Classification App, Casein Research Paper"
                className="w-full px-3 py-2 rounded-lg bg-[#050814] border border-slate-700 text-slate-100 font-medium focus:outline-none focus:border-[#3b82f6]"
              />
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 pt-0.5">
                <span>Assigned Mentor(s):</span>
                {assignedMentors.map(m => (
                  <span
                    key={m.id}
                    className="px-2 py-0.2 rounded-full bg-[#050814] border border-slate-800 text-slate-200 font-medium"
                  >
                    {m.name} ({m.domain || 'General'})
                  </span>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 flex flex-col justify-between gap-1.5">
              <div className="flex items-center gap-1.5 text-emerald-300 font-mono text-[10px] uppercase font-bold">
                <TrackIcon className="w-3.5 h-3.5" />
                <span>Detected Requirement Type</span>
              </div>
              <div className="text-sm font-bold text-white">
                {getTrackLabel(track)}
              </div>
              <div className="text-[10.5px] text-slate-300 leading-snug">
                {currentProject.detectedRequirementReason || 'Detected from project title & mentor domain'}
              </div>
            </div>
          </div>

          {/* RBP Turnitin Ownership Callout */}
          {track === 'rbp' && (
            <div className="px-3.5 py-2.5 rounded-xl border border-purple-500/40 bg-purple-500/10 flex items-center gap-2.5 text-purple-200 text-xs">
              <ShieldCheck className="w-4 h-4 text-purple-300 shrink-0" />
              <span>
                <strong>Role Ownership Notice:</strong> In RBP projects, <strong>Turnitin Checked</strong> is owned and verified by the <strong>Technical Manager / Program Manager</strong> (not the mentor).
              </span>
            </div>
          )}

          {/* Full Interactive Stepped Timeline */}
          <div className="p-4 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24]">
            <StudentTimelineFull project={currentProject} />
          </div>

          {/* Session Transcripts & Auto-Mapper */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Existing Transcripts */}
            <div className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono uppercase tracking-wider text-[10.5px] text-slate-300 font-semibold flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#60a5fa]" />
                  Captured Session Transcripts ({currentProject.sessions?.length || 0})
                </span>
                <button
                  type="button"
                  onClick={() => autoMapProjectFromTranscripts(currentProject.id)}
                  className="text-[11px] font-semibold text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" /> Re-Map All
                </button>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {(currentProject.sessions || []).length === 0 ? (
                  <div className="py-6 text-center text-slate-500 font-mono text-[11px]">
                    No session transcripts yet. Paste a transcript on the right to auto-map stages.
                  </div>
                ) : (
                  (currentProject.sessions || []).map((s, idx) => (
                    <div
                      key={s.id}
                      className="p-2.5 rounded-lg border border-[rgba(255,255,255,0.06)] bg-[#050814] space-y-1"
                    >
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span className="text-[#60a5fa] font-bold">Session #{idx + 1} • {s.date}</span>
                        <span className="text-slate-400">{s.source}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed">
                        {s.transcript || s.summary || s.topic}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Paste / Simulate New Transcript */}
            <form
              onSubmit={handleImportTranscript}
              className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2.5 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <label className="block font-mono uppercase tracking-wider text-[10.5px] text-slate-300 font-semibold">
                  Import / Paste Session Transcript to Auto-Map Stages
                </label>
                <textarea
                  rows={5}
                  value={transcriptInput}
                  onChange={(e) => setTranscriptInput(e.target.value)}
                  placeholder='Paste session transcript (e.g. "Mentor and student finalized scope, shared the BOM parts list, and placed the component order. Circuit assembly Phase 1 started." OR for RBP: "Literature review and experiments completed, Turnitin checked by TM at 7% similarity.")'
                  className="w-full p-2.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200 text-xs leading-relaxed focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{transcriptInput.trim() ? 'Add Transcript & Auto-Map Timeline' : 'Auto-Map from Existing Transcripts'}</span>
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
};

