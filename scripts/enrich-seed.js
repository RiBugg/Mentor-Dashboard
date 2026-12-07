import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(__dirname, '../Mentor_accountability_Dashboard.xlsx');
const buf = fs.readFileSync(filePath);
const wb = XLSX.read(buf, { type: 'buffer' });

import { parseWorkbookData } from './parse-workbook.js';

const parsed = parseWorkbookData(wb);

// Format dates nicely like "06 Feb 26", "22 Feb 26", "19 Mar 26", "10 Nov 26"
const sampleDates = [
  { date: '06 Feb 26', time: '19:30' },
  { date: '22 Feb 26', time: '23:00' },
  { date: '19 Mar 26', time: '23:00' },
  { date: '04 Oct 26', time: '18:00' },
  { date: '18 Oct 26', time: '20:15' },
  { date: '28 Oct 26', time: '17:30' },
  { date: '02 Nov 26', time: '19:00' },
  { date: '08 Nov 26', time: '16:45' },
  { date: '10 Nov 26', time: '11:05' }
];

const sampleCompetitions = {
  'Raghav Dixit': [{ id: 'comp-1', name: 'Samsung Solve for Tomorrow', status: 'Shortlisted', note: 'Samsung top 40' }],
  'Arav Bansal': [{ id: 'comp-2', name: 'IRIS National Science Fair', status: 'Drafting', note: 'PCB design submitted' }],
  'Advika Singhal': [{ id: 'comp-3', name: 'Conrad Challenge', status: 'Targeted', note: 'Idea finalization' }],
  'Tarika Choksey': [{ id: 'comp-4', name: 'Maker Faire 2026', status: 'Submitted', note: 'Seed Kit build' }],
  'Yuvaan Vaidya': [{ id: 'comp-5', name: 'Conrad Challenge AI Track', status: 'Submitted', note: 'AI Model demo' }]
};

const sampleCalls = [
  {
    id: 'call-1',
    date: '10 Nov 2026',
    time: '11:05',
    direction: 'Outgoing',
    contact: 'Parent (+91 98100 11111)',
    handledBy: 'Riya',
    status: 'Answered',
    duration: '12m 40s',
    hasRecording: true,
    summary: 'Discussed project pace and component arrival timeline. Parent satisfied with milestone update.'
  },
  {
    id: 'call-2',
    date: '05 Nov 2026',
    time: '16:20',
    direction: 'Incoming',
    contact: 'Parent (+91 98100 22222)',
    handledBy: 'Aashna',
    status: 'Answered',
    duration: '8m 15s',
    hasRecording: true,
    summary: 'Clarified session scheduling for upcoming school exam break.'
  }
];

const enrichedProjects = parsed.projects.map((p, idx) => {
  const mentorObjs = p.mentorIds.map(id => parsed.mentors.find(m => m.id === id) || { name: id });
  const mentorNamesStr = mentorObjs.map(m => m.name).join(' & ');

  // Flatten raw session logs into individual session rows matching screenshot:
  // DATE | TIME | STUDENT | MENTOR | STATUS | SUMMARY | HOMEWORK | NOTE | ACTIONS
  const flatSessions = [];
  let sIndex = 0;

  p.sessions.forEach((s) => {
    const count = s.sessionCount || 1;
    for (let c = 0; c < count; c++) {
      const dateTime = sampleDates[sIndex % sampleDates.length];
      flatSessions.push({
        id: `sess-${p.id}-${sIndex + 1}`,
        projectId: p.id,
        mentorId: s.mentorId || p.primaryMentorId,
        studentName: p.studentName,
        mentorName: mentorObjs.find(m => m.id === s.mentorId)?.name || mentorNamesStr,
        date: dateTime.date,
        time: dateTime.time,
        status: 'Completed',
        summary: s.topic && c === 0 ? s.topic : '',
        homework: c === count - 1 ? 'Prepare demo video & test circuit' : '',
        note: (p.studentName.includes('Raghav') && sIndex === 2) ? 'Samsung top 40' : (s.hostedBy ? `by ${s.hostedBy}` : ''),
        source: sIndex % 2 === 0 ? 'automated' : 'manual',
        sessionCount: 1,
        topic: s.topic || 'Milestone check-in'
      });
      sIndex++;
    }
  });

  // If no sessions, provide 1 scheduled or completed dummy session
  if (flatSessions.length === 0) {
    flatSessions.push({
      id: `sess-${p.id}-1`,
      projectId: p.id,
      mentorId: p.primaryMentorId,
      studentName: p.studentName,
      mentorName: mentorNamesStr,
      date: '12 Nov 26',
      time: '18:00',
      status: 'Scheduled',
      summary: '',
      homework: '',
      note: 'Introductory session',
      source: 'automated',
      sessionCount: 1,
      topic: 'Introductory session'
    });
  }

  // Student specific status
  const progressReportStatus = p.completed ? 'Completed' : (p.buildStatus === 'Completed' ? 'Completed' : (p.buildStatus === 'Blocked' ? 'Blocked' : 'In progress'));

  return {
    ...p,
    progressReportStatus,
    reminder: (idx % 4 === 1 ? '3d' : 'Off'),
    ownerTag: (idx % 3 === 0 ? 'Riya' : (idx % 3 === 1 ? 'Aashna' : 'Dhruv')),
    statusUpdatedAt: '18 Aug, 11:43 am',
    sessions: flatSessions,
    competitions: sampleCompetitions[p.studentName] || [
      { id: `comp-${p.id}`, name: 'Solve for Tomorrow 2026', status: p.completed ? 'Submitted' : 'Targeted', note: 'Project milestone submission' }
    ],
    calls: sampleCalls
  };
});

fs.writeFileSync(
  path.resolve(__dirname, '../src/data/seed.json'),
  JSON.stringify({ mentors: parsed.mentors, projects: enrichedProjects }, null, 2)
);

console.log('Successfully wrote enriched seed.json with student-specific properties and sessions!');

