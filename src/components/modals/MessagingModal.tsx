import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X, Send, Users, AlertTriangle, Copy, Check, Megaphone, History, FileText
} from 'lucide-react';
import {
  ESCALATION_TEMPLATES,
  interpolateEscalationTemplate,
  getFollowUpReminderStatus
} from '../../utils/timelinesAndTemplates';

type AudiencePreset =
  | 'all'
  | 'normal'
  | 'research'
  | 'full_time'
  | 'part_time'
  | 'hardware'
  | 'overdue_followup'
  | 'on_break';

const AUDIENCE_PRESETS: Array<{ id: AudiencePreset; label: string }> = [
  { id: 'all', label: 'All Mentors' },
  { id: 'normal', label: 'Normal Mentors (Weekly)' },
  { id: 'research', label: 'Research Mentors (2w)' },
  { id: 'full_time', label: 'Full-time' },
  { id: 'part_time', label: 'Part-time' },
  { id: 'hardware', label: 'Hardware / Electronics' },
  { id: 'overdue_followup', label: 'Overdue TM Calls' },
  { id: 'on_break', label: 'On Break' }
];

export const MessagingModal: React.FC = () => {
  const {
    messagingModalOpen,
    setMessagingModalOpen,
    messagingInitialTab,
    escalationPreselectProjectId,
    setEscalationPreselectProjectId,
    mentors,
    projects,
    sentMessages,
    sendCommunicationMessage,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'bulk' | 'escalations' | 'history'>('bulk');
  const [audiencePreset, setAudiencePreset] = useState<AudiencePreset>('all');
  const [selectedMentorIds, setSelectedMentorIds] = useState<string[]>([]);
  const [channel, setChannel] = useState<'WhatsApp' | 'Slack' | 'Email'>('WhatsApp');
  const [subject, setSubject] = useState('Weekly Program Sync & Milestone Check-in');
  const [body, setBody] = useState(
    'Hi Mentors,\n\nPlease ensure all student project timelines (Scope, BOM/Procurement for Hardware, Deployment for Software, or Research/Turnitin/Journal stages for RBP) are updated before our upcoming Technical Manager follow-up call.\n\nThank you!'
  );

  // Escalations state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(ESCALATION_TEMPLATES[0].id);
  const [escProjectId, setEscProjectId] = useState<string>('');
  const [escMentorId, setEscMentorId] = useState<string>('');
  const [escSubject, setEscSubject] = useState('');
  const [escBody, setEscBody] = useState('');
  const [escChannel, setEscChannel] = useState<'WhatsApp' | 'Slack' | 'Email'>('WhatsApp');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (messagingModalOpen) {
      setActiveTab(messagingInitialTab);
      if (escalationPreselectProjectId) {
        const proj = projects.find(p => p.id === escalationPreselectProjectId);
        if (proj) {
          setEscProjectId(proj.id);
          setEscMentorId(proj.primaryMentorId);
          // Auto pick relevant template
          if (proj.scopeBuilt !== 'Yes') {
            setSelectedTemplateId('esc-scope');
          } else if (proj.projectTrack === 'hardware_ppp' && (proj.bomDesigned !== 'Yes' || proj.orderPlaced !== 'Yes')) {
            setSelectedTemplateId('esc-materials');
          } else if (proj.projectTrack === 'rbp') {
            setSelectedTemplateId('esc-rbp');
          } else {
            setSelectedTemplateId('esc-project');
          }
        }
      } else if (!escProjectId && projects[0]) {
        setEscProjectId(projects[0].id);
        setEscMentorId(projects[0].primaryMentorId);
      }
    }
  }, [messagingModalOpen, messagingInitialTab, escalationPreselectProjectId]);

  // Apply audience preset to selectedMentorIds
  const applyPreset = (preset: AudiencePreset) => {
    setAudiencePreset(preset);
    const matching = mentors.filter(m => {
      if (preset === 'all') return true;
      if (preset === 'normal') return (m.mentorType || 'normal') === 'normal';
      if (preset === 'research') return m.mentorType === 'research';
      if (preset === 'full_time') return m.employmentType === 'full_time';
      if (preset === 'part_time') return (m.employmentType || 'part_time') === 'part_time';
      if (preset === 'hardware') return m.domain === 'Electronics';
      if (preset === 'overdue_followup') return getFollowUpReminderStatus(m).status === 'overdue';
      if (preset === 'on_break') return m.status === 'On break' || m.breakInfo?.isOnBreak;
      return true;
    });
    setSelectedMentorIds(matching.map(m => m.id));
  };

  useEffect(() => {
    if (messagingModalOpen) {
      applyPreset(audiencePreset);
    }
  }, [messagingModalOpen]);

  // Interpolate escalation template when template/project/mentor changes
  useEffect(() => {
    const tpl = ESCALATION_TEMPLATES.find(t => t.id === selectedTemplateId) || ESCALATION_TEMPLATES[0];
    const proj = projects.find(p => p.id === escProjectId) || null;
    const mentor = mentors.find(m => m.id === (escMentorId || proj?.primaryMentorId || '')) || mentors[0] || null;
    const mProjects = mentor ? projects.filter(p => p.mentorIds.includes(mentor.id)) : [];

    setEscSubject(interpolateEscalationTemplate(tpl.subject, { mentor, project: proj, mentorProjects: mProjects }));
    setEscBody(interpolateEscalationTemplate(tpl.body, { mentor, project: proj, mentorProjects: mProjects }));
  }, [selectedTemplateId, escProjectId, escMentorId, projects, mentors]);

  if (!messagingModalOpen) return null;

  const toggleMentorRecipient = (id: string) => {
    setSelectedMentorIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handleSendBulk = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMentorIds.length === 0) {
      showToast('Select at least one mentor recipient', 'warning');
      return;
    }
    const presetLabel = AUDIENCE_PRESETS.find(p => p.id === audiencePreset)?.label || 'Custom Cohort';
    const recipientNames = mentors.filter(m => selectedMentorIds.includes(m.id)).map(m => m.name);

    sendCommunicationMessage({
      type: 'bulk',
      audienceLabel: presetLabel,
      recipientCount: recipientNames.length,
      recipients: recipientNames,
      channel,
      subject: subject.trim(),
      body: body.trim()
    });
    setMessagingModalOpen(false);
  };

  const handleSendEscalation = (e: React.FormEvent) => {
    e.preventDefault();
    const tpl = ESCALATION_TEMPLATES.find(t => t.id === selectedTemplateId);
    const mentor = mentors.find(m => m.id === escMentorId);
    const proj = projects.find(p => p.id === escProjectId);

    sendCommunicationMessage({
      type: 'escalation',
      audienceLabel: proj ? `${proj.studentName} (${mentor?.name || 'Mentor'})` : mentor?.name || 'Mentor',
      recipientCount: 1,
      recipients: [mentor?.name || 'Mentor'],
      channel: escChannel,
      templateCategory: tpl?.category || 'Escalation',
      subject: escSubject,
      body: escBody
    });
    setEscalationPreselectProjectId(null);
    setMessagingModalOpen(false);
  };

  const handleCopyEscalation = () => {
    navigator.clipboard.writeText(`${escSubject}\n\n${escBody}`);
    setCopied(true);
    showToast('Escalation template copied to clipboard', 'info');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-3xl rounded-2xl border border-[rgba(255,255,255,0.12)] bg-[#070a1e] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] text-xs">

        {/* Header */}
        <div className="p-4 border-b border-[rgba(255,255,255,0.08)] flex items-center justify-between bg-[#050814]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#3b82f6]/20 text-[#60a5fa] flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                Bulk Messaging & Escalation Templates
              </h3>
              <p className="text-slate-400 text-[11px]">
                Message mentor cohorts (Research, Normal, Full-time, Part-time) or send structured escalations
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setEscalationPreselectProjectId(null);
              setMessagingModalOpen(false);
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 pt-2 border-b border-[rgba(255,255,255,0.08)] bg-[#050814] flex items-center gap-2">
          <button
            onClick={() => setActiveTab('bulk')}
            className={`px-3.5 py-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'bulk'
                ? 'border-[#3b82f6] text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-[#60a5fa]" />
            <span>Bulk Message</span>
          </button>

          <button
            onClick={() => setActiveTab('escalations')}
            className={`px-3.5 py-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'escalations'
                ? 'border-amber-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span>Escalation Templates</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`px-3.5 py-2 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'history'
                ? 'border-emerald-400 text-white'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <History className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sent Log ({sentMessages.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1">

          {activeTab === 'bulk' && (
            <form onSubmit={handleSendBulk} className="space-y-4">
              {/* Cohort Presets */}
              <div className="space-y-2">
                <label className="block font-mono uppercase text-[10px] tracking-wider text-slate-400 font-semibold">
                  1. Target Mentor Audience Cohort
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {AUDIENCE_PRESETS.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => applyPreset(p.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-all ${
                        audiencePreset === p.id
                          ? 'bg-[#3b82f6] text-white border-[#3b82f6] shadow-sm'
                          : 'bg-[#090e24] text-slate-300 border-[rgba(255,255,255,0.1)] hover:border-slate-600'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Mentors Preview */}
              <div className="p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-200">
                    Recipients ({selectedMentorIds.length} mentors selected)
                  </span>
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSelectedMentorIds(mentors.map(m => m.id))}
                      className="text-[#60a5fa] hover:underline"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMentorIds([])}
                      className="text-slate-400 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                  {mentors.map(m => {
                    const isSelected = selectedMentorIds.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMentorRecipient(m.id)}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] border transition-colors flex items-center gap-1 ${
                          isSelected
                            ? 'bg-[#3b82f6]/20 text-[#93c5fd] border-[#3b82f6]/40 font-medium'
                            : 'bg-[#050814] text-slate-500 border-slate-800'
                        }`}
                      >
                        <span>{m.name}</span>
                        <span className="text-[9px] opacity-70 font-mono">
                          {m.mentorType === 'research' ? '2w' : '1w'}•{m.employmentType === 'full_time' ? 'FT' : 'PT'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Channel + Subject */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Channel</label>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Slack">Slack</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-[10.5px] text-slate-400 mb-1">Subject / Broadcast Header</label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  />
                </div>
              </div>

              {/* Message Composer */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10.5px] text-slate-400">Message Body</label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('escalations')}
                    className="text-[11px] text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <FileText className="w-3 h-3" /> Use an Escalation Template
                  </button>
                </div>
                <textarea
                  rows={5}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full p-3 rounded-xl bg-[#050814] border border-slate-700 text-slate-200 leading-relaxed focus:outline-none focus:border-[#3b82f6]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-[rgba(255,255,255,0.08)]">
                <button
                  type="button"
                  onClick={() => setMessagingModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-[#3b82f6] text-white font-semibold hover:bg-blue-600 flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to {selectedMentorIds.length} Mentor(s)</span>
                </button>
              </div>
            </form>
          )}

          {activeTab === 'escalations' && (
            <form onSubmit={handleSendEscalation} className="space-y-4">
              {/* Template Category Pills */}
              <div className="space-y-2">
                <label className="block font-mono uppercase text-[10px] tracking-wider text-slate-400 font-semibold">
                  1. Choose Escalation Template
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ESCALATION_TEMPLATES.map(tpl => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-medium border transition-all ${
                        selectedTemplateId === tpl.id
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 font-semibold'
                          : 'bg-[#090e24] text-slate-300 border-[rgba(255,255,255,0.08)] hover:border-slate-600'
                      }`}
                    >
                      <span className="font-mono text-[9.5px] uppercase mr-1.5 opacity-75">[{tpl.category}]</span>
                      {tpl.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Context Selectors */}
              <div className="grid grid-cols-3 gap-3 p-3 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24]">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Student Context</label>
                  <select
                    value={escProjectId}
                    onChange={(e) => {
                      const pid = e.target.value;
                      setEscProjectId(pid);
                      const proj = projects.find(p => p.id === pid);
                      if (proj) setEscMentorId(proj.primaryMentorId);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.studentName}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Target Mentor</label>
                  <select
                    value={escMentorId}
                    onChange={(e) => setEscMentorId(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    {mentors.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.domain || 'General'})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">Channel</label>
                  <select
                    value={escChannel}
                    onChange={(e) => setEscChannel(e.target.value as any)}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200"
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Slack">Slack</option>
                    <option value="Email">Email</option>
                  </select>
                </div>
              </div>

              {/* Preview / Edit Escalation */}
              <div className="space-y-2.5">
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Escalation Subject</label>
                  <input
                    type="text"
                    required
                    value={escSubject}
                    onChange={(e) => setEscSubject(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#050814] border border-slate-700 text-slate-200 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] text-slate-400 mb-1">Escalation Message (Auto-populated)</label>
                  <textarea
                    rows={8}
                    required
                    value={escBody}
                    onChange={(e) => setEscBody(e.target.value)}
                    className="w-full p-3 rounded-xl bg-[#050814] border border-slate-700 text-slate-200 leading-relaxed font-sans focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[rgba(255,255,255,0.08)]">
                <button
                  type="button"
                  onClick={handleCopyEscalation}
                  className="px-3.5 py-2 rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800 flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Template'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMessagingModalOpen(false)}
                    className="px-4 py-2 rounded-full border border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-full bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Escalation</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {activeTab === 'history' && (
            <div className="space-y-2.5">
              {sentMessages.length === 0 ? (
                <div className="py-12 text-center text-slate-500 font-mono">
                  No bulk messages, escalations, or break notices dispatched yet.
                </div>
              ) : (
                sentMessages.map(msg => (
                  <div
                    key={msg.id}
                    className="p-3.5 rounded-xl border border-[rgba(255,255,255,0.08)] bg-[#090e24] space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px]">
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-0.2 rounded-full font-bold uppercase text-[9.5px] ${
                          msg.type === 'escalation'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : msg.type === 'break_notice'
                            ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                            : 'bg-blue-500/15 text-blue-300 border border-blue-500/30'
                        }`}>
                          {msg.type === 'break_notice' ? 'Break Notice' : msg.type}
                        </span>
                        <span className="text-slate-300 font-semibold">{msg.audienceLabel}</span>
                        <span className="text-slate-500">via {msg.channel}</span>
                      </div>
                      <span className="text-slate-500">
                        {new Date(msg.sentAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="font-semibold text-white">{msg.subject}</div>
                    <p className="text-slate-300 whitespace-pre-line text-[11px] leading-relaxed bg-[#050814] p-2.5 rounded-lg border border-[rgba(255,255,255,0.04)]">
                      {msg.body}
                    </p>
                    <div className="text-[10px] font-mono text-emerald-400">
                      Delivered to {msg.recipientCount}: {msg.recipients.join(', ')}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

