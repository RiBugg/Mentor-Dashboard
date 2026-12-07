import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filePath = path.resolve(__dirname, '../Mentor_accountability_Dashboard.xlsx');

console.log('Loading file from:', filePath);
const buf = fs.readFileSync(filePath);
const workbook = XLSX.read(buf, { type: 'buffer' });

console.log('Sheet Names:', workbook.SheetNames);

for (const sheetName of workbook.SheetNames) {
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });
  console.log(`\n================================`);
  console.log(`SHEET: "${sheetName}" (${rows.length} rows)`);
  console.log(`================================`);
  rows.slice(0, 10).forEach((r, idx) => {
    if (r && r.length > 0) {
      console.log(`Row ${idx}:`, JSON.stringify(r));
    }
  });
}
