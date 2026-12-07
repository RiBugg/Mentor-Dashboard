import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Phone, Plus, Play, ArrowDownLeft, ArrowUpRight, Volume2 } from 'lucide-react';
import { CallLogEntry } from '../../types';

export const CallsDrawer: React.FC = () => {
  const {
    callsDrawerOpen,
    setCallsDrawerOpen,
    activeStudentProjectId,
    projects,
    addCallEntry
  } = useApp();

  const [isAdding, setIsAdding] = useState(false);
  const [contact, setContact] = useState('');
  const [handledBy, setHandledBy] = useState('Riya');
  const [direction, setDirection] = useState<'Incoming' | 'Outgoing'>('Outgoing');
  const [duration, setDuration] = useState('8m 30s');
  const [summary, setSummary] = useState('');

  if (!callsDrawerOpen) return null;

  const currentProject = projects.find(p => p.id === activeStudentProjectId) || projects[0];
  if (!currentProject) return null;

  const calls = currentProject.calls || [];

  const handleAddCall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim()) return;

    addCallEntry(currentProject.id, {
      date: '14 Nov 2026',
      time: '11:05',
      direction,
      contact: contact.trim() || 'Parent',
      handledBy,
      status: 'Answered',
      duration,
      hasRecording: true,
      summary: summary.trim()
    });

    setIsAdding(false);
    setSummary('');
    setContact('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#070a1e] border-l border-[rgba(255,255,255,0.1)] shadow-2xl flex flex-col text-xs">
          
          {/* Header */}
          <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between bg-[#050814]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#10b981]/20 text-[#34d399] flex items-center justify-center font-bold">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">
                  Parent Follow-up Calls
                </h3>
                <p className="text-slate-400 text-[11px]">
                  {currentProject.studentName}
                </p>
              </div>
            </div>
            <button
              onClick={() => setCallsDrawerOpen(false)}
              className="p-1 rounded-full text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Quick action to add call */}
            {!isAdding ? (
              <button
                onClick={() => setIsAdding(true)}
                className="w-full py-2 px-3 rounded-xl border border-dashed border-[#10b981]/50 text-[#34d399] hover:bg-[#10b981]/10 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Log Parent Follow-up Call</span>
              </button>
            ) : (
              <form onSubmit={handleAddCall} className="p-3.5 rounded-xl border border-[#10b981]/30 bg-[#10b981]/5 space-y-3">
                <div className="flex items-center justify-between text-[#34d399] font-semibold">
                  <span>Log Call</span>
                  <button type="button" onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-white">
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 text-[10.5px] mb-1">Direction</label>
                    <select
                      value={direction}
                      onChange={(e) => setDirection(e.target.value as any)}
                      className="w-full px-2 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                    >
                      <option value="Outgoing">Outgoing</option>
                      <option value="Incoming">Incoming</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[10.5px] mb-1">Duration</label>
                    <input
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="e.g. 12m 40s"
                      className="w-full px-2 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">Contact Name & Phone</label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="e.g. Mr. Arvind Verma (+91 98100 11111)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10.5px] mb-1">AI Call Summary & Agreed Steps</label>
                  <textarea
                    rows={2}
                    required
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Parent asked for update on sensor assembly; agreed to send monthly milestone video..."
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-1.5 rounded-lg bg-[#10b981] text-white font-medium hover:bg-emerald-600 shadow-sm"
                >
                  Save Call Record
                </button>
              </form>
            )}

            {/* List of Calls */}
            <div className="space-y-2.5 pt-1">
              <h4 className="font-mono uppercase text-[10.5px] text-slate-400 font-semibold tracking-wider">
                Call Log ({calls.length})
              </h4>

              {calls.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between font-mono">
                    <div className="flex items-center gap-1.5 text-slate-300 font-semibold">
                      {c.direction === 'Outgoing' ? (
                        <ArrowUpRight className="w-3.5 h-3.5 text-blue-400" />
                      ) : (
                        <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
                      )}
                      <span>{c.contact}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">{c.duration}</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>{c.date}, {c.time}</span>
                    <span className="px-2 py-0.2 rounded-full bg-emerald-500/10 text-emerald-400 font-semibold">
                      {c.status}
                    </span>
                  </div>

                  {c.summary && (
                    <div className="p-2 rounded-lg bg-[#050814] border border-[rgba(255,255,255,0.06)] text-slate-300 text-[11.5px]">
                      <span className="font-semibold text-emerald-400">AI Summary: </span>
                      {c.summary}
                    </div>
                  )}

                  {c.hasRecording && (
                    <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400 font-mono">
                      <Volume2 className="w-3.5 h-3.5 text-slate-500" />
                      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="w-2/5 h-full bg-[#10b981] rounded-full" />
                      </div>
                      <span className="text-[10px]">Play recording</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

