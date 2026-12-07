import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Project, ProjectTrack, TimelineStageStatus } from '../types';
import { getTrackLabel } from '../utils/timelinesAndTemplates';
import {
  CheckCircle2, Circle, Clock, AlertOctagon, Plus, Trash2,
  ArrowRight, Sparkles, Maximize2, ShieldCheck, ChevronDown, ChevronUp
} from 'lucide-react';

interface StudentTimelineCompactProps {
  project: Project;
  isInlineExpanded?: boolean;
  onToggleInline?: () => void;
  onOpenPopup: () => void;
}

export const StudentTimelineCompact: React.FC<StudentTimelineCompactProps> = ({
  project,
  isInlineExpanded,
  onToggleInline,
  onOpenPopup
}) => {
  const track = project.projectTrack || 'hardware_ppp';
  const stages = project.timelineStages || [];
  const completedCount = stages.filter(s => s.status === 'Completed').length;
  const activeStage =
    stages.find(s => s.status === 'Blocked') ||
    stages.find(s => s.status === 'In progress') ||
    stages.find(s => s.status === 'Pending') ||
    stages[stages.length - 1];

  const trackBadgeStyle =
    track === 'hardware_ppp'
      ? 'bg-[#221c10] text-[#d4aa57] border-[#4f3f1d]'
      : track === 'software_ppp'
      ? 'bg-[#132038] text-[#76a4f8] border-[#274478]'
      : 'bg-[#1c1a30] text-[#b4aee8] border-[#3d3770]';

  const shortTrack =
    track === 'hardware_ppp' ? 'HW PPP' : track === 'software_ppp' ? 'SW PPP' : 'RBP';

  const isTurnitinStage = activeStage?.category === 'turnitin';

  return (
    <div className="flex flex-col gap-1.5 min-w-[230px]">
      {/* Top row: Track Badge + Progress + Direct Timeline Popup Button */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-semibold border ${trackBadgeStyle}`}
            title={project.detectedRequirementReason || 'Auto-detected requirement type'}
          >
            {shortTrack}
          </span>
          <span className="text-[10px] font-mono text-slate-400">
            {completedCount}/{stages.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onOpenPopup}
            className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#141d33] text-[#76a4f8] border border-[#2c4a82] hover:bg-[#1a2540] transition-colors"
            title="Open Timeline & Transcript Auto-Mapper Box"
          >
            <Maximize2 className="w-2.5 h-2.5" />
            <span>Timeline</span>
          </button>

          {onToggleInline && (
            <button
              type="button"
              onClick={onToggleInline}
              className="p-0.5 rounded text-slate-500 hover:text-slate-200"
              title="Toggle inline timeline row"
            >
              {isInlineExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}
        </div>
      </div>

      {/* Directly visible stepped node dots (Scope first) */}
      <div
        onClick={onOpenPopup}
        className="flex items-center gap-0.5 cursor-pointer group py-0.5"
        title="Click to open full timeline & transcript auto-mapper"
      >
        {stages.map((st, idx) => {
          const isTurnitin = st.category === 'turnitin';
          return (
            <React.Fragment key={st.id}>
              <span
                title={`${st.label}${isTurnitin ? ' (TM / PM Task)' : ''}: ${st.status}`}
                className={`w-2.5 h-2.5 rounded-full shrink-0 transition-transform group-hover:scale-110 ${
                  st.status === 'Completed'
                    ? 'bg-[#4eb88e]'
                    : st.status === 'In progress'
                    ? 'bg-[#5c8ce6]'
                    : st.status === 'Blocked'
                    ? 'bg-[#dc7784]'
                    : isTurnitin
                    ? 'bg-[#3d3770] border border-[#8a82cf]'
                    : 'bg-[#252a38]'
                }`}
              />
              {idx < stages.length - 1 && (
                <span
                  className={`h-[2px] w-2 ${
                    st.status === 'Completed' ? 'bg-[#2a634d]' : 'bg-[#1e2330]'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Direct Active Stage Preview */}
      {activeStage && (
        <div className="flex items-center gap-1.5 text-[10.5px]">
          <span className="text-slate-300 truncate max-w-[165px] font-medium">
            {activeStage.label}
          </span>
          {isTurnitinStage && (
            <span className="px-1 py-0.2 rounded text-[8.5px] font-mono font-bold bg-[#1c1a30] text-[#b4aee8] border border-[#3d3770]">
              TM/PM
            </span>
          )}
        </div>
      )}
    </div>
  );
};

interface StudentTimelineFullProps {
  project: Project;
}

const NEXT_STATUS: Record<TimelineStageStatus, TimelineStageStatus> = {
  Pending: 'In progress',
  'In progress': 'Completed',
  Completed: 'Blocked',
  Blocked: 'Pending'
};

export const StudentTimelineFull: React.FC<StudentTimelineFullProps> = ({ project }) => {
  const {
    updateProjectTrack,
    updateTimelineStage,
    addTimelineStage,
    deleteTimelineStage,
    autoMapProjectFromTranscripts
  } = useApp();

  const [newStageName, setNewStageName] = useState('');

  const track = project.projectTrack || 'hardware_ppp';
  const stages = project.timelineStages || [];

  const handleAddStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStageName.trim()) return;
    const cat = track === 'rbp' ? 'research_section' : 'phase';
    addTimelineStage(project.id, newStageName.trim(), cat);
    setNewStageName('');
  };

  return (
    <div className="space-y-3">
      {/* Header & Track Selector + Auto-Map Button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="font-mono uppercase tracking-wider text-[10.5px] text-slate-200 font-semibold">
              Timeline (Scope First • {getTrackLabel(track)})
            </h4>
            {project.detectedRequirementReason && (
              <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-[#0d211a] text-[#5ac49b] border border-[#225442]">
                {project.detectedRequirementReason}
              </span>
            )}
          </div>
          <p className="text-[10.5px] text-slate-400 mt-0.5">
            Click any stage node to cycle status: Pending → In progress → Completed → Blocked
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => autoMapProjectFromTranscripts(project.id)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0d211a] text-[#5ac49b] border border-[#225442] hover:bg-[#122b22] text-[11px] font-semibold transition-colors"
            title="Auto-map timeline stages from session transcripts & project title"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Auto-Map from Transcripts</span>
          </button>

          <select
            value={track}
            onChange={(e) => updateProjectTrack(project.id, e.target.value as ProjectTrack)}
            className="px-2.5 py-1 rounded-lg bg-[#0b0e16] border border-white/[0.12] text-xs text-[#76a4f8] font-semibold focus:outline-none"
          >
            <option value="hardware_ppp">Hardware PPP (BOM + Procurement + Shipping + Phases)</option>
            <option value="software_ppp">Software PPP (Phases up to Deployment)</option>
            <option value="rbp">RBP (Research Sections → TM/PM Turnitin → Journal)</option>
          </select>
        </div>
      </div>

      {/* Horizontal Scrollable Stepped Timeline */}
      <div className="overflow-x-auto pb-2">
        <div className="flex items-stretch gap-2 min-w-max">
          {stages.map((st, idx) => {
            const isCompleted = st.status === 'Completed';
            const isInProgress = st.status === 'In progress';
            const isBlocked = st.status === 'Blocked';
            const isTurnitin = st.category === 'turnitin' || st.ownerRole === 'Technical Manager / Program Manager';

            return (
              <React.Fragment key={st.id}>
                <div
                  className={`w-48 p-2.5 rounded-xl border transition-colors flex flex-col justify-between gap-1.5 ${
                    isTurnitin
                      ? 'border-[#3d3770] bg-[#181629]'
                      : isCompleted
                      ? 'border-[#214f3e] bg-[#0e2019]'
                      : isInProgress
                      ? 'border-[#274478] bg-[#111b2e]'
                      : isBlocked
                      ? 'border-[#54232d] bg-[#211216]'
                      : 'border-white/[0.08] bg-[#10141f]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => updateTimelineStage(project.id, st.id, { status: NEXT_STATUS[st.status] })}
                      className="flex items-center gap-1.5 text-left"
                      title="Click to cycle stage status"
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-[#52bd94] shrink-0" />
                      ) : isInProgress ? (
                        <Clock className="w-4 h-4 text-[#76a4f8] shrink-0" />
                      ) : isBlocked ? (
                        <AlertOctagon className="w-4 h-4 text-[#dc7784] shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span className="font-mono text-[9.5px] text-slate-400 uppercase">
                        Step {idx + 1}
                      </span>
                    </button>

                    {idx > 0 && (
                      <button
                        type="button"
                        onClick={() => deleteTimelineStage(project.id, st.id)}
                        className="text-slate-600 hover:text-[#dc7784] p-0.5"
                        title="Remove stage"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {isTurnitin && (
                    <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#232040] text-[#c2bceb] border border-[#494285] text-[9.5px] font-mono font-semibold max-w-max">
                      <ShieldCheck className="w-3 h-3 text-[#a7a0e0]" />
                      <span>TM / PM Task (Not Mentor)</span>
                    </div>
                  )}

                  <div
                    onClick={() => updateTimelineStage(project.id, st.id, { status: NEXT_STATUS[st.status] })}
                    className="font-semibold text-xs text-slate-100 cursor-pointer leading-snug"
                  >
                    {st.label}
                  </div>

                  {st.autoMappedFrom && (
                    <div className="text-[9.5px] font-mono text-[#5ac49b] truncate" title={st.autoMappedFrom}>
                      ⚡ {st.autoMappedFrom}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-1 pt-0.5">
                    <select
                      value={st.status}
                      onChange={(e) => updateTimelineStage(project.id, st.id, { status: e.target.value as TimelineStageStatus })}
                      className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#0b0e16] border focus:outline-none cursor-pointer ${
                        isCompleted
                          ? 'text-[#52bd94] border-[#214f3e]'
                          : isInProgress
                          ? 'text-[#76a4f8] border-[#274478]'
                          : isBlocked
                          ? 'text-[#dc7784] border-[#54232d]'
                          : 'text-slate-400 border-white/[0.09]'
                      }`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In progress">In progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </div>

                  <input
                    type="text"
                    value={st.note || ''}
                    onChange={(e) => updateTimelineStage(project.id, st.id, { note: e.target.value })}
                    placeholder={isTurnitin ? '— similarity % / TM check note' : '— stage note'}
                    className="bg-transparent text-[10px] text-slate-300 placeholder-slate-600 focus:outline-none focus:border-b border-[#3668c9] w-full"
                  />
                </div>

                {idx < stages.length - 1 && (
                  <div className="flex items-center text-slate-600">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Add Custom PPP Phase / Research Section */}
      <form onSubmit={handleAddStage} className="flex items-center gap-2 pt-1">
        <input
          type="text"
          value={newStageName}
          onChange={(e) => setNewStageName(e.target.value)}
          placeholder={
            track === 'rbp'
              ? 'Add Research Section (e.g. Research Sec 3: Ablation Study)...'
              : 'Add Project Phase (e.g. Phase 4: Enclosure 3D Print)...'
          }
          className="flex-1 px-3 py-1.5 rounded-lg bg-[#0b0e16] border border-white/[0.09] text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#3668c9]"
        />
        <button
          type="submit"
          className="px-3 py-1.5 rounded-lg bg-[#141d33] text-[#76a4f8] border border-[#2c4a82] hover:bg-[#1a2540] font-medium text-xs flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{track === 'rbp' ? 'Add Section' : 'Add Phase'}</span>
        </button>
      </form>
    </div>
  );
};
