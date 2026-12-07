import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Settings, RotateCcw, Check } from 'lucide-react';
import { DEFAULT_SCORE_WEIGHTS } from '../../utils/scoring';

export const SettingsModal: React.FC = () => {
  const {
    settingsModalOpen,
    setSettingsModalOpen,
    scoreWeights,
    setScoreWeights
  } = useApp();

  const [milestone, setMilestone] = useState(scoreWeights.milestone);
  const [cadence, setCadence] = useState(scoreWeights.cadence);
  const [documentation, setDocumentation] = useState(scoreWeights.documentation);
  const [freshness, setFreshness] = useState(scoreWeights.freshness);

  if (!settingsModalOpen) return null;

  const totalWeight = milestone + cadence + documentation + freshness;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setScoreWeights({
      milestone,
      cadence,
      documentation,
      freshness
    });
    setSettingsModalOpen(false);
  };

  const handleReset = () => {
    setMilestone(DEFAULT_SCORE_WEIGHTS.milestone);
    setCadence(DEFAULT_SCORE_WEIGHTS.cadence);
    setDocumentation(DEFAULT_SCORE_WEIGHTS.documentation);
    setFreshness(DEFAULT_SCORE_WEIGHTS.freshness);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border-light dark:border-border-dark bg-white dark:bg-panel-dark shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-blue/15 text-accent-blue flex items-center justify-center font-bold">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                Accountability Score Weights
              </h3>
              <p className="text-xs text-slate-400">
                Configure formula weights (spec defaults sum to 100)
              </p>
            </div>
          </div>
          <button
            onClick={() => setSettingsModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSave} className="p-5 space-y-4 text-xs">
          
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200">1. Milestone Progress</span>
                <span className="font-mono text-accent-blue font-bold">{milestone} pts</span>
              </div>
              <p className="text-[10.5px] text-slate-400 mb-1.5">Average milestone completion rate across mentor's assigned students</p>
              <input
                type="range"
                min="0"
                max="60"
                value={milestone}
                onChange={(e) => setMilestone(parseInt(e.target.value) || 0)}
                className="w-full accent-accent-blue"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200">2. Session Cadence</span>
                <span className="font-mono text-accent-blue font-bold">{cadence} pts</span>
              </div>
              <p className="text-[10.5px] text-slate-400 mb-1.5">Holding expected session volume (sessions in last 30d ÷ 2× students)</p>
              <input
                type="range"
                min="0"
                max="50"
                value={cadence}
                onChange={(e) => setCadence(parseInt(e.target.value) || 0)}
                className="w-full accent-accent-blue"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200">3. Documentation Quality</span>
                <span className="font-mono text-accent-blue font-bold">{documentation} pts</span>
              </div>
              <p className="text-[10.5px] text-slate-400 mb-1.5">Share of students with demo videos + valid Google Drive links</p>
              <input
                type="range"
                min="0"
                max="40"
                value={documentation}
                onChange={(e) => setDocumentation(parseInt(e.target.value) || 0)}
                className="w-full accent-accent-blue"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-slate-700 dark:text-slate-200">4. Freshness / Recency</span>
                <span className="font-mono text-accent-blue font-bold">{freshness} pts</span>
              </div>
              <p className="text-[10.5px] text-slate-400 mb-1.5">Days since last activity or status update (decays over 21 days)</p>
              <input
                type="range"
                min="0"
                max="30"
                value={freshness}
                onChange={(e) => setFreshness(parseInt(e.target.value) || 0)}
                className="w-full accent-accent-blue"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl border border-border-light dark:border-border-dark bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
            <span className="text-slate-500 font-mono">Total Points Sum:</span>
            <span className={`font-mono font-bold text-sm ${totalWeight === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>
              {totalWeight} / 100
            </span>
          </div>

          <div className="pt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1 text-slate-400 hover:text-slate-200 font-mono text-[11px]"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to default</span>
            </button>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSettingsModalOpen(false)}
                className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-accent-blue text-white font-medium hover:bg-accent-blue/90"
              >
                Save Weights
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  );
};

