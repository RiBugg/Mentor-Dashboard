import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const seedPath = path.resolve(__dirname, '../src/data/seed.json');
const seed = JSON.parse(fs.readFileSync(seedPath, 'utf-8'));

console.log('--- SEED DATA VERIFICATION ---');

// 1. Charan
const charanProjects = seed.projects.filter(p => p.mentorIds.includes('charan'));
console.log('Charan students:', charanProjects.map(p => p.studentName));
console.log('Charan session counts:', charanProjects.map(p => p.sessions.reduce((a, s) => a + s.sessionCount, 0)));
console.log('Charan folder labels:', charanProjects.map(p => p.folderLabel));

// 2. Sankar
const sankarProjects = seed.projects.filter(p => p.mentorIds.includes('sankar'));
console.log('Sankar students:', sankarProjects.map(p => p.studentName));
console.log('Sankar session counts:', sankarProjects.map(p => p.sessions.reduce((a, s) => a + s.sessionCount, 0)));

// 3. OM
const omProjects = seed.projects.filter(p => p.mentorIds.includes('om'));
console.log('OM students:', omProjects.map(p => p.studentName));
const arav = omProjects.find(p => p.studentName.toLowerCase().includes('arav'));
console.log('Arav Bansal total sessions (OM):', arav?.sessions.reduce((a, s) => a + s.sessionCount, 0));

// 4. Rajshree
const rajshreeProjects = seed.projects.filter(p => p.mentorIds.includes('rajshree'));
console.log('Rajshree students count:', rajshreeProjects.length);
const raghav = rajshreeProjects.find(p => p.studentName.toLowerCase().includes('raghav'));
console.log('Raghav Dixit sessions:', raghav?.sessions.reduce((a, s) => a + s.sessionCount, 0), 'completed:', raghav?.completed);
const anishka = rajshreeProjects.find(p => p.studentName.toLowerCase().includes('anishka'));
console.log('Anishka sessions:', anishka?.sessions.reduce((a, s) => a + s.sessionCount, 0));

// 5. Sounak
const sounakProjects = seed.projects.filter(p => p.mentorIds.includes('sounak'));
console.log('Sounak students:', sounakProjects.map(p => p.studentName));
const yuvan = sounakProjects.find(p => p.studentName.toLowerCase().includes('yuvan'));
console.log('Yuvan Arya sessions:', yuvan?.sessions.reduce((a, s) => a + s.sessionCount, 0));

// 6. Soumya & Ashwin
const advika = seed.projects.find(p => p.studentName.toLowerCase().includes('advika'));
console.log('Advika Singhal mentorIds:', advika?.mentorIds);
console.log('Advika sessions:', advika?.sessions);

// 7. Rahul & Beena
const rahulProjects = seed.projects.filter(p => p.mentorIds.includes('rahul'));
const beenaProjects = seed.projects.filter(p => p.mentorIds.includes('beena'));
console.log('Rahul students:', rahulProjects.map(p => p.studentName));
console.log('Beena students:', beenaProjects.map(p => p.studentName));

console.log('Total unique projects:', seed.projects.length);
console.log('Total mentors:', seed.mentors.length);

