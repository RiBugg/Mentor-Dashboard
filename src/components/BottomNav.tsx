import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FolderKanban, Calendar, BarChart2, Upload, Download, LogOut, AlertTriangle
} from 'lucide-react';
import { exportToExcel, exportToCSV } from '../utils/excelParser';

export const BottomNav: React.FC = () => {
  const {
    mentors,
    projects,
    tableViewType,
    setTableViewType,
    setStatsModalOpen,
    setImportModalOpen,
    setNewProjectModalOpen,
    setMessagingInitialTab,
    setMessagingModalOpen,
    showToast
  } = useApp();

  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const handleExportXLSX = () => {
    exportToExcel(mentors, projects);
    setExportMenuOpen(false);
    showToast('Exported workbook to XLSX', 'success');
  };

  const handleExportCSV = () => {
    exportToCSV(projects, mentors);
    setExportMenuOpen(false);
    showToast('Exported projects to CSV', 'success');
  };

  const handleSignOut = () => {
    showToast('Signed out (UI Prototype Demo)', 'info');
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
      <div className="relative flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 rounded-full border border-white/[0.1] bg-[#0e111a]/95 backdrop-blur-md shadow-xl shadow-black/50 text-xs font-medium text-slate-300">

        {/* Projects (Milestones Table) */}
        <button
          onClick={() => setTableViewType('milestones')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold transition-colors ${
            tableViewType === 'milestones'
              ? 'bg-[#3668c9] text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Student Milestones Matrix Table"
        >
          <FolderKanban className="w-3.5 h-3.5" />
          <span>Projects</span>
        </button>

        {/* Sessions (Clumped by student with session numbers) */}
        <button
          onClick={() => setTableViewType('sessions')}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold transition-colors ${
            tableViewType === 'sessions'
              ? 'bg-[#3668c9] text-white'
              : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
          }`}
          title="Clumped Sessions Tracker with Session Numbers"
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Sessions</span>
        </button>

        {/* Stats */}
        <button
          onClick={() => setStatsModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/[0.06] transition-colors text-slate-300 hover:text-white"
        >
          <BarChart2 className="w-3.5 h-3.5 text-[#76a4f8]" />
          <span>Stats</span>
        </button>

        {/* Escalations & Broadcast */}
        <button
          onClick={() => {
            setMessagingInitialTab('escalations');
            setMessagingModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/[0.06] transition-colors text-[#d4aa57] hover:text-[#e3bf73]"
          title="Escalation Templates & Bulk Messaging"
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Escalations</span>
        </button>

        {/* + New */}
        <button
          onClick={() => setNewProjectModalOpen(true)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-full hover:bg-white/[0.06] transition-colors text-slate-300 hover:text-white"
        >
          <span>+ New</span>
        </button>

        {/* Import */}
        <button
          onClick={() => setImportModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/[0.06] transition-colors text-slate-300 hover:text-white"
        >
          <Upload className="w-3.5 h-3.5 text-[#d4aa57]" />
          <span>Import</span>
        </button>

        {/* Export */}
        <div className="relative">
          <button
            onClick={() => setExportMenuOpen(!exportMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-white/[0.06] transition-colors text-slate-300 hover:text-white"
          >
            <Download className="w-3.5 h-3.5 text-[#9a92d8]" />
            <span>Export</span>
          </button>

          {exportMenuOpen && (
            <div className="absolute bottom-full mb-2 left-0 w-44 rounded-xl border border-white/[0.12] bg-[#121622] shadow-2xl p-1.5 space-y-1 text-xs">
              <button
                onClick={handleExportXLSX}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] flex items-center justify-between text-slate-200"
              >
                <span>Excel (.xlsx)</span>
                <span className="font-mono text-[10px] text-slate-400">Multi-sheet</span>
              </button>
              <button
                onClick={handleExportCSV}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-white/[0.06] flex items-center justify-between text-slate-200"
              >
                <span>CSV (.csv)</span>
                <span className="font-mono text-[10px] text-slate-400">Flat table</span>
              </button>
            </div>
          )}
        </div>

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[#dc7784] hover:bg-[#241216] transition-colors"
          title="Sign out"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>

      </div>
    </div>
  );
};
