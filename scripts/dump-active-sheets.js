import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(__dirname, '../Mentor_accountability_Dashboard.xlsx');
const buf = fs.readFileSync(filePath);
const wb = XLSX.read(buf, { type: 'buffer' });

for (const name of wb.SheetNames) {
  const ws = wb.Sheets[name];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
  // check if there's any non-empty student name
  const hasContent = rows.some((r, i) => i > 0 && r && r.some(cell => cell !== null && cell !== undefined && cell !== ''));
  if (hasContent) {
    console.log(`\n=================== SHEET: ${name} ===================`);
    rows.forEach((r, idx) => {
      if (r && r.some(c => c !== null && c !== undefined && String(c).trim() !== '')) {
        console.log(`[${idx}]`, JSON.stringify(r));
      }
    });
  }
}

