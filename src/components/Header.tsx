import React from 'react';
import { useApp } from '../context/AppContext';
import {
  RotateCw, Shield, UserCheck, Settings, Megaphone, Bell
} from 'lucide-react';
import { getFollowUpReminderStatus } from '../utils/timelinesAndTemplates';

export const Header: React.FC = () => {
  const {
    role,
    setRole,
    mentors,
    projects,
    setCompletedModalOpen,
    setNewMentorModalOpen,
    setSettingsModalOpen,
    setMessagingInitialTab,
    setMessagingModalOpen,
    setCohortFilter,
    setSelectedTabId,
    setViewMode,
    isSyncingSessions,
    syncSessionsFromPlatform
  } = useApp();

  const completedProjectsCount = projects.filter(p => p.completed || p.progressReportStatus === 'Completed').length;
  const totalSessionsCount = projects.reduce((acc, p) => acc + (p.sessions?.length || 0), 0);

  const callsDueCount = mentors.filter(m => {
    const info = getFollowUpReminderStatus(m);
    return info.status === 'overdue' || info.status === 'due_today';
  }).length;

  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0b0e16] px-4 lg:px-6 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3">

        {/* Left: Rounded Avatar 'M', Title, 'Internal' Tag */}
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#3668c9] flex items-center justify-center font-bold text-white text-xs">
            M
          </div>
          <div className="flex items-center gap-2">
            <h1 className="font-bold text-sm tracking-tight text-slate-100">
              Mentor Accountability
            </h1>
            <span className="text-[10px] font-sans px-2 py-0.5 rounded-full border border-white/[0.1] bg-[#141824] text-slate-400 font-medium">
              Internal
            </span>
          </div>
        </div>

        {/* Right: Sync sessions, Follow-ups N, Projects completed, New tab, Sessions chip, Bulk Message, Role, Settings */}
        <div className="flex flex-wrap items-center gap-2">

          {/* Sync sessions (Muted forest green matching screenshot) */}
          <button
            onClick={syncSessionsFromPlatform}
            disabled={isSyncingSessions}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-[#225442] text-[#5ac49b] bg-[#0d211a] hover:bg-[#122b22] transition-colors ${
              isSyncingSessions ? 'opacity-80 cursor-wait' : ''
            }`}
            title="Sync latest session transcripts & auto-map timelines"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isSyncingSessions ? 'animate-spin' : ''}`} />
            <span>Sync sessions</span>
          </button>

          {/* Follow-ups N (Muted crimson pill matching 'Follow-ups 1' in screenshot) */}
          <button
            onClick={() => {
              setViewMode('mentors');
              setSelectedTabId('all');
              setCohortFilter('due_calls');
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-[#592431] text-[#e88b98] bg-[#231217] hover:bg-[#2d161d] transition-colors"
            title="Filter mentors with overdue or due-today TM follow-up calls"
          >
            <Bell className="w-3 h-3 text-[#dc7784]" />
            <span>Follow-ups</span>
            <span className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#c93848] text-white font-mono font-bold text-[10px]">
              {callsDueCount}
            </span>
          </button>

          {/* Projects completed (N) */}
          <button
            onClick={() => setCompletedModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-white/[0.09] bg-[#141824] hover:bg-[#1a1f2e] text-slate-300 transition-colors"
            title="View completed projects archive"
          >
            <span>Projects completed</span>
            <span className="font-mono text-slate-400">({completedProjectsCount})</span>
          </button>

          {/* New tab */}
          <button
            onClick={() => setNewMentorModalOpen(true)}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border border-[#3668c9]/60 bg-[#141824] text-[#76a4f8] hover:bg-[#1b2234] transition-colors"
            title="Add a new mentor tab"
          >
            <span>New tab</span>
          </button>

          {/* N sessions counter chip */}
          <div className="hidden sm:flex items-center px-3 py-1 rounded-full font-mono text-xs border border-white/[0.09] bg-[#141824] text-[#76a4f8]">
            {totalSessionsCount} sessions
          </div>

          {/* Bulk Message & Escalations button */}
          <button
            onClick={() => {
              setMessagingInitialTab('bulk');
              setMessagingModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border border-white/[0.09] bg-[#141824] hover:bg-[#1a1f2e] text-slate-300 transition-colors"
            title="Send bulk messages to mentor cohorts or use escalation templates"
          >
            <Megaphone className="w-3.5 h-3.5 text-[#8a82cf]" />
            <span>Bulk Message</span>
          </button>

          {/* Role Switcher */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-white/[0.09] bg-[#141824] text-slate-300">
            {role === 'technical_manager' ? (
              <Shield className="w-3.5 h-3.5 text-[#76a4f8]" />
            ) : (
              <UserCheck className="w-3.5 h-3.5 text-[#9a92d8]" />
            )}
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as any)}
              className="bg-transparent font-medium text-xs focus:outline-none cursor-pointer pr-1 text-slate-200"
              title="Switch role to demo Technical Manager vs Program Manager"
            >
              <option value="program_manager" className="bg-[#121622] text-slate-100">
                Program Manager
              </option>
              <option value="technical_manager" className="bg-[#121622] text-slate-100">
                Technical Manager
              </option>
            </select>
          </div>

          {/* Settings */}
          <button
            onClick={() => setSettingsModalOpen(true)}
            className="w-7 h-7 rounded-full border border-white/[0.1] bg-[#141824] flex items-center justify-center text-slate-400 hover:text-slate-100 transition-colors"
            title="Dashboard settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

        </div>
      </div>
    </header>
  );
};
