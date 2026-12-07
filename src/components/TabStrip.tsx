import React, { useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Plus } from 'lucide-react';

export const TabStrip: React.FC = () => {
  const {
    mentors,
    projects,
    coMentorTabs,
    viewMode,
    selectedTabId,
    setSelectedTabId,
    setActiveStudentProjectId,
    setNewMentorModalOpen,
    setNewProjectModalOpen
  } = useApp();

  const activeTabRef = useRef<HTMLButtonElement>(null);

  const tabs = React.useMemo(() => {
    if (viewMode === 'students') {
      const studentTabs = [
        { id: 'all', label: 'All students', count: projects.length, isCo: false, isOnBreak: false }
      ];
      projects.forEach(p => {
        studentTabs.push({
          id: p.id,
          label: p.studentName,
          count: p.sessions?.length || 0,
          isCo: p.mentorIds.length > 1,
          isOnBreak: false
        });
      });
      return studentTabs;
    } else {
      const mentorTabs = [
        { id: 'all', label: 'All mentors', count: mentors.length, isCo: false, isOnBreak: false }
      ];

      mentors.forEach(m => {
        const studentCount = projects.filter(p => p.mentorIds.includes(m.id)).length;
        mentorTabs.push({
          id: m.id,
          label: m.name,
          count: studentCount,
          isCo: false,
          isOnBreak: m.status === 'On break' || Boolean(m.breakInfo?.isOnBreak)
        });
      });

      coMentorTabs.forEach(c => {
        mentorTabs.push({
          id: c.id,
          label: c.name,
          count: c.studentCount,
          isCo: true,
          isOnBreak: false
        });
      });

      return mentorTabs;
    }
  }, [viewMode, mentors, projects, coMentorTabs]);

  useEffect(() => {
    activeTabRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [selectedTabId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const idx = tabs.findIndex(t => t.id === selectedTabId);
        if (idx > 0) {
          const nextTab = tabs[idx - 1];
          setSelectedTabId(nextTab.id);
          if (viewMode === 'students' && nextTab.id !== 'all') {
            setActiveStudentProjectId(nextTab.id);
          }
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const idx = tabs.findIndex(t => t.id === selectedTabId);
        if (idx >= 0 && idx < tabs.length - 1) {
          const nextTab = tabs[idx + 1];
          setSelectedTabId(nextTab.id);
          if (viewMode === 'students' && nextTab.id !== 'all') {
            setActiveStudentProjectId(nextTab.id);
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tabs, selectedTabId, setSelectedTabId, viewMode, setActiveStudentProjectId]);

  const handleSelectTab = (tabId: string) => {
    setSelectedTabId(tabId);
    if (viewMode === 'students' && tabId !== 'all') {
      setActiveStudentProjectId(tabId);
    } else if (viewMode === 'mentors' && tabId !== 'all') {
      const isCo = tabId.startsWith('co-');
      const coTab = isCo ? coMentorTabs.find(c => c.id === tabId) : null;
      const firstProj = projects.find(p => {
        if (isCo && coTab) return coTab.mentorIds.every(mId => p.mentorIds.includes(mId));
        return p.mentorIds.includes(tabId);
      });
      if (firstProj) setActiveStudentProjectId(firstProj.id);
    }
  };

  return (
    <div className="border-t border-white/[0.08] bg-[#0b0e16] px-2 pt-1.5 overflow-x-auto no-scrollbar">
      <div className="flex items-end gap-1 min-w-max">

        {tabs.map((tab) => {
          const isSelected = selectedTabId === tab.id;

          return (
            <button
              key={tab.id}
              ref={isSelected ? activeTabRef : null}
              onClick={() => handleSelectTab(tab.id)}
              className={`relative px-3.5 py-2 text-xs font-medium border border-b-0 rounded-t-md transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                isSelected
                  ? 'bg-[#171d2c] text-white font-semibold border-white/[0.12] border-b-2 border-b-[#3668c9]'
                  : 'bg-[#10141f] text-slate-400 border-white/[0.06] hover:text-slate-200 hover:bg-[#141926]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.isOnBreak && (
                <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded-full bg-[#221c10] text-[#d4aa57] border border-[#4f3f1d]">
                  On break
                </span>
              )}
              {tab.isCo && (
                <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded-full bg-[#1e1b33] text-[#a7a0e0] border border-[#3d3770]">
                  Co
                </span>
              )}
            </button>
          );
        })}

        <button
          onClick={() => {
            if (viewMode === 'students') setNewProjectModalOpen(true);
            else setNewMentorModalOpen(true);
          }}
          className="p-2 text-slate-500 hover:text-slate-200 hover:bg-[#141926] rounded-t-md ml-1"
          title={viewMode === 'students' ? 'Add new student project' : 'Add new mentor tab'}
        >
          <Plus className="w-3.5 h-3.5" />
        </button>

      </div>
    </div>
  );
};
