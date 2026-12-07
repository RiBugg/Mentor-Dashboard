import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, CheckCircle2, RotateCcw, Folder, Users } from 'lucide-react';
import { Project, Mentor, SessionLog } from '../../types';

export const CompletedProjectsModal: React.FC = () => {
  const {
    completedModalOpen,
    setCompletedModalOpen,
    projects,
    mentors,
    toggleProjectCompleted,
    setActiveStudentProjectId,
    setProjectDetailsDrawerOpen
  } = useApp();

  if (!completedModalOpen) return null;

  const completedProjects = projects.filter((p: Project) => p.completed || (p.shipped === 'Yes' && p.demoShared === 'Yes'));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-2xl border border-border-light dark:border-border-dark bg-white dark:bg-panel-dark shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                Completed Projects Archive ({completedProjects.length})
              </h3>
              <p className="text-xs text-slate-400">
                Finished student builds and shipped projects
              </p>
            </div>
          </div>
          <button
            onClick={() => setCompletedModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4">
          {completedProjects.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs font-mono">
              No projects have been completed yet. Use "Mark project completed" in the mentor action strip or table.
            </div>
          ) : (
            <div className="divide-y divide-border-light/60 dark:divide-border-dark/60 text-xs">
              {completedProjects.map((proj: Project) => {
                const mentorNames = proj.mentorIds.map((id: string) => mentors.find((m: Mentor) => m.id === id)?.name || id).join(', ');
                const totalSessions = proj.sessions.reduce((acc: number, s: SessionLog) => acc + (s.sessionCount || 1), 0);

                return (
                  <div key={proj.id} className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-900/40 px-2 rounded-lg transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
                          {proj.studentName}
                        </span>
                        <span className="font-mono text-[10.5px] px-2 py-0.2 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          Completed
                        </span>
                        {proj.shippedNote && (
                          <span className="text-[10px] font-mono text-slate-400">
                            • {proj.shippedNote}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-[11px]">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {mentorNames}
                        </span>
                        <span>•</span>
                        <span className="font-mono text-accent-blue">
                          {totalSessions} sessions held
                        </span>
                        {proj.buildStatusNote && (
                          <>
                            <span>•</span>
                            <span className="truncate max-w-[240px] italic">"{proj.buildStatusNote}"</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {proj.folderUrl && (
                        <a
                          href={proj.folderUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-accent-blue/10 text-accent-blue hover:bg-accent-blue/20"
                          title="Open Drive folder"
                        >
                          <Folder className="w-4 h-4" />
                        </a>
                      )}
                      <button
                        onClick={() => {
                          setActiveStudentProjectId(proj.id);
                          setProjectDetailsDrawerOpen(true);
                          setCompletedModalOpen(false);
                        }}
                        className="px-2.5 py-1 rounded-lg border border-border-light dark:border-border-dark text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        Inspect
                      </button>
                      <button
                        onClick={() => toggleProjectCompleted(proj.id)}
                        className="px-2.5 py-1 rounded-lg border border-amber-500/40 text-amber-400 hover:bg-amber-500/10 flex items-center gap-1 font-mono text-[11px]"
                        title="Reopen project and return to active"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reopen</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
