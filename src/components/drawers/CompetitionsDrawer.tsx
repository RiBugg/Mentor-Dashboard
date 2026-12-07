import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Award, Plus, ExternalLink, Calendar, CheckCircle2 } from 'lucide-react';
import { CompetitionEntry } from '../../types';

export const CompetitionsDrawer: React.FC = () => {
  const {
    competitionsDrawerOpen,
    setCompetitionsDrawerOpen,
    activeStudentProjectId,
    projects,
    addCompetitionEntry
  } = useApp();

  const [name, setName] = useState('');
  const [status, setStatus] = useState<CompetitionEntry['status']>('Drafting');
  const [deadline, setDeadline] = useState('2026-12-15');
  const [notes, setNotes] = useState('');
  const [deckUrl, setDeckUrl] = useState('');

  if (!competitionsDrawerOpen) return null;

  const currentProject = projects.find(p => p.id === activeStudentProjectId) || projects[0];
  if (!currentProject) return null;

  const competitions = currentProject.competitions || [];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addCompetitionEntry(currentProject.id, {
      name: name.trim(),
      status,
      deadline,
      notes: notes.trim(),
      deckUrl: deckUrl.trim() || undefined
    });

    setName('');
    setNotes('');
    setDeckUrl('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#070a1e] border-l border-[rgba(255,255,255,0.1)] shadow-2xl flex flex-col text-xs">
          
          {/* Header */}
          <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between bg-[#050814]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#3b82f6]/20 text-[#60a5fa] flex items-center justify-center font-bold">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">
                  Student Competitions
                </h3>
                <p className="text-slate-400 text-[11px]">
                  {currentProject.studentName}
                </p>
              </div>
            </div>
            <button
              onClick={() => setCompetitionsDrawerOpen(false)}
              className="p-1 rounded-full text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Add New Competition Entry Form */}
            <form onSubmit={handleAdd} className="p-3.5 rounded-xl border border-[#3b82f6]/30 bg-[#3b82f6]/5 space-y-3">
              <div className="font-semibold text-[#60a5fa]">Add Competition Target / Entry</div>

              <div>
                <label className="block text-slate-400 text-[10.5px] mb-1">Competition Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Samsung Solve for Tomorrow, Conrad, IRIS"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="Targeted">Targeted</option>
                    <option value="Drafting">Drafting</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Winner">Winner</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">Deadline</label>
                  <input
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 text-[10.5px] mb-1">Notes / Achievements (e.g. Samsung top 40)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Samsung top 40 shortlisted, Round 2 prototype due"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-400 text-[10.5px] mb-1">Pitch Deck / Submission Link</label>
                <input
                  type="url"
                  value={deckUrl}
                  onChange={(e) => setDeckUrl(e.target.value)}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200 font-mono text-[11px]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-1.5 rounded-lg bg-[#3b82f6] text-white font-medium hover:bg-blue-600 shadow-sm"
              >
                Save Competition Entry
              </button>
            </form>

            {/* List of Student's Competitions */}
            <div className="space-y-2 pt-2">
              <h4 className="font-mono uppercase text-[10.5px] text-slate-400 font-semibold tracking-wider">
                Active Competitions ({competitions.length})
              </h4>

              {competitions.length === 0 ? (
                <div className="py-8 text-center text-slate-500 font-mono text-xs">
                  No competitions added for this student yet.
                </div>
              ) : (
                competitions.map((comp) => (
                  <div
                    key={comp.id}
                    className="p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">{comp.name}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10.5px] font-mono font-semibold ${
                        comp.status === 'Shortlisted' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                        comp.status === 'Winner' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                        comp.status === 'Submitted' ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30' :
                        'bg-slate-500/15 text-slate-400 border border-slate-500/30'
                      }`}>
                        {comp.status}
                      </span>
                    </div>

                    {comp.notes && (
                      <p className="text-slate-300 font-medium text-[11px]">
                        {comp.notes}
                      </p>
                    )}

                    {comp.deadline && (
                      <div className="text-slate-400 text-[10.5px] flex items-center gap-1 font-mono">
                        <Calendar className="w-3 h-3 text-slate-500" />
                        <span>Deadline: {comp.deadline}</span>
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

