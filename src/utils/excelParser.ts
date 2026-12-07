import * as XLSX from 'xlsx';
import { Mentor, Project, SessionLog, Domain } from '../types';
import { deriveProjectHealth } from './scoring';

export interface ParseResult {
  mentors: Mentor[];
  projects: Project[];
  warnings: string[];
}

export function parseSessionText(text: any): { sessionCount: number; topic: string; hostedBy: string | null; date: string | null } | null {
  if (!text) return null;
  const str = String(text).trim();
  if (!str) return null;

  if (/^total\s*[-–:]?\s*\d+/i.test(str)) {
    return null;
  }

  let sessionCount = 1;
  let topic = str;
  let hostedBy: string | null = null;

  if (/^\d+(\.\d+)?$/.test(str)) {
    return {
      sessionCount: Math.round(parseFloat(str)),
      topic: '',
      hostedBy: null,
      date: null
    };
  }

  const parenMatch = str.match(/^(\d+)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    return {
      sessionCount: parseInt(parenMatch[1], 10),
      topic: parenMatch[2].trim(),
      hostedBy: null,
      date: null
    };
  }

  const sessRegex = /^~?(\d+)\s*sess(?:ion)?s?[–\-:]?\s*(.*)$/i;
  const match = str.match(sessRegex);
  if (match) {
    sessionCount = parseInt(match[1], 10);
    const rest = match[2] ? match[2].trim() : '';

    const byMatch = rest.match(/by\s+([A-Za-z]+)/i);
    const forMatch = rest.match(/^([A-Za-z]+)\s+for\s+(.*)$/i);

    if (byMatch) {
      hostedBy = byMatch[1];
      topic = rest.replace(/by\s+[A-Za-z]+/i, '').trim();
    } else if (forMatch) {
      hostedBy = forMatch[1];
      topic = forMatch[2].trim();
    } else {
      topic = rest;
    }
    return { sessionCount, topic, hostedBy, date: null };
  }

  const oneSessMatch = str.match(/^(\d+)\s*session\s+(.*)$/i);
  if (oneSessMatch) {
    sessionCount = parseInt(oneSessMatch[1], 10);
    topic = oneSessMatch[2].trim();
    return { sessionCount, topic, hostedBy, date: null };
  }

  return {
    sessionCount: 1,
    topic: str,
    hostedBy: null,
    date: null
  };
}

export function parseYesNo(val: any): { value: 'Yes' | 'No' | null; note: string } {
  if (val === null || val === undefined) return { value: null, note: '' };
  const str = String(val).trim();
  if (!str) return { value: null, note: '' };

  const lower = str.toLowerCase();
  if (lower.startsWith('yes')) {
    const paren = str.match(/\(([^)]+)\)/);
    return { value: 'Yes', note: paren ? paren[1].trim() : '' };
  }
  if (lower.startsWith('no')) {
    const paren = str.match(/\(([^)]+)\)/);
    return { value: 'No', note: paren ? paren[1].trim() : '' };
  }
  return { value: null, note: str };
}

export function parseOrderPlaced(val: any): { value: 'Yes' | 'No' | 'Payment Pending' | null; note: string } {
  if (val === null || val === undefined) return { value: null, note: '' };
  const str = String(val).trim();
  if (!str) return { value: null, note: '' };

  const lower = str.toLowerCase();
  if (lower.includes('payment pending')) {
    return { value: 'Payment Pending', note: str };
  }
  if (lower.startsWith('yes')) {
    return { value: 'Yes', note: '' };
  }
  if (lower.startsWith('no')) {
    return { value: 'No', note: '' };
  }
  return { value: null, note: str };
}

export function deriveBuildStatus(val: any, scope: any, bom: any, order: any): { status: 'Not started' | 'In progress' | 'Blocked' | 'Completed'; note: string } {
  const str = val ? String(val).trim() : '';
  const lower = str.toLowerCase();

  if (lower.includes('completed')) {
    return { status: 'Completed', note: str };
  }
  if (lower.includes('blocked') || lower.includes('issue') || lower.includes('stuck')) {
    return { status: 'Blocked', note: str };
  }
  if (lower.includes('not yet started') || lower.includes('not started')) {
    return { status: 'Not started', note: str };
  }
  if (lower.includes('yet to') || lower.includes('pending') || lower.includes('remains') || lower.includes('ongoing') || lower.includes('in progress') || lower.includes('working') || lower.includes('prepared') || lower.includes('built')) {
    return { status: 'In progress', note: str };
  }

  if (!str) {
    if (scope === 'No' && (bom === 'No' || bom === null) && (order === 'No' || order === null)) {
      return { status: 'Not started', note: '' };
    }
    return { status: 'In progress', note: '' };
  }

  return { status: 'In progress', note: str };
}

export async function parseExcelWorkbook(file: File | ArrayBuffer): Promise<ParseResult> {
  const buffer = file instanceof File ? await file.arrayBuffer() : file;
  const wb = XLSX.read(buffer, { type: 'array' });

  const mentorsMap = new Map<string, Mentor>();
  const projectsList: Array<{
    studentName: string;
    mentorNames: string[];
    scopeBuilt: 'Yes' | 'No' | null;
    bomDesigned: 'Yes' | 'No' | null;
    orderPlaced: 'Yes' | 'No' | 'Payment Pending' | null;
    buildStatus: 'Not started' | 'In progress' | 'Blocked' | 'Completed';
    buildStatusNote: string;
    demoShared: 'Yes' | 'No' | null;
    shipped: 'Yes' | 'No' | null;
    shippedNote: string;
    folderUrl: string | null;
    folderLabel: string | null;
    remarks: string;
    sessions: SessionLog[];
    completed: boolean;
    updatedAt: string;
  }> = [];
  const warnings: string[] = [];

  const domainDefaults: Record<string, Domain> = {
    'Charan': 'Electronics',
    'Sankar': 'Software/AI',
    'OM': 'Electronics',
    'Rajshree': 'Electronics',
    'Sounak': 'Electronics',
    'Soumya': 'Electronics',
    'Ashwin': 'Electronics',
    'Rahul': 'Wet Lab',
    'Beena': 'Wet Lab',
    'RahulBeena': 'Wet Lab'
  };

  for (const sheetNameRaw of wb.SheetNames) {
    const sheetName = sheetNameRaw.trim();
    if (sheetName === 'ELECTRONICS' || sheetName === 'CS') {
      continue;
    }

    const ws = wb.Sheets[sheetNameRaw];
    const rawRows = XLSX.utils.sheet_to_json<any[]>(ws, { header: 1 });
    if (!rawRows || rawRows.length === 0) continue;

    let headerRowIdx = -1;
    const colMap: Record<string, number> = {};

    for (let r = 0; r < Math.min(10, rawRows.length); r++) {
      const row = rawRows[r];
      if (Array.isArray(row)) {
        const studentCol = row.findIndex(c => c && String(c).toLowerCase().includes('student name'));
        if (studentCol !== -1) {
          headerRowIdx = r;
          row.forEach((cell, idx) => {
            if (!cell) return;
            const text = String(cell).toLowerCase().trim();
            if (text.includes('student name')) colMap['studentName'] = idx;
            else if (text.includes('scope')) colMap['scope'] = idx;
            else if (text.includes('bom')) colMap['bom'] = idx;
            else if (text.includes('order')) colMap['order'] = idx;
            else if (text.includes('buliding') || text.includes('building')) colMap['build'] = idx;
            else if (text.includes('session')) colMap['session'] = idx;
            else if (text.includes('demo') || text.includes('video')) colMap['demo'] = idx;
            else if (text.includes('shipped')) colMap['shipped'] = idx;
            else if (text.includes('folder')) colMap['folder'] = idx;
            else if (text.includes('remarks')) colMap['remarks'] = idx;
          });
          break;
        }
      }
    }

    const currentMentorNames: string[] = [];
    if (sheetName.toLowerCase() === 'rahulbeena') {
      currentMentorNames.push('Rahul', 'Beena');
    } else {
      currentMentorNames.push(sheetName);
    }

    currentMentorNames.forEach(mName => {
      if (!mentorsMap.has(mName)) {
        mentorsMap.set(mName, {
          id: mName.toLowerCase().replace(/\s+/g, '-'),
          name: mName,
          domain: domainDefaults[mName] || 'Electronics',
          status: 'Active',
          ownerTag: 'Riya',
          reminder: 'Off',
          statusUpdatedAt: '2026-11-12T10:00:00Z',
          studentCount: 0
        });
      }
    });

    if (headerRowIdx === -1) {
      warnings.push(`Sheet "${sheetName}": No header containing "Student Name" found.`);
      continue;
    }

    let currentProject: (typeof projectsList)[0] | null = null;
    let rowsWithStudents = 0;

    for (let r = headerRowIdx + 1; r < rawRows.length; r++) {
      const row = rawRows[r];
      if (!row || row.length === 0) continue;

      const studentCell = colMap['studentName'] !== undefined ? row[colMap['studentName']] : null;
      const studentNameClean = studentCell ? String(studentCell).trim() : '';
      const hasOtherContent = row.some((c, idx) => idx !== colMap['studentName'] && c !== null && c !== undefined && String(c).trim() !== '');

      if (studentNameClean) {
        if (/^(student\s*\d+|yes|no)$/i.test(studentNameClean)) {
          continue;
        }

        rowsWithStudents++;
        const scopeParsed = parseYesNo(row[colMap['scope']]);
        const bomParsed = parseYesNo(row[colMap['bom']]);
        const orderParsed = parseOrderPlaced(row[colMap['order']]);
        const buildStatusParsed = deriveBuildStatus(row[colMap['build']], scopeParsed.value, bomParsed.value, orderParsed.value);
        const demoParsed = parseYesNo(row[colMap['demo']]);
        const shippedParsed = parseYesNo(row[colMap['shipped']]);
        const remarksVal = colMap['remarks'] !== undefined && row[colMap['remarks']] ? String(row[colMap['remarks']]).trim() : '';

        const rawFolder = colMap['folder'] !== undefined && row[colMap['folder']] ? String(row[colMap['folder']]).trim() : '';
        let folderUrl: string | null = null;
        let folderLabel: string | null = null;
        if (rawFolder.startsWith('http://') || rawFolder.startsWith('https://')) {
          folderUrl = rawFolder;
        } else if (rawFolder) {
          folderLabel = rawFolder;
          warnings.push(`Student "${studentNameClean}": Folder link is missing or text only ("${rawFolder}")`);
        } else {
          warnings.push(`Student "${studentNameClean}": Folder link is empty`);
        }

        const rawSession = colMap['session'] !== undefined ? row[colMap['session']] : null;
        const sessionLog = parseSessionText(rawSession);
        const sessions: SessionLog[] = [];
        if (sessionLog) {
          sessions.push({
            id: `sess-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            projectId: '',
            mentorId: currentMentorNames[0].toLowerCase().replace(/\s+/g, '-'),
            date: '08 Nov 26',
            time: '18:00',
            studentName: studentNameClean,
            mentorName: currentMentorNames.join(' & '),
            status: 'Completed',
            summary: sessionLog.topic || '',
            homework: '',
            note: sessionLog.hostedBy ? `by ${sessionLog.hostedBy}` : '',
            source: 'automated',
            sessionCount: sessionLog.sessionCount,
            topic: sessionLog.topic,
            hostedBy: sessionLog.hostedBy
          });
        } else {
          warnings.push(`Student "${studentNameClean}": No sessions logged`);
        }

        // Integrity warnings
        if (shippedParsed.value === 'Yes' && demoParsed.value === 'No') {
          warnings.push(`Student "${studentNameClean}": Shipped is Yes but Demo video is No`);
        }
        if (orderParsed.value === 'Yes' && bomParsed.value === 'No') {
          warnings.push(`Student "${studentNameClean}": Order placed is Yes but BOM designed is No`);
        }

        currentProject = {
          studentName: studentNameClean,
          mentorNames: [...currentMentorNames],
          scopeBuilt: scopeParsed.value,
          bomDesigned: bomParsed.value,
          orderPlaced: orderParsed.value,
          buildStatus: buildStatusParsed.status,
          buildStatusNote: buildStatusParsed.note,
          demoShared: demoParsed.value,
          shipped: shippedParsed.value,
          shippedNote: shippedParsed.note,
          folderUrl,
          folderLabel,
          remarks: remarksVal,
          sessions,
          completed: buildStatusParsed.status === 'Completed' || (shippedParsed.value === 'Yes' && demoParsed.value === 'Yes'),
          updatedAt: '2026-11-10T14:30:00Z'
        };
        projectsList.push(currentProject);
      } else if (currentProject && hasOtherContent) {
        if (colMap['build'] !== undefined && row[colMap['build']]) {
          const addNote = String(row[colMap['build']]).trim();
          if (addNote) {
            currentProject.buildStatusNote = currentProject.buildStatusNote
              ? `${currentProject.buildStatusNote}; ${addNote}`
              : addNote;
            if (addNote.toLowerCase().includes('completed')) {
              currentProject.buildStatus = 'Completed';
            }
          }
        }
        if (colMap['session'] !== undefined && row[colMap['session']]) {
          const sessLog = parseSessionText(row[colMap['session']]);
          if (sessLog) {
            currentProject.sessions.push({
              id: `sess-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
              projectId: '',
              mentorId: currentMentorNames[0].toLowerCase().replace(/\s+/g, '-'),
              date: '05 Nov 26',
              time: '19:30',
              studentName: currentProject.studentName,
              mentorName: currentMentorNames.join(' & '),
              status: 'Completed',
              summary: sessLog.topic || '',
              homework: '',
              note: sessLog.hostedBy ? `by ${sessLog.hostedBy}` : '',
              source: 'automated',
              sessionCount: sessLog.sessionCount,
              topic: sessLog.topic,
              hostedBy: sessLog.hostedBy
            });
          }
        }
      }
    }

    if (rowsWithStudents === 0) {
      warnings.push(`Mentor(s) "${currentMentorNames.join(', ')}": Template only — no students yet.`);
    }
  }

  // Merge co-mentored students
  const mergedProjects = new Map<string, (typeof projectsList)[0]>();
  for (const proj of projectsList) {
    const key = proj.studentName.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (mergedProjects.has(key)) {
      const existing = mergedProjects.get(key)!;
      proj.mentorNames.forEach(m => {
        if (!existing.mentorNames.includes(m)) existing.mentorNames.push(m);
      });
      existing.sessions.push(...proj.sessions);
      if (proj.remarks && !existing.remarks.includes(proj.remarks)) {
        existing.remarks = existing.remarks ? `${existing.remarks}; ${proj.remarks}` : proj.remarks;
      }
      warnings.push(`Merged co-mentored student "${existing.studentName}" under mentors: ${existing.mentorNames.join(', ')}`);
    } else {
      mergedProjects.set(key, { ...proj });
    }
  }

  const finalProjects: Project[] = Array.from(mergedProjects.values()).map((p, idx) => {
    const projId = `proj-${idx + 1}`;
    const sessionsWithProjId = p.sessions.map(s => ({ ...s, projectId: projId }));
    return {
      id: projId,
      studentName: p.studentName,
      mentorIds: p.mentorNames.map(m => m.toLowerCase().replace(/\s+/g, '-')),
      primaryMentorId: p.mentorNames[0].toLowerCase().replace(/\s+/g, '-'),
      scopeBuilt: p.scopeBuilt,
      bomDesigned: p.bomDesigned,
      orderPlaced: p.orderPlaced,
      buildStatus: p.buildStatus,
      buildStatusNote: p.buildStatusNote,
      demoShared: p.demoShared,
      shipped: p.shipped,
      shippedNote: p.shippedNote,
      folderUrl: p.folderUrl,
      folderLabel: p.folderLabel,
      remarks: p.remarks,
      sessions: sessionsWithProjId,
      completed: p.completed,
      progressReportStatus: p.completed ? 'Completed' : (p.buildStatus === 'Completed' ? 'Completed' : 'In progress'),
      reminder: 'Off',
      ownerTag: 'None',
      statusUpdatedAt: '18 Aug, 11:43 am',
      updatedAt: p.updatedAt
    };
  });

  finalProjects.forEach(proj => {
    proj.mentorIds.forEach(mId => {
      for (const m of mentorsMap.values()) {
        if (m.id === mId) {
          m.studentCount = (m.studentCount || 0) + 1;
        }
      }
    });
  });

  return {
    mentors: Array.from(mentorsMap.values()),
    projects: finalProjects,
    warnings
  };
}

export function exportToExcel(mentors: Mentor[], projects: Project[]) {
  const wb = XLSX.utils.book_new();

  // Summary sheet: "All Mentors"
  const summaryHeaders = [
    'Mentor Name', 'Domain', 'Status', 'Owner', 'Reminder', 'Students', 
    'Completed Projects', 'Total Sessions', 'Health'
  ];
  const summaryData = mentors.map(m => {
    const mProjects = projects.filter(p => p.mentorIds.includes(m.id));
    const completedCount = mProjects.filter(p => p.completed || (p.shipped === 'Yes' && p.demoShared === 'Yes')).length;
    const sessCount = mProjects.reduce((acc, p) => {
      return acc + p.sessions.filter(s => s.mentorId === m.id || !s.mentorId).reduce((sAcc, s) => sAcc + (s.sessionCount || 1), 0);
    }, 0);
    return [
      m.name,
      m.domain || 'Not set',
      m.status,
      m.ownerTag || 'None',
      m.reminder,
      mProjects.length,
      completedCount,
      sessCount,
      mProjects.length > 0 ? deriveProjectHealth(mProjects[0]) : 'Not started'
    ];
  });
  const summarySheet = XLSX.utils.aoa_to_sheet([summaryHeaders, ...summaryData]);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'All Mentors');

  // One sheet per mentor
  mentors.forEach(m => {
    const mProjects = projects.filter(p => p.mentorIds.includes(m.id));
    const sheetHeaders = [
      'Student Name',
      'Technical Project Scope built',
      'BOM Designed',
      'Order Placed',
      'Project Buliding Status',
      'Number of Sessions & Status',
      'Demo Video, pictures of final build to be shared',
      'Shipped to child',
      'Student folder link',
      'Remarks',
      'Co-mentors'
    ];

    const sheetRows: any[][] = [];
    mProjects.forEach(p => {
      const coMentors = p.mentorIds.filter(id => id !== m.id).map(id => {
        const found = mentors.find(x => x.id === id);
        return found ? found.name : id;
      }).join(', ');

      const sessSummary = p.sessions
        .filter(s => s.mentorId === m.id || !s.mentorId)
        .map(s => `${s.sessionCount} sessions${s.hostedBy ? ` by ${s.hostedBy}` : ''}${s.topic ? `: ${s.topic}` : ''}`)
        .join('; ') || '0 sessions';

      sheetRows.push([
        p.studentName,
        p.scopeBuilt || '',
        p.bomDesigned || '',
        p.orderPlaced || '',
        p.buildStatusNote || p.buildStatus || '',
        sessSummary,
        p.demoShared || '',
        p.shipped ? (p.shippedNote ? `${p.shipped} (${p.shippedNote})` : p.shipped) : '',
        p.folderUrl || p.folderLabel || '',
        p.remarks || '',
        coMentors
      ]);
    });

    if (sheetRows.length === 0) {
      // Template default row
      sheetRows.push(['', 'Yes', 'Yes', 'Yes', '', '', 'No', 'No', '', '', '']);
    }

    const ws = XLSX.utils.aoa_to_sheet([sheetHeaders, ...sheetRows]);
    // Sheet name length limit in Excel is 31 characters
    const safeSheetName = m.name.substring(0, 31);
    XLSX.utils.book_append_sheet(wb, ws, safeSheetName);
  });

  XLSX.writeFile(wb, 'Mentor_Accountability_Export.xlsx');
}

export function exportToCSV(projects: Project[], mentors: Mentor[]) {
  const headers = [
    'Student Name', 'Mentors', 'Scope Built', 'BOM Designed', 'Order Placed', 
    'Build Status', 'Build Notes', 'Total Sessions', 'Demo Shared', 'Shipped', 
    'Folder Link', 'Remarks', 'Completed', 'Health'
  ];

  const rows = projects.map(p => {
    const mentorNames = p.mentorIds.map(id => {
      const m = mentors.find(x => x.id === id);
      return m ? m.name : id;
    }).join('; ');

    const totalSessions = p.sessions.reduce((acc, s) => acc + (s.sessionCount || 1), 0);

    return [
      `"${p.studentName}"`,
      `"${mentorNames}"`,
      `"${p.scopeBuilt || ''}"`,
      `"${p.bomDesigned || ''}"`,
      `"${p.orderPlaced || ''}"`,
      `"${p.buildStatus}"`,
      `"${(p.buildStatusNote || '').replace(/"/g, '""')}"`,
      totalSessions,
      `"${p.demoShared || ''}"`,
      `"${p.shipped || ''}"`,
      `"${p.folderUrl || p.folderLabel || ''}"`,
      `"${(p.remarks || '').replace(/"/g, '""')}"`,
      p.completed ? 'Yes' : 'No',
      `"${deriveProjectHealth(p)}"`
    ].join(',');
  });

  const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', 'Mentor_Accountability_Projects.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

