import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { MentorActionStrip } from './components/MentorActionStrip';
import { StatsStrip } from './components/StatsStrip';
import { SessionsTableView } from './components/SessionsTableView';
import { AllMentorsView } from './components/AllMentorsView';
import { MentorTableView } from './components/MentorTableView';
import { StudentsFlatView } from './components/StudentsFlatView';
import { TabStrip } from './components/TabStrip';
import { BottomNav } from './components/BottomNav';
import { ToastContainer } from './components/ToastContainer';
import { SessionsDrawer } from './components/drawers/SessionsDrawer';
import { ProjectDetailsDrawer } from './components/drawers/ProjectDetailsDrawer';
import { MentorDetailsDrawer } from './components/drawers/MentorDetailsDrawer';
import { CompetitionsDrawer } from './components/drawers/CompetitionsDrawer';
import { CompletedProjectsModal } from './components/modals/CompletedProjectsModal';
import { StatsModal } from './components/modals/StatsModal';
import { ImportModal } from './components/modals/ImportModal';
import { NewMentorModal } from './components/modals/NewMentorModal';
import { NewProjectModal } from './components/modals/NewProjectModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { MentorBreakModal } from './components/modals/MentorBreakModal';
import { MessagingModal } from './components/modals/MessagingModal';
import { TimelineModal } from './components/modals/TimelineModal';

const DashboardContent: React.FC = () => {
  const {
    viewMode,
    selectedTabId,
    tableViewType,
    setProjectDetailsDrawerOpen
  } = useApp();

  // Keyboard shortcut: 'e' edits active student project details
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }
      if (e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        setProjectDetailsDrawerOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setProjectDetailsDrawerOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0e16] text-slate-200 pb-20 selection:bg-[#3668c9] selection:text-white">
      
      {/* 3.1 Header bar matching reference */}
      <Header />

      {/* 3.2 Filter bar */}
      <FilterBar />

      {/* 3.3 Mentor action strip (appears when a specific mentor or co-mentor tab is active) */}
      {selectedTabId !== 'all' && (
        <MentorActionStrip />
      )}

      {/* 3.4 Stats strip with Section 3.4 milestone metrics */}
      <StatsStrip />

      {/* Main Table Views: Clumped Sessions View OR Section 3.5 Student Milestones Table */}
      <main className="flex-1 overflow-x-auto bg-[#0b0e16]">
        {tableViewType === 'sessions' ? (
          <SessionsTableView />
        ) : viewMode === 'students' ? (
          <StudentsFlatView />
        ) : selectedTabId === 'all' ? (
          <AllMentorsView />
        ) : (
          <MentorTableView />
        )}
      </main>

      {/* 3.6 Bottom tab strip (rectangular blocky tabs matching screenshot + co-mentor tabs) */}
      <div className="sticky bottom-0 z-20">
        <TabStrip />
      </div>

      {/* 3.7 Floating bottom nav */}
      <BottomNav />

      {/* Drawers & Modals */}
      <SessionsDrawer />
      <ProjectDetailsDrawer />
      <MentorDetailsDrawer />
      <CompetitionsDrawer />
      <CompletedProjectsModal />
      <StatsModal />
      <ImportModal />
      <NewMentorModal />
      <NewProjectModal />
      <SettingsModal />
      <MentorBreakModal />
      <MessagingModal />
      <TimelineModal />

      {/* Toasts */}
      <ToastContainer />

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}
