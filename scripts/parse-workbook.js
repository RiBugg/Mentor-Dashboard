import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(__dirname, '../Mentor_accountability_Dashboard.xlsx');
const buf = fs.readFileSync(filePath);
const wb = XLSX.read(buf, { type: 'buffer' });

export function parseSessionText(text) {
  if (!text) return null;
  const str = String(text).trim();
  if (!str) return null;

  // Ignore total rows like "Total - 6 sessions"
  if (/^total\s*[-–:]?\s*\d+/i.test(str)) {
    return null;
  }

  let sessionCount = 1;
  let topic = str;
  let hostedBy = null;

  // Check plain number or float e.g. "3", "2.0"
  if (/^\d+(\.\d+)?$/.test(str)) {
    return {
      sessionCount: Math.round(parseFloat(str)),
      topic: '',
      hostedBy: null,
      date: null
    };
  }

  // Check parenthetical e.g. "4 (Conrad/AI)", "3 (Active)", "5 (Wet Lab)"
  const parenMatch = str.match(/^(\d+)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    return {
      sessionCount: parseInt(parenMatch[1], 10),
      topic: parenMatch[2].trim(),
      hostedBy: null,
      date: null
    };
  }

  // Check "~14 sessions..." or "3 sessions - dhruv for ideation" or "1 sesssion- Aashna..."
  const sessRegex = /^~?(\d+)\s*sess(?:ion)?s?[–\-:]?\s*(.*)$/i;
  const match = str.match(sessRegex);
  if (match) {
    sessionCount = parseInt(match[1], 10);
    const rest = match[2] ? match[2].trim() : '';

    // Check "dhruv for ideation" or "Aashna for ideation" or "by Jayesh"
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

  // Check "1 session on new idea discussion"
  const oneSessMatch = str.match(/^(\d+)\s*session\s+(.*)$/i);
  if (oneSessMatch) {
    sessionCount = parseInt(oneSessMatch[1], 10);
    topic = oneSessMatch[2].trim();
    return { sessionCount, topic, hostedBy, date: null };
  }

  // Fallback
  return {
    sessionCount: 1,
    topic: str,
    hostedBy: null,
    date: null
  };
}

export function parseYesNo(val) {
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

export function parseOrderPlaced(val) {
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

export function deriveBuildStatus(val, scope, bom, order) {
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

export function parseWorkbookData(wb) {
  const mentorsMap = new Map();
  const projectsList = [];
  const warnings = [];

  // Known domain defaults
  const domainDefaults = {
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
    const rawRows = XLSX.utils.sheet_to_json(ws, { header: 1 });
    if (!rawRows || rawRows.length === 0) continue;

    // Find header row containing "Student Name"
    let headerRowIdx = -1;
    let colMap = {};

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

    // Determine mentors for this sheet
    const currentMentorNames = [];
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

    let currentProject = null;
    let rowsWithStudents = 0;

    for (let r = headerRowIdx + 1; r < rawRows.length; r++) {
      const row = rawRows[r];
      if (!row || row.length === 0) continue;

      const studentCell = colMap['studentName'] !== undefined ? row[colMap['studentName']] : null;
      const studentNameClean = studentCell ? String(studentCell).trim() : '';

      // Check if row has other content
      const hasOtherContent = row.some((c, idx) => idx !== colMap['studentName'] && c !== null && c !== undefined && String(c).trim() !== '');

      if (studentNameClean) {
        // Check if template placeholder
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

        // Folder parsing
        const rawFolder = colMap['folder'] !== undefined && row[colMap['folder']] ? String(row[colMap['folder']]).trim() : '';
        let folderUrl = null;
        let folderLabel = null;
        if (rawFolder.startsWith('http://') || rawFolder.startsWith('https://')) {
          folderUrl = rawFolder;
        } else if (rawFolder) {
          folderLabel = rawFolder;
        }

        // Sessions parsing
        const rawSession = colMap['session'] !== undefined ? row[colMap['session']] : null;
        const sessionLog = parseSessionText(rawSession);
        const sessions = [];
        if (sessionLog) {
          sessions.push({
            id: `sess-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
            mentorId: currentMentorNames[0].toLowerCase().replace(/\s+/g, '-'),
            sessionCount: sessionLog.sessionCount,
            topic: sessionLog.topic,
            hostedBy: sessionLog.hostedBy,
            date: '2026-11-08'
          });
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
        // Multi-row continuation for the current student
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
              mentorId: currentMentorNames[0].toLowerCase().replace(/\s+/g, '-'),
              sessionCount: sessLog.sessionCount,
              topic: sessLog.topic,
              hostedBy: sessLog.hostedBy,
              date: '2026-11-05'
            });
          }
        }
      }
    }

    if (rowsWithStudents === 0) {
      warnings.push(`Mentor(s) "${currentMentorNames.join(', ')}": No student records found in sheet (template only).`);
    }
  }

  // Merge co-mentored students by normalized student name
  const mergedProjects = new Map();
  for (const proj of projectsList) {
    const key = proj.studentName.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (mergedProjects.has(key)) {
      const existing = mergedProjects.get(key);
      // Merge mentor names
      proj.mentorNames.forEach(m => {
        if (!existing.mentorNames.includes(m)) existing.mentorNames.push(m);
      });
      // Merge sessions
      existing.sessions.push(...proj.sessions);
      if (proj.remarks && !existing.remarks.includes(proj.remarks)) {
        existing.remarks = existing.remarks ? `${existing.remarks}; ${proj.remarks}` : proj.remarks;
      }
      warnings.push(`Merged co-mentored student "${existing.studentName}" under mentors: ${existing.mentorNames.join(', ')}.`);
    } else {
      mergedProjects.set(key, { ...proj });
    }
  }

  const finalProjects = Array.from(mergedProjects.values()).map((p, idx) => ({
    id: `proj-${idx + 1}`,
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
    sessions: p.sessions,
    completed: p.completed,
    updatedAt: p.updatedAt
  }));

  // Update student counts on mentors
  finalProjects.forEach(proj => {
    proj.mentorIds.forEach(mId => {
      for (const m of mentorsMap.values()) {
        if (m.id === mId) {
          m.studentCount++;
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

const parsed = parseWorkbookData(wb);
console.log('Mentors found:', parsed.mentors.length);
console.log('Projects found:', parsed.projects.length);
console.log('Warnings:');
parsed.warnings.forEach(w => console.log(' - ' + w));

console.log('\nSample Project:');
console.log(JSON.stringify(parsed.projects[0], null, 2));

console.log('\nAdvika Singhal:');
const advika = parsed.projects.find(p => p.studentName.toLowerCase().includes('advika'));
console.log(JSON.stringify(advika, null, 2));

console.log('\nTarika Choksey (Rahul & Beena):');
const tarika = parsed.projects.find(p => p.studentName.toLowerCase().includes('tarika'));
console.log(JSON.stringify(tarika, null, 2));

fs.writeFileSync(
  path.resolve(__dirname, '../src/data/seed.json'),
  JSON.stringify({ mentors: parsed.mentors, projects: parsed.projects }, null, 2)
);
console.log('\nWrote src/data/seed.json successfully!');
