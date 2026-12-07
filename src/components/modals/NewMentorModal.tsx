import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Plus, UserPlus } from 'lucide-react';
import { Domain, MentorStatus, ReminderFlag, MentorType, EmploymentType } from '../../types';

export const NewMentorModal: React.FC = () => {
  const {
    newMentorModalOpen,
    setNewMentorModalOpen,
    addMentor
  } = useApp();

  const [name, setName] = useState('');
  const [domain, setDomain] = useState<Domain>('Electronics');
  const [mentorType, setMentorType] = useState<MentorType>('normal');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('part_time');
  const [status, setStatus] = useState<MentorStatus>('Active');
  const [ownerTag, setOwnerTag] = useState('Riya');
  const [reminder, setReminder] = useState<ReminderFlag>('Off');

  if (!newMentorModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addMentor({
      name: name.trim(),
      domain,
      mentorType,
      employmentType,
      status,
      ownerTag,
      reminder,
      statusUpdatedAt: new Date().toISOString()
    });

    setName('');
    setNewMentorModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-border-light dark:border-border-dark bg-white dark:bg-panel-dark shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 border-b border-border-light dark:border-border-dark flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-accent-blue/15 text-accent-blue flex items-center justify-center font-bold">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                Add New Mentor Tab
              </h3>
              <p className="text-xs text-slate-400">
                Creates a new mentor tracking tab on the shelf
              </p>
            </div>
          </div>
          <button
            onClick={() => setNewMentorModalOpen(false)}
            className="p-1 rounded-full text-slate-400 hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Mentor Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priyanshu, Tanya, Alok"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:border-accent-blue"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Domain</label>
              <select
                value={domain || ''}
                onChange={(e) => setDomain((e.target.value || null) as Domain)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="Electronics">Electronics</option>
                <option value="CS">CS</option>
                <option value="Wet Lab">Wet Lab</option>
                <option value="Software/AI">Software/AI</option>
                <option value="">Not set</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MentorStatus)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="Active">Active</option>
                <option value="On hold">On hold</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Mentor Type (Call Cadence)</label>
              <select
                value={mentorType}
                onChange={(e) => setMentorType(e.target.value as MentorType)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="normal">Normal Mentor (Weekly Call)</option>
                <option value="research">Research Mentor (2-Week Call)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Employment Type</label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="full_time">Full-time</option>
                <option value="part_time">Part-time</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Owner Tag</label>
              <select
                value={ownerTag}
                onChange={(e) => setOwnerTag(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="Riya">Riya</option>
                <option value="Aashna">Aashna</option>
                <option value="Dhruv">Dhruv</option>
                <option value="Jayesh">Jayesh</option>
                <option value="">None</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Nudge Reminder</label>
              <select
                value={reminder}
                onChange={(e) => setReminder(e.target.value as ReminderFlag)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
              >
                <option value="Off">Off</option>
                <option value="3d">3 day</option>
                <option value="7d">7 day</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNewMentorModalOpen(false)}
              className="px-3 py-1.5 rounded-xl text-slate-400 hover:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-xl bg-accent-blue text-white font-medium hover:bg-accent-blue/90"
            >
              Create Tab
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

