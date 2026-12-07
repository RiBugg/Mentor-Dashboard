import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ChevronLeft, ChevronRight, Lock,
  CheckSquare, Square, MessageSquare, Palmtree
} from 'lucide-react';
import { Domain, MentorStatus, ReminderFlag } from '../types';
import { getFollowUpReminderStatus } from '../utils/timelinesAndTemplates';

export const MentorActionStrip: React.FC = () => {
  const {
    mentors,
    coMentorTabs,
    selectedTabId,
    setSelectedTabId,
    role,
    updateMentor,
    deleteMentor,
    setInspectedMentorId,
    setMentorDetailsDrawerOpen,
    setMentorBreakModalOpen,
    toggleFollowUpCheckbox
  } = useApp();

  const [confirmDelete, setConfirmDelete] = useState(false);

  if (selectedTabId === 'all') return null;

  const isCoMentor = selectedTabId.startsWith('co-');
  const currentCoMentor = isCoMentor ? coMentorTabs.find(c => c.id === selectedTabId) : null;
  const currentMentor = !isCoMentor
    ? mentors.find(m => m.id === selectedTabId)
    : mentors.find(m => m.id === currentCoMentor?.mentorIds[0]);

  const activeTabTitle = isCoMentor ? currentCoMentor?.name : currentMentor?.name;

  const allTabs = [
    ...mentors.map(m => ({ id: m.id, name: m.name })),
    ...coMentorTabs.map(c => ({ id: c.id, name: c.name }))
  ];

  const currentTabIdx = allTabs.findIndex(t => t.id === selectedTabId);

  const handlePrevTab = () => {
    if (currentTabIdx > 0) setSelectedTabId(allTabs[currentTabIdx - 1].id);
    else setSelectedTabId(allTabs[allTabs.length - 1].id);
  };

  const handleNextTab = () => {
    if (currentTabIdx < allTabs.length - 1) setSelectedTabId(allTabs[currentTabIdx + 1].id);
    else setSelectedTabId(allTabs[0].id);
  };

  const currentDomain: Domain = currentMentor?.domain || currentCoMentor?.domain || 'Electronics';
  const mentorStatus: MentorStatus = currentMentor?.status || 'Active';
  const ownerTag = currentMentor?.ownerTag || 'None';
  const reminder = currentMentor?.reminder || 'Off';

  const followUp = currentMentor ? getFollowUpReminderStatus(currentMentor) : null;
  const checkboxes = currentMentor?.followUpCheckboxes || [];
  const nextCall = checkboxes.find(c => !c.completed) || checkboxes[checkboxes.length - 1];
  const feedbackCount = currentMentor?.feedbackList?.length || 0;

  const formattedStatusDate = new Date(currentMentor?.statusUpdatedAt || Date.now()).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="border-b border-white/[0.08] bg-[#0b0e16] px-4 lg:px-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">

        {/* Left: < Stepper, Mentor Name, Delete tab, Domain, TM Follow-up Call Checkbox, Nudge */}
        <div className="flex flex-wrap items-center gap-2">

          <button
            onClick={handlePrevTab}
            className="w-7 h-7 rounded-full border border-white/[0.1] bg-[#141824] flex items-center justify-center text-[#76a4f8] hover:bg-[#1a1f2e] transition-colors"
            title="Previous tab"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Active Mentor Name matching screenshot */}
          {activeTabTitle && (
            <span className="font-bold text-sm text-slate-100 px-1.5">
              {activeTabTitle}
            </span>
          )}

          {/* Delete Tab (muted crimson) */}
          {!isCoMentor && (
            confirmDelete ? (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#5e2330] bg-[#241216] text-[#e07a88]">
                <span className="text-[11px]">Delete?</span>
                <button
                  onClick={() => {
                    if (currentMentor) deleteMentor(currentMentor.id);
                    setConfirmDelete(false);
                  }}
                  className="font-bold underline hover:text-white"
                >
                  Yes
                </button>
                <button onClick={() => setConfirmDelete(false)} className="opacity-75 hover:opacity-100">
                  No
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="px-3 py-1 rounded-full text-xs font-medium border border-[#54232d] text-[#dc7784] bg-[#241216] hover:bg-[#2d161b] transition-colors"
                title="Delete this mentor tab"
              >
                Delete tab
              </button>
            )
          )}

          {/* Domain Dropdown */}
          <div className="relative flex items-center">
            {role !== 'technical_manager' ? (
              <div
                className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/[0.09] bg-[#141824] text-slate-300 cursor-not-allowed"
                title="Set by Technical Manager (toggle role in top right)"
              >
                <Lock className="w-3 h-3 text-[#d4aa57]" />
                <span className="text-slate-400">Domain:</span>
                <span className="font-medium text-slate-200">{currentDomain || 'Not set'}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1 px-3 py-1 rounded-full border border-white/[0.1] bg-[#141824] text-slate-200">
                <span className="text-slate-400">Domain:</span>
                <select
                  value={currentDomain || ''}
                  onChange={(e) => {
                    const newDom = (e.target.value || null) as Domain;
                    if (currentMentor) updateMentor(currentMentor.id, { domain: newDom });
                  }}
                  className="bg-transparent font-medium text-[#76a4f8] focus:outline-none cursor-pointer pr-1"
                >
                  <option value="" className="bg-[#121622] text-slate-100">Not set</option>
                  <option value="Electronics" className="bg-[#121622] text-slate-100">Electronics</option>
                  <option value="CS" className="bg-[#121622] text-slate-100">CS</option>
                  <option value="Wet Lab" className="bg-[#121622] text-slate-100">Wet Lab</option>
                  <option value="Software/AI" className="bg-[#121622] text-slate-100">Software/AI</option>
                </select>
              </div>
            )}
          </div>

          {/* Technical Manager Follow-up Call Checkbox & Reminder */}
          {currentMentor && nextCall && followUp && (
            <div
              className={`flex items-center gap-2 px-3 py-1 rounded-full border transition-colors ${
                followUp.status === 'overdue'
                  ? 'border-[#54232d] bg-[#241216] text-[#e07a88]'
                  : followUp.status === 'due_today'
                  ? 'border-[#4f3f1d] bg-[#221c10] text-[#d4aa57]'
                  : 'border-white/[0.09] bg-[#141824] text-slate-300'
              }`}
              title={`Technical Manager follow-up cadence: ${followUp.cadenceLabel}`}
            >
              <button
                type="button"
                onClick={() => toggleFollowUpCheckbox(currentMentor.id, nextCall.id)}
                className="flex items-center gap-1.5 font-medium"
              >
                {nextCall.completed ? (
                  <CheckSquare className="w-3.5 h-3.5 text-[#52bd94]" />
                ) : (
                  <Square className="w-3.5 h-3.5" />
                )}
                <span>{nextCall.label}</span>
              </button>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-black/25">
                {currentMentor.mentorType === 'research' ? '2w' : '1w'} • {nextCall.completed ? 'Done' : followUp.status === 'overdue' ? 'Overdue' : nextCall.dueDate}
              </span>
            </div>
          )}

          {/* Nudge flag */}
          <div className="flex items-center gap-1 px-3 py-1 rounded-full border border-[#225442] bg-[#0d211a] text-[#5ac49b]">
            <span className="opacity-80">Reminder:</span>
            <select
              value={reminder}
              onChange={(e) => {
                if (currentMentor) updateMentor(currentMentor.id, { reminder: e.target.value as ReminderFlag });
              }}
              className="bg-transparent font-semibold focus:outline-none cursor-pointer pr-1 text-[#5ac49b]"
              title="Dashboard reminder flag"
            >
              <option value="Off" className="bg-[#121622] text-slate-200">Off</option>
              <option value="3d" className="bg-[#121622] text-slate-200">3 day</option>
              <option value="7d" className="bg-[#121622] text-slate-200">7 day</option>
            </select>
          </div>

        </div>

        {/* Center: Mentor Status */}
        <div className="flex flex-col items-center justify-center">
          <span className="font-mono text-[9px] font-bold tracking-widest uppercase text-slate-400 mb-0.5">
            MENTOR STATUS
          </span>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/[0.1] bg-[#141824]">
            <select
              value={mentorStatus}
              onChange={(e) => {
                if (currentMentor) updateMentor(currentMentor.id, { status: e.target.value as MentorStatus });
              }}
              className={`bg-transparent font-semibold text-xs focus:outline-none cursor-pointer ${
                mentorStatus === 'Active' ? 'text-[#52bd94]' :
                mentorStatus === 'On break' ? 'text-[#d4aa57]' :
                mentorStatus === 'On hold' ? 'text-[#d4aa57]' : 'text-slate-400'
              }`}
            >
              <option value="Active" className="bg-[#121622] text-[#52bd94]">Active</option>
              <option value="On hold" className="bg-[#121622] text-[#d4aa57]">On hold</option>
              <option value="On break" className="bg-[#121622] text-[#d4aa57]">On break</option>
              <option value="Inactive" className="bg-[#121622] text-slate-400">Inactive</option>
            </select>
          </div>
          <span className="text-[9.5px] font-mono text-slate-500 mt-0.5">
            Updated {formattedStatusDate}
          </span>
        </div>

        {/* Right: Owner tag, Break (matte button), Mentor & Feedback (muted indigo button matching Student hub 4), > Stepper */}
        <div className="flex flex-wrap items-center gap-2">

          <div className="flex items-center gap-1 px-3 py-1 rounded-full border border-white/[0.09] bg-[#141824] text-slate-300">
            <span className="text-slate-400">Owner:</span>
            <select
              value={ownerTag}
              onChange={(e) => {
                if (currentMentor) updateMentor(currentMentor.id, { ownerTag: e.target.value });
              }}
              className="bg-transparent font-medium focus:outline-none cursor-pointer pr-1 text-slate-200"
            >
              <option value="None" className="bg-[#121622]">None</option>
              <option value="Riya" className="bg-[#121622]">Riya</option>
              <option value="Aashna" className="bg-[#121622]">Aashna</option>
              <option value="Dhruv" className="bg-[#121622]">Dhruv</option>
              <option value="Jayesh" className="bg-[#121622]">Jayesh</option>
            </select>
          </div>

          {/* Mentor Break & Automated Student Group Notice (Matte button matching Pause in screenshot) */}
          {currentMentor && (
            <button
              onClick={() => {
                setInspectedMentorId(currentMentor.id);
                setMentorBreakModalOpen(true);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-1 rounded-full font-medium text-xs border transition-colors ${
                currentMentor.breakInfo?.isOnBreak
                  ? 'border-[#4f3f1d] bg-[#221c10] text-[#d4aa57]'
                  : 'border-white/[0.1] bg-[#141824] text-slate-200 hover:bg-[#1a1f2e]'
              }`}
              title="Schedule mentor break & send automated notice to student groups"
            >
              <Palmtree className="w-3.5 h-3.5 text-[#d4aa57]" />
              <span>{currentMentor.breakInfo?.isOnBreak ? `Break (${currentMentor.breakInfo.endDate})` : 'Break'}</span>
            </button>
          )}

          {/* Mentor & Feedback Button (Muted indigo pill matching 'Student hub 4' in screenshot) */}
          {currentMentor && (
            <button
              onClick={() => {
                setInspectedMentorId(currentMentor.id);
                setMentorDetailsDrawerOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#554ba8] hover:bg-[#494094] text-white font-semibold text-xs transition-colors"
              title="View mentor details, TM call checklist & feedback form responses"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Mentor hub</span>
              <span className="px-1.5 py-0.2 rounded-full bg-black/25 font-mono text-[10px]">
                {feedbackCount}
              </span>
            </button>
          )}

          <button
            onClick={handleNextTab}
            className="w-7 h-7 rounded-full border border-white/[0.1] bg-[#141824] flex items-center justify-center text-[#76a4f8] hover:bg-[#1a1f2e] transition-colors"
            title="Next tab"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

        </div>

      </div>
    </div>
  );
};
