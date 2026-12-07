import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, BarChart2, AlertCircle, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { Project, Mentor, SessionLog } from '../../types';
import { getDaysSince, deriveProjectHealth } from '../../utils/scoring';

export const StatsModal: React.FC = () => {
  const {
    statsModalOpen,
    setStatsModalOpen,
    projects,
    mentors,
    setSelectedTabId,
    setActiveStudentProjectId,
    setProjectDetailsDrawerOpen
  } = useApp();

  if (!statsModalOpen) return null;

  // 1. Funnel data: Scope -> BOM -> Order -> Build -> Demo -> Shipped
  const total = projects.length;
  const scopeCount = projects.filter((p: Project) => p.scopeBuilt === 'Yes').length;
  const bomCount = projects.filter((p: Project) => p.bomDesigned === 'Yes').length;
  const orderCount = projects.filter((p: Project) => p.orderPlaced === 'Yes').length;
  const buildCount = projects.filter((p: Project) => p.buildStatus === 'Completed').length;
  const demoCount = projects.filter((p: Project) => p.demoShared === 'Yes').length;
  const shippedCount = projects.filter((p: Project) => p.shipped === 'Yes').length;

  const funnelData = [
    { name: 'Scope', count: scopeCount, color: '#5b7cfa' },
    { name: 'BOM', count: bomCount, color: '#38bdf8' },
    { name: 'Ordered', count: orderCount, color: '#a78bfa' },
    { name: 'Built', count: buildCount, color: '#34d399' },
    { name: 'Demo', count: demoCount, color: '#fbbf24' },
    { name: 'Shipped', count: shippedCount, color: '#10b981' }
  ];

  // 2. Bar chart: sessions per mentor
  const mentorSessionsData = mentors.map((m: Mentor) => {
    const mProjects = projects.filter((p: Project) => p.mentorIds.includes(m.id));
    const sessCount = mProjects.reduce((acc: number, p: Project) => {
      const sess = p.sessions.filter((s: SessionLog) => s.mentorId === m.id || !s.mentorId);
      return acc + sess.reduce((sAcc: number, s: SessionLog) => sAcc + (s.sessionCount || 1), 0);
    }, 0);
    return {
      name: m.name,
      sessions: sessCount,
      students: mProjects.length
    };
  }).filter((d: { students: number; sessions: number }) => d.students > 0 || d.sessions > 0)
    .sort((a: { sessions: number }, b: { sessions: number }) => b.sessions - a.sessions);

  // 3. Stalled projects > 14 days
  const stalledProjects = projects.filter((p: Project) => {
    return p.buildStatus === 'Blocked' || getDaysSince(p.updatedAt) > 14;
  });

  // 4. Mentors with zero sessions
  const mentorsWithZeroSessions = mentors.filter((m: Mentor) => {
    const mProjects = projects.filter((p: Project) => p.mentorIds.includes(m.id));
    if (mProjects.length === 0) return false; // template mentors ignored here
    const totalSess = mProjects.reduce((acc: number, p: Project) => acc + p.sessions.length, 0);
    return totalSess === 0;
  });

  // 5. Students with missing folder links
  const missingFolderStudents = projects.filter((p: Project) => {
    return !p.folderUrl || !p.folderUrl.startsWith('http');
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-5xl rounded-2xl border border-border-light dark:border-border-dark bg-white dark:bg-panel-dark shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-blue/15 text-accent-blue flex items-center justify-center font-bold">
              <BarChart2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                Program Analytics & Health Diagnostics
              </h3>
              <p className="text-xs text-slate-400">
                Milestone funnels, session cadence, and stalled project tracker
              </p>
            </div>
          </div>
          <button
            onClick={() => setStatsModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            
            {/* Funnel Chart */}
            <div className="p-4 rounded-xl border border-border-light dark:border-border-dark bg-slate-50 dark:bg-slate-900/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Milestone Funnel ({total} Total Projects)
                </span>
                <span className="font-mono text-slate-400 text-[11px]">
                  Scope → Shipped
                </span>
              </div>
              <div className="h-56 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0b1020', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                      formatter={(val: any) => [`${val} projects (${Math.round((Number(val) / (total || 1)) * 100)}%)`, 'Count']}
                    />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                      {funnelData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sessions per Mentor */}
            <div className="p-4 rounded-xl border border-border-light dark:border-border-dark bg-slate-50 dark:bg-slate-900/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Logged Sessions by Mentor
                </span>
                <span className="font-mono text-slate-400 text-[11px]">
                  Session Volume
                </span>
              </div>
              <div className="h-56 pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mentorSessionsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0b1020', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                      formatter={(val: any, name: any, item: any) => [`${val} sessions (${item.payload.students} students)`, 'Total']}
                    />
                    <Bar dataKey="sessions" fill="#5b7cfa" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Diagnostic Tables Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Stalled Projects */}
            <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/5 space-y-2">
              <div className="flex items-center justify-between text-rose-400 font-semibold">
                <span className="flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  Stalled Projects ({stalledProjects.length})
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                No update in &gt;14 days or build blocked
              </p>
              <div className="divide-y divide-rose-500/10 max-h-48 overflow-y-auto pt-1">
                {stalledProjects.length === 0 ? (
                  <p className="text-slate-400 italic py-2">No stalled projects 🎉</p>
                ) : (
                  stalledProjects.map((p: Project) => (
                    <div 
                      key={p.id}
                      onClick={() => {
                        setActiveStudentProjectId(p.id);
                        setProjectDetailsDrawerOpen(true);
                        setStatsModalOpen(false);
                      }}
                      className="py-1.5 flex items-center justify-between cursor-pointer hover:bg-rose-500/10 px-1 rounded transition-colors"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {p.studentName}
                      </span>
                      <span className="font-mono text-[10px] text-rose-400">
                        {getDaysSince(p.updatedAt)}d ago
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Zero Sessions */}
            <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 space-y-2">
              <div className="flex items-center justify-between text-amber-400 font-semibold">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  0 Logged Sessions ({mentorsWithZeroSessions.length})
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Active mentors with assigned students but no sessions
              </p>
              <div className="divide-y divide-amber-500/10 max-h-48 overflow-y-auto pt-1">
                {mentorsWithZeroSessions.length === 0 ? (
                  <p className="text-slate-400 italic py-2">All active mentors have sessions logged!</p>
                ) : (
                  mentorsWithZeroSessions.map((m: Mentor) => (
                    <div 
                      key={m.id}
                      onClick={() => {
                        setSelectedTabId(m.id);
                        setStatsModalOpen(false);
                      }}
                      className="py-1.5 flex items-center justify-between cursor-pointer hover:bg-amber-500/10 px-1 rounded transition-colors"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {m.name}
                      </span>
                      <span className="font-mono text-[10px] text-amber-400">
                        {m.domain || 'No domain'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Missing Folder Links */}
            <div className="p-3.5 rounded-xl border border-accent-violet/30 bg-accent-violet/5 space-y-2">
              <div className="flex items-center justify-between text-accent-violet font-semibold">
                <span className="flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  Missing Drive Folders ({missingFolderStudents.length})
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Students missing valid Google Drive URL link
              </p>
              <div className="divide-y divide-accent-violet/10 max-h-48 overflow-y-auto pt-1">
                {missingFolderStudents.length === 0 ? (
                  <p className="text-slate-400 italic py-2">All students have folder links!</p>
                ) : (
                  missingFolderStudents.map((p: Project) => (
                    <div 
                      key={p.id}
                      onClick={() => {
                        setActiveStudentProjectId(p.id);
                        setProjectDetailsDrawerOpen(true);
                        setStatsModalOpen(false);
                      }}
                      className="py-1.5 flex items-center justify-between cursor-pointer hover:bg-accent-violet/10 px-1 rounded transition-colors"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {p.studentName}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 truncate max-w-[100px]">
                        {p.folderLabel || 'None'}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
