import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { X, FolderPlus } from 'lucide-react';
import { YesNo, OrderPlacedStatus, BuildStatus, ProjectTrack } from '../../types';
import { detectProjectRequirement } from '../../utils/timelinesAndTemplates';

export const NewProjectModal: React.FC = () => {
  const {
    newProjectModalOpen,
    setNewProjectModalOpen,
    mentors,
    selectedTabId,
    addProject
  } = useApp();

  const initialMentorId = selectedTabId !== 'all' && !selectedTabId.startsWith('co-') ? selectedTabId : (mentors[0]?.id || '');
  const [studentName, setStudentName] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [mentorId, setMentorId] = useState(initialMentorId);
  const [projectTrack, setProjectTrack] = useState<ProjectTrack>('hardware_ppp');
  const [autoDetectedReason, setAutoDetectedReason] = useState('');
  const [coMentorIds, setCoMentorIds] = useState<string[]>([]);
  const [scopeBuilt, setScopeBuilt] = useState<YesNo>('No');
  const [bomDesigned, setBomDesigned] = useState<YesNo>('No');
  const [orderPlaced, setOrderPlaced] = useState<OrderPlacedStatus>('No');
  const [buildStatus, setBuildStatus] = useState<BuildStatus>('Not started');
  const [buildStatusNote, setBuildStatusNote] = useState('');
  const [folderUrl, setFolderUrl] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (!newProjectModalOpen) return;
    const dummyProj: any = {
      mentorIds: [mentorId, ...coMentorIds],
      primaryMentorId: mentorId,
      buildStatusNote
    };
    const detected = detectProjectRequirement(projectTitle, dummyProj, mentors);
    setProjectTrack(detected.track);
    setAutoDetectedReason(detected.reason);
  }, [projectTitle, mentorId, coMentorIds, newProjectModalOpen]);

  if (!newProjectModalOpen) return null;

  const isHw = projectTrack === 'hardware_ppp';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;

    const allMentorIds = [mentorId, ...coMentorIds.filter(id => id !== mentorId)];

    addProject({
      studentName: studentName.trim(),
      projectTitle: projectTitle.trim() || undefined,
      mentorIds: allMentorIds,
      primaryMentorId: mentorId,
      projectTrack,
      detectedRequirementReason: autoDetectedReason,
      scopeBuilt,
      bomDesigned: isHw ? bomDesigned : null,
      orderPlaced: isHw ? orderPlaced : null,
      buildStatus,
      buildStatusNote: buildStatusNote.trim(),
      demoShared: 'No',
      shipped: 'No',
      shippedNote: '',
      folderUrl: folderUrl.trim() || null,
      folderLabel: null,
      remarks: remarks.trim(),
      completed: buildStatus === 'Completed',
      progressReportStatus: buildStatus === 'Completed' ? 'Completed' : 'In progress',
      reminder: 'Off',
      ownerTag: 'None',
      statusUpdatedAt: 'Just now',
      sessions: [],
      updatedAt: new Date().toISOString()
    });

    setStudentName('');
    setBuildStatusNote('');
    setFolderUrl('');
    setRemarks('');
    setNewProjectModalOpen(false);
  };

  const handleToggleCoMentor = (id: string) => {
    if (coMentorIds.includes(id)) {
      setCoMentorIds(coMentorIds.filter(x => x !== id));
    } else {
      setCoMentorIds([...coMentorIds, id]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-border-light dark:border-border-dark bg-white dark:bg-panel-dark shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
              <FolderPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                New Student Project
              </h3>
              <p className="text-xs text-slate-400">
                Track accountability, scope & sessions for a new student
              </p>
            </div>
          </div>
          <button
            onClick={() => setNewProjectModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Student Full Name</label>
              <input
                type="text"
                required
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="e.g. Advika Singhal, Rohan Verma"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-accent-blue"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Project Title (Auto-Detects Track)</label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                placeholder="e.g. ESP32 Sensor PCB / ML App / Research Paper"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-accent-blue"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Primary Mentor</label>
              <select
                value={mentorId}
                onChange={(e) => setMentorId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                {mentors.map(m => (
                  <option key={m.id} value={m.id}>{m.name} ({m.domain || 'Not set'})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Initial Build Status</label>
              <select
                value={buildStatus}
                onChange={(e) => setBuildStatus(e.target.value as BuildStatus)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="Not started">Not started</option>
                <option value="In progress">In progress</option>
                <option value="Blocked">Blocked</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          {/* Optional Co-mentors */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Optional Co-mentors</label>
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1.5 rounded-lg border border-border-light dark:border-border-dark bg-slate-50 dark:bg-slate-900/40">
              {mentors.filter(m => m.id !== mentorId).map(m => {
                const isSelected = coMentorIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleToggleCoMentor(m.id)}
                    className={`px-2 py-0.5 rounded-full text-[11px] border transition-colors ${
                      isSelected
                        ? 'bg-accent-violet/15 text-accent-violet border-accent-violet/40 font-semibold'
                        : 'text-slate-400 border-transparent hover:bg-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {m.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Project Track (Timeline Template)</label>
            <select
              value={projectTrack}
              onChange={(e) => setProjectTrack(e.target.value as ProjectTrack)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
            >
              <option value="hardware_ppp">Hardware PPP (Scope → BOM → Procurement → Shipping → Phases)</option>
              <option value="software_ppp">Software PPP (Scope → Phases → Deployment)</option>
              <option value="rbp">RBP (Scope → Research Sections → Experiments → Turnitin → Journal)</option>
            </select>
          </div>

          <div className={`grid ${isHw ? 'grid-cols-3' : 'grid-cols-1'} gap-2`}>
            <div>
              <label className="block text-[10.5px] text-slate-400 mb-1">Scope</label>
              <select
                value={scopeBuilt || ''}
                onChange={(e) => setScopeBuilt(e.target.value as any)}
                className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
            {isHw && (
              <>
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">BOM (Hardware)</label>
                  <select
                    value={bomDesigned || ''}
                    onChange={(e) => setBomDesigned(e.target.value as any)}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Order</label>
                  <select
                    value={orderPlaced || ''}
                    onChange={(e) => setOrderPlaced(e.target.value as any)}
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="Payment Pending">Pending</option>
                  </select>
                </div>
              </>
            )}
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Google Drive Folder Link</label>
            <input
              type="url"
              value={folderUrl}
              onChange={(e) => setFolderUrl(e.target.value)}
              placeholder="https://drive.google.com/..."
              className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Initial Build Note</label>
            <input
              type="text"
              value={buildStatusNote}
              onChange={(e) => setBuildStatusNote(e.target.value)}
              placeholder="e.g. Brainstorming components, waiting for student scope doc"
              className="w-full px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNewProjectModalOpen(false)}
              className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-emerald-500 text-white font-medium hover:bg-emerald-600 shadow-md shadow-emerald-500/20"
            >
              Add Project
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

