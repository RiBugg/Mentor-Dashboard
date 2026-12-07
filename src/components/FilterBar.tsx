import React, { useRef, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, X, ArrowUp, ChevronDown, Clock, Users, Briefcase, Palmtree, Bell } from 'lucide-react';
import { PeriodFilter, CohortFilter } from '../types';
import { getFollowUpReminderStatus } from '../utils/timelinesAndTemplates';

const STATUS_PILLS = [
  'All',
  'On track',
  'Needs attention',
  'Stalled',
  'Completed',
  'Not started'
];

const PERIOD_OPTIONS: PeriodFilter[] = ['All time', 'Today', 'This week', 'This month', 'Last 30d', 'Custom'];

export const FilterBar: React.FC = () => {
  const {
    mentors,
    viewMode,
    setViewMode,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    cohortFilter,
    setCohortFilter,
    periodFilter,
    setPeriodFilter,
    setCustomDateRange,
    sortOrder,
    setSortOrder
  } = useApp();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempFromDate, setTempFromDate] = useState('2026-10-01');
  const [tempToDate, setTempToDate] = useState('2026-12-03');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleApplyCustomDates = () => {
    if (tempFromDate && tempToDate) {
      setCustomDateRange({ from: tempFromDate, to: tempToDate });
      setPeriodFilter('Custom');
      setShowDatePicker(false);
    }
  };

  // Live cohort counts for Row 3 (matching LABELS strip in reference screenshot)
  const normalCount = mentors.filter(m => (m.mentorType || 'normal') === 'normal').length;
  const researchCount = mentors.filter(m => m.mentorType === 'research').length;
  const fullTimeCount = mentors.filter(m => m.employmentType === 'full_time').length;
  const partTimeCount = mentors.filter(m => (m.employmentType || 'part_time') === 'part_time').length;
  const onBreakCount = mentors.filter(m => m.status === 'On break' || m.breakInfo?.isOnBreak).length;
  const dueCallsCount = mentors.filter(m => {
    const info = getFollowUpReminderStatus(m);
    return info.status === 'overdue' || info.status === 'due_today';
  }).length;

  const COHORT_CHIPS: Array<{ id: CohortFilter; label: string; count: number; icon: React.ReactNode }> = [
    { id: 'normal', label: 'Normal (Weekly)', count: normalCount, icon: <Clock className="w-3 h-3 text-[#76a4f8]" /> },
    { id: 'research', label: 'Research (2w)', count: researchCount, icon: <Users className="w-3 h-3 text-[#9a92d8]" /> },
    { id: 'full_time', label: 'Full-time', count: fullTimeCount, icon: <Briefcase className="w-3 h-3 text-[#5ac49b]" /> },
    { id: 'part_time', label: 'Part-time', count: partTimeCount, icon: <Briefcase className="w-3 h-3 text-slate-400" /> },
    { id: 'on_break', label: 'On break', count: onBreakCount, icon: <Palmtree className="w-3 h-3 text-[#d4aa57]" /> },
    { id: 'due_calls', label: 'Calls due', count: dueCallsCount, icon: <Bell className="w-3 h-3 text-[#dc7784]" /> }
  ];

  return (
    <div className="border-b border-white/[0.08] bg-[#0b0e16] px-4 lg:px-6 py-2 space-y-2">
      {/* Row 1: Segmented toggle, Search, All history, Oldest/Newest, Status pills */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">

        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Toggle: [ Students | Mentors ] */}
          <div className="inline-flex p-0.5 rounded-full border border-white/[0.1] bg-[#141824]">
            <button
              onClick={() => setViewMode('students')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                viewMode === 'students'
                  ? 'bg-[#3668c9] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Students
            </button>
            <button
              onClick={() => setViewMode('mentors')}
              className={`px-3.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                viewMode === 'mentors'
                  ? 'bg-[#3668c9] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mentors
            </button>
          </div>

          {/* Search Box */}
          <div className="relative min-w-[180px] sm:min-w-[210px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, mentor, project..."
              className="w-full pl-8 pr-7 py-1 text-xs rounded-full border border-white/[0.09] bg-[#141824] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-[#3668c9]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* All history pill */}
          <div className="flex items-center gap-1 px-3 py-1 rounded-full text-xs border border-white/[0.09] bg-[#141824] text-slate-300">
            <span>All history</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </div>

          {/* Sort Pill */}
          <button
            onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-xs border border-white/[0.09] bg-[#141824] text-slate-300 hover:bg-[#1a1f2e] transition-colors"
          >
            <ArrowUp className={`w-3 h-3 text-slate-400 ${sortOrder === 'newest' ? 'rotate-180' : ''}`} />
            <span>{sortOrder === 'newest' ? 'Newest' : 'Oldest'}</span>
          </button>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {STATUS_PILLS.map((pill) => {
            const isSelected = statusFilter === pill;
            return (
              <button
                key={pill}
                onClick={() => setStatusFilter(pill)}
                className={`px-3 py-0.5 rounded-full text-xs transition-colors ${
                  isSelected
                    ? 'bg-slate-100 text-slate-900 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
                }`}
              >
                {pill}
              </button>
            );
          })}
        </div>

      </div>

      {/* Row 2: PERIOD chips (flat cobalt selection, zero neon glow) */}
      <div className="flex items-center gap-2 pt-1 border-t border-white/[0.05] text-[11px] overflow-x-auto no-scrollbar">
        <span className="font-mono font-semibold tracking-wider uppercase text-slate-500 text-[10px]">
          PERIOD
        </span>
        <div className="flex items-center gap-1.5">
          {PERIOD_OPTIONS.map((period) => {
            const isSelected = periodFilter === period;
            return (
              <button
                key={period}
                onClick={() => {
                  if (period === 'Custom') setShowDatePicker(!showDatePicker);
                  else {
                    setPeriodFilter(period);
                    setShowDatePicker(false);
                  }
                }}
                className={`px-3 py-0.5 rounded-full text-xs font-mono transition-colors ${
                  isSelected
                    ? 'bg-[#1f3a6e] text-[#84aef8] border border-[#3668c9]/70 font-semibold'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent hover:bg-white/[0.04]'
                }`}
              >
                {period}
              </button>
            );
          })}
        </div>

        {/* Custom date range popover */}
        {showDatePicker && (
          <div className="absolute z-40 mt-16 p-3 rounded-xl border border-white/[0.12] bg-[#121622] shadow-xl text-xs space-y-2">
            <div className="flex items-center gap-2">
              <div>
                <label className="block text-[10px] text-slate-400">From</label>
                <input
                  type="date"
                  value={tempFromDate}
                  onChange={(e) => setTempFromDate(e.target.value)}
                  className="px-2 py-1 rounded bg-[#0b0e16] border border-slate-700 text-slate-200"
                />
              </div>
              <div>
                <label className="block text-[10px] text-slate-400">To</label>
                <input
                  type="date"
                  value={tempToDate}
                  onChange={(e) => setTempToDate(e.target.value)}
                  className="px-2 py-1 rounded bg-[#0b0e16] border border-slate-700 text-slate-200"
                />
              </div>
            </div>
            <div className="flex justify-end gap-1.5 pt-1">
              <button
                onClick={() => setShowDatePicker(false)}
                className="px-2 py-0.5 rounded text-slate-400 hover:text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleApplyCustomDates}
                className="px-3 py-0.5 rounded bg-[#3668c9] text-white font-medium"
              >
                Apply
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Row 3: COHORTS chips (matching the LABELS strip in the reference screenshot) */}
      <div className="flex items-center gap-2 pt-1 border-t border-white/[0.05] text-[11px] overflow-x-auto no-scrollbar">
        <span className="font-mono font-semibold tracking-wider uppercase text-slate-500 text-[10px]">
          COHORTS
        </span>
        <div className="flex items-center gap-1.5">
          {COHORT_CHIPS.map((chip) => {
            const isActive = cohortFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setCohortFilter(isActive ? 'all' : chip.id)}
                className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] border transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#21293d] border-[#4c75c4] text-slate-100 font-semibold'
                    : 'bg-[#121622] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/[0.14]'
                }`}
              >
                {chip.icon}
                <span>{chip.label}</span>
                <span className="font-mono text-[10px] text-slate-400">{chip.count}</span>
              </button>
            );
          })}
          {cohortFilter !== 'all' && (
            <button
              onClick={() => setCohortFilter('all')}
              className="px-2 py-0.5 text-[10.5px] text-slate-400 hover:text-slate-200 underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

    </div>
  );
};
