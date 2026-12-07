import React from 'react';
import { useApp } from '../context/AppContext';
import { RotateCw } from 'lucide-react';

export const StatsStrip: React.FC = () => {
  const {
    selectedTabId,
    projects,
    coMentorTabs,
    viewMode,
    tableViewType,
    setTableViewType,
    isSyncingSessions,
    syncSessionsFromPlatform
  } = useApp();

  const isCoMentor = selectedTabId.startsWith('co-');
  const currentCoMentor = isCoMentor ? coMentorTabs.find(c => c.id === selectedTabId) : null;

  const scopedProjects = React.useMemo(() => {
    if (viewMode === 'students' || selectedTabId === 'all') {
      return projects;
    }
    if (isCoMentor && currentCoMentor) {
      return projects.filter(p => currentCoMentor.mentorIds.every(mId => p.mentorIds.includes(mId)));
    }
    return projects.filter(p => p.mentorIds.includes(selectedTabId));
  }, [projects, selectedTabId, viewMode, isCoMentor, currentCoMentor]);

  const totalStudents = scopedProjects.length;
  const scopeBuiltCount = scopedProjects.filter(p => p.scopeBuilt === 'Yes').length;
  const bomDoneCount = scopedProjects.filter(p => p.bomDesigned === 'Yes').length;
  const orderedCount = scopedProjects.filter(p => p.orderPlaced === 'Yes').length;
  const builtCount = scopedProjects.filter(p => p.buildStatus === 'Completed').length;
  const demoSharedCount = scopedProjects.filter(p => p.demoShared === 'Yes').length;
  const shippedCount = scopedProjects.filter(p => p.shipped === 'Yes').length;

  const totalSessions = scopedProjects.reduce((sum, p) => sum + (p.sessions?.length || 0), 0);

  const totalPossibleMilestones = totalStudents * 6;
  const achievedMilestones = scopeBuiltCount + bomDoneCount + orderedCount + builtCount + demoSharedCount + shippedCount;
  const completionRate = totalPossibleMilestones > 0 ? Math.round((achievedMilestones / totalPossibleMilestones) * 100) : 0;

  return (
    <div className="border-b border-white/[0.08] bg-[#0b0e16] px-4 lg:px-6 py-2 overflow-x-auto no-scrollbar">
      <div className="flex items-center justify-between gap-4 font-mono text-xs whitespace-nowrap min-w-max">

        {/* Section 3.4 Monospace Milestone Metric Strip (Muted sage/amber/slate tones) */}
        <div className="flex items-center gap-3.5 text-slate-400">
          <div>
            <span>Students </span>
            <span className="font-bold text-slate-100">{totalStudents}</span>
          </div>

          <span className="text-slate-700">|</span>

          <div>
            <span>Scope built </span>
            <span className="font-bold text-[#52bd94]">{scopeBuiltCount}</span>
          </div>

          <span className="text-slate-700">|</span>

          <div>
            <span>BOM done </span>
            <span className={`font-bold ${bomDoneCount > 0 ? 'text-[#52bd94]' : 'text-slate-400'}`}>
              {bomDoneCount}
            </span>
          </div>

          <span className="text-slate-700">|</span>

          <div>
            <span>Ordered </span>
            <span className={`font-bold ${orderedCount > 0 ? 'text-[#52bd94]' : 'text-[#d4aa57]'}`}>
              {orderedCount}
            </span>
          </div>

          <span className="text-slate-700">|</span>

          <div>
            <span>Built </span>
            <span className={`font-bold ${builtCount > 0 ? 'text-[#52bd94]' : 'text-[#d4aa57]'}`}>
              {builtCount}
            </span>
          </div>

          <span className="text-slate-700">|</span>

          <div>
            <span>Demo shared </span>
            <span className={`font-bold ${demoSharedCount > 0 ? 'text-[#52bd94]' : 'text-slate-400'}`}>
              {demoSharedCount}
            </span>
          </div>

          <span className="text-slate-700">|</span>

          <div>
            <span>Shipped </span>
            <span className={`font-bold ${shippedCount > 0 ? 'text-[#52bd94]' : 'text-slate-400'}`}>
              {shippedCount}
            </span>
          </div>

          <span className="text-slate-700">|</span>

          <button
            onClick={() => setTableViewType(tableViewType === 'sessions' ? 'milestones' : 'sessions')}
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full transition-colors ${
              tableViewType === 'sessions'
                ? 'bg-[#3668c9] text-white'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
            }`}
            title="Click to switch to Clumped Sessions View with Session Numbers"
          >
            <span>Sessions </span>
            <span className={`font-bold ${tableViewType === 'sessions' ? 'text-white' : 'text-[#76a4f8]'}`}>
              {totalSessions}
            </span>
          </button>

          <span className="text-slate-700">|</span>

          <div>
            <span>Rate </span>
            <span className="font-bold text-[#52bd94]">{completionRate}%</span>
          </div>
        </div>

        {/* Right side: Transcript auto-sync status indicator */}
        <div className="flex items-center gap-2">
          <button
            onClick={syncSessionsFromPlatform}
            disabled={isSyncingSessions}
            className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium text-[#5ac49b] bg-[#0d211a] hover:bg-[#122b22] border border-[#225442] transition-colors"
            title="Sync session transcripts and auto-map timelines"
          >
            <RotateCw className={`w-3 h-3 ${isSyncingSessions ? 'animate-spin' : ''}`} />
            <span>{isSyncingSessions ? 'Syncing transcripts...' : 'Transcripts synced'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
